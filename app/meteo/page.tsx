'use client';
import { useEffect, useState } from 'react';
import { Chargement, Erreur } from '@/components/Feedback';
import { api } from '@/lib/data';
import { formatKg } from '@/lib/format';
import { NIVEAUX, TYPES_DECHETS, type EventItem, type Impact, type Report } from '@/lib/types';

export default function Meteo() {
  const [reports, setReports] = useState<Report[] | null>(null);
  const [impact, setImpact] = useState<Impact | null>(null);
  const [lieux, setLieux] = useState<EventItem[]>([]);
  const [erreur, setErreur] = useState('');
  useEffect(() => { Promise.all([api.listReports(), api.getImpact(), api.listEvents()]).then(([r, i, e]) => { setReports(r); setImpact(i); setLieux(e); }).catch((e) => setErreur(e.message)); }, []);
  if (!reports || !impact) return erreur ? <Erreur>{erreur}</Erreur> : <Chargement />;

  /** Lieu connu le plus proche (distance approchée en km), « Rade de Brest » si trop loin. */
  const lieuProche = (r: Report) => {
    let best: EventItem | null = null, bd = Infinity;
    for (const e of lieux) {
      const dx = (e.lng - r.lng) * Math.cos((r.lat * Math.PI) / 180) * 111, dy = (e.lat - r.lat) * 111;
      const d = Math.hypot(dx, dy);
      if (d < bd) { bd = d; best = e; }
    }
    return best && bd < 8 ? `Près de ${best.lieu}` : 'Rade de Brest';
  };
  const score = (r: Report) => r.niveau * (1 + r.confirmations);
  const top = [...reports].sort((a, b) => score(b) - score(a)).slice(0, 5);
  const types = TYPES_DECHETS.map((t) => ({ ...t, kg: impact.parType[t.id] ?? 0 })).sort((a, b) => b.kg - a.kg);
  const dominant = types[0];
  const max = Math.max(1, types[0].kg);
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <h1 className="titre text-4xl">La météo des déchets</h1>
      <p className="text-lg text-[#3b525e]">Un coup d&apos;œil sur la rade : où cela s&apos;accumule, et ce que l&apos;on y trouve.</p>
      <section className="carte entree carte-mer"><h2 className="surtitre">Déchet dominant</h2>
        <p className="titre mt-1 text-4xl text-mer-700">{dominant.icone} {dominant.label}</p>
        <p className="mt-1">{formatKg(dominant.kg)} kg déclarés au total</p></section>
      <section className="carte entree space-y-4" style={{ ['--i' as string]: 1 }}><h2 className="text-xl font-bold">Zones les plus signalées</h2>
        <ol className="space-y-4">
          {top.map((r, i) => (
            <li key={r.id} className="flex gap-3"><span className="titre grid h-10 w-10 shrink-0 place-items-center rounded-full bg-corail text-xl !text-white">{i + 1}</span>
              <span><strong className="block text-lg leading-tight">{lieuProche(r)}</strong><span className="font-semibold">{NIVEAUX[r.niveau - 1].label}</span> · {r.confirmations} confirmation{r.confirmations > 1 ? 's' : ''}<br /><span className="text-[#3b525e]">{r.description}</span>
                {r.photo && /* eslint-disable-next-line @next/next/no-img-element */ <img src={r.photo} alt={`Zone signalée : ${r.description}`} loading="lazy" className="photo-vignette mt-2" />}</span></li>
          ))}
        </ol></section>
      <section className="carte entree space-y-4" style={{ ['--i' as string]: 2 }}><h2 className="text-xl font-bold">Types de déchets</h2>
        {types.map((t, i) => (<div key={t.id}><div className="mb-1.5 flex justify-between text-lg"><span>{t.icone} {t.label}</span><span className="font-bold tabular-nums">{formatKg(t.kg)} kg</span></div>
          <div className="h-3.5 overflow-hidden rounded-full bg-mer-50"><div className="barre fond-barre-mer" style={{ ['--w' as string]: `${(t.kg / max) * 100}%`, ['--i' as string]: i }} /></div></div>))}
      </section>
    </div>
  );
}
