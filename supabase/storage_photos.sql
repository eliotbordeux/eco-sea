-- =====================================================================
-- Eco-Sea - US5 : stockage des photos de signalements (Supabase Storage)
-- À coller dans Supabase > SQL Editor, puis "Run".
-- =====================================================================

-- Dossier (bucket) public "photos" : les photos sont visibles sur la carte
insert into storage.buckets (id, name, public)
values ('photos', 'photos', true)
on conflict (id) do nothing;

-- Tout le monde peut voir les photos
create policy "photos_lecture_publique" on storage.objects
  for select using (bucket_id = 'photos');

-- Seul un utilisateur connecté peut envoyer une photo, dans son propre dossier
create policy "photos_ajout_connecte" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
