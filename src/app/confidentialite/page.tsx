// US15 - Page de confidentialité (RGPD)
// Contenu à faire valider par l'association avant une mise en service réelle.
import Link from "next/link";

export const metadata = { title: "Confidentialité – Eco-Sea" };

export default function Confidentialite() {
  const titre = "mt-4 text-xl font-semibold text-sky-800";
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-2 p-4 text-lg leading-relaxed">
      <h1 className="text-2xl font-bold text-sky-800">Politique de confidentialité</h1>
      <p className="text-gray-600">
        Eco-Sea est un prototype réalisé dans le cadre d&apos;un projet étudiant (M2 ISEN) pour une
        association environnementale de la rade de Brest.
      </p>

      <h2 className={titre}>Quelles données collectons-nous ?</h2>
      <ul className="list-disc pl-6">
        <li><strong>Compte :</strong> votre adresse e-mail et votre prénom.</li>
        <li><strong>Participation :</strong> les ramassages auxquels vous vous inscrivez et le matériel que vous apportez.</li>
        <li><strong>Collectes :</strong> le poids et les types de déchets que vous déclarez.</li>
        <li><strong>Signalements :</strong> l&apos;emplacement, la description et, si vous en ajoutez une, la photo d&apos;une zone polluée.</li>
      </ul>

      <h2 className={titre}>Pourquoi ?</h2>
      <ul className="list-disc pl-6">
        <li>Organiser les ramassages et afficher le nombre de participants.</li>
        <li>Calculer votre impact et celui de la communauté.</li>
        <li>Construire la « météo des déchets » pour orienter les futures opérations de l&apos;association.</li>
      </ul>

      <h2 className={titre}>Votre consentement</h2>
      <p>
        Votre position n&apos;est utilisée que si vous cliquez sur « Utiliser ma position » : votre
        téléphone vous demande alors votre accord. Une photo et un emplacement ne sont publiés
        qu&apos;après avoir coché la case de consentement du formulaire de signalement.
      </p>

      <h2 className={titre}>Qui peut voir vos données ?</h2>
      <p>
        Les signalements (emplacement, description, photo) et les ramassages sont visibles par tous
        sur la carte. Votre e-mail n&apos;est jamais affiché aux autres utilisateurs. Les totaux de
        déchets sont publiés de manière globale, sans votre nom.
      </p>

      <h2 className={titre}>Combien de temps ?</h2>
      <p>
        Vos données sont conservées tant que votre compte existe. Les durées précises de
        conservation seront fixées avec l&apos;association avant la mise en service.
      </p>

      <h2 className={titre}>Vos droits</h2>
      <p>
        Vous pouvez demander l&apos;accès, la correction ou la suppression de vos données en
        écrivant à l&apos;association (adresse de contact à définir avec elle).
      </p>

      <h2 className={titre}>Hébergement</h2>
      <p>
        Les données sont hébergées par Supabase (serveurs situés dans l&apos;Union européenne) et
        le site par Netlify.
      </p>

      <Link href="/" className="mt-6 font-semibold text-sky-800 underline">← Retour à la carte</Link>
    </main>
  );
}
