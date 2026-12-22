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

function Carte({ titre, compte, sousTitre, href }: { titre: string; compte: Compte; sousTitre?: string; href: string }) {
  return (
    <Link href={href} className="carte" style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
      <h3 style={{ margin: '0 0 6px' }}>{titre}</h3>
      {sousTitre && <p style={{ margin: '0 0 8px', color: 'var(--or-clair)', fontWeight: 700 }}>{sousTitre}</p>}
      <p style={{ margin: 0, color: 'var(--discret)' }}>
        {compte.total} au total · {compte.attente} en attente · {compte.valides} validés · {compte.rejetes} rejetés
      </p>
    </Link>
  );
}

export default async function TableauDeBord() {
  const supabase = await supabaseServer();
  const [resa, salle, transport, elevage] = await Promise.all([
    supabase.from('reservations').select('*'),
    supabase.from('inscriptions_salle').select('*'),
    supabase.from('demandes_location').select('*'),
    supabase.from('commandes_elevage').select('*'),
  ]);

  const erreur = resa.error?.message || salle.error?.message || transport.error?.message || elevage.error?.message;
  const resas: any[] = resa.data ?? [];
  const inscr: any[] = salle.data ?? [];
  const demandes: any[] = transport.data ?? [];
  const cmd: any[] = elevage.data ?? [];

  const jour = aujourdhui();
  const resaDuJour = resas.filter((r) => r.debut && jourDakar(r.debut) === jour);
  const encaisseResa = resas
    .filter((r) => r.statut === 'valide')
    .reduce((s, r) => s + Number(r.acompte ?? 0), 0);
  const encaisseSalle = inscr
    .filter((i) => i.statut === 'valide')
    .reduce((s, i) => s + Number(i.montant_inscription ?? 0), 0);

  const cResa = compter(resas);
  const cSalle = compter(inscr);
  const cTransport = compter(demandes);
  const cElevage = compter(cmd);
  const enAttenteTotal = cResa.attente + cSalle.attente + cTransport.attente + cElevage.attente;

  return (
    <main>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <img src="/logos/groupe-bleu.png" alt="KARANG BUSINESS" style={{ height: 90, background: '#fff', borderRadius: 12, padding: 4 }} />
        <h1>Tableau de bord</h1>
      </div>

      <p>
        <Link href="/espace">← Retour à l&apos;espace personnel</Link>
      </p>

      {erreur && <p className="message-err">Erreur : {erreur}</p>}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, margin: '16px 0' }}>
        <div className="carte">
          <small style={{ color: 'var(--discret)' }}>En attente (tous secteurs)</small>
          <p style={{ margin: '4px 0 0', fontSize: '1.6rem', fontWeight: 700 }}>{enAttenteTotal}</p>
        </div>
        <div className="carte">
          <small style={{ color: 'var(--discret)' }}>Terrain aujourd&apos;hui</small>
          <p style={{ margin: '4px 0 0', fontSize: '1.6rem', fontWeight: 700 }}>{resaDuJour.length}</p>
        </div>
        <div className="carte">
          <small style={{ color: 'var(--discret)' }}>Encaissé terrain (acomptes validés)</small>
          <p style={{ margin: '4px 0 0', fontSize: '1.1rem', fontWeight: 700 }}>{f(encaisseResa)}</p>
        </div>
        <div className="carte">
          <small style={{ color: 'var(--discret)' }}>Encaissé salle (inscriptions validées)</small>
          <p style={{ margin: '4px 0 0', fontSize: '1.1rem', fontWeight: 700 }}>{f(encaisseSalle)}</p>
        </div>
      </div>

      <h2>Par secteur</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
        <Carte titre="Terrain" compte={cResa} sousTitre={`${f(encaisseResa)} d'acomptes`} href="/espace?secteur=terrain" />
        <Carte titre="Salle" compte={cSalle} sousTitre={`${f(encaisseSalle)} d'inscriptions`} href="/espace?secteur=salle" />
        <Carte titre="Transport" compte={cTransport} href="/espace?secteur=transport" />
        <Carte titre="Élevage" compte={cElevage} href="/espace?secteur=elevage" />
        <Link href="/espace" className="carte" style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
          <h3 style={{ margin: '0 0 6px' }}>Espace personnel</h3>
          <p style={{ margin: 0, color: 'var(--discret)' }}>Retour aux demandes de tous les secteurs</p>
        </Link>
      </div>

      <p style={{ color: 'var(--discret)', marginTop: 16 }}>
        Les montants ne comptent que les lignes validées. Les totaux se mettent à jour à chaque ouverture de la page.
      </p>
    </main>
  );
}
