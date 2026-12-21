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

for (const name of ['index.html', 'deneme1.html', 'manifest.webmanifest', 'version.json', 'css', 'fonts', 'js', 'img', 'icons']) {
  const src = path.join(ROOT, name);
  if (fs.existsSync(src)) fs.cpSync(src, path.join(OUT, name), { recursive: true });
}
// Uygulama artık kategori bazlı js/data/q/*.js parçalarını kullandığı için monolitik Q.js paket dışı bırakılır
const monoQ = path.join(OUT, 'js', 'data', 'Q.js');
if (fs.existsSync(monoQ)) fs.rmSync(monoQ, { force: true });

// Yerel APK içinde eski Service Worker önbelleği varsa kendini temizleyip kaldıran sw.js yaz
fs.writeFileSync(path.join(OUT, 'sw.js'),
  `self.addEventListener('install',()=>self.skipWaiting());` +
  `self.addEventListener('activate',e=>{e.waitUntil(` +
  `caches.keys().then(ks=>Promise.all(ks.map(k=>caches.delete(k))))` +
  `.then(()=>self.registration.unregister())` +
  `.then(()=>self.clients.matchAll({type:'window'}))` +
  `.then(cs=>cs.forEach(c=>{if(c.navigate)c.navigate(c.url);}))` +
  `);});\n`
);

let buildMeta = { version: APP_VERSION || '1.0.0', code: 0 };
try {
  const vj = JSON.parse(fs.readFileSync(path.join(ROOT, 'version.json'), 'utf8'));
  buildMeta = { version: APP_VERSION || vj.version || '1.0.0', code: Number(vj.code) || 0 };
} catch (_) {}

{
  const idxPath = path.join(OUT, 'index.html');
  let html = fs.readFileSync(idxPath, 'utf8');
  html = html.replace('</head>', `<script>window.__APP_VERSION__=${JSON.stringify(buildMeta.version)};window.__APP_BUILD__=${JSON.stringify(buildMeta)};</script>\n</head>`);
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
