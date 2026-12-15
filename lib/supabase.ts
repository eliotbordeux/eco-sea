import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { DataApi } from './api';
import type { Declaration, EventItem, Impact, Profile, Registration, Report } from './types';

let client: SupabaseClient | null = null;
const sb = () =>
  (client ??= createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!));

const fail = (e: { message: string } | null) => {
  if (e) throw new Error(e.message);
};
const today = () => new Date().toISOString().slice(0, 10);

/* eslint-disable @typescript-eslint/no-explicit-any */
const toEvent = (r: any, inscrits: number): EventItem => ({
  id: r.id, titre: r.titre, lieu: r.lieu, lat: r.lat, lng: r.lng, date: r.date,
  debut: String(r.debut).slice(0, 5), fin: String(r.fin).slice(0, 5),
  description: r.description ?? '', modalites: r.modalites ?? '',
  photo: r.photo_url ?? null, organisateurId: r.organisateur_id, organisateurNom: r.organisateur_nom ?? '', places: r.places, inscrits,
});
const toReport = (r: any): Report => ({
  id: r.id, userId: r.user_id, lat: r.lat, lng: r.lng, niveau: r.niveau, description: r.description ?? '',
  photo: r.photo_url, date: r.date, confirmations: r.confirmations,
});

async function profile(): Promise<Profile | null> {
  const { data: { user } } = await sb().auth.getUser();
  if (!user) return null;
  const { data } = await sb().from('profiles').select('id,email,nom,role').eq('id', user.id).single();
  return data ? (data as Profile) : null;
}
async function needUser(): Promise<Profile> {
  const p = await profile();
  if (!p) throw new Error('Connectez-vous pour continuer.');
  return p;
}
async function counts(): Promise<Record<string, number>> {
  const { data, error } = await sb().from('event_counts').select('event_id,inscrits');
  fail(error);
  return Object.fromEntries((data ?? []).map((r: any) => [r.event_id, Number(r.inscrits)]));
}
const dataUrlToBlob = async (u: string) => (await fetch(u)).blob();

export const supabaseApi: DataApi = {
  mode: 'supabase',

  getSession: profile,
  async signUp({ email, password, nom }) {
    // Le rôle « organisateur » est attribué par un administrateur (voir README), jamais choisi à l'inscription.
    const { error } = await sb().auth.signUp({ email, password, options: { data: { nom } } });
    fail(error);
    const p = await profile();
    if (!p) throw new Error('Compte créé. Confirmez votre e-mail puis connectez-vous.');
    return p;
  },
  async signIn(email, password) {
    const { error } = await sb().auth.signInWithPassword({ email, password });
    if (error) throw new Error('E-mail ou mot de passe incorrect.');
    return needUser();
  },
  async signInDemo() {
    throw new Error('Les comptes de démonstration existent seulement en mode démo.');
  },
  async signOut() {
    await sb().auth.signOut();
  },

  async listEvents() {
    const [{ data, error }, c] = await Promise.all([sb().from('events').select('*').order('date').order('debut'), counts()]);
    fail(error);
    return (data ?? []).map((r: any) => toEvent(r, c[r.id] ?? 0));
  },
  async getEvent(id) {
    const { data, error } = await sb().from('events').select('*').eq('id', id).maybeSingle();
    fail(error);
    if (!data) return null;
    return toEvent(data, (await counts())[id] ?? 0);
  },
  async createEvent(e) {
    const p = await needUser();
    const { data, error } = await sb().from('events').insert({
      titre: e.titre, lieu: e.lieu, lat: e.lat, lng: e.lng, date: e.date, debut: e.debut, fin: e.fin,
      description: e.description, modalites: e.modalites, places: e.places, organisateur_id: p.id, organisateur_nom: p.nom,
    }).select().single();
    fail(error);
    return toEvent(data, 0);
  },

  async myRegistrations() {
    const p = await profile();
    if (!p) return [];
    const { data, error } = await sb().from('registrations').select('event_id,user_id,materiel').eq('user_id', p.id);
    fail(error);
    return (data ?? []).map((r: any): Registration => ({ eventId: r.event_id, userId: r.user_id, materiel: r.materiel ?? [] }));
  },
  async materielCounts(eventId) {
    const { data } = await sb().from('registrations').select('materiel').eq('event_id', eventId); // visible seulement par l'organisateur (RLS)
    const out: Record<string, number> = {};
    for (const r of data ?? []) for (const m of (r as any).materiel ?? []) out[m] = (out[m] ?? 0) + 1;
    return out;
  },
  async register(eventId, materiel) {
    const p = await needUser();
    const { error } = await sb().from('registrations').upsert({ event_id: eventId, user_id: p.id, materiel });
    fail(error);
  },
  async unregister(eventId) {
    const p = await needUser();
    const { error } = await sb().from('registrations').delete().eq('event_id', eventId).eq('user_id', p.id);
    fail(error);
  },

  async addDeclaration({ eventId, kg, types }) {
    const p = await needUser();
    const { data, error } = await sb().from('declarations').insert({ user_id: p.id, event_id: eventId, kg, types }).select().single();
    fail(error);
    return { id: data.id, userId: data.user_id, eventId: data.event_id, kg: Number(data.kg), types: data.types, date: data.date } as Declaration;
  },
  async getImpact(): Promise<Impact> {
    const p = await profile();
    const { data: stats, error } = await sb().rpc('stats_rade');
    fail(error);
    let mesKg = 0;
    const evIds = new Set<string>();
    if (p) {
      const { data: mine } = await sb().from('declarations').select('kg,event_id').eq('user_id', p.id);
      for (const d of mine ?? []) { mesKg += Number((d as any).kg); if ((d as any).event_id) evIds.add((d as any).event_id); }
      const { data: regs } = await sb().from('registrations').select('event_id, events(date)').eq('user_id', p.id);
      for (const r of (regs ?? []) as any[]) if (r.events?.date < today()) evIds.add(r.event_id);
    }
    return {
      mesKg: Math.round(mesKg * 10) / 10,
      totalKg: Math.round(Number(stats?.total_kg ?? 0) * 10) / 10,
      mesRamassages: evIds.size,
      parType: stats?.par_type ?? {},
    };
  },

  async listReports() {
    const { data, error } = await sb().from('reports').select('*').order('date', { ascending: false });
    fail(error);
    return (data ?? []).map(toReport);
  },
  async addReport({ lat, lng, niveau, description, photo }) {
    const p = await needUser();
    let photo_url: string | null = null;
    if (photo) {
      const path = `${p.id}/${Date.now()}.jpg`;
      const { error: upErr } = await sb().storage.from('photos').upload(path, await dataUrlToBlob(photo), { contentType: 'image/jpeg' });
      fail(upErr);
      photo_url = sb().storage.from('photos').getPublicUrl(path).data.publicUrl;
    }
    const { data, error } = await sb().from('reports').insert({ user_id: p.id, lat, lng, niveau, description, photo_url }).select().single();
    fail(error);
    return toReport(data);
  },
  async confirmReport(id) {
    await needUser();
    const { error } = await sb().rpc('confirm_report', { p_id: id });
    fail(error);
    const { data, error: e2 } = await sb().from('reports').select('*').eq('id', id).single();
    fail(e2);
    return toReport(data);
  },
};
