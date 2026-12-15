"use client";

import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase";

export default function Home() {
  const [statut, setStatut] = useState("Connexion à la base…");

  useEffect(() => {
    supabase
      .from("ramassages")
      .select("*", { count: "exact", head: true })
      .then(({ count, error }) =>
        setStatut(
          error ? `Erreur Supabase : ${error.message}` : `Base connectée : ${count} ramassage(s)`
        )
      );
  }, []);

  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-4xl font-bold text-sky-800">Eco-Sea</h1>
      <p className="text-lg">{"Agir aujourd'hui, préserver demain"}</p>
      <p className="text-sm text-gray-500">{statut}</p>
    </main>
  );
}