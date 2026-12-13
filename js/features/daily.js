/* Günün 5 Sorusu v2 — Her gün herkese aynı 5 soru · günlük seri, süre, 7 günlük takvim, yarına sayaç */
(function(){'use strict';
  const Y=window.YDS;if(!Y)return;
  const {st,save,esc,toast,$,buzz,today,act,trackAnswer}=Y;
  const LET='ABCDE';
  const MONTHS=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
  const DAYS_TR=['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'];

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
  function shiftYmd(ymd,delta){
    const p=ymd.split('-').map(Number);
    const d=new Date(p[0],(p[1]||1)-1,p[2]||1);
    d.setDate(d.getDate()+delta);
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  }
  function fmtSec(sec){
    const s=Math.max(0,Math.round(sec||0));
    const m=Math.floor(s/60),r=s%60;
    return m>0?`${m} dk ${String(r).padStart(2,'0')} sn`:`${r} sn`;
  }
  function fmtClock(sec){
    const s=Math.max(0,Math.round(sec||0));
    const m=Math.floor(s/60),r=s%60;
    return `${m}:${String(r).padStart(2,'0')}`;
  }
  function timeUntilTomorrow(){
    const now=new Date();
    const tom=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1,0,0,0);
    const diff=Math.max(0,Math.floor((tom-now)/1000));
    const h=Math.floor(diff/3600),m=Math.floor((diff%3600)/60),s=diff%60;
    return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  }

  function getHist(){
    const m=Y.mem();
    if(!m.dailyHist||typeof m.dailyHist!=='object')m.dailyHist={};
    return m.dailyHist;
  }
  function computeStreak(hist,refYmd){
    let cur=0;
    let d=hist[refYmd]?refYmd:shiftYmd(refYmd,-1);
    while(hist[d]){cur++;d=shiftYmd(d,-1);if(cur>400)break;}
    return cur;
  }
  function recordDailyDone(ds){
    const hist=getHist();
    const okN=ds.res.filter(Boolean).length;
    hist[ds.date]={ok:okN,total:5,sec:ds.sec||0};
    // Keep last 45 days to stay light
    const keys=Object.keys(hist).sort();
    while(keys.length>45){delete hist[keys.shift()];}
    const streak=computeStreak(hist,ds.date);
    const m=Y.mem();
    m.dailyStreak=streak;
    m.dailyBestStreak=Math.max(m.dailyBestStreak||0,streak);
    save();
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
      const fresh={date:t,ans:{},res:[],pos:0,done:false,startedAt:Date.now(),sec:0};
      Y.mem().daily=fresh;
      return fresh;
    }
    if(!cur.startedAt&&!cur.done)cur.startedAt=Date.now();
    return cur;
  }

  let qs=[],open=false,tickId=null;
  function stopTick(){if(tickId){clearInterval(tickId);tickId=null;}}

  function shareText(ds){
    const squares=ds.res.map(ok=>ok?'🟩':'🟥').join('');
    const okN=ds.res.filter(Boolean).length;
    const streak=computeStreak(getHist(),ds.date);
    const meta=[`${okN}/5`];
    if(ds.sec>0)meta.push(`⏱ ${fmtSec(ds.sec)}`);
    if(streak>0)meta.push(`🔥 ${streak} gün`);
    return `Aibic YDS Arapça · Günün 5 Sorusu (${formatTrDate(ds.date)})\n${squares}  ${meta.join(' · ')}\nhttps://tumerkancimen.com/yds-yokdil-arapca/`;
  }

  function renderWeekStrip(refYmd){
    const hist=getHist();
    const cells=[];
    for(let i=-6;i<=0;i++){
      const d=shiftYmd(refYmd,i);
      const p=d.split('-').map(Number);
      const dt=new Date(p[0],p[1]-1,p[2]);
      const dayLbl=DAYS_TR[dt.getDay()];
      const rec=hist[d];
      const isToday=i===0;
      const bg=rec?(rec.ok>=4?'var(--ok)':'var(--gold)'):'var(--line)';
      const txt=rec?`${rec.ok}/5`:'·';
      cells.push(`<div style="flex:1;text-align:center;padding:6px 2px;border-radius:8px;border:1px solid ${isToday?'var(--gold)':'var(--line)'};background:${rec?'rgba(181,131,42,.08)':'transparent'}">
        <div style="font-size:.68rem;opacity:.7">${dayLbl}</div>
        <div style="font-size:.78rem;font-weight:700;margin-top:2px;color:${rec?bg:'var(--muted)'}">${txt}</div>
      </div>`);
    }
    return `<div style="margin-top:12px">
      <div class="small muted" style="margin-bottom:6px">Son 7 gün</div>
      <div style="display:flex;gap:5px">${cells.join('')}</div>
    </div>`;
  }

  function draw(){
    stopTick();
    const box=$('#dailyHost');if(!box)return;
    const ds=getDailyState();
    if(!qs.length)qs=pickDailyQuestions(ds.date);
    if(!qs.length){box.innerHTML='';return;}

    if(ds.done){
      const hist=getHist();
      if(!hist[ds.date])recordDailyDone(ds);
      const okN=ds.res.filter(Boolean).length;
      const squares=ds.res.map(ok=>ok?'🟩':'🟥').join('');
      const streak=computeStreak(hist,ds.date);
      const bestStreak=Math.max(Y.mem().dailyBestStreak||0,streak);

      box.innerHTML=`<div class="card" style="border-color:var(--gold)">
        <div class="row" style="justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap">
          <div>
            <span class="pill gold">Günün 5 Sorusu · Tamamlandı</span>
            <h3 style="margin:6px 0 4px">${formatTrDate(ds.date)} — ${okN} / 5 doğru</h3>
            <div style="font-size:1.35rem;letter-spacing:3px;margin:4px 0" aria-label="${okN} doğru">${squares}</div>
          </div>
          <div class="row" style="gap:6px;flex-wrap:wrap">
            <button type="button" class="btn small" id="dailyShare">Skoru paylaş</button>
            <button type="button" class="btn ghost small" id="dailyToggleRev">${open?'Gizle':'Çözümleri gör'}</button>
            <button type="button" class="btn ghost small" id="dailyClose">Kapat</button>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px">
          <div style="padding:8px 10px;border:1px solid var(--line);border-radius:10px;text-align:center">
            <div style="font-weight:700;font-size:1.05rem">${ds.sec?fmtSec(ds.sec):'—'}</div>
            <div class="small muted">Süre</div>
          </div>
          <div style="padding:8px 10px;border:1px solid var(--line);border-radius:10px;text-align:center">
            <div style="font-weight:700;font-size:1.05rem">🔥 ${streak} gün</div>
            <div class="small muted">Seri (en iyi: ${bestStreak})</div>
          </div>
          <div style="padding:8px 10px;border:1px solid var(--line);border-radius:10px;text-align:center">
            <div style="font-weight:700;font-size:1.05rem;font-variant-numeric:tabular-nums" id="dailyCountdown">${timeUntilTomorrow()}</div>
            <div class="small muted">Yeni sorulara</div>
          </div>
        </div>
        ${renderWeekStrip(ds.date)}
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

      tickId=setInterval(()=>{
        const cd=$('#dailyCountdown');
        if(!cd){stopTick();return;}
        cd.textContent=timeUntilTomorrow();
      },1000);

      const cl=$('#dailyClose');if(cl)cl.onclick=()=>{stopTick();box.innerHTML='';};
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
    const elapsed=Math.max(0,Math.floor((Date.now()-(ds.startedAt||Date.now()))/1000));

    box.innerHTML=`<div class="card" style="border-color:var(--gold)">
      <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:8px;gap:8px">
        <span class="row" style="gap:6px;align-items:center">
          <span class="pill gold">Günün 5 Sorusu</span>
          <span class="pill">${idx+1} / 5</span>
          <span class="small muted" id="dailyTimer" style="font-variant-numeric:tabular-nums">⏱ ${fmtClock(elapsed)}</span>
        </span>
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

    tickId=setInterval(()=>{
      const el=$('#dailyTimer');
      if(!el){stopTick();return;}
      el.textContent='⏱ '+fmtClock((Date.now()-(ds.startedAt||Date.now()))/1000);
    },1000);

    $('#dailyClose').onclick=()=>{stopTick();box.innerHTML='';};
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
      else{
        ds.sec=Math.max(1,Math.round((Date.now()-(ds.startedAt||Date.now()))/1000));
        ds.done=true;
        recordDailyDone(ds);
        open=false;
        draw();
      }
    };
  }

  Y.startDaily=function(){
    qs=pickDailyQuestions(today());
    draw();
    const box=$('#dailyHost');
    if(box)box.scrollIntoView({behavior:'smooth',block:'nearest'});
  };
  window.addEventListener('hashchange',stopTick);
})();
