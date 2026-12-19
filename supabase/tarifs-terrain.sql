-- ------------------------------------------------------------
-- TARIFS DU TERRAIN : avec ou sans projecteurs (prix à l'heure)
-- Idempotent : peut être exécuté plusieurs fois.
-- ------------------------------------------------------------

-- Renomme l'ancien tarif « Terrain complet » en « Avec projecteurs » (30 000 F/h)
update tarifs
set libelle = 'Avec projecteurs', prix_heure = 30000
where libelle = 'Terrain complet'
  and ressource_id in (
    select id from ressources
    where site_id = 'ff40e43b-c7bd-457f-afaa-e17a5d594b82' and nom = 'Terrain de foot'
  );

-- Ajoute le tarif sans projecteurs (15 000 F/h), s'il n'existe pas encore
insert into tarifs (ressource_id, libelle, prix_heure)
select r.id, 'Sans projecteurs', 15000
from ressources r
where r.site_id = 'ff40e43b-c7bd-457f-afaa-e17a5d594b82'
  and r.nom = 'Terrain de foot'
  and not exists (
    select 1 from tarifs t where t.ressource_id = r.id and t.libelle = 'Sans projecteurs'
  );
