-- ------------------------------------------------------------
-- SALLE DE SPORT : formules (abonnement ou séance) et inscriptions
-- À exécuter une fois dans Supabase > SQL Editor, après schema.sql
-- ------------------------------------------------------------

-- Formules proposées par la salle
create table if not exists formules_salle (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references sites(id) on delete cascade,
  type text not null check (type in ('abonnement', 'seance')),
  libelle text not null,
  frais_inscription integer not null check (frais_inscription >= 0),
  -- abonnement : mensualité ; séance : prix d'une séance
  prix_periodique integer not null check (prix_periodique >= 0),
  actif boolean not null default true
);

-- Demandes d'inscription envoyées par les clients (validées ensuite par le personnel)
create table if not exists inscriptions_salle (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references sites(id) on delete cascade,
  formule_id uuid not null references formules_salle(id),
  nom_client text not null,
  telephone text not null,
  mode_paiement text not null check (mode_paiement in ('wave', 'orange_money')),
  montant_inscription integer not null,
  statut text not null default 'en_attente' check (statut in ('en_attente', 'valide', 'rejete')),
  created_at timestamptz not null default now()
);

alter table formules_salle enable row level security;
alter table inscriptions_salle enable row level security;

-- Formules visibles par tout le monde, gérées par les gérants
create policy "formules visibles" on formules_salle
  for select using (actif or est_membre(site_id));
create policy "gérants gèrent les formules" on formules_salle
  for all using (est_membre(site_id, array['admin', 'gerant']))
  with check (est_membre(site_id, array['admin', 'gerant']));

-- Inscriptions : seul le personnel les voit et les traite
create policy "personnel voit les inscriptions" on inscriptions_salle
  for select using (est_membre(site_id, array['admin', 'gerant', 'caissier']));
create policy "personnel valide les inscriptions" on inscriptions_salle
  for update using (est_membre(site_id, array['admin', 'gerant', 'caissier']))
  with check (est_membre(site_id, array['admin', 'gerant', 'caissier']));

-- Envoi public d'une inscription (le client n'a pas de compte)
create or replace function creer_inscription_salle(
  p_site uuid, p_formule uuid, p_nom text, p_telephone text, p_mode text
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_formule formules_salle%rowtype;
  v_id uuid;
begin
  if coalesce(trim(p_nom), '') = '' or coalesce(trim(p_telephone), '') = '' then
    raise exception 'Nom et numéro WhatsApp obligatoires';
  end if;

  select * into v_formule from formules_salle
  where id = p_formule and site_id = p_site and actif;
  if not found then
    raise exception 'Formule introuvable';
  end if;

  insert into inscriptions_salle (site_id, formule_id, nom_client, telephone, mode_paiement, montant_inscription)
  values (p_site, p_formule, trim(p_nom), trim(p_telephone), p_mode, v_formule.frais_inscription)
  returning id into v_id;

  return v_id;
end;
$$;

grant execute on function creer_inscription_salle(uuid, uuid, text, text, text) to anon, authenticated;

-- ------------------------------------------------------------
-- DONNÉES DE LA SALLE (site KBT SPORT)
-- ------------------------------------------------------------
insert into formules_salle (site_id, type, libelle, frais_inscription, prix_periodique)
values
  ('ff40e43b-c7bd-457f-afaa-e17a5d594b82', 'abonnement', 'Abonnement mensuel', 7500, 2500),
  ('ff40e43b-c7bd-457f-afaa-e17a5d594b82', 'seance', 'Paiement par séance', 5000, 300);
