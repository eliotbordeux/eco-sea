"use client";

// US1 - Carte des ramassages (Leaflet + OpenStreetMap)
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

// Centre de la rade de Brest
const CENTRE_RADE: L.LatLngExpression = [48.36, -4.47];

export default function Carte({ ramassages }: { ramassages: Ramassage[] }) {
  const conteneur = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!conteneur.current) return;

    const carte = L.map(conteneur.current).setView(CENTRE_RADE, 12);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(carte);

    for (const r of ramassages) {
      // Contenu de la bulle construit en texte (pas de HTML injecté depuis la base)
      const bulle = document.createElement("div");
      const titre = document.createElement("p");
      titre.className = "text-base font-bold";
      titre.textContent = r.titre;
      const date = document.createElement("p");
      date.textContent = new Date(r.date_debut).toLocaleString("fr-FR", {
        dateStyle: "full",
        timeStyle: "short",
      });
      const lieu = document.createElement("p");
      lieu.textContent = r.lieu;
      const lien = document.createElement("a");
      lien.href = `/ramassages/${r.id}`;
      lien.textContent = "Voir la fiche";
      lien.className = "mt-2 inline-block rounded-lg bg-sky-800 px-4 py-2 font-semibold !text-white";
      lien.addEventListener("click", (e) => {
        e.preventDefault();
        router.push(`/ramassages/${r.id}`);
      });
      bulle.append(titre, date, lieu, lien);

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
  }, [ramassages, router]);

  return <div ref={conteneur} className="z-0 h-[60vh] w-full rounded-xl" />;
}