// Web dosyalarını Capacitor'un okuyacağı www/ klasörüne kopyalar.
const fs=require('fs'),path=require('path');
const out='www';
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
['index.html','deneme1.html','manifest.webmanifest','sw.js','css','fonts','js','img','icons'].forEach(n=>fs.cpSync(n,path.join(out,n),{recursive:true}));
console.log('www hazır');
