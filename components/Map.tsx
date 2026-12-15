'use client';
import dynamic from 'next/dynamic';

/** Leaflet touche `window` : chargement côté client uniquement. */
const Map = dynamic(() => import('./MapView'), {
  ssr: false,
  loading: () => <div className="grid h-[55vh] min-h-[320px] place-items-center rounded-3xl bg-mer-100 text-lg text-mer-900" role="status">Chargement de la carte…</div>,
});
export default Map;
