# Aibic YDS Arapça

YDS ve YÖKDİL Arapça çalışma kütüphanesi.

Arapça YDS ve YÖKDİL sınavlarına hazırlanmak için tek sayfalık, ücretsiz bir çalışma aracı. Kurulum yok; tarayıcıda açılır, telefonda da çalışır. İlerlemen (bildiklerin, yanlışların, deneme sonuçların) varsayılan olarak yalnızca kendi tarayıcında saklanır. İsteğe bağlı hesap açarsan cihazlar arasında eşleşir (kurulum: `supabase/KURULUM.md`).

**Canlı sürüm:** https://tumerkancimen.github.io/yds-yokdil-arapca/

## Neler var?

- **Sınav:** YDS Arapça formatı (80 soru, 180 dk, bölümler ve süre dağılımı) ve geri sayım. YDS ve YÖKDİL için ayrı tarih girilebilir.
- **Kelime:** Sık çıkan kelimeler, kartlar, "biliyorum" işareti.
- **Dil bilgisi:** Sınavda sorulan konuların kısa özetleri.
- **Stratejiler:** Soru tiplerine göre çözüm yöntemleri.
- **Kalıp Avcısı:** ÖSYM'nin 2018–2025 arasındaki 15 Arapça YDS sınavından sayılmış sıklık verilerine dayanır.
  - 93 fiil + harf-i cer kalıbı
  - Fiil → harf-i cer ve bağlaç → anlam refleks oyunları
  - 95 edat ve 42 bağlacın "şıkta kaç kez çıktığı" tablosu
  - En sık geçen 367 kelime ve 214 fiil (kart + oyun)
- **Soru bankası:** A1–C1 seviyeli sorular; her sorunun "bu şık neden doğru?" açıklaması var.
- **Alıştırma ve oyunlar:** Eşleştirme, doğru/yanlış, adam asmaca, cümle sıralama.
- **Yanlış defteri ve takip:** Yanlışların toplanır; deneme sonuçların ve çalışma planın kaydedilir.

## Kalıp Avcısı nasıl kullanılmalı?

Bu bölüm ilk eleme içindir: kalıbı tanı, adayı bul, sonra cümleye bir kez bakıp doğrula. Sınavda bazı fiiller birden fazla harf-i cerle gelir (ör. أثر على/في, سمح لـ/بـ), bu yüzden "fiili gör, cevabı işaretle" yöntemi her zaman tutmaz. Böyle fiiller "çift kalıplı" olarak işaretlidir.

## Veri kaynakları ve sınırlar

- Sıklık verileri, Enes Özdemir'in hazırladığı "Arapça YDS (2018–2025) – ÖSYM'nin En Çok Kullandığı Kelime, Fiil, Edat ve Bağlaçlar" dosyasından alınmıştır. Dosyanın kendi notuna göre 2022–2025 sınavları taranmış görüntü olduğundan OCR ile okunmuştur; sayılar yaklaşık değerlerdir.
- Soru bankasındaki sorular orijinal, YDS tarzında hazırlanmış örneklerdir; ÖSYM sorusu değildir.
- Resmî sınav bilgisi ve çıkmış sorular için ÖSYM'nin sayfalarına bakın.
- Bu proje ÖSYM veya YÖK ile bağlantılı değildir.

## Seviye yolu ve günlük çalışma

- **Seviye yolu:** Soru bankası A1'den C1'e ilerler. Bir seviyede soruların %60'ı doğru çözülünce sıradaki seviye açılır (eşik `js/app.js` içinde `PATH_PASS`). İstersen kilitli seviyeyi elle açabilirsin.
- **Bugün kartı:** Günlük soru hedefi (10/20/30/50), aralıklı tekrar (yanlış sorular 1-2-4-7-15-30 gün arayla geri gelir) ve zayıf konu uyarısı.

## Dosya yapısı

- `index.html`: sayfa iskeleti
- `css/`: `style.css` (ana tasarım), `cila.css` (sonradan eklenen cilalar)
- `js/app.js`: uygulama mantığı
- `js/data/`: veri dosyaları (`Q.js` çıkmış sorular, `B.js` soru bankası, `KW.js`/`KD.js` kalıp verileri, `V.js` kelimeler, `PAS.js` paragraf verisi, `G.js`, `S.js`). Yeni soru eklemek için ilgili dosyaya ekleme yapman yeterli.
- `sw.js`: çevrimdışı önbellek. Dosya eklersen `SHELL_FILES` listesine ekle ve `CACHE_VERSION`'ı artır.

## Kullanım

Canlı adreste doğrudan açılır. Dosyalar ayrı olduğu için yerelde çalıştırmak istersen küçük bir sunucu gerekir (`python3 -m http.server`).
