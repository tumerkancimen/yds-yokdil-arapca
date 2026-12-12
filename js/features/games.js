/* Oyunlar — tembel yüklenen modül (Görev 9 & Görev 16 birleşik kelime havuzu) */
(function(){'use strict';
  const Y=window.YDS;if(!Y)return;
  const esc=Y.esc,$=Y.$;
  const stripH=s=>String(s).replace(/[\u064B-\u0652\u0670\u0640]/g,'');
  const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;};
  const isArOnly=s=>/[\u0600-\u06FF]/.test(s)&&!/[A-Za-zğüşıöçĞÜŞİÖÇ…—]/.test(s);
  const best=()=>Y.st('gameBest',{});
  function setBest(k,v,higher=true){const b=best();let r=false;if(b[k]==null||(higher?v>b[k]:v<b[k])){b[k]=v;Y.save();r=true;}if(Y.act)Y.act(null);return r;}

  let gTimer=null,curGame=null;
  function stopTimer(){if(gTimer){clearInterval(gTimer);gTimer=null;}}
  const GAMES=[
    {id:'eslestir',n:'Eşleştirme',d:'6 Arapça kelimeyi Türkçe anlamlarıyla eşleştir. Hata yapmadan ve hızlı bitirmeye çalış.'},
    {id:'hizli',n:'Hızlı Doğru-Yanlış',d:'60 saniye: kelime ve anlam doğru eşleşmiş mi? Art arda doğrular puanını katlar.'},
    {id:'asmaca',n:'Kelime Avı',d:'Türkçe anlamdan Arapça kelimeyi harf harf bul. 6 hata hakkın var.'},
    {id:'cumle',n:'Cümle Kur',d:'Karışık kelimeleri doğru sıraya dizerek Arapça cümleyi kur.'}
  ];

  function vocabItems(){
    if(Y.allVocab)return Y.allVocab();
    const V=(window.YDS_DATA&&window.YDS_DATA.V)||[];
    return V.map((v,i)=>({id:'v'+i,cat:v[0],ar:v[1],tr:v[2],ex:v[3]||''}));
  }
  function gPool(){
    const items=vocabItems();
    const known=Y.st('known',{});
    const un=items.filter(v=>!known[v.id]);
    return un.length>=8?un:items;
  }

  function renderGameMenu(){
    stopTimer();curGame=null;const b=best();
    const box=$('#gameBox');if(!box)return;
    box.innerHTML=`<div class="grid">${GAMES.map(g=>`<div class="card"><h3>${g.n}</h3><p class="small muted" style="margin:0 0 10px">${g.d}</p><div class="row" style="justify-content:space-between"><span class="small muted">${b[g.id]!=null?({eslestir:'En iyi süre: ',hizli:'Rekor: ',asmaca:'Bulunan kelime: ',cumle:'Kurulan cümle: '})[g.id]+'<b>'+(g.id==='eslestir'?b[g.id]+' sn':b[g.id])+'</b>':''}</span><button type="button" class="btn small" data-g="${g.id}">Oyna</button></div></div>`).join('')}</div>`;
    box.querySelectorAll('[data-g]').forEach(x=>x.onclick=()=>startGame(x.dataset.g));
  }
  function gHead(title,extra=''){return `<div class="row" style="justify-content:space-between;margin-bottom:10px"><button type="button" class="btn ghost small" id="gBack">← Oyunlar</button><b>${title}</b><span id="gStat" class="small">${extra}</span></div>`;}
  function bindBack(){const b=$('#gBack');if(b)b.onclick=renderGameMenu;}
  function startGame(id){stopTimer();curGame=id;({eslestir:gMatch,hizli:gTF,asmaca:gHang,cumle:gOrder})[id]();}
  function gEnd(msg,again){$('#gArea').innerHTML=`<div class="card empty"><div class="stat">${msg}</div><div class="row" style="justify-content:center;margin-top:12px"><button type="button" class="btn" id="gAgain">Tekrar oyna</button></div></div>`;$('#gAgain').onclick=again;}

  function gMatch(){
    const set=shuffle(gPool()).slice(0,6);let sel=null,done=0,errs=0;const t0=Date.now();
    $('#gameBox').innerHTML=gHead('Eşleştirme','<span id="gT">0 sn</span>')+`<div id="gArea"><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div id="mL"></div><div id="mR"></div></div><p class="small muted" style="margin-top:8px">Hata: <b id="mE">0</b></p></div>`;bindBack();
    gTimer=setInterval(()=>{const e=$('#gT');if(e)e.textContent=Math.round((Date.now()-t0)/1000)+' sn';},500);
    const btn=(v,side)=>`<button type="button" class="opt" data-id="${esc(v.id)}" data-s="${side}" style="justify-content:center;min-height:54px;margin:0 0 8px">${side==='L'?`<span class="ar" style="font-size:1.2rem">${esc(v.ar)}</span>`:`<span class="small">${esc(v.tr)}</span>`}</button>`;
    $('#mL').innerHTML=shuffle(set).map(v=>btn(v,'L')).join('');$('#mR').innerHTML=shuffle(set).map(v=>btn(v,'R')).join('');
    $('#gArea').querySelectorAll('.opt').forEach(b=>b.onclick=()=>{
      if(b.disabled)return;
      if(!sel||sel.dataset.s===b.dataset.s){if(sel)sel.style.outline='';sel=b;b.style.outline='2px solid var(--accent)';return;}
      if(sel.dataset.id===b.dataset.id){[sel,b].forEach(x=>{x.disabled=true;x.classList.add('right');x.style.outline='';});done++;sel=null;
        if(done===6){stopTimer();const s=Math.round((Date.now()-t0)/1000)+errs*5;const nb=setBest('eslestir',s,false);setTimeout(()=>gEnd(`${s} sn${nb?' · yeni rekor!':''}`,gMatch),400);$('#gArea').insertAdjacentHTML('beforeend',`<p class="small muted">Süre + her hata için 5 sn ceza.</p>`);}}
      else{errs++;$('#mE').textContent=errs;const a=sel;[a,b].forEach(x=>x.classList.add('wrong'));setTimeout(()=>{[a,b].forEach(x=>{x.classList.remove('wrong');x.style.outline='';});},450);sel=null;}
    });
  }

  function gTF(){
    let score=0,combo=0,left=60,cur=null,truth=false;const pool=gPool();
    $('#gameBox').innerHTML=gHead('Hızlı Doğru-Yanlış','<span id="gT">60</span> sn · <b id="gS">0</b> puan')+`<div id="gArea"><div class="card flash" style="cursor:default"><div class="ar" id="tfA"></div><div id="tfB" style="margin-top:8px;font-size:1.1rem"></div><div class="small muted" id="tfC" style="margin-top:6px" aria-live="polite"></div></div><div class="row" style="justify-content:center"><button type="button" class="btn bad" id="tfN" style="min-width:130px">✗ Yanlış</button><button type="button" class="btn" id="tfY" style="min-width:130px">✓ Doğru</button></div></div>`;bindBack();
    function next(){cur=pool[Math.random()*pool.length|0];truth=Math.random()<.5;let m=cur;if(!truth){let guard=0;do{m=pool[Math.random()*pool.length|0];guard++;}while((m===cur||m.tr===cur.tr)&&guard<20);}$('#tfA').textContent=cur.ar;$('#tfB').textContent=m.tr;}
    function ans(y){if(!cur)return;const ok=y===truth;if(ok){combo++;score+=10*Math.min(1+Math.floor(combo/3),4);}else{combo=0;}
      $('#tfC').innerHTML=ok?`<span style="color:var(--ok)">Doğru! ${combo>=3?'Kombo x'+Math.min(1+Math.floor(combo/3),4):''}</span>`:`<span style="color:var(--bad)">Yanlış: ${esc(cur.ar)} = ${esc(cur.tr)}</span>`;$('#gS').textContent=score;next();}
    $('#tfY').onclick=()=>ans(true);$('#tfN').onclick=()=>ans(false);next();
    gTimer=setInterval(()=>{left--;const e=$('#gT');if(e)e.textContent=left;if(left<=0){stopTimer();const nb=setBest('hizli',score);gEnd(`${score} puan${nb?' · yeni rekor!':''}`,gTF);}},1000);
  }

  const AR_KEYS='ا أ إ آ ء ؤ ئ ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه و ي ى ة'.split(' ');
  function gHang(){
    const cand=vocabItems().filter(v=>v.cat!=='rabit'&&!/[\s\/…\-()]/.test(stripH(v.ar))&&stripH(v.ar).length>=3&&stripH(v.ar).length<=9);
    const v=cand[Math.random()*cand.length|0];const word=[...stripH(v.ar)];const got=new Set();let miss=0;
    $('#gameBox').innerHTML=gHead('Kelime Avı','Hata: <b id="hM">0</b>/6')+`<div id="gArea"><div class="card" style="text-align:center"><div class="small muted">Anlamı</div><div style="font-size:1.15rem;font-weight:600;margin:4px 0 12px">${esc(v.tr)}</div><div id="hW" class="ar" style="font-size:2rem;letter-spacing:6px;direction:rtl"></div><div class="bar" style="margin-top:12px"><i id="hBar" style="width:0%;background:var(--bad)"></i></div></div><div id="hK" style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px;direction:rtl"></div></div>`;bindBack();
    const draw=()=>{$('#hW').textContent=word.map(c=>got.has(c)?c:'_').join(' ');};
    $('#hK').innerHTML=AR_KEYS.map(k=>`<button type="button" class="opt ar" data-k="${k}" style="justify-content:center;margin:0;padding:6px 0;font-size:1.3rem">${k}</button>`).join('');
    $('#hK').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;b.disabled=true;
      if(word.includes(k)){got.add(k);b.classList.add('right');draw();if(word.every(c=>got.has(c))){const b2=best();b2.asmaca=(b2.asmaca||0)+1;Y.save();setTimeout(()=>gEnd(`Buldun: ${v.ar}`,gHang),500);}}
      else{miss++;b.classList.add('wrong');$('#hM').textContent=miss;$('#hBar').style.width=(miss/6*100)+'%';if(miss>=6){$('#hW').textContent=word.join(' ');setTimeout(()=>gEnd(`Kelime: ${v.ar}`,gHang),900);}}});
    draw();
  }

  function gOrder(){
    const D=window.YDS_DATA||{};
    const V=D.V||[],G=D.G||[];
    const pool=[...V.map(v=>v[3]),...G.flatMap(g=>g.ex)].filter(s=>isArOnly(s)).map(s=>s.replace(/[.،؟!]$/,'').trim()).filter(s=>{const n=s.split(/\s+/).length;return n>=3&&n<=8;});
    const s=pool[Math.random()*pool.length|0];const words=s.split(/\s+/);let mix=shuffle(words.map((w,i)=>({w,i})));if(words.length>1)while(mix.every((x,i)=>x.i===i))mix=shuffle(mix);
    let picked=[];let score=best().cumle||0;
    $('#gameBox').innerHTML=gHead('Cümle Kur',`Toplam: <b id="cS">${score}</b>`)+`<div id="gArea"><div class="card"><div class="small muted">Kelimelere sırayla dokun (sağdan sola).</div><div id="cOut" class="ar" style="min-height:58px;border-bottom:2px dashed var(--line);margin:8px 0 12px;font-size:1.45rem"></div><div id="cIn" class="row" style="direction:rtl;gap:6px"></div><div class="row" style="margin-top:12px"><button type="button" class="btn ghost small" id="cUndo">Geri al</button><button type="button" class="btn" id="cCheck">Kontrol et</button></div><div id="cMsg" style="margin-top:8px" aria-live="polite"></div></div></div>`;bindBack();
    const draw=()=>{$('#cOut').textContent=picked.map(x=>x.w).join(' ');$('#cIn').innerHTML=mix.map((x,k)=>picked.includes(x)?'':`<button type="button" class="chip ar" data-k="${k}" style="font-size:1.25rem;padding:6px 14px">${esc(x.w)}</button>`).join('');$('#cIn').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{picked.push(mix[+b.dataset.k]);draw();});};
    $('#cUndo').onclick=()=>{picked.pop();draw();};
    $('#cCheck').onclick=()=>{if(picked.length<words.length){$('#cMsg').innerHTML='<span class="small muted">Önce bütün kelimeleri yerleştir.</span>';return;}
      const ok=picked.map(x=>x.w).join(' ')===words.join(' ');
      if(ok){const b=best();b.cumle=(b.cumle||0)+1;Y.save();}
      $('#cMsg').innerHTML=(ok?'<div class="explain"><b>Doğru!</b></div>':`<div class="explain"><b>Olmadı.</b> Doğrusu: <span class="ar">${esc(s)}</span></div>`)+'<div style="margin-top:8px;text-align:end"><button type="button" class="btn" id="cNext">Sonraki cümle</button></div>';$('#cNext').onclick=gOrder;$('#cCheck').disabled=true;};
    draw();
  }

  Y.hooks=Y.hooks||{};
  Y.hooks.oyunlar=function(){if(!curGame)renderGameMenu();};
  window.addEventListener('hashchange',()=>{if((location.hash||'')!=='#oyunlar'){stopTimer();curGame=null;}});
})();
