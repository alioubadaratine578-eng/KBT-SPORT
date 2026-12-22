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
          <h1 className="intro-titre">BIENVENUE chez KARANG BUSINESS</h1>
          <p className="intro-sous-titre">Tine et frères · Karang Poste, Sénégal</p>
        </div>
      )}

      {/* Le contenu reste présent dans la page, même pendant l'écran d'entrée */}
      <div className="intro-contenu" style={{ display: ouvert ? 'block' : 'none' }}>
        {children}
      </div>
    </>
  );
}
