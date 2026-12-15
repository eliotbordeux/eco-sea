// US14 (version simplifiée) - Eco-Sea installable sur l'écran d'accueil du téléphone
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Eco-Sea – Zéro déchets en rade",
    short_name: "Eco-Sea",
    description: "Trouver un ramassage, signaler une zone polluée et suivre son impact sur la rade de Brest.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#075985",
    lang: "fr",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
