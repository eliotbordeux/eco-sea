'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from './AuthProvider';
import Logo from './Logo';
import { IconCarte, IconDeclarer, IconImpact, IconSignaler } from './Icons';

const ITEMS = [
  { href: '/carte', label: 'Carte', Icon: IconCarte },
  { href: '/declarer', label: 'Déclarer', Icon: IconDeclarer },
  { href: '/signaler', label: 'Signaler', Icon: IconSignaler },
  { href: '/impact', label: 'Mon impact', Icon: IconImpact },
];

export default function Nav() {
  const path = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const actif = (h: string) => path === h || path.startsWith(h + '/');
  return (
    <>
      <header className="bg-mer-600 text-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="flex items-center gap-3" aria-label="Eco-Sea, accueil">
            <Logo size={44} />
            <span className="titre text-2xl font-bold !text-white">Eco-Sea</span>
          </Link>
          <nav className="hidden gap-1 md:flex" aria-label="Navigation principale">
            {ITEMS.map(({ href, label }) => (
              <Link key={href} href={href} aria-current={actif(href) ? 'page' : undefined}
                className={`rounded-xl px-4 py-3 text-lg font-semibold ${actif(href) ? 'bg-white text-mer-700' : 'hover:bg-mer-700'}`}>{label}</Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            {!loading && (user ? (
              <>
                <span className="hidden max-w-40 truncate text-base sm:block" data-testid="nom-utilisateur">{user.nom}</span>
                <button className="rounded-xl border-2 border-white/70 px-3 py-2 text-base font-semibold hover:bg-mer-700"
                  onClick={async () => { await logout(); router.push('/'); }}>Quitter</button>
              </>
            ) : (
              <Link href="/connexion" className="rounded-xl bg-white px-4 py-2 text-base font-bold text-mer-700">Connexion</Link>
            ))}
          </div>
        </div>
      </header>
      <nav aria-label="Navigation principale" className="fixed inset-x-0 bottom-0 z-[1000] grid grid-cols-4 border-t-2 border-mer-600 bg-white md:hidden">
        {ITEMS.map(({ href, label, Icon }) => (
          <Link key={href} href={href} aria-current={actif(href) ? 'page' : undefined}
            className={`flex min-h-[68px] flex-col items-center justify-center gap-0.5 text-[0.9rem] font-bold ${actif(href) ? 'bg-mer-600 text-white' : 'text-mer-700'}`}>
            <Icon />{label}
          </Link>
        ))}
      </nav>
    </>
  );
}
