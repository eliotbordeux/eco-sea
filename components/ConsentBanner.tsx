'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';

/** Bandeau minimal : Eco-Sea n'utilise aucun traceur tiers, il informe seulement du stockage local. */
export default function ConsentBanner() {
  const [vu, setVu] = useState(true);
  useEffect(() => { setVu(localStorage.getItem('ecosea:info-vue') === '1'); }, []);
  if (vu) return null;
  return (
    <div role="region" aria-label="Information sur vos données" className="fixed inset-x-3 bottom-24 z-[1100] rounded-2xl border-2 border-mer-600 bg-white p-4 shadow-xl md:bottom-4 md:left-auto md:max-w-md">
      <p className="mb-3 text-base">Eco-Sea n&apos;utilise <strong>aucun traceur publicitaire ou tiers</strong>. Votre appareil garde seulement votre connexion. <Link href="/confidentialite" className="font-semibold text-mer-700 underline">En savoir plus</Link></p>
      <button className="btn btn-primaire w-full" onClick={() => { localStorage.setItem('ecosea:info-vue', '1'); setVu(true); }}>J&apos;ai compris</button>
    </div>
  );
}
