"use client";

// US5 - Signaler une zone polluée (photo + position, avec consentement)
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/app/lib/supabase";
import type { Position } from "../components/ChoixPosition";

const ChoixPosition = dynamic(() => import("../components/ChoixPosition"), {
  ssr: false,
  loading: () => <p>Chargement de la carte…</p>,
});

export default function Signaler() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null | undefined>(undefined);
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [position, setPosition] = useState<Position | null>(null);
  const [consentement, setConsentement] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUserId(data.session?.user.id ?? null));
  }, []);

  // Géolocalisation : le navigateur demande lui-même l'accord de l'utilisateur
  function utiliserMaPosition() {
    if (!navigator.geolocation) {
      setMessage("Votre appareil ne permet pas la géolocalisation : touchez la carte.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (p) => setPosition({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => setMessage("Position refusée ou indisponible : touchez la carte à la place.")
    );
  }

  async function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!position) {
      setMessage("Indiquez l'emplacement : touchez la carte ou utilisez votre position.");
      return;
    }
    setEnCours(true);
    setMessage(null);

    // 1. Envoi de la photo (facultative) dans Supabase Storage
    let photoUrl: string | null = null;
    if (photo) {
      const extension = photo.name.split(".").pop() || "jpg";
      const chemin = `${userId}/${Date.now()}.${extension}`;
      const { error: erreurPhoto } = await supabase.storage.from("photos").upload(chemin, photo);
      if (erreurPhoto) {
        setEnCours(false);
        setMessage(`Erreur lors de l'envoi de la photo : ${erreurPhoto.message}`);
        return;
      }
      photoUrl = supabase.storage.from("photos").getPublicUrl(chemin).data.publicUrl;
    }

    // 2. Enregistrement du signalement
    const { error } = await supabase.from("signalements").insert({
      auteur_id: userId,
      photo_url: photoUrl,
      description: description || null,
      latitude: position.lat,
      longitude: position.lng,
    });
    setEnCours(false);
    if (error) setMessage(`Erreur : ${error.message}`);
    else router.push("/");
  }

  if (userId === undefined) return <p className="p-4">Chargement…</p>;

  if (userId === null)
    return (
      <main className="mx-auto max-w-md p-4 text-lg">
        <p>Connectez-vous pour signaler une zone polluée.</p>
        <Link href="/connexion" className="font-semibold text-sky-800 underline">
          Se connecter
        </Link>
      </main>
    );

  const champ = "w-full rounded-lg border px-4 py-3 text-lg";

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-4 p-4">
      <h1 className="text-2xl font-bold text-sky-800">Signaler une zone polluée</h1>
      <form onSubmit={envoyer} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-lg font-semibold">
          Photo (facultative)
          <input type="file" accept="image/*" capture="environment" className="text-base"
            onChange={(e) => setPhoto(e.target.files?.[0] ?? null)} />
        </label>

        <textarea className={champ} rows={3}
          placeholder="Que voyez-vous ? (ex. : nombreux plastiques en haut de plage)"
          value={description} onChange={(e) => setDescription(e.target.value)} />

        <p className="text-lg font-semibold">Emplacement :</p>
        <button type="button" onClick={utiliserMaPosition}
          className="rounded-lg border-2 border-sky-800 px-4 py-3 text-lg font-semibold text-sky-800">
          📍 Utiliser ma position actuelle
        </button>
        <p className="text-gray-600">… ou touchez la carte :</p>
        <ChoixPosition position={position} onChoix={setPosition} />

        <label className="flex items-start gap-3 text-lg">
          <input type="checkbox" className="mt-1 h-6 w-6" checked={consentement}
            onChange={(e) => setConsentement(e.target.checked)} required />
          <span>
            J&apos;accepte que cette photo et cet emplacement soient publiés sur la carte
            d&apos;Eco-Sea et utilisés pour suivre la pollution de la rade (
            <Link href="/confidentialite" className="text-sky-800 underline">en savoir plus</Link>).
          </span>
        </label>

        {message && <p className="text-red-600">{message}</p>}

        <button type="submit" disabled={enCours || !consentement}
          className="rounded-lg bg-orange-600 px-4 py-3 text-lg font-semibold text-white disabled:opacity-50">
          {enCours ? "Envoi…" : "Envoyer le signalement"}
        </button>
      </form>
    </main>
  );
}
