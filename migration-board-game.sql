-- ============================================================================
-- Migration: BoardPal — each teacher's saved game boards.
-- Run once in the Supabase SQL editor. Safe to re-run.
--
-- New table:
--   board_games
--     id               uuid        primary key
--     owner_id         uuid        -> auth.users.id (cascade delete)
--     name             text        1–80 chars ("Macbeth review")
--     length           integer     20 (Short) | 30 (Standard) | 40 (Long): the number of spaces
--     spaces           jsonb       one entry per space, in order (index 0 = space 1; the
--                                  last one is FINISH):
--                                  [{ "t": "normal" | "question" | "bonus" | "setback" | "skip" | "swap",
--                                     "n": 1-3 (bonus / setback only) }, ...]
--     teams            jsonb       2–6: [{ "name": "Team 1", "color": "red" }, ...]
--                                  (color = an id from the game's preset palette)
--     question_source  jsonb       null = no questions, or { "kind": "sample" },
--                                  { "kind": "quiz", "id": "<quiz_boards.id>" } (a Jeopardy board),
--                                  { "kind": "feud", "id": "<survey_sets.id>" } (a Family Feud set).
--                                  No foreign key: a set that was deleted just reads as "no questions".
--     sort_order       integer     order in the board list
--     created_at       timestamptz
--     updated_at       timestamptz
--
-- The game itself (where each token is, whose turn it is) is not stored here:
-- it lives in the teacher's browser.
-- ============================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- 1. Table
-- ---------------------------------------------------------------------------
create table if not exists public.board_games (
  id               uuid primary key default gen_random_uuid(),
  owner_id         uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name             text not null check (length(btrim(name)) between 1 and 80),
  length           integer not null default 30,
  spaces           jsonb not null default '[]'::jsonb,
  teams            jsonb not null default '[]'::jsonb,
  question_source  jsonb,
  sort_order       integer not null default 0,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index if not exists board_games_owner_idx on public.board_games (owner_id, sort_order);

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'board_games_length') then
    alter table public.board_games
      add constraint board_games_length check (length in (20, 30, 40));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'board_games_spaces_shape') then
    alter table public.board_games
      add constraint board_games_spaces_shape
      check (jsonb_typeof(spaces) = 'array' and jsonb_array_length(spaces) <= 40);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'board_games_teams_shape') then
    alter table public.board_games
      add constraint board_games_teams_shape
      check (jsonb_typeof(teams) = 'array' and jsonb_array_length(teams) <= 6);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'board_games_source_shape') then
    alter table public.board_games
      add constraint board_games_source_shape
      check (question_source is null or jsonb_typeof(question_source) = 'object');
  end if;
  -- a generous cap so one row can't grow without limit
  if not exists (select 1 from pg_constraint where conname = 'board_games_size') then
    alter table public.board_games
      add constraint board_games_size
      check (pg_column_size(spaces) + pg_column_size(teams) <= 20000);
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- 2. Row Level Security — the standard four per-owner policies
-- ---------------------------------------------------------------------------
alter table public.board_games enable row level security;

do $$
declare
  t text := 'board_games';
  policy_name text;
begin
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
end $$;

-- ---------------------------------------------------------------------------
-- 3. Check: RLS on and four policies
-- ---------------------------------------------------------------------------
select c.relname as table_name,
       c.relrowsecurity as rls_on,
       (select count(*) from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname) as policies
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relname = 'board_games';

notify pgrst, 'reload schema';
