-- v74: الدفع عن طريق Paddle. دالة الويبهوك (supabase/functions/paddle-webhook) تتأكد من توقيع Paddle،
-- وبعدها تنادي paddle_grant بمفتاح الخدمة: تضيف الألعاب أو السهرة لحساب اللاعب مرة وحدة بس لكل عملية، وتسجّل الطلب «مدفوع».
create table if not exists public.paddle_tx (
  id text primary key check (char_length(id) between 5 and 80),
  user_id uuid references auth.users(id) on delete set null,
  item text not null,
  qty int not null default 1,
  total text,
  currency text,
  created_at timestamptz not null default now()
);
alter table public.paddle_tx enable row level security;
-- المدير العام والمبيعات يشوفون العمليات (للقراءة بس)
drop policy if exists paddle_tx_admin_read on public.paddle_tx;
create policy paddle_tx_admin_read on public.paddle_tx for select to authenticated
  using ((select public.admin_role()) in ('super','marketing','support'));
grant select on public.paddle_tx to authenticated;

create or replace function public.paddle_grant(p_tx text, p_user uuid, p_item text, p_qty int, p_total text, p_cur text)
returns text language plpgsql security definer set search_path = '' as $$
declare n int; q int := greatest(1, least(coalesce(p_qty, 1), 20));
begin
  if p_item not in ('g1','g2','g5','g10','night') then return 'bad_item'; end if;
  if p_user is null or not exists (select 1 from auth.users where id = p_user) then return 'no_user'; end if;
  insert into public.paddle_tx(id, user_id, item, qty, total, currency) values (p_tx, p_user, p_item, q, p_total, p_cur)
    on conflict (id) do nothing;
  get diagnostics n = row_count;
  if n = 0 then return 'dup'; end if;
  insert into public.profiles(user_id) values (p_user) on conflict (user_id) do nothing;
  if p_item = 'night' then
    update public.profiles set pass_until = greatest(coalesce(pass_until, now()), now()) + make_interval(hours => 24 * q) where user_id = p_user;
  else
    update public.profiles set credits = coalesce(credits, 0) + q * (case p_item when 'g1' then 1 when 'g2' then 2 when 'g5' then 5 else 10 end) where user_id = p_user;
  end if;
  insert into public.orders(ref, kind, item, price, note, status, user_id)
    values ('P' || upper(substr(md5(p_tx), 1, 10)), 'buy', p_item, null,
            left('Paddle ' || p_tx || ' · ' || coalesce(p_total, '') || ' ' || coalesce(p_cur, '') || case when q > 1 then ' × ' || q else '' end, 300), 'paid', p_user)
    on conflict (ref) do nothing;
  return 'ok';
end $$;
revoke all on function public.paddle_grant(text, uuid, text, int, text, text) from public, anon, authenticated;
grant execute on function public.paddle_grant(text, uuid, text, int, text, text) to service_role;
