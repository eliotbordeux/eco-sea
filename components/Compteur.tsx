'use client';
import { useEffect, useState } from 'react';

/** Nombre qui monte jusqu'à sa valeur (sans animation si l'utilisateur la réduit). */
export default function Compteur({ valeur, format, duree = 1500 }: { valeur: number; format: (n: number) => string; duree?: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || valeur === 0) { setV(valeur); return; }
    let raf = 0;
    const t0 = performance.now();
    const pas = (t: number) => {
      const p = Math.min(1, (t - t0) / duree);
      setV(valeur * (p >= 1 ? 1 : 1 - Math.pow(2, -10 * p)));
      if (p < 1) raf = requestAnimationFrame(pas);
      else setV(valeur);
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [valeur, duree]);
  return <>{format(v)}</>;
}
