'use client';

// Bouton qui ouvre la boîte d'impression du navigateur.
export default function ImprimerBouton() {
  return (
    <button type="button" className="no-print" onClick={() => window.print()} style={{ margin: '16px auto', display: 'block' }}>
      Imprimer
    </button>
  );
}
