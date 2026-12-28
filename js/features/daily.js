/* Günün 5 Sorusu v3 — Her soru için 10 saniyelik geri sayım · genel ilerleme sayacına (Doğru soru x/1076) tam işleme */
(function(){'use strict';
  const Y=window.YDS;if(!Y)return;
  const {st,save,esc,toast,$,buzz,today,act,trackAnswer}=Y;
  const LET='ABCDE';
  const Q_LIMIT=10; // Her soru için 10 saniyelik geri sayım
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
  function timeUntilTomorrow(){
    const now=new Date();
    const tom=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1,0,0,0);
    const diff=Math.max(0,Math.floor((tom-now)/1000));
    const h=Math.floor(diff/3600),m=Math.floor((diff%3600)/60),s=diff%60;
    return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  }
  function ico(name,size){
    return window.AIBIC_UI?window.AIBIC_UI.icon(name,size||15):'';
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
      const fresh={date:t,ans:{},res:[],pos:0,done:false,sec:0,qStartedAt:Date.now()};
      Y.mem().daily=fresh;
      return fresh;
    }
    return cur;
  }

  let qs=[],open=false,tickId=null,remMs=Q_LIMIT*1000,lastTick=0;
  function stopTick(){if(tickId){clearInterval(tickId);tickId=null;}}

  function shareText(ds){
    const marks=ds.res.map(ok=>ok?'[D]':'[Y]').join(' ');
    const okN=ds.res.filter(Boolean).length;
    const streak=computeStreak(getHist(),ds.date);
    const meta=[`${okN}/5`];
    if(ds.sec>0)meta.push(fmtSec(ds.sec));
    if(streak>0)meta.push(`${streak} gün seri`);
    return `Aibic YDS Arapça · Günün 5 Sorusu (${formatTrDate(ds.date)})\n${marks} · ${meta.join(' · ')}\nhttps://tumerkancimen.com/yds-yokdil-arapca/`;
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
      const bg=rec?(rec.ok>=4?'var(--ok)':'var(--accent)'):'var(--line)';
      const txt=rec?`${rec.ok}/5`:'·';
      cells.push(`<div style="flex:1;text-align:center;padding:6px 2px;border-radius:7px;border:1px solid ${isToday?'var(--accent)':'var(--line)'};background:${rec?'var(--accent-soft)':'transparent'}">
        <div style="font-size:.68rem;opacity:.75">${dayLbl}</div>
        <div style="font-size:.78rem;font-weight:700;margin-top:2px;color:${rec?bg:'var(--muted)'}">${txt}</div>
      </div>`);
    }
    return `<div style="margin-top:12px">
      <div class="small muted" style="margin-bottom:6px">Son 7 gün</div>
      <div style="display:flex;gap:5px">${cells.join('')}</div>
    </div>`;
  }

  function renderDistractors(q,a){
    if(Array.isArray(q.w)&&q.w.length===q.o.length){
      return `<div style="margin-top:8px;padding-top:8px;border-top:1px solid var(--line);display:flex;flex-direction:column;gap:4px">${q.o.map((opt,oi)=>`<div class="small"><b style="color:${oi===a?'var(--ok)':'var(--bad)'}">${LET[oi]})</b> <span class="ar" lang="ar" style="font-size:1.02em">${esc(opt)}</span> — ${esc(q.w[oi])}</div>`).join('')}</div>`;
    }
    return '';
  }

  function submitDailyAnswer(ds,idx,q,a,oi,timedOut){
    if(ds.ans[idx]!==undefined)return;
    stopTick();
    const spent=Math.max(1,Math.min(Q_LIMIT,Math.round((Q_LIMIT*1000-remMs)/1000)));
    ds.sec=(ds.sec||0)+spent;
    const ok=!timedOut&&oi===a;
    ds.ans[idx]=timedOut?-1:oi;
    ds.res[idx]=ok;
    buzz(ok?'ok':'bad');
    act(ok);
    // Genel ilerleme sayacına (Doğru soru x/1076) ve Seviye Yolu'na doğrudan işle
    if(Y.setResForId)Y.setResForId(q.id,ok?'ok':'bad');
    if(trackAnswer)trackAnswer(q.id,ok);
    if(!ok){
      const w=st('wrongs',[]);
      if(!w.some(z=>z.qid===q.id)){
        w.unshift({qid:q.id,type:q.c||'kelime',src:'Günün 5 Sorusu',text:q.s,note:`Doğru: ${LET[a]}) ${q.o[a]}\n${q.e||q.k||''}`.trim(),date:today()});
      }
    }
    save();
    if(Y.renderStats)try{Y.renderStats();}catch(_){}
    if(Y.renderPath)try{Y.renderPath();}catch(_){}
    draw();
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
      const streak=computeStreak(hist,ds.date);
      const bestStreak=Math.max(Y.mem().dailyBestStreak||0,streak);
      const dots=ds.res.map((ok,i)=>`<span style="display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:7px;font-weight:700;font-size:.82rem;background:${ok?'var(--ok-soft)':'var(--bad-soft)'};color:${ok?'var(--ok)':'var(--bad)'};border:1px solid ${ok?'var(--ok)':'var(--bad)'}">${i+1}</span>`).join('');

      box.innerHTML=`<div class="card" style="border-color:var(--accent)">
        <div class="row" style="justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap">
          <div>
            <span class="pill gold">Günün 5 Sorusu · Tamamlandı</span>
            <h3 style="margin:6px 0 6px">${formatTrDate(ds.date)} — ${okN} / 5 doğru</h3>
            <div style="display:flex;gap:6px;margin:4px 0" aria-label="${okN} doğru">${dots}</div>
          </div>
          <div class="row" style="gap:6px;flex-wrap:wrap">
            <button type="button" class="btn small" id="dailyShare">Skoru paylaş</button>
            <button type="button" class="btn ghost small" id="dailyToggleRev">${open?'Gizle':'Çözümleri gör'}</button>
            <button type="button" class="btn ghost small" id="dailyClose">Kapat</button>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px">
          <div style="padding:8px 10px;border:1px solid var(--line);border-radius:8px;text-align:center">
            <div style="font-weight:700;font-size:1.05rem">${ds.sec?fmtSec(ds.sec):'—'}</div>
            <div class="small muted">Toplam süre</div>
          </div>
          <div style="padding:8px 10px;border:1px solid var(--line);border-radius:8px;text-align:center">
            <div style="font-weight:700;font-size:1.05rem">${ico('flame',15)} ${streak} gün</div>
            <div class="small muted">Seri (en iyi: ${bestStreak})</div>
          </div>
          <div style="padding:8px 10px;border:1px solid var(--line);border-radius:8px;text-align:center">
            <div style="font-weight:700;font-size:1.05rem;font-variant-numeric:tabular-nums" id="dailyCountdown">${timeUntilTomorrow()}</div>
            <div class="small muted">Yeni sorulara</div>
          </div>
        </div>
        ${renderWeekStrip(ds.date)}
        ${open?`<div style="margin-top:12px;border-top:1px solid var(--line);padding-top:10px">${qs.map((q,idx)=>{
          const a=q.a==null?0:q.a;
          const pick=ds.ans[idx];
          const ok=pick===a;
          const statusTxt=ok?'Doğru':(pick===-1?`Süre doldu (Doğru: ${LET[a]})`:`Yanlış (Seçimin: ${LET[pick]}, Doğru: ${LET[a]})`);
          const isStemAr=!q.stemTr&&/[\u0600-\u06FF]/.test(q.s||'');
          return `<div style="padding:10px 0;border-bottom:1px solid var(--line)">
            <div class="small" style="font-weight:600;color:${ok?'var(--ok)':'var(--bad)'}">Soru ${idx+1} · ${statusTxt}</div>
            <div class="${isStemAr?'ar':''}" style="margin:4px 0;font-size:${isStemAr?'1.15rem':'.95rem'}">${esc(q.s)}</div>
            <div class="small"><b>${LET[a]})</b> ${esc(q.o[a])} — ${esc(q.e||q.k||'')}</div>
            ${renderDistractors(q,a)}
          </div>`;
        }).join('')}</div>`:''}
      </div>`;

      tickId=setInterval(()=>{
        const cd=$('#dailyCountdown');
        if(!cd){stopTick();return;}
        cd.textContent=timeUntilTomorrow();
      },1000);

      const cl=$('#dailyClose');if(cl)cl.onclick=()=>{stopTick();box.innerHTML='';if(Y.renderHome)Y.renderHome();};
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

    if(picked===undefined){
      remMs=Q_LIMIT*1000;
      lastTick=Date.now();
    }
    const secDisp=picked===undefined?Math.ceil(remMs/1000):0;

    box.innerHTML=`<div class="card" style="border-color:var(--accent)">
      <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:6px;gap:8px">
        <span class="row" style="gap:6px;align-items:center">
          <span class="pill gold">Günün 5 Sorusu</span>
          <span class="pill">${idx+1} / 5</span>
          ${picked===undefined?`<span class="pill" id="dailyTimer" style="font-variant-numeric:tabular-nums;gap:4px;display:inline-flex;align-items:center">${ico('clock',14)} <span id="dailySec">${secDisp} sn</span></span>`:''}
        </span>
        <button type="button" class="btn ghost small" id="dailyClose">Kapat</button>
      </div>
      ${picked===undefined?`<div style="height:6px;border-radius:6px;background:var(--line);overflow:hidden;margin-bottom:10px"><div id="dailyBar" style="height:100%;width:100%;background:var(--accent);transition:width .12s linear"></div></div>`:''}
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
        <b>${picked===a?'Doğru!':(picked===-1?'Süre doldu — Doğru cevap: '+LET[a]+')':'Yanlış — Doğru cevap: '+LET[a]+')')}</b> ${esc(q.e||q.k||'')}
        ${renderDistractors(q,a)}
      </div>
      <div style="margin-top:10px;text-align:end">
        <button type="button" class="btn" id="dailyNext">${idx<4?'Sonraki soru ›':'Sonucu gör'}</button>
      </div>`:''}
    </div>`;

    if(picked===undefined){
      tickId=setInterval(()=>{
        const now=Date.now();
        remMs=Math.max(0,remMs-(now-lastTick));
        lastTick=now;
        const secEl=$('#dailySec'),barEl=$('#dailyBar'),tmEl=$('#dailyTimer');
        if(!secEl){stopTick();return;}
        const s=Math.ceil(remMs/1000);
        secEl.textContent=s+' sn';
        if(barEl){
          barEl.style.width=(remMs/(Q_LIMIT*1000)*100)+'%';
          if(s<=3)barEl.style.background='var(--bad)';
        }
        if(tmEl&&s<=3){tmEl.style.color='var(--bad)';tmEl.style.borderColor='var(--bad)';}
        if(remMs<=0){
          submitDailyAnswer(ds,idx,q,a,-1,true);
        }
      },100);
    }

    $('#dailyClose').onclick=()=>{stopTick();box.innerHTML='';if(Y.renderHome)Y.renderHome();};
    box.querySelectorAll('[data-doi]').forEach(b=>b.onclick=()=>{
      submitDailyAnswer(ds,idx,q,a,+b.dataset.doi,false);
    });
    const nx=$('#dailyNext');
    if(nx)nx.onclick=()=>{
      if(idx<4){ds.pos=idx+1;save();draw();}
      else{
        ds.done=true;
        recordDailyDone(ds);
        open=false;
        if(Y.renderStats)try{Y.renderStats();}catch(_){}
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
