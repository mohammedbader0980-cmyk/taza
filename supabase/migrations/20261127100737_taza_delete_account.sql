create or replace function public.delete_my_account()
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare uid uuid := auth.uid();
begin
  if uid is null then return jsonb_build_object('ok',false,'why','auth'); end if;
  if exists(select 1 from public.admins where user_id=uid and not coalesce(disabled,false)) then
    return jsonb_build_object('ok',false,'why','admin');
  end if;
  delete from public.game_sessions where user_id=uid;
  delete from public.profiles where user_id=uid;
  delete from public.admins where user_id=uid;
  update public.docs set updated_by=null where updated_by=uid;
  delete from auth.users where id=uid;
  return jsonb_build_object('ok',true);
end $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
