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
      <header className="entete">
        <div className="mx-auto flex h-[var(--haut)] max-w-5xl items-center justify-between gap-3 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))]">
          <Link href="/" className="-ml-1 flex min-h-12 items-center gap-2.5 rounded-xl px-1 transition-transform active:scale-[.97]" aria-label="Eco-Sea, accueil">
            <Logo size={38} />
            <span className="marque" aria-hidden>eco<b>sea</b></span>
          </Link>
          <nav className="hidden gap-1 md:flex" aria-label="Navigation principale">
            {ITEMS.map(({ href, label }) => (
              <Link key={href} href={href} aria-current={actif(href) ? 'page' : undefined}
                className={`rounded-2xl px-4 py-3 text-lg font-semibold transition-colors ${actif(href) ? 'bg-mer-600 text-white' : 'text-mer-900 hover:bg-mer-100'}`}>{label}</Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            {!loading && (user ? (
              <>
                <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-[#12b5c4] to-[#065f83] text-lg font-bold text-white shadow-md" aria-hidden>{user.nom.charAt(0).toUpperCase()}</span>
                <span className="hidden max-w-40 truncate text-base font-semibold sm:block" data-testid="nom-utilisateur">{user.nom}</span>
                <button className="min-h-12 rounded-2xl px-3 text-base font-bold text-mer-700 transition active:scale-[.96] hover:bg-mer-100"
                  onClick={async () => { await logout(); router.push('/'); }}>Quitter</button>
              </>
            ) : (
              <Link href="/connexion" className="inline-flex min-h-12 items-center rounded-full bg-gradient-to-br from-[#0b86b4] to-[#065f83] px-5 text-base font-bold text-white shadow-[0_6px_14px_-6px_rgba(8,119,163,.8)] transition active:scale-[.94]">Connexion</Link>
            ))}
          </div>
        </div>
      </header>
      <nav aria-label="Navigation principale" className="onglets grid grid-cols-4 md:hidden">
        {ITEMS.map(({ href, label, Icon }) => (
          <Link key={href} href={href} aria-current={actif(href) ? 'page' : undefined} className="onglet">
            <span className="bulle"><Icon /></span>{label}
          </Link>
        ))}
      </nav>
    </>
  );
}
