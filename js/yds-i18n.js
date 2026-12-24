/* Aibic YDS Arapça — 17 Dilli Arayüz Çeviri Katmanı (js/yds-i18n.js)
 * Uygulama arayüzünü (menüler, sekmeler, butonlar, istatistikler, oyun/çalışma kontrolleri)
 * 17 dile çevirir; Türkiye'ye özgü YDS/YÖKDİL sınav soruları ve Türkçe açıklamalar orijinal kalır.
 */
(function (global) {
  'use strict';

  var CORE = global.AIBIC_I18N;
  if (!CORE) return;

  var loadDict = CORE.createLoader('js/i18n', '20261241');
  var activeDict = null;
  var activeLang = CORE.getLang('tr');
  var applying = false;

  var origTextMap = new WeakMap();
  var origAttrMap = new WeakMap();
  var origTitle = null;
  var origDesc = null;

  function norm(s) {
    return String(s || '').replace(/\s+/g, ' ').trim();
  }

  function isSkippedEl(el) {
    if (!el || el.nodeType !== 1) return true;
    var tag = el.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'SVG' || tag === 'CODE' || tag === 'PRE') return true;
    if (el.getAttribute('lang') === 'ar' || el.getAttribute('dir') === 'rtl') return true;
    // Arayüz Arapçayken <html lang="ar"> da eşleşir; bütün sayfa atlanmasın
    var skip = el.closest && el.closest('.aibic-lp, .aibic-lp-grid, [lang="ar"], .ar, .q-stem, .q-body, .q-exp, .exp-box, .pas-ar, .read-ar, .q-opts');
    if (skip && skip !== document.documentElement) return true;
    return false;
  }

  function translateTree(root) {
    if (!root || !activeDict || activeLang === 'tr') return;
    var tMap = activeDict.t || {};
    var pMap = activeDict.p || []; // prefix/pattern pairs [[trPrefix, localizedPrefix]]

    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var node;
    var nodes = [];
    while ((node = walker.nextNode())) nodes.push(node);

    for (var i = 0; i < nodes.length; i++) {
      node = nodes[i];
      var parent = node.parentElement;
      if (!parent || isSkippedEl(parent)) continue;
      var raw = origTextMap.has(node) ? origTextMap.get(node) : node.nodeValue;
      var k = norm(raw);
      if (!k) continue;

      var mapped = null;
      if (Object.prototype.hasOwnProperty.call(tMap, k)) {
        mapped = tMap[k];
      } else if (pMap.length) {
        for (var pi = 0; pi < pMap.length; pi++) {
          var pref = pMap[pi][0];
          if (k.indexOf(pref) === 0 && k.length > pref.length) {
            mapped = pMap[pi][1] + k.slice(pref.length);
            break;
          }
        }
      }
      if (mapped !== null && mapped !== k) {
        if (!origTextMap.has(node)) origTextMap.set(node, raw);
        var lead = (raw.match(/^\s*/) || [''])[0];
        var trail = (raw.match(/\s*$/) || [''])[0];
        var nextVal = lead + mapped + trail;
        if (node.nodeValue !== nextVal) node.nodeValue = nextVal;
      }
    }

    var attrNames = ['placeholder', 'aria-label', 'title'];
    var els = root.querySelectorAll ? root.querySelectorAll('[placeholder],[aria-label],[title]') : [];
    for (var a = 0; a < els.length; a++) {
      var el = els[a];
      if (isSkippedEl(el)) continue;
      for (var n = 0; n < attrNames.length; n++) {
        var an = attrNames[n];
        if (!el.hasAttribute(an)) continue;
        var rec = origAttrMap.get(el);
        var origVal = (rec && an in rec) ? rec[an] : el.getAttribute(an);
        var av = norm(origVal);
        if (Object.prototype.hasOwnProperty.call(tMap, av)) {
          if (!rec) { rec = {}; origAttrMap.set(el, rec); }
          if (!(an in rec)) rec[an] = origVal;
          if (el.getAttribute(an) !== tMap[av]) el.setAttribute(an, tMap[av]);
        }
      }
    }
  }

  function restoreTree(root) {
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var node;
    while ((node = walker.nextNode())) {
      if (origTextMap.has(node)) {
        var orig = origTextMap.get(node);
        if (node.nodeValue !== orig) node.nodeValue = orig;
      }
    }
    var els = root.querySelectorAll ? root.querySelectorAll('[placeholder],[aria-label],[title]') : [];
    for (var i = 0; i < els.length; i++) {
      var rec = origAttrMap.get(els[i]);
      if (!rec) continue;
      for (var k in rec) {
        if (Object.prototype.hasOwnProperty.call(rec, k)) els[i].setAttribute(k, rec[k]);
      }
    }
  }

  function updateExamNotice() {
    var note = document.getElementById('ydsLangNote');
    if (activeLang === 'tr' || !activeDict || !activeDict._examNote) {
      if (note) note.hidden = true;
      return;
    }
    if (!note) {
      var main = document.getElementById('mainContent');
      if (!main) return;
      note = document.createElement('div');
      note.id = 'ydsLangNote';
      note.style.cssText = 'margin:0 0 12px;padding:9px 14px;border-radius:10px;border:1px solid var(--line,rgba(214,176,94,.25));background:var(--gold-soft,rgba(214,176,94,.08));font-size:.83rem;color:var(--muted,inherit);line-height:1.45';
      main.insertBefore(note, main.firstChild);
    }
    note.textContent = activeDict._examNote;
    note.hidden = false;
  }

  function applyFull() {
    if (applying) return;
    applying = true;
    try {
      if (origTitle === null) origTitle = document.title || '';
      if (origDesc === null) {
        var md = document.querySelector('meta[name="description"]');
        origDesc = md ? (md.getAttribute('content') || '') : '';
      }
      if (activeLang === 'tr' || !activeDict) {
        document.title = origTitle;
        var md0 = document.querySelector('meta[name="description"]');
        if (md0 && origDesc) md0.setAttribute('content', origDesc);
        restoreTree(document.body);
      } else {
        if (activeDict._title) document.title = activeDict._title;
        var md1 = document.querySelector('meta[name="description"]');
        if (md1 && activeDict._desc) md1.setAttribute('content', activeDict._desc);
        translateTree(document.body);
      }
      updateExamNotice();
    } finally {
      applying = false;
    }
  }

  var pendingRaf = 0;
  function scheduleApply() {
    if (applying || activeLang === 'tr' || !activeDict || pendingRaf) return;
    pendingRaf = global.requestAnimationFrame(function () {
      pendingRaf = 0;
      applyFull();
    });
  }

  var observer = null;
  function ensureObserver() {
    if (observer || typeof MutationObserver === 'undefined') return;
    observer = new MutationObserver(function () {
      if (!applying && activeLang !== 'tr' && activeDict) scheduleApply();
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  function activateLang(newLang) {
    activeLang = newLang;
    CORE.applyHtmlAttrs(activeLang);
    if (activeLang === 'tr') {
      activeDict = null;
      applyFull();
      return;
    }
    loadDict(activeLang).then(function (dict) {
      if (CORE.getLang() !== activeLang) return;
      activeDict = dict;
      applyFull();
      ensureObserver();
    });
  }

  function init() {
    var slot = document.getElementById('langSlot');
    if (slot) CORE.mountPicker(slot);
    CORE.onChange(activateLang);
    if (activeLang !== 'tr') activateLang(activeLang);
    else CORE.applyHtmlAttrs('tr');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
