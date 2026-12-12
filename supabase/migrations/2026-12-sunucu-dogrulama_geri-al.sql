-- ============================================================================
-- Aibic YDS Arapça — Geri Alma (Rollback) Betiği
-- Migrasyon: 2026-12-sunucu-dogrulama_geri-al.sql
-- Uyarı: Bu betik sunucu doğrulaması migrasyonunu geri alır ve legacy_correct
--        puanlarını geri yükler. Yalnızca sorun çıkarsa çalıştırın.
-- ============================================================================

begin;

drop view if exists public.anomaly;

drop function if exists public.submit_answers_batch(jsonb);
drop function if exists public.submit_answer(text, boolean);
drop function if exists public.join_leaderboard(text);
drop function if exists public.recompute_user_score(uuid);
drop function if exists public.is_nick_allowed(text);
drop function if exists public.is_valid_qid(text);
drop function if exists public.lb_cfg(text, int);

-- Eski puanları (varsa) geri yükle
update public.scores
   set total_correct = greatest(total_correct, legacy_correct)
 where legacy_correct > 0;

-- Eski politika
drop policy if exists "herkes okuyabilir" on public.scores;
create policy "herkes okuyabilir" on public.scores
  for select to anon, authenticated using (true);

-- Eski delete_score
create or replace function public.delete_score() returns void
language sql security definer set search_path = public as $$
  delete from public.scores where user_id = auth.uid();
$$;
revoke all on function public.delete_score() from public, anon;
grant execute on function public.delete_score() to authenticated;

-- Eski submit_score'a dönmek için supabase/supabase.sql dosyasını yeniden çalıştırabilirsiniz.

-- Yeni tabloları kaldır (isteğe bağlı: veriyi korumak isterseniz aşağıdaki satırları yorum satırı yapın)
drop table if exists public.answered;
drop table if exists public.nick_blacklist;
drop table if exists public.lb_config;

alter table public.scores
  drop column if exists rate_hits,
  drop column if exists flag_reason,
  drop column if exists flagged,
  drop column if exists verified_badges,
  drop column if exists legacy_correct;

commit;
