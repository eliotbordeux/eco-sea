'use client';
import Link from 'next/link';
import { useParams, usePathname } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { Chargement, Erreur, Succes } from '@/components/Feedback';
import { IconCalendrier, IconCheck, IconGroupe, IconHorloge, IconPersonne, IconPin, IconRetour } from '@/components/Icons';
import Celebration from '@/components/Celebration';
import { api } from '@/lib/data';
import { formatDate } from '@/lib/format';
import { MATERIEL, type EventItem, type Registration } from '@/lib/types';

export default function Fiche() {
  const { id } = useParams<{ id: string }>();
  const path = usePathname();
  const { user } = useAuth();
  const [ev, setEv] = useState<EventItem | null | undefined>(undefined);
  const [inscription, setInscription] = useState<Registration | null>(null);
  const [materiel, setMateriel] = useState<string[]>([]);
  const [apportes, setApportes] = useState<Record<string, number>>({});
  const [erreur, setErreur] = useState('');
  const [info, setInfo] = useState('');

  const charger = useCallback(async () => {
    const e = await api.getEvent(id);
    setEv(e);
    const regs = await api.myRegistrations();
    setInscription(regs.find((r) => r.eventId === id) ?? null);
    if (e && user && e.organisateurId === user.id) setApportes(await api.materielCounts(id));
  }, [id, user]);
  useEffect(() => { charger().catch((e) => setErreur(e.message)); }, [charger]);

  const agir = async (f: () => Promise<void>, msg: string) => {
    setErreur(''); setInfo('');
    try { await f(); await charger(); setInfo(msg); } catch (e) { setErreur((e as Error).message); }
  };

  if (ev === undefined) return erreur ? <Erreur>{erreur}</Erreur> : <Chargement />;
  if (ev === null) return <div className="space-y-4"><h1 className="titre text-3xl">Ramassage introuvable</h1><Link href="/carte" className="btn btn-primaire">Retour à la carte</Link></div>;
  const complet = ev.inscrits >= ev.places;

  const ligne = (Ic: React.ComponentType<{ size?: number }>, titre: string, valeur: React.ReactNode, cls = '') => (
    <div className="ligne"><span className="puce"><Ic size={22} /></span><div><dt className="text-sm font-bold uppercase tracking-wide text-[#4a6370]">{titre}</dt><dd className={`text-lg font-semibold ${cls}`}>{valeur}</dd></div></div>
  );
  const taux = Math.min(100, (ev.inscrits / Math.max(1, ev.places)) * 100);

  return (
    <article className="mx-auto max-w-2xl space-y-5">
      <Link href="/carte" className="-ml-2 inline-flex min-h-12 items-center gap-1 rounded-xl px-2 text-lg font-semibold text-mer-700 transition active:scale-[.97]"><IconRetour /> Retour à la carte</Link>
      {ev.photo && /* eslint-disable-next-line @next/next/no-img-element */ <img src={ev.photo} alt={`Déchets constatés : ${ev.lieu}`} className="photo-hero entree" />}
      <h1 className="titre entree text-4xl">{ev.titre}</h1>
      <dl className="liste entree" style={{ ['--i' as string]: 1 }}>
        {ligne(IconPin, 'Lieu', ev.lieu)}
        {ligne(IconCalendrier, 'Date', formatDate(ev.date), 'capitalize')}
        {ligne(IconHorloge, 'Horaires', `${ev.debut} à ${ev.fin}`)}
        {ligne(IconPersonne, 'Organisateur', ev.organisateurNom)}
        <div className="px-5 py-4"><dt className="mb-1 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-[#4a6370]"><IconGroupe size={20} />Participants</dt>
          <dd className="text-2xl font-extrabold text-mer-700" data-testid="compteur"><span data-testid="inscrits">{ev.inscrits}</span> inscrit{ev.inscrits > 1 ? 's' : ''} sur {ev.places} places</dd>
          <div className="mt-2 h-3 overflow-hidden rounded-full bg-mer-50" aria-hidden><div className="barre fond-barre-mer" style={{ ['--w' as string]: `${taux}%` }} /></div></div>
      </dl>
      <section className="carte entree space-y-2" style={{ ['--i' as string]: 2 }}><h2 className="text-xl font-bold">Description</h2><p>{ev.description}</p></section>
      <section className="carte entree space-y-2" style={{ ['--i' as string]: 3 }}><h2 className="text-xl font-bold">Modalités pratiques</h2><p>{ev.modalites}</p></section>

      <Erreur>{erreur}</Erreur>{info.startsWith('Inscription') && <Celebration key={info + inscription?.eventId} />}<Succes key={info}>{info}</Succes>

      {!user ? (
        <Link href={`/connexion?next=${encodeURIComponent(path)}`} className="btn btn-primaire w-full text-xl">Me connecter pour participer</Link>
      ) : inscription ? (
        <div className="space-y-3">
          <p className={info ? 'surgit flex items-center gap-2 px-1 text-lg font-bold text-algue-700' : 'retour retour-ok surgit !text-lg'}><span className={info ? 'grid h-[30px] w-[30px] place-items-center rounded-full bg-algue-700 text-white' : 'rond'}><IconCheck anime /></span><span>Vous êtes inscrit(e) à ce ramassage.</span></p>
          <Link href="/declarer" className="btn btn-vert w-full">Déclarer mes déchets après le ramassage</Link>
          <button className="btn btn-danger w-full" onClick={() => agir(() => api.unregister(id), 'Vous êtes désinscrit(e).')}>Me désinscrire</button>
        </div>
      ) : (
        <div className="space-y-3">
          <fieldset className="carte space-y-3">
            <legend className="text-xl font-bold">Je peux apporter (facultatif)</legend>
            {MATERIEL.map((m) => (
              <label key={m.id} htmlFor={`mat-${m.id}`} className="pastille !min-h-14">
                <input id={`mat-${m.id}`} type="checkbox" checked={materiel.includes(m.id)}
                  onChange={(e) => setMateriel(e.target.checked ? [...materiel, m.id] : materiel.filter((x) => x !== m.id))} />{m.label}
                <span className="coche" aria-hidden><IconCheck size={16} /></span>
              </label>
            ))}
          </fieldset>
          <button className="btn btn-vert w-full text-xl" disabled={complet} onClick={() => agir(() => api.register(id, materiel), 'Inscription enregistrée. Merci !')}>
            {complet ? 'Complet' : 'Je participe'}
          </button>
        </div>
      )}

      {user && ev.organisateurId === user.id && (
        <section className="carte space-y-1"><h2 className="text-xl font-bold">Matériel annoncé par les inscrits</h2>
          <ul>{MATERIEL.map((m) => <li key={m.id}>{m.label} : {apportes[m.id] ?? 0}</li>)}</ul></section>
      )}
    </article>
  );
}
