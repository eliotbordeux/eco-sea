import type { Declaration, EventItem, Impact, NewEvent, Profile, Registration, Report, Role, TypeDechet } from './types';

/** Contrat unique des données : implémenté en mode démo (localStorage) et avec Supabase. */
export interface DataApi {
  mode: 'demo' | 'supabase';
  getSession(): Promise<Profile | null>;
  signUp(i: { email: string; password: string; nom: string; role: Role }): Promise<Profile>;
  signIn(email: string, password: string): Promise<Profile>;
  signInDemo(kind: 'jm' | 'org'): Promise<Profile>;
  signOut(): Promise<void>;

  listEvents(): Promise<EventItem[]>;
  getEvent(id: string): Promise<EventItem | null>;
  createEvent(e: NewEvent): Promise<EventItem>;

  myRegistrations(): Promise<Registration[]>;
  materielCounts(eventId: string): Promise<Record<string, number>>;
  register(eventId: string, materiel: string[]): Promise<void>;
  unregister(eventId: string): Promise<void>;

  addDeclaration(i: { eventId: string | null; kg: number; types: TypeDechet[] }): Promise<Declaration>;
  getImpact(): Promise<Impact>;

  listReports(): Promise<Report[]>;
  addReport(i: { lat: number; lng: number; niveau: 1 | 2 | 3; description: string; photo: string | null }): Promise<Report>;
  confirmReport(id: string): Promise<Report>;
}
