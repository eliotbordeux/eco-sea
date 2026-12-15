"use client";

// US16 - Page de présentation d'Eco-Sea
// US14 (version simplifiée) - Installer Eco-Sea sur l'écran d'accueil du téléphone
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/app/lib/supabase";

// Événement proposé par Chrome / Edge sur Android pour installer le site comme une application
type EvenementInstallation = Event & { prompt: () => Promise<void> };

const formatKg = (n: number) => n.toLocaleString("fr-FR", { maximumFractionDigits: 0 });

export default function Decouvrir() {
  const [totalKilos, setTotalKilos] = useState<number | null>(null);
  const [aVenir, setAVenir] = useState<number | null>(null);
  const [nbSignalements, setNbSignalements] = useState<number | null>(null);
  const [installation, setInstallation] = useState<EvenementInstallation | null>(null);
  const [installee, setInstallee] = useState(false);

  useEffect(() => {
    (async () => {
      const [d, r, s] = await Promise.all([
        supabase.from("declarations").select("kilos"),
        supabase
          .from("ramassages")
          .select("id", { count: "exact", head: true })
          .gte("date_debut", new Date().toISOString()),
        supabase.from("signalements").select("id", { count: "exact", head: true }),
      ]);
      setTotalKilos((d.data ?? []).reduce((somme, l) => somme + Number(l.kilos), 0));
      setAVenir(r.count ?? 0);
      setNbSignalements(s.count ?? 0);
    })();

    const proposer = (e: Event) => {
      e.preventDefault();
      setInstallation(e as EvenementInstallation);
    };
    const installe = () => setInstallee(true);
    window.addEventListener("beforeinstallprompt", proposer);
    window.addEventListener("appinstalled", installe);
    return () => {
      window.removeEventListener("beforeinstallprompt", proposer);
      window.removeEventListener("appinstalled", installe);
    };
  }, []);

  async function installer() {
    if (!installation) return;
    await installation.prompt();
    setInstallation(null);
  }

  const chiffre = "rounded-xl bg-sky-50 p-4 text-center";

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 p-4 text-lg">
      <section className="flex flex-col gap-3 text-center">
        <h1 className="text-3xl font-bold text-sky-800">Eco-Sea</h1>
        <p className="text-xl italic">Agir aujourd&apos;hui, préserver demain</p>
        <p>
          Et si chaque balade sur le littoral devenait une occasion d&apos;agir pour la rade de
          Brest ? Eco-Sea réunit les bénévoles, les organisateurs et l&apos;association pour
          ramasser, signaler et mesurer ensemble.
        </p>
      </section>

      <section className="grid grid-cols-3 gap-3">
        <div className={chiffre}>
          <p className="text-3xl font-bold text-emerald-700">{totalKilos === null ? "…" : formatKg(totalKilos)}</p>
          <p className="text-sm">kg retirés de la rade</p>
        </div>
        <div className={chiffre}>
          <p className="text-3xl font-bold text-sky-800">{aVenir ?? "…"}</p>
          <p className="text-sm">ramassages à venir</p>
        </div>
        <div className={chiffre}>
          <p className="text-3xl font-bold text-orange-600">{nbSignalements ?? "…"}</p>
          <p className="text-sm">zones signalées</p>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Comment ça marche ?</h2>
        <ol className="flex flex-col gap-2">
          <li className="rounded-lg border p-3">🗺️ <strong>Je trouve</strong> un ramassage près de chez moi sur la carte, et je m&apos;inscris.</li>
          <li className="rounded-lg border p-3">⚠️ <strong>Je signale</strong> une zone polluée avec une photo, même pendant une simple promenade.</li>
          <li className="rounded-lg border p-3">📊 <strong>Je déclare</strong> mes déchets ramassés et je vois mon impact, et celui de toute la communauté.</li>
        </ol>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Link href="/" className="flex-1 rounded-lg bg-sky-800 px-4 py-3 text-center font-semibold text-white">
            Voir la carte
          </Link>
          <Link href="/connexion" className="flex-1 rounded-lg border-2 border-sky-800 px-4 py-3 text-center font-semibold text-sky-800">
            Créer mon compte
          </Link>
        </div>
      </section>

      <section className="flex flex-col gap-3 rounded-xl bg-emerald-50 p-4">
        <h2 className="text-xl font-semibold">📱 Eco-Sea sur votre téléphone</h2>
        {installee ? (
          <p className="font-semibold text-emerald-800">✅ Eco-Sea est installé sur votre téléphone.</p>
        ) : installation ? (
          <button type="button" onClick={installer}
            className="rounded-lg bg-emerald-700 px-4 py-3 text-xl font-semibold text-white">
            Installer l&apos;application
          </button>
        ) : (
          <ul className="flex flex-col gap-1">
            <li><strong>Android :</strong> menu ⋮ du navigateur, puis « Ajouter à l&apos;écran d&apos;accueil » ou « Installer l&apos;application ».</li>
            <li><strong>iPhone :</strong> bouton Partager de Safari, puis « Sur l&apos;écran d&apos;accueil ».</li>
          </ul>
        )}
        <p className="text-gray-700">
          Eco-Sea s&apos;ouvre alors comme une application, avec son icône, sans passer par un store.
        </p>
      </section>
    </main>
  );
}
