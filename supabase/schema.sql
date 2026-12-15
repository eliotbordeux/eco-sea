-- =====================================================================
-- Eco-Sea - T1b : base de données et tables (Supabase / PostgreSQL)
-- À coller dans Supabase > SQL Editor > New query, puis "Run".
-- =====================================================================

-- ---------- Profils (US0, US4) ----------
create table public.profils (
  id          uuid primary key references auth.users (id) on delete cascade,
  nom         text,
  role        text not null default 'benevole'
              check (role in ('benevole', 'organisateur')),
  created_at  timestamptz not null default now()
);

-- Crée automatiquement un profil à chaque inscription (Supabase Auth)
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profils (id, nom)
  values (new.id, new.raw_user_meta_data ->> 'nom');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ---------- Ramassages (US1, US2, US4) ----------
create table public.ramassages (
  id               bigint generated always as identity primary key,
  titre            text not null,
  description      text,
  date_debut       timestamptz not null,
  lieu             text not null,
  latitude         double precision not null,
  longitude        double precision not null,
  organisateur_id  uuid references public.profils (id) on delete set null,
  created_at       timestamptz not null default now()
);

-- ---------- Inscriptions (US3) ----------
create table public.inscriptions (
  id            bigint generated always as identity primary key,
  benevole_id   uuid not null references public.profils (id) on delete cascade,
  ramassage_id  bigint not null references public.ramassages (id) on delete cascade,
  created_at    timestamptz not null default now(),
  unique (benevole_id, ramassage_id)
);

-- ---------- Signalements (US5) ----------
create table public.signalements (
  id           bigint generated always as identity primary key,
  auteur_id    uuid references public.profils (id) on delete set null,
  photo_url    text,
  description  text,
  latitude     double precision not null,
  longitude    double precision not null,
  created_at   timestamptz not null default now()
);

-- ---------- Déclarations de déchets (US6, US7a) ----------
create table public.declarations (
  id             bigint generated always as identity primary key,
  benevole_id    uuid not null references public.profils (id) on delete cascade,
  ramassage_id   bigint references public.ramassages (id) on delete set null, -- facultatif : collecte individuelle
  kilos          numeric(6,2) not null check (kilos > 0),
  types_dechets  text[] not null default '{}',
  created_at     timestamptz not null default now()
);

-- =====================================================================
-- Sécurité (Row Level Security)
-- =====================================================================
alter table public.profils      enable row level security;
alter table public.ramassages   enable row level security;
alter table public.inscriptions enable row level security;
alter table public.signalements enable row level security;
alter table public.declarations enable row level security;

-- Profils : chacun lit et modifie le sien
create policy "profil_lecture_soi" on public.profils
  for select using (auth.uid() = id);
create policy "profil_maj_soi" on public.profils
  for update using (auth.uid() = id);

-- Ramassages : lecture publique (carte), création réservée aux organisateurs
create policy "ramassages_lecture_publique" on public.ramassages
  for select using (true);
create policy "ramassages_creation_organisateur" on public.ramassages
  for insert with check (
    auth.uid() = organisateur_id
    and exists (select 1 from public.profils p
                where p.id = auth.uid() and p.role = 'organisateur')
  );

-- Inscriptions : lecture publique (nombre de participants), inscription de soi-même
create policy "inscriptions_lecture" on public.inscriptions
  for select using (true);
create policy "inscriptions_soi" on public.inscriptions
  for insert with check (auth.uid() = benevole_id);
create policy "desinscription_soi" on public.inscriptions
  for delete using (auth.uid() = benevole_id);

-- Signalements : lecture publique (carte), création par un utilisateur connecté
create policy "signalements_lecture_publique" on public.signalements
  for select using (true);
create policy "signalements_creation" on public.signalements
  for insert with check (auth.uid() = auteur_id);

-- Déclarations : lecture publique (total de la rade), ajout de ses propres déclarations
create policy "declarations_lecture" on public.declarations
  for select using (true);
create policy "declarations_soi" on public.declarations
  for insert with check (auth.uid() = benevole_id);

-- =====================================================================
-- Droits d'accès de l'API (ajoutés pendant le sprint 1 :
-- sans eux, la clé publique ne pouvait pas lire les tables)
-- Les règles RLS ci-dessus continuent de filtrer les accès.
-- =====================================================================
grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to anon, authenticated;
grant insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;