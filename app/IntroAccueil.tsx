'use client';

import { useEffect, useState, type ReactNode } from 'react';

// Phrases qui défilent sur l'écran d'accueil, une par domaine du groupe
const MESSAGES = [
  'Sport : terrain de foot et salle de sport',
  'Transport et location de camions',
  'Logistics : transport et livraison',
  'Commerce : import et export',
];

const STYLE = `
@keyframes introFondu {
  from { opacity: 0; } to { opacity: 1; }
}
@keyframes introLogo {
  0% { opacity: 0; transform: scale(0.6) rotate(-6deg); }
  70% { opacity: 1; transform: scale(1.05) rotate(1deg); }
  100% { opacity: 1; transform: scale(1) rotate(0deg); }
}
@keyframes introTexte {
  from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); }
}
@keyframes introPulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(255, 201, 60, 0.5); }
  50% { box-shadow: 0 0 0 16px rgba(255, 201, 60, 0); }
}
.intro-overlay {
  position: fixed; inset: 0; z-index: 50;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  background: radial-gradient(circle at center, #14203a 0%, #070b14 70%);
  padding: 24px; text-align: center;
  animation: introFondu 0.6s ease both;
}
.intro-logo {
  height: 180px; background: #fff; border-radius: 20px; padding: 8px;
  animation: introLogo 1.1s ease-out both;
}
.intro-titre {
  color: #ffc93c; font-size: 1.6rem; font-weight: 800; margin: 20px 0 8px;
  animation: introTexte 0.8s 0.5s ease-out both;
}
.intro-message {
  color: #e8ecf5; font-size: 1.05rem; min-height: 2.2em; margin: 0 0 24px;
  animation: introTexte 0.6s ease-out both;
}
.intro-bouton {
  background: #ffc93c; color: #0b0f1a; border: none; border-radius: 12px;
  padding: 14px 24px; font-weight: 700; font-size: 1rem; cursor: pointer;
  animation: introTexte 0.8s 0.9s ease-out both, introPulse 2s 1.7s infinite;
}
.intro-passer {
  background: none; border: none; color: #9aa4b8; margin-top: 14px; cursor: pointer; text-decoration: underline;
}
.intro-contenu { animation: introFondu 0.8s ease both; }
@media (prefers-reduced-motion: reduce) {
  .intro-overlay, .intro-logo, .intro-titre, .intro-message, .intro-bouton, .intro-contenu { animation: none; }
}
`;

export default function IntroAccueil({ children }: { children: ReactNode }) {
  const [ouvert, setOuvert] = useState(false);
  const [index, setIndex] = useState(0);

  // Fait défiler les messages tant que l'écran d'accueil est affiché
  useEffect(() => {
    if (ouvert) return;
    const minuteur = setInterval(() => {
      setIndex((i) => (i + 1) % MESSAGES.length);
    }, 2600);
    return () => clearInterval(minuteur);
  }, [ouvert]);

  return (
    <>
      <style>{STYLE}</style>

      {!ouvert && (
        <div className="intro-overlay" role="dialog" aria-label="Bienvenue KBT Group">
          <img src="/logos/groupe-bleu.png" alt="KARANG BUSINESS" className="intro-logo" />
          <h1 className="intro-titre">Bienvenue dans le monde business KBT Group</h1>
          <p key={index} className="intro-message">{MESSAGES[index]}</p>
          <button type="button" className="intro-bouton" onClick={() => setOuvert(true)}>
            Découvrir ce qu’il y a à l’intérieur
          </button>
          <button type="button" className="intro-passer" onClick={() => setOuvert(true)}>
            Passer
          </button>
        </div>
      )}

      {/* Le contenu reste présent dans la page, même pendant l'écran d'accueil */}
      <div className="intro-contenu" style={{ display: ouvert ? 'block' : 'none' }}>
        {children}
      </div>
    </>
  );
}
