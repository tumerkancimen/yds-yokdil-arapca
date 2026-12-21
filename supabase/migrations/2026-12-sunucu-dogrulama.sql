-- ============================================================================
-- Aibic YDS Arapça — Sunucu Taraflı Liderlik Doğrulaması ve Hile Koruması
-- Migrasyon: 2026-12-sunucu-dogrulama.sql
-- Geri alma: 2026-12-sunucu-dogrulama_geri-al.sql
-- NOT: Canlı veritabanında çalıştırmadan önce docs/HILE-KORUMASI-KURULUM.md
--      dosyasındaki yedek alma ve adım adım kurulum yönergesini izleyin.
-- ============================================================================

begin;

-- 1) Yapılandırılabilir sınırlar tablosu (kodda sabit gömülmez)
create table if not exists public.lb_config (
  key   text primary key,
  val   int  not null,
  note  text not null default ''
);

insert into public.lb_config(key, val, note) values
  ('max_per_minute',   12,   'Kullanıcı başına dakikada en fazla puanlı cevap'),
  ('max_per_day',      400,  'Kullanıcı başına günde en fazla puanlı cevap'),
  ('max_bank_size',    1200, 'Toplam doğrulanabilir soru bankası üst sınırı (Q+B+R)'),
  ('max_q_index',      950,  'Q.js geçerli üst indeks sınırı'),
  ('max_b_index',      300,  'B.js geçerli üst indeks sınırı'),
  ('max_r_index',      60,   'R.js geçerli parça üst numarası'),
  ('max_offline_days', 14,   'Çevrimdışı kuyruktan kabul edilen en eski gün sayısı')
on conflict (key) do nothing;

alter table public.lb_config enable row level security;
revoke all on public.lb_config from anon, authenticated;

-- 2) Takma ad kara listesi (TR + AR küfür ve yanıltıcı/resmî taklit adlar)
create table if not exists public.nick_blacklist (
  pattern text primary key,
  reason  text not null default 'uygunsuz'
);

insert into public.nick_blacklist(pattern, reason) values
  ('admin',       'yetkili taklidi'),
  ('moderator',   'yetkili taklidi'),
  ('yetkili',     'yetkili taklidi'),
  ('yonetici',    'yetkili taklidi'),
  ('yönetici',    'yetkili taklidi'),
  ('aibic',       'marka taklidi'),
  ('osym',        'kurum taklidi'),
  ('ösym',        'kurum taklidi'),
  ('amk',         'küfür'),
  ('aq',          'küfür'),
  ('orospu',      'küfür'),
  ('piç',         'küfür'),
  ('siktir',      'küfür'),
  ('yarrak',      'küfür'),
  ('göt',         'küfür'),
  ('ibne',        'küfür'),
  ('kahpe',       'küfür'),
  ('شرموط',       'küfür-ar'),
  ('قحب',         'küfür-ar'),
  ('كس ام',       'küfür-ar'),
  ('ابن الكلب',   'küfür-ar'),
  ('منيوك',       'küfür-ar'),
  ('زبي',         'küfür-ar'),
  ('عرص',         'küfür-ar'),
  ('خول',         'küfür-ar')
on conflict (pattern) do nothing;

alter table public.nick_blacklist enable row level security;
revoke all on public.nick_blacklist from anon, authenticated;

-- 3) Gerçek çözülen soru takibi tablosu (yalnız sahibine görünür, yalnız RPC yazar)
create table if not exists public.answered (
  user_id      uuid not null references auth.users(id) on delete cascade,
  qid          text not null,
  ok           boolean not null,
  first_at     timestamptz not null default now(),
  recorded_at  timestamptz not null default now(),
  via_offline  boolean not null default false,
  primary key (user_id, qid)
);

create index if not exists answered_user_first_at on public.answered (user_id, first_at desc);
create index if not exists answered_user_recorded_at on public.answered (user_id, recorded_at desc);

alter table public.answered enable row level security;
revoke all on public.answered from anon, authenticated;
grant select on public.answered to authenticated;

drop policy if exists "sadece kendi cevaplarini gorur" on public.answered;
create policy "sadece kendi cevaplarini gorur" on public.answered
  for select to authenticated using (auth.uid() = user_id);

-- 4) scores tablosunu genişlet (eski puanlar legacy_correct'e alınır, silinmez)
alter table public.scores
  add column if not exists legacy_correct  int not null default 0,
  add column if not exists verified_badges int not null default 0,
  add column if not exists flagged         boolean not null default false,
  add column if not exists flag_reason     text,
  add column if not exists rate_hits       int not null default 0;

-- Tek seferlik taşıma: mevcut legacy puanları sakla, doğrulanmış sayaçları sıfırdan başlat
-- (Yalnızca henüz hiç answered kaydı olmayan mevcut satırlara uygulanır)
update public.scores s
   set legacy_correct = greatest(s.legacy_correct, s.total_correct),
       total_correct  = 0,
       week_correct   = 0,
       streak         = 0,
       verified_badges = 0
 where s.total_correct > 0
   and not exists (select 1 from public.answered a where a.user_id = s.user_id);

-- Liderlik tablosu politikası: flagged satırlar herkese açık listede gizlenir (sahibi yine de kendi satırını görebilir)
drop policy if exists "herkes okuyabilir" on public.scores;
create policy "herkes okuyabilir" on public.scores
  for select to anon, authenticated
  using (flagged = false or auth.uid() = user_id);

-- 5) Yardımcı fonksiyonlar: ayar okuma, qid doğrulama, takma ad kontrolü, skor yeniden hesaplama
create or replace function public.lb_cfg(p_key text, p_default int) returns int
language sql stable security definer set search_path = public as $$
  select coalesce((select val from public.lb_config where key = p_key), p_default);
$$;

create or replace function public.is_valid_qid(p_qid text) returns boolean
language plpgsql stable security definer set search_path = public as $$
declare
  m text[];
  idx int;
begin
  if p_qid is null or length(p_qid) > 16 then return false; end if;

  -- Q.js: q0 .. q(max_q_index - 1)
  m := regexp_match(p_qid, '^q([0-9]{1,4})$');
  if m is not null then
    idx := m[1]::int;
    return idx >= 0 and idx < public.lb_cfg('max_q_index', 950);
  end if;

  -- B.js: b0 .. b(max_b_index - 1)
  m := regexp_match(p_qid, '^b([0-9]{1,4})$');
  if m is not null then
    idx := m[1]::int;
    return idx >= 0 and idx < public.lb_cfg('max_b_index', 300);
  end if;

  -- R.js: r1-0 .. rN-3
  m := regexp_match(p_qid, '^r([0-9]{1,3})-([0-9])$');
  if m is not null then
    idx := m[1]::int;
    return idx >= 1 and idx <= public.lb_cfg('max_r_index', 60) and m[2]::int between 0 and 9;
  end if;

  return false;
end;
$$;

create or replace function public.is_nick_allowed(p_nick text) returns boolean
language plpgsql stable security definer set search_path = public as $$
declare
  n text := lower(btrim(regexp_replace(coalesce(p_nick, ''), '\s+', ' ', 'g')));
begin
  if char_length(n) not between 3 and 16 then return false; end if;
  if n ~ '[<>&"''`]' then return false; end if;
  if exists (
    select 1 from public.nick_blacklist b
     where n like '%' || lower(b.pattern) || '%'
  ) then
    return false;
  end if;
  return true;
end;
$$;

-- Sunucu saatine (Europe/Istanbul) göre haftalık doğru, toplam doğru, en uzun seri ve doğrulanmış rozet hesaplar
create or replace function public.recompute_user_score(p_uid uuid) returns void
language plpgsql security definer set search_path = public as $$
declare
  v_bank_cap int := public.lb_cfg('max_bank_size', 1200);
  v_wk_start date := date_trunc('week', now() at time zone 'Europe/Istanbul')::date;
  v_wk_key   text := to_char(v_wk_start, 'YYYY-MM-DD');
  v_total    int := 0;
  v_week     int := 0;
  v_streak   int := 0;
  v_vbadges  int := 0;
  v_all      int := 0;
  v_rate_hits int := 0;
  v_flag     boolean := false;
  v_reason   text := null;
begin
  -- Yalnızca liderlik tablosunda kaydı olan kullanıcı için scores güncellenir
  if not exists (select 1 from public.scores where user_id = p_uid) then
    return;
  end if;

  select count(*) filter (where ok),
         count(*) filter (where ok and (first_at at time zone 'Europe/Istanbul')::date >= v_wk_start),
         count(*)
    into v_total, v_week, v_all
    from public.answered
   where user_id = p_uid;

  v_total := least(coalesce(v_total, 0), v_bank_cap);
  v_week  := least(coalesce(v_week, 0), v_bank_cap);

  -- En uzun ardışık gün serisi (Europe/Istanbul günlerine göre)
  with days as (
    select distinct (first_at at time zone 'Europe/Istanbul')::date as d
      from public.answered
     where user_id = p_uid
  ), grp as (
    select d, d - (row_number() over (order by d))::int as g
      from days
  )
  select coalesce(max(cnt), 0) into v_streak
    from (select count(*) as cnt from grp group by g) t;

  -- Sunucu tarafından doğrulanabilen rozet sayısı (soru eşikleri + seri eşikleri)
  v_vbadges :=
    (case when v_all >= 1 then 1 else 0 end) +
    (case when v_total >= 10 then 1 else 0 end) +
    (case when v_total >= 50 then 1 else 0 end) +
    (case when v_total >= 100 then 1 else 0 end) +
    (case when v_total >= 250 then 1 else 0 end) +
    (case when v_total >= 400 then 1 else 0 end) +
    (case when v_total >= 800 then 1 else 0 end) +
    (case when v_streak >= 3 then 1 else 0 end) +
    (case when v_streak >= 7 then 1 else 0 end) +
    (case when v_streak >= 14 then 1 else 0 end) +
    (case when v_streak >= 30 then 1 else 0 end);

  -- Otomatik şüpheli kayıt kontrolü
  select rate_hits, flagged, flag_reason into v_rate_hits, v_flag, v_reason
    from public.scores where user_id = p_uid;

  if not v_flag then
    if v_rate_hits >= 5 then
      v_flag := true; v_reason := 'hiz_siniri_asimi';
    elsif v_total >= floor(v_bank_cap * 0.95) then
      v_flag := true; v_reason := 'banka_sinirina_yakin';
    elsif v_all >= 60 and v_total = v_all and (
      select count(*) from public.answered
       where user_id = p_uid and recorded_at >= now() - interval '15 minutes'
    ) >= 60 then
      v_flag := true; v_reason := 'yuksek_hiz_tam_isabet';
    end if;
  end if;

  update public.scores
     set week_key        = v_wk_key,
         week_correct    = v_week,
         total_correct   = v_total,
         streak          = v_streak,
         verified_badges = v_vbadges,
         flagged         = v_flag,
         flag_reason     = coalesce(v_reason, flag_reason),
         updated_at      = now()
   where user_id = p_uid;
end;
$$;

-- 6) Takma ad belirleme / liderlik tablosuna katılma RPC'si
create or replace function public.join_leaderboard(p_nick text) returns void
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  n   text := btrim(regexp_replace(coalesce(p_nick, ''), '\s+', ' ', 'g'));
  v_wk text := to_char(date_trunc('week', now() at time zone 'Europe/Istanbul')::date, 'YYYY-MM-DD');
begin
  if uid is null then raise exception 'giris gerekli'; end if;
  if not public.is_nick_allowed(n) then
    raise exception 'gecersiz veya yasakli takma ad';
  end if;

  insert into public.scores(user_id, nick, week_key, week_correct, total_correct, streak, badges, verified_badges)
  values (uid, n, v_wk, 0, 0, 0, 0, 0)
  on conflict (user_id) do update
    set nick = excluded.nick,
        updated_at = now();

  perform public.recompute_user_score(uid);
end;
$$;

-- 7) Tekil cevap gönderme RPC'si: submit_answer(qid, ok)
create or replace function public.submit_answer(p_qid text, p_ok boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  uid      uuid := auth.uid();
  max_min  int  := public.lb_cfg('max_per_minute', 12);
  max_day  int  := public.lb_cfg('max_per_day', 400);
  max_bank int  := public.lb_cfg('max_bank_size', 1200);
  c_min    int;
  c_day    int;
  c_tot    int;
begin
  if uid is null then raise exception 'giris gerekli'; end if;
  if not public.is_valid_qid(p_qid) then raise exception 'gecersiz soru kimligi'; end if;

  -- Aynı soru ikinci kez puan kazandırmaz (idempotent)
  if exists (select 1 from public.answered where user_id = uid and qid = p_qid) then
    return jsonb_build_object('accepted', false, 'reason', 'duplicate');
  end if;

  select count(*) into c_min from public.answered
   where user_id = uid and via_offline = false and recorded_at >= now() - interval '1 minute';
  if c_min >= max_min then
    update public.scores set rate_hits = rate_hits + 1 where user_id = uid;
    perform public.recompute_user_score(uid);
    return jsonb_build_object('accepted', false, 'reason', 'rate_minute');
  end if;

  select count(*) into c_day from public.answered
   where user_id = uid and (first_at at time zone 'Europe/Istanbul')::date = (now() at time zone 'Europe/Istanbul')::date;
  if c_day >= max_day then
    update public.scores set rate_hits = rate_hits + 1 where user_id = uid;
    perform public.recompute_user_score(uid);
    return jsonb_build_object('accepted', false, 'reason', 'rate_day');
  end if;

  select count(*) into c_tot from public.answered where user_id = uid;
  if c_tot >= max_bank then
    return jsonb_build_object('accepted', false, 'reason', 'bank_limit');
  end if;

  insert into public.answered(user_id, qid, ok, first_at, recorded_at, via_offline)
  values (uid, p_qid, coalesce(p_ok, false), now(), now(), false)
  on conflict (user_id, qid) do nothing;

  perform public.recompute_user_score(uid);
  return jsonb_build_object('accepted', true);
end;
$$;

-- 8) Çevrimdışı kuyruk toplu gönderim RPC'si (dakika sınırına takılmaz, gün ve banka sınırına uyar)
-- p_items: [{"qid":"q12","ok":true,"at":"2026-12-12T10:00:00Z"}, ...]
create or replace function public.submit_answers_batch(p_items jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  uid       uuid := auth.uid();
  max_day   int  := public.lb_cfg('max_per_day', 400);
  max_bank  int  := public.lb_cfg('max_bank_size', 1200);
  max_days  int  := public.lb_cfg('max_offline_days', 14);
  item      jsonb;
  v_qid     text;
  v_ok      boolean;
  v_at      timestamptz;
  v_day     date;
  v_cday    int;
  v_ctot    int;
  v_added   int := 0;
  v_skipped int := 0;
begin
  if uid is null then raise exception 'giris gerekli'; end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' then
    raise exception 'gecersiz liste';
  end if;
  if jsonb_array_length(p_items) > 400 then
    raise exception 'tek seferde en fazla 400 kayit gonderilebilir';
  end if;

  select count(*) into v_ctot from public.answered where user_id = uid;

  for item in select * from jsonb_array_elements(p_items) loop
    v_qid := item->>'qid';
    v_ok  := coalesce((item->>'ok')::boolean, false);

    if not public.is_valid_qid(v_qid) then
      v_skipped := v_skipped + 1;
      continue;
    end if;

    if v_ctot >= max_bank then
      v_skipped := v_skipped + 1;
      continue;
    end if;

    -- Zaman damgasını güvenli aralığa sıkıştır ([now - max_days, now])
    begin
      v_at := coalesce((item->>'at')::timestamptz, now());
    exception when others then
      v_at := now();
    end;
    if v_at > now() then v_at := now(); end if;
    if v_at < now() - make_interval(days => max_days) then
      v_at := now() - make_interval(days => max_days);
    end if;

    v_day := (v_at at time zone 'Europe/Istanbul')::date;
    select count(*) into v_cday from public.answered
     where user_id = uid and (first_at at time zone 'Europe/Istanbul')::date = v_day;

    if v_cday >= max_day then
      v_skipped := v_skipped + 1;
      continue;
    end if;

    insert into public.answered(user_id, qid, ok, first_at, recorded_at, via_offline)
    values (uid, v_qid, v_ok, v_at, now(), true)
    on conflict (user_id, qid) do nothing;

    if found then
      v_added := v_added + 1;
      v_ctot  := v_ctot + 1;
    else
      v_skipped := v_skipped + 1;
    end if;
  end loop;

  perform public.recompute_user_score(uid);
  return jsonb_build_object('added', v_added, 'skipped', v_skipped);
end;
$$;

-- 9) Eski submit_score fonksiyonu: KULLANIMDAN KALKTI (eski APK sürümleri hata almasın diye yalnız legacy_correct günceller)
create or replace function public.submit_score(
  p_nick text, p_week text, p_week_correct int, p_total int, p_streak int, p_badges int
) returns void
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  n   text := btrim(regexp_replace(coalesce(p_nick, ''), '\s+', ' ', 'g'));
  v_wk text := to_char(date_trunc('week', now() at time zone 'Europe/Istanbul')::date, 'YYYY-MM-DD');
begin
  if uid is null then raise exception 'giris gerekli'; end if;
  if not public.is_nick_allowed(n) then raise exception 'gecersiz veya yasakli takma ad'; end if;

  -- Yalnızca takma adı ve legacy_correct alanını günceller; doğrulanmış puanlara DOKUNMAZ
  insert into public.scores(user_id, nick, week_key, week_correct, total_correct, streak, badges, legacy_correct)
  values (uid, n, v_wk, 0, 0, 0, 0, greatest(0, least(coalesce(p_total, 0), 2000)))
  on conflict (user_id) do update
    set nick = excluded.nick,
        legacy_correct = greatest(public.scores.legacy_correct, excluded.legacy_correct),
        updated_at = now();
end;
$$;

-- 10) delete_score genişletme: hem scores hem answered silinir
create or replace function public.delete_score() returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'giris gerekli'; end if;
  delete from public.answered where user_id = auth.uid();
  delete from public.scores where user_id = auth.uid();
end;
$$;

-- 11) Yönetici anomali görünümü (yalnız yönetici / SQL Editor görür)
create or replace view public.anomaly as
select
  s.user_id,
  s.nick,
  s.total_correct,
  s.week_correct,
  s.streak,
  s.rate_hits,
  s.flagged,
  s.flag_reason,
  count(a.*) as total_attempts,
  round(100.0 * count(*) filter (where a.ok) / nullif(count(a.*), 0), 1) as accuracy_pct,
  count(*) filter (where a.recorded_at >= now() - interval '24 hours') as attempts_24h,
  s.updated_at
from public.scores s
left join public.answered a on a.user_id = s.user_id
group by s.user_id, s.nick, s.total_correct, s.week_correct, s.streak, s.rate_hits, s.flagged, s.flag_reason, s.updated_at
having s.flagged = true
    or s.rate_hits >= 3
    or s.total_correct >= floor(public.lb_cfg('max_bank_size', 1200) * 0.85)
    or (count(a.*) >= 50 and (count(*) filter (where a.ok))::numeric / nullif(count(a.*), 0) >= 0.98);

revoke all on public.anomaly from public, anon, authenticated;

-- 12) Fonksiyon yetkileri
revoke all on function public.lb_cfg(text, int) from public, anon, authenticated;
revoke all on function public.is_valid_qid(text) from public, anon, authenticated;
revoke all on function public.is_nick_allowed(text) from public, anon, authenticated;
revoke all on function public.recompute_user_score(uuid) from public, anon, authenticated;

revoke all on function public.join_leaderboard(text) from public, anon;
revoke all on function public.submit_answer(text, boolean) from public, anon;
revoke all on function public.submit_answers_batch(jsonb) from public, anon;
revoke all on function public.submit_score(text, text, int, int, int, int) from public, anon;
revoke all on function public.delete_score() from public, anon;

grant execute on function public.join_leaderboard(text) to authenticated;
grant execute on function public.submit_answer(text, boolean) to authenticated;
grant execute on function public.submit_answers_batch(jsonb) to authenticated;
grant execute on function public.submit_score(text, text, int, int, int, int) to authenticated;
grant execute on function public.delete_score() to authenticated;

commit;
