# Liderlik Tablosu Hile Koruması — Kurulum ve Yönetim Rehberi

Bu rehber, **Aibic YDS Arapça** liderlik tablosunu istemci taraflı puan bildiriminden **sunucu taraflı cevap doğrulamasına** (`answered` tablosu + RPC'ler) güvenli biçimde geçirmek için hazırlanmıştır.

> **Dürüst güvenlik notu:** Sorular ve cevap anahtarları çevrimdışı çalışabilmek için tarayıcıdaki veri dosyalarında (`Q.js`, `B.js`, `R.js`) durmaktadır. Bu nedenle hiçbir statik PWA'da hileyi **%100 engellemek mümkün değildir** (cevapları bilen biri yine de dakika/gün sınırları içinde hızlıca doğru cevap gönderebilir). Bu güncellemenin gerçekçi hedefi:
> 1. "Tek komutla 9999 puan yazma" gibi sahte puan gönderimini tamamen imkânsız kılmak,
> 2. Hileyi sınırlar ve benzersiz soru kimliği doğrulamasıyla "emek isteyen ve sınırlı" düzeye indirmek,
> 3. Şüpheli hız/isabet davranışlarını `anomaly` görünümünde görünür kılarak otomatik gizlemek (`flagged = true`).

---

## Adım 1: Önce Mevcut `scores` Tablosunun Yedeğini Alın

Canlı veritabanında herhangi bir SQL çalıştırmadan önce mutlaka yedek alın:

1. [supabase.com](https://supabase.com) panelinde **`yds-arapca`** projenizi açın.
2. Sol menüden **Table Editor → `scores`** tablosuna tıklayın.
3. Sağ üstteki **Export → Export to CSV** düğmesine basıp dosyayı bilgisayarınıza kaydedin *(ör. `scores-yedek-2026-12.csv`)*.

---

## Adım 2: Migrasyon SQL Dosyasını Çalıştırın

1. Supabase panelinde sol menüden **SQL Editor → New query** ekranını açın.
2. Depodaki [`supabase/migrations/2026-12-sunucu-dogrulama.sql`](supabase/migrations/2026-12-sunucu-dogrulama.sql) dosyasının tamamını kopyalayıp yapıştırın.
3. **Run** düğmesine basın. Çıktıda **"Success. No rows returned"** mesajını görmelisiniz.

### Bu SQL ne yapar?
- **`lb_config` tablosu:** Dakika sınırı (`12`), günlük sınır (`400`), banka üst sınırı (`1200`) gibi limitleri saklar (kod değişmeden tablodan güncellenebilir).
- **`nick_blacklist` tablosu:** Türkçe ve Arapça uygunsuz/yanıltıcı takma adları reddeder.
- **`answered(user_id, qid, ok, first_at)` tablosu:** Her kullanıcının her soruyu yalnızca **bir kez** puanlı saymasını sağlar; uydurma soru kimliklerini (`qid`) reddeder; RLS ile yalnızca sahibine görünür.
- **`scores` güncellemesi:** Eski puanlar silinmez, `legacy_correct` sütununa alınır ve doğrulanmış sayaç sıfırdan başlar. `week_correct` ve `streak` sunucu saatine (`Europe/Istanbul`) göre hesaplanır.
- **`submit_answer` & `submit_answers_batch`:** Anlık cevaplar dakika+gün sınırıyla, çevrimdışı kuyruktan gelen cevaplar gün+banka sınırıyla işlenir.
- **Geriye dönük uyumluluk:** Eski APK sürümlerinin çağırdığı `submit_score` fonksiyonu hemen silinmedi; hata vermek yerine yalnızca `legacy_correct` alanını günceller, doğrulanmış liderlik puanına dokunmaz. **Önerilen kaldırma tarihi:** `2027-03-01` (çoğu kullanıcı yeni sürüme geçtikten sonra).

---

## Adım 3: Doğrulama Testlerini Çalıştırın (Test / Boş Projede)

Aşağıdaki kontrolleri SQL Editor'da (veya yerel Supabase CLI test ortamında) çalıştırarak 5 güvenlik senaryosunu doğrulayabilirsiniz:

```sql
-- 1) Geçerli / sahte qid doğrulama testi
select
  public.is_valid_qid('q12')      as gecerli_q,     -- true
  public.is_valid_qid('b5')       as gecerli_b,     -- true
  public.is_valid_qid('r4-2')     as gecerli_r,     -- true
  public.is_valid_qid('sahte999') as sahte_red,     -- false
  public.is_valid_qid('q9999')    as tasan_q_red;   -- false

-- 2) Takma ad filtresi testi
select
  public.is_nick_allowed('Tumerkan') as normal_ok,   -- true
  public.is_nick_allowed('Admin')    as admin_red,   -- false
  public.is_nick_allowed('ab')       as kisa_red;    -- false
```

İstemci tarafında test:
- Aynı soruyu 5 kez gönderin → ilk kayıt `accepted: true`, sonraki 4'ü `accepted: false, reason: "duplicate"`, sayaç yalnızca +1 artar.
- Dakikada >12 anlık istek atın → 13. istek `reason: "rate_minute"` döner ve `rate_hits` artar.
- Başka kullanıcının `answered` veya `scores` satırına doğrudan `INSERT`/`UPDATE` deneyin → RLS ve `REVOKE` nedeniyle `permission denied` hatası alınır.

---

## Adım 4: Yönetici Sorguları (Şüpheli Kayıt İnceleme, Serbest Bırakma, Silme)

Supabase **SQL Editor** üzerinden şu sorguları kullanabilirsiniz:

```sql
-- Şüpheli kayıtları görüntüle
select * from public.anomaly order by updated_at desc;

-- Bir kullanıcının işaretini kaldır (masumsa liderlik tablosunda tekrar görünsün)
update public.scores
   set flagged = false, flag_reason = null, rate_hits = 0
 where nick = 'TAKMA_AD';

-- Şüpheli/hileli bir kaydı tamamen sil
delete from public.answered where user_id = (select user_id from public.scores where nick = 'TAKMA_AD');
delete from public.scores where nick = 'TAKMA_AD';

-- Dakika veya günlük sınırı güncelle (örn. banka büyüdüğünde)
update public.lb_config set val = 1500 where key = 'max_bank_size';
```

---

## Sorun Çıkarsa Geri Alma (Rollback)

Beklenmedik bir sorun yaşarsanız [`supabase/migrations/2026-12-sunucu-dogrulama_geri-al.sql`](supabase/migrations/2026-12-sunucu-dogrulama_geri-al.sql) dosyasını SQL Editor'da çalıştırıp ardından orijinal [`supabase/supabase.sql`](supabase/supabase.sql) dosyasını çalıştırarak önceki sürüme dönebilirsiniz.
