-- Eco-Sea : schéma Supabase (à exécuter dans SQL Editor, une seule fois).
-- Sécurité : RLS activée partout ; la clé "anon" ne donne que ce que les politiques autorisent.

create extension if not exists pgcrypto;

-- ───────── Profils (liés à auth.users) ─────────
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  nom text not null default '',
  role text not null default 'benevole' check (role in ('benevole', 'organisateur')),
  created_at timestamptz not null default now()
);

-- Création automatique du profil. Le rôle est TOUJOURS « benevole » à l'inscription :
-- pour passer quelqu'un organisateur : update public.profiles set role='organisateur' where email='...';
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, nom)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'nom', ''));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.is_organisateur() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'organisateur');
$$;

-- ───────── Tables ─────────
create table public.events (
  id uuid primary key default gen_random_uuid(),
  titre text not null,
  lieu text not null,
  lat double precision not null check (lat between -90 and 90),
  lng double precision not null check (lng between -180 and 180),
  date date not null,
  debut time not null,
  fin time not null,
  description text not null default '',
  modalites text not null default '',
  places integer not null check (places > 0),
  organisateur_id uuid references public.profiles(id) on delete set null,
  organisateur_nom text not null default '',
  created_at timestamptz not null default now()
);

create table public.registrations (
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  materiel text[] not null default '{}',   -- US8 : gants, sacs, pinces
  created_at timestamptz not null default now(),
  primary key (event_id, user_id)
);

create table public.declarations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,  -- null = donnée de démonstration anonyme
  event_id uuid references public.events(id) on delete set null,
  kg numeric(7,1) not null check (kg > 0 and kg <= 5000),
  types text[] not null check (cardinality(types) > 0
    and types <@ array['plastique','verre','metal','megots','filets','autre']),
  date date not null default current_date,
  created_at timestamptz not null default now()
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  lat double precision not null check (lat between -90 and 90),
  lng double precision not null check (lng between -180 and 180),
  niveau smallint not null check (niveau between 1 and 3),
  description text not null default '' check (char_length(description) <= 1000),
  photo_url text,
  confirmations integer not null default 0,
  date date not null default current_date,
  created_at timestamptz not null default now()
);

create table public.report_confirmations (   -- US9 : un utilisateur confirme une seule fois
  report_id uuid not null references public.reports(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  primary key (report_id, user_id)
);

create index on public.registrations (user_id);
create index on public.declarations (user_id);
create index on public.declarations (event_id);
create index on public.events (date);

-- ───────── Places limitées ─────────
create function public.check_places() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.registrations where event_id = new.event_id)
     >= (select places from public.events where id = new.event_id) then
    raise exception 'Ce ramassage est complet.';
  end if;
  return new;
end $$;
create trigger registrations_places before insert on public.registrations
  for each row execute function public.check_places();

-- ───────── Agrégats publics (sans exposer les lignes personnelles) ─────────
create view public.event_counts as
  select event_id, count(*)::int as inscrits from public.registrations group by event_id;
-- (vue exécutée avec les droits du propriétaire : seul le total par événement est visible)

create function public.stats_rade() returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'total_kg', coalesce((select sum(kg) from public.declarations), 0),
    'par_type', coalesce((
      select json_object_agg(t, round(k::numeric, 1)) from (
        select t, sum(kg / cardinality(types)) as k
        from public.declarations, unnest(types) as t group by t) s), '{}'::json));
$$;

create function public.confirm_report(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null then raise exception 'Connexion requise'; end if;
  insert into public.report_confirmations (report_id, user_id) values (p_id, (select auth.uid()))
    on conflict do nothing;
  update public.reports set confirmations = (select count(*) from public.report_confirmations where report_id = p_id)
    where id = p_id;
end $$;

-- ───────── RLS ─────────
alter table public.profiles enable row level security;
alter table public.events enable row level security;
alter table public.registrations enable row level security;
alter table public.declarations enable row level security;
alter table public.reports enable row level security;
alter table public.report_confirmations enable row level security;

-- profiles : chacun lit/modifie son profil ; le rôle ne peut pas être changé par l'utilisateur
create policy "profil: lecture du sien" on public.profiles for select to authenticated
  using (id = (select auth.uid()));
create policy "profil: modification du sien" on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()) and role = (select p.role from public.profiles p where p.id = (select auth.uid())));

-- events : lecture publique ; création/modification réservées aux organisateurs (pour leurs événements)
create policy "events: lecture publique" on public.events for select to anon, authenticated using (true);
create policy "events: création organisateur" on public.events for insert to authenticated
  with check (public.is_organisateur() and organisateur_id = (select auth.uid()));
create policy "events: modification par son organisateur" on public.events for update to authenticated
  using (organisateur_id = (select auth.uid())) with check (organisateur_id = (select auth.uid()));
create policy "events: suppression par son organisateur" on public.events for delete to authenticated
  using (organisateur_id = (select auth.uid()));

-- registrations : on voit/crée/supprime les siennes ; l'organisateur voit celles de ses événements
create policy "inscriptions: les miennes" on public.registrations for select to authenticated
  using (user_id = (select auth.uid())
         or exists (select 1 from public.events e where e.id = event_id and e.organisateur_id = (select auth.uid())));
create policy "inscriptions: m'inscrire" on public.registrations for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "inscriptions: modifier la mienne" on public.registrations for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "inscriptions: me désinscrire" on public.registrations for delete to authenticated
  using (user_id = (select auth.uid()));

-- declarations : on voit/crée les siennes (le total rade passe par stats_rade())
create policy "declarations: les miennes" on public.declarations for select to authenticated
  using (user_id = (select auth.uid()));
create policy "declarations: créer la mienne" on public.declarations for insert to authenticated
  with check (user_id = (select auth.uid()));

-- reports : lecture publique (carte) ; création connectée ; modification/suppression par l'auteur
create policy "signalements: lecture publique" on public.reports for select to anon, authenticated using (true);
create policy "signalements: créer" on public.reports for insert to authenticated
  with check (user_id = (select auth.uid()) and confirmations = 0);
create policy "signalements: supprimer le mien" on public.reports for delete to authenticated
  using (user_id = (select auth.uid()));

create policy "confirmations: lecture des miennes" on public.report_confirmations for select to authenticated
  using (user_id = (select auth.uid()));
-- (l'insertion passe uniquement par confirm_report())

grant select on public.event_counts to anon, authenticated;
revoke execute on function public.confirm_report(uuid) from public, anon;
grant execute on function public.confirm_report(uuid) to authenticated;
grant execute on function public.stats_rade() to anon, authenticated;

-- ───────── Stockage des photos de signalement ─────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 1048576, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- lecture publique (bucket public) ; dépôt uniquement dans son propre dossier <user_id>/...
create policy "photos: dépôt dans son dossier" on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "photos: suppression dans son dossier" on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
