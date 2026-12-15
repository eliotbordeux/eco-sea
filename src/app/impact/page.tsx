"use client";

// US7a - Mes kilos cumulés et le total de la rade
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/app/lib/supabase";

type Ligne = { kilos: number | string; benevole_id: string };

const formatKg = (n: number) => n.toLocaleString("fr-FR", { maximumFractionDigits: 1 });

export default function Impact() {
  const [chargement, setChargement] = useState(true);
  const [connecte, setConnecte] = useState(false);
  const [mesKilos, setMesKilos] = useState(0);
  const [mesCollectes, setMesCollectes] = useState(0);
  const [totalRade, setTotalRade] = useState(0);
  const [nbBenevoles, setNbBenevoles] = useState(0);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data: session } = await supabase.auth.getSession();
      const uid = session.session?.user.id ?? null;
      setConnecte(uid !== null);

      const { data, error } = await supabase.from("declarations").select("kilos, benevole_id");
      if (error) {
        setErreur(error.message);
      } else {
        const lignes = (data ?? []) as Ligne[];
        const miennes = lignes.filter((l) => l.benevole_id === uid);
        setTotalRade(lignes.reduce((s, l) => s + Number(l.kilos), 0));
        setNbBenevoles(new Set(lignes.map((l) => l.benevole_id)).size);
        setMesKilos(miennes.reduce((s, l) => s + Number(l.kilos), 0));
        setMesCollectes(miennes.length);
      }
      setChargement(false);
    })();
  }, []);

  if (chargement) return <p className="p-4">Chargement…</p>;

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-4 p-4">
      <h1 className="text-2xl font-bold text-sky-800">Notre impact sur la rade</h1>
      {erreur && <p className="text-red-600">Erreur : {erreur}</p>}

      {connecte ? (
        <section className="rounded-xl bg-emerald-50 p-5 text-center">
          <p className="text-lg">Vous avez ramassé</p>
          <p className="text-5xl font-bold text-emerald-700">{formatKg(mesKilos)} kg</p>
          <p className="text-gray-600">en {mesCollectes} collecte(s)</p>
        </section>
      ) : (
        <p className="text-lg">
          <Link href="/connexion" className="font-semibold text-sky-800 underline">Connectez-vous</Link>{" "}
          pour suivre vos propres kilos.
        </p>
      )}

      <section className="rounded-xl bg-sky-50 p-5 text-center">
        <p className="text-lg">Toute la communauté a retiré de la rade</p>
        <p className="text-5xl font-bold text-sky-800">{formatKg(totalRade)} kg</p>
        <p className="text-gray-600">grâce à {nbBenevoles} bénévole(s)</p>
      </section>

      {connecte && (
        <Link href="/declarer"
          className="rounded-lg bg-sky-800 px-4 py-3 text-center text-lg font-semibold text-white">
          Déclarer une nouvelle collecte
        </Link>
      )}
    </main>
  );
}
