import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import { supabaseServer } from '@/lib/supabase/server';
import ImprimerBouton from '../../ImprimerBouton';
import { STYLE_CARTE } from '../../style-carte';

const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString('fr-FR', { timeZone: 'Africa/Dakar', dateStyle: 'long' });
const aujourdhui = () => new Date().toLocaleDateString('fr-CA', { timeZone: 'Africa/Dakar' });

// Carte membre imprimable d'une inscription à la salle (accessible seulement aux membres du site).
export default async function PageCarte({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await supabaseServer();
  const { data: i } = await supabase
    .from('inscriptions_salle')
    .select('id, nom_client, telephone, mode_paiement, montant_inscription, statut, created_at, photo_path, formules_salle(libelle, type)')
    .eq('id', id)
    .maybeSingle();
  if (!i) notFound();

  const formule = Array.isArray(i.formules_salle) ? i.formules_salle[0]?.libelle : (i as any).formules_salle?.libelle;
  const type = Array.isArray(i.formules_salle) ? i.formules_salle[0]?.type : (i as any).formules_salle?.type;
  const matricule = `KBT-SAL-${i.id.slice(0, 8).toUpperCase()}`;

  // Lien temporaire vers la photo (bucket privé)
  let photoUrl: string | null = null;
  if (i.photo_path) {
    const { data: signe } = await supabase.storage.from('photos-membres').createSignedUrl(i.photo_path, 3600);
    photoUrl = signe?.signedUrl ?? null;
  }

  // QR du mois en cours : le plus récent dont la fin n'est pas dépassée
  let qrUrl: string | null = null;
  let finValidite: string | null = null;
  if (type === 'abonnement') {
    const { data: qr } = await supabase
      .from('abonnements_qr')
      .select('token, fin')
      .eq('inscription_id', i.id)
      .gte('fin', aujourdhui())
      .order('fin', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (qr) {
      const h = await headers();
      const verification = `https://${h.get('host')}/verifier/${qr.token}`;
      qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(verification)}`;
      finValidite = qr.fin;
    }
  }

  return (
    <main>
      <style>{STYLE_CARTE}</style>
      <ImprimerBouton />
      <div className="carte-imprimable">
        <div className="carte-entete">
          <div>
            <h2>Carte membre</h2>
            <small>KBT Fitness Club · Karang Poste</small>
          </div>
          <img src="/logos/secteur-fitness-bleu.png" alt="KBT Fitness Club" style={{ height: 56, background: '#fff', borderRadius: 10, padding: 4 }} />
        </div>
        <div className="carte-corps">
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            {photoUrl ? (
              <img src={photoUrl} alt="Photo du membre" style={{ width: 96, height: 120, objectFit: 'cover', borderRadius: 10, border: '2px solid #fff' }} />
            ) : (
              <div style={{ width: 96, height: 120, borderRadius: 10, border: '2px dashed #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, textAlign: 'center' }}>
                Pas de photo
              </div>
            )}
            <div className="carte-matricule" style={{ color: '#3b1fa8', flex: 1, background: '#f5f3ff', borderColor: '#c4b5fd' }}>
              <small style={{ color: '#6b7280' }}>MATRICULE</small>
              <strong>{matricule}</strong>
            </div>
          </div>
          <div style={{ marginTop: 12 }}>
            <div className="carte-ligne"><span>Nom</span><span>{i.nom_client}</span></div>
            <div className="carte-ligne"><span>Téléphone</span><span>{i.telephone}</span></div>
            <div className="carte-ligne"><span>Formule</span><span>{formule}</span></div>
            <div className="carte-ligne"><span>Inscription</span><span>{fmt(i.created_at)}</span></div>
            <div className="carte-ligne"><span>Montant payé</span><span>{Number(i.montant_inscription).toLocaleString('fr-FR')} FCFA ({i.mode_paiement})</span></div>
            <div className="carte-ligne"><span>Statut</span><span>{i.statut}</span></div>
          </div>
          {type === 'abonnement' && (
            <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginTop: 16 }}>
              {qrUrl ? (
                <img src={qrUrl} alt="QR code de l'abonnement" width={120} height={120} style={{ borderRadius: 8 }} />
              ) : (
                <div style={{ width: 120, height: 120, border: '1px dashed #9ca3af', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 12, color: '#6b7280' }}>
                  Pas de QR valable
                </div>
              )}
              <div style={{ color: '#374151', fontSize: 14 }}>
                {qrUrl ? (
                  <>
                    <strong>Scan pour vérifier</strong>
                    <div>Valable jusqu’au {fmt(finValidite!)}</div>
                  </>
                ) : (
                  <>Pas de QR valable. Le QR du mois est créé après réception du paiement mensuel.</>
                )}
              </div>
            </div>
          )}
          <div className="carte-signature">
            <div>Signature du responsable</div>
          </div>
        </div>
      </div>
    </main>
  );
}
