import './globals.css';
import type { ReactNode } from 'react';

export const metadata = {
  title: 'KBTgroup',
  description: 'Gestion et réservations KBTgroup',
};

const LIENS = [
  { href: '/', libelle: 'Accueil' },
  { href: '/terrain', libelle: 'Terrain' },
  { href: '/salle', libelle: 'Salle' },
  { href: '/transport', libelle: 'Transport' },
  { href: '/elevage', libelle: 'Élevage' },
];

const STYLE_MENU = `
.menu-haut {
  position: sticky; top: 0; z-index: 40;
  display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 6px 18px;
  padding: 10px 16px; background: rgba(7, 11, 20, 0.92); backdrop-filter: blur(6px);
  border-bottom: 1px solid rgba(255, 201, 60, 0.25);
}
.menu-haut a {
  color: #e8ecf5; text-decoration: none; font-weight: 600; font-size: 0.95rem;
  padding: 6px 4px; border-bottom: 2px solid transparent; transition: color 0.2s, border-color 0.2s;
}
.menu-haut a:hover { color: #ffc93c; border-bottom-color: #ffc93c; }
`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <style>{STYLE_MENU}</style>
        <nav className="menu-haut">
          {LIENS.map((l) => (
            <a key={l.href} href={l.href}>{l.libelle}</a>
          ))}
        </nav>
        {children}
      </body>
    </html>
  );
}
