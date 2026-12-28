/* sozluk (arama) + YDS.lookup(kelime) + YDS.dictNormalize(str)
   Yalnızca uygulamadaki mevcut veri kümelerinden (V, KW, KD) kurulur; yeni içerik yoktur. */
(function(){'use strict';
  const Y=window.YDS;if(!Y)return;
  const esc=Y.esc;
  const MAX=50;

  /* ---------- normalizasyon ---------- */
  // harekeler, tatvil, yön/boşluk işaretleri
  const DIAC=/[ؐ-ًؚ-ٰٟۖ-ۭـ​-‏‪-‮⁦-⁩﻿]/g;
  function norm(s){
    return String(s==null?'':s).replace(DIAC,'')
      .replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')
      .replace(/ؤ/g,'و').replace(/ئ/g,'ي')
      .replace(/[^ء-ي\s]/g,' ').replace(/\s+/g,' ').trim();
  }
  const hasAr=s=>/[؀-ۿ]/.test(s);
  function fold(s){ // Türkçe: küçük harf + aksan/ı-i toleransı
    return String(s==null?'':s).replace(/İ/g,'i').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/ı/g,'i').replace(/\s+/g,' ').trim();
  }
  const trTokens=s=>fold(s).split(/[^a-z0-9]+/).filter(Boolean);

  // ön ek soyma adayları: [و|ف] + [ب|ل|ك] + ال
  function candidates(w){
    const out=[],seen=new Set();
    const add=x=>{if(x&&!seen.has(x)){seen.add(x);out.push(x);}};
    add(w);
    const lv1=[w];
    if(/^[وف]./.test(w)&&w.length>=3)lv1.push(w.slice(1));
    const lv2=[];
    lv1.forEach(x=>{lv2.push(x);if(/^[بلك]./.test(x)&&x.length>=4)lv2.push(x.slice(1));});
    const lv3=[];
    lv2.forEach(x=>{
      lv3.push(x);
      if(/^ال./.test(x)&&x.length>=4)lv3.push(x.slice(2));
      else if(/^لل./.test(x)&&x.length>=4){lv3.push(x.slice(1));lv3.push(x.slice(2));}
    });
    // ال'li formların ال'siz karşılığı da; ال'siz kelimenin ال'li hali indekste anahtar olarak var
    lv3.forEach(add);
    lv1.forEach(add);lv2.forEach(add);
    return out;
  }

  /* ---------- indeks (tembel) ---------- */
  let IDX=null;
  const TUR_V={rabit:'rabıt',fiil:'fiil',akad:'akad',ifade:'ifade'};
  function keysOf(ar){
    const base=String(ar).replace(/\([^)]*\)/g,' ');
    const parts=base.split(/\s*[\/،,–—]\s*|\s+-\s+|\s*\+\s*/).map(norm).filter(Boolean);
    const keys=new Set();
    parts.forEach(p=>{
      keys.add(p);
      const noAl=p.replace(/(^|\s)ال(?=\S)/g,'$1');
      keys.add(noAl);
      if(p.indexOf(' ')<0&&/^ال./.test(p))keys.add(p.slice(2));
    });
    return {keys:[...keys].filter(Boolean),parts};
  }
  function build(){
    const list=[];
    const keyMap=new Map();
    const seen=new Set();
    const push=e=>{
      const sig=norm(e.ar)+'|'+fold(e.tr);
      if(seen.has(sig))return;seen.add(sig);
      const k=keysOf(e.ar);
      e.keys=k.keys;
      e.tok=new Set();
      k.parts.forEach(p=>p.split(' ').forEach(t=>{if(t)e.tok.add(t);if(/^ال./.test(t))e.tok.add(t.slice(2));}));
      e.trT=trTokens(e.tr+' '+(e.preps||[]).map(p=>p.tr).join(' '));
      list.push(e);
      e.keys.forEach(x=>{if(!keyMap.has(x))keyMap.set(x,e);});
    };
    const KW=Y.KW||{},KD=Y.KD||{},V=Y.V||[];
    const fiMap=new Map(); // fiil anahtarı -> KW.fi girdisi
    (KW.kel||[]).forEach(r=>push({ar:r[1],tr:r[2],tur:r[3],w:r[4]||0}));
    (KW.fi||[]).forEach(r=>{
      const e={ar:r[1],tr:r[2],tur:'fiil',w:r[3]||0,preps:[]};
      push(e);
      if(e.keys)e.keys.forEach(x=>{if(!fiMap.has(x))fiMap.set(x,e);});
    });
    V.forEach(r=>push({ar:r[1],tr:r[2],tur:TUR_V[r[0]]||r[0],not:r[3]||'',w:0}));
    (KD.edat||[]).forEach(r=>push({ar:r.ar,tr:r.tr,tur:r.tur,w:r.s||0}));
    (KD.bag||[]).forEach(r=>push({ar:r.ar,tr:r.tr,tur:r.tur,w:r.s||0}));
    // fiil + harf-i cer kalıpları: mevcut fiil kartına iliştir, yoksa kendi kartı olsun
    (KD.fiil||[]).forEach(r=>{
      const hit=fiMap.get(norm(r.m))||fiMap.get(norm(r.v));
      if(hit){hit.preps.push({v:r.v,p:r.p,tr:r.tr});
        hit.trT=hit.trT.concat(trTokens(r.tr));
        const kv=norm(r.v+' '+r.p);if(kv&&!keyMap.has(kv))keyMap.set(kv,hit);
      }else{
        push({ar:r.v+' '+r.p+' / '+r.m,tr:r.tr,tur:'fiil + harf-i cer',w:r.s||0,preps:[]});
      }
    });
    IDX={list,keyMap};
    return IDX;
  }
  const idx=()=>IDX||build();

  /* ---------- arama ---------- */
  function scoreAr(e,cands){
    let best=99;
    for(const c of cands){
      for(const k of e.keys){
        if(k===c)return 0;
        if(c.length>=2){
          if(k.startsWith(c)){best=Math.min(best,1);}
          else if(k.indexOf(c)>=0)best=Math.min(best,3);
        }
      }
      if(c.length>=2)for(const t of e.tok){
        if(t===c)best=Math.min(best,1);
        else if(t.startsWith(c))best=Math.min(best,2);
        else if(t.indexOf(c)>=0)best=Math.min(best,3);
      }
    }
    return best;
  }
  function searchAr(q){
    const ws=norm(q).split(' ').filter(Boolean);if(!ws.length)return [];
    const I=idx();const out=[];
    const whole=candidates(ws.join(' '));
    I.list.forEach(e=>{
      let s;
      if(ws.length===1)s=scoreAr(e,whole);
      else{
        s=scoreAr(e,whole);
        if(s>=99){ // her kelime ayrı ayrı bulunmalı
          let mx=0;
          for(const w of ws){const sw=scoreAr(e,candidates(w));mx=Math.max(mx,sw);if(sw>=99)break;}
          s=mx>=99?99:mx+1;
        }
      }
      if(s<99)out.push([s,e]);
    });
    return out.sort((a,b)=>a[0]-b[0]||b[1].w-a[1].w).map(x=>x[1]);
  }
  function scoreTr(e,qt){
    let mx=0;
    for(const q of qt){
      let s=99;
      const stems=[q];
      const m=q.match(/^(.{3,})(mak|mek)$/);if(m)stems.push(m[1]);
      for(const t of e.trT){
        if(t===q){s=0;break;}
        if(t.startsWith(q))s=Math.min(s,1);
        else if(stems.length>1&&t.startsWith(stems[1]))s=Math.min(s,2);
        else if(q.length>=4&&t.indexOf(q)>=0)s=Math.min(s,3);
      }
      if(s>=99)return 99;
      mx=Math.max(mx,s);
    }
    return mx;
  }
  function searchTr(q){
    const qt=trTokens(q).filter((t,i,a)=>t.length>=2||a.length>1);if(!qt.length)return [];
    const out=[];
    idx().list.forEach(e=>{const s=scoreTr(e,qt);if(s<99)out.push([s,e]);});
    return out.sort((a,b)=>a[0]-b[0]||b[1].w-a[1].w).map(x=>x[1]);
  }
  function search(q){
    q=String(q||'').trim();if(!q)return [];
    return hasAr(q)?searchAr(q):searchTr(q);
  }

  /* ---------- dış API ---------- */
  function lookup(text){
    const n=norm(text);if(!n)return null;
    const I=idx();
    const cs=n.indexOf(' ')>=0?[n,n.replace(/(^|\s)ال(?=\S)/g,'$1')]:candidates(n);
    for(const c of cs){
      const e=I.keyMap.get(c);
      if(e){const o={ar:e.ar,tr:e.tr};if(e.tur)o.tur=e.tur;if(e.not)o.not=e.not;return o;}
    }
    return null;
  }
  Y.lookup=lookup;
  Y.dictNormalize=norm;
  Y.dictSearch=search;

  /* ---------- arayüz ---------- */
  const CSS=`
  #dictBox .dq{position:sticky;top:0;z-index:2;background:var(--bg,var(--paper));padding:4px 0 8px}
  #dictBox .dq input{font-size:1rem}
  #dictBox .dnote{margin:2px 2px 8px}
  #dictBox .dcard .dhd{display:flex;gap:10px;align-items:flex-start;justify-content:space-between}
  #dictBox .dcard .dar{font-size:1.7rem;text-align:right;flex:0 0 auto;max-width:60%;overflow-wrap:anywhere}
  #dictBox .dcard .dtr{flex:1 1 auto;min-width:0;font-weight:600;overflow-wrap:anywhere}
  #dictBox .dcard .dm{margin-top:6px;display:flex;gap:6px;flex-wrap:wrap;align-items:center}
  #dictBox .dcard .dp{margin-top:8px;border-top:1px dashed var(--line);padding-top:6px}
  #dictBox .dcard .dp div{display:flex;justify-content:space-between;gap:10px;align-items:baseline;padding:2px 0}
  #dictBox .dcard .dp .ar{font-size:1.3rem}
  #dictBox .dcard .dn{margin-top:6px}
  `;
  const arWrap=t=>esc(t).replace(/([؀-ۿ][؀-ۿ ـ\/+:،‌]*[؀-ۿ]|[؀-ۿ])/g,'<span class="ar" lang="ar" dir="rtl">$1</span>');
  function card(e){
    let h='<div class="card dcard"><div class="dhd"><div class="dtr">'+esc(e.tr)+'</div><div class="ar dar" dir="rtl">'+esc(e.ar)+'</div></div>';
    h+='<div class="dm">'+(e.tur?'<span class="pill">'+esc(e.tur)+'</span>':'')+'</div>';
    if(e.preps&&e.preps.length){
      h+='<div class="dp" aria-label="Harf-i cer kalıpları">'+e.preps.map(p=>'<div><span class="small muted">'+esc(p.tr)+'</span><span class="ar" lang="ar" dir="rtl">'+esc(p.v+' '+p.p)+'</span></div>').join('')+'</div>';
    }
    if(e.not)h+='<div class="small muted dn">'+arWrap(e.not)+'</div>';
    return h+'</div>';
  }

  let built=false;
  const EXAMPLES=['كتاب','كتب','الكتاب','okumak','ama'];
  function mount(){
    const box=document.getElementById('dictBox');if(!box)return;
    if(built&&box.querySelector('#dictQ')){const i=box.querySelector('#dictQ');try{i.focus({preventScroll:true});}catch(_){}return;}
    built=true;
    if(!document.getElementById('dictCss')){const s=document.createElement('style');s.id='dictCss';s.textContent=CSS;document.head.appendChild(s);}
    box.innerHTML='<div class="dq"><input type="search" id="dictQ" dir="auto" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" placeholder="Arapça ya da Türkçe ara…" aria-label="Sözlükte Arapça veya Türkçe kelime ara"></div>'
      +'<div class="small muted dnote" id="dictInfo" role="status" aria-live="polite"></div>'
      +'<div id="dictRes" aria-label="Sözlük sonuçları"></div>';
    const inp=box.querySelector('#dictQ'),res=box.querySelector('#dictRes'),info=box.querySelector('#dictInfo');
    function idle(){
      info.textContent='Harekeli ya da harekesiz yazabilirsin; ال, و، ف، ب، ل، ك ön ekleri otomatik soyulur.';
      res.innerHTML='<div class="empty"><div>Aramak için bir kelime yaz.</div><div class="chips" style="justify-content:center;margin-top:12px">'
        +EXAMPLES.map(x=>'<button type="button" class="chip" data-ex="'+esc(x)+'" aria-label="Örnek ara: '+esc(x)+'"><span'+(hasAr(x)?' class="ar" dir="rtl"':'')+'>'+esc(x)+'</span></button>').join('')+'</div></div>';
    }
    function run(){
      const q=inp.value.trim();
      if(!q){idle();return;}
      const L=search(q);
      if(!L.length){
        const extUrl='https://www.almaany.com/tr/dict/ar-tr/'+encodeURIComponent(q)+'/';
        info.textContent='';
        res.innerHTML='<div class="empty">“'+esc(q)+'” için uygulama sözlüğünde sonuç bulunamadı.<div class="small" style="margin-top:8px"><a class="btn ghost small" href="'+esc(extUrl)+'" target="_blank" rel="noopener noreferrer">Almaany Arapça–Türkçe sözlükte ara ↗</a></div></div>';
        return;
      }
      info.textContent=L.length>MAX?L.length+' sonuç; ilk '+MAX+' gösteriliyor.':L.length+' sonuç';
      res.innerHTML=L.slice(0,MAX).map(card).join('');
    }
    let t=null;
    inp.addEventListener('input',()=>{clearTimeout(t);t=setTimeout(run,150);});
    inp.addEventListener('search',()=>{clearTimeout(t);run();});
    res.addEventListener('click',ev=>{
      const b=ev.target.closest&&ev.target.closest('[data-ex]');if(!b)return;
      inp.value=b.getAttribute('data-ex');run();
    });
    idle();
  }

  Y.hooks=Y.hooks||{};
  Y.hooks.sozluk=mount;
  // sayfa doğrudan #sozluk ile açılırsa route() bu dosyadan önce çalışmış olur
  if((location.hash||'')==='#sozluk')mount();
})();
