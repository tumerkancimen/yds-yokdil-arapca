# Gerçek Cihaz Test Listesi (Android & iOS) — Aibic YDS Arapça

Otomatik tarayıcı testleri (Playwright, Lighthouse, axe-core) gerçek telefon davranışlarının tamamını yakalayamaz. Her büyük yayın öncesi aşağıdaki maddeleri gerçek bir Android telefonda (ve mümkünse iPhone Safari'de) sırayla kontrol edin.

---

## 1. Kurulum ve Güncelleme (Android APK)

- [ ] **Temiz kurulum:** `aibic-yds-arapca.apk` telefona indirildiğinde "Bilinmeyen kaynak" onayı sonrası hatasız kuruluyor mu?
- [ ] **Açılış ekranı (Splash) & İkon:** Ana ekranda Aibic adaptif ikonu kesilmeden/taşmadan görünüyor mu? Açılışta koyu yeşil zeminli splash ekranı görünüp beyaz flaş yapmadan uygulamaya geçiyor mu?
- [ ] **Durum çubuğu (Status bar):** Üstteki saat/pil çubuğu koyu yeşil (`#081a13`) zeminle uyumlu mu, yazılar net okunuyor mu?
- [ ] **Üzerine güncelleme:** Eski imzalı sürümün üzerine yeni APK kurulduğunda "Paket çakışıyor" hatası vermeden güncelleniyor mu ve eski ilerleme (yanlış defteri, çözülen sorular, bilinen kelimeler) korunuyor mu?
- [ ] **Uygulama boyutu:** Ayarlar → Uygulamalar'da kurulu boyut makul mü (yaklaşık 5–15 MB aralığında)?

## 2. Çevrimdışı Çalışma ve Yazı Tipleri

- [ ] **Uçak modu testi:** Uygulamayı bir kez açtıktan sonra telefonu **Uçak Moduna** alın, uygulamayı tamamen kapatıp yeniden açın.
- [ ] **Arapça yazı tipleri & harekeler:** Çevrimdışı durumda Amiri / Noto Naskh Arabic yükleniyor mu? Şedde, tenvin, üstün/esre/ötre harflerle çakışmadan temiz görünüyor mu?
- [ ] **Tembel yüklenen ekranlar:** Çevrimdışı iken *Soru Bankası*, *Alıştırma*, *Okuma*, *Kelime & Kalıplar* ve *Sözlük* ekranları hatasız açılıyor mu?

## 3. Gezinme, Düzen ve Klavye Davranışı

- [ ] **Alt gezinme çubuğu (Bottom Nav):** Alt çubuk telefonun sistem gezinme çubuğuyla (jest çizgisi / 3 tuş) çakışmıyor mu?
- [ ] **"Diğer" menüsü:** Gruplandırılmış menü (Çalış / Araçlar / Hesap) rahat açılıp kapanıyor mu?
- [ ] **Android Geri tuşu:** Bir ekrandayken veya "Diğer" sayfası açıkken telefonun fiziksel/jest **Geri** tuşuna basıldığında uygulama aniden kapanmak yerine önce menüyü kapatıyor / önceki görünüme dönüyor mu?
- [ ] **Klavye açıldığında düzen:** *Sözlük*, *Kelime arama*, *Yanlış defteri* veya *Hesap girişi* alanlarına dokunup sanal klavye açıldığında yazılan kutu görünür kalıyor mu, alt çubuk ekranı kapatmıyor mu?
- [ ] **Dokunma hedefleri:** Şıklar, çipler, ses düğmeleri ve "Biliyorum" düğmeleri tek parmakla yanlış basmadan rahatça tıklanabiliyor mu?

## 4. Özellik ve İzin Testleri

- [ ] **Bildirim izni (Android 13+):** *Plan & Takip → Günlük hatırlatma* açıldığında izin penceresi çıkıyor mu? İzin verilince seçilen saatte bildirim geliyor mu? İzin reddedilince uygulama çökmeden uyarı veriyor mu?
- [ ] **Arapça sesli okuma (TTS):** Bir kelime veya soru yanındaki hoparlör düğmesine basıldığında Arapça ses okunuyor mu? Cihazda Arapça ses paketi yoksa sessiz kalmak yerine yönlendirici Türkçe uyarı çıkıyor mu?
- [ ] **Basılı tutunca anlam (Gloss):** Soru bankasında veya alıştırmada bir Arapça kelimeye uzun basıldığında altta anlam şeridi açılıyor mu? Sözlükte olmayan kelimede dış sözlük bağlantısı çalışıyor mu?
- [ ] **Süreli Deneme Sınavı:** Deneme başlat → 5 soru işaretle → uygulamayı kapatıp tekrar aç → kaldığı yerden ve süreden devam ediyor mu? Bitirince puan ve bölüm analizi *Deneme kaydı*na yazılıyor mu?
- [ ] **Yedekle / Geri yükle:** `.json` yedeği indir → veriyi sıfırla veya başka tarayıcıda aç → geri yükle → ilerleme birebir dönüyor mu?
- [ ] **Hesap & Liderlik tablosu:** Giriş yap, birkaç soru çöz, interneti kapatıp 2 soru daha çöz, interneti geri aç → çevrimdışı çözülen sorular otomatik senkronlanıp liderlik tablosuna yansıyor mu?

## 5. iPhone (Safari PWA) Kontrolü

- [ ] Safari'de açıldığında bir kez "Ana Ekrana Ekle" yönlendirme kartı görünüyor mu ve kapatılınca tekrar çıkmıyor mu?
- [ ] Ana Ekrana eklendikten sonra tam ekran (adres çubuksuz) açılıyor mu?
- [ ] iOS güvenli alan boşlukları (çentik / alt çizgi) üst ve alt çubukta düzgün mü?

---

## Hata Bildirim Şablonu

Testte bir sorun görürseniz şu bilgileri not alın:
- **Cihaz ve sürüm:** (örn. Android 14 / iPhone 15 iOS 18)
- **Uygulama sürümü:** (Plan & Takip altındaki sürüm etiketi)
- **Ekran ve adım:** Hangi ekranda neye basınca oldu?
- **Beklenen vs. Gerçekleşen:** Ne olmalıydı, ne oldu? (+ ekran görüntüsü)
