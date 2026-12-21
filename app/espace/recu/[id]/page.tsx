import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import ImprimerBouton from '../../ImprimerBouton';
import { STYLE_CARTE } from '../../style-carte';

const fmt = (iso: string) =>
  new Date(iso).toLocaleString('fr-FR', { timeZone: 'Africa/Dakar', dateStyle: 'short', timeStyle: 'short' });
const heure = (iso: string) => new Date(iso).toLocaleTimeString('fr-FR', { timeZone: 'Africa/Dakar', hour: '2-digit', minute: '2-digit' });

// Reçu imprimable d'une réservation du terrain (accessible seulement aux membres du site).
export default async function PageRecu({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await supabaseServer();
  const { data: r } = await supabase
    .from('reservations')
    .select('id, nom_client, telephone, debut, fin, statut, prix_total, acompte, mode_paiement, equipe_a, equipe_b, ressources(nom)')
    .eq('id', id)
    .maybeSingle();
  if (!r) notFound();

  const terrain = Array.isArray(r.ressources) ? r.ressources[0]?.nom : (r as any).ressources?.nom;
  const matricule = `KBT-TER-${r.id.slice(0, 8).toUpperCase()}`;

  return (
    <main>
      <style>{STYLE_CARTE}</style>
      <ImprimerBouton />
      <div className="carte-imprimable">
        <div className="carte-entete">
          <div>
            <h2>Reçu de réservation</h2>
            <small>KBT Sports · Karang Poste</small>
          </div>
          <img src="/logos/secteur-sports-bleu.png" alt="KBT Sports" style={{ height: 56, background: '#fff', borderRadius: 10, padding: 4 }} />
        </div>
        <div className="carte-corps">
          <div className="carte-matricule" style={{ color: '#fff' }}>
            <small>NUMÉRO DE RÉSERVATION</small>
            <strong>{matricule}</strong>
          </div>
          <div style={{ marginTop: 12 }}>
            <div className="carte-ligne"><span>Client</span><span>{r.nom_client}</span></div>
            <div className="carte-ligne"><span>Téléphone</span><span>{r.telephone}</span></div>
            <div className="carte-ligne"><span>Terrain</span><span>{terrain}</span></div>
            <div className="carte-ligne"><span>Date</span><span>{fmt(r.debut)}</span></div>
            <div className="carte-ligne"><span>Créneau</span><span>{heure(r.debut)} → {heure(r.fin)}</span></div>
            {r.equipe_a && <div className="carte-ligne"><span>Match</span><span>{r.equipe_a} vs {r.equipe_b}</span></div>}
            <div className="carte-ligne"><span>Acompte payé</span><span>{Number(r.acompte).toLocaleString('fr-FR')} FCFA ({r.mode_paiement})</span></div>
            <div className="carte-ligne"><span>Statut</span><span>{r.statut}</span></div>
          </div>
          <div className="carte-signature">
            <div>Signature du responsable</div>
          </div>
        </div>
      </div>
    </main>
  );
}
