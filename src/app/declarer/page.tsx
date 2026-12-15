"use client";

// US6 - Déclarer les déchets ramassés (kilos et types)
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/app/lib/supabase";

const TYPES = [
  "Plastique",
  "Mégots",
  "Verre",
  "Métal",
  "Filets et cordages",
  "Papier et carton",
  "Autre",
];

type RamassageCourt = { id: number; titre: string; date_debut: string };

export default function Declarer() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null | undefined>(undefined);
  const [ramassages, setRamassages] = useState<RamassageCourt[]>([]);
  const [kilos, setKilos] = useState("");
  const [types, setTypes] = useState<string[]>([]);
  const [ramassageId, setRamassageId] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUserId(data.session?.user.id ?? null));
    supabase
      .from("ramassages")
      .select("id, titre, date_debut")
      .order("date_debut", { ascending: false })
      .limit(30)
      .then(({ data }) => setRamassages(data ?? []));
  }, []);

  function basculerType(type: string) {
    setTypes((actuels) =>
      actuels.includes(type) ? actuels.filter((t) => t !== type) : [...actuels, type]
    );
  }

  async function declarer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const poids = Number(kilos.replace(",", "."));
    if (!poids || poids <= 0) {
      setMessage("Indiquez un poids supérieur à 0 kg.");
      return;
    }
    if (types.length === 0) {
      setMessage("Choisissez au moins un type de déchet.");
      return;
    }
    setEnCours(true);
    setMessage(null);
    const { error } = await supabase.from("declarations").insert({
      benevole_id: userId,
      ramassage_id: ramassageId ? Number(ramassageId) : null,
      kilos: poids,
      types_dechets: types,
    });
    setEnCours(false);
    if (error) setMessage(`Erreur : ${error.message}`);
    else router.push("/impact");
  }

  if (userId === undefined) return <p className="p-4">Chargement…</p>;

  if (userId === null)
    return (
      <main className="mx-auto max-w-md p-4 text-lg">
        <p>Connectez-vous pour déclarer vos déchets ramassés.</p>
        <Link href="/connexion" className="font-semibold text-sky-800 underline">
          Se connecter
        </Link>
      </main>
    );

  const champ = "w-full rounded-lg border px-4 py-3 text-lg";

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-4 p-4">
      <h1 className="text-2xl font-bold text-sky-800">Déclarer mes déchets ramassés</h1>
      <form onSubmit={declarer} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-lg font-semibold">
          Poids ramassé (en kilos)
          <input className={champ} inputMode="decimal" placeholder="ex. : 2,5" value={kilos}
            onChange={(e) => setKilos(e.target.value)} required />
        </label>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-lg font-semibold">Types de déchets</legend>
          <div className="flex flex-wrap gap-2">
            {TYPES.map((type) => {
              const choisi = types.includes(type);
              return (
                <button key={type} type="button" onClick={() => basculerType(type)}
                  className={`rounded-full border-2 px-4 py-2 text-lg ${
                    choisi ? "border-sky-800 bg-sky-800 text-white" : "border-gray-300 bg-white"
                  }`}>
                  {choisi ? "✓ " : ""}{type}
                </button>
              );
            })}
          </div>
        </fieldset>

        <label className="flex flex-col gap-1 text-lg font-semibold">
          Lors de quel ramassage ?
          <select className={champ} value={ramassageId} onChange={(e) => setRamassageId(e.target.value)}>
            <option value="">Collecte individuelle (promenade…)</option>
            {ramassages.map((r) => (
              <option key={r.id} value={r.id}>
                {r.titre} – {new Date(r.date_debut).toLocaleDateString("fr-FR")}
              </option>
            ))}
          </select>
        </label>

        {message && <p className="text-red-600">{message}</p>}

        <button type="submit" disabled={enCours}
          className="rounded-lg bg-sky-800 px-4 py-3 text-lg font-semibold text-white disabled:opacity-50">
          {enCours ? "Enregistrement…" : "Enregistrer ma collecte"}
        </button>
      </form>
    </main>
  );
}
