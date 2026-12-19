-- ------------------------------------------------------------
-- TERRAIN MINIFOOT : nom et tarifs (prix à l'heure)
-- Idempotent : peut être exécuté plusieurs fois.
-- ------------------------------------------------------------

-- Renomme le terrain en « Terrain Minifoot »
update ressources
set nom = 'Terrain Minifoot'
where site_id = 'ff40e43b-c7bd-457f-afaa-e17a5d594b82'
  and nom in ('Terrain de foot', 'Terrain Minifoot');

-- Formule avec projecteur : 30 000 F/h
update tarifs
set libelle = 'Terrain complet avec projecteur', prix_heure = 30000
where libelle in ('Terrain complet', 'Avec projecteurs', 'Terrain complet avec projecteur')
  and ressource_id in (
    select id from ressources
    where site_id = 'ff40e43b-c7bd-457f-afaa-e17a5d594b82' and nom = 'Terrain Minifoot'
  );

-- Formule sans projecteur : 15 000 F/h
update tarifs
set libelle = 'Terrain sans projecteur', prix_heure = 15000
where libelle in ('Sans projecteurs', 'Terrain sans projecteur')
  and ressource_id in (
    select id from ressources
    where site_id = 'ff40e43b-c7bd-457f-afaa-e17a5d594b82' and nom = 'Terrain Minifoot'
  );

-- Ajoute les formules manquantes, si elles n'existent pas encore
insert into tarifs (ressource_id, libelle, prix_heure)
select r.id, 'Terrain complet avec projecteur', 30000
from ressources r
where r.site_id = 'ff40e43b-c7bd-457f-afaa-e17a5d594b82' and r.nom = 'Terrain Minifoot'
  and not exists (select 1 from tarifs t where t.ressource_id = r.id and t.libelle = 'Terrain complet avec projecteur');

insert into tarifs (ressource_id, libelle, prix_heure)
select r.id, 'Terrain sans projecteur', 15000
from ressources r
where r.site_id = 'ff40e43b-c7bd-457f-afaa-e17a5d594b82' and r.nom = 'Terrain Minifoot'
  and not exists (select 1 from tarifs t where t.ressource_id = r.id and t.libelle = 'Terrain sans projecteur');
