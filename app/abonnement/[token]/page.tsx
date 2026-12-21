import { headers } from 'next/headers';
import { chargerFiche, FicheAffichage, estExpire } from '../../verifier/FicheMembre';

// Page du client : sa fiche et son QR d'abonnement du mois, reçus par WhatsApp.
export default async function PageAbonnement({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const { fiche, supabase } = await chargerFiche(token);

  const h = await headers();
  const verification = `https://${h.get('host')}/verifier/${token}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(verification)}`;

  return (
    <main style={{ textAlign: 'center', paddingTop: 24 }}>
      <img src="/logos/secteur-fitness-bleu.png" alt="KBT Fitness Club" style={{ height: 90, background: '#fff', borderRadius: 12, padding: 4 }} />
      <h1>Votre abonnement</h1>
      {!fiche && <p className="message-err">Lien invalide.</p>}
      {fiche && (
        <>
          <FicheAffichage fiche={fiche} supabase={supabase} />
          {fiche.valide ? (
            <div className="carte" style={{ maxWidth: 300, margin: '12px auto' }}>
              <img src={qrUrl} alt="QR code de votre abonnement" width={240} height={240} />
              <p style={{ fontWeight: 700 }}>Présentez ce QR à l’entrée.</p>
            </div>
          ) : (
            <div className="carte" style={{ maxWidth: 420, margin: '12px auto' }}>
              <p style={{ fontWeight: 700, color: '#dc2626' }}>
                {estExpire(fiche) ? 'Abonnement expiré ❌' : 'Abonnement non valable ❌'}
              </p>
              <p style={{ color: 'var(--discret)' }}>Le QR n’est plus accessible. Il sera à nouveau disponible après le paiement du mois, sur confirmation de la salle.</p>
            </div>
          )}
        </>
      )}
    </main>
  );
}
