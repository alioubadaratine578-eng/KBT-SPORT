// Page d'accueil du groupe : présente les secteurs et renvoie vers leurs pages.

import IntroAccueil from './IntroAccueil';

type Secteur = {
  nom: string;
  logo: string;
  description: string;
  href?: string;
};

const SECTEURS: Secteur[] = [
  {
    nom: 'Terrain Minifoot',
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
  {
    nom: 'Bergeries KBT',
    logo: '/logos/secteur-elevage-bleu.png',
    description: 'Élevage : au service de vos élevages.',
    href: '/elevage',
  },
];

const ANIMATIONS = `
@keyframes accueilApparait {
  from { opacity: 0; transform: translateY(24px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes accueilFlotte {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-6px); }
}
.accueil-logo { animation: accueilFlotte 4s ease-in-out infinite; }
.accueil-carte {
  animation: accueilApparait 0.6s ease-out both;
  height: 100%;
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}
.accueil-carte:hover {
  transform: translateY(-6px);
  box-shadow: 0 12px 30px rgba(255, 201, 60, 0.25);
}
@media (prefers-reduced-motion: reduce) {
  .accueil-logo, .accueil-carte { animation: none; transition: none; }
}
`;

export default function Accueil() {
  return (
    <IntroAccueil>
    <main>
      <style>{ANIMATIONS}</style>
      <header style={{ textAlign: 'center', marginBottom: 24 }}>
        <img
          src="/logos/groupe-bleu.png"
          alt="KARANG BUSINESS - Tine et frères"
          className="accueil-logo"
          style={{ height: 120, background: '#fff', borderRadius: 16, padding: 6, marginBottom: 12 }}
        />
        <h1>KARANG BUSINESS</h1>
        <p style={{ color: 'var(--discret)' }}>Tine et frères · Karang Poste, Sénégal</p>
      </header>

      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
        {SECTEURS.map((s, i) => {
          const contenu = (
            <div className="carte accueil-carte" style={{ animationDelay: `${i * 0.12}s` }}>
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
    </IntroAccueil>
  );
}
