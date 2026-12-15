"use client";

// US2 - Fiche d'un ramassage
// US3 - Inscription à un ramassage (« Je participe »)
import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { supabase } from "@/app/lib/supabase";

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

  // Nombre d'inscrits + inscription de l'utilisateur connecté
  const chargerInscriptions = useCallback(
    async (uid: string | null) => {
      const { count } = await supabase
        .from("inscriptions")
        .select("id", { count: "exact", head: true })
        .eq("ramassage_id", id);
      setInscrits(count ?? 0);
      if (uid) {
        const { data } = await supabase
          .from("inscriptions")
          .select("id")
          .eq("ramassage_id", id)
          .eq("benevole_id", uid)
          .maybeSingle();
        setInscrit(!!data);
      } else {
        setInscrit(false);
      }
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
      .insert({ benevole_id: userId, ramassage_id: Number(id) });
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

          {/* US3 - Inscription */}
          {!userId && (
            <Link href="/connexion"
              className="rounded-lg bg-sky-800 px-4 py-3 text-center font-semibold text-white">
              Connectez-vous pour participer
            </Link>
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
