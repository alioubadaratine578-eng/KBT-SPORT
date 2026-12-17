import './globals.css';
import type { ReactNode } from 'react';

export const metadata = {
  title: 'KBTgroup',
  description: 'Gestion et réservations KBTgroup',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
