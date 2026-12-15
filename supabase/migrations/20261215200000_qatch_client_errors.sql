-- v82: أخطاء اللعبة عند اللاعبين تنسجل عشان المدير يعرف لو شي خرب (بدون أي بيانات شخصية: نص الخطأ، الصفحة، نوع الجهاز/المتصفح).
create table if not exists public.client_errors (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  msg text not null check (char_length(msg) between 1 and 300),
  src text check (char_length(src) <= 200),
  line int check (line between 0 and 10000000),
  page text check (char_length(page) <= 40),
  ua text check (char_length(ua) <= 160)
);
alter table public.client_errors enable row level security;
create index if not exists client_errors_created_idx on public.client_errors(created_at desc);

drop policy if exists ce_insert on public.client_errors;
drop policy if exists ce_read on public.client_errors;
drop policy if exists ce_delete on public.client_errors;
create policy ce_insert on public.client_errors for insert to anon, authenticated with check (true);
create policy ce_read on public.client_errors for select to authenticated using ((select public.tab_ok('reports')));
create policy ce_delete on public.client_errors for delete to authenticated using ((select public.admin_role()) = 'super');
grant insert on public.client_errors to anon, authenticated;
grant select, delete on public.client_errors to authenticated;

-- ما يتكدّس: بحد أقصى 300 خطأ كل 10 دقايق، وكل شي أقدم من 30 يوم ينمسح
create or replace function public.client_errors_cap() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.client_errors where created_at > now() - interval '10 minutes') >= 300 then return null; end if;
  delete from public.client_errors where created_at < now() - interval '30 days';
  return new;
end $$;
revoke all on function public.client_errors_cap() from public, anon, authenticated;
drop trigger if exists client_errors_cap on public.client_errors;
create trigger client_errors_cap before insert on public.client_errors for each row execute function public.client_errors_cap();
