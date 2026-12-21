'use client';

import { useState } from 'react';
import { supabaseBrowser } from '@/lib/supabase/browser';

const SITE = process.env.NEXT_PUBLIC_SITE_ID as string;
const WHATSAPP = '221756418077';

// Bouton « Commander » : enregistre la commande dans la base, puis ouvre WhatsApp avec le récapitulatif.
export default function BoutonCommander({ animal }: { animal: string }) {
  const supabase = supabaseBrowser();
  const [ouvert, setOuvert] = useState(false);
  const [nom, setNom] = useState('');
  const [tel, setTel] = useState('');
  const [quantite, setQuantite] = useState(1);
  const [date, setDate] = useState('');
  const [message, setMessage] = useState('');
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [fait, setFait] = useState(false);

  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    setErreur('');
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setErreur('Pas de connexion internet. Vérifiez votre connexion puis réessayez.');
      return;
    }
    setEnvoi(true);
    const { error } = await supabase.rpc('creer_commande_elevage', {
      p_site: SITE,
      p_nom: nom,
      p_telephone: tel,
      p_animal: animal,
      p_quantite: quantite,
      p_date_souhaitee: date || null,
      p_message: message,
    });
    setEnvoi(false);
    if (error) {
      setErreur(error.message);
      return;
    }

    const lignes = [
      `Bonjour, je souhaite commander chez KBT Élevage.`,
      `Client : ${nom}`,
      `Téléphone : ${tel}`,
      `Animal : ${animal}`,
      `Quantité : ${quantite}`,
      date ? `Date souhaitée : ${date}` : null,
      message ? `Message : ${message}` : null,
    ].filter(Boolean);
    window.open(
      `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lignes.join('\n'))}`,
      '_blank',
      'noopener,noreferrer'
    );
    setFait(true);
  }

  if (fait) {
    return <p className="elev-bouton" style={{ textAlign: 'center' }}>Commande enregistrée. Terminez l’envoi sur WhatsApp.</p>;
  }

  if (!ouvert) {
    return (
      <button type="button" className="elev-bouton" onClick={() => setOuvert(true)}>
        Commander
      </button>
    );
  }

  return (
    <form onSubmit={envoyer} style={{ margin: '10px 12px 12px', display: 'grid', gap: 8 }}>
      <input placeholder="Votre nom" value={nom} onChange={(e) => setNom(e.target.value)} required />
      <input placeholder="Numéro WhatsApp" value={tel} onChange={(e) => setTel(e.target.value)} required />
      <input
        type="number"
        min={1}
        max={1000}
        value={quantite}
        onChange={(e) => setQuantite(Number(e.target.value))}
        aria-label="Quantité"
        required
      />
      <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Date souhaitée" />
      <textarea placeholder="Message (facultatif)" value={message} onChange={(e) => setMessage(e.target.value)} rows={2} />
      {erreur && <p className="message-err">{erreur}</p>}
      <button type="submit" className="elev-bouton" disabled={envoi} style={{ margin: 0 }}>
        {envoi ? 'Envoi…' : 'Valider la commande'}
      </button>
    </form>
  );
}
