-- ------------------------------------------------------------
-- LOCATION DE CAMIONS : forfait par camion et demandes de location
-- Idempotent : peut être exécuté plusieurs fois. À exécuter après schema.sql.
-- ------------------------------------------------------------

-- Forfait de location par véhicule (à renseigner quand les prix sont connus)
alter table ressources add column if not exists prix_forfait integer check (prix_forfait is null or prix_forfait >= 0);

-- Les trois camions (ajoutés seulement s'ils n'existent pas encore)
insert into ressources (site_id, nom, type, attributs)
select 'ff40e43b-c7bd-457f-afaa-e17a5d594b82', 'Camion benne', 'vehicule', '{"categorie": "benne"}'
where not exists (select 1 from ressources where site_id = 'ff40e43b-c7bd-457f-afaa-e17a5d594b82' and nom = 'Camion benne');

insert into ressources (site_id, nom, type, attributs)
select 'ff40e43b-c7bd-457f-afaa-e17a5d594b82', 'Camion frigo', 'vehicule', '{"categorie": "frigo"}'
where not exists (select 1 from ressources where site_id = 'ff40e43b-c7bd-457f-afaa-e17a5d594b82' and nom = 'Camion frigo');

insert into ressources (site_id, nom, type, attributs)
select 'ff40e43b-c7bd-457f-afaa-e17a5d594b82', 'Camion citerne', 'vehicule', '{"categorie": "citerne"}'
where not exists (select 1 from ressources where site_id = 'ff40e43b-c7bd-457f-afaa-e17a5d594b82' and nom = 'Camion citerne');

-- Demandes de location envoyées par les clients (traitées ensuite par le personnel)
create table if not exists demandes_location (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references sites(id) on delete cascade,
  ressource_id uuid not null references ressources(id),
  nom_client text not null,
  telephone text not null,
  date_debut date not null,
  date_fin date not null,
  message text,
  statut text not null default 'en_attente' check (statut in ('en_attente', 'valide', 'rejete')),
  created_at timestamptz not null default now(),
  check (date_fin >= date_debut)
);

alter table demandes_location enable row level security;

drop policy if exists "personnel voit les demandes location" on demandes_location;
create policy "personnel voit les demandes location" on demandes_location
  for select using (est_membre(site_id, array['admin', 'gerant', 'caissier']));

drop policy if exists "personnel traite les demandes location" on demandes_location;
create policy "personnel traite les demandes location" on demandes_location
  for update using (est_membre(site_id, array['admin', 'gerant', 'caissier']))
  with check (est_membre(site_id, array['admin', 'gerant', 'caissier']));

-- Envoi public d'une demande (le client n'a pas de compte)
create or replace function creer_demande_location(
  p_site uuid, p_ressource uuid, p_nom text, p_telephone text,
  p_date_debut date, p_date_fin date, p_message text
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
begin
  if coalesce(trim(p_nom), '') = '' or coalesce(trim(p_telephone), '') = '' then
    raise exception 'Nom et numéro WhatsApp obligatoires';
  end if;
  if p_date_debut is null or p_date_fin is null or p_date_fin < p_date_debut then
    raise exception 'Dates de location invalides';
  end if;
  if not exists (
    select 1 from ressources
    where id = p_ressource and site_id = p_site and type = 'vehicule' and actif
  ) then
    raise exception 'Véhicule introuvable';
  end if;

  insert into demandes_location (site_id, ressource_id, nom_client, telephone, date_debut, date_fin, message)
  values (p_site, p_ressource, trim(p_nom), trim(p_telephone), p_date_debut, p_date_fin, nullif(trim(coalesce(p_message, '')), ''))
  returning id into v_id;

  return v_id;
end;
$$;

grant execute on function creer_demande_location(uuid, uuid, text, text, date, date, text) to anon, authenticated;
