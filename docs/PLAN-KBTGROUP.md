# KBTgroup : plan de la plateforme

## Choix retenus
- **Base de données et accès :** Supabase (PostgreSQL), avec des règles d'accès par ligne (RLS).
- **Utilisateurs :** personnel avec rôles par site (admin, gérant, caissier, coach), et clients avec un espace personnel.
- **Périmètre :** plusieurs sites, gérés séparément et consolidés.
- **Première étape :** réservations + clients.

## Phase 1 (en cours) : réservations et clients
- Tables : sites, membres, clients, ressources, tarifs, indisponibilités, réservations (`supabase/schema.sql`).
- Règles d'accès : le personnel ne voit que les données de ses sites ; le public ne voit jamais les noms ni les téléphones.
- Réservation publique via une fonction serveur (contrôle de la durée, des tarifs, des indisponibilités et des chevauchements).
- Expiration automatique des réservations non payées (pg_cron, après 30 minutes).
- Interface : site public (réservation) et espace personnel (tableau des réservations, clients, validation des paiements).

## Phase 1b : location de voitures (prochaine)
- Véhicules comme ressources réservables (`ressources.type = 'vehicule'`, détails dans `attributs` : immatriculation, marque, kilométrage).
- Contrat de location, caution, état des lieux (départ et retour), kilométrage, retours en retard.
- Réutilise le planning et les réservations de la phase 1 : un véhicule ne peut pas être loué deux fois sur la même période.

## Phase 1c : élevage, ventes
- Animaux (identifiant, espèce, date de naissance, état), lots et ventes.
- Factures de vente et historique par client.
- Le suivi sanitaire, l'alimentation et la production viendront après les ventes.

## Phase 2 : finances
- Encaissements (acomptes, paiements, espèces) et dépenses, par site.
- Tableau de bord de rentabilité, consolidé pour le groupe.

## Phase 3 : stock et clients avancés
- Matériel, entretien, achats.
- Factures et historique client.

## Phase 4 : ressources humaines
- Employés, présences, paie.
- Données sensibles : à traiter avec un accès très restreint et une vérification juridique (protection des données personnelles au Sénégal).

## Points à décider plus tard
- Un client appartient à un site pour l'instant. Si un même client doit être reconnu sur plusieurs sites, il faudra une fiche client au niveau du groupe.
- Paiements en ligne automatiques (Wave, Orange Money) : pour l'instant, la validation reste manuelle.
