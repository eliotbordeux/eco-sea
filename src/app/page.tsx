"use client";

// US1 - Page d'accueil : carte des ramassages
// US5 - avec les zones polluées signalées
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/app/lib/supabase";
import type { Ramassage, Signalement } from "./components/Carte";

// Leaflet ne fonctionne que dans le navigateur : chargement sans rendu serveur
const Carte = dynamic(() => import("./components/Carte"), {
  ssr: false,
  loading: () => <p className="p-4 text-center">Chargement de la carte…</p>,
});

export default function Home() {
  const [ramassages, setRamassages] = useState<Ramassage[]>([]);
  const [signalements, setSignalements] = useState<Signalement[]>([]);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    supabase
      .from("ramassages")
      .select("id, titre, date_debut, lieu, latitude, longitude")
      .order("date_debut")
      .then(({ data, error }) => {
        if (error) setErreur(error.message);
        else setRamassages(data ?? []);
      });

    supabase
      .from("signalements")
      .select("id, description, photo_url, latitude, longitude, created_at")
      .order("created_at", { ascending: false })
      .then(({ data }) => setSignalements(data ?? []));
  }, []);

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-4 p-4">
      <p className="text-center text-lg">{"Agir aujourd'hui, préserver demain"}</p>
      <h1 className="text-2xl font-bold text-sky-800">Ramassages près de chez vous</h1>
      {erreur ? (
        <p className="text-red-600">Erreur : {erreur}</p>
      ) : (
        <Carte ramassages={ramassages} signalements={signalements} />
      )}
      <p className="flex flex-wrap gap-4 text-gray-700">
        <span>🟢 {ramassages.length} ramassage(s)</span>
        <span>🟠 {signalements.length} zone(s) polluée(s) signalée(s)</span>
      </p>
      <Link href="/signaler"
        className="rounded-lg bg-orange-600 px-4 py-3 text-center text-lg font-semibold text-white">
        ⚠️ Signaler une zone polluée
      </Link>
    </main>
  );
}
