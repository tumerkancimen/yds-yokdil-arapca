/* Hesap ve takma ad kartlarını, henüz giriş/katılım yapılmadıysa giriş sayfasının başına taşır;
   yapıldıysa Plan & Takip'teki asıl yerine geri koyar. Kartların mantığına dokunmaz. */
(function(){
  try{
    var sinav=document.getElementById('v-sinav'),takip=document.getElementById('v-takip');
    var acc=document.getElementById('accCard'),lb=document.getElementById('lbCard');
    if(!sinav||!takip||!acc||!lb) return;
    var blok=document.createElement('div');blok.id='girisBlok';blok.hidden=true;
    blok.innerHTML='<p class="giris-lead"><b>Hesap aç</b>, ilerlemen her cihazında seninle olsun. İstersen <b>takma adınla</b> liderlik tablosuna katıl.</p>';
    sinav.insertBefore(blok,sinav.firstChild);
    var rozet=document.getElementById('rozetCard');
    function gorunur(el){return el.style.display!=='none';}
    function esle(){
      var kartlar=[[acc,!!acc.querySelector('#aMail')],[lb,!!lb.querySelector('#lbNick')]];
      kartlar.forEach(function(k){
        var el=k[0],giris=k[1]&&gorunur(el);
        if(giris){ if(el.parentNode!==blok) blok.appendChild(el); }
        else if(el.parentNode===blok){
          // asıl yerine: rozet kartından sonra, hesap kartı lb kartından önce
          var ref=(el===acc)?(lb.parentNode===takip?lb:null):null;
          if(ref) takip.insertBefore(el,ref); else if(rozet&&rozet.nextSibling) takip.insertBefore(el,rozet.nextSibling); else takip.appendChild(el);
        }
      });
      // sıra: hesap kartı her zaman takma ad kartından önce
      if(acc.parentNode===blok&&lb.parentNode===blok&&acc.nextSibling!==lb) blok.insertBefore(acc,lb);
      if(acc.parentNode===takip&&lb.parentNode===takip&&(acc.compareDocumentPosition(lb)&4)===0) takip.insertBefore(acc,lb);
      blok.hidden=!blok.querySelector('.card');
    }
    var mo=new MutationObserver(esle);
    [acc,lb].forEach(function(el){mo.observe(el,{childList:true,attributes:true,attributeFilter:['style']});});
    esle();
  }catch(_){}
})();
