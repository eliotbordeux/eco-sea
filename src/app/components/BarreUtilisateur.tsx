"use client";

// Barre du haut : utilisateur connecté + menu de navigation (US0, puis sprint 3)
import type { User } from "@supabase/supabase-js";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/app/lib/supabase";

export default function BarreUtilisateur() {
  const [utilisateur, setUtilisateur] = useState<User | null>(null);
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUtilisateur(data.session?.user ?? null));
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_evenement, session) =>
      setUtilisateur(session?.user ?? null)
    );
    return () => subscription.unsubscribe();
  }, []);

  // Rôle de l'utilisateur (pour afficher « Créer un ramassage » aux organisateurs)
  useEffect(() => {
    if (!utilisateur) {
      setRole(null);
      return;
    }
    supabase
      .from("profils")
      .select("role")
      .eq("id", utilisateur.id)
      .single()
      .then(({ data }) => setRole(data?.role ?? null));
  }, [utilisateur]);

  const bouton = "rounded-lg bg-white px-4 py-2 font-semibold text-sky-800";
  const lien = "rounded-lg bg-white px-3 py-2 font-semibold text-sky-800 shadow-sm";

  return (
    <header>
      <nav className="flex items-center justify-between gap-2 bg-sky-800 px-4 py-3 text-white">
        <Link href="/" className="text-xl font-bold">
          Eco-Sea
        </Link>
        {utilisateur ? (
          <div className="flex items-center gap-2">
            <span className="hidden text-sm sm:inline">{utilisateur.email}</span>
            <button type="button" className={bouton} onClick={() => supabase.auth.signOut()}>
              Se déconnecter
            </button>
          </div>
        ) : (
          <Link href="/connexion" className={bouton}>
            Se connecter
          </Link>
        )}
      </nav>

      <div className="flex flex-wrap gap-2 bg-sky-100 px-4 py-2">
        <Link href="/" className={lien}>🗺️ Carte</Link>
        <Link href="/impact" className={lien}>📊 Impact</Link>
        <Link href="/meteo" className={lien}>🌡️ Météo des déchets</Link>
        <Link href="/decouvrir" className={lien}>ℹ️ Découvrir</Link>
        {utilisateur && <Link href="/declarer" className={lien}>♻️ Déclarer</Link>}
        {role === "organisateur" && (
          <Link href="/ramassages/nouveau" className={lien}>➕ Créer un ramassage</Link>
        )}
      </div>
    </header>
  );
}
