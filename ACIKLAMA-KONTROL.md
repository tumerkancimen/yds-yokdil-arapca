# Arapça Kalite Kapısı — Açıklama ve Adım Adım Çözüm Denetim Raporu

- **Denetim Tarihi:** 12 Aralık 2026
- **Denetlenen Örneklem:** `qa_sample_q.json` — Toplam **30 soru** (22 yeni üretilen açıklama örneklemi + 8 `dilb`/`ceviri` adım adım çözüm `gen_st` örneklemi)
- **Denetim Ölçütleri:**
  1. Doğru şık harfi ve gerekçenin kaynak `a` indeksiyle tutarlılığı (bozuk kaynak anahtarlarında şeffaflık)
  2. Arapça imlâ, hareke ve nahiv/sarf/i'râb terminolojisi doğruluğu
  3. Türkçe anlam karşılığının doğruluğu ve sadeliği
  4. `gen_lv`, `gen_t` ve `gen_st` adımlarının isabetliliği

---

## Genel Özet

| Durum | Adet | Oran | Soru ID'leri (`i`) |
| --- | :---: | :---: | --- |
| **GEÇER (Kusursuz)** | 18 | %60,0 | `460`, `480`, `520`, `560`, `580`, `625`, `645`, `665`, `685`, `755`, `775`, `820`, `840`, `865`, `4`, `8`, `125`, `190` |
| **GEÇER (Küçük İncelik Notu)** | 5 | %16,7 | `420`, `710`, `7`, `27`, `60` |
| **DÜZELTME ÖNERİLİR** | 5 | %16,7 | `440`, `540`, `730`, `800`, `255` |
| **HATA (Kesin Düzeltme Şart)** | 2 | %6,7 | `500`, `600` |
| **TOPLAM** | **30** | **%100** | — |

### Genel Değerlendirme
- **Güçlü yönler:** Harekeleme, deyim tespiti (`وَضَعَتِ الحَرْبُ أَوْزَارَهَا`, `إلى حد ما`, `مُنْذُ اللَّحْظَةِ الأُولَى`), dil seviyesi (`gen_lv`) ve konu etiketlemesi (`gen_t`) yüksek isabetlidir. Kaynak veri setindeki bozuk/eksik cloze ve hatalı cevap anahtarlarının tamamı (`540`, `560`, `580`, `600`, `800`) `ambiguous: true` ile başarıyla yakalanmıştır.
- **Düzeltilmesi gereken başlıca noktalar:**
  - **2 kesin hata:** `i: 500` (`gen_st[1]`'de *muzâfun ileyh* yerine *muzâf* yazılması) ve `i: 600` (pasajın `(84)`'te değil `(83)`'te kesilmesi).
  - **5 düzeltme önerisi:** `i: 440` (el-takılı `المنع`'ye "muzâf olur" denmesi), `i: 540` (bozuk pasajda "doğru vermektedir" ifadesi + `cerini/cerrini` imlâsı), `i: 730` (`gen_st[2]`'de E şıkkına hatalı genelleme), `i: 800` (`gen_e` içine kaynak anahtar D uyarısının eklenmesi), `i: 255` (`gen_st[2]`'de D şıkkının eleme gerekçesi ve `gen_st[3]`'te "olumsuz ana yargı" ifadesi).

---

## Soru Bazlı Denetim Tablosu

| # | `i` | Kat. (`c`) | `a` (Şık) | `gen_lv` / `gen_t` | Durum | Bulgu ve Notlar |
| :-: | :-: | --- | :-: | --- | --- | --- |
| 1 | `420` | `kelime` | 2 (C) | `B2` / — | **GEÇER (Not)** | Tutarlı, imlâ ve nahiv (`ريثما` + muzâri; `لما` zaman zarfı + mâzî) doğru. Türkçe çeviride özne belirsizliğini önlemek için *"sonra (eşi) kahveyi hazırlayıncaya kadar"* veya *"kahve hazırlanıncaya kadar"* daha net olur. |
| 2 | `440` | `kelime` | 1 (B) | `B1` / — | **DÜZELTME ÖNERİLİR** | `a=1` (B) doğru. Ancak `الحَدُّ مِنْ` için *"yerleşik tamlama"* yerine *"yerleşik kalıp ifade"* denmeli; ayrıca el-takılı `المنع` muzâf olamaz (*"el-takısız biçimde doğrudan muzâf olarak ('مَنْعِ تلوثِ البيئة')"* olmalı). |
| 3 | `460` | `kelime` | 4 (E) | `C1` / — | **GEÇER** | `وَضَعَتِ الحَرْبُ أَوْزَارَهَا` hareke (`وَضَعَتِ` iltikâ-i sâkineyn kesrası) ve `لَمْ تَضَعْ` cezm açıklaması kusursuz. |
| 4 | `480` | `kelime` | 3 (D) | `B1` / — | **GEÇER** | `مُنْذُ اللَّحْظَةِ الأُولَى` marife-müennes sıfat uyumu ve hareke kusursuz. |
| 5 | `500` | `kelime` | 1 (B) | `B2` / `العدد والمعدود` | **HATA** | **Ciddi i'râb terimi hatası:** `gen_st[1]`'de `نهاية / بداية` kelimelerine *"muzaf olan sayılar"* denmiş; oysa `المئة` **muzâf değil, muzâfun ileyh**tir (`نهايةُ المئةِ`). Ayrıca E'deki `مئتان` hem tesniye hem merfûdur. `gen_t` olarak `النعت والمنعوت` daha isabetlidir. |
| 6 | `520` | `cloze` | 3 (D) | `B2` / — | **GEÇER** | `المُلْقَاةُ` (ism-i mef'ûl, marife, müennes) harekesi ve `لاقية / اللاقية` (ism-i fâil) ayrımı doğru; kaynakta C ve E'nin tekrar ettiği de doğru yönetilmiş. |
| 7 | `540` | `cloze` | 3 (D)* | `B2` / — | **DÜZELTME ÖNERİLİR** | Bozuk kaynak metni (`تقترب (25) ---- ه`) `ambiguous: true` ile doğru yakalanmış. Ancak `gen_e`'de *"cevap anahtarı D (عن) harf-i cerini doğru vermektedir"* yerine *"cevap anahtarında D (عن) harf-i cerri işaretlidir"* denmeli (`تقترب` normalde `من` alır); `cerini` → `cerrini` (şeddeli `جرّ`). |
| 8 | `560` | `cloze` | 3 (D)* | `B2` / — | **GEÇER** | Kaynak metin kesikliği ve `غالبا` / `خصوصا` belirsizliği şeffafça açıklanmış; `ambiguous: true` yerinde. |
| 9 | `580` | `cloze` | 1 (B)* | `B1` / — | **GEÇER** | Bozuk kaynak anahtarı (B: `سد`) ile gerçek kalıp (A: `إلى حد ما`) `gen_e` içinde son derece şeffaf ve doğru açıklanmış. |
| 10 | `600` | `cloze` | 1 (B)* | `B2` / — | **HATA** | **Olgusal hata:** Hem `gen_e` hem `ambReason` pasajın **"(84) numaralı boşlukta"** kesildiğini söylüyor; oysa kaynak pasaj `(83) ---- في ذلك شخصية الفرد` ile bitiyor, `(84)` metinde hiç geçmiyor. Ayrıca `تحام` için `تَحَامٍ` (kaçınma) veya yazım hatasıyla `التحام` (kaynaşma) belirtilmesi daha doğru olur. |
| 11 | `625` | `tamam` | 3 (D) | `B2` / — | **GEÇER** | `ندرجها`'daki `-ها` zamirinin `شخصية`'ye dönüşü ve şık elemeleri kusursuz. |
| 12 | `645` | `tamam` | 0 (A) | `C1` / — | **GEÇER** | `الخدعة الكبرى` için fasıl zamiri `هي` tespiti ve anlam/düşünce karşıtlığı açıklaması kusursuz. |
| 13 | `665` | `tamam` | 1 (B) | `B1` / — | **GEÇER** | `رواتبهم الزهيدة` karşılığı ve D şıkkındaki mâzî-gelecek zaman uyumsuzluğu tespiti çok iyi. |
| 14 | `685` | `tamam` | 1 (B) | `B1` / — | **GEÇER** | Anlam bütünlüğü ve şık elemeleri tam isabetli. |
| 15 | `710` | `ceviri` | 0 (A) | `B2` / — | **GEÇER (Not)** | Çeviri gerekçesi ve adımlar doğru. Küçük incelik: `gen_st[1]`'de `«لعبت دورا مهما» fiilinin` yerine `«لعبت دورا مهما» yüklemindeki «لعبت» fiilinin` denmesi daha hassastır. |
| 16 | `730` | `ceviri` | 3 (D) | `B1` / `المبنيّ للمجهول` | **DÜZELTME ÖNERİLİR** | `gen_e` ve `gen_t` kusursuz. Ancak `gen_st[2]`'de *"«المتبادلة» (karşılıklı) sıfatını değiştiren A, B, C ve E"* denmiş; oysa **E şıkkı** *"karşılıklı menfaatlerdir"* diyerek `المتبادلة`'yı doğru koruyor (`gen_e`'de bu ayrım doğru yapılmış, `gen_st[2]` ile tutarlı hâle getirilmeli). |
| 17 | `755` | `ceviri` | 0 (A) | `B1` / — | **GEÇER** | `لا يستطيع أحد أن يجزم` ve tüm çeldiricilerin analizi eksiksiz ve doğru. |
| 18 | `775` | `ceviri` | 3 (D) | `B1` / `المبنيّ للمجهول` | **GEÇER** | `تعتبر`, `أكبر دولة`, `قياسا بعدد السكان` eşleştirmeleri ve edilgen konu etiketi kusursuz. |
| 19 | `800` | `paragraf` | 3 (D)* | `B2` / — | **DÜZELTME ÖNERİLİR** | Paragraf analizi (doğru cevap C) ve `ambReason` doğru; ancak `gen_e` içinde kaynak anahtarın **D** olarak kayıtlı olduğu açıkça belirtilmemiş. Arayüzde D işaretli görünebileceği için `i: 580` gibi `gen_e` başına şeffaflık notu eklenmeli. |
| 20 | `820` | `paragraf` | 4 (E) | `C1` / — | **GEÇER** | `عليها` zamirinin `مشروعات التنمية`'ye dönüşü ve çeldirici açıklamaları kusursuz. |
| 21 | `840` | `paragraf` | 0 (A) | `C1` / — | **GEÇER** | Akış ve `مما يترتب عليه` neden-sonuç bağı açıklaması kusursuz. |
| 22 | `865` | `durum` | 2 (C) | `B1` / — | **GEÇER** | `راغب عنه` ve `توا` (hemen) bağlamı ile şık elemeleri tam isabetli. |
| 23 | `4` | `dilb` | 1 (B) | `A1` / `كان وأخواتها` | **GEÇER** | Nakıs fiil, ref/nasb, masdar ve ism-i tafdîl terimleri ile harekeler kusursuz. |
| 24 | `7` | `dilb` | 1 (B) | `B1` / `المبنيّ للمجهول` | **GEÇER (Not)** | Nâib-i fâil ve meçhul mâzî açıklaması doğru. Küçük incelik: `gen_st[1]`'de `في القرن الرابع` teknik olarak zarf değil câr-mecrûr olduğundan *"zaman ifadesi"* demek daha hassastır. |
| 25 | `8` | `dilb` | 1 (B) | `B2` / `الممنوع من الصرف` | **GEÇER** | Münteha'l-cümû' (`مفاعل`) ve cer alameti olarak fetha kuralı (el-takısız ve muzâf olmama şartıyla) eksiksiz ve doğru. |
| 26 | `27` | `ceviri` | 1 (B) | `B1` / — | **GEÇER (Not)** | Çeviri adımları çok açık ve doğru. Küçük incelik: `gen_st[1]`'de `في القدرةِ على التّركيزِ` teknik olarak sarîh mef'ûl değil, *mef'ûlun bih gayr-i sarîh (câr-mecrûr tümleci)*dir. |
| 27 | `60` | `ceviri` | 0 (A) | `C1` / — | **GEÇER (Not)** | Çeviri ve şık elemeleri doğru. Küçük nahiv inceliği: `gen_st[1]`'de marife olan `ابن رشد`'den sonra gelen `وهو آخر الفلاسفة...` cümlesi Arapça nahivde sıfat değil **hâl cümlesi**dir (*"hâl cümlesi (Türkçeye sıfat-fiil olarak çevrilir)"* daha doğru olur). |
| 28 | `125` | `ceviri` | 1 (B) | `B2` / — | **GEÇER** | Yüklem (`تخطط`), zaman ifadesi (`في غضون عامين`) ve şık elemeleri kusursuz. |
| 29 | `190` | `ceviri` | 2 (C) | `B1` / — | **GEÇER** | Kalıp (`لحسن حظ البشرية`) ve fiil (`انقرضت`) eşleştirmesi yalın ve doğru. |
| 30 | `255` | `ceviri` | 2 (C) | `B2` / — | **DÜZELTME ÖNERİLİR** | `existing_e`'deki "özne" hatasını "nesne cümlesi" diye düzeltmesi çok iyi; ancak `gen_st[2]`'de *"varsayım veya sebep ekleyen B ve D"* ifadesi hatalıdır (sebep ekleyen D değil E'dir; D özneyi "maliyetlerdeki artış" yapıp "dikkate alarak" ögesini yanlış yere bağlar ve olumlu fiil kullanır). Ayrıca `gen_st[3]`'te *"olumsuz ana yargıyı"* yerine *"olumsuz yan cümleyi"* denmelidir. |

*\* İşaretli satırlarda kaynak veri seti anahtarı veya metni bozuktur (`ambiguous: true`).*

---

## Düzeltme Önerileri (Birebir Metin)

### 1. `i: 500` — HATA (`gen_st[1]` ve isteğe bağlı `gen_t`)
- **Mevcut `gen_st[1]`:**
  > Sıfat-mevsuf uyumu gereği, önceki "نهاية / بداية" kelimelerine muzaf olan sayıların da marife (المئة) olması gerektiğini belirle.
- **Düzeltilmiş `gen_st[1]`:**
  > Sıfat-mevsuf uyumu gereği, önceki "نهاية / بداية" kelimelerine muzâfun ileyh olan sayıların da marife ve mecrûr (المئة) olması gerektiğini belirle.
- **Ek not (`gen_t`):** `العدد والمعدود` yerine `النعت والمنعوت` (veya `الصفة والموصوف`) tercih edilebilir.

### 2. `i: 600` — HATA (`gen_e` ve `ambReason`)
- **Düzeltilmiş `gen_e`:**
  > Kaynak anahtarda B şıkkı (فجوة) işaretlidir; ancak cloze parçası (83) numaralı boşluğun yer aldığı cümlede kesildiği için (84) ve (85) numaralı boşlukların geçtiği metin kaynakta eksiktir. 'فجوة' (uçurum, boşluk, açıklık; örn. 'فجوة بين الأجيال' veya 'فجوة اقتصادية') modern akademik Arapçada iki grup veya düzey arasındaki mesafeyi anlatan yaygın bir isimdir; A (واسطة: aracı/vasıta), C (تحام: 'تَحَامٍ' kaçınma veya yazım hatasıyla 'التحام' kaynaşma), D (عزل: tecrit) ve E (فرقة: ayrılık/bölük) farklı anlamlara sahiptir.
- **Düzeltilmiş `ambReason`:**
  > Cloze parçası (83) numaralı boşluğun geçtiği cümlede sona ermektedir; (84) ve (85) numaralı boşlukların yer aldığı metin kaynakta eksiktir.

### 3. `i: 440` — DÜZELTME ÖNERİLİR (`gen_e`)
- **Düzeltilmiş `gen_e`:**
  > Boşluktan sonraki 'من' harf-i cerriyle birlikte '-i sınırlandırmak, azaltmak' anlamını veren yerleşik kalıp ifade B şıkkındaki 'الحَدُّ مِنْ' ifadesidir ('çevre kirliliğini sınırlandırma gerekliliği'). C ('السيطرة': kontrol altına alma) 'على' harf-i cerri ister; D ('المنع': engelleme) ise geçişli bir mastar olup 'من' ile değil, el-takısız biçimde doğrudan muzâf olarak ('مَنْعِ تلوثِ البيئة') kullanılır; A ('القرابة': yakınlık) ve E ('البعد': uzaklık, 'عن' ile) bağlama uymaz.

### 4. `i: 540` — DÜZELTME ÖNERİLİR (`gen_e`)
- **Düzeltilmiş `gen_e`:**
  > Kaynak cevap anahtarında D (عن) şıkkı işaretlidir. Parçada "تقترب (25) ---- ه" biçiminde metin kayması bulunmaktadır ('تقترب' fiili normalde 'من' harf-i cerriyle kullanılır); anahtardaki 'عن' harf-i cerri bir önceki 'تختلف' veya kaymış başka bir fiile ait görünmektedir. A (من), B (إلى), C (في) ve E (بـ) mevcut cevap anahtarına göre elenmiştir.

### 5. `i: 730` — DÜZELTME ÖNERİLİR (`gen_st[2]`)
- **Düzeltilmiş `gen_st[2]`:**
  > Edilgen «تبنى» fiilini atlayıp farklı yüklemler kuran A, B, C ve E şıklarını (A, B ve C'de ayrıca «المتبادلة» 'karşılıklı' yerine 'ortak' denmesini) eleyin.

### 6. `i: 800` — DÜZELTME ÖNERİLİR (`gen_e`)
- **Düzeltilmiş `gen_e`:**
  > Kaynak veri setinde D şıkkı işaretli olmakla birlikte, paragraf akışına göre doğru cevap C şıkkıdır; yazar çalışkan ve işine tutkuyla bağlı biri olduğunu söyledikten sonra, işinden şan ve para gelse de fakirlik gelse de onu sevdiğini belirtmektedir ki bunu özetleyen ifade 'فأنا أحب العمل أكثر من حبي لثمرته' (işi meyvesinden daha çok seviyorum) cümlesidir. A, B ve D şıkları çalışmayı getirisine ve faydasına bağlayarak sonraki açıklama cümlesiyle doğrudan çelişir. E şıkkı ise metnin başında reddedilen 'dâhilik' (عبقري) kavramını geri getirerek bağlamı bozar.

### 7. `i: 255` — DÜZELTME ÖNERİLİR (`gen_st[2]` ve `gen_st[3]`)
- **Düzeltilmiş `gen_st[2]`:**
  > 'خاصة مع الأخذ في الاعتبار تكاليف الأرض والمباني' ibaresi 'özellikle arsa ve inşaat maliyetlerini dikkate alarak' anlamındadır; metinde olmayan varsayım ekleyen B ile özneyi 'maliyetlerdeki artış' yapıp olumlu fiil kullanan D elenir.
- **Düzeltilmiş `gen_st[3]`:**
  > Hem olumsuz yan cümleyi hem de zaman ve maliyet kaydını eksiksiz aktaran C şıkkı doğrudur.
