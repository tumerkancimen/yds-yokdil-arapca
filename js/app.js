
(()=>{
/* ---------- depolama ---------- */
const KEY='yds-arapca-v1';
let mem={};
function load(){try{const s=localStorage.getItem(KEY);if(s)mem=JSON.parse(s)||{};}catch(e){}}
const _snap={};
function snapAll(){Object.keys(mem).forEach(k=>{if(k!=='_ts'&&k!=='_sync')_snap[k]=JSON.stringify(mem[k]);});}
function save(){
  try{
    const now=Date.now();const ts=(mem._ts&&typeof mem._ts==='object')?mem._ts:(mem._ts={});
    Object.keys(mem).forEach(k=>{if(k==='_ts'||k==='_sync')return;const j=JSON.stringify(mem[k]);if(_snap[k]!==j){_snap[k]=j;ts[k]=now;}});
    localStorage.setItem(KEY,JSON.stringify(mem));
  }catch(e){}
  try{accQueue();}catch(e){}
}
load();snapAll();
const st=(k,d)=>{if(mem[k]===undefined)mem[k]=d;return mem[k];};
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),1800);}

/* ---------- sınav yapısı (2024-YDS/1 Arapça kitapçığı) ---------- */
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
$('#formatTable').innerHTML=SECTIONS.map(s=>`<tr><td class="num">${s.r}</td><td>${s.name}</td><td class="num">${s.n}</td></tr>`).join('');
const TIME=[['Sözcük + dil bilgisi (1–16)','20 dk'],['Cloze (17–26)','15 dk'],['Cümle tamamlama (27–36)','20 dk'],['Çeviri (37–42)','15 dk'],['Okuma (43–62)','50 dk'],['Diyalog, anlamca yakın (63–71)','20 dk'],['Paragraf, ilgisiz cümle (72–80)','20 dk'],['Kontrol ve optik','20 dk']];
$('#timeTable').innerHTML=TIME.map(t=>`<tr><td>${t[0]}</td><td class="num">${t[1]}</td></tr>`).join('');

/* ---------- geri sayım ---------- */
function cdMsg(d,name){
  if(!d)return `<span class="muted">${name}: tarih gir</span>`;
  const now=new Date();now.setHours(0,0,0,0);
  const days=Math.round((new Date(d+'T00:00:00')-now)/864e5);
  return days>0?`<span>${name}'e <b>${days}</b> gün kaldı</span>`:days===0?`<span><b>Bugün ${name} günü.</b> Başarılar!</span>`:`<span class="muted">${name} tarihi geçti, yenisini gir</span>`;
}
function renderCountdown(){
  const el=$('#exDate');if(!el)return;
  el.value=st('examDate','2026-11-22');
  el.onchange=e=>{if(e.target.value){mem.examDate=e.target.value;save();renderPlan();}};
}

/* ---------- kaynaklar ---------- */
const OFFICIAL=[
 {n:'2024-YDS/1 Arapça soru kitapçığı (ÖSYM)',u:'https://dokuman.osym.gov.tr/pdfdokuman/2024/YDS-1/arp_ydd24032024.pdf'},
 {n:'2023-YDS/1 Arapça soru kitapçığı (ÖSYM)',u:'https://dokuman.osym.gov.tr/pdfdokuman/2023/YDS-1/arapca09042023.pdf'},
 {n:'2016-YDS Sonbahar Arapça soru kitapçığı (ÖSYM)',u:'https://dokuman.osym.gov.tr/pdfdokuman/2016/YDSSONBAHAR/2016_YDS_Sonbahar_Arapca.pdf'}
];
const DRIVE_ROOT='https://drive.google.com/drive/folders/12ESaYJdv1y7-oEeibYfdzwcJ4YqdYjAa';
const DRIVE=[
 ['Kelimeler',[
  ['Arapça YDS (2018–2025) – ÖSYM\'nin En Çok Kullandığı Kelime, Fiil, Edat ve Bağlaç','1HWG4GFZgQ6BvR6d5k3pvrFDUdv-V3AQG'],
  ['YDS Arapça Kelimeler 2015-2017','1WINxcQhaKbV2ZdTuIBL8Au1nvxC1RXyh'],
  ['YDS Arapça 2015-2017 Kelimeler','1DUDo91vkoJwYljjEzFO8VyctZnejG8vi'],
  ['YDS Arapça 2018 İlkbahar Kelimeler','1U4P-lwmHUdJQplu13VsN4OfUoAKyXMh-'],
  ['YDS Arapça 2018 Sonbahar Kelimeler','1CGkXw2wDd8K04X-CL0C6Zm2iyrMeqwB5'],
  ['YDS Arapça 2021 İlkbahar Kelimeler','1Xx-IXHMnqBUw5tQalAqvQWWZDVLd2xej'],
  ['Yıllara Göre YDS AR Kelimeler (117 s.)','1Q859J9ObXOK4BPuoPyWgLCepUvhxHl4S'],
  ['YDS AR Kelimeler (67 s.)','1fqxj6nFK_WQR90eswYRLnTrk6pmtTSBc'],
  ['YDS AR Türkçe Açıklamalı 1616 Kelime – Mehmet Hayri Acat (67 s.)','12ljtgDV7FfW_rZJddq9K3W0cmFthGJWW'],
  ['2 Bin Arapça YDS-YÖKDİL Kelimesi','18tcFLeAqlPtZnmS6okiWeriCAHmu3YYE'],
  ['Eş Anlamlı Kelime Tabloları (11 s.)','1-K0fjFetnZfhU6E_kJmjgTBMYBxsYHPd'],
  ['Basın Dili Kelime ve Kavramlar (16 s.)','1eeMORE9cQLjU4UN0mEaD0ZIiEjHP3QaK'],
  ['Arapça-Türkçe Basın Medya Kelime ve Terimleri Sözlüğü (4500 kelime)','1jzh4SVDs-PZumKUi1tLPTITaFr-Qssaz']]],
 ['YDS Arapça Notlar',[
  ['Edat, Bağlaç, Kalıp İfade','1xHdYaBrA1cIRiJJRFF55-J2t1bWakT5c'],
  ['İsm-i Mevsul','18R1PoiHXP3Ox6zXf0wsDA5LLtuPJmh5M']]],
 ['Sorular',[
  ['Soru Çözümü (YDS/YÖKDİL Yapay Zekâ Destekli Sorular)','17a61n9lxB7EY9SSVdHkjgtFbYIG8jQwl'],
  ['YDS Arapça için Yapay Zekâ Dersi','1riCB1pZw6BLf56hXS7pjiSkwCkhpOCxW']]],
 ['Gramer',[
  ['1. Emsile Ders Notu','182omq8iLIJGt-WlKXPr2OwlAnjLWOYnR'],
  ['2. Bina Ders Notu','1Uw0i9elBSlZnD41McoSSurTGZh5GtZDD'],
  ['3. Maksud Ders Notu','1JebAM2hcAAwKlXMk6j6QaJCX_35wcQh4'],
  ['4. Avamil Ders Notu','1k-1JkEvcZjFDiSiKZt1nJyLbPsKySuBq'],
  ['Avamil Tablosu Tamamı','1ejbe2feVXcmiasrMhrGfCf-fVJgNG9vy'],
  ['Nahvî Özet Tablo (1 s.)','1jr_cxcloiYdXs9clyTnVYC0Msitji11P'],
  ['Sarfî Özet Tablo (1 s.)','1nRXuqho_J_LyOwPob7CjtODa20D61Kq7'],
  ['Şematik Sarf İlmi','1n_cXpkhegqLoamSLar7Tai2O0CNnEPDe'],
  ['Sarf Bina Kitabı 35 Bab – Mikail Yetkin','1CKYhmsndLKm26na0sB3PEV2kYfWi6Ho4'],
  ['Belâgat İlmi (1 s.)','1IJAolSWRaE0_2VQHtX8WRX7feRnso6Df'],
  ['Klasik Usul (medrese usulü Arapça, avâmile kadar)','1PADPdyWGgeCPnVuITW6yiyUCM2ZsLoPj']]],
 ['Okuma: Modern Metinler',[
  ['Modern Metinler – Enes Özdemir','1U0wbkV54sjTTpDgy1z_qJk3hlwOxHJyN'],
  ['Arapça Modern Metinler 1','1RTuxuQK2Pe2FH3826UepezLKXJVdrIFp'],
  ['İngilizce Modern Metinler 1','1VO6JwjC0TAIbYD154Q43mbYrA4zYUp9r']]]
];
const YANDEX=[
 ['Kelimeler',[
  ['YDS AR. Kelimeler (67 s.)','https://yadi.sk/i/OsX-AnzgB0oX7w'],
  ['YDS AR. Kelimeler (117 s.)','https://yadi.sk/i/2LE7lVErPdMl5A'],
  ['Arapça-Türkçe Kelimeler (42 s.)','https://yadi.sk/i/Zwa75dnd5Hr5fA'],
  ['Türkçe-Arapça Kelimeler (32 s.)','https://yadi.sk/i/3yl6ExRJv8lvmg'],
  ['Harf-i Cerli Fiiller (406 s.)','https://yadi.sk/i/H95HemvbHPFP_w']]],
 ['Soru bankaları',[
  ['YDS AR. Soru Bankası (128 s.)','https://yadi.sk/i/t1Sn9ki9wjKRiA'],
  ['YDS AR. Soru Bankası (619 s.)','https://yadi.sk/i/Yc3GIvVjLddhZQ'],
  ['Deneme YDS soru-cevap','https://yadi.sk/i/flVnZl6QVw2fyw']]],
 ['Basın Arapçası',[
  ['Basın Arapçası (370 s.)','https://yadi.sk/i/gpN8YClUsj58WQ'],
  ['Basın Arapçası – Dağarcık (189 s.)','https://yadi.sk/i/dOWx_T4QUV4juQ'],
  ['Arap Basını (14 s.)','https://yadi.sk/i/np-q_QaMcXfjGw'],
  ['Basın-Medya Kelimeleri ve Terimleri','https://yadi.sk/i/UjqGqmoaks7IAQ'],
  ['Arapça Basın Sözlüğü (4500 kelime)','https://yadi.sk/i/icvLo3TjVWJ7FQ'],
  ['Arapça Medya Dili (24 s., .doc)','https://yadi.sk/i/jeWocTNC-28IUA']]]
];
function renderSources(){
  const mine=st('sources',[]);
  const li=(s,i,own)=>`<div class="vocab"><div>${s.u?`<a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.n)}</a>`:esc(s.n)} ${own?'<span class="pill gold">benim</span>':'<span class="pill">resmî</span>'}</div>${own?`<button class="mark" data-del="${i}">Sil</button>`:''}</div>`;
  const drv=DRIVE.map(([g,L])=>`<details class="topic" style="margin:8px 0 0;box-shadow:none"><summary><span>${esc(g)} <span class="muted small">(${L.length})</span></span></summary><div class="body">${L.map(([n,id])=>`<div class="vocab"><a href="https://drive.google.com/file/d/${id}/view" target="_blank" rel="noopener">${esc(n)}</a></div>`).join('')}</div></details>`).join('');
  $('#sources').innerHTML=OFFICIAL.map((s,i)=>li(s,i,false)).join('')+mine.map((s,i)=>li(s,i,true)).join('')+`<h3 style="margin:14px 0 2px">Yandex Disk arşivi <span class="pill gold">senin eklediğin</span></h3>`+YANDEX.map(([g,L])=>`<details class="topic" style="margin:8px 0 0;box-shadow:none"><summary><span>${esc(g)} <span class="muted small">(${L.length})</span></span></summary><div class="body">${L.map(([n,u])=>`<div class="vocab"><a href="${u}" target="_blank" rel="noopener">${esc(n)}</a></div>`).join('')}</div></details>`).join('')+`<h3 style="margin:14px 0 2px">Enes Özdemir arşivi <span class="pill gold">senin eklediğin</span></h3><div class="small"><a href="${DRIVE_ROOT}" target="_blank" rel="noopener">Klasörü Drive'da aç</a></div>`+drv;
  $('#sources').querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{mine.splice(+b.dataset.del,1);save();renderSources();});
}
$('#srcAdd').onclick=()=>{const n=$('#srcName').value.trim();if(!n)return;let u=$('#srcUrl').value.trim();if(u&&!/^https?:\/\//.test(u))u='https://'+u;st('sources',[]).push({n,u});save();$('#srcName').value='';$('#srcUrl').value='';renderSources();};

/* ---------- kelime ---------- */
const VCATS={rabit:'Bağlaç & rabıtlar',fiil:'Harf-i cerli fiiller',akad:'Akademik kelimeler',ifade:'Kalıp ifadeler'};
const V=window.YDS_DATA.V;
V.forEach((v,i)=>v.id='v'+i);
let vCat='all',vFlash=false,fQueue=[],fIdx=0,fShow=false;
const known=()=>st('known',{});
function vFiltered(){const q=$('#vSearch').value.trim().toLowerCase();return V.filter(v=>(vCat==='all'||v[0]===vCat)&&(!q||(v[1]+' '+v[2]+' '+v[3]).toLowerCase().includes(q)));}
function renderVCats(){$('#vCats').innerHTML=[['all','Hepsi'],...Object.entries(VCATS)].map(([k,n])=>`<button class="chip ${vCat===k?'on':''}" data-c="${k}">${n}</button>`).join('');$('#vCats').querySelectorAll('.chip').forEach(b=>b.onclick=()=>{vCat=b.dataset.c;renderVCats();renderVocab();});}
function renderVProgress(){const k=known();const list=V.filter(v=>vCat==='all'||v[0]===vCat);const n=list.filter(v=>k[v.id]).length;const p=list.length?Math.round(n/list.length*100):0;$('#vProgress').innerHTML=`<div class="row" style="justify-content:space-between"><span class="small">Bildiğin: <b>${n}</b> / ${list.length}</span><span class="small muted">%${p}</span></div><div class="bar" style="margin-top:6px"><i style="width:${p}%"></i></div>`;}
function renderVocab(){
  renderVProgress();
  if(vFlash){startFlash();return;}
  const k=known();const list=vFiltered();
  $('#vList').innerHTML=list.length?list.map(v=>`<div class="vocab"><div><div class="tr">${esc(v[2])}</div>${v[3]&&v[3]!=='—'?`<div class="ex ${/[؀-ۿ]/.test(v[3])&&!/[a-zğüşıöç]/i.test(v[3])?'ar':''}" style="${/[؀-ۿ]/.test(v[3])&&!/[a-zğüşıöç]/i.test(v[3])?'font-size:1rem;text-align:left':''}">${esc(v[3])}</div>`:''}<button class="mark ${k[v.id]?'known':''}" data-k="${v.id}" style="margin-top:4px">${k[v.id]?'✓ Biliyorum':'Biliyorum'}</button></div><div class="ar">${esc(v[1])}</div></div>`).join(''):'<div class="empty">Sonuç yok.</div>';
  $('#vList').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const kk=known();kk[b.dataset.k]=!kk[b.dataset.k];if(!kk[b.dataset.k])delete kk[b.dataset.k];save();renderVocab();});
}
function startFlash(){const k=known();fQueue=vFiltered().filter(v=>!k[v.id]).sort(()=>Math.random()-.5);fIdx=0;fShow=false;drawFlash();}
function drawFlash(){
  const c=$('#flashCard');
  if(!fQueue.length||fIdx>=fQueue.length){c.innerHTML=`<div class="empty">Bu gruptaki tüm kartları bitirdin. 🎉<br><span class="small">Liste moduna dönüp işaretleri sıfırlayabilirsin.</span></div>`;return;}
  const v=fQueue[fIdx];
  c.innerHTML=`<div class="small muted">${fIdx+1} / ${fQueue.length} · ${VCATS[v[0]]}</div><div class="ar">${esc(v[1])}</div>${fShow?`<div class="back"><b style="color:var(--ink)">${esc(v[2])}</b><br>${v[3]!=='—'?esc(v[3]):''}</div>`:'<div class="back small">Anlamı görmek için dokun</div>'}`;
}
$('#flashCard').onclick=()=>{fShow=!fShow;drawFlash();};
$('#fKnow').onclick=()=>{const v=fQueue[fIdx];if(!v)return;known()[v.id]=true;save();act(null);fIdx++;fShow=false;renderVProgress();drawFlash();};
$('#fAgain').onclick=()=>{const v=fQueue[fIdx];if(!v)return;fQueue.push(v);fIdx++;fShow=false;drawFlash();};
$('#vMode').onclick=()=>{vFlash=!vFlash;$('#vMode').textContent=vFlash?'Liste moduna geç':'Kart moduna geç';$('#vList').style.display=vFlash?'none':'';$('#vFlash').style.display=vFlash?'':'none';renderVocab();};
$('#vSearch').oninput=renderVocab;

/* ---------- dil bilgisi ---------- */
const G=window.YDS_DATA.G;
$('#gList').innerHTML=G.map(g=>`<details class="topic"><summary><span><span class="ar" style="font-size:1.15rem">${g.t}</span> <span class="muted">· ${g.tr}</span></span></summary><div class="body"><p>${esc(g.rule)}</p><div class="ex-box">${g.ex.map(e=>`<div class="ar">${esc(e)}</div>`).join('')}</div><div class="tip">${esc(g.tip)}</div></div></details>`).join('');

/* ---------- strateji ---------- */
const S=window.YDS_DATA.S;
$('#sList').innerHTML=S.map(s=>`<details class="topic"><summary><span><span class="pill">${s.r}</span> ${esc(s.t)}</span></summary><div class="body"><ul style="margin:0;padding-inline-start:20px">${s.p.map(x=>`<li style="margin-bottom:6px">${esc(x)}</li>`).join('')}</ul></div></details>`).join('');

/* ---------- alıştırma ---------- */
const QT={kelime:'Sözcük',dilb:'Dil bilgisi',tamam:'Cümle tamamlama',ceviri:'Çeviri',diyalog:'Diyalog',yakin:'Anlamca yakın',paragraf:'Paragraf tamamlama',ilgisiz:'İlgisiz cümle',cloze:'Cloze (parça)',okuma:'Okuma (parça)',durum:'Duruma uygun ifade'};
const PAS=window.YDS_DATA.PAS;
const Q=window.YDS_DATA.Q;
Q.forEach((q,i)=>q.id='q'+i);
let qCat='all',qOrder=[],qPos=0,qAns=null;
function qList(){return Q.filter(q=>qCat==='all'||q.c===qCat);}
function renderQCats(){
  const res=st('qres',{});
  $('#qCats').innerHTML=[['all','Hepsi'],...Object.entries(QT)].map(([k,n])=>{const L=Q.filter(q=>k==='all'||q.c===k);const d=L.filter(q=>res[q.id]==='ok').length;return `<button class="chip ${qCat===k?'on':''}" data-c="${k}">${n} <span class="muted" style="font-weight:400">${d}/${L.length}</span></button>`;}).join('');
  $('#qCats').querySelectorAll('.chip').forEach(b=>b.onclick=()=>{qCat=b.dataset.c;startQ();});
}
function startQ(){qOrder=qList().map(q=>q.id);qPos=0;qAns=null;renderQCats();renderQ();}
const LET='ABCDE';
function renderQ(){
  const box=$('#qBox');
  if(qPos>=qOrder.length){const res=st('qres',{});const L=qList();const ok=L.filter(q=>res[q.id]==='ok').length;box.innerHTML=`<div class="card empty"><div class="stat">${ok} / ${L.length}</div>Bu grubu bitirdin.<div style="margin-top:12px"><button class="btn" id="qRe">Baştan çöz</button></div></div>`;$('#qRe').onclick=startQ;return;}
  const q=Q.find(x=>x.id===qOrder[qPos]);
  const stemAr=!q.stemTr;
  box.innerHTML=`<div class="card"><div class="row" style="justify-content:space-between"><span class="pill">${QT[q.c]}</span><span class="small muted">${qPos+1} / ${qOrder.length}</span></div>
  ${q.pi!==undefined?`<div class="passage ar">${esc(PAS[q.pi])}</div>`:''}
  <div class="q-stem ${stemAr?'ar':''}" style="white-space:pre-line">${esc(q.s)}</div>
  ${q.o.map((o,i)=>`<button class="opt" data-i="${i}"><span class="L">${LET[i]})</span><span class="${q.tr||q.c==='ilgisiz'?'':'ar'}" style="${q.tr||q.c==='ilgisiz'?'':'font-size:1.1em;flex:1'}">${esc(o)}</span></button>`).join('')}
  <div id="qExp"></div></div>`;
  box.querySelectorAll('.opt').forEach(b=>b.onclick=()=>answer(q,+b.dataset.i));
}
function answer(q,i){
  if(qAns!==null)return;qAns=i;
  const res=st('qres',{});const ok=i===q.a;res[q.id]=ok?'ok':'bad';srsUpdate(q.id,ok);buzz(ok?'ok':'bad');act(ok);setTimeout(renderPath,0);
  if(!ok){const w=st('wrongs',[]);if(!w.some(x=>x.qid===q.id))w.unshift({qid:q.id,type:q.c,src:'Alıştırma',text:(q.pi!==undefined?PAS[q.pi]+'\n\n':'')+q.s,note:`Doğru cevap: ${LET[q.a]}) ${q.o[q.a]}\n${q.e}`,date:new Date().toISOString().slice(0,10)});}
  save();
  document.querySelectorAll('#qBox .opt').forEach((b,k)=>{b.disabled=true;if(k===q.a)b.classList.add('right');else if(k===i)b.classList.add('wrong');});
  $('#qExp').innerHTML=`<div class="explain"><b>${ok?'Doğru.':'Yanlış, deftere eklendi.'}</b> ${esc(q.e)}</div><div style="margin-top:10px;text-align:end"><button class="btn" id="qNext">Sonraki</button></div>`;
  $('#qNext').onclick=()=>{qPos++;qAns=null;renderQCats();renderQ();};
}

/* ---------- yanlış defteri ---------- */
let wF='all';
const WT={...QT,cloze:'Cloze',okuma:'Okuma',diger:'Diğer'};
$('#wType').innerHTML=Object.entries(WT).map(([k,n])=>`<option value="${k}">${n}</option>`).join('');
$('#wAdd').onclick=()=>{const text=$('#wText').value.trim();if(!text)return toast('Önce soruyu yaz');st('wrongs',[]).unshift({type:$('#wType').value,src:$('#wSrc').value.trim(),text,note:$('#wNote').value.trim(),date:new Date().toISOString().slice(0,10)});save();$('#wText').value='';$('#wNote').value='';$('#wSrc').value='';renderWrongs();toast('Deftere eklendi');};
function renderWrongs(){
  const w=st('wrongs',[]);
  const types=[...new Set(w.map(x=>x.type))];
  $('#wFilter').innerHTML=w.length?[['all',`Hepsi (${w.length})`],...types.map(t=>[t,`${WT[t]||t} (${w.filter(x=>x.type===t).length})`])].map(([k,n])=>`<button class="chip ${wF===k?'on':''}" data-c="${k}">${n}</button>`).join(''):'';
  $('#wFilter').querySelectorAll('.chip').forEach(b=>b.onclick=()=>{wF=b.dataset.c;renderWrongs();});
  const L=w.map((x,i)=>({...x,i})).filter(x=>wF==='all'||x.type===wF);
  $('#wList').innerHTML=L.length?L.map(x=>`<div class="card"><div class="row" style="justify-content:space-between"><span><span class="pill">${esc(WT[x.type]||x.type)}</span> <span class="small muted">${esc(x.src||'')} · ${esc(x.date)}</span></span><button class="mark" data-d="${x.i}">Öğrendim, sil</button></div><div class="ar" style="white-space:pre-line;margin-top:6px">${esc(x.text)}</div>${x.note?`<div class="explain" style="white-space:pre-line">${esc(x.note)}</div>`:''}</div>`).join(''):'<div class="card empty">Defter boş. Alıştırmada yanlış yaptığın sorular buraya otomatik gelir.</div>';
  $('#wList').querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{w.splice(+b.dataset.d,1);save();renderWrongs();});
}

/* ---------- plan ---------- */
const PLAN=[
 'Bir çıkmış sınavı (2024-YDS/1) süre tutarak çöz; deneme kaydına bölüm bölüm gir.',
 'Yanlış defterini doldur. En zayıf iki bölümün stratejisini oku.',
 'Bağlaç & rabıtlar: kart modunda bilmediklerini bitir. Cümle tamamlama alıştırması.',
 'Harf-i cerli fiiller + sözcük boşluğu alıştırması. İnne/kâne, nasb-cezm tekrarı.',
 'İkinci çıkmış sınav (2023-YDS/1), süre tutarak. Deneme kaydı.',
 'Okuma: her parçaya 10 dakika kuralıyla beş parça. Akademik kelimeler kartları.',
 'Çeviri ve anlamca yakın cümle: hasr, şart, olumsuzluk kalıplarını tekrar et.',
 'Üçüncü çıkmış sınav (2016 Sonbahar). Paragraf ve ilgisiz cümle stratejilerini gözden geçir.',
 'Yalnız yanlış defteri ve bilinmeyen kelimeler. Yeni konu yok.',
 'Hafif tekrar, erken uyku. Kimlik, sınav giriş belgesi ve kurşun kalemi hazırla.'
];
function renderPlan(){
  const done=st('plan',{});const ex=new Date(st('examDate','2026-11-22')+'T00:00:00');
  $('#planList').innerHTML=PLAN.map((p,i)=>{const d=new Date(ex);d.setDate(d.getDate()-(PLAN.length-i));const lab=d.toLocaleDateString('tr-TR',{day:'numeric',month:'short',weekday:'short'});return `<label class="plan-day ${done[i]?'done':''}"><input type="checkbox" data-p="${i}" ${done[i]?'checked':''}><div><div class="small muted">${lab}</div><div class="t">${esc(p)}</div></div></label>`;}).join('');
  $('#planList').querySelectorAll('[data-p]').forEach(c=>c.onchange=()=>{done[c.dataset.p]=c.checked;save();renderPlan();renderStats();});
}

/* ---------- deneme ---------- */
$('#dInputs').innerHTML=SECTIONS.map(s=>`<div><label for="d-${s.id}">${s.r} · ${s.name.split(':')[0].split('(')[0].trim()} (/${s.n})</label><input type="number" min="0" max="${s.n}" id="d-${s.id}" inputmode="numeric"></div>`).join('');
$('#dDate').value=new Date().toISOString().slice(0,10);
$('#dAdd').onclick=()=>{
  const sc={};let tot=0;
  for(const s of SECTIONS){let v=parseInt($('#d-'+s.id).value,10);if(isNaN(v))v=0;v=Math.max(0,Math.min(s.n,v));sc[s.id]=v;tot+=v;}
  if(!tot)return toast('Doğru sayılarını gir');
  st('exams',[]).unshift({date:$('#dDate').value,name:$('#dName').value.trim()||'Deneme',sc,tot});save();act(null);
  SECTIONS.forEach(s=>$('#d-'+s.id).value='');$('#dName').value='';renderExams();renderStats();toast('Deneme kaydedildi');
};
function renderExams(){
  const ex=st('exams',[]);
  $('#dList').innerHTML=ex.length?`<div style="overflow-x:auto"><table><thead><tr><th>Tarih</th><th>Deneme</th><th class="num">Doğru</th><th class="num">Puan</th><th>En zayıf</th><th></th></tr></thead><tbody>${ex.map((e,i)=>{const w=SECTIONS.map(s=>({s,r:e.sc[s.id]/s.n})).sort((a,b)=>a.r-b.r)[0];return `<tr><td class="num">${esc(e.date)}</td><td>${esc(e.name)}</td><td class="num">${e.tot}</td><td class="num"><b>${(e.tot*1.25).toFixed(2).replace('.',',')}</b></td><td class="small">${w.s.r} · ${esc(w.s.name.split(':')[0].split('(')[0].trim())} (%${Math.round(w.r*100)})</td><td><button class="mark" data-x="${i}">Sil</button></td></tr>`;}).join('')}</tbody></table></div>`:'<div class="empty small">Henüz deneme yok.</div>';
  $('#dList').querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{ex.splice(+b.dataset.x,1);save();renderExams();renderStats();});
}

/* ---------- istatistik ---------- */
function renderStats(){
  const k=Object.keys(known()).length;const res=st('qres',{});const ok=Object.values(res).filter(x=>x==='ok').length;
  const ex=st('exams',[]);const last=ex[0];const best=ex.reduce((m,e)=>Math.max(m,e.tot),0);
  const pd=Object.values(st('plan',{})).filter(Boolean).length;
  const card=(t,v,s,p)=>`<div class="card"><div class="small muted">${t}</div><div class="stat">${v}</div><div class="small muted">${s}</div>${p!=null?`<div class="bar" style="margin-top:8px"><i style="width:${p}%"></i></div>`:''}</div>`;
  $('#statGrid').innerHTML=
   card('Son deneme puanı',last?(last.tot*1.25).toFixed(2).replace('.',','):'—',best?`En iyi: ${(best*1.25).toFixed(2).replace('.',',')}`:'Deneme kaydı yok',last?last.tot/80*100:null)+
   card('Bilinen kelime',`${k} / ${V.length}`,'Kelime & Kalıplar',k/V.length*100)+
   card('Alıştırma doğru',`${ok} / ${Q.length}`,`Defterde ${st('wrongs',[]).length} yanlış`,ok/Q.length*100)+
   card('Plan',`${pd} / ${PLAN.length}`,'tamamlanan gün',pd/PLAN.length*100);
  renderBadges();
}

/* ---------- yedek ---------- */
$('#bCopy').onclick=async()=>{try{await navigator.clipboard.writeText(JSON.stringify(mem));toast('Yedek panoya kopyalandı');}catch(e){$('#bLoadBox').style.display='';$('#bText').value=JSON.stringify(mem);$('#bText').select();toast('Metni seçip elle kopyala');}};
$('#bLoadShow').onclick=()=>{$('#bLoadBox').style.display=$('#bLoadBox').style.display==='none'?'':'none';};
$('#bLoad').onclick=()=>{try{const d=JSON.parse($('#bText').value);if(typeof d!=='object'||!d)throw 0;mem=d;delete mem._sync;mem._ts={};const _n=Date.now();Object.keys(mem).forEach(k=>{if(k!=='_ts')mem._ts[k]=_n;});snapAll();save();renderAll();toast('Yedek yüklendi');}catch(e){toast('Yedek metni okunamadı');}};

/* ---------- seviyeli soru bankası ---------- */
const LV={A1:'Başlangıç',A2:'Temel',B1:'Orta',B2:'Orta üstü',C1:'İleri'};
const BT={kelime:'Kelime',rabit:'Bağlaç',dilb:'Dil bilgisi',cloze:'Cloze',tamam:'Cümle tamamlama',ceviri:'Çeviri',diyalog:'Diyalog',yakin:'Anlamca yakın',paragraf:'Paragraf tamamlama',ilgisiz:'İlgisiz cümle',okuma:'Okuma'};
const B=window.YDS_DATA.B;
B.forEach((q,i)=>{q.id='b'+i;if(q.a==null)q.a=0;});
let bLv='all',bCat='all',bPos=0,bOrder=[],bAns=null,bShuf=null;
const gen=()=>st('genQ',[]);
function bPool(){return [...B,...gen()].filter(q=>(bLv==='all'||q.lv===bLv)&&(bCat==='all'||q.c===bCat));}
function chipRow(el,items,cur,cb){el.innerHTML=items.map(([k,n])=>`<button class="chip ${cur===k?'on':''}" data-c="${k}">${n}</button>`).join('');el.querySelectorAll('.chip').forEach(b=>b.onclick=()=>cb(b.dataset.c));}
function renderBChips(){
  chipRow($('#bLv'),[['all','Tüm seviyeler'],...Object.entries(LV).map(([k,n])=>[k,`${k} · ${n}`])],bLv,c=>{if(c!=='all'){const a=lvStats();const i=a.findIndex(x=>x.k===c);if(!lvUnlocked(a,i)){toast('Önce '+a[i-1].k+' seviyesini tamamla');return;}}bLv=c;bStart();});
  const cats=[...new Set([...B,...gen()].map(q=>q.c))];
  chipRow($('#bCat'),[['all','Tüm türler'],...Object.entries(BT).filter(([k])=>cats.includes(k))],bCat,c=>{bCat=c;bStart();});
  $('#gLv').innerHTML=Object.entries(LV).map(([k,n])=>`<option value="${k}" ${k===(bLv==='all'?'B1':bLv)?'selected':''}>${k} · ${n}</option>`).join('');
  $('#gCat').innerHTML=Object.entries(BT).map(([k,n])=>`<option value="${k}" ${k===(bCat==='all'?'kelime':bCat)?'selected':''}>${n}</option>`).join('');
}
/* ---------- seviye yolu (A1 → C1) ---------- */
const PATH_PASS=0.6; // bir sonraki seviyeyi açmak için gereken doğru oranı
function lvStats(){
  const res=st('bres',{});
  return Object.keys(LV).map(k=>{
    const qs=[...B,...gen()].filter(q=>q.lv===k);
    const ok=qs.filter(q=>res[q.id]==='ok').length;
    const seen=qs.filter(q=>res[q.id]).length;
    return {k,n:qs.length,ok,seen,pct:qs.length?ok/qs.length:0};
  });
}
function lvUnlocked(arr,i){
  if(i===0)return true;
  if(st('lvSkip',{})[arr[i].k])return true;
  return arr[i-1].n>0&&arr[i-1].pct>=PATH_PASS;
}
function renderPath(){
  const el=$('#lvPath');if(!el)return;
  const arr=lvStats();
  const skip=st('lvSkip',{});
  const cur=arr.findIndex((s,i)=>lvUnlocked(arr,i)&&s.pct<1);
  el.innerHTML=`<div class="path">${arr.map((s,i)=>{
    const open=lvUnlocked(arr,i);
    const done=s.n>0&&s.pct>=1;
    const need=Math.max(0,Math.ceil(PATH_PASS*s.n)-s.ok);
    const st_=done?'done':!open?'lock':(i===cur?'cur':'open');
    const foot=done?'Tamamlandı':!open?`Açmak için ${arr[i-1].k}'de %${Math.round(PATH_PASS*100)} doğru`:(need>0&&i<arr.length-1?`Sonraki seviye için ${need} doğru daha`:`${s.ok}/${s.n} doğru`);
    return `<button class="pnode ${st_}" data-lv="${s.k}" ${open?'':'data-locked="1"'} aria-label="${s.k} ${LV[s.k]}">
      <span class="pk">${s.k}</span><span class="pn">${LV[s.k]}</span>
      <span class="pbar"><i style="width:${Math.round(s.pct*100)}%"></i></span>
      <span class="pc">${s.ok}/${s.n}</span><span class="pf">${foot}</span></button>`;}).join('')}</div>
  <p class="small muted" style="margin:6px 2px 0">Her seviyede soruların %${Math.round(PATH_PASS*100)}'ini doğru çözünce bir sonraki seviye açılır. <a href="#" id="lvSkipLink">Kilitli seviyeyi yine de aç</a></p>`;
  el.querySelectorAll('.pnode').forEach(b=>b.onclick=()=>{
    if(b.dataset.locked){toast('Önce bir önceki seviyeyi tamamla');return;}
    bLv=b.dataset.lv;bStart();$('#bBox').scrollIntoView({behavior:'smooth',block:'start'});
  });
  renderToday();
  const sk=$('#lvSkipLink');
  if(sk)sk.onclick=e=>{e.preventDefault();const i=arr.findIndex((s,j)=>!lvUnlocked(arr,j));if(i<0){toast('Tüm seviyeler zaten açık');return;}skip[arr[i].k]=1;save();renderPath();toast(arr[i].k+' seviyesi açıldı');};
}
/* ---------- bugün: günlük hedef, aralıklı tekrar, zayıf konu ---------- */
const SRS_INT=[1,2,4,7,15,30]; // gün; yanlış → 1 gün sonra, her doğruda aralık uzar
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
  return Object.keys(m).filter(id=>m[id].d<=t&&findB(id));
}
function weakCat(){
  const res=st('bres',{});const c={};
  [...B,...gen()].forEach(q=>{const r=res[q.id];if(!r)return;const o=c[q.c]||(c[q.c]={n:0,ok:0});o.n++;if(r==='ok')o.ok++;});
  const arr=Object.entries(c).filter(([k,o])=>o.n>=5).map(([k,o])=>({k,n:o.n,pct:o.ok/o.n})).sort((a,b)=>a.pct-b.pct);
  return arr.length&&arr[0].pct<0.6?arr[0]:null;
}
function renderToday(){
  const el=$('#bToday');if(!el)return;
  const goal=st('goal',20);const n=streakInfo().todayN;const pct=Math.min(100,Math.round(n/goal*100));
  const due=srsDue();const w=weakCat();
  el.innerHTML=`<div class="card today">
    <div class="row" style="justify-content:space-between;align-items:baseline"><h3 role="heading" aria-level="2" style="margin:0">Bugün</h3><span class="small muted">Günlük hedef: <button class="mark" id="goalBtn" title="Hedefi değiştir">${goal} soru</button></span></div>
    <div class="gbar" role="progressbar" aria-valuenow="${n}" aria-valuemax="${goal}"><i style="width:${pct}%"></i></div>
    <div class="small muted" style="margin:4px 0 10px">${n>=goal?'Hedef tamam, eline sağlık.':`${n}/${goal} soru çözdün; ${goal-n} soru kaldı.`}</div>
    <div class="row" style="gap:8px;flex-wrap:wrap">
      ${due.length?`<button class="btn" id="srsGo">Tekrar zamanı: ${due.length} soru</button>`:`<span class="pill">Bugün tekrar yok</span>`}
      ${w?`<button class="btn ghost" id="weakGo">Zayıf konu: ${esc(BT[w.k]||w.k)} (%${Math.round(w.pct*100)})</button>`:''}
    </div>
    <p class="small muted" style="margin:8px 0 0">Yanlış yaptığın sorular 1, 2, 4, 7, 15 ve 30 gün arayla yeniden önüne gelir.</p>
  </div>`;
  $('#goalBtn').onclick=()=>{const i=GOALS.indexOf(goal);mem.goal=GOALS[(i+1)%GOALS.length];save();renderToday();};
  const sg=$('#srsGo');if(sg)sg.onclick=()=>{bLv='all';bCat='all';bOrder=srsDue();bPos=0;bAns=null;renderBChips();renderB();$('#bBox').scrollIntoView({behavior:'smooth',block:'start'});};
  const wg=$('#weakGo');if(wg)wg.onclick=()=>{bLv='all';bCat=w.k;bStart();$('#bBox').scrollIntoView({behavior:'smooth',block:'start'});};
}
function bStart(){bOrder=bPool().map(q=>q.id);bPos=0;bAns=null;renderBChips();renderB();renderPath();}
function findB(id){return B.find(q=>q.id===id)||gen().find(q=>q.id===id);}
function renderB(){
  const box=$('#bBox');
  if(!bOrder.length){box.innerHTML='<div class="card empty">Bu seviye ve türde henüz soru yok. Aşağıdan Claude’a ürettirebilirsin.</div>';return;}
  if(bPos>=bOrder.length){box.innerHTML=`<div class="card empty">Bu setteki ${bOrder.length} soruyu bitirdin.<div style="margin-top:12px"><button class="btn" id="bRe">Baştan çöz</button></div></div>`;$('#bRe').onclick=bStart;return;}
  const q=findB(bOrder[bPos]);
  bShuf=[0,1,2,3,4].sort(()=>Math.random()-.5);
  if(q.c==='ilgisiz')bShuf=[0,1,2,3,4];
  const arOpt=!(q.tr||q.c==='ilgisiz');
  box.innerHTML=`<div class="card"><div class="row" style="justify-content:space-between"><span><span class="pill gold">${q.lv}</span> <span class="pill">${BT[q.c]||q.c}</span>${q.gen?' <span class="pill" style="background:var(--gold-soft);color:var(--gold)">Claude üretti</span>':''}${q.src?' <span class="pill" style="background:var(--bg)">'+esc(q.src)+'</span>':''}</span><span class="small muted">${bPos+1} / ${bOrder.length}</span></div>
  <div class="q-stem ${q.stemTr?'':'ar'}" style="white-space:pre-line">${esc(q.s)}</div>
  ${bShuf.map((oi,i)=>`<button class="opt" data-o="${oi}"><span class="L">${LET[i]})</span><span class="${arOpt?'ar':''}" style="${arOpt?'font-size:1.1em;flex:1':''}">${esc(q.o[oi])}</span></button>`).join('')}
  <div id="bExp"></div></div>`;
  box.querySelectorAll('.opt').forEach(b=>b.onclick=()=>bAnswer(q,+b.dataset.o));
}
function bAnswer(q,oi){
  if(bAns!==null)return;bAns=oi;const ok=oi===q.a;
  const res=st('bres',{});res[q.id]=ok?'ok':'bad';srsUpdate(q.id,ok);act(ok);setTimeout(renderPath,0);
  const corrL=LET[bShuf.indexOf(q.a)];
  if(!ok){const w=st('wrongs',[]);if(!w.some(x=>x.qid===q.id))w.unshift({qid:q.id,type:q.c==='rabit'?'dilb':q.c,src:'Soru bankası '+q.lv,text:q.s,note:`Doğru cevap: ${q.o[q.a]}\n${q.k}`,date:new Date().toISOString().slice(0,10)});}
  save();
  document.querySelectorAll('#bBox .opt').forEach(b=>{const o=+b.dataset.o;b.disabled=true;if(o===q.a)b.classList.add('right');else if(o===oi)b.classList.add('wrong');});
  const arOpt=!(q.tr||q.c==='ilgisiz');
  $('#bExp').innerHTML=`<div class="explain"><b>${ok?'Doğru.':'Yanlış, deftere eklendi.'}</b> Doğru cevap: <b>${corrL}</b></div>
  <div class="card" style="margin-top:10px;box-shadow:none;background:var(--bg)">
   <h3>1. Cümleyi çöz</h3><p style="margin:0 0 10px">${esc(q.an)}</p>
   <h3>2. Adım adım çözüm</h3><ol style="margin:0 0 10px;padding-inline-start:20px">${q.st.map(x=>`<li style="margin-bottom:4px">${esc(x)}</li>`).join('')}</ol>
   <h3>3. Şıkları tek tek değerlendir</h3>${bShuf.map((o,i)=>`<div style="display:flex;gap:8px;padding:6px 0;border-bottom:1px solid var(--line)"><b style="white-space:nowrap;min-width:38px;color:${o===q.a?'var(--ok)':'var(--bad)'}">${LET[i]}) ${o===q.a?'✓':'✗'}</b><div><div class="${arOpt?'ar':''}" style="${arOpt?'font-size:1rem':''}">${esc(q.o[o])}</div><div class="small">${esc(q.w[o])}</div></div></div>`).join('')}
   <div class="tip" style="margin-top:12px"><b>Bu şık neden doğru?</b> ${esc(q.k)}</div>
   ${q.note?`<div class="small muted" style="margin-top:10px;padding-top:8px;border-top:1px solid var(--line)"><b>Not:</b> ${esc(q.note)}</div>`:''}
  </div>
  <div style="margin-top:10px;text-align:end"><button class="btn" id="bNext">Sonraki</button></div>`;
  $('#bNext').onclick=()=>{bPos++;bAns=null;renderB();window.scrollTo({top:$('#bBox').offsetTop-70});};
}
/* Claude ile soru üretme */
let sampleFn=null;
(async()=>{
  $('#genOff').textContent='Soru üretme bağlantısı hazırlanıyor…';
  for(let i=0;i<40&&!(window.claude&&window.claude.use);i++)await new Promise(r=>setTimeout(r,250));
  try{if(window.claude&&window.claude.use){sampleFn=await window.claude.use('sample');}}catch(e){}
  $('#genBox').style.display=sampleFn?'':'none';$('#genOff').style.display=sampleFn?'none':'';
  if(!sampleFn)$('#genOff').textContent='Yeni soru üretme yalnızca sayfa claude.ai içinde açıkken çalışır (indirilen dosyada ya da başka sitede çalışmaz).';
})();
const LVDESC={A1:'çok temel kelimeler, kısa basit cümleler, isim cümlesi, işaret isimleri, temel fiiller',A2:'günlük konular, sıfat-mevsuf uyumu, temel bağlaçlar, mazi/muzari, ikil ve çoğul',B1:'harf-i cerli fiiller, mevsuller, مع أنّ / رغم gibi bağlaçlar, orta uzunlukta cümleler',B2:'akademik kelimeler, nasb/cezm edatları, كلّما, لا يكفي … بل gibi kalıplar, haber/bilim metinleri',C1:'hasr (ما … إلّا), لولا/لو, ileri akademik kelime dağarcığı, uzun ve iç içe cümleler; gerçek YDS üst düzey zorluğu'};
function genPrompt(lv,c,n){return `Sen ÖSYM YDS Arapça sınavı için soru yazan uzman bir Arap dili öğretmenisin. ${n} adet ÖZGÜN (hiçbir kitaptan, çıkmış sınavdan alınmamış) YDS tarzı soru yaz.
Seviye: ${lv} (${LVDESC[lv]}).
Soru türü: ${BT[c]}.
Tür kuralları:
- kelime/rabit/dilb: tek Arapça cümle, boşluk "----", 5 kısa Arapça şık.
- tamam: yarım Arapça cümle + "----", 5 Arapça tamamlayıcı şık.
- ceviri: Arapça cümle ve 5 Türkçe şık (tr:true) YA DA Türkçe cümle ve 5 Arapça şık (stemTr:true).
- diyalog: iki kişilik 3 replikli Arapça diyalog, ortadaki replik "----", satırları \\n ile ayır.
- yakin: bir Arapça cümle, anlamca en yakın 5 Arapça şık.
- paragraf: 2-3 cümlelik Arapça paragrafta bir cümle yerine "----", 5 Arapça cümle şık.
- ilgisiz: (I)…(V) numaralı 5 cümlelik Arapça paragraf, şıklar ["I","II","III","IV","V"].
- okuma: 5-7 cümlelik Arapça parça + "\\n\\n" + Arapça soru kökü, 5 Arapça şık.
Kurallar: Fasih ve doğru Arapça; gerektiği yerde hareke koy (özellikle i‘rab ipucu olan yerlerde). Tek bir şık kesinlikle doğru olsun, diğer dördü inandırıcı çeldirici olsun. Doğru şıkkın yerini rastgele seç (0-4).
Açıklamalar Türkçe, öğretici ve gerekçeli olsun:
- an: cümlenin yapısı ve anlam ilişkisi analizi (1-2 cümle)
- st: çözüm adımları dizisi (3-4 adım)
- w: 5 öğe, her şık için neden doğru/yanlış olduğu (şık sırasıyla)
- k: "Bu şık neden doğru?" sorusuna net, mantığı öğreten cevap (2-3 cümle)
SADECE şu biçimde geçerli JSON döndür, başka metin yazma:
{"questions":[{"s":"...","o":["","","","",""],"a":0,"tr":false,"stemTr":false,"an":"...","st":["..."],"w":["","","","",""],"k":"..."}]}`;}
function validQ(q){return q&&typeof q.s==='string'&&Array.isArray(q.o)&&q.o.length===5&&q.o.every(x=>typeof x==='string')&&Number.isInteger(q.a)&&q.a>=0&&q.a<5&&Array.isArray(q.w)&&q.w.length===5&&Array.isArray(q.st)&&typeof q.k==='string'&&typeof q.an==='string';}
let genBusy=false;
$('#genBtn').onclick=async()=>{
  if(!sampleFn||genBusy)return;genBusy=true;
  const lv=$('#gLv').value,c=$('#gCat').value,n=+$('#gN').value;
  $('#genBtn').disabled=true;$('#genMsg').textContent='Claude soruları yazıyor… (yarım dakika kadar sürebilir)';
  try{
    let v;
    try{v=await sampleFn.json(genPrompt(lv,c,n),{modelTier:'complex'});}
    catch(e){if(e&&(e.code==='not_granted'||e.code==='rate_limited'))throw e;const r=await sampleFn(genPrompt(lv,c,n),{modelTier:'complex'});const m=(r.text||'').match(/\{[\s\S]*\}/);v=m?JSON.parse(m[0]):null;}
    const arr=(v&&v.questions)||(Array.isArray(v)?v:[]);
    const ok=arr.filter(validQ).map((q,i)=>({...q,lv,c,gen:1,id:'g'+Date.now()+'_'+i,st:q.st.map(String),w:q.w.map(String)}));
    if(!ok.length)throw {message:'Geçerli soru gelmedi'};
    const g=gen();g.push(...ok);save();
    bLv=lv;bCat=c;bOrder=bPool().map(q=>q.id);bPos=bOrder.indexOf(ok[0].id);bAns=null;renderBChips();renderB();
    $('#genMsg').textContent=`${ok.length} yeni soru eklendi. Sorular bu tarayıcıda saklanır.`;
    window.scrollTo({top:$('#bBox').offsetTop-70});
  }catch(e){$('#genMsg').textContent=e&&e.code==='rate_limited'?'Şu an çok fazla istek var; biraz sonra tekrar dene.':(e&&e.code==='not_granted'?'İzin verilmedi. Tekrar denersen izin penceresi yeniden açılır.':'Soru üretilemedi: '+((e&&(e.message||e.code))||'bilinmeyen hata'));}
  finally{genBusy=false;$('#genBtn').disabled=false;}
};
$('#genClear').onclick=()=>{mem.genQ=[];save();bStart();$('#genMsg').textContent='Üretilen sorular silindi.';};

/* ---------- oyunlar ---------- */
const stripH=s=>String(s).replace(/[ً-ْٰـ]/g,'');
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;};
const isArOnly=s=>/[؀-ۿ]/.test(s)&&!/[A-Za-zğüşıöçĞÜŞİÖÇ…—]/.test(s);
const best=()=>st('gameBest',{});
function setBest(k,v,higher=true){const b=best();let r=false;if(b[k]==null||(higher?v>b[k]:v<b[k])){b[k]=v;save();r=true;}act(null);return r;}
let gTimer=null;function stopTimer(){if(gTimer){clearInterval(gTimer);gTimer=null;}}
const GAMES=[
 {id:'eslestir',n:'Eşleştirme',d:'6 Arapça kelimeyi Türkçe anlamlarıyla eşleştir. Hata yapmadan ve hızlı bitirmeye çalış.'},
 {id:'hizli',n:'Hızlı Doğru-Yanlış',d:'60 saniye: kelime ve anlam doğru eşleşmiş mi? Art arda doğrular puanını katlar.'},
 {id:'asmaca',n:'Kelime Avı',d:'Türkçe anlamdan Arapça kelimeyi harf harf bul. 6 hata hakkın var.'},
 {id:'cumle',n:'Cümle Kur',d:'Karışık kelimeleri doğru sıraya dizerek Arapça cümleyi kur.'}
];
let curGame=null;
function renderGameMenu(){
  stopTimer();curGame=null;const b=best();
  $('#gameBox').innerHTML=`<div class="grid">${GAMES.map(g=>`<div class="card"><h3>${g.n}</h3><p class="small muted" style="margin:0 0 10px">${g.d}</p><div class="row" style="justify-content:space-between"><span class="small muted">${b[g.id]!=null?({eslestir:'En iyi süre: ',hizli:'Rekor: ',asmaca:'Bulunan kelime: ',cumle:'Kurulan cümle: '})[g.id]+'<b>'+(g.id==='eslestir'?b[g.id]+' sn':b[g.id])+'</b>':''}</span><button class="btn small" data-g="${g.id}">Oyna</button></div></div>`).join('')}</div>`;
  $('#gameBox').querySelectorAll('[data-g]').forEach(x=>x.onclick=()=>startGame(x.dataset.g));
}
function gHead(title,extra=''){return `<div class="row" style="justify-content:space-between;margin-bottom:10px"><button class="btn ghost small" id="gBack">← Oyunlar</button><b>${title}</b><span id="gStat" class="small">${extra}</span></div>`;}
function bindBack(){$('#gBack').onclick=renderGameMenu;}
function startGame(id){stopTimer();curGame=id;({eslestir:gMatch,hizli:gTF,asmaca:gHang,cumle:gOrder})[id]();}
function gEnd(msg,again){$('#gArea').innerHTML=`<div class="card empty"><div class="stat">${msg}</div><div class="row" style="justify-content:center;margin-top:12px"><button class="btn" id="gAgain">Tekrar oyna</button></div></div>`;$('#gAgain').onclick=again;}
const gPool=()=>{const k=known();const un=V.filter(v=>!k[v.id]);return un.length>=8?un:V;};

/* 1. Eşleştirme */
function gMatch(){
  const set=shuffle(gPool()).slice(0,6);let sel=null,done=0,errs=0;const t0=Date.now();
  $('#gameBox').innerHTML=gHead('Eşleştirme','<span id="gT">0 sn</span>')+`<div id="gArea"><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div id="mL"></div><div id="mR"></div></div><p class="small muted" style="margin-top:8px">Hata: <b id="mE">0</b></p></div>`;bindBack();
  gTimer=setInterval(()=>{const e=$('#gT');if(e)e.textContent=Math.round((Date.now()-t0)/1000)+' sn';},500);
  const btn=(v,side)=>`<button class="opt" data-id="${v.id}" data-s="${side}" style="justify-content:center;min-height:54px;margin:0 0 8px">${side==='L'?`<span class="ar" style="font-size:1.15rem">${esc(v[1])}</span>`:`<span class="small">${esc(v[2])}</span>`}</button>`;
  $('#mL').innerHTML=shuffle(set).map(v=>btn(v,'L')).join('');$('#mR').innerHTML=shuffle(set).map(v=>btn(v,'R')).join('');
  $('#gArea').querySelectorAll('.opt').forEach(b=>b.onclick=()=>{
    if(b.disabled)return;
    if(!sel||sel.dataset.s===b.dataset.s){if(sel)sel.style.outline='';sel=b;b.style.outline='2px solid var(--accent)';return;}
    if(sel.dataset.id===b.dataset.id){[sel,b].forEach(x=>{x.disabled=true;x.classList.add('right');x.style.outline='';});done++;sel=null;
      if(done===6){stopTimer();const s=Math.round((Date.now()-t0)/1000)+errs*5;const nb=setBest('eslestir',s,false);setTimeout(()=>gEnd(`${s} sn${nb?' · yeni rekor!':''}`,gMatch),400);$('#gArea').insertAdjacentHTML('beforeend',`<p class="small muted">Süre + her hata için 5 sn ceza.</p>`);}}
    else{errs++;$('#mE').textContent=errs;const a=sel;[a,b].forEach(x=>x.classList.add('wrong'));setTimeout(()=>{[a,b].forEach(x=>{x.classList.remove('wrong');x.style.outline='';});},450);sel=null;}
  });
}

/* 2. Hızlı doğru-yanlış */
function gTF(){
  let score=0,combo=0,left=60,cur=null,truth=false,count=0;const pool=gPool();
  $('#gameBox').innerHTML=gHead('Hızlı Doğru-Yanlış','<span id="gT">60</span> sn · <b id="gS">0</b> puan')+`<div id="gArea"><div class="card flash" style="cursor:default"><div class="ar" id="tfA"></div><div id="tfB" style="margin-top:8px;font-size:1.1rem"></div><div class="small muted" id="tfC" style="margin-top:6px"></div></div><div class="row" style="justify-content:center"><button class="btn bad" id="tfN" style="min-width:120px">✗ Yanlış</button><button class="btn" id="tfY" style="min-width:120px">✓ Doğru</button></div></div>`;bindBack();
  function next(){cur=pool[Math.random()*pool.length|0];truth=Math.random()<.5;let m=cur;if(!truth){do{m=pool[Math.random()*pool.length|0];}while(m===cur||m[2]===cur[2]);}$('#tfA').textContent=cur[1];$('#tfB').textContent=m[2];count++;}
  function ans(y){if(!cur)return;const ok=y===truth;if(ok){combo++;score+=10*Math.min(1+Math.floor(combo/3),4);}else{combo=0;}
    $('#tfC').innerHTML=ok?`<span style="color:var(--ok)">Doğru! ${combo>=3?'Kombo x'+Math.min(1+Math.floor(combo/3),4):''}</span>`:`<span style="color:var(--bad)">Yanlış: ${esc(cur[1])} = ${esc(cur[2])}</span>`;$('#gS').textContent=score;next();}
  $('#tfY').onclick=()=>ans(true);$('#tfN').onclick=()=>ans(false);next();
  gTimer=setInterval(()=>{left--;const e=$('#gT');if(e)e.textContent=left;if(left<=0){stopTimer();const nb=setBest('hizli',score);gEnd(`${score} puan${nb?' · yeni rekor!':''}`,gTF);}},1000);
}

/* 3. Kelime avı (adam asmaca) */
const AR_KEYS='ا أ إ آ ء ؤ ئ ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه و ي ى ة'.split(' ');
function gHang(){
  const cand=V.filter(v=>v[0]!=='rabit'&&!/[\s\/…]/.test(stripH(v[1])));
  const v=cand[Math.random()*cand.length|0];const word=[...stripH(v[1])];const got=new Set();let miss=0;let won=st('gameWins',{});
  $('#gameBox').innerHTML=gHead('Kelime Avı','Hata: <b id="hM">0</b>/6')+`<div id="gArea"><div class="card" style="text-align:center"><div class="small muted">Anlamı</div><div style="font-size:1.15rem;font-weight:600;margin:4px 0 12px">${esc(v[2])}</div><div id="hW" class="ar" style="font-size:2rem;letter-spacing:6px;direction:rtl"></div><div class="bar" style="margin-top:12px"><i id="hBar" style="width:0%;background:var(--bad)"></i></div></div><div id="hK" style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px;direction:rtl"></div></div>`;bindBack();
  const draw=()=>{$('#hW').textContent=word.map(c=>got.has(c)?c:'_').join(' ');};
  $('#hK').innerHTML=AR_KEYS.map(k=>`<button class="opt ar" data-k="${k}" style="justify-content:center;margin:0;padding:6px 0;font-size:1.3rem">${k}</button>`).join('');
  $('#hK').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;b.disabled=true;
    if(word.includes(k)){got.add(k);b.classList.add('right');draw();if(word.every(c=>got.has(c))){const w=(best().asmaca||0)+1;const b2=best();b2.asmaca=w;save();setTimeout(()=>gEnd(`Buldun: ${v[1]}`,gHang),500);}}
    else{miss++;b.classList.add('wrong');$('#hM').textContent=miss;$('#hBar').style.width=(miss/6*100)+'%';if(miss>=6){$('#hW').textContent=word.join(' ');setTimeout(()=>gEnd(`Kelime: ${v[1]}`,gHang),900);}}});
  draw();
}

/* 4. Cümle kur */
function gOrder(){
  const pool=[...V.map(v=>v[3]),...G.flatMap(g=>g.ex)].filter(s=>isArOnly(s)).map(s=>s.replace(/[.،؟!]$/,'').trim()).filter(s=>{const n=s.split(/\s+/).length;return n>=3&&n<=8;});
  const s=pool[Math.random()*pool.length|0];const words=s.split(/\s+/);let mix=shuffle(words.map((w,i)=>({w,i})));if(words.length>1)while(mix.every((x,i)=>x.i===i))mix=shuffle(mix);
  let picked=[];let score=st('gameBest',{}).cumle||0;
  $('#gameBox').innerHTML=gHead('Cümle Kur',`Toplam: <b id="cS">${score}</b>`)+`<div id="gArea"><div class="card"><div class="small muted">Kelimelere sırayla dokun (sağdan sola).</div><div id="cOut" class="ar" style="min-height:58px;border-bottom:2px dashed var(--line);margin:8px 0 12px;font-size:1.4rem"></div><div id="cIn" class="row" style="direction:rtl;gap:6px"></div><div class="row" style="margin-top:12px"><button class="btn ghost small" id="cUndo">Geri al</button><button class="btn" id="cCheck">Kontrol et</button></div><div id="cMsg" style="margin-top:8px"></div></div></div>`;bindBack();
  const draw=()=>{$('#cOut').textContent=picked.map(x=>x.w).join(' ');$('#cIn').innerHTML=mix.map((x,k)=>picked.includes(x)?'':`<button class="chip ar" data-k="${k}" style="font-size:1.2rem;padding:6px 14px">${esc(x.w)}</button>`).join('');$('#cIn').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{picked.push(mix[+b.dataset.k]);draw();});};
  $('#cUndo').onclick=()=>{picked.pop();draw();};
  $('#cCheck').onclick=()=>{if(picked.length<words.length){$('#cMsg').innerHTML='<span class="small muted">Önce bütün kelimeleri yerleştir.</span>';return;}
    const ok=picked.map(x=>x.w).join(' ')===words.join(' ');
    if(ok){const b=best();b.cumle=(b.cumle||0)+1;save();}
    $('#cMsg').innerHTML=(ok?'<div class="explain"><b>Doğru!</b></div>':`<div class="explain"><b>Olmadı.</b> Doğrusu: <span class="ar">${esc(s)}</span></div>`)+'<div style="margin-top:8px;text-align:end"><button class="btn" id="cNext">Sonraki cümle</button></div>';$('#cNext').onclick=gOrder;$('#cCheck').disabled=true;};
  draw();
}

/* ---------- Kalıp Avcısı (kaynak: Enes Özdemir, ÖSYM Arapça YDS 2018–2025 sıklık dosyası) ---------- */
const KD=window.YDS_DATA.KD;
const KW=window.YDS_DATA.KW;
const KWK={kel:KW.kel.map(r=>({n:r[0],ar:r[1],tr:r[2],tur:r[3],s:r[4],t:r[5],k:r[6],id:'k'+r[0]})),fi:KW.fi.map(r=>({n:r[0],ar:r[1],tr:r[2],s:r[3],t:r[4],k:r[5],id:'f'+r[0]}))};
const arWrap=t=>esc(t).replace(/([\u0600-\u06FF][\u0600-\u06FF ـ\/+:]*[\u0600-\u06FF]|[\u0600-\u06FF])/g,'<span class="ar" dir="rtl" style="font-size:1.05em">$1</span>');
const shortTr=t=>t.replace(/\(.*?\)/g,'').split(';')[0].replace(/\s+/g,' ').trim()||t;
let kwSet='kel',kwF='top',kwQ='';
const KPREPS=['إلى','على','من','في','عن','بـ','لـ','مع'];
const kKnown=()=>st('kalipKnown',{});
const wpick=(arr,wf)=>{const w=arr.map(wf);let r=Math.random()*w.reduce((a,b)=>a+b,0);for(let i=0;i<arr.length;i++){r-=w[i];if(r<=0)return arr[i];}return arr[arr.length-1];};
const multiMap=(()=>{const g={};KD.fiil.forEach(x=>{(g[x.m]=g[x.m]||[]).push(x);});const o={};Object.values(g).forEach(L=>{if(new Set(L.map(y=>y.p)).size>1)L.forEach(y=>o[y.n]=L);});return o;})();
let kTab='liste',kFilter='top',kQ='',kSort='k',kType='edat',kTag='all',kTimer=null,kMode='fiil',kRound=null;
function kStop(){if(kTimer){clearInterval(kTimer);kTimer=null;}}
function renderKalip(){
  kStop();
  chipRow($('#kTabs'),[['liste','Fiil + harf-i cer'],['refleks','Refleks antrenmanı'],['siklik','Edat ve bağlaç sıklığı'],['kelime','Sık kelime ve fiil']],kTab,c=>{kTab=c;renderKalip();});
  $('#kListe').style.display=kTab==='liste'?'':'none';$('#kRef').style.display=kTab==='refleks'?'':'none';$('#kSik').style.display=kTab==='siklik'?'':'none';$('#kKel').style.display=kTab==='kelime'?'':'none';
  if(kTab==='liste')renderKList();else if(kTab==='refleks')renderKRefMenu();else if(kTab==='kelime')renderKWords();else renderKSik();
}
/* 1. Fiil + harf-i cer listesi */
function renderKList(){
  const kk=kKnown();
  const filters=[['top','Öncelik: ilk 20'],['all','Hepsi (93)'],['multi','Çift kalıplı (tuzak)'],...KPREPS.map(p=>['p:'+p,p])];
  chipRow($('#kFilters'),filters,kFilter,c=>{kFilter=c;renderKList();});
  let L=KD.fiil.filter(x=>kFilter==='all'||(kFilter==='top'&&x.n<=20)||(kFilter==='multi'&&multiMap[x.n])||(kFilter.startsWith('p:')&&x.p===kFilter.slice(2)));
  const q=kQ.trim().toLowerCase();if(q)L=L.filter(x=>(x.v+' '+x.p+' '+x.m+' '+x.tr).toLowerCase().includes(q));
  const n=KD.fiil.filter(x=>kk[x.n]).length;
  $('#kProg').innerHTML=`<div class="row" style="justify-content:space-between"><span class="small">Bildiğin: <b>${n}</b> / ${KD.fiil.length}</span><span class="small muted">%${Math.round(n/KD.fiil.length*100)}</span></div><div class="bar" style="margin-top:6px"><i style="width:${n/KD.fiil.length*100}%"></i></div>`;
  $('#kItems').innerHTML=L.length?L.map(x=>`<div class="vocab"><div><div class="tr">${esc(x.tr)}</div><div class="small muted">${x.s}/15 sınav · metinde ${x.t}${multiMap[x.n]?' · <span class="pill gold">çift kalıplı</span>':''}</div><button class="mark ${kk[x.n]?'known':''}" data-k="${x.n}" style="margin-top:4px">${kk[x.n]?'✓ Biliyorum':'Biliyorum'}</button></div><div style="text-align:right;flex:0 0 auto"><div class="ar" style="font-size:1.5rem">${esc(x.v+' '+x.p)}</div><div class="ar small muted" style="font-size:1rem">${esc(x.m)}</div></div></div>`).join(''):'<div class="empty">Sonuç yok.</div>';
  $('#kItems').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const m=kKnown();const i=b.dataset.k;if(m[i])delete m[i];else m[i]=true;save();renderKList();});
  kFlashSync('k',L);
}
/* 1b. Sık kelime ve fiil listesi */
function renderKWords(){
  const kk=st('kwKnown',{});const L0=KWK[kwSet];
  chipRow($('#kwSet'),[['kel','Kelimeler (367)'],['fi','Fiiller (214)']],kwSet,c=>{kwSet=c;kwF='top';renderKWords();});
  chipRow($('#kwFil'),[['top','İlk 50'],['all','Hepsi'],['sikta','Şıkta çıkanlar'],['unk','Bilmediklerim']],kwF,c=>{kwF=c;renderKWords();});
  let L=L0.filter(x=>kwF==='all'||(kwF==='top'&&x.n<=50)||(kwF==='sikta'&&x.k>=2)||(kwF==='unk'&&!kk[x.id]));
  if(kwF==='sikta')L=[...L].sort((a,b)=>b.k-a.k||a.n-b.n);
  const q=kwQ.trim();if(q)L=L0.filter(x=>(x.ar+' '+x.tr).includes(q)||(x.ar+' '+x.tr).toLowerCase().includes(q.toLowerCase()));
  const n=L0.filter(x=>kk[x.id]).length;
  $('#kwProg').innerHTML=`<div class="row" style="justify-content:space-between"><span class="small">Bildiğin: <b>${n}</b> / ${L0.length}</span><span class="small muted">%${Math.round(n/L0.length*100)}</span></div><div class="bar" style="margin-top:6px"><i style="width:${n/L0.length*100}%"></i></div>`;
  $('#kwItems').innerHTML=L.length?L.map(x=>`<div class="vocab"><div style="flex:1 1 auto;min-width:0"><div class="tr">${arWrap(x.tr)}</div><div class="small muted">${x.tur?esc(x.tur)+' · ':''}${x.s}/15 sınav · metinde ${x.t}${x.k?' · <b style="color:var(--gold)">şıkta '+x.k+'</b>':''}</div><button class="mark ${kk[x.id]?'known':''}" data-w="${x.id}" style="margin-top:4px">${kk[x.id]?'✓ Biliyorum':'Biliyorum'}</button></div><div class="ar" style="font-size:1.5rem;text-align:right;flex:0 0 auto;max-width:46%">${esc(x.ar)}</div></div>`).join(''):'<div class="empty">Sonuç yok.</div>';
  $('#kwItems').querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{const m=st('kwKnown',{});const i=b.dataset.w;if(m[i])delete m[i];else m[i]=true;save();renderKWords();});
  kFlashSync('kw',L);
}
/* 2. Refleks antrenmanı */
function renderKRefMenu(){
  kStop();
  const b=st('kalipBest',{});
  $('#kRefBox').innerHTML=`<div class="grid"><div class="card"><h3>Fiil → harf-i cer</h3><p class="small muted" style="margin:0 0 10px">Fiili gör, doğru harf-i ceri 6 saniyede seç. 10 soru. Sınavda en çok çıkan kalıplar daha sık gelir.</p><div class="row" style="justify-content:space-between"><span class="small muted">${b.fiil!=null?'Rekor: <b>'+b.fiil+'</b>':''}</span><button class="btn small" data-m="fiil">Başla</button></div></div><div class="card"><h3>Bağlaç → anlam</h3><p class="small muted" style="margin:0 0 10px">Bağlacı gör, anlamını 6 saniyede seç. Sınavda şıkta sık çıkan bağlaçlar öne gelir.</p><div class="row" style="justify-content:space-between"><span class="small muted">${b.bag!=null?'Rekor: <b>'+b.bag+'</b>':''}</span><button class="btn small" data-m="bag">Başla</button></div></div><div class="card"><h3>Sık kelime → anlam</h3><p class="small muted" style="margin:0 0 10px">ÖSYM'nin en çok kullandığı 367 kelime. Bilmediklerin öne gelir.</p><div class="row" style="justify-content:space-between"><span class="small muted">${b.kel!=null?'Rekor: <b>'+b.kel+'</b>':''}</span><button class="btn small" data-m="kel">Başla</button></div></div><div class="card"><h3>Sık fiil → anlam</h3><p class="small muted" style="margin:0 0 10px">En çok kullanılan 214 fiil (mazi – muzari).</p><div class="row" style="justify-content:space-between"><span class="small muted">${b.fi!=null?'Rekor: <b>'+b.fi+'</b>':''}</span><button class="btn small" data-m="fi">Başla</button></div></div></div>`;
  $('#kRefBox').querySelectorAll('[data-m]').forEach(x=>x.onclick=()=>startKRound(x.dataset.m));
}
function kPool(mode){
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
  kStop();const R=kRound;
  if(R.i>=R.qs.length){
    const b=st('kalipBest',{});const nb=b[kMode]==null||R.score>b[kMode];if(nb){b[kMode]=R.score;save();}
    $('#kRefBox').innerHTML=`<div class="card empty"><div class="stat">${R.ok} / ${R.qs.length} doğru · ${R.score} puan</div>${nb?'<div>Yeni rekor!</div>':''}<div class="row" style="justify-content:center;margin-top:12px"><button class="btn" id="kAgain">Tekrar</button><button class="btn ghost" id="kMenu">Menü</button></div></div>`;
    $('#kAgain').onclick=()=>startKRound(kMode);$('#kMenu').onclick=renderKRefMenu;return;}
  const x=R.qs[R.i];R.ans=null;R.left=6;
  let opts,correct,stem;
  if(kMode==='fiil'){
    const same=multiMap[x.n]?multiMap[x.n].map(y=>y.p):[x.p];correct=[...new Set(same)];
    const dis=shuffle(KPREPS.filter(p=>!correct.includes(p))).slice(0,5-correct.length);opts=shuffle([...correct,...dis]);
    stem=`<div class="ar" style="font-size:2.2rem">${esc(x.v)} ____</div><div class="ar muted" style="font-size:1.1rem">${esc(x.m)}</div>`;
  }else if(kMode==='kel'||kMode==='fi'){
    const ans=shortTr(x.tr);correct=[ans];
    const dis=shuffle(KWK[kMode].filter(y=>shortTr(y.tr)!==ans)).map(y=>shortTr(y.tr)).filter((v,i,a)=>a.indexOf(v)===i&&v.length<40).slice(0,3);
    opts=shuffle([ans,...dis]);stem=`<div class="ar" style="font-size:2.2rem">${esc(x.ar)}</div>`;
  }else{
    const dis=shuffle(KD.bag.filter(y=>y.tr!==x.tr)).filter((y,i,a)=>a.findIndex(z=>z.tr===y.tr)===i).slice(0,3).map(y=>y.tr);
    correct=[x.tr];opts=shuffle([x.tr,...dis]);
    stem=`<div class="ar" style="font-size:2.2rem">${esc(x.ar)}</div>`;
  }
  R.cur={x,opts,correct};
  $('#kRefBox').innerHTML=`<div class="row" style="justify-content:space-between;margin-bottom:8px"><button class="btn ghost small" id="kBack">← Menü</button><span class="small">Soru ${R.i+1}/${R.qs.length} · <b>${R.score}</b> puan${R.combo>=3?' · seri x'+R.combo:''}</span></div><div class="card" style="text-align:center"><div class="bar" style="margin-bottom:12px"><i id="kBar" style="width:100%;background:var(--gold);transition:width 1s linear"></i></div>${stem}<div id="kOpts" style="margin-top:14px;display:grid;grid-template-columns:${kMode==='fiil'?'repeat(auto-fit,minmax(70px,1fr))':'1fr'};gap:8px">${opts.map(o=>`<button class="opt" data-o="${esc(o)}" style="justify-content:center;margin:0;${kMode==='fiil'?'':'text-align:center'}"><span class="${kMode==='fiil'?'ar':''}" style="${kMode==='fiil'?'font-size:1.6rem':''}">${esc(o)}</span></button>`).join('')}</div><div id="kFb" style="margin-top:12px;text-align:start"></div></div>`;
  $('#kBack').onclick=renderKRefMenu;
  $('#kOpts').querySelectorAll('.opt').forEach(b=>b.onclick=()=>kAnswer(b.dataset.o));
  requestAnimationFrame(()=>{const bar=$('#kBar');if(bar)bar.style.width='0%';});
  kTimer=setInterval(()=>{R.left--;if(R.left<=0)kAnswer(null);},1000);
}
function kAnswer(o){
  const R=kRound;if(R.ans!==null&&R.ans!==undefined)return;R.ans=o===null?'__timeout':o;kStop();
  const {x,correct}=R.cur;const ok=o!==null&&correct.includes(o);act(ok);
  if(ok){R.ok++;R.combo++;R.score+=10+Math.max(0,R.left)*2+Math.min(R.combo-1,5);}else R.combo=0;
  document.querySelectorAll('#kOpts .opt').forEach(b=>{b.disabled=true;const v=b.dataset.o;if(correct.includes(v))b.classList.add('right');else if(v===o)b.classList.add('wrong');});
  let info;
  if(kMode==='fiil'){const L=multiMap[x.n]||[x];info=L.map(y=>`<div><span class="ar" style="font-size:1.2rem">${esc(y.v+' '+y.p)}</span> <span class="small">${esc(y.tr)}</span> <span class="small muted">· ${y.s}/15 sınav</span></div>`).join('')+(multiMap[x.n]?'<div class="small" style="margin-top:4px"><b>Çift kalıplı fiil:</b> ikisi de ÖSYM metinlerinde geçiyor; şıklarda ikisi birden varsa anlama ve cümleye bak.</div>':'');}
  else if(kMode==='kel'||kMode==='fi')info=`<div class="small">${arWrap(x.tr)} · ${x.s}/15 sınav · metinde ${x.t}</div>`;
  else info=`<div class="small">${esc(x.tr)} · <span class="pill">${esc(x.tur)}</span> · ${x.s}/15 sınav · şıkta ${x.k}</div>`;
  $('#kFb').innerHTML=`<div class="explain"><b>${ok?'Doğru':(o===null?'Süre doldu':'Yanlış')}.</b> ${info}</div><div style="margin-top:8px;text-align:end"><button class="btn" id="kNext">${R.i+1>=R.qs.length?'Bitir':'Sonraki'}</button></div>`;
  if(!ok){const w=st('wrongs',[]);const qid='k'+kMode+x.n;const isW=kMode==='kel'||kMode==='fi';if(!w.some(z=>z.qid===qid))w.unshift({qid,type:'dilb',src:'Kalıp Avcısı',text:kMode==='fiil'?x.v+' ____':x.ar,note:kMode==='fiil'?'Doğru: '+(multiMap[x.n]||[x]).map(y=>y.v+' '+y.p+' ('+y.tr+')').join(' / '):'Anlamı: '+x.tr+(x.tur?' ('+x.tur+')':''),date:new Date().toISOString().slice(0,10)});save();}
  $('#kNext').onclick=()=>{R.i++;nextKQ();};
}
/* 3. Edat ve bağlaç sıklığı */
const tagsOf=x=>[...new Set(x.tur.split('/').map(s=>s.replace(/\(.*?\)/g,'').trim()).filter(Boolean))];
function renderKSik(){
  chipRow($('#kSikType'),[['edat','Edatlar (95)'],['bag','Bağlaçlar (42)']],kType,c=>{kType=c;kTag='all';renderKSik();});
  const L0=KD[kType];const tc={};L0.forEach(x=>tagsOf(x).forEach(t=>tc[t]=(tc[t]||0)+1));
  const tags=Object.entries(tc).filter(([,n])=>n>=2).sort((a,b)=>b[1]-a[1]);
  chipRow($('#kSikTag'),[['all','Hepsi'],...tags.map(([t,n])=>[t,t+' ('+n+')'])],kTag,c=>{kTag=c;renderKSik();});
  chipRow($('#kSikSort'),[['k','Şıkta çıkan'],['s','Kaç sınavda'],['t','Metinde toplam']],kSort,c=>{kSort=c;renderKSik();});
  const top=[...L0].sort((a,b)=>b.k-a.k).slice(0,8);
  $('#kTop').innerHTML=`<div class="small muted" style="margin-bottom:6px">Şıklarda en çok sorulan ${kType==='edat'?'edatlar':'bağlaçlar'}:</div><div class="row" style="gap:6px">${top.map(x=>`<span class="pill gold" style="font-size:.95rem"><span class="ar" style="font-size:1.1rem">${esc(x.ar)}</span> · ${x.k}</span>`).join('')}</div>`;
  const L=L0.filter(x=>kTag==='all'||tagsOf(x).includes(kTag)).sort((a,b)=>b[kSort]-a[kSort]||b.t-a.t);
  const mx=Math.max(...L.map(x=>x[kSort]),1);
  $('#kSikList').innerHTML=L.map(x=>`<div class="vocab"><div style="flex:1 1 auto"><div class="tr">${esc(x.tr)}</div><div class="small muted"><span class="pill">${esc(x.tur)}</span> ${x.s}/15 sınav · metinde ${x.t} · <b style="color:${x.k>=10?'var(--gold)':'inherit'}">şıkta ${x.k}</b></div><div class="bar" style="margin-top:6px;height:5px"><i style="width:${x[kSort]/mx*100}%;background:${kSort==='k'?'var(--gold)':'var(--accent)'}"></i></div></div><div class="ar" style="font-size:1.4rem;text-align:right;flex:0 0 auto;max-width:48%">${esc(x.ar)}</div></div>`).join('');
}

/* 1c. Kalıp Avcısı kart modu (fiil + harf-i cer ve sık kelime/fiil listeleri) */
const KF={
  k:{on:false,list:'#kItems',box:'#kFlash',btn:'#kMode',
     known:()=>kKnown(),id:x=>x.n,
     front:x=>`<div class="ar">${esc(x.v)} <span style="color:var(--gold)">… ؟</span></div><div class="small muted" style="margin-top:4px">Hangi harf-i cer?</div>`,
     back:x=>`<div class="ar" style="font-size:1.6rem;color:var(--accent)">${esc(x.v+' '+x.p)}</div><b style="color:var(--ink)">${esc(x.tr)}</b><br><span class="small">Mâzi: <bdi class="ar" dir="rtl" style="font-size:1rem">${esc(x.m)}</bdi> · ${x.s}/15 sınav${multiMap[x.n]?' · <span class="pill gold">çift kalıplı</span>':''}</span>`,
     after:()=>renderKList()},
  kw:{on:false,list:'#kwItems',box:'#kwFlash',btn:'#kwMode',
     known:()=>st('kwKnown',{}),id:x=>x.id,
     front:x=>`<div class="ar">${esc(x.ar)}</div>`,
     back:x=>`<b style="color:var(--ink)">${arWrap(x.tr)}</b><br><span class="small">${x.tur?esc(x.tur)+' · ':''}${x.s}/15 sınav${x.k?' · şıkta '+x.k:''}</span>`,
     after:()=>renderKWords()}
};
const kfState={};
function kFlashSync(key,L){
  const c=KF[key];
  $(c.list).style.display=c.on?'none':'';$(c.box).style.display=c.on?'':'none';
  $(c.btn).textContent=c.on?'Liste moduna geç':'Kart moduna geç';
  if(!c.on)return;
  const kk=c.known();
  kfState[key]={q:shuffle(L.filter(x=>!kk[c.id(x)])),i:0,show:false};
  kFlashDraw(key);
}
function kFlashDraw(key){
  const c=KF[key],S=kfState[key],box=$(c.box);
  if(!S.q.length||S.i>=S.q.length){box.innerHTML=`<div class="card flash"><div class="empty">Bu gruptaki tüm kartları bitirdin. 🎉<br><span class="small">Başka bir filtre seç ya da liste moduna dönüp işaretleri değiştir.</span></div></div>`;return;}
  const x=S.q[S.i];
  box.innerHTML=`<div class="card flash" data-flip="1"><div class="small muted">${S.i+1} / ${S.q.length}</div>${x?c.front(x):''}${S.show?`<div class="back">${c.back(x)}</div>`:'<div class="back small">Cevabı görmek için dokun</div>'}</div><div class="row" style="justify-content:center"><button class="btn bad" data-a="again">Tekrar et</button><button class="btn" data-a="know">Biliyorum</button></div>`;
  box.querySelector('[data-flip]').onclick=()=>{S.show=!S.show;kFlashDraw(key);};
  box.querySelector('[data-a="again"]').onclick=()=>{S.q.push(x);S.i++;S.show=false;kFlashDraw(key);};
  box.querySelector('[data-a="know"]').onclick=()=>{const m=c.known();m[c.id(x)]=true;save();S.i++;S.show=false;kFlashProg(key);kFlashDraw(key);};
}
function kFlashProg(key){
  if(key==='k'){const kk=kKnown(),n=KD.fiil.filter(x=>kk[x.n]).length,t=KD.fiil.length;$('#kProg').innerHTML=`<div class="row" style="justify-content:space-between"><span class="small">Bildiğin: <b>${n}</b> / ${t}</span><span class="small muted">%${Math.round(n/t*100)}</span></div><div class="bar" style="margin-top:6px"><i style="width:${n/t*100}%"></i></div>`;}
  else{const kk=st('kwKnown',{}),L0=KWK[kwSet],n=L0.filter(x=>kk[x.id]).length,t=L0.length;$('#kwProg').innerHTML=`<div class="row" style="justify-content:space-between"><span class="small">Bildiğin: <b>${n}</b> / ${t}</span><span class="small muted">%${Math.round(n/t*100)}</span></div><div class="bar" style="margin-top:6px"><i style="width:${n/t*100}%"></i></div>`;}
}
$('#kMode').onclick=()=>{KF.k.on=!KF.k.on;renderKList();};
$('#kwMode').onclick=()=>{KF.kw.on=!KF.kw.on;renderKWords();};
$('#kSearch').oninput=e=>{kQ=e.target.value;renderKList();};
$('#kwSearch').oninput=e=>{kwQ=e.target.value;renderKWords();};

/* ---------- yönlendirme ---------- */
const VIEWS=['ana','sozluk','okuma','sinav','kelime','dilbilgisi','strateji','kalip','banka','alistirma','oyunlar','yanlis','takip','gizlilik'];
function route(){
  const h=(location.hash||'').slice(1);const v=VIEWS.includes(h)?h:'ana';
  VIEWS.forEach(x=>$('#v-'+x).classList.toggle('on',x===v));
  document.querySelectorAll('#tabs a').forEach(a=>a.classList.toggle('on',a.dataset.v===v));
  document.body.dataset.view=v;
  const main=['ana','kelime','banka','oyunlar','takip'];
  document.querySelectorAll('#bnav a').forEach(a=>a.classList.toggle('on',a.dataset.v===v));
  const mb=$('#moreBtn');if(mb)mb.classList.toggle('on',!main.includes(v));
  if(v==='ana')renderHome();
  try{const hk=window.YDS&&window.YDS.hooks&&window.YDS.hooks[v];if(hk)hk();}catch(e){console.error(e);}
  if(v==='yanlis')renderWrongs();if(v==='kalip')renderKalip();if(v!=='kalip')kStop();if(v==='oyunlar'&&!curGame)renderGameMenu();if(v!=='oyunlar'){stopTimer();curGame=null;}if(v==='takip'){renderStats();renderPlan();renderExams();}
  const a=document.querySelector(`#tabs a[data-v="${v}"]`);if(a&&a.scrollIntoView)a.scrollIntoView({block:'nearest',inline:'center'});
}
window.addEventListener('hashchange',()=>{route();window.scrollTo(0,0);});
/* ---------- ana sayfa ve alt gezinme ---------- */
const ICO={
  soru:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01"/>',
  kalip:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>',
  kelime:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5M9 7h6"/>',
  oyun:'<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 10v5M4.5 12.5h5M16 11.5h.01M18.5 13.5h.01"/>',
  yanlis:'<path d="M5 4h11l3 3v13H5zM9 12h6M9 16h4"/>',
  takip:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'
};
const ico=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg>`;
function buzz(kind){
  try{const H=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.Haptics;
    if(H){H.impact({style:kind==='bad'?'MEDIUM':'LIGHT'});return;}
    if(navigator.vibrate)navigator.vibrate(kind==='bad'?30:12);}catch(e){}
}
function renderHome(){
  const el=$('#homeBox');if(!el)return;
  const goal=st('goal',20);const si=streakInfo();const n=si.todayN;
  const pct=Math.min(100,Math.round(n/goal*100));
  const due=srsDue();const w=weakCat();const arr=lvStats();
  const got=Object.keys(mem.badges||{}).length;
  const wr=(st('wrongs',[])||[]).length;
  const nextLv=arr.find((s,i)=>lvUnlocked(arr,i)&&s.pct<1);
  const tile=(href,k,t,d)=>`<a class="tile" href="${href}">${ico(k)}<b>${t}</b><small>${d}</small></a>`;
  el.innerHTML=`
  <div class="stat3">
    <div class="stat"><b>${si.cur}</b><span>gün seri</span></div>
    <div class="stat"><b>${n}<i>/${goal}</i></b><span>bugünkü soru</span></div>
    <div class="stat"><b>${got}<i>/${BADGES.length}</i></b><span>rozet</span></div>
  </div>
  <div class="card today">
    <div class="row" style="justify-content:space-between;align-items:baseline"><h3 role="heading" aria-level="2" style="margin:0">Bugün</h3><span class="small muted">${n>=goal?'Hedef tamam':`${goal-n} soru kaldı`}</span></div>
    <div class="gbar"><i style="width:${pct}%"></i></div>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:12px">
      ${nextLv?`<button class="btn" id="hGo">${nextLv.k} seviyesinde devam et</button>`:`<button class="btn" id="hGo">Soru çözmeye başla</button>`}
      ${due.length?`<button class="btn ghost" id="hSrs">Tekrar: ${due.length} soru</button>`:''}
      ${w?`<button class="btn ghost" id="hWeak">Zayıf konu: ${esc(BT[w.k]||w.k)}</button>`:''}
    </div>
  </div>
  <div class="card">
    <div class="row" style="justify-content:space-between;align-items:baseline"><h3 role="heading" aria-level="2" style="margin:0">Seviye yolu</h3><a class="small" href="#banka">Tümü</a></div>
    <div class="mpath">${arr.map((s,i)=>`<div class="mp ${lvUnlocked(arr,i)?'':'lock'} ${s.n&&s.pct>=1?'done':''}"><span>${s.k}</span><i style="--p:${Math.round(s.pct*100)}%"></i><small>${s.ok}/${s.n}</small></div>`).join('')}</div>
  </div>
  <div class="tiles">
    ${tile('#banka','soru','Soru bankası','A1–C1, açıklamalı')}
    ${tile('#kalip','kalip','Kalıp Avcısı','Fiil, edat, bağlaç')}
    ${tile('#kelime','kelime','Kelime','Kartlar ve oyunlar')}
    ${tile('#oyunlar','oyun','Oyunlar','Hızlı tekrar')}
    ${tile('#yanlis','yanlis','Yanlış defteri',wr?wr+' kayıt':'Boş')}
    ${tile('#takip','takip','Plan & takip','Deneme, plan, rozet')}
  </div>
  ${(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform())?'':`<a class="card apkcard" href="https://github.com/tumerkancimen/yds-yokdil-arapca/releases/latest/download/aibic-yds-arapca.apk" rel="noopener"><span class="apkic"><svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v10m0 0-4-4m4 4 4-4M5 19h14"/></svg></span><span><b>Android uygulamasını indir</b><small>APK · Aibic YDS Arapça · çevrimdışı çalışır</small></span></a>`}`;
  const go=(fn)=>{fn();location.hash='#banka';};
  const g=$('#hGo');if(g)g.onclick=()=>go(()=>{if(nextLv)bLv=nextLv.k;else bLv='all';bCat='all';bStart();});
  const s2=$('#hSrs');if(s2)s2.onclick=()=>go(()=>{bLv='all';bCat='all';bOrder=srsDue();bPos=0;bAns=null;renderBChips();renderB();});
  const w2=$('#hWeak');if(w2)w2.onclick=()=>go(()=>{bLv='all';bCat=w.k;bStart();});
}
(function(){
  const sheet=$('#moreSheet'),btn=$('#moreBtn');if(!sheet||!btn)return;
  const open=()=>{sheet.hidden=false;requestAnimationFrame(()=>sheet.classList.add('on'));};
  const close=()=>{sheet.classList.remove('on');setTimeout(()=>{sheet.hidden=true;},180);};
  btn.onclick=open;
  sheet.addEventListener('click',e=>{if(e.target.closest('[data-close]')||e.target.closest('a'))close();});
  document.querySelectorAll('#bnav a').forEach(a=>a.addEventListener('click',()=>buzz()));
  window.addEventListener('hashchange',close);
  window.ydsCloseSheet=()=>{if(!sheet.hidden){close();return true;}return false;};
})();
function renderAll(){renderCountdown();renderSources();renderVCats();renderVocab();startQ();bStart();renderWrongs();renderPlan();renderExams();renderStats();route();}
/* ---------- seri ve rozetler ---------- */
const pad2=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate());
const today=()=>ymd(new Date());
const addDays=(s,n)=>{const p=s.split('-').map(Number);return ymd(new Date(p[0],p[1]-1,p[2]+n));};
const arNum=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const actAll=()=>st('act',{});
const dayOn=d=>!!d&&((d.n||0)>0||(d.x||0)>0);
function act(ok){
  const a=actAll();const t=today();const d=a[t]||(a[t]={n:0,c:0,w:0});
  if(ok===true){d.n=(d.n||0)+1;d.c=(d.c||0)+1;}
  else if(ok===false){d.n=(d.n||0)+1;d.w=(d.w||0)+1;}
  else d.x=(d.x||0)+1;
  save();checkBadges();lbQueue();
}
function streakInfo(){
  const a=actAll();const days=Object.keys(a).filter(k=>dayOn(a[k])).sort();
  let best=0,run=0,prev=null;
  days.forEach(k=>{run=(prev&&addDays(prev,1)===k)?run+1:1;if(run>best)best=run;prev=k;});
  let cur=0;let t=today();if(!dayOn(a[t]))t=addDays(t,-1);
  while(dayOn(a[t])){cur++;t=addDays(t,-1);}
  const td=a[today()]||{};
  return {cur,best,todayN:(td.n||0),todayC:(td.c||0)};
}
const cntOk=o=>Object.values(o||{}).filter(x=>x==='ok').length;
const uniqCorrect=()=>cntOk(mem.qres)+cntOk(mem.bres);
const knownN=()=>Object.keys(mem.known||{}).length;
const kalipN=()=>Object.keys(mem.kalipKnown||{}).length;
const perfectDay=()=>Object.values(actAll()).some(d=>(d.n||0)>=10&&!(d.w||0))?1:0;
const totalAct=()=>Object.values(actAll()).reduce((s,d)=>s+(d.n||0)+(d.x||0),0);

/* konuya özel sayaçlar: soru türü gruplarına göre farklı doğru sayısı */
const TOPICS={
  gramer:{n:'Gramer',s:'نحو',c:['dilb','rabit','tamam','cloze'],tiers:[10,40,100],d:'cümle tamamlama, parça içinde boşluk ve dil bilgisi'},
  kelime:{n:'Sözcük',s:'لفظ',c:['kelime','yakin'],tiers:[10,30,80],d:'sözcük ve anlamca yakın'},
  okuma:{n:'Okuma',s:'قراءة',c:['okuma','paragraf','ilgisiz'],tiers:[10,30,80],d:'okuma, paragraf tamamlama ve ilgisiz cümle'},
  ceviri:{n:'Çeviri',s:'ترجمة',c:['ceviri'],tiers:[10,40,100],d:'çeviri'},
  ifade:{n:'İfade',s:'حوار',c:['diyalog','durum'],tiers:[10,30,60],d:'diyalog ve duruma uygun ifade'}
};
const TIER_N=['Çırağı','Kalfası','Ustası'];
let _catMap=null;
function catMap(){
  if(_catMap)return _catMap;
  _catMap={};Q.forEach(q=>{_catMap[q.id]=q.c;});B.forEach(q=>{_catMap[q.id]=q.c;});
  return _catMap;
}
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
 {id:'kall',n:'Kelime Ormanı',d:'Kelime listesindeki tüm kelimeleri bilinen olarak işaretle',g:V.length,max:V.length,val:knownN},
 {id:'p25',n:'Kalıp Avcısı',d:'Kalıp Avcısı\'nda 25 kalıbı bil',g:25,max:25,val:kalipN},
 {id:'p50',n:'Kalıp Ustası',d:'Kalıp Avcısı\'nda 50 kalıbı bil',g:50,max:50,val:kalipN},
 {id:'s3',n:'Üç Gün',d:'Üst üste 3 gün çalış',g:3,max:3,val:()=>streakInfo().best},
 {id:'s7',n:'Bir Hafta',d:'Üst üste 7 gün çalış',g:7,max:7,val:()=>streakInfo().best},
 {id:'s14',n:'İki Hafta',d:'Üst üste 14 gün çalış',g:14,max:14,val:()=>streakInfo().best},
 {id:'s30',n:'Bir Ay',d:'Üst üste 30 gün çalış',g:30,max:30,val:()=>streakInfo().best},
 {id:'e1',n:'İlk Deneme',d:'Bir deneme sonucu kaydet',g:1,max:1,val:()=>(mem.exams||[]).length},
 {id:'e5',n:'Deneme Serisi',d:'5 deneme sonucu kaydet',g:5,max:5,val:()=>(mem.exams||[]).length},
 {id:'kg',n:'Kusursuz Gün',d:'Bir günde en az 10 soruyu hatasız yanıtla',g:10,max:1,val:perfectDay},
 {id:'o1',n:'Oyuncu',d:'Bir oyunu bitir',g:1,max:1,val:()=>Object.keys(mem.gameBest||{}).length},
 {id:'dengeli',n:'Dengeli Çalışan',d:'Beş konunun hepsinde en az 10 farklı soruyu doğru yanıtla',g:5,max:5,val:topicsDone}
];
Object.keys(TOPICS).forEach(t=>{
  const T=TOPICS[t];
  T.tiers.forEach((m,i)=>BADGES.push({id:'t_'+t+(i+1),n:T.n+' '+TIER_N[i],d:T.n+' sorularında ('+T.d+') '+m+' farklı soruyu doğru yanıtla',g:m,s:T.s,max:m,val:()=>topicCount(t),konu:t}));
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
  const gen=BADGES.filter(b=>!b.konu).map(b=>badgeHtml(b,got)).join('');
  const konu=Object.keys(TOPICS).map(t=>{
    const T=TOPICS[t];
    return `<div class="tt"><b>${esc(T.n)}</b> <span class="small muted">${topicCount(t)} farklı doğru · ${esc(T.d)}</span></div><div class="rgrid">${BADGES.filter(b=>b.konu===t).map(b=>badgeHtml(b,got)).join('')}</div>`;
  }).join('');
  el.innerHTML=`<h3>Seri ve rozetler</h3>
  <div class="srow">
    <div><div class="small muted">Güncel seri</div><div class="stat">${s.cur} gün</div><div class="small muted">En uzun: ${s.best} gün</div></div>
    <div><div class="small muted">Bugün</div><div class="stat">${s.todayN} soru</div><div class="small muted">${s.todayC} doğru</div></div>
    <div class="wkw" aria-label="Son 7 gün">${bars}</div>
  </div>
  <p class="small muted" style="margin:12px 0 8px">Rozetler: ${nGot} / ${BADGES.length}. Soru rozetleri farklı soruları sayar, aynı soruyu tekrar çözmek puan kazandırmaz.</p>
  <div class="rgrid">${gen}</div>
  <h3 style="margin-top:18px">Konuya göre rozetler</h3>
  <p class="small muted" style="margin:0 0 4px">Her konuda üç basamak var. Sayılar o konudaki farklı doğru sorularını gösterir.</p>
  ${konu}`;
  renderAcc();
  renderLB();
}

/* ---------- hesap, eşleşme ve liderlik tablosu (isteğe bağlı, Supabase) ---------- */
/* Kurulum: supabase/KURULUM.md. url ve key boşsa bu bölümler sitede görünmez, site hesapsız çalışır. */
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
  return {access:j.access_token,refresh:j.refresh_token,
    exp:+j.expires_at||(Math.floor(Date.now()/1000)+(+j.expires_in||3600)-30),
    uid:u?u.id:(o.uid||null),email:u?(u.email||''):(o.email||''),anon:u?!!u.is_anonymous:!!o.anon};
}
let accMsg='',accBad=false,accMode='in',accConsent=false,recoverMode=false,syncMsg='';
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

/* ----- puan gönderme ve sıralama ----- */
const weekKey=()=>addDays(today(),-((new Date().getDay()+6)%7));
function weekCorrect(){const a=actAll();const wk=weekKey();let n=0;for(let i=0;i<7;i++)n+=(a[addDays(wk,i)]||{}).c||0;return n;}
async function lbSubmit(){
  const c=mem.lb;if(!LB_ON()||!c||!c.on||!c.nick)return;
  await lbFetch('/rest/v1/rpc/submit_score',{method:'POST',body:JSON.stringify({p_nick:c.nick,p_week:weekKey(),p_week_correct:weekCorrect(),p_total:uniqCorrect(),p_streak:streakInfo().best,p_badges:Object.keys(mem.badges||{}).length})},lbAuth());
}
let lbT=null;
function lbQueue(){if(!LB_ON()||!mem.lb||!mem.lb.on)return;clearTimeout(lbT);lbT=setTimeout(()=>{lbSubmit().catch(()=>{});},6000);}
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
    el.innerHTML=`<h3>Liderlik tablosu</h3>
    <p class="small muted">Katılırsan takma adın, bu haftaki doğru sayın, toplam doğru sayın ve serin herkese açık sıralamada görünür. Gerçek adın ya da e-postan gösterilmez. İstediğin zaman ayrılıp kaydını sildirebilirsin. ${acc()?'Hesabınla giriş yaptığın için kaydın cihazlar arasında korunur.':'Hesapla giriş yaparsan kaydın cihazlar arasında korunur.'}</p>
    <div class="row"><input type="text" id="lbNick" maxlength="16" placeholder="Takma ad (3-16 karakter)" style="flex:1 1 180px"><button class="btn" id="lbJoin">Katıl</button></div>
    <div class="small" id="lbMsg" style="margin-top:8px;color:var(--bad)"></div>`;
    $('#lbJoin').onclick=async()=>{
      const n=$('#lbNick').value.trim().replace(/\s+/g,' ');const msg=$('#lbMsg');
      if(!nickOk(n)){msg.textContent='Takma ad 3-16 karakter olmalı; harf, rakam, boşluk, nokta, tire ve alt çizgi kullanabilirsin.';return;}
      msg.style.color='var(--muted)';msg.textContent='Katılınıyor...';
      mem.lb={nick:n,on:true};
      try{await lbSubmit();save();lbRows=null;lbLoad();toast('Sıralamaya katıldın');renderLB(true);}
      catch(e){
        mem.lb=null;save();msg.style.color='var(--bad)';
        msg.textContent=(e.code==='23505'||/duplicate|unique/i.test(e.message))?'Bu takma ad alınmış, başka bir tane dene.'
          :(e.errCode==='anonymous_provider_disabled'||/anonymous/i.test(e.message))?'Katılmak için önce yukarıdan hesap açıp giriş yapman gerekiyor.'
          :'Katılınamadı, biraz sonra tekrar dene.';
      }
    };
    return;
  }
  const tabs=[['hafta','Bu hafta'],['genel','Genel'],['seri','Seri']].map(([k,n])=>`<button class="chip ${lbKind===k?'on':''}" data-k="${k}">${n}</button>`).join('');
  let body;
  if(lbErr)body=`<p class="small" style="color:var(--bad)">${esc(lbErr)}</p>`;
  else if(lbRows===null)body='<p class="small muted">Yükleniyor...</p>';
  else if(!lbRows.length)body='<p class="small muted">Henüz kimse yok. İlk sıra senin olabilir.</p>';
  else body=`<table><tbody>${lbRows.map((r,i)=>`<tr class="${r.nick===c.nick?'me':''}"><td class="num" style="width:34px">${i+1}</td><td>${esc(r.nick)}${r.nick===c.nick?' <span class="pill">sen</span>':''}</td><td class="num" style="text-align:end"><b>${r.v}</b> <span class="small muted">${LB_UNIT[lbKind]}</span></td></tr>`).join('')}</tbody></table>`;
  el.innerHTML=`<h3>Liderlik tablosu</h3>
  <p class="small muted">Takma adın: <b>${esc(c.nick)}</b>. Sıralama bu haftanın doğru yanıt sayısına, toplam farklı doğru sayına ve en uzun serine göre.</p>
  <div class="chips">${tabs}</div>${body}
  <div class="row" style="margin-top:12px"><button class="btn small ghost" id="lbRef">Yenile</button><button class="btn small bad" id="lbLeave">Ayrıl ve kaydımı sil</button></div>
  <p class="small muted" style="margin-top:10px">Uygunsuz bir takma ad mı gördün? <a href="#gorus" id="lbReport">Görüş ve öneri bölümünden bildir.</a></p>`;
  el.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{lbKind=b.dataset.k;lbRows=null;renderLB(true);lbLoad();});
  $('#lbRef').onclick=async()=>{try{await lbSubmit();}catch(e){}lbLoad();};
  $('#lbReport').onclick=ev=>{ev.preventDefault();const g=document.getElementById('gorus');if(g&&g.scrollIntoView)g.scrollIntoView({behavior:'smooth'});};
  $('#lbLeave').onclick=async()=>{
    if(!confirm('Sıralamadan ayrılıp kaydın silinsin mi?'))return;
    try{await lbFetch('/rest/v1/rpc/delete_score',{method:'POST',body:'{}'},lbAuth());}catch(e){toast('Silinemedi, biraz sonra tekrar dene');return;}
    mem.lb=null;save();if(!acc())lbSetSess(null);lbRows=null;renderLB(true);toast('Kaydın silindi');
  };
  if(lbRows===null&&!lbBusy&&!lbErr)lbLoad();
}

/* ----- eşleşme: birleştirme ----- */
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
/* L: bu cihaz, R: bulut. first=true: bu cihaz bu hesapla ilk kez eşleşiyor, listeler ve kümeler birleşir.
   Sonraki eşleşmelerde, birleştirilmeyen alanlarda daha yeni değişiklik kazanır. */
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
    if((k==='qres'||k==='bres')&&isObj(a)&&isObj(b)){
      v=Object.assign({},b,a);
      Object.keys(v).forEach(id=>{if(a[id]==='ok'||b[id]==='ok')v[id]='ok';});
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
function accQueue(){
  if(!LB_ON()||!acc())return;
  clearTimeout(syncT);syncT=setTimeout(()=>{syncNow();},5000);
}
function refreshAfterSync(){
  try{
    renderWrongs();renderPlan();renderExams();renderStats();renderCountdown();
    const v=(location.hash||'#sinav').slice(1);
    if(v==='kelime'||v==='kalip')route();
  }catch(e){}
}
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
    if(localChanged){checkBadges(true);refreshAfterSync();}
  }catch(e){
    syncMsg=(e&&e.status===401)?'Oturum geçersiz, yeniden giriş yap.':'Eşleşme şu an yapılamadı, internet gelince yeniden denenecek.';
  }
  syncBusy=false;
  renderAcc(false);
  if(syncAgain){syncAgain=false;accQueue();}
}

/* ----- hesap işlemleri ----- */
function accSay(m,bad){accMsg=m;accBad=!!bad;const e=$('#aMsg');if(e){e.textContent=m;e.style.color=bad?'var(--bad)':'var(--muted)';}}
function accErr(e){
  const m=(e&&e.message)||'';
  if(e&&e.name==='TypeError')return 'Bağlantı kurulamadı, internetini kontrol et.';
  if(/invalid login/i.test(m))return 'E-posta ya da şifre yanlış.';
  if(/not confirmed/i.test(m))return 'E-postanı henüz onaylamadın. Gelen kutundaki bağlantıya tıkla.';
  if(/already registered|already been registered/i.test(m))return 'Bu e-posta ile zaten bir hesap var, giriş yapmayı dene.';
  if(/rate limit|too many|over_/i.test(m+(e.errCode||''))||e.status===429)return 'Çok fazla deneme yapıldı, biraz sonra tekrar dene.';
  if(/password/i.test(m))return 'Şifre kabul edilmedi. Daha uzun ya da daha zor bir şifre dene.';
  return 'İşlem yapılamadı, biraz sonra tekrar dene.';
}
async function accAdopt(s,old){
  if(old&&old.anon&&old.access&&mem.lb&&mem.lb.on){
    try{await lbReq('/rest/v1/rpc/delete_score',{method:'POST',body:'{}'},old.access);}catch(e){}
  }
  lbSetSess(s);accMsg='';accBad=false;recoverMode=false;
  await syncNow();
  if(mem.lb&&mem.lb.on){try{await lbSubmit();}catch(e){}}
  checkBadges(true);lbRows=null;
  renderBadges();toast('Giriş yapıldı');
}
async function accSignIn(em,pw){
  const old=lbSess();
  const j=await lbReq('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email:em,password:pw})});
  await accAdopt(lbMk(j),old);
}
async function accSignUp(em,pw){
  const old=lbSess();
  const j=await lbReq('/auth/v1/signup?redirect_to='+encodeURIComponent(siteUrl()),{method:'POST',body:JSON.stringify({email:em,password:pw})});
  if(j&&j.access_token){await accAdopt(lbMk(j),old);return;}
  accMode='in';
  accSay('Onay e-postası gönderildi. Gelen kutunu (ve gereksiz klasörünü) kontrol et, bağlantıya tıkladıktan sonra giriş yap.');
  renderAcc(true);
}
async function accSignOut(wipe){
  const s=lbSess();
  if(s&&s.access){try{await lbReq('/auth/v1/logout',{method:'POST'},s.access);}catch(e){}}
  lbSetSess(null);delete mem._sync;syncMsg='';
  if(wipe){Object.keys(mem).forEach(k=>{delete mem[k];});Object.keys(_snap).forEach(k=>{delete _snap[k];});persist();renderAll();}
  else persist();
  lbRows=null;renderBadges();toast(wipe?'Çıkış yapıldı, bu cihazdaki veriler silindi':'Çıkış yapıldı');
}
function renderAcc(force){
  const el=$('#accCard');if(!el)return;
  if(!LB_ON()){el.style.display='none';return;}
  el.style.display='';
  if(!force&&busyInput(el))return;
  const s=acc();
  const msg=`<div class="small" id="aMsg" style="margin-top:8px;color:${accBad?'var(--bad)':'var(--muted)'}">${esc(accMsg)}</div>`;
  const pol=`<a href="#gizlilik">gizlilik politikası</a>`;
  if(recoverMode&&lbSess()){
    el.innerHTML=`<h3>Yeni şifre belirle</h3>
    <p class="small muted">Şifre sıfırlama bağlantısıyla geldin. Yeni şifreni yaz.</p>
    <div class="row"><input type="password" id="aNew" autocomplete="new-password" placeholder="Yeni şifre (en az 8 karakter)" style="flex:1 1 200px"><button class="btn" id="aNewGo">Kaydet</button></div>${msg}`;
    $('#aNewGo').onclick=async()=>{
      const pw=$('#aNew').value;if(pw.length<8)return accSay('Şifre en az 8 karakter olmalı.',true);
      try{await lbReq('/auth/v1/user',{method:'PUT',body:JSON.stringify({password:pw})},lbSess().access);recoverMode=false;accSay('Şifren güncellendi.');await accAdopt(lbSess(),null);}
      catch(e){accSay(accErr(e),true);}
    };
    return;
  }
  if(s){
    el.innerHTML=`<h3>Hesap ve eşleşme</h3>
    <p class="small muted">Giriş yapılmış: <b>${esc(s.email||'hesap')}</b>. Yanlış defterin, rozetlerin, serin, denemelerin ve ilerlemen bu hesapla tüm cihazlarında aynı olur.</p>
    <p class="small muted" id="aSync">${esc(syncMsg||'Eşleşme bekleniyor...')}</p>
    <div class="row"><button class="btn small" id="aSyncBtn">Şimdi eşleştir</button><button class="btn small ghost" id="aOut">Çıkış yap</button></div>
    <details style="margin-top:12px"><summary class="small">Diğer işlemler</summary>
      <div class="row" style="margin-top:8px"><button class="btn small ghost" id="aOutWipe">Çıkış yap ve bu cihazdaki verileri sil</button><button class="btn small bad" id="aDel">Hesabımı ve bulut verilerimi sil</button></div>
      <p class="small muted" style="margin-top:8px">Hesabı silersen e-postan, buluttaki ilerleme kopyan ve liderlik kaydın kalıcı olarak silinir. Bu cihazdaki ilerleme yerinde kalır. Ayrıntılar için ${pol}.</p>
    </details>${msg}`;
    $('#aSyncBtn').onclick=async()=>{accSay('Eşleştiriliyor...');await syncNow();accSay('');};
    $('#aOut').onclick=()=>accSignOut(false);
    $('#aOutWipe').onclick=()=>{if(confirm('Çıkış yapılacak ve bu cihazdaki tüm ilerleme silinecek. Bulutta kayıtlı kopya durur. Devam edilsin mi?'))accSignOut(true);};
    $('#aDel').onclick=async()=>{
      if(!confirm('Hesabın ve buluttaki tüm verilerin kalıcı olarak silinecek. Bu geri alınamaz. Devam edilsin mi?'))return;
      try{
        await lbFetch('/rest/v1/rpc/delete_account',{method:'POST',body:'{}'},'acc');
        lbSetSess(null);delete mem._sync;mem.lb=null;syncMsg='';persist();lbRows=null;
        accMsg='Hesabın silindi.';accBad=false;renderBadges();toast('Hesabın silindi');
      }catch(e){accSay('Hesap silinemedi, biraz sonra tekrar dene.',true);}
    };
    return;
  }
  const up=accMode==='up';
  el.innerHTML=`<h3>Hesap ve eşleşme</h3>
  <p class="small muted">Hesap açarsan yanlış defterin, rozetlerin, serin ve denemelerin tüm cihazlarında aynı olur. Hesap açmak zorunda değilsin, site hesapsız da çalışır.</p>
  <div class="chips"><button class="chip ${up?'':'on'}" data-m="in">Giriş yap</button><button class="chip ${up?'on':''}" data-m="up">Hesap aç</button></div>
  <div style="display:grid;gap:8px;max-width:360px">
    <input type="email" id="aMail" autocomplete="email" placeholder="E-posta">
    <input type="password" id="aPass" autocomplete="${up?'new-password':'current-password'}" placeholder="Şifre (en az 8 karakter)">
  </div>
  <label class="small" style="display:flex;gap:8px;align-items:flex-start;margin:10px 0;max-width:420px"><input type="checkbox" id="aOk" ${accConsent?'checked':''} style="margin-top:3px"><span><a href="#gizlilik">Gizlilik politikasını</a> okudum. E-posta adresimin ve ilerleme verilerimin Supabase sunucularında saklanmasını, bunun yurt dışına aktarım içerebileceğini kabul ediyorum. (Hesap açarken ya da Google ile girerken gerekli.)</span></label>
  <div class="row"><button class="btn" id="aGo">${up?'Hesap aç':'Giriş yap'}</button>${LB.google?'<button class="btn ghost" id="aGoogle">Google ile devam et</button>':''}<button class="btn small ghost" id="aForgot">Şifremi unuttum</button></div>${msg}`;
  el.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{accMode=b.dataset.m;accMsg='';renderAcc(true);});
  $('#aOk').onchange=ev=>{accConsent=ev.target.checked;};
  $('#aGo').onclick=async()=>{
    const em=$('#aMail').value.trim().toLowerCase(),pw=$('#aPass').value;
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em))return accSay('Geçerli bir e-posta adresi yaz.',true);
    if(pw.length<8)return accSay('Şifre en az 8 karakter olmalı.',true);
    if(up&&!accConsent)return accSay('Hesap açmak için gizlilik politikasını kabul etmelisin.',true);
    const b=$('#aGo');b.disabled=true;accSay('Bekle...');
    try{if(up)await accSignUp(em,pw);else await accSignIn(em,pw);}
    catch(e){accSay(accErr(e),true);}
    if($('#aGo'))$('#aGo').disabled=false;
  };
  if($('#aGoogle'))$('#aGoogle').onclick=()=>{
    if(!accConsent)return accSay('Google ile devam etmek için gizlilik politikasını kabul etmelisin.',true);
    location.href=LB.url.replace(/\/$/,'')+'/auth/v1/authorize?provider=google&redirect_to='+encodeURIComponent(siteUrl());
  };
  $('#aForgot').onclick=async()=>{
    const em=$('#aMail').value.trim().toLowerCase();
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em))return accSay('Önce e-posta adresini yaz.',true);
    try{await lbReq('/auth/v1/recover?redirect_to='+encodeURIComponent(siteUrl()),{method:'POST',body:JSON.stringify({email:em})});accSay('Bu adreste hesap varsa şifre sıfırlama bağlantısı gönderildi.');}
    catch(e){accSay(accErr(e),true);}
  };
}

/* ----- e-posta bağlantısından ve Google'dan dönüş ----- */
async function lbHashLogin(){
  const raw=(location.hash||'').replace(/^#/,'');
  if(!/(^|&)(access_token|error_description)=/.test(raw))return;
  const p=new URLSearchParams(raw);
  history.replaceState(null,'',location.pathname+location.search+'#takip');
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

window.addEventListener('online',accQueue);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)accQueue();});
(function(){const g=$('#gzMail');if(g){const m='iletisim'+'@'+'tumerkancimen.com';g.innerHTML='<a href="mailto:'+m+'">'+m+'</a>';}})();
/*__TEST__*/
checkBadges(true);
lbHashLogin();
if(LB_ON()&&acc())setTimeout(syncNow,1200);

/* ---------- dış modüller için küçük API (js/features/*.js) ---------- */
window.YDS=Object.assign(window.YDS||{},{
  st,save,esc,toast,$,buzz,today,B,findB,V,KD,KW,
  mem:()=>mem,
  hooks:(window.YDS&&window.YDS.hooks)||{}
});
renderAll();
})();
