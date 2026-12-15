"use client";

// US0 - Création de compte et connexion (Supabase Auth)
// US15 - Consentement à la politique de confidentialité lors de l'inscription
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { supabase } from "@/app/lib/supabase";

function traduire(message: string) {
  if (message.includes("Invalid login credentials")) return "E-mail ou mot de passe incorrect.";
  if (message.includes("already registered")) return "Un compte existe déjà avec cet e-mail.";
  if (message.includes("at least 6 characters"))
    return "Le mot de passe doit contenir au moins 6 caractères.";
  return message;
}

export default function Connexion() {
  const router = useRouter();
  const [mode, setMode] = useState<"connexion" | "inscription">("connexion");
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);

  async function valider(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setEnCours(true);
    setMessage(null);

    const { error } =
      mode === "inscription"
        ? await supabase.auth.signUp({ email, password: motDePasse, options: { data: { nom } } })
        : await supabase.auth.signInWithPassword({ email, password: motDePasse });

    setEnCours(false);
    if (error) setMessage(traduire(error.message));
    else router.push("/");
  }

  const champ = "w-full rounded-lg border px-4 py-3 text-lg";

  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <h1 className="text-2xl font-bold text-sky-800">
        {mode === "connexion" ? "Se connecter" : "Créer un compte"}
      </h1>

      <form onSubmit={valider} className="flex flex-col gap-3">
        {mode === "inscription" && (
          <input className={champ} placeholder="Votre prénom" value={nom}
            onChange={(e) => setNom(e.target.value)} required />
        )}
        <input className={champ} type="email" placeholder="E-mail" value={email}
          onChange={(e) => setEmail(e.target.value)} required />
        <input className={champ} type="password" placeholder="Mot de passe (6 caractères min.)"
          value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} required minLength={6} />

        {mode === "inscription" && (
          <label className="flex items-start gap-3 text-lg">
            <input type="checkbox" className="mt-1 h-6 w-6" required />
            <span>
              J&apos;accepte la{" "}
              <Link href="/confidentialite" className="text-sky-800 underline">
                politique de confidentialité
              </Link>{" "}
              d&apos;Eco-Sea.
            </span>
          </label>
        )}

        {message && <p className="text-red-600">{message}</p>}

        <button type="submit" disabled={enCours}
          className="rounded-lg bg-sky-800 px-4 py-3 text-lg font-semibold text-white disabled:opacity-50">
          {enCours ? "Patientez…" : mode === "connexion" ? "Se connecter" : "Créer mon compte"}
        </button>
      </form>

      <button type="button" className="text-lg text-sky-800 underline"
        onClick={() => { setMode(mode === "connexion" ? "inscription" : "connexion"); setMessage(null); }}>
        {mode === "connexion" ? "Pas encore de compte ? Créer un compte" : "Déjà un compte ? Se connecter"}
      </button>
    </main>
  );
}
