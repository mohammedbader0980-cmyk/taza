alter table public.game_sessions add column if not exists user_id uuid references auth.users(id) on delete set null default auth.uid();
create index if not exists game_sessions_user_idx on public.game_sessions(user_id, created_at desc);
create policy gs_own_read on public.game_sessions for select to authenticated using (user_id = (select auth.uid()));

create table public.profiles(
  user_id uuid primary key references auth.users(id) on delete cascade default auth.uid(),
  display_name text check (length(display_name) <= 30),
  banned boolean not null default false,
  created_at timestamptz not null default now(),
  last_seen timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy pf_own_read on public.profiles for select to authenticated using (user_id = (select auth.uid()));
create policy pf_own_insert on public.profiles for insert to authenticated with check (user_id = (select auth.uid()) and banned = false);
create policy pf_own_update on public.profiles for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()) and banned = (select p.banned from public.profiles p where p.user_id = (select auth.uid())));

create or replace function public.admin_users(p_q text default '') returns table(user_id uuid, email text, display_name text, banned boolean, created_at timestamptz, last_sign_in timestamptz, games bigint, is_admin boolean)
language plpgsql stable security definer set search_path = '' as $$
begin
  if public.admin_role() is null or public.admin_role() not in ('super','support') then raise exception 'forbidden'; end if;
  return query select u.id, u.email::text, p.display_name, coalesce(p.banned,false), u.created_at, u.last_sign_in_at,
    (select count(*) from public.game_sessions g where g.user_id = u.id), exists(select 1 from public.admins a where a.user_id = u.id)
  from auth.users u left join public.profiles p on p.user_id = u.id
  where coalesce(p_q,'') = '' or u.email ilike '%' || p_q || '%' or p.display_name ilike '%' || p_q || '%'
  order by u.created_at desc limit 500;
end $$;
create or replace function public.admin_set_ban(p_user uuid, p_banned boolean) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if public.admin_role() is distinct from 'super' then raise exception 'forbidden'; end if;
  if p_user = (select auth.uid()) then return 'self'; end if;
  insert into public.profiles(user_id, banned) values (p_user, p_banned) on conflict (user_id) do update set banned = excluded.banned;
  return 'ok';
end $$;
create or replace function public.admin_user_games(p_user uuid) returns setof public.game_sessions
language plpgsql stable security definer set search_path = '' as $$
begin
  if public.admin_role() is null or public.admin_role() not in ('super','support') then raise exception 'forbidden'; end if;
  return query select * from public.game_sessions where user_id = p_user order by created_at desc limit 50;
end $$;
revoke all on function public.admin_users(text) from public, anon;
revoke all on function public.admin_set_ban(uuid,boolean) from public, anon;
revoke all on function public.admin_user_games(uuid) from public, anon;
grant execute on function public.admin_users(text) to authenticated;
grant execute on function public.admin_set_ban(uuid,boolean) to authenticated;
grant execute on function public.admin_user_games(uuid) to authenticated;
