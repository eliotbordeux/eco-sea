"use client";

// US10 - Météo des déchets : zones les plus polluées et types de déchets rencontrés
import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/app/lib/supabase";
import type { PointChaleur } from "../components/CarteChaleur";

const CarteChaleur = dynamic(() => import("../components/CarteChaleur"), {
  ssr: false,
  loading: () => <p className="p-4 text-center">Chargement de la carte…</p>,
});

type Signalement = { latitude: number; longitude: number; created_at: string };
type Ramassage = { id: number; lieu: string; latitude: number; longitude: number };
type Declaration = {
  kilos: number | string;
  types_dechets: string[];
  ramassage_id: number | null;
  created_at: string;
};

const JOUR = 24 * 60 * 60 * 1000;
const formatKg = (n: number) => n.toLocaleString("fr-FR", { maximumFractionDigits: 1 });

export default function MeteoDesDechets() {
  const [signalements, setSignalements] = useState<Signalement[]>([]);
  const [ramassages, setRamassages] = useState<Ramassage[]>([]);
  const [declarations, setDeclarations] = useState<Declaration[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);
  // Heure de référence, fixée au chargement des données (pas pendant le rendu)
  const [maintenant, setMaintenant] = useState(0);

  useEffect(() => {
    (async () => {
      const [s, r, d] = await Promise.all([
        supabase.from("signalements").select("latitude, longitude, created_at"),
        supabase.from("ramassages").select("id, lieu, latitude, longitude"),
        supabase.from("declarations").select("kilos, types_dechets, ramassage_id, created_at"),
      ]);
      const probleme = s.error ?? r.error ?? d.error;
      if (probleme) setErreur(probleme.message);
      setSignalements(s.data ?? []);
      setRamassages(r.data ?? []);
      setDeclarations((d.data ?? []) as Declaration[]);
      setMaintenant(Date.now());
      setChargement(false);
    })();
  }, []);

  const stats = useMemo(() => {
    const age = (date: string) => maintenant - new Date(date).getTime();

    // Tendance : signalements des 7 derniers jours comparés aux 7 jours précédents
    const cetteSemaine = signalements.filter((s) => age(s.created_at) <= 7 * JOUR).length;
    const semainePrecedente = signalements.filter(
      (s) => age(s.created_at) > 7 * JOUR && age(s.created_at) <= 14 * JOUR
    ).length;

    // Types de déchets : nombre de collectes où chaque type a été rencontré
    const compteTypes = new Map<string, number>();
    for (const d of declarations)
      for (const t of d.types_dechets ?? []) compteTypes.set(t, (compteTypes.get(t) ?? 0) + 1);
    const types = [...compteTypes.entries()].sort((a, b) => b[1] - a[1]);

    // Lieux : kilos ramassés par lieu de ramassage
    const parId = new Map(ramassages.map((r) => [r.id, r]));
    const kilosParLieu = new Map<string, number>();
    for (const d of declarations) {
      const r = d.ramassage_id ? parId.get(d.ramassage_id) : undefined;
      if (r) kilosParLieu.set(r.lieu, (kilosParLieu.get(r.lieu) ?? 0) + Number(d.kilos));
    }
    const lieux = [...kilosParLieu.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);

    // Points de la carte de chaleur : signalements (poids 1) + kilos ramassés sur place
    const points: PointChaleur[] = [
      ...signalements.map((s) => ({ latitude: s.latitude, longitude: s.longitude, poids: 1 })),
      ...declarations.flatMap((d) => {
        const r = d.ramassage_id ? parId.get(d.ramassage_id) : undefined;
        return r
          ? [{ latitude: r.latitude, longitude: r.longitude, poids: Math.min(Number(d.kilos) / 5, 3) }]
          : [];
      }),
    ];

    const totalKilos = declarations.reduce((s, d) => s + Number(d.kilos), 0);
    return { cetteSemaine, semainePrecedente, types, lieux, points, totalKilos };
  }, [signalements, ramassages, declarations, maintenant]);

  if (chargement) return <p className="p-4">Chargement…</p>;

  const hausse = stats.cetteSemaine > stats.semainePrecedente;
  const baisse = stats.cetteSemaine < stats.semainePrecedente;
  const maxType = stats.types[0]?.[1] ?? 1;

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-5 p-4">
      <h1 className="text-2xl font-bold text-sky-800">Météo des déchets de la rade</h1>
      {erreur && <p className="text-red-600">Erreur : {erreur}</p>}

      {/* Bulletin du jour */}
      <section className={`rounded-xl p-5 text-center ${hausse ? "bg-orange-50" : "bg-emerald-50"}`}>
        <p className="text-5xl">{hausse ? "🌧️" : baisse ? "🌤️" : "⛅"}</p>
        <p className="mt-2 text-xl font-bold">
          {hausse ? "Pollution en hausse cette semaine" : baisse ? "Éclaircies sur la rade" : "Situation stable"}
        </p>
        <p className="text-gray-700">
          {stats.cetteSemaine} signalement(s) ces 7 derniers jours, contre {stats.semainePrecedente} la
          semaine précédente.
        </p>
      </section>

      {/* Carte de chaleur */}
      <section className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold">Zones les plus touchées</h2>
        <CarteChaleur points={stats.points} />
        <p className="text-gray-600">
          Plus une zone est rouge, plus elle cumule de signalements et de déchets ramassés.
        </p>
      </section>

      {/* Types de déchets */}
      <section className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold">Déchets les plus rencontrés</h2>
        {stats.types.length === 0 && <p className="text-gray-600">Aucune collecte déclarée pour l&apos;instant.</p>}
        {stats.types.map(([type, nombre]) => (
          <div key={type} className="flex items-center gap-3 text-lg">
            <span className="w-40 shrink-0">{type}</span>
            <div className="h-6 flex-1 rounded bg-gray-100">
              <div className="h-6 rounded bg-sky-700" style={{ width: `${(nombre / maxType) * 100}%` }} />
            </div>
            <span className="w-24 shrink-0 text-right text-gray-700">{nombre} collecte(s)</span>
          </div>
        ))}
      </section>

      {/* Lieux */}
      <section className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold">Lieux où l&apos;on a le plus ramassé</h2>
        <ol className="flex flex-col gap-1 text-lg">
          {stats.lieux.map(([lieu, kilos], i) => (
            <li key={lieu} className="flex justify-between rounded-lg bg-sky-50 px-4 py-2">
              <span>{i + 1}. {lieu}</span>
              <span className="font-semibold">{formatKg(kilos)} kg</span>
            </li>
          ))}
        </ol>
        <p className="text-gray-600">Total déclaré sur la rade : {formatKg(stats.totalKilos)} kg.</p>
      </section>
    </main>
  );
}
