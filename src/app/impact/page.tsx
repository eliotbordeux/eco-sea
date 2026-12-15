"use client";

// US7a - Mes kilos cumulés et le total de la rade
// US7b - Évolution des kilos ramassés semaine par semaine
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/app/lib/supabase";

type Ligne = { kilos: number | string; benevole_id: string; created_at: string };
type Semaine = { debut: Date; total: number; moi: number };

const SEMAINE = 7 * 24 * 60 * 60 * 1000;
const NB_SEMAINES = 8;

const formatKg = (n: number) => n.toLocaleString("fr-FR", { maximumFractionDigits: 1 });

export default function Impact() {
  const [chargement, setChargement] = useState(true);
  const [connecte, setConnecte] = useState(false);
  const [mesKilos, setMesKilos] = useState(0);
  const [mesCollectes, setMesCollectes] = useState(0);
  const [totalRade, setTotalRade] = useState(0);
  const [nbBenevoles, setNbBenevoles] = useState(0);
  const [erreur, setErreur] = useState<string | null>(null);
  const [semaines, setSemaines] = useState<Semaine[]>([]);

  useEffect(() => {
    (async () => {
      const { data: session } = await supabase.auth.getSession();
      const uid = session.session?.user.id ?? null;
      setConnecte(uid !== null);

      const { data, error } = await supabase
        .from("declarations")
        .select("kilos, benevole_id, created_at");
      if (error) {
        setErreur(error.message);
      } else {
        const lignes = (data ?? []) as Ligne[];
        const miennes = lignes.filter((l) => l.benevole_id === uid);
        setTotalRade(lignes.reduce((s, l) => s + Number(l.kilos), 0));
        setNbBenevoles(new Set(lignes.map((l) => l.benevole_id)).size);
        setMesKilos(miennes.reduce((s, l) => s + Number(l.kilos), 0));
        setMesCollectes(miennes.length);

        // US7b : regroupement par semaine sur les 8 dernières semaines
        const maintenant = Date.now();
        const tranches: Semaine[] = Array.from({ length: NB_SEMAINES }, (_, i) => ({
          debut: new Date(maintenant - (NB_SEMAINES - i) * SEMAINE),
          total: 0,
          moi: 0,
        }));
        for (const l of lignes) {
          const index = NB_SEMAINES - 1 - Math.floor((maintenant - new Date(l.created_at).getTime()) / SEMAINE);
          if (index >= 0 && index < NB_SEMAINES) {
            tranches[index].total += Number(l.kilos);
            if (l.benevole_id === uid) tranches[index].moi += Number(l.kilos);
          }
        }
        setSemaines(tranches);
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

      {/* US7b - Évolution semaine par semaine */}
      {semaines.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-xl font-semibold">Évolution sur 8 semaines</h2>
          <div className="flex h-48 items-end gap-2 rounded-xl border p-3">
            {semaines.map((s) => {
              const max = Math.max(...semaines.map((x) => x.total), 1);
              return (
                <div key={s.debut.toISOString()} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                  <span className="text-xs text-gray-700">{s.total > 0 ? formatKg(s.total) : ""}</span>
                  <div className="flex w-full flex-col justify-end rounded-t bg-sky-200"
                    style={{ height: `${(s.total / max) * 100}%` }}>
                    {connecte && s.moi > 0 && (
                      <div className="w-full rounded-t bg-emerald-600" style={{ height: `${(s.moi / s.total) * 100}%` }} />
                    )}
                  </div>
                  <span className="text-xs text-gray-600">
                    {s.debut.toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}
                  </span>
                </div>
              );
            })}
          </div>
          <p className="flex flex-wrap gap-4 text-gray-700">
            <span>🟦 Toute la rade (kg)</span>
            {connecte && <span>🟩 Ma part</span>}
          </p>
        </section>
      )}

      {connecte && (
        <Link href="/declarer"
          className="rounded-lg bg-sky-800 px-4 py-3 text-center text-lg font-semibold text-white">
          Déclarer une nouvelle collecte
        </Link>
      )}
    </main>
  );
}
