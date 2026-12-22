// English home page: short, factual version of the French home page.

export const metadata = {
  title: 'KARANG BUSINESS · Football pitch, gym, truck rental and livestock in Karang Poste',
  description:
    'KARANG BUSINESS (Tine et frères), Karang Poste, Senegal: minifootball pitch, fitness club, truck rental and livestock. Book online.',
};

const SECTEURS = [
  { nom: 'Minifootball pitch', description: 'Book the pitch by the hour, with or without floodlights.', href: '/terrain' },
  { nom: 'Fitness Club', description: 'Gym membership: monthly subscription or pay per session.', href: '/salle' },
  { nom: 'Truck rental', description: 'Tipper, refrigerated or tanker trucks.', href: '/transport' },
  { nom: 'KBT Livestock', description: 'Sheep, goats, poultry, pigeons and rabbits.', href: '/elevage' },
];

export default function Home() {
  return (
    <main>
      <header style={{ textAlign: 'center', marginBottom: 24 }}>
        <img
          src="/logos/groupe-bleu.png"
          alt="KARANG BUSINESS"
          style={{ height: 120, background: '#fff', borderRadius: 16, padding: 6, marginBottom: 12 }}
        />
        <h1>KARANG BUSINESS</h1>
        <p style={{ color: 'var(--discret)' }}>Tine et frères · Karang Poste, Senegal</p>
        <p>
          <a href="/" style={{ color: '#2dd4bf' }}>Français</a>
        </p>
      </header>

      <section className="carte" style={{ marginBottom: 24 }}>
        <h2 style={{ marginTop: 0 }}>About us</h2>
        <p>
          KARANG BUSINESS, part of the Tine et frères group, brings together several activities in Karang Poste:
          a minifootball pitch, a fitness club, truck rental and livestock. Logistics and trading are coming soon.
          Our goal is to offer simple, reliable services that you can book online or ask our team about directly.
        </p>
        <ul style={{ listStyle: 'none', padding: 0, margin: '12px 0 0', display: 'grid', gap: 6 }}>
          <li><strong>Address:</strong> RUE 27, near the minifootball pitch, Karang Poste, Senegal</li>
          <li><strong>Opening hours:</strong> 7 days a week. Fitness club open from 7 am to midnight.</li>
          <li>
            <strong>Contact:</strong>{' '}
            <a href="https://wa.me/221756418077" target="_blank" rel="noopener noreferrer">+221 75 641 80 77</a> (WhatsApp and phone)
          </li>
          <li>
            <strong>Map:</strong>{' '}
            <a href="https://www.google.com/maps/search/?api=1&query=Karang+Poste+Senegal" target="_blank" rel="noopener noreferrer">View on the map</a>
          </li>
        </ul>
      </section>

      <h2>Our services</h2>
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
        {SECTEURS.map((s) => (
          <a key={s.nom} href={s.href} style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="carte" style={{ height: '100%' }}>
              <h3 style={{ marginTop: 0 }}>{s.nom}</h3>
              <p style={{ color: 'var(--discret)' }}>{s.description}</p>
              <span className="bouton-decouvrir">Learn more →</span>
            </div>
          </a>
        ))}
      </section>
    </main>
  );
}
