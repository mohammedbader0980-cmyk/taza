-- v78 security review (15 Dec 2026)
-- 1) Roles enforced in the database, not only in the control-center menu. Before this, any staff role that can write
--    (content/game/event/marketing) could call the API directly and create game codes and discount codes, edit sponsors,
--    notices, store packs and settings. Now each role reaches only the sections of its menu (same list as ROLE_TABS in app.js),
--    narrowed further by the person's own sections (admins.tabs).
-- 2) Only the owner (super) can change the card-payment settings (cms/cfg → paddle), because paddle-webhook reads the
--    price → bundle map from there. Only super can delete cms/cfg.
-- 3) A games / night-pass code adds to the same account (or the same network when signed out) only once.
--    Redeeming again still returns its categories (to open them on another device) without counting a use.
-- 4) Nobody can file a game or an order under another player's account id.
-- 5) Deleting an account also removes the account id from its orders.

-- ============ 1) role → sections (mirror of ROLE_TABS in src/app.js) ============
create or replace function public.role_tabs(p_role text) returns text[] language sql immutable set search_path = '' as $$
  select case p_role
    when 'content' then array['home','team','cats','qs','feud','hrf','top','daily','review','groups','tools','judge','support','preview','log']
    when 'game' then array['home','team','set','preview','log']
    when 'event' then array['home','team','events','codes','preview','log']
    when 'marketing' then array['home','team','sponsors','notes','codes','discounts','packs','orders','preview','log']
    when 'support' then array['home','team','support','reports','users','orders','log']
    else null end;
$$;
-- Does the signed-in staff member have this section? super: always.
create or replace function public.tab_ok(p_tab text) returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select a.role = 'super' or (p_tab = any(public.role_tabs(a.role)) and (a.tabs is null or p_tab = any(a.tabs)))
    from public.admins a where a.user_id = (select auth.uid()) and not a.disabled), false);
$$;
revoke all on function public.tab_ok(text) from public, anon;
grant execute on function public.tab_ok(text) to authenticated;

-- Which section may write which cms document.
create or replace function public.doc_tab_ok(p text) returns boolean language sql stable security definer set search_path = '' as $$
  select case
    when p = 'cms/c__hrf' then public.tab_ok('hrf')
    when p = 'cms/c__top' then public.tab_ok('top')
    when p = 'cms/cfg' then public.tab_ok('set') or public.tab_ok('daily') or public.tab_ok('groups')
    when p like 'cms/c\_%' then public.tab_ok('cats') or public.tab_ok('qs') or public.tab_ok('feud') or public.tab_ok('groups') or public.tab_ok('events')
    when p like 'cms/sp\_%' then public.tab_ok('sponsors')
    when p like 'cms/nt\_%' then public.tab_ok('notes')
    when p like 'cms/pk\_%' then public.tab_ok('packs')
    when p like 'cms/ev\_%' then public.tab_ok('events')
    when p like 'cms/%' then coalesce(public.admin_role() = 'super', false)
    else true end;
$$;
revoke all on function public.doc_tab_ok(text) from public, anon;
grant execute on function public.doc_tab_ok(text) to authenticated;

-- codes: super, event, marketing (section «أكواد الفئات»)
drop policy if exists codes_insert on public.codes;
drop policy if exists codes_update on public.codes;
drop policy if exists codes_delete on public.codes;
drop policy if exists codes_read on public.codes;
create policy codes_read on public.codes for select to authenticated using ((select public.tab_ok('codes')) or (select public.tab_ok('orders')));
create policy codes_insert on public.codes for insert to authenticated with check ((select public.can_publish()) and ((select public.tab_ok('codes')) or (select public.tab_ok('orders'))));
create policy codes_update on public.codes for update to authenticated using ((select public.can_publish()) and (select public.tab_ok('codes'))) with check ((select public.can_publish()) and (select public.tab_ok('codes')));
create policy codes_delete on public.codes for delete to authenticated using ((select public.can_publish()) and (select public.tab_ok('codes')));

-- discounts: super, marketing (section «أكواد الخصم»)
drop policy if exists disc_insert on public.discounts;
drop policy if exists disc_update on public.discounts;
drop policy if exists disc_delete on public.discounts;
drop policy if exists disc_read on public.discounts;
create policy disc_read on public.discounts for select to authenticated using ((select public.tab_ok('discounts')));
create policy disc_insert on public.discounts for insert to authenticated with check ((select public.can_publish()) and (select public.tab_ok('discounts')));
create policy disc_update on public.discounts for update to authenticated using ((select public.can_publish()) and (select public.tab_ok('discounts'))) with check ((select public.can_publish()) and (select public.tab_ok('discounts')));
create policy disc_delete on public.discounts for delete to authenticated using ((select public.can_publish()) and (select public.tab_ok('discounts')));

-- paid questions: the categories section
drop policy if exists paid_writer_insert on public.paid_content;
drop policy if exists paid_writer_update on public.paid_content;
drop policy if exists paid_writer_delete on public.paid_content;
create policy paid_writer_insert on public.paid_content for insert to authenticated with check ((select public.can_publish()) and ((select public.tab_ok('cats')) or (select public.tab_ok('qs'))));
create policy paid_writer_update on public.paid_content for update to authenticated using ((select public.can_publish()) and ((select public.tab_ok('cats')) or (select public.tab_ok('qs')))) with check ((select public.can_publish()) and ((select public.tab_ok('cats')) or (select public.tab_ok('qs'))));
create policy paid_writer_delete on public.paid_content for delete to authenticated using ((select public.can_publish()) and ((select public.tab_ok('cats')) or (select public.tab_ok('qs'))));

-- orders: the orders section (support always; others also need direct publish)
drop policy if exists orders_admin_select on public.orders;
drop policy if exists orders_admin_update on public.orders;
create policy orders_admin_select on public.orders for select to authenticated using ((select public.tab_ok('orders')));
create policy orders_admin_update on public.orders for update to authenticated
  using ((select public.tab_ok('orders')) and ((select public.admin_role()) = 'support' or (select public.can_publish())))
  with check ((select public.tab_ok('orders')) and ((select public.admin_role()) = 'support' or (select public.can_publish())));

-- paid_protect / paid_unprotect: also need the categories section
create or replace function public.paid_protect(p_cat text) returns int
language plpgsql security definer set search_path = '' as $$
declare d jsonb; pub jsonb; rest jsonb;
begin
  if not coalesce(public.can_publish(), false) or not (public.tab_ok('cats') or public.tab_ok('qs')) then raise exception 'forbidden'; end if;
  select data into d from public.docs where path = 'cms/c_' || p_cat for update;
  if d is null or jsonb_typeof(d->'add') is distinct from 'array' then return 0; end if;
  select coalesce(jsonb_agg(e) filter (where coalesce(e->>'dr','') in ('','false','0') and coalesce(e->>'x','') in ('','false','0')), '[]'::jsonb),
         coalesce(jsonb_agg(e) filter (where not (coalesce(e->>'dr','') in ('','false','0') and coalesce(e->>'x','') in ('','false','0'))), '[]'::jsonb)
    into pub, rest from jsonb_array_elements(d->'add') e;
  if jsonb_array_length(pub) = 0 then return 0; end if;
  insert into public.paid_content(cat, data) values (p_cat, jsonb_build_object('add', pub))
    on conflict (cat) do update set data = jsonb_build_object('add', coalesce(public.paid_content.data->'add', '[]'::jsonb) || excluded.data->'add'), updated_at = now();
  update public.docs set data = jsonb_set(d, '{add}', rest) where path = 'cms/c_' || p_cat;
  return jsonb_array_length(pub);
end $$;
create or replace function public.paid_unprotect(p_cat text) returns int
language plpgsql security definer set search_path = '' as $$
declare a jsonb; d jsonb;
begin
  if not coalesce(public.can_publish(), false) or not (public.tab_ok('cats') or public.tab_ok('qs')) then raise exception 'forbidden'; end if;
  select data->'add' into a from public.paid_content where cat = p_cat for update;
  if a is null or jsonb_typeof(a) <> 'array' then return 0; end if;
  select data into d from public.docs where path = 'cms/c_' || p_cat for update;
  if d is null then insert into public.docs(path, data) values ('cms/c_' || p_cat, jsonb_build_object('add', a));
  else update public.docs set data = jsonb_set(d, '{add}', coalesce(case when jsonb_typeof(d->'add') = 'array' then d->'add' end, '[]'::jsonb) || a) where path = 'cms/c_' || p_cat; end if;
  delete from public.paid_content where cat = p_cat;
  return jsonb_array_length(a);
end $$;

-- ============ 2) payment settings: owner only ============
create or replace function public.cfg_guard() returns trigger language plpgsql set search_path = '' as $$
begin
  if current_user not in ('authenticated', 'anon') then return coalesce(new, old); end if;
  if coalesce(public.admin_role() = 'super', false) then return coalesce(new, old); end if;
  if tg_op = 'DELETE' then
    if old.path = 'cms/cfg' then raise exception 'cfg_owner_only' using errcode = '42501'; end if;
    return old;
  end if;
  if new.path = 'cms/cfg' then
    if (case when tg_op = 'INSERT' then null else old.data->'paddle' end) is distinct from new.data->'paddle' then
      raise exception 'paddle_owner_only' using errcode = '42501';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists docs_cfg_guard on public.docs;
create trigger docs_cfg_guard before insert or update or delete on public.docs for each row execute function public.cfg_guard();

-- ============ 3) games / pass codes count once per account ============
create table if not exists taza_private.code_uses(
  code text not null,
  key text not null,
  at timestamptz not null default now(),
  primary key (code, key)
);
alter table taza_private.code_uses enable row level security;
revoke all on taza_private.code_uses from public, anon, authenticated;

create or replace function public.redeem_code_v3(p_code text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r public.codes%rowtype; v_until timestamptz; v_cr int; uid uuid := (select auth.uid()); ks text[]; again boolean;
begin
  if taza_private.rl_blocked('redeem') then raise exception 'rate_limited' using errcode = 'P0001'; end if;
  select * into r from public.codes where code = upper(trim(p_code)) and active for update;
  if not found then perform taza_private.rl_fail('redeem'); return null; end if;
  -- signed in: the account; signed out: the network (hashed IP)
  ks := case when uid is not null then array['u:' || encode(sha256(convert_to('taza:' || uid::text, 'UTF8')), 'hex')]
             else (select array_agg(k) from unnest(taza_private.caller_keys()) k where k like 'ip:%') end;
  again := exists (select 1 from taza_private.code_uses u where u.code = r.code and u.key = any(ks));
  if again then
    -- already redeemed here: open its categories again, add nothing, count nothing (also after expiry or when used up)
    return jsonb_build_object('cats', r.cats, 'pass_hours', 0, 'games', 0, 'until', null, 'credits', null, 'saved', uid is not null, 'again', true);
  end if;
  if not ((r.until is null or r.until >= current_date) and (r.max_uses is null or r.uses < r.max_uses)) then
    perform taza_private.rl_fail('redeem'); return null;
  end if;
  update public.codes set uses = uses + 1 where code = r.code;
  insert into taza_private.code_uses(code, key) select r.code, k from unnest(ks) k on conflict do nothing;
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

-- The old v2 (builds before v40) gave a night pass on every call: same once-per-account rule.
create or replace function public.redeem_code_v2(p_code text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare j jsonb;
begin
  j := public.redeem_code_v3(p_code);
  if j is null then return null; end if;
  return jsonb_build_object('cats', j->'cats', 'pass_hours', j->'pass_hours', 'until', j->'until');
end $$;
revoke all on function public.redeem_code_v2(text) from public;
grant execute on function public.redeem_code_v2(text) to anon, authenticated;

-- ============ 4) no rows under someone else's account ============
drop policy if exists gs_insert on public.game_sessions;
create policy gs_insert on public.game_sessions for insert to anon, authenticated
  with check (user_id is null or user_id = (select auth.uid()));
drop policy if exists orders_insert on public.orders;
create policy orders_insert on public.orders for insert to anon, authenticated
  with check (status = 'new' and code is null and (user_id is null or user_id = (select auth.uid())));

-- ============ 5) account deletion also clears orders ============
create or replace function public.delete_my_account()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then return jsonb_build_object('ok',false,'why','auth'); end if;
  if exists(select 1 from public.admins where user_id=uid and not coalesce(disabled,false)) then
    return jsonb_build_object('ok',false,'why','admin');
  end if;
  delete from public.game_sessions where user_id=uid;
  delete from public.profiles where user_id=uid;
  delete from public.admins where user_id=uid;
  update public.orders set user_id=null where user_id=uid;
  update public.docs set updated_by=null where updated_by=uid;
  delete from auth.users where id=uid;
  return jsonb_build_object('ok',true);
end $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
