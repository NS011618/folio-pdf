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
if ! gcloud iam workload-identity-pools describe "$pool" "${opts[@]}" >/dev/null 2>&1; then
  gcloud iam workload-identity-pools create "$pool" "${opts[@]}"
fi
opts+=(--workload-identity-pool="$pool")
condition="assertion.repository_owner_id == '96785237' && assertion.repository_id == '1512097399' && assertion.ref == 'refs/heads/main' && assertion.workflow_ref == 'NS011618/folio-pdf/.github/workflows/folio-firebase.yml@refs/heads/main'"
if ! gcloud iam workload-identity-pools providers describe github "${opts[@]}" >/dev/null 2>&1; then
  gcloud iam workload-identity-pools providers create-oidc github "${opts[@]}" \
    --issuer-uri=https://token.actions.githubusercontent.com \
    --attribute-mapping="google.subject=assertion.sub,attribute.repository_id=assertion.repository_id" \
    --attribute-condition="$condition"
fi
test "$(gcloud iam workload-identity-pools providers describe github "${opts[@]}" --format='value(attributeCondition)')" = "$condition"
for role in firebasehosting.admin serviceusage.apiKeysViewer; do
  gcloud projects add-iam-policy-binding "$project" --member="serviceAccount:$account" --role="roles/$role" --condition=None --quiet >/dev/null
done
gcloud iam service-accounts add-iam-policy-binding "$account" --project="$project" \
  --role=roles/iam.workloadIdentityUser \
  --member="principalSet://iam.googleapis.com/projects/$number/locations/global/workloadIdentityPools/$pool/attribute.repository_id/1512097399" >/dev/null
echo "Google authorization configured. Run Publish Folio to Firebase on main in GitHub Actions."
