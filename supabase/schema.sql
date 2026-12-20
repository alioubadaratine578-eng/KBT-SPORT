-- ============================================================
-- KBTgroup — Phase 1 : sites, membres, clients, ressources, réservations
-- À exécuter dans Supabase > SQL Editor (une seule fois, sur un projet de test d'abord)
-- ============================================================

create extension if not exists btree_gist;

-- ------------------------------------------------------------
-- TABLES
-- ------------------------------------------------------------

create table sites (
  id uuid primary key default gen_random_uuid(),
  nom text not null,
  adresse text,
  created_at timestamptz not null default now()
);

-- Qui travaille sur quel site, et avec quel rôle
create table membres_site (
  user_id uuid not null references auth.users(id) on delete cascade,
  site_id uuid not null references sites(id) on delete cascade,
  role text not null check (role in ('admin', 'gerant', 'caissier', 'coach')),
  primary key (user_id, site_id)
);

-- Clients (un client appartient à un site ; un compte client peut être lié)
create table clients (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references sites(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  nom text not null,
  telephone text not null,
  email text,
  notes text,
  created_at timestamptz not null default now(),
  unique (site_id, telephone)
);

-- Tout ce qui se réserve : terrains, salles, véhicules…
-- Les champs propres à chaque type (ex : immatriculation d'un véhicule) vont dans « attributs »
create table ressources (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references sites(id) on delete cascade,
  nom text not null,
  type text not null check (type in ('terrain', 'salle', 'vehicule', 'autre')),
  attributs jsonb not null default '{}'::jsonb,
  actif boolean not null default true
);

-- Tarifs par ressource (ex : « Terrain complet » 30 000 F/h)
create table tarifs (
  id uuid primary key default gen_random_uuid(),
  ressource_id uuid not null references ressources(id) on delete cascade,
  libelle text not null,
  prix_heure integer not null check (prix_heure >= 0)
);

-- Périodes où une ressource n'est pas disponible (fermeture, location, travaux…)
create table indisponibilites (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references sites(id) on delete cascade,
  ressource_id uuid references ressources(id) on delete cascade, -- null = tout le site
  debut timestamptz not null,
  fin timestamptz not null,
  motif text not null,
  check (fin > debut)
);

create table reservations (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references sites(id) on delete cascade,
  ressource_id uuid not null references ressources(id),
  client_id uuid references clients(id) on delete set null,
  nom_client text not null,
  telephone text not null,
  equipe_a text,
  equipe_b text,
  debut timestamptz not null,
  fin timestamptz not null,
  prix_total integer not null check (prix_total >= 0),
  acompte integer not null check (acompte >= 0),
  mode_paiement text not null check (mode_paiement in ('wave', 'orange_money', 'especes', 'autre')),
  statut text not null default 'en_attente' check (statut in ('en_attente', 'valide', 'rejete', 'annule')),
  expire_at timestamptz,
  created_at timestamptz not null default now(),
  check (fin > debut),
  -- Impossible de réserver deux fois la même ressource sur un créneau qui se chevauche
  exclude using gist (ressource_id with =, tstzrange(debut, fin) with &&)
    where (statut in ('en_attente', 'valide'))
);

-- ------------------------------------------------------------
-- FONCTION D'AIDE : l'utilisateur connecté est-il membre du site (avec un rôle donné) ?
-- ------------------------------------------------------------

create or replace function est_membre(p_site uuid, p_roles text[] default null)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from membres_site m
    where m.user_id = auth.uid()
      and m.site_id = p_site
      and (p_roles is null or m.role = any (p_roles))
  );
$$;

-- ------------------------------------------------------------
-- ROW LEVEL SECURITY : par défaut, rien n'est accessible
-- ------------------------------------------------------------

alter table sites enable row level security;
alter table membres_site enable row level security;
alter table clients enable row level security;
alter table ressources enable row level security;
alter table tarifs enable row level security;
alter table indisponibilites enable row level security;
alter table reservations enable row level security;

-- Sites
create policy "membres voient leurs sites" on sites
  for select using (est_membre(id));
create policy "admins gèrent les sites" on sites
  for all using (est_membre(id, array['admin'])) with check (est_membre(id, array['admin']));

-- Membres du personnel
create policy "voir ses rattachements" on membres_site
  for select using (user_id = auth.uid() or est_membre(site_id, array['admin']));
create policy "admins gèrent les membres" on membres_site
  for all using (est_membre(site_id, array['admin'])) with check (est_membre(site_id, array['admin']));

-- Clients : le personnel voit ses clients, un client voit sa propre fiche
create policy "personnel voit les clients" on clients
  for select using (est_membre(site_id));
create policy "client voit sa fiche" on clients
  for select using (user_id = auth.uid());
create policy "personnel gère les clients" on clients
  for all using (est_membre(site_id, array['admin', 'gerant', 'caissier']))
  with check (est_membre(site_id, array['admin', 'gerant', 'caissier']));

-- Ressources et tarifs : lisibles par tout le monde (pas de données personnelles)
create policy "ressources visibles" on ressources
  for select using (actif or est_membre(site_id));
create policy "gérants gèrent les ressources" on ressources
  for all using (est_membre(site_id, array['admin', 'gerant']))
  with check (est_membre(site_id, array['admin', 'gerant']));

create policy "tarifs visibles" on tarifs
  for select using (true);
create policy "gérants gèrent les tarifs" on tarifs
  for all using (exists (select 1 from ressources r where r.id = ressource_id and est_membre(r.site_id, array['admin', 'gerant'])))
  with check (exists (select 1 from ressources r where r.id = ressource_id and est_membre(r.site_id, array['admin', 'gerant'])));

-- Indisponibilités
create policy "personnel voit les indisponibilités" on indisponibilites
  for select using (est_membre(site_id));
create policy "gérants gèrent les indisponibilités" on indisponibilites
  for all using (est_membre(site_id, array['admin', 'gerant']))
  with check (est_membre(site_id, array['admin', 'gerant']));

-- Réservations : aucun accès anonyme direct (numéros de téléphone). Le public passe par les fonctions ci-dessous.
create policy "personnel voit les réservations" on reservations
  for select using (est_membre(site_id));
create policy "client voit ses réservations" on reservations
  for select using (client_id in (select id from clients where user_id = auth.uid()));
create policy "personnel crée des réservations" on reservations
  for insert with check (est_membre(site_id, array['admin', 'gerant', 'caissier']));
create policy "personnel modifie les réservations" on reservations
  for update using (est_membre(site_id, array['admin', 'gerant', 'caissier']))
  with check (est_membre(site_id, array['admin', 'gerant', 'caissier']));
create policy "gérants suppriment des réservations" on reservations
  for delete using (est_membre(site_id, array['admin', 'gerant']));

-- ------------------------------------------------------------
-- FONCTIONS PUBLIQUES (accessibles sans compte, sans exposer de données personnelles)
-- ------------------------------------------------------------

-- Créneaux déjà occupés sur une plage de dates (uniquement dates et statut, pas de noms)
create or replace function creneaux_occupes(p_site uuid, p_debut timestamptz, p_fin timestamptz)
returns table (ressource_id uuid, debut timestamptz, fin timestamptz, motif text)
language sql
stable
security definer
set search_path = public
as $$
  select r.ressource_id, r.debut, r.fin, 'reserve'::text
  from reservations r
  where r.site_id = p_site
    and r.statut in ('en_attente', 'valide')
    and tstzrange(r.debut, r.fin) && tstzrange(p_debut, p_fin)
  union all
  select i.ressource_id, i.debut, i.fin, i.motif
  from indisponibilites i
  where i.site_id = p_site
    and tstzrange(i.debut, i.fin) && tstzrange(p_debut, p_fin);
$$;

-- Création d'une réservation par le public : contrôles côté serveur
create or replace function creer_reservation_publique(
  p_site uuid,
  p_ressource uuid,
  p_tarif uuid,
  p_debut timestamptz,
  p_duree_heures integer,
  p_nom text,
  p_telephone text,
  p_equipe_a text,
  p_equipe_b text,
  p_mode text
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_prix integer;
  v_fin timestamptz;
  v_id uuid;
begin
  if p_duree_heures not in (1, 2) then
    raise exception 'Durée invalide (1 ou 2 heures)';
  end if;
  if p_debut <= now() then
    raise exception 'Le créneau doit être dans le futur';
  end if;
  if coalesce(trim(p_nom), '') = '' or coalesce(trim(p_telephone), '') = '' then
    raise exception 'Nom et téléphone obligatoires';
  end if;
  if p_mode not in ('wave', 'orange_money') then
    raise exception 'Mode de paiement invalide';
  end if;
  if not exists (select 1 from ressources r where r.id = p_ressource and r.site_id = p_site and r.actif) then
    raise exception 'Ressource introuvable';
  end if;

  select t.prix_heure into v_prix
  from tarifs t
  where t.id = p_tarif and t.ressource_id = p_ressource;
  if v_prix is null then
    raise exception 'Tarif introuvable';
  end if;

  v_fin := p_debut + make_interval(hours => p_duree_heures);

  if exists (
    select 1 from indisponibilites i
    where i.site_id = p_site
      and (i.ressource_id is null or i.ressource_id = p_ressource)
      and tstzrange(i.debut, i.fin) && tstzrange(p_debut, v_fin)
  ) then
    raise exception 'Ce créneau est indisponible';
  end if;

  begin
    insert into reservations (
      site_id, ressource_id, nom_client, telephone, equipe_a, equipe_b,
      debut, fin, prix_total, acompte, mode_paiement, statut, expire_at
    ) values (
      p_site, p_ressource, trim(p_nom), trim(p_telephone), p_equipe_a, p_equipe_b,
      p_debut, v_fin, v_prix * p_duree_heures, (v_prix * p_duree_heures) / 2, p_mode,
      'en_attente', now() + interval '1 hour'
    )
    returning id into v_id;
  exception when exclusion_violation then
    raise exception 'Ce créneau vient d''être réservé';
  end;

  return v_id;
end;
$$;

revoke all on function creer_reservation_publique(uuid, uuid, uuid, timestamptz, integer, text, text, text, text, text) from public;
grant execute on function creer_reservation_publique(uuid, uuid, uuid, timestamptz, integer, text, text, text, text, text) to anon, authenticated;

revoke all on function creneaux_occupes(uuid, timestamptz, timestamptz) from public;
grant execute on function creneaux_occupes(uuid, timestamptz, timestamptz) to anon, authenticated;

-- ------------------------------------------------------------
-- EXPIRATION DES RÉSERVATIONS EN ATTENTE (à activer dans Database > Extensions : pg_cron)
-- ------------------------------------------------------------
-- select cron.schedule(
--   'expirer-reservations', '* * * * *',
--   $$ update reservations set statut = 'rejete'
--      where statut = 'en_attente' and expire_at < now() $$
-- );

-- ------------------------------------------------------------
-- SUPPRESSION AUTOMATIQUE (tous les secteurs) :
--  - terrain : en attente créée il y a plus de 3 jours ; validée/rejetée/annulée
--    dont le créneau est terminé depuis plus de 3 jours ;
--  - camions : en attente créée il y a plus de 3 jours ; validée/rejetée dont
--    la période de location est terminée depuis plus de 3 jours ;
--  - salle : seules les demandes en attente créées il y a plus de 3 jours
--    (les inscriptions validées n'ont pas de date de fin et sont conservées).
-- ------------------------------------------------------------
create or replace function nettoyer_demandes_anciennes()
returns void
language plpgsql
security definer set search_path = public
as $$
begin
  delete from reservations
    where statut = 'en_attente' and created_at < now() - interval '3 days';
  delete from reservations
    where statut in ('valide', 'rejete', 'annule') and fin < now() - interval '3 days';

  delete from demandes_location
    where statut = 'en_attente' and created_at < now() - interval '3 days';
  delete from demandes_location
    where statut in ('valide', 'rejete') and date_fin < current_date - 3;

  delete from inscriptions_salle
    where statut = 'en_attente' and created_at < now() - interval '3 days';
end;
$$;

revoke all on function nettoyer_demandes_anciennes() from public;

-- À activer après pg_cron (tous les jours à 3h, heure UTC) :
-- select cron.schedule(
--   'nettoyer-demandes-anciennes', '0 3 * * *',
--   $$ select nettoyer_demandes_anciennes() $$
-- );

-- ------------------------------------------------------------
-- PREMIER ADMINISTRATEUR (à adapter, après création du compte dans Authentication > Users)
-- ------------------------------------------------------------
-- insert into sites (nom, adresse) values ('KBT SPORT', 'Karang Poste') returning id;
-- insert into membres_site (user_id, site_id, role)
-- values ('UUID_DU_COMPTE', 'UUID_DU_SITE', 'admin');
