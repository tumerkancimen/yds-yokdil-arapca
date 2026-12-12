/* günlük hatırlatma bildirimi (Capacitor LocalNotifications; yalnızca Android uygulaması) */
(function(){'use strict';
  const Y=window.YDS;if(!Y)return;
  const NID=1,CH='gunluk',DEF='20:00';
  const MSG=[
    'Bugünkü çalışma zamanı: birkaç soru yeter.',
    'Seriyi bozma: bugün birkaç soru çöz.',
    'Kısa bir tekrar bile fark yaratır.',
    'Birkaç dakika ayır, bir konuyu gözden geçir.',
    'Küçük adımlar birikir: bugün birkaç soru çözmeye ne dersin?'
  ];
  const cap=window.Capacitor;
  const native=!!(cap&&cap.isNativePlatform&&cap.isNativePlatform());
  const LN=native?(cap.Plugins&&cap.Plugins.LocalNotifications):null;
  const avail=native&&!!LN;

  if(!document.getElementById('notifyCss')){
    const s=document.createElement('style');s.id='notifyCss';
    s.textContent='#notifyBox .nf-row{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:10px 0}'+
    '#notifyBox .nf-sw{display:inline-flex;align-items:center;gap:8px;font-weight:600;cursor:pointer}'+
    '#notifyBox .nf-sw input{width:20px;height:20px;accent-color:var(--accent)}'+
    '#notifyBox input[type=time]{font:inherit;padding:8px 10px;border:1px solid var(--line);border-radius:10px;background:var(--paper);color:var(--ink);width:auto}'+
    '#notifyBox input:disabled,#notifyBox button:disabled{opacity:.5;cursor:not-allowed}';
    document.head.appendChild(s);
  }

  const cfg=()=>{const c=Y.st('notify',{on:false,time:DEF});if(typeof c.on!=='boolean')c.on=false;if(!/^\d{2}:\d{2}$/.test(c.time||''))c.time=DEF;return c;};
  const dayIdx=()=>Math.floor(Date.now()/864e5);

  async function plan(c){
    if(!avail)return false;
    await LN.cancel({notifications:[{id:NID}]}).catch(()=>{});
    if(!c.on)return true;
    const [h,m]=c.time.split(':').map(Number);
    try{await LN.createChannel({id:CH,name:'Günlük hatırlatma',description:'Günlük çalışma hatırlatması',importance:3,visibility:1});}catch(e){}
    await LN.schedule({notifications:[{
      id:NID,title:'Aibic YDS Arapça',body:MSG[dayIdx()%MSG.length],channelId:CH,
      schedule:{on:{hour:h,minute:m},allowWhileIdle:true}
    }]});
    return true;
  }

  function render(){
    const box=document.getElementById('notifyBox');if(!box)return;
    const c=cfg();
    box.innerHTML='<h3 style="margin:0 0 4px">Günlük hatırlatma</h3>'+
      '<div class="small muted">Her gün seçtiğin saatte kısa bir çalışma hatırlatması.</div>'+
      '<div class="nf-row"><label class="nf-sw"><input type="checkbox" id="nfOn"'+(c.on&&avail?' checked':'')+(avail?'':' disabled')+'> Hatırlat</label>'+
      '<input type="time" id="nfTime" value="'+Y.esc(c.time)+'"'+(avail?'':' disabled')+' aria-label="Hatırlatma saati">'+
      '<button class="btn" id="nfSave"'+(avail?'':' disabled')+'>Kaydet</button></div>'+
      (avail?'':'<div class="small muted">Bildirimler yalnızca Android uygulamasında çalışır.</div>');
    if(!avail)return;
    const on=box.querySelector('#nfOn'),tm=box.querySelector('#nfTime');
    box.querySelector('#nfSave').onclick=async()=>{
      const want=on.checked,time=tm.value||DEF;
      try{
        if(want){
          let p=await LN.checkPermissions();
          if(p.display!=='granted')p=await LN.requestPermissions();
          if(p.display!=='granted'){
            const k=cfg();k.on=false;k.time=time;Y.save();render();
            Y.toast('Bildirim izni verilmedi. Telefon ayarlarından izin verebilirsin.');return;
          }
        }
        const k=cfg();k.on=want;k.time=time;Y.save();
        await plan(k);
        Y.toast(want?'Hatırlatma '+time+' için ayarlandı.':'Hatırlatma kapatıldı.');
      }catch(e){console.error(e);Y.toast('Hatırlatma ayarlanamadı.');}
    };
  }

  Y.hooks=Y.hooks||{};
  const prev=Y.hooks.takip;
  Y.hooks.takip=function(){try{if(prev)prev();}catch(e){console.error(e);}render();};
  render();
  if(avail){const c=cfg();if(c.on)plan(c).catch(e=>console.error(e));}
})();
