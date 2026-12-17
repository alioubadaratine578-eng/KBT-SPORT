# Mise en route de l'application KBTgroup

## Variables d'environnement (Vercel → Settings → Environment Variables)
- `NEXT_PUBLIC_SUPABASE_URL` : https://tedqftzpcdnuvbwdsnoy.supabase.co
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` : la clé publishable de Supabase (Settings → API)
- `NEXT_PUBLIC_SITE_ID` : ff40e43b-c7bd-457f-afaa-e17a5d594b82 (site KBT SPORT)

Ne jamais mettre la clé `service_role` dans ces variables.

## Essai en local (sur ton ordinateur)
1. `npm install`
2. Créer `.env.local` à partir de `.env.example` et y mettre la clé.
3. `npm run dev`, puis ouvrir http://localhost:3000

## Limites connues avant mise en production
- Le serveur ne vérifie pas encore que la réservation de 2h couvre deux créneaux qui se suivent : c'est contrôlé seulement dans l'interface.
- Le site est fixé par `NEXT_PUBLIC_SITE_ID` ; il faudra un sélecteur de site.
- Pas encore de gestion des clients, des tarifs ni des indisponibilités dans l'interface.
