"use client";

// US2 - Fiche d'un ramassage
// US3 - Inscription à un ramassage (« Je participe »)
// US8 - Indiquer le matériel apporté
import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { supabase } from "@/app/lib/supabase";

const MATERIEL = ["Gants", "Sacs", "Pince", "Seau", "Gilet jaune"];

type Inscription = { benevole_id: string; materiel: string[] | null };

type Fiche = {
  id: number;
  titre: string;
  description: string | null;
  date_debut: string;
  lieu: string;
};

function FicheRamassage() {
  const { id } = useParams<{ id: string }>();
  const [fiche, setFiche] = useState<Fiche | null>(null);
  const [inscrits, setInscrits] = useState(0);
  const [erreur, setErreur] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [inscrit, setInscrit] = useState(false);
  const [enCours, setEnCours] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [materielChoisi, setMaterielChoisi] = useState<string[]>([]);
  const [monMateriel, setMonMateriel] = useState<string[]>([]);
  const [materielPrevu, setMaterielPrevu] = useState<[string, number][]>([]);

  // Inscrits, inscription de l'utilisateur connecté et matériel prévu (US8)
  const chargerInscriptions = useCallback(
    async (uid: string | null) => {
      const { data } = await supabase
        .from("inscriptions")
        .select("benevole_id, materiel")
        .eq("ramassage_id", id);
      const lignes = (data ?? []) as Inscription[];
      setInscrits(lignes.length);
      const mienne = uid ? lignes.find((l) => l.benevole_id === uid) : undefined;
      setInscrit(!!mienne);
      setMonMateriel(mienne?.materiel ?? []);
      const compte = new Map<string, number>();
      for (const l of lignes)
        for (const m of l.materiel ?? []) compte.set(m, (compte.get(m) ?? 0) + 1);
      setMaterielPrevu([...compte.entries()].sort((a, b) => b[1] - a[1]));
    },
    [id]
  );

  useEffect(() => {
    supabase
      .from("ramassages")
      .select("id, titre, description, date_debut, lieu")
      .eq("id", id)
      .single()
      .then(({ data, error }) => {
        if (error) setErreur("Ce ramassage est introuvable.");
        else setFiche(data);
      });

    supabase.auth.getSession().then(({ data }) => {
      const uid = data.session?.user.id ?? null;
      setUserId(uid);
      chargerInscriptions(uid);
    });
  }, [id, chargerInscriptions]);

  async function participer() {
    if (!userId) return;
    setEnCours(true);
    setMessage(null);
    const { error } = await supabase
      .from("inscriptions")
      .insert({ benevole_id: userId, ramassage_id: Number(id), materiel: materielChoisi });
    if (error) setMessage(`Erreur : ${error.message}`);
    await chargerInscriptions(userId);
    setEnCours(false);
  }

  async function annuler() {
    if (!userId) return;
    setEnCours(true);
    setMessage(null);
    const { error } = await supabase
      .from("inscriptions")
      .delete()
      .eq("ramassage_id", id)
      .eq("benevole_id", userId);
    if (error) setMessage(`Erreur : ${error.message}`);
    await chargerInscriptions(userId);
    setEnCours(false);
  }

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-4 p-4">
      <Link href="/" className="text-lg font-semibold text-sky-800">
        ← Retour à la carte
      </Link>

      {erreur && <p className="text-red-600">{erreur}</p>}
      {!erreur && !fiche && <p>Chargement…</p>}

      {fiche && (
        <article className="flex flex-col gap-3 rounded-xl border p-5 text-lg">
          <h1 className="text-2xl font-bold text-sky-800">{fiche.titre}</h1>
          <p>
            <span className="font-semibold">📅 Quand : </span>
            {new Date(fiche.date_debut).toLocaleString("fr-FR", {
              dateStyle: "full",
              timeStyle: "short",
            })}
          </p>
          <p>
            <span className="font-semibold">📍 Où : </span>
            {fiche.lieu}
          </p>
          {fiche.description && <p>{fiche.description}</p>}
          <p>
            <span className="font-semibold">👥 Participants inscrits : </span>
            {inscrits}
          </p>
          {materielPrevu.length > 0 && (
            <p>
              <span className="font-semibold">🧤 Matériel prévu : </span>
              {materielPrevu.map(([m, n]) => `${m} ×${n}`).join(", ")}
            </p>
          )}

          {/* US3 - Inscription */}
          {!userId && (
            <Link href="/connexion"
              className="rounded-lg bg-sky-800 px-4 py-3 text-center font-semibold text-white">
              Connectez-vous pour participer
            </Link>
          )}
          {userId && !inscrit && (
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1 font-semibold">Ce que j&apos;apporte (facultatif) :</legend>
              <div className="flex flex-wrap gap-2">
                {MATERIEL.map((m) => {
                  const choisi = materielChoisi.includes(m);
                  return (
                    <button key={m} type="button"
                      onClick={() =>
                        setMaterielChoisi((actuel) =>
                          actuel.includes(m) ? actuel.filter((x) => x !== m) : [...actuel, m]
                        )
                      }
                      className={`rounded-full border-2 px-4 py-2 ${
                        choisi ? "border-emerald-700 bg-emerald-700 text-white" : "border-gray-300 bg-white"
                      }`}>
                      {choisi ? "✓ " : ""}{m}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}
          {userId && !inscrit && (
            <button type="button" onClick={participer} disabled={enCours}
              className="rounded-lg bg-emerald-700 px-4 py-3 text-xl font-semibold text-white disabled:opacity-50">
              {enCours ? "Inscription…" : "🙋 Je participe"}
            </button>
          )}
          {userId && inscrit && (
            <div className="flex flex-col gap-2">
              <p className="rounded-lg bg-emerald-50 p-3 font-semibold text-emerald-800">
                ✅ Vous participez à ce ramassage
                {monMateriel.length > 0 && (
                  <span className="block font-normal">Vous apportez : {monMateriel.join(", ")}</span>
                )}
              </p>
              <button type="button" onClick={annuler} disabled={enCours}
                className="rounded-lg border-2 border-gray-300 px-4 py-2 disabled:opacity-50">
                Annuler ma participation
              </button>
            </div>
          )}
          {message && <p className="text-red-600">{message}</p>}
        </article>
      )}
    </main>
  );
}

// Next.js 16 (Cache Components) : useParams doit être rendu dans un <Suspense>
export default function Page() {
  return (
    <Suspense fallback={<p className="p-4">Chargement…</p>}>
      <FicheRamassage />
    </Suspense>
  );
}
