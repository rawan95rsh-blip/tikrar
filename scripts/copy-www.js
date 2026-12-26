const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const dest = path.join(root, 'www');
const files = [
  'index.html', 'app.css', 'app.js', 'cloud.js', 'config.js',
  'engine.js', 'mushaf.js', 'groups.js', 'social.js', 'notify.js', 'sw.js',
  'privacy.html', 'support.html', 'manifest.webmanifest',
];
const dirs = ['data', 'icons'];

fs.rmSync(dest, { recursive: true, force: true });
fs.mkdirSync(dest, { recursive: true });

for (const file of files) {
  fs.copyFileSync(path.join(root, file), path.join(dest, file));
}
for (const dir of dirs) {
  fs.cpSync(path.join(root, dir), path.join(dest, dir), { recursive: true });
}

const icon = path.join(root, 'resources', 'icon.png');
if (fs.existsSync(icon)) fs.copyFileSync(icon, path.join(dest, 'icon.png'));
