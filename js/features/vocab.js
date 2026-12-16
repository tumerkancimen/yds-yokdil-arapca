/* Birleşik Kelime & SRS / Kart Modu (tembel yüklü modül) */
(function(){'use strict';
  const Y=window.YDS;if(!Y)return;
  const {st,save,esc,$,act,today,addDays,normAr}=Y;
  const SRS_INT=Y.SRS_INT||[1,2,4,7,15,30];

  const VCATS={
    akad:'Akademik kelimeler',
    fiil:'Harf-i cerli fiiller',
    rabit:'Bağlaç & rabıtlar',
    ifade:'Kalıp ifadeler',
    sik_kel:'Sık kelimeler',
    sik_fi:'Sık fiiller',
    edat:'Edatlar',
    due:'Tekrar zamanı'
  };

  let vCat='all',vFlash=false,vLimit=60,fFas=null,fQueue=[],fIdx=0,fShow=false,fTimer=null,fMs=10000,fPaused=false;
  const FAS_SIZE=20;
  function stopFTimer(){if(fTimer){clearInterval(fTimer);fTimer=null;}}
  const fasCss=document.createElement('style');
  fasCss.textContent='.yds-fas-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:10px;margin:10px 0 20px}'
    +'.yds-fas-book{cursor:pointer;text-align:start;padding:13px 14px;border-radius:6px 12px 12px 6px;border:1px solid var(--line);border-inline-start:5px solid var(--gold,#c99a3a);background:var(--paper);display:flex;flex-direction:column;gap:5px;transition:transform .2s ease,border-color .2s ease}'
    +'.yds-fas-book:hover{transform:translateY(-3px);border-color:var(--accent)}'
    +'.yds-fas-book.done{border-inline-start-color:var(--ok,#2e8b57)}'
    +'.yds-tbar{width:100%;height:7px;border-radius:999px;background:rgba(128,128,128,.2);overflow:hidden;margin:8px 0 12px}'
    +'.yds-tbar i{display:block;height:100%;background:linear-gradient(90deg,var(--ok,#2e8b57),var(--gold,#c99a3a));transition:width .16s linear}'
    +'.yds-tbar i.low{background:#dc2626}'
    +'.yds-fc-anim{animation:ydsCardPop .28s ease}@keyframes ydsCardPop{from{opacity:0;transform:translateY(10px) scale(.98)}to{opacity:1;transform:none}}';
  document.head.appendChild(fasCss);

  function isVKnown(item){
    return !!(st(item.store,{})[item.key]);
  }
  function toggleVKnown(item,val){
    const m=st(item.store,{});
    const next=val===undefined?!m[item.key]:!!val;
    if(next)m[item.key]=true;else delete m[item.key];
    save();
  }
  function vSrsUpdate(id,ok){
    const m=st('vSrs',{});const t=today();const e=m[id];
    if(!ok){m[id]={b:0,d:addDays(t,SRS_INT[0])};return;}
    if(!e){m[id]={b:1,d:addDays(t,SRS_INT[1])};return;}
    const b=e.b+1;
    if(b>=SRS_INT.length){delete m[id];return;}
    m[id]={b,d:addDays(t,SRS_INT[b])};
  }
  function vSrsDueSet(){
    const m=st('vSrs',{});const t=today();
    const s=new Set();
    Object.keys(m).forEach(id=>{if(m[id]&&m[id].d<=t)s.add(id);});
    return s;
  }
  function vFiltered(){
    const all=Y.allVocab();
    const q=($('#vSearch')?$('#vSearch').value:'').trim().toLowerCase();
    const qn=normAr(q);
    const due=vSrsDueSet();
    return all.filter(v=>{
      if(vCat==='due'&&!due.has(v.id))return false;
      if(vCat!=='all'&&vCat!=='due'&&v.cat!==vCat)return false;
      if(!q)return true;
      return (v.ar+' '+v.tr+' '+v.ex).toLowerCase().includes(q)||(qn&&normAr(v.ar).includes(qn));
    });
  }
  function renderVCats(){
    const el=$('#vCats');if(!el)return;
    const all=Y.allVocab();
    const dueN=vSrsDueSet().size;
    const items=[['all',`Hepsi (${all.length})`],...Object.entries(VCATS).map(([k,n])=>{
      const cnt=k==='due'?dueN:all.filter(v=>v.cat===k).length;
      return [k,`${n} (${cnt})`];
    })];
    el.innerHTML=items.map(([k,n])=>`<button type="button" class="chip ${vCat===k?'on':''}" data-c="${k}" aria-pressed="${vCat===k}">${n}</button>`).join('');
    el.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{vCat=b.dataset.c;vLimit=60;renderVCats();renderVocab();});
  }
  function renderVProgress(){
    const el=$('#vProgress');if(!el)return;
    const all=Y.allVocab();
    const list=vCat==='all'?all:vCat==='due'?all.filter(v=>vSrsDueSet().has(v.id)):all.filter(v=>v.cat===vCat);
    const n=list.filter(isVKnown).length;
    const p=list.length?Math.round(n/list.length*100):0;
    el.innerHTML=`<div class="row" style="justify-content:space-between"><span class="small">Bildiğin: <b>${n}</b> / ${list.length} <span class="muted">(Toplam havuz: ${all.length})</span></span><span class="small muted">%${p}</span></div><div class="bar" style="margin-top:6px"><i style="width:${p}%"></i></div>`;
  }
  function renderVocab(){
    renderVProgress();
    if(vFlash){startFlash();return;}
    const list=vFiltered();
    const box=$('#vList');if(!box)return;
    if(!list.length){box.innerHTML='<div class="empty">Bu aramayla eşleşen kelime yok.</div>';return;}
    const slice=list.slice(0,vLimit);
    box.innerHTML=slice.map(v=>{
      const kn=isVKnown(v);
      const exIsAr=v.ex&&/[\u0600-\u06FF]/.test(v.ex)&&!/[çğıöşüÇĞİÖŞÜ]/.test(v.ex);
      return `<div class="vocab">
        <div class="vocab-ar ar" dir="rtl">${esc(v.ar)}</div>
        <div class="tr">${esc(v.tr)}</div>
        ${v.ex?`<div class="ex${exIsAr?' ar':''}"${exIsAr?' dir="rtl"':''}>${esc(v.ex)}</div>`:''}
        <div class="vocab-foot">
          <span class="small muted"><span class="pill">${esc(VCATS[v.cat]||v.cat)}</span>${v.meta?' · '+esc(v.meta):''}</span>
          <button type="button" class="mark ${kn?'known':''}" data-vid="${esc(v.id)}" aria-pressed="${kn}">${kn?'✓ Biliyorum':'Biliyorum'}</button>
        </div>
      </div>`;
    }).join('')+(list.length>vLimit?`<div style="text-align:center;margin-top:12px"><button type="button" class="btn ghost" id="vMore">Daha fazla göster (${list.length-vLimit} kelime daha)</button></div>`:'');
    const byId=new Map(slice.map(v=>[v.id,v]));
    box.querySelectorAll('[data-vid]').forEach(b=>b.onclick=()=>{
      const item=byId.get(b.dataset.vid);if(!item)return;
      toggleVKnown(item);renderVocab();
    });
    const more=$('#vMore');if(more)more.onclick=()=>{vLimit+=80;renderVocab();};
  }
  function startFlash(){
    stopFTimer();
    fFas=null;
    drawFlash();
  }
  function openVFas(idx,fasikuls){
    stopFTimer();
    fFas=idx;fQueue=[...fasikuls[idx]];fIdx=0;fShow=false;fPaused=false;fMs=10000;
    drawFlash();
  }
  function startVTimer(){
    stopFTimer();
    if(fShow||fPaused||!vFlash||fFas===null)return;
    let last=Date.now();
    fTimer=setInterval(()=>{
      if(fShow||fPaused||!vFlash||fFas===null){stopFTimer();return;}
      const now=Date.now();fMs=Math.max(0,fMs-(now-last));last=now;
      const s=Math.max(0,Math.ceil(fMs/1000));
      const bar=$('#vfBar'),pill=$('#vfPill');
      if(bar){bar.style.width=(fMs/100)+'%';bar.classList.toggle('low',s<=2);}
      if(pill){pill.textContent=`⏱ ${s} sn`;}
      if(fMs<=0){stopFTimer();fShow=true;drawFlash();}
    },100);
  }
  function drawFlash(){
    stopFTimer();
    const c=$('#flashCard');if(!c)return;
    const base=vFiltered();
    const fasikuls=[];
    for(let i=0;i<base.length;i+=FAS_SIZE)fasikuls.push(base.slice(i,i+FAS_SIZE));
    const ctrlRow=$('#fKnow')?$('#fKnow').parentElement:null;

    if(fFas===null||!fasikuls[fFas]){
      fFas=null;
      if(ctrlRow)ctrlRow.style.display='none';
      if(!fasikuls.length){c.innerHTML='<div class="empty">Bu kategoride kart bulunamadı.</div>';return;}
      c.innerHTML=`<div class="row" style="justify-content:space-between;margin-bottom:8px"><span class="small muted">Her fasikül ${FAS_SIZE} kart · Kart başına 10 saniye</span><span class="pill">${fasikuls.length} Fasikül</span></div>
      <div class="yds-fas-grid">${fasikuls.map((dk,i)=>{
        const kn=dk.filter(isVKnown).length;
        const pct=Math.round(kn/dk.length*100);
        return `<button type="button" class="yds-fas-book${kn===dk.length?' done':''}" data-vfas="${i}">
          <span class="small" style="color:var(--gold);font-weight:700">FASİKÜL ${i+1}</span>
          <b>${i*FAS_SIZE+1}–${i*FAS_SIZE+dk.length}</b>
          <span class="small muted">${kn}/${dk.length} biliniyor</span>
          <div class="bar" style="height:5px;margin-top:2px"><i style="width:${pct}%"></i></div>
        </button>`;
      }).join('')}</div>`;
      c.querySelectorAll('[data-vfas]').forEach(b=>b.onclick=(e)=>{e.stopPropagation();openVFas(Number(b.dataset.vfas),fasikuls);});
      return;
    }

    if(!fQueue.length||fIdx>=fQueue.length){
      if(ctrlRow)ctrlRow.style.display='none';
      const hasNext=fFas+1<fasikuls.length;
      c.innerHTML=`<div class="empty yds-fc-anim">Fasikül ${fFas+1} tamamlandı! 🎉<div class="row" style="justify-content:center;gap:8px;margin-top:12px"><button type="button" class="btn ghost small" id="vfShelf">← Fasiküller</button>${hasNext?`<button type="button" class="btn small" id="vfNextFas">Fasikül ${fFas+2} →</button>`:''}</div></div>`;
      if($('#vfShelf'))$('#vfShelf').onclick=e=>{e.stopPropagation();fFas=null;drawFlash();};
      if($('#vfNextFas'))$('#vfNextFas').onclick=e=>{e.stopPropagation();openVFas(fFas+1,fasikuls);};
      return;
    }

    if(ctrlRow)ctrlRow.style.display='';
    const v=fQueue[fIdx];
    const exIsAr=v.ex&&/[\u0600-\u06FF]/.test(v.ex)&&!/[çğıöşüÇĞİÖŞÜ]/.test(v.ex);
    const sNow=Math.max(0,Math.ceil(fMs/1000));
    c.innerHTML=`<div class="yds-fc-anim">
      <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:4px">
        <button type="button" class="btn ghost small" id="vfShelf">← Fasiküller</button>
        <span class="small muted">Fasikül ${fFas+1} · ${fIdx+1}/${fQueue.length}</span>
        <div class="row" style="gap:6px">
          <span class="pill" id="vfPill">⏱ ${sNow} sn</span>
          <button type="button" class="btn ghost small" id="vfPause">${fPaused?'Devam':'Duraklat'}</button>
        </div>
      </div>
      <div class="yds-tbar"><i id="vfBar" style="width:${fMs/100}%" class="${sNow<=2?'low':''}"></i></div>
      <div class="ar" dir="rtl" style="font-size:2.1rem;margin:10px 0">${esc(v.ar)}</div>
      <div style="margin:6px 0"><button type="button" class="btn ghost small" id="vfSpk">🔊 Dinle</button></div>
      ${fShow?`<div class="back"><b style="color:var(--ink)">${esc(v.tr)}</b>${v.ex?`<div class="${exIsAr?'ar':''}" style="margin-top:8px${exIsAr?';font-size:1.25rem':''}"${exIsAr?' dir="rtl"':''}>${esc(v.ex)}</div>`:''}</div>`:'<div class="back small">Anlamı görmek için karta dokun</div>'}
    </div>`;
    if($('#vfShelf'))$('#vfShelf').onclick=e=>{e.stopPropagation();stopFTimer();fFas=null;drawFlash();};
    if($('#vfPause'))$('#vfPause').onclick=e=>{e.stopPropagation();fPaused=!fPaused;if(fPaused)stopFTimer();else startVTimer();$('#vfPause').textContent=fPaused?'Devam':'Duraklat';};
    if($('#vfSpk'))$('#vfSpk').onclick=e=>{e.stopPropagation();if(Y.speak)Y.speak(v.ar);};
    startVTimer();
  }

  if($('#flashCard')){
    const flip=()=>{if(fFas===null||!fQueue[fIdx])return;fShow=!fShow;drawFlash();};
    $('#flashCard').onclick=flip;
    $('#flashCard').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();flip();}};
    let tx=0;
    $('#flashCard').ontouchstart=e=>{tx=e.touches[0].clientX;};
    $('#flashCard').ontouchend=e=>{if(fFas===null)return;const dx=e.changedTouches[0].clientX-tx;if(dx<-55&&$('#fAgain'))$('#fAgain').click();else if(dx>55&&$('#fKnow'))$('#fKnow').click();};
  }
  if($('#fKnow'))$('#fKnow').onclick=()=>{const v=fQueue[fIdx];if(!v)return;stopFTimer();toggleVKnown(v,true);vSrsUpdate(v.id,true);save();act(null);fIdx++;fShow=false;fMs=10000;fPaused=false;renderVProgress();drawFlash();};
  if($('#fAgain'))$('#fAgain').onclick=()=>{const v=fQueue[fIdx];if(!v)return;stopFTimer();vSrsUpdate(v.id,false);save();fQueue.push(v);fIdx++;fShow=false;fMs=10000;fPaused=false;drawFlash();};
  if($('#vMode'))$('#vMode').onclick=()=>{stopFTimer();vFlash=!vFlash;$('#vMode').textContent=vFlash?'Liste moduna geç':'Kart moduna geç';$('#vList').style.display=vFlash?'none':'';$('#vFlash').style.display=vFlash?'':'none';renderVocab();};
  if($('#vSearch'))$('#vSearch').oninput=()=>{vLimit=60;renderVocab();};

  Y.hooks=Y.hooks||{};
  Y.hooks.kelime=()=>{renderVCats();renderVocab();};
})();
