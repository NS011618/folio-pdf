#!/usr/bin/env bash
# Run once as an it0108 administrator in Google Cloud Shell.
set -euo pipefail
project=it0108
number=33850117745
pool=folio-actions
account=folio-publisher@it0108.iam.gserviceaccount.com
test "$(gcloud projects describe "$project" --format='value(projectNumber)')" = "$number"
gcloud services enable iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com --project="$project"
if ! gcloud iam service-accounts describe "$account" --project="$project" >/dev/null 2>&1; then
  gcloud iam service-accounts create folio-publisher --display-name="Folio Hosting publisher" --project="$project"
fi
opts=(--project="$project" --location=global)
if ! pool_info=$(gcloud iam workload-identity-pools describe "$pool" "${opts[@]}" 2>&1); then
  if [[ "$pool_info" != *NOT_FOUND* ]]; then
    echo "$pool_info" >&2
    exit 1
  fi
  gcloud iam workload-identity-pools create "$pool" "${opts[@]}"
fi
opts+=(--workload-identity-pool="$pool")
condition="assertion.repository_owner_id == '96785237' && assertion.repository_id == '1512097399' && assertion.ref == 'refs/heads/main' && assertion.workflow_ref == 'NS011618/folio-pdf/.github/workflows/folio-firebase.yml@refs/heads/main'"
read_provider() {
  gcloud iam workload-identity-pools providers describe github "${opts[@]}" --format=json
}
if ! result=$(read_provider 2>&1); then
  if [[ "$result" != *NOT_FOUND* ]]; then
    echo "$result" >&2
    exit 1
  fi
  creation=$(gcloud iam workload-identity-pools providers create-oidc github "${opts[@]}" \
    --issuer-uri=https://token.actions.githubusercontent.com \
    --attribute-mapping="google.subject=assertion.sub,attribute.repository_id=assertion.repository_id" \
    --attribute-condition="$condition" 2>&1) || {
      if [[ "$creation" != *ALREADY_EXISTS* ]]; then echo "$creation" >&2; exit 1; fi
    }
fi
# A successful create can precede visibility in the read API.
for delay in 0 3 5 10 15 30 45 60 60 60; do
  sleep "$delay"
  if result=$(read_provider 2>&1); then
    if jq -e '.state == "ACTIVE" and (.disabled != true)' <<<"$result" >/dev/null; then break; fi
  elif [[ "$result" != *NOT_FOUND* ]]; then
    echo "$result" >&2
    exit 1
  fi
  echo "Waiting for the GitHub provider to become available..."
done
if ! jq -e --arg expected "$condition" '
  .state == "ACTIVE" and (.disabled != true) and
  .oidc.issuerUri == "https://token.actions.githubusercontent.com" and
  .attributeMapping["attribute.repository_id"] == "assertion.repository_id" and
  .attributeCondition == $expected' <<<"$result" >/dev/null; then
  echo "Provider unavailable or configuration differs. No roles were granted." >&2
  echo "$result" >&2
  exit 1
fi
echo "GitHub provider verified. Configuring deployment permissions..."
for role in firebasehosting.admin serviceusage.apiKeysViewer; do
  gcloud projects add-iam-policy-binding "$project" --member="serviceAccount:$account" --role="roles/$role" --condition=None --quiet >/dev/null
done
gcloud iam service-accounts add-iam-policy-binding "$account" --project="$project" \
  --role=roles/iam.workloadIdentityUser \
  --member="principalSet://iam.googleapis.com/projects/$number/locations/global/workloadIdentityPools/$pool/attribute.repository_id/1512097399" >/dev/null
echo "Google authorization configured. Run Publish Folio to Firebase on main in GitHub Actions."
