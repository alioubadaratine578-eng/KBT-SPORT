-- ------------------------------------------------------------
-- ABONNEMENTS SALLE : QR code mensuel par membre, renouvelé par le personnel
-- Idempotent. À exécuter après salle.sql et salle-photo.sql.
-- ------------------------------------------------------------

create table if not exists abonnements_qr (
  id uuid primary key default gen_random_uuid(),
  inscription_id uuid not null references inscriptions_salle(id) on delete cascade,
  site_id uuid not null references sites(id) on delete cascade,
  -- jeton aléatoire de 64 caractères : c'est lui qui est encodé dans le QR code
  token text not null unique default (replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '')),
  debut date not null,
  fin date not null,
  created_at timestamptz not null default now(),
  check (fin >= debut)
);

alter table abonnements_qr enable row level security;

drop policy if exists "personnel voit abonnements qr" on abonnements_qr;
create policy "personnel voit abonnements qr" on abonnements_qr
  for select using (est_membre(site_id, array['admin', 'gerant', 'caissier']));

drop policy if exists "personnel crée abonnements qr" on abonnements_qr;
create policy "personnel crée abonnements qr" on abonnements_qr
  for insert with check (est_membre(site_id, array['admin', 'gerant', 'caissier']));

-- Vérification publique : ce que voit celui qui scanne le QR (sans photo ni téléphone)
create or replace function verifier_qr(p_token text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'nom', i.nom_client,
    'formule', f.libelle,
    'debut', a.debut,
    'fin', a.fin,
    'valide', (a.fin >= (now() at time zone 'Africa/Dakar')::date and i.statut = 'valide')
  )
  from abonnements_qr a
  join inscriptions_salle i on i.id = a.inscription_id
  join formules_salle f on f.id = i.formule_id
  where a.token = p_token
$$;

grant execute on function verifier_qr(text) to anon, authenticated;

-- Photos lisibles par lien (le nom du fichier est un identifiant aléatoire, non devinable)
update storage.buckets set public = true where id = 'photos-membres';

-- Fiche complète pour le vigile : nom, téléphone, formule, paiement, photo et validité
create or replace function verifier_qr(p_token text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'nom', i.nom_client,
    'telephone', i.telephone,
    'formule', f.libelle,
    'matricule', 'KBT-SAL-' || upper(left(i.id::text, 8)),
    'montant', i.montant_inscription,
    'mode_paiement', i.mode_paiement,
    'photo_path', i.photo_path,
    'debut', a.debut,
    'fin', a.fin,
    'valide', (a.debut <= (now() at time zone 'Africa/Dakar')::date and a.fin >= (now() at time zone 'Africa/Dakar')::date and i.statut = 'valide')
  )
  from abonnements_qr a
  join inscriptions_salle i on i.id = a.inscription_id
  join formules_salle f on f.id = i.formule_id
  where a.token = p_token
$$;

grant execute on function verifier_qr(text) to anon, authenticated;
