import { CREDITS_PHOTOS } from '@/lib/credits';

export const metadata = { title: 'Confidentialité · Eco-Sea' };

export default function Confidentialite() {
  return (
    <article className="mx-auto max-w-2xl space-y-3 text-lg">
      <h1 className="titre text-4xl">Confidentialité et données personnelles</h1>
      <p>Eco-Sea collecte le strict nécessaire pour fonctionner. Aucun traceur publicitaire, aucun outil d&apos;analyse tiers, aucun cookie de suivi.</p>
      <h2 className="titre mt-4 text-2xl">Ce que nous enregistrons</h2>
      <ul className="list-disc space-y-1 pl-6">
        <li><strong>Compte</strong> : prénom, adresse e-mail, rôle (bénévole ou organisateur).</li>
        <li><strong>Participation</strong> : vos inscriptions aux ramassages et le matériel que vous proposez d&apos;apporter.</li>
        <li><strong>Déclarations</strong> : kilos et types de déchets ramassés.</li>
        <li><strong>Signalements</strong> : position choisie sur la carte (ou votre position actuelle si vous l&apos;autorisez), description, photo facultative.</li>
      </ul>
      <h2 className="titre mt-4 text-2xl">Position et photos</h2>
      <p>Votre position n&apos;est demandée qu&apos;après votre accord explicite, à chaque signalement. Elle n&apos;est jamais suivie en continu. Les photos sont réduites sur votre appareil avant l&apos;envoi ; merci de ne pas photographier de personnes.</p>
      <h2 className="titre mt-4 text-2xl">Mode démonstration</h2>
      <p>Dans la version de démonstration, toutes les données restent dans votre navigateur et ne sont envoyées nulle part.</p>
      <h2 className="titre mt-4 text-2xl">Vos droits</h2>
      <p>Vous pouvez demander l&apos;accès, la rectification ou la suppression de vos données (RGPD) en écrivant à l&apos;équipe du projet Eco-Sea. Vous pouvez aussi saisir la CNIL (cnil.fr).</p>
      <p className="text-base">Projet étudiant ISEN : contact fictif de démonstration, à remplacer avant tout usage réel.</p>
      <h2 id="credits" className="titre mt-4 text-2xl">Crédits des photos</h2>
      <p>Les photos des ramassages et des signalements de démonstration sont des <strong>photos d&apos;illustration</strong> : elles n&apos;ont pas été prises sur la rade de Brest. Elles proviennent de Wikimedia Commons, sous licence libre.</p>
      <ul className="space-y-1.5 text-base">
        {CREDITS_PHOTOS.map((c) => (
          <li key={c.fichier}>« {c.titre} » par {c.auteur}, {c.licence}, <a className="underline" href={c.page} target="_blank" rel="noopener noreferrer">voir sur Wikimedia Commons</a>.</li>
        ))}
      </ul>
    </article>
  );
}
