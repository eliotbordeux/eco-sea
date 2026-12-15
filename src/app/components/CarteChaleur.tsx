"use client";

// US10 - Carte de chaleur de la pollution (signalements + kilos ramassés)
// Effet « chaleur » obtenu en superposant des cercles semi-transparents :
// plus une zone cumule de signalements et de kilos, plus elle apparaît rouge.
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useRef } from "react";

export type PointChaleur = { latitude: number; longitude: number; poids: number };

const COUCHES: [number, number][] = [
  [1400, 0.1],
  [850, 0.15],
  [400, 0.25],
];

export default function CarteChaleur({ points }: { points: PointChaleur[] }) {
  const conteneur = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!conteneur.current) return;
    const carte = L.map(conteneur.current).setView([48.33, -4.45], 11);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(carte);

    for (const p of points) {
      const facteur = Math.sqrt(Math.max(p.poids, 0.5));
      for (const [rayon, opacite] of COUCHES) {
        L.circle([p.latitude, p.longitude], {
          radius: rayon * facteur,
          stroke: false,
          fillColor: "#DC2626",
          fillOpacity: opacite,
          interactive: false,
        }).addTo(carte);
      }
    }

    if (points.length > 0) {
      carte.fitBounds(
        L.latLngBounds(points.map((p) => [p.latitude, p.longitude] as [number, number])).pad(0.15)
      );
    }

    return () => {
      carte.remove();
    };
  }, [points]);

  return <div ref={conteneur} className="z-0 h-[55vh] w-full rounded-xl" />;
}
