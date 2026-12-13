-- v73: الأسئلة اللي انلعبت تتبع حساب اللاعب (مو بس الجهاز)، عشان ما تتكرر لو لعب من جهاز ثاني
create table if not exists public.player_seen (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object' and octet_length(data::text) < 400000),
  updated_at timestamptz not null default now()
);
alter table public.player_seen enable row level security;
drop policy if exists ps_own_read on public.player_seen;
drop policy if exists ps_own_insert on public.player_seen;
drop policy if exists ps_own_update on public.player_seen;
drop policy if exists ps_own_delete on public.player_seen;
create policy ps_own_read on public.player_seen for select to authenticated using (user_id = (select auth.uid()));
create policy ps_own_insert on public.player_seen for insert to authenticated with check (user_id = (select auth.uid()));
create policy ps_own_update on public.player_seen for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy ps_own_delete on public.player_seen for delete to authenticated using (user_id = (select auth.uid()));
grant select, insert, update, delete on public.player_seen to authenticated;
