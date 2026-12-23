import './globals.css';
import type { ReactNode } from 'react';
import Script from 'next/script';

const ID_GOOGLE_ANALYTICS = process.env.NEXT_PUBLIC_GA_ID || 'G-21LQK47F1B';

export const metadata = {
  title: 'KARANG BUSINESS · Terrain, salle, transport et élevage à Karang Poste',
  description:
    'KARANG BUSINESS (Tine et frères) à Karang Poste, Sénégal : terrain de minifoot, salle de sport, location de camions et élevage. Réservez en ligne.',
  icons: { icon: '/favicon.png', apple: '/favicon.png' },
  openGraph: {
    title: 'KARANG BUSINESS · Karang Poste',
    description: 'Terrain de minifoot, salle de sport, location de camions et élevage.',
    images: ['/logos/groupe-bleu.png'],
    locale: 'fr_SN',
    type: 'website',
  },
};

const LIENS = [
  { href: '/terrain', libelle: 'Terrain' },
  { href: '/salle', libelle: 'Salle' },
  { href: '/transport', libelle: 'Transport' },
  { href: '/elevage', libelle: 'Élevage' },
  { href: '/espace', libelle: 'Espace personnel' },
];

const STYLE_MENU = `
.menu-haut {
  position: sticky; top: 0; z-index: 40;
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px 18px;
  padding: 10px 16px; background: rgba(7, 11, 20, 0.92); backdrop-filter: blur(6px);
  border-bottom: 1px solid rgba(45, 212, 191, 0.25);
}
.menu-haut .liens-secondaires { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 18px; }
.menu-haut .bouton-accueil {
  background: #2dd4bf; color: #070b14; font-weight: 700; border-radius: 999px;
  padding: 6px 16px; border-bottom: 0;
}
.menu-haut .bouton-accueil:hover { color: #070b14; background: #99f6e4; border-bottom-color: transparent; }
.menu-haut a {
  color: #e8ecf5; text-decoration: none; font-weight: 600; font-size: 0.95rem;
  padding: 6px 4px; border-bottom: 2px solid transparent; transition: color 0.2s, border-color 0.2s;
}
.menu-haut a:hover { color: #2dd4bf; border-bottom-color: #2dd4bf; }
.menu-haut .langue-bouton {
  border: 1px solid rgba(45, 212, 191, 0.6); border-radius: 999px; padding: 4px 12px; font-size: 0.85rem;
}
.menu-haut .langue-bouton:hover { background: rgba(45, 212, 191, 0.15); border-bottom-color: transparent; }
.bouton-whatsapp {
  position: fixed; right: 18px; bottom: 18px; z-index: 45;
  background: #25d366; color: #fff; font-weight: 700; text-decoration: none;
  padding: 12px 18px; border-radius: 999px; box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
}
.bouton-whatsapp:hover { transform: translateY(-2px); }
`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${ID_GOOGLE_ANALYTICS}`} strategy="afterInteractive" />
        <Script id="ga-init" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${ID_GOOGLE_ANALYTICS}');`}
        </Script>
        <style>{STYLE_MENU}</style>
        <a
          href="https://wa.me/221756418077"
          target="_blank"
          rel="noopener noreferrer"
          className="bouton-whatsapp"
          aria-label="Nous écrire sur WhatsApp"
        >
          WhatsApp
        </a>
        <nav className="menu-haut">
          <a href="/" className="bouton-accueil">Accueil</a>
          <div className="liens-secondaires">
            {LIENS.map((l) => (
              <a key={l.href} href={l.href}>{l.libelle}</a>
            ))}
          </div>
          <div className="choix-langue" aria-label="Choix de la langue" style={{ display: 'flex', gap: 6 }}>
            <a href="/" hrefLang="fr" className="langue-bouton">FR</a>
            <a href="/en" hrefLang="en" className="langue-bouton">EN</a>
          </div>
        </nav>
        {children}
        <footer style={{ marginTop: 40, padding: '24px 16px', borderTop: '1px solid rgba(45, 212, 191, 0.25)', textAlign: 'center', color: '#9aa4b8', fontSize: '0.95rem' }}>
          <p style={{ margin: '4px 0' }}><strong style={{ color: '#2dd4bf' }}>KBT Group</strong></p>
          <p style={{ margin: '4px 0' }}>
            Adresse : RUE 27, près du terrain Minifoot, Karang Poste ·{' '}
            <a href="https://www.google.com/maps/search/?api=1&query=Karang+Poste+Senegal" target="_blank" rel="noopener noreferrer" style={{ color: '#2dd4bf' }}>Voir sur la carte</a>
          </p>
          <p style={{ margin: '4px 0' }}>Salle de sport ouverte 24h/24, 7j/7</p>
          <p style={{ margin: '4px 0' }}><a href="/mentions-legales" style={{ color: '#2dd4bf' }}>Mentions légales et confidentialité</a> · <a href="/en" style={{ color: '#2dd4bf' }}>English</a></p>
          <p style={{ margin: '4px 0' }}>
            WhatsApp : <a href="https://wa.me/221756418077" target="_blank" rel="noopener noreferrer" style={{ color: '#2dd4bf' }}>+221 75 641 80 77</a>
          </p>
        </footer>
      </body>
    </html>
  );
}
