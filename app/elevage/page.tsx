// Page du secteur élevage (Bergeries KBT). Les produits seront ajoutés plus tard.

export default function PageElevage() {
  return (
    <main>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <img
          src="/logos/secteur-elevage-bleu.png"
          alt="Bergeries KBT"
          style={{ height: 96, background: '#fff', borderRadius: 12, padding: 4 }}
        />
        <h1>Bergeries KBT</h1>
      </div>

      <section className="carte">
        <h2>Élevage</h2>
        <p style={{ color: 'var(--discret)' }}>
          Optez pour la qualité et l’expérience au service de vos élevages.
        </p>
        <p style={{ color: 'var(--discret)' }}>Le catalogue des animaux sera bientôt disponible sur cette page.</p>
      </section>

      <section style={{ marginTop: 24 }}>
        <h2>Les moutons femelles</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16, marginTop: 12 }}>
          {[1, 2, 3].map((n) => (
            <figure key={n} className="carte" style={{ margin: 0 }}>
              <img src={`/elevage/femelle-${n}.jpg`} alt={`Mouton femelle ${n}`} style={{ width: '100%', borderRadius: 8 }} />
            </figure>
          ))}
        </div>
      </section>

      <section style={{ marginTop: 24 }}>
        <h2>Mouton Ossawatt mâles</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16, marginTop: 12 }}>
          {[1, 2, 3].map((n) => (
            <figure key={n} className="carte" style={{ margin: 0 }}>
              <img src={`/elevage/ossawatt-male-${n}.jpg`} alt={`Mouton Ossawatt mâle ${n}`} style={{ width: '100%', borderRadius: 8 }} />
            </figure>
          ))}
        </div>
      </section>

      <section style={{ marginTop: 24 }}>
        <h2>Les moutons mâles</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16, marginTop: 12 }}>
          {[1, 2, 3].map((n) => (
            <figure key={n} className="carte" style={{ margin: 0 }}>
              <img src={`/elevage/belier-${n}.jpg`} alt={`Mouton mâle ${n}`} style={{ width: '100%', borderRadius: 8 }} />
            </figure>
          ))}
        </div>
      </section>

      <section style={{ marginTop: 24 }}>
        <h2>Les pigeons : différentes races</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16, marginTop: 12 }}>
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <figure key={n} className="carte" style={{ margin: 0 }}>
              <img src={`/elevage/pigeon-${n}.jpg`} alt={`Pigeon, race ${n}`} style={{ width: '100%', borderRadius: 8 }} />
            </figure>
          ))}
        </div>
      </section>

      <section style={{ marginTop: 24 }}>
        <h2>Les coqs</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16, marginTop: 12 }}>
          <figure className="carte" style={{ margin: 0 }}>
            <img src="/elevage/coq-noir.jpg" alt="Coq noir" style={{ width: '100%', borderRadius: 8, background: '#fff' }} />
            <figcaption style={{ marginTop: 8, color: 'var(--discret)' }}>Coq noir</figcaption>
          </figure>
          <figure className="carte" style={{ margin: 0 }}>
            <img src="/elevage/coq-peint.jpg" alt="Coq aux plumes colorées" style={{ width: '100%', borderRadius: 8 }} />
            <figcaption style={{ marginTop: 8, color: 'var(--discret)' }}>Coq aux plumes colorées</figcaption>
          </figure>
          <figure className="carte" style={{ margin: 0 }}>
            <img src="/elevage/coq-et-poule.jpg" alt="Coq et poule" style={{ width: '100%', borderRadius: 8 }} />
            <figcaption style={{ marginTop: 8, color: 'var(--discret)' }}>Coq et poule</figcaption>
          </figure>
        </div>
      </section>

      <section style={{ marginTop: 24 }}>
        <h2>Les poulets</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16, marginTop: 12 }}>
          {[
            { src: '/elevage/poule-tachetee.jpg', titre: 'Poule tachetée noire et blanche' },
            { src: '/elevage/poulet-blanc.jpg', titre: 'Poulet blanc' },
            { src: '/elevage/poulets-blancs.jpg', titre: 'Poulets blancs' },
          ].map((p) => (
            <figure key={p.src} className="carte" style={{ margin: 0 }}>
              <img src={p.src} alt={p.titre} style={{ width: '100%', borderRadius: 8, background: '#fff' }} />
              <figcaption style={{ marginTop: 8, color: 'var(--discret)' }}>{p.titre}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section style={{ marginTop: 24 }}>
        <h2>Les lapins domestiques</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16, marginTop: 12 }}>
          {[
            { src: '/elevage/lapin-noir-blanc.jpg', titre: 'Lapin noir et blanc' },
            { src: '/elevage/lapin-angora.jpg', titre: 'Lapin angora' },
            { src: '/elevage/lapin-noir.jpg', titre: 'Lapin noir' },
          ].map((l) => (
            <figure key={l.src} className="carte" style={{ margin: 0 }}>
              <img src={l.src} alt={l.titre} style={{ width: '100%', borderRadius: 8 }} />
              <figcaption style={{ marginTop: 8, color: 'var(--discret)' }}>{l.titre}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <p style={{ marginTop: 24 }}>
        <a href="/">← Retour à l’accueil</a>
      </p>
    </main>
  );
}
