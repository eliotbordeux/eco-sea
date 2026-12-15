import Link from 'next/link';
import Logo from '@/components/Logo';

export default function Accueil() {
  return (
    <div className="space-y-10">
      <section className="grid items-center gap-6 md:grid-cols-[1fr_auto]">
        <div className="space-y-5">
          <h1 className="titre text-4xl font-bold md:text-6xl">Agir aujourd’hui,<br />préserver demain.</h1>
          <p className="max-w-xl text-xl">Eco-Sea rassemble les bénévoles qui ramassent les déchets sur le littoral de la <strong>rade de Brest</strong>. Trouvez un ramassage près de chez vous, inscrivez-vous en un geste, et voyez ce que nous avons accompli ensemble.</p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/carte" className="btn btn-primaire text-xl">Voir les ramassages</Link>
            <Link href="/connexion" className="btn btn-contour text-xl">Me connecter</Link>
          </div>
        </div>
        <div className="hidden md:block"><Logo size={220} /></div>
      </section>

      <section aria-labelledby="comment" className="space-y-4">
        <h2 id="comment" className="titre text-3xl font-bold">Comment ça marche</h2>
        <ol className="grid gap-4 md:grid-cols-4">
          {[
            ['1', 'Choisir', 'Repérez un ramassage sur la carte.'],
            ['2', 'Participer', 'Appuyez sur « Je participe ».'],
            ['3', 'Déclarer', 'Indiquez les kilos et les types de déchets.'],
            ['4', 'Signaler', 'Une plage sale ? Marquez-la sur la carte.'],
          ].map(([n, t, d]) => (
            <li key={n} className="carte">
              <span className="titre mb-2 grid h-11 w-11 place-items-center rounded-full bg-algue-700 text-2xl font-bold text-white">{n}</span>
              <h3 className="text-xl font-bold">{t}</h3><p>{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="carte flex flex-col items-start gap-3 bg-mer-50">
        <h2 className="titre text-2xl font-bold">Vous organisez des ramassages ?</h2>
        <p>Créez un compte organisateur pour publier vos ramassages sur la carte et suivre les inscriptions.</p>
        <Link href="/connexion" className="btn btn-vert">Créer un compte</Link>
      </section>
    </div>
  );
}
