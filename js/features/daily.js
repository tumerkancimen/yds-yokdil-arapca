/* Günün 5 Sorusu — Her gün herkese aynı 5 soru + paylaşılabilir skor kartı */
(function(){'use strict';
  const Y=window.YDS;if(!Y)return;
  const {st,save,esc,toast,$,buzz,today,act,trackAnswer}=Y;
  const LET='ABCDE';
  const MONTHS=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];

  function hashSeed(str){
    let h=2166136261>>>0;
    for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}
    return h>>>0;
  }
  function mulberry32(a){
    return function(){
      a|=0;a=a+0x6D2B79F5|0;
      let t=Math.imul(a^a>>>15,1|a);
      t=t+Math.imul(t^t>>>7,61|t)^t;
      return ((t^t>>>14)>>>0)/4294967296;
    };
  }
  function formatTrDate(ymd){
    const p=ymd.split('-').map(Number);
    return `${p[2]} ${MONTHS[(p[1]||1)-1]||''} ${p[0]}`;
  }
  function pickDailyQuestions(ymd){
    const D=window.YDS_DATA||{};
    const pool=[];
    (D.Q||[]).forEach((q,i)=>{
      if(!q||q.hidden||q.pi!==undefined||q.c==='cloze'||q.c==='okuma')return;
      if(!Array.isArray(q.o)||q.o.length!==5)return;
      pool.push(Object.assign({id:'q'+i},q));
    });
    (D.B||[]).forEach((q,i)=>{
      if(!q||q.hidden||q.pi!==undefined||q.c==='cloze'||q.c==='okuma')return;
      if(!Array.isArray(q.o)||q.o.length!==5)return;
      pool.push(Object.assign({id:'b'+i,a:q.a==null?0:q.a},q));
    });
    const rnd=mulberry32(hashSeed('aibic-daily-'+ymd));
    const chosen=[],used=new Set();
    let guard=0;
    while(chosen.length<5&&pool.length&&guard<200){
      guard++;
      const idx=Math.floor(rnd()*pool.length);
      const q=pool[idx];
      if(!used.has(q.id)){used.add(q.id);chosen.push(q);}
    }
    return chosen;
  }
  function getDailyState(){
    const t=today();
    const cur=st('daily',null);
    if(!cur||cur.date!==t){
      const fresh={date:t,ans:{},res:[],pos:0,done:false};
      Y.mem().daily=fresh;
      return fresh;
    }
    return cur;
  }

  let qs=[],open=false;

  function shareText(ds){
    const squares=ds.res.map(ok=>ok?'🟩':'🟥').join('');
    const okN=ds.res.filter(Boolean).length;
    return `Aibic YDS Arapça · Günün 5 Sorusu (${formatTrDate(ds.date)})\n${squares}  ${okN}/5\nhttps://tumerkancimen.com/yds-yokdil-arapca/`;
  }

  function draw(){
    const box=$('#dailyHost');if(!box)return;
    const ds=getDailyState();
    if(!qs.length)qs=pickDailyQuestions(ds.date);
    if(!qs.length){box.innerHTML='';return;}

    if(ds.done){
      const okN=ds.res.filter(Boolean).length;
      const squares=ds.res.map(ok=>ok?'🟩':'🟥').join('');
      box.innerHTML=`<div class="card" style="border-color:var(--gold)">
        <div class="row" style="justify-content:space-between;align-items:center">
          <div>
            <span class="pill gold">Günün 5 Sorusu · Tamamlandı</span>
            <h3 style="margin:6px 0 4px">${formatTrDate(ds.date)} — ${okN} / 5 doğru</h3>
            <div style="font-size:1.35rem;letter-spacing:3px;margin:4px 0" aria-label="${okN} doğru">${squares}</div>
          </div>
          <div class="row">
            <button type="button" class="btn small" id="dailyShare">Skoru paylaş</button>
            <button type="button" class="btn ghost small" id="dailyToggleRev">${open?'Gizle':'Çözümleri gör'}</button>
          </div>
        </div>
        ${open?`<div style="margin-top:12px;border-top:1px solid var(--line);padding-top:10px">${qs.map((q,idx)=>{
          const a=q.a==null?0:q.a;
          const pick=ds.ans[idx];
          const ok=pick===a;
          const isStemAr=!q.stemTr&&/[\u0600-\u06FF]/.test(q.s||'');
          return `<div style="padding:10px 0;border-bottom:1px solid var(--line)">
            <div class="small muted">Soru ${idx+1} · ${ok?'🟩 Doğru':'🟥 Yanlış (Seçimin: '+LET[pick]+', Doğru: '+LET[a]+')'}</div>
            <div class="${isStemAr?'ar':''}" style="margin:4px 0;font-size:${isStemAr?'1.15rem':'.95rem'}">${esc(q.s)}</div>
            <div class="small"><b>${LET[a]})</b> ${esc(q.o[a])} — ${esc(q.e||q.k||'')}</div>
          </div>`;
        }).join('')}</div>`:''}
      </div>`;
      const sh=$('#dailyShare');
      if(sh)sh.onclick=async()=>{
        const txt=shareText(ds);
        if(navigator.share){
          try{await navigator.share({title:'Aibic YDS Arapça',text:txt});return;}catch(_){}
        }
        try{await navigator.clipboard.writeText(txt);toast('Skor kartı kopyalandı!');}
        catch(_){toast(txt);}
      };
      const tr=$('#dailyToggleRev');
      if(tr)tr.onclick=()=>{open=!open;draw();};
      return;
    }

    const idx=Math.min(ds.pos||0,qs.length-1);
    const q=qs[idx];
    const a=q.a==null?0:q.a;
    const picked=ds.ans[idx];
    const isStemAr=!q.stemTr&&/[\u0600-\u06FF]/.test(q.s||'');
    const isOptAr=!(q.tr||q.c==='ilgisiz')&&/[\u0600-\u06FF]/.test((q.o||[])[0]||'');

    box.innerHTML=`<div class="card" style="border-color:var(--gold)">
      <div class="row" style="justify-content:space-between;margin-bottom:8px">
        <span><span class="pill gold">Günün 5 Sorusu</span> <span class="pill">${idx+1} / 5</span></span>
        <button type="button" class="btn ghost small" id="dailyClose">Kapat</button>
      </div>
      <div class="q-stem${isStemAr?' ar':''}" style="white-space:pre-line">${esc(q.s)}</div>
      <div role="group" aria-label="Günün sorusu şıkları">
        ${q.o.map((o,oi)=>{
          let cls='';
          if(picked!==undefined){
            if(oi===a)cls=' right';
            else if(oi===picked)cls=' wrong';
          }
          return `<button type="button" class="opt${cls}" data-doi="${oi}" ${picked!==undefined?'disabled':''}>
            <span class="L">${LET[oi]})</span>
            <span class="${isOptAr?'ar':''}" style="${isOptAr?'font-size:1.12em;flex:1':'flex:1'}">${esc(o)}</span>
          </button>`;
        }).join('')}
      </div>
      ${picked!==undefined?`<div class="explain" style="margin-top:10px">
        <b>${picked===a?'Doğru!':'Yanlış — Doğru cevap: '+LET[a]+')'}</b> ${esc(q.e||q.k||'')}
      </div>
      <div style="margin-top:10px;text-align:end">
        <button type="button" class="btn" id="dailyNext">${idx<4?'Sonraki soru ›':'Sonucu gör'}</button>
      </div>`:''}
    </div>`;

    $('#dailyClose').onclick=()=>{box.innerHTML='';};
    box.querySelectorAll('[data-doi]').forEach(b=>b.onclick=()=>{
      if(ds.ans[idx]!==undefined)return;
      const oi=+b.dataset.doi;
      const ok=oi===a;
      ds.ans[idx]=oi;
      ds.res[idx]=ok;
      buzz(ok?'ok':'bad');
      act(ok);
      if(trackAnswer)trackAnswer(q.id,ok);
      if(!ok){
        const w=st('wrongs',[]);
        if(!w.some(z=>z.qid===q.id)){
          w.unshift({qid:q.id,type:q.c||'kelime',src:'Günün 5 Sorusu',text:q.s,note:`Doğru: ${LET[a]}) ${q.o[a]}\n${q.e||q.k||''}`.trim(),date:today()});
        }
      }
      save();
      draw();
    });
    const nx=$('#dailyNext');
    if(nx)nx.onclick=()=>{
      if(idx<4){ds.pos=idx+1;save();draw();}
      else{ds.done=true;save();open=false;draw();}
    };
  }

  Y.startDaily=function(){
    qs=pickDailyQuestions(today());
    draw();
    const box=$('#dailyHost');
    if(box)box.scrollIntoView({behavior:'smooth',block:'nearest'});
  };
})();
