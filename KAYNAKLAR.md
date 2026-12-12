# Kaynaklar

Siteye kaynak cümlesi konmaz; hangi içeriğin hangi kaynaktan, ne zaman eklendiği burada tutulur.
Yeni içerik veri dosyalarının SONUNA eklenir (soru kimlikleri sıraya bağlıdır).

> **Kural:** Doğrulanmamış veya teyit edilmemiş kaynaklar buraya tahminle yazılmaz; teyit bekleyen satırlar açıkça işaretlenir.

| Tarih | Veri Dosyası / İçerik | Kayıt Sayısı | Kaynak | Not |
|---|---|---|---|---|
| — | `js/data/Q.js` (Ana alıştırma bankası) | 883 soru | **Kullanıcıdan teyit bekleniyor** | 11 soru kategorisi; 445 soruda açıklama mevcut. Ayrıntılı kalite taraması `SORU-SORUNLARI.md` dosyasında. |
| — | `js/data/PAS.js` (Cloze ve okuma parçaları) | 37 parça | **Kullanıcıdan teyit bekleniyor** | `Q.js` içindeki cloze ve okuma sorularına `pi` indeksiyle bağlı. |
| — | `js/data/B.js` (Seviyeli soru bankası, ilk 120) | 120 soru (A1: 8, A2: 8, B1: 21, B2: 51, C1: 32) | **Kullanıcıdan teyit bekleniyor** *(arayüz açıklamasında Deneme 1'deki 80 çıkmış sorunun işlendiği belirtiliyor; kalan 40 soru ve kesin kitapçık/kaynak teyidi bekleniyor)* | Her soruda cümle analizi (`an`), adımlar (`st`), şık analizi (`w`) ve özet (`k`) var. |
| — | `js/data/V.js` (Kelime & Kalıplar) | 95 kayıt | **Kullanıcıdan teyit bekleniyor** | Bağlaç/rabıt, harf-i cerli fiil, akademik kelime ve kalıp ifadeler. |
| — | `js/data/KW.js` (Sık kelime ve fiiller) | 367 kelime + 214 fiil | Enes Özdemir, *Arapça YDS (2018–2025) – ÖSYM'nin En Çok Kullandığı Kelime, Fiil, Edat ve Bağlaçlar* (`index.html` Kalıp Avcısı bölümünde kayıtlı) | Kullanıcıdan `KAYNAKLAR.md` teyidi bekleniyor. 2022–2025 sayıları kaynak notuna göre OCR kaynaklı yaklaşıktır. |
| — | `js/data/KD.js` (Fiil+harf-i cer, edat, bağlaç sıklıkları) | 93 fiil + 95 edat + 42 bağlaç | Enes Özdemir, *Arapça YDS (2018–2025) – ÖSYM'nin En Çok Kullandığı Kelime, Fiil, Edat ve Bağlaçlar* (`index.html` Kalıp Avcısı bölümünde kayıtlı) | Kullanıcıdan `KAYNAKLAR.md` teyidi bekleniyor. |
| — | `js/data/G.js` (Dil bilgisi konuları) | 13 konu | **Kullanıcıdan teyit bekleniyor** | Kural, örnek ve sınav ipuçları. |
| — | `js/data/S.js` (Soru tipi stratejileri) | 10 bölüm | **Kullanıcıdan teyit bekleniyor** | YDS kitapçık sırasına (1–80) göre çözüm stratejileri. |
| — | `js/data/R.js` (`r1`–`r12` Okuma ve Haber üslubu) | 12 parça, 48 soru (A2–C1) | **Kullanıcıdan teyit bekleniyor** *(arayüzde "Özgün, YDS tarzı / haber üslubunda özgün metin" olarak geçiyor)* | Cümle çevirileri (`tr`) doğrulama betiğiyle tam eşleşiyor. |
| 2026-12-12 | `js/data/R.js` (`r13`–`r18` "Modern metin") | 6 parça (C1, tam harekeli) | Özgün, yapay zekâ destekli hazırlandı; konu fikri için bir PDF örnek alındı, metin alınmadı | Yayından önce Arapça gözle okundu. |
