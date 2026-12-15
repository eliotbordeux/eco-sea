"use client";

// US1 - Page d'accueil : carte des ramassages
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { supabase } from "@/app/lib/supabase";
import type { Ramassage } from "./components/Carte";

// Leaflet ne fonctionne que dans le navigateur : chargement sans rendu serveur
const Carte = dynamic(() => import("./components/Carte"), {
  ssr: false,
  loading: () => <p className="p-4 text-center">Chargement de la carte…</p>,
});

export default function Home() {
  const [ramassages, setRamassages] = useState<Ramassage[]>([]);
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
  }, []);

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-4 p-4">
      <p className="text-center text-lg">{"Agir aujourd'hui, préserver demain"}</p>
      <h1 className="text-2xl font-bold text-sky-800">Ramassages près de chez vous</h1>
      {erreur ? (
        <p className="text-red-600">Erreur : {erreur}</p>
      ) : (
        <Carte ramassages={ramassages} />
      )}
      <p className="text-gray-600">
        {ramassages.length} ramassage(s). Touchez un point pour voir les détails.
      </p>
    </main>
  );
}
