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
            <nav className="intro-barre" aria-label="Nos secteurs">
              <span className="intro-barre-titre">Nos secteurs</span>
              <a href="/terrain" className="intro-barre-lien"><span className="intro-point" />Terrain</a>
              <a href="/salle" className="intro-barre-lien"><span className="intro-point" />Salle</a>
              <a href="/transport" className="intro-barre-lien"><span className="intro-point" />Transport</a>
              <a href="/elevage" className="intro-barre-lien"><span className="intro-point" />Élevage</a>
            </nav>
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
        {children}
      </div>
    </>
  );
}
