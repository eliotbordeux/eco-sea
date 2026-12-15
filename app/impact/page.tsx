'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { Chargement, Erreur, Succes } from '@/components/Feedback';
import Celebration from '@/components/Celebration';
import Compteur from '@/components/Compteur';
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
  const types = TYPES_DECHETS.map((t) => ({ ...t, kg: impact.parType[t.id] ?? 0 })).sort((a, b) => b.kg - a.kg);
  return (
    <div className="space-y-5">
      <h1 className="titre text-4xl">Mon impact</h1>
      {ok && <><Celebration /><Succes>Merci ! Votre déclaration est enregistrée.</Succes></>}
      <div className="grid gap-4 md:grid-cols-2">
        <section className="carte entree carte-vert py-7 text-center" aria-labelledby="mes">
          <h2 id="mes" className="text-xl font-bold">Mes kilos ramassés</h2>
          <p className="titre text-7xl chiffre-vert tabular-nums" data-testid="mes-kg">{user ? <Compteur valeur={impact.mesKg} format={formatKg} /> : '–'}<span className="text-3xl font-bold"> kg</span></p>
          {user ? <p className="text-lg" data-testid="mes-ramassages">{impact.mesRamassages} ramassage{impact.mesRamassages > 1 ? 's' : ''} réalisé{impact.mesRamassages > 1 ? 's' : ''}</p>
            : <Link href="/connexion?next=/impact" className="btn btn-primaire mt-2">Me connecter</Link>}
        </section>
        <section className="carte entree carte-mer py-7 text-center" style={{ ['--i' as string]: 1 }} aria-labelledby="rade">
          <h2 id="rade" className="text-xl font-bold">Total de la rade de Brest</h2>
          <p className="titre text-7xl chiffre tabular-nums" data-testid="total-kg"><Compteur valeur={impact.totalKg} format={formatKg} /><span className="text-3xl font-bold"> kg</span></p>
          <p className="text-lg">ramassés ensemble</p>
        </section>
      </div>
      <section className="carte entree space-y-4" style={{ ['--i' as string]: 2 }} aria-labelledby="types">
        <h2 id="types" className="text-xl font-bold">Ce que l&apos;on retrouve le plus</h2>
        <ul className="space-y-4">
          {types.map((t, i) => (
            <li key={t.id}>
              <div className="mb-1.5 flex items-center justify-between text-lg"><span className="flex items-center gap-2"><span className="puce !h-9 !w-9 !rounded-full" aria-hidden>{t.icone}</span>{t.label}</span><span className="font-bold tabular-nums">{formatKg(t.kg)} kg</span></div>
              <div className="h-3.5 overflow-hidden rounded-full bg-mer-50"><div className="barre fond-barre-vert" style={{ ['--w' as string]: `${(t.kg / max) * 100}%`, ['--i' as string]: i }} /></div>
            </li>
          ))}
        </ul>
      </section>
      <Link href="/declarer" className="btn btn-soleil w-full text-xl">Déclarer une collecte</Link>
    </div>
  );
}
