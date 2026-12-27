#!/usr/bin/env node
// Kullanım: node hazirla.js www <site deposu>   → oyunu www/ altına kopyalar, yazı tiplerini içine alır
//           node hazirla.js android             → sürüm, dikey ekran ve çubuk renklerini yazar
const fs = require('fs'), path = require('path');
const K = __dirname, [is, site] = process.argv.slice(2);
const degis = (p, f) => fs.writeFileSync(p, f(fs.readFileSync(p, 'utf8')));
if (is === 'www') {
  const W = path.join(K, 'www'), O = path.join(site, 'binbir-kelime');
  fs.rmSync(W, { recursive: true, force: true });
  fs.cpSync(O, W, { recursive: true });
  for (const f of ['sw.js', 'manifest.webmanifest', 'kapak.jpg']) fs.rmSync(path.join(W, f), { force: true });
  fs.mkdirSync(path.join(W, 'assets/fonts'), { recursive: true });
  degis(path.join(W, 'index.html'), (s) => {
    s = s.replace(/<link rel="manifest"[^>]*>\n/, '').replace(/url\(\.\.\/assets\/fonts\/([\w-]+\.woff2)\)/g, (_, f) => {
      fs.copyFileSync(path.join(site, 'assets/fonts', f), path.join(W, 'assets/fonts', f));
      return `url(assets/fonts/${f})`;
    });
    if (/\.\.\/assets/.test(s)) throw new Error('Paketin dışına giden dosya yolu kaldı');
    return s;
  });
  // Oyun oyun.txt olur, açılışı kabuk.html yapar: yayındaki yeni oyunu indirip bir sonraki açılışta kullanır
  const oyun = fs.readFileSync(path.join(W, 'index.html'), 'utf8'), varlik = (/<meta name="varlik" content="([0-9a-f]{12})">/.exec(oyun) || [])[1];
  if (!varlik || !oyun.includes('BINBIR_HAZIR')) throw new Error('Oyunda varlik ya da BINBIR_HAZIR yok');
  fs.writeFileSync(path.join(W, 'oyun.txt'), oyun);
  fs.writeFileSync(path.join(W, 'index.html'), fs.readFileSync(path.join(K, 'kabuk.html'), 'utf8').replace('__PAKET__', () => JSON.stringify({ surum: Number(process.env.KOD) || 0, varlik })));
  console.log('www hazır:', fs.readdirSync(W).join(' '));
} else if (is === 'android') {
  const A = path.join(K, 'android/app'), V = path.join(A, 'src/main/res/values');
  degis(path.join(A, 'build.gradle'), (g) => g.replace(/versionCode\s+\d+/, 'versionCode ' + (process.env.KOD || 1)).replace(/versionName\s+"[^"]*"/, `versionName "${process.env.SURUM || '1.0'}"`));
  // allowBackup açık kalır: defter, Google yedeğiyle yeni telefona taşınabilir
  degis(path.join(A, 'src/main/AndroidManifest.xml'), (m) => m.includes('screenOrientation') ? m : m.replace(/<activity\b/, '<activity android:screenOrientation="portrait"'));
  degis(path.join(V, 'styles.xml'), (s) => s.replace(/(<style name="AppTheme\.NoActionBar"[^>]*>)/, '$1\n        <item name="android:statusBarColor">#120b07</item>\n        <item name="android:navigationBarColor">#120b07</item>'));
  console.log(fs.readFileSync(path.join(A, 'build.gradle'), 'utf8').match(/applicationId.*|versionCode.*|versionName.*/g).join('\n'));
} else { console.error('www ya da android'); process.exit(2); }
