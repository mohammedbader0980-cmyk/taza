-- v70: «حروف» و«توب 10» تنحسب في الإحصائيات، وجدول طلبات الموقع (الشراء والهدايا عن طريق الواتساب)
alter table public.game_sessions drop constraint if exists game_sessions_game_check;
alter table public.game_sessions add constraint game_sessions_game_check check (game in ('taza','feud','daily','hrf','top'));

create table if not exists public.orders (
  id bigint generated always as identity primary key,
  ref text not null check (char_length(ref) between 3 and 20),
  kind text not null default 'buy' check (kind in ('buy','gift')),
  item text not null check (char_length(item) between 1 and 40),
  price numeric(8,3) check (price >= 0 and price < 10000),
  note text check (char_length(note) <= 300),
  status text not null default 'new' check (status in ('new','paid','sent','cancel')),
  code text check (char_length(code) <= 40),
  user_id uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.orders enable row level security;
create index if not exists orders_created_idx on public.orders(created_at desc);
create unique index if not exists orders_ref_idx on public.orders(ref);

-- أي أحد يقدر يسجّل طلب جديد بحالة «new» بس، وما يقدر يقرأ ولا يعدّل
drop policy if exists orders_insert on public.orders;
create policy orders_insert on public.orders for insert to anon, authenticated
  with check (status = 'new' and code is null);
-- المديرين (المبيعات والدعم والمدير العام) يشوفون ويعدّلون
drop policy if exists orders_admin_select on public.orders;
create policy orders_admin_select on public.orders for select to authenticated
  using (public.admin_role() in ('super','marketing','support'));
drop policy if exists orders_admin_update on public.orders;
create policy orders_admin_update on public.orders for update to authenticated
  using (public.admin_role() in ('super','marketing','support'))
  with check (public.admin_role() in ('super','marketing','support'));
grant insert on public.orders to anon, authenticated;
grant select, update on public.orders to authenticated;
