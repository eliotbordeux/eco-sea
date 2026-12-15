'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { Chargement, Erreur } from '@/components/Feedback';
import { IconCalendrier, IconPin, IconPlus } from '@/components/Icons';
import Map from '@/components/Map';
import { api } from '@/lib/data';
import { aujourdhui, formatDate } from '@/lib/format';
import type { EventItem, Report } from '@/lib/types';

export default function Carte() {
  const { user } = useAuth();
  const [events, setEvents] = useState<EventItem[] | null>(null);
  const [reports, setReports] = useState<Report[]>([]);
  const [erreur, setErreur] = useState('');
  const [ouvert, setOuvert] = useState(false);
  const [inscrits, setInscrits] = useState<Set<string>>(new Set());
  useEffect(() => {
    if (!user) { setInscrits(new Set()); return; }
    api.myRegistrations().then((r) => setInscrits(new Set(r.map((x) => x.eventId)))).catch(() => {});
  }, [user]);
  const charger = () => Promise.all([api.listEvents(), api.listReports()]).then(([e, r]) => { setEvents(e); setReports(r); }).catch((e) => setErreur(e.message));
  useEffect(() => { charger(); }, []);

  const confirmer = async (id: string) => {
    try { await api.confirmReport(id); await charger(); } catch (e) { setErreur((e as Error).message + ' (connexion requise)'); }
  };
  const a_venir = useMemo(() => (events ?? []).filter((e) => e.date >= aujourdhui()), [events]);
  const liste = useMemo(() => [...a_venir].sort((a, b) => Number(inscrits.has(b.id)) - Number(inscrits.has(a.id))), [a_venir, inscrits]);
  const nbInscrit = a_venir.filter((e) => inscrits.has(e.id)).length;
  if (!events) return erreur ? <Erreur>{erreur}</Erreur> : <Chargement />;
  const orga = user?.role === 'organisateur';

  return (
    <div className="-mx-4 -my-6 md:mx-0 md:my-0">
      <h1 className="sr-only">Ramassages sur la rade de Brest</h1>
      <div className="relative h-[calc(100dvh-var(--haut)-env(safe-area-inset-top)-var(--onglets)-env(safe-area-inset-bottom))] min-h-[420px] overflow-hidden md:h-[calc(100dvh-var(--haut)-3rem)] md:rounded-3xl">
        <Map events={a_venir} reports={reports} onConfirmReport={confirmer} inscritIds={inscrits} className="h-full rounded-none" />
        {orga && (
          <Link href="/ramassages/nouveau" className="btn btn-vert absolute left-1/2 top-3 z-[700] -translate-x-1/2 !min-h-12 !px-5 whitespace-nowrap active:!scale-[.97]">
            <IconPlus /> Créer un ramassage
          </Link>
        )}
        {erreur && <div className="absolute inset-x-3 top-16 z-[700]"><Erreur>{erreur}</Erreur></div>}

        <section className="feuille" data-etat={ouvert ? 'ouvert' : 'ferme'} style={{ ['--pic' as string]: '98px' }} aria-labelledby="liste">
          <button type="button" className="prise" aria-expanded={ouvert} aria-controls="liste-ramassages" onClick={() => setOuvert(!ouvert)}>
            <span className="sr-only">{ouvert ? 'Réduire la liste' : 'Agrandir la liste'}</span>
          </button>
          <div className="px-5 pb-3">
            <h2 id="liste" className="titre text-[1.4rem]">{a_venir.length} ramassages à venir</h2>
            {nbInscrit > 0 && <p className="badge-inscrit mt-2" data-testid="nb-inscriptions">✔ Vous êtes inscrit à {nbInscrit} ramassage{nbInscrit > 1 ? 's' : ''}</p>}
            <p className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-[.95rem] text-[#3b525e]" aria-label="Légende">
              <span><span className="mr-1.5 inline-block h-3.5 w-3.5 rounded-full bg-algue-600 align-middle" />Ramassage prévu</span>
              <span><span className="mr-1.5 inline-block h-3.5 w-3.5 rounded-full bg-corail align-middle" />Zone polluée</span>
              {user && <span><span className="mr-1.5 inline-block h-3.5 w-3.5 rounded-full bg-soleil align-middle" />Mes inscriptions</span>}
            </p>
          </div>
          <ul id="liste-ramassages" className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 pb-6 md:grid md:grid-cols-2 md:gap-3 md:space-y-0">
            {liste.map((e, i) => (
              <li key={e.id} className={`entree rounded-2xl bg-white p-4 shadow-[0_1px_2px_rgba(16,37,46,.06),0_6px_18px_-10px_rgba(16,37,46,.25)] ${inscrits.has(e.id) ? 'carte-inscrite' : ''}`} data-inscrit={inscrits.has(e.id) || undefined} style={{ ['--i' as string]: Math.min(i, 8) + 3 }} data-testid="ramassage">
                {e.photo && /* eslint-disable-next-line @next/next/no-img-element */ <img src={e.photo} alt="" loading="lazy" className="photo-vignette" />}
                {inscrits.has(e.id) && <p className="badge-inscrit mb-2">✔ Inscrit</p>}
                <h3 className="text-xl font-bold leading-tight">{e.titre}</h3>
                <p className="mt-1 flex items-center gap-2 text-[#3b525e]"><IconPin size={18} />{e.lieu}</p>
                <p className="mt-0.5 flex items-center gap-2 font-semibold capitalize"><IconCalendrier size={18} />{formatDate(e.date)} · {e.debut}–{e.fin}</p>
                <p className="mt-0.5 text-[#3b525e]">{e.inscrits} inscrit{e.inscrits > 1 ? 's' : ''} sur {e.places} places</p>
                <Link href={`/ramassages/${e.id}`} className="btn btn-primaire mt-3 w-full" aria-label={`Voir la fiche : ${e.titre}, ${formatDate(e.date)}`}>Voir la fiche</Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
