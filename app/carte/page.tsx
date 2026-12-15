'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { Chargement, Erreur } from '@/components/Feedback';
import Map from '@/components/Map';
import { api } from '@/lib/data';
import { aujourdhui, formatDate } from '@/lib/format';
import type { EventItem, Report } from '@/lib/types';

export default function Carte() {
  const { user } = useAuth();
  const [events, setEvents] = useState<EventItem[] | null>(null);
  const [reports, setReports] = useState<Report[]>([]);
  const [erreur, setErreur] = useState('');
  const charger = () => Promise.all([api.listEvents(), api.listReports()]).then(([e, r]) => { setEvents(e); setReports(r); }).catch((e) => setErreur(e.message));
  useEffect(() => { charger(); }, []);

  const confirmer = async (id: string) => {
    try { await api.confirmReport(id); await charger(); } catch (e) { setErreur((e as Error).message + ' (connexion requise)'); }
  };
  if (!events) return erreur ? <Erreur>{erreur}</Erreur> : <Chargement />;
  const a_venir = events.filter((e) => e.date >= aujourdhui());

  return (
    <div className="space-y-5">
      <h1 className="titre text-3xl font-bold md:text-4xl">Ramassages sur la rade de Brest</h1>
      {user?.role === 'organisateur' && <Link href="/ramassages/nouveau" className="btn btn-vert">+ Créer un ramassage</Link>}
      <Erreur>{erreur}</Erreur>
      <Map events={a_venir} reports={reports} onConfirmReport={confirmer} />
      <p className="flex flex-wrap gap-x-6 gap-y-1 text-base" aria-label="Légende">
        <span><span className="mr-1 inline-block h-4 w-4 rounded-full bg-algue-600 align-middle" />Ramassage prévu</span>
        <span><span className="mr-1 inline-block h-4 w-4 rotate-45 bg-corail align-middle" />Zone polluée signalée</span>
      </p>
      <section aria-labelledby="liste" className="space-y-3">
        <h2 id="liste" className="titre text-2xl font-bold">{a_venir.length} ramassages à venir</h2>
        <ul className="grid gap-3 md:grid-cols-2">
          {a_venir.map((e) => (
            <li key={e.id} className="carte flex flex-col gap-1" data-testid="ramassage">
              <h3 className="text-xl font-bold">{e.titre}</h3>
              <p>{e.lieu}</p>
              <p className="font-semibold capitalize">{formatDate(e.date)} · {e.debut}–{e.fin}</p>
              <p>{e.inscrits} inscrit{e.inscrits > 1 ? 's' : ''} sur {e.places} places</p>
              <Link href={`/ramassages/${e.id}`} className="btn btn-primaire mt-2" aria-label={`Voir la fiche : ${e.titre}, ${formatDate(e.date)}`}>Voir la fiche</Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
