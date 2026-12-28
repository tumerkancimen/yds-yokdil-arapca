/* Okuma parçaları — seviyeli (A1–C1) sorusuz Arapça okuma metinleri.
   Herhangi bir Arapça cümleye tıklanınca Türkçe çevirisi hemen altında açılır.
   Veri: window.YDS_DATA.R (js/data/R.js).
   Okuma takibi: YDS.st('rRead',{}) altında {'r1':true}. */
(function(){'use strict';
  const Y=window.YDS;if(!Y)return;
  const esc=Y.esc;
  const LABEL={
    okuma:'Arapça okuma parçası',
    haber:'Arapça haber metni',
    modern:'Uzun modern Arapça metin'
  };
  const TIPAD={okuma:'Okuma',haber:'Haber',modern:'Modern metin'};
  const LVS=['A1','A2','B1','B2','C1'];
  const LV_ORD={A1:0,A2:1,B1:2,B2:3,C1:4};
  const DIAC=/[\u064B-\u065F\u0670\u06D6-\u06ED]/g;
  const hasH=s=>DIAC.test(String(s||''));
  const stripH=s=>String(s||'').replace(DIAC,'');
  let fLv='all',fTip='all';
  let cur=null;
  let trOpen=new Set();
  const SPLIT=/(?<=[^.][.؟!])\s+/;

  function wordCount(p){
    return String(p.p||'').trim().split(/\s+/).filter(Boolean).length;
  }
  function sentCount(p){
    let n=0;String(p.p||'').split('\n').forEach(x=>{if(x.trim())n+=x.split(SPLIT).length;});
    return n;
  }
  function estMins(words){
    return Math.max(1,Math.round(words/55));
  }
  function showH(){
    const s=Y.st('showH',true);
    return s!==false;
  }
  function fmtAr(text,allowStrip){
    if(!allowStrip||showH())return esc(text);
    return esc(stripH(text));
  }

  function injectCss(){
    if(document.getElementById('rd-css'))return;
    const s=document.createElement('style');s.id='rd-css';
    s.textContent=`
#readBox .rd-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 10px;flex-wrap:wrap}
#readBox .rd-card{display:block;width:100%;text-align:start;cursor:pointer;font:inherit;color:inherit;background:var(--paper);border:1px solid var(--line);border-radius:var(--radius);padding:14px 16px;margin:0 0 10px;box-shadow:var(--shadow);min-height:44px;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
@media (hover:hover) and (pointer:fine){#readBox .rd-card:hover{border-color:var(--accent)}}
#readBox .rd-card .rd-t{display:block;font-family:var(--ar);direction:rtl;text-align:right;font-size:1.38rem;line-height:1.75;margin:2px 0 6px}
#readBox .rd-meta{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
#readBox .rd-meta .rd-st{margin-inline-start:auto;font-size:.875rem;color:var(--muted);font-weight:600}
#readBox .rd-meta .rd-st.ok{color:var(--ok)}
#readBox .rd-info{display:flex;gap:10px;flex-wrap:wrap;font-size:.875rem;color:var(--muted);margin-top:6px}
#readBox .rd-label{font-size:.875rem;color:var(--muted);margin:4px 0 10px}
#readBox .rd-hint{font-size:.88rem;color:var(--ink);background:var(--accent-soft);border-radius:10px;padding:8px 12px;margin:0 0 12px}
#readBox .rd-text{background:var(--gold-soft);border-radius:12px;padding:16px 18px;margin:0 0 12px}
#readBox .rd-text .ar{margin:0 0 12px;font-size:1.42em;line-height:2.35;text-align:right}
#readBox .rd-text .ar:last-child{margin-bottom:0}
#readBox .rd-text .sent{cursor:pointer;border-radius:6px;padding:1px 3px;transition:background .12s;-webkit-box-decoration-break:clone;box-decoration-break:clone;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
#readBox .rd-text .sent.open{background:var(--accent-soft)}
@media (hover:hover) and (pointer:fine){#readBox .rd-text .sent.has-tr:hover{background:var(--accent-soft)}}
#readBox .rd-text .rd-tr{display:block;direction:ltr;text-align:left;font-family:var(--sans);font-size:.95rem;line-height:1.58;color:var(--ink);border-inline-start:3px solid var(--accent);background:var(--paper);border-radius:8px;padding:9px 13px;margin:6px 0 12px}
#readBox .rd-text .rd-tr[hidden]{display:none}
#readBox .rd-text .rd-irab{display:inline-flex;align-items:center;gap:4px;margin-top:6px;font-size:.82rem;font-weight:600;color:var(--accent);text-decoration:none;border:1px solid var(--line);border-radius:7px;padding:4px 10px;background:var(--accent-soft)}
#readBox .rd-text .rd-irab:hover{border-color:var(--accent);text-decoration:underline}
#readBox .rd-sent-spk{display:inline-flex;align-items:center;justify-content:center;gap:4px;margin-inline-end:6px;margin-top:6px;padding:4px 9px;border-radius:7px;border:1px solid var(--line);background:var(--paper);color:var(--ink-soft);font:600 .8rem var(--sans);cursor:pointer;vertical-align:middle}
#readBox .rd-sent-spk:hover,#readBox .rd-sent-spk.on{border-color:var(--accent);background:var(--accent);color:var(--on-accent)}
#readBox .rd-audio-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:6px 0 10px}
#readBox .rd-title{font-family:var(--ar);direction:rtl;text-align:right;font-size:1.68rem;line-height:2;margin:6px 0 0}
#readBox .rd-btns{display:flex;gap:8px;justify-content:space-between;flex-wrap:wrap;margin-top:14px}
#readBox .rd-src{font-size:.875rem;color:var(--muted);margin:0 0 10px;line-height:1.5;word-break:break-word}
`;
    document.head.appendChild(s);
  }

  const data=()=>{
    const arr=((window.YDS_DATA&&window.YDS_DATA.R)||[]).slice();
    arr.sort((a,b)=>(LV_ORD[a.lv]??9)-(LV_ORD[b.lv]??9)||wordCount(b)-wordCount(a));
    return arr;
  };
  const readMap=()=>Y.st('rRead',{});
  function box(){return document.getElementById('readBox');}
  function top(){const b=box();if(b&&b.scrollIntoView)b.scrollIntoView({block:'start'});else window.scrollTo(0,0);}
  function filtered(){return data().filter(p=>(fLv==='all'||p.lv===fLv)&&(fTip==='all'||p.tip===fTip));}

  function renderList(){
    const b=box();if(!b)return;cur=null;
    const all=data();
    if(!all.length){b.innerHTML='<div class="card empty">Okuma parçaları yükleniyor…</div>';return;}
    const list=filtered();
    const rm=readMap();
    const readN=all.filter(p=>rm[p.id]).length;
    const chip=(k,cur_,txt,attr)=>`<button type="button" class="chip${cur_===k?' on':''}" data-${attr}="${k}" aria-pressed="${cur_===k}">${txt}</button>`;
    b.innerHTML=`<p class="lead">Seviyeli Arapça okuma parçaları (A1–C1). Soru yoktur: herhangi bir Arapça cümlenin üzerine tıkladığında Türkçe çevirisi hemen altında açılır. (${readN}/${all.length} parça okundu)</p>
    <div class="chips" role="group" aria-label="Seviye süzgeci">${chip('all',fLv,'Tümü','lv')}${LVS.map(l=>chip(l,fLv,l,'lv')).join('')}</div>
    <div class="chips" role="group" aria-label="Tür süzgeci">${chip('all',fTip,'Tümü','tip')}${chip('okuma',fTip,'Okuma','tip')}${chip('haber',fTip,'Haber','tip')}${chip('modern',fTip,'Modern metin','tip')}</div>
    ${list.length?list.map(p=>{
      const done=!!rm[p.id],wc=wordCount(p),mins=estMins(wc),sc=sentCount(p);
      const srcTag=p.kaynak&&p.kaynak.ad?'<span class="pill">BM Haber</span>':'';
      return `<button type="button" class="rd-card" data-id="${esc(p.id)}">
        <span class="rd-t ar">${esc(p.t)}</span>
        <span class="rd-meta">
          <span class="pill gold">${esc(p.lv)}</span>
          <span class="pill">${esc(TIPAD[p.tip]||p.tip)}</span>
          ${srcTag}
          <span class="rd-st${done?' ok':''}">${done?'Okundu':'Tıkla-çevir'}</span>
        </span>
        <span class="rd-info">
          <span>${wc} kelime</span>
          <span>${sc} cümle</span>
          <span>~${mins} dk okuma</span>
        </span>
      </button>`;
    }).join(''):'<div class="card empty">Bu süzgeçle eşleşen parça yok.</div>'}`;
    b.querySelectorAll('[data-lv]').forEach(x=>x.onclick=()=>{fLv=x.dataset.lv;renderList();});
    b.querySelectorAll('[data-tip]').forEach(x=>x.onclick=()=>{fTip=x.dataset.tip;renderList();});
    b.querySelectorAll('.rd-card').forEach(x=>x.onclick=()=>openPassage(x.dataset.id));
  }

  function openPassage(id){
    const p=data().find(x=>x.id===id);if(!p)return;
    cur=p;trOpen=new Set();renderText();top();
  }
  function kaynakHtml(p){
    const k=p&&p.kaynak;if(!k||typeof k!=='object'||!k.ad)return '';
    const meta=[k.ad,k.tarih].filter(Boolean).map(esc).join(', ');
    const u=/^https?:\/\//i.test(String(k.url||''))?String(k.url):'';
    return `<div class="rd-src">Kaynak: ${meta}${u?`<br><a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(u)}</a>`:''}</div>`;
  }
  function trOk(p){
    if(!p||!Array.isArray(p.tr))return false;
    let n=0;p.p.split('\n').forEach(x=>{n+=x.split(SPLIT).length;});
    return n===p.tr.length;
  }
  function textHtml(p){
    const ok=trOk(p),canStrip=hasH(p.p);let n=0;
    return p.p.split('\n').map(par=>{
      const inner=par.split(SPLIT).map(s=>{
        const txt=fmtAr(s,canStrip);
        if(!ok)return txt;
        const i=n++,on=trOpen.has(i);
        const irabLink='https://tumerkancimen.com/irab-motoru/?q='+encodeURIComponent(s.trim());
        return `<span class="sent has-tr${on?' open':''}" data-i="${i}" data-raw="${esc(s.trim())}" tabindex="0" role="button" aria-expanded="${on}">${txt}</span><span class="rd-tr" data-t="${i}"${on?'':' hidden'}><span>${esc(p.tr[i])}</span><br><button type="button" class="rd-sent-spk" data-spk-i="${i}" aria-label="Cümleyi dinle">${window.AIBIC_UI?AIBIC_UI.icon('volume-2',14):''} Cümleyi dinle</button><a class="rd-irab" href="${esc(irabLink)}">İ'râb Motorunda çöz</a></span>`;
      }).join(' ');
      return `<p class="ar" lang="ar">${inner}</p>`;
    }).join('');
  }
  function syncTrBtn(){
    const bt=document.getElementById('rdTrAll');if(!bt||!cur||!Array.isArray(cur.tr))return;
    bt.textContent=trOpen.size>=cur.tr.length?'Tüm Türkçesini gizle':'Tüm Türkçesini göster';
  }
  function setSent(i,on){
    const b=box();if(!b)return;
    const s=b.querySelector('.sent[data-i="'+i+'"]'),t=b.querySelector('.rd-tr[data-t="'+i+'"]');
    if(!s||!t)return;
    if(on){trOpen.add(i);}else{trOpen.delete(i);}
    s.classList.toggle('open',on);s.setAttribute('aria-expanded',on?'true':'false');t.hidden=!on;
  }
  function bindTr(){
    const tx=document.getElementById('rdText'),bt=document.getElementById('rdTrAll'),hs=document.getElementById('rdHSwitch');
    if(hs){
      hs.onchange=()=>{Y.mem().showH=hs.checked;Y.save();renderText();};
    }
    if(!tx||!trOk(cur))return;
    const toggle=s=>{const i=+s.dataset.i;setSent(i,!trOpen.has(i));syncTrBtn();};
    tx.addEventListener('click',e=>{
      const spkBtn=e.target.closest&&e.target.closest('.rd-sent-spk');
      if(spkBtn){
        e.preventDefault();e.stopPropagation();
        const si=+spkBtn.dataset.spkI;
        const sentEl=tx.querySelector('.sent[data-i="'+si+'"]');
        const raw=sentEl?sentEl.dataset.raw:'';
        if(Y.speakQueue&&raw){
          Y.speakQueue([raw],spkBtn,step=>{
            tx.querySelectorAll('.sent.is-speaking').forEach(x=>x.classList.remove('is-speaking'));
            if(step===0&&sentEl)sentEl.classList.add('is-speaking');
          });
        }
        return;
      }
      const s=e.target.closest&&e.target.closest('.sent');if(!s)return;
      const sel=window.getSelection&&window.getSelection();
      if(sel&&!sel.isCollapsed&&String(sel).trim())return;
      toggle(s);
    });
    tx.addEventListener('keydown',e=>{
      if(e.key!=='Enter'&&e.key!==' ')return;
      const s=e.target.closest&&e.target.closest('.sent');if(!s)return;
      e.preventDefault();toggle(s);
    });
    if(bt){bt.onclick=()=>{const on=trOpen.size<cur.tr.length;cur.tr.forEach((_,i)=>setSent(i,on));syncTrBtn();};syncTrBtn();}
  }

  function renderText(){
    const b=box(),p=cur;if(!b||!p)return;
    const pool=filtered();
    const ix=pool.findIndex(x=>x.id===p.id);
    const pv=ix>0?pool[ix-1]:null;
    const nx=ix>=0&&ix<pool.length-1?pool[ix+1]:null;
    const canStrip=hasH(p.p),wc=wordCount(p),rm=readMap(),done=!!rm[p.id];
    const lbl=p.kaynak&&p.kaynak.ad?`Kaynaklı haber metni (${p.kaynak.ad})`:(LABEL[p.tip]||LABEL.okuma);
    b.innerHTML=`<div class="rd-head">
      <button type="button" class="btn ghost small" id="rdBack">‹ Liste</button>
      <button type="button" class="btn small${done?'':' ghost'}" id="rdDone">${done?'Okundu':'Okudum olarak işaretle'}</button>
    </div>
    <div class="card">
      <div class="rd-meta"><span class="pill gold">${esc(p.lv)}</span><span class="pill">${esc(TIPAD[p.tip]||p.tip)}</span><span class="small muted">${wc} kelime · ~${estMins(wc)} dk</span></div>
      <h3 class="rd-title ar">${fmtAr(p.t,hasH(p.t))}</h3>
      <div class="rd-label">${esc(lbl)}</div>
      <div class="rd-hint">Türkçe çevirisi ve cümle seslendirmesi için herhangi bir Arapça cümleye tıkla.</div>
      <div class="rd-audio-row">
        <button type="button" class="btn small" id="rdListenAll" data-stop-label="Durdur">${window.AIBIC_UI?AIBIC_UI.icon('volume-2',15):''} Metni dinle</button>
      </div>
      <div class="toggle-row">
        ${trOk(p)?'<button type="button" class="btn ghost small" id="rdTrAll"></button>':''}
        ${canStrip?`<label class="sw-label"><input type="checkbox" id="rdHSwitch" ${showH()?'checked':''}> Harekeli göster</label>`:''}
      </div>
      <div class="rd-text" id="rdText">${textHtml(p)}</div>
      ${kaynakHtml(p)}
      <div class="rd-btns">
        <button type="button" class="btn ghost" id="rdList">Listeye dön</button>
        <div class="row">
          ${pv?'<button type="button" class="btn ghost" id="rdPv">‹ Önceki</button>':''}
          ${nx?'<button type="button" class="btn" id="rdNx">Sonraki metin ›</button>':''}
        </div>
      </div>
    </div>`;
    document.getElementById('rdBack').onclick=renderList;
    document.getElementById('rdList').onclick=()=>{renderList();top();};
    const db=document.getElementById('rdDone');
    if(db)db.onclick=()=>{
      const m=readMap();
      if(m[p.id]){delete m[p.id];Y.save();if(Y.toast)Y.toast('Okundu işareti kaldırıldı');}
      else{m[p.id]=true;Y.save();if(Y.act)try{Y.act();}catch(e){}if(Y.toast)Y.toast('Okundu olarak işaretlendi');}
      renderText();
    };
    const pb=document.getElementById('rdPv');if(pb)pb.onclick=()=>openPassage(pv.id);
    const nb=document.getElementById('rdNx');if(nb)nb.onclick=()=>openPassage(nx.id);
    const la=document.getElementById('rdListenAll');
    if(la){
      la.onclick=()=>{
        const sents=[];
        p.p.split('\n').forEach(par=>{if(par.trim())par.split(SPLIT).forEach(s=>{if(s.trim())sents.push(s.trim());});});
        if(Y.speakQueue&&sents.length){
          const txEl=document.getElementById('rdText');
          Y.speakQueue(sents,la,step=>{
            if(!txEl)return;
            txEl.querySelectorAll('.sent.is-speaking').forEach(x=>x.classList.remove('is-speaking'));
            if(step>=0){
              const curS=txEl.querySelector('.sent[data-i="'+step+'"]');
              if(curS){curS.classList.add('is-speaking');curS.scrollIntoView({behavior:'smooth',block:'nearest'});}
            }
          });
        }
      };
    }
    if(Y.refreshTtsBars)Y.refreshTtsBars();
    bindTr();
  }

  function mount(){injectCss();if(cur)renderText();else renderList();}
  Y.hooks=Y.hooks||{};
  const prev=Y.hooks.okuma;
  Y.hooks.okuma=function(){try{if(prev)prev();}catch(e){}mount();};
  if(location.hash==='#okuma')mount();
})();
