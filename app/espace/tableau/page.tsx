import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';

// Date calendaire (AAAA-MM-JJ) à Dakar.
const jourDakar = (iso: string) => new Date(iso).toLocaleDateString('fr-CA', { timeZone: 'Africa/Dakar' });
const aujourdhui = () => new Date().toLocaleDateString('fr-CA', { timeZone: 'Africa/Dakar' });
const f = (n: number) => `${Math.round(n).toLocaleString('fr-FR')} F`;

type Compte = { total: number; attente: number; valides: number; rejetes: number };

function compter(lignes: { statut: string }[]): Compte {
  return {
    total: lignes.length,
    attente: lignes.filter((l) => l.statut === 'en_attente').length,
    valides: lignes.filter((l) => l.statut === 'valide').length,
    rejetes: lignes.filter((l) => l.statut === 'rejete').length,
  };
}

const STYLE = `
  .hub-fond {
    background: radial-gradient(circle at 15% 10%, rgba(45, 212, 191, 0.18), transparent 40%),
      radial-gradient(circle at 85% 80%, rgba(124, 58, 237, 0.18), transparent 45%);
    border-radius: 28px; padding: 24px; margin-bottom: 8px;
  }
  .hub-logo {
    height: 96px; background: #fff; border-radius: 18px; padding: 6px;
    animation: hubVentile 8s linear infinite; will-change: transform;
    box-shadow: 0 12px 30px rgba(45, 212, 191, 0.25);
  }
  @keyframes hubVentile { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  .hub-grille { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 14px; margin-top: 18px; }
  .hub-tuile {
    display: block; text-decoration: none; color: #ffffff; padding: 18px; border-radius: 20px;
    background: rgba(255, 255, 255, 0.08); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
    border: 1px solid rgba(255, 255, 255, 0.22); box-shadow: 0 14px 34px rgba(0, 0, 0, 0.3);
    transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
  }
  .hub-tuile:hover { transform: translateY(-4px); border-color: rgba(45, 212, 191, 0.6); box-shadow: 0 18px 40px rgba(45, 212, 191, 0.25); }
  .hub-tuile .icone { font-size: 1.6rem; display: block; margin-bottom: 8px; }
  .hub-tuile .titre { font-weight: 700; font-size: 1.02rem; display: block; }
  .hub-tuile .sous { color: #9aa4b8; font-size: 0.85rem; display: block; margin-top: 4px; }
  .hub-tuile .pastille { display: inline-block; margin-top: 10px; font-size: 0.75rem; padding: 2px 10px; border-radius: 999px; background: rgba(45, 212, 191, 0.18); color: #99f6e4; }
  .hub-section-titre { margin: 28px 0 10px; font-size: 1.1rem; }
  .hub-qr { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; }
  @media (prefers-reduced-motion: reduce) { .hub-logo { animation: none; } }
`;

export default async function TableauDeBord() {
  const supabase = await supabaseServer();
  const [resa, salle, transport, elevage, qrs] = await Promise.all([
    supabase.from('reservations').select('*'),
    supabase.from('inscriptions_salle').select('*'),
    supabase.from('demandes_location').select('*'),
    supabase.from('commandes_elevage').select('*'),
    supabase
      .from('abonnements_qr')
      .select('token, debut, fin, inscription_id, inscriptions_salle(nom_client, telephone)')
      .gte('fin', aujourdhui())
      .order('fin', { ascending: false }),
  ]);

  const erreur = resa.error?.message || salle.error?.message || transport.error?.message || elevage.error?.message;
  const resas: any[] = resa.data ?? [];
  const inscr: any[] = salle.data ?? [];
  const demandes: any[] = transport.data ?? [];
  const cmd: any[] = elevage.data ?? [];

  const jour = aujourdhui();
  const resaDuJour = resas.filter((r) => r.debut && jourDakar(r.debut) === jour);
  const encaisseResa = resas.filter((r) => r.statut === 'valide').reduce((s, r) => s + Number(r.acompte ?? 0), 0);
  const encaisseSalle = inscr.filter((i) => i.statut === 'valide').reduce((s, i) => s + Number(i.montant_inscription ?? 0), 0);

  const cResa = compter(resas);
  const cSalle = compter(inscr);
  const cTransport = compter(demandes);
  const cElevage = compter(cmd);
  const enAttenteTotal = cResa.attente + cSalle.attente + cTransport.attente + cElevage.attente;

  // Un QR par client : on garde le plus récent par inscription
  const qrUniques = new Map<string, any>();
  for (const q of (qrs.data ?? []) as any[]) {
    if (!qrUniques.has(q.inscription_id)) qrUniques.set(q.inscription_id, q);
  }
  const listeQr = Array.from(qrUniques.values());

  // Encaissements (acomptes terrain et inscriptions salle validés) sur les 14 derniers jours
  const jours = Array.from({ length: 14 }, (_, k) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - k));
    return d.toLocaleDateString('fr-CA', { timeZone: 'Africa/Dakar' });
  });
  const montantParJour = jours.map(
    (j) =>
      resas
        .filter((r) => r.statut === 'valide' && r.debut && jourDakar(r.debut) === j)
        .reduce((s, r) => s + Number(r.acompte ?? 0), 0) +
      inscr
        .filter((i) => i.statut === 'valide' && i.created_at && jourDakar(i.created_at) === j)
        .reduce((s, i) => s + Number(i.montant_inscription ?? 0), 0)
  );
  const maxJour = Math.max(1, ...montantParJour);

  const tuiles = [
    { href: '/espace', icone: '🗂️', titre: 'Espace personnel', sous: 'Toutes les demandes', pastille: `${enAttenteTotal} en attente` },
    { href: '/terrain', icone: '⚽', titre: 'Terrain Minifoot', sous: `${cResa.total} réservations`, pastille: `${encaisseResa.toLocaleString('fr-FR')} F encaissés` },
    { href: '/salle', icone: '🏋️', titre: 'Fitness Club', sous: `${cSalle.total} inscriptions`, pastille: `${encaisseSalle.toLocaleString('fr-FR')} F encaissés` },
    { href: '/transport', icone: '🚚', titre: 'Transport', sous: `${cTransport.total} demandes`, pastille: `${cTransport.attente} en attente` },
    { href: '/elevage', icone: '🐄', titre: 'KBT Élevage', sous: `${cElevage.total} commandes`, pastille: `${cElevage.attente} en attente` },
    { href: 'https://www.google.com/maps/search/?api=1&query=Karang+Poste+Senegal', icone: '📍', titre: 'Voir la carte', sous: 'Karang Poste, Sénégal', pastille: 'Google Maps', externe: true },
  ];

  return (
    <main>
      <style>{STYLE}</style>

      <div className="hub-fond">
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <img src="/logos/groupe-bleu.png" alt="KARANG BUSINESS" className="hub-logo" />
          <div>
            <h1 style={{ margin: 0 }}>Tableau de bord</h1>
            <p style={{ color: 'var(--discret)', margin: '4px 0 0' }}>Tout le groupe au même endroit.</p>
          </div>
        </div>

        <div className="hub-grille">
          {tuiles.map((t) => (
            <a key={t.titre} href={t.href} className="hub-tuile" {...(t.externe ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
              <span className="icone">{t.icone}</span>
              <span className="titre">{t.titre}</span>
              <span className="sous">{t.sous}</span>
              <span className="pastille">{t.pastille}</span>
            </a>
          ))}
        </div>
      </div>

      {erreur && <p className="message-err">Erreur : {erreur}</p>}

      <h2 className="hub-section-titre">Aujourd&apos;hui</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
        <div className="carte">
          <small style={{ color: 'var(--discret)' }}>Terrain aujourd&apos;hui</small>
          <p style={{ margin: '4px 0 0', fontSize: '1.6rem', fontWeight: 700 }}>{resaDuJour.length}</p>
        </div>
        <div className="carte">
          <small style={{ color: 'var(--discret)' }}>Encaissé terrain</small>
          <p style={{ margin: '4px 0 0', fontSize: '1.1rem', fontWeight: 700 }}>{f(encaisseResa)}</p>
        </div>
        <div className="carte">
          <small style={{ color: 'var(--discret)' }}>Encaissé salle</small>
          <p style={{ margin: '4px 0 0', fontSize: '1.1rem', fontWeight: 700 }}>{f(encaisseSalle)}</p>
        </div>
      </div>

      <h2 className="hub-section-titre">Encaissements des 14 derniers jours</h2>
      <div className="carte" style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 220, padding: 16 }}>
        {jours.map((j, k) => (
          <div
            key={j}
            title={`${j} : ${f(montantParJour[k])}`}
            style={{ flex: 1, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center' }}
          >
            <div
              style={{
                width: '100%',
                height: `${Math.max(3, (montantParJour[k] / maxJour) * 100)}%`,
                background: 'linear-gradient(180deg, #2dd4bf, #7c3aed)',
                borderRadius: 8,
              }}
            />
            <small style={{ color: 'var(--discret)', marginTop: 6, fontSize: '0.65rem' }}>{j.slice(8)}</small>
          </div>
        ))}
      </div>

      <h2 id="qr-clients" className="hub-section-titre">QR des clients (abonnements valables)</h2>
      {listeQr.length === 0 ? (
        <p style={{ color: 'var(--discret)' }}>Aucun QR valable pour le moment.</p>
      ) : (
        <div style={{ display: 'grid', gap: 10 }}>
          {listeQr.map((q) => {
            const client = Array.isArray(q.inscriptions_salle) ? q.inscriptions_salle[0] : q.inscriptions_salle;
            return (
              <div key={q.token} className="carte hub-qr">
                <div>
                  <strong>{client?.nom_client ?? 'Client'}</strong>
                  <br />
                  <small style={{ color: 'var(--discret)' }}>
                    {client?.telephone} · valable jusqu&apos;au {q.fin}
                  </small>
                </div>
                <Link href={`/abonnement/${q.token}`} className="bouton-decouvrir">Voir le QR →</Link>
              </div>
            );
          })}
        </div>
      )}

      <p style={{ color: 'var(--discret)', marginTop: 20 }}>
        Les montants ne comptent que les lignes validées. Les totaux se mettent à jour à chaque ouverture de la page.
      </p>
    </main>
  );
}
