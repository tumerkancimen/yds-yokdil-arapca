#!/usr/bin/env node
// Capacitor Android projesini güvenli biçimde yapılandırır (izinler, allowBackup, sürüm, renkler).
// Fragile sed yerine Node.js ile UTF-8 ve XML-güvenli düzenleme yapar.
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const AND = path.join(ROOT, 'android');
const versionName = process.env.APP_VERSION || '1.0.0';
const versionCode = parseInt(process.env.APP_VERSION_CODE || '10001', 10);

// 1) AndroidManifest.xml: POST_NOTIFICATIONS + allowBackup="false"
const manifestPath = path.join(AND, 'app', 'src', 'main', 'AndroidManifest.xml');
if (fs.existsSync(manifestPath)) {
  let m = fs.readFileSync(manifestPath, 'utf8');
  if (!m.includes('android.permission.POST_NOTIFICATIONS')) {
    m = m.replace('</manifest>', '    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />\n</manifest>');
  }
  if (/android:allowBackup="[^"]*"/.test(m)) {
    m = m.replace(/android:allowBackup="[^"]*"/g, 'android:allowBackup="false"');
  } else {
    m = m.replace(/<application\b/, '<application android:allowBackup="false"');
  }
  // 9:16 dikey telefon düzeni kilidi
  if (/android:screenOrientation="[^"]*"/.test(m)) {
    m = m.replace(/android:screenOrientation="[^"]*"/g, 'android:screenOrientation="portrait"');
  } else {
    m = m.replace(/<activity\b/, '<activity android:screenOrientation="portrait"');
  }
  fs.writeFileSync(manifestPath, m);
  console.log('AndroidManifest.xml güncellendi (POST_NOTIFICATIONS + allowBackup=false + screenOrientation=portrait).');
}

// 2) android/app/build.gradle: versionCode & versionName
const gradlePath = path.join(AND, 'app', 'build.gradle');
if (fs.existsSync(gradlePath)) {
  let g = fs.readFileSync(gradlePath, 'utf8');
  g = g.replace(/versionCode\s+\d+/, `versionCode ${versionCode}`);
  g = g.replace(/versionName\s+"[^"]*"/, `versionName "${versionName}"`);
  fs.writeFileSync(gradlePath, g);
  console.log(`build.gradle güncellendi (versionCode=${versionCode}, versionName=${versionName}).`);
}

// 3) colors.xml & styles.xml: Aibic koyu zümrüt durum çubuğu (#081a13) ve gezinme çubuğu (#07140f)
const valuesDir = path.join(AND, 'app', 'src', 'main', 'res', 'values');
const colorsPath = path.join(valuesDir, 'colors.xml');
if (fs.existsSync(colorsPath)) {
  let c = fs.readFileSync(colorsPath, 'utf8');
  c = c.replace(/(<color name="colorPrimary">)[^<]*(<\/color>)/, '$1#081a13$2');
  c = c.replace(/(<color name="colorPrimaryDark">)[^<]*(<\/color>)/, '$1#081a13$2');
  c = c.replace(/(<color name="colorAccent">)[^<]*(<\/color>)/, '$1#d8b15f$2');
  fs.writeFileSync(colorsPath, c);
  console.log('colors.xml güncellendi (#081a13 / #d8b15f).');
}

const stylesPath = path.join(valuesDir, 'styles.xml');
if (fs.existsSync(stylesPath)) {
  let s = fs.readFileSync(stylesPath, 'utf8');
  if (!s.includes('android:statusBarColor') && s.includes('</style>')) {
    s = s.replace(
      /(<style name="AppTheme\.NoActionBar"[^>]*>)/,
      '$1\n        <item name="android:statusBarColor">#081a13</item>\n        <item name="android:navigationBarColor">#07140f</item>'
    );
    fs.writeFileSync(stylesPath, s);
    console.log('styles.xml güncellendi (statusBarColor=#081a13, navigationBarColor=#07140f).');
  }
}

// 4) variables.gradle kontrolü (Capacitor 8 zaten minSdk=24, compileSdk=36, targetSdk=36 kullanır; düşürme!)
const varsPath = path.join(AND, 'variables.gradle');
if (fs.existsSync(varsPath)) {
  console.log('variables.gradle korunuyor:\n' + fs.readFileSync(varsPath, 'utf8').trim());
}
