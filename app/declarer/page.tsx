'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { Chargement, Erreur } from '@/components/Feedback';
import { api } from '@/lib/data';
import { formatDate } from '@/lib/format';
import { TYPES_DECHETS, type EventItem, type TypeDechet } from '@/lib/types';

export default function Declarer() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [mes, setMes] = useState<EventItem[]>([]);
  const [types, setTypes] = useState<TypeDechet[]>([]);
  const [erreur, setErreur] = useState('');
  const [occupe, setOccupe] = useState(false);

  useEffect(() => {
    if (!user) return;
    Promise.all([api.listEvents(), api.myRegistrations()]).then(([evs, regs]) =>
      setMes(evs.filter((e) => regs.some((r) => r.eventId === e.id))));
  }, [user]);

  if (loading) return <Chargement />;
  if (!user) return <div className="space-y-4"><h1 className="titre text-3xl font-bold">Déclarer mes déchets</h1><p className="text-xl">Connectez-vous pour déclarer votre collecte.</p><Link className="btn btn-primaire" href="/connexion?next=/declarer">Me connecter</Link></div>;

  const envoyer = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const kg = Number(String(f.get('kg')).replace(',', '.'));
    if (!(kg > 0)) return setErreur('Indiquez le poids en kilos (par exemple 2,5).');
    if (!types.length) return setErreur('Choisissez au moins un type de déchet.');
    setErreur(''); setOccupe(true);
    try {
      await api.addDeclaration({ eventId: String(f.get('event')) || null, kg, types });
      router.push('/impact?ok=1');
    } catch (err) { setErreur((err as Error).message); setOccupe(false); }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <h1 className="titre text-4xl font-bold">Déclarer mes déchets</h1>
      <form onSubmit={envoyer} className="space-y-5">
        <div><label className="label" htmlFor="event">Ma collecte</label>
          <select id="event" name="event" className="champ" defaultValue="">
            <option value="">Collecte individuelle (hors ramassage)</option>
            {mes.map((m) => <option key={m.id} value={m.id}>{m.titre} · {formatDate(m.date)}</option>)}
          </select></div>
        <div><label className="label" htmlFor="kg">Poids ramassé (en kilos)</label>
          <input id="kg" name="kg" inputMode="decimal" required placeholder="2,5" className="champ text-2xl" /></div>
        <fieldset><legend className="label">Types de déchets (un ou plusieurs)</legend>
          <div className="grid grid-cols-2 gap-3">
            {TYPES_DECHETS.map((t) => {
              const on = types.includes(t.id);
              return (
                <label key={t.id} className={`flex min-h-16 cursor-pointer items-center gap-3 rounded-xl border-2 p-3 text-lg font-semibold ${on ? 'border-algue-700 bg-algue-100' : 'border-[#5b7480] bg-white'}`}>
                  <input type="checkbox" className="h-6 w-6" checked={on} onChange={() => setTypes(on ? types.filter((x) => x !== t.id) : [...types, t.id])} />
                  <span aria-hidden>{t.icone}</span>{t.label}
                </label>
              );
            })}
          </div></fieldset>
        <Erreur>{erreur}</Erreur>
        <button className="btn btn-vert w-full text-xl" disabled={occupe}>Envoyer ma déclaration</button>
      </form>
    </div>
  );
}
