-- v96: حد للإرسال من اللاعبين (طلبات، بلاغات، سجل الألعاب، الأجوبة، مشاهدات الإعلانات) عشان ما أحد يغرق الجداول،
-- وقفل دالتي الأكواد القديمتين (اللعبة تستخدم redeem_code_v3 بس).
-- الحد لكل شبكة واسع لأن مشتركي الجوال يتشاركون نفس العنوان، ومعه حد عام لكل جدول. الزايد ينتجاهل بهدوء.
create table if not exists taza_private.write_hits (
  key text not null,
  kind text not null,
  slot timestamptz not null,
  n int not null default 1,
  primary key (kind, key, slot)
);
alter table taza_private.write_hits enable row level security;
revoke all on taza_private.write_hits from public, anon, authenticated;

create or replace function taza_private.write_cap() returns trigger language plpgsql security definer set search_path = '' as $$
declare
  h text := nullif(current_setting('request.headers', true), '');
  r text := coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb->>'role', '');
  s timestamptz := date_bin(interval '10 minutes', now(), timestamptz '2026-01-01');
  c int;
begin
  -- من داخل الخادم (دفع Paddle، لوحة Supabase): بدون حد
  if h is null or r = 'service_role' then return new; end if;
  insert into taza_private.write_hits as w (key, kind, slot) values ((taza_private.caller_keys())[1], tg_table_name, s)
    on conflict (kind, key, slot) do update set n = w.n + 1 returning n into c;
  if c > tg_argv[0]::int then return null; end if;
  insert into taza_private.write_hits as w (key, kind, slot) values ('*', tg_table_name, s)
    on conflict (kind, key, slot) do update set n = w.n + 1 returning n into c;
  if c = 1 then delete from taza_private.write_hits where slot < now() - interval '1 day'; end if;
  if c > tg_argv[1]::int then return null; end if;
  return new;
end $$;
revoke all on function taza_private.write_cap() from public, anon, authenticated;

drop trigger if exists orders_cap on public.orders;
create trigger orders_cap before insert on public.orders for each row execute function taza_private.write_cap('40', '400');
drop trigger if exists reports_cap on public.reports;
create trigger reports_cap before insert on public.reports for each row execute function taza_private.write_cap('40', '400');
drop trigger if exists game_sessions_cap on public.game_sessions;
create trigger game_sessions_cap before insert on public.game_sessions for each row execute function taza_private.write_cap('120', '3000');
drop trigger if exists judge_logs_cap on public.judge_logs;
create trigger judge_logs_cap before insert on public.judge_logs for each row execute function taza_private.write_cap('400', '5000');
drop trigger if exists ad_events_cap on public.ad_events;
create trigger ad_events_cap before insert on public.ad_events for each row execute function taza_private.write_cap('400', '8000');

revoke execute on function public.redeem_code(text) from public, anon, authenticated;
revoke execute on function public.redeem_code_v2(text) from public, anon, authenticated;
