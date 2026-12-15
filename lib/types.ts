export type Role = 'benevole' | 'organisateur';

export const TYPES_DECHETS = [
  { id: 'plastique', label: 'Plastique', icone: '🧴' },
  { id: 'verre', label: 'Verre', icone: '🍾' },
  { id: 'metal', label: 'Métal', icone: '🥫' },
  { id: 'megots', label: 'Mégots', icone: '🚬' },
  { id: 'filets', label: 'Filets / cordages', icone: '🪢' },
  { id: 'autre', label: 'Autre', icone: '📦' },
] as const;
export type TypeDechet = (typeof TYPES_DECHETS)[number]['id'];

export const MATERIEL = [
  { id: 'gants', label: 'Des gants' },
  { id: 'sacs', label: 'Des sacs' },
  { id: 'pinces', label: 'Une pince de ramassage' },
] as const;

export const NIVEAUX = [
  { id: 1, label: 'Léger', desc: 'Quelques déchets épars' },
  { id: 2, label: 'Moyen', desc: 'Déchets visibles sur toute la zone' },
  { id: 3, label: 'Important', desc: 'Accumulation, intervention utile' },
] as const;

export interface Profile {
  id: string;
  email: string;
  nom: string;
  role: Role;
}

export interface EventItem {
  id: string;
  titre: string;
  lieu: string;
  lat: number;
  lng: number;
  date: string; // AAAA-MM-JJ
  debut: string; // HH:MM
  fin: string;
  description: string;
  modalites: string;
  organisateurId: string | null;
  organisateurNom: string;
  places: number;
  inscrits: number;
  photo?: string | null; // photo d'illustration du lieu (démo)
}

export type NewEvent = Omit<EventItem, 'id' | 'inscrits' | 'organisateurId' | 'organisateurNom'>;

export interface Registration {
  eventId: string;
  userId: string;
  materiel: string[];
}

export interface Declaration {
  id: string;
  userId: string | null;
  eventId: string | null;
  kg: number;
  types: TypeDechet[];
  date: string;
}

export interface Report {
  id: string;
  userId: string | null;
  lat: number;
  lng: number;
  niveau: 1 | 2 | 3;
  description: string;
  photo: string | null; // dataURL (démo) ou URL publique (Supabase)
  date: string;
  confirmations: number;
}

export interface Impact {
  mesKg: number;
  totalKg: number;
  mesRamassages: number;
  parType: Record<string, number>; // kg total rade par type
}

export const RADE_CENTRE: [number, number] = [48.355, -4.47];
export const RADE_ZOOM = 11;
