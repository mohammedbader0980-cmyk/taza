alter table public.codes add column if not exists pass_hours int not null default 0 check (pass_hours between 0 and 8784);
alter table public.codes alter column cats set default '{}';
alter table public.codes drop constraint if exists codes_cats_check;
alter table public.codes add constraint codes_cats_check check (coalesce(array_length(cats,1),0) <= 60 and (pass_hours > 0 or coalesce(array_length(cats,1),0) >= 1));

alter table public.profiles add column if not exists pass_until timestamptz;

-- اللاعب ما يقدر يغيّر مدة باقته بنفسه؛ تتغيّر بس من دوال السيرفر
create or replace function public.profiles_guard() returns trigger language plpgsql set search_path = '' as $$
begin
  if current_user in ('authenticated','anon') then
    if tg_op = 'INSERT' then new.pass_until := null;
    elsif new.pass_until is distinct from old.pass_until then new.pass_until := old.pass_until; end if;
  end if;
  return new;
end $$;
drop trigger if exists profiles_guard on public.profiles;
create trigger profiles_guard before insert or update on public.profiles for each row execute function public.profiles_guard();

create or replace function public.redeem_code_v2(p_code text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r public.codes%rowtype; v_until timestamptz;
begin
  select * into r from public.codes where code = upper(trim(p_code)) and active
    and (until is null or until >= current_date) and (max_uses is null or uses < max_uses) for update;
  if not found then return null; end if;
  update public.codes set uses = uses + 1 where code = r.code;
  if r.pass_hours > 0 then
    if (select auth.uid()) is not null then
      insert into public.profiles(user_id, pass_until) values ((select auth.uid()), now() + make_interval(hours => r.pass_hours))
        on conflict (user_id) do update set pass_until = greatest(coalesce(public.profiles.pass_until, now()), now()) + make_interval(hours => r.pass_hours)
        returning pass_until into v_until;
    else
      v_until := now() + make_interval(hours => r.pass_hours);
    end if;
  end if;
  return jsonb_build_object('cats', r.cats, 'pass_hours', r.pass_hours, 'until', v_until);
end $$;
revoke all on function public.redeem_code_v2(text) from public;
grant execute on function public.redeem_code_v2(text) to anon, authenticated;
