// Lien WhatsApp prérempli pour prévenir le client d'une réservation validée ou rejetée.
// Envoi manuel : l'administrateur appuie sur Envoyer dans WhatsApp. Pas besoin de l'API.

const PREFIXE_PAYS = '221';
const NUMERO_CONTACT = '+221 75 641 80 77';

// Met le numéro au format international sans signe + ni espaces (ex. 221771746011).
export function normaliserTelephone(brut: string | null | undefined): string | null {
  if (!brut) return null;
  let chiffres = brut.replace(/\D/g, '');
  if (chiffres.startsWith('00')) chiffres = chiffres.slice(2);
  if (chiffres.length === 9) chiffres = PREFIXE_PAYS + chiffres;
  return chiffres.length >= 11 ? chiffres : null;
}

export function lienWhatsAppReservation(opts: {
  telephone: string | null | undefined;
  nomClient: string;
  terrain: string;
  debut: string;
  statut: 'valide' | 'rejete' | 'en_attente';
}): string | null {
  const numero = normaliserTelephone(opts.telephone);
  if (!numero) return null;

  const date = new Date(opts.debut).toLocaleString('fr-FR', {
    timeZone: 'Africa/Dakar',
    dateStyle: 'short',
    timeStyle: 'short',
  });

  let texte: string;
  if (opts.statut === 'valide') {
    texte = `Bonjour ${opts.nomClient}, votre réservation KBT (${opts.terrain}) du ${date} est confirmée. Merci !`;
  } else if (opts.statut === 'rejete') {
    texte = `Bonjour ${opts.nomClient}, votre demande de réservation du ${date} n'a pas pu être validée. Contactez-nous au ${NUMERO_CONTACT}.`;
  } else {
    return null;
  }

  return `https://wa.me/${numero}?text=${encodeURIComponent(texte)}`;
}
