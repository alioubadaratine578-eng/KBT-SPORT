'use server';

import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';

// Valider ou rejeter une réservation. Les règles d'accès vérifient que l'utilisateur est bien membre du site.
export async function changerStatut(id: string, statut: 'valide' | 'rejete') {
  const supabase = await supabaseServer();
  const { error } = await supabase
    .from('reservations')
    .update({ statut, expire_at: null })
    .eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/espace');
}

// Valider ou rejeter une demande de location de camion.
export async function changerStatutDemande(id: string, statut: 'valide' | 'rejete') {
  const supabase = await supabaseServer();
  const { error } = await supabase
    .from('demandes_location')
    .update({ statut })
    .eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/espace');
}

// Valider ou rejeter une inscription à la salle de sport.
export async function changerStatutInscription(id: string, statut: 'valide' | 'rejete') {
  const supabase = await supabaseServer();
  const { error } = await supabase
    .from('inscriptions_salle')
    .update({ statut })
    .eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/espace');
}

// Valider ou rejeter une commande d'animaux (élevage).
export async function changerStatutElevage(id: string, statut: 'valide' | 'rejete') {
  const supabase = await supabaseServer();
  const { error } = await supabase
    .from('commandes_elevage')
    .update({ statut })
    .eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/espace');
}

// Crée le QR code du mois pour un abonné validé. Le mois suit le dernier QR (ou part d'aujourd'hui).
export async function renouvelerAbonnement(inscriptionId: string) {
  const supabase = await supabaseServer();
  const { data: ins, error: errIns } = await supabase
    .from('inscriptions_salle')
    .select('id, site_id, statut')
    .eq('id', inscriptionId)
    .single();
  if (errIns || !ins) throw new Error('Inscription introuvable');
  if (ins.statut !== 'valide') throw new Error("L'inscription doit être validée avant le QR");

  const aujourdhui = new Date().toLocaleDateString('fr-CA', { timeZone: 'Africa/Dakar' });
  const { data: dernier } = await supabase
    .from('abonnements_qr')
    .select('fin')
    .eq('inscription_id', inscriptionId)
    .order('fin', { ascending: false })
    .limit(1)
    .maybeSingle();

  // Si le dernier QR est encore valable, le nouveau mois commence le lendemain de sa fin
  const debut = dernier && dernier.fin >= aujourdhui
    ? new Date(new Date(dernier.fin + 'T00:00:00Z').getTime() + 86400000).toISOString().slice(0, 10)
    : aujourdhui;
  const f = new Date(debut + 'T00:00:00Z');
  f.setUTCMonth(f.getUTCMonth() + 1);
  f.setUTCDate(f.getUTCDate() - 1);
  const fin = f.toISOString().slice(0, 10);

  const { error } = await supabase
    .from('abonnements_qr')
    .insert({ inscription_id: inscriptionId, site_id: ins.site_id, debut, fin });
  if (error) throw new Error(error.message);
  revalidatePath('/espace');
}
