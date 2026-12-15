'use client';
import dynamic from 'next/dynamic';

/** Leaflet touche `window` : chargement côté client uniquement. */
const Map = dynamic(() => import('./MapView'), {
  ssr: false,
  loading: () => <div className="grid h-[55vh] min-h-[320px] place-items-center rounded-2xl border-2 border-mer-600 bg-mer-50 text-lg" role="status">Chargement de la carte…</div>,
});
export default Map;
