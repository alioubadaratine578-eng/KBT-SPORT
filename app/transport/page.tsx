'use client';

import { useEffect, useState } from 'react';
import { supabaseBrowser } from '@/lib/supabase/browser';

const SITE = process.env.NEXT_PUBLIC_SITE_ID as string;

type Vehicule = {
  id: string;
  nom: string;
  attributs: { categorie?: string; photo?: string } | null;
  prix_forfait: number | null;
};

const fcfa = (n: number) => n.toLocaleString('fr-FR') + ' FCFA';

// Description courte de chaque catégorie de camion
const DESCRIPTIONS: Record<string, string> = {
  benne: 'Camion benne pour transporter sable, gravats, terre ou matériaux en vrac.',
  frigo: 'Camion frigorifique pour transporter des produits qui doivent rester au froid.',
  citerne: 'Camion citerne pour transporter des liquides en volume.',
};

// Photo de chaque catégorie de camion (fichiers dans public/vehicules/)
const PHOTOS: Record<string, string> = {
  benne: '/vehicules/benne.jpg',
  frigo: '/vehicules/frigo.jpg',
  citerne: '/vehicules/citerne.png',
};

export default function PageTransport() {
  const supabase = supabaseBrowser();

  const [vehicules, setVehicules] = useState<Vehicule[]>([]);
  const [choisi, setChoisi] = useState<Vehicule | null>(null);
  const [nom, setNom] = useState('');
  const [tel, setTel] = useState('');
  const [debut, setDebut] = useState('');
  const [fin, setFin] = useState('');
  const [message, setMessage] = useState('');
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [confirme, setConfirme] = useState(false);

  useEffect(() => {
    supabase
      .from('ressources')
      .select('id, nom, attributs, prix_forfait')
      .eq('site_id', SITE)
      .eq('type', 'vehicule')
      .eq('actif', true)
      .then(({ data, error }) => {
        if (error) setErreur('Impossible de charger les camions : ' + error.message);
        else setVehicules((data as Vehicule[]) ?? []);
      });
  }, []);

  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    if (!choisi) return;
    setErreur('');
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setErreur('Pas de connexion internet. Vérifiez votre connexion puis réessayez.');
      return;
    }
    setEnvoi(true);
    const { error } = await supabase.rpc('creer_demande_location', {
      p_site: SITE,
      p_ressource: choisi.id,
      p_nom: nom,
      p_telephone: tel,
      p_date_debut: debut,
      p_date_fin: fin,
      p_message: message,
    });
    setEnvoi(false);
    if (error) {
      setErreur(error.message);
      return;
    }
    setConfirme(true);
  }

  if (confirme) {
    return (
      <main>
        <h1>Demande envoyée</h1>
        <p>Merci {nom}. Votre demande pour le {choisi?.nom} du {debut} au {fin} a bien été reçue.</p>
        <p>Le gérant vous contactera sur WhatsApp au {tel} pour confirmer la location.</p>
      </main>
    );
  }

  return (
    <main>
      <div className="fond-secteur" style={{ backgroundImage: "url(/fond-transport.jpg)" }} aria-hidden />
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <img src="/logos/secteur-transport-bleu.png" alt="KBT Transport" style={{ height: 72, background: '#fff', borderRadius: 12, padding: 4 }} />
        <h1>Location de camions</h1>
      </div>
      <p style={{ color: 'var(--discret)' }}>Choisissez un camion, puis envoyez votre demande. Le paiement se fait avec le gérant.</p>

      {vehicules.map((v) => (
        <div key={v.id} className="carte" style={{ marginBottom: 28, padding: 18 }}>
          {PHOTOS[v.attributs?.categorie ?? ''] ? (
            <img src={PHOTOS[v.attributs!.categorie!]} alt={v.nom} style={{ width: '100%', height: 170, objectFit: 'cover', borderRadius: 8, marginBottom: 8 }} />
          ) : (
            <div style={{ height: 90, borderRadius: 8, background: 'var(--discret)', opacity: 0.2, marginBottom: 8 }} />
          )}
          <h2 style={{ margin: '6px 0 8px' }}>{v.nom}</h2>
          {DESCRIPTIONS[v.attributs?.categorie ?? ''] && (
            <p style={{ margin: '0 0 10px', color: 'var(--discret)', lineHeight: 1.55 }}>
              {DESCRIPTIONS[v.attributs!.categorie!]}
            </p>
          )}
          <p style={{ margin: '4px 0 14px', color: 'var(--discret)' }}>
            {v.prix_forfait != null ? 'Forfait : ' + fcfa(v.prix_forfait) : 'Forfait : prix à venir'}
          </p>
          <button type="button" onClick={() => { setChoisi(v); setErreur(''); }}>
            Réserver
          </button>
        </div>
      ))}
      {vehicules.length === 0 && !erreur && <p style={{ color: 'var(--discret)' }}>Aucun camion disponible.</p>}

      {choisi && (
        <form onSubmit={envoyer} className="carte" style={{ marginTop: 16 }}>
          <h2>Demande pour {choisi.nom}</h2>
          <label>Nom complet<input value={nom} onChange={(e) => setNom(e.target.value)} required /></label>
          <label>Numéro WhatsApp<input value={tel} onChange={(e) => setTel(e.target.value)} required /></label>
          <label>Date de début<input type="date" value={debut} onChange={(e) => setDebut(e.target.value)} required /></label>
          <label>Date de fin<input type="date" value={fin} onChange={(e) => setFin(e.target.value)} required /></label>
          <label>Message (facultatif)<textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={3} /></label>
          <button type="submit" disabled={envoi}>{envoi ? 'Envoi...' : 'Envoyer la demande'}</button>
          {erreur && <p className="message-err" role="alert">{erreur}</p>}
        </form>
      )}
      {!choisi && erreur && <p className="message-err" role="alert">{erreur}</p>}
    </main>
  );
}
