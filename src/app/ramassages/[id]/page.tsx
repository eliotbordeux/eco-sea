"use client";

// US2 - Fiche d'un ramassage
import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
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

    supabase
      .from("inscriptions")
      .select("id", { count: "exact", head: true })
      .eq("ramassage_id", id)
      .then(({ count }) => setInscrits(count ?? 0));
  }, [id]);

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
          {/* US3 (inscription) : le bouton « Je participe » viendra ici */}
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
