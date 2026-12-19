// Page d'accueil du groupe : présente les secteurs et renvoie vers leurs pages.

type Secteur = {
  nom: string;
  logo: string;
  description: string;
  href?: string;
};

const SECTEURS: Secteur[] = [
  {
    nom: 'Terrain de foot',
    logo: '/logos/secteur-sports-bleu.png',
    description: 'Réservez le terrain à l’heure, avec ou sans projecteurs.',
    href: '/terrain',
  },
  {
    nom: 'Fitness Club',
    logo: '/logos/secteur-fitness-bleu.png',
    description: 'Inscription à la salle de sport : abonnement mensuel ou paiement par séance.',
    href: '/salle',
  },
  {
    nom: 'Transport',
    logo: '/logos/secteur-transport-bleu.png',
    description: 'Location de camions : benne, frigo ou citerne.',
    href: '/transport',
  },
  {
    nom: 'Logistics',
    logo: '/logos/secteur-logistics-bleu.png',
    description: 'Bientôt disponible.',
  },
  {
    nom: 'Commerce',
    logo: '/logos/secteur-commerce-bleu.png',
    description: 'Bientôt disponible.',
  },
];

export default function Accueil() {
  return (
    <main>
      <header style={{ textAlign: 'center', marginBottom: 24 }}>
        <img
          src="/logos/groupe-bleu.png"
          alt="KARANG BUSINESS - Tine et frères"
          style={{ height: 120, background: '#fff', borderRadius: 16, padding: 6, marginBottom: 12 }}
        />
        <h1>KARANG BUSINESS</h1>
        <p style={{ color: 'var(--discret)' }}>Tine et frères · Karang Poste, Sénégal</p>
      </header>

      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
        {SECTEURS.map((s) => {
          const contenu = (
            <div className="carte" style={{ height: '100%' }}>
              <img
                src={s.logo}
                alt={`KBT ${s.nom}`}
                style={{ height: 120, width: '100%', objectFit: 'contain', background: '#fff', borderRadius: 12, padding: 6, marginBottom: 10 }}
              />
              <h2 style={{ margin: '4px 0' }}>{s.nom}</h2>
              <p style={{ color: 'var(--discret)', margin: '4px 0 8px' }}>{s.description}</p>
              {s.href ? <strong>Découvrir →</strong> : <span style={{ color: 'var(--discret)' }}>Bientôt</span>}
            </div>
          );
          return s.href ? (
            <a key={s.nom} href={s.href} style={{ textDecoration: 'none', color: 'inherit' }}>
              {contenu}
            </a>
          ) : (
            <div key={s.nom}>{contenu}</div>
          );
        })}
      </section>
    </main>
  );
}
