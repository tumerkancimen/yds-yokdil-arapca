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

  let vCat='all',vFlash=false,vLimit=60,fQueue=[],fIdx=0,fShow=false;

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
    const due=vSrsDueSet();
    const base=vFiltered();
    const dueFirst=base.filter(v=>due.has(v.id));
    const unknown=base.filter(v=>!due.has(v.id)&&!isVKnown(v)).sort(()=>Math.random()-.5);
    fQueue=[...dueFirst,...unknown];
    fIdx=0;fShow=false;drawFlash();
  }
  function drawFlash(){
    const c=$('#flashCard');if(!c)return;
    if(!fQueue.length||fIdx>=fQueue.length){
      c.innerHTML=`<div class="empty">Bu gruptaki tüm kartları bitirdin. 🎉<br><span class="small">Başka bir kategori seçebilir veya liste moduna dönebilirsin.</span></div>`;
      return;
    }
    const v=fQueue[fIdx];
    const exIsAr=v.ex&&/[\u0600-\u06FF]/.test(v.ex)&&!/[çğıöşüÇĞİÖŞÜ]/.test(v.ex);
    c.innerHTML=`<div class="small muted">${fIdx+1} / ${fQueue.length} · ${esc(VCATS[v.cat]||v.cat)}</div>
    <div class="ar" dir="rtl">${esc(v.ar)}</div>
    ${fShow?`<div class="back"><b style="color:var(--ink)">${esc(v.tr)}</b>${v.ex?`<div class="${exIsAr?'ar':''}" style="margin-top:8px${exIsAr?';font-size:1.25rem':''}"${exIsAr?' dir="rtl"':''}>${esc(v.ex)}</div>`:''}</div>`:'<div class="back small">Anlamı görmek için dokun</div>'}`;
  }

  if($('#flashCard')){
    const flip=()=>{fShow=!fShow;drawFlash();};
    $('#flashCard').onclick=flip;
    $('#flashCard').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();flip();}};
  }
  if($('#fKnow'))$('#fKnow').onclick=()=>{const v=fQueue[fIdx];if(!v)return;toggleVKnown(v,true);vSrsUpdate(v.id,true);save();act(null);fIdx++;fShow=false;renderVProgress();drawFlash();};
  if($('#fAgain'))$('#fAgain').onclick=()=>{const v=fQueue[fIdx];if(!v)return;vSrsUpdate(v.id,false);save();fQueue.push(v);fIdx++;fShow=false;drawFlash();};
  if($('#vMode'))$('#vMode').onclick=()=>{vFlash=!vFlash;$('#vMode').textContent=vFlash?'Liste moduna geç':'Kart moduna geç';$('#vList').style.display=vFlash?'none':'';$('#vFlash').style.display=vFlash?'':'none';renderVocab();};
  if($('#vSearch'))$('#vSearch').oninput=()=>{vLimit=60;renderVocab();};

  Y.hooks=Y.hooks||{};
  Y.hooks.kelime=()=>{renderVCats();renderVocab();};
})();
