insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media','media', true, 5242880, array['image/png','image/jpeg','image/webp','image/gif','audio/mpeg','audio/mp4','audio/ogg','audio/wav'])
on conflict (id) do nothing;
create policy media_admin_insert on storage.objects for insert to authenticated with check (bucket_id = 'media' and (select public.can_write()));
create policy media_admin_update on storage.objects for update to authenticated using (bucket_id = 'media' and (select public.can_write())) with check (bucket_id = 'media' and (select public.can_write()));
create policy media_admin_delete on storage.objects for delete to authenticated using (bucket_id = 'media' and (select public.can_write()));
