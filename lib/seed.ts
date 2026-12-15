import type { Declaration, EventItem, Report } from './types';

// Lieux réels de la rade de Brest (coordonnées vérifiées sur OpenStreetMap).
export const DEMO_USERS = [
  { id: 'u-jm', email: 'jeanmichel@demo.eco-sea.fr', nom: 'Jean-Michel', role: 'benevole' as const },
  { id: 'u-org', email: 'organisatrice@demo.eco-sea.fr', nom: 'Soizic (organisatrice)', role: 'organisateur' as const },
];

const ORG = { organisateurId: 'u-org', organisateurNom: 'Soizic, association Rade Propre' };
const MODALITES =
  "Rendez-vous sur le parking. Prévoir des chaussures fermées et des vêtements chauds. Gants et sacs fournis sur place. Boisson chaude offerte à la fin.";

type Seed = Omit<EventItem, 'inscrits'>;

export const SEED_EVENTS: Seed[] = [
  { id: 'e-moulin-blanc-nov', photo: '/photos/e-1.jpg', titre: 'Plage du Moulin Blanc', lieu: 'Plage du Moulin Blanc, Brest', lat: 48.3966, lng: -4.4332, date: '2026-11-21', debut: '09:30', fin: '12:00', description: 'Ramassage de la laisse de mer sur la grande plage de sable.', modalites: MODALITES, places: 30, ...ORG },
  { id: 'e-kerhuon-nov', photo: '/photos/e-2.jpg', titre: "Anse de Kerhuon", lieu: 'Anse de Kerhuon, Le Relecq-Kerhuon', lat: 48.4064, lng: -4.3826, date: '2026-11-28', debut: '14:00', fin: '16:30', description: "Nettoyage de l'anse et des abords du port.", modalites: MODALITES, places: 25, ...ORG },
  { id: 'e-moulin-blanc', photo: '/photos/e-3.jpg', titre: 'Plage du Moulin Blanc', lieu: 'Plage du Moulin Blanc, Brest', lat: 48.3966, lng: -4.4332, date: '2026-12-19', debut: '09:30', fin: '12:00', description: "Grand ramassage de fin d'année sur la plage du Moulin Blanc. Les familles sont les bienvenues.", modalites: MODALITES, places: 30, ...ORG },
  { id: 'e-chateau', photo: '/photos/e-4.jpg', titre: 'Port du Château', lieu: 'Port du Château, Brest', lat: 48.3828, lng: -4.4925, date: '2026-12-27', debut: '14:00', fin: '16:30', description: "Nettoyage des quais et des enrochements au pied du château de Brest.", modalites: MODALITES, places: 20, ...ORG },
  { id: 'e-kerhuon', photo: '/photos/e-5.jpg', titre: 'Le Relecq-Kerhuon, port et anse', lat: 48.4053, lng: -4.3908, lieu: 'Port du Relecq-Kerhuon', date: '2027-01-09', debut: '09:30', fin: '12:00', description: "Ramassage sur les rives de l'Élorn, face à la rade.", modalites: MODALITES, places: 25, ...ORG },
  { id: 'e-caro', photo: '/photos/e-6.jpg', titre: 'Anse du Caro', lieu: 'Le Caro, Plougastel-Daoulas', lat: 48.3405, lng: -4.44, date: '2027-01-16', debut: '09:30', fin: '12:00', description: "Anse abritée où les déchets s'accumulent à marée haute.", modalites: MODALITES, places: 20, ...ORG },
  { id: 'e-portzic', photo: '/photos/e-1.jpg', titre: 'Sainte-Anne-du-Portzic', lieu: 'Plage de Sainte-Anne-du-Portzic, Brest', lat: 48.3616, lng: -4.5538, date: '2027-01-23', debut: '10:00', fin: '12:30', description: "Plage et rochers à l'entrée de la rade, côté Plouzané.", modalites: MODALITES, places: 30, ...ORG },
  { id: 'e-dellec', photo: '/photos/e-2.jpg', titre: 'Le Dellec', lieu: 'Le Dellec, Plouzané', lat: 48.353, lng: -4.5718, date: '2027-01-30', debut: '10:00', fin: '12:30', description: 'Petite crique du Dellec : filets et cordages à retirer.', modalites: MODALITES, places: 18, ...ORG },
  { id: 'e-poulmic', photo: '/photos/e-3.jpg', titre: 'Plage de Poulmic', lieu: 'Poulmic, Lanvéoc', lat: 48.2799, lng: -4.4215, date: '2027-02-06', debut: '09:30', fin: '12:00', description: 'Ramassage sur la presqu’île de Crozon, côté Lanvéoc.', modalites: MODALITES, places: 25, ...ORG },
  { id: 'e-roscanvel', photo: '/photos/e-4.jpg', titre: 'Pointe des Espagnols', lieu: 'Pointe des Espagnols, Roscanvel', lat: 48.3418, lng: -4.5319, date: '2027-02-13', debut: '10:00', fin: '12:30', description: "Côte rocheuse face à Brest, accès par le sentier.", modalites: MODALITES, places: 20, ...ORG },
  { id: 'e-camaret', photo: '/photos/e-5.jpg', titre: 'Port de Camaret', lieu: 'Port de pêche, Camaret-sur-Mer', lat: 48.2756, lng: -4.5899, date: '2027-02-20', debut: '14:00', fin: '16:30', description: "Quais, digue et plage de Camaret.", modalites: MODALITES, places: 30, ...ORG },
  { id: 'e-armorique', photo: '/photos/e-6.jpg', titre: "Pointe de l'Armorique", lieu: "Pointe de l'Armorique, Plougastel-Daoulas", lat: 48.327, lng: -4.4592, date: '2027-02-27', debut: '09:30', fin: '12:00', description: "Pointe sauvage de la presqu'île de Plougastel.", modalites: MODALITES, places: 15, ...ORG },
];

let n = 0;
const d = (userId: string | null, eventId: string | null, kg: number, types: Declaration['types'], date: string): Declaration => ({ id: `d-${++n}`, userId, eventId, kg, types, date });

export const SEED_DECLARATIONS: Declaration[] = [
  d('u-jm', 'e-moulin-blanc-nov', 4.2, ['plastique', 'megots'], '2026-11-21'),
  d('u-jm', null, 6.8, ['plastique', 'filets'], '2026-12-02'),
  d('u-org', 'e-moulin-blanc-nov', 12.5, ['plastique', 'verre', 'megots'], '2026-11-21'),
  d(null, 'e-moulin-blanc-nov', 18.4, ['plastique', 'verre', 'metal'], '2026-11-21'),
  d(null, 'e-moulin-blanc-nov', 9.1, ['plastique', 'megots'], '2026-11-21'),
  d(null, 'e-moulin-blanc-nov', 22.0, ['filets', 'plastique'], '2026-11-21'),
  d(null, 'e-moulin-blanc-nov', 7.3, ['verre', 'autre'], '2026-11-21'),
  d(null, 'e-kerhuon-nov', 31.6, ['plastique', 'filets', 'metal'], '2026-11-28'),
  d(null, 'e-kerhuon-nov', 14.2, ['plastique', 'verre'], '2026-11-28'),
  d(null, 'e-kerhuon-nov', 19.8, ['filets', 'autre'], '2026-11-28'),
  d(null, 'e-kerhuon-nov', 8.5, ['megots', 'plastique'], '2026-11-28'),
  d(null, 'e-kerhuon-nov', 26.4, ['metal', 'verre', 'plastique'], '2026-11-28'),
  d(null, null, 3.4, ['plastique'], '2026-11-30'),
  d(null, null, 5.9, ['plastique', 'megots'], '2026-12-04'),
  d(null, null, 11.2, ['filets'], '2026-12-06'),
  d(null, null, 4.7, ['verre', 'plastique'], '2026-12-08'),
  d(null, null, 15.0, ['plastique', 'metal', 'autre'], '2026-12-10'),
  d(null, null, 2.2, ['megots'], '2026-12-12'),
  d(null, null, 28.9, ['plastique', 'filets', 'verre'], '2026-12-13'),
  d(null, null, 6.1, ['plastique', 'autre'], '2026-12-14'),
];

export const SEED_REGISTRATIONS = [
  { eventId: 'e-moulin-blanc-nov', userId: 'u-jm', materiel: ['gants'] },
];
// Inscrits fictifs de départ pour que les compteurs soient réalistes (hors comptes démo).
export const SEED_EXTRA_INSCRITS: Record<string, number> = {
  'e-moulin-blanc': 14, 'e-chateau': 9, 'e-kerhuon': 6, 'e-caro': 4, 'e-portzic': 3, 'e-dellec': 2, 'e-poulmic': 1, 'e-camaret': 2,
};

export const SEED_REPORTS: Report[] = [
  { id: 'r-1', userId: null, lat: 48.4058, lng: -4.388, niveau: 2, description: "Plastiques et bouteilles coincés dans la vase à marée basse.", photo: '/photos/r-1.jpg', date: '2026-12-05', confirmations: 3 },
  { id: 'r-2', userId: null, lat: 48.2788, lng: -4.4235, niveau: 3, description: "Gros amas de filets de pêche rejetés par la tempête.", photo: '/photos/r-2.jpg', date: '2026-12-09', confirmations: 5 },
  { id: 'r-3', userId: null, lat: 48.3538, lng: -4.5702, niveau: 2, description: "Cordages et bouées plastique dans les rochers.", photo: '/photos/r-3.jpg', date: '2026-12-11', confirmations: 2 },
  { id: 'r-4', userId: null, lat: 48.3992, lng: -4.4285, niveau: 1, description: "Beaucoup de mégots au bord du sentier côtier.", photo: '/photos/r-4.jpg', date: '2026-12-12', confirmations: 1 },
  { id: 'r-5', userId: null, lat: 48.3412, lng: -4.4375, niveau: 2, description: "Polystyrène et bidons échoués dans l'anse.", photo: '/photos/r-5.jpg', date: '2026-12-13', confirmations: 2 },
  { id: 'r-6', userId: null, lat: 48.2768, lng: -4.5875, niveau: 3, description: "Déchets de pêche accumulés derrière la digue.", photo: '/photos/r-6.jpg', date: '2026-12-14', confirmations: 4 },
];
