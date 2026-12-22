'use client';

import { useEffect, useState } from 'react';
import { supabaseBrowser } from '@/lib/supabase/browser';

const SITE = process.env.NEXT_PUBLIC_SITE_ID as string;

type Formule = {
  id: string;
  type: 'abonnement' | 'seance';
  libelle: string;
  frais_inscription: number;
  prix_periodique: number;
};

const fcfa = (n: number) => n.toLocaleString('fr-FR') + ' FCFA';

export default function PageSalle() {
  const supabase = supabaseBrowser();

  const [formules, setFormules] = useState<Formule[]>([]);
  const [formuleId, setFormuleId] = useState('');
  const [nom, setNom] = useState('');
  const [tel, setTel] = useState('');
  const [mode, setMode] = useState<'wave' | 'orange_money' | 'especes'>('wave');
  const [message, setMessage] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);

  useEffect(() => {
    supabase
      .from('formules_salle')
      .select('id, type, libelle, frais_inscription, prix_periodique')
      .eq('site_id', SITE)
      .eq('actif', true)
      .order('frais_inscription')
      .then(({ data }) => {
        const liste = (data ?? []) as Formule[];
        setFormules(liste);
        if (liste[0]) setFormuleId(liste[0].id);
      });
  }, []);

  const formule = formules.find((f) => f.id === formuleId);

  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    setErreur('');
    setMessage('');
    if (!formule) return setErreur('Choisis une formule.');
    setEnvoi(true);
    if (formule.type === 'abonnement' && !photo) return setErreur("Ajoute ta photo pour l'abonnement.");
    if (photo && photo.size > 5 * 1024 * 1024) return setErreur('Photo trop lourde (5 Mo maximum).');
    const { data: inscriptionId, error } = await supabase.rpc('creer_inscription_salle', {
      p_site: SITE,
      p_formule: formule.id,
      p_nom: nom,
      p_telephone: tel,
      p_mode: mode,
    });
    if (error) {
      setEnvoi(false);
      return setErreur(error.message);
    }
    if (photo && inscriptionId) {
      const ext = photo.type === 'image/png' ? 'png' : photo.type === 'image/webp' ? 'webp' : 'jpg';
      const chemin = `${inscriptionId}.${ext}`;
      const { error: errPhoto } = await supabase.storage
        .from('photos-membres')
        .upload(chemin, photo, { contentType: photo.type, upsert: false });
      if (errPhoto) {
        setEnvoi(false);
        return setErreur("Inscription enregistrée, mais la photo n'a pas pu être envoyée : " + errPhoto.message);
      }
      const { error: errLien } = await supabase.rpc('definir_photo_inscription', { p_id: inscriptionId, p_path: chemin });
      if (errLien) {
        setEnvoi(false);
        return setErreur(errLien.message);
      }
    }
    setEnvoi(false);
    setPhoto(null);
    setMessage(
      mode === 'especes'
        ? `Demande enregistrée. Règle les frais d'inscription de ${fcfa(formule.frais_inscription)} en espèces à la salle. Ton inscription sera confirmée par le gérant.`
        : `Demande enregistrée. Envoie les frais d'inscription de ${fcfa(formule.frais_inscription)} par ${
            mode === 'wave' ? 'Wave' : 'Orange Money'
          }. Ton inscription sera confirmée après vérification du paiement.`
    );
    setNom('');
    setTel('');
  }

  return (
    <main>
      <div className="fond-secteur" style={{ backgroundImage: "url(/fond-salle.jpg)" }} aria-hidden />
      <img
        src="/salle/salle.jpg"
        alt="Salle de musculation KBT SPORT"
        style={{ width: '100%', borderRadius: 12, marginBottom: 16 }}
      />
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <img src="/logos/secteur-fitness-bleu.png" alt="Karang Fitness Club" style={{ height: 72, background: '#fff', borderRadius: 12, padding: 4 }} />
        <h1>KBT SPORT</h1>
      </div>
      <p style={{ color: 'var(--discret)' }}>Inscription à la salle de sport. La salle est ouverte tous les jours.</p>

      <form onSubmit={envoyer} className="carte">
        <h2>1. Choisissez votre formule</h2>
        {formules.map((f) => (
          <label key={f.id} className={`creneau ${formuleId === f.id ? 'choisi' : ''}`}
            style={{ display: 'block', cursor: 'pointer', marginBottom: 10 }}>
            <input
              type="radio"
              name="formule"
              value={f.id}
              checked={formuleId === f.id}
              onChange={() => setFormuleId(f.id)}
              style={{ marginRight: 8 }}
            />
            <strong>{f.libelle}</strong>
            <div style={{ fontSize: 14, color: 'var(--discret)', marginTop: 4 }}>
              Inscription : {fcfa(f.frais_inscription)} —{' '}
              {f.type === 'abonnement'
                ? `puis ${fcfa(f.prix_periodique)} par mois`
                : `puis ${fcfa(f.prix_periodique)} par séance`}
            </div>
          </label>
        ))}

        <h2 style={{ marginTop: 20 }}>2. Vos informations</h2>
        <label>Nom complet</label>
        <input value={nom} onChange={(e) => setNom(e.target.value)} required />
        <label>Numéro WhatsApp</label>
        <input type="tel" value={tel} onChange={(e) => setTel(e.target.value)} required />
        <label>Ta photo d'identité{formule?.type === 'abonnement' ? ' (obligatoire pour l’abonnement)' : ' (facultative)'}</label>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          required={formule?.type === 'abonnement'}
          onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
        />
        <label>Mode de paiement des frais d'inscription</label>
        <select value={mode} onChange={(e) => setMode(e.target.value as 'wave' | 'orange_money' | 'especes')}>
          <option value="wave">Wave</option>
          <option value="orange_money">Orange Money</option>
          <option value="especes">Espèces (à la salle)</option>
        </select>

        <div className="carte" style={{ marginTop: 16 }}>
          <div>À payer maintenant : <strong>{fcfa(formule?.frais_inscription ?? 0)}</strong></div>
        </div>

        <button type="submit" disabled={envoi || !formule}>
          {envoi ? 'Envoi…' : "M'inscrire"}
        </button>

        {erreur && <p className="message-err">{erreur}</p>}
        {message && <p className="message-ok">{message}</p>}
      </form>
    </main>
  );
}
