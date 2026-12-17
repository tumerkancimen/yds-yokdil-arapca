/* Aibic YDS Arapça — Birleşik Fushâ Nöral Ses Altyapısı (ar-SA-HamedNeural MP3 + Sıralı Cümle Oynatıcı) */
(function(){'use strict';
  const Y=window.YDS;if(!Y)return;
  const SS=window.speechSynthesis,UT=window.SpeechSynthesisUtterance;
  const RATE_KEY='aibic_tts_rate_v1';
  const DIAC=/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
  const SENT_SPLIT=/(?<=[^.][.؟!؛\n])\s+/;
  const SEL=[
    '#vList .vocab > .ar',
    '#v-kalip .vocab > .ar',
    '#v-kalip .vocab > div:last-child > .ar:first-child',
    '#bBox .q-stem.ar','#qBox .q-stem.ar','#dailyHost .q-stem.ar','#mockBox .q-stem.ar','#v-sinav .q-stem.ar',
    '#bBox .passage.ar','#qBox .passage.ar','#mockBox .passage.ar',
    '#dictBox .ar'
  ].join(',');
  const ICON_PLAY='<svg class="lucide" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
  const ICON_STOP='<svg class="lucide" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="5" y="5" rx="2"/></svg>';

  let curBtn=null,token=0,voices=[],activeAudio=null,mapsLoaded=false;
  let normLookup=new Map();

  function rebuildNormLookup(){
    normLookup=new Map();
    const sources=[window.YDS_AUDIO_MAP,window.YDS_AUDIO_EXTRA];
    sources.forEach(mp=>{
      if(!mp)return;
      Object.keys(mp).forEach(k=>{
        const nk=normKey(k);
        if(nk&&!normLookup.has(nk))normLookup.set(nk,mp[k]);
      });
    });
  }

  function ensureAudioMaps(){
    if(mapsLoaded)return;
    mapsLoaded=true;
    const loadScript=(src)=>{
      const sc=document.createElement('script');
      sc.src=src;
      sc.onload=()=>{rebuildNormLookup();refreshBars();};
      document.head.appendChild(sc);
    };
    if(!window.YDS_AUDIO_MAP)loadScript('audio/map.js?v=20261230');
    else rebuildNormLookup();
    if(!window.YDS_AUDIO_EXTRA)loadScript('audio/map-extra.js?v=20261230');
    else rebuildNormLookup();
  }
  ensureAudioMaps();

  const css=document.createElement('style');
  css.textContent='.tts-btn{display:inline-flex;align-items:center;justify-content:center;gap:5px;min-width:38px;min-height:38px;padding:6px 10px;margin:0 4px;flex:0 0 auto;vertical-align:middle;border:1px solid var(--line);border-radius:7px;background:var(--paper);color:var(--ink-soft);font:600 .82rem var(--sans);cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background .15s ease,border-color .15s ease,color .15s ease}'
   +'.tts-btn:hover{border-color:var(--accent);color:var(--accent);background:var(--accent-soft)}'
   +'.tts-btn.on{background:var(--accent);color:var(--on-accent,#fff);border-color:var(--accent)}'
   +'.tts-btn.is-mini{min-width:30px;min-height:30px;padding:3px 7px;font-size:.76rem}'
   +'.tts-btn:focus-visible{outline:2px solid var(--accent);outline-offset:2px}'
   +'.tts-qbar{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:6px 0 8px}'
   +'.tts-sent-row{display:flex;flex-wrap:wrap;gap:5px;margin-top:4px}'
   +'.yds-tts-bar{display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;margin:6px 0 10px;padding:6px 10px;border-radius:7px;border:1px solid var(--line);background:var(--paper,transparent);font-size:.82rem;color:var(--muted)}'
   +'.yds-tts-bar select{padding:4px 8px;border-radius:7px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font:inherit;max-width:200px}'
   +'.is-speaking{background:var(--accent-soft)!important;border-radius:6px;box-shadow:0 0 0 2px var(--accent-soft)}';
  document.head.appendChild(css);

  function loadVoices(){try{voices=SS?SS.getVoices()||[]:[];}catch(e){voices=[];}}
  if(SS){loadVoices();try{SS.addEventListener('voiceschanged',()=>{loadVoices();});}catch(e){}}

  function rankVoice(v){
    if(!v||!/^ar([-_]|$)/i.test(v.lang||''))return -1;
    let s=10;const n=(v.name||'').toLowerCase(),l=(v.lang||'').toLowerCase();
    if(/natural|neural|online|premium|enhanced|wavenet|siri/i.test(n))s+=120;
    if(/google/i.test(n))s+=90;
    if(/hamed|zariyah|salma|shakir|maged|majed|tarik|mariam|naayf/i.test(n))s+=45;
    if(/compact|espeak/i.test(n))s-=40;
    if(/ar[-_]sa/i.test(l))s+=50;
    else if(/ar[-_](ae|001|eg)/i.test(l))s+=20;
    if(!v.localService)s+=15;
    return s;
  }
  function arVoices(){
    loadVoices();
    return voices.filter(v=>/^ar([-_]|$)/i.test(v.lang||'')).sort((a,b)=>rankVoice(b)-rankVoice(a));
  }
  function getRate(){
    try{const r=parseFloat(localStorage.getItem(RATE_KEY)||'0.85');return isFinite(r)&&r>=0.6&&r<=1.25?r:0.85;}catch(_){return 0.85;}
  }
  function pickVoice(){
    const list=arVoices();
    return list.length?list[0]:null;
  }
  function warnFail(){
    if(Y.toast)Y.toast('Ses çalınamadı');
    else if(window.AIBIC_UI)window.AIBIC_UI.toast('Ses çalınamadı',true);
  }
  function clean(t){
    return String(t||'')
      .replace(/\([IVX0-9]+\)/g,' ')
      .replace(/\([^)]*\)/g,' ')
      .replace(/\[[^\]]*\]/g,' ')
      .replace(/\s*\/\s*/g,' ، ')
      .replace(/[-_–—.…]{2,}|…/g,' ، ')
      .replace(/[A-Za-zçğıöşüÇĞİÖŞÜ0-9]+/g,' ')
      .replace(/ـ+/g,'')
      .replace(/[«»""''*•·۞﴿﴾]/g,' ')
      .replace(/\s+/g,' ').trim();
  }
  function normKey(t){
    return clean(t).replace(DIAC,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/\s+/g,' ').trim();
  }
  function findMp3(rawText){
    const t=clean(rawText);
    const tFirst=clean(String(rawText||'').split('/')[0]);
    const maps=[window.YDS_AUDIO_EXTRA,window.YDS_AUDIO_MAP];
    for(let i=0;i<maps.length;i++){
      const mp=maps[i];if(!mp)continue;
      if(mp[t])return mp[t];
      if(mp[tFirst])return mp[tFirst];
      const rawTrim=String(rawText||'').trim();
      if(mp[rawTrim])return mp[rawTrim];
    }
    if(!normLookup.size)rebuildNormLookup();
    const nk=normKey(rawText);
    if(nk&&normLookup.has(nk))return normLookup.get(nk);
    const nkFirst=normKey(String(rawText||'').split('/')[0]);
    if(nkFirst&&normLookup.has(nkFirst))return normLookup.get(nkFirst);
    return null;
  }
  function splitSentences(raw){
    const text=String(raw||'').trim();
    if(!text)return [];
    const lines=text.split(/\n+/).map(x=>x.trim()).filter(Boolean);
    const out=[];
    lines.forEach(line=>{
      line.split(SENT_SPLIT).forEach(part=>{
        const p=part.trim();
        if(p&&/[\u0600-\u06FF]/.test(p))out.push(p);
      });
    });
    return out;
  }
  function splitChunks(text){
    if(text.length<=160)return [text];
    const parts=text.split(/([،؛.!?؟]+)/).reduce((acc,cur)=>{
      if(!cur.trim())return acc;
      if(/^[،؛.!?؟]+$/.test(cur)&&acc.length)acc[acc.length-1]+=cur;
      else if(acc.length&&(acc[acc.length-1].length+cur.length)<150)acc[acc.length-1]+=' '+cur.trim();
      else acc.push(cur.trim());
      return acc;
    },[]);
    return parts.length?parts:[text];
  }
  function setBtn(b,on){
    if(!b)return;
    if(on){
      if(b.dataset.origHtml==null)b.dataset.origHtml=b.innerHTML;
      b.classList.add('on');
      const lbl=b.dataset.stopLabel||'';
      b.innerHTML=ICON_STOP+(lbl?'<span>'+lbl+'</span>':'');
      b.setAttribute('aria-label','Sesli okumayı durdur');
      b.setAttribute('aria-pressed','true');
    }else{
      b.classList.remove('on');
      if(b.dataset.origHtml!=null)b.innerHTML=b.dataset.origHtml;
      else b.innerHTML=ICON_PLAY;
      b.setAttribute('aria-label','Arapça dinle');
      b.setAttribute('aria-pressed','false');
    }
  }
  function clearHighlights(){
    document.querySelectorAll('.is-speaking').forEach(x=>x.classList.remove('is-speaking'));
  }
  function stop(){
    token++;
    if(activeAudio){try{activeAudio.pause();activeAudio.currentTime=0;}catch(_){}activeAudio=null;}
    if(SS){try{SS.cancel();}catch(e){}}
    if(curBtn){setBtn(curBtn,false);curBtn=null;}
    clearHighlights();
  }

  function playSingle(rawText,my,rate,onDone,onFail){
    const fn=findMp3(rawText);
    if(fn){
      try{
        const a=new Audio('audio/'+fn);
        a.playbackRate=Math.max(0.7,Math.min(1.25,rate/0.85));
        activeAudio=a;
        a.onended=()=>{if(my===token){activeAudio=null;onDone();}};
        a.onerror=()=>{if(my===token){activeAudio=null;playWebSpeech(clean(rawText),my,rate,onDone,onFail);}};
        a.play().catch(()=>{if(my===token){activeAudio=null;playWebSpeech(clean(rawText),my,rate,onDone,onFail);}});
        return;
      }catch(_){}
    }
    const t=clean(rawText);
    if(!t){onDone();return;}
    playWebSpeech(t,my,rate,onDone,onFail);
  }

  function playWebSpeech(t,my,rate,onDone,onFail){
    if(!SS||!UT){onFail();return;}
    const v=pickVoice();
    if(!v&&voices.length){onFail();return;}
    const chunks=splitChunks(t);
    setTimeout(()=>{
      if(my!==token)return;
      try{if(SS.paused)SS.resume();}catch(_){}
      let idx=0,started=false;
      const run=()=>{
        if(my!==token)return;
        if(idx>=chunks.length){onDone();return;}
        const u=new UT(chunks[idx++]);
        u.lang=v?v.lang:'ar-SA';
        if(v)u.voice=v;
        u.rate=rate;u.pitch=1;
        u.onstart=()=>{started=true;};
        u.onend=()=>{if(my===token)run();};
        u.onerror=e=>{
          if(my!==token)return;
          if(e&&(e.error==='canceled'||e.error==='interrupted'))return;
          onFail();
        };
        try{SS.speak(u);}catch(_){onFail();}
      };
      run();
      setTimeout(()=>{if(my===token&&!started&&!pickVoice()){onFail();}},1800);
    },60);
  }

  function speakQueue(items,btn,onStep){
    const list=(items||[]).filter(x=>x&&/[\u0600-\u06FF]/.test(x));
    if(btn&&curBtn===btn){stop();return;}
    stop();
    if(!list.length){warnFail();return;}
    const my=token,rate=getRate();
    if(btn){curBtn=btn;setBtn(btn,true);}
    let idx=0;
    const next=()=>{
      if(my!==token)return;
      if(idx>=list.length){
        if(curBtn){setBtn(curBtn,false);curBtn=null;}
        clearHighlights();
        if(onStep)onStep(-1);
        return;
      }
      const curIdx=idx++;
      if(onStep)onStep(curIdx);
      playSingle(list[curIdx],my,rate,next,()=>{
        if(my!==token)return;
        stop();
        warnFail();
      });
    };
    next();
  }

  function speak(text,btn){
    if(btn&&curBtn===btn){stop();return;}
    const sents=splitSentences(text);
    if(sents.length>1&&!findMp3(text)){
      speakQueue(sents,btn);
      return;
    }
    speakQueue([text],btn);
  }

  function textOf(el){
    const c=el.cloneNode(true);c.querySelectorAll('.tts-btn,.tts-qbar').forEach(x=>x.remove());return c.textContent;
  }
  function refreshBars(){
    document.querySelectorAll('.yds-tts-bar').forEach(bar=>{
      const rate=getRate();
      bar.innerHTML=`<span style="display:inline-flex;align-items:center;color:var(--ink-soft)" aria-hidden="true">${ICON_PLAY}</span><select data-ytr aria-label="Okuma hızı"><option value="0.72" ${rate<=0.76?'selected':''}>0.85× Yavaş</option><option value="0.85" ${rate>0.76&&rate<=0.92?'selected':''}>1.0× Normal</option><option value="1.0" ${rate>0.92?'selected':''}>1.15× Hızlı</option></select>`;
      const rs=bar.querySelector('[data-ytr]');if(rs)rs.onchange=()=>{try{localStorage.setItem(RATE_KEY,rs.value);}catch(_){}};
    });
  }
  function ensureBars(){
    ['#vProgress','#kProg'].forEach(sel=>{
      const host=document.querySelector(sel);
      if(host&&!host.parentNode.querySelector('.yds-tts-bar')){
        const d=document.createElement('div');d.className='yds-tts-bar';
        host.insertAdjacentElement('afterend',d);
      }
    });
    refreshBars();
  }

  function attachQuestionControls(el){
    const raw=textOf(el);
    const sents=splitSentences(raw);
    if(!sents.length)return;
    const bar=document.createElement('div');
    bar.className='tts-qbar';
    const fullBtn=document.createElement('button');
    fullBtn.type='button';
    fullBtn.className='tts-btn';
    fullBtn.dataset.stopLabel='Durdur';
    fullBtn.setAttribute('aria-label','Tümüyle dinle');
    fullBtn.innerHTML=ICON_PLAY+'<span>'+(sents.length>1?'Tümüyle dinle':'Dinle')+'</span>';
    fullBtn.addEventListener('click',e=>{
      e.preventDefault();e.stopPropagation();
      speakQueue(sents,fullBtn);
    });
    bar.appendChild(fullBtn);

    if(sents.length>1){
      sents.forEach((sent,si)=>{
        const sb=document.createElement('button');
        sb.type='button';
        sb.className='tts-btn is-mini';
        sb.dataset.stopLabel='Dur';
        sb.setAttribute('aria-label',(si+1)+'. cümleyi dinle');
        sb.innerHTML=ICON_PLAY+'<span>'+(si+1)+'. cümle</span>';
        sb.addEventListener('click',e=>{
          e.preventDefault();e.stopPropagation();
          speakQueue([sent],sb);
        });
        bar.appendChild(sb);
      });
    }
    el.insertAdjacentElement('afterend',bar);
  }

  function scan(root){
    (root||document).querySelectorAll(SEL).forEach(el=>{
      if(el.dataset.tts||el.closest('.opt,#qExp,#bExp'))return;
      if(!/[\u0600-\u06FF]/.test(el.textContent))return;
      el.dataset.tts='1';
      if(el.classList.contains('q-stem')||el.classList.contains('passage')){
        attachQuestionControls(el);
        return;
      }
      const b=document.createElement('button');
      b.type='button';b.className='tts-btn';b.setAttribute('aria-label','Dinle');b.innerHTML=ICON_PLAY;
      b.addEventListener('click',e=>{
        e.preventDefault();e.stopPropagation();
        speak(textOf(el),b);
      });
      el.insertAdjacentElement('afterend',b);
    });
    ensureBars();
  }

  let pend=false;
  const mo=new MutationObserver(muts=>{
    if(muts.every(m=>[...m.addedNodes].every(n=>n.nodeType===1&&(n.classList.contains('tts-btn')||n.classList.contains('tts-qbar')||n.classList.contains('yds-tts-bar')))&&!m.removedNodes.length))return;
    if(pend)return;pend=true;
    requestAnimationFrame(()=>{pend=false;scan();});
  });
  mo.observe(document.body,{childList:true,subtree:true});
  window.addEventListener('hashchange',stop);
  window.addEventListener('pagehide',stop);
  scan();

  Y.speak=(t,btn)=>speak(t,btn||null);
  Y.speakQueue=speakQueue;
  Y.stopSpeak=stop;
  Y.refreshTtsBars=refreshBars;
})();
