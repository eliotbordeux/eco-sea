"use client";

// US4 - Création d'un ramassage (réservée aux organisateurs)
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/app/lib/supabase";
import type { Position } from "../../components/ChoixPosition";

const ChoixPosition = dynamic(() => import("../../components/ChoixPosition"), {
  ssr: false,
  loading: () => <p>Chargement de la carte…</p>,
});

type Statut = "chargement" | "anonyme" | "benevole" | "organisateur";

export default function NouveauRamassage() {
  const router = useRouter();
  const [statut, setStatut] = useState<Statut>("chargement");
  const [userId, setUserId] = useState<string | null>(null);
  const [titre, setTitre] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [lieu, setLieu] = useState("");
  const [position, setPosition] = useState<Position | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      const user = data.session?.user;
      if (!user) {
        setStatut("anonyme");
        return;
      }
      setUserId(user.id);
      const { data: profil } = await supabase
        .from("profils")
        .select("role")
        .eq("id", user.id)
        .single();
      setStatut(profil?.role === "organisateur" ? "organisateur" : "benevole");
    });
  }, []);

  async function publier(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!position) {
      setMessage("Touchez la carte pour indiquer le lieu du ramassage.");
      return;
    }
    setEnCours(true);
    setMessage(null);

    const { data, error } = await supabase
      .from("ramassages")
      .insert({
        titre,
        description: description || null,
        date_debut: new Date(date).toISOString(),
        lieu,
        latitude: position.lat,
        longitude: position.lng,
        organisateur_id: userId,
      })
      .select("id")
      .single();

    setEnCours(false);
    if (error) setMessage(`Erreur : ${error.message}`);
    else router.push(`/ramassages/${data.id}`);
  }

  const champ = "w-full rounded-lg border px-4 py-3 text-lg";

  if (statut === "chargement") return <p className="p-4">Chargement…</p>;

  if (statut === "anonyme")
    return (
      <main className="mx-auto max-w-md p-4 text-lg">
        <p>Connectez-vous pour créer un ramassage.</p>
        <Link href="/connexion" className="font-semibold text-sky-800 underline">
          Se connecter
        </Link>
      </main>
    );

  if (statut === "benevole")
    return (
      <main className="mx-auto max-w-md p-4 text-lg">
        <p>La création de ramassages est réservée aux organisateurs.</p>
        <p className="text-gray-600">Demandez à l&apos;association de vous attribuer ce rôle.</p>
      </main>
    );

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-4 p-4">
      <h1 className="text-2xl font-bold text-sky-800">Créer un ramassage</h1>
      <form onSubmit={publier} className="flex flex-col gap-3">
        <input className={champ} placeholder="Titre (ex. : Nettoyage de la plage du Dellec)"
          value={titre} onChange={(e) => setTitre(e.target.value)} required />
        <input className={champ} type="datetime-local" value={date}
          onChange={(e) => setDate(e.target.value)} required />
        <input className={champ} placeholder="Lieu (ex. : Plage du Dellec, Plouzané)"
          value={lieu} onChange={(e) => setLieu(e.target.value)} required />
        <textarea className={champ} rows={3} placeholder="Description, matériel conseillé…"
          value={description} onChange={(e) => setDescription(e.target.value)} />

        <p className="text-lg font-semibold">Touchez la carte pour placer le ramassage :</p>
        <ChoixPosition position={position} onChoix={setPosition} />

        {message && <p className="text-red-600">{message}</p>}

        <button type="submit" disabled={enCours}
          className="rounded-lg bg-sky-800 px-4 py-3 text-lg font-semibold text-white disabled:opacity-50">
          {enCours ? "Publication…" : "Publier le ramassage"}
        </button>
      </form>
    </main>
  );
}
