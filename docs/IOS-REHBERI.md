# iOS (iPhone / iPad) Kullanım ve Yayın Rehberi — Aibic YDS Arapça

Bu belge, **Aibic YDS Arapça** uygulamasının iPhone/iPad üzerinde en sorunsuz şekilde nasıl kurulacağını (PWA) ve ileride yerel (App Store) iOS uygulaması yapılmak istenirse nelerin gerekeceğini açıklar.

---

## 1. Hemen Kurulum: iPhone'da "Ana Ekrana Ekle" (PWA — Ücretsiz)

iPhone'da App Store gerekmeden, tam ekran ve çevrimdışı çalışan uygulama deneyimi elde edebilirsiniz:

1. **Safari** tarayıcısını açın *(Chrome veya Instagram içi tarayıcı değil, doğrudan Safari kullanın)*.
2. Adres çubuğuna şu adresi yazıp açın:
   `https://tumerkancimen.github.io/yds-yokdil-arapca/`
3. Ekranın altındaki **Paylaş** simgesine *(yukarı ok çıkan kare)* dokunun.
4. Açılan menüyü biraz aşağı kaydırıp **"Ana Ekrana Ekle"** *(Add to Home Screen)* seçeneğine dokunun.
5. Sağ üstten **"Ekle"** düğmesine dokunun.
6. Ana ekranınızda Aibic logosuyla uygulama simgesi oluşur; buradan açıldığında adres çubuğu gizlenir, yerel yazı tipleri ve sorular internet yokken de çalışır.

### iOS (Safari / PWA) Bilinen Sınırlar ve Dikkat Edilecekler

- **Veri silinme riski (7 gün kuralı):** iOS Safari, uzun süre (yaklaşık 7 gün) açılmayan normal tarayıcı sekmelerinin yerel depolamasını (`localStorage`) temizleyebilir.
  - **Korunma yolu 1:** Uygulamayı mutlaka **Ana Ekrana Ekle** ile kurup ana ekrandan açın (PWA depolaması çok daha kalıcıdır).
  - **Korunma yolu 2:** *Plan & Takip* ekranından ücretsiz hesap açıp bulut eşleşmesini kullanın veya arada bir **Yedek indir (.json)** düğmesiyle yedeğinizi iCloud Dosyalar'a kaydedin.
- **Bildirimler:** Günlük yerel bildirimler (`@capacitor/local-notifications`) şimdilik yalnızca Android uygulamasında etkindir; iOS Safari PWA'da otomatik günlük hatırlatma çalışmaz.
- **Arapça sesli okuma (TTS):** iPhone'da Arapça seslendirme için *Ayarlar → Erişilebilirlik → Sesli İçerik → Sesler → Arapça* bölümünden yüksek kaliteli bir Arapça ses (ör. Majed veya Tarik) indirmeniz önerilir.
- **Safari ↔ Ana Ekran ayrımı:** iPhone'da Safari'den açılan sayfa ile Ana Ekrana eklenen ikon ayrı depolama alanı kullanır. İkisinin aynı ilerlemeyi görmesi için aynı hesapla giriş yapın.

---

## 2. İleride Yerel App Store (Capacitor iOS) Uygulaması İstenirse

Bu depoda yerel iOS projesi (`ios/`) bilerek oluşturulmamıştır. İleride App Store'da yayımlamak isterseniz gerekenler şunlardır:

| Kalem | Gereksinim | Tahmini Maliyet |
|---|---|---|
| **Apple Developer Program** | Yıllık geliştirici üyeliği (App Store yayını ve TestFlight için zorunlu) | **\$99 / yıl** (yaklaşık yıllık yenileme) |
| **Donanım & Yazılım** | macOS bilgisayar + güncel **Xcode** + **CocoaPods** | Mevcut Mac üzerinde ücretsiz |
| **Capacitor iOS kurulumu** | `npm install @capacitor/ios && npx cap add ios && npx cap sync ios` | Teknik kurulum |
| **App Store incelemesi** | Apple Human Interface Guidelines uyumu; yalnızca web sitesi sarmalayıcı (wrapper) uygulamalar Apple Guideline 4.2 nedeniyle reddedilebilir — yerel bildirim, çevrimdışı tam işlevsellik ve iOS'a özgü hissiyat gerekir | İnceleme süresi 1–5 gün |
| **İmzalama ve sertifikalar** | Apple Distribution Certificate + Provisioning Profile (Xcode üzerinden otomatik yönetilebilir) | Üyeliğe dâhil |

### Öneri
Mevcut aşamada **Android (APK + Google Play AAB)** + **iPhone için Ana Ekrana Ekle (PWA)** kombinasyonu sıfır yıllık maliyetle tüm kullanıcılara ulaşır; kullanıcı tabanı büyüdüğünde App Store adımı ayrıca değerlendirilebilir.
