# Soru Bankası Kalite Taraması ve Sorun Raporu (`Q.js`, `B.js`, `R.js`)

Bu rapor `node scripts/check-questions.js` otomatik taraması ve `Q.js` boyunca her 30 soruda 1 alınan 30 soruluk elle Arapça inceleme örneklemi sonucunda üretilmiştir (Görev 15 ve Görev 19).

> **Önemli:** Değişmez kurallar gereği mevcut hiçbir soru silinmemiş, sırası değiştirilmemiş ve soru metnine dokunulmamıştır. Aşağıdaki bulgular için düzeltme/işaretleme onayın beklenmektedir.

---

## 1. Kritik Sorunlar (`Q.js`)

### 1.1. Parçada karşılığı olmayan Cloze boşluk numaraları (18 soru)
Bu cloze soruları, bağlı oldukları `PAS[pi]` parçasında yer almayan boşluk numaralarını soruyor:
- **`q526`–`q532`** (`(11)`–`(17)`): `pi: 26` parçasına bağlı; ancak `PAS[26]` metni `(18)` boşluğundan başlıyor (`"إن النصيحة (18) ---- الأخطاء..."`). `(11)`–`(17)` boşluklarını içeren parça eksik.
- **`q564`–`q573`** (`(49)`–`(58)`): `pi: 31` parçasına bağlı; ancak `PAS[31]` metni `(46)`–`(48)` aralığında bitiyor. `(49)`–`(58)` boşlukları metinde yok.
- **`q585`** (`(70)`): `pi: 33` parçasına bağlı; `(70)` boşluğu metinde yok.

### 1.2. Soru köküne karışmış kitap bölüm girişi / OCR metni (5 soru)
Kitap başındaki çözüm yönergeleri ("1. ... 2. ... ÇÖZÜMLÜ ÖRNEKLER / ÖRNEK ÇÖZÜMLER") doğrudan soru köküne (`s`) karışmış:
- **`q415`** (`kelime`): *"Önce cümle okunarak, genel anlamı kestirilmelidir... ÇÖZÜMLÜ ÖRNEKLER 1. اشتريت من السوق أمس هاتفًا ---- ."*
- **`q611`** (`tamam`): *"Verilen cümle yapı yönünden incelenmelidir... ÇÖZÜMLÜ ÖRNEKLER 1. أضرب العمال عن العمل ."* (Ayrıca **`q665`** ile kopya!)
- **`q692`** (`ceviri`): *"Verilen cümlenin ne tür bir cümle olduğu tesbit edilmelidir... ÇÖZÜMLÜ ÖRNEKLER 1. اضطرت تونس..."* (Ayrıca **`q722`** ile kopya!)
- **`q743`** (`ceviri`): *"Verilen Türkçe cümlenin yüklem, özne ve diğer ögelerinin altı çizilmelidir... ÖRNEK ÇÖZÜMLER 1. O hasta olduğu müddetçe gülümseyemem."* (Ayrıca **`q751`** ile kopya!)
- **`q794`** (`paragraf`): *"Paragraf bir kez okunarak, ne hakkında olduğu belirlenmelidir... ÖRNEK..."* (Ayrıca **`q800`** ile kopya!)

### 1.3. Aynı soru içinde birebir tekrarlanan şıklar (2 soru)
- **`q520`** (`cloze`, `(5)`): `['الملقى', 'لاقية', 'اللاقية', 'الملقاة', 'اللاقية']` → **`اللاقية`** şıkkı iki kez (C ve E) yer alıyor.
- **`q531`** (`cloze`, `(16)`): `['عنها', 'منها', 'عنه', 'عنها', 'فيه']` → **`عنها`** şıkkı iki kez (A ve D) yer alıyor.

*(Not: `q4`, `q7`, `q8` sorularındaki `جميلٌ/جميلًا/جميلٍ`, `ألَّفَ/أُلِّفَ`, `مساجدٍ/مساجدَ/مساجدُ` şıkları bilinçli i'râb/hareke farkı sorusudur; hata değildir.)*

### 1.4. Soru kökünde kalmış editör işaretlemeleri (2 soru)
- **`q881`** (`durum`): `...بخزف صيني لك فكسر [?: فكسره.] هم آسفون جميعا...` (Ayrıca **`q866`** ile aynı soru!)
- **`q882`** (`durum`): `[?: جميلة]` ve `[?: الصورة]` editör notları soru metninde kalmış.

---

## 2. Gerçek Kopyalar ve Tekrarlayan Gövde Metinleri (Görev 15)

### 2.1. Gerçek kopya soru çiftleri (6 çift — silinmedi, raporlandı)
Aynı 5 şıkka ve aynı soru metnine sahip çiftler (çoğunlukla ilkinde açıklamalı örnek çözüm + kitap yönergesi var, ikincisinde temiz metin var):
1. **`q611` ↔ `q665`** (`tamam`, `a=1`): `أضرب العمال عن العمل`
2. **`q692` ↔ `q722`** (`ceviri`, `a=2`): `اضطرت تونس نتيجة الجفاف...`
3. **`q743` ↔ `q751`** (`ceviri`, `a=2`): *"O hasta olduğu müddetçe gülümseyemem."*
4. **`q794` ↔ `q800`** (`paragraf`): `ما شعرت بالعبقرية...`
5. **`q795` ↔ `q801`** (`paragraf`): `إنما الابتكار الأدبي والفني...` (`q795`'te `فتسكب`, `q801`'de `فتكسب` küçük imlâ farkı var)
6. **`q866` ↔ `q881`** (`durum`, `a=3`): `اصطدم طفل صديقك بخزف صيني...`

*(Not: `q559`↔`q568`, `q597`↔`q606`, `q603`↔`q605` cloze çiftleri aynı 5 şık havuzunu kullansa da farklı boşluklara ve farklı cevaplara sahip ayrı sorulardır.)*

### 2.2. Görev 15'te belirtilen 18 tekrarlayan gövde metni grubu (kopya DEĞİL)
`Q.js`'te gövde metni (`s`) aynı görünen 18 grubun tamamı incelendi; bunların **hiçbiri kopya soru değildir**:
- **Gruplar 1–10 (50 soru):** Cloze boşluk numaraları `(16)`–`(25)` (`pi: 0, 1, 7, 8, 14, 15, 21, 22, 26, 27`). Her biri farklı parçanın ilgili boşluğunu sorar.
- **Gruplar 11–18 (24 soru):** Okuma parçalarının ortak soru kökleri (`نفهم من النص أعلاه ........`, `يتناول النص أعلاه ........`, `حسب النص أعلاه ........`, `يشير النص أعلاه إلى ........`, `نفهم من النص ........`, `تدل القطعة أعلاه على ........`, `ندرك أن العولمة ........`, `نفهم من النص ..............`). Aynı parçada iki kez geçenler bile (`q317`/`q319`, `q321`/`q324`, `q361`/`q363`) tamamen farklı şıklar ve farklı cevaplar sorar.

---

## 3. Biçim ve Karakter Uyarıları

- **Farsça `ی` (U+06CC) karakteri (3 soru):** `q550`, `q553`, `q557` sorularında `سوى` kelimesi Arapça elif-i maksûre (`ى`) yerine Farsça `ی` ile (`سوی`) yazılmış.
- **Eksik `stemTr: true` etiketi (51 soru):** `q743`–`q793` Türkçe→Arapça çeviri sorularının tamamında `stemTr` eksik; bu yüzden Türkçe soru kökleri ekranda sağdan sola (RTL) ve Arapça fontla görünüyor. *(Not: Yalnızca `stemTr: true` alanı eklemek mevcut metni bozmaz; kullanıcı onayıyla hemen düzeltilebilir.)*
- **Eksik `tr: true` etiketi (53 soru):** `q27`, `q29` ve `q692`–`q742` Arapça→Türkçe çeviri sorularında `tr: true` eksik; Türkçe şıklar RTL ve Arapça fontla görünüyor.
- **Boşluk işareti (`----`) eksik 4 cümle tamamlama sorusu:** `q612`, `q613`, `q614`, `q615` (`tamam`) sorularında boşluğun başa mı sona mı geleceğini gösteren `----` işareti yok.

---

## 4. Elle Okunan Örneklem Sonucu (30 soru: `q0`, `q30`, `q60`, …, `q870`)

Betikten geçen sorular arasından her 30 soruda 1 seçilen 30 soru Arapça imlâ, gramer, anlam ve cevap anahtarı yönünden elle okundu:
- **26 soru** dil, anlam ve cevap anahtarı açısından tutarlı.
- **Tespit edilen 4 ince nokta:**
  1. **`q210`:** Kategori `diyalog` etiketli, ancak metin bir *duruma uygun ifade* (`durum`) sorusudur (`ترى أن صديقك ... فتريد أن تنبهه ... وتقول:`).
  2. **`q240`:** `الباحث العلمي ينبغي له من أن ........` — `ينبغي له أن` yerine fazladan `من` harf-i ceri kullanılmış.
  3. **`q600` (C şıkkı):** `تحام` kelimesi muhtemelen `التحام` / `تلاحم` / `زحام` kelimesinin OCR bozulması.
  4. **`q690` (E şıkkı) ve `q870` (B şıkkı):** Küçük yazım hataları (`الأمم المتحد` → `الأمم المتحدة`; `لوسمحت` → `لو سمحت`).
  5. **`q750` (B şıkkı, doğru cevap):** `من أحد أسباب` ifadesi üslup olarak zayıf (`من أسباب` veya `أحد أسباب` daha fasih), ancak soru kitabı orijinaline sadık kalınarak değiştirilmedi.

---

## 5. `B.js` (120 soru) ve `R.js` (18 parça) Kontrol Sonucu

- **`B.js`:** 120 sorunun tamamı 5 şıklı, geçerli cevap indeksli, tekrarlayan şıksız ve Farsça karakter/bozuk karakter içermiyor (**0 kritik sorun**).
- **`R.js`:** 18 parçanın tamamında (`r1`–`r18`) cümle bölme kuralı (`/(?<=[^.][.؟!])\s+/`) ile `tr` dizisi uzunluğu **birebir eşleşiyor** (`0` uyumsuzluk), 48 okuma sorusunun tamamı geçerli.

---

## 6. Tüm Banka Okumasında Tespit Edilen Ek Cevap Anahtarı ve Cloze Kaymaları (`lv-belirsiz.md` ile uyumlu)

883 sorunun tamamı Görev 1 & Görev 2 sırasında tek tek okunduğunda aşağıdaki ek kaynak sorunları tespit edilmiş, mevcut sorulara dokunulmadan `lv-belirsiz.md` listesine işlenmiş ve ilgili açıklamalarda şeffafça belirtilmiştir:
- **Cloze parça/numara/anahtar kaymaları:** `q516`–`q518`, `q524`, `q533`–`q541`, `q543`, `q545`–`q549`, `q554`–`q560`, `q574`–`q592`, `q594`–`q610` (toplam ~60 cloze sorusunda parça kesilmesi, boşluk numarası kayması veya şık-anahtar uyumsuzluğu; ayrıntılar `lv-belirsiz.md` tablosunda).
- **Çeviri/Kelime anahtar şüpheleri:** `q443` (`إذا` vs `إذْ`), `q481` (kökte 2 boşluk, şıklarda tek kelime), `q697`, `q701`, `q702`.
- **Paragraf cevap anahtarı çelişkileri (11 soru):** `q799`, `q800` (`q794` tekrarı), `q801` (`q795` tekrarı), `q802`, `q812`, `q813`, `q815`, `q816`, `q817`, `q821`, `q822` ve yapısal pürüzlü `q837`.
- **Ek mükerrer soru:** `q873` ↔ `q882`.

---

## 7. Onay Bekleyen Düzeltme Önerileri

1. `q743`–`q793` için `stemTr: true` ve `q27`, `q29`, `q692`–`q742` için `tr: true` **sadece görüntüleme bayrağı** eklenmesine onay veriyor musun? *(Soru metni ve kimliği değişmez, Türkçe metinler düzgün soldan sağa görünür.)*
2. Kitap yönergesi karışmış 5 soru (`q415`, `q611`, `q692`, `q743`, `q794`), editör notlu 2 soru (`q881`, `q882`), tekrarlayan şıklı 2 soru (`q520`, `q531`) ve Farsça `ی` içeren 3 soru (`q550`, `q553`, `q557`) nasıl düzeltilsin?
3. Parçası eksik 18 cloze sorusu (`q526`–`q532`, `q564`–`q573`, `q585`) için elinde orijinal cloze parçaları var mı, yoksa bu 18 soruyu pasif/gizli (`hidden: true`) bayrağıyla sırayı bozmadan devre dışı mı bırakalım?
4. 6 kopya soru çiftinde (`q611/q665`, `q692/q722`, `q743/q751`, `q794/q800`, `q795/q801`, `q866/q881`) sırayı bozmadan birini `hidden: true` yapalım mı?

---

## 8. Güncelleme (21 Aralık 2026) — Tamamlanan Düzeltmeler

- Daha önce uygulananlar doğrulandı: `hidden: true` (eksik cloze ve kopyalar dahil 25 soru), `stemTr: true` (`q743`–`q793`), `tr: true` (`q27`, `q29`, `q692`–`q742`), Farsça `ی` ve yinelenen şıklar temiz durumda.
- **185 sorudaki** mükerrer `"Doğru cevap: Doğru cevap"` ön eki `w[a]` alanından kaldırıldı.
- **Boşluk işareti (`----`) eksik 5 `tamam` sorusu** (`q611`–`q615`) uygun boşluk işaretiyle güncellendi.
- **Yanlış sınıflandırılan 2 soru** (`q81`, `q210`) `diyalog` → `durum` olarak taşındı.
- **3 Arapça yazım/gramer düzeltmesi:** `q240` (`ينبغي له من أن` → `ينبغي له أن`), `q690` (`الأمم المتحد` → `الأمم المتحدة`), `q870` (`لوسمحت` → `لو سمحت`).
- **3 nahiv inceliği (`ACIKLAMA-KONTROL.md`):** `q7.st[1]` (`zaman ifadesi`), `q27.st[1]` (`mef'ûlun bih gayr-i sarîh (câr-mecrûr tümleci)`), `q60.st[1]` (`hâl cümlesidir`).
- **`PAS[35]` tutarlılık güncellemesi:** `q600`, `q601` ve `q602` açıklamaları, `(84)`–`(87)` boşluklarının `PAS[35]` içinde mevcut olduğu güncel duruma göre yenilendi (kaynak cevap anahtarı `a` değiştirilmedi).
- **`scripts/check-questions.js` güçlendirildi:** `persian_ye`, `dup_dogru_prefix` ve `tamam_no_blank` kontrolleri kritik seviyeye alındı; herhangi bir kritik sorun olduğunda çıkış kodu `1` döner.

