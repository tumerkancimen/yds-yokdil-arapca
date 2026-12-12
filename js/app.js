/* Aibic YDS Arapça — Ana Uygulama Çekirdeği (Vanilla JS, Tembel Yüklemeli) */
(()=>{
'use strict';

/* ---------- depolama ---------- */
if(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform()){document.body.classList.add('cap-native');}
const THEME_KEY='aibic-theme';
const ICO_MOON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
const ICO_SUN='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M2 12h2.5M19.5 12H22M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg>';
function savedTheme(){try{const t=localStorage.getItem(THEME_KEY);return (t==='dark'||t==='light')?t:'auto';}catch(e){return 'auto';}}
function isDarkNow(){
  const t=savedTheme();
  if(t==='dark')return true;
  if(t==='light')return false;
  return !!(window.matchMedia&&window.matchMedia('(prefers-color-scheme:dark)').matches);
}
function applyTheme(mode,announce){
  try{if(mode==='dark'||mode==='light')localStorage.setItem(THEME_KEY,mode);else localStorage.removeItem(THEME_KEY);}catch(e){}
  if(mode==='dark'||mode==='light')document.documentElement.dataset.theme=mode;
  else delete document.documentElement.dataset.theme;
  syncThemeBtn();
  if(announce){toast(mode==='dark'?'Karanlık mod açıldı':mode==='light'?'Açık mod açıldı':'Sistem teması etkin');}
}
function syncThemeBtn(){
  const b=document.getElementById('themeBtn');if(!b)return;
  const dark=isDarkNow();
  b.innerHTML=dark?ICO_SUN:ICO_MOON;
  b.setAttribute('aria-label',dark?'Açık moda geç':'Karanlık moda geç');
  b.title=dark?'Açık moda geç':'Karanlık moda geç';
}
(function(){
  const b=document.getElementById('themeBtn');
  if(b)b.onclick=()=>{applyTheme(isDarkNow()?'light':'dark',true);try{renderProfile(true);}catch(e){}};
  syncThemeBtn();
  try{if(window.matchMedia)window.matchMedia('(prefers-color-scheme:dark)').addEventListener('change',syncThemeBtn);}catch(e){}
})();
const KEY='yds-arapca-v1';
let mem={};
function load(){try{const s=localStorage.getItem(KEY);if(s)mem=JSON.parse(s)||{};}catch(e){mem={};}}
const _snap={};
function snapAll(){Object.keys(mem).forEach(k=>{if(k!=='_ts'&&k!=='_sync')_snap[k]=JSON.stringify(mem[k]);});}
function save(){
  try{
    const now=Date.now();
    const ts=(mem._ts&&typeof mem._ts==='object')?mem._ts:(mem._ts={});
    Object.keys(mem).forEach(k=>{
      if(k==='_ts'||k==='_sync')return;
      const j=JSON.stringify(mem[k]);
      if(_snap[k]!==j){_snap[k]=j;ts[k]=now;}
    });
    localStorage.setItem(KEY,JSON.stringify(mem));
  }catch(e){}
  try{accQueue();}catch(e){}
}
load();snapAll();

const st=(k,d)=>{if(mem[k]===undefined)mem[k]=d;return mem[k];};
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function toast(m){
  const t=$('#toast');if(!t)return;
  t.textContent=m;t.classList.add('on');
  clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),2600);
}
const META=window.YDS_META||{Q_LEN:883,B_LEN:120,V_LEN:95,VOCAB_TOTAL:906,LV_IDS:{A1:[],A2:[],B1:[],B2:[],C1:[]},CAT_MAP:{},G_TITLES:[]};
const DATA=()=>window.YDS_DATA||(window.YDS_DATA={});
const DIAC=/[\u064B-\u065F\u0670\u06D6-\u06ED]/g;
const stripH=s=>String(s??'').replace(DIAC,'');
const hasH=s=>DIAC.test(String(s??''));
const normAr=s=>stripH(s).replace(/[\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').trim();
function irabUrl(arText){
  const clean=String(arText||'').replace(/[-_–—.…]{2,}|…/g,' ').replace(/\s+/g,' ').trim();
  if(!/[\u0600-\u06FF]/.test(clean))return '';
  const words=clean.split(/\s+/).slice(0,18).join(' ');
  return 'https://tumerkancimen.com/irab-motoru/?q='+encodeURIComponent(words);
}
const LET='ABCDE';

/* ---------- tarih ve seri yardımcıları ---------- */
const pad2=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate());
const today=()=>ymd(new Date());
const addDays=(s,n)=>{const p=s.split('-').map(Number);return ymd(new Date(p[0],p[1]-1,p[2]+n));};
const arNum=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);

/* Resmî 2027 ÖSYM YDS / YÖKDİL Takvimi */
const EXAM_PRESETS=[
  {label:'2027-YÖKDİL/1 (28 Şub 2027)',date:'2027-02-28',name:'2027-YÖKDİL/1'},
  {label:'2027-YDS/1 (28 Mar 2027)',date:'2027-03-28',name:'2027-YDS/1'},
  {label:'2027-YÖKDİL/2 (25 Tem 2027)',date:'2027-07-25',name:'2027-YÖKDİL/2'},
  {label:'2027-YDS/2 (21 Kas 2027)',date:'2027-11-21',name:'2027-YDS/2'}
];

function examDaysLeft(d){
  if(!d||!/^\d{4}-\d{2}-\d{2}$/.test(d))return null;
  const now=new Date();now.setHours(0,0,0,0);
  return Math.round((new Date(d+'T00:00:00')-now)/864e5);
}

/* ---------- sınav yapısı ---------- */
const SECTIONS=[
  {id:'kelime',r:'1–6',n:6,name:'Boşluk doldurma: sözcük'},
  {id:'dilb',r:'7–16',n:10,name:'Boşluk doldurma: dil bilgisi / ifade'},
  {id:'cloze',r:'17–26',n:10,name:'Parça içinde boşluk (cloze), iki parça'},
  {id:'tamam',r:'27–36',n:10,name:'Cümle tamamlama'},
  {id:'ceviri',r:'37–42',n:6,name:'Çeviri (Arapça→Türkçe, Türkçe→Arapça)'},
  {id:'okuma',r:'43–62',n:20,name:'Okuma: beş parça, her biri 4 soru'},
  {id:'diyalog',r:'63–67',n:5,name:'Diyalog tamamlama'},
  {id:'yakin',r:'68–71',n:4,name:'Anlamca en yakın cümle'},
  {id:'paragraf',r:'72–75',n:4,name:'Paragrafta boşluğa cümle getirme'},
  {id:'ilgisiz',r:'76–80',n:5,name:'Anlam bütünlüğünü bozan cümle'}
];
const TIME=[['Sözcük + dil bilgisi (1–16)','20 dk'],['Cloze (17–26)','15 dk'],['Cümle tamamlama (27–36)','20 dk'],['Çeviri (37–42)','15 dk'],['Okuma (43–62)','50 dk'],['Diyalog, anlamca yakın (63–71)','20 dk'],['Paragraf, ilgisiz cümle (72–80)','20 dk'],['Kontrol ve optik','20 dk']];
if($('#formatTable'))$('#formatTable').innerHTML=SECTIONS.map(s=>`<tr><td class="num">${s.r}</td><td>${s.name}</td><td class="num">${s.n}</td></tr>`).join('');
if($('#timeTable'))$('#timeTable').innerHTML=TIME.map(t=>`<tr><td>${t[0]}</td><td class="num">${t[1]}</td></tr>`).join('');

/* ---------- birleşik kelime ve kalıp havuzu (Görev 16: V + KW + KD = 1.000+) ---------- */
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
const SRS_INT=[1,2,4,7,15,30];
let _allVocab=null,vCat='all',vFlash=false,vLimit=60,fQueue=[],fIdx=0,fShow=false;

function buildAllVocab(){
  if(_allVocab)return _allVocab;
  const D=DATA();
  if(!D.V&&!D.KW&&!D.KD)return [];
  const out=[],seen=new Set();
  const add=item=>{
    const sig=normAr(item.ar);
    if(!sig||seen.has(sig))return;
    seen.add(sig);
    out.push(item);
  };
  (D.V||[]).forEach((v,i)=>add({id:'v'+i,store:'known',key:'v'+i,cat:v[0],ar:v[1],tr:v[2],ex:v[3]&&v[3]!=='—'?v[3]:''}));
  (D.KD&&D.KD.fiil||[]).forEach(x=>add({id:'df'+x.n,store:'kalipKnown',key:String(x.n),cat:'fiil',ar:x.v+' '+x.p,tr:x.tr,ex:'Mâzi: '+x.m,meta:x.s+'/15 sınav'}));
  (D.KW&&D.KW.kel||[]).forEach(r=>add({id:'k'+r[0],store:'kwKnown',key:'k'+r[0],cat:'sik_kel',ar:r[1],tr:r[2],ex:r[3]||'',meta:r[4]+'/15 sınav'}));
  (D.KW&&D.KW.fi||[]).forEach(r=>add({id:'f'+r[0],store:'kwKnown',key:'f'+r[0],cat:'sik_fi',ar:r[1],tr:r[2],ex:'',meta:r[3]+'/15 sınav'}));
  (D.KD&&D.KD.edat||[]).forEach((x,i)=>add({id:'de'+i,store:'known',key:'de'+i,cat:'edat',ar:x.ar,tr:x.tr,ex:x.tur||'',meta:x.s+'/15 sınav'}));
  (D.KD&&D.KD.bag||[]).forEach((x,i)=>add({id:'db'+i,store:'known',key:'db'+i,cat:'rabit',ar:x.ar,tr:x.tr,ex:x.tur||'',meta:x.s+'/15 sınav'}));
  _allVocab=out;
  return out;
}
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
function totalKnownVocab(){
  const a=Object.keys(mem.known||{}).length;
  const b=Object.keys(mem.kwKnown||{}).length;
  const c=Object.keys(mem.kalipKnown||{}).length;
  return a+b+c;
}
function vFiltered(){
  const all=buildAllVocab();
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
  const all=buildAllVocab();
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
  const all=buildAllVocab();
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

/* ---------- dil bilgisi (G.js) & konu yönlendirmesi (Görev 7) ---------- */
let gRendered=false,pendingGrammarTopic=null;
function renderGrammar(){
  const G=DATA().G;const box=$('#gList');if(!G||!box)return;
  if(!gRendered){
    gRendered=true;
    box.innerHTML=G.map((g,idx)=>`<details class="topic" data-topic="${esc(g.t)}" id="g-topic-${idx}"><summary><span><span class="ar" style="font-size:1.2rem">${esc(g.t)}</span> <span class="muted">· ${esc(g.tr)}</span></span></summary><div class="body"><p>${esc(g.rule)}</p><div class="ex-box">${g.ex.map(e=>`<div class="ar">${esc(e)}</div>`).join('')}</div><div class="tip">${esc(g.tip)}</div></div></details>`).join('');
  }
  if(pendingGrammarTopic){
    const target=pendingGrammarTopic;pendingGrammarTopic=null;
    const d=[...box.querySelectorAll('details[data-topic]')].find(el=>el.dataset.topic===target);
    if(d){
      d.open=true;
      setTimeout(()=>{d.scrollIntoView({behavior:'smooth',block:'center'});},60);
    }
  }
}
function openGrammarTopic(topic){
  pendingGrammarTopic=topic;
  if((location.hash||'')==='#dilbilgisi')renderGrammar();
  else location.hash='#dilbilgisi';
}

/* ---------- stratejiler (S.js) ---------- */
let sRendered=false;
function renderStrategies(){
  const S=DATA().S;const box=$('#sList');if(!S||!box||sRendered)return;
  sRendered=true;
  box.innerHTML=S.map(s=>`<details class="topic"><summary><span><span class="pill">${esc(s.r)}</span> ${esc(s.t)}</span></summary><div class="body"><ul style="margin:0;padding-inline-start:20px">${s.p.map(x=>`<li style="margin-bottom:6px">${esc(x)}</li>`).join('')}</ul></div></details>`).join('');
}

/* ---------- soru bankası (Q + B birleşik, seviyeli, hareke anahtarlı) ---------- */
const LV={A1:'Başlangıç',A2:'Temel',B1:'Orta',B2:'Orta üstü',C1:'İleri'};
const QT={kelime:'Sözcük',dilb:'Dil bilgisi',rabit:'Bağlaç',tamam:'Cümle tamamlama',ceviri:'Çeviri',diyalog:'Diyalog',yakin:'Anlamca yakın',paragraf:'Paragraf tamamlama',ilgisiz:'İlgisiz cümle',cloze:'Cloze (parça)',okuma:'Okuma (parça)',durum:'Duruma uygun ifade'};
const BT=QT;
const PATH_PASS=0.6;
const PATH_MIN_Q=8;

let _qInit=false,_bInit=false;
function ensureQ(){
  const Q=DATA().Q;if(!Q)return [];
  if(!_qInit){Q.forEach((q,i)=>{q.id='q'+i;q._bank='Q';});_qInit=true;}
  return Q;
}
function ensureB(){
  const B=DATA().B;if(!B)return [];
  if(!_bInit){B.forEach((q,i)=>{q.id='b'+i;q._bank='B';if(q.a==null)q.a=0;});_bInit=true;}
  return B;
}
const gen=()=>st('genQ',[]);
function allLeveledQuestions(){
  return [...ensureB(),...ensureQ().filter(q=>!q.hidden),...gen()];
}
function getResForId(id){
  if(String(id).startsWith('q'))return st('qres',{})[id];
  return st('bres',{})[id];
}
function setResForId(id,val){
  if(String(id).startsWith('q')){st('qres',{})[id]=val;}
  else{st('bres',{})[id]=val;}
}
function showH(){return st('showH',true)!==false;}
function displayAr(text,vocalized){
  const raw=String(text??'');
  if(!showH()&&vocalized)return stripH(raw);
  return raw;
}

/* Seviye yolu istatistikleri — META.js sayesinde Q/B yüklenmeden de çalışır */
function lvStats(){
  const qres=st('qres',{}),bres=st('bres',{});
  const loadedB=DATA().B?ensureB():null;
  const loadedQ=DATA().Q?ensureQ():null;
  const gqs=gen();
  return Object.keys(LV).map(k=>{
    let ids;
    if(loadedB&&loadedQ){
      ids=[...loadedB,...loadedQ.filter(q=>!q.hidden),...gqs].filter(q=>q.lv===k).map(q=>q.id);
    }else{
      ids=[...((META.LV_IDS&&META.LV_IDS[k])||[]),...gqs.filter(q=>q.lv===k).map(q=>q.id)];
    }
    let ok=0,seen=0;
    for(const id of ids){
      const r=id.startsWith('q')?qres[id]:bres[id];
      if(r){seen++;if(r==='ok')ok++;}
    }
    return {k,n:ids.length,ok,seen,pct:ids.length?ok/ids.length:0};
  });
}
function lvReqOk(s){
  if(!s||!s.n)return 0;
  return Math.min(s.n,Math.max(PATH_MIN_Q,Math.ceil(PATH_PASS*s.n)));
}
function lvUnlocked(arr,i){
  if(i===0)return true;
  if(st('lvSkip',{})[arr[i].k])return true;
  const prev=arr[i-1];
  return prev.n>0&&prev.ok>=lvReqOk(prev);
}

let bLv='all',bCat='all',bPos=0,bOrder=[],bAns=null,bShuf=null;
function bPool(){
  return allLeveledQuestions().filter(q=>(bLv==='all'||q.lv===bLv)&&(bCat==='all'||q.c===bCat));
}
function findB(id){
  if(String(id).startsWith('q')){const Q=ensureQ();return Q[+id.slice(1)]||null;}
  if(String(id).startsWith('b')){const B=ensureB();return B[+id.slice(1)]||null;}
  return gen().find(q=>q.id===id)||null;
}
function chipRow(el,items,cur,cb){
  if(!el)return;
  el.innerHTML=items.map(([k,n])=>`<button type="button" class="chip ${cur===k?'on':''}" data-c="${k}" aria-pressed="${cur===k}">${n}</button>`).join('');
  el.querySelectorAll('.chip').forEach(b=>b.onclick=()=>cb(b.dataset.c));
}
function renderBChips(){
  chipRow($('#bLv'),[['all','Tüm seviyeler'],...Object.entries(LV).map(([k,n])=>[k,`${k} · ${n}`])],bLv,c=>{
    if(c!=='all'){
      const a=lvStats();const i=a.findIndex(x=>x.k===c);
      if(!lvUnlocked(a,i)){toast('Önce '+a[i-1].k+' seviyesini tamamla');return;}
    }
    bLv=c;bStart();
  });
  const cats=[...new Set(allLeveledQuestions().map(q=>q.c))];
  chipRow($('#bCat'),[['all','Tüm türler'],...Object.entries(BT).filter(([k])=>cats.includes(k))],bCat,c=>{bCat=c;bStart();});
  if($('#gLv'))$('#gLv').innerHTML=Object.entries(LV).map(([k,n])=>`<option value="${k}" ${k===(bLv==='all'?'B1':bLv)?'selected':''}>${k} · ${n}</option>`).join('');
  if($('#gCat'))$('#gCat').innerHTML=Object.entries(BT).map(([k,n])=>`<option value="${k}" ${k===(bCat==='all'?'kelime':bCat)?'selected':''}>${n}</option>`).join('');
}
function renderPath(){
  const el=$('#lvPath');if(!el)return;
  const arr=lvStats();
  const skip=st('lvSkip',{});
  const cur=arr.findIndex((s,i)=>lvUnlocked(arr,i)&&s.pct<1);
  el.innerHTML=`<div class="path" role="group" aria-label="Seviye yolu">${arr.map((s,i)=>{
    const open=lvUnlocked(arr,i);
    const done=s.n>0&&s.pct>=1;
    const req=lvReqOk(s);
    const need=Math.max(0,req-s.ok);
    const st_=done?'done':!open?'lock':(i===cur?'cur':'open');
    const foot=done?'Tamamlandı':!open?`Açmak için ${arr[i-1].k}'de ${lvReqOk(arr[i-1])} doğru`:(need>0&&i<arr.length-1?`Sonraki seviye için ${need} doğru daha`:`${s.ok}/${s.n} doğru`);
    return `<button type="button" class="pnode ${st_}" data-lv="${s.k}" ${open?'':'data-locked="1"'}>
      <span class="pk">${s.k}</span><span class="pn">${LV[s.k]}</span>
      <span class="pbar"><i style="width:${Math.round(s.pct*100)}%"></i></span>
      <span class="pc">${s.ok}/${s.n}</span><span class="pf">${foot}</span></button>`;
  }).join('')}</div>
  <p class="small muted" style="margin:6px 2px 10px">Bir sonraki seviyeyi açmak için %${Math.round(PATH_PASS*100)} doğru (en az ${PATH_MIN_Q} soru) gerekir. <a href="#" id="lvSkipLink">Kilitli seviyeyi yine de aç</a></p>`;
  el.querySelectorAll('.pnode').forEach(b=>b.onclick=()=>{
    if(b.dataset.locked){toast('Önce bir önceki seviyeyi tamamla');return;}
    bLv=b.dataset.lv;bStart();$('#bBox').scrollIntoView({behavior:'smooth',block:'start'});
  });
  renderToday();
  const sk=$('#lvSkipLink');
  if(sk)sk.onclick=e=>{
    e.preventDefault();
    const i=arr.findIndex((s,j)=>!lvUnlocked(arr,j));
    if(i<0){toast('Tüm seviyeler zaten açık');return;}
    skip[arr[i].k]=1;save();renderPath();toast(arr[i].k+' seviyesi açıldı');
  };
}

/* ---------- bugün: günlük hedef, aralıklı tekrar, zayıf konu ---------- */
const GOALS=[10,20,30,50];
function srsUpdate(id,ok){
  const m=st('srs',{});const t=today();const e=m[id];
  if(!ok){m[id]={b:0,d:addDays(t,SRS_INT[0])};return;}
  if(!e)return;
  const b=e.b+1;
  if(b>=SRS_INT.length){delete m[id];return;}
  m[id]={b,d:addDays(t,SRS_INT[b])};
}
function srsDue(){
  const m=st('srs',{});const t=today();
  return Object.keys(m).filter(id=>m[id]&&m[id].d<=t&&(id.startsWith('q')||id.startsWith('b')||findB(id)));
}
function weakCat(){
  const c={};
  const cm=catMap();
  const scan=res=>{
    Object.keys(res||{}).forEach(id=>{
      const cat=cm[id];if(!cat)return;
      const o=c[cat]||(c[cat]={n:0,ok:0});
      o.n++;if(res[id]==='ok')o.ok++;
    });
  };
  scan(mem.qres);scan(mem.bres);
  const arr=Object.entries(c).filter(([,o])=>o.n>=5).map(([k,o])=>({k,n:o.n,pct:o.ok/o.n})).sort((a,b)=>a.pct-b.pct);
  return arr.length&&arr[0].pct<0.6?arr[0]:null;
}
function renderToday(){
  const el=$('#bToday');if(!el)return;
  const goal=st('goal',20);const n=streakInfo().todayN;const pct=Math.min(100,Math.round(n/goal*100));
  const due=srsDue();const w=weakCat();
  el.innerHTML=`<div class="card today">
    <div class="row" style="justify-content:space-between;align-items:center"><h3 style="margin:0">Günlük çalışma</h3><span class="small muted">Hedef: <button type="button" class="mark" id="goalBtn" title="Günlük soru hedefini değiştir">${goal} soru</button></span></div>
    <div class="gbar" role="progressbar" aria-label="Günlük soru ilerlemesi" aria-valuenow="${n}" aria-valuemin="0" aria-valuemax="${goal}"><i style="width:${pct}%"></i></div>
    <div class="small muted" style="margin:6px 0 10px">${n>=goal?'Hedef tamam, eline sağlık.':`${n}/${goal} soru çözdün; ${goal-n} soru kaldı.`}</div>
    <div class="row" style="gap:8px;flex-wrap:wrap">
      ${due.length?`<button type="button" class="btn small" id="srsGo">Tekrar zamanı: ${due.length} soru</button>`:`<span class="pill">Bugün tekrar yok</span>`}
      ${w?`<button type="button" class="btn ghost small" id="weakGo">Zayıf konu: ${esc(BT[w.k]||w.k)} (%${Math.round(w.pct*100)})</button>`:''}
    </div>
  </div>`;
  $('#goalBtn').onclick=()=>{const i=GOALS.indexOf(goal);mem.goal=GOALS[(i+1)%GOALS.length];save();renderToday();};
  const sg=$('#srsGo');if(sg)sg.onclick=()=>{bLv='all';bCat='all';bOrder=srsDue();bPos=0;bAns=null;renderBChips();renderB();$('#bBox').scrollIntoView({behavior:'smooth',block:'start'});};
  const wg=$('#weakGo');if(wg)wg.onclick=()=>{bLv='all';bCat=w.k;bStart();$('#bBox').scrollIntoView({behavior:'smooth',block:'start'});};
}

function bStart(){
  bOrder=bPool().map(q=>q.id);bPos=0;bAns=null;renderBChips();renderB();renderPath();
}
function renderB(){
  const box=$('#bBox');if(!box)return;
  const hs=$('#hSwitch');if(hs)hs.checked=showH();
  if(!bOrder.length){box.innerHTML='<div class="card empty">Bu seviye ve türde soru bulunamadı. Başka bir süzgeç seçebilirsin.</div>';return;}
  if(bPos>=bOrder.length){box.innerHTML=`<div class="card empty">Bu setteki ${bOrder.length} soruyu bitirdin.<div style="margin-top:12px"><button type="button" class="btn" id="bRe">Baştan çöz</button></div></div>`;$('#bRe').onclick=bStart;return;}
  const q=findB(bOrder[bPos]);
  if(!q){bPos++;renderB();return;}
  bShuf=q.c==='ilgisiz'?[0,1,2,3,4]:[0,1,2,3,4].sort(()=>Math.random()-.5);
  const PAS=DATA().PAS||[];
  const stemRaw=showH()&&q.sh?q.sh:q.s;
  const stemVocalized=hasH(stemRaw);
  const isStemAr=!q.stemTr&&/[\u0600-\u06FF]/.test(stemRaw);
  const arOpt=!(q.tr||q.c==='ilgisiz')&&/[\u0600-\u06FF]/.test((q.o||[])[0]||'');
  box.innerHTML=`<div class="card">
    <div class="row" style="justify-content:space-between;margin-bottom:6px">
      <span><span class="pill gold">${esc(q.lv||'B2')}</span> <span class="pill">${esc(BT[q.c]||q.c)}</span>${q.t?' <span class="pill">'+esc(q.t)+'</span>':''}${q.src?' <span class="pill">'+esc(q.src)+'</span>':''}</span>
      <span class="small muted">${bPos+1} / ${bOrder.length}</span>
    </div>
    ${q.pi!==undefined&&PAS[q.pi]?`<div class="passage ar">${esc(displayAr(PAS[q.pi],hasH(PAS[q.pi])))}</div>`:''}
    <div class="q-stem${isStemAr?' ar':''}" style="white-space:pre-line">${esc(displayAr(stemRaw,stemVocalized))}</div>
    <div role="group" aria-label="Soru şıkları">
      ${bShuf.map((oi,i)=>`<button type="button" class="opt" data-o="${oi}"><span class="L">${LET[i]})</span><span class="${arOpt?'ar':''}" style="${arOpt?'font-size:1.12em;flex:1':'flex:1'}">${esc(displayAr(q.o[oi],hasH(q.o[oi])))}</span></button>`).join('')}
    </div>
    <div id="bExp" aria-live="polite"></div>
  </div>`;
  box.querySelectorAll('.opt').forEach(b=>b.onclick=()=>bAnswer(q,+b.dataset.o));
}
function bAnswer(q,oi){
  if(bAns!==null)return;bAns=oi;
  const a=q.a==null?0:q.a;
  const ok=oi===a;
  setResForId(q.id,ok?'ok':'bad');
  srsUpdate(q.id,ok);
  buzz(ok?'ok':'bad');
  act(ok);
  trackAnswer(q.id,ok);
  setTimeout(renderPath,0);
  const corrL=LET[bShuf.indexOf(a)];
  const PAS=DATA().PAS||[];
  if(!ok){
    const w=st('wrongs',[]);
    if(!w.some(x=>x.qid===q.id)){
      const pasTxt=q.pi!==undefined&&PAS[q.pi]?PAS[q.pi]+'\n\n':'';
      w.unshift({qid:q.id,type:q.c==='rabit'?'dilb':q.c,src:'Soru bankası '+(q.lv||''),text:pasTxt+q.s,note:`Doğru cevap: ${q.o[a]}\n${q.k||q.e||''}`.trim(),date:today()});
    }
  }
  save();
  document.querySelectorAll('#bBox .opt').forEach(b=>{
    const o=+b.dataset.o;b.disabled=true;
    if(o===a)b.classList.add('right');
    else if(o===oi)b.classList.add('wrong');
  });
  const arOpt=!(q.tr||q.c==='ilgisiz')&&/[\u0600-\u06FF]/.test((q.o||[])[0]||'');
  const topicBtn=(!ok&&q.t)?`<div><a href="#dilbilgisi" class="topic-link" id="bTopicGo" data-topic="${esc(q.t)}">Bu soru: ${esc(q.t)} → Konuyu çalış</a></div>`:'';

  let detail='';
  if(q.an&&Array.isArray(q.w)){
    detail=`<div class="card" style="margin-top:10px;box-shadow:none;background:var(--bg)">
      <h3>1. Cümleyi çöz</h3><p style="margin:0 0 10px">${esc(q.an)}</p>
      ${Array.isArray(q.st)&&q.st.length?`<h3>2. Adım adım çözüm</h3><ol style="margin:0 0 10px;padding-inline-start:20px">${q.st.map(x=>`<li style="margin-bottom:4px">${esc(x)}</li>`).join('')}</ol>`:''}
      <h3>3. Şıkları tek tek değerlendir</h3>${bShuf.map((o,i)=>`<div style="display:flex;gap:8px;padding:6px 0;border-bottom:1px solid var(--line)"><b style="white-space:nowrap;min-width:40px;color:${o===a?'var(--ok)':'var(--bad)'}">${LET[i]}) ${o===a?'✓':'✗'}</b><div><div class="${arOpt?'ar':''}" style="${arOpt?'font-size:1.05rem':''}">${esc(displayAr(q.o[o],hasH(q.o[o])))}</div><div class="small">${esc(q.w[o])}</div></div></div>`).join('')}
      <div class="tip" style="margin-top:12px"><b>Bu şık neden doğru?</b> ${esc(q.k)}</div>
      ${q.note?`<div class="small muted" style="margin-top:10px;padding-top:8px;border-top:1px solid var(--line)"><b>Not:</b> ${esc(q.note)}</div>`:''}
    </div>`;
  }else{
    detail=`${q.e?`<div class="tip" style="margin-top:10px"><b>Çözüm:</b> ${esc(q.e)}</div>`:''}
    ${Array.isArray(q.st)&&q.st.length?`<div class="card" style="margin-top:10px;box-shadow:none;background:var(--bg)"><h3>Adım adım çözüm</h3><ol style="margin:0;padding-inline-start:20px">${q.st.map(x=>`<li style="margin-bottom:4px">${esc(x)}</li>`).join('')}</ol></div>`:''}`;
  }

  const iUrl=irabUrl(q.s);
  const irabBtn=iUrl?`<a class="irab-go" href="${esc(iUrl)}" target="_blank" rel="noopener noreferrer">İ'râb Motorunda incele ↗</a>`:'';
  $('#bExp').innerHTML=`<div class="explain"><b>${ok?'Doğru.':'Yanlış, deftere eklendi.'}</b> Doğru cevap: <b>${corrL}</b></div>${topicBtn}${detail}
  <div class="row" style="margin-top:12px;justify-content:space-between;align-items:center"><span>${irabBtn}</span><button type="button" class="btn" id="bNext">Sonraki</button></div>`;
  const tg=$('#bTopicGo');if(tg)tg.onclick=e=>{e.preventDefault();openGrammarTopic(tg.dataset.topic);};
  $('#bNext').onclick=()=>{bPos++;bAns=null;renderB();window.scrollTo({top:$('#bBox').offsetTop-70,behavior:'smooth'});};
}
if($('#hSwitch'))$('#hSwitch').onchange=e=>{mem.showH=e.target.checked;save();renderB();};

/* Görev 11: Claude ile soru üretme kutusu YALNIZCA window.claude varsa görünür; yoksa tamamen gizli */
let sampleFn=null;
(async()=>{
  if(!(window.claude&&window.claude.use))return;
  try{sampleFn=await window.claude.use('sample');}catch(e){}
  if(sampleFn&&$('#genBox')){$('#genBox').hidden=false;$('#genBox').style.display='';}
})();

/* ---------- alıştırma (Q.js kategoriye göre) ---------- */
let qCat='all',qOrder=[],qPos=0,qAns=null;
function qList(){return ensureQ().filter(q=>!q.hidden&&(qCat==='all'||q.c===qCat));}
function renderQCats(){
  const res=st('qres',{});const Q=ensureQ().filter(q=>!q.hidden);const el=$('#qCats');if(!el)return;
  const cats=['kelime','dilb','tamam','ceviri','diyalog','yakin','paragraf','ilgisiz','cloze','okuma','durum'];
  el.innerHTML=[['all','Hepsi'],...cats.map(k=>[k,QT[k]])].map(([k,n])=>{
    const L=Q.filter(q=>k==='all'||q.c===k);
    const d=L.filter(q=>res[q.id]==='ok').length;
    return `<button type="button" class="chip ${qCat===k?'on':''}" data-c="${k}" aria-pressed="${qCat===k}">${n} <span class="muted" style="font-weight:400">${d}/${L.length}</span></button>`;
  }).join('');
  el.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{qCat=b.dataset.c;startQ();});
}
function startQ(){qOrder=qList().map(q=>q.id);qPos=0;qAns=null;renderQCats();renderQ();}
function renderQ(){
  const box=$('#qBox');if(!box)return;
  const Q=ensureQ(),PAS=DATA().PAS||[];
  if(!qOrder.length){box.innerHTML='<div class="card empty">Sorular yükleniyor…</div>';return;}
  if(qPos>=qOrder.length){
    const res=st('qres',{});const L=qList();const ok=L.filter(q=>res[q.id]==='ok').length;
    box.innerHTML=`<div class="card empty"><div class="stat">${ok} / ${L.length}</div>Bu grubu bitirdin.<div style="margin-top:12px"><button type="button" class="btn" id="qRe">Baştan çöz</button></div></div>`;
    $('#qRe').onclick=startQ;return;
  }
  const q=Q[+qOrder[qPos].slice(1)];
  const stemRaw=showH()&&q.sh?q.sh:q.s;
  const isStemAr=!q.stemTr&&/[\u0600-\u06FF]/.test(stemRaw);
  const isOptAr=!(q.tr||q.c==='ilgisiz')&&/[\u0600-\u06FF]/.test((q.o||[])[0]||'');
  box.innerHTML=`<div class="card">
    <div class="row" style="justify-content:space-between;margin-bottom:6px">
      <span><span class="pill gold">${esc(q.lv||'B2')}</span> <span class="pill">${esc(QT[q.c]||q.c)}</span>${q.t?' <span class="pill">'+esc(q.t)+'</span>':''}</span>
      <span class="small muted">${qPos+1} / ${qOrder.length}</span>
    </div>
    ${q.pi!==undefined&&PAS[q.pi]?`<div class="passage ar">${esc(PAS[q.pi])}</div>`:''}
    <div class="q-stem${isStemAr?' ar':''}" style="white-space:pre-line">${esc(displayAr(stemRaw,hasH(stemRaw)))}</div>
    <div role="group" aria-label="Alıştırma şıkları">
      ${q.o.map((o,i)=>`<button type="button" class="opt" data-i="${i}"><span class="L">${LET[i]})</span><span class="${isOptAr?'ar':''}" style="${isOptAr?'font-size:1.12em;flex:1':'flex:1'}">${esc(o)}</span></button>`).join('')}
    </div>
    <div id="qExp" aria-live="polite"></div>
  </div>`;
  box.querySelectorAll('.opt').forEach(b=>b.onclick=()=>answer(q,+b.dataset.i));
}
function answer(q,i){
  if(qAns!==null)return;qAns=i;
  const PAS=DATA().PAS||[];
  const res=st('qres',{});const ok=i===q.a;res[q.id]=ok?'ok':'bad';
  srsUpdate(q.id,ok);buzz(ok?'ok':'bad');act(ok);trackAnswer(q.id,ok);setTimeout(renderPath,0);
  if(!ok){
    const w=st('wrongs',[]);
    if(!w.some(x=>x.qid===q.id))w.unshift({qid:q.id,type:q.c,src:'Alıştırma',text:(q.pi!==undefined&&PAS[q.pi]?PAS[q.pi]+'\n\n':'')+q.s,note:`Doğru cevap: ${LET[q.a]}) ${q.o[q.a]}\n${q.e||''}`.trim(),date:today()});
  }
  save();
  document.querySelectorAll('#qBox .opt').forEach((b,k)=>{b.disabled=true;if(k===q.a)b.classList.add('right');else if(k===i)b.classList.add('wrong');});
  const topicBtn=(!ok&&q.t)?`<div><a href="#dilbilgisi" class="topic-link" id="qTopicGo" data-topic="${esc(q.t)}">Bu soru: ${esc(q.t)} → Konuyu çalış</a></div>`:'';
  const stHtml=Array.isArray(q.st)&&q.st.length?`<div class="card" style="margin-top:10px;box-shadow:none;background:var(--bg)"><h3>Adım adım çözüm</h3><ol style="margin:0;padding-inline-start:20px">${q.st.map(x=>`<li style="margin-bottom:4px">${esc(x)}</li>`).join('')}</ol></div>`:'';
  const iUrl=irabUrl(q.s);
  const irabBtn=iUrl?`<a class="irab-go" href="${esc(iUrl)}" target="_blank" rel="noopener noreferrer">İ'râb Motorunda incele ↗</a>`:'';
  $('#qExp').innerHTML=`<div class="explain"><b>${ok?'Doğru.':'Yanlış, deftere eklendi.'}</b> ${esc(q.e||'')}</div>${topicBtn}${stHtml}<div class="row" style="margin-top:10px;justify-content:space-between;align-items:center"><span>${irabBtn}</span><button type="button" class="btn" id="qNext">Sonraki</button></div>`;
  const tg=$('#qTopicGo');if(tg)tg.onclick=e=>{e.preventDefault();openGrammarTopic(tg.dataset.topic);};
  $('#qNext').onclick=()=>{qPos++;qAns=null;renderQCats();renderQ();};
}

/* ---------- yanlış defteri ---------- */
let wF='all';
const WT={...QT,diger:'Diğer'};
if($('#wType'))$('#wType').innerHTML=Object.entries(WT).map(([k,n])=>`<option value="${k}">${n}</option>`).join('');
if($('#wAdd'))$('#wAdd').onclick=()=>{
  const text=$('#wText').value.trim();if(!text)return toast('Önce soruyu yaz');
  st('wrongs',[]).unshift({type:$('#wType').value,src:$('#wSrc').value.trim(),text,note:$('#wNote').value.trim(),date:today()});
  save();$('#wText').value='';$('#wNote').value='';$('#wSrc').value='';renderWrongs();toast('Deftere eklendi');
};
function renderWrongs(){
  const w=st('wrongs',[]);const types=[...new Set(w.map(x=>x.type))];
  if($('#wFilter'))$('#wFilter').innerHTML=w.length?[['all',`Hepsi (${w.length})`],...types.map(t=>[t,`${WT[t]||t} (${w.filter(x=>x.type===t).length})`])].map(([k,n])=>`<button type="button" class="chip ${wF===k?'on':''}" data-c="${k}">${n}</button>`).join(''):'';
  if($('#wFilter'))$('#wFilter').querySelectorAll('.chip').forEach(b=>b.onclick=()=>{wF=b.dataset.c;renderWrongs();});
  const L=w.map((x,i)=>({...x,i})).filter(x=>wF==='all'||x.type===wF);
  if($('#wList'))$('#wList').innerHTML=L.length?L.map(x=>`<div class="card"><div class="row" style="justify-content:space-between"><span><span class="pill">${esc(WT[x.type]||x.type)}</span> <span class="small muted">${esc(x.src||'')} · ${esc(x.date)}</span></span><button type="button" class="mark" data-d="${x.i}">Öğrendim, sil</button></div><div class="ar" style="white-space:pre-line;margin-top:8px">${esc(x.text)}</div>${x.note?`<div class="explain" style="white-space:pre-line">${esc(x.note)}</div>`:''}</div>`).join(''):'<div class="card empty">Defter boş. Yanlış yaptığın sorular buraya otomatik düşer.</div>';
  if($('#wList'))$('#wList').querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{w.splice(+b.dataset.d,1);save();renderWrongs();});
}

/* ---------- sınav tarihi, hedef puan ve son 10 gün planı (Görev 6) ---------- */
const PLAN=[
  'Bir tam denemeyi süre tutarak çöz; sonuç otomatik deneme kaydına işlensin.',
  'Yanlış defterini incele. En zayıf iki bölümün stratejisini oku.',
  'Bağlaç & rabıtlar: kart modunda bilmediklerini bitir. Cümle tamamlama çalış.',
  'Harf-i cerli fiiller + sözcük boşluğu alıştırması. İnne/kâne, nasb-cezm tekrarı.',
  'İkinci süreli denemeyi çöz; zayıf bölümlere odaklan.',
  'Okuma parçaları: her parçaya 10 dk kuralıyla beş parça. Akademik kelime kartları.',
  'Çeviri ve anlamca yakın cümle: hasr, şart, olumsuzluk kalıplarını tekrar et.',
  'Üçüncü süreli deneme. Paragraf ve ilgisiz cümle stratejilerini gözden geçir.',
  'Yalnız yanlış defteri ve aralıklı tekrar kelimeleri. Yeni konu yok.',
  'Hafif tekrar, erken uyku. Kimlik, sınav giriş belgesi ve kalemini hazırla.'
];

function renderGoalCard(){
  const el=$('#goalCard');if(!el)return;
  const exDate=st('examDate','');
  const target=st('targetScore',70);
  const days=examDaysLeft(exDate);
  const solved=uniqCorrect();
  const totalBank=(META.Q_LEN||883)+(META.B_LEN||200);
  const remQ=Math.max(0,Math.round(totalBank*(target/100))-solved);
  const dailyRec=days&&days>0?Math.max(10,Math.min(80,Math.ceil(remQ/days))):null;

  let statusHtml='';
  if(!exDate){
    statusHtml='<div class="tip"><b>Sınav tarihin ne zaman?</b> Aşağıdan 2027 YDS / YÖKDİL tarihlerinden birini seç veya kendi tarihini gir.</div>';
  }else if(days<0){
    statusHtml='<div class="tip"><b>Seçili sınav tarihi geçti.</b> Yeni hedef için güncel bir sınav tarihi seç.</div>';
  }else if(days===0){
    statusHtml='<div class="tip"><b>Bugün sınav günü!</b> Başarılar dileriz.</div>';
  }else{
    statusHtml=`<div class="stat3" style="margin:8px 0">
      <div class="stat"><b>${days}</b><span>gün kaldı</span></div>
      <div class="stat"><b>${target}</b><span>hedef puan</span></div>
      <div class="stat"><b>${dailyRec}</b><span>önerilen soru/gün</span></div>
    </div>
    <p class="small muted">Hedefin (${target} puan) ve kalan ${days} gün için günde ortalama <b>${dailyRec} soru</b> çözmen önerilir.</p>`;
  }

  el.innerHTML=`<h3>Sınav tarihi ve hedef puan</h3>
  ${statusHtml}
  <div class="chips" style="margin-top:8px">${EXAM_PRESETS.map(p=>`<button type="button" class="chip ${exDate===p.date?'on':''}" data-preset="${p.date}">${p.label}</button>`).join('')}</div>
  <div class="row" style="margin-top:8px">
    <label class="small muted" style="flex:1 1 180px">Özel tarih<input type="date" id="exDate" value="${esc(exDate)}" style="margin-top:4px"></label>
    <label class="small muted" style="flex:1 1 140px">Hedef puan (50–100)<input type="number" id="targetInput" min="50" max="100" step="1" value="${target}" style="margin-top:4px"></label>
  </div>`;

  el.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>{
    mem.examDate=b.dataset.preset;save();renderGoalCard();renderPlan();toast('Sınav tarihi güncellendi');
  });
  $('#exDate').onchange=e=>{mem.examDate=e.target.value||'';save();renderGoalCard();renderPlan();};
  $('#targetInput').onchange=e=>{
    const v=Math.max(50,Math.min(100,parseInt(e.target.value,10)||70));
    mem.targetScore=v;save();renderGoalCard();
  };
}

function renderPlan(){
  const listEl=$('#planList'),msgEl=$('#planDateMsg');if(!listEl)return;
  const done=st('plan',{});
  const exDate=st('examDate','');
  const days=examDaysLeft(exDate);
  if(msgEl){
    if(!exDate)msgEl.innerHTML='<span class="muted">Tarih seçilmedi — günler “Gün 1..10” olarak listeleniyor. Yukarıdan sınav tarihi seçebilirsin.</span>';
    else if(days<0)msgEl.innerHTML='<span class="muted">Seçili tarih geçti; yukarıdan yeni sınav tarihi seç.</span>';
    else msgEl.innerHTML=`<span>Hedef tarih: <b>${esc(exDate)}</b> (${days===0?'Bugün!':days+' gün kaldı'})</span>`;
  }
  const exObj=exDate&&days>=0?new Date(exDate+'T00:00:00'):null;
  listEl.innerHTML=PLAN.map((p,i)=>{
    let lab=`${i+1}. Gün`;
    if(exObj){const d=new Date(exObj);d.setDate(d.getDate()-(PLAN.length-i));lab=d.toLocaleDateString('tr-TR',{day:'numeric',month:'short',weekday:'short'});}
    return `<label class="plan-day ${done[i]?'done':''}"><input type="checkbox" data-p="${i}" ${done[i]?'checked':''}><div><div class="small muted">${lab}</div><div class="t">${esc(p)}</div></div></label>`;
  }).join('');
  listEl.querySelectorAll('[data-p]').forEach(c=>c.onchange=()=>{done[c.dataset.p]=c.checked;save();renderPlan();renderStats();});
}

/* ---------- deneme kaydı ---------- */
if($('#dInputs'))$('#dInputs').innerHTML=SECTIONS.map(s=>`<div><label for="d-${s.id}">${s.r} · ${s.name.split(':')[0].split('(')[0].trim()} (/${s.n})</label><input type="number" min="0" max="${s.n}" id="d-${s.id}" inputmode="numeric"></div>`).join('');
if($('#dDate'))$('#dDate').value=today();
if($('#dAdd'))$('#dAdd').onclick=()=>{
  const sc={};let tot=0;
  for(const s of SECTIONS){let v=parseInt($('#d-'+s.id).value,10);if(isNaN(v))v=0;v=Math.max(0,Math.min(s.n,v));sc[s.id]=v;tot+=v;}
  if(!tot)return toast('Doğru sayılarını gir');
  st('exams',[]).unshift({date:$('#dDate').value||today(),name:$('#dName').value.trim()||'Deneme',sc,tot});
  save();act(null);
  SECTIONS.forEach(s=>$('#d-'+s.id).value='');$('#dName').value='';renderExams();renderStats();toast('Deneme kaydedildi');
};
function renderExams(){
  const ex=st('exams',[]);const el=$('#dList');if(!el)return;
  el.innerHTML=ex.length?`<div style="overflow-x:auto"><table><thead><tr><th>Tarih</th><th>Deneme</th><th class="num">Doğru</th><th class="num">Puan</th><th>En zayıf</th><th></th></tr></thead><tbody>${ex.map((e,i)=>{
    const w=SECTIONS.map(s=>({s,r:((e.sc&&e.sc[s.id])||0)/s.n})).sort((a,b)=>a.r-b.r)[0];
    return `<tr><td class="num">${esc(e.date)}</td><td>${esc(e.name)}</td><td class="num">${e.tot}</td><td class="num"><b>${(e.tot*1.25).toFixed(2).replace('.',',')}</b></td><td class="small">${w.s.r} · ${esc(w.s.name.split(':')[0].split('(')[0].trim())} (%${Math.round(w.r*100)})</td><td><button type="button" class="mark" data-x="${i}">Sil</button></td></tr>`;
  }).join('')}</tbody></table></div>`:'<div class="empty small">Henüz deneme kaydı yok. <a href="#deneme">Süreli deneme başlat →</a></div>';
  el.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{ex.splice(+b.dataset.x,1);save();renderExams();renderStats();});
}

/* ---------- istatistikler ---------- */
function renderStats(){
  const grid=$('#statGrid');if(!grid)return;
  const k=totalKnownVocab();
  const vTot=META.VOCAB_TOTAL||1037;
  const ok=uniqCorrect();
  const qTot=(META.Q_LEN||883)+(META.B_LEN||200);
  const ex=st('exams',[]);const last=ex[0];const best=ex.reduce((m,e)=>Math.max(m,e.tot),0);
  const pd=Object.values(st('plan',{})).filter(Boolean).length;
  const card=(t,v,s,p)=>`<div class="card"><div class="small muted">${t}</div><div class="stat">${v}</div><div class="small muted">${s}</div>${p!=null?`<div class="bar" style="margin-top:8px"><i style="width:${Math.min(100,p)}%"></i></div>`:''}</div>`;
  grid.innerHTML=
    card('Son deneme puanı',last?(last.tot*1.25).toFixed(2).replace('.',','):'—',best?`En iyi: ${(best*1.25).toFixed(2).replace('.',',')}`:'Deneme kaydı yok',last?last.tot/80*100:null)+
    card('Bilinen kelime',`${k} / ${vTot}`,'Kelime & Kalıplar',k/vTot*100)+
    card('Doğru soru',`${ok} / ${qTot}`,`Defterde ${st('wrongs',[]).length} yanlış`,ok/qTot*100)+
    card('Son 10 gün planı',`${pd} / ${PLAN.length}`,'tamamlanan gün',pd/PLAN.length*100);
  renderGoalCard();
  renderBadges();
  renderIosWarn();
  const av=$('#appVer');
  if(av)av.textContent='Sürüm: '+(window.__APP_VERSION__||'Web PWA');
}

/* ---------- yedekle / geri yükle (.json dosya + pano — Görev 12) ---------- */
function restoreBackupObj(d){
  if(!d||typeof d!=='object'||Array.isArray(d))throw new Error('Geçersiz yedek biçimi');
  mem=d;delete mem._sync;mem._ts={};
  const now=Date.now();
  Object.keys(mem).forEach(k=>{if(k!=='_ts')mem._ts[k]=now;});
  snapAll();save();renderAll();
}
if($('#bDown'))$('#bDown').onclick=()=>{
  const data=Object.assign({},mem);delete data._sync;
  const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download='aibic-yds-yedek-'+today()+'.json';
  document.body.appendChild(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},300);
  toast('Yedek dosyası indirildi');
};
if($('#bFile'))$('#bFile').onchange=e=>{
  const f=e.target.files&&e.target.files[0];if(!f)return;
  const reader=new FileReader();
  reader.onload=()=>{
    try{restoreBackupObj(JSON.parse(String(reader.result||'')));toast('Yedek dosyadan geri yüklendi');}
    catch(err){toast('Yedek dosyası okunamadı');}
    e.target.value='';
  };
  reader.readAsText(f);
};
if($('#bCopy'))$('#bCopy').onclick=async()=>{
  try{await navigator.clipboard.writeText(JSON.stringify(mem));toast('Yedek panoya kopyalandı');}
  catch(e){$('#bLoadBox').style.display='';$('#bText').value=JSON.stringify(mem);$('#bText').select();toast('Metni seçip elle kopyala');}
};
if($('#bLoadShow'))$('#bLoadShow').onclick=()=>{$('#bLoadBox').style.display=$('#bLoadBox').style.display==='none'?'':'none';};
if($('#bLoad'))$('#bLoad').onclick=()=>{
  try{restoreBackupObj(JSON.parse($('#bText').value));toast('Yedek yüklendi');}
  catch(e){toast('Yedek metni okunamadı');}
};

/* iOS Safari uyarısı (Görev 12 & 20) */
const isIOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const isStandalone=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function renderIosWarn(){
  const el=$('#iosWarn');if(!el)return;
  if(isIOS&&!isStandalone){
    el.style.display='';
    el.innerHTML='<b>iPhone / iPad uyarısı:</b> Safari uzun süre açılmayan sekmelerin verilerini silebilir. İlerlemeni korumak için uygulamayı <b>Paylaş → Ana Ekrana Ekle</b> ile kur ve düzenli <b>.json yedeği</b> indir (veya hesap aç).';
  }
}

/* ---------- Kalıp Avcısı (tembel yüklü KD & KW) ---------- */
const KPREPS=['إلى','على','من','في','عن','بـ','لـ','مع'];
const kKnown=()=>st('kalipKnown',{});
const arWrap=t=>esc(t).replace(/([\u0600-\u06FF][\u0600-\u06FF ـ\/+:]*[\u0600-\u06FF]|[\u0600-\u06FF])/g,'<span class="ar" dir="rtl" style="font-size:1.05em">$1</span>');
const shortTr=t=>t.replace(/\(.*?\)/g,'').split(';')[0].replace(/\s+/g,' ').trim()||t;
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;};
const wpick=(arr,wf)=>{const w=arr.map(wf);let r=Math.random()*w.reduce((a,b)=>a+b,0);for(let i=0;i<arr.length;i++){r-=w[i];if(r<=0)return arr[i];}return arr[arr.length-1];};

let _kwk=null,_multiMap=null;
function getKWK(){
  if(_kwk)return _kwk;
  const KW=DATA().KW;if(!KW)return {kel:[],fi:[]};
  _kwk={kel:KW.kel.map(r=>({n:r[0],ar:r[1],tr:r[2],tur:r[3],s:r[4],t:r[5],k:r[6],id:'k'+r[0]})),fi:KW.fi.map(r=>({n:r[0],ar:r[1],tr:r[2],s:r[3],t:r[4],k:r[5],id:'f'+r[0]}))};
  return _kwk;
}
function getMultiMap(){
  if(_multiMap)return _multiMap;
  const KD=DATA().KD;if(!KD)return {};
  const g={};KD.fiil.forEach(x=>{(g[x.m]=g[x.m]||[]).push(x);});
  const o={};Object.values(g).forEach(L=>{if(new Set(L.map(y=>y.p)).size>1)L.forEach(y=>o[y.n]=L);});
  _multiMap=o;return o;
}

let kwSet='kel',kwF='top',kwQ='',kTab='liste',kFilter='top',kQ='',kSort='k',kType='edat',kTag='all',kTimer=null,kMode='fiil',kRound=null;
function kStop(){if(kTimer){clearInterval(kTimer);kTimer=null;}}
function renderKalip(){
  if(!DATA().KD||!DATA().KW)return;
  kStop();
  chipRow($('#kTabs'),[['liste','Fiil + harf-i cer'],['refleks','Refleks antrenmanı'],['siklik','Edat ve bağlaç sıklığı'],['kelime','Sık kelime ve fiil']],kTab,c=>{kTab=c;renderKalip();});
  $('#kListe').style.display=kTab==='liste'?'':'none';
  $('#kRef').style.display=kTab==='refleks'?'':'none';
  $('#kSik').style.display=kTab==='siklik'?'':'none';
  $('#kKel').style.display=kTab==='kelime'?'':'none';
  if(kTab==='liste')renderKList();
  else if(kTab==='refleks')renderKRefMenu();
  else if(kTab==='kelime')renderKWords();
  else renderKSik();
}
function renderKList(){
  const KD=DATA().KD,mm=getMultiMap(),kk=kKnown();
  const filters=[['top','Öncelik: ilk 20'],['all','Hepsi ('+KD.fiil.length+')'],['multi','Çift kalıplı (tuzak)'],...KPREPS.map(p=>['p:'+p,p])];
  chipRow($('#kFilters'),filters,kFilter,c=>{kFilter=c;renderKList();});
  let L=KD.fiil.filter(x=>kFilter==='all'||(kFilter==='top'&&x.n<=20)||(kFilter==='multi'&&mm[x.n])||(kFilter.startsWith('p:')&&x.p===kFilter.slice(2)));
  const q=kQ.trim().toLowerCase();if(q)L=L.filter(x=>(x.v+' '+x.p+' '+x.m+' '+x.tr).toLowerCase().includes(q));
  const n=KD.fiil.filter(x=>kk[x.n]).length;
  $('#kProg').innerHTML=`<div class="row" style="justify-content:space-between"><span class="small">Bildiğin: <b>${n}</b> / ${KD.fiil.length}</span><span class="small muted">%${Math.round(n/KD.fiil.length*100)}</span></div><div class="bar" style="margin-top:6px"><i style="width:${n/KD.fiil.length*100}%"></i></div>`;
  $('#kItems').innerHTML=L.length?L.map(x=>`<div class="vocab"><div class="vocab-ar ar" dir="rtl">${esc(x.v+' '+x.p)} <span class="small muted" style="font-size:1.1rem">(${esc(x.m)})</span></div><div class="tr">${esc(x.tr)}</div><div class="vocab-foot"><span class="small muted">${x.s}/15 sınav · metinde ${x.t}${mm[x.n]?' · <span class="pill gold">çift kalıplı</span>':''}</span><button type="button" class="mark ${kk[x.n]?'known':''}" data-k="${x.n}">${kk[x.n]?'✓ Biliyorum':'Biliyorum'}</button></div></div>`).join(''):'<div class="empty">Sonuç yok.</div>';
  $('#kItems').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const m=kKnown();const i=b.dataset.k;if(m[i])delete m[i];else m[i]=true;save();renderKList();});
  kFlashSync('k',L);
}
function renderKWords(){
  const KWK=getKWK(),kk=st('kwKnown',{}),L0=KWK[kwSet];
  chipRow($('#kwSet'),[['kel','Kelimeler ('+KWK.kel.length+')'],['fi','Fiiller ('+KWK.fi.length+')']],kwSet,c=>{kwSet=c;kwF='top';renderKWords();});
  chipRow($('#kwFil'),[['top','İlk 50'],['all','Hepsi'],['sikta','Şıkta çıkanlar'],['unk','Bilmediklerim']],kwF,c=>{kwF=c;renderKWords();});
  let L=L0.filter(x=>kwF==='all'||(kwF==='top'&&x.n<=50)||(kwF==='sikta'&&x.k>=2)||(kwF==='unk'&&!kk[x.id]));
  if(kwF==='sikta')L=[...L].sort((a,b)=>b.k-a.k||a.n-b.n);
  const q=kwQ.trim();if(q)L=L0.filter(x=>(x.ar+' '+x.tr).toLowerCase().includes(q.toLowerCase()));
  const n=L0.filter(x=>kk[x.id]).length;
  $('#kwProg').innerHTML=`<div class="row" style="justify-content:space-between"><span class="small">Bildiğin: <b>${n}</b> / ${L0.length}</span><span class="small muted">%${Math.round(n/L0.length*100)}</span></div><div class="bar" style="margin-top:6px"><i style="width:${n/L0.length*100}%"></i></div>`;
  $('#kwItems').innerHTML=L.length?L.map(x=>`<div class="vocab"><div class="vocab-ar ar" dir="rtl">${esc(x.ar)}</div><div class="tr">${arWrap(x.tr)}</div><div class="vocab-foot"><span class="small muted">${x.tur?esc(x.tur)+' · ':''}${x.s}/15 sınav · metinde ${x.t}${x.k?' · <b style="color:var(--gold)">şıkta '+x.k+'</b>':''}</span><button type="button" class="mark ${kk[x.id]?'known':''}" data-w="${x.id}">${kk[x.id]?'✓ Biliyorum':'Biliyorum'}</button></div></div>`).join(''):'<div class="empty">Sonuç yok.</div>';
  $('#kwItems').querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{const m=st('kwKnown',{});const i=b.dataset.w;if(m[i])delete m[i];else m[i]=true;save();renderKWords();});
  kFlashSync('kw',L);
}
function renderKRefMenu(){
  kStop();const b=st('kalipBest',{});
  $('#kRefBox').innerHTML=`<div class="grid">
    <div class="card"><h3>Fiil → harf-i cer</h3><p class="small muted" style="margin:0 0 10px">Fiili gör, doğru harf-i ceri 6 saniyede seç. 10 soru.</p><div class="row" style="justify-content:space-between"><span class="small muted">${b.fiil!=null?'Rekor: <b>'+b.fiil+'</b>':''}</span><button type="button" class="btn small" data-m="fiil">Başla</button></div></div>
    <div class="card"><h3>Bağlaç → anlam</h3><p class="small muted" style="margin:0 0 10px">Bağlacı gör, anlamını 6 saniyede seç.</p><div class="row" style="justify-content:space-between"><span class="small muted">${b.bag!=null?'Rekor: <b>'+b.bag+'</b>':''}</span><button type="button" class="btn small" data-m="bag">Başla</button></div></div>
    <div class="card"><h3>Sık kelime → anlam</h3><p class="small muted" style="margin:0 0 10px">Sık geçen 367 kelime. Bilmediklerin öne gelir.</p><div class="row" style="justify-content:space-between"><span class="small muted">${b.kel!=null?'Rekor: <b>'+b.kel+'</b>':''}</span><button type="button" class="btn small" data-m="kel">Başla</button></div></div>
    <div class="card"><h3>Sık fiil → anlam</h3><p class="small muted" style="margin:0 0 10px">En sık 214 fiil (mazi – muzari).</p><div class="row" style="justify-content:space-between"><span class="small muted">${b.fi!=null?'Rekor: <b>'+b.fi+'</b>':''}</span><button type="button" class="btn small" data-m="fi">Başla</button></div></div>
  </div>`;
  $('#kRefBox').querySelectorAll('[data-m]').forEach(x=>x.onclick=()=>startKRound(x.dataset.m));
}
function kPool(mode){
  const KD=DATA().KD,KWK=getKWK();
  if(mode==='fiil'){const kk=kKnown();const un=KD.fiil.filter(x=>!kk[x.n]);return un.length>=10?un:KD.fiil;}
  if(mode==='kel'||mode==='fi'){const kk=st('kwKnown',{});const un=KWK[mode].filter(x=>!kk[x.id]);return un.length>=10?un:KWK[mode];}
  return KD.bag;
}
function startKRound(mode){
  kMode=mode;const pool=[...kPool(mode)];const qs=[];
  while(qs.length<10&&pool.length){const x=wpick(pool,y=>mode==='fiil'?y.s:mode==='bag'?y.s+y.k:y.s+y.k*2+1);pool.splice(pool.indexOf(x),1);qs.push(x);}
  kRound={qs,i:0,score:0,ok:0,combo:0,ans:null,left:6};nextKQ();
}
function nextKQ(){
  kStop();const R=kRound,KD=DATA().KD,KWK=getKWK(),mm=getMultiMap();
  if(R.i>=R.qs.length){
    const b=st('kalipBest',{});const nb=b[kMode]==null||R.score>b[kMode];if(nb){b[kMode]=R.score;save();}
    $('#kRefBox').innerHTML=`<div class="card empty"><div class="stat">${R.ok} / ${R.qs.length} doğru · ${R.score} puan</div>${nb?'<div>Yeni rekor!</div>':''}<div class="row" style="justify-content:center;margin-top:12px"><button type="button" class="btn" id="kAgain">Tekrar</button><button type="button" class="btn ghost" id="kMenu">Menü</button></div></div>`;
    $('#kAgain').onclick=()=>startKRound(kMode);$('#kMenu').onclick=renderKRefMenu;return;
  }
  const x=R.qs[R.i];R.ans=null;R.left=6;
  let opts,correct,stem;
  if(kMode==='fiil'){
    const same=mm[x.n]?mm[x.n].map(y=>y.p):[x.p];correct=[...new Set(same)];
    const dis=shuffle(KPREPS.filter(p=>!correct.includes(p))).slice(0,5-correct.length);opts=shuffle([...correct,...dis]);
    stem=`<div class="ar" style="font-size:2.2rem">${esc(x.v)} ____</div><div class="ar muted" style="font-size:1.1rem">${esc(x.m)}</div>`;
  }else if(kMode==='kel'||kMode==='fi'){
    const ans=shortTr(x.tr);correct=[ans];
    const dis=shuffle(KWK[kMode].filter(y=>shortTr(y.tr)!==ans)).map(y=>shortTr(y.tr)).filter((v,i,a)=>a.indexOf(v)===i&&v.length<40).slice(0,3);
    opts=shuffle([ans,...dis]);stem=`<div class="ar" style="font-size:2.2rem">${esc(x.ar)}</div>`;
  }else{
    const dis=shuffle(KD.bag.filter(y=>y.tr!==x.tr)).filter((y,i,a)=>a.findIndex(z=>z.tr===y.tr)===i).slice(0,3).map(y=>y.tr);
    correct=[x.tr];opts=shuffle([x.tr,...dis]);stem=`<div class="ar" style="font-size:2.2rem">${esc(x.ar)}</div>`;
  }
  R.cur={x,opts,correct};
  $('#kRefBox').innerHTML=`<div class="row" style="justify-content:space-between;margin-bottom:8px"><button type="button" class="btn ghost small" id="kBack">← Menü</button><span class="small">Soru ${R.i+1}/${R.qs.length} · <b>${R.score}</b> puan${R.combo>=3?' · seri x'+R.combo:''}</span></div><div class="card" style="text-align:center"><div class="bar" style="margin-bottom:12px"><i id="kBar" style="width:100%;background:var(--gold);transition:width 1s linear"></i></div>${stem}<div id="kOpts" style="margin-top:14px;display:grid;grid-template-columns:${kMode==='fiil'?'repeat(auto-fit,minmax(70px,1fr))':'1fr'};gap:8px">${opts.map(o=>`<button type="button" class="opt" data-o="${esc(o)}" style="justify-content:center;margin:0"><span class="${kMode==='fiil'?'ar':''}" style="${kMode==='fiil'?'font-size:1.6rem':''}">${esc(o)}</span></button>`).join('')}</div><div id="kFb" style="margin-top:12px;text-align:start" aria-live="polite"></div></div>`;
  $('#kBack').onclick=renderKRefMenu;
  $('#kOpts').querySelectorAll('.opt').forEach(b=>b.onclick=()=>kAnswer(b.dataset.o));
  requestAnimationFrame(()=>{const bar=$('#kBar');if(bar)bar.style.width='0%';});
  kTimer=setInterval(()=>{R.left--;if(R.left<=0)kAnswer(null);},1000);
}
function kAnswer(o){
  const R=kRound,mm=getMultiMap();if(R.ans!==null&&R.ans!==undefined)return;R.ans=o===null?'__timeout':o;kStop();
  const {x,correct}=R.cur;const ok=o!==null&&correct.includes(o);act(ok);
  if(ok){R.ok++;R.combo++;R.score+=10+Math.max(0,R.left)*2+Math.min(R.combo-1,5);}else R.combo=0;
  document.querySelectorAll('#kOpts .opt').forEach(b=>{b.disabled=true;const v=b.dataset.o;if(correct.includes(v))b.classList.add('right');else if(v===o)b.classList.add('wrong');});
  let info;
  if(kMode==='fiil'){const L=mm[x.n]||[x];info=L.map(y=>`<div><span class="ar" style="font-size:1.2rem">${esc(y.v+' '+y.p)}</span> <span class="small">${esc(y.tr)}</span></div>`).join('');}
  else if(kMode==='kel'||kMode==='fi')info=`<div class="small">${arWrap(x.tr)} · ${x.s}/15 sınav</div>`;
  else info=`<div class="small">${esc(x.tr)} · <span class="pill">${esc(x.tur)}</span></div>`;
  $('#kFb').innerHTML=`<div class="explain"><b>${ok?'Doğru':(o===null?'Süre doldu':'Yanlış')}.</b> ${info}</div><div style="margin-top:8px;text-align:end"><button type="button" class="btn" id="kNext">${R.i+1>=R.qs.length?'Bitir':'Sonraki'}</button></div>`;
  if(!ok){const w=st('wrongs',[]);const qid='k'+kMode+x.n;if(!w.some(z=>z.qid===qid))w.unshift({qid,type:'dilb',src:'Kalıp Avcısı',text:kMode==='fiil'?x.v+' ____':x.ar,note:kMode==='fiil'?'Doğru: '+(mm[x.n]||[x]).map(y=>y.v+' '+y.p+' ('+y.tr+')').join(' / '):'Anlamı: '+x.tr,date:today()});save();}
  $('#kNext').onclick=()=>{R.i++;nextKQ();};
}
const tagsOf=x=>[...new Set(x.tur.split('/').map(s=>s.replace(/\(.*?\)/g,'').trim()).filter(Boolean))];
function renderKSik(){
  const KD=DATA().KD;
  chipRow($('#kSikType'),[['edat','Edatlar ('+KD.edat.length+')'],['bag','Bağlaçlar ('+KD.bag.length+')']],kType,c=>{kType=c;kTag='all';renderKSik();});
  const L0=KD[kType];const tc={};L0.forEach(x=>tagsOf(x).forEach(t=>tc[t]=(tc[t]||0)+1));
  const tags=Object.entries(tc).filter(([,n])=>n>=2).sort((a,b)=>b[1]-a[1]);
  chipRow($('#kSikTag'),[['all','Hepsi'],...tags.map(([t,n])=>[t,t+' ('+n+')'])],kTag,c=>{kTag=c;renderKSik();});
  chipRow($('#kSikSort'),[['k','Şıkta çıkan'],['s','Kaç sınavda'],['t','Metinde toplam']],kSort,c=>{kSort=c;renderKSik();});
  const top=[...L0].sort((a,b)=>b.k-a.k).slice(0,8);
  $('#kTop').innerHTML=`<div class="small muted" style="margin-bottom:6px">Şıklarda en çok sorulan ${kType==='edat'?'edatlar':'bağlaçlar'}:</div><div class="row" style="gap:6px">${top.map(x=>`<span class="pill gold"><span class="ar" style="font-size:1.1rem">${esc(x.ar)}</span> · ${x.k}</span>`).join('')}</div>`;
  const L=L0.filter(x=>kTag==='all'||tagsOf(x).includes(kTag)).sort((a,b)=>b[kSort]-a[kSort]||b.t-a.t);
  const mx=Math.max(...L.map(x=>x[kSort]),1);
  $('#kSikList').innerHTML=L.map(x=>`<div class="vocab"><div class="vocab-ar ar" dir="rtl">${esc(x.ar)}</div><div class="tr">${esc(x.tr)}</div><div class="small muted"><span class="pill">${esc(x.tur)}</span> ${x.s}/15 sınav · metinde ${x.t} · <b>şıkta ${x.k}</b></div><div class="bar" style="margin-top:4px;height:5px"><i style="width:${x[kSort]/mx*100}%"></i></div></div>`).join('');
}
const KF={
  k:{on:false,list:'#kItems',box:'#kFlash',btn:'#kMode',known:()=>kKnown(),id:x=>x.n,
    front:x=>`<div class="ar">${esc(x.v)} <span style="color:var(--gold)">… ؟</span></div><div class="small muted" style="margin-top:4px">Hangi harf-i cer?</div>`,
    back:x=>`<div class="ar" style="font-size:1.6rem;color:var(--accent)">${esc(x.v+' '+x.p)}</div><b style="color:var(--ink)">${esc(x.tr)}</b><br><span class="small">Mâzi: <bdi class="ar" dir="rtl">${esc(x.m)}</bdi></span>`},
  kw:{on:false,list:'#kwItems',box:'#kwFlash',btn:'#kwMode',known:()=>st('kwKnown',{}),id:x=>x.id,
    front:x=>`<div class="ar">${esc(x.ar)}</div>`,
    back:x=>`<b style="color:var(--ink)">${arWrap(x.tr)}</b><br><span class="small">${x.tur?esc(x.tur)+' · ':''}${x.s}/15 sınav</span>`}
};
const kfState={};
function kFlashSync(key,L){
  const c=KF[key];$(c.list).style.display=c.on?'none':'';$(c.box).style.display=c.on?'':'none';$(c.btn).textContent=c.on?'Liste moduna geç':'Kart moduna geç';
  if(!c.on)return;const kk=c.known();kfState[key]={q:shuffle(L.filter(x=>!kk[c.id(x)])),i:0,show:false};kFlashDraw(key);
}
function kFlashDraw(key){
  const c=KF[key],S=kfState[key],box=$(c.box);
  if(!S.q.length||S.i>=S.q.length){box.innerHTML=`<div class="card flash"><div class="empty">Bu gruptaki tüm kartları bitirdin. 🎉</div></div>`;return;}
  const x=S.q[S.i];
  box.innerHTML=`<div class="card flash" data-flip="1"><div class="small muted">${S.i+1} / ${S.q.length}</div>${c.front(x)}${S.show?`<div class="back">${c.back(x)}</div>`:'<div class="back small">Cevabı görmek için dokun</div>'}</div><div class="row" style="justify-content:center;margin-top:8px"><button type="button" class="btn bad" data-a="again">Tekrar et</button><button type="button" class="btn" data-a="know">Biliyorum</button></div>`;
  box.querySelector('[data-flip]').onclick=()=>{S.show=!S.show;kFlashDraw(key);};
  box.querySelector('[data-a="again"]').onclick=()=>{S.q.push(x);S.i++;S.show=false;kFlashDraw(key);};
  box.querySelector('[data-a="know"]').onclick=()=>{c.known()[c.id(x)]=true;save();S.i++;S.show=false;kFlashDraw(key);};
}
if($('#kMode'))$('#kMode').onclick=()=>{KF.k.on=!KF.k.on;renderKList();};
if($('#kwMode'))$('#kwMode').onclick=()=>{KF.kw.on=!KF.kw.on;renderKWords();};
if($('#kSearch'))$('#kSearch').oninput=e=>{kQ=e.target.value;renderKList();};
if($('#kwSearch'))$('#kwSearch').oninput=e=>{kwQ=e.target.value;renderKWords();};

/* ---------- ilk açılış 10 soruluk seviye belirleme testi (Görev 18) ---------- */
let ptState=null;
async function startPlacement(){
  const box=$('#homeBox');if(!box)return;
  box.innerHTML='<div class="card empty">Seviye belirleme testi hazırlanıyor…</div>';
  await window.YDS_LOAD(['js/data/B.js']);
  const B=ensureB();
  const pick=[];
  ['A1','A2','B1','B2','C1'].forEach(lv=>{
    const pool=shuffle(B.filter(q=>q.lv===lv&&q.c!=='okuma'));
    pick.push(...pool.slice(0,2));
  });
  ptState={qs:pick,i:0,okByLv:{A1:0,A2:0,B1:0,B2:0,C1:0},tot:0};
  renderPlacement();
}
function renderPlacement(){
  const box=$('#homeBox');if(!box||!ptState)return;
  if(ptState.i>=ptState.qs.length){
    const levels=['A1','A2','B1','B2','C1'];
    let placed='A1';
    if(ptState.tot>=9)placed='C1';
    else if(ptState.tot>=7)placed='B2';
    else if(ptState.tot>=5)placed='B1';
    else if(ptState.tot>=3)placed='A2';
    const skip=st('lvSkip',{});
    const idx=levels.indexOf(placed);
    for(let k=1;k<=idx;k++)skip[levels[k]]=1;
    mem.onboarded=true;
    mem.placedLv=placed;
    save();
    ptState=null;
    box.innerHTML=`<div class="card welcome-card">
      <h3>Seviyen belirlendi: ${placed} · ${LV[placed]}</h3>
      <p>10 sorudan <b>${placed==='A1'?'temel başlangıç':placed+' düzeyi'}</b> sonucunu aldın. ${idx>0?`${placed} seviyesine kadar tüm aşamalar senin için açıldı.`:'A1 seviyesinden sağlam temelle başlıyoruz.'}</p>
      <div class="row" style="margin-top:12px">
        <button type="button" class="btn" id="ptStartLv">${placed} seviyesinden devam et</button>
        <button type="button" class="btn ghost" id="ptHome">Ana sayfaya dön</button>
      </div>
    </div>`;
    $('#ptStartLv').onclick=()=>{bLv=placed;bCat='all';location.hash='#banka';};
    $('#ptHome').onclick=()=>renderHome();
    return;
  }
  const q=ptState.qs[ptState.i];
  const shuf=shuffle([0,1,2,3,4]);
  const arOpt=!(q.tr||q.c==='ilgisiz')&&/[\u0600-\u06FF]/.test((q.o||[])[0]||'');
  box.innerHTML=`<div class="card">
    <div class="row" style="justify-content:space-between;margin-bottom:8px">
      <span><span class="pill gold">Seviye Testi ${ptState.i+1} / ${ptState.qs.length}</span> <span class="pill">${q.lv}</span></span>
      <button type="button" class="btn ghost small" id="ptSkip">Testi atla</button>
    </div>
    <div class="q-stem${q.stemTr?'':' ar'}" style="white-space:pre-line">${esc(q.s)}</div>
    <div role="group" aria-label="Seviye testi şıkları">
      ${shuf.map((oi,k)=>`<button type="button" class="opt" data-o="${oi}"><span class="L">${LET[k]})</span><span class="${arOpt?'ar':''}" style="${arOpt?'font-size:1.12em;flex:1':'flex:1'}">${esc(q.o[oi])}</span></button>`).join('')}
    </div>
  </div>`;
  $('#ptSkip').onclick=()=>{ptState=null;mem.onboarded=true;save();renderHome();};
  box.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{
    const ok=+b.dataset.o===(q.a==null?0:q.a);
    if(ok){ptState.tot++;ptState.okByLv[q.lv]++;}
    ptState.i++;renderPlacement();
  });
}

/* ---------- yönlendirme + tembel betik yükleme (Görev 9) ---------- */
const VIEWS=['ana','deneme','sozluk','okuma','sinav','kelime','dilbilgisi','strateji','kalip','banka','alistirma','oyunlar','yanlis','takip','profil','gizlilik'];
const ROUTE_SCRIPTS={
  banka:['js/data/Q.js','js/data/B.js','js/data/PAS.js','js/data/G.js','js/features/tts.js','js/features/gloss.js'],
  alistirma:['js/data/Q.js','js/data/PAS.js','js/data/G.js','js/features/tts.js','js/features/gloss.js'],
  deneme:['js/data/Q.js','js/data/B.js','js/data/PAS.js','js/data/S.js','js/features/mock-exam.js'],
  okuma:['js/data/R.js','js/features/reading.js','js/features/tts.js'],
  kelime:['js/data/V.js','js/data/KW.js','js/data/KD.js','js/features/tts.js'],
  kalip:['js/data/KW.js','js/data/KD.js','js/features/tts.js','js/features/gloss.js'],
  sozluk:['js/data/V.js','js/data/KW.js','js/data/KD.js','js/features/dict.js','js/features/tts.js'],
  dilbilgisi:['js/data/G.js'],
  sinav:['js/data/S.js'],
  oyunlar:['js/data/V.js','js/data/KW.js','js/data/KD.js','js/data/G.js','js/features/games.js'],
  takip:['js/data/S.js','js/features/notify.js']
};

async function route(){
  const rawH=(location.hash||'').slice(1);
  const h=rawH==='strateji'?'sinav':rawH;
  const v=VIEWS.includes(h)?h:'ana';
  VIEWS.forEach(x=>{const el=$('#v-'+x);if(el)el.classList.toggle('on',x===v);});
  const tabV=v==='alistirma'?'banka':v;
  document.querySelectorAll('#tabs a').forEach(a=>{
    const on=a.dataset.v===tabV;
    a.classList.toggle('on',on);
    a.setAttribute('aria-selected',on?'true':'false');
    if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  });
  document.body.dataset.view=v;
  const main=['ana','banka','kelime','okuma','takip'];
  document.querySelectorAll('#bnav a').forEach(a=>{
    const on=a.dataset.v===tabV;
    a.classList.toggle('on',on);
    if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  });
  const mb=$('#moreBtn');if(mb)mb.classList.toggle('on',!main.includes(tabV));
  if(v!=='kalip')kStop();

  const a=document.querySelector(`#tabs a[data-v="${tabV}"]`);
  if(a&&a.scrollIntoView)a.scrollIntoView({block:'nearest',inline:'center'});

  if(v==='ana'){renderHome();return;}
  if(v==='yanlis'){renderWrongs();return;}
  if(v==='profil'){renderProfile(true);renderAcc(true);renderLB(true);return;}

  const need=ROUTE_SCRIPTS[v];
  if(need&&window.YDS_LOAD){
    try{await window.YDS_LOAD(need);}catch(e){toast('Bölüm yüklenemedi, interneti kontrol et.');console.error(e);return;}
  }

  // Veri yüklendikten sonra ilgili ekranı çiz
  if(v==='banka'){bStart();}
  else if(v==='alistirma'){startQ();}
  else if(v==='kelime'){renderVCats();renderVocab();}
  else if(v==='dilbilgisi'){renderGrammar();}
  else if(v==='sinav'){renderStrategies();}
  else if(v==='kalip'){renderKalip();}
  else if(v==='takip'){renderStats();renderPlan();renderExams();}

  try{const hk=window.YDS&&window.YDS.hooks&&window.YDS.hooks[v];if(hk)hk();}catch(e){console.error(e);}
}
window.addEventListener('hashchange',()=>{route();window.scrollTo(0,0);});

/* ---------- ana sayfa ---------- */
const ICO={
  soru:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01"/>',
  deneme:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/>',
  okuma:'<path d="M2 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H2zM22 5h-7a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h8z"/>',
  kelime:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5M9 7h6"/>',
  kalip:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>',
  yanlis:'<path d="M5 4h11l3 3v13H5zM9 12h6M9 16h4"/>'
};
const ico=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg>`;
function buzz(kind){
  try{const H=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.Haptics;
    if(H){H.impact({style:kind==='bad'?'MEDIUM':'LIGHT'});return;}
    if(navigator.vibrate)navigator.vibrate(kind==='bad'?30:12);}catch(e){}
}

function renderHome(){
  if(ptState){renderPlacement();return;}
  const el=$('#homeBox');if(!el)return;
  const goal=st('goal',20);const si=streakInfo();const n=si.todayN;
  const pct=Math.min(100,Math.round(n/goal*100));
  const due=srsDue();const w=weakCat();const arr=lvStats();
  const got=Object.keys(mem.badges||{}).length;
  const wr=(st('wrongs',[])||[]).length;
  const totalSolved=uniqCorrect();
  const isNew=!mem.onboarded&&totalSolved===0;
  const nextLv=mem.placedLv&&arr.find(s=>s.k===mem.placedLv&&s.pct<1)||arr.find((s,i)=>lvUnlocked(arr,i)&&s.pct<1);
  const exDate=st('examDate','');
  const days=examDaysLeft(exDate);
  const tile=(href,k,t,d)=>`<a class="tile" href="${href}">${ico(k)}<b>${t}</b><small>${d}</small></a>`;

  const iosCard=(isIOS&&!isStandalone&&!st('iosTipDismissed',false))?`
    <div class="card" id="iosHomeCard">
      <div class="row" style="justify-content:space-between;align-items:flex-start">
        <div><h3 style="margin:0 0 4px">iPhone'una uygulama gibi ekle</h3>
        <p class="small muted" style="margin:0">Safari'nin altındaki <b>Paylaş</b> simgesine dokun → <b>Ana Ekrana Ekle</b> de. Tam ekran, çevrimdışı ve daha güvenli depolamayla çalışır.</p></div>
        <button type="button" class="mark" id="iosClose" aria-label="iPhone kurulum ipucunu kapat">Kapat</button>
      </div>
    </div>`:'';

  const welcomeOrStats=isNew?`
    <div class="card welcome-card">
      <h2 style="margin-top:0">Hoş geldin! Nereden başlamak istersin?</h2>
      <p class="muted" style="margin:0 0 12px">10 soruluk kısa seviye testiyle (A1→C1) seviyeni belirleyebilir ya da doğrudan A1'den 5 soruyla başlayabilirsin.</p>
      <div class="row">
        <button type="button" class="btn" id="hPlace">10 soruluk seviye testi</button>
        <button type="button" class="btn ghost" id="hSkipStart">Atla, A1'den başla</button>
      </div>
    </div>`:`
    <div class="stat3">
      <div class="stat"><b>${si.cur}</b><span>gün seri</span></div>
      <div class="stat"><b>${n}<i>/${goal}</i></b><span>bugünkü soru</span></div>
      <div class="stat"><b>${got}<i>/${BADGES.length}</i></b><span>rozet</span></div>
    </div>`;

  const sAcc=acc();
  const pName=profileName();
  const datePill=(!exDate||days<0)
    ?'<a class="small" href="#takip">Sınav tarihi seç →</a>'
    :`<a class="small" href="#takip">Sınava <b>${days===0?'bugün!':days+' gün'}</b> · Hedef ${st('targetScore',70)}</a>`;
  const homeProfCard=sAcc
    ?(!pName
      ?`<div class="card home-prof prof-prompt"><div><b>Hoş geldin! Adını belirle</b><div class="small muted">E-postan doğrulandı, profilinde görünecek adını yaz.</div></div><a class="btn small" href="#profil">Adımı yaz</a></div>`
      :`<div class="card home-prof"><div class="row" style="gap:10px;align-items:center"><span class="prof-avatar" aria-hidden="true">${esc(profileInitial(pName,sAcc.email))}</span><div><b>Merhaba, ${esc(pName)}</b><div class="small muted">${datePill}</div></div></div><a class="btn ghost small" href="#profil">Profilim</a></div>`)
    :`<div class="card home-prof"><div><b>Profil &amp; Sınav Hedefi</b><div class="small muted">${datePill}</div></div><a class="btn ghost small" href="#profil">Profil / Giriş</a></div>`;

  el.innerHTML=`
  ${iosCard}
  ${homeProfCard}
  ${welcomeOrStats}
  <div class="card today">
    <div class="row" style="justify-content:space-between;align-items:baseline"><h3 style="margin:0">Bugün</h3><span class="small muted">${n>=goal?'Hedef tamam':`${goal-n} soru kaldı`}</span></div>
    <div class="gbar" role="progressbar" aria-label="Günlük çalışma" aria-valuenow="${n}" aria-valuemin="0" aria-valuemax="${goal}"><i style="width:${pct}%"></i></div>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:12px">
      <button type="button" class="btn" id="hGo">${nextLv?`${nextLv.k} seviyesinde devam et`:'Soru çözmeye başla'}</button>
      ${due.length?`<button type="button" class="btn ghost" id="hSrs">Tekrar: ${due.length} soru</button>`:''}
      ${w?`<button type="button" class="btn ghost" id="hWeak">Zayıf konu: ${esc(BT[w.k]||w.k)}</button>`:''}
    </div>
  </div>
  <div class="card">
    <div class="row" style="justify-content:space-between;align-items:baseline"><h3 style="margin:0">Seviye yolu (${arr.reduce((s,x)=>s+x.n,0)} soru)</h3><a class="small" href="#banka">Tümü</a></div>
    <div class="mpath">${arr.map((s,i)=>`<div class="mp ${lvUnlocked(arr,i)?'':'lock'} ${s.n&&s.pct>=1?'done':''}"><span>${s.k}</span><i style="--p:${Math.round(s.pct*100)}%"></i><small>${s.ok}/${s.n}</small></div>`).join('')}</div>
  </div>
  <div class="tiles">
    ${tile('#banka','soru','Soru bankası','A1–C1 · 1.000+ soru')}
    ${tile('#deneme','deneme','Süreli Deneme','80 soru · 180 dk')}
    ${tile('#okuma','okuma','Okuma parçaları','30 metin · Tıkla-çevir')}
    ${tile('#kelime','kelime','Kelime & Kalıp','1.000+ kelime · SRS')}
    ${tile('#kalip','kalip','Kalıp Avcısı','Fiil, edat, refleks')}
    ${tile('#yanlis','yanlis','Yanlış defteri',wr?wr+' kayıt':'Henüz boş')}
  </div>
  ${(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform())?'':`<a class="card apkcard" href="https://github.com/tumerkancimen/yds-yokdil-arapca/releases/latest/download/aibic-yds-arapca.apk" rel="noopener"><span class="apkic"><svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v10m0 0-4-4m4 4 4-4M5 19h14"/></svg></span><span><b>Android uygulamasını indir</b><small>İmzalı APK · Aibic YDS Arapça · çevrimdışı çalışır</small></span></a>`}`;

  const ic=$('#iosClose');if(ic)ic.onclick=()=>{mem.iosTipDismissed=true;save();renderHome();};
  const hp=$('#hPlace');if(hp)hp.onclick=()=>startPlacement();
  const hs=$('#hSkipStart');if(hs)hs.onclick=()=>{mem.onboarded=true;save();bLv='A1';bCat='all';location.hash='#banka';};
  const g=$('#hGo');if(g)g.onclick=()=>{bLv=nextLv?nextLv.k:'all';bCat='all';location.hash='#banka';};
  const s2=$('#hSrs');if(s2)s2.onclick=()=>{location.hash='#banka';setTimeout(()=>{const btn=$('#srsGo');if(btn)btn.click();},250);};
  const w2=$('#hWeak');if(w2)w2.onclick=()=>{bLv='all';bCat=w.k;location.hash='#banka';};
}

/* alt gezinme & "Diğer" çekmecesi */
(function(){
  const sheet=$('#moreSheet'),btn=$('#moreBtn');if(!sheet||!btn)return;
  const open=()=>{sheet.hidden=false;requestAnimationFrame(()=>sheet.classList.add('on'));};
  const close=()=>{sheet.classList.remove('on');setTimeout(()=>{sheet.hidden=true;},180);};
  btn.onclick=open;
  sheet.addEventListener('click',e=>{if(e.target.closest('[data-close]')||e.target.closest('a'))close();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!sheet.hidden)close();});
  document.querySelectorAll('#bnav a').forEach(a=>a.addEventListener('click',()=>buzz()));
  window.addEventListener('hashchange',close);
  window.ydsCloseSheet=()=>{if(!sheet.hidden){close();return true;}return false;};
})();

/* ---------- seri ve rozetler ---------- */
const actAll=()=>st('act',{});
const dayOn=d=>!!d&&((d.n||0)>0||(d.x||0)>0);
function act(ok){
  const a=actAll();const t=today();const d=a[t]||(a[t]={n:0,c:0,w:0});
  if(ok===true){d.n=(d.n||0)+1;d.c=(d.c||0)+1;}
  else if(ok===false){d.n=(d.n||0)+1;d.w=(d.w||0)+1;}
  else d.x=(d.x||0)+1;
  save();checkBadges();
}
function streakInfo(){
  const a=actAll();const days=Object.keys(a).filter(k=>dayOn(a[k])).sort();
  let best=0,run=0,prev=null;
  days.forEach(k=>{run=(prev&&addDays(prev,1)===k)?run+1:1;if(run>best)best=run;prev=k;});
  let cur=0,t=today();if(!dayOn(a[t]))t=addDays(t,-1);
  while(dayOn(a[t])){cur++;t=addDays(t,-1);}
  const td=a[today()]||{};
  return {cur,best,todayN:(td.n||0),todayC:(td.c||0)};
}
const cntOk=o=>Object.values(o||{}).filter(x=>x==='ok').length;
const uniqCorrect=()=>cntOk(mem.qres)+cntOk(mem.bres);
const knownN=()=>totalKnownVocab();
const kalipN=()=>Object.keys(mem.kalipKnown||{}).length;
const perfectDay=()=>Object.values(actAll()).some(d=>(d.n||0)>=10&&!(d.w||0))?1:0;
const totalAct=()=>Object.values(actAll()).reduce((s,d)=>s+(d.n||0)+(d.x||0),0);

const TOPICS={
  gramer:{n:'Gramer',s:'نحو',c:['dilb','rabit','tamam','cloze'],tiers:[10,40,100],d:'cümle tamamlama, cloze ve dil bilgisi'},
  kelime:{n:'Sözcük',s:'لفظ',c:['kelime','yakin'],tiers:[10,30,80],d:'sözcük ve anlamca yakın'},
  okuma:{n:'Okuma',s:'قراءة',c:['okuma','paragraf','ilgisiz'],tiers:[10,30,80],d:'okuma, paragraf ve ilgisiz cümle'},
  ceviri:{n:'Çeviri',s:'ترجمة',c:['ceviri'],tiers:[10,40,100],d:'çeviri'},
  ifade:{n:'İfade',s:'حوار',c:['diyalog','durum'],tiers:[10,30,60],d:'diyalog ve duruma uygun ifade'}
};
const TIER_N=['Çırağı','Kalfası','Ustası'];
function catMap(){return META.CAT_MAP||{};}
function topicCount(t){
  const T=TOPICS[t].c,cm=catMap();let n=0;
  [mem.qres,mem.bres].forEach(r=>{Object.keys(r||{}).forEach(id=>{if(r[id]==='ok'&&T.includes(cm[id]))n++;});});
  return n;
}
const topicsDone=()=>Object.keys(TOPICS).filter(t=>topicCount(t)>=10).length;

const BADGES=[
  {id:'ilk',n:'İlk Adım',d:'Bir soru çöz ya da bir kelime işaretle',g:1,max:1,val:totalAct},
  {id:'d10',n:'On Doğru',d:'10 farklı soruyu doğru yanıtla',g:10,max:10,val:uniqCorrect},
  {id:'d50',n:'Elli Doğru',d:'50 farklı soruyu doğru yanıtla',g:50,max:50,val:uniqCorrect},
  {id:'d100',n:'Yüz Doğru',d:'100 farklı soruyu doğru yanıtla',g:100,max:100,val:uniqCorrect},
  {id:'d250',n:'İki Yüz Elli',d:'250 farklı soruyu doğru yanıtla',g:250,max:250,val:uniqCorrect},
  {id:'d400',n:'Dört Yüz Doğru',d:'400 farklı soruyu doğru yanıtla',g:400,max:400,val:uniqCorrect},
  {id:'d800',n:'Sekiz Yüz Doğru',d:'800 farklı soruyu doğru yanıtla',g:800,max:800,val:uniqCorrect},
  {id:'k25',n:'Kelime Tohumu',d:'25 kelimeyi bilinen olarak işaretle',g:25,max:25,val:knownN},
  {id:'k50',n:'Kelime Bahçesi',d:'50 kelimeyi bilinen olarak işaretle',g:50,max:50,val:knownN},
  {id:'k250',n:'Kelime Ormanı',d:'250 kelimeyi bilinen olarak işaretle',g:250,max:250,val:knownN},
  {id:'p25',n:'Kalıp Avcısı',d:'25 fiil+harf-i cer kalıbını bil',g:25,max:25,val:kalipN},
  {id:'p50',n:'Kalıp Ustası',d:'50 fiil+harf-i cer kalıbını bil',g:50,max:50,val:kalipN},
  {id:'s3',n:'Üç Gün',d:'Üst üste 3 gün çalış',g:3,max:3,val:()=>streakInfo().best},
  {id:'s7',n:'Bir Hafta',d:'Üst üste 7 gün çalış',g:7,max:7,val:()=>streakInfo().best},
  {id:'s14',n:'İki Hafta',d:'Üst üste 14 gün çalış',g:14,max:14,val:()=>streakInfo().best},
  {id:'s30',n:'Bir Ay',d:'Üst üste 30 gün çalış',g:30,max:30,val:()=>streakInfo().best},
  {id:'e1',n:'İlk Deneme',d:'Bir deneme sonucu kaydet',g:1,max:1,val:()=>(mem.exams||[]).length},
  {id:'e5',n:'Deneme Serisi',d:'5 deneme sonucu kaydet',g:5,max:5,val:()=>(mem.exams||[]).length},
  {id:'kg',n:'Kusursuz Gün',d:'Bir günde en az 10 soruyu hatasız yanıtla',g:10,max:1,val:perfectDay},
  {id:'o1',n:'Oyuncu',d:'Bir oyunu bitir',g:1,max:1,val:()=>Object.keys(mem.gameBest||{}).length},
  {id:'dengeli',n:'Dengeli Çalışan',d:'Beş konunun hepsinde en az 10 doğru',g:5,max:5,val:topicsDone}
];
Object.keys(TOPICS).forEach(t=>{
  const T=TOPICS[t];
  T.tiers.forEach((m,i)=>BADGES.push({id:'t_'+t+(i+1),n:T.n+' '+TIER_N[i],d:T.n+' sorularında '+m+' farklı doğru',g:m,s:T.s,max:m,val:()=>topicCount(t),konu:t}));
});
function checkBadges(silent){
  const got=st('badges',{});const nw=[];
  BADGES.forEach(b=>{if(!got[b.id]&&b.val()>=b.max){got[b.id]=today();nw.push(b);}});
  if(nw.length){save();if(!silent)toast('Yeni rozet: '+nw.map(b=>b.n).join(', '));}
}
function badgeHtml(b,got){
  const u=!!got[b.id];const v=Math.min(b.val(),b.max);
  const seal=b.s?`<span class="ar w">${b.s}</span><em class="tn">${arNum(b.g)}</em>`:`<span class="ar">${arNum(b.g)}</span>`;
  return `<div class="rz ${u?'on':''}" title="${esc(b.d)}"><div class="seal">${seal}</div><b>${esc(b.n)}</b><small>${u?esc(got[b.id]):(b.max>1?v+' / '+b.max:esc(b.d))}</small></div>`;
}
function renderBadges(){
  const el=$('#rozetCard');if(!el)return;
  const s=streakInfo();const a=actAll();const got=mem.badges||{};
  const days=[];for(let i=6;i>=0;i--)days.push(addDays(today(),-i));
  const mx=Math.max(5,...days.map(d=>(a[d]||{}).n||0));
  const DN=['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'];
  const bars=days.map(d=>{const n=(a[d]||{}).n||0;const dt=new Date(d+'T12:00:00');
    return `<div class="wk" title="${esc(d)}: ${n} soru"><div class="wkb"><i style="height:${n?Math.max(10,Math.round(n/mx*100)):0}%"></i></div><span>${DN[dt.getDay()]}</span></div>`;}).join('');
  const nGot=BADGES.filter(b=>got[b.id]).length;
  const genH=BADGES.filter(b=>!b.konu).map(b=>badgeHtml(b,got)).join('');
  const konu=Object.keys(TOPICS).map(t=>{
    const T=TOPICS[t];
    return `<div class="tt"><b>${esc(T.n)}</b> <span class="small muted">${topicCount(t)} farklı doğru · ${esc(T.d)}</span></div><div class="rgrid">${BADGES.filter(b=>b.konu===t).map(b=>badgeHtml(b,got)).join('')}</div>`;
  }).join('');
  el.innerHTML=`<h3>Seri ve rozetler</h3>
  <div class="srow">
    <div><div class="small muted">Güncel seri</div><div class="stat">${s.cur} gün</div><div class="small muted">En uzun: ${s.best} gün</div></div>
    <div><div class="small muted">Bugün</div><div class="stat">${s.todayN} soru</div><div class="small muted">${s.todayC} doğru</div></div>
    <div class="wkw" aria-label="Son 7 gün çalışma grafiği">${bars}</div>
  </div>
  <p class="small muted" style="margin:12px 0 8px">Rozetler: ${nGot} / ${BADGES.length}.</p>
  <div class="rgrid">${genH}</div>
  <h3 style="margin-top:18px">Konuya göre rozetler</h3>${konu}`;
  renderAcc();
  renderLB();
}

/* ---------- Supabase: hesap, bulut eşleşme ve sunucu doğrulamalı liderlik tablosu (Görev 12 & 24) ---------- */
const LB={url:'https://uozgyrfdvfwffpwbgpbz.supabase.co',key:'sb_publishable_IjFdL9PmFhgAIOOXUG7MeQ_OFfQSDRM',google:false};
const LB_ON=()=>!!(LB.url&&LB.key);
const LB_SESS='yds-lb-sess';
const lbSess=()=>{try{return JSON.parse(localStorage.getItem(LB_SESS)||'null');}catch(e){return null;}};
const lbSetSess=s=>{try{if(s)localStorage.setItem(LB_SESS,JSON.stringify(s));else localStorage.removeItem(LB_SESS);}catch(e){}};
const acc=()=>{const s=lbSess();return s&&!s.anon&&s.uid?s:null;};
const siteUrl=()=>location.origin+location.pathname;
const busyInput=el=>!!document.activeElement&&el.contains(document.activeElement)&&/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName);
function persist(){try{localStorage.setItem(KEY,JSON.stringify(mem));}catch(e){}}

async function lbReq(path,opt,token){
  opt=opt||{};
  const h=Object.assign({apikey:LB.key,'Content-Type':'application/json'},opt.headers||{});
  if(token)h.Authorization='Bearer '+token;
  const r=await fetch(LB.url.replace(/\/$/,'')+path,Object.assign({},opt,{headers:h}));
  const txt=await r.text();let j=null;try{j=txt?JSON.parse(txt):null;}catch(e){}
  if(!r.ok){
    const e=new Error((j&&(j.message||j.msg||j.error_description))||('HTTP '+r.status));
    e.status=r.status;e.code=j&&j.code;e.errCode=j&&(j.error_code||j.error);throw e;
  }
  return j;
}
function lbMk(j,old){
  const u=j.user,o=old||{};
  const um=(u&&u.user_metadata)||{};
  return {access:j.access_token,refresh:j.refresh_token,
    exp:+j.expires_at||(Math.floor(Date.now()/1000)+(+j.expires_in||3600)-30),
    uid:u?u.id:(o.uid||null),email:u?(u.email||''):(o.email||''),
    name:(um.full_name||um.name||o.name||''),
    anon:u?!!u.is_anonymous:!!o.anon};
}
let accMsg='',accBad=false,accMode='in',accConsent=false,recoverMode=false,syncMsg='',profEdit=false,profMsg='',profBad=false;
function profileName(){const s=acc();return String(mem.profileName||(s&&s.name)||'').trim();}
function profileInitial(n,em){const t=String(n||em||'A').trim();return (t[0]||'A').toUpperCase();}
function readCount(){return Object.values(mem.rRead||{}).filter(Boolean).length;}
async function saveProfileName(raw){
  const clean=String(raw||'').trim().replace(/\s+/g,' ');
  if(clean.length<2||clean.length>40){profMsg='Adın 2 ile 40 karakter arasında olmalı.';profBad=true;renderProfile(true);return false;}
  profMsg='Kaydediliyor...';profBad=false;renderProfile(true);
  mem.profileName=clean;save();
  const s=acc();
  if(s){
    try{
      const tok=await lbToken(false);
      if(tok){
        await lbReq('/auth/v1/user',{method:'PUT',body:JSON.stringify({data:{full_name:clean}})},tok);
        const curS=lbSess();if(curS){curS.name=clean;lbSetSess(curS);}
      }
    }catch(e){}
  }
  profEdit=false;profMsg='';profBad=false;
  renderProfile(true);renderHome();renderLB(false);
  toast('Hoş geldin, '+clean+'!');
  return true;
}
function renderProfile(force){
  const el=$('#profileCard');if(!el)return;
  if(!force&&busyInput(el))return;
  const s=acc();
  const name=profileName();
  const si=streakInfo();
  const solved=uniqCorrect();
  const words=knownN();
  const reads=readCount();
  const msgHtml=profMsg?`<div class="small" id="pMsg" style="margin-top:8px;color:${profBad?'var(--bad)':'var(--muted)'}" aria-live="polite">${esc(profMsg)}</div>`:'';
  const statsHtml=`<div class="prof-stats">
    <div class="prof-stat"><b>${solved}</b><span>Doğru soru</span></div>
    <div class="prof-stat"><b>${si.cur}</b><span>Günlük seri</span></div>
    <div class="prof-stat"><b>${words}</b><span>Bilinen kelime</span></div>
    <div class="prof-stat"><b>${reads}</b><span>Okunan metin</span></div>
  </div>`;
  const tm=savedTheme();
  const themeHtml=`<div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--line)"><div class="small muted" style="margin-bottom:6px">Görünüm teması</div><div class="chips" style="margin:0" role="group" aria-label="Görünüm teması">${[['auto','Sistem'],['light','Açık'],['dark','Karanlık']].map(([k,l])=>`<button type="button" class="chip${tm===k?' on':''}" data-tm="${k}" aria-pressed="${tm===k}">${l}</button>`).join('')}</div></div>`;
  const bindTheme=()=>{el.querySelectorAll('[data-tm]').forEach(b=>b.onclick=()=>{applyTheme(b.dataset.tm,true);renderProfile(true);});};
  if(s&&!name){
    el.innerHTML=`<div class="prof-prompt">
      <h3 style="margin-top:0">Hoş geldin! Adını belirle</h3>
      <p class="small muted" style="margin:0 0 10px">E-postan (<b>${esc(s.email||'')}</b>) doğrulandı. Profilinde görünecek adını yaz:</p>
      <div class="row">
        <input type="text" id="pNameIn" maxlength="40" autocomplete="name" placeholder="Adın (örn. Tümerkan)" aria-label="Adın" style="flex:1 1 200px">
        <button type="button" class="btn" id="pNameSave">Adımı kaydet</button>
      </div>
      ${msgHtml}
    </div>${statsHtml}${themeHtml}`;
    bindTheme();
    const inp=$('#pNameIn'),btn=$('#pNameSave');
    const go=()=>{if(inp)saveProfileName(inp.value);};
    if(btn)btn.onclick=go;
    if(inp)inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go();}};
    return;
  }
  if(s&&name){
    const lbNick=mem.lb&&mem.lb.on?mem.lb.nick:'';
    const editHtml=profEdit?`<div class="row" style="margin-top:12px">
      <input type="text" id="pNameIn" maxlength="40" autocomplete="name" value="${esc(name)}" placeholder="Adın" aria-label="Adın" style="flex:1 1 200px">
      <button type="button" class="btn small" id="pNameSave">Kaydet</button>
      <button type="button" class="btn small ghost" id="pNameCancel">İptal</button>
    </div>${msgHtml}`:'';
    el.innerHTML=`<div class="prof-head">
      <div class="prof-avatar" aria-hidden="true">${esc(profileInitial(name,s.email))}</div>
      <div class="prof-info">
        <b>${esc(name)}</b>
        <small>${esc(s.email||'')}</small>
        ${lbNick?`<small>Liderlik takma adı: <b>${esc(lbNick)}</b></small>`:''}
      </div>
      ${profEdit?'':'<button type="button" class="btn small ghost" id="pEditBtn">Adı düzenle</button>'}
    </div>
    ${editHtml}
    ${statsHtml}${themeHtml}`;
    bindTheme();
    const eb=$('#pEditBtn');if(eb)eb.onclick=()=>{profEdit=true;profMsg='';renderProfile(true);const i=$('#pNameIn');if(i){i.focus();i.select();}};
    const cb=$('#pNameCancel');if(cb)cb.onclick=()=>{profEdit=false;profMsg='';renderProfile(true);};
    const sb=$('#pNameSave'),inp=$('#pNameIn');
    const go=()=>{if(inp)saveProfileName(inp.value);};
    if(sb)sb.onclick=go;
    if(inp)inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go();}};
    return;
  }
  el.innerHTML=`<div class="prof-head">
    <div class="prof-avatar" aria-hidden="true">?</div>
    <div class="prof-info">
      <b>Misafir profili</b>
      <small>Aşağıdan e-posta ile hesap açtıktan sonra adını belirleyebilir ve ilerlemeni tüm cihazlarında eşitleyebilirsin.</small>
    </div>
  </div>${statsHtml}${themeHtml}`;
  bindTheme();
}
async function lbToken(allowAnon){
  const now=Math.floor(Date.now()/1000);let s=lbSess();
  if(s&&s.exp>now+60)return s.access;
  if(s&&s.refresh){
    try{const j=await lbReq('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:s.refresh})});s=lbMk(j,s);lbSetSess(s);return s.access;}
    catch(e){
      if(e.status&&e.status<500){if(!s.anon){accMsg='Oturum süresi doldu, yeniden giriş yap.';accBad=true;}lbSetSess(null);}
      else throw e;
    }
  }
  if(!allowAnon)return null;
  const j=await lbReq('/auth/v1/signup',{method:'POST',body:JSON.stringify({data:{}})});
  s=lbMk(j);lbSetSess(s);return s.access;
}
async function lbFetch(path,opt,auth){
  let tok=null;
  if(auth==='acc'){tok=await lbToken(false);if(!tok){const e=new Error('oturum yok');e.status=401;throw e;}}
  else if(auth)tok=await lbToken(true);
  return lbReq(path,opt,tok);
}
const lbAuth=()=>acc()?'acc':true;

/* ----- Sunucu doğrulamalı cevap gönderimi ve çevrimdışı kuyruk (Görev 24) ----- */
const weekKey=()=>addDays(today(),-((new Date().getDay()+6)%7));
function enqueueAnswer(qid,ok){
  const q=st('_ansQ',[]);
  if(!q.some(x=>x.qid===qid)){
    q.push({qid,ok:!!ok,at:new Date().toISOString()});
    if(q.length>400)q.splice(0,q.length-400);
    persist();
  }
}
async function trackAnswer(qid,ok){
  if(!LB_ON()||!mem.lb||!mem.lb.on)return;
  if(!/^(q\d{1,4}|b\d{1,4}|r\d{1,3}-\d)$/.test(String(qid)))return;
  if(!navigator.onLine){enqueueAnswer(qid,ok);return;}
  try{
    await lbFetch('/rest/v1/rpc/submit_answer',{method:'POST',body:JSON.stringify({p_qid:qid,p_ok:!!ok})},lbAuth());
  }catch(e){
    enqueueAnswer(qid,ok);
  }
}
let flushBusy=false;
async function flushAnswerQueue(){
  if(flushBusy||!LB_ON()||!navigator.onLine||!mem.lb||!mem.lb.on)return;
  const q=mem._ansQ;if(!Array.isArray(q)||!q.length)return;
  flushBusy=true;
  try{
    const batch=q.slice(0,400);
    await lbFetch('/rest/v1/rpc/submit_answers_batch',{method:'POST',body:JSON.stringify({p_items:batch})},lbAuth());
    mem._ansQ=q.slice(batch.length);
    persist();
  }catch(e){}
  flushBusy=false;
}
async function lbJoinRpc(nick){
  try{
    await lbFetch('/rest/v1/rpc/join_leaderboard',{method:'POST',body:JSON.stringify({p_nick:nick})},lbAuth());
  }catch(e){
    // Migrasyon henüz canlıya alınmadıysa eski submit_score'a geriye dönük düş
    if(e&&e.status===404){
      await lbFetch('/rest/v1/rpc/submit_score',{method:'POST',body:JSON.stringify({p_nick:nick,p_week:weekKey(),p_week_correct:0,p_total:0,p_streak:0,p_badges:0})},lbAuth());
    }else throw e;
  }
}

let lbKind='hafta',lbRows=null,lbErr='',lbBusy=false;
const LB_Q={
  hafta:()=>`/rest/v1/scores?select=nick,v:week_correct&week_key=eq.${weekKey()}&week_correct=gt.0&order=week_correct.desc,updated_at.asc&limit=30`,
  genel:()=>`/rest/v1/scores?select=nick,v:total_correct&total_correct=gt.0&order=total_correct.desc,updated_at.asc&limit=30`,
  seri:()=>`/rest/v1/scores?select=nick,v:streak&streak=gt.0&order=streak.desc,updated_at.asc&limit=30`
};
const LB_UNIT={hafta:'doğru',genel:'doğru',seri:'gün'};
async function lbLoad(){
  if(lbBusy)return;lbBusy=true;lbErr='';
  try{lbRows=await lbFetch(LB_Q[lbKind]());}catch(e){lbRows=null;lbErr='Sıralama şu an alınamadı.';}
  lbBusy=false;renderLB(true);
}
const nickOk=n=>/^[\p{L}\p{N} _.\-]{3,16}$/u.test(n);
function renderLB(force){
  const el=$('#lbCard');if(!el)return;
  if(!LB_ON()){el.style.display='none';return;}
  el.style.display='';
  if(!force&&busyInput(el))return;
  const c=mem.lb;
  if(!c||!c.on){
    const pn=profileName();
    const sug=pn&&nickOk(pn.slice(0,16))?pn.slice(0,16):'';
    el.innerHTML=`<h3>Liderlik tablosu</h3>
    <p class="small muted">Sıralama puanları sunucu tarafından her benzersiz soruda bir kez doğrulanır. Takma adın dışında hiçbir bilgin gösterilmez.</p>
    <div class="row"><input type="text" id="lbNick" maxlength="16" value="${esc(sug)}" placeholder="Takma ad (3-16 karakter)" aria-label="Takma ad" style="flex:1 1 180px"><button type="button" class="btn" id="lbJoin">Katıl</button></div>
    <div class="small" id="lbMsg" style="margin-top:8px;color:var(--bad)" aria-live="polite"></div>`;
    $('#lbJoin').onclick=async()=>{
      const n=$('#lbNick').value.trim().replace(/\s+/g,' ');const msg=$('#lbMsg');
      if(!nickOk(n)){msg.textContent='Takma ad 3-16 karakter olmalı; harf, rakam, boşluk, nokta, tire ve alt çizgi kullanabilirsin.';return;}
      msg.style.color='var(--muted)';msg.textContent='Katılınıyor...';
      mem.lb={nick:n,on:true};
      try{await lbJoinRpc(n);save();lbRows=null;lbLoad();toast('Sıralamaya katıldın');renderLB(true);}
      catch(e){
        mem.lb=null;save();msg.style.color='var(--bad)';
        msg.textContent=(e.code==='23505'||/duplicate|unique/i.test(e.message))?'Bu takma ad alınmış, başka bir tane dene.'
          :/yasakli/i.test(e.message)?'Bu takma ad kullanılamıyor, farklı bir ad seç.'
          :(e.errCode==='anonymous_provider_disabled'||/anonymous/i.test(e.message))?'Katılmak için önce yukarıdan hesap açıp giriş yapman gerekiyor.'
          :'Katılınamadı, biraz sonra tekrar dene.';
      }
    };
    return;
  }
  const tabs=[['hafta','Bu hafta'],['genel','Genel'],['seri','Seri']].map(([k,n])=>`<button type="button" class="chip ${lbKind===k?'on':''}" data-k="${k}">${n}</button>`).join('');
  let body;
  if(lbErr)body=`<p class="small" style="color:var(--bad)">${esc(lbErr)}</p>`;
  else if(lbRows===null)body='<p class="small muted">Yükleniyor...</p>';
  else if(!lbRows.length)body='<p class="small muted">Henüz doğrulanmış puan yok. İlk sıra senin olabilir.</p>';
  else body=`<table><tbody>${lbRows.map((r,i)=>`<tr class="${r.nick===c.nick?'me':''}"><td class="num" style="width:34px">${i+1}</td><td>${esc(r.nick)}${r.nick===c.nick?' <span class="pill">sen</span>':''}</td><td class="num" style="text-align:end"><b>${r.v}</b> <span class="small muted">${LB_UNIT[lbKind]}</span></td></tr>`).join('')}</tbody></table>`;
  const pend=(mem._ansQ||[]).length;
  el.innerHTML=`<h3>Liderlik tablosu</h3>
  <p class="small muted">Takma adın: <b>${esc(c.nick)}</b>. Puanlar sunucuda doğrulanmış çözümlerden hesaplanır.${pend?` (${pend} çevrimdışı cevap eşleşmeyi bekliyor.)`:''}</p>
  <div class="chips">${tabs}</div>${body}
  <div class="row" style="margin-top:12px"><button type="button" class="btn small ghost" id="lbRef">Yenile</button><button type="button" class="btn small bad" id="lbLeave">Ayrıl ve kaydımı sil</button></div>`;
  el.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{lbKind=b.dataset.k;lbRows=null;renderLB(true);lbLoad();});
  $('#lbRef').onclick=async()=>{await flushAnswerQueue();lbLoad();};
  $('#lbLeave').onclick=async()=>{
    if(!confirm('Sıralamadan ayrılıp kaydın ve çözülen soru geçmişin silinsin mi?'))return;
    try{await lbFetch('/rest/v1/rpc/delete_score',{method:'POST',body:'{}'},lbAuth());}catch(e){toast('Silinemedi, biraz sonra tekrar dene');return;}
    mem.lb=null;mem._ansQ=[];save();if(!acc())lbSetSess(null);lbRows=null;renderLB(true);toast('Kaydın silindi');
  };
  if(lbRows===null&&!lbBusy&&!lbErr)lbLoad();
}

/* ----- bulut eşleşme (Görev 12: qres, bres, rres, wrongs, exams, badges, kelimeler) ----- */
const isObj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
function deq(a,b){
  if(a===b)return true;
  if(typeof a!==typeof b||a===null||b===null||typeof a!=='object')return false;
  if(Array.isArray(a)!==Array.isArray(b))return false;
  const ka=Object.keys(a),kb=Object.keys(b);
  if(ka.length!==kb.length)return false;
  return ka.every(k=>Object.prototype.hasOwnProperty.call(b,k)&&deq(a[k],b[k]));
}
function unionArr(k,a,b){
  const key=x=>{
    if(!x||typeof x!=='object')return JSON.stringify(x);
    if(k==='wrongs')return x.qid||x.text;
    if(k==='exams')return [x.date,x.name,JSON.stringify(x.sc)].join('|');
    if(k==='sources')return x.n+'|'+x.u;
    return JSON.stringify(x);
  };
  const seen=new Set(),out=[];
  a.concat(b).forEach(x=>{const id=key(x);if(!seen.has(id)){seen.add(id);out.push(x);}});
  if(k==='wrongs'||k==='exams')out.sort((p,q)=>String((q&&q.date)||'').localeCompare(String((p&&p.date)||'')));
  return out;
}
function mergeMem(L,R,first){
  const out={};const lt=L._ts||{},rt=R._ts||{};const ts={};
  const keys=new Set(Object.keys(L).concat(Object.keys(R)));
  keys.delete('_ts');keys.delete('_sync');
  keys.forEach(k=>{
    const a=L[k],b=R[k];
    if(b===undefined){out[k]=a;ts[k]=lt[k]||0;return;}
    if(a===undefined){out[k]=b;ts[k]=rt[k]||0;return;}
    const lNew=(lt[k]||0)>=(rt[k]||0);
    let v;
    if((k==='qres'||k==='bres'||k==='rres')&&isObj(a)&&isObj(b)){
      v=Object.assign({},b,a);
      Object.keys(v).forEach(id=>{if(a[id]==='ok'||b[id]==='ok')v[id]='ok';});
    }else if((k==='known'||k==='kwKnown'||k==='kalipKnown'||k==='lvSkip'||k==='rRead')&&isObj(a)&&isObj(b)){
      v=Object.assign({},b,a);
    }else if(k==='act'&&isObj(a)&&isObj(b)){
      v={};
      new Set(Object.keys(a).concat(Object.keys(b))).forEach(d=>{
        const x=a[d]||{},y=b[d]||{};const o={};
        ['n','c','w','x'].forEach(f=>{const m=Math.max(x[f]||0,y[f]||0);if(m)o[f]=m;});
        v[d]=o;
      });
    }else if(k==='badges'&&isObj(a)&&isObj(b)){
      v=Object.assign({},b,a);
      Object.keys(v).forEach(id=>{if(a[id]&&b[id]&&String(b[id])<String(a[id]))v[id]=b[id];});
    }else if(first&&Array.isArray(a)&&Array.isArray(b)){
      v=unionArr(k,a,b);
    }else if(first&&isObj(a)&&isObj(b)){
      v=lNew?Object.assign({},b,a):Object.assign({},a,b);
    }else v=lNew?a:b;
    out[k]=v;ts[k]=Math.max(lt[k]||0,rt[k]||0);
  });
  out._ts=ts;return out;
}
const stripSync=o=>{const c=Object.assign({},o);delete c._sync;return c;};
let syncBusy=false,syncAgain=false,syncT=null;
function accQueue(){if(!LB_ON()||!acc())return;clearTimeout(syncT);syncT=setTimeout(()=>{syncNow();},5000);}
async function syncNow(){
  const s=acc();if(!LB_ON()||!s)return;
  if(syncBusy){syncAgain=true;return;}
  syncBusy=true;
  try{
    const rows=await lbFetch('/rest/v1/user_data?select=data&user_id=eq.'+encodeURIComponent(s.uid),{},'acc');
    const remote=rows&&rows[0]&&isObj(rows[0].data)?rows[0].data:null;
    const first=!(mem._sync&&mem._sync.uid===s.uid);
    const merged=remote?mergeMem(mem,remote,first):stripSync(mem);
    const localChanged=!deq(stripSync(mem),merged);
    const remoteChanged=!remote||!deq(merged,remote);
    if(localChanged){
      const keep=mem._sync;
      Object.keys(mem).forEach(k=>{delete mem[k];});
      Object.assign(mem,merged);
      if(keep)mem._sync=keep;
      snapAll();persist();
    }
    if(remoteChanged){
      await lbFetch('/rest/v1/user_data?on_conflict=user_id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({user_id:s.uid,data:stripSync(mem)})},'acc');
    }
    mem._sync={uid:s.uid,at:new Date().toISOString()};persist();
    syncMsg='Son eşleşme: '+new Date().toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'});
    if(localChanged){checkBadges(true);renderStats();renderPlan();renderExams();renderWrongs();renderProfile(false);renderHome();}
  }catch(e){
    syncMsg=(e&&e.status===401)?'Oturum geçersiz, yeniden giriş yap.':'Eşleşme şu an yapılamadı, internet gelince yeniden denenecek.';
  }
  syncBusy=false;
  renderAcc(false);renderProfile(false);
  if(syncAgain){syncAgain=false;accQueue();}
}

function accSay(m,bad){accMsg=m;accBad=!!bad;const e=$('#aMsg');if(e){e.textContent=m;e.style.color=bad?'var(--bad)':'var(--muted)';}}
function accErr(e){
  const m=(e&&e.message)||'';
  if(e&&e.name==='TypeError')return 'Bağlantı kurulamadı, internetini kontrol et.';
  if(/invalid login/i.test(m))return 'E-posta ya da şifre yanlış.';
  if(/not confirmed/i.test(m))return 'E-postanı henüz onaylamadın.';
  if(/already registered|already been registered/i.test(m))return 'Bu e-posta ile zaten bir hesap var.';
  if(/rate limit|too many|over_/i.test(m+(e.errCode||''))||e.status===429)return 'Çok fazla deneme yapıldı, biraz sonra tekrar dene.';
  return 'İşlem yapılamadı, biraz sonra tekrar dene.';
}
async function accAdopt(s,old){
  if(old&&old.anon&&old.access&&mem.lb&&mem.lb.on){try{await lbReq('/rest/v1/rpc/delete_score',{method:'POST',body:'{}'},old.access);}catch(e){}}
  lbSetSess(s);accMsg='';accBad=false;recoverMode=false;profEdit=false;
  await syncNow();
  if(s&&s.name&&!mem.profileName){mem.profileName=s.name;save();}
  else if(mem.profileName&&s&&!s.name){
    try{const tok=await lbToken(false);if(tok){await lbReq('/auth/v1/user',{method:'PUT',body:JSON.stringify({data:{full_name:mem.profileName}})},tok);s.name=mem.profileName;lbSetSess(s);}}catch(e){}
  }
  await flushAnswerQueue();
  checkBadges(true);lbRows=null;renderBadges();renderProfile(true);renderHome();
  if(!profileName()){
    if(location.hash!=='#profil')location.hash='#profil';
    else route();
    setTimeout(()=>{const i=$('#pNameIn');if(i)i.focus();},120);
    toast('Giriş yapıldı — şimdi adını belirle');
  }else{
    toast('Hoş geldin, '+profileName()+'!');
  }
}
async function accSignIn(em,pw){const old=lbSess();const j=await lbReq('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email:em,password:pw})});await accAdopt(lbMk(j),old);}
async function accSignUp(em,pw){
  const old=lbSess();
  const j=await lbReq('/auth/v1/signup?redirect_to='+encodeURIComponent(siteUrl()),{method:'POST',body:JSON.stringify({email:em,password:pw})});
  if(j&&j.access_token){await accAdopt(lbMk(j),old);return;}
  accMode='in';accSay('Onay e-postası gönderildi. Gelen kutundaki bağlantıya tıkladığında hesabın açılacak ve adını belirleyebileceksin.');renderAcc(true);
}
async function accSignOut(wipe){
  const s=lbSess();if(s&&s.access){try{await lbReq('/auth/v1/logout',{method:'POST'},s.access);}catch(e){}}
  lbSetSess(null);delete mem._sync;syncMsg='';profEdit=false;profMsg='';
  if(wipe){Object.keys(mem).forEach(k=>{delete mem[k];});Object.keys(_snap).forEach(k=>{delete _snap[k];});persist();renderAll();}else{persist();renderProfile(true);renderHome();}
  lbRows=null;renderBadges();toast(wipe?'Çıkış yapıldı, bu cihazdaki veriler silindi':'Çıkış yapıldı');
}
function renderAcc(force){
  const el=$('#accCard');if(!el)return;
  if(!LB_ON()){el.style.display='none';return;}
  el.style.display='';
  if(!force&&busyInput(el))return;
  const s=acc();
  const msg=`<div class="small" id="aMsg" style="margin-top:8px;color:${accBad?'var(--bad)':'var(--muted)'}" aria-live="polite">${esc(accMsg)}</div>`;
  const pol=`<a href="#gizlilik">gizlilik politikası</a>`;
  if(recoverMode&&lbSess()){
    el.innerHTML=`<h3>Yeni şifre belirle</h3><div class="row"><input type="password" id="aNew" autocomplete="new-password" placeholder="Yeni şifre (en az 8 karakter)" style="flex:1 1 200px"><button type="button" class="btn" id="aNewGo">Kaydet</button></div>${msg}`;
    $('#aNewGo').onclick=async()=>{
      const pw=$('#aNew').value;if(pw.length<8)return accSay('Şifre en az 8 karakter olmalı.',true);
      try{await lbReq('/auth/v1/user',{method:'PUT',body:JSON.stringify({password:pw})},lbSess().access);recoverMode=false;accSay('Şifren güncellendi.');await accAdopt(lbSess(),null);}
      catch(e){accSay(accErr(e),true);}
    };
    return;
  }
  if(s){
    el.innerHTML=`<h3>Hesap ve bulut eşleşme</h3>
    <p class="small muted">Giriş: <b>${esc(s.email||'hesap')}</b>. Eşleşenler: soru/okuma sonuçları, bilinen kelimeler, yanlış defteri, denemeler, rozetler, seri ve hedefler.</p>
    <p class="small muted" id="aSync">${esc(syncMsg||'Eşleşme bekleniyor...')}</p>
    <div class="row"><button type="button" class="btn small" id="aSyncBtn">Şimdi eşleştir</button><button type="button" class="btn small ghost" id="aOut">Çıkış yap</button></div>
    <details style="margin-top:12px"><summary class="small">Diğer işlemler</summary>
      <div class="row" style="margin-top:8px"><button type="button" class="btn small ghost" id="aOutWipe">Çıkış yap ve bu cihazı temizle</button><button type="button" class="btn small bad" id="aDel">Hesabımı ve bulut verilerimi sil</button></div>
      <p class="small muted" style="margin-top:8px">Ayrıntılar için ${pol}.</p>
    </details>${msg}`;
    $('#aSyncBtn').onclick=async()=>{accSay('Eşleştiriliyor...');await syncNow();await flushAnswerQueue();accSay('');};
    $('#aOut').onclick=()=>accSignOut(false);
    $('#aOutWipe').onclick=()=>{if(confirm('Çıkış yapılacak ve bu cihazdaki yerel veriler silinecek. Devam edilsin mi?'))accSignOut(true);};
    $('#aDel').onclick=async()=>{
      if(!confirm('Hesabın ve buluttaki tüm verilerin kalıcı olarak silinecek. Devam edilsin mi?'))return;
      try{await lbFetch('/rest/v1/rpc/delete_account',{method:'POST',body:'{}'},'acc');lbSetSess(null);delete mem._sync;delete mem.profileName;mem.lb=null;mem._ansQ=[];syncMsg='';profEdit=false;persist();lbRows=null;accMsg='Hesabın silindi.';accBad=false;renderBadges();renderProfile(true);renderHome();toast('Hesabın silindi');}
      catch(e){accSay('Hesap silinemedi, biraz sonra tekrar dene.',true);}
    };
    return;
  }
  const up=accMode==='up';
  el.innerHTML=`<h3>Hesap ve bulut eşleşme</h3>
  <p class="small muted">İlerlemeni cihazlar arasında eşitlemek için hesap açabilirsin. Hesapsız da tüm özellikler çalışır.</p>
  <div class="chips"><button type="button" class="chip ${up?'':'on'}" data-m="in">Giriş yap</button><button type="button" class="chip ${up?'on':''}" data-m="up">Hesap aç</button></div>
  <div style="display:grid;gap:8px;max-width:360px">
    <input type="email" id="aMail" autocomplete="email" placeholder="E-posta" aria-label="E-posta">
    <input type="password" id="aPass" autocomplete="${up?'new-password':'current-password'}" placeholder="Şifre (en az 8 karakter)" aria-label="Şifre">
  </div>
  <label class="small" style="display:flex;gap:8px;align-items:flex-start;margin:10px 0;max-width:440px"><input type="checkbox" id="aOk" ${accConsent?'checked':''} style="margin-top:3px;width:20px;height:20px"><span><a href="#gizlilik">Gizlilik politikasını</a> okudum ve kabul ediyorum.</span></label>
  <div class="row"><button type="button" class="btn" id="aGo">${up?'Hesap aç':'Giriş yap'}</button><button type="button" class="btn small ghost" id="aForgot">Şifremi unuttum</button></div>${msg}`;
  el.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{accMode=b.dataset.m;accMsg='';renderAcc(true);});
  $('#aOk').onchange=ev=>{accConsent=ev.target.checked;};
  $('#aGo').onclick=async()=>{
    const em=$('#aMail').value.trim().toLowerCase(),pw=$('#aPass').value;
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em))return accSay('Geçerli bir e-posta adresi yaz.',true);
    if(pw.length<8)return accSay('Şifre en az 8 karakter olmalı.',true);
    if(up&&!accConsent)return accSay('Hesap açmak için gizlilik politikasını kabul etmelisin.',true);
    const b=$('#aGo');b.disabled=true;accSay('Bekle...');
    try{if(up)await accSignUp(em,pw);else await accSignIn(em,pw);}catch(e){accSay(accErr(e),true);}
    if($('#aGo'))$('#aGo').disabled=false;
  };
  $('#aForgot').onclick=async()=>{
    const em=$('#aMail').value.trim().toLowerCase();
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em))return accSay('Önce e-posta adresini yaz.',true);
    try{await lbReq('/auth/v1/recover?redirect_to='+encodeURIComponent(siteUrl()),{method:'POST',body:JSON.stringify({email:em})});accSay('Bu adreste hesap varsa şifre sıfırlama bağlantısı gönderildi.');}
    catch(e){accSay(accErr(e),true);}
  };
}

async function lbHashLogin(){
  const raw=(location.hash||'').replace(/^#/,'');
  if(!/(^|&)(access_token|error_description)=/.test(raw))return;
  const p=new URLSearchParams(raw);
  history.replaceState(null,'',location.pathname+location.search+'#profil');
  route();
  if(!LB_ON())return;
  if(p.get('error_description')){accMsg='Giriş tamamlanamadı: '+p.get('error_description').replace(/\+/g,' ');accBad=true;renderAcc(true);return;}
  const old=lbSess();
  const tok={access_token:p.get('access_token'),refresh_token:p.get('refresh_token'),expires_at:+p.get('expires_at')||0,expires_in:+p.get('expires_in')||3600};
  try{
    tok.user=await lbReq('/auth/v1/user',{},tok.access_token);
    const s=lbMk(tok);
    if(p.get('type')==='recovery'){lbSetSess(s);recoverMode=true;renderAcc(true);}
    else await accAdopt(s,old);
  }catch(e){accMsg='Giriş tamamlanamadı, tekrar dene.';accBad=true;renderAcc(true);}
}

window.addEventListener('online',()=>{accQueue();flushAnswerQueue();});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){accQueue();flushAnswerQueue();}});
(function(){const g=$('#gzMail');if(g){const m='iletisim'+'@'+'tumerkancimen.com';g.innerHTML='<a href="mailto:'+m+'">'+m+'</a>';}})();

/* ---------- Android APK sessiz sürüm kontrolü ---------- */
async function checkApkUpdate(force){
  const isNative=!!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform());
  if(!force&&(!isNative||!navigator.onLine))return;
  const el=$('#updBanner');if(!el)return;
  const localBuild=window.__APP_BUILD__||{code:0,version:window.__APP_VERSION__||''};
  let ctl=null,t=null;
  try{
    if(typeof AbortController!=='undefined'){ctl=new AbortController();t=setTimeout(()=>ctl.abort(),5000);}
    const r=await fetch('https://tumerkancimen.com/yds-yokdil-arapca/version.json?t='+Date.now(),{cache:'no-store',signal:ctl?ctl.signal:undefined});
    if(!r.ok)return;
    const j=await r.json();
    const rCode=Number(j&&j.code)||0;
    const rVer=String((j&&j.version)||'').trim();
    const apk=String((j&&j.apk)||'').trim();
    if(!rCode||rCode<=Number(localBuild.code||0))return;
    if(!/^https:\/\/github\.com\/tumerkancimen\/yds-yokdil-arapca\/releases\//.test(apk))return;
    try{if(!force&&sessionStorage.getItem('yds-upd-skip')===rVer)return;}catch(e){}
    el.innerHTML=`<span><b>Yeni sürüm hazır</b>${rVer?` <span class="small muted">(v${esc(rVer)})</span>`:''}</span><span class="upd-acts"><a class="upd-go" href="${esc(apk)}" target="_blank" rel="noopener">Güncelle ↗</a><button type="button" class="upd-x" id="updClose" aria-label="Güncelleme uyarısını kapat">×</button></span>`;
    el.hidden=false;
    const cb=$('#updClose');
    if(cb)cb.onclick=()=>{el.hidden=true;try{sessionStorage.setItem('yds-upd-skip',rVer);}catch(e){}};
  }catch(e){}finally{if(t)clearTimeout(t);}
}

function renderAll(){renderStats();renderPlan();renderExams();renderWrongs();renderProfile(true);route();}

checkBadges(true);
lbHashLogin();
if(LB_ON()&&acc())setTimeout(()=>{syncNow();flushAnswerQueue();},1200);
setTimeout(()=>{checkApkUpdate(false);},2500);

/* ---------- dış modüller için API ---------- */
window.YDS=Object.assign(window.YDS||{},{
  st,save,esc,toast,$,buzz,today,act,findB,trackAnswer,checkApkUpdate,
  allVocab:buildAllVocab,
  get B(){return ensureB();},
  get Q(){return ensureQ();},
  get V(){return DATA().V||[];},
  get KD(){return DATA().KD||{};},
  get KW(){return DATA().KW||{};},
  mem:()=>mem,
  hooks:(window.YDS&&window.YDS.hooks)||{}
});
renderAll();
})();
