-- ------------------------------------------------------------
-- SALLE : ajoute le paiement en espèces au choix du mode de paiement
-- Idempotent : peut être exécuté plusieurs fois.
-- ------------------------------------------------------------

-- Supprime l'ancienne contrainte sur mode_paiement, quel que soit son nom
do $$
declare c record;
begin
  for c in
    select conname from pg_constraint
    where conrelid = 'inscriptions_salle'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%mode_paiement%'
  loop
    execute format('alter table inscriptions_salle drop constraint %I', c.conname);
  end loop;
end $$;

-- Nouvelle contrainte : Wave, Orange Money ou espèces
alter table inscriptions_salle
  add constraint inscriptions_salle_mode_paiement_check
  check (mode_paiement in ('wave', 'orange_money', 'especes'));
