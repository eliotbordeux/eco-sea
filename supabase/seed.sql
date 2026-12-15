-- Données de démonstration Eco-Sea (rade de Brest). Exécuter après schema.sql.
-- Les événements sont créés sans organisateur (organisateur_id null) : ils restent lisibles par tous.
-- Les déclarations/signalements sont anonymes (user_id null) pour que les totaux ne soient pas vides.
create temporary table _ev (k text primary key, id uuid default gen_random_uuid());
insert into _ev (k) values ('e-moulin-blanc-nov'), ('e-kerhuon-nov'), ('e-moulin-blanc'), ('e-chateau'), ('e-kerhuon'), ('e-caro'), ('e-portzic'), ('e-dellec'), ('e-poulmic'), ('e-roscanvel'), ('e-camaret'), ('e-armorique');
insert into public.events (id, titre, lieu, lat, lng, date, debut, fin, description, modalites, places, organisateur_nom)
select _ev.id, v.* from _ev join (values
  ('e-moulin-blanc-nov', 'Plage du Moulin Blanc', 'Plage du Moulin Blanc, Brest', 48.3966, -4.4332, '2026-11-21'::date, '09:30'::time, '12:00'::time, 'Ramassage de la laisse de mer sur la grande plage de sable.', 'Rendez-vous sur le parking. Prévoir des chaussures fermées et des vêtements chauds. Gants et sacs fournis sur place. Boisson chaude offerte à la fin.', 30, 'Soizic, association Rade Propre'),
  ('e-kerhuon-nov', 'Anse de Kerhuon', 'Anse de Kerhuon, Le Relecq-Kerhuon', 48.4064, -4.3826, '2026-11-28'::date, '14:00'::time, '16:30'::time, 'Nettoyage de l''anse et des abords du port.', 'Rendez-vous sur le parking. Prévoir des chaussures fermées et des vêtements chauds. Gants et sacs fournis sur place. Boisson chaude offerte à la fin.', 25, 'Soizic, association Rade Propre'),
  ('e-moulin-blanc', 'Plage du Moulin Blanc', 'Plage du Moulin Blanc, Brest', 48.3966, -4.4332, '2026-12-19'::date, '09:30'::time, '12:00'::time, 'Grand ramassage de fin d''année sur la plage du Moulin Blanc. Les familles sont les bienvenues.', 'Rendez-vous sur le parking. Prévoir des chaussures fermées et des vêtements chauds. Gants et sacs fournis sur place. Boisson chaude offerte à la fin.', 30, 'Soizic, association Rade Propre'),
  ('e-chateau', 'Port du Château', 'Port du Château, Brest', 48.3828, -4.4925, '2026-12-27'::date, '14:00'::time, '16:30'::time, 'Nettoyage des quais et des enrochements au pied du château de Brest.', 'Rendez-vous sur le parking. Prévoir des chaussures fermées et des vêtements chauds. Gants et sacs fournis sur place. Boisson chaude offerte à la fin.', 20, 'Soizic, association Rade Propre'),
  ('e-kerhuon', 'Le Relecq-Kerhuon, port et anse', 'Port du Relecq-Kerhuon', 48.4053, -4.3908, '2027-01-09'::date, '09:30'::time, '12:00'::time, 'Ramassage sur les rives de l''Élorn, face à la rade.', 'Rendez-vous sur le parking. Prévoir des chaussures fermées et des vêtements chauds. Gants et sacs fournis sur place. Boisson chaude offerte à la fin.', 25, 'Soizic, association Rade Propre'),
  ('e-caro', 'Anse du Caro', 'Le Caro, Plougastel-Daoulas', 48.3405, -4.44, '2027-01-16'::date, '09:30'::time, '12:00'::time, 'Anse abritée où les déchets s''accumulent à marée haute.', 'Rendez-vous sur le parking. Prévoir des chaussures fermées et des vêtements chauds. Gants et sacs fournis sur place. Boisson chaude offerte à la fin.', 20, 'Soizic, association Rade Propre'),
  ('e-portzic', 'Sainte-Anne-du-Portzic', 'Plage de Sainte-Anne-du-Portzic, Brest', 48.3616, -4.5538, '2027-01-23'::date, '10:00'::time, '12:30'::time, 'Plage et rochers à l''entrée de la rade, côté Plouzané.', 'Rendez-vous sur le parking. Prévoir des chaussures fermées et des vêtements chauds. Gants et sacs fournis sur place. Boisson chaude offerte à la fin.', 30, 'Soizic, association Rade Propre'),
  ('e-dellec', 'Le Dellec', 'Le Dellec, Plouzané', 48.353, -4.5718, '2027-01-30'::date, '10:00'::time, '12:30'::time, 'Petite crique du Dellec : filets et cordages à retirer.', 'Rendez-vous sur le parking. Prévoir des chaussures fermées et des vêtements chauds. Gants et sacs fournis sur place. Boisson chaude offerte à la fin.', 18, 'Soizic, association Rade Propre'),
  ('e-poulmic', 'Plage de Poulmic', 'Poulmic, Lanvéoc', 48.2799, -4.4215, '2027-02-06'::date, '09:30'::time, '12:00'::time, 'Ramassage sur la presqu’île de Crozon, côté Lanvéoc.', 'Rendez-vous sur le parking. Prévoir des chaussures fermées et des vêtements chauds. Gants et sacs fournis sur place. Boisson chaude offerte à la fin.', 25, 'Soizic, association Rade Propre'),
  ('e-roscanvel', 'Pointe des Espagnols', 'Pointe des Espagnols, Roscanvel', 48.3418, -4.5319, '2027-02-13'::date, '10:00'::time, '12:30'::time, 'Côte rocheuse face à Brest, accès par le sentier.', 'Rendez-vous sur le parking. Prévoir des chaussures fermées et des vêtements chauds. Gants et sacs fournis sur place. Boisson chaude offerte à la fin.', 20, 'Soizic, association Rade Propre'),
  ('e-camaret', 'Port de Camaret', 'Port de pêche, Camaret-sur-Mer', 48.2756, -4.5899, '2027-02-20'::date, '14:00'::time, '16:30'::time, 'Quais, digue et plage de Camaret.', 'Rendez-vous sur le parking. Prévoir des chaussures fermées et des vêtements chauds. Gants et sacs fournis sur place. Boisson chaude offerte à la fin.', 30, 'Soizic, association Rade Propre'),
  ('e-armorique', 'Pointe de l''Armorique', 'Pointe de l''Armorique, Plougastel-Daoulas', 48.327, -4.4592, '2027-02-27'::date, '09:30'::time, '12:00'::time, 'Pointe sauvage de la presqu''île de Plougastel.', 'Rendez-vous sur le parking. Prévoir des chaussures fermées et des vêtements chauds. Gants et sacs fournis sur place. Boisson chaude offerte à la fin.', 15, 'Soizic, association Rade Propre')
) as v(k, titre, lieu, lat, lng, date, debut, fin, description, modalites, places, organisateur_nom) on v.k = _ev.k;
insert into public.declarations (event_id, kg, types, date)
select (select id from _ev where k = v.k), v.kg, v.types, v.date from (values
  ('e-moulin-blanc-nov', 18.4, array['plastique','verre','metal']::text[], '2026-11-21'::date),
  ('e-moulin-blanc-nov', 9.1, array['plastique','megots']::text[], '2026-11-21'::date),
  ('e-moulin-blanc-nov', 22, array['filets','plastique']::text[], '2026-11-21'::date),
  ('e-moulin-blanc-nov', 7.3, array['verre','autre']::text[], '2026-11-21'::date),
  ('e-kerhuon-nov', 31.6, array['plastique','filets','metal']::text[], '2026-11-28'::date),
  ('e-kerhuon-nov', 14.2, array['plastique','verre']::text[], '2026-11-28'::date),
  ('e-kerhuon-nov', 19.8, array['filets','autre']::text[], '2026-11-28'::date),
  ('e-kerhuon-nov', 8.5, array['megots','plastique']::text[], '2026-11-28'::date),
  ('e-kerhuon-nov', 26.4, array['metal','verre','plastique']::text[], '2026-11-28'::date),
  (null::text, 3.4, array['plastique']::text[], '2026-11-30'::date),
  (null::text, 5.9, array['plastique','megots']::text[], '2026-12-04'::date),
  (null::text, 11.2, array['filets']::text[], '2026-12-06'::date),
  (null::text, 4.7, array['verre','plastique']::text[], '2026-12-08'::date),
  (null::text, 15, array['plastique','metal','autre']::text[], '2026-12-10'::date),
  (null::text, 2.2, array['megots']::text[], '2026-12-12'::date),
  (null::text, 28.9, array['plastique','filets','verre']::text[], '2026-12-13'::date),
  (null::text, 6.1, array['plastique','autre']::text[], '2026-12-14'::date)
) as v(k, kg, types, date);
insert into public.reports (lat, lng, niveau, description, confirmations, date) values
  (48.4058, -4.388, 2, 'Plastiques et bouteilles coincés dans la vase à marée basse.', 3, '2026-12-05'::date),
  (48.2788, -4.4235, 3, 'Gros amas de filets de pêche rejetés par la tempête.', 5, '2026-12-09'::date),
  (48.3538, -4.5702, 2, 'Cordages et bouées plastique dans les rochers.', 2, '2026-12-11'::date),
  (48.3992, -4.4285, 1, 'Beaucoup de mégots au bord du sentier côtier.', 1, '2026-12-12'::date),
  (48.3412, -4.4375, 2, 'Polystyrène et bidons échoués dans l''anse.', 2, '2026-12-13'::date),
  (48.2768, -4.5875, 3, 'Déchets de pêche accumulés derrière la digue.', 4, '2026-12-14'::date);
drop table _ev;
