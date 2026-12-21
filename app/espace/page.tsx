import { supabaseServer } from '@/lib/supabase/server';
import { changerStatut, changerStatutDemande, changerStatutInscription } from './actions';
import FormulaireAction from './FormulaireAction';
import { lienWhatsApp, messageReservation, messageInscription, messageDemandeLocation } from './whatsapp';

// Bouton d'envoi WhatsApp affiché sous les actions, quand un message existe pour ce statut.
function BoutonWhatsApp({ href }: { href: string | null }) {
  if (!href) return null;
  return (
    <>
      <br />
      <a href={href} target="_blank" rel="noopener noreferrer" className="bouton-decouvrir">
        Envoyer sur WhatsApp
      </a>
    </>
  );
}

const fmt = (iso: string) =>
  new Date(iso).toLocaleString('fr-FR', { timeZone: 'Africa/Dakar', dateStyle: 'short', timeStyle: 'short' });

export default async function PageEspace() {
  const supabase = await supabaseServer();
  const { data: reservations, error } = await supabase
    .from('reservations')
    .select('id, nom_client, telephone, debut, fin, statut, prix_total, acompte, mode_paiement, equipe_a, equipe_b, ressources(nom)')
    .order('debut', { ascending: true });

  const { data: inscriptions, error: errInscriptions } = await supabase
    .from('inscriptions_salle')
    .select('id, nom_client, telephone, mode_paiement, montant_inscription, statut, created_at, formules_salle(libelle)')
    .order('created_at', { ascending: false });

  const { data: demandes, error: errDemandes } = await supabase
    .from('demandes_location')
    .select('id, nom_client, telephone, date_debut, date_fin, message, statut, created_at, ressources(nom)')
    .order('created_at', { ascending: false });

  if (error || errInscriptions) {
    return <main><p className="message-err">Erreur : {error?.message ?? errInscriptions?.message}</p></main>;
  }

  return (
    <main>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <img src="/logos/groupe-bleu.png" alt="KARANG BUSINESS" style={{ height: 90, background: '#fff', borderRadius: 12, padding: 4 }} />
        <h1>Espace personnel</h1>
      </div>
      <p style={{ color: 'var(--discret)' }}>Réservations du site, de la plus proche à la plus lointaine.</p>

      <div className="carte">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Terrain</th>
              <th>Client</th>
              <th>Acompte</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {(reservations ?? []).map((r: any) => (
              <tr key={r.id}>
                <td>{fmt(r.debut)}</td>
                <td>{Array.isArray(r.ressources) ? r.ressources[0]?.nom : r.ressources?.nom}</td>
                <td>
                  {r.nom_client}<br />
                  <small style={{ color: 'var(--discret)' }}>{r.telephone}</small>
                  {r.equipe_a && <><br /><small>{r.equipe_a} vs {r.equipe_b}</small></>}
                </td>
                <td>
                  {Number(r.acompte).toLocaleString('fr-FR')} F<br />
                  <small style={{ color: 'var(--discret)' }}>{r.mode_paiement}</small>
                </td>
                <td><span className={`badge ${r.statut}`}>{r.statut}</span></td>
                <td>
                  {r.statut === 'en_attente' && (
                    <>
                      <FormulaireAction action={changerStatut.bind(null, r.id, 'valide')} libelle="Valider" />{' '}
                      <FormulaireAction action={changerStatut.bind(null, r.id, 'rejete')} libelle="Rejeter" secondaire />
                    </>
                  )}
                  <BoutonWhatsApp
                    href={lienWhatsApp(
                      r.telephone,
                      messageReservation(r.statut, {
                        nomClient: r.nom_client,
                        telephone: r.telephone,
                        debut: r.debut,
                        fin: r.fin,
                        equipeA: r.equipe_a,
                        equipeB: r.equipe_b,
                        acompte: r.acompte,
                        modePaiement: r.mode_paiement,
                      })
                    )}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {(reservations ?? []).length === 0 && <p style={{ color: 'var(--discret)' }}>Aucune réservation.</p>}
      </div>

      <h2 style={{ marginTop: '2rem' }}>Inscriptions à la salle</h2>
      <p style={{ color: 'var(--discret)' }}>Inscriptions reçues depuis la page salle, les plus récentes en premier.</p>

      <div className="carte">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Formule</th>
              <th>Client</th>
              <th>Inscription</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {(inscriptions ?? []).map((i: any) => (
              <tr key={i.id}>
                <td>{fmt(i.created_at)}</td>
                <td>{Array.isArray(i.formules_salle) ? i.formules_salle[0]?.libelle : i.formules_salle?.libelle}</td>
                <td>
                  {i.nom_client}<br />
                  <small style={{ color: 'var(--discret)' }}>{i.telephone}</small>
                </td>
                <td>
                  {Number(i.montant_inscription).toLocaleString('fr-FR')} F<br />
                  <small style={{ color: 'var(--discret)' }}>{i.mode_paiement}</small>
                </td>
                <td><span className={`badge ${i.statut}`}>{i.statut}</span></td>
                <td>
                  {i.statut === 'en_attente' && (
                    <>
                      <FormulaireAction action={changerStatutInscription.bind(null, i.id, 'valide')} libelle="Valider" />{' '}
                      <FormulaireAction action={changerStatutInscription.bind(null, i.id, 'rejete')} libelle="Rejeter" secondaire />
                    </>
                  )}
                  <BoutonWhatsApp
                    href={lienWhatsApp(
                      i.telephone,
                      messageInscription(
                        i.statut,
                        i.nom_client,
                        (Array.isArray(i.formules_salle) ? i.formules_salle[0]?.libelle : i.formules_salle?.libelle) ?? 'salle'
                      )
                    )}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {(inscriptions ?? []).length === 0 && <p style={{ color: 'var(--discret)' }}>Aucune inscription.</p>}
      </div>

      <h2 style={{ marginTop: '2rem' }}>Demandes de location de camions</h2>
      <p style={{ color: 'var(--discret)' }}>Demandes reçues depuis la page transport, les plus récentes en premier.</p>

      <div className="carte">
        {errDemandes && <p className="message-err">Erreur : {errDemandes.message}</p>}
        <table>
          <thead>
            <tr>
              <th>Reçue le</th>
              <th>Camion</th>
              <th>Client</th>
              <th>Période</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {(demandes ?? []).map((d: any) => (
              <tr key={d.id}>
                <td>{fmt(d.created_at)}</td>
                <td>{Array.isArray(d.ressources) ? d.ressources[0]?.nom : d.ressources?.nom}</td>
                <td>
                  {d.nom_client}<br />
                  <small style={{ color: 'var(--discret)' }}>{d.telephone}</small>
                  {d.message && <><br /><small>{d.message}</small></>}
                </td>
                <td>
                  {d.date_debut} → {d.date_fin}
                </td>
                <td><span className={`badge ${d.statut}`}>{d.statut}</span></td>
                <td>
                  {d.statut === 'en_attente' && (
                    <>
                      <FormulaireAction action={changerStatutDemande.bind(null, d.id, 'valide')} libelle="Valider" />{' '}
                      <FormulaireAction action={changerStatutDemande.bind(null, d.id, 'rejete')} libelle="Rejeter" secondaire />
                    </>
                  )}
                  <BoutonWhatsApp
                    href={lienWhatsApp(
                      d.telephone,
                      messageDemandeLocation(
                        d.statut,
                        d.nom_client,
                        (Array.isArray(d.ressources) ? d.ressources[0]?.nom : d.ressources?.nom) ?? 'camion',
                        d.date_debut,
                        d.date_fin
                      )
                    )}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {(demandes ?? []).length === 0 && <p style={{ color: 'var(--discret)' }}>Aucune demande.</p>}
      </div>
    </main>
  );
}
