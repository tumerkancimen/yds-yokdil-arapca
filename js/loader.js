/* İsteğe bağlı tembel betik yükleyici (Performans — Görev 9) */
(function(){'use strict';
  const loaded=new Map();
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
    for(const src of list){await loadOne(src);}
  }
  window.YDS_LOAD=loadScripts;
})();
