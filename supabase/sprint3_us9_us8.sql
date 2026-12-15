-- =====================================================================
-- Eco-Sea - Sprint 3 : modifications de la base (US9 et US8)
-- À coller dans Supabase > SQL Editor, puis "Run" (une seule fois),
-- AVANT la maintenance Supabase de 15 h 15.
-- =====================================================================

-- ---------- US9 : confirmer un signalement ----------
create table if not exists public.confirmations (
  id              bigint generated always as identity primary key,
  signalement_id  bigint not null references public.signalements (id) on delete cascade,
  benevole_id     uuid not null references public.profils (id) on delete cascade,
  created_at      timestamptz not null default now(),
  unique (signalement_id, benevole_id)
);

alter table public.confirmations enable row level security;

create policy "confirmations_lecture" on public.confirmations
  for select using (true);
create policy "confirmations_ajout_soi" on public.confirmations
  for insert with check (auth.uid() = benevole_id);
create policy "confirmations_retrait_soi" on public.confirmations
  for delete using (auth.uid() = benevole_id);

grant select on public.confirmations to anon, authenticated;
grant insert, delete on public.confirmations to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- ---------- US8 : matériel apporté lors de l'inscription ----------
alter table public.inscriptions
  add column if not exists materiel text[] not null default '{}';
