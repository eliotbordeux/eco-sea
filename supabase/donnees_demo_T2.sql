-- =====================================================================
-- Eco-Sea - T2 : données de démonstration sur de vrais lieux de la rade
-- À coller dans Supabase > SQL Editor, puis "Run" (une seule fois).
--
-- Prérequis : au moins un compte avec le rôle « organisateur ».
-- Toutes les données sont rattachées à ce compte.
-- Coordonnées approximatives (générées avec l'IA) : vérifier sur la carte
-- et corriger dans le Table Editor si un point tombe dans l'eau.
-- =====================================================================

do $$
declare
  orga uuid;
begin
  select id into orga from public.profils where role = 'organisateur' limit 1;
  if orga is null then
    raise exception 'Aucun organisateur : passez d''abord un compte en organisateur.';
  end if;

  -- ---------- Ramassages à venir ----------
  insert into public.ramassages (titre, description, date_debut, lieu, latitude, longitude, organisateur_id) values
  ('Grand nettoyage du Moulin Blanc',
   'Rendez-vous devant le poste de secours. Gants et sacs fournis, prévoir des bottes.',
   date_trunc('day', now()) + interval '3 days 10 hours', 'Plage du Moulin Blanc, Brest', 48.3936, -4.4316, orga),
  ('Ramassage à Sainte-Anne-du-Portzic',
   'Ramassage familial, adapté aux enfants. Pinces disponibles sur place.',
   date_trunc('day', now()) + interval '6 days 14 hours', 'Plage de Sainte-Anne-du-Portzic, Brest', 48.3588, -4.5520, orga),
  ('Plage du Minou propre',
   'Accès par le parking du phare. Attention aux rochers glissants.',
   date_trunc('day', now()) + interval '10 days 9 hours 30 minutes', 'Plage du Minou, Plouzané', 48.3418, -4.6125, orga),
  ('Nettoyage du port du Château',
   'Collecte le long des quais et des pontons, en lien avec la capitainerie.',
   date_trunc('day', now()) + interval '13 days 10 hours', 'Port du Château, Brest', 48.3790, -4.4945, orga),
  ('Ramassage au Relecq-Kerhuon',
   'Bords de l''Elorn, sous le pont Albert-Louppe.',
   date_trunc('day', now()) + interval '17 days 14 hours', 'Anse de Kerhuon, Le Relecq-Kerhuon', 48.4000, -4.3960, orga),
  ('Nettoyage de l''anse du Fret',
   'Côté presqu''île de Crozon. Covoiturage possible depuis Brest.',
   date_trunc('day', now()) + interval '20 days 10 hours', 'Le Fret, Crozon', 48.2835, -4.5095, orga),
  ('Ramassage à Landévennec',
   'Fond de rade, à proximité de l''abbaye. Beaucoup de déchets flottants ramenés par l''Aulne.',
   date_trunc('day', now()) + interval '24 days 9 hours', 'Landévennec', 48.2915, -4.2680, orga);

  -- ---------- Ramassages passés (historique) ----------
  insert into public.ramassages (titre, description, date_debut, lieu, latitude, longitude, organisateur_id) values
  ('Nettoyage d''automne au Moulin Blanc',
   'Opération réalisée avec une école primaire de Brest.',
   date_trunc('day', now()) - interval '25 days' + interval '10 hours', 'Plage du Moulin Blanc, Brest', 48.3930, -4.4300, orga),
  ('Ramassage de la plage de Lanvéoc',
   'Nombreux filets et cordages après la tempête.',
   date_trunc('day', now()) - interval '12 days' + interval '14 hours', 'Plage de Lanvéoc', 48.2885, -4.4600, orga);

  -- ---------- Zones polluées signalées ----------
  insert into public.signalements (auteur_id, description, latitude, longitude, created_at) values
  (orga, 'Nombreux plastiques et bouteilles en haut de plage après la marée.', 48.3940, -4.4335, now() - interval '2 days'),
  (orga, 'Filets de pêche emmêlés dans les rochers.', 48.3425, -4.6140, now() - interval '4 days'),
  (orga, 'Mégots en grande quantité près du parking.', 48.3595, -4.5505, now() - interval '1 day'),
  (orga, 'Polystyrène et morceaux de bouées le long des pontons.', 48.3785, -4.4930, now() - interval '6 days'),
  (orga, 'Accumulation de déchets flottants dans l''anse.', 48.4005, -4.3980, now() - interval '3 days'),
  (orga, 'Sacs plastiques coincés dans la végétation du littoral.', 48.2840, -4.5080, now() - interval '8 days'),
  (orga, 'Débris de cordages et de casiers sur la grève.', 48.2890, -4.4615, now() - interval '5 days'),
  (orga, 'Bidons et emballages ramenés par l''Aulne.', 48.2920, -4.2700, now() - interval '9 days');

  -- ---------- Collectes déclarées (pour la page Impact) ----------
  insert into public.declarations (benevole_id, ramassage_id, kilos, types_dechets, created_at)
  select orga, r.id, d.kilos, d.types, d.quand
  from (values
    ('Nettoyage d''automne au Moulin Blanc', 12.5, array['Plastique','Mégots','Verre'], now() - interval '25 days'),
    ('Ramassage de la plage de Lanvéoc',      18.0, array['Filets et cordages','Plastique'], now() - interval '12 days')
  ) as d(titre, kilos, types, quand)
  join public.ramassages r on r.titre = d.titre;

  insert into public.declarations (benevole_id, ramassage_id, kilos, types_dechets, created_at) values
  (orga, null, 1.2, array['Plastique','Mégots'], now() - interval '20 days'),
  (orga, null, 0.8, array['Verre'],              now() - interval '15 days'),
  (orga, null, 2.3, array['Plastique','Métal'],  now() - interval '7 days'),
  (orga, null, 1.5, array['Mégots','Papier et carton'], now() - interval '2 days');
end $$;
