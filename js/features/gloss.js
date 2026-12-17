/* basılı tutunca Türkçe anlam: Arapça kelimeye uzun bas / sağ tık / çift tık -> gloss şeridi */
(function(){'use strict';
  const Y=window.YDS;if(!Y)return;
  const ZONES='#bBox,#qBox,#kRefBox,#v-sinav,#v-alistirma';
  const HOLD=450,MOVE=10;
  // Arapça harf + harekeler + tatvil; boşluk, " / ", noktalama kelimeyi ayırır
  const AR=/[ء-غف-ٰٟٱکیـ]/;
  const css=document.createElement('style');
  css.textContent=`
${ZONES.split(',').map(z=>z+' .ar,'+z+' .q-stem,'+z+' .opt').join(',')}{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
#glossBar{position:fixed;left:50%;transform:translate(-50%,8px);bottom:calc(76px + env(safe-area-inset-bottom));width:min(calc(100% - 24px),460px);box-sizing:border-box;z-index:60;background:var(--paper);color:var(--ink);border:1px solid var(--line);border-inline-start:4px solid var(--accent);border-radius:14px;padding:10px 14px;box-shadow:0 10px 28px -10px rgba(0,0,0,.45);opacity:0;pointer-events:none;transition:opacity .15s,transform .15s}
#glossBar.on{opacity:1;pointer-events:auto;transform:translate(-50%,0)}
#glossBar .g-ar{font-size:1.6rem;line-height:1.7;direction:rtl;text-align:right;display:block}
#glossBar .g-tr{font-size:1rem;font-weight:600}
#glossBar .g-m{font-size:.82rem;color:var(--muted);margin-top:2px}
#glossBar a{color:var(--accent);font-weight:600;text-decoration:underline}
.gloss-hint{font-size:.85rem;color:var(--muted);margin:6px 2px;padding:6px 10px;background:var(--accent-soft);border-radius:10px}`;
  document.head.appendChild(css);

  const bar=document.createElement('div');bar.id='glossBar';bar.setAttribute('role','status');bar.setAttribute('aria-live','polite');
  document.body.appendChild(bar);
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  let hideT=0;
  function hide(){bar.classList.remove('on');clearTimeout(hideT);}
  function show(word){
    const L=window.YDS&&window.YDS.lookup;
    if(typeof L!=='function')return false;
    let r=null;try{r=L(word);}catch(e){}
    if(r&&(r.tr||r.ar)){
      bar.innerHTML=`<span class="g-ar ar">${esc(r.ar||word)}</span><div class="g-tr">${esc(r.tr||'')}</div>`+((r.tur||r.not)?`<div class="g-m">${[r.tur,r.not].filter(Boolean).map(esc).join(' · ')}</div>`:'');
    }else{
      const extUrl='https://www.almaany.com/tr/dict/ar-tr/'+encodeURIComponent(word)+'/';
      bar.innerHTML=`<span class="g-ar ar">${esc(word)}</span><div class="g-tr">Uygulama sözlüğünde bulunamadı</div><div class="g-m"><a href="#sozluk" id="glossSearch">Sözlükte ara</a> · <a href="${esc(extUrl)}" target="_blank" rel="noopener noreferrer">Almaany'de bak ↗</a></div>`;
      const a=bar.querySelector('#glossSearch');
      a.onclick=()=>{try{sessionStorage.setItem('yds-dict-q',word);}catch(e){}
        setTimeout(()=>{hide();const i=document.querySelector('#v-sozluk input');if(i&&!i.value){i.value=word;i.dispatchEvent(new Event('input',{bubbles:true}));}},60);};
    }
    bar.classList.add('on');clearTimeout(hideT);hideT=setTimeout(hide,9000);return true;
  }

  function caretAt(x,y){
    if(document.caretPositionFromPoint){const p=document.caretPositionFromPoint(x,y);if(p&&p.offsetNode)return{n:p.offsetNode,o:p.offset};}
    if(document.caretRangeFromPoint){const r=document.caretRangeFromPoint(x,y);if(r)return{n:r.startContainer,o:r.startOffset};}
    return null;
  }
  function wordAt(x,y){
    const c=caretAt(x,y);if(!c||c.n.nodeType!==3)return null;
    const t=c.n.nodeValue;let i=Math.min(c.o,t.length);
    if(!AR.test(t[i]||'')&&AR.test(t[i-1]||''))i--;
    if(!AR.test(t[i]||''))return null;
    // basılan noktanın gerçekten metin üzerinde olduğunu doğrula
    try{const rg=document.createRange();rg.setStart(c.n,i);rg.setEnd(c.n,i+1);
      const rc=rg.getClientRects();let ok=false;
      for(const r of rc){if(x>=r.left-14&&x<=r.right+14&&y>=r.top-14&&y<=r.bottom+14)ok=true;}
      if(rc.length&&!ok)return null;}catch(e){}
    let a=i,b=i;
    while(a>0&&AR.test(t[a-1]))a--;
    while(b<t.length&&AR.test(t[b]))b++;
    return t.slice(a,b);
  }
  const inZone=el=>el&&el.closest&&el.closest(ZONES)&&!el.closest('button,a,input,select,.btn,.tts-btn,.chip');

  let timer=0,sx=0,sy=0,fired=false,swallowUntil=0;
  const cancel=()=>{clearTimeout(timer);timer=0;};
  function trigger(x,y){const w=wordAt(x,y);if(!w)return false;return show(w);}

  document.addEventListener('pointerdown',e=>{
    if(bar.classList.contains('on')&&!bar.contains(e.target)){/* dışa dokunma kapatır; yeni basış aşağıda yeniden açabilir */hide();}
    fired=false;cancel();
    if(e.pointerType==='mouse'&&e.button!==0)return;
    if(e.pointerType==='mouse')return; // fare: sağ tık / çift tık
    if(!inZone(e.target))return;
    sx=e.clientX;sy=e.clientY;
    timer=setTimeout(()=>{timer=0;if(trigger(sx,sy)){fired=true;swallowUntil=Date.now()+700;try{navigator.vibrate&&navigator.vibrate(12);}catch(_){}}},HOLD);
  },true);
  document.addEventListener('pointermove',e=>{if(timer&&Math.hypot(e.clientX-sx,e.clientY-sy)>MOVE)cancel();},true);
  ['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,()=>{cancel();if(fired)swallowUntil=Date.now()+700;},true));
  // uzun basma sonrası gelen click'i yut (cevap işaretlenmesin)
  document.addEventListener('click',e=>{
    if(fired||Date.now()<swallowUntil){if(inZone(e.target)&&!bar.contains(e.target)){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();}fired=false;}
  },true);
  document.addEventListener('contextmenu',e=>{
    if(!inZone(e.target))return;
    e.preventDefault();
    if(e.pointerType==='mouse'||e.button===2||!('ontouchstart' in window))trigger(e.clientX,e.clientY);
  },true);
  document.addEventListener('dblclick',e=>{
    if(!inZone(e.target))return;
    if(trigger(e.clientX,e.clientY)){const s=getSelection&&getSelection();if(s)s.removeAllRanges();}
  },true);
  document.addEventListener('selectstart',e=>{if(inZone(e.target)&&(timer||fired))e.preventDefault();},true);
  window.addEventListener('scroll',()=>{if(bar.classList.contains('on'))hide();},{passive:true});
  window.addEventListener('hashchange',hide);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')hide();});

  // bir kerelik ipucu (soru bankası)
  function hint(){
    try{if(localStorage.getItem('yds-gloss-hint'))return;}catch(e){return;}
    const box=document.querySelector('#bBox');
    if(!box||!box.offsetParent||!box.querySelector('.q-stem')||document.querySelector('.gloss-hint'))return;
    const h=document.createElement('div');h.className='gloss-hint';
    h.textContent='İpucu: bir Arapça kelimeye basılı tutarak anlamına bak.';
    box.parentNode.insertBefore(h,box);
    try{localStorage.setItem('yds-gloss-hint','1');}catch(e){}
    setTimeout(()=>h.remove(),12000);
  }
  const bb=document.querySelector('#bBox');
  if(bb)new MutationObserver(hint).observe(bb,{childList:true});
  window.addEventListener('hashchange',()=>setTimeout(hint,200));
  setTimeout(hint,300);
})();
