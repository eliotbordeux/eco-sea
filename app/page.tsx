import Link from 'next/link';
import Logo from '@/components/Logo';

const ETAPES = [
  ['Choisir', 'Repérez un ramassage sur la carte.'],
  ['Participer', 'Appuyez sur « Je participe ».'],
  ['Déclarer', 'Indiquez les kilos et les types de déchets.'],
  ['Signaler', 'Une plage sale ? Marquez-la sur la carte.'],
];

export default function Accueil() {
  return (
    <div className="space-y-8 md:space-y-12">
      <section className="entree heros relative overflow-hidden rounded-[32px] px-6 pb-36 pt-7 text-white shadow-[0_26px_50px_-22px_rgba(8,119,163,.9)] md:px-12 md:pb-24 md:pt-14">
        <span className="bulle-deco -right-6 top-24 h-28 w-28" aria-hidden /><span className="bulle-deco left-[55%] top-6 h-10 w-10 [animation-delay:-2s]" aria-hidden /><span className="bulle-deco right-16 top-[46%] h-16 w-16 [animation-delay:-4s]" aria-hidden />
        <div className="relative z-10 grid items-center gap-6 md:grid-cols-[1fr_auto]">
          <div className="space-y-5">
            <p className="text-sm font-bold uppercase tracking-[.1em] text-mer-100">Rade de Brest</p>
            <h1 className="titre text-[2.3rem] !text-white md:text-6xl">Agir aujourd’hui, préserver demain.</h1>
            <p className="max-w-xl text-lg text-mer-50">Les bénévoles ramassent les déchets du littoral. Trouvez un ramassage près de chez vous, inscrivez-vous en un geste, voyez ce que nous accomplissons ensemble.</p>
            <div className="flex flex-col gap-3 pt-1 sm:flex-row">
              <Link href="/carte" className="btn btn-soleil text-xl">Voir les ramassages</Link>
              <Link href="/connexion" className="btn btn-verre text-xl">Me connecter</Link>
            </div>
          </div>
          <div className="hidden md:block"><Logo size={200} /></div>
        </div>
        {[
          ['houle-2', 'M0 60q50-28 100 0t100 0t100 0t100 0v80H0z', '#ffffff', .16],
          ['houle-1', 'M0 90q50-26 100 0t100 0t100 0t100 0v50H0z', '#12b5c4', .45],
          ['houle-2', 'M0 118q50-20 100 0t100 0t100 0t100 0v22H0z', '#1fa463', .95],
        ].map(([cls, d, fill, op], i) => (
          <div key={i} className={`houle ${cls}`} style={{ height: `${9 - i * 1.6}rem` }} aria-hidden>
            {[0, 1].map((k) => (
              <svg key={k} viewBox="0 0 400 140" preserveAspectRatio="none"><path d={d as string} fill={fill as string} fillOpacity={op as number} /></svg>
            ))}
          </div>
        ))}
      </section>

      <section aria-labelledby="comment" className="space-y-4">
        <h2 id="comment" className="titre text-3xl">Comment ça marche</h2>
        <ol className="liste">
          {ETAPES.map(([t, d], i) => (
            <li key={t} className="ligne entree" style={{ ['--i' as string]: i + 1 }}>
              <span className="grid h-11 w-11 flex-none place-items-center rounded-full bg-gradient-to-br from-[#1fa463] to-[#0a7a8a] text-xl font-bold text-white shadow-[0_6px_14px_-6px_rgba(21,128,63,.8)]">{i + 1}</span>
              <span><strong className="block text-xl leading-tight">{t}</strong><span className="text-[#3b525e]">{d}</span></span>
            </li>
          ))}
        </ol>
      </section>

      <section className="carte entree flex flex-col items-start gap-3" style={{ ['--i' as string]: 5 }}>
        <h2 className="titre text-2xl">Vous organisez des ramassages ?</h2>
        <p>Créez un compte organisateur pour publier vos ramassages sur la carte et suivre les inscriptions.</p>
        <Link href="/connexion" className="btn btn-vert">Créer un compte</Link>
      </section>
    </div>
  );
}
