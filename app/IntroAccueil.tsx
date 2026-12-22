'use client';

import { useEffect, useState, type ReactNode } from 'react';

// Écran d'entrée : logo qui tourne et message de bienvenue affiché 5 secondes, puis le site apparaît.
const DUREE_MS = 5000;

const STYLE = `
@keyframes introFondu {
  from { opacity: 0; } to { opacity: 1; }
}
@keyframes introTourne {
  from { transform: rotateY(0deg); } to { transform: rotateY(360deg); }
}
@keyframes introVentile {
  from { transform: rotate(0deg); } to { transform: rotate(360deg); }
}
@keyframes introFond {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}
.intro-overlay {
  position: fixed; inset: 0; z-index: 50;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  background: linear-gradient(120deg, #070b14, #0b2a3d, #072c2a, #0a1a33, #070b14);
  background-size: 300% 300%;
  padding: 24px; text-align: center;
  animation: introFondu 0.4s ease both, introFond 14s ease infinite;
}
.intro-logo {
  height: 140px; background: #fff; border-radius: 14px; padding: 8px;
  animation: introTourne 6s linear infinite;
  transform-style: preserve-3d;
}
.intro-ventilateur {
  width: min(70vw, 300px); height: auto; margin-top: 18px;
  background: #fff; border-radius: 24px; padding: 10px; box-sizing: border-box;
  animation: introVentile 14s linear infinite;
  will-change: transform; backface-visibility: hidden; image-rendering: auto;
}
.intro-titre {
  color: #e8ecf5; font-size: 1.4rem; font-weight: 700; margin: 20px 0 6px;
}
.intro-sous-titre {
  color: #9aa4b8; font-size: 0.95rem; margin: 0 0 16px;
}
.intro-passer {
  background: none; border: none; color: #9aa4b8; cursor: pointer; text-decoration: underline; font-size: 0.9rem;
}
.intro-ligne {
  display: flex; align-items: center; justify-content: center; gap: 22px; flex-wrap: wrap;
  max-width: 900px; margin-top: 8px;
}
.intro-texte { text-align: center; }
.intro-barre {
  display: flex; flex-direction: column; gap: 6px; padding: 14px; min-width: 190px;
  border-radius: 22px; background: rgba(255, 255, 255, 0.08); backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px); border: 1px solid rgba(255, 255, 255, 0.25);
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.25);
}
.intro-barre-titre {
  font-size: 0.72rem; letter-spacing: 0.08em; text-transform: uppercase; color: #9aa4b8; padding: 0 12px 4px;
}
.intro-barre-lien {
  display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-radius: 14px;
  color: #ffffff; text-decoration: none; font-weight: 600; border: 1px solid transparent;
}
.intro-barre-lien:hover { background: rgba(255, 255, 255, 0.14); border-color: rgba(255, 255, 255, 0.4); }
.intro-point { width: 8px; height: 8px; border-radius: 50%; background: #2dd4bf; flex-shrink: 0; }
@media (max-width: 600px) {
  .intro-barre { min-width: 0; width: 100%; flex-direction: row; flex-wrap: wrap; justify-content: center; }
  .intro-barre-titre { width: 100%; text-align: center; }
  .intro-barre-lien { padding: 8px 12px; }
}
.intro-actions { display: flex; align-items: center; justify-content: center; gap: 14px; flex-wrap: wrap; margin-top: 8px; }
.intro-menu { position: fixed; top: 72px; left: 16px; z-index: 45; }
.intro-menu summary {
  list-style: none; cursor: pointer; display: inline-flex; align-items: center; gap: 8px;
  padding: 10px 18px; border-radius: 14px; font-weight: 700; color: #070b14; background: #2dd4bf;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);
}
.intro-menu summary::-webkit-details-marker { display: none; }
.intro-menu-liste {
  position: absolute; top: calc(100% + 10px); left: 0; z-index: 60; width: 250px;
  display: flex; flex-direction: column; gap: 4px; padding: 12px; text-align: left;
  border-radius: 20px; background: rgba(255, 255, 255, 0.08); backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px); border: 1px solid rgba(255, 255, 255, 0.25);
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.35);
}
.intro-menu-liste a { color: #ffffff; text-decoration: none; padding: 10px 14px; border-radius: 14px; font-weight: 600; }
.intro-menu-liste a:hover { background: rgba(255, 255, 255, 0.14); }
.intro-menu-titre { font-size: 0.72rem; letter-spacing: 0.08em; text-transform: uppercase; color: #9aa4b8; padding: 8px 14px 2px; }
.intro-contenu { animation: introFondu 0.4s ease both; }
@media (prefers-reduced-motion: reduce) {
  .intro-overlay, .intro-logo, .intro-contenu, .intro-ventilateur { animation: none; }
  .intro-overlay { background: #070b14; }
}
`;

export default function IntroAccueil({ children }: { children: ReactNode }) {
  const [ouvert, setOuvert] = useState(false);

  // Le message reste affiché pendant 5 secondes, puis le site s'affiche
  useEffect(() => {
    if (ouvert) return;
    const minuteur = setTimeout(() => setOuvert(true), DUREE_MS);
    return () => clearTimeout(minuteur);
  }, [ouvert]);

  return (
    <>
      <style>{STYLE}</style>

      {!ouvert && (
        <div className="intro-overlay" role="dialog" aria-label="Bienvenue KARANG BUSINESS">
          <img src="/logos/groupe-bleu.png" alt="KARANG BUSINESS" className="intro-logo" />
          <img src="/intro-secteurs.png" alt="Nos secteurs KBT" className="intro-ventilateur" />
          <div className="intro-ligne">
            <div className="intro-texte">
              <h1 className="intro-titre">BIENVENUE chez KARANG BUSINESS</h1>
              <p className="intro-sous-titre">Tine et frères · Karang Poste, Sénégal</p>
              <button type="button" className="intro-passer" onClick={() => setOuvert(true)}>Passer</button>
            </div>
          </div>
        </div>
      )}

      {/* Le contenu reste présent dans la page, même pendant l'écran d'entrée */}
      <div className="intro-contenu" style={{ display: ouvert ? 'block' : 'none' }}>
        <details className="intro-menu">
          <summary>☰ Menu</summary>
          <nav className="intro-menu-liste" aria-label="Menu du site">
            <span className="intro-menu-titre">Nos secteurs</span>
            <a href="/terrain">Terrain Minifoot</a>
            <a href="/salle">Fitness Club</a>
            <a href="/transport">Transport</a>
            <a href="/elevage">KBT Élevage</a>
            <span className="intro-menu-titre">Espace personnel</span>
            <a href="/espace">Espace personnel</a>
            <a href="/espace/tableau">Tableau de bord</a>
            <a href="/espace/tableau#qr-clients">QR des clients</a>
            <span className="intro-menu-titre">Autres</span>
            <a href="https://www.google.com/maps/search/?api=1&query=Karang+Poste+Senegal" target="_blank" rel="noopener noreferrer">Voir sur la carte</a>
            <a href="/mentions-legales">Mentions légales</a>
          </nav>
        </details>
        {children}
      </div>
    </>
  );
}
