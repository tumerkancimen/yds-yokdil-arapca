#!/usr/bin/env node
// Monolitik js/data/Q.js dosyasını indeksleri (q0..qN) birebir koruyarak
// kategori bazlı js/data/q/<kategori>.js parçalarına böler.
// Kullanım:
//   node scripts/split-q.js         -> parçaları üretir
//   node scripts/split-q.js --check -> mevcut parçaların Q.js ile birebir eşleştiğini doğrular
const fs = require('fs');
const vm = require('vm');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'js', 'data');
const OUT_DIR = path.join(DATA_DIR, 'q');
const Q_PATH = path.join(DATA_DIR, 'Q.js');

const loadQ = () => {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(Q_PATH, 'utf8'), ctx);
  return ctx.window.YDS_DATA.Q;
};

const Q = loadQ();
const byCat = new Map();
Q.forEach((q, i) => {
  if (!q || typeof q !== 'object') return;
  const cat = String(q.c || 'diger').trim();
  if (!byCat.has(cat)) byCat.set(cat, []);
  byCat.get(cat).push([i, q]);
});

const renderChunk = (cat, entries) => {
  const lines = [
    `window.YDS_DATA=window.YDS_DATA||{};window.YDS_DATA.Q=window.YDS_DATA.Q||[];window.YDS_Q_LOADED=window.YDS_Q_LOADED||{};`,
    `(function(Q){`
  ];
  for (const [idx, obj] of entries) {
    lines.push(`Q[${idx}]=${JSON.stringify(obj)};`);
  }
  lines.push(`})(window.YDS_DATA.Q);`);
  lines.push(`window.YDS_Q_LOADED[${JSON.stringify(cat)}]=true;\n`);
  return lines.join('\n');
};

if (process.argv.includes('--check')) {
  const expectedFiles = new Set([...byCat.keys()].map(c => c + '.js'));
  const existingFiles = fs.existsSync(OUT_DIR)
    ? fs.readdirSync(OUT_DIR).filter(f => f.endsWith('.js'))
    : [];
  const errs = [];
  for (const f of expectedFiles) {
    if (!existingFiles.includes(f)) errs.push(`Eksik parça: js/data/q/${f}`);
  }
  for (const f of existingFiles) {
    if (!expectedFiles.has(f)) errs.push(`Fazla parça: js/data/q/${f}`);
  }
  const rebuilt = { window: {} };
  vm.createContext(rebuilt);
  for (const cat of byCat.keys()) {
    const p = path.join(OUT_DIR, cat + '.js');
    if (fs.existsSync(p)) vm.runInContext(fs.readFileSync(p, 'utf8'), rebuilt);
  }
  const RQ = (rebuilt.window.YDS_DATA && rebuilt.window.YDS_DATA.Q) || [];
  if (RQ.length !== Q.length) {
    errs.push(`Dizi uzunluğu uyuşmuyor: Q.js=${Q.length}, parçalar=${RQ.length}`);
  } else {
    for (let i = 0; i < Q.length; i++) {
      if (JSON.stringify(RQ[i]) !== JSON.stringify(Q[i])) {
        errs.push(`Soru q${i} parça içeriği Q.js ile uyuşmuyor`);
        if (errs.length > 10) break;
      }
    }
  }
  for (const cat of byCat.keys()) {
    if (!rebuilt.window.YDS_Q_LOADED || !rebuilt.window.YDS_Q_LOADED[cat]) {
      errs.push(`YDS_Q_LOADED['${cat}'] işaretlenmemiş`);
    }
  }
  if (errs.length) {
    console.error('split-q --check HATASI:\n' + errs.join('\n'));
    process.exit(1);
  }
  console.log(`split-q --check OK (${byCat.size} kategori, ${Q.length} soru, indeksler birebir eşleşiyor)`);
  process.exit(0);
}

fs.rmSync(OUT_DIR, { recursive: true, force: true });
fs.mkdirSync(OUT_DIR, { recursive: true });
let totalBytes = 0;
for (const [cat, entries] of [...byCat.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
  const code = renderChunk(cat, entries);
  fs.writeFileSync(path.join(OUT_DIR, cat + '.js'), code, 'utf8');
  const kb = (Buffer.byteLength(code) / 1024).toFixed(1);
  totalBytes += Buffer.byteLength(code);
  console.log(`  js/data/q/${cat}.js: ${entries.length} soru (${kb} KB)`);
}
console.log(`Toplam ${byCat.size} kategori parçası üretildi (${(totalBytes / 1024).toFixed(1)} KB)`);
