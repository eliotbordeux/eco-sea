'use client';
import L from 'leaflet';
import Link from 'next/link';
import { useEffect } from 'react';
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { NIVEAUX, RADE_CENTRE, RADE_ZOOM, type EventItem, type Report } from '@/lib/types';
import { formatDate } from '@/lib/format';

const COULEURS_NIVEAU: Record<number, string> = { 1: '#8a5a00', 2: '#b34700', 3: '#b4381f' };
const iconeEvent = L.divIcon({ className: '', html: '<div class="pin" style="background:#2e8b57"><span>♻</span></div>', iconSize: [38, 38], iconAnchor: [10, 38], popupAnchor: [9, -36] });
const iconeReport = (n: number) => L.divIcon({ className: '', html: `<div class="warn" style="background:${COULEURS_NIVEAU[n]}"><span>!</span></div>`, iconSize: [34, 34], iconAnchor: [17, 17], popupAnchor: [0, -18] });
const iconePick = L.divIcon({ className: '', html: '<div class="pick"></div>', iconSize: [22, 22], iconAnchor: [11, 11] });

function Clic({ onPick }: { onPick: (p: [number, number]) => void }) {
  useMapEvents({ click: (e) => onPick([e.latlng.lat, e.latlng.lng]) });
  return null;
}
function Vers({ pos }: { pos: [number, number] | null }) {
  const map = useMap();
  useEffect(() => { if (pos) map.flyTo(pos, Math.max(map.getZoom(), 14)); }, [pos, map]);
  return null;
}

export interface MapViewProps {
  events?: EventItem[];
  reports?: Report[];
  pick?: { value: [number, number] | null; onChange: (p: [number, number]) => void };
  onConfirmReport?: (id: string) => void;
  className?: string;
}

export default function MapView({ events = [], reports = [], pick, onConfirmReport, className = 'h-[55vh] min-h-[320px]' }: MapViewProps) {
  return (
    <MapContainer center={RADE_CENTRE} zoom={RADE_ZOOM} scrollWheelZoom className={`${className} w-full rounded-2xl border-2 border-mer-600`}>
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">contributeurs OpenStreetMap</a>' url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {events.map((e) => (
        <Marker key={e.id} position={[e.lat, e.lng]} icon={iconeEvent} title={e.titre} alt={`Ramassage : ${e.titre}`}>
          <Popup>
            <strong className="text-lg">{e.titre}</strong><br />
            {e.lieu}<br />{formatDate(e.date)} · {e.debut}–{e.fin}<br />
            {e.inscrits} / {e.places} inscrits<br />
            <Link href={`/ramassages/${e.id}`} className="mt-2 inline-block rounded-lg bg-mer-600 px-3 py-2 font-bold !text-white">Voir la fiche</Link>
          </Popup>
        </Marker>
      ))}
      {reports.map((r) => (
        <Marker key={r.id} position={[r.lat, r.lng]} icon={iconeReport(r.niveau)} title="Zone polluée signalée" alt="Zone polluée signalée">
          <Popup>
            <strong className="text-lg">Zone polluée · {NIVEAUX[r.niveau - 1].label}</strong><br />
            {r.description || 'Sans description'}<br />
            {r.photo && /* eslint-disable-next-line @next/next/no-img-element */ <img src={r.photo} alt="Photo du signalement" className="my-2 max-h-40 rounded-lg" />}
            <span className="text-sm">Signalée le {formatDate(r.date)} · {r.confirmations} confirmation{r.confirmations > 1 ? 's' : ''}</span>
            {onConfirmReport && <><br /><button className="mt-2 rounded-lg bg-algue-700 px-3 py-2 font-bold text-white" onClick={() => onConfirmReport(r.id)}>Je confirme</button></>}
          </Popup>
        </Marker>
      ))}
      {pick && <><Clic onPick={pick.onChange} />{pick.value && <Marker position={pick.value} icon={iconePick} />}<Vers pos={pick.value} /></>}
    </MapContainer>
  );
}
