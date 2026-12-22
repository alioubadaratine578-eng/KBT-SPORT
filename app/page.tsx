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
    nom: 'KBT Élevage',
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
  box-shadow: 0 12px 30px rgba(45, 212, 191, 0.25);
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

      <section className="carte carte-presentation" style={{ marginBottom: 24 }}>
        <h2 style={{ marginTop: 0 }}>Présentation</h2>
        <p>
          KARANG BUSINESS, du groupe Tine et frères, réunit plusieurs activités à Karang Poste, au Sénégal : terrain de
          minifoot, salle de sport, location de camions et élevage, avec logistique et commerce bientôt disponibles. Notre
          objectif est de vous offrir des services simples, fiables et accessibles, que vous pouvez réserver en ligne ou
          demander directement à notre équipe.
        </p>
        <ul style={{ listStyle: 'none', padding: 0, margin: '12px 0 0', display: 'grid', gap: 6 }}>
          <li><strong>Adresse :</strong> Karang Poste, Sénégal</li>
          <li><strong>Horaires :</strong> 7j/7 et 24h/24</li>
          <li>
            <strong>Contact :</strong>{' '}
            <a href="https://wa.me/221756418077" target="_blank" rel="noopener noreferrer">+221 75 641 80 77</a>{' '}
            (WhatsApp et téléphone)
          </li>
        </ul>
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2>Pourquoi nous</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
          <div className="carte">
            <h3 style={{ marginTop: 0 }}>Réservation simple</h3>
            <p style={{ color: 'var(--discret)', margin: 0 }}>Choisissez votre créneau en ligne, puis confirmez par WhatsApp.</p>
          </div>
          <div className="carte">
            <h3 style={{ marginTop: 0 }}>Suivi clair</h3>
            <p style={{ color: 'var(--discret)', margin: 0 }}>Chaque demande est validée par notre équipe, et vous êtes prévenu sur WhatsApp.</p>
          </div>
          <div className="carte">
            <h3 style={{ marginTop: 0 }}>Abonnement sécurisé</h3>
            <p style={{ color: 'var(--discret)', margin: 0 }}>Les membres de la salle reçoivent une carte avec un QR code renouvelé chaque mois.</p>
          </div>
        </div>
        <p style={{ textAlign: 'center', marginTop: 20 }}>
          <a href="/terrain" className="bouton-decouvrir">Réserver le terrain →</a>
        </p>
      </section>

      <h2>Nos secteurs</h2>
      <section className="accueil-secteurs" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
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
              {s.href ? <span className="bouton-decouvrir">Découvrir →</span> : <span style={{ color: 'var(--discret)' }}>Bientôt</span>}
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
