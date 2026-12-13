-- v71: فريق الإدارة
-- 1) أقسام لكل شخص (tabs): لو انحطت، الشخص يشوف بس هذي الأقسام من أقسام دوره
-- 2) يحتاج موافقة (review): تعديلات المحتوى والإعدادات تروح مسودة draft/… لين يوافق المدير العام
-- 3) مهام الفريق team_tasks

alter table public.admins add column if not exists tabs text[] check (tabs is null or cardinality(tabs) <= 40);
alter table public.admins add column if not exists review boolean not null default false;

-- ينشر على طول؟ (يكتب ومو محتاج موافقة، أو مدير عام)
create or replace function public.can_publish() returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select a.role <> 'support' and (a.role = 'super' or not a.review)
    from public.admins a where a.user_id = (select auth.uid()) and not a.disabled), false);
$$;
-- هل أقسام الشخص تسمح له يعدّل هذا الملف؟
create or replace function public.doc_tab_ok(p text) returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select case
      when a.role = 'super' or a.tabs is null then true
      when p = 'cms/c__hrf' then 'hrf' = any(a.tabs)
      when p = 'cms/c__top' then 'top' = any(a.tabs)
      when p = 'cms/cfg' then 'set' = any(a.tabs) or 'daily' = any(a.tabs) or 'groups' = any(a.tabs)
      when p like 'cms/c\_%' then 'cats' = any(a.tabs) or 'qs' = any(a.tabs) or 'feud' = any(a.tabs) or 'groups' = any(a.tabs)
      else true end
    from public.admins a where a.user_id = (select auth.uid()) and not a.disabled), false);
$$;
revoke all on function public.can_publish() from public, anon;
revoke all on function public.doc_tab_ok(text) from public, anon;
grant execute on function public.can_publish() to authenticated;
grant execute on function public.doc_tab_ok(text) to authenticated;

-- الكتابة على docs: محتوى اللعبة (cms) يحتاج نشر مباشر وأقسام تسمح. المسودات: صاحبها أو المدير العام.
drop policy if exists docs_writer_insert on public.docs;
drop policy if exists docs_writer_update on public.docs;
drop policy if exists docs_writer_delete on public.docs;
create policy docs_writer_insert on public.docs for insert to authenticated with check (
  (select public.can_write()) and (coll <> 'cms' or ((select public.can_publish()) and public.doc_tab_ok(path))));
create policy docs_writer_update on public.docs for update to authenticated
  using ((select public.can_write()) and (coll <> 'cms' or ((select public.can_publish()) and public.doc_tab_ok(path)))
    and (coll <> 'draft' or updated_by = (select auth.uid()) or (select public.admin_role()) = 'super'))
  with check ((select public.can_write()) and (coll <> 'cms' or ((select public.can_publish()) and public.doc_tab_ok(path))));
create policy docs_writer_delete on public.docs for delete to authenticated
  using ((select public.can_write()) and (coll <> 'cms' or ((select public.can_publish()) and public.doc_tab_ok(path)))
    and (coll <> 'draft' or updated_by = (select auth.uid()) or (select public.admin_role()) = 'super'));

-- قائمة المديرين مع الأقسام والموافقة
drop function if exists public.admin_list();
create function public.admin_list() returns table(user_id uuid, email text, role text, disabled boolean, created_at timestamptz, last_sign_in timestamptz, tabs text[], review boolean)
language plpgsql stable security definer set search_path = '' as $$
begin
  if public.admin_role() is distinct from 'super' then raise exception 'forbidden'; end if;
  return query select a.user_id, u.email::text, a.role, a.disabled, a.created_at, u.last_sign_in_at, a.tabs, a.review
    from public.admins a join auth.users u on u.id = a.user_id order by a.created_at;
end $$;
create or replace function public.admin_set_extra(p_email text, p_tabs text[], p_review boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare uid uuid;
begin
  if public.admin_role() is distinct from 'super' then raise exception 'forbidden'; end if;
  select id into uid from auth.users where lower(email) = lower(trim(p_email)) limit 1;
  if uid is null then return 'no_user'; end if;
  if uid = (select auth.uid()) then return 'self'; end if;
  update public.admins set tabs = case when p_tabs is null or cardinality(p_tabs) = 0 then null else p_tabs end,
    review = coalesce(p_review, false) where user_id = uid;
  return 'ok';
end $$;
-- أعضاء الفريق (أي مدير يشوفهم عشان يوزّع المهام)
create or replace function public.team_list() returns table(user_id uuid, email text, role text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not coalesce(public.is_admin(), false) then raise exception 'forbidden'; end if;
  return query select a.user_id, u.email::text, a.role from public.admins a join auth.users u on u.id = a.user_id
    where not a.disabled order by a.created_at;
end $$;
revoke all on function public.admin_list() from public, anon;
revoke all on function public.admin_set_extra(text,text[],boolean) from public, anon;
revoke all on function public.team_list() from public, anon;
grant execute on function public.admin_list() to authenticated;
grant execute on function public.admin_set_extra(text,text[],boolean) to authenticated;
grant execute on function public.team_list() to authenticated;

-- مهام الفريق
create table if not exists public.team_tasks (
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) between 1 and 140),
  note text check (char_length(note) <= 600),
  assignee uuid references auth.users(id) on delete set null,
  due date,
  status text not null default 'todo' check (status in ('todo','doing','done')),
  created_by uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.team_tasks enable row level security;
create index if not exists team_tasks_assignee_idx on public.team_tasks(assignee);
create index if not exists team_tasks_created_by_idx on public.team_tasks(created_by);
drop policy if exists tt_read on public.team_tasks;
drop policy if exists tt_insert on public.team_tasks;
drop policy if exists tt_update on public.team_tasks;
drop policy if exists tt_delete on public.team_tasks;
create policy tt_read on public.team_tasks for select to authenticated using ((select public.is_admin()));
create policy tt_insert on public.team_tasks for insert to authenticated
  with check ((select public.is_admin()) and created_by = (select auth.uid()));
create policy tt_update on public.team_tasks for update to authenticated
  using ((select public.is_admin()) and ((select public.admin_role()) = 'super' or created_by = (select auth.uid()) or assignee = (select auth.uid())))
  with check ((select public.is_admin()));
create policy tt_delete on public.team_tasks for delete to authenticated
  using ((select public.admin_role()) = 'super' or created_by = (select auth.uid()));
grant select, insert, update, delete on public.team_tasks to authenticated;

-- v71b: الموافقة لكل الأقسام: الأكواد والخصومات والأسئلة المدفوعة وحالة الطلبات تحتاج نشر مباشر (مو موظف «يحتاج موافقة»)
drop policy if exists codes_insert on public.codes;
drop policy if exists codes_update on public.codes;
drop policy if exists codes_delete on public.codes;
create policy codes_insert on public.codes for insert to authenticated with check ((select public.can_publish()));
create policy codes_update on public.codes for update to authenticated using ((select public.can_publish())) with check ((select public.can_publish()));
create policy codes_delete on public.codes for delete to authenticated using ((select public.can_publish()));
drop policy if exists disc_insert on public.discounts;
drop policy if exists disc_update on public.discounts;
drop policy if exists disc_delete on public.discounts;
create policy disc_insert on public.discounts for insert to authenticated with check ((select public.can_publish()));
create policy disc_update on public.discounts for update to authenticated using ((select public.can_publish())) with check ((select public.can_publish()));
create policy disc_delete on public.discounts for delete to authenticated using ((select public.can_publish()));
drop policy if exists paid_writer_insert on public.paid_content;
drop policy if exists paid_writer_update on public.paid_content;
drop policy if exists paid_writer_delete on public.paid_content;
create policy paid_writer_insert on public.paid_content for insert to authenticated with check ((select public.can_publish()));
create policy paid_writer_update on public.paid_content for update to authenticated using ((select public.can_publish())) with check ((select public.can_publish()));
create policy paid_writer_delete on public.paid_content for delete to authenticated using ((select public.can_publish()));
drop policy if exists orders_admin_update on public.orders;
create policy orders_admin_update on public.orders for update to authenticated
  using (public.admin_role() in ('super','marketing','support') and (public.admin_role() = 'support' or public.can_publish()))
  with check (public.admin_role() in ('super','marketing','support') and (public.admin_role() = 'support' or public.can_publish()));
create or replace function public.paid_protect(p_cat text) returns int
language plpgsql security definer set search_path = '' as $$
declare d jsonb; pub jsonb; rest jsonb;
begin
  if not coalesce(public.can_publish(), false) then raise exception 'forbidden'; end if;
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
  if not coalesce(public.can_publish(), false) then raise exception 'forbidden'; end if;
  select data->'add' into a from public.paid_content where cat = p_cat for update;
  if a is null or jsonb_typeof(a) <> 'array' then return 0; end if;
  select data into d from public.docs where path = 'cms/c_' || p_cat for update;
  if d is null then insert into public.docs(path, data) values ('cms/c_' || p_cat, jsonb_build_object('add', a));
  else update public.docs set data = jsonb_set(d, '{add}', coalesce(case when jsonb_typeof(d->'add') = 'array' then d->'add' end, '[]'::jsonb) || a) where path = 'cms/c_' || p_cat; end if;
  delete from public.paid_content where cat = p_cat;
  return jsonb_array_length(a);
end $$;
