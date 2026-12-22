import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import {
  changerStatut,
  changerStatutDemande,
  changerStatutInscription,
  changerStatutElevage,
  renouvelerAbonnement,
} from './actions';
import FormulaireAction from './FormulaireAction';
import { headers } from 'next/headers';
import { lienWhatsApp, messageReservation, messageInscription, messageDemandeLocation, messageQrAbonnement } from './whatsapp';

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

const SECTEURS = [
  { id: 'terrain', libelle: 'Terrain' },
  { id: 'salle', libelle: 'Salle' },
  { id: 'transport', libelle: 'Transport' },
  { id: 'elevage', libelle: 'Élevage' },
] as const;
type Secteur = (typeof SECTEURS)[number]['id'];

const STATUTS = [
  { id: 'tous', libelle: 'Tous les statuts' },
  { id: 'en_attente', libelle: 'En attente' },
  { id: 'valide', libelle: 'Validés' },
  { id: 'rejete', libelle: 'Rejetés' },
] as const;

const fmt = (iso: string) =>
  new Date(iso).toLocaleString('fr-FR', { timeZone: 'Africa/Dakar', dateStyle: 'short', timeStyle: 'short' });

// Date calendaire (AAAA-MM-JJ) à Dakar, pour comparer avec les filtres de dates.
const jourDakar = (iso: string) => new Date(iso).toLocaleDateString('fr-CA', { timeZone: 'Africa/Dakar' });

const nomRessource = (r: any) => (Array.isArray(r) ? r[0]?.nom : r?.nom);
const nomFormule = (f: any) => (Array.isArray(f) ? f[0]?.libelle : f?.libelle);

type Filtres = { statut: string; du: string; au: string };

// Garde les lignes dont le statut et la date principale correspondent aux filtres.
function filtrer<T extends { statut: string }>(lignes: T[], f: Filtres, dateDe: (l: T) => string) {
  return lignes.filter((l) => {
    if (f.statut !== 'tous' && l.statut !== f.statut) return false;
    const jour = dateDe(l);
    if (f.du && jour < f.du) return false;
    if (f.au && jour > f.au) return false;
    return true;
  });
}

function BarreFiltres({ secteur, filtres }: { secteur: Secteur; filtres: Filtres }) {
  return (
    <form method="get" className="carte" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'flex-end' }}>
      <input type="hidden" name="secteur" value={secteur} />
      <label>
        Statut<br />
        <select name="statut" defaultValue={filtres.statut}>
          {STATUTS.map((s) => (
            <option key={s.id} value={s.id}>{s.libelle}</option>
          ))}
        </select>
      </label>
      <label>
        Du<br />
        <input type="date" name="du" defaultValue={filtres.du} />
      </label>
      <label>
        Au<br />
        <input type="date" name="au" defaultValue={filtres.au} />
      </label>
      <button type="submit">Filtrer</button>
      <Link href={`/espace?secteur=${secteur}`} style={{ alignSelf: 'center' }}>Effacer</Link>
    </form>
  );
}

function Vide({ texte }: { texte: string }) {
  return <p style={{ color: 'var(--discret)' }}>{texte}</p>;
}

async function SectionTerrain({ filtres }: { filtres: Filtres }) {
  const supabase = await supabaseServer();
  const { data, error } = await supabase
    .from('reservations')
    .select('id, nom_client, telephone, debut, fin, statut, prix_total, acompte, mode_paiement, equipe_a, equipe_b, ressources(nom)')
    .order('debut', { ascending: true });
  if (error) return <p className="message-err">Erreur : {error.message}</p>;
  const lignes = filtrer(data ?? [], filtres, (r: any) => jourDakar(r.debut));

  return (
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
          {lignes.map((r: any) => (
            <tr key={r.id}>
              <td>{fmt(r.debut)}</td>
              <td>{nomRessource(r.ressources)}</td>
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
                {r.statut === 'valide' && (
                  <>
                    <br />
                    <a href={`/espace/recu/${r.id}`} target="_blank" rel="noopener noreferrer">Imprimer le reçu</a>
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
      {lignes.length === 0 && <Vide texte="Aucune réservation pour ces filtres." />}
    </div>
  );
}

async function SectionSalle({ filtres }: { filtres: Filtres }) {
  const supabase = await supabaseServer();
  const { data, error } = await supabase
    .from('inscriptions_salle')
    .select('id, nom_client, telephone, mode_paiement, montant_inscription, statut, created_at, formules_salle(libelle, type)')
    .order('created_at', { ascending: false });
  if (error) return <p className="message-err">Erreur : {error.message}</p>;
  const lignes = filtrer(data ?? [], filtres, (i: any) => jourDakar(i.created_at));

  // QR valables (le plus récent par inscription), pour envoyer le lien au client
  const { data: qrs } = await supabase
    .from('abonnements_qr')
    .select('inscription_id, token, fin')
    .gte('fin', jourDakar(new Date().toISOString()))
    .order('fin', { ascending: false });
  const qrParInscription = new Map<string, { token: string; fin: string }>();
  for (const q of qrs ?? []) {
    if (!qrParInscription.has(q.inscription_id)) qrParInscription.set(q.inscription_id, { token: q.token, fin: q.fin });
  }
  const h = await headers();
  const origine = `https://${h.get('host')}`;

  return (
    <div className="carte">
      <table>
        <thead>
          <tr>
            <th>Reçue le</th>
            <th>Formule</th>
            <th>Client</th>
            <th>Inscription</th>
            <th>Statut</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {lignes.map((i: any) => (
            <tr key={i.id}>
              <td>{fmt(i.created_at)}</td>
              <td>{nomFormule(i.formules_salle)}</td>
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
                {i.statut === 'valide' && (Array.isArray(i.formules_salle) ? i.formules_salle[0]?.type : i.formules_salle?.type) === 'abonnement' && (
                  <>
                    <br />
                    <FormulaireAction action={renouvelerAbonnement.bind(null, i.id)} libelle="Paiement du mois reçu : générer le QR" secondaire />
                  </>
                )}
                {qrParInscription.has(i.id) && (
                  <>
                    <br />
                    <a
                      href={lienWhatsApp(
                        i.telephone,
                        messageQrAbonnement(
                          i.nom_client,
                          nomFormule(i.formules_salle) ?? 'abonnement',
                          qrParInscription.get(i.id)!.fin,
                          `${origine}/abonnement/${qrParInscription.get(i.id)!.token}`
                        )
                      ) ?? undefined}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bouton-decouvrir"
                    >
                      Envoyer le QR sur WhatsApp
                    </a>
                  </>
                )}
                {i.statut === 'valide' && (
                  <>
                    <br />
                    <a href={`/espace/carte/${i.id}`} target="_blank" rel="noopener noreferrer">Carte membre</a>
                  </>
                )}
                <BoutonWhatsApp
                  href={lienWhatsApp(
                    i.telephone,
                    messageInscription(i.statut, i.nom_client, nomFormule(i.formules_salle) ?? 'salle')
                  )}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {lignes.length === 0 && <Vide texte="Aucune inscription pour ces filtres." />}
    </div>
  );
}

async function SectionTransport({ filtres }: { filtres: Filtres }) {
  const supabase = await supabaseServer();
  const { data, error } = await supabase
    .from('demandes_location')
    .select('id, nom_client, telephone, date_debut, date_fin, message, statut, created_at, ressources(nom)')
    .order('created_at', { ascending: false });
  if (error) return <p className="message-err">Erreur : {error.message}</p>;
  // Filtre sur le début de la location
  const lignes = filtrer(data ?? [], filtres, (d: any) => d.date_debut);

  return (
    <div className="carte">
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
          {lignes.map((d: any) => (
            <tr key={d.id}>
              <td>{fmt(d.created_at)}</td>
              <td>{nomRessource(d.ressources)}</td>
              <td>
                {d.nom_client}<br />
                <small style={{ color: 'var(--discret)' }}>{d.telephone}</small>
                {d.message && <><br /><small>{d.message}</small></>}
              </td>
              <td>{d.date_debut} → {d.date_fin}</td>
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
                    messageDemandeLocation(d.statut, d.nom_client, nomRessource(d.ressources) ?? 'camion', d.date_debut, d.date_fin)
                  )}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {lignes.length === 0 && <Vide texte="Aucune demande pour ces filtres." />}
    </div>
  );
}

async function SectionElevage({ filtres }: { filtres: Filtres }) {
  const supabase = await supabaseServer();
  const { data, error } = await supabase
    .from('commandes_elevage')
    .select('id, nom_client, telephone, animal, quantite, date_souhaitee, message, statut, created_at')
    .order('created_at', { ascending: false });
  if (error) {
    return (
      <p className="message-err">
        Erreur : {error.message}. Si c’est la première fois, exécutez supabase/elevage.sql dans Supabase.
      </p>
    );
  }
  // Filtre sur la date souhaitée, à défaut la date de réception
  const lignes = filtrer(data ?? [], filtres, (c: any) => c.date_souhaitee ?? jourDakar(c.created_at));

  return (
    <div className="carte">
      <table>
        <thead>
          <tr>
            <th>Reçue le</th>
            <th>Animal</th>
            <th>Client</th>
            <th>Date souhaitée</th>
            <th>Statut</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {lignes.map((c: any) => (
            <tr key={c.id}>
              <td>{fmt(c.created_at)}</td>
              <td>{c.animal} × {c.quantite}</td>
              <td>
                {c.nom_client}<br />
                <small style={{ color: 'var(--discret)' }}>{c.telephone}</small>
                {c.message && <><br /><small>{c.message}</small></>}
              </td>
              <td>{c.date_souhaitee ?? '—'}</td>
              <td><span className={`badge ${c.statut}`}>{c.statut}</span></td>
              <td>
                {c.statut === 'en_attente' && (
                  <>
                    <FormulaireAction action={changerStatutElevage.bind(null, c.id, 'valide')} libelle="Valider" />{' '}
                    <FormulaireAction action={changerStatutElevage.bind(null, c.id, 'rejete')} libelle="Rejeter" secondaire />
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {lignes.length === 0 && <Vide texte="Aucune commande pour ces filtres." />}
    </div>
  );
}

const TITRES: Record<Secteur, { titre: string; description: string }> = {
  terrain: { titre: 'Réservations du terrain', description: 'Triées par date de jeu, de la plus proche à la plus lointaine.' },
  salle: { titre: 'Inscriptions à la salle', description: 'Inscriptions reçues depuis la page salle, les plus récentes en premier.' },
  transport: { titre: 'Demandes de location de camions', description: 'Demandes reçues depuis la page transport, les plus récentes en premier.' },
  elevage: { titre: 'Commandes d’animaux', description: 'Commandes reçues depuis la page élevage, les plus récentes en premier.' },
};

export default async function PageEspace({
  searchParams,
}: {
  searchParams: Promise<{ secteur?: string; statut?: string; du?: string; au?: string }>;
}) {
  const p = await searchParams;
  const secteur: Secteur = SECTEURS.some((s) => s.id === p.secteur) ? (p.secteur as Secteur) : 'terrain';
  const filtres: Filtres = {
    statut: STATUTS.some((s) => s.id === p.statut) ? (p.statut as string) : 'tous',
    du: /^\d{4}-\d{2}-\d{2}$/.test(p.du ?? '') ? (p.du as string) : '',
    au: /^\d{4}-\d{2}-\d{2}$/.test(p.au ?? '') ? (p.au as string) : '',
  };

  return (
    <main className="espace-layout">
      <style>{`
        .menu-haut .bouton-accueil { display: none; }
        .espace-entete { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; }
        .espace-logo-tourne {
          height: 70px; background: #fff; border-radius: 12px; padding: 4px;
          animation: espaceVentile 8s linear infinite; will-change: transform;
        }
        @keyframes espaceVentile { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @media (prefers-reduced-motion: reduce) { .espace-logo-tourne { animation: none; } }
        .espace-menu { position: relative; align-self: flex-start; }
        .espace-menu summary {
          list-style: none; cursor: pointer; display: inline-flex; align-items: center; gap: 8px;
          padding: 10px 18px; border-radius: 14px; font-weight: 700; color: #070b14; background: #2dd4bf;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);
        }
        .espace-menu summary::-webkit-details-marker { display: none; }
        .espace-menu-liste {
          display: flex; flex-direction: column; gap: 4px; margin-top: 10px; padding: 12px; width: 260px;
          border-radius: 20px; background: rgba(255, 255, 255, 0.08); backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px); border: 1px solid rgba(255, 255, 255, 0.25);
          box-shadow: 0 16px 40px rgba(0, 0, 0, 0.35); position: absolute; z-index: 30;
        }
        .espace-menu-liste a { color: #ffffff; text-decoration: none; padding: 10px 14px; border-radius: 14px; font-weight: 600; }
        .espace-menu-liste a:hover { background: rgba(255, 255, 255, 0.14); }
        .espace-menu-titre { font-size: 0.72rem; letter-spacing: 0.08em; text-transform: uppercase; color: var(--discret); padding: 8px 14px 2px; }
        .espace-layout { display: grid; grid-template-columns: minmax(0, 1fr); gap: 22px; align-items: start; }
        .espace-barre {
          position: sticky; top: 74px; display: flex; flex-direction: column; gap: 6px; padding: 16px;
          border-radius: 24px; background: rgba(255, 255, 255, 0.08); backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px); border: 1px solid rgba(255, 255, 255, 0.25);
          box-shadow: 0 16px 40px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.25);
        }
        .espace-lien {
          display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-radius: 14px;
          color: #ffffff; text-decoration: none; font-weight: 600; border: 1px solid transparent;
        }
        .espace-lien:hover { background: rgba(255, 255, 255, 0.1); }
        .espace-lien.actif {
          background: rgba(255, 255, 255, 0.18); border-color: rgba(255, 255, 255, 0.45);
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.4);
        }
        .espace-lien .point { width: 8px; height: 8px; border-radius: 50%; background: var(--or); flex-shrink: 0; }
        .espace-titre { margin: 4px 0 8px; font-size: 0.75rem; letter-spacing: 0.08em; color: var(--discret); text-transform: uppercase; padding: 0 14px; }
        @media (max-width: 760px) {
          .espace-layout { grid-template-columns: minmax(0, 1fr); }
          .espace-barre { position: static; flex-direction: row; flex-wrap: wrap; }
          .espace-barre .espace-titre { width: 100%; }
        }
      `}</style>

      <div className="espace-entete">
        <img src="/logos/groupe-bleu.png" alt="KARANG BUSINESS" className="espace-logo-tourne" />
      <details className="espace-menu">
        <summary>☰ Menu</summary>
        <nav className="espace-menu-liste" aria-label="Menu du site">
          <a href="/">Accueil</a>
          <span className="espace-menu-titre">Nos secteurs</span>
          <a href="/terrain">Terrain Minifoot</a>
          <a href="/salle">Fitness Club</a>
          <a href="/transport">Transport</a>
          <a href="/elevage">KBT Élevage</a>
          <span className="espace-menu-titre">Espace personnel</span>
          <a href="/espace">Espace admin (toutes les demandes)</a>
          <a href="/espace?secteur=terrain">Clients du terrain</a>
          <a href="/espace?secteur=salle">Clients de la salle</a>
          <a href="/espace?secteur=transport">Demandes de transport</a>
          <a href="/espace?secteur=elevage">Commandes d&apos;élevage</a>
          <a href="/espace/tableau">Tableau de bord</a>
          <span className="espace-menu-titre">Outils</span>
          <a href="/verifier">Vérifier un QR</a>
          <a href="https://www.google.com/maps/search/?api=1&query=Karang+Poste+Senegal" target="_blank" rel="noopener noreferrer">Voir sur la carte</a>
          <a href="/mentions-legales">Mentions légales</a>
        </nav>
      </details>
      </div>

      <div style={{ minWidth: 0 }}>
        <h1>Espace personnel</h1>
        <nav className="elev-nav" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, margin: '16px 0' }}>
          {SECTEURS.map((s) => (
            <Link
              key={s.id}
              href={`/espace?secteur=${s.id}`}
              className={s.id === secteur ? 'bouton-decouvrir' : undefined}
              style={{
                padding: '8px 16px',
                borderRadius: 999,
                border: '1px solid var(--or)',
                color: s.id === secteur ? undefined : 'var(--or)',
                textDecoration: 'none',
                fontWeight: 600,
              }}
            >
              {s.libelle}
            </Link>
          ))}
        </nav>
        <h2>{TITRES[secteur].titre}</h2>
        <p style={{ color: 'var(--discret)' }}>{TITRES[secteur].description}</p>

        <BarreFiltres secteur={secteur} filtres={filtres} />

        {secteur === 'terrain' && <SectionTerrain filtres={filtres} />}
        {secteur === 'salle' && <SectionSalle filtres={filtres} />}
        {secteur === 'transport' && <SectionTransport filtres={filtres} />}
        {secteur === 'elevage' && <SectionElevage filtres={filtres} />}
      </div>
    </main>
  );
}
