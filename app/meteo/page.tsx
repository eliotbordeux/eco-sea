'use client';
import { useEffect, useState } from 'react';
import { Chargement, Erreur } from '@/components/Feedback';
import { api } from '@/lib/data';
import { formatKg } from '@/lib/format';
import { NIVEAUX, TYPES_DECHETS, type Impact, type Report } from '@/lib/types';

export default function Meteo() {
  const [reports, setReports] = useState<Report[] | null>(null);
  const [impact, setImpact] = useState<Impact | null>(null);
  const [erreur, setErreur] = useState('');
  useEffect(() => { Promise.all([api.listReports(), api.getImpact()]).then(([r, i]) => { setReports(r); setImpact(i); }).catch((e) => setErreur(e.message)); }, []);
  if (!reports || !impact) return erreur ? <Erreur>{erreur}</Erreur> : <Chargement />;

  const score = (r: Report) => r.niveau * (1 + r.confirmations);
  const top = [...reports].sort((a, b) => score(b) - score(a)).slice(0, 5);
  const types = TYPES_DECHETS.map((t) => ({ ...t, kg: impact.parType[t.id] ?? 0 })).sort((a, b) => b.kg - a.kg);
  const dominant = types[0];
  const max = Math.max(1, types[0].kg);
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="titre text-4xl font-bold">La météo des déchets</h1>
      <p className="text-lg">Un coup d&apos;œil sur la rade : où cela s&apos;accumule, et ce que l&apos;on y trouve.</p>
      <section className="carte bg-mer-100"><h2 className="text-xl font-bold">Déchet dominant</h2>
        <p className="titre text-4xl font-bold text-mer-700">{dominant.icone} {dominant.label}</p>
        <p>{formatKg(dominant.kg)} kg déclarés au total</p></section>
      <section className="carte space-y-3"><h2 className="text-xl font-bold">Zones les plus signalées</h2>
        <ol className="space-y-3">
          {top.map((r, i) => (
            <li key={r.id} className="flex gap-3"><span className="titre grid h-10 w-10 shrink-0 place-items-center rounded-full bg-corail text-xl font-bold text-white">{i + 1}</span>
              <span><strong>{NIVEAUX[r.niveau - 1].label}</strong> · {r.confirmations} confirmation{r.confirmations > 1 ? 's' : ''}<br />{r.description}<br /><span className="text-base">{r.lat.toFixed(3)}, {r.lng.toFixed(3)}</span></span></li>
          ))}
        </ol></section>
      <section className="carte space-y-3"><h2 className="text-xl font-bold">Types de déchets</h2>
        {types.map((t) => (<div key={t.id}><div className="flex justify-between text-lg"><span>{t.icone} {t.label}</span><span className="font-bold">{formatKg(t.kg)} kg</span></div>
          <div className="h-4 overflow-hidden rounded-full bg-mer-50"><div className="h-full bg-mer-600" style={{ width: `${(t.kg / max) * 100}%` }} /></div></div>))}
      </section>
    </div>
  );
}
