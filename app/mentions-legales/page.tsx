// Mentions légales et politique de confidentialité du site KBT Group.

export const metadata = {
  title: 'Mentions légales et confidentialité · KARANG BUSINESS',
};

export default function MentionsLegales() {
  return (
    <main>
      <h1>Mentions légales et confidentialité</h1>

      <section className="carte" style={{ marginBottom: 16 }}>
        <h2 style={{ marginTop: 0 }}>Éditeur du site</h2>
        <p>
          KARANG BUSINESS, groupe Tine et frères, Karang Poste, Sénégal.
        </p>
        <p>
          Adresse : RUE 27, près du terrain Minifoot, Karang Poste.<br />
          Téléphone et WhatsApp : +221 75 641 80 77.<br />
          Numéro d&apos;immatriculation (RCCM) : [à compléter].<br />
          Numéro NINEA : [à compléter].
        </p>
      </section>

      <section className="carte" style={{ marginBottom: 16 }}>
        <h2 style={{ marginTop: 0 }}>Hébergement</h2>
        <p>
          Le site est hébergé par Vercel. Les données du site sont stockées chez Supabase.
        </p>
      </section>

      <section className="carte" style={{ marginBottom: 16 }}>
        <h2 style={{ marginTop: 0 }}>Données collectées</h2>
        <p>Selon le service utilisé, nous collectons :</p>
        <ul>
          <li>pour les réservations du terrain et les demandes de transport : nom, téléphone, dates et détails de la demande ;</li>
          <li>pour l&apos;inscription à la salle : nom, téléphone, formule choisie et, pour les abonnements, une photo d&apos;identité ;</li>
          <li>pour les commandes d&apos;élevage : nom, téléphone, quantité et date souhaitée.</li>
        </ul>
      </section>

      <section className="carte" style={{ marginBottom: 16 }}>
        <h2 style={{ marginTop: 0 }}>Utilisation des données</h2>
        <p>
          Ces données servent uniquement à traiter votre demande, à vous contacter pour la confirmer et à gérer
          votre abonnement. Elles ne sont ni vendues, ni transmises à des tiers à des fins commerciales.
        </p>
        <p>
          Le QR code d&apos;abonnement et la carte membre permettent au personnel de vérifier votre inscription. Seules
          les informations utiles à cette vérification sont affichées.
        </p>
      </section>

      <section className="carte" style={{ marginBottom: 16 }}>
        <h2 style={{ marginTop: 0 }}>Vos droits</h2>
        <p>
          Vous pouvez demander l&apos;accès à vos données, leur correction ou leur suppression en nous contactant
          par WhatsApp au +221 75 641 80 77.
        </p>
      </section>

      <section className="carte">
        <h2 style={{ marginTop: 0 }}>Cookies</h2>
        <p>
          Le site n&apos;utilise pas de cookies publicitaires. Seuls les cookies techniques nécessaires à la
          connexion de l&apos;espace personnel sont utilisés.
        </p>
      </section>
    </main>
  );
}
