-- ============================================================================
-- TeacherPal schema — run this in the Supabase SQL editor.
--
-- **Multi-tenant.** Every table has owner_id (uuid → auth.users.id, default
-- auth.uid()), and RLS restricts each authenticated user to their own rows.
-- The anon role has no access to any table in this file. Login flow lives
-- in shared.js (Supabase Auth email/password); accounts are created in the
-- Supabase dashboard (no public sign-up).
--
-- Any NEW table added later MUST:
--   1. include  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade
--   2. enable RLS
--   3. add the four per-owner policies (see the DO block at the bottom)
--   4. include owner_id in any per-user uniqueness constraint
--
-- Tables and columns:
--
--   periods
--     id          uuid        primary key
--     owner_id    uuid        -> auth.users.id (cascade delete)
--     name        text        e.g. "Period 3", "Block B"
--     sort_order  integer     display order on selectors
--     course_id   uuid        -> courses.id (set null on delete); the course this period teaches
--     created_at  timestamptz
--
--   courses                     (what a teacher teaches; several periods can share one)
--     id          uuid        primary key
--     owner_id    uuid        -> auth.users.id (cascade delete)
--     name        text        "English 9"; UNIQUE (owner_id, lower(name))
--     sort_order  integer
--     created_at  timestamptz
--
--   students
--     id          uuid        primary key
--     owner_id    uuid        -> auth.users.id (cascade delete)
--     period_id   uuid        -> periods.id (cascade delete)
--     name        text
--     sort_order  integer     display order within the period
--     roster_number integer   1–999, nullable: a hand-set roster number (Aeries);
--                             empty = numbered alphabetically by last name
--     created_at  timestamptz
--
--   room_layouts                (LEGACY — the old shared room per OWNER; key = 'default'.
--                                No longer written; every arrangement owns its desks.
--                                per (key, owner_id) — teachers don't share)
--     id          uuid        primary key
--     owner_id    uuid        -> auth.users.id (cascade delete)
--     key         text        default 'default'; UNIQUE (key, owner_id)
--     layout      jsonb       { version, grid, front: {x,y,w,h,rotation?}, pieces: [{ id, type, x, y, rotation }] }
--     updated_at  timestamptz
--
--   seat_assignments            (LEGACY — one row per period. No longer written;
--                                read only as a fallback before
--                                seating_arrangements exists)
--     id          uuid        primary key
--     owner_id    uuid        -> auth.users.id (cascade delete)
--     period_id   uuid        -> periods.id (cascade delete), UNIQUE
--     assignments jsonb       { "<pieceId>:<seatIndex>": "<student uuid>", ... }
--     updated_at  timestamptz
--
--   seating_arrangements        (named seating charts, several per period;
--                                at most one active = what Attendance shows)
--     id          uuid        primary key
--     owner_id    uuid        -> auth.users.id (cascade delete)
--     period_id   uuid        -> periods.id (cascade delete)
--     name        text        UNIQUE (period_id, lower(name))
--     assignments jsonb       { "<pieceId>:<seatIndex>": "<student uuid>", ... }
--     layout      jsonb       THIS arrangement's own desks (room_layouts shape); null only on
--                             rows from before migration-arrangement-layouts.sql
--     is_active   boolean     UNIQUE (period_id) WHERE is_active
--     created_at  timestamptz
--     updated_at  timestamptz
--     RPC set_active_seating_arrangement(p_id uuid) swaps the active one
--
--   seating_rules               (one row per period AND scope — seating rules and
--                                grouping rules are separate data sets)
--     id          uuid        primary key
--     owner_id    uuid        -> auth.users.id (cascade delete)
--     period_id   uuid        -> periods.id (cascade delete)
--     scope       text        'seating' | 'grouping'; UNIQUE (period_id, scope)
--     rules       jsonb       [{ id, type, a, b?, hard }] in priority order
--                             seating types: apart|together|close|front|back
--                             grouping types: apart|together|close
--     use_formula boolean     this scope's "Formula on/off" toggle
--     updated_at  timestamptz
--
--   pick_lists                  (Name Wheel: named rotations per period, e.g. "Board work")
--     id          uuid        primary key
--     owner_id    uuid        -> auth.users.id (cascade delete)
--     period_id   uuid        -> periods.id (cascade delete)
--     name        text        1–40 chars; UNIQUE (period_id, lower(name))
--     sort_order  integer
--     created_at  timestamptz
--
--   pick_list_picks             (one row per student picked on a list; reset = delete them)
--     id          uuid        primary key
--     owner_id    uuid        -> auth.users.id (cascade delete)
--     list_id     uuid        -> pick_lists.id (cascade delete)
--     student_id  uuid        -> students.id (cascade delete); UNIQUE (list_id, student_id)
--     picked_at   timestamptz when they were called
--     manual      boolean     marked by hand rather than by the wheel
--
--   survey_questions            (Family Feud: the old one-bank model; read only
--                                when survey_sets is missing)
--     id          uuid        primary key
--     owner_id    uuid        -> auth.users.id (cascade delete)
--     question    text        1–300 chars
--     answers     jsonb       [{ text, points }], 1–8, highest points first
--     sort_order  integer     order in the game and the editor
--     created_at  timestamptz
--     updated_at  timestamptz
--
--   survey_sets                 (Family Feud: each teacher's named question sets)
--     id          uuid        primary key
--     owner_id    uuid        -> auth.users.id (cascade delete)
--     name        text        1–60 chars
--     questions   jsonb       [{ id, question, answers: [{ text, points }] 1–8, auto? }], up to 100
--     sort_order  integer     order in the set lists
--     created_at  timestamptz
--     updated_at  timestamptz
--
--   quiz_boards                 (Jeopardy: each teacher's saved boards)
--     id          uuid        primary key
--     owner_id    uuid        -> auth.users.id (cascade delete)
--     name        text        1–80 chars ("Macbeth")
--     categories  jsonb       up to 6 × { name, clues: [{ q, a, double }] x5 };
--                             a clue's value comes from its row (100–500)
--     sort_order  integer     order in the board list
--     created_at  timestamptz
--     updated_at  timestamptz
--
--   board_games                 (BoardPal: each teacher's saved game boards)
--     id               uuid        primary key
--     owner_id         uuid        -> auth.users.id (cascade delete)
--     name             text        1–80 chars
--     length           integer     20 | 30 | 40 spaces
--     spaces           jsonb       one per space: [{ t: normal|question|bonus|setback|skip|swap, n?: 1-3 }]
--     teams            jsonb       2–6 × { name, color }
--     question_source  jsonb       null | { kind: 'sample' } | { kind: 'quiz'|'feud', id }
--     sort_order       integer     order in the board list
--     created_at       timestamptz
--     updated_at       timestamptz
--
--   scoreboards                 (the Leaderboard: a standalone scorekeeper)
--     id          uuid        primary key
--     owner_id    uuid        -> auth.users.id (cascade delete)
--     name        text        1–80 chars
--     kind        text        'teams' | 'students'
--     entries     jsonb       [{ id, name, score, members: [{ id, name }], sid? }] (≤ 200)
--     sort_mode   text        'score' | 'order'
--     buttons     jsonb       the quick-add buttons, e.g. [1, 5, 10, -1] (1–6)
--     start_score integer     the score every entry starts at (and Reset goes back to)
--     period_id   uuid        -> periods.id (set null): the class it was set up from
--     created_at  timestamptz
--     updated_at  timestamptz
--
--   productions / scenes / roles / castings   (StagePal: a class performance of a play;
--                                see migration-stagepal.sql for every column)
--     productions  id, name, play_key, period_ids (jsonb array of period ids, null = all), sort_order, created_at, updated_at
--     scenes       id, production_id, act, scene, location, backdrop,
--                  performed jsonb { periodId: iso }, sort_order, created_at
--     roles        id, production_id, scene_id, name, cut, sort_order
--     castings     id, production_id, role_id, period_id, student_id, created_at
--                  UNIQUE (role_id, period_id, student_id); two rows = co-cast
--
--   attendance                  (one row per period AND date; present students
--                                are not stored)
--     id          uuid        primary key
--     owner_id    uuid        -> auth.users.id (cascade delete)
--     period_id   uuid        -> periods.id (cascade delete)
--     date        date        UNIQUE (period_id, date)
--     marks       jsonb       { "<student uuid>": { status: 'absent'|'tardy', at: ISO } }
--     updated_at  timestamptz
--
--   lesson_plans                (one row per COURSE and date; a period row = that period's own plan)
--     id          uuid        primary key
--     owner_id    uuid        -> auth.users.id (cascade delete)
--     course_id   uuid        -> courses.id (cascade delete); UNIQUE (course_id, date)
--     period_id   uuid        -> periods.id (cascade delete); UNIQUE (period_id, date)
--                             exactly one of course_id / period_id is set
--     date        date
--     objective   text
--     agenda      jsonb       [{ id, text, minutes|null, done }] in order
--     materials   text
--     homework    text
--     notes       text
--     updated_at  timestamptz
--
--   lesson_attachments          (files + links on a period's day; see migration-lesson-attachments.sql)
--     id           uuid       primary key
--     owner_id     uuid       -> auth.users.id (cascade delete)
--     course_id    uuid       -> courses.id (cascade delete)   } exactly one is set,
--     period_id    uuid       -> periods.id (cascade delete)   } like lesson_plans
--     date         date       the plan's day (no FK to lesson_plans — a file can come first)
--     kind         text       'file' | 'link'
--     name         text       original file name / link title
--     storage_path text       files: <owner uid>/<period id>/<date>/<id>.<ext> in bucket lesson-files
--     url          text       links: http(s) URL
--     mime         text       files: Content-Type
--     size         bigint     files: bytes
--     sort_order   integer
--     created_at   timestamptz
--
--   storage bucket lesson-files (private, 50 MB/file; policies: own uid folder only)
--
--   bathroom_log                (one row per trip; in_at null while out)
--     id          uuid        primary key
--     owner_id    uuid        -> auth.users.id (cascade delete)
--     period_id   uuid        -> periods.id (cascade delete)
--     student_id  uuid        -> students.id (cascade delete)
--     date        date
--     out_at      timestamptz
--     in_at       timestamptz null
--     manual      boolean     true = a tally, not a timed trip (count passes, no time)
--     quarter     text        'Q1'..'Q4' on manual rows (trips derive it from date)
--     count       integer     passes used (manual rows); 1 for trips
--     created_at  timestamptz
--
--   schedule_overrides          (one row per date PER OWNER that doesn't
--                                follow the weekday default bell schedule)
--     id           uuid        primary key
--     owner_id     uuid        -> auth.users.id (cascade delete)
--     date         date        UNIQUE (date, owner_id)
--     schedule     text        early_release | regular | minimum | double_second |
--                              homecoming | finals | no_school
--     finals_pair  text        '1-2' | '3-4' | '5-6' — required iff schedule = finals
--     note         text
--     created_at   timestamptz
--
-- Safe to re-run: uses IF NOT EXISTS for tables, indexes, and DO blocks for
-- policies. This file is the canonical *current* state. If you already have
-- a project running the old anon-only schema, use migration-auth.sql to
-- upgrade in place rather than dropping tables.
-- ============================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.periods (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name        text not null,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now()
);
create index if not exists periods_owner_idx on public.periods(owner_id);

create table if not exists public.courses (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name        text not null check (length(btrim(name)) between 1 and 80),
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now()
);
create unique index if not exists courses_owner_name_uidx on public.courses (owner_id, lower(name));
create index if not exists courses_owner_idx on public.courses (owner_id);

alter table public.periods add column if not exists course_id uuid references public.courses(id) on delete set null;
create index if not exists periods_course_idx on public.periods (course_id);

create table if not exists public.students (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  period_id   uuid not null references public.periods(id) on delete cascade,
  name        text not null,
  sort_order  integer not null default 0,
  roster_number integer check (roster_number between 1 and 999),
  created_at  timestamptz not null default now()
);
alter table public.students add column if not exists roster_number integer;
create index if not exists students_period_id_idx on public.students(period_id);
create index if not exists students_owner_idx on public.students(owner_id);

create table if not exists public.room_layouts (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  key         text not null default 'default',
  layout      jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);
create unique index if not exists room_layouts_key_owner_uidx on public.room_layouts (key, owner_id);
create index if not exists room_layouts_owner_idx on public.room_layouts(owner_id);

create table if not exists public.seat_assignments (
  id           uuid primary key default gen_random_uuid(),
  owner_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  period_id    uuid not null unique references public.periods(id) on delete cascade,
  assignments  jsonb not null default '{}'::jsonb,
  updated_at   timestamptz not null default now()
);
create index if not exists seat_assignments_owner_idx on public.seat_assignments(owner_id);

create table if not exists public.seating_arrangements (
  id           uuid primary key default gen_random_uuid(),
  owner_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  period_id    uuid not null references public.periods(id) on delete cascade,
  name         text not null check (length(btrim(name)) between 1 and 60),
  assignments  jsonb not null default '{}'::jsonb,
  layout       jsonb,
  is_active    boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists seating_arrangements_owner_idx on public.seating_arrangements (owner_id);
create index if not exists seating_arrangements_period_idx on public.seating_arrangements (period_id);
create unique index if not exists seating_arrangements_period_name_uidx on public.seating_arrangements (period_id, lower(name));
create unique index if not exists seating_arrangements_one_active_uidx on public.seating_arrangements (period_id) where is_active;

-- Make one arrangement active and the rest of its period not, in one
-- transaction. SECURITY INVOKER: RLS limits it to the caller's own rows.
create or replace function public.set_active_seating_arrangement(p_id uuid)
returns void
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_period uuid;
begin
  select period_id into v_period from public.seating_arrangements where id = p_id;
  if v_period is null then
    raise exception 'arrangement not found' using errcode = 'P0002';
  end if;
  update public.seating_arrangements set is_active = false where period_id = v_period and is_active and id <> p_id;
  update public.seating_arrangements set is_active = true where id = p_id;
end;
$$;
revoke all on function public.set_active_seating_arrangement(uuid) from public;
grant execute on function public.set_active_seating_arrangement(uuid) to authenticated;

create table if not exists public.seating_rules (
  id           uuid primary key default gen_random_uuid(),
  owner_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  period_id    uuid not null references public.periods(id) on delete cascade,
  scope        text not null default 'seating' check (scope in ('seating', 'grouping')),
  rules        jsonb not null default '[]'::jsonb,
  use_formula  boolean not null default false,
  updated_at   timestamptz not null default now(),
  unique (period_id, scope)
);
create index if not exists seating_rules_owner_idx on public.seating_rules(owner_id);

create table if not exists public.attendance (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  period_id   uuid not null references public.periods(id) on delete cascade,
  date        date not null,
  marks       jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now(),
  unique (period_id, date)
);
create index if not exists attendance_date_idx  on public.attendance (date);
create index if not exists attendance_owner_idx on public.attendance (owner_id);

create table if not exists public.lesson_plans (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  period_id   uuid not null references public.periods(id) on delete cascade,
  date        date not null,
  objective   text not null default '',
  agenda      jsonb not null default '[]'::jsonb,
  materials   text not null default '',
  homework    text not null default '',
  notes       text not null default '',
  updated_at  timestamptz not null default now(),
  unique (period_id, date)
);
create index if not exists lesson_plans_date_idx  on public.lesson_plans (date);
create index if not exists lesson_plans_owner_idx on public.lesson_plans (owner_id);
-- course plans (course_id) vs a period's own plan (period_id): exactly one
alter table public.lesson_plans add column if not exists course_id uuid references public.courses(id) on delete cascade;
alter table public.lesson_plans alter column period_id drop not null;
create index if not exists lesson_plans_course_idx on public.lesson_plans (course_id);
do $
begin
  if not exists (select 1 from pg_constraint where conname = 'lesson_plans_course_date_key') then
    alter table public.lesson_plans add constraint lesson_plans_course_date_key unique (course_id, date);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'lesson_plans_one_owner') then
    alter table public.lesson_plans add constraint lesson_plans_one_owner check (num_nonnulls(course_id, period_id) = 1);
  end if;
end $;

create table if not exists public.lesson_attachments (
  id            uuid primary key default gen_random_uuid(),
  owner_id      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  period_id     uuid not null references public.periods(id) on delete cascade,
  date          date not null,
  kind          text not null check (kind in ('file', 'link')),
  name          text not null check (length(name) between 1 and 300),
  storage_path  text,
  url           text,
  mime          text,
  size          bigint check (size is null or size >= 0),
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  constraint lesson_attachments_shape check (
    (kind = 'file' and storage_path is not null and url is null
       and split_part(storage_path, '/', 1) = owner_id::text)
    or
    (kind = 'link' and url ~* '^https?://' and storage_path is null)
  )
);
create index if not exists lesson_attachments_period_date_idx on public.lesson_attachments (period_id, date);
create index if not exists lesson_attachments_owner_idx       on public.lesson_attachments (owner_id);
create index if not exists lesson_attachments_date_idx        on public.lesson_attachments (date);
alter table public.lesson_attachments add column if not exists course_id uuid references public.courses(id) on delete cascade;
alter table public.lesson_attachments alter column period_id drop not null;
create index if not exists lesson_attachments_course_date_idx on public.lesson_attachments (course_id, date);
do $
begin
  if not exists (select 1 from pg_constraint where conname = 'lesson_attachments_one_owner') then
    alter table public.lesson_attachments add constraint lesson_attachments_one_owner check (num_nonnulls(course_id, period_id) = 1);
  end if;
end $;

create table if not exists public.bathroom_log (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  period_id   uuid not null references public.periods(id) on delete cascade,
  student_id  uuid not null references public.students(id) on delete cascade,
  date        date not null,
  out_at      timestamptz not null default now(),
  in_at       timestamptz,
  manual      boolean not null default false,
  quarter     text check (quarter in ('Q1', 'Q2', 'Q3', 'Q4')),
  count       integer not null default 1 check (count >= 0),
  created_at  timestamptz not null default now()
);
create index if not exists bathroom_log_period_date_idx on public.bathroom_log (period_id, date);
create index if not exists bathroom_log_student_idx on public.bathroom_log (student_id);
create index if not exists bathroom_log_owner_idx   on public.bathroom_log (owner_id);
create unique index if not exists bathroom_log_manual_owner_uidx
  on public.bathroom_log (owner_id, student_id, quarter) where manual;

create table if not exists public.pick_lists (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  period_id   uuid not null references public.periods(id) on delete cascade,
  name        text not null check (length(btrim(name)) between 1 and 40),
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now()
);
create index if not exists pick_lists_owner_idx  on public.pick_lists (owner_id);
create index if not exists pick_lists_period_idx on public.pick_lists (period_id);
create unique index if not exists pick_lists_period_name_uidx on public.pick_lists (period_id, lower(name));

create table if not exists public.pick_list_picks (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  list_id     uuid not null references public.pick_lists(id) on delete cascade,
  student_id  uuid not null references public.students(id) on delete cascade,
  picked_at   timestamptz not null default now(),
  manual      boolean not null default false
);
create index if not exists pick_list_picks_owner_idx on public.pick_list_picks (owner_id);
create unique index if not exists pick_list_picks_list_student_uidx on public.pick_list_picks (list_id, student_id);
create index if not exists pick_list_picks_student_idx on public.pick_list_picks (student_id);

create table if not exists public.survey_questions (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  question    text not null check (length(btrim(question)) between 1 and 300),
  answers     jsonb not null default '[]'::jsonb
                check (jsonb_typeof(answers) = 'array' and jsonb_array_length(answers) between 1 and 8),
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists survey_questions_owner_idx on public.survey_questions (owner_id, sort_order);

create table if not exists public.survey_sets (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name        text not null check (length(btrim(name)) between 1 and 60),
  questions   jsonb not null default '[]'::jsonb
                check (jsonb_typeof(questions) = 'array' and jsonb_array_length(questions) <= 100
                       and pg_column_size(questions) <= 300000),
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists survey_sets_owner_idx on public.survey_sets (owner_id, sort_order);

create table if not exists public.quiz_boards (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name        text not null check (length(btrim(name)) between 1 and 80),
  categories  jsonb not null default '[]'::jsonb
                check (jsonb_typeof(categories) = 'array' and jsonb_array_length(categories) <= 6
                       and pg_column_size(categories) <= 200000),
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists quiz_boards_owner_idx on public.quiz_boards (owner_id, sort_order);

create table if not exists public.board_games (
  id               uuid primary key default gen_random_uuid(),
  owner_id         uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name             text not null check (length(btrim(name)) between 1 and 80),
  length           integer not null default 30 check (length in (20, 30, 40)),
  spaces           jsonb not null default '[]'::jsonb
                     check (jsonb_typeof(spaces) = 'array' and jsonb_array_length(spaces) <= 40),
  teams            jsonb not null default '[]'::jsonb
                     check (jsonb_typeof(teams) = 'array' and jsonb_array_length(teams) <= 6),
  question_source  jsonb check (question_source is null or jsonb_typeof(question_source) = 'object'),
  sort_order       integer not null default 0,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index if not exists board_games_owner_idx on public.board_games (owner_id, sort_order);

create table if not exists public.scoreboards (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name        text not null check (length(btrim(name)) between 1 and 80),
  kind        text not null default 'teams' check (kind in ('teams', 'students')),
  entries     jsonb not null default '[]'::jsonb
                check (jsonb_typeof(entries) = 'array' and jsonb_array_length(entries) <= 200
                       and pg_column_size(entries) <= 200000),
  sort_mode   text not null default 'score' check (sort_mode in ('score', 'order')),
  buttons     jsonb not null default '[1, 5, 10, -1]'::jsonb
                check (jsonb_typeof(buttons) = 'array' and jsonb_array_length(buttons) between 1 and 6),
  start_score integer not null default 0 check (start_score between -1000000 and 1000000),
  period_id   uuid references public.periods(id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists scoreboards_owner_idx on public.scoreboards (owner_id, updated_at desc);

-- StagePal (also in migration-stagepal.sql)
create table if not exists public.productions (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name        text not null check (length(btrim(name)) between 1 and 80),
  play_key    text not null default 'custom' check (play_key ~ '^[a-z0-9-]{1,40}
create table if not exists public.schedule_overrides (
  id           uuid primary key default gen_random_uuid(),
  owner_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  date         date not null,
  schedule     text not null check (schedule in (
                 'early_release', 'regular', 'minimum', 'double_second',
                 'homecoming', 'finals', 'no_school')),
  finals_pair  text check (finals_pair in ('1-2', '3-4', '5-6')),
  note         text,
  created_at   timestamptz not null default now(),
  check ((schedule = 'finals') = (finals_pair is not null))
);
create unique index if not exists schedule_overrides_date_owner_uidx on public.schedule_overrides (date, owner_id);
create index if not exists schedule_overrides_owner_idx on public.schedule_overrides (owner_id);

-- ---------------------------------------------------------------------------
-- Row Level Security. Every table locks down to authenticated users, filtered
-- by owner_id = auth.uid(). No anon access anywhere in this file — the
-- if any future student-facing pages need tables, they'd live outside this
-- schema and get their own narrow anon policies (never grant anon access
-- to any of the teacher-owned tables above).
-- ---------------------------------------------------------------------------

alter table public.periods            enable row level security;
alter table public.courses            enable row level security;
alter table public.students           enable row level security;
alter table public.room_layouts       enable row level security;
alter table public.seat_assignments   enable row level security;
alter table public.seating_arrangements enable row level security;
alter table public.seating_rules      enable row level security;
alter table public.attendance         enable row level security;
alter table public.lesson_plans       enable row level security;
alter table public.lesson_attachments enable row level security;
alter table public.bathroom_log       enable row level security;
alter table public.schedule_overrides enable row level security;
alter table public.pick_lists         enable row level security;
alter table public.pick_list_picks    enable row level security;
alter table public.survey_questions   enable row level security;
alter table public.survey_sets        enable row level security;
alter table public.quiz_boards        enable row level security;
alter table public.scoreboards        enable row level security;
alter table public.board_games        enable row level security;
alter table public.productions        enable row level security;
alter table public.scenes             enable row level security;
alter table public.roles              enable row level security;
alter table public.castings           enable row level security;

do $$
declare
  t text;
  policy_name text;
begin
  foreach t in array array[
    'periods','courses','students','room_layouts','seat_assignments','seating_arrangements','seating_rules',
    'attendance','lesson_plans','lesson_attachments','bathroom_log','schedule_overrides',
    'pick_lists','pick_list_picks','survey_questions','survey_sets','quiz_boards',
    'scoreboards','board_games','productions','scenes','roles','castings'
  ] loop
    policy_name := format('%s owner select', t);
    if not exists (select 1 from pg_policies where schemaname='public' and tablename=t and policyname=policy_name) then
      execute format(
        'create policy %I on public.%I for select to authenticated using (owner_id = auth.uid())',
        policy_name, t
      );
    end if;
    policy_name := format('%s owner insert', t);
    if not exists (select 1 from pg_policies where schemaname='public' and tablename=t and policyname=policy_name) then
      execute format(
        'create policy %I on public.%I for insert to authenticated with check (owner_id = auth.uid())',
        policy_name, t
      );
    end if;
    policy_name := format('%s owner update', t);
    if not exists (select 1 from pg_policies where schemaname='public' and tablename=t and policyname=policy_name) then
      execute format(
        'create policy %I on public.%I for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid())',
        policy_name, t
      );
    end if;
    policy_name := format('%s owner delete', t);
    if not exists (select 1 from pg_policies where schemaname='public' and tablename=t and policyname=policy_name) then
      execute format(
        'create policy %I on public.%I for delete to authenticated using (owner_id = auth.uid())',
        policy_name, t
      );
    end if;
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Storage: the private lesson-files bucket. Keys start with the owner's uid,
-- and these policies let a signed-in teacher touch only their own folder.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit)
values ('lesson-files', 'lesson-files', false, 52428800)
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit;

do $$
declare
  op text;
  policy_name text;
  own text := $own$bucket_id = 'lesson-files' and (storage.foldername(name))[1] = (select auth.uid())::text$own$;
begin
  foreach op in array array['select', 'insert', 'update', 'delete'] loop
    policy_name := format('lesson-files owner %s', op);
    if not exists (select 1 from pg_policies where schemaname='storage' and tablename='objects' and policyname=policy_name) then
      if op = 'insert' then
        execute format('create policy %I on storage.objects for insert to authenticated with check (%s)', policy_name, own);
      elsif op = 'update' then
        execute format('create policy %I on storage.objects for update to authenticated using (%s) with check (%s)', policy_name, own, own);
      else
        execute format('create policy %I on storage.objects for %s to authenticated using (%s)', policy_name, op, own);
      end if;
    end if;
  end loop;
end $$;
),
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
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
  backdrop      text not null default 'blank' check (backdrop ~ '^[a-z0-9-]{1,30}
create table if not exists public.schedule_overrides (
  id           uuid primary key default gen_random_uuid(),
  owner_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  date         date not null,
  schedule     text not null check (schedule in (
                 'early_release', 'regular', 'minimum', 'double_second',
                 'homecoming', 'finals', 'no_school')),
  finals_pair  text check (finals_pair in ('1-2', '3-4', '5-6')),
  note         text,
  created_at   timestamptz not null default now(),
  check ((schedule = 'finals') = (finals_pair is not null))
);
create unique index if not exists schedule_overrides_date_owner_uidx on public.schedule_overrides (date, owner_id);
create index if not exists schedule_overrides_owner_idx on public.schedule_overrides (owner_id);

-- ---------------------------------------------------------------------------
-- Row Level Security. Every table locks down to authenticated users, filtered
-- by owner_id = auth.uid(). No anon access anywhere in this file — the
-- if any future student-facing pages need tables, they'd live outside this
-- schema and get their own narrow anon policies (never grant anon access
-- to any of the teacher-owned tables above).
-- ---------------------------------------------------------------------------

alter table public.periods            enable row level security;
alter table public.courses            enable row level security;
alter table public.students           enable row level security;
alter table public.room_layouts       enable row level security;
alter table public.seat_assignments   enable row level security;
alter table public.seating_arrangements enable row level security;
alter table public.seating_rules      enable row level security;
alter table public.attendance         enable row level security;
alter table public.lesson_plans       enable row level security;
alter table public.lesson_attachments enable row level security;
alter table public.bathroom_log       enable row level security;
alter table public.schedule_overrides enable row level security;
alter table public.pick_lists         enable row level security;
alter table public.pick_list_picks    enable row level security;
alter table public.survey_questions   enable row level security;
alter table public.survey_sets        enable row level security;
alter table public.quiz_boards        enable row level security;
alter table public.scoreboards        enable row level security;
alter table public.board_games        enable row level security;

do $$
declare
  t text;
  policy_name text;
begin
  foreach t in array array[
    'periods','courses','students','room_layouts','seat_assignments','seating_arrangements','seating_rules',
    'attendance','lesson_plans','lesson_attachments','bathroom_log','schedule_overrides',
    'pick_lists','pick_list_picks','survey_questions','survey_sets','quiz_boards',
    'scoreboards','board_games'
  ] loop
    policy_name := format('%s owner select', t);
    if not exists (select 1 from pg_policies where schemaname='public' and tablename=t and policyname=policy_name) then
      execute format(
        'create policy %I on public.%I for select to authenticated using (owner_id = auth.uid())',
        policy_name, t
      );
    end if;
    policy_name := format('%s owner insert', t);
    if not exists (select 1 from pg_policies where schemaname='public' and tablename=t and policyname=policy_name) then
      execute format(
        'create policy %I on public.%I for insert to authenticated with check (owner_id = auth.uid())',
        policy_name, t
      );
    end if;
    policy_name := format('%s owner update', t);
    if not exists (select 1 from pg_policies where schemaname='public' and tablename=t and policyname=policy_name) then
      execute format(
        'create policy %I on public.%I for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid())',
        policy_name, t
      );
    end if;
    policy_name := format('%s owner delete', t);
    if not exists (select 1 from pg_policies where schemaname='public' and tablename=t and policyname=policy_name) then
      execute format(
        'create policy %I on public.%I for delete to authenticated using (owner_id = auth.uid())',
        policy_name, t
      );
    end if;
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Storage: the private lesson-files bucket. Keys start with the owner's uid,
-- and these policies let a signed-in teacher touch only their own folder.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit)
values ('lesson-files', 'lesson-files', false, 52428800)
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit;

do $$
declare
  op text;
  policy_name text;
  own text := $own$bucket_id = 'lesson-files' and (storage.foldername(name))[1] = (select auth.uid())::text$own$;
begin
  foreach op in array array['select', 'insert', 'update', 'delete'] loop
    policy_name := format('lesson-files owner %s', op);
    if not exists (select 1 from pg_policies where schemaname='storage' and tablename='objects' and policyname=policy_name) then
      if op = 'insert' then
        execute format('create policy %I on storage.objects for insert to authenticated with check (%s)', policy_name, own);
      elsif op = 'update' then
        execute format('create policy %I on storage.objects for update to authenticated using (%s) with check (%s)', policy_name, own, own);
      else
        execute format('create policy %I on storage.objects for %s to authenticated using (%s)', policy_name, op, own);
      end if;
    end if;
  end loop;
end $$;
),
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

create table if not exists public.schedule_overrides (
  id           uuid primary key default gen_random_uuid(),
  owner_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  date         date not null,
  schedule     text not null check (schedule in (
                 'early_release', 'regular', 'minimum', 'double_second',
                 'homecoming', 'finals', 'no_school')),
  finals_pair  text check (finals_pair in ('1-2', '3-4', '5-6')),
  note         text,
  created_at   timestamptz not null default now(),
  check ((schedule = 'finals') = (finals_pair is not null))
);
create unique index if not exists schedule_overrides_date_owner_uidx on public.schedule_overrides (date, owner_id);
create index if not exists schedule_overrides_owner_idx on public.schedule_overrides (owner_id);

-- ---------------------------------------------------------------------------
-- Row Level Security. Every table locks down to authenticated users, filtered
-- by owner_id = auth.uid(). No anon access anywhere in this file — the
-- if any future student-facing pages need tables, they'd live outside this
-- schema and get their own narrow anon policies (never grant anon access
-- to any of the teacher-owned tables above).
-- ---------------------------------------------------------------------------

alter table public.periods            enable row level security;
alter table public.courses            enable row level security;
alter table public.students           enable row level security;
alter table public.room_layouts       enable row level security;
alter table public.seat_assignments   enable row level security;
alter table public.seating_arrangements enable row level security;
alter table public.seating_rules      enable row level security;
alter table public.attendance         enable row level security;
alter table public.lesson_plans       enable row level security;
alter table public.lesson_attachments enable row level security;
alter table public.bathroom_log       enable row level security;
alter table public.schedule_overrides enable row level security;
alter table public.pick_lists         enable row level security;
alter table public.pick_list_picks    enable row level security;
alter table public.survey_questions   enable row level security;
alter table public.survey_sets        enable row level security;
alter table public.quiz_boards        enable row level security;
alter table public.scoreboards        enable row level security;
alter table public.board_games        enable row level security;

do $$
declare
  t text;
  policy_name text;
begin
  foreach t in array array[
    'periods','courses','students','room_layouts','seat_assignments','seating_arrangements','seating_rules',
    'attendance','lesson_plans','lesson_attachments','bathroom_log','schedule_overrides',
    'pick_lists','pick_list_picks','survey_questions','survey_sets','quiz_boards',
    'scoreboards','board_games'
  ] loop
    policy_name := format('%s owner select', t);
    if not exists (select 1 from pg_policies where schemaname='public' and tablename=t and policyname=policy_name) then
      execute format(
        'create policy %I on public.%I for select to authenticated using (owner_id = auth.uid())',
        policy_name, t
      );
    end if;
    policy_name := format('%s owner insert', t);
    if not exists (select 1 from pg_policies where schemaname='public' and tablename=t and policyname=policy_name) then
      execute format(
        'create policy %I on public.%I for insert to authenticated with check (owner_id = auth.uid())',
        policy_name, t
      );
    end if;
    policy_name := format('%s owner update', t);
    if not exists (select 1 from pg_policies where schemaname='public' and tablename=t and policyname=policy_name) then
      execute format(
        'create policy %I on public.%I for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid())',
        policy_name, t
      );
    end if;
    policy_name := format('%s owner delete', t);
    if not exists (select 1 from pg_policies where schemaname='public' and tablename=t and policyname=policy_name) then
      execute format(
        'create policy %I on public.%I for delete to authenticated using (owner_id = auth.uid())',
        policy_name, t
      );
    end if;
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Storage: the private lesson-files bucket. Keys start with the owner's uid,
-- and these policies let a signed-in teacher touch only their own folder.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit)
values ('lesson-files', 'lesson-files', false, 52428800)
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit;

do $$
declare
  op text;
  policy_name text;
  own text := $own$bucket_id = 'lesson-files' and (storage.foldername(name))[1] = (select auth.uid())::text$own$;
begin
  foreach op in array array['select', 'insert', 'update', 'delete'] loop
    policy_name := format('lesson-files owner %s', op);
    if not exists (select 1 from pg_policies where schemaname='storage' and tablename='objects' and policyname=policy_name) then
      if op = 'insert' then
        execute format('create policy %I on storage.objects for insert to authenticated with check (%s)', policy_name, own);
      elsif op = 'update' then
        execute format('create policy %I on storage.objects for update to authenticated using (%s) with check (%s)', policy_name, own, own);
      else
        execute format('create policy %I on storage.objects for %s to authenticated using (%s)', policy_name, op, own);
      end if;
    end if;
  end loop;
end $$;
