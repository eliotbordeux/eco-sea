'use client';
import { usePathname } from 'next/navigation';

/** Fondu + léger glissement à chaque changement de page (désactivé si « réduire les animations »). */
export default function PageTransition({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return <div key={path} className="page-in">{children}</div>;
}
