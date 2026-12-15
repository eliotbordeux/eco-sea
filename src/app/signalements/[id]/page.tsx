"use client";

// US9 - Fiche d'un signalement et confirmation par les bénévoles
import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { supabase } from "@/app/lib/supabase";

type Signalement = {
  id: number;
  auteur_id: string | null;
  description: string | null;
  photo_url: string | null;
  created_at: string;
};

function FicheSignalement() {
  const { id } = useParams<{ id: string }>();
  const [signalement, setSignalement] = useState<Signalement | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [nbConfirmations, setNbConfirmations] = useState(0);
  const [confirme, setConfirme] = useState(false);
  const [enCours, setEnCours] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const chargerConfirmations = useCallback(
    async (uid: string | null) => {
      const { data } = await supabase
        .from("confirmations")
        .select("benevole_id")
        .eq("signalement_id", id);
      const lignes = data ?? [];
      setNbConfirmations(lignes.length);
      setConfirme(uid !== null && lignes.some((l) => l.benevole_id === uid));
    },
    [id]
  );

  useEffect(() => {
    supabase
      .from("signalements")
      .select("id, auteur_id, description, photo_url, created_at")
      .eq("id", id)
      .single()
      .then(({ data, error }) => {
        if (error) setErreur("Ce signalement est introuvable.");
        else setSignalement(data);
      });

    supabase.auth.getSession().then(({ data }) => {
      const uid = data.session?.user.id ?? null;
      setUserId(uid);
      chargerConfirmations(uid);
    });
  }, [id, chargerConfirmations]);

  async function confirmer() {
    if (!userId) return;
    setEnCours(true);
    setMessage(null);
    const { error } = await supabase
      .from("confirmations")
      .insert({ signalement_id: Number(id), benevole_id: userId });
    if (error) setMessage(`Erreur : ${error.message}`);
    await chargerConfirmations(userId);
    setEnCours(false);
  }

  async function retirer() {
    if (!userId) return;
    setEnCours(true);
    setMessage(null);
    const { error } = await supabase
      .from("confirmations")
      .delete()
      .eq("signalement_id", id)
      .eq("benevole_id", userId);
    if (error) setMessage(`Erreur : ${error.message}`);
    await chargerConfirmations(userId);
    setEnCours(false);
  }

  const estAuteur = signalement !== null && userId !== null && signalement.auteur_id === userId;

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-4 p-4">
      <Link href="/" className="text-lg font-semibold text-sky-800">
        ← Retour à la carte
      </Link>

      {erreur && <p className="text-red-600">{erreur}</p>}
      {!erreur && !signalement && <p>Chargement…</p>}

      {signalement && (
        <article className="flex flex-col gap-3 rounded-xl border border-orange-200 p-5 text-lg">
          <h1 className="text-2xl font-bold text-orange-700">⚠️ Zone polluée signalée</h1>
          <p>
            <span className="font-semibold">📅 Signalée le : </span>
            {new Date(signalement.created_at).toLocaleDateString("fr-FR", { dateStyle: "full" })}
          </p>
          {signalement.description && <p>{signalement.description}</p>}
          {signalement.photo_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={signalement.photo_url} alt="Photo du signalement" className="w-full rounded-lg" />
          )}
          <p>
            <span className="font-semibold">👀 Confirmé par : </span>
            {nbConfirmations} bénévole(s)
          </p>

          {!userId && (
            <Link href="/connexion"
              className="rounded-lg bg-sky-800 px-4 py-3 text-center font-semibold text-white">
              Connectez-vous pour confirmer ce signalement
            </Link>
          )}
          {estAuteur && (
            <p className="rounded-lg bg-gray-100 p-3">Vous êtes l&apos;auteur de ce signalement.</p>
          )}
          {userId && !estAuteur && !confirme && (
            <button type="button" onClick={confirmer} disabled={enCours}
              className="rounded-lg bg-orange-600 px-4 py-3 text-xl font-semibold text-white disabled:opacity-50">
              {enCours ? "Envoi…" : "✋ Je confirme, la zone est toujours polluée"}
            </button>
          )}
          {userId && !estAuteur && confirme && (
            <div className="flex flex-col gap-2">
              <p className="rounded-lg bg-orange-50 p-3 font-semibold text-orange-800">
                ✅ Vous avez confirmé ce signalement
              </p>
              <button type="button" onClick={retirer} disabled={enCours}
                className="rounded-lg border-2 border-gray-300 px-4 py-2 disabled:opacity-50">
                Retirer ma confirmation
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
      <FicheSignalement />
    </Suspense>
  );
}
