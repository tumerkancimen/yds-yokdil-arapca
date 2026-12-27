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
  console.log('www hazır:', fs.readdirSync(W).join(' '));
} else if (is === 'android') {
  const A = path.join(K, 'android/app'), V = path.join(A, 'src/main/res/values');
  degis(path.join(A, 'build.gradle'), (g) => g.replace(/versionCode\s+\d+/, 'versionCode ' + (process.env.KOD || 1)).replace(/versionName\s+"[^"]*"/, `versionName "${process.env.SURUM || '1.0'}"`));
  // allowBackup açık kalır: defter, Google yedeğiyle yeni telefona taşınabilir
  degis(path.join(A, 'src/main/AndroidManifest.xml'), (m) => m.includes('screenOrientation') ? m : m.replace(/<activity\b/, '<activity android:screenOrientation="portrait"'));
  degis(path.join(V, 'styles.xml'), (s) => s.replace(/(<style name="AppTheme\.NoActionBar"[^>]*>)/, '$1\n        <item name="android:statusBarColor">#120b07</item>\n        <item name="android:navigationBarColor">#120b07</item>'));
  console.log(fs.readFileSync(path.join(A, 'build.gradle'), 'utf8').match(/applicationId.*|versionCode.*|versionName.*/g).join('\n'));
} else { console.error('www ya da android'); process.exit(2); }
