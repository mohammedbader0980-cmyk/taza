create table public.admins(
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'super' check (role in ('super','content','game','event','marketing','support')),
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
create policy admins_self_read on public.admins for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.admins a where a.user_id = (select auth.uid()));
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

create table public.docs(
  path text primary key check (path ~ '^[a-z]+/[A-Za-z0-9_:.~@+-]{1,120}$'),
  coll text generated always as (split_part(path,'/',1)) stored,
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 262144),
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid()
);
create index docs_coll_idx on public.docs(coll);
alter table public.docs enable row level security;
create policy docs_public_read on public.docs for select to anon, authenticated using (coll = 'cms');
create policy docs_admin_read on public.docs for select to authenticated using ((select public.is_admin()));
create policy docs_admin_insert on public.docs for insert to authenticated with check ((select public.is_admin()));
create policy docs_admin_update on public.docs for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy docs_admin_delete on public.docs for delete to authenticated using ((select public.is_admin()));

create or replace function public.touch_updated() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); new.updated_by := auth.uid(); return new; end $$;
create trigger docs_touch before update on public.docs for each row execute function public.touch_updated();

create table public.game_sessions(
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  game text not null check (game in ('taza','feud')),
  event_code text check (length(event_code) <= 12),
  cats text[] check (coalesce(array_length(cats,1),0) <= 8),
  score0 int check (score0 between -100000 and 100000),
  score1 int check (score1 between -100000 and 100000),
  winner smallint check (winner in (-1,0,1)),
  duration_s int check (duration_s between 0 and 86400),
  finished boolean not null default false
);
create index game_sessions_created_idx on public.game_sessions(created_at desc);
alter table public.game_sessions enable row level security;
create policy gs_insert on public.game_sessions for insert to anon, authenticated with check (true);
create policy gs_admin_read on public.game_sessions for select to authenticated using ((select public.is_admin()));
