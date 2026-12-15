'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';

/** Bandeau minimal : Eco-Sea n'utilise aucun traceur tiers, il informe seulement du stockage local. */
export default function ConsentBanner() {
  const [vu, setVu] = useState(true);
  useEffect(() => { setVu(localStorage.getItem('ecosea:info-vue') === '1'); }, []);
  if (vu) return null;
  return (
    <div role="region" aria-label="Information sur vos données" className="glisse-haut fixed inset-x-3 bottom-[calc(var(--onglets)+max(14px,env(safe-area-inset-bottom))+.75rem)] z-[1100] rounded-3xl bg-white/90 p-4 shadow-[0_18px_50px_-12px_rgba(16,37,46,.5)] backdrop-blur-xl md:bottom-4 md:left-auto md:max-w-md">
      <p className="mb-3 text-base">Eco-Sea n&apos;utilise <strong>aucun traceur publicitaire ou tiers</strong>. Votre appareil garde seulement votre connexion. <Link href="/confidentialite" className="font-semibold text-mer-700 underline">En savoir plus</Link></p>
      <button className="btn btn-primaire w-full" onClick={() => { localStorage.setItem('ecosea:info-vue', '1'); setVu(true); }}>J&apos;ai compris</button>
    </div>
  );
}
