import type { DataApi } from './api';
import { DEMO_USERS, SEED_DECLARATIONS, SEED_EVENTS, SEED_EXTRA_INSCRITS, SEED_REGISTRATIONS, SEED_REPORTS } from './seed';
import type { Declaration, EventItem, Impact, Profile, Registration, Report } from './types';

/** Mode démo : tout est stocké dans le navigateur (localStorage). Aucune donnée ne quitte l'appareil. */
const KEY = 'ecosea:demo:v1';

interface StoredUser extends Profile { hash: string }
interface Db {
  users: StoredUser[];
  events: Omit<EventItem, 'inscrits'>[];
  registrations: Registration[];
  declarations: Declaration[];
  reports: Report[];
  confirmations: Record<string, string[]>;
  session: string | null;
}

// Hachage simple (démo uniquement) : SHA-256 salé si disponible, sinon empreinte maison.
async function hash(pw: string, email: string): Promise<string> {
  const data = `ecosea:${email.toLowerCase()}:${pw}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(data));
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < data.length; i++) {
    const c = data.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677);
  }
  return `f${(h1 >>> 0).toString(16)}${(h2 >>> 0).toString(16)}`;
}

const uid = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
const today = () => new Date().toISOString().slice(0, 10);

async function seedDb(): Promise<Db> {
  const users: StoredUser[] = [];
  for (const u of DEMO_USERS) users.push({ ...u, hash: await hash('demo1234', u.email) });
  return {
    users,
    events: SEED_EVENTS.map((e) => ({ ...e })),
    registrations: SEED_REGISTRATIONS.map((r) => ({ ...r })),
    declarations: SEED_DECLARATIONS.map((x) => ({ ...x })),
    reports: SEED_REPORTS.map((r) => ({ ...r })),
    confirmations: {},
    session: null,
  };
}

async function load(): Promise<Db> {
  const raw = localStorage.getItem(KEY);
  if (raw) {
    try {
      const db = JSON.parse(raw) as Db;
      // Ajoute les photos de démo aux données déjà enregistrées sur l'appareil
      for (const e of db.events) { const s = SEED_EVENTS.find((x) => x.id === e.id); if (s?.photo && !e.photo) e.photo = s.photo; }
      for (const r of db.reports) { const s = SEED_REPORTS.find((x) => x.id === r.id); if (s?.photo && !r.photo) r.photo = s.photo; }
      return db;
    } catch { /* base corrompue : on repart de la démo */ }
  }
  const db = await seedDb();
  save(db);
  return db;
}
function save(db: Db) {
  try { localStorage.setItem(KEY, JSON.stringify(db)); }
  catch { throw new Error("Le stockage de l'appareil est plein (photo trop lourde ?)."); }
}

const strip = ({ hash: _h, ...p }: StoredUser): Profile => p;
const withCount = (db: Db, e: Db['events'][number]): EventItem => ({
  ...e,
  inscrits: (SEED_EXTRA_INSCRITS[e.id] ?? 0) + db.registrations.filter((r) => r.eventId === e.id).length,
});
async function me(db: Db): Promise<StoredUser> {
  const u = db.users.find((x) => x.id === db.session);
  if (!u) throw new Error('Connectez-vous pour continuer.');
  return u;
}

export const demoApi: DataApi = {
  mode: 'demo',

  async getSession() {
    const db = await load();
    const u = db.users.find((x) => x.id === db.session);
    return u ? strip(u) : null;
  },
  async signUp({ email, password, nom, role }) {
    const db = await load();
    const mail = email.trim().toLowerCase();
    if (db.users.some((u) => u.email === mail)) throw new Error('Un compte existe déjà avec cet e-mail.');
    if (password.length < 6) throw new Error('Le mot de passe doit faire au moins 6 caractères.');
    const u: StoredUser = { id: uid('u'), email: mail, nom: nom.trim(), role, hash: await hash(password, mail) };
    db.users.push(u);
    db.session = u.id;
    save(db);
    return strip(u);
  },
  async signIn(email, password) {
    const db = await load();
    const mail = email.trim().toLowerCase();
    const u = db.users.find((x) => x.email === mail);
    if (!u || u.hash !== (await hash(password, mail))) throw new Error('E-mail ou mot de passe incorrect.');
    db.session = u.id;
    save(db);
    return strip(u);
  },
  async signInDemo(kind) {
    const db = await load();
    const u = db.users.find((x) => x.id === (kind === 'jm' ? 'u-jm' : 'u-org'))!;
    db.session = u.id;
    save(db);
    return strip(u);
  },
  async signOut() {
    const db = await load();
    db.session = null;
    save(db);
  },

  async listEvents() {
    const db = await load();
    return db.events.map((e) => withCount(db, e)).sort((a, b) => (a.date + a.debut).localeCompare(b.date + b.debut));
  },
  async getEvent(id) {
    const db = await load();
    const e = db.events.find((x) => x.id === id);
    return e ? withCount(db, e) : null;
  },
  async createEvent(e) {
    const db = await load();
    const u = await me(db);
    if (u.role !== 'organisateur') throw new Error('Seuls les organisateurs peuvent créer un ramassage.');
    const ev = { ...e, id: uid('e'), organisateurId: u.id, organisateurNom: u.nom };
    db.events.push(ev);
    save(db);
    return withCount(db, ev);
  },

  async myRegistrations() {
    const db = await load();
    return db.registrations.filter((r) => r.userId === db.session);
  },
  async materielCounts(eventId) {
    const db = await load();
    const out: Record<string, number> = {};
    for (const r of db.registrations.filter((x) => x.eventId === eventId)) for (const m of r.materiel) out[m] = (out[m] ?? 0) + 1;
    return out;
  },
  async register(eventId, materiel) {
    const db = await load();
    const u = await me(db);
    const e = db.events.find((x) => x.id === eventId);
    if (!e) throw new Error('Ramassage introuvable.');
    if (db.registrations.some((r) => r.eventId === eventId && r.userId === u.id)) return;
    if (withCount(db, e).inscrits >= e.places) throw new Error('Ce ramassage est complet.');
    db.registrations.push({ eventId, userId: u.id, materiel });
    save(db);
  },
  async unregister(eventId) {
    const db = await load();
    const u = await me(db);
    db.registrations = db.registrations.filter((r) => !(r.eventId === eventId && r.userId === u.id));
    save(db);
  },

  async addDeclaration({ eventId, kg, types }) {
    const db = await load();
    const u = await me(db);
    if (!(kg > 0) || kg > 5000) throw new Error('Indiquez un poids valide en kilos.');
    if (types.length === 0) throw new Error('Choisissez au moins un type de déchet.');
    const dec: Declaration = { id: uid('d'), userId: u.id, eventId, kg: Math.round(kg * 10) / 10, types, date: today() };
    db.declarations.push(dec);
    save(db);
    return dec;
  },
  async getImpact(): Promise<Impact> {
    const db = await load();
    const mine = db.declarations.filter((d) => d.userId === db.session && db.session);
    const parType: Record<string, number> = {};
    for (const d of db.declarations) for (const t of d.types) parType[t] = (parType[t] ?? 0) + d.kg / d.types.length;
    const evIds = new Set<string>(mine.map((d) => d.eventId).filter((x): x is string => !!x));
    for (const r of db.registrations.filter((x) => x.userId === db.session)) {
      const e = db.events.find((x) => x.id === r.eventId);
      if (e && e.date < today()) evIds.add(e.id);
    }
    return {
      mesKg: Math.round(mine.reduce((s, d) => s + d.kg, 0) * 10) / 10,
      totalKg: Math.round(db.declarations.reduce((s, d) => s + d.kg, 0) * 10) / 10,
      mesRamassages: evIds.size,
      parType,
    };
  },

  async listReports() {
    return (await load()).reports;
  },
  async addReport({ lat, lng, niveau, description, photo }) {
    const db = await load();
    const u = await me(db);
    const r: Report = { id: uid('r'), userId: u.id, lat, lng, niveau, description: description.trim(), photo, date: today(), confirmations: 0 };
    db.reports.push(r);
    save(db);
    return r;
  },
  async confirmReport(id) {
    const db = await load();
    const u = await me(db);
    const r = db.reports.find((x) => x.id === id);
    if (!r) throw new Error('Signalement introuvable.');
    const list = (db.confirmations[id] ??= []);
    if (!list.includes(u.id)) { list.push(u.id); r.confirmations += 1; save(db); }
    return r;
  },
};
