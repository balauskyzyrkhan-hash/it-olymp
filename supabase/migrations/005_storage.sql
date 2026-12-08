-- =====================================================================
-- IT OLYMP — file storage for question images / audio and lesson media
-- Public read (so images show to students), only teachers/admins upload.
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880,
        array['image/png','image/jpeg','image/webp','image/gif','audio/mpeg','audio/ogg','audio/wav','audio/mp4'])
on conflict (id) do nothing;

create policy "media public read" on storage.objects for select using (bucket_id = 'media');
create policy "media staff upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.is_staff());
create policy "media staff update" on storage.objects for update to authenticated
  using (bucket_id = 'media' and public.is_staff());
create policy "media staff delete" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.is_staff());
