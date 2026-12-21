-- ------------------------------------------------------------
-- SALLE : photo d'identité du membre (demandée à l'abonnement)
-- Idempotent. À exécuter après salle.sql et salle-especes.sql.
-- ------------------------------------------------------------

alter table inscriptions_salle add column if not exists photo_path text;

-- Bucket privé pour les photos (5 Mo max, images seulement)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos-membres', 'photos-membres', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = false, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

-- Envoi public : le client peut déposer une photo (le nom du fichier commence par l'identifiant de l'inscription)
drop policy if exists "clients envoient photo membre" on storage.objects;
create policy "clients envoient photo membre" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'photos-membres');

-- Lecture : seulement le personnel rattaché au site
drop policy if exists "personnel voit photos membres" on storage.objects;
create policy "personnel voit photos membres" on storage.objects
  for select to authenticated
  using (bucket_id = 'photos-membres' and exists (select 1 from membres_site m where m.user_id = auth.uid()));

-- Rattache la photo à l'inscription, une seule fois, et seulement si le nom du fichier correspond
create or replace function definir_photo_inscription(p_id uuid, p_path text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update inscriptions_salle
     set photo_path = p_path
   where id = p_id
     and photo_path is null
     and p_path like p_id::text || '.%';
  if not found then
    raise exception 'Inscription introuvable ou photo déjà envoyée';
  end if;
end;
$$;

grant execute on function definir_photo_inscription(uuid, text) to anon, authenticated;
