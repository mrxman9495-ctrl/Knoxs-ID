-- Knox ID private storage (Supabase Storage)
-- Run after schema.sql. Bucket is PRIVATE: no public links.
-- Path format: <user-uuid>/<file-name>

insert into storage.buckets (id, name, public)
values ('knox-documents', 'knox-documents', false)
on conflict (id) do nothing;

drop policy if exists "own files read" on storage.objects;
create policy "own files read" on storage.objects
  for select using (
    bucket_id = 'knox-documents'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "own files write" on storage.objects;
create policy "own files write" on storage.objects
  for insert with check (
    bucket_id = 'knox-documents'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "own files delete" on storage.objects;
create policy "own files delete" on storage.objects
  for delete using (
    bucket_id = 'knox-documents'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
