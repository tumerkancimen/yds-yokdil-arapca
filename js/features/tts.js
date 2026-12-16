/* Gelişmiş Arapça Sesli Okuma (Doğal Ses Öncelikli + Hata Korumalı + Ses/Hız Seçici) */
(function(){'use strict';
  const Y=window.YDS;if(!Y)return;
  const SS=window.speechSynthesis,UT=window.SpeechSynthesisUtterance;
  const VOICE_KEY='aibic_tts_voice_v1', RATE_KEY='aibic_tts_rate_v1';
  const SEL=[
    '#vList .vocab > .ar',
    '#v-kalip .vocab > .ar',
    '#v-kalip .vocab > div:last-child > .ar:first-child',
    '#bBox .q-stem.ar','#qBox .q-stem.ar','#v-sinav .q-stem.ar',
    '#dictBox .ar'
  ].join(',');
  const ICON_PLAY='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
  const ICON_STOP='<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>';
  let warned=false,curBtn=null,token=0,voices=[],activeAudio=null,mapLoaded=false;
  function ensureAudioMap(){
    if(mapLoaded||window.YDS_AUDIO_MAP){mapLoaded=true;return;}
    mapLoaded=true;
    const sc=document.createElement('script');
    sc.src='audio/map.js?v=20261229';
    sc.onload=()=>refreshBars();
    document.head.appendChild(sc);
  }
  ensureAudioMap();

  const css=document.createElement('style');
  css.textContent='.tts-btn{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;width:44px;height:44px;padding:0;margin:0 6px;flex:0 0 auto;vertical-align:middle;border:1px solid var(--line);border-radius:50%;background:var(--accent-soft,transparent);color:var(--accent);cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .16s ease,background .16s ease}'
   +'.tts-btn:active{transform:scale(.94)}.tts-btn.on{background:var(--accent);color:var(--on-accent,#fff);border-color:var(--accent)}'
   +'.tts-btn:focus-visible{outline:2px solid var(--accent);outline-offset:2px}'
   +'.yds-tts-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:8px 0 12px;padding:8px 12px;border-radius:12px;border:1px solid var(--line);background:var(--paper,transparent);font-size:.8rem;color:var(--muted)}'
   +'.yds-tts-bar select{padding:4px 8px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font:inherit;max-width:220px}';
  document.head.appendChild(css);

  function loadVoices(){try{voices=SS?SS.getVoices()||[]:[];}catch(e){voices=[];}}
  if(SS){loadVoices();try{SS.addEventListener('voiceschanged',()=>{loadVoices();refreshBars();});}catch(e){}}

  function rankVoice(v){
    if(!v||!/^ar([-_]|$)/i.test(v.lang||''))return -1;
    let s=10;const n=(v.name||'').toLowerCase(),l=(v.lang||'').toLowerCase();
    if(/natural|neural|online|premium|enhanced|wavenet|siri/i.test(n))s+=120;
    if(/google/i.test(n))s+=90;
    if(/hamed|salma|shakir|zariyah|maged|majed|laila|tarik|mariam|naayf/i.test(n))s+=45;
    if(/compact|espeak/i.test(n))s-=40;
    if(/ar[-_]sa/i.test(l))s+=25;
    else if(/ar[-_](eg|ae|001|jo)/i.test(l))s+=15;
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
    const list=arVoices();if(!list.length)return null;
    try{const saved=localStorage.getItem(VOICE_KEY);if(saved){const f=list.find(v=>v.name===saved);if(f)return f;}}catch(_){}
    return list[0];
  }
  function warn(force){
    if(warned&&!force)return;warned=true;
    if(Y.toast)Y.toast('Cihazda Arapça ses paketi bulunamadı; Ayarlar → Erişilebilirlik/Dil → Metin Okuma bölümünden Arapça (Gelişmiş) sesi yükleyebilirsiniz.');
  }
  function clean(t){
    return String(t||'')
      .replace(/\([^)]*\)/g,' ')
      .replace(/\[[^\]]*\]/g,' ')
      .replace(/\s*\/\s*/g,' ، ')
      .replace(/[-_–—.…]{2,}|…/g,' ، ')
      .replace(/[A-Za-zçğıöşüÇĞİÖŞÜ0-9]+/g,' ')
      .replace(/ـ+/g,'')
      .replace(/[«»""''*•·۞﴿﴾]/g,' ')
      .replace(/\s+/g,' ').trim();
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
    if(!b)return;b.classList.toggle('on',on);b.innerHTML=on?ICON_STOP:ICON_PLAY;
    b.setAttribute('aria-label',on?'Sesli okumayı durdur':'Arapça dinle');
    b.setAttribute('aria-pressed',on?'true':'false');
  }
  function stop(){
    token++;
    if(activeAudio){try{activeAudio.pause();activeAudio.currentTime=0;}catch(_){}activeAudio=null;}
    if(SS){try{SS.cancel();}catch(e){}}
    if(curBtn){setBtn(curBtn,false);curBtn=null;}
  }
  function speak(text,btn){
    const t=clean(text);
    const tFirst=clean(String(text||'').split('/')[0]);
    stop();if(!t)return;
    const my=token,rate=getRate();

    // 1. Öncelik: Önceden üretilmiş ar-SA-HamedNeural MP3 sesi!
    const mp=window.YDS_AUDIO_MAP;
    const fn=mp&&(mp[t]||mp[tFirst]);
    if(fn){
      if(btn){curBtn=btn;setBtn(btn,true);}
      try{
        const a=new Audio('audio/'+fn);
        a.playbackRate=Math.max(0.7,Math.min(1.25,rate/0.85));
        activeAudio=a;
        a.onended=()=>{if(my===token){activeAudio=null;if(curBtn){setBtn(curBtn,false);curBtn=null;}}};
        a.onerror=()=>{if(my===token){activeAudio=null;speakWebSpeech(t,my,rate,btn);}};
        a.play().catch(()=>{if(my===token){activeAudio=null;speakWebSpeech(t,my,rate,btn);}});
        return;
      }catch(_){}
    }
    speakWebSpeech(t,my,rate,btn);
  }
  function speakWebSpeech(t,my,rate,btn){
    if(!SS||!UT){warn(true);return;}
    const v=pickVoice();
    if(!v&&voices.length){warn(true);return;}
    const chunks=splitChunks(t);
    if(btn){curBtn=btn;setBtn(btn,true);}

    // Chrome/Safari cancel-sonrası takılma hatasını gideren 60ms tampon
    setTimeout(()=>{
      if(my!==token)return;
      try{if(SS.paused)SS.resume();}catch(_){}
      let idx=0,started=false;
      const run=()=>{
        if(my!==token)return;
        if(idx>=chunks.length){if(curBtn){setBtn(curBtn,false);curBtn=null;}return;}
        const u=new UT(chunks[idx++]);
        u.lang=v?v.lang:'ar-SA';
        if(v)u.voice=v;
        u.rate=rate;u.pitch=1;
        u.onstart=()=>{started=true;};
        u.onend=()=>{if(my===token)run();};
        u.onerror=e=>{
          if(my!==token)return;
          if(e&&(e.error==='canceled'||e.error==='interrupted'))return;
          if(curBtn){setBtn(curBtn,false);curBtn=null;}
          warn(true);
        };
        try{SS.speak(u);}catch(_){if(curBtn){setBtn(curBtn,false);curBtn=null;}warn(true);}
      };
      run();
      setTimeout(()=>{if(my===token&&!started&&!pickVoice()){stop();warn(true);}},1800);
    },60);
  }
  function textOf(el){
    const c=el.cloneNode(true);c.querySelectorAll('.tts-btn').forEach(x=>x.remove());return c.textContent;
  }
  function refreshBars(){
    document.querySelectorAll('.yds-tts-bar').forEach(bar=>{
      const rate=getRate();
      const hasMp3=!!(window.YDS_AUDIO_MAP&&Object.keys(window.YDS_AUDIO_MAP).length);
      if(hasMp3){
        bar.innerHTML=`<span style="color:var(--ok,#2e8b57);font-weight:600">🔊 Hamed Neural (ar-SA) · Stüdyo Sesi Aktif</span><select data-ytr><option value="0.72" ${rate<=0.76?'selected':''}>0.85× Yavaş</option><option value="0.85" ${rate>0.76&&rate<=0.92?'selected':''}>1.0× Doğal</option><option value="1.0" ${rate>0.92?'selected':''}>1.15× Hızlı</option></select>`;
        const rs=bar.querySelector('[data-ytr]');if(rs)rs.onchange=()=>{try{localStorage.setItem(RATE_KEY,rs.value);}catch(_){}};
        return;
      }
      const list=arVoices(),cur=pickVoice();
      const hasNat=list.some(v=>/natural|neural|online|premium|enhanced|google/i.test(v.name||''));
      bar.innerHTML=`<span>🔊 Ses:</span>${list.length?`<select data-ytv>${list.map(v=>`<option value="${v.name.replace(/"/g,'&quot;')}" ${cur&&cur.name===v.name?'selected':''}>${v.name} (${v.lang})</option>`).join('')}</select>`:'<span>Arapça ses bulunamadı</span>'}<select data-ytr><option value="0.72" ${rate<=0.76?'selected':''}>0.75× Yavaş</option><option value="0.85" ${rate>0.76&&rate<=0.92?'selected':''}>0.85× Doğal</option><option value="1.0" ${rate>0.92?'selected':''}>1.0× Normal</option></select>${!hasNat?'<span title="Daha doğal ses için macOS/iOS Ayarlar → Erişilebilirlik → Sesli İçerik → Arapça (Gelişmiş) veya Microsoft Edge Doğal seslerini kullanın." style="color:var(--gold);cursor:help">Doğal ses ipucu ⓘ</span>':''}`;
      const vs=bar.querySelector('[data-ytv]');if(vs)vs.onchange=()=>{try{localStorage.setItem(VOICE_KEY,vs.value);}catch(_){}speak('مَرْحَبًا بِكُمْ');};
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
  function scan(root){
    (root||document).querySelectorAll(SEL).forEach(el=>{
      if(el.dataset.tts||el.closest('.opt,#qExp,#bExp'))return;
      if(!/[؀-ۿ]/.test(el.textContent))return;
      el.dataset.tts='1';
      const b=document.createElement('button');
      b.type='button';b.className='tts-btn';b.setAttribute('aria-label','Dinle');b.innerHTML=ICON_PLAY;
      b.addEventListener('click',e=>{
        e.preventDefault();e.stopPropagation();
        if(curBtn===b){stop();return;}
        speak(textOf(el),b);
      });
      el.insertAdjacentElement('afterend',b);
    });
    ensureBars();
  }
  let pend=false;
  const mo=new MutationObserver(muts=>{
    if(muts.every(m=>[...m.addedNodes].every(n=>n.nodeType===1&&(n.classList.contains('tts-btn')||n.classList.contains('yds-tts-bar')))&&!m.removedNodes.length))return;
    if(pend)return;pend=true;
    requestAnimationFrame(()=>{pend=false;scan();});
  });
  mo.observe(document.body,{childList:true,subtree:true});
  window.addEventListener('hashchange',stop);
  window.addEventListener('pagehide',stop);
  scan();

  Y.speak=t=>speak(t,null);
  Y.stopSpeak=stop;
})();
