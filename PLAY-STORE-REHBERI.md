# Google Play Store Yayın Rehberi — Aibic YDS Arapça

Bu rehber, **Aibic YDS Arapça** uygulamasının (`com.aibic.ydsarapca`) imzalı **AAB** paketini Google Play Store'a adım adım yüklemeniz için hazırlanmıştır.

> **Önemli Not:** Google Play Geliştirici Hesabı açma (tek seferlik \$25 kayıt ücreti) ve Play Console üzerindeki onay işlemleri yalnızca hesap sahibi tarafından yapılır.

---

## 1. İmzalı AAB Dosyasını İndirme

1. GitHub'da `tumerkancimen/yds-yokdil-arapca` deposunda **Actions → Android APK & AAB** sekmesine gidin.
2. Yeni sürüm yayını için bir sürüm etiketi (`git tag v2026.12.15 && git push origin v2026.12.15`) atın veya **Run workflow** düğmesine tıklayın.
3. İş akışı yeşil tamamlandığında alt kısımdaki **Artifacts** bölümünden **`aibic-yds-arapca-aab`** paketini indirin.
4. İçinden çıkan **`aibic-yds-arapca.aab`** dosyası Play Store'a yüklenecek imzalı pakettir. `apksigner-verify.txt` içinde SHA-256 sertifika parmak iziniz de yer alır.

---

## 2. Google Play Console Hesap ve Uygulama Oluşturma

1. [play.google.com/console](https://play.google.com/console) adresinden geliştirici hesabınızla oturum açın (yeni bireysel hesaplarda Google'ın **14 gün boyunca en az 12 test kullanıcısı ile kapalı test** şartı bulunur).
2. **Uygulama oluştur** →
   - **Uygulama adı:** `Aibic YDS Arapça`
   - **Varsayılan dil:** `Türkçe (Türkiye)`
   - **Tür:** Uygulama · **Ücret:** Ücretsiz
   - **Paket adı:** `com.aibic.ydsarapca` (AAB yüklendiğinde otomatik eşleşir)

---

## 3. Mağaza Sayfası Metinleri (TR / EN)

### Türkçe (tr-TR)
- **Uygulama adı (maks. 30 karakter):** `Aibic YDS Arapça`
- **Kısa açıklama (maks. 80 karakter):**
  `YDS ve YÖKDİL Arapça için seviyeli soru bankası, okuma, kelime ve deneme.`
- **Tam açıklama:**
  > Aibic YDS Arapça; YDS ve YÖKDİL Arapça sınavlarına hazırlanan adaylar ve Arapça öğrencileri için geliştirilmiş, ücretsiz ve çevrimdışı çalışabilen kapsamlı çalışma kütüphanesidir.
  >
  > **Öne çıkan özellikler:**
  > - **Seviyeli Soru Bankası (A1–C1):** 1.000'den fazla soru, Türkçe açıklamalı çözümler, adım adım cümle çözümlemesi ve gramer konusu bağlantıları.
  > - **Süreli Deneme Sınavı:** 80 soru, 180 dakika gerçek YDS dağılımı, soru haritası, bölüm bazlı puan analizi ve zayıf konu önerisi.
  > - **Okuma Parçaları:** A1'den C1'e seviyeli, cümleye dokununca Türkçe çevirili okuma ve haber metinleri.
  > - **Kelime & Kalıp Çalışması:** 1.000+ akademik kelime, harf-i cerli fiil, edat ve bağlaç; kart modu ve aralıklı tekrar.
  > - **Kalıp Avcısı & Oyunlar:** Refleks antrenmanı, eşleştirme, hızlı doğru-yanlış, kelime avı ve cümle kurma oyunları.
  > - **Yanlış Defteri & Plan Takibi:** Yanlışların otomatik kaydı, sınav geri sayımı, hedef puan ve isteğe bağlı bulut eşleşmesi.
  >
  > **Hazırlayan:** Tümerkan Çimen (@aibic.tr)

### İngilizce (en-US)
- **App name:** `Aibic YDS Arabic`
- **Short description (max 80 chars):**
  `Arabic YDS/YÖKDİL prep: leveled question bank, reading, vocabulary & mock exams.`
- **Full description:**
  > Aibic YDS Arabic is a free, offline-capable study library designed for Turkish YDS and YÖKDİL Arabic exam candidates and Modern Standard Arabic learners.
  >
  > **Key features:**
  > - **Leveled Question Bank (A1–C1):** 1,000+ Arabic questions with Turkish explanations, grammar topic links, and step-by-step analysis.
  > - **Timed Mock Exam:** Full 80-question, 180-minute YDS-format exam simulator with question map and section-by-section scoring.
  > - **Graded Reading Passages:** A1–C1 reading and news texts with tap-to-translate Turkish sentences.
  > - **Vocabulary & Collocations:** 1,000+ academic words, prepositional verbs, and connectors with flashcards and spaced repetition.
  > - **Mistake Notebook & Progress Tracking:** Offline storage with optional cross-device account sync and leaderboard.

---

## 4. Görsel ve Ekran Görüntüsü Boyutları

- **Uygulama simgesi:** `512 × 512 px` PNG (32-bit, alfa kanallı — `icons/icon-512.png` kullanılabilir).
- **Özellik grafiği (Feature graphic):** `1024 × 500 px` PNG/JPEG (koyu zümrüt `#07140f` zemin + altın logo + kısa başlık).
- **Telefon ekran görüntüleri:** En az **2** (önerilen **4–6**) adet, `1080 × 1920 px` veya `9:16` dikey:
  1. Ana sayfa (Seviye yolu + Bugün kartı)
  2. Seviyeli Soru Bankası (harekeli soru + çözüm)
  3. Süreli Deneme Sınavı ekranı
  4. Okuma Parçaları (cümle çevirisi açık)
  5. Kelime & Kalıplar (kart modu)
  6. Plan & Takip (rozetler ve hedef puan)

---

## 5. Gizlilik Politikası ve Veri Güvenliği (Data Safety) Formu

- **Gizlilik politikası URL'si:** `https://tumerkancimen.github.io/yds-yokdil-arapca/#gizlilik`
- **Veri Güvenliği (Data Safety) cevapları:**
  - *Uygulamanız kullanıcı verisi topluyor veya paylaşıyor mu?* → **Evet** *(yalnızca kullanıcı isteğe bağlı hesap açarsa veya liderlik tablosuna katılırsa).*
  - *Tüm veriler aktarım sırasında şifreleniyor mu?* → **Evet** (HTTPS / TLS).
  - *Kullanıcılar hesap ve veri silme talebinde bulunabiliyor mu?* → **Evet** (uygulama içi *Plan & Takip → Hesap → Hesabımı ve bulut verilerimi sil*).
  - **Toplanan veri türleri (isteğe bağlı hesap açıkken):**
    - *Kişisel bilgiler → E-posta adresi* (Amaç: Hesap yönetimi / kimlik doğrulama; üçüncü tarafla paylaşılmaz, reklamda kullanılmaz).
    - *Uygulama etkinliği → Uygulama içi etkileşimler / çözülen soru kimlikleri ve puan* (Amaç: Uygulama işlevselliği, cihazlar arası eşleşme ve liderlik tablosu).
  - **Üçüncü taraflarla veri paylaşımı:** **Hayır** (reklam yok, veri satışı yok).
- **İçerik derecelendirmesi (IARC):** Eğitim uygulaması, şiddet/kumar/yetişkin içerik yok → **PEGI 3 / Herkes**.
- **Hedef kitle:** 18 yaş ve üzeri (üniversite / lisansüstü / akademi sınav adayları).
- **Reklam beyanı:** Hayır, uygulamada reklam yoktur.
- **Bildirim izni (`POST_NOTIFICATIONS`):** Yalnızca kullanıcının isteğe bağlı açtığı günlük çalışma hatırlatıcısı için kullanılır.

---

## 6. App Links (`assetlinks.json`) Doğrulaması

Play Console'da **Uygulama bütünlüğü (App Integrity) → Uygulama imzalama (App signing)** ekranında Google Play'in verdiği **SHA-256 sertifika parmak izini** aldıktan sonra `tumerkancimen.github.io/.well-known/assetlinks.json` dosyasına ekleyerek (veya mevcut imzalama anahtarınızın SHA-256 değerini yazarak) web–uygulama bağlantısını doğrulayın.
