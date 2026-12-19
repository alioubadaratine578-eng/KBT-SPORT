// Page du secteur élevage (KBT Élevage) : animaux regroupés par type, avec bouton Commander.

const WHATSAPP = '221756418077';

type Photo = { src: string; legende?: string };
type Categorie = { titre: string; animal: string; photos: Photo[] };
type Groupe = { titre: string; categories: Categorie[] };

const GROUPES: Groupe[] = [
  {
    titre: 'Ovins',
    categories: [
      {
        titre: 'Moutons femelles',
        animal: 'mouton femelle',
        photos: [1, 2, 3].map((n) => ({ src: `/elevage/femelle-${n}.jpg` })),
      },
      {
        titre: 'Moutons mâles',
        animal: 'mouton mâle',
        photos: [1, 2, 3].map((n) => ({ src: `/elevage/belier-${n}.jpg` })),
      },
      {
        titre: 'Moutons Ossawatt mâles',
        animal: 'mouton Ossawatt mâle',
        photos: [1, 2, 3].map((n) => ({ src: `/elevage/ossawatt-male-${n}.jpg` })),
      },
    ],
  },
  {
    titre: 'Volailles',
    categories: [
      {
        titre: 'Coqs',
        animal: 'coq',
        photos: [
          { src: '/elevage/coq-noir.jpg', legende: 'Coq noir' },
          { src: '/elevage/coq-peint.jpg', legende: 'Coq aux plumes colorées' },
          { src: '/elevage/coq-et-poule.jpg', legende: 'Coq et poule' },
        ],
      },
      {
        titre: 'Poulets',
        animal: 'poulet',
        photos: [
          { src: '/elevage/poule-tachetee.jpg', legende: 'Poule tachetée noire et blanche' },
          { src: '/elevage/poulet-blanc.jpg', legende: 'Poulet blanc' },
          { src: '/elevage/poulets-blancs.jpg', legende: 'Poulets blancs' },
        ],
      },
      {
        titre: 'Pigeons',
        animal: 'pigeon',
        photos: [1, 2, 3, 4, 5, 6].map((n) => ({ src: `/elevage/pigeon-${n}.jpg` })),
      },
    ],
  },
  {
    titre: 'Lapins',
    categories: [
      {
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

function lienCommande(animal: string) {
  const texte = encodeURIComponent(`Bonjour, je souhaite commander un ${animal} chez KBT Élevage.`);
  return `https://wa.me/${WHATSAPP}?text=${texte}`;
}

const grille = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16, marginTop: 12 } as const;

export default function PageElevage() {
  return (
    <main>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <img
          src="/logos/secteur-elevage-bleu.png"
          alt="KBT Élevage"
          style={{ height: 96, background: '#fff', borderRadius: 12, padding: 4 }}
        />
        <h1>KBT Élevage</h1>
      </div>

      <section className="carte">
        <h2>Élevage</h2>
        <p style={{ color: 'var(--discret)' }}>
          Optez pour la qualité et l’expérience au service de vos élevages.
        </p>
      </section>

      {GROUPES.map((groupe) => (
        <section key={groupe.titre} style={{ marginTop: 32 }}>
          <h2 style={{ borderBottom: '2px solid #ffc93c', paddingBottom: 6 }}>{groupe.titre}</h2>

          {groupe.categories.map((cat) => (
            <div key={cat.titre} style={{ marginTop: 20 }}>
              <h3>{cat.titre}</h3>
              <div style={grille}>
                {cat.photos.map((p) => (
                  <figure key={p.src} className="carte" style={{ margin: 0, display: 'flex', flexDirection: 'column' }}>
                    <img
                      src={p.src}
                      alt={p.legende ?? cat.titre}
                      style={{ width: '100%', borderRadius: 8, background: '#fff' }}
                    />
                    {p.legende && (
                      <figcaption style={{ marginTop: 8, color: 'var(--discret)' }}>{p.legende}</figcaption>
                    )}
                    <a
                      href={lienCommande(cat.animal)}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        marginTop: 10, textAlign: 'center', background: '#ffc93c', color: '#0b0f1a',
                        padding: '10px 12px', borderRadius: 10, fontWeight: 700, textDecoration: 'none',
                      }}
                    >
                      Commander
                    </a>
                  </figure>
                ))}
              </div>
            </div>
          ))}
        </section>
      ))}

      <p style={{ marginTop: 24 }}>
        <a href="/">← Retour à l’accueil</a>
      </p>
    </main>
  );
}
