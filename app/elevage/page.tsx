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

      <p style={{ marginTop: 24 }}>
        <a href="/">← Retour à l’accueil</a>
      </p>
    </main>
  );
}
