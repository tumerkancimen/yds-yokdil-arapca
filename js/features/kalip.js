/* Kalıp Avcısı — Fiil+Harf-i Cer, Refleks Antrenmanı, Edat/Bağlaç Sıklığı (tembel yüklü modül) */
(function(){'use strict';
  const Y=window.YDS;if(!Y)return;
  const {st,save,esc,$,act,today,chipRow,shuffle}=Y;
  const DATA=()=>window.YDS_DATA||{};

  const KPREPS=['إلى','على','من','في','عن','بـ','لـ','مع'];
  const kKnown=()=>st('kalipKnown',{});
  const arWrap=t=>esc(t).replace(/([\u0600-\u06FF][\u0600-\u06FF ـ\/+:]*[\u0600-\u06FF]|[\u0600-\u06FF])/g,'<span class="ar" lang="ar" dir="rtl" style="font-size:1.05em">$1</span>');
  const shortTr=t=>t.replace(/\(.*?\)/g,'').split(';')[0].replace(/\s+/g,' ').trim()||t;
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
      stem=`<div class="ar" lang="ar" style="font-size:2.2rem">${esc(x.v)} ____</div><div class="ar muted" style="font-size:1.1rem">${esc(x.m)}</div>`;
    }else if(kMode==='kel'||kMode==='fi'){
      const ans=shortTr(x.tr);correct=[ans];
      const dis=shuffle(KWK[kMode].filter(y=>shortTr(y.tr)!==ans)).map(y=>shortTr(y.tr)).filter((v,i,a)=>a.indexOf(v)===i&&v.length<40).slice(0,3);
      opts=shuffle([ans,...dis]);stem=`<div class="ar" lang="ar" style="font-size:2.2rem">${esc(x.ar)}</div>`;
    }else{
      const dis=shuffle(KD.bag.filter(y=>y.tr!==x.tr)).filter((y,i,a)=>a.findIndex(z=>z.tr===y.tr)===i).slice(0,3).map(y=>y.tr);
      correct=[x.tr];opts=shuffle([x.tr,...dis]);stem=`<div class="ar" lang="ar" style="font-size:2.2rem">${esc(x.ar)}</div>`;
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
    if(kMode==='fiil'){const L=mm[x.n]||[x];info=L.map(y=>`<div><span class="ar" lang="ar" style="font-size:1.2rem">${esc(y.v+' '+y.p)}</span> <span class="small">${esc(y.tr)}</span></div>`).join('');}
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
    $('#kTop').innerHTML=`<div class="small muted" style="margin-bottom:6px">Şıklarda en çok sorulan ${kType==='edat'?'edatlar':'bağlaçlar'}:</div><div class="row" style="gap:6px">${top.map(x=>`<span class="pill gold"><span class="ar" lang="ar" style="font-size:1.1rem">${esc(x.ar)}</span> · ${x.k}</span>`).join('')}</div>`;
    const L=L0.filter(x=>kTag==='all'||tagsOf(x).includes(kTag)).sort((a,b)=>b[kSort]-a[kSort]||b.t-a.t);
    const mx=Math.max(...L.map(x=>x[kSort]),1);
    $('#kSikList').innerHTML=L.map(x=>`<div class="vocab"><div class="vocab-ar ar" dir="rtl">${esc(x.ar)}</div><div class="tr">${esc(x.tr)}</div><div class="small muted"><span class="pill">${esc(x.tur)}</span> ${x.s}/15 sınav · metinde ${x.t} · <b>şıkta ${x.k}</b></div><div class="bar" style="margin-top:4px;height:5px"><i style="width:${x[kSort]/mx*100}%"></i></div></div>`).join('');
  }

  const KF={
    k:{on:false,list:'#kItems',box:'#kFlash',btn:'#kMode',known:()=>kKnown(),id:x=>x.n,
      front:x=>`<div class="ar" lang="ar">${esc(x.v)} <span style="color:var(--gold)">… ؟</span></div><div class="small muted" style="margin-top:4px">Hangi harf-i cer?</div>`,
      back:x=>`<div class="ar" lang="ar" style="font-size:1.6rem;color:var(--accent)">${esc(x.v+' '+x.p)}</div><b style="color:var(--ink)">${esc(x.tr)}</b><br><span class="small">Mâzi: <bdi class="ar" dir="rtl">${esc(x.m)}</bdi></span>`},
    kw:{on:false,list:'#kwItems',box:'#kwFlash',btn:'#kwMode',known:()=>st('kwKnown',{}),id:x=>x.id,
      front:x=>`<div class="ar" lang="ar">${esc(x.ar)}</div>`,
      back:x=>`<b style="color:var(--ink)">${arWrap(x.tr)}</b><br><span class="small">${x.tur?esc(x.tur)+' · ':''}${x.s}/15 sınav</span>`}
  };
  const kfState={};
  const KF_FAS_SIZE=20;
  function kfStopTimer(key){const S=kfState[key];if(S&&S.tm){clearInterval(S.tm);S.tm=null;}}
  function kFlashSync(key,L){
    kfStopTimer(key);
    const c=KF[key];$(c.list).style.display=c.on?'none':'';$(c.box).style.display=c.on?'':'none';$(c.btn).textContent=c.on?'Liste moduna geç':'Kart moduna geç';
    if(!c.on)return;
    const fasikuls=[];
    for(let i=0;i<L.length;i+=KF_FAS_SIZE)fasikuls.push(L.slice(i,i+KF_FAS_SIZE));
    kfState[key]={fasikuls,fasIdx:null,q:[],i:0,show:false,ms:10000,paused:false,tm:null};
    kFlashDraw(key);
  }
  function kFlashStartTimer(key){
    kfStopTimer(key);
    const S=kfState[key];if(!S||S.show||S.paused||S.fasIdx===null)return;
    let last=Date.now();
    S.tm=setInterval(()=>{
      if(S.show||S.paused||S.fasIdx===null||!KF[key].on){kfStopTimer(key);return;}
      const now=Date.now();S.ms=Math.max(0,S.ms-(now-last));last=now;
      const s=Math.max(0,Math.ceil(S.ms/1000));
      const box=$(KF[key].box);
      const bar=box&&box.querySelector('[data-kfbar]');
      const pill=box&&box.querySelector('[data-kfpill]');
      if(bar){bar.style.width=(S.ms/100)+'%';bar.classList.toggle('low',s<=2);}
      if(pill)pill.textContent=`⏱ ${s} sn`;
      if(S.ms<=0){kfStopTimer(key);S.show=true;kFlashDraw(key);}
    },100);
  }
  function kFlashDraw(key){
    kfStopTimer(key);
    const c=KF[key],S=kfState[key],box=$(c.box);
    if(!S||!box)return;
    const kk=c.known();
    if(S.fasIdx===null||!S.fasikuls[S.fasIdx]){
      S.fasIdx=null;
      if(!S.fasikuls.length){box.innerHTML='<div class="card empty">Bu filtrede kart bulunamadı.</div>';return;}
      box.innerHTML=`<div class="card"><div class="row" style="justify-content:space-between;margin-bottom:8px"><span class="small muted">Her fasikül ${KF_FAS_SIZE} kart · Kart başına 10 saniye</span><span class="pill">${S.fasikuls.length} Fasikül</span></div><div class="yds-fas-grid">${S.fasikuls.map((dk,i)=>{
        const kn=dk.filter(x=>kk[c.id(x)]).length;
        const pct=Math.round(kn/dk.length*100);
        return `<button type="button" class="yds-fas-book${kn===dk.length?' done':''}" data-kfas="${i}"><span class="small" style="color:var(--gold);font-weight:700">FASİKÜL ${i+1}</span><b>${i*KF_FAS_SIZE+1}–${i*KF_FAS_SIZE+dk.length}</b><span class="small muted">${kn}/${dk.length} biliniyor</span><div class="bar" style="height:5px;margin-top:2px"><i style="width:${pct}%"></i></div></button>`;
      }).join('')}</div></div>`;
      box.querySelectorAll('[data-kfas]').forEach(b=>b.onclick=()=>{S.fasIdx=Number(b.dataset.kfas);S.q=[...S.fasikuls[S.fasIdx]];S.i=0;S.show=false;S.ms=10000;S.paused=false;kFlashDraw(key);});
      return;
    }
    if(!S.q.length||S.i>=S.q.length){
      const hasNext=S.fasIdx+1<S.fasikuls.length;
      box.innerHTML=`<div class="card flash yds-fc-anim"><div class="empty">Fasikül ${S.fasIdx+1} tamamlandı! 🎉<div class="row" style="justify-content:center;gap:8px;margin-top:12px"><button type="button" class="btn ghost small" data-kshelf="1">← Fasiküller</button>${hasNext?`<button type="button" class="btn small" data-knfas="1">Fasikül ${S.fasIdx+2} →</button>`:''}</div></div></div>`;
      if(box.querySelector('[data-kshelf]'))box.querySelector('[data-kshelf]').onclick=()=>{S.fasIdx=null;kFlashDraw(key);};
      if(box.querySelector('[data-knfas]'))box.querySelector('[data-knfas]').onclick=()=>{S.fasIdx++;S.q=[...S.fasikuls[S.fasIdx]];S.i=0;S.show=false;S.ms=10000;S.paused=false;kFlashDraw(key);};
      return;
    }
    const x=S.q[S.i],sNow=Math.max(0,Math.ceil(S.ms/1000));
    const spkText=key==='k'?(x.v+' '+x.p):x.ar;
    box.innerHTML=`<div class="card flash yds-fc-anim" data-flip="1">
      <div class="row" style="justify-content:space-between;align-items:center;width:100%;margin-bottom:4px">
        <button type="button" class="btn ghost small" data-kshelf="1">← Fasiküller</button>
        <span class="small muted">Fasikül ${S.fasIdx+1} · ${S.i+1}/${S.q.length}</span>
        <div class="row" style="gap:6px"><span class="pill" data-kfpill>⏱ ${sNow} sn</span><button type="button" class="btn ghost small" data-kpause="1">${S.paused?'Devam':'Duraklat'}</button></div>
      </div>
      <div class="yds-tbar"><i data-kfbar style="width:${S.ms/100}%" class="${sNow<=2?'low':''}"></i></div>
      ${c.front(x)}
      <div style="margin:6px 0"><button type="button" class="btn ghost small" data-kspk="1">🔊 Dinle</button></div>
      ${S.show?`<div class="back">${c.back(x)}</div>`:'<div class="back small">Cevabı görmek için dokun</div>'}
    </div><div class="row" style="justify-content:center;margin-top:8px"><button type="button" class="btn bad" data-a="again">Tekrar et</button><button type="button" class="btn" data-a="know">Biliyorum</button></div>`;
    box.querySelector('[data-kshelf]').onclick=e=>{e.stopPropagation();kfStopTimer(key);S.fasIdx=null;kFlashDraw(key);};
    box.querySelector('[data-kpause]').onclick=e=>{e.stopPropagation();S.paused=!S.paused;if(S.paused)kfStopTimer(key);else kFlashStartTimer(key);e.target.textContent=S.paused?'Devam':'Duraklat';};
    box.querySelector('[data-kspk]').onclick=e=>{e.stopPropagation();if(Y.speak)Y.speak(spkText);};
    box.querySelector('[data-flip]').onclick=()=>{S.show=!S.show;kFlashDraw(key);};
    box.querySelector('[data-a="again"]').onclick=()=>{S.q.push(x);S.i++;S.show=false;S.ms=10000;S.paused=false;kFlashDraw(key);};
    box.querySelector('[data-a="know"]').onclick=()=>{c.known()[c.id(x)]=true;save();S.i++;S.show=false;S.ms=10000;S.paused=false;kFlashDraw(key);};
    kFlashStartTimer(key);
  }

  if($('#kMode'))$('#kMode').onclick=()=>{KF.k.on=!KF.k.on;renderKList();};
  if($('#kwMode'))$('#kwMode').onclick=()=>{KF.kw.on=!KF.kw.on;renderKWords();};
  if($('#kSearch'))$('#kSearch').oninput=e=>{kQ=e.target.value;renderKList();};
  if($('#kwSearch'))$('#kwSearch').oninput=e=>{kwQ=e.target.value;renderKWords();};

  Y.stopKalip=kStop;
  Y.hooks=Y.hooks||{};
  Y.hooks.kalip=renderKalip;
})();
