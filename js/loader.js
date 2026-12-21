/* İsteğe bağlı tembel betik yükleyici (Performans — Görev 9 & kategori bazlı Q.js parçalama) */
(function(){'use strict';
  const loaded=new Map();
  const DEFAULT_Q_CATS=['kelime','dilb','tamam','ceviri','diyalog','yakin','paragraf','ilgisiz','cloze','okuma','durum'];
  function loadOne(src){
    if(loaded.has(src))return loaded.get(src);
    if(document.querySelector('script[data-lazy="'+src+'"],script[src="'+src+'"],script[src^="'+src+'?"]')){
      const p=Promise.resolve();loaded.set(src,p);return p;
    }
    const p=new Promise((resolve,reject)=>{
      const s=document.createElement('script');
      s.src=src;
      s.async=false;
      s.dataset.lazy=src;
      s.onload=()=>resolve();
      s.onerror=()=>{loaded.delete(src);reject(new Error('Yüklenemedi: '+src));};
      document.body.appendChild(s);
    });
    loaded.set(src,p);
    return p;
  }
  async function loadScripts(list){
    for(const src of list){
      if(src==='js/data/Q.js'){await loadQ('all');continue;}
      await loadOne(src);
    }
  }
  async function loadQ(catOrList){
    const allCats=(window.YDS_META&&Array.isArray(window.YDS_META.Q_CATS)&&window.YDS_META.Q_CATS.length)
      ?window.YDS_META.Q_CATS:DEFAULT_Q_CATS;
    let cats;
    if(!catOrList||catOrList==='all')cats=allCats;
    else if(Array.isArray(catOrList))cats=catOrList.filter(c=>c&&c!=='all');
    else cats=[String(catOrList)];
    const flags=window.YDS_Q_LOADED||(window.YDS_Q_LOADED={});
    const pending=cats.filter(c=>!flags[c]&&allCats.includes(c));
    if(!pending.length)return;
    await Promise.all(pending.map(c=>loadOne('js/data/q/'+c+'.js')));
  }
  window.YDS_LOAD=loadScripts;
  window.YDS_LOAD_Q=loadQ;
})();
