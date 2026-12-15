// Génère supabase/seed.sql à partir de lib/seed.ts (mêmes données que le mode démo).
// Usage : node scripts/gen-seed.mjs > supabase/seed.sql
import { SEED_EVENTS, SEED_DECLARATIONS, SEED_REPORTS } from '../lib/seed.ts';
const q = (s) => `'${String(s).replaceAll("'", "''")}'`;
const out = [];
out.push('-- Données de démonstration Eco-Sea (rade de Brest). Exécuter après schema.sql.');
out.push('-- Les événements sont créés sans organisateur (organisateur_id null) : ils restent lisibles par tous.');
out.push('-- Les déclarations/signalements sont anonymes (user_id null) pour que les totaux ne soient pas vides.');
out.push('create temporary table _ev (k text primary key, id uuid default gen_random_uuid());');
out.push('insert into _ev (k) values ' + SEED_EVENTS.map((e) => `(${q(e.id)})`).join(', ') + ';');
out.push('insert into public.events (id, titre, lieu, lat, lng, date, debut, fin, description, modalites, places, organisateur_nom)\nselect _ev.id, v.* from _ev join (values');
out.push(SEED_EVENTS.map((e) => `  (${q(e.id)}, ${q(e.titre)}, ${q(e.lieu)}, ${e.lat}, ${e.lng}, ${q(e.date)}::date, ${q(e.debut)}::time, ${q(e.fin)}::time, ${q(e.description)}, ${q(e.modalites)}, ${e.places}, ${q(e.organisateurNom)})`).join(',\n'));
out.push(') as v(k, titre, lieu, lat, lng, date, debut, fin, description, modalites, places, organisateur_nom) on v.k = _ev.k;');
const decs = SEED_DECLARATIONS.filter((d) => d.userId === null);
out.push('insert into public.declarations (event_id, kg, types, date)\nselect (select id from _ev where k = v.k), v.kg, v.types, v.date from (values');
out.push(decs.map((d) => `  (${d.eventId ? q(d.eventId) : 'null::text'}, ${d.kg}, array[${d.types.map(q).join(',')}]::text[], ${q(d.date)}::date)`).join(',\n'));
out.push(') as v(k, kg, types, date);');
out.push('insert into public.reports (lat, lng, niveau, description, confirmations, date) values');
out.push(SEED_REPORTS.map((r) => `  (${r.lat}, ${r.lng}, ${r.niveau}, ${q(r.description)}, ${r.confirmations}, ${q(r.date)}::date)`).join(',\n') + ';');
out.push('drop table _ev;');
console.log(out.join('\n'));
