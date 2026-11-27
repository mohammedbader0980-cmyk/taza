create table public.discounts(
  code text primary key check (code ~ '^[A-Z0-9]{3,16}$'),
  kind text not null check (kind in ('percent','amount')),
  value numeric(10,3) not null check (value > 0 and (kind <> 'percent' or value <= 100)),
  max_uses int check (max_uses is null or max_uses between 1 and 1000000),
  uses int not null default 0,
  checks int not null default 0,
  starts date,
  until date,
  active boolean not null default true,
  note text check (length(note) <= 120),
  created_at timestamptz not null default now()
);
alter table public.discounts enable row level security;
create policy disc_read on public.discounts for select to authenticated using ((select public.is_admin()));
create policy disc_write on public.discounts for all to authenticated using ((select public.can_write())) with check ((select public.can_write()));

create or replace function public.check_discount(p_code text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r public.discounts%rowtype;
begin
  select * into r from public.discounts where code = upper(trim(p_code));
  if not found then return jsonb_build_object('ok', false, 'why', 'none'); end if;
  if not r.active then return jsonb_build_object('ok', false, 'why', 'off'); end if;
  if r.starts is not null and r.starts > current_date then return jsonb_build_object('ok', false, 'why', 'early'); end if;
  if r.until is not null and r.until < current_date then return jsonb_build_object('ok', false, 'why', 'expired'); end if;
  if r.max_uses is not null and r.uses >= r.max_uses then return jsonb_build_object('ok', false, 'why', 'used'); end if;
  update public.discounts set checks = checks + 1 where code = r.code;
  return jsonb_build_object('ok', true, 'code', r.code, 'kind', r.kind, 'value', r.value, 'until', r.until);
end $$;
revoke all on function public.check_discount(text) from public;
grant execute on function public.check_discount(text) to anon, authenticated;
