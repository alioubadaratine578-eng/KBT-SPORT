'use client';

import { useEffect, useState } from 'react';
import { supabaseBrowser } from '@/lib/supabase/browser';

const SITE = process.env.NEXT_PUBLIC_SITE_ID as string;

// Grille des créneaux (identique au site actuel)
const GRILLE = [
  '07h - 08h', '08h - 09h', '09h - 10h', '10h - 11h', '11h - 12h', '12h - 12h15',
  '16h - 17h', '17h - 18h', '18h - 19h', '19h - 20h', '20h - 21h', '21h - 22h', '22h - 23h', '23h - 00h',
  '00h - 01h', '01h - 03h15',
];
const UNE_HEURE = /^\d{2}h - \d{2}h$/;

type Tarif = { id: string; libelle: string; prix_heure: number };
type Ressource = { id: string; nom: string; tarifs: Tarif[] };
type Occupe = { ressource_id: string; debut: string; fin: string; motif: string };

// Heure de début d'un créneau. Senegal est en UTC+0. Les créneaux de 00h et 01h tombent le lendemain.
function heureDebut(date: string, slot: string): Date {
  const h = parseInt(slot.split(' - ')[0], 10);
  const d = new Date(`${date}T00:00:00Z`);
  if (h < 7) d.setUTCDate(d.getUTCDate() + 1);
  d.setUTCHours(h, 0, 0, 0);
  return d;
}

// Créneaux proposés selon la durée. Une réservation de 2h doit couvrir deux créneaux d'1h qui se suivent.
function slotsPossibles(duree: number): string[] {
  return GRILLE.filter((s, i) => {
    if (s === '12h - 12h15') return false;
    if (duree === 1) return true;
    const suivant = GRILLE[i + 1];
    return UNE_HEURE.test(s) && !!suivant && UNE_HEURE.test(suivant);
  });
}

const fcfa = (n: number) => n.toLocaleString('fr-FR') + ' FCFA';

// Lien de paiement Wave Business du terrain Minifoot (à renseigner quand il est connu)
const WAVE_LIEN = 'https://pay.wave.com/m/M_sn_BGrpfVLX6coi/c/sn/';

// Numéro Orange Money pour recevoir l'acompte
const ORANGE_NUMERO = '77 555 11 11';


export default function PageReservation() {
  const supabase = supabaseBrowser();
  const aujourdhui = new Date().toISOString().slice(0, 10);

  const [ressources, setRessources] = useState<Ressource[]>([]);
  const [ressourceId, setRessourceId] = useState('');
  const [tarifId, setTarifId] = useState('');
  const [date, setDate] = useState(aujourdhui);
  const [duree, setDuree] = useState(1);
  const [slot, setSlot] = useState('');
  const [occupes, setOccupes] = useState<Occupe[]>([]);
  const [nom, setNom] = useState('');
  const [tel, setTel] = useState('');
  const [equipeA, setEquipeA] = useState('');
  const [equipeB, setEquipeB] = useState('');
  const [mode, setMode] = useState<'wave' | 'orange_money'>('wave');
  const [message, setMessage] = useState('');
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);

  // Chargement des terrains et de leurs tarifs
  useEffect(() => {
    supabase
      .from('ressources')
      .select('id, nom, tarifs(id, libelle, prix_heure)')
      .eq('site_id', SITE)
      .eq('type', 'terrain')
      .eq('actif', true)
      .order('nom')
      .then(({ data }) => {
        const liste = (data ?? []) as unknown as Ressource[];
        setRessources(liste);
        if (liste[0]) {
          setRessourceId(liste[0].id);
          setTarifId(liste[0].tarifs[0]?.id ?? '');
        }
      });
  }, []);

  // Créneaux déjà pris pour la date choisie (et le lendemain, pour les créneaux de nuit)
  async function chargerOccupes(d: string) {
    const fin = new Date(new Date(`${d}T00:00:00Z`).getTime() + 2 * 86400000);
    const { data } = await supabase.rpc('creneaux_occupes', {
      p_site: SITE,
      p_debut: `${d}T00:00:00Z`,
      p_fin: fin.toISOString(),
    });
    setOccupes((data ?? []) as Occupe[]);
  }

  useEffect(() => {
    chargerOccupes(date);
    setSlot('');
  }, [date]);

  const ressource = ressources.find((r) => r.id === ressourceId);
  const tarif = ressource?.tarifs.find((t) => t.id === tarifId);

  function estOccupe(s: string): { occupe: boolean; motif?: string; passe: boolean } {
    const debut = heureDebut(date, s);
    const fin = new Date(debut.getTime() + duree * 3600000);
    const passe = debut.getTime() <= Date.now();
    const conflit = occupes.find(
      (o) => o.ressource_id === ressourceId && new Date(o.debut) < fin && new Date(o.fin) > debut
    );
    return { occupe: !!conflit, motif: conflit?.motif, passe };
  }

  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    setErreur('');
    setMessage('');
    if (!slot) return setErreur('Choisis un créneau.');
    setEnvoi(true);
    const { error } = await supabase.rpc('creer_reservation_publique', {
      p_site: SITE,
      p_ressource: ressourceId,
      p_tarif: tarifId,
      p_debut: heureDebut(date, slot).toISOString(),
      p_duree_heures: duree,
      p_nom: nom,
      p_telephone: tel,
      p_equipe_a: equipeA || null,
      p_equipe_b: equipeB || null,
      p_mode: mode,
    });
    setEnvoi(false);
    if (error) return setErreur(error.message);
    const acompte = fcfa(Math.floor((tarif?.prix_heure ?? 0) * duree / 2));
    setSlot('');
    chargerOccupes(date);
    if (mode === 'wave' && WAVE_LIEN) {
      // Redirection automatique vers le paiement Wave Business
      window.location.href = WAVE_LIEN;
      return;
    }
    setMessage(
      `Réservation enregistrée pour ${slot}. Envoie l'acompte de ${acompte} ${
        mode === 'wave' ? 'par Wave' : `par Orange Money au ${ORANGE_NUMERO}`
      }. Elle est confirmée après vérification du paiement (30 minutes).`
    );
  }

  const total = (tarif?.prix_heure ?? 0) * duree;

  return (
    <main>
      <div className="fond-secteur" style={{ backgroundImage: "url(/fond-terrain.png)" }} aria-hidden />
      <img
        src="/terrain/terrain.jpg"
        alt="Terrain de foot KBT SPORT à Karang Poste"
        style={{ width: '100%', borderRadius: 12, marginBottom: 16 }}
      />
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <img src="/logos/secteur-sports-bleu.png" alt="KBT Sports" style={{ height: 72, background: '#fff', borderRadius: 12, padding: 4 }} />
        <h1>KBT SPORT</h1>
      </div>
      <p style={{ color: 'var(--discret)' }}>Réservez votre terrain en ligne.</p>

      <form onSubmit={envoyer} className="carte">
        <h2>1. Terrain et durée</h2>
        <label>Terrain</label>
        <select value={ressourceId} onChange={(e) => {
          setRessourceId(e.target.value);
          const r = ressources.find((x) => x.id === e.target.value);
          setTarifId(r?.tarifs[0]?.id ?? '');
          setSlot('');
        }}>
          {ressources.map((r) => <option key={r.id} value={r.id}>{r.nom}</option>)}
        </select>

        <label>Formule</label>
        <div role="radiogroup" style={{ display: 'grid', gap: 8 }}>
          {ressource?.tarifs.map((t) => (
            <label
              key={t.id}
              style={{
                display: 'flex', alignItems: 'center', gap: 10, padding: 12, borderRadius: 10, cursor: 'pointer',
                border: tarifId === t.id ? '2px solid #2dd4bf' : '1px solid var(--discret)',
              }}
            >
              <input
                type="radio"
                name="formule"
                checked={tarifId === t.id}
                onChange={() => setTarifId(t.id)}
              />
              <span>{t.libelle} : {fcfa(t.prix_heure)} / h</span>
            </label>
          ))}
        </div>

        <label>Durée</label>
        <select value={duree} onChange={(e) => { setDuree(parseInt(e.target.value, 10)); setSlot(''); }}>
          <option value={1}>1 heure</option>
          <option value={2}>2 heures</option>
        </select>

        <h2 style={{ marginTop: 20 }}>2. Date et créneau</h2>
        <label>Date du match</label>
        <input type="date" min={aujourdhui} value={date} onChange={(e) => setDate(e.target.value)} />

        <div className="grille">
          {slotsPossibles(duree).map((s) => {
            const etat = estOccupe(s);
            const indispo = etat.occupe || etat.passe;
            return (
              <button
                key={s}
                type="button"
                disabled={indispo}
                className={`creneau ${slot === s ? 'choisi' : ''} ${etat.occupe ? 'occupe' : ''}`}
                onClick={() => setSlot(s)}
                title={etat.motif ?? ''}
              >
                {s}{etat.motif ? ` (${etat.motif})` : ''}
              </button>
            );
          })}
        </div>

        <h2 style={{ marginTop: 20 }}>3. Vos informations</h2>
        <label>Nom complet</label>
        <input value={nom} onChange={(e) => setNom(e.target.value)} required />
        <label>Numéro WhatsApp</label>
        <input type="tel" value={tel} onChange={(e) => setTel(e.target.value)} required />
        <label>Équipe A</label>
        <input value={equipeA} onChange={(e) => setEquipeA(e.target.value)} />
        <label>Équipe B</label>
        <input value={equipeB} onChange={(e) => setEquipeB(e.target.value)} />
        <label>Mode de paiement de l'acompte</label>
        <select value={mode} onChange={(e) => setMode(e.target.value as 'wave' | 'orange_money')}>
          <option value="wave">Wave</option>
          <option value="orange_money">Orange Money</option>
        </select>

        <div className="carte" style={{ marginTop: 16 }}>
          <div>Total : <strong>{fcfa(total)}</strong></div>
          <div>Acompte (50 %) : <strong>{fcfa(Math.floor(total / 2))}</strong></div>
        </div>

        <button type="submit" disabled={envoi || !slot}>
          {envoi ? 'Envoi…' : 'Réserver et payer l’acompte'}
        </button>

        {erreur && <p className="message-err">{erreur}</p>}
        {message && <p className="message-ok">{message}</p>}
      </form>

      <section className="carte" style={{ marginTop: 24 }}>
        <h2>Règlement intérieur KBT SPORT</h2>
        <p style={{ color: 'var(--discret)' }}>Karang Poste. Merci de prendre connaissance et de respecter les règles suivantes.</p>

        <h3>1. Réservations et paiements</h3>
        <ul>
          <li>Tous les créneaux doivent être réservés à l’avance, en ligne.</li>
          <li>Paiements via Wave ou Orange Money.</li>
          <li>Un acompte de 50 % est obligatoire pour bloquer le créneau.</li>
          <li>En cas d’absence, l’acompte n’est pas remboursable.</li>
        </ul>

        <h3>2. Horaires</h3>
        <ul>
          <li>Créneaux : 07h00 à 12h15 et 16h00 à 03h15.</li>
          <li>Merci de vous présenter 10 minutes avant le match.</li>
        </ul>

        <h3>3. Comportement</h3>
        <ul>
          <li>Crampons vissés interdits.</li>
          <li>Fair-play obligatoire.</li>
        </ul>

        <p style={{ marginTop: 12 }}>L’équipe KBT SPORT vous souhaite un excellent match !</p>
      </section>
    </main>
  );
}
