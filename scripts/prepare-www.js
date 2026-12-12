// Web dosyalarını Capacitor'un okuyacağı www/ klasörüne kopyalar;
// esbuild mevcutsa www/ içindeki JS ve CSS dosyalarını küçültür (kaynaklar okunabilir kalır).
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'www');
const APP_VERSION = process.env.APP_VERSION || '';

let esbuild = null;
try { esbuild = require('esbuild'); } catch (_) {}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

for (const name of ['index.html', 'deneme1.html', 'manifest.webmanifest', 'sw.js', 'css', 'fonts', 'js', 'img', 'icons']) {
  const src = path.join(ROOT, name);
  if (fs.existsSync(src)) fs.cpSync(src, path.join(OUT, name), { recursive: true });
}

if (APP_VERSION) {
  const idxPath = path.join(OUT, 'index.html');
  let html = fs.readFileSync(idxPath, 'utf8');
  html = html.replace('</head>', `<script>window.__APP_VERSION__=${JSON.stringify(APP_VERSION)};</script>\n</head>`);
  fs.writeFileSync(idxPath, html);
}

function walk(dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

if (esbuild) {
  const files = walk(OUT).filter(f => /\.(js|css)$/.test(f) && !f.endsWith('sw.js'));
  let before = 0, after = 0;
  for (const f of files) {
    const raw = fs.readFileSync(f, 'utf8');
    before += Buffer.byteLength(raw);
    const loader = f.endsWith('.css') ? 'css' : 'js';
    const res = esbuild.transformSync(raw, { loader, minify: true, charset: 'utf8', target: 'es2020' });
    fs.writeFileSync(f, res.code);
    after += Buffer.byteLength(res.code);
  }
  const saved = before ? ((1 - after / before) * 100).toFixed(1) : '0';
  console.log(`www hazır (esbuild küçültme: ${(before / 1024).toFixed(1)} KB → ${(after / 1024).toFixed(1)} KB, %${saved} tasarruf)`);
} else {
  console.log('www hazır (küçültmesiz — esbuild kurulu değil)');
}
