'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { Chargement, Erreur } from '@/components/Feedback';
import Map from '@/components/Map';
import { api } from '@/lib/data';

export default function NouveauRamassage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [pos, setPos] = useState<[number, number] | null>(null);
  const [erreur, setErreur] = useState('');
  const [occupe, setOccupe] = useState(false);

  if (loading) return <Chargement />;
  if (!user) return <div className="space-y-4"><p className="text-xl">Connectez-vous pour créer un ramassage.</p><Link className="btn btn-primaire" href="/connexion?next=/ramassages/nouveau">Me connecter</Link></div>;
  if (user.role !== 'organisateur') return <div className="carte space-y-3"><h1 className="titre text-3xl">Réservé aux organisateurs</h1><p>Votre compte est un compte bénévole. Seuls les organisateurs peuvent créer un ramassage.</p><Link className="btn btn-primaire" href="/carte">Voir les ramassages</Link></div>;

  const envoyer = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (!pos) { setErreur('Cliquez sur la carte pour choisir le lieu du ramassage.'); return; }
    if (String(f.get('fin')) <= String(f.get('debut'))) { setErreur("L'heure de fin doit être après l'heure de début."); return; }
    setErreur(''); setOccupe(true);
    try {
      const ev = await api.createEvent({
        titre: String(f.get('titre')).trim(), lieu: String(f.get('lieu')).trim(), lat: pos[0], lng: pos[1],
        date: String(f.get('date')), debut: String(f.get('debut')), fin: String(f.get('fin')),
        description: String(f.get('description')).trim(), modalites: String(f.get('modalites')).trim(),
        places: Math.max(1, Number(f.get('places'))),
      });
      router.push(`/ramassages/${ev.id}`);
    } catch (err) { setErreur((err as Error).message); setOccupe(false); }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <h1 className="titre text-4xl">Créer un ramassage</h1>
      <form onSubmit={envoyer} className="space-y-5">
        <div><label className="label" htmlFor="titre">Nom du ramassage</label><input id="titre" name="titre" required maxLength={80} className="champ" /></div>
        <div><label className="label" htmlFor="lieu">Lieu (nom de la plage, du port…)</label><input id="lieu" name="lieu" required maxLength={120} className="champ" /></div>
        <div className="space-y-2">
          <p className="label">Position : touchez la carte à l&apos;endroit du rendez-vous</p>
          <Map pick={{ value: pos, onChange: setPos }} className="h-[45vh] min-h-[300px]" />
          <p className="rounded-xl bg-mer-50 px-3 py-2 text-base font-semibold text-mer-900" role="status" data-testid="position">{pos ? `Lieu choisi : ${pos[0].toFixed(4)}, ${pos[1].toFixed(4)}` : 'Aucun lieu choisi pour le moment.'}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div><label className="label" htmlFor="date">Date</label><input id="date" name="date" type="date" required className="champ" /></div>
          <div><label className="label" htmlFor="debut">Début</label><input id="debut" name="debut" type="time" required defaultValue="09:30" className="champ" /></div>
          <div><label className="label" htmlFor="fin">Fin</label><input id="fin" name="fin" type="time" required defaultValue="12:00" className="champ" /></div>
        </div>
        <div><label className="label" htmlFor="places">Nombre de places</label><input id="places" name="places" type="number" min={1} max={500} defaultValue={20} required className="champ" /></div>
        <div><label className="label" htmlFor="description">Description</label><textarea id="description" name="description" rows={3} required className="champ" /></div>
        <div><label className="label" htmlFor="modalites">Modalités pratiques (rendez-vous, matériel…)</label><textarea id="modalites" name="modalites" rows={3} className="champ" defaultValue="Gants et sacs fournis sur place. Prévoir des chaussures fermées." /></div>
        <Erreur>{erreur}</Erreur>
        <button className="btn btn-primaire w-full text-xl" disabled={occupe} data-attente={occupe || undefined}>{occupe && <span className="rond-attente" aria-hidden />}Publier le ramassage</button>
      </form>
    </div>
  );
}
