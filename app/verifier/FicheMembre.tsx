import { supabaseServer } from '@/lib/supabase/server';

export type Fiche = {
  nom: string;
  telephone: string;
  formule: string;
  matricule: string;
  montant: number;
  mode_paiement: string;
  photo_path: string | null;
  debut: string;
  fin: string;
  valide: boolean;
};

const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString('fr-FR', { timeZone: 'Africa/Dakar', dateStyle: 'long' });

// Charge la fiche d'un abonnement à partir du jeton du QR (accessible sans connexion).
export async function chargerFiche(token: string) {
  const supabase = await supabaseServer();
  const { data, error } = await supabase.rpc('verifier_qr', { p_token: token });
  return { fiche: (data as Fiche | null) ?? null, error: error?.message ?? null, supabase };
}

// Vrai si la date de fin de l'abonnement est dépassée (heure de Dakar).
export function estExpire(fiche: Fiche) {
  const aujourdhui = new Date().toLocaleDateString('fr-CA', { timeZone: 'Africa/Dakar' });
  return fiche.fin < aujourdhui;
}

// Affiche la fiche complète : photo, informations du membre et validité de l'abonnement.
export function FicheAffichage({ fiche, supabase }: { fiche: Fiche; supabase: Awaited<ReturnType<typeof supabaseServer>> }) {
  const photo = fiche.photo_path ? supabase.storage.from('photos-membres').getPublicUrl(fiche.photo_path).data.publicUrl : null;
  const expire = estExpire(fiche);
  const statut = fiche.valide ? 'ABONNEMENT VALABLE ✅' : expire ? 'ABONNEMENT EXPIRÉ ❌' : 'ABONNEMENT NON VALABLE ❌';
  return (
    <div className="carte" style={{ maxWidth: 460, margin: '16px auto', textAlign: 'left' }}>
      <p style={{ textAlign: 'center', fontSize: 22, fontWeight: 700, color: fiche.valide ? '#16a34a' : '#dc2626' }}>
        {statut}
      </p>
      <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
        {photo ? (
          <img src={photo} alt="Photo du membre" style={{ width: 110, height: 140, objectFit: 'cover', borderRadius: 10 }} />
        ) : (
          <div style={{ width: 110, height: 140, borderRadius: 10, border: '1px dashed #9ca3af', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>
            Pas de photo
          </div>
        )}
        <div>
          <p style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>{fiche.nom}</p>
          <p style={{ margin: '4px 0', color: 'var(--discret)' }}>{fiche.matricule}</p>
          <p style={{ margin: 0 }}>{fiche.formule}</p>
        </div>
      </div>
      <div style={{ marginTop: 14 }}>
        <p><strong>Téléphone :</strong> {fiche.telephone}</p>
        <p><strong>Paiement :</strong> {Number(fiche.montant).toLocaleString('fr-FR')} FCFA ({fiche.mode_paiement})</p>
        <p><strong>Valable du</strong> {fmt(fiche.debut)} <strong>au</strong> {fmt(fiche.fin)}</p>
      </div>
    </div>
  );
}
