export const metadata = { title: 'Confidentialité · Eco-Sea' };

export default function Confidentialite() {
  return (
    <article className="mx-auto max-w-2xl space-y-4 text-lg">
      <h1 className="titre text-4xl font-bold">Confidentialité et données personnelles</h1>
      <p>Eco-Sea collecte le strict nécessaire pour fonctionner. Aucun traceur publicitaire, aucun outil d&apos;analyse tiers, aucun cookie de suivi.</p>
      <h2 className="titre text-2xl font-bold">Ce que nous enregistrons</h2>
      <ul className="list-disc space-y-1 pl-6">
        <li><strong>Compte</strong> : prénom, adresse e-mail, rôle (bénévole ou organisateur).</li>
        <li><strong>Participation</strong> : vos inscriptions aux ramassages et le matériel que vous proposez d&apos;apporter.</li>
        <li><strong>Déclarations</strong> : kilos et types de déchets ramassés.</li>
        <li><strong>Signalements</strong> : position choisie sur la carte (ou votre position actuelle si vous l&apos;autorisez), description, photo facultative.</li>
      </ul>
      <h2 className="titre text-2xl font-bold">Position et photos</h2>
      <p>Votre position n&apos;est demandée qu&apos;après votre accord explicite, à chaque signalement. Elle n&apos;est jamais suivie en continu. Les photos sont réduites sur votre appareil avant l&apos;envoi ; merci de ne pas photographier de personnes.</p>
      <h2 className="titre text-2xl font-bold">Mode démonstration</h2>
      <p>Dans la version de démonstration, toutes les données restent dans votre navigateur et ne sont envoyées nulle part.</p>
      <h2 className="titre text-2xl font-bold">Vos droits</h2>
      <p>Vous pouvez demander l&apos;accès, la rectification ou la suppression de vos données (RGPD) en écrivant à l&apos;équipe du projet Eco-Sea. Vous pouvez aussi saisir la CNIL (cnil.fr).</p>
      <p className="text-base">Projet étudiant ISEN : contact fictif de démonstration, à remplacer avant tout usage réel.</p>
    </article>
  );
}
