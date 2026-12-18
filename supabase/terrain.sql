-- ------------------------------------------------------------
-- TERRAIN DE FOOT : ressource et tarif (site KBT SPORT)
-- À exécuter dans Supabase > SQL Editor, après schema.sql.
-- Sans danger à relancer : rien n'est ajouté si le terrain existe déjà.
-- ------------------------------------------------------------

insert into ressources (site_id, nom, type, attributs)
select 'ff40e43b-c7bd-457f-afaa-e17a5d594b82', 'Terrain de foot', 'terrain', '{}'
where not exists (
  select 1 from ressources
  where site_id = 'ff40e43b-c7bd-457f-afaa-e17a5d594b82'
    and nom = 'Terrain de foot'
);

insert into tarifs (ressource_id, libelle, prix_heure)
select r.id, 'Terrain complet', 30000
from ressources r
where r.site_id = 'ff40e43b-c7bd-457f-afaa-e17a5d594b82'
  and r.nom = 'Terrain de foot'
  and not exists (select 1 from tarifs t where t.ressource_id = r.id);
