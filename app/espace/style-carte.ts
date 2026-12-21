// Style commun des cartes imprimables (reçu terrain et carte membre salle).
export const STYLE_CARTE = `
.carte-imprimable { max-width: 560px; margin: 24px auto; border-radius: 18px; overflow: hidden; color: #fff;
  background: linear-gradient(135deg, #3b1fa8 0%, #6d28d9 60%, #8b5cf6 100%); box-shadow: 0 14px 36px rgba(0,0,0,0.35); }
.carte-entete { padding: 22px 24px 8px; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.carte-entete h2 { margin: 0; font-size: 20px; color: #fff; }
.carte-entete small { color: #ddd6fe; }
.carte-corps { background: #fff; color: #1f2937; padding: 18px 24px 22px; }
.carte-ligne { display: flex; justify-content: space-between; gap: 12px; padding: 8px 0; border-bottom: 1px solid #e5e7eb; }
.carte-ligne span:first-child { color: #6b7280; }
.carte-ligne span:last-child { font-weight: 600; text-align: right; }
.carte-matricule { margin: 14px 0 6px; border: 1px solid rgba(255,255,255,0.45); border-radius: 12px; padding: 12px 16px; background: rgba(255,255,255,0.08); }
.carte-matricule small { color: #ddd6fe; }
.carte-matricule strong { display: block; font-size: 22px; letter-spacing: 1px; }
.carte-signature { margin-top: 18px; text-align: right; color: #6b7280; font-size: 14px; }
.carte-signature div { border-top: 1px solid #9ca3af; display: inline-block; padding-top: 6px; min-width: 200px; }
@media print {
  .no-print, nav, .menu-haut, header, footer { display: none !important; }
  body { background: #fff !important; }
  .carte-imprimable { box-shadow: none; margin: 0 auto; }
  .carte-entete, .carte-matricule { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .carte-imprimable { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}
`;
