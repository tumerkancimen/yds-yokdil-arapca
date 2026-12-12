/* Okuma parçaları — seviyeli (A1–C1) özgün parçalar + BM Haber + modern metinler.
   Veri: window.YDS_DATA.R (js/data/R.js).
   İlerleme: YDS.st('rres',{}) altında {'r1-0':'ok'|'bad'}. */
(function(){'use strict';
  const Y=window.YDS;if(!Y)return;
  const esc=Y.esc,LET=['A','B','C','D','E'];
  const LABEL={
    okuma:'Özgün, YDS tarzı hazırlanmış parça',
    haber:'Haber metni',
    modern:'Özgün, yapay zekâ destekli hazırlanmış modern metin (salt okuma)'
  };
  const TIPAD={okuma:'Okuma',haber:'Haber',modern:'Modern metin'};
  const LVS=['A1','A2','B1','B2','C1'];
  const DIAC=/[\u064B-\u065F\u0670\u06D6-\u06ED]/g;
  const hasH=s=>DIAC.test(String(s||''));
  const stripH=s=>String(s||'').replace(DIAC,'');
  let fLv='all',fTip='all';
  let cur=null,pos=0,ans=null,sess=[];
  let trOpen=new Set();
  const SPLIT=/(?<=[^.][.؟!])\s+/;
  const isRead=p=>!!p&&(!Array.isArray(p.q)||!p.q.length);

  function wordCount(p){
    return String(p.p||'').trim().split(/\s+/).filter(Boolean).length;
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
#readBox .rd-card{display:block;width:100%;text-align:start;cursor:pointer;font:inherit;color:inherit;background:var(--paper);border:1px solid var(--line);border-radius:var(--radius);padding:14px 16px;margin:0 0 10px;box-shadow:var(--shadow);min-height:44px}
#readBox .rd-card:hover{border-color:var(--accent)}
#readBox .rd-card .rd-t{display:block;font-family:var(--ar);direction:rtl;text-align:right;font-size:1.38rem;line-height:1.75;margin:2px 0 6px}
#readBox .rd-meta{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
#readBox .rd-meta .rd-st{margin-inline-start:auto;font-size:.875rem;color:var(--muted);font-weight:600}
#readBox .rd-meta .rd-st.ok{color:var(--ok)}
#readBox .rd-meta .rd-st.part{color:var(--gold)}
#readBox .rd-info{display:flex;gap:10px;flex-wrap:wrap;font-size:.875rem;color:var(--muted);margin-top:6px}
#readBox .rd-label{font-size:.875rem;color:var(--muted);margin:4px 0 10px}
#readBox .rd-text{background:var(--gold-soft);border-radius:12px;padding:12px 16px;margin:0 0 12px}
#readBox .rd-text .ar{margin:0 0 8px;font-size:1.32em;line-height:2.15;text-align:right}
#readBox .rd-text .ar:last-child{margin-bottom:0}
#readBox .rd-text .sent{cursor:pointer;border-radius:6px;-webkit-box-decoration-break:clone;box-decoration-break:clone}
#readBox .rd-text .sent.has-tr:hover,#readBox .rd-text .sent.open{background:var(--accent-soft)}
#readBox .rd-text .rd-tr{display:block;direction:ltr;text-align:left;font-family:var(--sans);font-size:.94rem;line-height:1.55;color:var(--ink);border-inline-start:3px solid var(--accent);background:var(--paper);border-radius:8px;padding:8px 12px;margin:4px 0 10px}
#readBox .rd-text .rd-tr[hidden]{display:none}
#readBox .rd-title{font-family:var(--ar);direction:rtl;text-align:right;font-size:1.55rem;line-height:1.7;margin:6px 0 0}
#readBox .rd-q{direction:rtl;text-align:right;font-family:var(--ar);font-size:1.25rem;line-height:1.95;margin:6px 0 12px}
#readBox .rd-opt .rd-o{flex:1;direction:rtl;text-align:right;font-family:var(--ar);font-size:1.18rem;line-height:1.85}
#readBox .rd-wr{display:flex;gap:8px;padding:8px 0;border-bottom:1px solid var(--line)}
#readBox .rd-wr:last-child{border-bottom:0}
#readBox .rd-wr b{white-space:nowrap;min-width:42px}
#readBox .rd-wr .ar{font-size:1.05rem}
#readBox .rd-sum{text-align:center}
#readBox .rd-sum .big{font-size:2.2rem;font-weight:700;color:var(--accent);margin:6px 0}
#readBox .rd-dots{display:flex;gap:6px;justify-content:center;margin:8px 0 14px}
#readBox .rd-dots i{width:14px;height:14px;border-radius:50%;background:var(--line);display:block}
#readBox .rd-dots i.ok{background:var(--ok)}
#readBox .rd-dots i.bad{background:var(--bad)}
#readBox .rd-btns{display:flex;gap:8px;justify-content:space-between;flex-wrap:wrap;margin-top:12px}
#readBox .rd-modern .rd-title{font-size:1.75rem;line-height:2.1}
#readBox .rd-modern .rd-text{padding:14px 16px}
#readBox .rd-modern .rd-text .ar{font-size:1.45em;line-height:2.4;margin:0 0 12px}
#readBox .rd-src{font-size:.875rem;color:var(--muted);margin:0 0 10px;line-height:1.5;word-break:break-word}
`;
    document.head.appendChild(s);
  }

  const data=()=>((window.YDS_DATA&&window.YDS_DATA.R)||[]);
  const res=()=>Y.st('rres',{});
  function stat(p){const r=res();let ok=0,bad=0;(p.q||[]).forEach((_,i)=>{const v=r[p.id+'-'+i];if(v==='ok')ok++;else if(v==='bad')bad++;});return{ok,bad,done:ok+bad,n:(p.q||[]).length};}
  function box(){return document.getElementById('readBox');}
  function top(){const b=box();if(b&&b.scrollIntoView)b.scrollIntoView({block:'start'});else window.scrollTo(0,0);}

  function renderList(){
    const b=box();if(!b)return;cur=null;
    const all=data();
    if(!all.length){b.innerHTML='<div class="card empty">Okuma parçaları yükleniyor…</div>';return;}
    const list=all.filter(p=>(fLv==='all'||p.lv===fLv)&&(fTip==='all'||p.tip===fTip));
    const tot=all.reduce((a,p)=>{const s=stat(p);a.ok+=s.ok;a.done+=s.done;a.n+=s.n;return a;},{ok:0,done:0,n:0});
    const chip=(k,cur_,txt,attr)=>`<button type="button" class="chip${cur_===k?' on':''}" data-${attr}="${k}" aria-pressed="${cur_===k}">${txt}</button>`;
    b.innerHTML=`<p class="lead">Seviyeli parçalar (A1–C1): okuma ve haber parçalarında 4 soru ve Türkçe çözüm, modern metinlerde cümle cümle çeviri vardır. Şu ana kadar ${tot.done}/${tot.n} soru cevaplandı, ${tot.ok} doğru.</p>
    <div class="chips" role="group" aria-label="Seviye süzgeci">${chip('all',fLv,'Tümü','lv')}${LVS.map(l=>chip(l,fLv,l,'lv')).join('')}</div>
    <div class="chips" role="group" aria-label="Tür süzgeci">${chip('all',fTip,'Tümü','tip')}${chip('okuma',fTip,'Okuma','tip')}${chip('haber',fTip,'Haber','tip')}${chip('modern',fTip,'Modern metin','tip')}</div>
    ${list.length?list.map(p=>{
      const s=stat(p),rd=isRead(p),wc=wordCount(p),mins=estMins(wc);
      const stx=rd?'Salt okuma':s.done===0?'Çözülmedi':(s.done<s.n?`${s.ok}/${s.n} doğru (${s.done} yapıldı)`:`${s.ok}/${s.n} doğru`);
      const cls=rd?'':s.done===0?'':(s.done<s.n?'part':'ok');
      const srcTag=p.kaynak&&p.kaynak.ad?'<span class="pill">BM Haber</span>':'';
      return `<button type="button" class="rd-card" data-id="${esc(p.id)}">
        <span class="rd-t ar">${esc(p.t)}</span>
        <span class="rd-meta">
          <span class="pill gold">${esc(p.lv)}</span>
          <span class="pill">${esc(TIPAD[p.tip]||p.tip)}</span>
          ${srcTag}
          <span class="rd-st ${cls}">${stx}</span>
        </span>
        <span class="rd-info">
          <span>${wc} kelime</span>
          <span>~${mins} dk okuma</span>
          <span>${rd?'Sorusuz metin':`${s.n} soru`}</span>
        </span>
      </button>`;
    }).join(''):'<div class="card empty">Bu süzgeçle eşleşen parça yok.</div>'}`;
    b.querySelectorAll('[data-lv]').forEach(x=>x.onclick=()=>{fLv=x.dataset.lv;renderList();});
    b.querySelectorAll('[data-tip]').forEach(x=>x.onclick=()=>{fTip=x.dataset.tip;renderList();});
    b.querySelectorAll('.rd-card').forEach(x=>x.onclick=()=>openPassage(x.dataset.id));
  }

  function openPassage(id){
    const p=data().find(x=>x.id===id);if(!p)return;
    cur=p;pos=0;ans=null;sess=[];trOpen=new Set();renderQ();top();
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
        return `<span class="sent has-tr${on?' open':''}" data-i="${i}" tabindex="0" role="button" aria-expanded="${on}">${txt}</span><span class="rd-tr" data-t="${i}"${on?'':' hidden'}>${esc(p.tr[i])}</span>`;
      }).join(' ');
      return `<p class="ar">${inner}</p>`;
    }).join('');
  }
  function passageHtml(p){
    const rd=isRead(p),canStrip=hasH(p.p),wc=wordCount(p);
    const lbl=p.kaynak&&p.kaynak.ad?`Kaynaklı haber metni (${p.kaynak.ad})`:(LABEL[p.tip]||LABEL.okuma);
    return `<div class="rd-head"><button type="button" class="btn ghost small" id="rdBack">‹ Liste</button>${rd?'':`<span class="small muted">${pos<p.q.length?`Soru ${pos+1} / ${p.q.length}`:'Özet'}</span>`}</div>
    <div class="card${rd?' rd-modern':''}">
      <div class="rd-meta"><span class="pill gold">${esc(p.lv)}</span><span class="pill">${esc(TIPAD[p.tip]||p.tip)}</span><span class="small muted">${wc} kelime · ~${estMins(wc)} dk</span></div>
      <h3 class="rd-title ar">${fmtAr(p.t,hasH(p.t))}</h3>
      <div class="rd-label">${esc(lbl)}</div>
      <div class="toggle-row">
        ${p.tr?'<button type="button" class="btn ghost small" id="rdTrAll"></button>':''}
        ${canStrip?`<label class="sw-label"><input type="checkbox" id="rdHSwitch" ${showH()?'checked':''}> Harekeli göster</label>`:''}
      </div>
      <div class="rd-text" id="rdText">${textHtml(p)}</div>${kaynakHtml(p)}`;
  }
  function syncTrBtn(){
    const bt=document.getElementById('rdTrAll');if(!bt||!cur)return;
    bt.textContent=trOpen.size>=cur.tr.length?'Türkçesini gizle':'Türkçesini göster';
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
      hs.onchange=()=>{Y.mem().showH=hs.checked;Y.save();renderQ();};
    }
    if(!tx||!trOk(cur))return;
    const toggle=s=>{const i=+s.dataset.i;setSent(i,!trOpen.has(i));syncTrBtn();};
    tx.addEventListener('click',e=>{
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
    const pool=data().filter(x=>isRead(x)&&(fLv==='all'||x.lv===fLv));
    const ix=pool.findIndex(x=>x.id===p.id),nx=ix>=0&&ix<pool.length-1?pool[ix+1]:null;
    b.innerHTML=passageHtml(p)+`
    <div class="rd-btns"><button type="button" class="btn ghost" id="rdList">Listeye dön</button>${nx?'<button type="button" class="btn" id="rdNx">Sonraki metin</button>':''}</div></div>`;
    document.getElementById('rdBack').onclick=renderList;
    document.getElementById('rdList').onclick=()=>{renderList();top();};
    const nb=document.getElementById('rdNx');if(nb)nb.onclick=()=>openPassage(nx.id);
    bindTr();
  }
  function renderQ(){
    const b=box(),p=cur;if(!b||!p)return;
    if(isRead(p)){renderText();return;}
    if(pos>=p.q.length){renderSummary();return;}
    const q=p.q[pos];ans=null;
    const canStripQ=hasH(q.s);
    b.innerHTML=passageHtml(p)+`
    <div class="rd-q ar">${fmtAr(q.s,canStripQ)}</div>
    <div role="group" aria-label="Soru şıkları">
    ${q.o.map((o,i)=>`<button type="button" class="opt rd-opt" data-o="${i}"><span class="L">${LET[i]})</span><span class="rd-o">${fmtAr(o,hasH(o))}</span></button>`).join('')}
    </div>
    <div id="rdExp" aria-live="polite"></div></div>`;
    document.getElementById('rdBack').onclick=renderList;
    bindTr();
    b.querySelectorAll('.rd-opt').forEach(x=>x.onclick=()=>answer(+x.dataset.o));
  }
  function answer(oi){
    if(ans!==null)return;const p=cur,q=p.q[pos];ans=oi;const ok=oi===q.a;
    const qid=p.id+'-'+pos;
    const r=res();r[qid]=ok?'ok':'bad';Y.save();sess[pos]=ok?'ok':'bad';
    if(Y.trackAnswer)try{Y.trackAnswer(qid,ok);}catch(e){}
    if(Y.buzz)try{Y.buzz(ok?'ok':'bad');}catch(e){}
    const b=box();
    b.querySelectorAll('.rd-opt').forEach(x=>{const o=+x.dataset.o;x.disabled=true;if(o===q.a)x.classList.add('right');else if(o===oi)x.classList.add('wrong');});
    const last=pos>=p.q.length-1;
    document.getElementById('rdExp').innerHTML=`<div class="explain"><b>${ok?'Doğru.':'Yanlış.'}</b> Doğru cevap: <b>${LET[q.a]}</b></div>
    <div class="card" style="margin-top:10px;box-shadow:none;background:var(--bg)">
      <h3 style="margin-top:0">Şıkları tek tek değerlendir</h3>
      ${q.o.map((o,i)=>`<div class="rd-wr"><b style="color:${i===q.a?'var(--ok)':'var(--bad)'}">${LET[i]}) ${i===q.a?'✓':'✗'}</b><div><div class="ar">${fmtAr(o,hasH(o))}</div><div class="small">${esc(q.w[i])}</div></div></div>`).join('')}
      <div class="tip" style="margin-top:12px"><b>Çözüm:</b> ${esc(q.k)}</div>
    </div>
    <div class="rd-btns"><span></span><button type="button" class="btn" id="rdNext">${last?'Sonucu gör':'Sonraki soru'}</button></div>`;
    document.getElementById('rdNext').onclick=()=>{pos++;renderQ();top();};
    const ex=document.getElementById('rdExp');if(ex&&ex.scrollIntoView)ex.scrollIntoView({block:'nearest',behavior:'smooth'});
  }
  function renderSummary(){
    const b=box(),p=cur;const ok=sess.filter(x=>x==='ok').length,n=p.q.length;
    const next=data().filter(x=>(fLv==='all'||x.lv===fLv)&&(fTip==='all'||x.tip===fTip));
    const ix=next.findIndex(x=>x.id===p.id),nx=ix>=0&&ix<next.length-1?next[ix+1]:null;
    b.innerHTML=`<div class="rd-head"><button type="button" class="btn ghost small" id="rdBack">‹ Liste</button><span class="small muted">Özet</span></div>
    <div class="card rd-sum"><div class="rd-meta" style="justify-content:center"><span class="pill gold">${esc(p.lv)}</span><span class="pill">${esc(TIPAD[p.tip]||p.tip)}</span></div>
    <div class="rd-title ar" style="text-align:center">${esc(p.t)}</div>
    <div class="big">${ok}/${n} doğru</div>
    <div class="rd-dots">${sess.map(x=>`<i class="${x}"></i>`).join('')}</div>
    <p class="muted" style="margin:0 0 12px">${ok===n?'Hepsi doğru, tebrikler.':ok>=n/2?'İyi gidiyorsun; yanlışların gerekçelerine bir daha göz at.':'Parçayı yeniden okuyup tekrar dene.'}</p>
    <div class="rd-btns" style="justify-content:center"><button type="button" class="btn" id="rdList">Listeye dön</button><button type="button" class="btn ghost" id="rdAgain">Yeniden çöz</button>${nx?'<button type="button" class="btn ghost" id="rdNx">Sonraki parça</button>':''}</div></div>`;
    document.getElementById('rdBack').onclick=renderList;
    document.getElementById('rdList').onclick=()=>{renderList();top();};
    document.getElementById('rdAgain').onclick=()=>openPassage(p.id);
    const nb=document.getElementById('rdNx');if(nb)nb.onclick=()=>openPassage(nx.id);
    top();
  }

  Y.hooks=Y.hooks||{};
  Y.hooks.okuma=function(){injectCss();if(cur&&box()&&box().querySelector('.rd-opt,.rd-sum,.rd-modern')){return;}renderList();};
})();
