import type { MetadataRoute } from 'next';
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Eco-Sea', short_name: 'Eco-Sea',
    description: 'Agir aujourd’hui, préserver demain : ramassages de déchets sur la rade de Brest.',
    start_url: '/carte', display: 'standalone', lang: 'fr',
    background_color: '#f6f1e7', theme_color: '#0b5c78',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
    ],
  };
}
