(function(){
  try{
    /* Sekme geçişlerinde görünmezlik/gecikme yaratmamak için tüm görünümleri anında görünür tut */
    document.querySelectorAll('.rv').forEach(function(el){ el.classList.add('rv-in'); });
  }catch(_){}
})();
