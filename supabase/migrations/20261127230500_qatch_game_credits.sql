alter table public.profiles add column if not exists credits int not null default 0 check (credits between 0 and 100000);
alter table public.codes add column if not exists games int not null default 0 check (games between 0 and 1000);
alter table public.codes drop constraint if exists codes_cats_check;
alter table public.codes add constraint codes_cats_check check (coalesce(array_length(cats,1),0) <= 60 and (pass_hours > 0 or games > 0 or coalesce(array_length(cats,1),0) >= 1));

create or replace function public.profiles_guard() returns trigger language plpgsql set search_path = '' as $$
begin
  if current_user in ('authenticated','anon') then
    if tg_op = 'INSERT' then new.pass_until := null; new.credits := 0;
    else
      if new.pass_until is distinct from old.pass_until then new.pass_until := old.pass_until; end if;
      if new.credits is distinct from old.credits then new.credits := old.credits; end if;
    end if;
  end if;
  return new;
end $$;

create or replace function public.redeem_code_v3(p_code text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r public.codes%rowtype; v_until timestamptz; v_cr int; uid uuid := (select auth.uid());
begin
  select * into r from public.codes where code = upper(trim(p_code)) and active
    and (until is null or until >= current_date) and (max_uses is null or uses < max_uses) for update;
  if not found then return null; end if;
  update public.codes set uses = uses + 1 where code = r.code;
  if uid is not null and (r.pass_hours > 0 or r.games > 0) then
    insert into public.profiles(user_id) values (uid) on conflict (user_id) do nothing;
    update public.profiles set
      pass_until = case when r.pass_hours > 0 then greatest(coalesce(pass_until, now()), now()) + make_interval(hours => r.pass_hours) else pass_until end,
      credits = credits + r.games
    where user_id = uid returning pass_until, credits into v_until, v_cr;
  elsif r.pass_hours > 0 then
    v_until := now() + make_interval(hours => r.pass_hours);
  end if;
  return jsonb_build_object('cats', r.cats, 'pass_hours', r.pass_hours, 'games', r.games, 'until', v_until, 'credits', v_cr, 'saved', uid is not null);
end $$;
revoke all on function public.redeem_code_v3(text) from public;
grant execute on function public.redeem_code_v3(text) to anon, authenticated;

create or replace function public.use_credit() returns int
language plpgsql security definer set search_path = '' as $$
declare v int;
begin
  if (select auth.uid()) is null then return -1; end if;
  update public.profiles set credits = credits - 1 where user_id = (select auth.uid()) and credits > 0 returning credits into v;
  return coalesce(v, -1);
end $$;
revoke all on function public.use_credit() from public, anon;
grant execute on function public.use_credit() to authenticated;
