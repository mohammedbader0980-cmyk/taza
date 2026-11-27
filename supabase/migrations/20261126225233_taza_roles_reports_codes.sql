alter table public.admins add column if not exists disabled boolean not null default false;

create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.admins a where a.user_id = (select auth.uid()) and not a.disabled);
$$;
create or replace function public.admin_role() returns text language sql stable security definer set search_path = '' as $$
  select a.role from public.admins a where a.user_id = (select auth.uid()) and not a.disabled;
$$;
revoke all on function public.admin_role() from public, anon;
grant execute on function public.admin_role() to authenticated;
create or replace function public.can_write() returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select a.role <> 'support' from public.admins a where a.user_id = (select auth.uid()) and not a.disabled), false);
$$;
revoke all on function public.can_write() from public, anon;
grant execute on function public.can_write() to authenticated;

drop policy if exists docs_admin_insert on public.docs;
drop policy if exists docs_admin_update on public.docs;
drop policy if exists docs_admin_delete on public.docs;
create policy docs_writer_insert on public.docs for insert to authenticated with check ((select public.can_write()));
create policy docs_writer_update on public.docs for update to authenticated using ((select public.can_write())) with check ((select public.can_write()));
create policy docs_writer_delete on public.docs for delete to authenticated using ((select public.can_write()));

create or replace function public.admin_list() returns table(user_id uuid, email text, role text, disabled boolean, created_at timestamptz, last_sign_in timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if public.admin_role() is distinct from 'super' then raise exception 'forbidden'; end if;
  return query select a.user_id, u.email::text, a.role, a.disabled, a.created_at, u.last_sign_in_at
    from public.admins a join auth.users u on u.id = a.user_id order by a.created_at;
end $$;
create or replace function public.admin_upsert(p_email text, p_role text, p_disabled boolean default false) returns text
language plpgsql security definer set search_path = '' as $$
declare uid uuid;
begin
  if public.admin_role() is distinct from 'super' then raise exception 'forbidden'; end if;
  if p_role not in ('super','content','game','event','marketing','support') then return 'bad_role'; end if;
  select id into uid from auth.users where lower(email) = lower(trim(p_email)) limit 1;
  if uid is null then return 'no_user'; end if;
  if uid = (select auth.uid()) and (p_role <> 'super' or p_disabled) then return 'self'; end if;
  insert into public.admins(user_id, role, disabled) values (uid, p_role, coalesce(p_disabled,false))
    on conflict (user_id) do update set role = excluded.role, disabled = excluded.disabled;
  return 'ok';
end $$;
create or replace function public.admin_remove(p_user uuid) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if public.admin_role() is distinct from 'super' then raise exception 'forbidden'; end if;
  if p_user = (select auth.uid()) then return 'self'; end if;
  delete from public.admins where user_id = p_user; return 'ok';
end $$;
revoke all on function public.admin_list() from public, anon;
revoke all on function public.admin_upsert(text,text,boolean) from public, anon;
revoke all on function public.admin_remove(uuid) from public, anon;
grant execute on function public.admin_list() to authenticated;
grant execute on function public.admin_upsert(text,text,boolean) to authenticated;
grant execute on function public.admin_remove(uuid) to authenticated;

alter table public.game_sessions add column if not exists team0 text check (length(team0) <= 30);
alter table public.game_sessions add column if not exists team1 text check (length(team1) <= 30);
alter table public.game_sessions add column if not exists questions int check (questions between 0 and 200);

create table public.ad_events(
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('ad_view','ad_click','note_view','note_click')),
  ref text not null check (length(ref) <= 60)
);
create index ad_events_ref_idx on public.ad_events(ref, kind);
alter table public.ad_events enable row level security;
create policy ae_insert on public.ad_events for insert to anon, authenticated with check (true);
create policy ae_read on public.ad_events for select to authenticated using ((select public.is_admin()));

create table public.reports(
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  cat text check (length(cat) <= 40),
  qtext text check (length(qtext) <= 300),
  answer text check (length(answer) <= 200),
  reason text not null check (reason in ('wrong','typo','old','other')),
  note text check (length(note) <= 300),
  status text not null default 'open' check (status in ('open','done'))
);
alter table public.reports enable row level security;
create policy rp_insert on public.reports for insert to anon, authenticated with check (status = 'open');
create policy rp_read on public.reports for select to authenticated using ((select public.is_admin()));
create policy rp_update on public.reports for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy rp_delete on public.reports for delete to authenticated using ((select public.can_write()));

create table public.judge_logs(
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  game text check (game in ('taza','feud')),
  cat text check (length(cat) <= 40),
  qtext text check (length(qtext) <= 300),
  expected text check (length(expected) <= 300),
  given text check (length(given) <= 80),
  verdict text not null check (verdict in ('yes','no','maybe'))
);
create index judge_logs_created_idx on public.judge_logs(created_at desc);
alter table public.judge_logs enable row level security;
create policy jl_insert on public.judge_logs for insert to anon, authenticated with check (true);
create policy jl_read on public.judge_logs for select to authenticated using ((select public.is_admin()));
create policy jl_delete on public.judge_logs for delete to authenticated using ((select public.can_write()));

create table public.codes(
  code text primary key check (code ~ '^[A-Z0-9]{4,12}$'),
  cats text[] not null check (array_length(cats,1) between 1 and 60),
  max_uses int check (max_uses is null or max_uses between 1 and 1000000),
  uses int not null default 0,
  until date,
  active boolean not null default true,
  note text check (length(note) <= 120),
  created_at timestamptz not null default now()
);
alter table public.codes enable row level security;
create policy codes_read on public.codes for select to authenticated using ((select public.is_admin()));
create policy codes_write on public.codes for all to authenticated using ((select public.can_write())) with check ((select public.can_write()));

create or replace function public.redeem_code(p_code text) returns text[]
language plpgsql security definer set search_path = '' as $$
declare r public.codes%rowtype;
begin
  select * into r from public.codes where code = upper(trim(p_code)) and active
    and (until is null or until >= current_date) and (max_uses is null or uses < max_uses) for update;
  if not found then return null; end if;
  update public.codes set uses = uses + 1 where code = r.code;
  return r.cats;
end $$;
revoke all on function public.redeem_code(text) from public;
grant execute on function public.redeem_code(text) to anon, authenticated;
