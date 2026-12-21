#!/usr/bin/env node
// İlk açılışta büyük veri dosyalarını indirmeden ana sayfa ve seviye yolu sayımlarını
// sağlamak için hafif js/data/META.js dosyasını üretir (Görev 1 & Görev 9).
const fs = require('fs');
const vm = require('vm');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'js', 'data');
const ctx = { window: {} };
vm.createContext(ctx);
for (const f of ['Q.js', 'B.js', 'V.js', 'KW.js', 'KD.js', 'G.js']) {
  vm.runInContext(fs.readFileSync(path.join(DATA_DIR, f), 'utf8'), ctx);
}
const { Q, B, V, KW, KD, G } = ctx.window.YDS_DATA;

const norm = s => String(s || '')
  .replace(/[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]/g, '')
  .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').trim();

const seen = new Set();
const add = s => { const n = norm(s); if (n) seen.add(n); };
V.forEach(r => add(r[1]));
(KD.fiil || []).forEach(x => add(x.v + ' ' + x.p));
(KW.kel || []).forEach(r => add(r[1]));
(KW.fi || []).forEach(r => add(r[1]));
(KD.edat || []).forEach(x => add(x.ar));
(KD.bag || []).forEach(x => add(x.ar));

const LV_IDS = { A1: [], A2: [], B1: [], B2: [], C1: [] };
const CAT_MAP = {};
const CAT_IDS = {};
const Q_CATS_SET = new Set();
B.forEach((q, i) => {
  const id = 'b' + i;
  if (LV_IDS[q.lv]) LV_IDS[q.lv].push(id);
  CAT_MAP[id] = q.c;
});
Q.forEach((q, i) => {
  if (!q) return;
  const id = 'q' + i;
  CAT_MAP[id] = q.c;
  if (q.c) Q_CATS_SET.add(q.c);
  if (!q.hidden) {
    if (LV_IDS[q.lv]) LV_IDS[q.lv].push(id);
    if (q.c) {
      if (!CAT_IDS[q.c]) CAT_IDS[q.c] = [];
      CAT_IDS[q.c].push(id);
    }
  }
});

const Q_CATS = [...Q_CATS_SET].sort();
const meta = {
  Q_LEN: Q.filter(q => q && !q.hidden).length,
  B_LEN: B.length,
  V_LEN: V.length,
  VOCAB_TOTAL: seen.size,
  G_TITLES: G.map(g => g.t),
  LV_IDS,
  CAT_MAP,
  CAT_IDS,
  Q_CATS
};

const out = 'window.YDS_META=' + JSON.stringify(meta) + ';\n';
fs.writeFileSync(path.join(DATA_DIR, 'META.js'), out);
console.log('META.js üretildi:', (Buffer.byteLength(out) / 1024).toFixed(1) + ' KB',
  'LV:', Object.fromEntries(Object.entries(LV_IDS).map(([k, v]) => [k, v.length])),
  'Q_CATS:', Q_CATS.length,
  'VOCAB_TOTAL:', seen.size);
