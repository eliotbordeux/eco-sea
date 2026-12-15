'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { Chargement, Erreur } from '@/components/Feedback';
import { IconCheck, IconCible } from '@/components/Icons';
import Map from '@/components/Map';
import { api } from '@/lib/data';
import { reduirePhoto } from '@/lib/image';
import { NIVEAUX } from '@/lib/types';

export default function Signaler() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [pos, setPos] = useState<[number, number] | null>(null);
  const [consent, setConsent] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);
  const [erreur, setErreur] = useState('');
  const [occupe, setOccupe] = useState(false);

  if (loading) return <Chargement />;
  if (!user) return <div className="space-y-4"><h1 className="titre text-4xl">Signaler une zone polluée</h1><p className="text-xl">Connectez-vous pour signaler une zone.</p><Link className="btn btn-primaire" href="/connexion?next=/signaler">Me connecter</Link></div>;

  const localiser = () => {
    if (!navigator.geolocation) return setErreur("La géolocalisation n'est pas disponible. Touchez la carte à la place.");
    setErreur('');
    navigator.geolocation.getCurrentPosition(
      (p) => setPos([p.coords.latitude, p.coords.longitude]),
      () => setErreur("Position impossible à obtenir. Touchez la carte à la place."),
      { enableHighAccuracy: true, timeout: 10000 });
  };
  const choisirPhoto = async (f: File | undefined) => {
    if (!f) return setPhoto(null);
    try { setPhoto(await reduirePhoto(f)); } catch (e) { setErreur((e as Error).message); }
  };
  const envoyer = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (!pos) return setErreur('Touchez la carte pour indiquer où se trouve la zone polluée.');
    if (!consent) return setErreur('Cochez la case de consentement pour envoyer le signalement.');
    setErreur(''); setOccupe(true);
    try {
      await api.addReport({ lat: pos[0], lng: pos[1], niveau: Number(f.get('niveau')) as 1 | 2 | 3, description: String(f.get('description')), photo });
      router.push('/carte');
    } catch (err) { setErreur((err as Error).message); setOccupe(false); }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <h1 className="titre text-4xl">Signaler une zone polluée</h1>
      <form onSubmit={envoyer} className="space-y-6">
        <div className="space-y-2">
          <p className="label">1. Où est la zone ? Touchez la carte</p>
          <Map pick={{ value: pos, onChange: setPos }} className="h-[45vh] min-h-[300px]" />
          <p className="rounded-xl bg-mer-50 px-3 py-2 text-base font-semibold text-mer-900" role="status" data-testid="position">{pos ? `Zone choisie : ${pos[0].toFixed(4)}, ${pos[1].toFixed(4)}` : 'Aucune zone choisie.'}</p>
          <button type="button" className="btn btn-contour w-full" disabled={!consent} onClick={localiser}><IconCible /> Utiliser ma position actuelle</button>
          {!consent && <p className="text-base text-[#3b525e]">Ce bouton s&apos;active après avoir coché la case de consentement ci-dessous.</p>}
        </div>
        <fieldset><legend className="label">2. Niveau de pollution</legend>
          <div className="grid gap-2">
            {NIVEAUX.map((n) => (
              <label key={n.id} className="pastille radio !min-h-[68px]">
                <input type="radio" name="niveau" value={n.id} defaultChecked={n.id === 2} />
                <span><strong className="block text-lg leading-tight">{n.label}</strong><span className="text-base font-normal text-[#3b525e]">{n.desc}</span></span>
                <span className="coche" aria-hidden><IconCheck size={16} /></span>
              </label>
            ))}
          </div></fieldset>
        <div><label className="label" htmlFor="description">3. Description (facultative)</label>
          <textarea id="description" name="description" rows={3} maxLength={500} className="champ" placeholder="Ex. : filets de pêche coincés dans les rochers" /></div>
        <div><label className="label" htmlFor="photo">4. Photo (facultative)</label>
          <input id="photo" type="file" accept="image/*" capture="environment" className="champ" onChange={(e) => choisirPhoto(e.target.files?.[0])} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {photo && <img src={photo} alt="Aperçu de la photo" className="mt-3 max-h-48 rounded-2xl" />}</div>
        <label className="pastille !items-start !py-4 !text-base !font-normal leading-snug">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} data-testid="consentement" />
          <span className="coche !mt-0.5 order-first !ml-0" aria-hidden><IconCheck size={16} /></span>
          <span className="relative z-10 pointer-events-none">J&apos;accepte qu&apos;Eco-Sea enregistre la position de la zone et ma photo éventuelle pour les afficher sur la carte publique. Je n&apos;y photographie aucune personne identifiable. <Link href="/confidentialite" className="pointer-events-auto font-semibold text-mer-700 underline">Politique de confidentialité</Link></span>
        </label>
        <Erreur>{erreur}</Erreur>
        <button className="btn btn-primaire w-full text-xl" disabled={occupe} data-attente={occupe || undefined}>{occupe && <span className="rond-attente" aria-hidden />}Envoyer le signalement</button>
      </form>
    </div>
  );
}
