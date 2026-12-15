'use client';
import L from 'leaflet';
import Link from 'next/link';
import { useEffect, useMemo } from 'react';
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { NIVEAUX, RADE_CENTRE, RADE_ZOOM, type EventItem, type Report } from '@/lib/types';
import { formatDate } from '@/lib/format';

const COULEURS_NIVEAU: Record<number, string> = { 1: '#d9762b', 2: '#cf4a2f', 3: '#b4381f' };
const SVG_FEUILLE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19c0-8 4-13 14-14 0 9-4 14-12 14"/><path d="M5 19c2-5 5-8 9-10"/></svg>';
const SVG_ALERTE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M12 6v7M12 18h.01"/></svg>';
const iconeEvent = (d: number) => L.divIcon({ className: '', html: `<div class="marq marq-event" style="--d:${d}ms">${SVG_FEUILLE}</div>`, iconSize: [44, 44], iconAnchor: [22, 22], popupAnchor: [0, -24] });
const iconeReport = (n: number, d: number) => L.divIcon({ className: '', html: `<div class="marq marq-zone" style="--d:${d}ms;background:${COULEURS_NIVEAU[n]}">${SVG_ALERTE}</div>`, iconSize: [44, 44], iconAnchor: [22, 22], popupAnchor: [0, -24] });
const SVG_COCHE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const iconeInscrit = (d: number) => L.divIcon({ className: '', html: `<div class="marq marq-inscrit" style="--d:${d}ms">${SVG_COCHE}</div>`, iconSize: [50, 50], iconAnchor: [25, 25], popupAnchor: [0, -27] });
const iconePick = L.divIcon({ className: '', html: '<div class="pick"></div>', iconSize: [26, 26], iconAnchor: [13, 13] });

function Clic({ onPick }: { onPick: (p: [number, number]) => void }) {
  useMapEvents({ click: (e) => onPick([e.latlng.lat, e.latlng.lng]) });
  return null;
}
function Vers({ pos }: { pos: [number, number] | null }) {
  const map = useMap();
  useEffect(() => { if (pos) map.flyTo(pos, Math.max(map.getZoom(), 14)); }, [pos, map]);
  return null;
}
/** Recalcule la taille quand le conteneur change (plein écran, rotation). */
function Taille() {
  const map = useMap();
  useEffect(() => {
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(map.getContainer());
    return () => ro.disconnect();
  }, [map]);
  return null;
}

export interface MapViewProps {
  events?: EventItem[];
  reports?: Report[];
  pick?: { value: [number, number] | null; onChange: (p: [number, number]) => void };
  onConfirmReport?: (id: string) => void;
  inscritIds?: Set<string>;
  className?: string;
}

export default function MapView({ events = [], reports = [], pick, onConfirmReport, inscritIds, className = 'h-[55vh] min-h-[320px] rounded-3xl' }: MapViewProps) {
  const iconesE = useMemo(() => Object.fromEntries(events.map((e, i) => [e.id, inscritIds?.has(e.id) ? iconeInscrit(300 + i * 70) : iconeEvent(300 + i * 70)])), [events, inscritIds]);
  const iconesR = useMemo(() => Object.fromEntries(reports.map((r, i) => [r.id, iconeReport(r.niveau, 700 + i * 70)])), [reports]);
  return (
    <MapContainer center={RADE_CENTRE} zoom={RADE_ZOOM} scrollWheelZoom zoomControl className={`${className} isolate w-full shadow-[0_10px_28px_-14px_rgba(16,37,46,.35)]`}>
      <Taille />
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {events.map((e) => (
        <Marker key={e.id} position={[e.lat, e.lng]} icon={iconesE[e.id]} title={e.titre} alt={`Ramassage : ${e.titre}${inscritIds?.has(e.id) ? ' (vous êtes inscrit)' : ''}`} zIndexOffset={inscritIds?.has(e.id) ? 500 : 0}>
          <Popup autoPanPadding={[24, 90]}>
            <div className="popup">
              {e.photo && /* eslint-disable-next-line @next/next/no-img-element */ <img src={e.photo} alt="" className="photo-popup" />}
              {inscritIds?.has(e.id) && <p className="badge-inscrit mb-1.5">✔ Vous êtes inscrit</p>}
              <h3>{e.titre}</h3>
              <p className="meta">{e.lieu}</p>
              <p className="mt-1 font-semibold capitalize">{formatDate(e.date)}</p>
              <p className="meta">{e.debut}–{e.fin} · {e.inscrits} / {e.places} inscrits</p>
              <Link href={`/ramassages/${e.id}`} className="btn btn-primaire">Voir la fiche</Link>
            </div>
          </Popup>
        </Marker>
      ))}
      {reports.map((r) => (
        <Marker key={r.id} position={[r.lat, r.lng]} icon={iconesR[r.id]} title="Zone polluée signalée" alt="Zone polluée signalée">
          <Popup autoPanPadding={[24, 90]}>
            <div className="popup">
              <h3>Zone polluée · {NIVEAUX[r.niveau - 1].label}</h3>
              <p>{r.description || 'Sans description'}</p>
              {r.photo && /* eslint-disable-next-line @next/next/no-img-element */ <img src={r.photo} alt="Photo du signalement" className="photo-popup" />}
              <p className="meta mt-1">Signalée le {formatDate(r.date)} · {r.confirmations} confirmation{r.confirmations > 1 ? 's' : ''}</p>
              {onConfirmReport && <button className="btn btn-vert" onClick={() => onConfirmReport(r.id)}>Je confirme</button>}
            </div>
          </Popup>
        </Marker>
      ))}
      {pick && <><Clic onPick={pick.onChange} />{pick.value && <Marker position={pick.value} icon={iconePick} />}<Vers pos={pick.value} /></>}
    </MapContainer>
  );
}
