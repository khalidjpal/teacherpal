-- ============================================================================
-- Migration: StagePal — running a class performance of a play.
-- Run once in the Supabase SQL editor (after schema.sql). Safe to re-run.
--
-- New tables (every one owner-scoped, four per-owner RLS policies):
--
--   productions   a play a teacher is putting on ("Romeo and Juliet, spring")
--     id          uuid        primary key
--     owner_id    uuid        -> auth.users.id (cascade delete)
--     name        text        1–80 chars
--     play_key    text        'romeo-juliet' | 'macbeth' | 'custom' (which built-in
--                             play it was made from; the scenes are copied in, so
--                             editing them never touches the built-in data)
--     period_ids  jsonb       the periods it covers, as an array of period ids
--                             (null = every period the teacher teaches)
--     sort_order  integer
--     created_at / updated_at timestamptz
--
--   scenes        one per scene of a production
--     id            uuid      primary key
--     owner_id      uuid      -> auth.users.id (cascade delete)
--     production_id uuid      -> productions.id (cascade delete)
--     act           integer   1–20
--     scene         integer   0–40 (0 = a prologue)
--     location      text      "Capulet's orchard" (0–120 chars)
--     backdrop      text      id of a backdrop drawn by stagepal-backdrops.js
--                             ('street', 'hall', 'orchard', 'cell', 'chamber',
--                              'apothecary', 'tomb', 'heath', 'blank')
--     performed     jsonb     { "<period uuid>": "<ISO time>" } — the periods that
--                             have performed this scene (Perform mode ticks it)
--     sort_order    integer   order in the play
--     created_at    timestamptz
--
--   roles         a character in one scene
--     id            uuid      primary key
--     owner_id      uuid      -> auth.users.id (cascade delete)
--     production_id uuid      -> productions.id (cascade delete)
--     scene_id      uuid      -> scenes.id (cascade delete)
--     name          text      1–60 chars ("Romeo", "Servingman")
--     cut           boolean   true = skipped in this scene (the row greys out)
--     sort_order    integer   order in the scene's cast list
--
--   castings      a student playing a role, in one period (two rows = co-cast)
--     id            uuid      primary key
--     owner_id      uuid      -> auth.users.id (cascade delete)
--     production_id uuid      -> productions.id (cascade delete)
--     role_id       uuid      -> roles.id (cascade delete)
--     period_id     uuid      -> periods.id (cascade delete)
--     student_id    uuid      -> students.id (cascade delete)
--     created_at    timestamptz
--     UNIQUE (role_id, period_id, student_id)
-- ============================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- 1. Tables
-- ---------------------------------------------------------------------------
create table if not exists public.productions (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name        text not null check (length(btrim(name)) between 1 and 80),
  play_key    text not null default 'custom' check (play_key ~ '^[a-z0-9-]{1,40}$'),
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
-- which periods a production covers (added later: safe on an existing table)
alter table public.productions add column if not exists period_ids jsonb
  check (period_ids is null or (jsonb_typeof(period_ids) = 'array' and jsonb_array_length(period_ids) between 1 and 20));
create index if not exists productions_owner_idx on public.productions (owner_id, sort_order);

create table if not exists public.scenes (
  id            uuid primary key default gen_random_uuid(),
  owner_id      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  production_id uuid not null references public.productions(id) on delete cascade,
  act           integer not null check (act between 1 and 20),
  scene         integer not null check (scene between 0 and 40),
  location      text not null default '' check (length(location) <= 120),
  backdrop      text not null default 'blank' check (backdrop ~ '^[a-z0-9-]{1,30}$'),
  performed     jsonb not null default '{}'::jsonb
                  check (jsonb_typeof(performed) = 'object' and pg_column_size(performed) <= 4000),
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now()
);
create index if not exists scenes_production_idx on public.scenes (production_id, sort_order);

create table if not exists public.roles (
  id            uuid primary key default gen_random_uuid(),
  owner_id      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  production_id uuid not null references public.productions(id) on delete cascade,
  scene_id      uuid not null references public.scenes(id) on delete cascade,
  name          text not null check (length(btrim(name)) between 1 and 60),
  cut           boolean not null default false,
  sort_order    integer not null default 0
);
create index if not exists roles_production_idx on public.roles (production_id);
create index if not exists roles_scene_idx on public.roles (scene_id, sort_order);

create table if not exists public.castings (
  id            uuid primary key default gen_random_uuid(),
  owner_id      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  production_id uuid not null references public.productions(id) on delete cascade,
  role_id       uuid not null references public.roles(id) on delete cascade,
  period_id     uuid not null references public.periods(id) on delete cascade,
  student_id    uuid not null references public.students(id) on delete cascade,
  created_at    timestamptz not null default now()
);
create unique index if not exists castings_role_period_student_uidx on public.castings (role_id, period_id, student_id);
-- someone who isn't on the roster, cast by a typed name (added later: safe on an existing table)
alter table public.castings alter column student_id drop not null;
alter table public.castings add column if not exists name text check (name is null or length(btrim(name)) between 1 and 80);
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'castings_who' and conrelid = 'public.castings'::regclass) then
    alter table public.castings add constraint castings_who check ((student_id is not null) <> (name is not null));
  end if;
end $$;
create unique index if not exists castings_role_period_name_uidx on public.castings (role_id, period_id, lower(name)) where student_id is null;
create index if not exists castings_production_idx on public.castings (production_id);
create index if not exists castings_student_idx on public.castings (student_id);

-- ---------------------------------------------------------------------------
-- 2. Row Level Security — the standard four per-owner policies on each table
-- ---------------------------------------------------------------------------
alter table public.productions enable row level security;
alter table public.scenes      enable row level security;
alter table public.roles       enable row level security;
alter table public.castings    enable row level security;

do $$
declare
  t text;
  policy_name text;
begin
  foreach t in array array['productions', 'scenes', 'roles', 'castings'] loop
    policy_name := format('%s owner select', t);
    if not exists (select 1 from pg_policies where schemaname='public' and tablename=t and policyname=policy_name) then
      execute format('create policy %I on public.%I for select to authenticated using (owner_id = auth.uid())', policy_name, t);
    end if;
    policy_name := format('%s owner insert', t);
    if not exists (select 1 from pg_policies where schemaname='public' and tablename=t and policyname=policy_name) then
      execute format('create policy %I on public.%I for insert to authenticated with check (owner_id = auth.uid())', policy_name, t);
    end if;
    policy_name := format('%s owner update', t);
    if not exists (select 1 from pg_policies where schemaname='public' and tablename=t and policyname=policy_name) then
      execute format('create policy %I on public.%I for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid())', policy_name, t);
    end if;
    policy_name := format('%s owner delete', t);
    if not exists (select 1 from pg_policies where schemaname='public' and tablename=t and policyname=policy_name) then
      execute format('create policy %I on public.%I for delete to authenticated using (owner_id = auth.uid())', policy_name, t);
    end if;
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- 3. Check: RLS on and four policies on each table
-- ---------------------------------------------------------------------------
select c.relname as table_name,
       c.relrowsecurity as rls_on,
       (select count(*) from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname) as policies
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relname in ('productions', 'scenes', 'roles', 'castings')
order by c.relname;

notify pgrst, 'reload schema';
