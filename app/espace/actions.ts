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
