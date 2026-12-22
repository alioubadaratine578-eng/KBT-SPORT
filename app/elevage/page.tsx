// Page du secteur élevage (KBT Élevage) : animaux regroupés par type, avec bouton Commander.

import BoutonCommander from './BoutonCommander';

type Photo = { src: string; legende?: string };
type Categorie = { id: string; titre: string; animal: string; photos: Photo[] };
type Groupe = { id: string; titre: string; categories: Categorie[] };

const GROUPES: Groupe[] = [
  {
    id: 'ovins',
    titre: 'Ovins',
    categories: [
      {
        id: 'moutons-femelles',
        titre: 'Moutons femelles',
        animal: 'mouton femelle',
        photos: [1, 2, 3].map((n) => ({ src: `/elevage/femelle-${n}.jpg`, legende: `Mouton femelle ${n}` })),
      },
      {
        id: 'moutons-males',
        titre: 'Moutons mâles',
        animal: 'mouton mâle',
        photos: [1, 2, 3].map((n) => ({ src: `/elevage/belier-${n}.jpg`, legende: `Mouton mâle ${n}` })),
      },
      {
        id: 'ossawatt',
        titre: 'Moutons Ossawatt mâles',
        animal: 'mouton Ossawatt mâle',
        photos: [1, 2, 3].map((n) => ({ src: `/elevage/ossawatt-male-${n}.jpg`, legende: `Ossawatt mâle ${n}` })),
      },
    ],
  },
  {
    id: 'volailles',
    titre: 'Volailles',
    categories: [
      {
        id: 'coqs',
        titre: 'Coqs',
        animal: 'coq',
        photos: [
          { src: '/elevage/coq-noir.jpg', legende: 'Coq noir' },
          { src: '/elevage/coq-peint.jpg', legende: 'Coq aux plumes colorées' },
          { src: '/elevage/coq-et-poule.jpg', legende: 'Coq et poule' },
        ],
      },
      {
        id: 'poulets',
        titre: 'Poulets',
        animal: 'poulet',
        photos: [
          { src: '/elevage/poule-tachetee.jpg', legende: 'Poule tachetée noire et blanche' },
          { src: '/elevage/poulet-blanc.jpg', legende: 'Poulet blanc' },
          { src: '/elevage/poulets-blancs.jpg', legende: 'Poulets blancs' },
        ],
      },
      {
        id: 'pigeons',
        titre: 'Pigeons',
        animal: 'pigeon',
        photos: [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ src: `/elevage/pigeon-${n}.jpg`, legende: `Pigeon ${n}` })),
      },
    ],
  },
  {
    id: 'lapins',
    titre: 'Lapins',
    categories: [
      {
        id: 'lapins-domestiques',
        titre: 'Lapins domestiques',
        animal: 'lapin',
        photos: [
          { src: '/elevage/lapin-noir-blanc.jpg', legende: 'Lapin noir et blanc' },
          { src: '/elevage/lapin-angora.jpg', legende: 'Lapin angora' },
          { src: '/elevage/lapin-noir.jpg', legende: 'Lapin noir' },
        ],
      },
    ],
  },
];


// Description courte de chaque catégorie d'animaux
const DESCRIPTIONS: Record<string, string> = {
  'moutons-femelles': 'Brebis élevées pour la reproduction et la production de viande. Idéales pour démarrer ou renforcer un troupeau.',
  'moutons-males': 'Béliers sélectionnés pour la reproduction et la vente, en bonne condition physique.',
  'ossawatt': 'Béliers de race Ossawatt, appréciés pour leur rusticité et leur adaptation au climat chaud.',
  'coqs': 'Coqs sélectionnés pour la reproduction et la vente, en bonne santé.',
  'poulets': 'Poulets destinés à l’élevage et à la consommation, suivis pour une croissance régulière.',
  'pigeons': 'Pigeons d’élevage, proposés à l’unité ou par petit lot.',
  'lapins-domestiques': 'Lapins domestiques élevés en clapier, disponibles en plusieurs coloris.',
};

const STYLE = `
.elev-nav { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; margin: 8px 0 24px; }
.elev-nav a {
  padding: 8px 16px; border-radius: 999px; border: 1px solid #2dd4bf; color: #2dd4bf;
  text-decoration: none; font-weight: 600; transition: background 0.2s, color 0.2s;
}
.elev-nav a:hover { background: #2dd4bf; color: #0b0f1a; }
.elev-grille { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 18px; margin-top: 14px; align-items: stretch; }
@keyframes elevApparait {
  from { opacity: 0; transform: translateY(20px) scale(0.98); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
.elev-carte {
  margin: 0; display: flex; flex-direction: column; overflow: hidden; padding: 0;
  animation: elevApparait 0.6s ease-out both;
  transition: transform 0.25s, box-shadow 0.25s;
}
.elev-carte:hover { transform: translateY(-4px); box-shadow: 0 12px 28px rgba(45, 212, 191, 0.2); }
.elev-carte img { width: 100%; height: 160px; object-fit: cover; display: block; transition: transform 0.6s ease; }
.elev-carte > .elev-bouton, .elev-carte > form { margin-top: auto; }
.elev-carte:hover img { transform: scale(1.06); }
.elev-legende { padding: 10px 12px 0; color: #e8ecf5; font-weight: 700; font-size: 0.95rem; }
.elev-description { margin: 6px 0 14px; max-width: 640px; color: var(--discret); font-size: 0.95rem; line-height: 1.6; }
.elev-bouton {
  margin: 14px 16px 16px; text-align: center; background: #2dd4bf; color: #0b0f1a;
  padding: 10px 12px; border-radius: 10px; font-weight: 700; text-decoration: none;
}
.elev-bouton:hover { filter: brightness(1.05); }
.elev-titre-groupe { border-bottom: 2px solid #2dd4bf; padding-bottom: 8px; margin-top: 56px; }
.elev-sous-titre { margin-top: 36px; color: #2dd4bf; }
@media (prefers-reduced-motion: reduce) {
  .elev-carte, .elev-carte img { animation: none; transition: none; }
  .elev-carte:hover img { transform: none; }
}
`;

export default function PageElevage() {
  return (
    <main>
      <style>{STYLE}</style>
      <div className="fond-secteur" style={{ backgroundImage: "url(/fond-elevage.jpg)" }} aria-hidden />

      <header style={{ textAlign: 'center', marginBottom: 16 }}>
        <img
          src="/logos/secteur-elevage-bleu.png"
          alt="KBT Élevage"
          style={{ height: 120, background: '#fff', borderRadius: 16, padding: 6, marginBottom: 10 }}
        />
        <h1>KBT Élevage</h1>
        <p style={{ color: 'var(--discret)' }}>Optez pour la qualité et l’expérience au service de vos élevages.</p>
      </header>

      <nav className="elev-nav">
        {GROUPES.map((g) => (
          <a key={g.id} href={`#${g.id}`}>{g.titre}</a>
        ))}
      </nav>

      {GROUPES.map((groupe) => (
        <section key={groupe.id} id={groupe.id} style={{ scrollMarginTop: 80 }}>
          <h2 className="elev-titre-groupe">{groupe.titre}</h2>

          {groupe.categories.map((cat) => (
            <div key={cat.id} id={cat.id} style={{ scrollMarginTop: 80 }}>
              <h3 className="elev-sous-titre">{cat.titre}</h3>
              {DESCRIPTIONS[cat.id] && <p className="elev-description">{DESCRIPTIONS[cat.id]}</p>}
              <div className="elev-grille">
                {cat.photos.map((p, i) => (
                  <figure key={p.src} className="carte elev-carte" style={{ animationDelay: `${(i % 6) * 0.08}s` }}>
                    <img src={p.src} alt={p.legende ?? cat.titre} />
                    <figcaption className="elev-legende">{p.legende}</figcaption>
                    <BoutonCommander animal={cat.animal} />
                  </figure>
                ))}
              </div>
            </div>
          ))}
        </section>
      ))}

      <p style={{ marginTop: 32 }}>
        <a href="/">← Retour à l’accueil</a>
      </p>
    </main>
  );
}
