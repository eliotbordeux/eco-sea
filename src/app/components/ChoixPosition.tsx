"use client";

// US4 - Petite carte pour choisir le lieu d'un ramassage d'un simple toucher
// Leaflet utilisé directement (même raison que Carte.tsx).
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useRef } from "react";

export type Position = { lat: number; lng: number };

const STYLE_POINT: L.CircleMarkerOptions = {
  radius: 14,
  color: "#0B5C7A",
  fillColor: "#2E8B57",
  fillOpacity: 0.85,
};

export default function ChoixPosition({
  position,
  onChoix,
}: {
  position: Position | null;
  onChoix: (p: Position) => void;
}) {
  const conteneur = useRef<HTMLDivElement>(null);
  const carteRef = useRef<L.Map | null>(null);
  const pointRef = useRef<L.CircleMarker | null>(null);
  const onChoixRef = useRef(onChoix);

  useEffect(() => {
    onChoixRef.current = onChoix;
  }, [onChoix]);

  // Création de la carte (et destruction quand la page est quittée)
  useEffect(() => {
    if (!conteneur.current) return;
    const carte = L.map(conteneur.current).setView([48.36, -4.47], 12);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(carte);
    carte.on("click", (e: L.LeafletMouseEvent) =>
      onChoixRef.current({ lat: e.latlng.lat, lng: e.latlng.lng })
    );
    carteRef.current = carte;
    return () => {
      carte.remove();
      carteRef.current = null;
      pointRef.current = null;
    };
  }, []);

  // Affichage du point choisi
  useEffect(() => {
    const carte = carteRef.current;
    if (!carte) return;
    pointRef.current?.remove();
    pointRef.current = position
      ? L.circleMarker([position.lat, position.lng], STYLE_POINT).addTo(carte)
      : null;
    // Recentre la carte (utile quand la position vient du GPS)
    if (position) carte.panTo([position.lat, position.lng]);
  }, [position]);

  return <div ref={conteneur} className="z-0 h-72 w-full rounded-xl" />;
}
