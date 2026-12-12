(function(){
  try{
    if(!('IntersectionObserver' in window)) return;
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var els=document.querySelectorAll('section.view > h2, section.view > .lead, section.view > .card, section.view .grid > .card');
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('rv-in'); io.unobserve(e.target);} });
    },{rootMargin:'0px 0px -6% 0px',threshold:.05});
    els.forEach(function(el){ el.classList.add('rv'); io.observe(el); });
    // Güvence: 4 sn sonra hâlâ gizli kalan öğe olursa göster
    setTimeout(function(){ document.querySelectorAll('.rv:not(.rv-in)').forEach(function(el){
      var r=el.getBoundingClientRect(); if(r.width&&r.top<innerHeight*1.2) el.classList.add('rv-in'); }); },4000);
  }catch(_){}
})();
