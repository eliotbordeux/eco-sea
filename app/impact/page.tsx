'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { Chargement, Erreur, Succes } from '@/components/Feedback';
import { api } from '@/lib/data';
import { formatKg } from '@/lib/format';
import { TYPES_DECHETS, type Impact } from '@/lib/types';

export default function MonImpact() {
  const { user, loading } = useAuth();
  const [impact, setImpact] = useState<Impact | null>(null);
  const [erreur, setErreur] = useState('');
  const [ok, setOk] = useState(false);
  useEffect(() => {
    if (loading) return;
    setOk(new URLSearchParams(window.location.search).get('ok') === '1');
    api.getImpact().then(setImpact).catch((e) => setErreur(e.message));
  }, [loading, user]);

  if (!impact) return erreur ? <Erreur>{erreur}</Erreur> : <Chargement />;
  const max = Math.max(1, ...Object.values(impact.parType));
  return (
    <div className="space-y-6">
      <h1 className="titre text-4xl font-bold">Mon impact</h1>
      {ok && <Succes>Merci ! Votre déclaration est enregistrée.</Succes>}
      <div className="grid gap-4 md:grid-cols-2">
        <section className="carte bg-algue-100 text-center" aria-labelledby="mes">
          <h2 id="mes" className="text-xl font-bold">Mes kilos ramassés</h2>
          <p className="titre text-7xl font-bold text-algue-700" data-testid="mes-kg">{user ? formatKg(impact.mesKg) : '–'}<span className="text-3xl"> kg</span></p>
          {user ? <p className="text-lg" data-testid="mes-ramassages">{impact.mesRamassages} ramassage{impact.mesRamassages > 1 ? 's' : ''} réalisé{impact.mesRamassages > 1 ? 's' : ''}</p>
            : <Link href="/connexion?next=/impact" className="btn btn-primaire mt-2">Me connecter</Link>}
        </section>
        <section className="carte bg-mer-100 text-center" aria-labelledby="rade">
          <h2 id="rade" className="text-xl font-bold">Total de la rade de Brest</h2>
          <p className="titre text-7xl font-bold text-mer-700" data-testid="total-kg">{formatKg(impact.totalKg)}<span className="text-3xl"> kg</span></p>
          <p className="text-lg">ramassés ensemble</p>
        </section>
      </div>
      <section className="carte space-y-3" aria-labelledby="types">
        <h2 id="types" className="text-xl font-bold">Ce que l&apos;on retrouve le plus</h2>
        {TYPES_DECHETS.map((t) => {
          const v = impact.parType[t.id] ?? 0;
          return (
            <div key={t.id}>
              <div className="flex justify-between text-lg"><span>{t.icone} {t.label}</span><span className="font-bold">{formatKg(v)} kg</span></div>
              <div className="h-4 overflow-hidden rounded-full bg-mer-50"><div className="h-full bg-algue-600" style={{ width: `${(v / max) * 100}%` }} /></div>
            </div>
          );
        })}
      </section>
      <Link href="/declarer" className="btn btn-vert w-full text-xl">Déclarer une collecte</Link>
    </div>
  );
}
