/* Süreli Deneme Sınavı Modu — 80 soru, 180 dk, gerçek YDS bölüm dağılımı (Görev 5) */
(function(){'use strict';
  const Y=window.YDS;if(!Y)return;
  const esc=Y.esc,LET='ABCDE';
  const STORE_KEY='yds-mock-exam-v1';
  const DURATION=180*60; // 180 dakika (saniye)

  const SPEC=[
    {id:'kelime',  r:'1–6',   n:6,  name:'Sözcük boşluğu',        cats:['kelime']},
    {id:'dilb',    r:'7–16',  n:10, name:'Dil bilgisi / ifade',   cats:['dilb','rabit']},
    {id:'cloze',   r:'17–26', n:10, name:'Cloze (parça boşluğu)', cats:['cloze']},
    {id:'tamam',   r:'27–36', n:10, name:'Cümle tamamlama',       cats:['tamam']},
    {id:'ceviri',  r:'37–42', n:6,  name:'Çeviri',                cats:['ceviri']},
    {id:'okuma',   r:'43–62', n:20, name:'Okuma parçaları',       cats:['okuma']},
    {id:'diyalog', r:'63–67', n:5,  name:'Diyalog tamamlama',     cats:['diyalog']},
    {id:'yakin',   r:'68–71', n:4,  name:'Anlamca en yakın',      cats:['yakin']},
    {id:'paragraf',r:'72–75', n:4,  name:'Paragraf tamamlama',    cats:['paragraf']},
    {id:'ilgisiz', r:'76–80', n:5,  name:'Anlam bütünlüğü',       cats:['ilgisiz']}
  ];

  let state=null,timer=null,mapOpen=false,revFilter='wrong',revOpen=false;

  const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;};

  function loadState(){
    try{const s=localStorage.getItem(STORE_KEY);return s?JSON.parse(s):null;}catch(e){return null;}
  }
  function saveState(){
    try{
      if(state)localStorage.setItem(STORE_KEY,JSON.stringify(state));
      else localStorage.removeItem(STORE_KEY);
    }catch(e){}
  }
  function stopTimer(){if(timer){clearInterval(timer);timer=null;}}

  function allPool(){
    const D=window.YDS_DATA||{};
    const Q=(D.Q||[]).map((q,i)=>q?Object.assign({id:'q'+i,_src:'Q'},q):null).filter(Boolean);
    const B=(D.B||[]).map((q,i)=>q?Object.assign({id:'b'+i,_src:'B',a:q.a==null?0:q.a},q):null).filter(Boolean);
    const PAS=D.PAS||[];
    // Gizli veya eksik pasajlı soruları denemeden hariç tut
    return [...Q,...B].filter(q=>{
      if(q.hidden)return false;
      if(q._src==='Q'&&q.c==='cloze'&&q.pi!==undefined){
        const m=String(q.s||'').match(/\((\d+)\)/);
        if(!m||!(PAS[q.pi]||'').includes('('+m[1]+')'))return false;
      }
      return Array.isArray(q.o)&&q.o.length===5;
    });
  }

  function buildExam(){
    const pool=allPool();
    const used=new Set();
    const items=[];
    for(const sec of SPEC){
      const cands=shuffle(pool.filter(q=>sec.cats.includes(q.c)&&!used.has(q.id)));
      const pick=cands.slice(0,sec.n);
      pick.forEach(q=>{
        used.add(q.id);
        items.push({id:q.id,sec:sec.id});
      });
    }
    return {
      startedAt:Date.now(),
      leftSec:DURATION,
      lastTick:Date.now(),
      pos:0,
      items,
      ans:{},
      flags:{},
      done:false,
      summary:null
    };
  }

  function findItem(id){
    const D=window.YDS_DATA||{};
    if(id.startsWith('q'))return (D.Q||[])[+id.slice(1)];
    if(id.startsWith('b')){const q=(D.B||[])[+id.slice(1)];return q?Object.assign({a:q.a==null?0:q.a},q):null;}
    return null;
  }

  function fmtTime(sec){
    const s=Math.max(0,Math.floor(sec));
    const h=Math.floor(s/3600),m=Math.floor((s%3600)/60),r=s%60;
    const p=n=>String(n).padStart(2,'0');
    return `${p(h)}:${p(m)}:${p(r)}`;
  }

  function syncRemaining(){
    if(!state||state.done)return;
    const now=Date.now();
    const dt=Math.max(0,Math.floor((now-(state.lastTick||now))/1000));
    if(dt>0){
      state.leftSec=Math.max(0,state.leftSec-dt);
      state.lastTick=now;
      saveState();
    }
  }

  function startTicker(){
    stopTimer();
    if(!state||state.done)return;
    state.lastTick=Date.now();
    timer=setInterval(()=>{
      if(!state||state.done){stopTimer();return;}
      syncRemaining();
      const tEl=document.getElementById('exTimer');
      if(tEl){
        tEl.textContent=fmtTime(state.leftSec);
        tEl.classList.toggle('low',state.leftSec<=600);
      }
      if(state.leftSec<=0){finishExam(true);}
    },1000);
  }

  function finishExam(timeout){
    if(!state||state.done)return;
    stopTimer();
    syncRemaining();
    const sc={};
    SPEC.forEach(s=>{sc[s.id]={ok:0,n:0};});
    const wrongs=Y.st('wrongs',[]);
    const PAS=(window.YDS_DATA&&window.YDS_DATA.PAS)||[];
    let tot=0,answered=0;
    const dateStr=new Date().toISOString().slice(0,10);

    state.items.forEach(it=>{
      const q=findItem(it.id);if(!q)return;
      const a=q.a==null?0:q.a;
      sc[it.sec].n++;
      const pick=state.ans[it.id];
      if(pick!==undefined){
        answered++;
        if(pick===a){sc[it.sec].ok++;tot++;}
        else{
          if(!wrongs.some(w=>w.qid===it.id)){
            const pasTxt=q.pi!==undefined&&PAS[q.pi]?PAS[q.pi]+'\n\n':'';
            wrongs.unshift({
              qid:it.id,
              type:it.sec,
              src:'Süreli Deneme',
              text:pasTxt+q.s,
              note:`Doğru cevap: ${LET[a]}) ${q.o[a]}\n${q.e||q.k||''}`.trim(),
              date:dateStr
            });
          }
        }
      }
    });

    const secMap={};
    SPEC.forEach(s=>{secMap[s.id]=sc[s.id].ok;});
    const exList=Y.st('exams',[]);
    const examName=`Süreli Deneme #${exList.length+1}`;
    exList.unshift({date:dateStr,name:examName,sc:secMap,tot,mode:'timed',answered});
    Y.save();
    if(Y.act)try{Y.act(null);}catch(e){}

    state.done=true;
    state.summary={tot,answered,totalQ:state.items.length,score:tot*1.25,sc,timeout:!!timeout,examName};
    saveState();
    render();
  }

  function renderIntro(box){
    const saved=loadState();
    const hasActive=saved&&!saved.done&&saved.items&&saved.items.length;
    box.innerHTML=`<div class="card">
      <h3>80 Soruluk Süreli YDS Denemesi</h3>
      <p class="muted">Gerçek ÖSYM YDS dağılımıyla (${SPEC.map(s=>`${s.name}: ${s.n}`).join(', ')}) tekrarsız 80 soru, 180 dakika süre. Sayfa kapansa da kaldığın yerden devam edebilirsin.</p>
      <div class="row" style="margin-top:12px">
        ${hasActive?`<button type="button" class="btn" id="exResume">Kaldığım yerden devam et (${Object.keys(saved.ans||{}).length}/${saved.items.length})</button>`:''}
        <button type="button" class="btn ${hasActive?'ghost':''}" id="exNew">${hasActive?'Yeni deneme başlat':'Denemeyi başlat (80 soru · 180 dk)'}</button>
      </div>
      <p class="small muted" style="margin-top:10px">Bitirdiğinde bölüm bazlı doğru sayın, puanın (doğru × 1,25) ve zayıf konu önerin hesaplanır; yanlışların Yanlış Defteri'ne, sonucun ise Plan &amp; Takip → Deneme kaydına otomatik eklenir.</p>
    </div>`;
    const resBtn=document.getElementById('exResume');
    if(resBtn)resBtn.onclick=()=>{state=saved;startTicker();render();};
    document.getElementById('exNew').onclick=()=>{
      if(hasActive&&!confirm('Devam eden deneme sıfırlanıp yeni 80 soru hazırlanacak. Devam edilsin mi?'))return;
      state=buildExam();saveState();startTicker();render();
    };
  }

  function irabLink(ar){
    const clean=String(ar||'').replace(/[-_–—.…]{2,}|…/g,' ').replace(/\s+/g,' ').trim();
    if(!/[\u0600-\u06FF]/.test(clean))return '';
    return 'https://tumerkancimen.com/irab-motoru/?q='+encodeURIComponent(clean.split(/\s+/).slice(0,18).join(' '));
  }

  function renderSummary(box){
    const sm=state.summary;
    const PAS=(window.YDS_DATA&&window.YDS_DATA.PAS)||[];
    const rows=SPEC.map(s=>{
      const d=sm.sc[s.id]||{ok:0,n:s.n};
      const pct=d.n?Math.round(d.ok/d.n*100):0;
      return {s,ok:d.ok,n:d.n,pct};
    });
    const weak=[...rows].sort((a,b)=>a.pct-b.pct)[0];
    const detailed=state.items.map((it,idx)=>{
      const q=findItem(it.id);if(!q)return null;
      const a=q.a==null?0:q.a;
      const pick=state.ans[it.id];
      const status=pick===undefined?'blank':(pick===a?'ok':'wrong');
      const sec=SPEC.find(s=>s.id===it.sec);
      return {idx,it,q,a,pick,status,sec};
    }).filter(Boolean);
    const nWrong=detailed.filter(x=>x.status==='wrong').length;
    const nBlank=detailed.filter(x=>x.status==='blank').length;
    const nOk=detailed.filter(x=>x.status==='ok').length;
    const filtered=revFilter==='all'?detailed:detailed.filter(x=>x.status===revFilter);

    const revHtml=revOpen?`
      <div class="card" id="exRevCard">
        <h3>Soru soru çözüm incelemesi</h3>
        <div class="chips" role="group" aria-label="Çözüm filtresi">
          <button type="button" class="chip${revFilter==='wrong'?' on':''}" data-rf="wrong">Yanlışlar (${nWrong})</button>
          <button type="button" class="chip${revFilter==='blank'?' on':''}" data-rf="blank">Boşlar (${nBlank})</button>
          <button type="button" class="chip${revFilter==='ok'?' on':''}" data-rf="ok">Doğrular (${nOk})</button>
          <button type="button" class="chip${revFilter==='all'?' on':''}" data-rf="all">Tümü (${detailed.length})</button>
        </div>
        ${filtered.length?filtered.map(x=>{
          const isStemAr=!x.q.stemTr&&/[\u0600-\u06FF]/.test(x.q.s||'');
          const isOptAr=!(x.q.tr||x.q.c==='ilgisiz')&&/[\u0600-\u06FF]/.test((x.q.o||[])[0]||'');
          const badge=x.status==='ok'?'<span class="pill" style="background:var(--ok-soft);color:var(--ok)">✓ Doğru</span>':x.status==='wrong'?'<span class="pill" style="background:var(--bad-soft);color:var(--bad)">✗ Yanlış</span>':'<span class="pill">○ Boş</span>';
          const iUrl=isStemAr?irabLink(x.q.s):'';
          return `<div style="border-top:1px solid var(--line);padding:14px 0">
            <div class="row" style="justify-content:space-between;margin-bottom:6px">
              <span><span class="pill gold">Soru ${x.idx+1}</span> <span class="pill">${esc(x.sec?x.sec.name:x.it.sec)}</span></span>
              ${badge}
            </div>
            ${x.q.pi!==undefined&&PAS[x.q.pi]?`<div class="passage ar">${esc(PAS[x.q.pi])}</div>`:''}
            <div class="q-stem${isStemAr?' ar':''}" style="white-space:pre-line;margin-bottom:8px">${esc(x.q.s)}</div>
            <div>${x.q.o.map((o,oi)=>{
              const cls=oi===x.a?' right':(x.pick===oi?' wrong':'');
              return `<div class="opt${cls}" style="cursor:default;pointer-events:none"><span class="L">${LET[oi]})</span><span class="${isOptAr?'ar':''}" style="${isOptAr?'font-size:1.1em;flex:1':'flex:1'}">${esc(o)}</span></div>`;
            }).join('')}</div>
            <div class="explain" style="margin-top:8px">
              <b>Doğru cevap: ${LET[x.a]})</b> ${x.pick!==undefined&&x.pick!==x.a?`<span class="small muted">(Senin seçimin: ${LET[x.pick]})</span> `:''}
              ${esc(x.q.e||x.q.k||'Açıklama bulunmuyor.')}
              ${Array.isArray(x.q.st)&&x.q.st.length?`<ol class="small" style="margin:6px 0 0 18px;padding:0">${x.q.st.map(st=>`<li>${esc(st)}</li>`).join('')}</ol>`:''}
              ${iUrl?`<div><a class="irab-go" href="${esc(iUrl)}" target="_blank" rel="noopener">İ'râb Motoru'nda incele ↗</a></div>`:''}
            </div>
          </div>`;
        }).join(''):'<div class="empty">Bu filtrede soru yok.</div>'}
      </div>`:'';

    box.innerHTML=`<div class="card">
      <h3>${sm.timeout?'Süre doldu — Deneme sonucu':'Deneme tamamlandı'}</h3>
      <div class="stat3" style="margin-top:10px">
        <div class="stat"><b>${sm.score.toFixed(2).replace('.',',')}</b><span>YDS puanı</span></div>
        <div class="stat"><b>${sm.tot}<i>/${sm.totalQ}</i></b><span>doğru</span></div>
        <div class="stat"><b>${sm.answered}<i>/${sm.totalQ}</i></b><span>işaretlenen</span></div>
      </div>
      <div class="tip"><b>Öneri:</b> En zayıf bölümün <b>${esc(weak.s.name)}</b> (%${weak.pct}). <a href="#sinav">Stratejileri incele</a> veya <a href="#banka">Soru bankasında çalış</a>.</div>
      <div style="overflow-x:auto;margin-top:10px">
        <table>
          <thead><tr><th>Soru</th><th>Bölüm</th><th class="num">Doğru</th><th class="num">Başarı</th></tr></thead>
          <tbody>${rows.map(r=>`<tr><td class="num">${r.s.r}</td><td>${esc(r.s.name)}</td><td class="num">${r.ok}/${r.n}</td><td class="num">%${r.pct}</td></tr>`).join('')}</tbody>
        </table>
      </div>
      <p class="small muted" style="margin-top:10px">Bu sonuç <b>Plan &amp; Takip → Deneme kaydı</b> bölümüne (${esc(sm.examName)}) eklendi; yanlış yaptığın sorular <b>Yanlış Defteri</b>'ne aktarıldı.</p>
      <div class="row" style="margin-top:12px">
        <button type="button" class="btn" id="exReviewToggle">${revOpen?'Çözüm incelemesini gizle':'Soruları ve çözümleri incele ('+(nWrong+nBlank)+' eksik)'}</button>
        <button type="button" class="btn ghost" id="exRestart">Yeni deneme başlat</button>
        <a class="btn ghost" href="#takip">Deneme kayıtları</a>
        <a class="btn ghost" href="#yanlis">Yanlış defteri</a>
      </div>
    </div>${revHtml}`;
    document.getElementById('exReviewToggle').onclick=()=>{
      revOpen=!revOpen;
      if(revOpen&&nWrong===0&&nBlank>0)revFilter='blank';
      else if(revOpen&&nWrong===0&&nBlank===0)revFilter='all';
      render();
      if(revOpen){const c=document.getElementById('exRevCard');if(c)c.scrollIntoView({behavior:'smooth',block:'start'});}
    };
    box.querySelectorAll('[data-rf]').forEach(b=>b.onclick=()=>{revFilter=b.dataset.rf;render();});
    document.getElementById('exRestart').onclick=()=>{state=null;revOpen=false;revFilter='wrong';saveState();render();};
  }

  function renderQuestion(box){
    syncRemaining();
    const it=state.items[state.pos];
    const q=findItem(it.id);
    const PAS=(window.YDS_DATA&&window.YDS_DATA.PAS)||[];
    const sec=SPEC.find(s=>s.id===it.sec);
    const picked=state.ans[it.id];
    const flagged=!!state.flags[it.id];
    const ansCount=Object.keys(state.ans).length;
    const isStemAr=!q.stemTr&&/[\u0600-\u06FF]/.test(q.s||'');
    const isOptAr=!(q.tr||q.c==='ilgisiz')&&/[\u0600-\u06FF]/.test((q.o||[])[0]||'');

    box.innerHTML=`
    <div class="exam-bar" role="region" aria-label="Sınav durum çubuğu">
      <div><span class="exam-timer${state.leftSec<=600?' low':''}" id="exTimer">${fmtTime(state.leftSec)}</span> <span class="small muted">· ${ansCount}/${state.items.length} cevap</span></div>
      <div class="row">
        <button type="button" class="btn ghost small" id="exMapBtn" aria-expanded="${mapOpen}">${mapOpen?'Haritayı gizle':'Soru haritası'}</button>
        <button type="button" class="btn bad small" id="exFinish">Sınavı bitir</button>
      </div>
    </div>
    ${mapOpen?`<div class="card">
      <div class="small muted">Soru haritası (mavi/yeşil: cevaplandı, altın: işaretli)</div>
      <div class="qmap">${state.items.map((x,idx)=>{
        const cls=[idx===state.pos?'cur':'',state.ans[x.id]!==undefined?'ans':'',state.flags[x.id]?'flag':''].filter(Boolean).join(' ');
        return `<button type="button" class="${cls}" data-go="${idx}" aria-label="Soru ${idx+1}">${idx+1}</button>`;
      }).join('')}</div>
    </div>`:''}
    <div class="card">
      <div class="row" style="justify-content:space-between;margin-bottom:8px">
        <span><span class="pill gold">Soru ${state.pos+1} / ${state.items.length}</span> <span class="pill">${esc(sec?sec.name:it.sec)}</span></span>
        <button type="button" class="mark${flagged?' known':''}" id="exFlag" aria-pressed="${flagged}">${flagged?'★ İşaretli':'☆ İşaretle'}</button>
      </div>
      ${q.pi!==undefined&&PAS[q.pi]?`<div class="passage ar">${esc(PAS[q.pi])}</div>`:''}
      <div class="q-stem${isStemAr?' ar':''}" style="white-space:pre-line">${esc(q.s)}</div>
      <div role="radiogroup" aria-label="Soru seçenekleri">
        ${q.o.map((o,oi)=>`<button type="button" class="opt${picked===oi?' right':''}" data-oi="${oi}" role="radio" aria-checked="${picked===oi}">
          <span class="L">${LET[oi]})</span>
          <span class="${isOptAr?'ar':''}" style="${isOptAr?'font-size:1.12em;flex:1':'flex:1'}">${esc(o)}</span>
        </button>`).join('')}
      </div>
      <div class="row" style="justify-content:space-between;margin-top:14px">
        <button type="button" class="btn ghost small" id="exPrev" ${state.pos===0?'disabled':''}>‹ Önceki</button>
        <div class="row">
          ${picked!==undefined?'<button type="button" class="btn ghost small" id="exClear">Boş bırak</button>':''}
          <button type="button" class="btn" id="exNext">${state.pos<state.items.length-1?'Sonraki ›':'Sınavı bitir'}</button>
        </div>
      </div>
    </div>`;

    document.getElementById('exMapBtn').onclick=()=>{mapOpen=!mapOpen;render();};
    document.getElementById('exFinish').onclick=()=>{
      if(confirm(`Sınavı bitirmek istiyor musun? (${ansCount}/${state.items.length} soru cevaplandı)`))finishExam(false);
    };
    document.getElementById('exFlag').onclick=()=>{
      if(state.flags[it.id])delete state.flags[it.id];else state.flags[it.id]=1;
      saveState();render();
    };
    box.querySelectorAll('[data-oi]').forEach(b=>b.onclick=()=>{
      state.ans[it.id]=+b.dataset.oi;saveState();render();
    });
    box.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{
      state.pos=+b.dataset.go;saveState();render();
    });
    const cl=document.getElementById('exClear');
    if(cl)cl.onclick=()=>{delete state.ans[it.id];saveState();render();};
    document.getElementById('exPrev').onclick=()=>{if(state.pos>0){state.pos--;saveState();render();}};
    document.getElementById('exNext').onclick=()=>{
      if(state.pos<state.items.length-1){state.pos++;saveState();render();}
      else if(confirm(`Son sorudasın. Sınavı bitirip puanını hesaplayalım mı? (${ansCount}/${state.items.length} cevap)`))finishExam(false);
    };
  }

  function render(){
    const box=document.getElementById('mockBox');if(!box)return;
    if(!state){
      const saved=loadState();
      if(saved&&!saved.done){renderIntro(box);return;}
      renderIntro(box);
      return;
    }
    if(state.done)renderSummary(box);
    else renderQuestion(box);
  }

  Y.hooks=Y.hooks||{};
  Y.hooks.deneme=function(){
    const saved=loadState();
    if(!state&&saved&&saved.done)state=null;
    render();
    if(state&&!state.done)startTicker();
  };
  window.addEventListener('hashchange',()=>{
    if((location.hash||'')!=='#deneme')stopTimer();
  });
})();
