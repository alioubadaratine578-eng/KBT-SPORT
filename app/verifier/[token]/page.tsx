import { chargerFiche, FicheAffichage } from '../FicheMembre';

// Page ouverte quand le vigile scanne le QR : fiche complète du membre et validité.
export default async function PageVerifier({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const { fiche, error, supabase } = await chargerFiche(token);

  return (
    <main style={{ textAlign: 'center', paddingTop: 24 }}>
      <img src="/logos/secteur-fitness-bleu.png" alt="KBT Fitness Club" style={{ height: 90, background: '#fff', borderRadius: 12, padding: 4 }} />
      <h1>Vérification d’abonnement</h1>
      {error && <p className="message-err">Impossible de vérifier : {error}</p>}
      {!error && !fiche && <p className="message-err">QR code inconnu.</p>}
      {fiche && <FicheAffichage fiche={fiche} supabase={supabase} />}
    </main>
  );
}
