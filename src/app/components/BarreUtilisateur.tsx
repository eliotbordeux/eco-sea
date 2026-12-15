"use client";

// US0 - Barre du haut : utilisateur connecté, connexion / déconnexion
import type { User } from "@supabase/supabase-js";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/app/lib/supabase";

export default function BarreUtilisateur() {
  const [utilisateur, setUtilisateur] = useState<User | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUtilisateur(data.session?.user ?? null));
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_evenement, session) =>
      setUtilisateur(session?.user ?? null)
    );
    return () => subscription.unsubscribe();
  }, []);

  const bouton = "rounded-lg bg-white px-4 py-2 font-semibold text-sky-800";

  return (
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
  );
}
