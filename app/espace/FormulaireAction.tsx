'use client';

type Props = {
  action: () => Promise<void>;
  libelle: string;
  secondaire?: boolean;
};

// Bouton Valider / Rejeter : affiche une alerte si le téléphone n'a pas de connexion internet.
export default function FormulaireAction({ action, libelle, secondaire }: Props) {
  return (
    <form
      className="inline"
      action={action}
      onSubmit={(e) => {
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
          e.preventDefault();
          alert('Pas de connexion internet. Vérifiez votre connexion puis réessayez.');
        }
      }}
    >
      <button type="submit" className={secondaire ? 'secondaire' : undefined}>
        {libelle}
      </button>
    </form>
  );
}
