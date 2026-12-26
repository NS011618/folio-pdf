const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, 'hosting-dist');
const files = ['index.html', 'app.js', 'converters.js', 'pdf-lib.min.js', 'jszip.min.js',
  'pdf.min.mjs', 'pdf.worker.min.mjs', 'ads.txt', 'licenses.txt'];
fs.mkdirSync(root, {recursive:true});
for (const name of fs.readdirSync(root)) {
  if (!files.includes(name)) throw Error('Unexpected file in hosting-dist: ' + name);
}
for (const name of files) {
  fs.copyFileSync(path.join(__dirname,name), path.join(root,name));
}

// Refresh changed scripts even if a browser cached the previous release.
const { createHash } = require('node:crypto');
const index = path.join(root, 'index.html');
const html = fs.readFileSync(index, 'utf8').replace(/src="([\w.-]+\.js)"/g, (_, name) => {
  const version = createHash('sha256').update(fs.readFileSync(path.join(root, name))).digest('hex').slice(0, 16);
  return 'src="' + name + '?v=' + version + '"';
});
fs.writeFileSync(index, html);
