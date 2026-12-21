#!/usr/bin/env node
// Aibic YDS Arapça — Soru bankası ve okuma parçaları otomatik tutarlılık taraması
// Kullanım: node scripts/check-questions.js

const fs = require('fs');
const vm = require('vm');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'js', 'data');

const ctx = { window: {} };
vm.createContext(ctx);
for (const f of ['Q.js', 'B.js', 'R.js', 'PAS.js', 'G.js', 'S.js', 'V.js', 'KW.js', 'KD.js']) {
  vm.runInContext(fs.readFileSync(path.join(DATA_DIR, f), 'utf8'), ctx);
}
const { Q, B, R, PAS, G } = ctx.window.YDS_DATA;

const hasAr = s => /[\u0600-\u06FF]/.test(s || '');
const hasTr = s => /[çğıöşüÇĞİÖŞÜ]|[a-zA-Z]{4,}/.test(s || '');
const stripDiac = s => String(s || '').replace(/[\u064B-\u065F\u0670\u0640]/g, '');
const SPLIT = /(?<=[^.][.؟!])\s+/;

const report = {
  counts: { Q: Q.length, B: B.length, R: R.length, PAS: PAS.length, G: G.length },
  critical: [],
  warnings: [],
  reading: []
};

// 1. Q.js kontrolü
const optSetMap = new Map();
const stemMap = new Map();

Q.forEach((q, i) => {
  const id = 'q' + i;
  if (!q || typeof q !== 'object') return report.critical.push({ id, code: 'invalid_obj' });
  if (q.hidden) return;
  if (!q.s || typeof q.s !== 'string' || !q.s.trim()) report.critical.push({ id, code: 'empty_stem' });
  if (!Array.isArray(q.o) || q.o.length !== 5) {
    report.critical.push({ id, code: 'opt_count', detail: q.o ? q.o.length : null });
  } else {
    const trimmed = q.o.map(x => String(x || '').trim().replace(/\s+/g, ' '));
    if (trimmed.some(x => !x)) report.critical.push({ id, code: 'empty_opt', detail: q.o });
    if (new Set(trimmed).size !== 5) report.critical.push({ id, code: 'dup_opt_exact', detail: q.o });
    const oKey = trimmed.join(' || ');
    if (q.c !== 'ilgisiz') {
      if (!optSetMap.has(oKey)) optSetMap.set(oKey, []);
      optSetMap.get(oKey).push(id);
    }
  }
  if (!Number.isInteger(q.a) || q.a < 0 || q.a > 4) {
    report.critical.push({ id, code: 'bad_answer_idx', detail: q.a });
  }
  if (q.pi !== undefined) {
    if (typeof q.pi !== 'number' || q.pi < 0 || q.pi >= PAS.length) {
      report.critical.push({ id, code: 'bad_pi', detail: q.pi });
    } else if (q.c === 'cloze') {
      const m = q.s.match(/\((\d+)\)/);
      if (!m || !PAS[q.pi].includes('(' + m[1] + ')')) {
        report.critical.push({ id, code: 'missing_cloze_blank', detail: `${q.s} not in PAS[${q.pi}]` });
      }
    }
  }

  const allText = [q.s, ...(q.o || []), q.e || ''].join(' ');
  if (/\uFFFD|[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(allText)) {
    report.critical.push({ id, code: 'corrupt_char' });
  }
  if (/\[\?|\?\?\?/.test(allText)) {
    report.critical.push({ id, code: 'editorial_marker', detail: allText.match(/\[\?[^\]]*\]|\?\?\?/g) });
  }
  const arFields = [q.s, ...(q.tr || q.c === 'ilgisiz' ? [] : (q.o || []))].join(' ');
  if (/\u06CC/.test(arFields)) {
    report.critical.push({ id, code: 'persian_ye', detail: arFields.match(/\u06CC/g) });
  } else if (/[گچپژک]/.test(arFields)) {
    report.warnings.push({ id, code: 'persian_char', detail: arFields.match(/[گچپژک]/g) });
  }
  if (Array.isArray(q.w) && Number.isInteger(q.a) && typeof q.w[q.a] === 'string' && /^Doğru cevap:\s*Doğru cevap\b/i.test(q.w[q.a])) {
    report.critical.push({ id, code: 'dup_dogru_prefix' });
  }
  if (q.c === 'tamam' && !/[-_…\.]{2,}/.test(q.s || '')) {
    report.critical.push({ id, code: 'tamam_no_blank', detail: q.s.slice(0, 60) });
  }
  if (/ÖRNEK ÇÖZÜM|ÇÖZÜMLÜ ÖRNEK|tesbit edilmelidir|incelenmelidir|kestirilmelidir|belirlenmelidir/i.test(q.s)) {
    report.critical.push({ id, code: 'book_intro_leak', detail: q.s.slice(0, 90) });
  }
  if (!hasAr(q.s) && hasTr(q.s) && !q.stemTr) {
    report.warnings.push({ id, code: 'missing_stemTr', detail: q.c });
  }
  const optsAreTr = Array.isArray(q.o) && q.o.every(o => !hasAr(o) && hasTr(o));
  if (optsAreTr && !q.tr && q.c !== 'ilgisiz') {
    report.warnings.push({ id, code: 'missing_tr', detail: q.c });
  }

  const sKey = (q.s || '').trim().replace(/\s+/g, ' ');
  if (!stemMap.has(sKey)) stemMap.set(sKey, []);
  stemMap.get(sKey).push(id);
});

for (const [k, ids] of optSetMap) {
  if (ids.length > 1) {
    report.warnings.push({ id: ids.join(','), code: 'same_options_pair', detail: k.slice(0, 80) });
  }
}

// 2. B.js kontrolü
B.forEach((q, i) => {
  const id = 'b' + i;
  if (!q.lv || !['A1', 'A2', 'B1', 'B2', 'C1'].includes(q.lv)) report.critical.push({ id, code: 'bad_lv', detail: q.lv });
  if (!Array.isArray(q.o) || q.o.length !== 5) report.critical.push({ id, code: 'opt_count' });
  const a = q.a == null ? 0 : q.a;
  if (!Number.isInteger(a) || a < 0 || a > 4) report.critical.push({ id, code: 'bad_answer_idx', detail: q.a });
  if (!Array.isArray(q.w) || q.w.length !== 5) report.critical.push({ id, code: 'w_count' });
  const trimmed = (q.o || []).map(x => String(x || '').trim().replace(/\s+/g, ' '));
  if (new Set(trimmed).size !== 5) report.critical.push({ id, code: 'dup_opt_exact', detail: q.o });
});

// 3. R.js kontrolü (cümle bölme kuralı = tr.length)
R.forEach(p => {
  let n = 0;
  p.p.split('\n').forEach(par => { n += par.split(SPLIT).length; });
  const trLen = Array.isArray(p.tr) ? p.tr.length : 0;
  const ok = n === trLen;
  report.reading.push({ id: p.id, lv: p.lv, tip: p.tip, sents: n, trLen, qCount: (p.q || []).length, ok });
  if (!ok) report.critical.push({ id: p.id, code: 'reading_tr_mismatch', detail: `sents=${n} tr=${trLen}` });
  (p.q || []).forEach((q, qi) => {
    if (!Array.isArray(q.o) || q.o.length !== 5) report.critical.push({ id: `${p.id}-q${qi}`, code: 'opt_count' });
    if (!Number.isInteger(q.a) || q.a < 0 || q.a > 4) report.critical.push({ id: `${p.id}-q${qi}`, code: 'bad_answer_idx' });
  });
});

// Özet yazdır
console.log('=== Aibic YDS Veri Tutarlılık Raporu ===');
console.log('Sayım:', report.counts);
console.log('Kritik sorunlar:', report.critical.length);
const critByCode = {};
report.critical.forEach(x => { critByCode[x.code] = (critByCode[x.code] || 0) + 1; });
console.log('Kritik dağılım:', critByCode);

const warnByCode = {};
report.warnings.forEach(x => { warnByCode[x.code] = (warnByCode[x.code] || 0) + 1; });
console.log('Uyarılar:', report.warnings.length, warnByCode);

const rBad = report.reading.filter(x => !x.ok);
console.log(`Okuma parçaları (R.js): ${report.reading.length} parça, tr eşleşmesi hatalı: ${rBad.length}`);

const dupStems = [...stemMap.entries()].filter(([, v]) => v.length > 1);
console.log(`Tekrarlayan gövde metni grupları (Q.js): ${dupStems.length}`);

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(report, null, 2));
}

process.exit(report.critical.length > 0 || rBad.length > 0 ? 1 : 0);
