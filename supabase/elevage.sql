-- ------------------------------------------------------------
-- ÉLEVAGE : commandes d'animaux envoyées par les clients
-- Idempotent : peut être exécuté plusieurs fois. À exécuter après schema.sql.
-- ------------------------------------------------------------

create table if not exists commandes_elevage (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references sites(id) on delete cascade,
  nom_client text not null,
  telephone text not null,
  animal text not null,
  quantite integer not null default 1 check (quantite between 1 and 1000),
  date_souhaitee date,
  message text,
  statut text not null default 'en_attente' check (statut in ('en_attente', 'valide', 'rejete')),
  created_at timestamptz not null default now()
);

alter table commandes_elevage enable row level security;

drop policy if exists "personnel voit les commandes elevage" on commandes_elevage;
create policy "personnel voit les commandes elevage" on commandes_elevage
  for select using (est_membre(site_id, array['admin', 'gerant', 'caissier']));

drop policy if exists "personnel traite les commandes elevage" on commandes_elevage;
create policy "personnel traite les commandes elevage" on commandes_elevage
  for update using (est_membre(site_id, array['admin', 'gerant', 'caissier']))
  with check (est_membre(site_id, array['admin', 'gerant', 'caissier']));

-- Envoi public d'une commande (le client n'a pas de compte)
create or replace function creer_commande_elevage(
  p_site uuid, p_nom text, p_telephone text, p_animal text,
  p_quantite integer, p_date_souhaitee date, p_message text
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
  if coalesce(trim(p_animal), '') = '' then
    raise exception 'Animal demandé obligatoire';
  end if;
  if p_quantite is null or p_quantite < 1 or p_quantite > 1000 then
    raise exception 'Quantité invalide';
  end if;

  insert into commandes_elevage (site_id, nom_client, telephone, animal, quantite, date_souhaitee, message)
  values (p_site, trim(p_nom), trim(p_telephone), trim(p_animal), p_quantite, p_date_souhaitee,
          nullif(trim(coalesce(p_message, '')), ''))
  returning id into v_id;

  return v_id;
end;
$$;

grant execute on function creer_commande_elevage(uuid, text, text, text, integer, date, text) to anon, authenticated;
