(function(){var u='iletisim',d='tumerkancimen.com',m=u+'@'+d,s='Aibic YDS Arapça – Görüş ve Öneri',$=function(i){return document.getElementById(i)};
var o=$('fbOpts');if(!o)return;$('fbAddr').textContent=m;
$('fbGmail').href='https://mail.google.com/mail/?view=cm&fs=1&to='+encodeURIComponent(m)+'&su='+encodeURIComponent(s);
$('fbApp').href='mailto:'+m+'?subject='+encodeURIComponent(s);
function show(e){if(e)e.preventDefault();o.classList.add('on');$('gorus').scrollIntoView({behavior:'smooth',block:'center'});}
$('fbLink').addEventListener('click',show);var h=$('mailLink');if(h){h.href='#gorus';h.title=m;h.addEventListener('click',show);}
$('fbCopy').addEventListener('click',function(){var b=this,done=function(){b.textContent='Kopyalandı ✓';setTimeout(function(){b.textContent='Adresi kopyala'},2000)};
if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(m).then(done,function(){prompt('Adres:',m)})}else{var r=document.createRange();r.selectNodeContents($('fbAddr'));var sl=getSelection();sl.removeAllRanges();sl.addRange(r);try{document.execCommand('copy');done()}catch(x){}}});
})();
