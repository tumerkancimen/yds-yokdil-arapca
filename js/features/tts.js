/* sesli okuma (Arapça TTS) — Web Speech API, dış ağ yok */
(function(){'use strict';
  const Y=window.YDS;if(!Y)return;
  const SS=window.speechSynthesis,UT=window.SpeechSynthesisUtterance;
  const SEL=[
    '#vList .vocab > .ar',
    '#v-kalip .vocab > .ar',
    '#v-kalip .vocab > div:last-child > .ar:first-child',
    '#bBox .q-stem.ar','#qBox .q-stem.ar','#v-sinav .q-stem.ar',
    '#dictBox .ar'
  ].join(',');
  const ICON_PLAY='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
  const ICON_STOP='<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>';
  let warned=false,curBtn=null,token=0,voices=[];

  const css=document.createElement('style');
  css.textContent='.tts-btn{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;width:44px;height:44px;padding:0;margin:0 6px;flex:0 0 auto;vertical-align:middle;border:1px solid var(--line);border-radius:50%;background:var(--accent-soft,transparent);color:var(--accent);cursor:pointer;-webkit-tap-highlight-color:transparent}'
   +'.tts-btn:active{transform:scale(.94)}.tts-btn.on{background:var(--accent);color:var(--on-accent,#fff);border-color:var(--accent)}'
   +'.tts-btn:focus-visible{outline:2px solid var(--accent);outline-offset:2px}';
  document.head.appendChild(css);

  function loadVoices(){try{voices=SS?SS.getVoices()||[]:[];}catch(e){voices=[];}}
  if(SS){loadVoices();try{SS.addEventListener('voiceschanged',loadVoices);}catch(e){}}
  function pickVoice(){
    return voices.find(v=>/^ar[-_]SA$/i.test(v.lang))||voices.find(v=>/^ar([-_]|$)/i.test(v.lang))||null;
  }
  function warn(force){
    if(warned&&!force)return;warned=true;
    if(Y.toast)Y.toast('Telefonunda Arapça ses paketi yok; Ayarlar → Dil → Metin okuma bölümünden Arapça sesi yükle.');
  }
  function clean(t){
    return String(t||'')
      .replace(/\(\s*[IVX]{1,4}\s*\)/g,' ')
      .replace(/[-_–—.…]{2,}|…/g,' ، ')
      .replace(/[A-Za-z0-9]+/g,' ')
      .replace(/\s+/g,' ').trim();
  }
  function setBtn(b,on){
    if(!b)return;b.classList.toggle('on',on);b.innerHTML=on?ICON_STOP:ICON_PLAY;
    b.setAttribute('aria-label',on?'Sesli okumayı durdur':'Arapça dinle');
    b.setAttribute('aria-pressed',on?'true':'false');
  }
  function stop(){
    token++;
    if(SS){try{SS.cancel();}catch(e){}}
    if(curBtn){setBtn(curBtn,false);curBtn=null;}
  }
  function speak(text,btn){
    const t=clean(text);
    if(!SS||!UT){warn(true);return;}
    stop();if(!t)return;
    loadVoices();
    const my=token,v=pickVoice();
    if(!v){
      warn(true);
      if(voices.length)return;
    }
    const u=new UT(t);
    u.lang=v?v.lang:'ar-SA';
    if(v)u.voice=v;
    u.rate=0.85;u.pitch=1;
    let started=false;
    u.onstart=()=>{started=true;};
    u.onend=()=>{if(my===token&&curBtn){setBtn(curBtn,false);curBtn=null;}};
    u.onerror=e=>{
      if(my!==token)return;
      if(curBtn){setBtn(curBtn,false);curBtn=null;}
      if(!e||(e.error!=='canceled'&&e.error!=='interrupted'))warn(true);
    };
    if(btn){curBtn=btn;setBtn(btn,true);}
    try{
      SS.speak(u);
      setTimeout(()=>{if(my===token&&!started&&!pickVoice()){stop();warn(true);}},1500);
    }catch(e){if(btn){setBtn(btn,false);curBtn=null;}warn(true);}
  }
  function textOf(el){
    const c=el.cloneNode(true);c.querySelectorAll('.tts-btn').forEach(x=>x.remove());return c.textContent;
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
  }
  let pend=false;
  const mo=new MutationObserver(muts=>{
    if(muts.every(m=>[...m.addedNodes].every(n=>n.nodeType===1&&n.classList.contains('tts-btn'))&&!m.removedNodes.length))return;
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
