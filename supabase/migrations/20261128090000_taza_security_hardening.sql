-- Security hardening (applied to the live project on 2026-11-28 with the owner's approval, as migration taza_security_hardening).
-- 1) Rate limit for guessing codes: redeem_code, redeem_code_v2, redeem_code_v3, check_discount and the new paid_fetch.
-- 2) Paid questions kept on the server: table paid_content + rpc paid_fetch (questions only come back with a valid code).
-- 3) One permissive SELECT policy per role on codes, discounts, docs, game_sessions (advisor: multiple_permissive_policies). Same access as before.

-- ============ 1) rate limit ============
create schema if not exists taza_private;
revoke all on schema taza_private from public, anon, authenticated;

-- One row per failed attempt. key = sha256 of the caller's IP ('ip:...') or user id ('u:...'); never the raw IP.
create table if not exists taza_private.attempts(
  id bigint generated always as identity primary key,
  key text not null,
  kind text not null check (kind in ('redeem','disc','paid')),
  at timestamptz not null default now()
);
create index if not exists attempts_key_idx on taza_private.attempts(kind, key, at desc);
create index if not exists attempts_at_idx on taza_private.attempts(at);
alter table taza_private.attempts enable row level security;
revoke all on taza_private.attempts from public, anon, authenticated;

-- Caller keys: IP (from PostgREST request.headers; cf-connecting-ip is set by the edge and cannot be spoofed by the client) and user id.
create or replace function taza_private.caller_keys() returns text[]
language plpgsql stable set search_path = '' as $$
declare h jsonb; ip text; uid uuid := auth.uid(); k text[] := '{}';
begin
  begin h := nullif(current_setting('request.headers', true), '')::jsonb; exception when others then h := null; end;
  ip := coalesce(nullif(trim(h->>'cf-connecting-ip'), ''), nullif(trim(h->>'x-real-ip'), ''),
                 nullif(trim(split_part(coalesce(h->>'x-forwarded-for', ''), ',', 1)), ''), 'unknown');
  k := k || ('ip:' || encode(sha256(convert_to('taza:' || ip, 'UTF8')), 'hex'));
  if uid is not null then k := k || ('u:' || encode(sha256(convert_to('taza:' || uid::text, 'UTF8')), 'hex')); end if;
  return k;
end $$;

-- Limits: per caller 8 failed attempts per 15 minutes per kind; all callers together 600 per 15 minutes per kind
-- (stops mass guessing even from many IPs; worst case only code entry pauses, the game itself keeps working).
create or replace function taza_private.rl_blocked(p_kind text) returns boolean
language plpgsql set search_path = '' as $$
declare k text; n int;
begin
  foreach k in array taza_private.caller_keys() loop
    perform pg_advisory_xact_lock(hashtext(p_kind || k));
    select count(*) into n from taza_private.attempts a where a.kind = p_kind and a.key = k and a.at > now() - interval '15 minutes';
    if n >= 8 then return true; end if;
  end loop;
  select count(*) into n from taza_private.attempts a where a.kind = p_kind and a.at > now() - interval '15 minutes';
  return n >= 600;
end $$;

create or replace function taza_private.rl_fail(p_kind text) returns void
language plpgsql set search_path = '' as $$
begin
  insert into taza_private.attempts(key, kind) select k, p_kind from unnest(taza_private.caller_keys()) k;
  -- keep the table small
  delete from taza_private.attempts where at < now() - interval '1 day';
end $$;
revoke all on all functions in schema taza_private from public, anon, authenticated;

-- Same signature and return as before; when blocked it raises 'rate_limited' (HTTP 400), the app shows «محاولات كثيرة».
create or replace function public.redeem_code(p_code text) returns text[]
language plpgsql security definer set search_path = '' as $$
declare r public.codes%rowtype;
begin
  if taza_private.rl_blocked('redeem') then raise exception 'rate_limited' using errcode = 'P0001'; end if;
  select * into r from public.codes where code = upper(trim(p_code)) and active
    and (until is null or until >= current_date) and (max_uses is null or uses < max_uses) for update;
  if not found then perform taza_private.rl_fail('redeem'); return null; end if;
  update public.codes set uses = uses + 1 where code = r.code;
  return r.cats;
end $$;
revoke all on function public.redeem_code(text) from public;
grant execute on function public.redeem_code(text) to anon, authenticated;

-- Same as before plus {ok:false, why:'limit'} when blocked.
create or replace function public.check_discount(p_code text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r public.discounts%rowtype;
begin
  if taza_private.rl_blocked('disc') then return jsonb_build_object('ok', false, 'why', 'limit'); end if;
  select * into r from public.discounts where code = upper(trim(p_code));
  if not found then perform taza_private.rl_fail('disc'); return jsonb_build_object('ok', false, 'why', 'none'); end if;
  if not r.active then perform taza_private.rl_fail('disc'); return jsonb_build_object('ok', false, 'why', 'off'); end if;
  if r.starts is not null and r.starts > current_date then return jsonb_build_object('ok', false, 'why', 'early'); end if;
  if r.until is not null and r.until < current_date then return jsonb_build_object('ok', false, 'why', 'expired'); end if;
  if r.max_uses is not null and r.uses >= r.max_uses then return jsonb_build_object('ok', false, 'why', 'used'); end if;
  update public.discounts set checks = checks + 1 where code = r.code;
  return jsonb_build_object('ok', true, 'code', r.code, 'kind', r.kind, 'value', r.value, 'until', r.until);
end $$;
revoke all on function public.check_discount(text) from public;
grant execute on function public.check_discount(text) to anon, authenticated;

-- The app (QAtch, v40+) calls redeem_code_v3 (v2 kept for older builds). Same bodies as in
-- 20261127221500_qatch_trial_pass / 20261127230500_qatch_game_credits (checked against the live project), plus the same rate limit.
create or replace function public.redeem_code_v2(p_code text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r public.codes%rowtype; v_until timestamptz;
begin
  if taza_private.rl_blocked('redeem') then raise exception 'rate_limited' using errcode = 'P0001'; end if;
  select * into r from public.codes where code = upper(trim(p_code)) and active
    and (until is null or until >= current_date) and (max_uses is null or uses < max_uses) for update;
  if not found then perform taza_private.rl_fail('redeem'); return null; end if;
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

create or replace function public.redeem_code_v3(p_code text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r public.codes%rowtype; v_until timestamptz; v_cr int; uid uuid := (select auth.uid());
begin
  if taza_private.rl_blocked('redeem') then raise exception 'rate_limited' using errcode = 'P0001'; end if;
  select * into r from public.codes where code = upper(trim(p_code)) and active
    and (until is null or until >= current_date) and (max_uses is null or uses < max_uses) for update;
  if not found then perform taza_private.rl_fail('redeem'); return null; end if;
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

-- ============ 2) paid questions on the server ============
-- data has the same shape as a cms/c_<id> doc's question part: {"add":[{"e":{...}}, ...]}.
create table if not exists public.paid_content(
  cat text primary key check (cat ~ '^[A-Za-z0-9_]{1,40}$'),
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 262144),
  updated_at timestamptz not null default now()
);
alter table public.paid_content enable row level security;
create policy paid_admin_read on public.paid_content for select to authenticated using ((select public.is_admin()));
create policy paid_writer_insert on public.paid_content for insert to authenticated with check ((select public.can_write()));
create policy paid_writer_update on public.paid_content for update to authenticated using ((select public.can_write())) with check ((select public.can_write()));
create policy paid_writer_delete on public.paid_content for delete to authenticated using ((select public.can_write()));

-- Returns {cat: data} for categories covered by codes the player already redeemed. A code past its «until» keeps
-- working for content already unlocked (until only limits new redeems); switching a code off (active=false) cuts it.
-- It does not count a use (the code was counted when redeemed). Wrong codes count as failed attempts.
create or replace function public.paid_fetch(p_codes text[]) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare cs text[]; res jsonb;
begin
  if coalesce(array_length(p_codes, 1), 0) = 0 then return '{}'::jsonb; end if;
  if array_length(p_codes, 1) > 20 then raise exception 'too_many'; end if;
  if taza_private.rl_blocked('paid') then raise exception 'rate_limited' using errcode = 'P0001'; end if;
  select array_agg(distinct c) into cs from public.codes k, unnest(k.cats) c
    where k.code = any(select upper(trim(x)) from unnest(p_codes) x) and k.active;
  if cs is null then perform taza_private.rl_fail('paid'); return '{}'::jsonb; end if;
  select coalesce(jsonb_object_agg(p.cat, p.data), '{}'::jsonb) into res from public.paid_content p where p.cat = any(cs);
  return res;
end $$;
revoke all on function public.paid_fetch(text[]) from public;
grant execute on function public.paid_fetch(text[]) to anon, authenticated;

-- Move a category's published added questions out of its public cms doc into paid_content (writers only).
-- Drafts and deleted entries stay in the doc so the control center keeps working with them.
-- Run it after finishing edits on a locked category, and again after any later edit.
create or replace function public.paid_protect(p_cat text) returns int
language plpgsql security definer set search_path = '' as $$
declare d jsonb; pub jsonb; rest jsonb;
begin
  if not coalesce(public.can_write(), false) then raise exception 'forbidden'; end if;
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
-- Move them back into the public doc (to edit them in the control center, or to make the category free).
create or replace function public.paid_unprotect(p_cat text) returns int
language plpgsql security definer set search_path = '' as $$
declare a jsonb; d jsonb;
begin
  if not coalesce(public.can_write(), false) then raise exception 'forbidden'; end if;
  select data->'add' into a from public.paid_content where cat = p_cat for update;
  if a is null or jsonb_typeof(a) <> 'array' then return 0; end if;
  select data into d from public.docs where path = 'cms/c_' || p_cat for update;
  if d is null then insert into public.docs(path, data) values ('cms/c_' || p_cat, jsonb_build_object('add', a));
  else update public.docs set data = jsonb_set(d, '{add}', coalesce(case when jsonb_typeof(d->'add') = 'array' then d->'add' end, '[]'::jsonb) || a) where path = 'cms/c_' || p_cat; end if;
  delete from public.paid_content where cat = p_cat;
  return jsonb_array_length(a);
end $$;
revoke all on function public.paid_protect(text) from public, anon;
revoke all on function public.paid_unprotect(text) from public, anon;
grant execute on function public.paid_protect(text) to authenticated;
grant execute on function public.paid_unprotect(text) to authenticated;

-- ============ 3) one SELECT policy per role ============
-- codes: before = codes_read (is_admin) OR codes_write FOR ALL (can_write, and can_write implies is_admin) -> select is is_admin.
drop policy if exists codes_write on public.codes;
create policy codes_insert on public.codes for insert to authenticated with check ((select public.can_write()));
create policy codes_update on public.codes for update to authenticated using ((select public.can_write())) with check ((select public.can_write()));
create policy codes_delete on public.codes for delete to authenticated using ((select public.can_write()));

-- discounts: same pattern.
drop policy if exists disc_write on public.discounts;
create policy disc_insert on public.discounts for insert to authenticated with check ((select public.can_write()));
create policy disc_update on public.discounts for update to authenticated using ((select public.can_write())) with check ((select public.can_write()));
create policy disc_delete on public.discounts for delete to authenticated using ((select public.can_write()));

-- docs: anon reads cms; authenticated reads cms or everything when admin.
drop policy if exists docs_public_read on public.docs;
drop policy if exists docs_admin_read on public.docs;
create policy docs_anon_read on public.docs for select to anon using (coll = 'cms');
create policy docs_auth_read on public.docs for select to authenticated using (coll = 'cms' or (select public.is_admin()));

-- game_sessions: own rows or admin.
drop policy if exists gs_admin_read on public.game_sessions;
drop policy if exists gs_own_read on public.game_sessions;
create policy gs_read on public.game_sessions for select to authenticated using (user_id = (select auth.uid()) or (select public.is_admin()));
