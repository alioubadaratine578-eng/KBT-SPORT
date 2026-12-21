// Liens WhatsApp prérempli pour prévenir les clients d'une validation ou d'un refus.
// Envoi manuel : l'administrateur appuie sur Envoyer dans WhatsApp. Pas besoin de l'API.

const PREFIXE_PAYS = '221';
const NUMERO_CONTACT = '+221 75 641 80 77';

type Statut = 'valide' | 'rejete' | 'en_attente';

// Met le numéro au format international sans signe + ni espaces (ex. 221771746011).
export function normaliserTelephone(brut: string | null | undefined): string | null {
  if (!brut) return null;
  let chiffres = brut.replace(/\D/g, '');
  if (chiffres.startsWith('00')) chiffres = chiffres.slice(2);
  if (chiffres.length === 9) chiffres = PREFIXE_PAYS + chiffres;
  return chiffres.length >= 11 ? chiffres : null;
}

export function lienWhatsApp(telephone: string | null | undefined, texte: string | null): string | null {
  const numero = normaliserTelephone(telephone);
  if (!numero || !texte) return null;
  return `https://wa.me/${numero}?text=${encodeURIComponent(texte)}`;
}

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleString('fr-FR', { timeZone: 'Africa/Dakar', dateStyle: 'short', timeStyle: 'short' });

const fmtJour = (iso: string) =>
  new Date(iso).toLocaleDateString('fr-FR', { timeZone: 'Africa/Dakar', dateStyle: 'short' });

const dateCourte = (iso: string) =>
  new Intl.DateTimeFormat('fr-CA', { timeZone: 'Africa/Dakar', year: 'numeric', month: '2-digit', day: '2-digit' }).format(
    new Date(iso)
  ); // ex. 2026-12-20

const heure = (iso: string) => {
  const parties = new Intl.DateTimeFormat('fr-FR', {
    timeZone: 'Africa/Dakar',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date(iso));
  const h = parties.find((p) => p.type === 'hour')?.value ?? '';
  const m = parties.find((p) => p.type === 'minute')?.value ?? '00';
  return m === '00' ? `${h}h` : `${h}h${m}`;
};

const montant = (n: number | string | null | undefined) => `${Number(n ?? 0).toLocaleString('fr-FR')} FCFA`;

const libellePaiement = (mode: string | null | undefined) => {
  switch (mode) {
    case 'wave':
      return 'Wave 🌊';
    case 'orange_money':
      return 'Orange Money 🟠';
    case 'especes':
      return 'Espèces 💵';
    default:
      return mode ?? '';
  }
};

// Réservation de terrain : mise en page KBT SPORT
export function messageReservation(
  statut: Statut,
  r: {
    nomClient: string;
    telephone: string | null | undefined;
    debut: string;
    fin: string;
    equipeA?: string | null;
    equipeB?: string | null;
    acompte: number | string | null | undefined;
    modePaiement: string | null | undefined;
  }
): string | null {
  if (statut !== 'valide' && statut !== 'rejete') return null;
  const valide = statut === 'valide';

  const lignes = [
    `👤 Client : ${r.nomClient}`,
    `📞 Téléphone : ${r.telephone ?? ''}`,
    `📅 Date : ${dateCourte(r.debut)}`,
    `🕐 Créneau : ${heure(r.debut)} - ${heure(r.fin)}`,
  ];
  if (r.equipeA && r.equipeB) lignes.push(`⚽ Match : ${r.equipeA} vs ${r.equipeB}`);
  lignes.push(`💰 Acompte : ${montant(r.acompte)}`, `💳 Paiement : ${libellePaiement(r.modePaiement)}`);

  return [
    valide ? '🔔 RÉSERVATION VALIDÉE KBT SPORT' : '🔔 RÉSERVATION NON VALIDÉE KBT SPORT',
    '',
    ...lignes,
    '',
    valide
      ? '✅ Votre réservation est confirmée. Merci et à bientôt !'
      : `❌ Votre demande n'a pas pu être validée. Contactez-nous au ${NUMERO_CONTACT}.`,
  ].join('\n');
}

// Inscription à la salle de sport
export function messageInscription(statut: Statut, nomClient: string, formule: string): string | null {
  if (statut === 'valide') {
    return `Bonjour ${nomClient}, votre inscription à la salle KBT (${formule}) est confirmée. Bienvenue !`;
  }
  if (statut === 'rejete') {
    return `Bonjour ${nomClient}, votre demande d'inscription à la salle KBT n'a pas pu être validée. Contactez-nous au ${NUMERO_CONTACT}.`;
  }
  return null;
}

// Demande de location de camion
export function messageDemandeLocation(
  statut: Statut,
  nomClient: string,
  camion: string,
  dateDebut: string,
  dateFin: string
): string | null {
  if (statut === 'valide') {
    return `Bonjour ${nomClient}, votre demande de location du camion ${camion} du ${fmtJour(dateDebut)} au ${fmtJour(dateFin)} est acceptée. Nous vous contacterons pour les détails.`;
  }
  if (statut === 'rejete') {
    return `Bonjour ${nomClient}, votre demande de location du camion ${camion} n'a pas pu être acceptée. Contactez-nous au ${NUMERO_CONTACT}.`;
  }
  return null;
}

// Message envoyé au client avec le lien de son QR d'abonnement (à présenter au vigile).
export function messageQrAbonnement(nomClient: string, formule: string, fin: string, lien: string) {
  return [
    `Bonjour ${nomClient},`,
    `Votre abonnement ${formule} au KBT Fitness Club est valable jusqu'au ${fin}.`,
    `Voici votre QR code à présenter à l'entrée : ${lien}`,
    `Merci de votre confiance.`,
  ].join('\n');
}
