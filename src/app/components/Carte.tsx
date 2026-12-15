"use client";

// US1 - Carte des ramassages (Leaflet + OpenStreetMap)
// US5 - Affichage des zones polluées signalées
// US9 - Lien vers la fiche de confirmation d'un signalement
// Leaflet est utilisé directement (sans react-leaflet) : la carte est recréée
// proprement à chaque affichage, ce qui évite les erreurs lors du retour sur la page.
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

export type Ramassage = {
  id: number;
  titre: string;
  date_debut: string;
  lieu: string;
  latitude: number;
  longitude: number;
};

export type Signalement = {
  id: number;
  description: string | null;
  photo_url: string | null;
  latitude: number;
  longitude: number;
  created_at: string;
};

// Centre de la rade de Brest
const CENTRE_RADE: L.LatLngExpression = [48.36, -4.47];

function texte(balise: string, contenu: string, classe = "") {
  const el = document.createElement(balise);
  el.textContent = contenu;
  if (classe) el.className = classe;
  return el;
}

export default function Carte({
  ramassages,
  signalements = [],
}: {
  ramassages: Ramassage[];
  signalements?: Signalement[];
}) {
  const conteneur = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!conteneur.current) return;

    const carte = L.map(conteneur.current).setView(CENTRE_RADE, 12);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(carte);

    // Zones polluées signalées (orange)
    for (const s of signalements) {
      const bulle = document.createElement("div");
      bulle.append(texte("p", "⚠️ Zone polluée signalée", "text-base font-bold"));
      bulle.append(texte("p", `Le ${new Date(s.created_at).toLocaleDateString("fr-FR")}`));
      if (s.description) bulle.append(texte("p", s.description));
      if (s.photo_url) {
        const img = document.createElement("img");
        img.src = s.photo_url;
        img.alt = "Photo du signalement";
        img.className = "mt-2 max-h-40 rounded";
        bulle.append(img);
      }
      // US9 - lien vers la fiche du signalement pour le confirmer
      const lienSignalement = texte(
        "a",
        "Voir et confirmer",
        "mt-2 inline-block rounded-lg bg-orange-600 px-4 py-2 font-semibold !text-white"
      ) as HTMLAnchorElement;
      lienSignalement.href = `/signalements/${s.id}`;
      lienSignalement.addEventListener("click", (e) => {
        e.preventDefault();
        router.push(`/signalements/${s.id}`);
      });
      bulle.append(lienSignalement);
      L.circleMarker([s.latitude, s.longitude], {
        radius: 11,
        color: "#9A3412",
        fillColor: "#F97316",
        fillOpacity: 0.85,
      })
        .bindPopup(bulle)
        .addTo(carte);
    }

    // Ramassages (vert)
    for (const r of ramassages) {
      const bulle = document.createElement("div");
      bulle.append(texte("p", r.titre, "text-base font-bold"));
      bulle.append(
        texte(
          "p",
          new Date(r.date_debut).toLocaleString("fr-FR", { dateStyle: "full", timeStyle: "short" })
        )
      );
      bulle.append(texte("p", r.lieu));
      const lien = texte(
        "a",
        "Voir la fiche",
        "mt-2 inline-block rounded-lg bg-sky-800 px-4 py-2 font-semibold !text-white"
      ) as HTMLAnchorElement;
      lien.href = `/ramassages/${r.id}`;
      lien.addEventListener("click", (e) => {
        e.preventDefault();
        router.push(`/ramassages/${r.id}`);
      });
      bulle.append(lien);

      L.circleMarker([r.latitude, r.longitude], {
        radius: 14,
        color: "#0B5C7A",
        fillColor: "#2E8B57",
        fillOpacity: 0.85,
      })
        .bindPopup(bulle)
        .addTo(carte);
    }

    // Nettoyage : la carte est détruite quand la page est masquée ou quittée
    return () => {
      carte.remove();
    };
  }, [ramassages, signalements, router]);

  return <div ref={conteneur} className="z-0 h-[60vh] w-full rounded-xl" />;
}
