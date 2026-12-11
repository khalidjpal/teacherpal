# TeacherPal

A teacher hub web app for West High: a period dashboard (live seating chart + attendance + bell-schedule status), rosters, Create Groups, and a seating chart.
Built for a classroom projector — big type, high contrast, minimal chrome.
Dark dashboard look with a subtle pink accent (see design-ref.png).

## Stack

- **Plain HTML / CSS / JS. No npm, no bundler, no build step, no framework.**
  Open any `.html` file in a browser and it works.
- **Supabase** (Postgres + PostgREST) as the backend, called directly over the
  REST API with `fetch`. No `@supabase/supabase-js` client.
- **Vercel** static hosting. Deploys the repo root as-is; no `vercel.json` needed.
- **Supabase Auth (email/password).** Accounts are created in the Supabase
  dashboard, or by self sign-up on `login.html` while an admin has it open
  (Admin page switch, stored in the database); every request goes as an authenticated user with
  a Bearer access token. The anon key is still shipped (harmless — RLS blocks
  it) so future student-facing pages (if any) can hit their own
  narrow-policy tables without a login. See the Auth section below.

## Screens

Sixteen screens behind **five grouped dropdowns** in the top nav (built by
`nav.js` on every page), mirroring the hub's sections: **Daily**
(Attendance, Bathroom) · **Teacher Tools** (Create Groups, Timer, Noise
Meter, Name Wheel) · **Games** (Family Feud, Jeopardy, BoardPal, Leaderboard) · **Planning** (Lesson Plans, Seating, StagePal) · **System**
(Schedule, Rosters, Admin). The brand at the left is the link to the hub. The active
screen gets `aria-current="page"` (pink fill). The nav bar also carries
the live readouts — clock, date, SCHED, NOW period + countdown — and the
full-screen toggle. There is no sidebar; every page uses the full width.

| Screen | File | What it is for |
|--------|------|----------------|
| Hub | `index.html` | **Launcher only**: the tools as a balanced grid of HUD panels (icon · name · a few words). No live data, no Supabase calls of its own |
| Attendance | `attendance.html` | Taking roll: the seating chart large and central with click-to-cycle, counts, absent/tardy lists, Copy list, Reset, date control; the screen to project |
| Lesson Plans | `lessons.html` | Writing plans **by course**: a Day / Week / Month calendar (courses × Mon–Fri, no-school days blocked out; one plan per course per day, shared by its periods, with an out-of-the-way per-period split) with the full editor for the selected period's day beside it; files and links attached per plan (Supabase Storage), and one search over every plan and attachment |
| Create Groups | `groups.html` | Random / formula groups, projector view in full screen |
| Timer | `timer.html` | Classroom countdown / stopwatch: big digits, presets, ±1 min, mute, pop-out + Picture-in-Picture for the projector while another tab is active |
| Name Wheel | `wheel.html` | Cold-calling: spin a wheel of the period's present students, big name in the middle, no-repeats mode, saved pick lists per period ("Board work · 12 of 28 picked", kept until reset), full screen window + mini window. In halloween the wheel is a cauldron (names float in the brew as bubbles; the winner's bubble rises and pops), in pink a bubble tea cup (a boba pearl per student; the cup shakes, the pearls swirl, and the winner's pearl, its name on it, travels up the straw and comes to the front of the screen as a big disc with the name readable across the room), in thanksgiving a farmer choosing a turkey (the scene fills the width, controls in one row under it: the farm on the left two thirds, a turkey per student, its first name on it, penned in a fenced yard in a still sunset farm with a painted "<display name>'s Turkey Farm" sign; the farmer (each teacher picks how they look: Settings → Your farmer…, a hijab among the options) walks the flock, inspects a couple and shakes his head while the rest duck and one sneaks off, then points at one, which freezes mid-gobble; he lobs it into the hopper at the top of a production line down the right third (as it drops in, the name comes up large over the farm and stays up): an oven (out comes a golden roast turkey, steaming), an S of conveyor belt down through a packer (white foam tray, clear film) and a labeller (a small name label) onto a grocery shelf at the bottom; with No repeats the shelf fills a slot per student from the top shelf down, the count on its base, until SOLD OUT drops and "Let them out" bursts the packages and sends the turkeys back into the pen); in winter Santa's sleigh on a snowy hilltop at night (a heaped pile of wrapped presents fills the left and centre, a name on each gift tag; Santa sits in his sleigh on the right, reins in hand, reindeer hitched, a big open sack beside him; he leans out and rummages through the pile, lifting one and putting it back, grabs the winner and holds it up as the name comes up large, then tosses it over his shoulder into the sack; the pile shrinks and the load in the sleigh grows, "7 / 28" on its side, and when everyone's picked the reindeer take off; "Let them out" dumps the load back into a fresh pile; absentees are on a "Not here today" notice staked in the snow). **In winter the teacher chooses the picker** (a small select in the Options group, saved per teacher): Santa's sleigh (above, the default) or a **sled race** (every student on their own sled at the top of a long snowy hill, the name on the sled's side; a whistle, a race down past pines and snowmen with bumps, air and bumps between sleds, the winner across the finish line, their name up large with snow and confetti, a couple of others wiping out; the winner goes into a warm lodge at the side that fills as the class is called, "Let them out" sends them back up). The race has two more selects, saved per teacher: **Short race** (that straight run, ~6s) or **Long race** (~19s, a winding course: bends, a valley, a big jump, a pine tunnel, a final sprint, with the lead changing hands, filmed in shots it cuts between: wide at the gate, side tracking, over the leader's shoulder, tight on two sleds battling, low in the snow at the jump, head-on at the finish), and **1 winner … 6 places** (the places cross one at a time, each announced with its name, then a numbered results panel; every place is marked picked). **Built to be followed**: while they race each sled carries an upright name badge above it (nudged apart so none overlap), the sleds hold lanes spread down the track, the camera moves gently, the background steps back, and a live leaderboard down the left lists everyone in running order |
| Family Feud | `showdown.html` | A survey game for two teams (its own look, not the TV show's): "We asked 100 students…" over a board of up to 8 numbered slots that flip to the answer and its points with a ding; strikes (up to three, a buzzer, big X's across the screen); the round's pot, given to either team; previous / next question; reset. Teams are just names, or the class split in two from a period's roster in one click. Each teacher's own named question sets (one per unit), set up by pasting a whole game as text (points optional: filled in for you, an AI prompt a click away), then a short list where one question opens at a time; autosaved. It opens on a game-show **start screen** (the title, the sets as cards, the teams, a big Start game, or Resume game when one is in progress); everything else before the game is in one full-screen **Game setup** hub (Questions, Get questions with AI, Teams, How to play). Full screen window + mini window. **Two screens**: with the full screen window open on the projector, the laptop shows the host view (every answer and its points as buttons, the pot, strikes, teams, every control) |
| Jeopardy | `quiz.html` | A category-and-value quiz game for 2–4 teams (its own look, not the TV show's): up to 6 categories × 5 clues (100–500, Round 2 doubles them); a clue grows out of its cell to fill the board, Space shows the answer, + / − the value per team (scores can go negative), the cell goes dark, back to the board; hidden doubles with a wager first. Teams are names, or the class split from a period's roster. Each teacher's saved boards (one per unit), set up by pasting a whole board as text, with a copyable AI prompt, or clue by clue; autosaved, Duplicate. The same start screen and **Game setup** hub as Family Feud (Boards, Get a board with AI, Teams, How to play). Full screen window + mini window. **Two screens**: with the full screen window open on the projector, the laptop shows the host view (every clue with its answer, the open clue's controls, the scores) |
| BoardPal | `board.html` | A board game for 2–6 teams that looks like a real one on a table: a tilted 3D board on wood, a snaking path of 20 / 30 / 40 slab tiles from START to FINISH with a prop standing on each special space, a pawn per team, a 3D dice. **No turn order**: each team has a card with its own **Roll** button (and −1 / +1), and the teacher clicks whichever team earned the roll; the dice tumbles, the pawn hops that many spaces, and a space that does something (question: right +2, wrong −1 · bonus +1–3 · setback −1–3 · lose a turn = that team's Roll is off until another team rolls · swap with a team the teacher picks) slides a card up with its button. Undo, Reduce effects. It opens on **setup** (saved boards, name, length, teams + colours, an optional Jeopardy board or Family Feud set for the question spaces, a tilted preview with Regenerate, Load sample board). Full screen window + mini window, mirrored from the main tab, animations included |
| Leaderboard | `leaderboard.html` | A standalone scorekeeper for anything in the room (a game, a competition), **not fed by Family Feud or Jeopardy**. Saved, named scoreboards of teams (any number, students pulled from a period's roster into them) or students (a period's roster, or typed names), kept across days. It opens on a **home screen** (the title, the scoreboards as cards, the picked one's top three, **Keep score**, Projector window, Edit); keeping score is a big row per entry (rank, name, score, −1 +1 +5 +10, any amount, Edit), scores can go negative, Undo, every change saves itself; sorted by score or kept in entry order; Reset scores keeps the names. Full screen and the **projector window** (two screens, like the games) show just the standings. Its own purple and crimson look |
| Noise Meter | `noise.html` | Room volume from the laptop mic: big green/amber/red meter, three zones with activity presets, "Too loud" hold + chime, pop-out for the projector. Mic only while you hold it on |
| Seating | `seating.html` | Room builder + seat assignment |
| StagePal | `stagepal.html` | Running a class performance of a play: a sign-up tracker (casting per period from the rosters, co-cast, cut roles, warnings) and Perform mode (a painted backdrop, the scene title and that period's cast as a playbill, on the projector). See StagePal under the Design rules |
| Bathroom | `bathroom.html` | Bathroom tracker: tap a card to sign out (quick tap or timer); per-student pass checkboxes, red flag past the limit. One centred control island (period · mode · search · gear) over a scrolling student grid, with **Out now** (live timers + End timer) and **Log** (the day's trips + a day switcher; its History button opens the quarter review — counts, CSV, print) as two fixed-height panels underneath |
| Rosters | `roster.html` | Setup: periods + students |
| Schedule | `schedule.html` | Setup: bell-schedule overrides + reference |

## File structure

| File           | Purpose |
|----------------|---------|
| `login.html`   | Sign-in page (`body.hub.no-auth`, `<html data-theme="default" data-theme-lock>`: always the default theme, see Themes). Its **floating nav, footer and storage notice come from `site.js`** like every public page (see Public pages below); on this page the nav's Sign in / Create account (`[data-nav]`) don't reload: they scroll up, switch the card and focus its first field, and `login.html#signup` opens on sign-up. `main` is `main.public-page` and the first screen is `.login-hero-sec` (`min-height: 100%`, padded below the nav); the footer sits below the fold. **The first screen is only the headline and the card** (no feature boxes: those live on features.html): `.login-stage` is one `min(27rem, 100%)` column, centred in the space under the nav with `margin: auto` and lifted a little by `padding-bottom: clamp(0rem, 7vh, 4rem)` (1366×768: 68px above the headline, 129px below the card). No JS spacing. On phones the card is full width. Card panels: **Sign in** (username or email, password with **Forgot password?** beside its label, errors inline under the field they belong to, a form-level alert only for network / rate limits, a spinner + "Signing in…" on the button, then a full-width **Create an account** button under a rule while `signupOpen()`, else "ask your school's TeacherPal admin"); **Forgot password** (`requestPasswordReset`); **Choose a new password** (after the reset link, `updatePassword`); **Create an account** (display name, username with a live availability check, email, password + confirm); **Check your email** (sign-up, with Send it again; or the reset link). Empty message slots take no room (`:empty { display: none }`). **Scrolls inside `main`** (the app locks `body` to the viewport), shell centred with `margin: auto`; The panels share one card (`.login-cards`): `show()` animates its height and cross-fades the old panel out (`resize()`), rows rise in staggered (`enter()`). Sign-up is compact (name + username side by side, tighter rows; measured 420px tall), with a strength meter (`strength()`: length, then variety; patterns and the username count as weak), live checks (username availability, mismatch once the confirm is as long as the password, email judged after blur), and an eye toggle on every password field. **Flat background** (`body.flat-bg`): just `--bg-0` and the faint hub grid (which still drifts); no top wash and no `.site-ambient` light pools here (the other public pages keep them). Headline "Your Classroom, Your Way." in plain `--text`: one solid colour, no gradient, clip or colour animation. The card has depth from tokens only, **no coloured glow** (a lighter-at-the-top gradient, a light top edge, three stacked `--shadow-text` box-shadows, so the resize clip never cuts them) and lifts 2px on hover. **Nothing on the page glows**: the Sign in button drops the app's primary halo (rest, hover and press), a focused field gets a crisp 1px accent ring, and the Strong meter has no halo. **Motion matches StatsPal** (`~/statspal`, plain CSS there too): `--sp-pop` cubic-bezier(0.32, 0.72, 0.45, 1.05) for entrances, `--sp-spring` (0.34, 1.56, 0.64, 1) for list items and presses, `--sp-ease` (0.4, 0, 0.2, 1) 0.2s for transitions, `--sp-stagger` 35ms; entrances are 8–10px / scale 0.96 over 0.26–0.32s and use `backwards` fill so hover transforms still work afterwards. Every animation sits in `@media (prefers-reduced-motion: no-preference)` and `resize()` checks it too. Never mentions Supabase. Loads `shared.js` and `site.js`. On load it first runs `completeAuthRedirect()` (email links land here). After sign-in: `setup.html` while `needsSetup()`, else `?from=…`, else `index.html` |
| `site.js`      | The **public pages' chrome** (login, features, about, terms, privacy — `body.hub.public.no-auth`, `<html data-theme="default" data-theme-lock>`, loaded after `shared.js`): renders the floating pill nav (wordmark, then Home · Features · About; the current page's link gets `aria-current` = a soft filled pill + full-brightness text; the legal pages are in the footer only) and, as a **separate pill pinned top right** (`.site-auth`, the nav's glass and depth), **Sign in** and **Create account** as ordinary `.sn-link`s, styled exactly like the content links (Create account shown only while `signupOpen()`); "Open TeacherPal" instead when signed in. Both bars are placed in the window **minus the scrolling main's scrollbar** (`--sbw`, measured by site.js), or the pill lands on the scrollbar. The nav is centred above 1160px and pinned left below; under 740px its content links hide first (the footer has them); the pair always stays, compacted under 560px (checked down to 320px), the `.site-ambient` light, the footer on every public page (Terms · Privacy · Contact = `mailto:` `SITE_CONTACT`; full width with a top hairline and a `--card` tint, content in a centred 72rem `.sf-inner`; `main.public-page` is a flex column and the footer has `margin-top: auto`, so a short page pins it to the bottom; its children carry `width: 100%` so max-width + auto-margin sections keep their width), and the **storage notice** (bottom-left card, not a gate; dismissal in `teacherpal.notice.ok`). Also reveals `[data-reveal]` blocks' children on first scroll. **Width**: one content width for every public section and the footer, `--site-max` 1280px (px on purpose: the fluid root font would make a rem width ~1000px on a 1440 laptop) plus `--site-pad` `clamp(1.25rem, 4vw, 3.5rem)` each side. From 1000px up, About's `.prose` is two columns (heading left, text right) and the legal pages put the contents list in a sticky left sidebar beside the text, so the page fills the width while lines stay readable. Styles: the "Public pages" block at the end of `style.css` |
| `features.html` | Public: six tools as screenshot rows (`img/features/*.webp`, 1366×768 @2x, **captured from the real pages with an invented class** — never real student data) + a small grid for the rest. Re-capture with a stubbed fetch + fake session if a screen changes |
| `about.html`   | Public: about the product, not the person — opens with a plain statement of what it is and what it does (no problem statement), then readable from the back / quick between classes, **one roster feeds every tool** (a `.roster-flow` diagram: roster → Attendance, Seating, Groups, Name Wheel, Bathroom passes; absences flow through), four cards (Free · Private per teacher · Readable from the back · Actively built) and one line "Built by a working high school teacher." No biography |
| `terms.html` / `privacy.html` | Public legal pages, plain-language drafts that describe what the app really does (account fields, owner-only RLS, operator access, Supabase US + Vercel, Google Fonts / YouTube-nocookie requests, localStorage only, deletion by email). Each carries **Last updated** and the "run by one teacher" note. **Keep them true**: a new table, third-party request, tracker or cookie means updating privacy.html (and its date) in the same change |
| `setup.html`   | **Getting started**, the guided setup (see "Setup wizard" under the Design rules). Opens after a self sign-up, from the hub's "Finish setting up" banner, from the gear menu's **Getting started** link, at `#<step>` (the Schedule page links `#bells`), and as the admin's sandbox at `?preview=1`. Loads `shared.js`, `schedule.js`, `room.js`, `nav.js`. Styles in the "Setup wizard" block of `style.css`. Not in the nav |
| `migration-onboarding.sql` | One-off migration for the guided setup: `profiles.bell_schedule jsonb` (null = never answered, `{ source: 'west_high' }`, or `{ source: 'custom', school, segments }`) and `profiles.setup_progress jsonb` (`{ step, deferred, steps }`), with shape checks, plus `set_my_bell_schedule(jsonb)` (validates every segment), `set_my_setup_progress(jsonb)` and `set_my_display_name(text)`. Run after `migration-self-signup.sql`; safe to re-run; ends with a check |
| `admin.html`   | Admin-only, laid out to fill the screen (`main.page.admin-page` grid: Sign-up and Onboarding as two equal cards on top, Users full width filling the rest and scrolling inside): the **Sign-up** switch (`role="switch"`, `adminSetSignupOpen`), **Preview onboarding** (`setup.html?preview=1`) and the user list — every account, newest first: username, display name, email, created, last sign-in, ADMIN / UNCONFIRMED tags. Passwords are reset in the Supabase dashboard. Guarded client-side (`isAdmin()` → redirect). Loads `shared.js`, `schedule.js`, `nav.js` |
| `migration-self-signup.sql` | One-off migration for self sign-up: `app_settings` (one row, `signup_open`, starts closed; RLS on, no policies) + `signup_status()` (anon) / `admin_set_signup_open(bool)`; a BEFORE INSERT trigger on `auth.users` refusing self sign-ups while closed; `handle_new_user()` reading username / display_name from the sign-up metadata; `profiles.setup_done` + `set_my_setup_done()`; `username_available()` / `email_for_username()` (anon) replacing the anon-readable `profiles public read` policy with owner-only reads; `admin_list_users()` over every auth user. Lists the dashboard settings it needs; ends with a check |
| `migration-auth.sql` | One-off migration that adds `owner_id` to every table, backfills existing rows to Khalid's uuid, drops the "TEMP anon full access" policies and creates per-owner select/insert/update/delete policies. Run in the Supabase SQL editor before deploying the auth code |
| `migration-usernames.sql` | Historical: added the `profiles` table (user_id, username, email). Username-based sign-in is retired; the column is now nullable and only used as an optional display name |
| `migration-admin.sql` | Historical: added `profiles.is_admin` and the admin RPCs. The write RPCs (`admin_create_user`, `admin_reset_password`) are dropped by `migration-simplify-auth.sql`; `admin_list_users` stays, and `profiles.is_admin` stays |
| `migration-simplify-auth.sql` | Drops the admin write RPCs, adds `on_auth_user_created` + `on_auth_user_email_change` triggers so every dashboard-created user gets a profiles row automatically, makes `profiles.username` nullable, and backfills missing profiles rows |
| `migration-rekey-owner.sql` | One-off migration for when the auth user was deleted and recreated: repoints every `owner_id` from the old UID to the new one and rebuilds the `profiles.khalid` row |
| `migration-themes.sql` | Historical, never run on the live project: replaced by `migration-theme-rename.sql`. Don't run it |
| `migration-theme-rename.sql` | **The** theme migration (supersedes `migration-themes.sql`, which was never run on the live project): adds `profiles.theme` (existing rows NULL = not chosen on the server yet, new rows `'default'`), renames old ids (jarvis → default, marwa → pink, earthy → default) if any exist, adds the `profiles_theme_format` check and creates `set_my_theme(text)`. Safe to re-run from scratch; ends with a count per theme |
| `migration-teaches-periods.sql` | One-off migration that adds `profiles.teaches_periods integer[]` (each entry 0-7) and the `set_my_teaches_periods(int[])` RPC. Seeds `khalid` to `{1,2,3,5,6}` and `marwa` to `{2,3,4,5,6}` |
| `migration-roster-numbers.sql` | One-off migration that adds `students.roster_number integer` (1–999, nullable): a hand-set roster number for when Aeries numbers a student differently. Ends with a check query |
| `migration-feud-sets.sql` | One-off migration for Family Feud's **question sets**: `survey_sets` (a name + the questions as one jsonb array, ≤ 100, a size cap) with the four owner policies, then each owner's `survey_questions` copied into a set "My questions" (only for owners with no sets yet). **Until it is run the editor is read-only** and the game plays the old bank (or `STARTER`). Run after `migration-survey-showdown.sql`; safe to re-run; ends with a check |
| `migration-survey-showdown.sql` | Historical (superseded by `migration-feud-sets.sql`, still run first): Family Feud's first bank, `survey_questions` (the question bank, answers as jsonb) with the four owner policies, then the eight starter questions for `khalid` and `marwa` (only if that account has none yet). **Until it is run the game plays the starter set** (`STARTER` in showdown.js) and the editor is read-only. Safe to re-run; ends with a check |
| `migration-pick-lists.sql` | One-off migration for the Name Wheel's saved pick lists: `pick_lists` (named rotations per period) and `pick_list_picks` (one row per student picked on a list), each with the four owner policies; safe to re-run, ends with a check query |
| `migration-farmer.sql` | One-off migration for the thanksgiving farmer's look: `profiles.farmer jsonb` (null = the default farmer; a size check only, the app ignores unknown keys) and `set_my_farmer(jsonb)` (own row only); starts `marwa` as a woman in a grey hijab, with the soft face, a curvy figure and a white long-sleeve top under denim overalls (if she hasn't chosen yet, or still has an earlier seed) and gives `khalid` the wavy middle part. **Until it is run the column is missing and every farmer is the default** (the app reads `farmer` only if the profile row has it). Safe to re-run; ends with a check |
| `migration-reduce-effects.sql` | One-off migration for **Reduce effects**: `profiles.reduce_effects boolean not null default false` and `set_my_reduce_effects(boolean)` (own row only). Before it runs, the gear-menu switch still works in that browser (localStorage) but doesn't follow the teacher; the first time the column is seen, a switch already on in this browser wins over the default `false` and is saved. Safe to re-run; ends with a check |
| `migration-display-name.sql` | One-off migration that adds `profiles.display_name text` (how the teacher is addressed — the top-bar USER chip) and seeds `khalid` → "Mr. Pal", `marwa` → "Ms. Mohammadi" |
| `index.html`   | Hub launcher (`body.hub.launcher`): `.hub-sections` — five labelled sections (Daily, Teacher tools, Games, Planning, System) each with its own `.hub-panels` row of `.hud-panel` links; loads only `shared.js`, `schedule.js`, `nav.js` (top bar **without** nav links — the panels are the nav) |
| `attendance.html` | Attendance screen: `#attendance` in **full** mode — big chart + side column with counts, lists, Copy, Reset, date |
| `nav.js`       | Shared top bar: renders brand + nav links + readouts + full-screen button into `<header class="topbar">`, marks the active page, runs the clock / bell status (`teacherpal:tick`), exposes `navReady` (periods, overrides, teaches, byNumber). Also the gear menu's **Courses…** dialog, `openCoursesDialog()`. Loaded on every page after `shared.js` + `schedule.js`. |
| `lessons.html` | Lesson Plans screen: the calendar (Day / Week / Month), search and cell drops (inline script) + `#lesson` editor from `lesson.js` |
| `bathroom.html` | Bathroom Tracker screen: `#bathroom` built by `bathroom.js` |
| `lesson.js`    | `initLessonPanel({ mount, rows, onChange, onAttachments, onScope })` — the lesson-plan editor for one calendar row (a course, or a period with none) on one day (numbered agenda with minutes, materials, attachments, then notes last; objective / homework only via + Add field; inline editing, 800ms autosave, a ⋯ menu with Copy from course / Copy from day / Split a period, Merge back). `panel.show(row, date, split?)`, `panel.upload(files)`, `panel.focusAttachment(id)`. Also the attachment helpers the page shares: `attachmentKind()`, `KIND_LABEL`, `lpIcon()`. |
| `bathroom.js`  | `initBathroom()` — the bathroom tracker (tiles, sign out/in, live elapsed, flag + cap settings in localStorage, log, history). |
| `timer.html`   | Timer screen: the `.timer-stage` (mode toggle, label, big display + ring, presets, custom min/sec, start/reset/±1, mute, "Full screen window" (the pop-out), "Mini window" (PiP), full screen) — loads `timer.js`. |
| `timer.js`     | Countdown + stopwatch logic, plus `buildDial()` / `paintDial()` for the themed dial. **End-timestamp model**: state is `{ mode, running, paused, label, muted, targetMs, endsAt, remainingAtPause, startedAt, elapsedAtPause, zeroed }` in `localStorage['teacherpal.timer.state']`; every window computes the display from `Date.now()` against `endsAt`/`startedAt`, so tab-throttling doesn't drift. `BroadcastChannel('teacherpal-timer')` syncs main ↔ pop-out ↔ PiP. Web Audio API beep on zero (respects mute). `documentPictureInPicture.requestWindow()` on Chrome for an always-on-top floating display. Space toggles start/pause. |
| `showdown.html` | Family Feud screen: `#sd-stage` (the board, built by `showdown.js`), `#sd-host` (the host view, shown instead of the board while hosting), `#sd-start` (the start screen, over both until Start), the `.sd-controls` row (only what's used while playing; see "Game setup" under Family Feud), and two dialogs: `#sd-setup` (the Game setup hub, Teams included) and `#sd-editor` (see "Game editors" under Family Feud). Loads `formula.js` (the team split) and `showdown.js` |
| `showdown.js` | The whole game, in all three windows (see Family Feud under the Design rules) |
| `leaderboard.html` / `leaderboard.js` | The Leaderboard (see Leaderboard under the Design rules): `.leaderboard-page[data-view="home|score"]` (the `.lb-home` home screen, the `.lb-head` + `.lb-score` rows, the full-screen `.lb-show`) and two dialogs, `#lb-setup` (new / edit a scoreboard) and `#lb-entry` (one entry). Loads `shared.js`, `schedule.js`, `nav.js`, `leaderboard.js` |
| `board.html` / `board.js` | BoardPal (see BoardPal under the Design rules): `main.board-page[data-view="setup|play"]` (`#bp-setup`, the `#bp-stage` board + turn panel built by `board.js`, the `.bp-controls` row). Loads `shared.js`, `schedule.js`, `nav.js`, `board.js` |
| `board-popout.html` | BoardPal's full screen window (`body.bp-popout`: the board, tokens, dice and whose turn, no controls), and at `?mini=1` the mini window (`body.bp-mini`: the turn panel only). Read-only, fed over `BroadcastChannel('teacherpal-boardgame')`; a question's answer is sent only once the host shows it; the full screen window says "here" every 2s; loads only `board.js` |
| `stagepal.html` / `stagepal.js` | StagePal: `main.stage-page[data-view="track|perform"]` — `#sp-track` (head, per-period progress, `#sp-side` + `#sp-main`), `#sp-perform` (the `#sp-stage` preview + `.sp-host` controls), the `#sp-strip` scene strip and its dialogs (new production, scene, not cast yet). Loads `shared.js`, `schedule.js`, `nav.js`, `stagepal-plays.js`, `stagepal-backdrops.js`, `stagepal-scripts.js`, `stagepal.js` |
| `stagepal-plays.js` | `STAGE_PLAYS`: the built-in plays (Romeo and Juliet: 24 scenes; Macbeth: 28), each scene `{ act, scene, location, backdrop, roles: [] }`. Copied into the teacher's own rows when a production is made; never written |
| `stagepal-scripts.js` | `STAGE_SCRIPTS`: the full public-domain text of Romeo and Juliet and Macbeth (the Moby / MIT Shakespeare edition; generated, ~256 kB), `[playKey]['act.scene'] = [[speaker, 'line\nline…'] | ['', 'stage direction'], …]` (a prologue is scene 0, "Chorus"). Identical for every teacher, so it is a data file and never in Supabase. Loaded by `stagepal.html` only (the pop-out is sent the speech to show). A custom play has no entry |
| `stagepal-backdrops.js` | `BACKDROPS` (`street`, `hall`, `orchard`, `cell`, `chamber`, `apothecary`, `tomb`, `heath`, `blank`, in arrow order), `backdropSvg(id)` (a seeded inline-SVG storybook scene, 1600×900 sliced), `backdropName(id)`. Loaded by both StagePal pages |
| `stagepal-popout.html` | StagePal's full screen window (`body.sp-popout`) and, at `?mini=1`, the mini window: the stage only, fed over `BroadcastChannel('teacherpal-stagepal')`, says "here" every 2s; never a host control. Loads only `stagepal-backdrops.js` + `stagepal.js` |
| `migration-stagepal.sql` | One-off migration for StagePal: `productions`, `scenes`, `roles`, `castings` with the four owner policies each; ends with a check and `notify pgrst`. **Until it is run** the page says to run it and nothing can be made. Safe to re-run |
| `migration-board-game.sql` | One-off migration for BoardPal: `board_games` with the four owner policies. **Until it is run the game plays the built-in sample board** (`SAMPLE` in board.js) and nothing can be made or saved. Safe to re-run; ends with a check and `notify pgrst` |
| `leaderboard-popout.html` | The Leaderboard's projector window (`body.lb-popout`): just the standings, fed over `BroadcastChannel('teacherpal-scoreboard')`, read-only, says "here" every 2s; F or a double-click toggles full screen. Loads only `leaderboard.js` (no shared.js, no Supabase) |
| `migration-scoreboards.sql` | One-off migration for the Leaderboard: `scoreboards` with the four owner policies (replaces the old game-fed `migration-leaderboard.sql`, deleted; its three tables have commented-out `drop table`s here). **Until it is run** the Leaderboard says to run it and can't create a scoreboard. Re-run it after the presets change for `buttons` + `start_score` (without them scoreboards still save; custom buttons and starting scores just aren't kept). Safe to re-run; ends with a check |
| `quiz.html` | Jeopardy screen: `#qb-stage` (the board, the teams and the clue, built by `quiz.js`), `#qb-host` (the host view, shown instead of the stage while hosting), `#qb-start` (the start screen), the `.qb-controls` row (Game setup, Round 1 / Round 2 ×2, Undo, Reset game, then the icons: host view, sound, the two windows, full screen) and two dialogs: `#qb-setup` (the Game setup hub) and `#qb-editor` (it borrows Family Feud's `.sd-dialog` classes). Loads `formula.js` (the team split) and `quiz.js` |
| `quiz.js` | The whole Jeopardy game, in all three windows (see Jeopardy under the Design rules) |
| `quiz-popout.html` | Jeopardy's full screen window (`body.qb-popout`: the board, the teams and the open clue, no controls), and at `?mini=1` the mini window (`body.qb-mini-mode`: the board's name and the scores, the clue over them while one is open). Read-only, fed over `BroadcastChannel('teacherpal-quiz')`, and sent only the open clue (its answer once shown); the full screen window also says "here" every 2s, which turns on the host view; loads only `quiz.js` |
| `migration-quiz-boards.sql` | One-off migration for Jeopardy: `quiz_boards` (name + categories as jsonb, up to 6, a size cap) with the four owner policies. **Until it is run the game plays the built-in sample board** (`SAMPLE` in quiz.js) and the editor is read-only. Safe to re-run; ends with a check |
| `showdown-popout.html` | Family Feud's full screen window (`body.sd-popout`), and at `?mini=1` the mini window (`body.sd-mini-mode`: the question, the pot, the strikes and both scores, no board). Read-only, fed over `BroadcastChannel('teacherpal-showdown')`, and sent only the answers already revealed; the full screen window also says "here" every 2s, which turns on the host view; loads only `showdown.js` (no shared.js, no Supabase) |
| `noise.html`   | Noise Meter screen: the `.noise-stage` in three groups — `.noise-head` (activity presets + the `#status` line, inside the card), the `.noise-meter` (reading + bar + zone word; the bunny in pink, the ghost in halloween), `.noise-foot` (one `.noise-foot-row` of Start/Stop, chime, "Full screen window" · the two zone sliders side by side · full screen, then a one-line privacy note with a `?`) — plus `#noise-privacy-dialog` (the full mic note). Loads `noise.js`. |
| `noise.js`     | Mic → `AnalyserNode` → RMS → a 35–95 relative "dB" reading, 500ms rolling average, three zones, "Too loud" after 3s in the red, optional chime. Polls on `setInterval` (**not** rAF — rAF freezes in a background window and the pop-out would stall). `BroadcastChannel('teacherpal-noise')` feeds the pop-out. Opens the mic only on Start; stops every track on Stop and on `pagehide`. Nothing is recorded or sent anywhere. |
| `wheel.html`   | Name Wheel screen: the wheel on the left; on the right the result panel and the controls (period, **Edit wheel**, the pick list, then an icon cluster: No repeats / sound / First names "Aa" · "Full screen window" / "Mini window" (PiP, Chrome only) / full screen), plus the `#wheel-roster-dialog` toggle-chip modal — loads `cauldron.js`, `boba.js`, `farmer.js`, `farmyard.js`, `sled.js`, `workshop.js`, then `wheel.js`. In winter the Options group starts with `#wheel-wpick`, the Santa's sleigh / Sled race select, and in race mode `#wheel-rlen` (Short / Long race) and `#wheel-rpicks` (1 winner … 6 places), `.wheel-race-opt`, shown only for the race. Words that differ per skin come in `.for-wheel` / `.for-brew` / `.for-boba` / `.for-farm` / `.for-shop` / `.for-sled` sets ("Edit wheel" / "Edit who's in", the empty-wheel line, …) and CSS shows the one for the theme. |
| `wheel.js`     | The wheel: draws the slices as SVG into `#wheel-rotor` (the only thing that spins), runs the spin on rAF with an ease-out, ticks as each slice passes the pointer, and syncs the pop-out over `BroadcastChannel('teacherpal-wheel')`. **Winner is drawn first** (`crypto.getRandomValues`), then the landing rotation is computed — the animation can't bias it. |
| `wheel-popout.html` | The full screen window (`body.wheel-popout`): the same dial or skin scene filling the window, fed by broadcast, no controls; a click on the scene or Space asks the main window for a pick. The mini window is this same page at `?mini=1` in an iframe, which shows the compact `.wm-view` instead (see Name Wheel). |
| `cauldron.js` | The Name Wheel's halloween skin, `window.Cauldron` (`isOn`, `build`, `sync`, `run`, `finish`, `setWinner`, `setDisabled`, `BOIL_MS`, `SETTLE_MS`). Draws the cauldron into `.wheel-wrap`, floats each name as an HTML bubble (rAF physics), and animates a pick from the spin descriptor `wheel.js` hands it: boil → rise → hover → pop. Owns its sounds (bubbling that builds, a pop). Never picks anything. |
| `boba.js` | The Name Wheel's pink skin, `window.Boba` — the same shape as `Cauldron` (`isOn`, `build`, `sync`, `run`, `finish`, `setWinner`, `setDisabled`, `setPicked`, `busy`, `HOLDS_ROUND`, `DURATION_MS`, `SETTLE_MS`). A bubble tea cup in `.wheel-wrap`: warm tan milk tea with a cream swirl, a domed lid, a narrow see-through pink straw, **the whole cup as the Spin button** (`#boba-straw`, a hit area over the cup), one near-black pearl per student with their first name on it in small cream type (rAF physics in box units: gravity, a swirl, soft collisions, the tapered walls), condensation, and "N left" in small flat text under the cup. A pick (~4s, the `T` timeline at its top) shakes the cup, swirls the pearls up, lights one up, draws it up the straw in sips, then the **spotlight**: the pearl grows into a big disc in front of the dimmed page with the name on it (click / Space / Enter / Esc closes it); with No repeats on it then arcs over into the **jar** on the right, a second cup that fills as the class is called and is poured back to start a new round. Owns its sounds (shake, slosh, slurp, pop). Never picks anything. |
| `farmer.js` | The thanksgiving farmer, `window.FarmerArt`: `markup(look)` (the SVG, every pose), `vars(look)` (the look's colours as `--fy-*` overrides, only where it differs from `DEFAULT`, so the default farmer is exactly the theme's tokens), `apply(g, look)`, `normalize()`, `OPTIONS` / `DEFAULT`, `user()` / `current()` (the session's `farmer`, read from localStorage where shared.js isn't loaded: the pop-out), and `openDialog()`, **Settings → Your farmer…** (see the thanksgiving skin). Loaded by the Name Wheel and its pop-out before `farmyard.js`; `nav.js` loads it on first use elsewhere |
| `farmyard.js` | The Name Wheel's thanksgiving skin, `window.Farmyard` — the same shape as `Boba` (`isOn`, `build`, `sync`, `run`, `finish`, `setWinner`, `setDisabled`, `setPicked`, `busy`, `HOLDS_ROUND`, `DURATION_MS`, `SETTLE_MS`). A farmyard at sunset in `.wheel-wrap` (`#farm`, the whole scene is the Spin button): as wide as its box (`layout()`), the scenery still (only the flock, the farmer and the line move), warm low light and long shadows, and a painted sign on posts at the back of the yard: "<display_name>'s / TURKEY FARM" (just TURKEY FARM without one). **The farm takes the left two thirds or so**: one plump cartoon turkey per student, its first name small on its body, milling about, pecking, ruffling, looking round **inside a fenced pen**, and a farmer in a big thinking pose, drawn by `farmer.js` to the teacher's own look. **The right third is the production column, top to bottom**: a hopper and an oven at the top, an S of conveyor belt down through the packer and the labeller, and a grocery shelf at the bottom. A pick: he walks the flock, leans in at a couple of turkeys and shakes his head; the turkeys near him duck and one sneaks off; he points at the winner, it freezes mid-gobble, he hoists it and lobs it into the hopper, and as it drops in the name rises large over the farm; out of the oven comes a golden roast turkey, steaming, that rides the S down, one beat per station: under the packer's stamp (white foam tray, clear film with a shine and drops), past the labeller (a small name label at the bottom of the package) and onto the shelf. The decoys are on his way to the winner, from a seeded random of the spin descriptor. **The shelf is where the round collects** (No repeats on): one slot per student, filled from the top shelf down, names on the labels, "n / N" on its base; full, a SOLD OUT sign drops and it celebrates; "Let them out" bursts the packages and the turkeys hop back to the pen. Owns its sounds (clucks, footsteps, a sting, a thud into the hopper, clacks, a rumble, a ding and hiss, the stamp, the labeller's click, a plunk, a bell fanfare, a gobble). Never picks anything. |
| `workshop.js` | The Name Wheel's winter skin, `window.Workshop` — the same shape as `Farmyard` (`isOn`, `build`, `sync`, `run`, `finish`, `setWinner`, `setDisabled`, `setPicked`, `setAbsent`, `busy`, `HOLDS_ROUND`, `DURATION_MS`, `SETTLE_MS`). A snowy hilltop at night in `.wheel-wrap` (`#workshop`, the whole scene is the Spin button; the name is kept from the workshop it replaced), as wide as its box and all still: a heaped pile of presents on the left and centre (one per student, the name on its gift tag; it shrinks as the class is called), Santa in his sleigh on the right with the reins, two reindeer and a big open sack, the load and the count on the sleigh, and a "Not here today" notice staked in the snow. A pick: Santa leans out and rummages, the winner pops into his hand, he holds it up (the name comes up) and tosses it over his shoulder into the sack. When everyone's picked the reindeer take off; Let them out dumps the load back into a fresh pile. See the winter skin under Name Wheel. Owns its sounds. Never picks anything. Shown only while the winter picker is the sleigh (`data-wpick` not `race`). |
| `sled.js` | The Name Wheel's other winter skin, `window.Sled`, the **sled race** (when the teacher picks it: `data-wpick="race"`) — the same shape as `Workshop` (`isOn`, `build`, `sync`, `run`, `finish`, `setWinner`, `setDisabled`, `setPicked`, `busy`, `HOLDS_ROUND`, `DURATION_MS`, `SETTLE_MS`). A long snowy hill at dusk seen from the side (`#sled`, the whole scene is the Spin button), the sledders at the top, the race down to the finish with the camera following, and the lodge at the right where the round collects. Also `MULTI: true` (wheel.js draws several places for it), `timing(spin)` (the descriptor's duration / settle, from the race's length and places) and `setRace(doc, race)` (draws the long or short course between races). See the sled race skin under Name Wheel. Owns its sounds. Never picks anything. |
| `migration-winter-picker.sql` | One-off migration for the winter Name Wheel's choice: `profiles.winter_picker text` (null = never chosen = the sleigh; `'sleigh'` / `'race'`, check constraint) and `set_my_winter_picker(text)` (own row only); also `profiles.sled_race jsonb` (`{ length: 'short' | 'long', picks: 1–6 }`, null = short, 1) and `set_my_sled_race(jsonb)` (validates both, own row only). Until it is run the selects still work in that browser (localStorage) but doesn't follow the teacher. Safe to re-run; ends with a check |
| `noise-popout.html` | Read-only projector pop-out (`body.noise-popout`): reading + bar + zone word, fed over BroadcastChannel. Never opens a mic of its own; says so when the main window isn't answering. |
| `timer-popout.html` | Minimal read-only pop-out window (`body.timer-popout`): label + display + the same themed dial filling the window, no controls; listens for state via BroadcastChannel. |
| `migration-lessons-bathroom.sql` | One-off migration creating `lesson_plans` + `bathroom_log` (incl. the manual-tally columns; run in the Supabase SQL editor) |
| `migration-courses.sql` | One-off migration (run **after** `migration-lesson-attachments.sql`): `courses` + its owner policies, `periods.course_id`, `course_id` on `lesson_plans` / `lesson_attachments` (exactly one of course/period), seeds khalid (English 9 = P1–3, ERWC 11 = P5–6) and marwa (English 12 = P2, English 9 = P3–4, ELD 12 = P5–6) by bell number, folds existing per-period plans into their course; safe to re-run, ends with a check query |
| `migration-lesson-attachments.sql` | One-off migration: the `lesson_attachments` table + its four owner policies, the private Storage bucket `lesson-files` (50 MB/file) and its four `storage.objects` policies (own uid folder only); safe to re-run, ends with a check query |
| `seed-bathroom-q1.sql` | Seed: Q1 used-pass tallies from the paper tracker — name-matches students per period, creates three missing students, upserts manual tallies, reports unmatched names in its last result set |
| `attendance.js` | `initAttendance({ mode: 'full' \| 'compact' })` builds and runs the attendance view (chart or tiles, click-to-cycle, period follows the bell, date, counts, lists, Copy, Reset, autosave). Data only via `shared.js`; bell data via `navReady`. |
| `room.js`      | Seating-room geometry shared by the builder and the hub chart: `G`, `TYPES`, `FRONT`, `pieceTransform`, `bbox`, `labelStyle`, `roomBounds`, plus `fitSeatLabel(label, { base, min })` — the one seat-name fitter every page that draws seats calls — and the starter layouts shared by Seating and the setup wizard: `STARTERS`, `buildStarter(id, n)`, `BLANK_FRONT`, `layoutSeatIds(layout)`, `layoutPic(layout, maxW, maxH, cls)` (an HTML string); and the Quick build room (Seating in the setup wizard), `buildRoom({ type: 'single' | 'pair' | 'group4', desks, rows })` + `suggestRows(type, desks)`. No DOM state, no Supabase. |
| `shared.js`    | Supabase config + REST client + data helpers + small UI helpers. **The only file that talks to Supabase.** |
| `schedule.js`  | West High bell schedules as data (`SCHEDULES`, `FINALS_PAIRS`, `SCHEDULE_OPTIONS`) + pure helpers: `resolveSchedule(date, overrides)`, `customBells()` / `scheduleOptions()` (a teacher's own bell times, see rule 12), `scheduleStatus(now, sched, teaches)`, `teachingMap(periods, teachesPeriods?)`, `parsePeriodName`, `dateKey`, `formatCountdown`, `fmt12`, `fmtWallClock(date, {hour12, seconds})`. No DOM, no Supabase. |
| `formula.js`   | Shared Formula **algorithms and modal only** — never rule data (the modal's Rules tab is an SVG relationship map): type metadata per scope (`RULE_TYPES`, `SCOPE_TYPES`, `KEY_TYPES`), priorities (`sortByPriority`, `priorityWeight`, `planRules`), feasibility (`findImpossibleHard`, `confirmImpossible`), the `annealAssign()` solver, `groupWithFormula()`, `summarizeRun()`, `absentTodayFor()`, `createFormulaModal({ scope, … })`. No Supabase calls. |
| `style.css`    | Shared styling for every page (dark pink dashboard theme; all tokens at the top) |
| `roster.html`  | Two-panel roster: period panel (search, sort, add, import modal, edit mode, full screen) + name-card grid with undo-toast remove. Each card shows the student's roster number (`rosterNumbers()`). A hand-set number is in the accent colour, and a number two students share is lavender. In edit mode, click the number to set it by hand; leave it empty to go back to alphabetical. The Last name sort follows the roster numbers |
| `groups.html`  | **Create Groups**: three identical panels across the top — **Group size** (mode toggle + number), **Roster** (period, one-line summary, Edit Roster → the roster modal) and **Options** (Formula, Follow-rules switch, gear, full screen) — then the centred Create Groups / Reshuffle button, then the group cards filling everything below. First names is the only field left in the `.groups-settings-dialog`. FLIP-animated: names fly out of the Roster panel on Create and between cards on Reshuffle |
| `seating.html` | Freeform room builder (also the setup wizard's Room step, as `seating.html?embed=setup`: see Setup wizard): starter layouts or a desk rail on a zoomable dot-grid canvas (Arrange room), then drag or click names onto seats (Assign seats); several arrangements per period as thumbnail cards, each with its own desks + seats (one active), autosaved, full screen |
| `migration-room-builder.sql` | One-off migration for the room builder tables (run in the Supabase SQL editor) |
| `migration-seating-arrangements.sql` | One-off migration: `seating_arrangements` table + RLS, the `set_active_seating_arrangement` RPC, and a backfill turning each `seat_assignments` row into an active "Current seating" arrangement |
| `migration-arrangement-layouts.sql` | One-off migration: every arrangement owns its desk layout — active ones take the shared room they were shown on, layout-less rows the room, periods with none get an active "Seating chart"; safe to re-run (never overwrites a layout edited since); ends with a check query |
| `migration-seating-rules.sql` | One-off migration creating the formula rules table (run in the Supabase SQL editor) |
| `migration-rule-scopes.sql` | One-off migration splitting rules into `scope` = seating / grouping (copies existing rules into both, then `notify pgrst`) |
| `migration-attendance.sql` | One-off migration creating the `attendance` table (run in the Supabase SQL editor) |
| `migration-schedule-overrides.sql` | One-off migration creating `schedule_overrides` + seeding the six finals dates (run in the Supabase SQL editor) |
| `schedule.html` | Schedule admin: date → schedule overrides (add / remove, finals pair, note) and a bell-schedule reference table with the roster's classes filled in |
| `schema.sql`   | Tables + RLS policies. Run in the Supabase SQL editor. Safe to re-run. |
| `design-ref.png` | Visual reference for the current theme (blue in the image = pink here) |

Every page: `<link rel="stylesheet" href="style.css">`, an **empty**
`<header class="topbar"></header>` (nav.js fills it), then at the end of
`<body>`: `shared.js`, `schedule.js`, (`cauldron.js`, `boba.js`, `farmer.js`, `farmyard.js`, `sled.js` and `workshop.js` before `wheel.js` on the Name Wheel and its pop-out; `formula.js` on Seating, Create
Groups, Family Feud and Jeopardy, `room.js` on Seating / hub / attendance), `nav.js`, then the page's
own script (`attendance.js` + `initAttendance()` on Attendance; `lesson.js`
on Lesson Plans; `bathroom.js` on Bathroom; `timer.js` on Timer; nothing on
the hub; an inline `<script>` elsewhere). Pages should have a
`<div id="status" class="status"></div>` so `setStatus()` / `showError()`
have somewhere to write.

## Auth — multi-tenant model

TeacherPal is multi-user. Every teacher has their own periods, students, room,
seating, attendance, lessons, bathroom log and schedule overrides — nothing is
shared across accounts.

- **Plain Supabase Auth: email + password.** Accounts come from the
  Supabase dashboard → Authentication → Users, or from **self sign-up**
  (below). **Forgot password?** on `login.html` is Supabase's recovery
  email: `requestPasswordReset(usernameOrEmail)` POSTs `/auth/v1/recover`
  (a username is resolved to its email first; the page says the same thing
  whether or not the account exists). The link lands on
  `login.html#…&type=recovery`; `completeAuthRedirect()` returns
  `{ recovery: true }`, the page shows "Choose a new password" and
  `updatePassword(pw)` PUTs `/auth/v1/user` (same-password and
  expired-link errors are explained). It needs the same Redirect URLs as
  sign-up. An admin can still reset a password from the dashboard.
  **A reset link's session is gated** (`session.recovery: true`,
  `isRecoverySession()`): it replaces whatever session the browser had
  (another user's is logged out first), `authHeaders()` sends the anon key
  instead of it, `hydrateProfileIntoSession()` skips it, and the bootstrap
  sends every page but `login.html` back to the reset form (open tabs too,
  via a `storage` listener). "Cancel and go to sign in" discards it. Only
  after `updatePassword()` succeeds does it become a normal session — after
  `/auth/v1/logout?scope=others` revokes every other session of that user
  (if that fails: `scope=global`, and the page asks to sign in again).
  **Any stale or used link** (`#error_description=…`, or a token
  `/auth/v1/user` rejects) signs this browser out (`discardSession()`) and
  shows "This link has expired or was already used. Request a new one." —
  on the Forgot password form when a reset was asked for or completed in
  this browser in the last 24h (`teacherpal.resetRequestedAt`; Supabase's
  error redirect doesn't say what kind of link it was), else on the sign-in
  form with a "Request a new reset link" button.
  `login.html` posts email + password to
  `/auth/v1/token?grant_type=password`; on success the session is stored
  in `localStorage['teacherpal.session']` = `{ access_token,
  refresh_token, expires_at, user: { id, email, username, display_name,
  is_admin, theme,
  teaches_periods, farmer, winter_picker, sled_race } }`. `hydrateProfileIntoSession()` runs right after the
  token exchange and fills in the profile fields.
- **Self sign-up** (`migration-self-signup.sql`). The admin opens or closes
  it on `admin.html`; the state is `app_settings.signup_open` (one row,
  starts closed), read by anyone through `signup_status()` and written only
  through `admin_set_signup_open()`. Closed = the login page hides the
  link **and** a BEFORE INSERT trigger on `auth.users`
  (`gate_new_auth_user`) refuses any self sign-up (unconfirmed and not
  invited), so a direct `/auth/v1/signup` call fails too. Dashboard users
  still go through when created with **Auto Confirm User** ticked, or
  invited. The flow:
    - `signUp({ email, password, username, displayName })` posts
      `/auth/v1/signup?redirect_to=<app>/login.html` with username and
      display name as user metadata. `handle_new_user()` makes the
      profiles row from them (is_admin false, theme `default`,
      setup_done false) and re-validates the username, so no browser
      without a session ever writes profiles.
    - **Usernames**: 3–30 of letters, digits, `.`, `_`, `-`
      (`USERNAME_RE` / `username_is_valid()`), unique case-insensitively
      (`profiles_username_lower_uidx`). The form checks
      `username_available()` as you type and again on submit.
    - Friendly errors, each pointed at its field: username taken, email
      already registered (with confirmation on, Supabase answers a known
      address with a user whose `identities` is empty — that is how it is
      detected), password shorter than `PASSWORD_MIN` (8), passwords do
      not match; plus sign-up closed, bad address and rate limits. A bare
      "Database error saving new user" (our triggers) is re-diagnosed by
      re-checking `signup_status()` and the username.
    - **Email confirmation stays on.** The page then says "Check your
      email" (Send it again → `resendSignupEmail()`). The link lands on
      `login.html#access_token=…&type=signup`; `completeAuthRedirect()`
      turns that into a session (GET `/auth/v1/user`), hydrates the
      profile and clears the tokens from the address bar. A stale link
      (`#error_description=…`) shows a friendly line. If the link lands on
      any other page (the Site URL), the `shared.js` bootstrap forwards
      the hash to `login.html`. Signing in unconfirmed says so and offers
      to resend.
    - **Sign-in goes to `setup.html`** while `profiles.setup_done` is
      false and the teacher hasn't put it off (`shouldOpenSetup()` =
      `needsSetup()` and not `setupProgress().deferred`). Reaching the
      wizard's Done step **with the bell times answered** calls
      `markSetupDone()`; "Skip setup, I'll do it later" only sets
      `deferred`, so the hub shows "Finish setting up" until then. The
      self-signup migration marked every existing account done.
    - Dashboard settings it relies on: Email provider with sign-ups allowed
      and **Confirm email** on; the app's `login.html` URLs (Vercel and
      `http://127.0.0.1:8080/login.html`) in Authentication → URL
      Configuration → Redirect URLs.
- **Profiles are owner-only.** RLS policy `profiles owner read`
  (`user_id = auth.uid()`); nothing anon reads the table. Username sign-in
  goes through `email_for_username()` (SECURITY DEFINER, one email per
  exact username). `lookupEmailByUsername()` falls back to the old table
  read before the migration.
- **The stored session is only a cache of the profile.**
  `hydrateProfileIntoSession()` therefore also runs **once on every page
  load** (fire-and-forget, from the bootstrap at the bottom of
  `shared.js`), so a `display_name` / `theme` / `is_admin` /
  `teaches_periods` changed in the SQL editor or dashboard shows up on the
  next page view instead of waiting for a sign-out. The page paints from
  the cached values first; if anything differs the helper saves the
  session, re-applies the theme, and dispatches `teacherpal:profile`
  (`detail.user`) — plus `teacherpal:teachesPeriods` when that array moved.
  `nav.js` listens and repaints the USER chip in place (it does **not**
  re-render the bar — that would re-wire the settings menu's document
  listeners).
- **Automatic profiles row per auth user.** `migration-simplify-auth.sql`
  installs a trigger `on_auth_user_created` on `auth.users` that inserts a
  matching `profiles` row (defaults: `is_admin=false`, `theme='default'`,
  `teaches_periods={0..7}`) whenever a user is created (dashboard or
  sign-up; `migration-self-signup.sql` added the sign-up metadata). A
  companion trigger `on_auth_user_email_change` keeps `profiles.email` in
  sync when the dashboard email is edited. `profiles.username` is
  nullable — set it manually if you want a display name, otherwise the
  app falls back to the email local part.
- **Session-first page load.** `shared.js` runs at the top of every page:
  it reads the stored session, and if there is none — and the page does
  not carry `body.no-auth` — hides the page (`visibility: hidden`) and
  `location.replace('login.html?from=…')`. `sb()` refreshes 60s before
  expiry and after any 401; a failed refresh clears the session and
  redirects to login with the same `from`.
- **`shared.js` is the only auth surface.** Exposed helpers:
  `signIn(email, password)`, `signOut()` (POSTs `/auth/v1/logout`, clears
  storage, redirects to login), `refreshSession()`, `hasSession()`,
  `isAdmin()`, `currentUser()` → `{ id, email, username, display_name,
  is_admin, theme, teaches_periods }`, `hydrateProfileIntoSession()`,
  `displayName()` → `display_name` → `username` → email local part (`''`
  with no session); set at sign-up, in the setup wizard's You step
  (`setMyDisplayName()`), or in SQL.
  Setup: `needsSetup()`, `shouldOpenSetup()`, `setupProgress()`,
  `saveSetupProgress(p)`, `markSetupDone()`, `currentBellSchedule()`,
  `setMyBellSchedule(b)` (`migration-onboarding.sql`).
  Sign-up: `signupOpen()`, `usernameAvailable(u)`, `signUp({...})`,
  `resendSignupEmail(email)`, `completeAuthRedirect()`, `needsSetup()`,
  `markSetupDone()`, `PASSWORD_MIN`, `USERNAME_RE`.
  Admin RPCs: `adminListUsers()` →
  `[{ user_id, email, username, display_name, is_admin, confirmed,
  created_at, last_sign_in_at }]` (every auth user, newest first) and
  `adminSetSignupOpen(bool)`.
  Theme: `THEMES` (registry), `applyTheme(id)`, `currentTheme()`,
  `setMyTheme(id)` (applies locally + POSTs `set_my_theme` RPC to persist
  on the profile).
  Winter picker: `winterPicker()` → `'sleigh'` | `'race'` (from
  `<html data-wpick>`), `applyWinterPicker(pick)` (attribute, the
  `teacherpal.winterPicker` cache, `teacherpal:winterPicker` event),
  `setMyWinterPicker(pick)` (also the session and the
  `set_my_winter_picker` RPC; logs a failure, e.g. before
  `migration-winter-picker.sql`). The profile is the source of truth and
  the profile refresh applies it; a NULL column adopts this browser's cached
  choice and saves it. Every page's bootstrap sets `data-wpick` from the
  session, else the cache; the Name Wheel and its pop-out also read the
  cache in their head script (no flash of the other picker).
  Sled race: `sledRace()` → `{ length: 'short' | 'long', picks: 1..6 }`
  (session, else the `teacherpal.sledRace` cache), `setMySledRace(patch)`
  (merges, caches, the session, `teacherpal:sledRace`, then the
  `set_my_sled_race` RPC; logs a failure). Same profile rule as the
  winter picker: a NULL column adopts this browser's cached choice.
  Farmer: `setMyFarmer(look | null)` (the session, `teacherpal:farmer` so
  the farm redraws at once, then the `set_my_farmer` RPC; throws if that
  fails, e.g. before `migration-farmer.sql`).
  Teaches-periods: `currentTeachesPeriods()` → `int[]` or `null`,
  `setMyTeachesPeriods(arr)` (dedupes / sorts / clamps to 0-7 client-side,
  updates local session, dispatches `teacherpal:teachesPeriods`, POSTs
  `set_my_teaches_periods` RPC).
- **Top-bar account chip + sign-out** (`nav.js`): every page except the hub
  shows `USER <displayName()>` — display_name → username → email local
  part (`accountLabel()` in `nav.js` wraps it) — and a small door-arrow
  icon-button; on
  the hub the chip still appears in the readout row. Both hide on
  `body.no-auth` pages.
- **`body.no-auth`** — the one escape hatch. Pages carrying this class skip
  the auth check and stay accessible to anonymous visitors. Today only
  `login.html` uses it. Any future student-facing page should carry this
  class and get its own narrow anon RLS policies on its own tables —
  never grant anon access to any of the teacher-owned tables.
- **Session storage sits in `localStorage`, not cookies.** Two tabs share
  the session; a sign-out in one tab logs the other out on its next
  request (the refresh fails → redirect).
- **Admin flag.** `profiles.is_admin boolean` (default false). Attached to
  `session.user.is_admin` at sign-in; `isAdmin()` reads it.
  Set the flag manually for admins in the SQL editor:
  `update public.profiles set is_admin = true where email = '…';`
  `nav.js` filters entries marked `admin: true` out of the top nav for
  non-admins. `admin.html` holds the sign-up switch and the user list;
  password resets happen in the Supabase dashboard.
- **Display name.** `profiles.display_name text` (nullable) — how the
  teacher is addressed: "Mr. Pal", "Ms. Mohammadi". Attached to
  `session.user.display_name`; `displayName()` falls back to `username`,
  then the email's local part. Set at self sign-up, or in the SQL editor
  (`migration-display-name.sql` seeds the two accounts), or in the setup
  wizard's You step (`setMyDisplayName()` → the `set_my_display_name` RPC,
  `migration-onboarding.sql`). Shown in the top-bar
  USER chip; a change lands on the next page load via the profile refresh
  above, no sign-out needed.
- **Teaches-periods.** `profiles.teaches_periods integer[]` (each 0-7,
  default all eight). Attached to `session.user.teaches_periods`;
  `currentTeachesPeriods()` returns the sorted array. **Source of truth
  for which bell periods count as "yours" vs "prep":**
    - `teachingMap(periods, teachesPeriods)` (schedule.js) is
      seeded from `teaches_periods` first, then overlaid with course
      names from any matching roster entry (`parsePeriodName`). A bell
      number in the map is "taught"; missing → `scheduleStatus`
      renders it as `PREP`.
    - `fillPeriodSelect(select, periods)` (shared.js) filters roster
      entries whose parsed bell number isn't in `teaches_periods`.
      Entries whose name has no bell number always pass through.
    - The bell schedule itself (`SCHEDULES` in schedule.js) still
      contains every period — real school timetable. Only display
      of "mine vs prep" is filtered.
  Change it in the top-bar gear menu → **Periods I teach** (0-7
  checkboxes). Under it, **Courses…** opens `openCoursesDialog()`
  (nav.js): add / rename / delete courses on the left, a course `<select>`
  per period on the right ("No course" = its own plans; untaught periods
  dimmed). Every change saves at once; deleting a course with plans says how
  many are deleted first; a duplicate name says so. `teacherpal:courses`
  fires when the dialog closes after a change, and Lesson Plans rebuilds its
  rows. Without `migration-courses.sql` the dialog says to run it. Toggling any checkbox calls `setMyTeachesPeriods(arr)`,
  which broadcasts `teacherpal:teachesPeriods`; `nav.js` listens and
  rebuilds `navState.teaches` so the NOW readout updates without a
  page reload.

## Database schema

All tables live in `public`. Ids are `uuid` with `gen_random_uuid()` defaults.
**Every table has `owner_id uuid not null default auth.uid() references
auth.users(id) on delete cascade`** — the tables below omit it from the
column list for brevity, but it is there on every row. Reads are RLS-filtered
to `owner_id = auth.uid()`; INSERTs get the owner from the column default
(the client never sends `owner_id`).

### `periods`
| column       | type        | notes |
|--------------|-------------|-------|
| `id`         | uuid        | PK |
| `name`       | text        | e.g. "Period 3" |
| `sort_order` | integer     | display order, default 0 |
| `created_at` | timestamptz | default now() |

### `courses` — what a teacher teaches; several periods share one
| column       | type        | notes |
|--------------|-------------|-------|
| `id`         | uuid        | PK |
| `name`       | text        | "English 9"; **UNIQUE (owner_id, lower(name))** |
| `sort_order` | integer     | |
| `created_at` | timestamptz | |

`periods.course_id` (uuid → courses.id, **on delete set null**) puts a period
in a course; null = a period on its own. **Only lesson plans use courses.**
Attendance, seating, groups, rules and the bathroom log stay per period.
Courses change year to year: set them in the gear menu → **Courses…**. An
old course with no periods keeps its plans (search still finds them).

### `students`
| column       | type        | notes |
|--------------|-------------|-------|
| `id`         | uuid        | PK |
| `period_id`  | uuid        | FK → periods.id, `on delete cascade` |
| `name`       | text        | |
| `sort_order` | integer     | display order within period, default 0 |
| `roster_number` | integer  | 1–999, nullable: a **hand-set** roster number (when Aeries differs). Empty = numbered by `rosterNumbers()` |
| `created_at` | timestamptz | default now() |

**Roster numbers** (for entering attendance in Aeries) are **computed, not
stored**: `rosterNumbers(students)` in `shared.js` numbers one period's
roster alphabetically by last name (the last word of the name, then the
whole name) from 1. A student with `roster_number` set keeps it, and the
alphabetical numbering skips the numbers those take. So adding, removing
or moving a student renumbers the period on the next load. A number set
by hand stays with the student, even if they move to another period.
Attendance's absent / tardy lists and Copy list show and sort by it;
Rosters shows it on every card.

### `seating_arrangements` — named seating charts, several per period, each with its own room
| column        | type        | notes |
|---------------|-------------|-------|
| `id`          | uuid        | PK |
| `period_id`   | uuid        | FK → periods.id, `on delete cascade` |
| `name`        | text        | "Q1", "Q2 draft"; **UNIQUE (period_id, lower(name))** |
| `assignments` | jsonb       | `{ "<pieceId>:<seatIndex>": "<student uuid>", ... }` |
| `layout`      | jsonb       | **this arrangement's own desks**: `{ version: 2, grid: 24, front: { x, y, w, h, rotation? }, pieces: [{ id, type, x, y, rotation }] }`; `null` only on rows from before `migration-arrangement-layouts.sql` (read as the old shared room) |
| `is_active`   | boolean     | **at most one per period** (partial unique index). The active one is the period's live chart |
| `created_at` / `updated_at` | timestamptz | |

`x`/`y` are in grid units (24px at zoom 1); `type` is one of `single`, `pair`,
`row3`, `group4`, `group6`, `round`, `teacher`; `rotation` is any angle in
degrees (integer, 0–359) about the piece centre. `version: 2` marks free
angles — v1 layouts only ever held 0/90/180/270 and load unchanged.
Piece geometry (desk rectangles, seat offsets) is **not** stored — it comes
from the `TYPES` table in `room.js`, so the JSON stays small and the
shapes can be tuned without a migration.

**Every arrangement owns BOTH its desks and its seats**, per period, so a
draft can be a completely different room. **One source of truth for a
period's live chart: its active arrangement** — `getActiveSeating(periodId)`
→ `{ layout, assignments }` reads it (Attendance uses that and nothing
else); drafts never affect any other page or period. Switching the active
one goes through the `set_active_seating_arrangement(p_id)` RPC (SECURITY
INVOKER — unset + set in one transaction so the one-active index never
trips). Seat ids are derived from the piece (`<piece.id>:<index into
TYPES[type].seats>`). History: `migration-seating-arrangements.sql` created
the table from the old `seat_assignments` rows;
`migration-arrangement-layouts.sql` gave every arrangement its own desks
(active ones took the shared room they were shown on, layout-less rows the
room, and every period without an arrangement got an active "Seating
chart" on the room).

**Legacy, read-only:** `room_layouts` (one shared room per owner, `key`
`'default'`, UNIQUE (key, owner_id)) and `seat_assignments` (one row per
period). Nothing writes either any more; `getRoomLayout()` is read only as
the fallback for a layout-less arrangement row, `getSeatAssignments()` only
when `seating_arrangements` doesn't exist. The old grid table
`seating_charts` is unused too; all three have commented-out `drop table`s
in their migrations.

### `seating_rules` — Formula rules, one row per (period, scope)

**Seating rules and grouping rules are two completely separate data sets.**
The `scope` column says which: `'seating'` rows are read/written only by
`seating.html`, `'grouping'` rows only by `groups.html`. A rule added on one
page never appears on, or affects, the other. Each scope has its own rule
list, its own priority order, and its own "Formula on/off" toggle.

| column        | type        | notes |
|---------------|-------------|-------|
| `id`          | uuid        | PK |
| `period_id`   | uuid        | FK → periods.id, `on delete cascade` |
| `scope`       | text        | `'seating'` \| `'grouping'` (check constraint); **UNIQUE (period_id, scope)** |
| `rules`       | jsonb       | `[{ id, type, a, b?, hard }]` in priority order (index 0 = highest). Seating types: `apart` · `together` · `close` · `front` · `back`. Grouping types: `apart` · `together` · `close` only — front/back do not exist in that scope. `a`/`b` are student uuids; pair rules stored once, applied both ways; `hard` = "Must meet" (missing → `RULE_TYPES[type].defaultHard`) |
| `use_formula` | boolean     | this scope's toggle (Seating: Randomize follows the rules; Grouping: Create Groups / Reshuffle follow them) |
| `updated_at`  | timestamptz | set by the client on save |

Upsert is `POST /seating_rules?on_conflict=period_id,scope`. The table name
is historical — it holds both scopes.

### `attendance` — one row per (period, date)
| column       | type        | notes |
|--------------|-------------|-------|
| `id`         | uuid        | PK |
| `period_id`  | uuid        | FK → periods.id, `on delete cascade` |
| `date`       | date        | local calendar day; **UNIQUE (period_id, date)** |
| `marks`      | jsonb       | `{ "<student uuid>": { status: 'absent' \| 'tardy', at: ISO } }` — **present students are not stored**; `at` is when the mark was made (shown next to tardies) |
| `updated_at` | timestamptz | set by the client on save |

Upsert is `POST /attendance?on_conflict=period_id,date`. Written by the hub
(click-to-cycle) and by Create Groups' Edit Roster (absent only — it keeps
existing tardies). Looking back at a past day is just a different `date`.

### `lesson_plans` — one row per (course, date)
| column       | type        | notes |
|--------------|-------------|-------|
| `id`         | uuid        | PK |
| `course_id`  | uuid        | FK → courses.id, `on delete cascade`; **UNIQUE (course_id, date)** — the plan every period of the course follows |
| `period_id`  | uuid        | FK → periods.id, `on delete cascade`; **UNIQUE (period_id, date)** — a period's **own** plan: a one-day *split* when the period has a course, its only plan when it has none |
| `date`       | date        | **exactly one** of course_id / period_id is set (check `lesson_plans_one_owner`) |
| `objective`  | text        | learning target |
| `agenda`     | jsonb       | `[{ id, text, minutes|null, done }]` in order — `done` is legacy (the editor no longer shows checkboxes; kept, never read) |
| `materials`  | text        | materials / links |
| `homework`   | text        | |
| `notes`      | text        | |
| `updated_at` | timestamptz | set by the client on save |

Upsert is `POST /lesson_plans?on_conflict=course_id,date` for a course plan and `?on_conflict=period_id,date` for a period's own — the two unique constraints never collide because the other column is NULL. A plan is "empty"
when every text field is blank and no agenda item has text; the editor shows
the "Add a lesson plan" prompt until then (or until the day has an attachment).

### `lesson_attachments` — files and links on a plan's day
| column         | type        | notes |
|----------------|-------------|-------|
| `id`           | uuid        | PK |
| `course_id` / `period_id` | uuid | exactly one, keyed like `lesson_plans` (course plan vs a period's own); both `on delete cascade` |
| `date`         | date        | the plan's day. **No FK to `lesson_plans`**: a file can be dropped on a day before anything is typed |
| `kind`         | text        | `'file'` \| `'link'` |
| `name`         | text        | the original file name / the link's title (1–300 chars) |
| `storage_path` | text        | files only: the object key in bucket `lesson-files`, `<owner uid>/<course or period id>/<date>/<random>.<ext>` (a check constraint makes the first folder the row's `owner_id`) |
| `url`          | text        | links only: `http(s)://…` (check constraint) |
| `mime`, `size` | text, bigint | files only: Content-Type and bytes |
| `sort_order`   | integer     | order inside the plan |
| `created_at`   | timestamptz | |

**Storage**: the private bucket `lesson-files` (`public = false`,
`file_size_limit` 50 MB). Four policies on `storage.objects` —
`lesson-files owner select/insert/update/delete`, all `to authenticated` and
all `bucket_id = 'lesson-files' and (storage.foldername(name))[1] =
auth.uid()::text` — so a teacher can only touch keys under their own uid,
and anon nothing. Files are never public: the app reads them through signed
URLs (10 minutes). The storage key is a random id; the real name lives in
`name`, so names with spaces or accents never become keys. **Copies share
objects**: Copy from course/day and a split insert new rows pointing at the same
`storage_path`, and `deleteLessonAttachment` only removes the object when
no row uses it any more. Deleting a period cascades the rows but leaves its
objects in the bucket (invisible, harmless; clear them from the dashboard
if space matters).

### `bathroom_log` — one row per trip
| column       | type        | notes |
|--------------|-------------|-------|
| `id`         | uuid        | PK |
| `period_id`  | uuid        | FK → periods.id, `on delete cascade` |
| `student_id` | uuid        | FK → students.id, `on delete cascade` |
| `date`       | date        | local calendar day |
| `out_at`     | timestamptz | sign-out time (= `in_at` on manual rows) |
| `in_at`      | timestamptz | null while the student is out |
| `manual`     | boolean     | **true = a tally, not a timed trip** (seeded from the paper tracker or adjusted by hand); never shows as "out" or in the daily log |
| `quarter`    | text        | `'Q1'..'Q4'` on manual rows; timed trips derive their quarter from `date` via `quarterOf()` |
| `count`      | integer     | passes used (manual rows); 1 on trips |
| `created_at` | timestamptz | |

Indexes on `(period_id, date)`, `(student_id)`, and a partial unique index
`(student_id, quarter) where manual` — one tally row per student per quarter.
**Passes used in a quarter = manual count + timed trips in that quarter.** The
flag limit, max-out cap and passes-per-quarter allowance (default 4) are
per-browser settings (`teacherpal.bathroom.settings`).

### `pick_lists` — the Name Wheel's named rotations, several per period
| column       | type        | notes |
|--------------|-------------|-------|
| `id`         | uuid        | PK |
| `period_id`  | uuid        | FK → periods.id, `on delete cascade` |
| `name`       | text        | "Board work", "Cold call"; 1–40 chars; **UNIQUE (period_id, lower(name))** |
| `sort_order` | integer     | order in the List select |
| `created_at` | timestamptz | |

### `pick_list_picks` — one row per student picked on a list
| column       | type        | notes |
|--------------|-------------|-------|
| `id`         | uuid        | PK |
| `list_id`    | uuid        | FK → pick_lists.id, `on delete cascade` |
| `student_id` | uuid        | FK → students.id, `on delete cascade`; **UNIQUE (list_id, student_id)** |
| `picked_at`  | timestamptz | when they were called (or marked by hand) |
| `manual`     | boolean     | marked by hand in Who's picked, not by the wheel |

No row = still to go; **Reset deletes the list's rows**. One row per pick
(not a jsonb map on the list) so two devices marking different students at
once can't overwrite each other. Upsert is `POST
/pick_list_picks?on_conflict=list_id,student_id`.

### `survey_sets` — Family Feud's named question sets, per teacher
| column       | type        | notes |
|--------------|-------------|-------|
| `id`         | uuid        | PK |
| `name`       | text        | 1–60 chars ("Unit 3: Macbeth") |
| `questions`  | jsonb       | `[{ id, question, answers: [{ text, points }], auto? }]`, ≤ 100 (check constraint, plus a 300 kB size cap). `id` is a short random string the editor keeps across edits, so a running game stays on its question; `auto: true` = the points were filled in by the editor (`autoPoints()`) and follow the answers' order. Saved with every answer's points filled, highest first |
| `sort_order` | integer     | order in the selects |
| `created_at` / `updated_at` | timestamptz | |

One row per set, so an autosave is one PATCH. The game state's `setId`
says which set is playing.

### `survey_questions` — legacy, read-only (Family Feud's first bank)
| column       | type        | notes |
|--------------|-------------|-------|
| `id`         | uuid        | PK |
| `question`   | text        | 1–300 chars |
| `answers`    | jsonb       | `[{ text, points }]`, 1–8 (check constraint), highest points first (the editor sorts on save) |
| `sort_order` | integer     | order in the game and the editor |
| `created_at` / `updated_at` | timestamptz | |

The game itself (scores, teams, the round) is not stored: it lives in this
browser (`teacherpal.showdown.game`).

### `quiz_boards` — Jeopardy's saved boards, per teacher
| column       | type        | notes |
|--------------|-------------|-------|
| `id`         | uuid        | PK |
| `name`       | text        | 1–80 chars ("Macbeth", "Grammar review") |
| `categories` | jsonb       | up to 6 (check constraint, plus a 200 kB size cap): `[{ name, clues: [{ q, a, double }] x5 }]`. A clue's **value comes from its row** (100–500, ×2 in Round 2), so nothing stores points. Saved trimmed after the last category in use; the editor always shows 6 × 5 |
| `sort_order` | integer     | order in the board list and the select |
| `created_at` / `updated_at` | timestamptz | |

The game (teams, scores, which clues are used) is not stored: it lives in
this browser (`teacherpal.quiz.game`).

### `board_games` — BoardPal's saved boards, per teacher
| column       | type        | notes |
|--------------|-------------|-------|
| `id`         | uuid        | PK |
| `name`       | text        | 1–80 chars |
| `length`     | integer     | 20 (Short) \| 30 (Standard) \| 40 (Long) (check constraint) |
| `spaces`     | jsonb       | one per space, in order (index 0 = space 1, the last = FINISH): `[{ t: 'normal' \| 'question' \| 'bonus' \| 'setback' \| 'skip' \| 'swap', n?: 1–3 }]` (`n` on bonus / setback); ≤ 40 |
| `teams`      | jsonb       | 2–6: `[{ name, color }]`, `color` an id from `COLORS` in board.js |
| `question_source` | jsonb  | null = none, `{ kind: 'sample' }`, `{ kind: 'quiz', id }` (a `quiz_boards` row) or `{ kind: 'feud', id }` (a `survey_sets` row). No FK: a deleted set reads as no questions |
| `sort_order` | integer     | order in the board list |
| `created_at` / `updated_at` | timestamptz | |

The game (token positions, whose turn) is not stored: it lives in this
browser (`teacherpal.boardgame.game`).

### `scoreboards` — the Leaderboard's saved scoreboards, per teacher
| column       | type        | notes |
|--------------|-------------|-------|
| `id`         | uuid        | PK |
| `name`       | text        | 1–80 chars ("Spelling bee") |
| `kind`       | text        | `'teams'` | `'students'` |
| `entries`    | jsonb       | ≤ 200 (check, plus a 200 kB size cap), in entry order: `[{ id, name, score, members: [{ id, name }], sid? }]`. `id` a short random string; `score` any integer (negative allowed); `members` the students on a team (`[]` for a student entry); `sid` = the student a roster-added entry came from. **The scores live here**: one PATCH per save |
| `sort_mode`  | text        | `'score'` (highest first) | `'order'` (entry order) |
| `buttons`    | jsonb       | the quick-add buttons on each row, default `[1, 5, 10, -1]` (1–6 entries) |
| `start_score` | integer    | every entry's score at the start, and after Reset (default 0) |
| `period_id`  | uuid        | FK → periods.id, **on delete set null**: the class it was set up from, if any |
| `created_at` / `updated_at` | timestamptz | the list is newest `updated_at` first |

Nothing reads Family Feud or Jeopardy. The previous Leaderboard's
`game_results`, `leaderboard_adjustments` and `leaderboard_settings` are no
longer used (dropping them is in `migration-scoreboards.sql`, commented out).

### StagePal — `productions`, `scenes`, `roles`, `castings`
| table | columns |
|-------|---------|
| `productions` | `id`, `name` (1–80), `play_key` (`romeo-juliet` \| `macbeth` \| `custom`), `period_ids` (jsonb array of period ids the production covers, 1–20; **null = every period taught**), `sort_order`, `created_at`, `updated_at` |
| `scenes` | `id`, `production_id` (cascade), `act` 1–20, `scene` 0–40, `location`, `backdrop` (a `BACKDROPS` id), `performed` jsonb `{ periodId: iso }`, `sort_order` (= act×100 + scene), `created_at` |
| `roles` | `id`, `production_id`, `scene_id` (cascade), `name` (1–60), `cut` boolean (skipped in this scene, every period), `sort_order` |
| `castings` | `id`, `production_id`, `role_id` (cascade), `period_id` → periods (cascade), `student_id` → students (cascade, **nullable**), `name` (1–80, a typed name for someone not on the roster); **exactly one of student_id / name** (check `castings_who`); **UNIQUE (role_id, period_id, student_id)** and, for typed names, UNIQUE (role_id, period_id, lower(name)); two rows on one role/period = co-cast |

Upsert is `POST /castings?on_conflict=role_id,period_id,student_id`. A built-in play is **copied** into these rows, so a teacher can edit, add or cut characters freely.

### `schedule_overrides` — dates that don't follow the weekday default
| column        | type        | notes |
|---------------|-------------|-------|
| `id`          | uuid        | PK |
| `date`        | date        | **UNIQUE (date, owner_id)** — the calendar day (local) |
| `schedule`    | text        | `early_release` \| `regular` \| `minimum` \| `double_second` \| `homecoming` \| `finals` \| `no_school` (check constraint) |
| `finals_pair` | text        | `'1-2'` \| `'3-4'` \| `'5-6'`; **required iff** `schedule = 'finals'` (check constraint) |
| `note`        | text        | optional, shown in the override list |
| `created_at`  | timestamptz | default now() |

The bell schedules themselves are **not** in the database — they are data in
`schedule.js`. This table only maps a date to one of them (**per owner** — each
teacher has their own override calendar). Upsert is
`POST /schedule_overrides?on_conflict=date,owner_id`. The historical seed of
finals dates only exists in old projects backfilled to Khalid; new accounts
add their own on `schedule.html`.

### RLS
RLS is enabled on every table (the project enables it automatically, and
`schema.sql` enables it explicitly too). Each teacher-owned table has four
policies — `<table> owner select`, `<table> owner insert`,
`<table> owner update`, `<table> owner delete` — all for the `authenticated`
role, all keyed to `owner_id = auth.uid()`. Nothing here is readable by
anon; the old `TEMP anon full access` policies were removed in
`migration-auth.sql`. When you add a new table, follow the same pattern:
`owner_id uuid not null default auth.uid() references auth.users(id) on
delete cascade`, enable RLS, add the four per-owner policies in a `DO $$`
block (never `CREATE POLICY IF NOT EXISTS` — not valid Postgres), and put
`owner_id` in any per-user uniqueness constraint.

Any future student-facing page (one where students, not the teacher, hit
the app) would need its own tables *outside* the owner_id model, with
narrow anon policies scoped to what those students should be able to do —
never grant anon access to any of the teacher-owned tables above.

## `shared.js` API

Low level: `sb(table, { method, params, body, prefer })` — one wrapper around
`fetch` to `${SUPABASE_URL}/rest/v1/<table>`. `params` become PostgREST query
params (`{ id: 'eq.<uuid>', select: '*', order: 'name.asc' }`). Writes default
to `Prefer: return=representation` so inserted/updated rows come back.
Refreshes the access token 60s before expiry, and on any 401 tries a refresh
once then retries; a failed refresh clears the session and redirects to
`login.html`.

**Database errors come in three kinds, and pages must tell them apart**:
- **No answer** (the fetch itself failed: offline, DNS, a paused project; also
  a bare 502 / 503 / 504 from the gateway): `isNetworkError(err)`. `sbFetch`
  throws these with the message `DB_UNREACHABLE` ("Can't reach the database
  right now. Check your internet connection and try again.").
- **Supabase answered that the table isn't there**: `isMissingTableError(err)`,
  true only for `err.pgCode` `PGRST205` (PostgREST) or `42P01` (Postgres).
  **This is the only case that may say "run migration-x.sql".** A missing
  RPC is `err.pgCode === 'PGRST202'`.
- Anything else: the error's own message (`err.status`, `err.pgCode`).

`dbProblem(err, 'migration-x.sql')` returns the right sentence for all three;
use it (or the two predicates) wherever a load can fail. Never match on the
message text, and never show a migration hint from a bare `catch`.

Auth:
- `signIn(email, password)` → stores session; `signOut()` → clears storage,
  POSTs `/auth/v1/logout`, redirects to login.
- `signUp()`, `resendSignupEmail()`, `completeAuthRedirect()`,
  `signupOpen()`, `usernameAvailable()`, `needsSetup()`, `markSetupDone()`,
  `adminSetSignupOpen()` — see Self sign-up in the Auth section.
  `requestPasswordReset()`, `updatePassword()` — Forgot password, same
  section. `signIn()` errors carry `.code` (`bad_credentials`,
  `email_not_confirmed`, `rate_limited`, `failed`) and `.field`
  (`'id'` / `'password'` / null) so the form shows them under the right
  input.
- `refreshSession()` → uses the stored refresh token; returns the new
  session or `null` on failure.
- `hasSession()`, `currentUser()` → `{ id, email }` or `null`,
  `currentSession()` → the whole record (`access_token`, `refresh_token`,
  `expires_at`, `user`).
- `displayName()` → the teacher's name for UI copy (`profiles.display_name`,
  else `username`, else the email's local part; `''` with no session).
- `authHeaders()` — picks the access token when signed in, else the anon
  key. Only `sb()` calls this.
- `body.no-auth` — a page carrying this class opts out of the login
  redirect (currently only `login.html`).

Data helpers (owner_id is filled by the DB default, so no helper here ever
sends it):
- `getPeriods()`, `createPeriod(name, sortOrder)`, `renamePeriod(id, name)`, `deletePeriod(id)`
- `getStudents(periodId)`, `addStudents(periodId, names[], startSortOrder)`, `updateStudent(id, fields)`, `deleteStudent(id)`, `rosterNumbers(students)` → `Map<id, n>` (one period; see the `students` table), `countStudents()` (all periods, ids only), `getAllStudents()` (every period, full rows)
- `getActiveSeating(periodId)` → `{ layout, assignments }` of the period's **active arrangement** (layout `null` = no desks) — what Attendance draws
- Legacy, read-only fallbacks: `getRoomLayout()` (the old shared room), `getSeatAssignments(periodId)`; `saveRoomLayout()` still exists but nothing calls it
- `getSeatingArrangements(periodId)` → rows by `created_at`; `createSeatingArrangement(periodId, { name, assignments, layout, isActive })`; `updateSeatingArrangement(id, { name?, assignments?, layout? })`; `deleteSeatingArrangement(id)`; `setActiveSeatingArrangement(id)` (RPC)
- `getAttendance(periodId, date)` → `{ marks, updatedAt }` or `null`; `saveAttendance(periodId, date, marks)` (upsert on `period_id,date`). Plus the same-browser cache helpers `readAbsentCache(periodId)` / `writeAbsentCache(periodId, ids)` (`teacherpal.absent.<periodId>` = `{ date, ids }`, today only), `absentIdsOf(marks)` and `todayKey()`.
- `readSitOutCache(periodId)` / `writeSitOutCache(periodId, ids)` — "sitting out" for grouping (`teacherpal.sitout.<periodId>` = `{ date, ids }`, today only, this browser only). **Not attendance**: it never writes the `attendance` table or the absent cache. Used by Create Groups only.
- `getAttendanceForDate(date)` → `[{ period_id, marks }]` for every period; `countStudentsByPeriod()` → `Map<periodId, n>`
- Courses: `getCourses()`, `createCourse(name, sortOrder)`, `renameCourse(id, name)`, `deleteCourse(id)` (periods unassigned, its plans cascade), `setPeriodCourse(periodId, courseId|null)`, `countCoursePlans(courseId)`.
- Lesson plans take a **target** — `{ courseId }` (the course's plan) or `{ periodId }` (a period's own) — through `planWhere()` / `planOwner()`: `getLessonPlan(target, date)` → row or `null`; `getLessonPlansRange(from, to)` (every row, both kinds); `getRecentLessonPlans(target, limit)` (Copy from day); `getAllLessonPlans()` (search; paged by `sbAll()` past the 1000-row cap); `saveLessonPlan(target, date, plan)` (upsert on `course_id,date` or `period_id,date`); `deleteLessonPlan(target, date)`; `EMPTY_PLAN()`. Everything selects `*`, so the page still works per period before `migration-courses.sql`.
- Lesson attachments (bucket `LESSON_BUCKET` = `'lesson-files'`, `LESSON_FILE_MAX` 50 MB): `getLessonAttachments(target, date)`, `getLessonAttachmentsRange(from, to)` (calendar counts), `getAllLessonAttachments()` (search); `uploadLessonFile(target, date, file, { onProgress, sortOrder })` (XHR so it can report progress; uploads the object, then the row, and removes the object again if the row fails); `addLessonLink(target, date, { url, name, sortOrder })`; `copyLessonAttachments(rows, target, date)` (new rows, same objects); `deleteLessonAttachment(row)`; `lessonFileUrl(row, { download })` → a signed URL (`download: true` saves it under its original name). Every Storage call goes through `storageCall()`, which refreshes the token once on a 401 / "jwt" error exactly like `sb()`.
- Family Feud: `getSurveySets()`, `createSurveySet({ name, questions, sortOrder })`, `updateSurveySet(id, { name?, questions?, sortOrder? })`, `deleteSurveySet(id)`; `getSurveyQuestions()` only reads the legacy bank (the fallback before `migration-feud-sets.sql`)
- Jeopardy: `getQuizBoards()`, `createQuizBoard({ name, categories, sortOrder })`, `updateQuizBoard(id, { name?, categories?, sortOrder? })`, `deleteQuizBoard(id)`
- BoardPal: `getBoardGames()`, `createBoardGame({ name, length, spaces, teams, source, sortOrder })`, `updateBoardGame(id, { name?, length?, spaces?, teams?, source? })` (`source` is the `question_source` column; stamps `updated_at`), `deleteBoardGame(id)`
- Leaderboard: `getScoreboards()` (newest first), `createScoreboard({ name, kind, entries, sortMode, periodId, buttons, startScore })`, `updateScoreboard(id, { name?, entries?, sortMode?, periodId?, buttons?, startScore? })` (stamps `updated_at`; if the second part of the migration hasn't run, the first save that meets the missing columns retries without them and later saves leave them out, `scoreboardExtrasSaved()`), `deleteScoreboard(id)`
- StagePal: `getProductions()`, `createProduction({ name, playKey, sortOrder, periodIds })`, `updateProduction(id, { name?, periodIds? })` (`renameProduction` wraps it; if `period_ids` isn't on the table yet the write is retried without it and `productionPeriodsSaved()` turns false), `deleteProduction(id)` (everything cascades), `getProductionData(productionId)` → `{ scenes, roles, castings }`, `createStageScenes(productionId, rows)`, `updateStageScene(id, { act?, scene?, location?, backdrop?, performed?, sort_order? })`, `deleteStageScene(id)`, `createStageRoles(productionId, rows)`, `updateStageRole(id, { name?, cut?, sort_order? })`, `deleteStageRole(id)`, `addCasting(productionId, roleId, periodId, studentId)` (upsert), `addCastingName(productionId, roleId, periodId, name)` (someone not on the roster), `removeCasting(id)`
- Pick lists (Name Wheel): `getPickLists(periodId)`, `createPickList(periodId, name, sortOrder)`, `renamePickList(id, name)`, `deletePickList(id)` (its picks cascade); `getPickListPicks(listId)` → `[{ student_id, picked_at, manual }]` oldest first, `addPickListPick(listId, studentId, { manual, at })` (upsert: picking again moves the date), `removePickListPick(listId, studentId)`, `clearPickListPicks(listId)` (Reset)
- `getBathroomLog(periodId, date)`, `getBathroomHistory(periodId)` (all dates, newest first, ≤2000), `getBathroomQuarter(quarter, from, to)` (every period: trips dated in `[from, to]`, either end `null` = open, plus that quarter's manual tallies; paged), `bathroomSignOut(periodId, studentId, date)` → row, `bathroomSignIn(id)` → row, `deleteBathroomTrip(id)`, `setManualTally(periodId, studentId, quarter, count)` (read-then-write because the uniqueness is a partial index; count 0 deletes)
- `getScheduleOverrides()` → rows ordered by date; `saveScheduleOverride({ date, schedule, finals_pair, note })` (upsert on `date,owner_id`; `finals_pair` is nulled unless `schedule === 'finals'`); `deleteScheduleOverride(id)`
- `getFormulaRules(periodId, scope)` → `{ rules, useFormula }` for **that scope only**; `saveFormulaRules(periodId, scope, rules, useFormula)` (upsert on `period_id,scope`). `scope` must be `'seating'` or `'grouping'` (`assertScope` throws otherwise). No helper reads or writes both scopes in one operation.

Full screen: `toggleFullscreen()` / `enterFullscreen()` / `exitFullscreen()`,
`isPresent()`, `setPresentMode(on, { remember })`, `isTyping(el)`; any
`[data-fullscreen]` button is wired automatically and mirrors the state in
`aria-pressed`; pages listen for `document` event `teacherpal:present`
(`detail.on`). See the Design rules for behaviour.

UI helpers: `fillPeriodSelect(selectEl, periods, preferredId)` (remembers the
last-used period in `localStorage`), `getLastPeriodId()` / `setLastPeriodId()`,
`escapeHtml()`, `shuffle()`, `setStatus(msg, 'info'|'ok'|'error')`, `showError(err)`,
`isConfigured()`.

## Rules — keep future sessions consistent

1. **No npm, no build step, no frameworks, no ES modules.** Plain script tags.
   Everything in `shared.js` is a global on purpose.
2. **All Supabase access goes through `shared.js`.** (`formula.js` is UI +
   solver only and takes rules in/out through callbacks.) Pages never call `fetch`
   on the Supabase URL, never touch `/auth/v1/*` themselves, never touch the
   anon key, never build REST URLs. Add a helper in `shared.js` instead.
   `authHeaders()` is the one place that decides which bearer to send.
3. **The anon key is public by design** (it is shipped to browsers). Security
   comes from RLS policies, not from hiding the key. Never put a service-role
   key anywhere in this repo.
4. **`schema.sql` must stay idempotent**: `create table if not exists`, and
   policies wrapped in `DO $$ ... END $$` blocks that check `pg_policies`
   first. **Never use `CREATE POLICY IF NOT EXISTS`** (not valid Postgres).
5. **Every teacher-owned table needs `owner_id` + four per-owner policies.**
   `owner_id uuid not null default auth.uid() references auth.users(id) on
   delete cascade`, then RLS enabled, then select/insert/update/delete
   policies for the `authenticated` role, all keyed to
   `owner_id = auth.uid()` (see the DO block at the bottom of `schema.sql`).
   Any per-user uniqueness constraint must include `owner_id` (`(key,
   owner_id)`, `(date, owner_id)`, …). Client helpers **never** send
   `owner_id` — the DB default fills it. The **only** exception would be
   tables for a future student-facing page (one loaded without a session),
   which would get their own narrow anon policies and live outside the
   ownership model; anon must never be able to touch a teacher-owned table.
6. **Keep the table/column listing comment at the top of `schema.sql`** in
   sync with the tables, and keep the schema tables in this file in sync too.
7. **Projector-first UI.** Fluid root font (14–22px, scales with the screen), large buttons, high contrast. There is
   **one** big-screen mode for the whole app — the full-screen system in
   `shared.js` (`body.present`, see the Design rules) — never add a
   page-local "present" or fullscreen toggle; hook the `teacherpal:present`
   event and hide chrome with `.no-present` instead.
8. **Escape user text with `escapeHtml()`** whenever student/period names go
   into `innerHTML`.
9. **`cascade` deletes are relied on**: deleting a period deletes its students
   and its seat assignments in the database, so the client does not clean up.
10. Deploy is just `git push` — Vercel serves the repo root. Don't add a build
    command or output directory.
11. **Seating rules and grouping rules are separate data sets**, scoped by
    `seating_rules.scope`. `seating.html` uses `RULE_SCOPE = 'seating'`,
    `groups.html` uses `RULE_SCOPE = 'grouping'`, and every load/save passes
    that constant. `shared.js` and `formula.js` share **algorithms only,
    never rule data** — don't add code that merges, copies or reads across
    scopes (the one-off migration was the only exception).
12. **Bell schedules (and quarters) are data in `schedule.js`, never
    hard-coded elsewhere.** `QUARTERS` holds the Q1–Q4 date ranges
    (`quarterOf(ymd)`, `currentQuarter()`); Q2/Q4 end on the finals weeks,
    the other boundaries are placeholders — adjust them to the real calendar.
    Don't put a year calendar (holidays, minimum days) in code — those are
    `schedule_overrides` rows managed on `schedule.html`. Period ↔ class
    mapping comes from the roster period *names* (`parsePeriodName`), not from
    `sort_order`, so name periods "3rd Period - English 9" / "Period 3 …".
    **A teacher at another school** answers "No" on the wizard's Bell times
    step and enters their own regular day; it is stored on the profile
    (`profiles.bell_schedule`, `source: 'custom'`) and `customBells()` reads
    it from the session. Then **every weekday is that day**: `scheduleFor()`
    returns it for any key but `no_school` (the West High special schedules
    don't apply), `defaultScheduleKey()` never says early release, and
    `scheduleOptions()` (the Schedule page's override menu) offers only No
    School and Regular day. Pages never special-case it: they all go through
    `resolveSchedule()` / `scheduleFor()`. Custom special schedules (minimum
    days, finals) don't exist yet.
13. **Attendance has one source of truth: the `attendance` table.** The
    localStorage key `teacherpal.absent.<periodId>` is only a same-browser
    cache of today's absentees (so Seating's Formula and Create Groups can
    read it synchronously); every page that changes attendance writes the
    table *and* the cache through the `shared.js` helpers. Tardy = present
    for grouping/seating purposes. **"Sitting out" is not attendance** — it
    is a grouping-only, same-day, same-browser list
    (`teacherpal.sitout.<periodId>`, `read/writeSitOutCache`) and must never
    be written into the `attendance` table or the absent cache: a student at
    the nurse who was marked present stays present in the record.
15. **The hub is a launcher and stays one.** It pulls no data: every tool
    loads its own data on its own screen. Cross-module events still exist
    for pages that want them — `attendance.js` broadcasts `teacherpal:period
    { periodId, date }` and `teacherpal:attendance { … counts }` and exposes
    `window.attendanceView.selectPeriod(id)`; `nav.js` broadcasts
    `teacherpal:tick { now, sched, status }` every second (use it instead of
    your own `setInterval` for clock-driven UI).
14. **Seating geometry lives in `room.js`** (`TYPES`, `G`, `FRONT`, `bbox`,
    `labelStyle`, `roomBounds`, `fitSeatLabel`). Any page that draws the room
    loads it; don't copy the table. **No name may render outside its seat**:
    every page that draws seats runs `fitSeatLabel()` on each label after
    rendering (and after a rotation, a full-screen toggle and
    `document.fonts.ready`). It wraps only between words (`.seat-label` is
    `overflow-wrap: normal` — never split a name mid-word) and shrinks the
    type, by default down to 70% of its CSS size, until the longest word and
    all lines fit. As a last resort it sets `.clip`: one line with an
    ellipsis. The full name is always in the seat's `title`.

## Themes — per-user visual styles

TeacherPal ships five themes. **All five share one layout**: default is
the structure, and every other theme is a colour swap of it. A theme is
(almost) nothing but a block of colour tokens.

**How a theme is built:**

- **Structure is shared, never per theme.** Spacing, font sizes,
  transition and touch tokens sit in the shared `:root { … }` block. Fonts,
  radii, tracks and weights sit in the default block and are *inherited*.
  No other theme redefines them, so a layout change to default lands
  everywhere.
- **Colour tokens are per theme, and complete.** default defines its
  colours in two places: the `:root, :root[data-theme="default"]` block at
  the top of `style.css`, plus the HUD / attendance / wheel / noise tokens
  in the plain `:root { --hud: … }` block in the Hub section. **Every other
  theme's `:root[data-theme="<id>"]` block redefines every colour variable
  from both**, so nothing falls back to a default value. That means `--bg-*`,
  `--card*`, `--border*`, `--text*`, `--accent*`, `--lavender*`,
  `--group-*`, `--danger`/`--ok`, gradients, shadows, `--panel-bg`/
  `--field-bg`/`--topbar-bg`/`--on-accent`, the `--surface-tint-*`,
  `--canvas-dot`, `--hud-*`, `--att-*`, `--wheel-*` and `--noise-*`.
  The **room and accent tokens** default to the surfaces above (set once in
  the default block, which pink inherits through `:root`), so a theme sets
  them only to break away:
    - `--seat-bg` / `--seat-line` (a taken seat; = `--card-3` /
      `--surface-tint-strong`) and `--seat-empty-bg` / `--seat-empty-line`
      (= `--card-2` / `--border-strong`).
    - `--chart-floor` (Attendance canvas, `transparent`) and `--room-floor`
      (Seating canvas, `--card`).
    - `--label-ink` (`.hud-key`, `.gp-title`, `.hub-section-title`,
      `.att-list h3`; = `--text-muted`) and `--figure-ink` (`.hud-val`
      readouts; = `--text`).
    - `--chip-line` / `--chip-ink` (`.hud-chip` at rest; = `--hud-line` /
      `--text-muted`).
    - `--accent-ink` (every `color:` that used `--accent` / `--hud` — links,
      icons, period numbers, today marks; = `--accent`). A theme whose accent
      is too dark for text points it at a lighter tint (halloween and thanksgiving do). Only the
      active tab icon keeps `--accent` itself.
  **Depth tokens** (set once in default, off there and in pink, which
  inherits them): `--panel-shadow` (under every `.hud-box`; `none`),
  `--hover-lift` (`0px`) and `--hover-glow` (`none`) — on hover, buttons,
  `.wk-cell`, `.lp-att` and `.mo-day` take `translate: 0 var(--hover-lift)`
  and `box-shadow: var(--hover-glow)` from one `:where(…):hover` rule.
  `translate` is its own property, so it never fights a component's
  `transform`; `:where()` keeps the rule at zero specificity so any
  component's own hover / pressed shadow still wins. halloween and thanksgiving turn all three on.
  `--body-pattern` is `none` unless the theme has a texture. Optional:
  `--group-c1…c5`, five named group-card colours (halloween and thanksgiving use them). When you add a
  colour token to default, add it to **every** theme block in the same change.
- **WCAG AA for every text/background pair.** `--text`, `--text-2`,
  `--text-muted`, `--accent`, `--lavender`, `--danger`, `--ok` and
  `--att-tardy` are all used as text. Each must reach ≥ 4.5:1 on `--bg-0`,
  `--card`, `--card-2` and `--card-3`. `--on-accent` must reach it on
  `--accent`, and `--wheel-ink` on every `--wheel-r*` and `--wheel-won`.
  Student names (seats, group cards, wheel, attendance, full screen) are
  `--text` / `--wheel-ink`, so they stay high contrast automatically.
- **Extras are opt-in by name.** Only pink, halloween, thanksgiving and winter have any (halloween's, thanksgiving's and winter's are listed under them below); pink's are selectors written
  `:root[data-theme="pink"] …` (mascots, the Timer/Wheel skins, the
  12-hour clock in `nav.js`). A theme without extras behaves exactly like
  default: a 24-hour clock, no mascots (the `--pink-mascot-*` vars are
  undefined, so `.pink-mascot` stays hidden), and the default Timer dial
  and wheel. The one spot that names default is the Timer rule hiding
  `.dial-arc` (`:root[data-theme="default"],
  :root[data-theme="halloween"], :root[data-theme="thanksgiving"], :root[data-theme="winter"], :root:not([data-theme])`). Any new default-like theme must join that
  selector, or its dial shows both rings. `wheel.js`'s `wide` label gap
  is "not pink", so it needs nothing.

**The five themes:**

- **`default`** — the original dark HUD (deep plum-navy, near-black cards,
  subtle pink accent, Orbitron uppercase labels, corner ticks). Default for
  every account and every logged-out page. See the Design rules below.
- **`halloween`** — a **colour swap of default** (tokens only, depth
  tokens on) plus two small opt-in extras. Purple-black ground `#120D1A` →
  canvas `--bg-1` `#1A1226` → cards `#241833` (wells `#1C1329`, raised
  `#2F2043`), borders `#4A3161` / strong `#7A55A0`. Text bone `#F5E6D3`
  (13.7:1 on the card), body `#DCCBBE`, muted / labels `#A08BB8` (≥ 4.88:1
  on every surface). **Pumpkin `#FF7518`** is `--accent`: primary buttons,
  icons, active edges, rings, and every hover (`--border-hover`, `--hud-line-strong`,
  an orange `--hover-glow`). **Purple** is the secondary: panel lines
  (`--hud-line` `#8B4FBF` at 0.55), selected / pressed fills
  (`--gradient-accent` is purple, edged in orange by `--shadow-pressed`) and
  `--lavender` `#C394EE` as text (`#8B4FBF` itself is too dark for text).
  **Witch green `#7FBF3F`** is only `--ok` (success, quiet noise zone).
  Tardy is candy-corn `#F5C04B` so it never reads as the orange accent.
  Groups cycle pumpkin / green / purple / candy corn / bone; wheel slices
  are deep pumpkin, purple and green with bone names (≥ 6.8:1); seats are
  purple `#3A2852` with lilac edges on a `#0E0A14` floor (names 10.7:1).
  **Extras** (the halloween rules next to pink's mascots, all scoped to
  `:root[data-theme="halloween"]:not(:has(body.timer-popout, body.noise-popout,
  body.wheel-popout))` so the projector pop-outs and the timer PiP stay
  clean). **All decoration sits behind content**: body background layers, or
  pseudo-elements at `z-index: -1` with `pointer-events: none` — never over
  text, never in the way of a click. Every image is an inline-SVG data URI
  token (`--halloween-*`):
    - **Page** (`body` background, top layer first): a cobweb in each corner
      (top `clamp(11rem, 20vw, 19rem)`, bottom smaller; bone at 8.5%), the
      `--halloween-vignette` edge shadow, then `--body-pattern` — a 560px tile
      of bone bats at varied sizes (part 2 below).
    - **Drifting bats**: `html::before` / `::after`, two purple flocks with a
      faint pumpkin rim just under the top bar, `position: fixed; z-index:
      -1` (under every panel — they show in the gaps, mostly on the hub),
      looping left → right on `halloween-drift` (46s and 71s, a gentle bob).
      Under `prefers-reduced-motion` the animation is removed and they rest
      at their base `transform` (14vw / 68vw). The app-wide reduced-motion
      `*` rule does **not** reach pseudo-elements, hence their own query.
    - **Corner cobwebs** on `.hud-box`, `.card`, open dialogs and
      `.arr-dialog-inner`: an `::after` (inset 0, `border-radius: inherit`,
      z -1) with a 2.8rem web in each top corner; the box gets `isolation:
      isolate` so the -1 layer stays above its own background.
    - **Empty states** (`.list-empty`, `.chart-empty`, `.empty-state`,
      `.lesson-empty`): a grinning jack-o'-lantern (`--halloween-jack`, 4rem)
      with an orange `drop-shadow` glow.
    - **Section headings**: a small lilac bat with pumpkin eyes before
      `.card-head h2`, `.gp-title` and `.br-panel-head h3`; a glowing
      jack-o'-lantern before `.hub-section-title`.
    - **Part 2** (the "Halloween extras, part 2" block, after the rules
      above; tokens `--halloween-grave / -ghost / -fog`):
      - `--body-pattern` is a 560px tile of ten bats at varied sizes and
        angles over the whole page; the bigger ones are fainter (3.5–7%).
      - The page background adds a graveyard silhouette along the bottom
        (`--halloween-grave`: two dead trees at the ends, stones and
        crosses, near-black with a faint purple rim), under the corner webs.
      - `body::after` is a purple fog along the bottom (fixed, 32vh, z -1),
        a 200vw strip whose pattern repeats every 100vw, sliding one screen
        in 140s (`halloween-fog`) so it loops seamlessly.
      - The corner webs also cover `.gp-panel`, `.br-panel` and the hub's
        `.hud-panel` (`position: relative` + `isolation` added for them).
      - Empty lists (`.list-empty`, attendance's `li.none`, Bathroom's
        `.br-none`) show a little ghost with a bat; the jack-o'-lantern
        stays on the big empty states.
  **Timer**: the dial is a carved jack-o'-lantern (see the Timer section).
  24-hour clock, default wheel.
- **`thanksgiving`** — a **colour swap of default** (tokens like halloween,
  depth tokens on) plus seasonal mascots. Page `#1F1511` → canvas `--bg-1`
  `#2A1D16` → cards `#38281E` → wells `--card-2` `#2E2018` (sunk) →
  raised / hover `--card-3` `#473325`; borders `#6B4A33`. Text cream
  `#F5E6D0`. **Burnt orange `#D2691E`** is `--accent` (buttons, rings,
  active edges; `--gradient-accent` runs orange into cranberry),
  **cranberry `#9B2335`** the secondary fill, **amber `#E8A33D`** tardy.
  **Three deliberate departures from the brief, for AA** (the brief asked
  for all text to pass): muted / labels are `#C2A381`, not `#B59878`
  (that was 4.4:1 on raised); orange is 3.9:1 on the card, so orange text
  and icons use `--accent-ink` `#F09A55`; cranberry text is `--lavender`
  `#F08C98`. `--on-accent` is cocoa `#1F1511`. Lowest ratio over page /
  card / well / raised:

  | Pair | Ratio |
  |---|---|
  | text | 9.7:1 |
  | text-2 | 7.2:1 |
  | muted / labels | 5.0:1 |
  | accent-ink | 5.4:1 |
  | lavender | 5.0:1 |
  | danger | 5.2:1 |
  | ok | 6.8:1 |
  | tardy | 5.5:1 |
  | on-accent on orange | 4.9:1 |
  | seat names (`#4E3626` seats, `#B08560` edges, `#150E0B` floor) | 9.1:1 |
  | wheel names | ≥ 5.7:1 |
  | farmyard name plate (cream on cocoa) | ≥ 13:1 |
  | pie digits on the dish | 13.9:1 |

  **Extras** (scoped like halloween's, never in the projector pop-outs; all
  behind content):
    - **Page**: `--body-pattern` is a 240px tile of faint leaves, and
      `html::before` / `::after` are two fixed full-viewport layers
      (`z-index: -1`) with a couple of leaves each, drifting slowly down and
      across on `tg-fall` (44s and 63s). Reduced motion removes the
      animation (their own query: the app-wide `*` rule doesn't reach
      pseudo-elements).
    - **Timer**: a pumpkin pie (see the Timer section). **Noise Meter**: a
      turkey, with a feather level bar and an acorn rider (see the Noise
      Meter section). **Name Wheel**: a farmer choosing a turkey (`farmyard.js`, see the
      Name Wheel section).
  Tokens: `--tg-*` (pie), `--tk-*` (turkey), `--fy-*` (farmyard, including
  the pen's fence `--fy-pen-*`, the farm sign `--fy-sign-*`, the column's wall `--fy-wall*`, the
  line's oven `--fy-oven*`, belt / frame / packer / labeller, the
  package's roast turkey `--fy-roast*` / `--fy-bone`, foam tray
  `--fy-foam*`, film and label, and the shelf `--fy-shelf*` /
  `--fy-sold`). 24-hour
  clock.
- **`winter`** — a **colour swap of default** (tokens like halloween and
  thanksgiving, depth tokens on) plus seasonal mascots. Night blue page
  `#0F1624` → canvas `--bg-1` `#162030` (the brief's "#16203049" read as
  that) → cards `#1D2838` → wells `--card-2` `#172131` → raised `#28364A`;
  borders `#3D4E66`. Text `#EAF0F7`, body `#C3CEDC`, muted `#94A3B8`.
  **Ice blue `#6BC4E8`** is `--accent` (and `--accent-ink`: it reads as
  text on every surface); **pine `#4A8C6F`** is the secondary fill
  (`--gradient-accent` runs ice into pine), and as text `--lavender`
  `#7CC4A2` (pine itself is 3.7:1 on the card); **lantern amber `#E8A33D`**
  only as tardy and the warm windows. `--on-accent` is night blue. Lowest
  ratio over page / card / well / raised: text 10.7, text-2 7.7, muted 4.8,
  accent 6.2, lavender 6.0, danger 5.5, ok 6.8, tardy 5.7; on-accent 9.2;
  seat names 10.0; wheel names ≥ 6.7.
  **Extras** (scoped like halloween's, never in the projector pop-outs; all
  behind content, **all still**: no falling snow, for calm and speed):
    - **Page** (the "Winter extras" block): body background layers — a
      frost spray in each corner (`--winter-frost-tl/tr/bl/br`, inline SVG)
      and snow settled along the bottom edge (`--winter-drift-img`, kept
      faint so text near the bottom keeps AA).
    - **Timer**: a melting snowman. **Noise Meter**: a snow globe. **Name
      Wheel**: Santa's sleigh on a snowy hilltop (`workshop.js`) or, if the
      teacher picks it, a sled race (`sled.js`). See each section.
  Tokens: `--wt-*` (snowman), `--sg-*` (globe), `--ws-*` (hilltop),
  `--winter-*` (page). 24-hour clock.
- **`pink`** — a **pure colour swap of default** (depth tokens off) with four tiny extras. Same
  layout, spacing, radii, borders, fonts, weights, tracks, shadows,
  animations and components: only palette tokens differ (light cream-pink
  ground, white cards, deep-plum text, bubblegum-pink accent) with
  equivalent contrast. The intentional additions: **12-hour clock with
  AM/PM** in the topbar (`fmtWallClock({ hour12: true })` when
  `currentTheme() === 'pink'`); the **original mascot set** (bunny,
  axolotl, cat, cloud, star) used on empty states, the login hero and a
  hub-corner flourish; and **stronger hub-card outlines** — `--hud-line`
  (0.24 alpha) is near-invisible on cream, so `.hub-section .hud-panel`
  rests at 0.55 with hover stepping to 0.95 plus darker ticks and a rose
  shadow over the shared lift/glow (`.setup` cards stay quieter at 0.34).
  Scoped to the hub: tool pages' `.hud-box` keeps the quieter line.
  And a **faint heart pattern** on the page background — see `--body-pattern`
  below. The **Timer dial** is the one component with a real per-theme skin
  (the bunny IS the dial — it drains top to bottom, holds the time in a heart,
  perks up in the last minute and celebrates at zero; Comfortaa digits,
  sentence-case label) — see the Timer section; the **Noise Meter** has the
  other one (the bunny IS the meter — see the Noise Meter section; halloween
  has its own there too, a ghost rising from a grave). Everywhere
  else: no HUD tick suppression, no sentence-case override, no separate
  fonts, no rounded-card overrides — layout changes to default carry into
  pink automatically.
- **`--body-pattern` / `--body-pattern-size`** — the per-theme page texture,
  wired in as the **first background layer** of `body` (and of `body.hub`,
  which sets its own background). default leaves it `none`; pink sets an
  inline-SVG data URI of three small hearts per 96px tile, at different
  sizes and angles, in `#F3BFD4` at 32% — a shade off `--bg-0`, so it reads
  as texture up close and disappears from the back of the room. It is a
  *background layer*, so it is always behind cards and can never land on
  text; cards are opaque in pink, so the hearts only show in the gutters.
  The projector pop-outs (`body.timer-popout`, `body.noise-popout`) set
  `background-image: none` to stay flat. No image file — data URI only.
- **Reduce effects — "for slower computers"** (a checkbox in the gear menu,
  under the themes; works with every theme). `profiles.reduce_effects`
  (`migration-reduce-effects.sql`) is the source of truth, so it follows
  the teacher between computers; `localStorage['teacherpal.effects'] =
  'reduced'` is the cache every head script reads (next to the theme), so
  a page never starts with the effects on. `shared.js`: `reduceEffects()`,
  `applyReduceEffects(on)` (attribute + cache + `teacherpal:effects`),
  `setMyReduceEffects(on)` (also the `set_my_reduce_effects` RPC); the
  profile refresh re-applies it. On = `<html data-effects="reduced">` (the
  timer's mini window copies it), and the **"Reduce effects" block at the
  very end of `style.css`** does the rest; there is no JS behaviour change.
  **It keeps** every scene, every pick animation (spin, boil, the farmer's
  walk / lift / toss, the race, the cup's shake / swirl / straw /
  spotlight), the timer's drain, final-minute and time's-up states, and the
  noise meter's reading and its loud / alert reactions. **It drops**:
    - ambient motion: the page decorations (bats, fog, leaves), idle loops
      (breathing, bobbing, blinking, pecking, swaying, the sledders jostling at the top, the thinking
      farmer), smoke, flicker, licking flames, the level bar's rider;
    - half of every particle burst and the sleds' snow spray (`> i:nth-child(even)`), half the snow
      globe's flakes and mood fx, and the cauldron's embers;
    - expensive paint: backdrop blur everywhere, drop-shadow glows and blur
      filters in the tools (the farm's sun glow is
      hidden), animated filters, the glow tokens (`--hover-glow: none`,
      `--hud-glow*` = `0 0 0 transparent`, since they sit inside shadow
      lists), and the big digit glow on the default / halloween timer.
  Farm turkeys share parts between idle and pick states, so the idle rules
  exclude the pick classes (`.fy-turkey:not(.scared, .inspected) .fy-torso`,
  …). **A new themed animation must pick a side**: if it's ambient or a
  glow, add it to that block; if it is the pick / timer itself, leave it.
  It is not the same as `prefers-reduced-motion` (which also stops some
  pick-time motion and is the OS's call); both can be on at once.

Storage & flow:

- **`profiles.theme text default 'default'`** (one of `default`, `pink`,
  `halloween`, `thanksgiving`, `winter`; NULL = never chosen on the server). **The
  profile is the source of truth**, so a theme follows the teacher across
  devices; `localStorage['teacherpal.theme']` is only the cache the head
  script reads to avoid a flash. `hydrateProfileIntoSession()` resolves it
  with `profileTheme()` on every page load: a theme on the row wins (an
  old id is renamed and written back); NULL adopts this browser's theme and
  saves it (`saveThemeToProfile()`), so the move from browser-only themes
  lost nobody's choice; no column / no row keeps the cached value. Writes go
  through `set_my_theme` (`setMyTheme()`). The same rule keeps
  `teaches_periods` when that column is missing, instead of resetting it.
- **`shared.js`**: `THEMES` (the registry), `applyTheme(id)` (attribute +
  localStorage + `teacherpal:theme` event), `currentTheme()`,
  `setMyTheme(id)` (also calls `set_my_theme` RPC to persist server-side).
- **Old ids.** The themes were renamed (jarvis → `default`, marwa → `pink`)
  and earthy was removed. `LEGACY_THEMES` in `shared.js` maps the old ids
  (earthy → `default`) wherever a theme is read — `applyTheme`, `setMyTheme`,
  the profile refresh — and each page's head script carries the same map,
  so a stale localStorage value or an unmigrated profile row still lands
  on the right theme.
- **Head script.** Every page except the login page has a tiny synchronous
  `<script>` in `<head>` before the stylesheet link — it reads
  `localStorage['teacherpal.theme']` and sets `data-theme` on `<html>` so
  the correct tokens apply *before* the CSS parses. No flash of the wrong
  theme.
- **The login page is always `default`.** `login.html` hard-codes
  `<html data-theme="default" data-theme-lock>` and has no head script, so
  a newcomer from a shared link sees the same page whatever this browser
  last used (no seasonal themes there). `applyTheme()` still caches the
  signed-in teacher's theme on a locked page, it just doesn't put it on
  screen; the next page picks it up.
- **Settings menu.** `nav.js` renders a small gear-icon `<details>` widget
  in the top bar. Inside: radio-style theme options from `THEMES`. Changing
  the selection calls `setMyTheme` immediately. Available on every page
  that has the top bar (not login).

To add a new theme:

1. Add `{ id: 'my-theme', label: 'My Theme' }` to `THEMES` in `shared.js`.
2. Copy the closest colour block in `style.css` — `:root[data-theme="halloween"]`
   for a dark theme (its decorations live in separate `:root[data-theme="halloween"] …` rules and do not come along), `:root[data-theme="pink"]` for a light one
   (its extras live in separate `:root[data-theme="pink"] …` rules and do
   not come along) — and rename the selector. Swap colour values only:
   every colour variable listed above, none of the structural ones.
3. Check every text/background pair for WCAG AA (see above). For a dark
   theme, add it to the Timer `.dial-arc` selector.
4. Nothing else: the gear menu lists `THEMES`, `set_my_theme` accepts any
   id, and every account can pick it. The clock is 24-hour unless
   `nav.js` is changed.
5. Test at 1366×768, 1080p, 4K and 375px, and on the projector.

The `set_my_theme(text)` RPC validates `^[a-z0-9_-]+$` and length ≤ 40 so
any junk name is rejected at the server. Unknown ids on the client just
fall back to the default (no matching `:root[data-theme=…]` block); harmless.

### Pink mascots

Pink ships an original cast of 5 characters (nothing copied from Sanrio /
Hello Kitty / Miffy / any existing IP — drawn from simple geometric
primitives in the palette). All 48×48 viewBox, bold sticker style, each a
CSS variable inside the pink token block:

| id        | Character                              | Where it appears |
|-----------|----------------------------------------|------------------|
| `bunny`   | round bunny with a bow                 | `.chart-empty`, hub-launcher corner flourish |
| `axolotl` | smiling axolotl with rose feather gills| `.empty-state`, login hero |
| `cat`     | round cat with a bow                   | `.list-empty` |
| `cloud`   | sleepy cloud, closed-arc eyes          | (available via `.pink-mascot`) |
| `star`    | 5-point star                           | `.lesson-empty` |

Drop one anywhere with `<span class="pink-mascot" data-mascot="bunny"></span>`
(defaults 3rem square; hidden in other themes). In any theme other than
`pink` the element collapses to `display:none`.

## Design rules — dark premium dashboard (pink)

Reference: `design-ref.png` (a dark fintech dashboard) with its blue swapped
for a subtle pink. Deep plum-navy ground with a soft radial glow, near-black
cards with 24px corners, faint 1px borders with a pink glow line along the top
edge, white medium-weight card titles with a square outlined ↗ button at the
top-right, bordered pill chips, outlined percentage badges, slim progress
bars, muted gray secondary text. This is the **default theme**.
See the Themes section below for the per-user switcher and the `pink`, `halloween` and `thanksgiving` themes.
All styling lives in `style.css`; pages carry almost no inline styling.

- **Tokens first, per theme.** Every color, gradient, shadow, font, radius and
  typographic track is a CSS variable defined inside a
  `:root[data-theme="<id>"] { ... }` block. Structural tokens (spacing,
  font sizes, transition, touch, page-pad) live in the shared `:root {…}`
  block. `:root, :root[data-theme="default"]` share the same values, so an
  unstyled page (no `data-theme` attribute yet) still renders correctly.
  Never hard-code a hex color, radius or shadow anywhere else.
- **Palette.** Ground `--bg-0 #151320` → `--bg-1 #1E1A2E` (radial glow on
  `body`, plus a faint pink glow at the top). Surfaces `--card #0D0B14`,
  `--card-2 #15121F` (inputs, chips, wells, rows), `--card-3 #1C1828`
  (hover). Borders `--border rgba(255,255,255,.06)`, `--border-strong .12`,
  `--border-hover .16`. Text `--text #FFFFFF`, `--text-2 #C9C4D4`,
  `--text-muted #8B8699`. Accent `--accent #F07FAE`, `--accent-deep
  #D9578F`, `--accent-soft` / `--accent-glow` (rgba tints), secondary
  `--lavender #B79CF5`, `--danger #FF7A8A`, `--ok #6FD3A6`.
- **Card recipe** (`.card`, `.tile`, `.group`, and `.neu-raised` which now
  aliases it): `background: var(--card)`, `1px solid var(--border)`,
  `--radius-lg` (24px), `--shadow-card`, `padding: var(--space-5)`, a `::before`
  1px `--gradient-glow-top` line across the top edge, hover → `--border-hover`
  (+ `--shadow-card-hover` and a 2px lift on tiles). Inner rows/wells use
  `--card-2` with `--radius-md` (14px). Controls use `--radius-sm` (10px).
- **Card header.** `<div class="card-head"><h2>Title</h2><button
  class="corner-btn">↗</button></div>` — title white `--fw-medium`
  `--fs-lg`, button 2.3rem square, `--border-strong`, `--card-2`, pink on
  hover. Only add a `.corner-btn` when it triggers a real existing action
  (roster → full screen, groups → full screen). The hub does not use cards at all —
  it has its own HUD panels (see the Hub bullet below).
- **Accent is sparse.** Pink is for: active/pressed fills (`--gradient-accent`,
  fading to transparent), primary buttons, progress fills (`--gradient-bar`),
  selection rings, badge outlines, tile icons and the glow line. **Never pink
  body text** — names, group results, seating names and all copy are white
  (`--text`) or muted gray. Lavender is the contrast accent (e.g. the "Coming
  soon" badge, duplicate warnings).
- **Small parts.** `.chip` = pill, thin `--border-strong`, `--card-2`, icon +
  text (student counts, unseated count). `.pct` = small outlined badge in
  accent color (seated %, `GROUP N` labels). `.progress > .fill` = 0.35rem
  rounded bar with `--gradient-bar` and a soft glow. `.stat .value/.label`
  for big bold numbers with a muted label (period title uses `--fs-stat`).
- **Pressed / active / selected — app-wide.** One rule block targets
  `button[aria-pressed="true"]`, `.neu-btn.active`, `[role="switch"]
  [aria-checked="true"]`, `.tab[aria-current="page"]`, `.seg input:checked +
  span`, `.segment:has(input:checked)`, `details[open] > summary`,
  `select:focus`: `--gradient-accent` fill, `--accent` border,
  `--shadow-pressed` inner ring/glow, white text, pink icon, plus the
  `.when-off` / `.when-on` label swap (pencil "Edit roster" ↔ check "Done",
  ✓ on selected sort/segment). `:active` scales to 0.97 (off under
  reduced-motion). New toggles must use `aria-pressed` / `aria-current`.
- **Full screen = the one big-screen mode (`shared.js`).** `body.present`
  is the layout: the nav links and `.no-present` elements disappear, the app
  shell becomes one column, the topbar slims, and everything scales up for
  distance viewing — `html:has(body.present)` raises the root font to
  `clamp(16px, 0.72vw + 0.6vh, 26px)`, cards / groups / HUD boxes / student
  cards get 2px borders, status-bar readouts grow (`.hud-val` 1.05rem,
  `.hud-key` 0.72rem). The browser Fullscreen API
  (`documentElement.requestFullscreen({ navigationUI: 'hide' })`) is layered
  on top whenever the browser allows it; if it refuses (no gesture) the
  layout still applies. **Controls**: every topbar has an `.icon-btn.fs-btn`
  with `[data-fullscreen]` (enter/exit corner-arrow icons swapped by
  `.when-off/.when-on`; the hub uses a `.hud-chip.fs-chip` FULL/EXIT); the
  Create Groups and Seating toolbars and the Rosters "Present" buttons call
  the same thing. **F** toggles (ignored while typing in an input / select
  / textarea / contenteditable, while any `<dialog>` is open, or with
  Ctrl/Alt/Meta); **Esc** exits (the browser handles Esc in true fullscreen
  and `fullscreenchange` then drops `body.present`, so the buttons stay in
  sync when the browser leaves on its own). A floating `.fs-float` toolbar
  (injected by `shared.js`, bottom-right, 55% opacity until hovered) has
  **Nav** — toggles `body.show-nav`, which shows the top-bar nav links
  again while full screen stays on — and
  **Exit**, plus a "Press F for full screen" hint when the layout is on but
  true fullscreen isn't. **Remembered**: `teacherpal.fullscreen` in
  localStorage; on load `'1'` re-applies the layout (without writing) so
  navigating between pages doesn't fight you — true fullscreen needs a new
  gesture, hence the hint; `pagehide`/`beforeunload` set `fsLeaving` so
  the browser's own exit during navigation isn't saved as "off".
  In full screen the top nav links hide (readouts + toggle stay; the
  floating **Nav** brings the links back). **Per page** (all via the
  `teacherpal:present` event): Attendance screen — the chart goes edge to
  edge with the side column narrowed, `#exp-counts` (P/A/T) shows in the
  chart header, lists/tiles larger; hub — the panel grid hides (Nav
  brings the links back); Create Groups — the projector view: big
  group cards (2.1rem names), animations intact, Space reshuffles, the
  `.present-only` bar shows Reshuffle + the hint, entering with no groups
  yet creates them; Seating — forces Assign mode, hides sidebar/bars,
  `fitToScreen()` (again after 350ms for the fullscreen resize), 2px
  seat borders, 14px labels, the front marker stays at its real position;
  Rosters — leaves edit mode, big name cards only. Test in headless Edge by
  setting `localStorage.teacherpal.fullscreen = '1'` before `shared.js`
  loads (the API itself can't run without a gesture).
- **Type system — three faces, HUD flavoured (no Inter anywhere).** All from
  Google Fonts; every page carries the same `<link>` (Orbitron 500/600/700,
  Rajdhani 500/600/700, Share Tech Mono 400, `display=swap`) plus the two
  `preconnect`s. The faces are tokens at the top of `style.css` — change
  them there, nowhere else:
  - `--font-display` **Orbitron** (fallback Rajdhani → Segoe UI → system):
    **short text only**, always uppercase and tracked (`--track-display`
    0.14em for headings, `--track-label` 0.18em for small labels). Used for
    the brand, page titles, card `h2`s (0.78rem, muted), the roster
    `.period-title`, `GROUP N` labels, hub tool names, the nav tabs
    (0.6rem), dialog titles (Formula, Import, Today's roster, the
    "can't all hold" warning), `.hud-key` labels, the front-of-room marker,
    empty-state lines. **Never** for paragraphs, lists,
    names, or anything longer than a few words — it gets unreadable fast.
  - `--font-mono` **Share Tech Mono** (fallback JetBrains Mono → system
    mono; `--hud-mono` aliases it): every figure and technical label —
    clock, countdown, `.hud-val`, counts (`.att-counts b`, `.stat .value`),
    chips, the groups preview ("25 → 6 groups"), zoom %, save states,
    status lines/toasts, `kbd` shortcut hints, bell-table times, override
    dates, roster numbers, the rotation angle. Always
    `font-variant-numeric: tabular-nums` (the face is monospaced anyway) so
    the clock never jitters. It has one weight — use size/colour for
    emphasis, never `bold`.
  - `--font-body` **Rajdhani** (fallback Segoe UI → system sans) is `--font`
    and the default: buttons, form fields, roster lists, hints, paragraphs,
    modal bodies. Rajdhani is condensed with a small x-height, so the scale
    was retuned for it: `--fs-xs` 0.86 · `--fs-sm` 0.98 · `--fs-md` 1.08 ·
    `--fs-lg` 1.25 · `--fs-xl` 1.6 · `--fs-2xl` 2.4rem, body weight
    `--fw-regular` = 500 (400 is too thin on the dark ground), buttons 600,
    body tracking `--track-body` 0.01em. Control labels that read as HUD
    but must stay narrow (segmented toggles, Formula tabs, rule-type chips,
    priority dividers) are Rajdhani **uppercase 600 tracked 0.1em**, not
    Orbitron — Orbitron there made the one-row toolbars wrap.
  - **Student names are Rajdhani, heavier and a touch larger** so they carry
    on a projector: roster names 1.15rem/700, group cards 1.85rem/700
    (2.25rem in full screen), pool chips 1.12rem/600, seat labels 700
    (11px in the builder, 14px in the hub's compact room, 15px there in
    full screen, 14px on the Seating page in full screen), attendance
    tiles/lists 600.
  - The whole mapping lives in one "Type system" block at the end of
    `style.css` (it deliberately comes last so it wins over component
    rules). Hierarchy still comes from size/weight and white-vs-muted, not
    colour.
- **Contrast for the projector.** Group results ≥ `--fs-xl` (`--fs-2xl` in
  full screen) white on `--card` with thin `--border` dividers; seating desk
  names white `--fw-semibold` on `--card-3`; roster names 1.05rem/600 white.
  Muted text is `--text-muted` (#8B8699, ~5:1 on `--card`) and nothing
  dimmer; pink text only on badges/labels ≥ `--fs-xs` semibold.
- **Icons are inline SVG** (24×24, `stroke="currentColor"`, width 2,
  `aria-hidden="true"`). No emoji, icon fonts or image URLs.
- **Hub (`index.html`) is a HUD / command center** — the sci-fi HUD
  dashboard direction. It is the one page that is allowed to look "sci-fi":
  thin precise lines, small tracked uppercase labels, monospace data, corner
  brackets and a faint grid. Every other page keeps the calmer dashboard
  chrome above. Pink is still the only accent (never blue); it is the HUD
  line colour and glows **only on hover/focus**. No emoji, no libraries.
  - **Tokens** live in `style.css` under the HUD block: `--hud` (= accent),
    `--hud-line` / `--hud-line-strong` (pink at 0.28 / 0.7 alpha),
    `--hud-glow` / `--hud-glow-soft`, `--hud-grid` / `--hud-scan` (texture
    at ≤ 0.035 alpha), `--hud-mono` (= `--font-mono`, Share Tech Mono), `--hud-tick` / `--hud-tick-hover` (corner bracket length 0.9rem →
    1.6rem), `--hud-in` 420ms and `--hud-stagger` 60ms. Change looks by
    editing tokens, not selectors.
  - **Shell**: `body.hub` has a soft top radial pink wash and a fixed
    `::before` layer with the grid + 3px scanlines, radially masked so it
    fades toward the edges and never sits above content (`z-index: 0`,
    `body.hub .app` is `z-index: 1`). `attendance.html` shares `body.hub`.
  - **Hub = launcher** (`.launcher-page` > `.hub-sections`): a vertical
    stack of `.hub-section` groups, each with a small `.hub-section-title`
    heading + a `.hub-panels` flex-wrap row of `.hud-panel` links.
    `max-width: 82rem`, centred, `gap` between sections
    `clamp(1.5rem, 3vw, 2.5rem)`. Cards inside a section have
    `flex: 1 1 15rem; max-width: 20rem; min-height: clamp(9.5rem, 20vh, 12.5rem)`
    so 1..N cards flow naturally without an outer grid template. **From
    900×560 up the hub fills the screen**: `.hub-sections` and each section
    are `flex: 1` and the panel rows stretch, so the five rows share the
    height (no empty band under System). Sections
    in order: **Daily** (Attendance, Bathroom), **Teacher tools**
    (Create Groups, Timer, Noise Meter, Name Wheel), **Games** (Family Feud, Jeopardy, BoardPal, Leaderboard), **Planning** (Lesson Plans, Seating, StagePal), **System**
    (Schedule, Rosters — both `.setup` dashed + quieter). Adding a tool
    means one `<a class="hud-panel">` inside the right `<section>`; no
    CSS grid template to reflow. Each panel is only a thin-line SVG icon
    (2.6rem) and the tracked `.hud-name` under it, centred as a pair —
    **no sub-line, no live data, no counts, no Supabase** (the only requests on the
    page are nav.js's readouts, as on every page). Don't put dashboards
    back on the hub; a tool that needs a summary shows it on its own
    screen. Pink scopes a mascot per section (bunny / star / cloud /
    cat) as an accent glyph before the section title.
    The hub's top bar has **no nav links** (`body.launcher` → `nav.js` skips
    them and adds `.topnav.no-links`, which also keeps the wordmark text
    visible at every width); every other page keeps the full nav, and the
    wordmark links to `index.html` everywhere. The floating full-screen Nav
    button is hidden on the hub since there are no links to show.
  - **Top bar = nav + readouts on every page** (`header.topbar.hud-bar.topnav`,
    rendered by `nav.js`): brand "TeacherPal" left in 0.32em-tracked caps
    with a small rotated pink square; then `.nav-links` holding the four
    `.nav-group` dropdowns (see the nav bullet below); right side is
    `.hud-status` of
    `.hud-stat` pairs (`.hud-key` muted tracked label + `.hud-val` tabular
    mono): TIME (hh:mm:ss), DATE, **SCHED** (today's schedule `short` name,
    `*` when it comes from an override; an `a.hud-link` to `schedule.html`),
    **NOW** (the live line from `scheduleStatus()`, recomputed every second
    together with the clock — see the Schedule model below), then the
    `.fs-btn` full-screen toggle. `#hud-now[data-state]` dims passing /
    break / before-school lines to `--text-2` and after-school / weekend /
    no-school to muted. **Everything shares one row** — grouping the nav
    into five triggers freed the space, so `header.topnav` is a single
    `"brand nav read tail"` grid; below 1100px the readouts drop to their
    own row again. Below 1600px the readout key labels drop, below
    1200px the date, below 900px SCHED. Periods +
    overrides are fetched once per page load (`navReady`); the schedule is
    re-resolved only when the date key rolls over; every second nav.js
    dispatches `teacherpal:tick { now, sched, status }`.
  - **HUD boxes** (`.hud-box`): the tool screens' sections are boxes with
    the panel's faint `--hud-line` border, translucent `--card` fill and
    the four `.tick` corner spans (tick rules target `.hud-panel, .hud-box`).
    Small mono controls inside are `.hud-chip` (TODAY, FIRST NAMES; `aria-pressed`
    = pink outline + glow) and `.dash-field` (mono `.hud-key` label +
    select / date input on the dark HUD fill).
  - **Lesson plan panel** (`lesson.js`, `.lesson-panel` hud-box, used on the
    Lesson Plans screen): header = just "<course> · <date>" (no "LESSON PLAN" key, no periods
    line, no agenda counter), a quiet SAVED (0.6rem, muted at 60%; only NOT
    SAVED is loud), then a small **⋯** button; a 1px `--border` rule under
    the head row separates it from the content
    (`#lp-more-btn`) — the occasional actions live in its menu, not on the
    panel: Copy from course…, Copy from day…, and Split a period… (course
    rows only, while at least two periods still follow the course).
    **Splitting is kept out of the way**: it swaps the menu for the periods
    with one line of explanation; picking one (`splitOff()`) saves that period's own plan
    for the day as a copy of the course plan (attachments copied as rows
    sharing the same files) and opens it. Only when a period has split off
    does the `.lp-scope` bar appear: "<course> plan  P1 · P3" and "P2 only"
    chips to switch between them, plus **Merge back into <course>** while on
    the split (`mergeBack()`: confirm, delete its attachment rows and its
    plan; it follows the course again). The title then reads "English 9 · P2
    only · <date>". A split edits only
    its own row; the course plan is untouched. **The panel is a note, not a form.**
    **It reads as one note**: sections sit 0.55rem apart under small labels
    (Objective, Agenda, Materials, Homework, Notes); the file list is
    obviously the attachments, so it has none.
    Body = **Agenda** (its heading carries the time budget on the right; the
    list sits in a `.lp-agenda-box` well with "+ Add activity" under the
    last item, and an empty agenda shows the `.lp-agenda-empty` invitation
    — "No activities yet / + Add the first activity" — instead), Materials
    (`.lp-text.lp-box`: the Notes box treatment, two rows, ≥ 3rem — never a
    one-line sliver), **Attachments**, then **Notes** last ("What happened
    today?" — what happened goes after the plan), then a quiet **+ Add field** whose menu offers Objective (shown
    above the Agenda) and Homework (after Materials). Those two (`OPTIONAL`, `.lp-opt`) show only once
    added or while they have text; left empty on blur they fold away again
    (`opened` is per open plan). No placeholder text except Notes and the
    agenda's "min"; the other empty fields are a faint underline (a blank
    `placeholder=" "` so `:placeholder-shown` can draw it). Every
    field is a borderless `textarea.lp-text` (auto-grows, border appears on
    hover/focus) so it reads as text but edits inline; the agenda is an
    `ol.lp-agenda` of `.lp-item` rows (no checkboxes — number, text input, minutes input, × on hover; Enter adds the next item,
    Backspace on an empty item removes it). 
    **The panel fills its height, shared**: Agenda (`.lp-agenda-field`) and
    Notes (`.lp-notes-field`) are both `flex: 1 0 auto` with an 8rem floor,
    so they split the spare height — the agenda has room to grow and Notes
    doesn't claim everything; Materials and Attachments take only what they
    need (measured at 1366×768: empty plan agenda 240 / notes 212px; a full
    one 158 / 147). `autoGrow()`
    gives Notes only a `min-height` as tall as its text (measured with flex
    off), so it fills the panel when short and grows (the body scrolls) when long.
    **Time budget** (`#lp-budget`, mono, in the AGENDA heading): the
    agenda's minutes against the period's real length that day —
    `resolveSchedule(date, navReady overrides)` from `schedule.js`, so Early
    Release Monday, Tues–Fri, minimum days, finals pairs and any override
    all count; double 2nd uses the longer of its two blocks. It reads "0 of 59 min planned", then "32 of 59 min planned · 27 left", and amber (`--att-tardy`, `data-state="over"`) "60 of 59 min planned · 1 over". A course
    is held to its **shortest** period (P3's lunch-side 65 vs P1/P2's 59 →
    59); the title lists each period's length and the schedule. A split
    uses its one period. Rows carry each period's bell number (`n` in
    `periodInfo`); a period that doesn't meet that day (finals) is left out,
    and with none the budget hides. Items without minutes don't count; it
    updates on every keystroke (`renderBudget()` from `markDirty` and
    `renderAgenda`). Autosave 800ms after the last
    edit via `saveLessonPlan`; `beforeunload` warns while dirty. **No
    empty-state screen**: an empty day opens straight into the editor, and
    typing anywhere creates the plan (`.lesson-empty` only says "Pick a
    course and a day" when nothing is selected). A week cell with an agenda
    shows the whole agenda (see the Lesson Plans screen); without one its
    preview is objective → notes → materials; the Day view shows
    notes under the objective (`.dc-notes`, 4 lines). **Copy from course** lists the other
    rows' (courses' and lone periods') plans for that date; **Copy from day** has a date picker plus
    the 15 most recent plans of what's open (the course, or the split). Both show a paperclip count, carry an
    "Also copy attachments" box (on by default; skips files/links already
    there), reset agenda ticks, and confirm before replacing a non-empty
    plan. A pending edit is saved at once (`flush()`) when the day changes.
    **Attachments** (`.lp-att-field`): the list, then one quiet **+ Attach**
    (`#lp-attach-btn`, styled like + Add activity) whose menu offers Upload
    files… (`#lp-pick`), Add a link… (`#lp-link-btn`) and "or drop files
    anywhere on the plan";
    each `.lp-att` row is a kind icon (`attachmentKind()`: pdf · slides ·
    doc · sheet · image · video · audio · link · file, from mime / extension
    / URL — Google Slides/Docs/Sheets and YouTube are recognised — each
    coloured from a token), the name, "PDF · 471 KB" or "Slides ·
    docs.google.com", and Preview / Download (or Open) / Remove. Clicking the
    name previews PDFs, images and YouTube links in `#lp-preview` (a 90vw ×
    90vh `<dialog>`: PDF in an iframe and images from a signed URL, YouTube as
    a youtube-nocookie embed, plus Download / Open in new tab), opens other
    links in a new tab and downloads other files. Uploads show as dashed rows
    with a percentage and a progress line; a failure stays as a red row with
    the reason until dismissed. **Drop files anywhere on the editor** (a
    dashed "Drop to attach to <period> · <date>" overlay) — there is no drop box any more. The link form takes a
    URL (adds `https://` if missing) and an optional name; without one,
    `guessLinkName()` says "Google Slides", "YouTube video", or host · last
    path part. Without the migration the section says to run
    `migration-lesson-attachments.sql` and the rest of the editor still
    works. `onChange` / `onAttachments` keep the calendar and the search
    index current.
  - **The way back out is a breadcrumb** (`nav.js`, `nav.crumbs` in the brand's grid area; styles next to `.topnav .hud-brand`): on every tool page the bar starts "◆ TeacherPal / Games / BoardPal", each part a link: the mark and wordmark to the hub (`title="Back to hub"`, a hover fill and a filled mark, so it reads as a link), the section to `index.html#<section id>` (the hub's sections carry those ids; `:target` tints the title), the tool to its own page (its first screen). Built from `NAV_SECTIONS`, so a new screen gets it for free. The hub shows the wordmark alone. With crumbs (`.topnav.has-crumbs`) the DATE readout goes under 1560px and SCHED under 1320px to make room; the wordmark no longer collapses to its mark; under 700px only "TeacherPal / <tool>" stays. In full screen the crumbs hide (the class is looking), unless Nav is on. **Never in a projector window**: the pop-outs have no top bar and don't load nav.js.
  - **Esc on a tool's main screen goes back to the hub** (`wireEscapeHome()` in nav.js, a capture-phase listener on `window`, pages in `NAV_ITEMS` only). It stays out of the way when Esc has another job: a `<dialog>`, `<details>` or menu is open, a field has focus, full screen is on (Esc leaves that), or the page's own handler called `preventDefault()`. **A page speaks for itself with `window.tpLeave = () => false | 'question' | null`**: `false` = I'm using Esc, stay (an open clue, a selection, edit mode, Perform, keeping score); a string = ask that with `confirm()` first (a game in progress on Family Feud / Jeopardy / BoardPal, a running timer, the noise meter listening, a save still in flight); `null` = go. Unsaved edits on the autosaving pages are covered by their own `beforeunload` warnings. A new page with its own Esc states must set `tpLeave`. Seating returns `false` always when embedded in the setup wizard.
  - **The nav is five grouped dropdowns**, defined by `NAV_SECTIONS` in
    `nav.js` (Daily · Teacher Tools · Games · Planning · System — the hub's own
    sections). Add a screen to the right section there and every page's nav
    updates; `NAV_ITEMS` is still derived from it as a flat list. Each
    section is a `.nav-group` holding a `.tab.nav-trigger` button and an
    absolutely-positioned `.nav-menu` panel, so **opening a menu never
    shifts the bar**. The trigger for the section containing the current
    page carries `data-here="1"` (pink fill); the page's own item inside
    carries `aria-current="page"`.
    **Interaction** (`wireNavMenus`): hover opens after `NAV_OPEN_MS` 120
    and closes after `NAV_CLOSE_MS` 280, and because the panel lives
    *inside* `.nav-group`, travelling to it counts as staying hovered.
    Click/tap toggles (hover handlers skip `pointerType === 'touch'`), a
    document click outside closes, and keyboard is full: Enter/Space/↓ opens
    to the first item, ↑ opens to the last, ↑/↓/Home/End move within the
    menu, Esc closes and returns focus to the trigger, Tab closes behind
    you, and focus leaving the group closes it. Add a screen there and every page's nav updates.
    All items fit one row at 1366px because the brand text collapses to its
    mark below 1400px and the tabs tighten; if it ever overflows, the
    nav-links wrap to their own row below the readouts (see the 1500px
    breakpoint in `style.css`).
- **Lesson Plans screen** (`lessons.html`) — **organised by course**.
  **Rows** (`buildRows()`): one per course that has a taught period
  (`key 'c:<id>'`, target `{ courseId }`, its taught periods), plus one per
  taught period with no course (`'p:<id>'`, named by its course part,
  `parsePeriodName`); sorted by their first bell number. Plans and
  attachments are mapped by owner key (`c:` / `p:`) + date, so a split
  (`p:<period of a course>`) never shows as its own row — the course cell
  shows a lavender split mark ("⑂ P2") instead, and the Day view adds "P2
  only: …" lines. The week's corner cell holds a dashed **Courses** button
  (`openCoursesDialog()`). Before `migration-courses.sql`, `getCourses()`
  fails, every period is its own row and a status line says to run it.
  `.lessons-layout` = the
  `.cal-box` calendar (1.45fr) + the `#lesson` editor (1fr, ≥ 23rem);
  stacked under 1150px. **The page's CSS was once missing from the repo**
  (the grid fell apart into a vertical stack); it now lives in the "Lesson
  Plans" block at the end of `style.css` — keep it there.
  **One bar** (`.cal-bar`, one row at 1366px): ‹ TODAY › · the range label
  · a calendar button over a hidden `<input type="date">` (jump) · the
  search box · the **Day / Week / Month** `.seg` (remembered in
  `teacherpal.lessons.view`). No EXPAND chip — the top bar has full screen.
  **Week** (default, `.wk-grid`) is a real grid:
  `grid-template-columns: <period col> repeat(5, minmax(7rem, 1fr))`, one
  `min-content` header row (sticky `.wk-day` buttons, **one compact line**
  "MON 19" — 0.66rem day, 0.9rem date, 0.2rem padding; a no-school note
  wraps under it; `min-content` so the row stretch below never pads it) and one
  `minmax(6rem, auto)` row per course (with `align-content: stretch`: rows
  share spare height when everything fits, and grow to their content when
  it doesn't — **the calendar scrolls vertically** (`.cal-view`) rather than
  squeezing an agenda; readability beats fitting one screen) (`.wk-period`: the course name,
  then its periods small — "P1 · P2 · P3"). Each `.wk-cell` is that
  course's plan for that day: empty = a quiet `+`
  (45% until hover); with an agenda = **the whole agenda**: the objective
  (bold, ≤ 2 lines) if set, then `ol.wk-agenda` — every activity at
  `--fs-sm` / 1.4 line height, 0.3rem apart, wrapping to at most two lines
  under a hanging number (a CSS counter; the full text in each `title`).
  Nothing is clipped vertically: past `CELL_MAX` (8) items the cell shows
  the first 7 and a "+N more" line. Without an agenda, a 3-line
  preview (objective, else notes, else materials; a day with only
  attachments shows the file name in italics). `.wk-meta` at the bottom:
  paperclip + count, a house when homework is set, the split mark. `.today` = an accent inset on the left (and
  the header outlined); `.selected` = accent ring + glow.
  **No-school days** (a `schedule_overrides` row with `schedule =
  'no_school'`) are hatched `.off` cells with the override's note in the
  header and can't be clicked; arrow keys, ‹ › and TODAY skip them and
  weekends (`stepDay()` / `nearestSchoolDay()`). **Drop files on a cell**
  and it is selected and the files upload through the editor
  (`panel.upload`); a window-level dragover/drop guard keeps a missed drop
  from navigating the browser away.
  **Month** (`.mo-grid`, Mon–Fri × 4–6 weeks): each `.mo-day` shows the
  date, one small mark per course row (accent = has a plan) and a
  paperclip total, or the no-school note; days outside the month are dimmed.
  **Clicking a month day or a week's day header zooms into that day** —
  the **Day** view: one `.day-card` per course with the objective, up to six
  agenda lines (with minutes), homework and
  attachment chips; click a card to edit it. ‹ › step months / weeks /
  school days.
  **Search** (`#cal-q`; `/` focuses it): on first focus it loads every plan
  and every attachment (`getAllLessonPlans` + `getAllLessonAttachments`)
  and searches in the browser. Every word must appear in the plan text (or
  the attachment's name / kind / URL) **plus the course name (or "<course> ·
  P2 only") and the date's
  month and weekday names**, so "worksheet september" finds a September
  worksheet. Results (`.cal-results`) are grouped Files and links, then
  Plans, newest first, with matches `<mark>`ed; ↑ ↓ Enter or a click opens
  that week and cell (a split opens on its "P2 only" plan; an old course
  with no periods this year still opens in the editor, with a note), and
  an attachment hit also flashes its row in the editor
  (`panel.focusAttachment`). Edits update the loaded index in place.
  Keyboard: ← → a school day, ↑ ↓ a course (week / day). Periods are the
  ones in `teaches_periods`. Opens on the course of the bell's current period,
  today (or the next school day).
- **Setup wizard** (`setup.html`, "Getting started"). **One decision per
  screen**: a heading, the control, at most one short help line. The
  heading is the only display-face text (Orbitron, sentence case, no wide
  tracking); everything else is the body face in sentence case. No
  explanatory paragraphs, no HUD labels. **The card fills the screen**:
  `min(1600px, 100%)` wide and `flex: 1` down to the bottom of `main`;
  short screens centre their panel vertically in it, while the Students
  and room-canvas screens start at the top and stretch to fill it. Every
  screen fits 1280×720 and 1366×768 even with the preview bar
  (measured). Header: "<step> · Step n of N" on the left, a row of small
  dots (buttons: any step, any time) on the right. Footer: Back · Skip ·
  Next. Screens:
    1. **Welcome**: one line, **Let's start**, and "I'll do it later" (sets
       `setup_progress.deferred`, goes to the hub).
    2. **Your name** (`name`): one big field.
    3. **Look** (`look`): four theme cards that re-theme the page on click
       (saved on Next, reverted on Skip).
    4. **Periods**: 0–7 toggles; the rest are prep. Next saves
       `teaches_periods` and creates a "Period N" row for each new one.
    5. **Courses**: a name box per taught period with a `<datalist>` of the
       names typed so far; **the same name = the same course** (shared
       lesson plans). Next renames the rows "Period N - Course" and
       finds-or-creates the courses (skipped before `migration-courses.sql`).
    6. **Bell schedule** (`bells`, can't be skipped): "Does your school use
       West High's bell schedule?" Yes / No. Yes saves `{ source:
       'west_high' }`.
    7. **Bell times** (`times`, only after No): start / end per period, from
       the first taught period to the last (prep periods between included;
       "+ Period N" / "+ Lunch" add others, × removes), a "Fill them in for
       me" disclosure (first bell, length, passing, lunch). Validated: both
       times, start < end, no overlaps. **Unanswered bells** = Done says
       "Almost done", setup is **not** marked done, and the hub banner says
       the clock is on West High times.
    8. **Students**, **one period per screen**. Above it, a **period
       strip** (`renderStrip()`, hidden with one period): "Period 2 of 5",
       then a chip per taught period ("Period 1 · English 9" over "26
       students" / "Now" / "To do"). The current chip has the pressed accent
       fill; done chips (students added) are solid with a green ✓; the rest
       are dashed and quiet. A chip jumps straight to that period
       (`jumpToPeriod()`: the open period's found names are added first, as
       Next does; Back does the same). The heading is the period itself,
       large ("Period 2 · English 9", `.sw-period-title`), with one help
       line under it ("Copy this period's roster from Aeries and paste it
       below… Messy is fine."). The two columns take the rest of the card's
       height, **always the same height and never resizing** (`contain:
       size`; each scrolls inside; measured identical empty, pasted and on
       the next period at 1366×768 and 1080p, including the footer message
       line, whose `line-height` is pinned to its reserved 1.4rem). **They
       read as input → output**:
       - The left is headed **Paste here**. It's a bordered textarea with
         a placeholder ("Paste your roster from Aeries — messy is fine"),
         a hover border and an accent focus ring. It has focus whenever
         the screen opens, so Ctrl+V just works.
       - The right is headed **Students found**, with the new-name count
         and the Flip link. It's a plain result list on a top rule, with
         hairline rows and no box of its own, in up to two columns (CSS
         `columns: 2 15rem`; the list scrolls, not the columns). When
         empty it shows a quiet centred line ("Nothing yet. Names from the
         box on the left show up here.") and no "+ Add a name"; a period
         that already has students lists them read-only, with a note that
         renames and removals happen on the Rosters page.
       - Under both, full width, the `.sw-ai` fallback, which recedes: a
         small muted line ("Still messy? Give this prompt to ChatGPT or
         Claude…"), then the prompt always shown in a thin-bordered block of
         small muted mono, with a small **Copy prompt** at its bottom right.
         No toggle, no scrollbar: it is sized to its text.

       The found list is **editable** (each name an input; × removes,
       Enter adds a row under, Backspace on an empty row removes it, "+ Add
       a name"); rows already on the roster or listed twice are struck
       through and not added. Typing in the paste box re-reads it and
       replaces the list. The cleanup is **silent**: nothing reports what was
       stripped. "Names backwards? Flip them" sits in the list's header
       (only with pasted text and more than one name). Under the paste box,
       always visible, the `.sw-ai` block: "Still messy? Paste this into
       ChatGPT or Claude along with your roster…" with the prompt and a Copy
       button. Next adds the list and moves to the
       next period ("6 students added to Period 1."); Skip says "Skip this
       period". **The parser** (`parseRoster(text, { flip })`,
       `window.__parseRoster`): tab, `;`, CSV (quotes) or 3+-space columns;
       header rows (and their Last / First / Name columns); numbers,
       bullets, IDs and non-name cells (grades, M/F) dropped; "Last, First
       M." → "First Last"; two name columns without a header = last name
       first; middle initials dropped; Jr / Sr / II–IV kept after the last
       name; ALL CAPS / all lower case title-cased. **Aeries codes**: on a
       line with lower-case letters, trailing 2–4-capital tokens ("SSA",
       "IEP") and whole cells of them are removed (`stripped` is still returned,
       but nothing shows it);
       an ALL-CAPS line is left alone (a code can't be told from a short
       surname there).
    9. **Room** is **the real Seating page**, not a copy:
       `seating.html?embed=setup` in an iframe (`.sw-seating`) filling the
       step, under the heading and one guidance line ("Drag a desk from the
       left to place it, click a desk to move or turn it, and in Assign
       seats drag a name onto a seat"). Everything the teacher does there
       (the desk rail, Not seated list, selection, drag, turn, copy,
       remove, zoom, pan, undo, Fill seats, rules, `?`) is the Seating
       tab's own code, and it autosaves the period's active arrangement
       exactly as that tab does. **Embed mode** (`EMBED` in seating.html,
       `body.embed`) changes only these things:
       - The top bar, the arrangement cards and full screen are hidden, and
         F and the remembered big-screen mode are ignored.
       - An empty room shows the Front of room marker and the **Quick
         build** card (top right of the canvas: how many desks ·
         Singles / Pairs / Groups of 4 · how many rows → **Build the
         room**). It replaces the starter picker. Quick build calls
         `buildRoom()` through `applySpec()`, the starters' own path, so
         it is one Undo step.
       - The theme follows the wizard page.
       - In the wizard's preview (`window.__setupPreviewApi`), the page's
         data helpers point at the preview's in-memory store.

       The wizard's **Next** calls `seatingEmbed.flush()` (the page's
       `flushArrSave()`), then reads `seatingEmbed.current()`. A room with
       no desks is refused. `shareRoom()` then:
       - gives a copy of the room to every other taught period whose active
         arrangement has no desks;
       - seats at random any period nobody was seated in, including the
         one built here.

       The Done screen lists anyone who didn't get a desk.
   10. **Done**: "You're all set." (or "Almost done."), three cards (Take
       attendance, Make groups, Write today's lesson plan), and only what's
       missing as one-line to-dos with a link back.
  **Saving**: each step saves on Next; Back and the dots save an edited
  step if it's valid, else keep the typing. `profiles.setup_progress`
  holds the step reached and each step's done / skipped; anything typed
  but unsaved (names, course names, bell times, pasted lists and edited
  name lists) is a
  per-user draft in `localStorage['teacherpal.setup.draft.<uid>']`,
  cleared when setup finishes. A returning teacher resumes at their step
  (`#<step>` overrides).
  **The hub banner** (`#setup-banner`, `index.html`) shows while
  `needsSetup()`, from the cached profile (no request of its own, so the
  hub is still a launcher): "Pick up where you left off: <step>", or the
  bell-times warning. **Preview** (`?preview=1`, admins only): a lavender
  sticky bar "Preview mode — nothing is saved" with Exit to Admin; the
  wizard runs against `previewApi()`, an in-memory store that starts like
  a new account (no periods, default theme, all eight periods); the theme
  is only set on `<html>` (no localStorage); the Done cards don't
  navigate; and `sb` is wrapped to reject every non-GET, so not even the
  gear menu can write while it's open.
- **Bathroom Tracker** (`bathroom.html` + `bathroom.js`). **One screen, three
  bands**: the `.br-bar` control island → `.br-grid-wrap` of student cards →
  `.br-panels`, a two-up row of **Out now** and **Log**. Settings live in a
  `<dialog>` reached from the gear button on the control row — the main
  view stays clean.
  **The grid is the only band that gives.** `.bathroom-page` is
  `overflow: hidden` and `.br-grid-wrap` is `flex: 1; min-height: 0;
  overflow-y: auto`, so a long roster scrolls *inside* the grid and the
  panels below are always on screen; the page itself never scrolls.
  `.br-panels` is `grid-template-columns: minmax(0,1fr) minmax(0,1.25fr)`
  at a fixed `height: var(--br-panels-h)` (`clamp(10rem, 30vh, 24rem)`,
  declared on `.bathroom-page` so the undo toast can sit above it). Both
  `.br-panel`s are flex columns of a `.br-panel-head` + a scrolling
  `.br-panel-body`, **so neither panel ever changes size** — measured 194px
  through empty, two-out and after-return states at 1280×720. Under 900px
  they stack and the page scrolls again (that media query must come *after*
  the `.br-panels` rules to win the cascade).
    - **Out now** is always rendered, never hidden: the head counts
      `n / maxOut`, the body lists one compact `.br-out-card` per student
      out (name · live `m:ss` · **End timer**, red + pulsing past the flag
      limit) or the single quiet `.br-none` line **"Nobody out"**.
    - **Log** shows the day's trips newest first as
      `name · out → back · duration · ×` (`out now` / `quick tap` fill the
      duration column when there's no elapsed time), each removable with
      the `×` after a confirm. Its head carries the **day switcher**:
      `‹` / `›` step a day (`›` disabled on today), the label between them
      reads **"Today"** or `Mon, Sep 21` and is itself the button back to
      today (disabled when already there), and the calendar button opens
      the native picker. **That picker is a real `<input type="date">`
      hidden under the button at `opacity: 0`**; the click handler tries
      `showPicker()` and, if it's missing or refuses, adds `.bare` to
      `.br-cal`, which swaps the button out for the visible input. All
      four paths funnel through one `goToDate()` — the date drives the
      student grid as well as the log.
      A small **History** button on the right opens the **quarter review**
      dialog (see **History** below).
  **There is exactly one control row and it is deliberately almost empty.**
  `.br-bar` is a **centred island, not a full-width bar**: `align-self:
  center` + `width: fit-content` inside the `.bathroom` flex column, with
  the standard card recipe (`--card`, 1px `--border`, `--radius-lg`,
  `--shadow-card`) so it floats as its own element over the page. It holds,
  left to right: the period `<select>` (**bare — no "Period" label**), the
  Quick tap / Timer toggle, the student search box and the settings gear;
  there is no spacer, since the box shrink-wraps. **`.br-search` needs a
  flat `width` inside it** (`.br-bar .br-search { width: 16rem }`) — its
  default `width: min(18rem, 100%)` resolves the percentage against a
  provisional container width and makes the island wrap to two lines.
  The student grid underneath stays full width — it is the page's only
  full-width element. Everything else that used to sit up
  there was removed on purpose, so don't put it back: **no AUTO chip**
  (the bell is followed automatically — `followBell` starts true and only
  a manual period change turns it off for the session, a reload follows
  again), **no mode hint line**, **no quarter badge**, **no full-screen
  button** (the top bar already has one), and **no date field** — the day
  switcher lives in the Log panel's header, since another day is only
  something you look at there. `.bathroom-page` pads `--space-2` at the top
  and `.bathroom` uses `--space-3` gaps; the island's own
  `margin: var(--space-2) 0 var(--space-3)` gives it air above and below,
  landing the grid at y≈166 at 1280×720.
  **Two sign-out modes** (segmented pill on the main view, saved per
  period in `localStorage['teacherpal.bathroom.modes']`):
    - **Timer** (default): click a card → `bathroomSignOut` runs
      immediately (no confirmation), the student appears in the **Out now**
      panel with a live m:ss timer, and a 6-second undo bubble shows in
      case of a mistap. Each `.br-out-card` has an **End timer** button
      that calls `bathroomSignIn` — that's when the next `.br-pass`
      checkbox on the grid card fills. Past the flag limit the out-now
      card turns red and pulses.
    - **Quick tap**: one tap on a card immediately calls
      `insertBathroomTrip` with `out_at = in_at = now`, which counts as a
      completed pass (fills the checkbox on the spot). No confirmation,
      no Out-now entry, no timer. The card flashes green for
      ~800 ms and a floating undo toast (`.br-undo-toast`, centred just
      above the panel row) offers **Undo** for 6 s — undo calls
      `deleteBathroomTrip`.
      The `maxOut` cap doesn't apply here (nobody is "out"); the
      per-quarter pass limit and existing-out-student blocks still do.
  Both modes write to the same `bathroom_log` rows, so log entries and
  quarter counts stay consistent. The active mode changes only the click
  handler branch and the card tooltip; everything else (grid, search,
  log/history, settings) is mode-agnostic. **States**: `.br-card.out` = dimmed + `Out` badge
  (can't be signed out twice); `.br-card.locked` = passes used ≥ limit,
  dashed red border + `No passes` badge (raise passes-per-quarter in the
  settings dialog to override). Grid `.br-pass` boxes: filled solid =
  completed pass, dashed = pending (their current in-progress trip),
  empty = unused. **Settings dialog** (`#br-settings-dialog`) holds
  Flag-after min, Max out at once, Passes per quarter, and per-quarter
  start/end date overrides. Quarter overrides live in
  `teacherpal.bathroom.quarters` (localStorage; only affects the bathroom
  page's `quarterFor()` — the rest of the app still uses
  `schedule.js`'s `QUARTERS`). Other settings in
  `teacherpal.bathroom.settings` (`{ flagMinutes: 8, maxOut: 2, passLimit: 4 }`).
  **History = the quarter review** (`<dialog id="br-review">`, opened from
  the Log panel's History button; all code under "quarter review" in
  `bathroom.js`, state in `rv`). Header: Q1–Q4 pill (opens on the current
  quarter, a green dot marks it; looking back is just another pill), a
  period select with **All periods** first (the same taught periods as the
  main select), Export CSV, Print, close. Under it the quarter's dates,
  which are **always `activeQuarters()`** — the Settings dates. Body:
  four stat tiles (used all N · never used one · class average of N ·
  total passes / students), then a sticky-header table of **every
  student in scope, zeros included** — Student · (Period, all only) ·
  Passes (boxes + n/N, `+k` past the limit, red edge when maxed) · Trips
  ("2 logged · 1 paper") · Time out. Sorted by most used by default;
  click a header to sort, again to reverse. Click a name → that
  student's trips for the quarter (date, out, back, duration; quick taps
  and never-ended timers labelled), the paper tally with −/+ (**the only
  place outside Settings → backfill to edit tallies**), and a total /
  average time line. **Data**: its own fetch, `getBathroomQuarter(q,
  from, to)` across every period (paged past Supabase's 1000-row cap)
  plus `getAllStudents()`; the fetch window runs from the quarter's start
  to the day before the next one (break days count to the quarter just
  ended, like `quarterFor()`) and every row is re-bucketed with
  `tripQuarter()`. Counting is the grid's own `passValue()`: manual rows
  add `count`; a trip counts once it's ended, **or once its day has
  passed even if the timer never was** (the student went) — so a
  still-out student today doesn't count yet. Because a trip's quarter
  comes from its date, past quarters don't drift as new ones start; only
  changing the quarter dates in Settings re-buckets them.
  **CSV**: summary rows in the on-screen order (quarter, dates, period,
  student, used, limit, logged, paper, minutes), or with a student open,
  that student's trips. UTF-8 BOM for Excel; cells starting `= + - @`
  get a `'` so a name can't run as a formula. **Print**: the paper-tracker
  sheet — one page per period, roster order, `# · Student · Pass 1..N ·
  Total`, each box holding the date the pass was used (`✓` for a paper
  tally pass, which has no date), maxed rows shaded. Written into a
  hidden iframe as plain black-on-white HTML and printed from there, so
  none of the app's theme reaches paper. Seeding from paper:
  `seed-bathroom-q1.sql` (match rules: normalised exact → first + last
  word → first name + a shared surname, each only when unique in the
  period).
  - Don't add taglines, descriptions or sub-lines to the tool panels — the
    icon and the name are the whole card; if a tool needs explaining, fix
    the tool. (`.hud-sub` still exists in the stylesheet for the unused
    `.hud-panel.compact` variant; the hub doesn't use it.) Don't reuse the
    HUD look on tool pages.
- **Timer** (`timer.html` + `timer.js`). One `.timer-stage` `.hud-box`
  filling the page (`flex: 1`, up to 80rem wide, content centred). **The
  dial size is one token**, `--dial: min(calc(100dvh - 27rem), 46vw,
  56rem)` on the stage: the viewport height minus everything else on the
  stage, so the dial is as big as the screen allows and the stage still
  fits 1280×720 (measured in all four themes). The wrap is an inline-size
  container and default's digits are `clamp(2.4rem, 19cqi, 13rem)`, so
  they grow with it. Inside: the mode segmented control (Countdown / Stopwatch), a
  40-char label input, then the display — a `.timer-display-wrap` holding
  the digits, an optional overhead label, and **the themed dial** — one SVG
  (`.timer-dial`), built once per document by `buildDial()` and painted by
  `paintDial(doc, now)` (page, pop-out and PiP all call the same pair). default
  draws the ring; pink, halloween and thanksgiving hide it and turn their
  mascot into the dial:
    - **default — arc reactor.** 60 `.dial-segs` ticks around the rim, lit in
      accent with a glow and going dark one by one as time drains
      (`i >= round(remaining * 60)` → `.off`), over a faint `.dial-inner`
      ring and 36 `.dial-marks` degree markings (every 3rd longer). Mono
      digits with a glow; label above in tracked uppercase. The smooth arc
      is hidden.
    - **pink — the bunny IS the dial.** It is built like the halloween
      pumpkin. There is no ring and no little mascot under it: the SVG dial
      and `.timer-mascot` are hidden, and three layers fill the wrap (all
      `--pink-bunny-*` inline-SVG tokens, in the existing mascots' palette:
      fur `#FFB6C9`, inner ear `#FF89A9`, outline `#4A2C3D` at 2.4 units,
      bubblegum bow, blush `#FF6B9E`).
      - `::before` is the spent bunny, a pale outline (`-spent` /
        `-spent-perk`). It carries the soft pink drop-shadow, because a
        shadow on the clipped layer would be cut into a box.
      - `::after` is the coloured bunny (`-lit` / `-lit-perk`), clipped from
        the top down by `--remaining`. That is one constant-speed sweep from
        the ear tips (y 2) to the feet (y 99.2): `2% + (1 − r) × 97.2%`.
      - `.timer-flash` is the front, always shown: the face, and two paws
        hugging a big heart (scaled 1.25 × 1.1 about its tip) with the time
        in it (`-face` / `-face-wide` / `-face-party`).

      **Personality** comes from `data-mood` on the wrap, which `paintDial()`
      sets with the old mascot rule:
      - `calm` (running): smiling, oval eyes, a slow 1.8% breath (`scale`,
        so no layout moves).
      - `excited` (final minute): ears perk upright (the `-perk` poses), the
        eyes widen with raised brows, the blush deepens, an "oh!" mouth.
      - `party` (zero): the colour pours back in from the feet (the clip
        transitions to `inset(0)`), and the ears bounce (`bunny-ears` flips
        the lit pose every 260ms). The bunny hops, with happy ^ ^ eyes and a
        big open smile, and `.timer-burst` hearts and sparkles fly out to
        48cqi.

      All of it stops under reduced motion.

      **Digits** are **Comfortaa** 700 in `--text` (`--accent-deep` in the
      final minute and at zero), sized and centred **in the heart** per text
      length. Each size is the largest whose ink box keeps an even ~2.5 units
      of clearance from the heart's edge and both paws:

      | Format | Size | Ink centre |
      |---|---|---|
      | `m:ss` | 15.25cqi | y 79.4 |
      | `mm:ss` | 14cqi | y 79 |
      | `h:mm:ss` | 12.25cqi | y 78.3 |
      | 8 chars | 11.25cqi | y 78 |

      Each also gets `+ 0.06em` in y: Comfortaa's ink centre sits that far
      above its line-box centre. The pop-out loads Comfortaa too. The label
      is in **sentence case**, the one place pink overrides
      `text-transform`.

      Sizes: the wrap is `max(14rem, var(--dial))` (see `--dial` under the
      Timer's layout), 80vh in full screen and 94vh in the pop-out
      (84vh with a label). The page keeps pink's heart pattern; the pop-out
      stays flat like every projector view.
    - **halloween — the pumpkin IS the dial.** There is no ring: the SVG dial
      is hidden and three layers fill the wrap.
      - `::before` is the spent pumpkin (`--halloween-pumpkin-spent`): a
        dark purple body and a dark stem.
      - `::after` is the lit pumpkin, stem included
        (`--halloween-pumpkin-lit`), clipped **from the top down** by
        `--remaining`. That is 0..1, set on the wrap by `paintDial()`.
      - **The sweep is one constant-speed line across the whole graphic**,
        from the top of the stem (y 1.8 of the box) to the bottom of the body
        (y 96.3), hence a top inset of `1.8% + (1 − r) × 94.5%`. The stem
        takes its own share of the time: it is dark by ~15% elapsed, never
        instantly.
      - An earlier version jumped the stem's 16% at the first tick, using a
        `min()` term; don't bring that back. The one after that left the
        stem out of the drain altogether.
      - At half time the line is at mid-height.
        The clipped layer has no drop-shadow, because the clip cuts its glow
        into a hard box.
      - `.timer-flash` is repurposed as the carved face
        (`--halloween-pumpkin-face`), always lit.

      **The digits sit in the grin**, centred on its **visual** centre, not
      its bounding box (the grin is a crescent: its area centroid is y≈62,
      and its box centre is higher).
      - For each text length, the digits get the **largest size whose ink box
        keeps an even ~5 units of clearance** from the carved edge on every
        side (clear of both teeth), placed where that clearance is most even.
      - Sizes (cqi; the wrap is an inline-size container) and ink centres:

        | Format | Size | Ink centre |
        |---|---|---|
        | `m:ss` | 20 | y 64.1 |
        | `mm:ss` | 18.5 | y 63.6 |
        | `h:mm:ss` | 16 | y 62.6 |
        | 8 chars | 13.5 | y 61.6 |

        The format comes from `data-len`, which `paintDial()` sets from the
        text.
      - `translate` is that centre minus 50cqi, plus 0.02em, because Pirata
        One's ink centre sits 0.02em above its line-box centre (its ink is
        0.8em tall). Another 0.02em in x covers the trailing letter-spacing.
      - Measured with canvas `measureText` (ink bounds) and a point-in-polygon
        sweep of the mouth path. Change the mouth path or the face and they
        need re-measuring.

      They are candle yellow with a warm inner glow.

      **Face: Pirata One** (`--font-spooky`, halloween only), a gothic
      blackletter, on the digits and the label above the pumpkin. (Creepster
      came first and was too drippy. Henny Penny and Griffy were the named
      fallbacks; Pirata One read well, so they weren't needed.)
      - It is loaded only by `timer.html` and `timer-popout.html`
        (`&family=Pirata+One` in their Google Fonts link). PiP copies every
        stylesheet link from the parent, so it gets the font too (it used to
        copy only `style.css`).
      - It is not tabular, so the digits shift a little as they change.
      - The label is a size up from the Orbitron one, candle yellow with a
        glow (kept visible by `.timer-label`'s `overflow-clip-margin`), and
        **`text-transform: none`**: all-caps blackletter is unreadable.
      - In the pop-out, a label shrinks the pumpkin to 84vh so both fit.

      **Final minute**: the wrap pulses (`scale`), the lit body brightens and
      the face glow builds. **Zero**: the face flares once, then holds a
      steady glow, and the lit layer fades out so only the face is left. All
      of this stops under reduced motion.

      The wrap is `max(14rem, var(--dial))`, 80vh in
      full screen and 94vh in the pop-out.
      Unlike the page decorations, it is not excluded from the pop-out / PiP.
      The pop-out only gets state over `BroadcastChannel`; its `loadState()`
      fallback returns early in pop-out mode.
    - **thanksgiving — a pumpkin pie.** `pieSvg()` in `timer.js` draws it
      once into the wrap (`.tg-pie`, hidden in other themes; the SVG dial,
      `.timer-flash` and `.timer-burst` hide): a cream dish seen from above,
      then `PIE_SLICES` (8) `.tg-slice` wedges, each a crust edge, filling,
      five crimps and a shine. `paintDial()` marks a slice `.gone` once
      `i >= ceil(remaining × 8)`: it slides out along its own direction and
      fades, so the slices disappear one by one and the empty
      dish (with crumbs) shows through. Final minute (`warn`): the slices
      glow warm and three wisps of steam rise. Zero (`alert`): the last
      slice goes, and a fork drops in beside the dish (`tg-fork`). The
      digits are Rajdhani 700 in cocoa `--tg-digit` with a cream halo, in
      the middle (they sit on filling or on the dish, both light). Stopwatch
      keeps every slice. Wrap sizes as halloween's. Reduced motion stops the
      steam, the glow pulse and the fork's drop: the steam and glow show
      still, the fork just appears, and the slices still go (that is the
      reading).
    - **winter — a melting snowman.** `snowmanSvg()` in `timer.js` draws
      him once into the wrap (`.wt-snowman`, hidden in other themes; the SVG
      dial, `.timer-flash` and `.timer-burst` hide): three snowballs
      (ellipses whose `cx/cy/rx/ry` are set as CSS properties so they ease
      between ticks), stick arms, coal buttons, a red scarf, a carrot and a
      top hat. `paintSnowman(wrap, m, alarm, done)` melts him from `m` = 1 −
      remaining: the bottom ball spreads first (0–0.45), then the middle
      (0.3–0.75), then the head sinks (0.6–1), and the puddle grows the
      whole time. **The head and face last to the end** (it shrinks to 70%
      and sinks into the slush), so the final minute's alarm is always
      visible: `warn` swaps the calm face for wide eyes, raised brows and an
      "o", adds sweat drops and a shiver that grows with `--alarm` (0..1
      over the last minute). The digits ride on his middle (`--dig-y`,
      night blue on snow); once the middle is too small for them
      (`data-digs="air"`) they float above him in frost on the night. At
      zero (`alert`): the balls are gone, the hat, carrot, scarf and sticks
      lie in a puddle with three coals, and a small "aww…" fades in. Wrap
      sizes as halloween's. Reduced motion stops the shiver and drips; the
      melt itself still eases (it is the reading).
  **States** come from `data-state` on `.timer-display-wrap`: `warn` (final
  minute) pulses the ring in both themes; `alert` (zero) flashes the whole
  dial via `.timer-flash` in default and fires `.timer-burst` (hearts +
  sparkles flying outward, `--pink-burst-heart` / `-spark`) in pink.
  `data-mode="stopwatch"` hides the progress but keeps the dial frame.
  **`state.zeroed`** holds the time's-up state after the auto-pause —
  without it the celebration vanished a frame after it appeared, and the
  display fell back to the full target instead of 0:00. Cleared by start /
  reset / preset / +1 min / mode change.
  **Nothing on the page moves when you press Start** (measured: identical
  rects stopped / running / paused, at 1366×768 and 1080p, in default and
  halloween):
  - Every row is present in every state. Controls that don't apply are
    *disabled*, never hidden. The setup row (preset chips 1/3/5/10/15 min +
    custom min/sec) gets `.locked` (dimmed, inputs disabled) while running,
    paused or in stopwatch mode. ±1 min is always in the button row, and
    disabled unless a countdown is running or paused.
  - Start → Pause → Resume keep one size: the sizing hangs off `.big`, not
    `.primary.big`, because the button drops `.primary` while running.
  - The label's line is always reserved on the Timer page
    (`.timer-stage .timer-label.empty` keeps its height, invisible).
  - `.timer-label` is `overflow: clip`, **not** `hidden`. A hidden-overflow
    grid item has a minimum height of 0, so when the stage (capped at
    `100dvh - 5.5rem`) ran short, the label's row collapsed and the label
    slid behind the dial.

  Under the dial: Start → Pause → Resume, Reset, −1 / +1 min, the setup row,
  and an extras row with Mute (`aria-checked`), **Full screen window** (the
  pop-out, `#timer-popout`), **Mini window** (Picture-in-Picture,
  `#timer-pip`; Chrome only — button hidden without
  `documentPictureInPicture`) and the full-screen icon. Those two labels
  are the user-facing names everywhere (Noise Meter and Name Wheel have the
  same "Full screen window" button; neither has a mini window): `.win-btn`
  = an icon (maximize arrows / a screen with a small inset window) + the
  label, with the tooltips "Opens a window you can make full screen on your
  projector" and "A small window that floats above other apps". Don't call
  them "Pop out" / "Picture-in-Picture" in the UI. **Countdown accuracy**: the source of truth is
  `state.endsAt = Date.now() + remaining` (or `state.startedAt` in
  stopwatch mode); every window renders from `Date.now()` against those
  anchors, so a background-throttled tab never drifts. Last minute pulls
  the display to `--accent` (warn); at zero it flips to `--danger`, plays a
  three-note beep via Web Audio (respects mute) and auto-pauses. **Cross-window
  sync** on `BroadcastChannel('teacherpal-timer')`: the main window is the
  only writer, popouts and PiP request state on open and re-render from
  broadcasts; if the main window is gone, the popout falls back to
  `localStorage['teacherpal.timer.state']`. **Pop out**
  (`window.open('timer-popout.html', 'teacherpal-timer', 'popup=yes,720×420')`)
  is a bare `body.timer-popout` — label + display + ring, no controls,
  loads the same `timer.js` in popout mode. **Picture-in-Picture**
  (`documentPictureInPicture.requestWindow({ width: 420, height: 260 })`)
  clones the same markup into the always-on-top window and copies the
  parent's `data-theme` so tokens carry over. Closing pop-out or PiP does
  not stop the timer — it keeps running in the main window and its state
  outlives a page unload via localStorage. Space toggles start/pause when
  not typing. In full screen the mode row / setup / actions / extras hide
  and the display fills the screen.
- **Name Wheel** (`wheel.html` + `wheel-popout.html` + `wheel.js`).
  **Two columns** (thanksgiving instead fills the width with the farmyard, see its skin) (`.wheel-layout`, `1.1fr / 0.9fr`, stacking to one column
  under 900px): the machine fills the left (`.wheel-stage` > `.wheel-wrap`,
  sized by height so it fills its column without ever scrolling the page),
  and `.wheel-side` on the right holds the result over the controls.
  **`.wheel-result`** shows "Spin to pick a student" until the first spin,
  then the winner large and bold: `result-in` scales it up from 0.45 with a
  spring overshoot as it fades in, plus a `.wheel-glow` flash (default) or
  `.wheel-sparks` hearts and stars flying outward (pink). The name **stays
  until the next spin**, when `result-out` shrinks it away — which is why
  `renderWinner()` leaves the text in place while `spin` is set instead of
  clearing it (clearing would leave nothing to animate). Under it sits the
  small `.wheel-result-sub`: the remaining count and the contextual
  put-back / take-off button. Controls follow below: the "press the hub or
  Space" hint, then **four groups** (`.wheel-groups` > `.wheel-group`,
  each a `<section>` with a small `.wg-label` heading; a gap and a
  `--border-strong` hairline between groups, buttons close together inside
  each):
    1. **Class** (`.wg-class`): period select + **Edit wheel** / Edit who's in.
    2. **List** (`.wg-list`, also `#pick-list-bar`, hidden without the
       migration): List select, Who's picked, Reset, and the
       `.pick-list-line` status ("Cold call · 6 of 24 picked") as quiet
       muted mono text under the buttons (beside them in the one-row bar),
       cut with an ellipsis, the whole line in its `title`.
    3. **Options** (`.wg-options`): the icon tray of No repeats (a loop,
       slashed while on), sound (a speaker with waves, or crossed when
       muted; no fill, the icon is the state) and First names ("Aa").
    4. **View** (`.wg-view`): the icon tray of Full screen window, Mini
       window and full screen.
  **Per layout**: default's right column is a 2×2 grid (Class | List over
  Options | View, hairline before the right-hand column; the columns
  shrink, so a group wraps inside itself rather than overflowing); the
  thanksgiving / winter bar under the scene is **one row with no labels**
  (they'd make it taller), groups wrapping without hairlines under 1100px;
  pink's card stacks the four with hairlines between; phones stack them.
  The inline "Period" / "List" `.lbl`s are hidden in groups (the selects
  have aria-labels). The two switches that are "on" get the accent
  fill; every icon's `title` is its full label, and `renderControls()`
  rewrites the switches' titles to say their state. No AUTO chip: the
  period follows the bell until it is changed by hand (a reload follows
  again).
  **The hub IS the Spin button** (`.wheel-hub-btn`, `#wheel-spin`): a small
  disc at the centre, 28% of the wrap = radius 14 in viewBox units, with
  hover (accent ring + glow + a nudge up in scale), pressed (scale down,
  inset shadow) and disabled states. It sits **outside `#wheel-rotor`**, so
  the wheel turns around it while it stays put, and `renderControls()` keeps
  its label fixed and flips `disabled` + `data-spinning` instead of
  rewording it. Space still calls `startSpin()` directly. There is no
  separate Spin button any more. The page's SVG carries no hub disc (the
  button is the disc) and no name — that lives in the result panel; only
  the pop-out fills `.wheel-hub-name`, since the projector has no right
  column and no button. The smaller page hub also buys label room:
  `drawWheel` uses a `R - 20` label gap for the page and `R - 26` for the pop-out's
  larger disc. Names end `RIM_PAD` (5) inside the rim, and the pointer is
  small and sits on the housing ring above the face (bracket y 0–3.4, tip
  at y≈6.5, face edge at y=4), so it touches only the outer edge of the top
  slice and never a name. Keep it there in both skins.
  **Fairness is structural**: `startSpin()` draws the winner first with
  `crypto.getRandomValues` (rejection-sampled so every index is equally
  likely), *then* solves for the rotation that parks that slice under the
  pointer — `to = 270 − centre − jitter`, plus 5-7 whole turns. The
  animation is a picture of a decision already made, so nothing about the
  easing or the frame rate can skew it.
  **Spin physics** (`runSpin()`): a **CSS transition** on `#wheel-rotor`
  (`transform`, 4500ms, `cubic-bezier(0.17, 0.67, 0.12, 0.99)`) — fast off
  the line, then a long tail where the last degrees crawl. It aims 4°
  *past* the mark and a second 460ms transition corrects back to `to`, which
  is the settle bounce. The rotor therefore uses a **CSS transform**, not
  the SVG `transform` attribute (attributes don't transition), turning about
  an explicit `transform-box: view-box` + `transform-origin: 50px 50px` so
  it can't wobble off centre. Under `prefers-reduced-motion` it collapses to
  a 400ms move with no overshoot.
  **`rotation` is a running total that only ever increases** — never wrapped
  back into 0-360. Each spin is built as `from + (5-6 whole turns) + the
  offset that lands the slice`, so `to` is always far past `from`; wrapping
  it (an earlier version normalised at the end) is exactly what lets a
  second spin target an angle the wheel is already sitting on and appear
  dead. `finishSpin()` leaves the transform where the settle put it and just
  records `rotation = s.to`, so nothing snaps at either end.
  **The reduced-motion trap (this cost a debugging round).** The app-wide
  rule `@media (prefers-reduced-motion: reduce) { * { transition: none
  !important } }` **outranks inline styles**, so on a machine with Windows
  animation effects off the rotor's inline transition never ran: the wheel
  teleported to the answer and looked like a dead button. The spin is the
  tool's entire function and only runs on an explicit click, so `#wheel-rotor`
  is exempted in that media query — and because `!important` wins, `wheel.js`
  drives the timing through `--wheel-dur` / `--wheel-ease` custom properties
  (set by `setTransition()` alongside the shorthand) which the exemption
  reads. Reduced motion still drops the bounce, the ring pulse, the hub
  pop-in and the mascot. **Any future inline-transition animation faces the
  same trap** — check `getComputedStyle().transitionDuration`, not the
  inline value, when an animation mysteriously doesn't run.
  **Nothing may touch the wheel mid-spin**: `syncWheel()`, `rebuildPool()`'s
  redraw and `autoPick()` all bail while `spin` is set (the next
  `startSpin()` re-syncs), and `applyRotation()` — which kills the
  transition to place the resting wheel — bails too. A stuck `spin` can
  never wedge the button either: `startSpin()` settles a spin whose end time
  has already passed and carries on with the click.
  **Ticks** are scheduled, not polled: `scheduleTicks()` inverts the easing
  curve (`bezier().timeAt`) to find when each slice crosses the pointer, so
  the ticks spread out exactly as the wheel slows (measured: ~48ms apart at
  the start, 300-1000ms at the end), with a 40ms floor so the opening burst
  doesn't machine-gun. The Spin button is disabled for the whole run and
  **the hub name only appears in `finishSpin()`**, after everything has
  stopped.
  **Who's on it**: the period's roster minus today's absentees (the
  `attendance` table, falling back to `readAbsentCache`) minus
  `readSitOutCache` — the same two exclusions Create Groups uses. They
  are re-read by `refreshAbsent()` (storage event from another tab, tab
  focus, every 60s), so marking someone absent elsewhere takes them off.
  The period follows the bell via `suggestedPeriod()`, exactly like
  Attendance.
  **Pick lists** (`pick_lists` + `pick_list_picks`, see the schema): each
  period has named rotations ("Board work", "Cold call", "Read aloud"), each
  with its own picked / still-to-go state that **lasts until that list is
  reset**: across days, sessions and devices. A period with no lists gets
  "Cold call" on first load. **The open list's picks are `called`**, so
  everything below that reads `called` works unchanged. The plumbing:
    - All changes go through `callAdd()` / `callDelete()` / `callClear()`,
      which write the list (one row per pick, upserted; writes queued in
      order) or, without the migration, the old per-day localStorage set.
    - Every pick is recorded on the list (No repeats only decides whether
      picked students stay off the wheel); picking someone again moves their
      date to now. Absent and sitting-out students are never in the pool, so
      they're skipped without being marked.
    - **A list never refills on its own.** When everyone here has been
      picked, the bar says **Round complete** (plus "N not here still to
      go") and Reset turns primary. Reset asks first. So do the jar's "Pour
      them back" and the shelf's "Let them out": the skins dispatch a
      cancelable `teacherpal:wheel-reset-request` before pouring and stop if
      wheel.js cancels it, then `teacherpal:wheel-reset` as before.
    - **The bar** (`#pick-list-bar`, a `<section>` between the period row
      and the switches, so pink's `:first-of-type` row rules still find the
      period row): the List select (its last option is "+ New list…"; the
      open list is remembered per period in `teacherpal.wheel.list.<periodId>`,
      this browser), **Who's picked**, **Reset**, and one line, "Board work ·
      12 of 28 picked" (28 = the whole roster).
    - **Who's picked** (`#pick-list-dialog`): Picked, numbered in pick order
      with the date and time ("· by hand" for manual marks), beside Still to
      go (absent / sitting out labelled). Tap a name to move it across; that
      is how to mark someone you called on without the picker. Rename,
      Delete list (not the last one) and Reset list live in its footer. The
      wheel catches up on Done / close, like Edit who's in.
    - Coming back to the tab re-reads the open list's picks
      (`visibilitychange`), so picks from another device show up.
    - **Edit who's in** still works. "All on" no longer clears picks on a
      saved list (only Reset does); turning a "Picked" chip back on unpicks
      that student, like Put back.
    - **Without `migration-pick-lists.sql`** the bar hides, a status line
      says to run it, and No repeats is the old per-day `called`
      (`teacherpal.wheel.called.<periodId>`, date-keyed): the pool refills
      itself when it empties, unless the skin sets `HOLDS_ROUND` (the bubble
      tea's jar holds the round until it's poured back).
  **Taking students off** (`removed`, `teacherpal.wheel.removed.<periodId>`,
  date-keyed and this-browser-only, separate from the lists). **The page carries
  no roster lists** — there are exactly two ways in:
    - **The Edit wheel modal.** One button in the control row,
      `#wheel-edit`, whose label carries the live count ("Edit wheel 28 on");
      `renderEditButton()` keeps it in sync from `rebuildPool`. It opens
      `<dialog id="wheel-roster-dialog">`: every student in the period as a
      `.wr-chip` toggle (`aria-pressed`), **on** = accent fill + a ✓ whose
      space is always reserved so toggling doesn't reflow the row, **off** =
      dashed, dimmed and struck through. **All on** / **All off** do the
      obvious thing (All on clears `removed` *and* `called`). Absent and
      sitting-out students show **off, labelled and `disabled`** — that
      exclusion belongs to Attendance and Create Groups, so All on leaves
      them off too. Toggles only touch the sets and repaint the dialog; the
      wheel catches up **on close** (`rebuildPool` + `broadcast`, wired to
      both Done and the `close` event, since the dialog covers the wheel
      anyway).
    - **Clicking the slice itself** — the shortcut for "not them".
      `#wheel-rotor` click → `removeFromWheel`, which redraws on the spot.
      Guarded by `spin` so a stray click on a moving wheel, or on the
      landing you just watched, can't drop anyone. `.slice-label` is
      `pointer-events: none` or it swallows the click.
  The result panel's take-off / put-back buttons use the same
  `removeFromWheel` / `restoreToWheel`. None of this touches attendance or
  the sit-out cache — being off the wheel says nothing about whether a
  student is in the room.
  `rebuildPool`'s no-repeats refill compares against **available**
  (`eligible` minus `removed`), not `eligible` — otherwise a removed student
  keeps the wheel from ever refilling.
  **`displayList` lags `pool` by one spin on purpose** — the winner stays on
  the wheel under the pointer until the next spin starts, otherwise the
  landing you just watched vanishes instantly.
  **Labels**: first names by default with the growing last-name prefix (the
  same rule as Create Groups, sharing `teacherpal.groups.firstNames`), drawn
  along each slice's middle radius and mirrored on the left half so nothing
  reads upside down. Font size is fitted **deterministically** from slice
  count *and* name length against the rim-to-hub gap — measuring with
  `getComputedTextLength()` is unreliable because the webfont usually hasn't
  loaded yet, and pink's wider Comfortaa would run under the hub.
  **It is drawn as a machine, not a flat circle.** One square SVG
  (`viewBox="0 0 100 100"`, no stand): a `.housing` ring around the rim with
  a thicker `.housing-foot` arc across the bottom, a `.wheel-axle` of four
  bolts on the diagonals (clear of the name), and the pointer on a
  `.bracket` at the top. Depth comes from two overlay circles —
  `.face-sheen` (a radial gradient across the face) and `.face-ish` (an
  inner shadow at the rim). The wheel **fills its column**: `height: 100%`
  with `aspect-ratio: 1/1` and `max-width: 100%`, so it takes the column's
  height and clamps to its width when that is tighter; `.wheel-stage`'s
  small padding is the only margin. At 1280×720 that lands it at ~96% of the
  column height (a little less in pink, which gives the mascot a row).
  **Slices** take a graduated ramp: `rampIndex()` alternates between the
  dark half (`--wheel-r0…r3`) and the light half (`r4…r7`), so each slice is
  an obvious step from its neighbour while the wheel still reads as one
  family, and an odd count pushes the last slice clear of the first. Names
  are near-white with a dark outline (`stroke` + `paint-order: stroke`) so
  they carry on every step, sized to fit the rim-to-hub gap and **shortened
  with an ellipsis** once that would take them under 2.6 units rather than
  running into the hub.
  **The pointer flicks** on the same schedule as the ticks (a 130ms
  `pointer-flick` keyframe, added even when muted), so it reads as being
  knocked by each passing segment and slows with the wheel.
  **Two skins, all from tokens** (no hard-coded colours in either):
    - **default** — magenta ramp on a dark metal frame, mono uppercase names,
      a static `#wheel-dial` instrument ring outside the rim (degree ticks
      every 10°, longer every 30°, four corner brackets; built by
      `buildDialRing()` *outside* the rotor so it never spins), a sharp
      accent chevron pointer, a dark hub with the winner in the display
      face. Spinning adds a motion glow to the rim; landing lights the
      winning slice with `--wheel-won` and pulses the ring once. The stage
      is a `.hud-box` with corner ticks like the other default pages.
    - **pink** — *(the page now shows the bubble tea cup instead, see
      below; these wheel rules — pastels, heart pointer, bunny hub, the
      bunny beside it — stay for reference, hidden by the boba block)*
      the prettiest version of the wheel (the "Name Wheel - pink skin"
      block in `style.css`). Before the cup it briefly showed a gachapon
      machine (`gacha.js`, removed).
      - **Slices** cycle pink's own five pastels — pink, lavender, mint,
        peach, butter (`--wheel-p0…p4`). `drawWheel()` gives every slice
        both `r<ramp>` and `p<pastelIndex>` classes, so a live theme
        switch repaints without a redraw; a count that would put the last
        slice on the first one's colour takes p2 instead. Thin white
        dividers (`--wheel-divider`, 0.45), plum Comfortaa names
        (`--wheel-ink`) with only a faint white halo, one line each
        (the usual fit + ellipsis). The rim's inner shadow is plum, never
        black, so the pastels don't go grey.
      - **Housing**: one soft ring, no legs, no bracket, no instrument
        ring: `.housing` stroked with `#wheel-housing-grad` (a vertical
        gradient, `--wheel-housing-top` → `--wheel-housing-bot`) and a
        rose drop-shadow, a white bead inside it (`.wheel-rim`) and a gloss
        arc on its upper left (`.housing-hi`, a dashed circle; hidden in
        the other themes).
      - **Pointer**: a plump heart (`.pointer-heart` + `.pointer-heart-hi`
        gloss) sitting on the ring, tip clear of the names; the same
        per-slice `.flick` beats play `heart-tip` (−11° → 4° → 0, 200ms)
        instead of the default knock.
      - **Hub**: the Spin button is a white disc with a 2px accent ring,
        a white halo, and `.hub-face` (`--pink-hub-face`, a bunny head)
        over a Comfortaa "Spin" (`.hub-label`). The face wiggles on hover
        and bobs while spinning.
      - **The bunny** (`#wheel-mascot`, `.wheel-mascot`, inside
        `.wheel-wrap`, page and pop-out): `buildBuddy()` in `wheel.js`
        draws `BUDDY_SVG` into it (a sitting bunny with a bow, `--wb-*`
        tokens). It sits in the square's empty lower-left corner, 17% of
        the wrap, so it costs the wheel nothing. Poses are pure CSS off
        `data-mood`: `idle` (calm oval eyes, ears relaxed outward, a slow
        breath), `spin` (ears perk up, wide sparkly eyes, an "oh" mouth, a
        little sway; `runSpin()` sets it so the pop-out follows too) and
        `party` (^ ^ eyes, an open smile, three squash-and-stretch hops,
        ears flapping, and eight hearts/sparkles fanning up out of its head
        from `.wb-burst`). Under reduced motion the loops, hops and burst
        stop; the poses still change.
  A Web Audio tick fires as each slice crosses the pointer (mute toggle,
  main window only so the pop-out doesn't double it).
  **The other windows mirror the main one** over
  `BroadcastChannel('teacherpal-wheel')`. The main window is still the only
  writer; `broadcast()` sends everything they show: `list` (who's on the
  wheel / in the yard), `rotation`, `spin`, `winnerId` + `winnerLabel` /
  `spinLabel` (and `winnerLabels` / `spinLabels`, a race's places), `race` (the sled race setting, applied between races), `picked` + `pickedTotal` (the round: who's on the shelf /
  on the sleigh, `pickedState()`), `listName` / `listPicked` / `roster`
  (the pick list's count), `left`, `noRepeats`, `missing`, `period`.
  `rebuildPool()` broadcasts, so every change to the round reaches them
  (picks loaded late, a list switch, Reset). The pop-out runs the same
  `runSpin()` descriptor, so both windows follow the same curve, and applies
  `picked` to the skins' `setPicked()` (`applyRemotePicked()`): straight
  away, or mid-spin after its own `finishSpin()`, in the page's order.
  **Both ways**: a window opening posts `request-state` and is answered at
  once (it never starts fresh); a click on the pop-out's scene, Space there,
  or the mini window's Pick posts `spin-request`, and the main window runs
  `startSpin()` (ignored while one of its dialogs is open), so the pick plays
  in every window and the shelf fills in all of them.
  **Mini window** (`#wheel-pip`, Chrome's `documentPictureInPicture`,
  hidden elsewhere): an always-on-top 420px window holding
  `wheel-popout.html?mini=1` in an iframe. The scene shrunk that far was
  unreadable, so `initMini()` builds no skin and shows `.wm-view` (body
  `.wm-mode`; **not** `.wheel-mini`, which is the result panel's small
  pill buttons): the period · list on top, the winner's name (a race's places: a numbered `ol.wm-places`, `data-len="list"`, sized by `--rows`) as large as
  fits (cqi sizes by length; "Picking…" until the main scene reveals it at
  `startedAt + duration`), a compact count ("8 of 24 picked", or "16 left"
  without lists) and a **Pick** button.
  **halloween skin — a cauldron instead of the wheel** (`cauldron.js`, the
  "Name Wheel — halloween skin" block in `style.css`). The other themes keep
  the wheel. CSS hides the wheel SVG and the hub button, and shows
  `.cauldron` (built into `.wheel-wrap` by `Cauldron.build()`, page and
  pop-out alike), which **is** the Spin button: clicking it or pressing
  Space or Enter calls `startSpin()`.
    - **The scene** (one 400×400 box, two SVG layers with the bubbles
      between them): a black pot on legs over a fire, a green brew with a
      glow, steam curling off the top. **The fire** is built from
      `flame()` in `cauldron.js`. Each flame has three layers (a deep
      orange outer one, a bright orange middle and a yellow-white core,
      each smaller and offset, each with a base-to-tip gradient) and
      curved, tapering tips with a side tongue. The layers lick on their own
      CSS beats (`cd-lick` / `-mid` / `-core`, about 1.2s, 0.75s and
      0.5s, pivoting on the base), so the flame tears instead of pulsing.
      Four flames sit in the back layer, behind the legs and pot, and lick
      up round its sides; five in the front rise over its base. Under them
      are three crossed logs (`log()`: a dark bark with a cut end and
      ring, and glowing orange cracks) and a coal bed. A light pool on the
      ground (`.cd-light`) and a rim light along the pot's lower curve
      (`.cd-pot-rimlight`, plus `.cd-pot-glow`) flicker with the fire.
      Embers rise in a wavering line and fade from yellow to orange.
      `.cd-flame` is `transform-box: view-box`, because fill-box would flip
      a mirrored flame (`s < 0`) about its own edge. With `--boil` the
      flames grow up to 1.6× taller (capped so the tip stays under the
      brew) and brighter, and the light pool swells. The near lip of the rim is in the front layer,
      so the bubbles sit *in* the brew.
    - **Bubbles**: every name in `displayList` is an HTML pill in
      `.cd-brew`, laid over the brew surface (left 15%, top 29.5%,
      70% × 26.5%). `drawWheel()` calls `Cauldron.sync()` so the brew always
      matches the wheel's list. Sizes come from the brew's area and the head
      count (about 60% cover, so 30 names fit). A rAF loop gives each one a
      wander, a swirl while boiling, a soft elliptical separation (they bob
      against each other) and an elliptical wall at the brew's edge. The
      loop idles in the other themes.
    - **A pick**: `startSpin()` still draws the winner first and still
      computes the wheel's rotation (so a window showing the wheel lands on
      the same name), but in halloween the descriptor's `duration` is
      `Cauldron.BOIL_MS` (3600) and `settle` is `Cauldron.SETTLE_MS` (2000).
      `runSpin()` sees `brewing(doc)` and calls `Cauldron.run()` instead of
      turning the rotor, then the usual `finishSpin()` at duration + settle.
      From the descriptor's timestamps: `--boil` (0..1) builds through the
      churn (bubbles faster, brew brighter, flames higher, more steam and
      embers), then the winner's bubble drifts to the middle and rises clear
      of the surface (48% of settle), hovers (36%), and pops in 16 green
      sparks (`.cd-burst`). `finishSpin()` → `Cauldron.finish()` keeps the
      popped bubble gone, or with No repeats off re-floats it 1.6s later.
      `renderWinner()` → `Cauldron.setWinner()` puts the name above the
      cauldron (`.cd-winner`, Pirata One, a green glow); the result panel
      shows it too.
    - **Sound** (main window only, respects the mute switch): sine "bloops"
      whose rate climbs from ~3/s to ~27/s with a low-passed noise simmer
      swelling under them, then a pop at the reveal.
    - Same rules as the wheel, because it *is* the wheel's state: absent and
      sitting-out students aren't in the brew, No repeats removes a popped
      name until everyone's been called, and "Edit who's in" opens the same
      roster modal. Colours are `--cd-*` tokens in the halloween block.
      Under reduced motion only the decorative loops stop (steam, embers,
      flicker, the name's glow pulse); the brew and the pick run, like the
      wheel's spin.
  **Skins**: `wheel.js` keeps `skins()` =
  `[Cauldron, Boba, Farmyard, Workshop, Sled]`, `skinFor(doc)` = the one whose `isOn(doc)` is true
  (halloween / pink / thanksgiving / winter: the sleigh or the race, by `data-wpick`), and `eachSkin()` to keep every skin's DOM in sync
  (each is built and synced always, and hidden by CSS outside its theme; one skin throwing is
  logged and doesn't stop the others, so a hidden skin can't break the visible one).
  `startSpin()` takes the active skin's `DURATION_MS` / `SETTLE_MS`;
  `runSpin()` / `finishSpin()` call its `run()` / `finish()`;
  `renderWinner()` / `renderControls()` call every skin's `setWinner()` /
  `setDisabled()`. A new skin is one more file with that shape, one more
  entry in `skins()`, and its theme's CSS block.
  **thanksgiving skin — a farmer choosing a turkey instead of the wheel**
  (`farmyard.js`, the "Name Wheel — thanksgiving skin: a FARMER CHOOSING
  A TURKEY" block in `style.css`). CSS hides the wheel SVG, the hub button
  and the mascot, and shows `.farm`, which **is** the Spin button (click,
  Space, Enter). **Keep it comic, not grim**: the picked turkey looks
  startled and silly, never distressed, and **it is in on the joke**: it
  goes into the hopper with a gleeful somersault ("wheee"), and whole and
  cheerful it hops back out of its package when the round is let out. In
  between, the line shows a cartoon roast turkey in a supermarket pack (a
  shop-window toy line). The student is watching their own name on it, so
  the gag must read as "you got picked", never as something happening to
  them: golden and glossy with a little steam, no smoke, no charring,
  nothing sizzling.
    - **Layout** (thanksgiving only, the rules just before the skin's
      reduced-motion block): **the farmyard fills the page's width** and
      the controls are **one centred row under it** (`.wheel-layout` is one
      column, `.wheel-controls` a wrapping row). There is no result panel:
      `.wheel-result` stays in the DOM, visually hidden, so its
      `aria-live` name still reaches screen readers, and Put back / Take
      off are gone (Edit who's in does that). To fit one row at 1366px the
      Period / List labels hide and the pick-list line is capped at 13rem
      with an ellipsis (wheel.js puts the whole line in its `title`).
      Under 900px the scene is a 4:3 box over the wrapping controls. Full
      screen, the pop-out and the mini window show the scene filling the
      window.
    - **The scene is as wide as its box** (`layout()`, on a
      `ResizeObserver`): 400 units tall, and the viewBox is `x0 0 W 400`
      with `W = 400 × box aspect` (clamped 360–1500) centred on x 500
      (`MID`). The art is drawn across x −400..1400, so any width shows
      more farm. The column, the pen and the farmer's spot follow the view
      (`setView()`):
      - **The column** (`v.col = { x, y, s }`, one `.fy-col` group,
        `translate(x y) scale(s)`): its own 300 × 400 units, 31% of the
        width (42% under 700 units), at most 0.95 scale so the hopper's
        rim stays in the box, standing on the bottom right. It sits in the
        SVG **before `.fy-actors`**, so a thrown turkey flies over it.
      - **The pen** (`v.yard`, `PEN` in farmyard.js): the rest of the
        width, from `l` to `r`, depth `back` 224 to `front` 388, its sides
        slanting in by `slant` toward the back (`penL()` / `penR()`); the
        flock stands in rows `y0..y1`. `penMarkup()` draws the fence:
        posts and two rails, the back and sides in `.fy-pen` (behind the
        shadows), the front in `.fy-pen-f`, a fixed actor at depth `front`
        so it stands in front of the flock. `makeHomes()`, `yardStep()`'s
        clamp, the sneaker and the walk's spots all keep inside it.
      - **The farmer's spot** (`v.home`) is by the pen's front right
        corner, near the column.

      HTML overlays (the name, the bursts) are placed in px through
      `toPx()`; `--u` on `.farm` is px per unit. All `--fy-*` tokens.
    - **The farm** (`bgMarkup()`, seeded so every window draws the same
      one): a sunset sky with a warm sun glow, near and far hills, a red
      barn with a silo, hay bales and rolls, pumpkins, a fence, a dirt
      yard, clouds, trees, grass tufts, a weathervane. **The scenery is
      still** (asked for: no drifting clouds, birds, swaying trees, falling
      leaves, blowing grass, barn door or turning vane); only the flock,
      the farmer, the line and the reveal move. **The farm sign**
      (`.fy-sign`, `renderSign()` / `placeSign()`): a hand-painted wooden
      board on two posts at the back of the yard against the left edge of
      the view (smaller, down to 0.7, when it would reach the barn),
      tilted a little, with grain, nails and a darker bottom edge, and
      cream painted letters (`--fy-sign-*`). Two lines, "<display_name>'s"
      (sized to fit, measured on a canvas) over a tracked "TURKEY FARM";
      just "TURKEY FARM" when the profile has no `display_name` (never the
      username). The name goes in by `textContent`. It is redrawn when the
      fonts load and when the profile changes (`teacherpal:profile`, or a
      `storage` event in the pop-out). **Light**: a warm
      soft-light wash from the sun over everything (`.fy-warm`) and a
      little dusk at the front (`.fy-dusk`), both after the actors.
      **Long shadows**: every turkey and the farmer casts a soft blot at
      the feet plus a streak along the ground, away from the low sun
      (`shade()` / `placeShade()`: rotated toward the viewer and away from
      `SUN_X`, squashed onto the ground).
    - **The MISSING flyer** (`.fy-missing`, `renderMissing()` /
      `setAbsent(doc, list)`): a weathered lost-turkey poster tacked to the
      barn wall left of the doors (x 350–376), tilted −4° with a nail, a
      curled bottom-right corner and a couple of stains. "MISSING" in red,
      a little line-drawn turkey, then **today's absentees' first names**
      (3 rows, then "+N more"; 4 fit without it; names past 8 letters are
      cut). The full names are in its `<title>`, so hovering shows the whole
      list. **Only while someone in the period is absent today**; otherwise
      the `<g>` is `hidden` and the barn is clean. Still, never animated.
      **Absent only**: wheel.js's `missingList()` reads `absentIds` (the
      `attendance` table, else the absent cache) and never `sitOutIds`.
      `refreshAbsent()` keeps it (and the wheel's pool) current: at once on
      a `storage` event for the period's absent / sit-out cache (Attendance
      in another tab), on returning to the tab, and every 60s while
      visible. The pop-out gets the list in the broadcast (`missing`).
      Colours `--fy-paper*`.
    - **Everyone stands on the ground plane**: `x`, `y` (depth, the feet)
      and `z` (height, only a lifted turkey has one), drawn at `(x, y − z)`,
      smaller further back (`persp()`). Draw order is depth, farmer
      included.
    - **Turkeys**: one `.fy-turkey` per name in `displayList`, in one of
      three plumages (`p0…p2`, from a hash). **Each wears the student's
      name** (`.fy-tag`, on the body: the wheel's label, so first names
      unless that's off, cut to 8 letters + "…" past 9; cream with a dark
      halo; counter-flipped in `paint()` so it never reads backwards). It's
      a detail for up close, not for the back of the room. Home spots are
      staggered rows across the pen (`makeHomes()`: the row count follows
      the pen's shape, each row gets turkeys in proportion to its width),
      and they are as big
      as a row's spacing allows (`v.S` = cell width / 44, 0.75–1.3).
      **Idle**, every bird on its own beats (`--peck`, `--flap`, `--ruf`,
      `--look` and their delays, from hashes): it wanders round its spot,
      pecks, bobs, now and then flaps, ruffles its feathers (`fy-ruffle` on
      the tail + `fy-fluff` on the body), cranes up and glances about
      (`fy-crane`, `fy-glance`), and turns round to look the other way
      (`nextTurn` in `yardStep()`).
    - **The farmer** (`.fy-farmer`): a cartoon of the teacher who made the
      app, **drawn to the turkeys' standard**: flat fills, a darker tone on
      the far side, and outlined at the same weight on screen (`.o` 1.1 at
      his scale = their 0.9 at theirs; arms, sleeves and the pointing finger
      get an outline path under them, `.ff-arm-o` / `.ff-sleeve-o` /
      `.ff-finger-o`). About 112 units tall with a smaller head than before
      (an ellipse, 10.4 × 11.4) on a visible neck with a shadow under the
      chin. Medium-brown skin (`--fy-skin`, `--fy-skin-d` for the shading,
      the far ear's inside, elbow creases and knuckles). Short wavy dark
      hair parted in the middle, no hat (see the hair styles below). A 3/4 face: two eyes with whites, pupils
      and a highlight each, brows, a small nose, blush, a friendly smile
      (`think` and `walk`), clean-shaven, slim and young. A red t-shirt
      (`--fy-shirt`, `--fy-shirt-back` on the far side, a `--fy-shirt-hi`
      highlight, a crew collar and a couple of folds; each arm is bare skin,
      `.ff-arm`, bent at the elbow, with a short `.ff-sleeve` over it: the
      same path dashed to its first 9 units), black jeans (`.ff-jeans`,
      the far leg and the near leg's far side `--fy-jeans-d`, a belt line,
      folds at the knees in `--fy-jeans-hi`), round hands, and brown shoes
      with a cream sole (`--fy-boot`, `--fy-sole`). That is the **default
      look**; the art lives in `farmer.js`, and **each teacher can change
      it**:
      - **Settings → Your farmer…** (the gear menu, shown in thanksgiving
        only; `openDialog()`): a walking preview beside a row per choice:
        skin (6 tones), **face** (classic, or soft: `faceSoft()`, larger
        round eyes with two highlights and lashes, thinner arched brows, a
        wider smile, oval blush, and a narrower softer jaw, `JAW` /
        `JAW_HIJAB`), **figure** (straight, or curvy: an hourglass shirt,
        hips and overalls bib, `SHIRT` / `HIPS` / `OVER['overalls-curvy']`,
        same shoulders and legs), hair (below) and its colour, headwear (none, cap,
        beanie) and its colour, shirt colour, short or long sleeves,
        **farm clothes** (`over`: none or overalls — a bib, straps and
        buttons over the shirt, in the trousers' colour, `OVER` in
        farmer.js), trousers colour, eyelashes. Grey is the first hijab /
        headwear colour, white the last shirt colour. With a hijab the hair colour row
        becomes **Hijab colour** (`headColor`) and headwear goes
        (`rowsFor()`); the headwear colour shows only with a cap or beanie. Every
        change shows at once and saves 400ms later through `setMyFarmer()`;
        "Back to the default" stores null. A save error (no migration yet)
        is said in the dialog's footer.
      - **Stored on the profile**, `profiles.farmer` jsonb
        (`migration-farmer.sql`), cached on the session as `user.farmer`
        and refreshed with the profile. `normalize()` keeps only known
        values, key by key. The option colours are data in `OPTIONS` (the
        teacher's choices, not theme tokens); `vars()` turns each into its
        `--fy-*` override plus a darker and a lighter tone, set inline on
        the `.fy-farmer` group, and only for choices that differ from
        `DEFAULT`, so the default farmer draws from the theme's tokens
        exactly. Headwear is `--fy-headwear(-d/-hi)`, always inline.
      - **Hair styles** (`HAIR` in farmer.js, `hairStyle`): **wavy, middle
        part** (the default: two sides falling from a centre parting, a
        wave in each, some height), short straight (a cut fringe), curly
        (a mass of coils: outlined circles, then the same circles plain, so
        only the outside is outlined), buzz cut (a close cap with stubble
        dots), tied back (combed back into a ponytail with a band) and
        **hijab**. Each is one outlined shape (`.o`, the body's weight) with
        a darker underside / far side (`.ff-hair-d`, `--fy-hair-d`), strand
        lines (`.ff-hair-strand`) and a highlight (`.ff-hair-hi`); checked
        at the size the farmer is in the scene, not just zoomed in. Under a
        cap or beanie the hair is cut to `UNDER_HAT` (a buzz cut stays).
        Old looks still load: `normalize()` maps crop → straight, long /
        bun → tied, and `head: 'hijab'` → `hairStyle: 'hijab'`.
      - **The hijab** (a hair style, not headwear; it is what makes the
        farmer recognisable from across the room, so it is the biggest
        shape on her): one smooth rounded hood round the face, **outlined
        only round the outside** (`.ff-hood-edge`, an open path; the fill
        has no outline) so it flows on into the drape with no edge across
        the neck (that edge, and a light rim round the face, made it read
        as a helmet). A soft gather under the chin, a highlight along the
        top (`.ff-hood-top`), the far side in shadow. The drape is a short
        rounded cape over the shoulders ending mid-chest, with two soft
        folds (`.ff-soft`): longer, it hid the figure like a sack. Keep
        the fold lines few: more made it read as chainmail or a beard. marwa's account starts
        with it via the migration (fair skin, the soft face, a curvy
        figure, a grey hijab, a white long-sleeve top under denim
        overalls, lashes); everyone else keeps the default until
        they change it.
      - Long sleeves are the arm's sleeve dash run to the wrist (inline
        `stroke-dasharray` from the arm's length); the elbow crease then
        takes the shirt's fold colour.
      - **Every head carries an invisible `.ff-head-box`** (x −16..24, y
        −118..−64, wide enough for the ponytail), so its fill-box is the
        same for any hair or headwear and the CSS pivot (`37.5% 66.7%`) is
        the neck. Widen the box and you must move the pivot with it. (`transform-box:
        view-box` with px origins does *not* use the farmer's own units:
        it swung the head off the neck.)
      - The farm redraws on `teacherpal:farmer` / `teacherpal:profile`, and
        the pop-out and mini window on the session's `storage` event.

      He stands by the pen's front right corner (`v.home`). Poses come from
      `data-pose`, one arm set per pose (`.ff-a-<pose>`):
      - `think`: the idle pose. Hand on chin, head tilted, a slow sway, a
        tapping finger, and a "?" thought bubble.
      - `walk`: striding legs, arms swinging (`ff-swing`) and his head
        nodding in step (`ff-nod`); with `data-pace="run"`
        (when his route is long for the time he has) a quicker jog, leaning
        in.
      - `lean`: bent toward a turkey, still with the bubble.
      - `nope`: a head shake and a wagging finger.
      - `point`: his arm out at the winner, a grin, a "!".
      - `lift`: both arms up, holding the turkey over his hat.
      - `toss`: a heave forward, both arms out (`.ff-a-toss`), a grin.
      - `cheer`: the lift arms, up in a little bounce, at the reveal
        (and after the pick).
    - **A pick** (`DURATION_MS` 3300 + `SETTLE_MS` 2400 = 5.7s; the `T`
      timeline at the top of the file). `makePlan()` picks the turkeys he
      inspects **on his way**: ones along the line from him to the winner
      (else the winner's neighbours), chosen by a **seeded random of the
      descriptor** (`winnerId:startedAt`), two of them, or one when the way
      is over 420 units. A wide pop-out can inspect different ones; the
      winner is always the same:
        - 0.15–2.3s: he walks from where he is to each decoy and stands a
          step behind it, so it stays in view (walk time is shared out by
          distance). At each decoy (`DWELL` 500ms) he leans in, then shakes
          his head. The decoy ducks and shivers (`.inspected`), then hops
          with relief, eyes closed happy (`.relief`).
        - Turkeys within `SCARE_R` of him duck and shiver, and shuffle away
          and a little back, behind the others (`.scared`). That number
          also drives the clucking.
        - One turkey tiptoes off toward the side of the pen (`.sneak`) and
          wanders back afterwards.
        - 2.3s: he stops beside the winner and **points**. Its neighbours
          edge away so it stands clear. At 2.34s it **freezes mid-gobble**
          (`.caught`): beak open, eyes huge with tiny pupils, raised brows,
          tail fanned, puffed up, a "!" and three loose feathers, with a
          warm glow.
        - **Down the line** (the `T` timeline; it can't drag, it runs
          several times a period):
            - 2.58–2.76s: he **hoists** the turkey over his head (`lift`
              pose, `HELD_GROW` 1.6×) and turns to the hopper.
            - 2.8–3.28s: he **lobs** it (`toss` pose, `.tossed`: a gleeful
              somersault) up over the fence and into the hopper
              (`hopperPoint()`: it rises early and shrinks as it nears the
              top, so it stays on screen). It drops in (`intoHopper()`, the
              hopper gulps, a thud and a rumble): from here a **package**
              (`.fy-pack`, `PACK` in farmyard.js) on the line is it, and
              the pen turkey hides (phase `away`). **At the same moment
              the name** rises large over the middle of the farm on a
              cream-on-cocoa plate (`reveal()` → `.fy-name`, `placeName()`,
              sized in scene units from the longest word) with **autumn
              leaves** bursting round it and a big gobble, and he cheers.
              It stays up through the rest of the line.
            - 3.28–3.72s: the oven cooks (`.cooking`: the window glows, the
              coil heats, the dial spins, the lamp lights, the oven
              rattles). The package is hidden (`.inside`).
            - 3.72s: out of the hatch on the oven's right with a ding, a
              hiss, a puff and steam (`.out-open`, `.puff`, `.emerge`,
              `.steaming`): a golden roast turkey on the belt.
            - The belt then moves it **one station at a time** (`ROUTE`, an
              eased move per stop, as a distance along the belt; `routeD()`
              then `beltAt()`, which tilts it round the pulleys): right
              along the top, round the right-hand pulley, left along the
              middle run.
            - 4.12s under the packer: 4.14s the **stamp** comes down
              (`.stamp`), and at 4.21s it's on a white foam tray under
              clear film (`.packed`, `.squash`).
            - 4.48s at the labeller: 4.51s the arm **slaps** the label on
              (`.slap`, `.labelled`, `.slapped`): a small label at the
              bottom of the package with the student's name printed on it
              (`.pk-name`, sized to the label) and a click.
            - Round the left-hand pulley and right along the bottom run;
              at 5.0s off the end in an arc down onto its slot on the shelf
              (`shelfTarget()`), landing at 5.38s (`shelve()`) with a
              bounce (`.landed`) and a plunk.
          The machines' moments are classes on the front layer, the
          package's look classes on it, both from `lineTick()` every
          frame; the events fire once each through `once()` (`v.done`).
          The picked turkey's own part is `heldStep()` (`mode: 'held'`,
          phases `caught`, `held`, `tossed`, `away`, `shelved`).
        - **The belt runs all the time**: its slats are a dashed path along
          the S whose offset `beltStep()` sets, and the pulleys' spokes
          turn with it. Between picks it creeps 10 units every 0.9s (a
          gentle mechanical rhythm); during one it moves exactly with the
          package.

      The name stays up until the next pick. With No repeats off the
      winner waits on the shelf until then, and as the next pick starts its
      package bursts and it hops back into the pen; he walks on from where
      he stands.
    - **Draw order moves only what's out of place** (`paint()`:
      `insertBefore` per misplaced node). It used to re-append every actor
      whenever the depth order changed, and re-appending a node restarts its
      CSS animations, so a caught turkey's "!" kept popping back to scale 0
      as the flock wandered. The pen's front fence is a fixed actor in the
      same sort (`v.fixed`, at depth `PEN.front`); a held or thrown turkey
      sorts in front of everything.
    - **The line** (`COL_BACK` / `COL_FRONT` in farmyard.js, column
      units): a dark wall panel; the belt is one path (`BELT_D`, from
      `BELT`: run A under the oven, the right-hand pulley, run B, the
      left-hand pulley, run C; `SEG` holds where each stretch ends, `ST`
      the stations as distances); pulleys with spokes, rails under each
      run. In front: the funnel hopper with a pipe into the oven's left
      side; a squat cream oven with a window, coil, knobs, a lamp, a timer
      dial, a chimney's smoke and a flap hatch on its right; the yellow
      PACK press with a roll of film on top (over run B); the cranberry
      labeller with its roll of labels and an arm (further along B). Layer
      order: back, the shelf, the package (`.fy-line-items`), front.
    - **The package** (`PACK`, origin at the bottom of its tray, ~58 × 48;
      `PK_B` 0.52 on the belt): **the roast turkey is the main thing you
      see** (`.pk-roast`: a golden body, a breast highlight, two
      drumsticks with white bones and paper frills, gloss). `.packed` adds
      the white foam tray and the clear film over it, with a shine and a
      few drops of moisture; `.labelled` adds the small label at the bottom
      (a coloured band and the name). Steam while it's fresh.
    - **The shelf** (`.fy-shelf`, at the bottom of the column, column
      units, `SH`): a wooden grocery shelf under a green "FRESH TURKEYS"
      sign. **It is where the round
      collects**:
      - One slot per student in the round (`total`; 6 without No repeats),
        **filled from the top shelf down, left to right**, empty ones
        dashed, so the round's progress reads at a glance. `shelfGeom()`
        picks the rows and columns that give the biggest package (28 →
        4 shelves of 7). **No rotation**: every label faces front, the
        names readable along the whole shelf.
      - The newest lands with a bounce (`.landed`).
      - **The count** is on its base ("7 / 28", `.fs-count`, with No
        repeats on, page and full screen window); "N left" stays top left.
      - **Full** (`.full`): a red **SOLD OUT** sign drops on two short
        chains onto the shelf's sign and swings. When the **last slot fills**
        (`celebrate()`, `.party` for `PARTY_MS` 2.8s) every package hops,
        the sign flashes, autumn leaves burst out of the shelf
        (`.fy-burst-shelf`) and a bell fanfare plays. It fires only on the
        change to full (`v.wasFull === false`), never on a page load that
        finds the shelf already full.
      - **Let them out** (`.fy-pour`, top left under the count, page
        only, primary once full; Reset in the pick-list bar does the
        same): `pour()` dispatches the cancelable
        `teacherpal:wheel-reset-request`, then `teacherpal:wheel-reset`;
        wheel.js empties the round and `setPicked()` **bursts every
        package** (`.burst`: the film pops, feathers fly, the tray drops,
        staggered ≤ 70ms) and each turkey hops out of its package back to
        its spot in the pen (`tumbleOut()` from `packScenePos()`,
        `.tumbling`; `.waiting` hides one until its turn). Someone who isn't in the pen
        yet starts from their package too (`v.incoming`). `busy()` blocks a
        pick while it runs. `HOLDS_ROUND` is true, so a finished round
        waits for it.
      - **Don't name a new class `fy-roll`**: that's the hay rolls.
    - **Counts**: "N left" (or "N in the yard" without No repeats) in the
      top-left corner.
    - **Sound** (main window only, respects mute): clucks (a squawky square
      through a bandpass), more often and higher the more turkeys are
      nervous; footsteps while he walks; a "dun, dun, DUNNN" sting when he
      points; a whoosh and two squawks for the toss; a soft thud into the
      hopper (with a big warbling gobble-obble-obble as the name comes up);
      a clack-clack each time the belt moves on; a low rumble in the oven; a
      ding and a hiss of steam coming out; a heavy stamp with a metal ring
      at the packer; a crisp click at the labeller; a plunk onto the
      shelf; pops and clucks as packages burst; a springy "boing" as a
      turkey hops back out; and a bell fanfare when the shelf fills.
    - The full screen window shows the scene filling the window with the
      same shelf and count as the page (the round comes in the broadcast),
      but no Let them out; the mini window shows the compact view instead. Under reduced motion every CSS
      loop, the gulp, stamp and slap and the bursts stop (`.farm * {
      animation: none }`) and the belt doesn't creep between picks. The walk, the lift, the toss, the package's trip
      down the line and onto the shelf and the hops home still run (JS),
      and the poses and the package's look still change: they are the
      pick. SOLD OUT just appears (the app-wide `transition: none`).
    - **`transform-box: fill-box` only on the parts that move** (listed in
      the CSS). On `*` it also moves the SVG `transform` attributes inside
      (tail feathers), which knocked them out of place.
  **winter skin — Santa's sleigh on a snowy hilltop instead of the wheel**
  (`workshop.js`, the "Name Wheel — winter skin: SANTA'S SLEIGH ON A SNOWY
  HILLTOP" block in `style.css`; the file, `window.Workshop` and the
  `.workshop` / `.for-shop` names are kept from the workshop it replaced).
  CSS hides the wheel SVG, the hub button and the mascot, and shows
  `.workshop`, which **is** the Spin button (click, Space, Enter). The page
  layout is the thanksgiving one: the scene fills the width, with one row of
  controls under it (those rules are
  `:root:is([data-theme="thanksgiving"], [data-theme="winter"])`). Words that
  differ come in `.for-shop` spans ("Edit who's in", "Who's in the pile").
    - **The scene** (`geo(W)`, redrawn when the width changes): 400 units
      tall, `W = 400 × box aspect` (620–1500). **All still**: a night sky
      (gradient), seeded stars, a moon with a soft glow, far and near snowy
      hills with a few pines, the snow of the hilltop with sparkles
      (`bgMarkup()`). Nothing moves at rest; Santa and the presents move
      only during a pick, a reflow or the dump back, from JS (no CSS
      animations on them).
    - **The pile** (`pileSlots(G, N, left)`, `renderPile()`) fills the left
      and centre: one wrapped present per student (`giftLook(id)`: size,
      paper `p0…p5`, ribbon `r0…r3` with `CLASH`, pattern), each with **a
      gift tag on its front carrying the name** (the wheel's label, cut
      past 9 letters, full name in a `<title>`). It is a heap: rows that
      lose one present a row (or every other row, whichever gives bigger
      presents), staggered, neighbours overlapping a little, each tilted a
      few degrees (seeded). The slots are sized for **the whole round**
      (`roundSize()`: on the wheel + picked + in the sleigh), filled bottom
      row first, centre out, so the heap shrinks from the top as the class
      is called and a pick never resizes it. A present keeps its slot; when
      one leaves, the highest present falls into the gap (springs, in
      `stepPile()`). While someone is absent the pile leaves the notice's
      strip free on the left.
    - **The sleigh** (`rideMarkup()`, its own 300-unit drawing scaled by
      `v.R.s`, ~42% of the width, bottom right): red with gold trim and
      runners, two reindeer hitched in front (harness, collars with
      bells), **reins** from Santa's right glove to both collars (redrawn
      every frame in `santaStep()`), the **big open sack** behind the load,
      and the count plate on its side (`.ws-count`: "7 / 28", or "N names"
      without No repeats).
    - **Santa** (`SANTA`, front view, `SA`) sits in the sleigh between its
      back and front panels: a red coat with fur, a belt, beard, hat. He is
      posed from JS every frame (`santaStep()`): `.sa-lean` turns about
      his hips, each arm turns about its shoulder and stretches
      (`setArmLen()`), the head tilts; `gloveRide()` / `armSolve()`
      convert between an arm pose and a point. `.grin` swaps the mouth.
    - **The load** (`renderLoad()`, `loadGeom()` / `loadSlot()`, ride
      units): everyone picked this round, stacked in rows on the sleigh's
      bed in front of the sack, **tags readable**; the newest bounces in
      (`.new`). The sack grows with the round (scale 0.82 → 1.24).
    - **A pick** (`DURATION_MS` 3300 to the name + `SETTLE_MS` 1800; the `T`
      timeline at the top of the file). `makePlan()` takes a seeded random
      of `winnerId:startedAt`, so the full screen window plays the same pick:
      - 0.15s: Santa leans out of the sleigh over the pile.
      - 0.6s: he **lifts one present** (one of the four nearest him), has a
        look, and puts it back.
      - 1.3s: he **shoves another aside**, and it slides back.
      - 1.8s: he digs in; the presents round his hand jostle and the
        winner wobbles in its slot.
      - 2.25s: the winner **pops out of the pile** into his hand (the pile
        settles into the gap).
      - 2.65s: he sits up and **holds it high**, grinning.
      - 3.3s: **the name comes up large** over the pile (`.ws-name`, frost
        on a night plate, snow and gold stars), with a "ho ho ho" and
        sleigh bells. It stays up until the next pick.
      - 4.35s: he **tosses it over his shoulder**; it spins into its place
        on the load (4.95s, `landLoad()`), the sack gulps (`.gulp`), a
        puff of snow, bells.
    - **The round** (No repeats on): the pile shrinks, the load grows,
      "n / N" on the sleigh. **When everyone's been picked** (`.full`) the
      reindeer **take off** with the loaded sleigh (`.leaving`,
      `ws-takeoff`: up and away to the top right, a snow and star burst,
      bells and a fanfare). It stays gone while full. That happens only on
      the change to full (`celebrate()`; a page load that finds the round
      done shows the end state without the flight). With No repeats off,
      the present lands in the sleigh, then hops back onto the pile 1.4s
      after the pick.
    - **Let them out** (`.ws-pour`, top right, page only, primary once
      full; Reset does the same): it sends the cancelable
      `teacherpal:wheel-reset-request`, then `teacherpal:wheel-reset`. The
      sleigh comes back (`.returning`) and the load **tumbles out of it back
      into a fresh pile**, each present flying from its spot in the sleigh
      to its slot (`v.loadPos`, staggered 45ms; after the sleigh is back
      when it had flown off). `busy()` blocks a pick meanwhile.
    - **Absent students** (`setAbsent()`; wheel.js's `missingList()` gives
      `{ id, first, full }`): a small paper notice on a wooden board, staked
      in the snow at the left, "NOT HERE / today", with their first names
      (up to 8, then "+N more"; names by `textContent`, full names in its
      `<title>`). It shows only while someone is absent. Absent only, never
      sitting out; kept current by `refreshAbsent()`, and the pop-out gets
      it in the broadcast.
    - **Sound** (main window only, respects mute): paper rustles and taps
      while he rummages, a whoosh as the present pops out and as he tosses
      it, a "ho ho ho" (three low hums) and sleigh bells with a chime at the
      name, a plop and bells into the sleigh, a fanfare at takeoff, and a
      run of thumps as the load tumbles back.
    - The full screen window shows the same scene, pile, load and count
      (the round comes in the broadcast) but no Let them out. The mini
      window shows the compact view.
    - Colours are `--ws-*` tokens in the winter block (sky, moon, hills,
      snow, pines, papers, ribbons, tags, Santa, sleigh, sack, reins,
      reindeer, notice, plate; `--ws-star` / `--ws-smoke` are also the snow
      globe's). Under reduced motion every CSS animation in the scene stops
      (`.workshop * { animation: none }`); Santa and the presents still
      move (JS): they are the pick. Nothing here is ambient, so Reduce
      effects has nothing to drop.
  **The winter picker is a choice** (`#wheel-wpick`, a select at the start
  of the Options group, shown only in winter: Santa's sleigh / Sled race).
  It is saved per teacher (`setMyWinterPicker()`, `profiles.winter_picker`,
  see shared.js) and applied as `<html data-wpick="race">`; the two skins'
  `isOn()` read it, and CSS shows `.workshop` / `.for-shop` or `.sled` /
  `.for-sled` (`:root[data-theme="winter"]:not([data-wpick="race"])` vs
  `[data-wpick="race"]`). Switching is instant (`rebuildPool`, a
  broadcast); it is disabled mid-pick. The pop-out gets `wpick` in the
  broadcast and switches with the page. Both obey every picker rule: the
  winner is drawn first by wheel.js, absent and sitting-out students aren't
  in it, pick lists, Edit who's in, sound, the full screen and mini
  windows.
  **The race's settings** (`#wheel-rlen`, `#wheel-rpicks`, after
  `#wheel-wpick`, shown only in race mode; `sledRace()` /
  `setMySledRace()`, `profiles.sled_race`; disabled mid-pick): the
  length and how many places. **Several winners** (`skin.MULTI`):
  `startSpin()` draws the first with `randInt` as always, then each
  further place the same way from whoever is left, and puts them in the
  descriptor as `winners` (place order; `winnerId` = the first) with
  `long`; `skin.timing(spin)` sets its duration and settle.
  `finishSpin()` keeps them in `winnerIds` and records **every place**
  on the pick list (in order, a millisecond apart); the result panel and
  its live region read "1. Ava, 2. Liam, …". The other skins ignore all
  of it (one winner, their own timing). With the race in the window bar,
  the bar's groups pad less and the pick-list line is capped shorter, so
  it stays one row at 1366px; under 1300px the groups wrap.
  **winter skin, the other picker — a SLED RACE** (`sled.js`, the "Name
  Wheel — winter skin, the other picker: a SLED RACE" block in
  `style.css`, `--sr-*` tokens in the winter block). The page layout is
  the sleigh's. `.sled` **is** the Spin button (click, Space, Enter).
    - **The scene** (`geo(W)`, redrawn when the width changes): 400 units
      tall, `W = 400 × box aspect` (620–1500). The course runs from the
      start line `G` (0.58 W) to the finish `L` (G + 800 + W), downhill
      to the right: a flat top, a drop in, a slope that varies, five
      kickers (a crest to catch air off and a dip after it, `crests`), and a
      flat run-out. Seen from the side and a little above: the track is a
      band `DEPTH` (116) deep (wide, so the lanes are well apart), its front edge `SKEW` (30) to the left; a
      sledder at course x and depth d (0 back, 1 front) stands at
      `onTrack(g, x, d)`.
    - **Layers**, each its own SVG moved by a CSS `translate3d` (the
      camera), so nothing repaints when the view moves: the sky (gradient,
      low sun, clouds, two ranges of mountains; still), the far ridge and
      its forest (0.3 of the camera), the hill (the slope behind the track
      with rows of snowy pines, densest at the back; the track with worn
      grooves and shaded dips; the START banner, a pennant string and the
      gate's bar; the checkered FINISH line, flags and banner; snowmen
      along the back edge and a crowd at the finish), the sledders, the
      front layer (a rope fence, pines and snowmen below the track; the
      landing puffs), and the foreground (drifts, big pines, flags; 1.4 of
      the camera). Pines and snowmen are `<symbol>`s used with `<use>`.
    - **The sledders** (`makeRider()`): one per name in `displayList`,
      each three small elements, **each its own compositor layer** (a
      shadow, the drawing: an SVG in a `.sr-rw` div with the snow spray,
      and the name plate, in three `.sr-box` containers). Position, the
      slope's angle and the landing squash are CSS transforms on them.
      **Don't put them back in one big SVG**: that layer re-rasterised half
      the screen every frame (measured 3× the raster time). Sizes are in
      em, one rider unit = `v.B` px (`sizeRiders()`). Inside the drawing
      only pose changes repaint, and the lean and scarf flutter update at
      most ~15 times a second. The looks come from a hash of the id
      (`lookOf()`): a toboggan, runner sled, saucer or inner tube, coat,
      trousers, hat (beanie, bobble, trapper, helmet), scarf, skin, mittens
      and sled colours (`--sr-*` tokens, set as `--coat`, `--hat`, … on
      the elements), goggles, and a style (leaning forward or gripping the
      sides). **At the top the name is on a plate on the sled's side**
      (`.sr-plate`, HTML: ink on cream, the wheel's label cut past 9
      letters, the full name in its `title`). **While they race it is a
      name badge above the sled** (`.sr-plate.float`, from `paint()` for
      riders in `race` / `tolodge`): white on dark with a light rim,
      **upright and one size for everyone** (`--lf`, 3% of the scene's
      height, 12–30px, whatever the sled's tilt, depth or the class size),
      on a thin stem down to the sled. `layoutLabels()` lays them out
      every frame, lowest first: a badge that would overlap one already
      placed goes up above it (the stem stretches), eased so they don't
      jump. The leaders' (long race) and the finishers' place is a number
      in the badge (`data-rk`, gold / silver / bronze / ice,
      `paintBadges()`); a finisher's badge turns gold (1st) or ice. The arm poses
      (`data-arms`: rest, scarf, grip, lean, out, up, flail) and faces
      (`data-face`) are CSS.
    - **At the top** (`assignHomes()`): staggered rows behind the start
      line, as big as fit (`v.gs`). Waiting, they jostle, bounce and now
      and then fix their scarves (from JS; still under reduced motion or
      Reduce effects).
    - **Timing** (`SHORT` / `LONG`, `times(s)` → `v.tm`): the short race's
      winner crosses at 5.4s, the long one's at 19s (slow enough to follow
      one sled; the short pace is `tau^1.3`, a soft finish); each further
      place crosses a `beat` later (650 / 700ms, `tm.cross[k]`); with several
      places the results come up 950ms after the last, then the lodge and
      the climb back. `timing(s)` gives wheel.js `duration` (the last
      crossing) and `settle`. Deterministic like everything else here.
    - **A pick, the short race**: a whistle, the gate swings up, they launch. Everything is
      worked out from the descriptor's timestamps and a seeded random of
      `winnerId:startedAt` (`makePlan()`), so the full screen window runs
      the same race: the winner reaches the line at `tm.fin` exactly
      (`xRace()`); the others finish behind by a gap each, weave and
      overtake on the way (gently), keep a share of their starting place
      until late, and **hold lanes**: neighbours in the finishing order get
      lanes well apart (3–7 lanes across the track, `p.lane`), so sleds
      near each other on the course are spread down it; the field is
      spaced 30–120 units apart at the line, and bump off each other where the plan
      found two close together (a star and a bonk). The places' gaps at
      the line are their beat times the speed there (`vLine()`), so they
      cross a beat apart; everyone else finishes behind the last place. Over each kicker they
      catch air in proportion to their speed and land with a squash, a
      puff and a thump; snow sprays behind the leaders only (`.sr-spray`, a
      CSS loop switched by `.spray`; no speed lines).
      **The camera** follows the front of the pack (the mean of the first
      four, so a change of leader doesn't jerk it) on a damped spring with
      its speed capped, never letting the leader leave the view, and
      settles on the finish (the trees, the ridge and the foreground scroll
      past at their depths).
      **Quiet while they race** (`.sled.quiet`, from the go to the
      results): a pale veil (`.sr-veil`, `--sr-veil`) over the sky and far
      hills, the foreground and the tunnel's front pines faded, half the
      spray, fewer bumps.
      **The leaderboard** (`.sr-lb`, `buildBoard()` / `placeBoard()` /
      `boardStep()`, shown with `.quiet`): a dark strip down the left
      under "N left", every racer's name in running order, the numbers
      fixed and the names sliding between them (one column, two past 14;
      rows sized to the scene's height). Re-sorted every 450ms by course
      position (finishers by finishing order, with a tick), two within 22
      units keeping their order so it doesn't flicker; a name that changes
      column jumps rather than sliding across the others. It is how a
      student who loses their sled in the pack still follows the race.
      At the line: the winner gets a gold glow, throws their arms up, and
      the name comes up large (`.sr-name`) with snow and confetti and a
      cheer; two who cross just behind wipe out (off the sled, tumbling,
      dizzy stars, the sled spinning on). Everyone coasts to a stop short of
      the lodge.
    - **The long race** (`geo(W, true)`, `COURSE` in race fractions;
      `g.long`): the course is `G + 5000 + 1.3 W` long. The track's depth,
      skew and bend are per-x arrays (`depAt` / `skwAt` / `bendAt`,
      used by `onTrack()` / `edge()`), so the band **widens and swings
      round two bends** (banked snow walls and red chevron boards,
      `longHill()`), **dips through a valley**, rises to a **big jump**
      (a crest flagged and boarded JUMP; air up to 300 units), runs through
      a **tunnel of snow-laden pines** (big pines packed along both edges
      and the track in their shade, `tunnelFront()`), then the FINAL
      STRETCH banner and a straight to the finish. **Pace** (`g.prog`,
      `uAt()`): steady, slower round the bends, a surge out of the
      valley, and ×1.6 on the final straight (×1.4). Riders lean into the bends
      (`7 × bendAt`) and drift outward on them.
      **Lead changes** (`planLong()`): at eight stages (`KN`) one of a
      few contenders (the first three places and some others) leads by
      110–150 units, a different one each time; the winner leads once,
      mid-race, and never going into the final straight, so it isn't
      obvious until the end; the rest of the field drifts back and forth
      behind (`formAt()`). Places close in from 0.8 of the race.
      **Two of the field tumble mid-race** (`p.mw`: off the sled head over
      heels, a bonk, a dizzy moment, back on, winning back some of what
      they lost; `xRace()`). **Places on the badges**: the current top three's name
      badges carry gold / silver / bronze numbers (with hysteresis so they
      don't flicker). The runners hiss again for the final sprint.
    - **Camera shots, the long race only** (`planShots()`, `shotCam()`,
      `setShot()`; the short race is one steady shot). Planned with the
      race from its timeline, so the full screen window cuts with the page
      (measured: within one 40ms sample). **Cuts are instant** (no swoop,
      spin or fade) and every shot is held at least `MIN_HOLD` (2.4s).
      The low shot runs from 0.8s before the big jump to the end of the last
      bend, the head-on shot from there through the line. The time before
      the low shot is shared out evenly between the other four, in this
      order:
      - `wide`: the gate in the middle, zoomed out to 0.6, still.
      - `side`: the usual camera. On a cut back to it, it lands on its
        mark.
      - `behind`: over the leader's shoulder (perspective, below).
      - `tight`: the two to watch (`pickBattle()`: the closest pair near
        the front over the shot, a swap of places in their favour),
        zoomed 1.3–1.75 to keep both in. Their badges get an ice ring and
        are a size up (`.duel`).
      - `low`: down in the snow just past the crest, zoom 1.3, a lip of
        snow along the bottom (`.sr-bank`). The sleds fly up through the
        frame; once the pack is past the middle it follows them on, still
        low.
      - `head`: head-on (perspective). It backs down the course ahead of
        the leader, then holds just past where they stop. It ends 0.9s
        after the last place crosses (before the results), then cuts back
        to the side view of the finish.

      **Zoom** draws the world layers at the shot's scale
      (`setZoom()` → `sizeLayers()`, `v.k` = `v.K` × zoom; a CSS scale
      would blur them). They sit in one `.sr-world` wrapper. The sky,
      the far range, the lodge and the screen-space parts (`toPx()`: the
      name, the results) stay on `v.K`. The lodge and the foreground hide
      in every shot but `side`.

      **The perspective shots** (`behind` / `head`) can't come from the
      side scene, so they're their own simple 3D view on a canvas
      (`.sr-cine`, `drawCine()`):
      - The course ahead in 20-unit strips, with its real bends (a
        sideways drift), crests and width. The strips are measured against
        the slope under the camera, so the hill doesn't tip the view.
      - Seeded pines, dense in the tunnel, and the FINISH and FINAL
        STRETCH banners (each fades out before the camera passes under
        it). Checks across the track at the line.
      - The sledders from behind or from the front in their own `--sr-*`
        colours (`cineRider()`): sled, coat, arms by pose, scarf, face,
        hat, the place glow.
      - The cameras are set high (`CINE`), so a sled further down the
        course is higher on the picture and the pack spreads up it.

      **Badges stay on in every shot**: the race's HTML badges, laid out by
      `layoutLabels()` as always. In the perspective shots they are
      anchored on the drawn sleds (`r.cv`) and sized by distance (0.85×
      far off, 1.15× / 1.3× close, with hysteresis). In the close 2D shots
      they're a size up (`lfK`). A cut drops their easing so they land at
      once. **The leaderboard stays up through every cut.**
    - **Several places** (`v.places`): each crosses on its own beat
      (`crossLine(v, r, k)`): the name comes up with its place over it
      ("2ND", `.sr-place`), a smaller burst and a bell a step lower
      (`ding(k)`); the winner keeps the gold glow and plate, the others a
      softer one (`.placed`, `--sr-plate-place`) and a numbered badge.
      950ms after the last, **the results panel** (`.sr-results`,
      `showResults()` / `placeResults()`) replaces the banner: every
      place numbered (gold, silver, bronze, then ice), sized so all six
      rows fit the scene's height and the longest name fits left of the
      lodge (measured at 1366×768: ~50px names for six); names by
      `textContent`. It stays up until the next pick. Every place goes
      into the lodge, one after another (`v.entering`, a Set).
    - **The lodge** (fixed at the right of the view, an A-frame of logs with
      warm windows, fairy lights, a wreath, smoke, a "LODGE" board and a
      count sign "7 / 28"): with No repeats on, the winner hops over to its
      door and goes in; **everyone picked this round sits in its windows
      with cocoa** (`renderLodge()`: the biggest guests that fit the whole
      round, in overlapping rows, the big windows first). Then the view
      sweeps back up the hill (`tm.back`) and everyone else is at the top
      again. When the last one goes in (`celebrate()`, only on the change
      to full) the windows and lights flash, a burst and a chime.
      **Let them out** (`.sr-pour`, top right, page only, primary once
      full; Reset does the same) sends the cancelable
      `teacherpal:wheel-reset-request`, then `teacherpal:wheel-reset`;
      they come out of the door one after another and hop back to the top.
      With No repeats off the winner stays on the hill (no lodge count).
    - Counts: "N left" (or "N on the hill") top left; the lodge sign.
    - **Sound** (main window only, respects mute): a referee's whistle,
      runners hissing, thumps on landing, bonks, a wipeout, a cheer with a
      bell, the lodge door's jingle, a chime when it's full, a whoosh for
      Let them out.
    - Under reduced motion every CSS animation in the scene stops and the
      spray hides; the race itself (JS) still runs: it is the pick. Reduce
      effects keeps them still at the top and halves the bursts and the
      spray.
    - **Performance**: in headless Edge with the GPU allowed, a 30-student
      race at 1080p ran at ~42 fps (the farm's pick: ~29); the long race's
      shots: wide ~42, side ~33, behind ~35, tight ~32, low ~29, head-on
      ~26 (the canvas is capped at 1600px wide; far strips are drawn two or
      four at a time). Before the shots, the long race
      at ~35 fps (its layers are wider, so more tiles paint as the camera
      moves; splitting the hill layer into chunks would be the fix).
  **pink skin — a bubble tea cup instead of the wheel** (`boba.js`, the
  "Name Wheel — pink skin: a BUBBLE TEA cup" block in `style.css`). CSS
  hides the wheel SVG, the hub button and the wheel's bunny, and shows
  `.boba`.
    - **The cup** (one 400×400 box, units in `boba.js`): a clear tapered
      cup (rim y 150, x 84–316; bottom y 386) of **warm tan milk tea** (#C89F7B; the
      cup, lid, straw and face stay pink pink, and the tan against pink
      reads far better than pink on pink) under a cream foam line, a seeded scatter of condensation dots and drips. Shading
      is flat-cute, never glossy 3D: a three-stop tea (`#bt-tea-grad`:
      `--bt-tea` #D6B190 → `--bt-tea-mid` #C89F7B → `--bt-tea-deep`
      #A87A55, the dark layer low where it meets the boba), three soft
      cream ribbons through the middle (`.bt-milk`, `--bt-milk`, clipped
      to the tea: milk that hasn't mixed in), a faint band where
      the tea meets the plastic (`.bt-tea-edge`, a wide stroke clipped to
      the tea, + `.bt-meniscus`), a soft shine and a bright `.bt-rim-light`
      line down the left wall (fainter on the right), and a soft radial
      contact shadow under its feet (`.bt-contact` + `.bt-contact-core`).
      The lid reads as its own piece: tinted dome and band with their own
      `--bt-lid-line` outline and white highlights, casting
      `.bt-lid-shadow` on the cup. Outlines are thick soft plum (cup 4.2,
      lid 3.4) because the cup is a mascot. Everything is drawn `DY` (−30) higher
      than its numbers (one `translate` on both SVG layers, added to the
      pearls' y) and `.boba` sits at `inset: 3%`, which centres the cup +
      straw + "N left" in the card with even margins. "N left" is small,
      flat, muted Comfortaa under the cup (never on the drink). The straw is soft pink and narrow (24 units,
      `--bt-straw*`), from (236, 370) in the tea to (271, 48), drawn twice:
      a dim inside behind the pearls (`.bt-straw-in`) and a translucent
      wall in front (`.bt-straw`, plus a shine and a top rim), so a pearl
      going up it shows through. Layers: `.bt-back` → `.bt-pearls` (HTML)
      → `.bt-front` → the cup button, burst, counter.
      **The whole cup is the button**: `.bt-handle` (`#boba-straw`, the id
      is historical) is an invisible hit area from the straw's top to the
      feet, arms included (left 18%, top 3%, 64% × 90% of the box; "N left"
      stays outside), `cursor: pointer`. It is transparent in **every**
      state (`:is(:hover, :active, :focus, :disabled)`), because the app's
      button hover fill, 0.97 press and 45% disabled opacity would paint a
      box over the cup. Hover, at rest only (`data-mood="idle"`, not
      disabled): the cup lifts with `transform: translateY(-1.8%)` on
      `.boba` itself (never top / margin / padding; `transform` composes
      with the bob / hop / shake animations, which own `translate` /
      `rotate` / `scale`), and `.bt-handle` counter-moves `translate: 0
      2%` on the same curve so the click area stays put (otherwise a
      pointer near the cup's bottom edge falls off it and the lift
      flickers on and off). The cheeks
      blush and the right eye winks (`.bf-eye.r` swaps for the
      `.bf-wink` arc; keyboard focus winks too). Space still picks. There
      is no hint line ("Click the cup or press Space" exists in the HTML
      and is hidden in pink; hover says it). **No name badge on
      the cup** (a white pill over the straw read as clip art): the name is
      on the pearl, then in the spotlight.
    - **Layout** (pink only; default and halloween keep their two columns):
      **one row across the width, three columns** — the controls card ·
      the name over the cup · the jar. `.wheel-layout` is
      `minmax(--side-w, 1fr) auto minmax(--side-w, 1fr)` (`--side-w` =
      `clamp(13rem, 19vw, 20rem)`) with areas `". result ." / "controls
      stage tray"`, and `.wheel-side` is `display: contents` so its result
      and controls land in the grid (the HTML is shared). The side cards
      hug the cup (`justify-self: end` / `start`), so the spare width goes
      to the outer edges and the three read as one group; the jar's
      column stays reserved when it's hidden, so the cup never moves.
      **The cup takes every pixel of height**: the wrap is `height: 100%`
      of the stage row (capped at `100vw − 2 × --side-w − 7rem` wide), and
      `main.wheel-page` pads only `--space-2` top and bottom. Measured at
      1366×768: straw tip to "N left" 583px = 76vh. The pearl's hop and the
      26cqi burst above the straw still stay inside `main.page`.
      **The name sits on the cup**: the result strip is `align-self: end`
      with a small negative bottom margin (into the box's empty top) and
      reserves `clamp(3rem, 8.5vh, 4.6rem)` so nothing moves when it fills;
      before a pick it is empty (no placeholder), then big Comfortaa
      between two small hearts (`::before` / `::after`, hidden while
      `:empty`), dead centre (a `1fr auto 1fr` grid), with Put back / Take
      off to its right.
      **Controls** are a vertical card (`--card`, the standard card recipe):
      the four control groups stacked under their labels, a hairline
      between each — Class [period select] / [Edit who's in], List [List ▾]
      / [Who's picked][Reset] / status, then the Options and View icon
      trays. The hint line is
      hidden (hovering the cup says it).
      **Under 900px** it's one column — name, cup (a `min(100%, 34rem)`
      square), jar, controls — with `flex: none` on the layout so it
      grows and `main.page` scrolls; that media query sits *after* the
      card rules so it wins. In full screen the name strip stays
      (overriding the shared `.no-present` with a higher-specificity
      `!important`), the controls and the jar hide. (Tried before: a big
      result panel beside a carded cup, which left half the screen empty,
      then a single centred column with a row of controls under it, which
      was a thin strip with empty sides and a gap above the cup.) The
      pop-out is unchanged.
    - **The jar** (`.bt-jar`, built by `build()` into `.wheel-page
      .wheel-layout` as grid area `tray`, so page only; hidden in full
      screen and with No repeats off): **a second cup** that catches
      everyone picked this round, so the two cups show the round's
      progress at a glance — one empties as the other fills.
      - **Drawing**: `JAR_MARKUP`, the same classes as the cup (outline,
        shine, rim light, arms, feet, `.bt-pearl`s with names) minus the
        lid, straw, tea and condensation: an open top (`.bt-jar-mouth` +
        `.bt-jar-lip`) and its own face, centred and raised 36 units
        (`translate(0 -36)`) so a full round's pile stays under it. It
        stands in its whole column (`min(100%, 24rem)` square,
        `align-self: end` on the cup's floor); its count ("7 of 28
        picked", `.bt-jar-count`) sits under it like "N left".
      - **Pearls** use the cup's physics in the same box units (gravity,
        soft collisions, tapered walls, floor; no walls above the rim so a
        pearl can fall in). Their size comes from the round's head count
        (`jarR(total)`, half of `JAR_AREA`), so a full round fills it to
        just under the face.
      - **Moods** (`data-fill` on `.bt-jar-cup`, from `paintJar()`):
        `sleepy` (empty: eyes shut, z's drifting up, a slow breath) →
        `content` (open eyes, blinking) → `happy` (half full: a big open
        smile, rosier) → `full` (^ ^, arms half up). When the last pearl
        lands, `celebrate()`: `data-mood="party"` for 2.6s (four hops,
        waving arms), a burst of hearts, a little arpeggio. It fires only
        on the change to full (`wasFull === false` and `ready`), never on
        a page load that finds the round already done.
      - **A pick lands** (`flyToJar()`): when the spotlight closes, its
        disc — name still on it — arcs over the page to just above the
        jar's mouth on a rAF quadratic curve bowed upward (`arc()`), with
        two full turns and shrinking to the jar's pearl size (900ms); then
        it becomes a jar pearl that drops in with a plop. `renderJar()`
        leaves out the id in the spotlight and the one in flight
        (`flyingId`) until then.
      - **Pour them back** (`.bt-jar-pour`, over the open top, shown once
        the jar has anything; the primary pill when full): `pour()` tips
        the jar toward the cup (`data-state="pouring"`, −58° about its
        left foot, an "o" face), then each pearl, top first, becomes a
        fixed `.bt-flyer` that tumbles across on its own arc with a spin
        (staggered ≤ 60ms) and fades into the cup. It dispatches
        `teacherpal:wheel-reset` as they leave (wheel.js clears
        `called`); the cup keeps each returning pearl hidden
        (`incoming`) until its flyer lands. While pouring, `busy()` is
        true: the cup's button is disabled and `startSpin()` refuses
        (Space included).
      - **Data**: `wheel.js`'s `renderPicked()` (from `rebuildPool()`)
        calls `setPicked(doc, list | null, total)` with `called` in order
        (labelled like the wheel) and the round's size (`eligible` minus
        `removed`). With No repeats off the pearl drops back into the cup
        when the spotlight closes (`respawnId`).
      - Under reduced motion the arcs are short straight moves without
        spin; sounds respect the mute switch.
    - **Pearls**: one per name in `displayList`, real-boba
      near-black brown (`--bt-pearl*`; a purple-brown looked dirty) with a
      glossy highlight upper left and a soft shadow under each
      (`--bt-pearl-shadow`). Each is 0.88–1.12× the base size (`--s`,
      stable per student from a hash) so they don't look stamped.
      Physics in box units, placed in px from the box width: gravity,
      damping, soft circle collisions at 0.9 of the touching distance (so
      the pile overlaps and clusters instead of stacking in a grid), the
      tapered walls (`wallL/wallR`), floor y 378, ceiling just under the
      tea surface. Lower pearls draw in front (`z-index` = y). They have
      **no faces**, but **each carries the student's name**
      (`.bt-pearl-name`: the wheel's label, so first names unless that's
      off; cream `--bt-pearl-ink` Comfortaa 700, shortened past 9
      characters to 8 + "…", the full name in `title`). **Centred
      exactly**: it is pinned with `left/top: 50%` + `translate(-50%, …)`,
      so an over-long name can't push it sideways (laid-out text overflowed
      to the right and was clipped, which is how it sat off-centre). Its
      size is `pearl × --s × --fit`, where `fitFor()` measures the name in
      Comfortaa 700 on a canvas so the ink spans 78% of the pearl (max 0.3;
      a per-letter estimate until the font loads, then every pearl is
      re-measured). Vertically it sits on the **cap-height centre**: with
      line-height 1, Comfortaa's baseline is 0.825em down and its caps
      0.78em tall, so the ink centre is 0.065em above the box centre, hence
      `+ 0.065em` (the spotlight's name, at line-height 1.1, works out to
      the same 0.065em). It's a close-up
      detail, not meant for the back of the room. **Base size is fixed** (radius 14.5) up to
      ~28 and only shrinks for bigger classes, so the cup visibly empties
      as No repeats takes pearls out. "N left" counts pearls still in.
    - **The cup is the character** (an earlier pass put faces on the pearls;
      the cup reads far better from the back of the room). In the pink
      mascot style (thick plum `--bt-ink` outlines, flat fills):
      `.bt-face` in the front layer, over the straw, centred at
      `FACE_C` (186, 230), a little left of the cup's middle so the
      straw misses the eyes: two big white eyes with plum pupils and two
      highlights (`.bf-look`), `--bt-blush` cheeks, a smile;
      `.bt-arm.l/.r` (rounded strokes, `--bt-limb` inside a plum edge,
      behind the cup, turning about their shoulder with `transform-box:
      fill-box`) and two `.bt-foot` ovals under it. **The mood is
      `data-mood` on `.boba`**, set every frame in `step()`:
      - `idle`: smiling, arms down, a blink every ~5s, a gentle bob
        (`bt-bob`).
      - `wow` (the shake and swirl, until the pick): wide eyes (whites
        1.14×, smaller pupils), puffed cheeks (blush 1.5×), a little "o",
        arms up and flapping. The shake now runs through the swirl: the
        big `bt-shake` then a smaller `bt-churn` to ~2.3s.
      - `look` (1.6s → the reveal): arms half raised, a small "o", and
        **the pupils follow the chosen pearl** — `--lx` / `--ly` (−1..1)
        from its position against `FACE_C`, so the eyes go down to it,
        across to the straw and up as it climbs.
      - `party` (the reveal, for `PARTY_MS` 2400): ^ ^ eyes, a big open
        smile, rosy cheeks, arms thrown up and waving, three squash and
        stretch hops (`bt-hop`), and a second burst of 16 hearts and
        sparkles all round the cup (`.bt-burst.cup`, `bt-burst-wide`) on
        top of the one at the straw.
      Under reduced motion the bob, blink, shake, flap, wave and hops stop;
      the poses still change.
    - **A pick** (`DURATION_MS` 2100 + `SETTLE_MS` 1900 = 4s; the `T`
      timeline, all from the descriptor's timestamps):
        - 0–1s: the cup shakes (`.boba[data-state="shaking"]`).
        - 0.15–2.3s: the swirl builds (to 0.6s), holds, lets go (1.7–2.3s):
          a turn about the tea's middle plus lift and random kicks, so the
          pearls tumble and bounce off the sides.
        - 1.6s: **one pearl lights up** (`.bt-pearl.picked`: a pink ring
          and glow, 1.3×; 19 units inside the straw) and leaves the physics.
        - 1.6–2.1s: it glides to the straw's mouth.
        - 2.1–3.1s: it travels up the straw in three sips (an eased
          position with surges, `u − 0.6·sin(6πu)/6π`).
        - 3.1–3.35s: it hops out of the top; at 3.35s **the spotlight**
          (`spotlight()`): a fixed `.bt-spot` overlay on the body dims and
          blurs the page (`--bt-spot-dim`), and the pearl grows out of where
          it left the straw (FLIP: built at full size, started from the small
          pearl's box, 760ms spring) into a `min(56vmin, 32rem)` disc dead in
          the middle of the viewport (the hint line is absolutely placed at
          the bottom, out of the flow) with a pink ring and glow. The
          overlay is `position: fixed` on `<body>`, so no parent's
          overflow can clip it; the hearts end 52–66cqi from the centre so
          they stay on screen. The name on it is sized in cqi
          from the **longest word** (`min(22, 118 / longest)`) and wraps
          only between words (`overflow-wrap: normal`), so it's never split.
          18 hearts and sparkles burst out from the disc's edge, and "Click
          or press Space to go back" fades in under it (hidden in the
          pop-out). Click, Space, Enter or Esc close it (a capture-phase
          keydown so Space doesn't also start a new pick); so does the next
          pick or a reset. Closing it in one window posts `{ type:
          'boba-dismiss' }` on `teacherpal-wheel`, which closes it in the
          pop-out and mini window too (wheel.js's handlers ignore that type).
          Behind it the cup does its party and the name also lands in the
          strip above the cup, so it's still there once the spotlight closes.
      `finish()` also sets the final pose, so a window that missed frames
      still ends right. With No repeats off, the pearl drops back in when
      the spotlight closes (1.4s later if there is no spotlight). The
      hearts bursting at the top of the straw travel 26cqi, not 44: further
      went past the top of `main.page` and got cut off.
      **Bursts reset after playing** (`fire()`: `.go` comes off after
      `BURST_MS` 1600). Their hearts end on `fill-mode: forwards`, invisible
      but parked far from the cup, and one parked below the page made
      `main.page` scroll after every pick: a 15px scrollbar that came and
      went as the cup bobbed and lifted on hover, shifting the whole page
      7.5px. As a guard, pink's `main.wheel-page` is `overflow: clip`
      above 900px (the three-column layout always fits there, so it never
      needs to scroll). Check for this with real scrollbars: the test
      harness's `--hide-scrollbars` hides it.
    - **Sound** (main window only, respects the mute switch): eight rattly
      shakes, a low slosh under the swirl, a rising gurgling slurp with a
      surge per sip, a pop and a sparkle.
    - Same rules as the wheel (it *is* the wheel's state): absent and
      sitting-out students aren't in the cup, No repeats takes a picked
      pearl out until everyone's been called, and "Edit who's in" opens
      the same roster modal ("Who's in the cup"). Colours are `--bt-*`
      tokens in the pink block. Under reduced motion only the loops stop (see the cup above).
      Testing: rAF doesn't run under `--virtual-time-budget`, so drive
      Edge over the DevTools protocol in real time.
- **Family Feud** (`showdown.html` + `showdown-popout.html` +
  `showdown.js`), a survey game for two teams. **The name is the TV show's** (the
  teacher chose it; it was "Survey Showdown" before). Both game names are
  registered trademarks, so revisit them before the app is sold. The look
  and the wording on screen are our own, not the show's.
  Files, classes (`sd-*`), storage keys and the table keep their old
  `showdown` names (the bank is now `survey_sets`).
  - **Its own game-show look, not the app theme** (asked for: it looks the
    same in every theme). A royal-blue stage lit from behind the board, two
    soft stage lights, gold and amber accents, chrome edges on the panels
    and the board frame, a floor glow under the board, and a broadcast face,
    **Anton** (`--ss-display`, loaded only by showdown.html and its
    window). The palette is the `--ss-*` tokens at the top of the "Survey
    Showdown" block in `style.css`; the same block re-points the app's
    shared tokens (`--card*`, `--accent`, `--text*`, `--danger`, …)
    inside `.showdown-page`, `body.sd-popout`, `.sd-flash` and
    `.sd-confetti`, and **inside its dialogs** (`dialog.sd-game`: the
    question editor and Game setup), so buttons, inputs, selects, borders and
    text follow the game in every theme: someone on pink or halloween sees
    exactly the same screens, editors included. The block sets every
    general colour token (surfaces, borders, text, accent, ring, tints,
    shadows, `--hud-*`, `--bg-*`), not just the few the board uses, so
    nothing falls through to the theme. The dialogs get the stage's frame
    (royal blue under a gold edge, the title in Anton gold), the games'
    selects a light arrow, and halloween's corner cobwebs skip
    `.sd-dialog`. **The top bar follows the game too** on both game pages
    (its selector lists include `body:has(.showdown-page) header.topbar` /
    `body:has(.quiz-page) header.topbar`, plus a navy / black bar with a
    gold hairline at the end of the "Start screen" block), so the page reads
    as one piece; only the gear menu's own dialogs keep the teacher's theme. A new dialog on either game page must carry
    `sd-game` / `qb-game`. `body.sd-popout` is in the
    themes' pop-out exclusion list, so no bats, leaves or frost reach the
    projector window.
  - **The board** (`buildStage()` / `renderBoard()`, the same in all three
    windows): a team panel each side (name, the score as an illuminated
    amber readout, **Give N to <team>**, the team's names under it, two
    columns past 9; the leading team's panel is brighter with a gold glow,
    `.lead`), and in the middle, as one cluster centred in the height:
    "We asked 100 students…" over the question, **Points in play** (the
    round's pot, big and centred, gold-framed; it bumps as it grows), the
    board, and the **strikes** under it. The board is two columns,
    numbered down the left then the right, as many rows as the answers
    need (2–4), of **short wide bars** (`--bar-h`, a little taller for 2–3
    rows, `data-rows` on the stage). A hidden bar is a dark inset face in
    a gold frame with its number as a small gold disc at the left; revealed,
    it is lit gold with the answer (navy, Anton) and the points in a navy
    block on the right, the number still at the left. Revealed after the
    round was given = silver, no points.
  - **Moments** (all CSS **animations**, never transitions, since the
    app-wide reduced-motion rule kills transitions): the reveal is a real
    3D flip on the horizontal axis that overshoots and snaps back
    (`sd-flip`, `.flipping` from `animateFlip()`) with a burst of gold
    sparkles (`sparkle()`); a new question sends a spotlight sweep across
    the board (`.sweeping`); a strike flashes the whole screen red behind
    one huge X (`.sd-flash`, fixed on `<body>`, 1.4s), shakes the stage,
    and stamps the X into the row under the board, where it stays (empty
    strikes are faint ghosts); giving the pot lights the team's panel and
    drops confetti over its side (`confetti()`). Under reduced motion the
    flip (shorter) and the strike stay, the sweep, shake, sparkles and
    confetti go; Reduce effects halves the sparkles and confetti.
  - **The round**: a slot adds its points to the pot (`revealed[i] = 1`);
    clicking it again hides it and takes them back. **Give** moves the pot
    to a team (`awardedTo`), and after that a reveal is free
    (`revealed[i] = 2`, shown in grey), as is **Show all**. **Strike**
    adds an X, up to three ("Three strikes: the other team can steal"),
    with a buzzer and the red flash (`strikeAt`, so every window flashes
    it). Next / previous (any time: after Give and three strikes too; they stop only at the first / last question, and their tooltip says so)
    question clears the round. **Undo** (Ctrl+Z) steps back through every
    change (a snapshot stack, `act()`). **Reset game** zeroes both scores
    and goes back to question 1, keeping the teams. Keys: 1–8 reveal,
    X strike, ← → question.
  - **State** lives in the main tab only: `localStorage
    ['teacherpal.showdown.game']` = `{ qIndex, questionId, revealed,
    strikes, pot, awardedTo, teams: [{ name, score, members }], strikeAt,
    awardAt }`, so a reload keeps the game (a question that no longer
    exists starts a fresh round). Nothing about the game in progress is in
    Supabase.
  - **The start screen** (`#sd-start` here, `#qb-start` on Jeopardy;
    `section.gs`, `.gs-sd` / `.gs-qb`, the "Start screen" block in
    `style.css`): **the game always opens here** (main tab only), never on
    the board. A title screen, not a settings page, **built as a stage**:
    - **A lighting rig** along the top (`.gs-rig`: a truss and nine lamp
      cans, four lit), with a **beam off each lit lamp** (`.gs-lights i`):
      soft-edged cones (a conic-gradient mask, no hard clip), brighter in
      the core, with **haze drifting in them** (`::after` blobs) and a
      faint haze under the rig. The beams sway and the haze drifts; still
      under reduced motion and Reduce effects (which also hides the haze).
    - **A horizon and a floor** (`.gs-body::before` / `::after`, wide
      layers clipped by `.gs-inner`'s `overflow: clip`): a bright line
      behind the panels at 46% of their height, then the floor running
      down in perspective (an SVG grid, `--gs-grid`, lines converging on a
      point above the horizon, faded with distance) with a light pool
      under the Start button. **The panels stand on it** with a soft
      reflection (`-webkit-box-reflect`; Chromium / Safari only, off under
      Reduce effects).
    - The title huge in the game's face (Feud: "FAMILY" over a gold,
      extruded "FEUD" in Anton; Jeopardy: "JEOPARDY!" in Oswald gold with a
      hard black shadow over a dimmed board grid).
    - **Two equal panels** (`.gs-panel`, `1fr 1fr`, stretched to one
      height; measured 500 × 174 each at 1366×768): each a console desk
      with a head row (the label, then "2 sets" or **Split a class into
      teams**) over a two-column grid of **tiles**. **A set card and a
      team plate are the same tile** (`--tile-h`, one frame, corner,
      depth, centred text in the game's display face); **gold fill means
      selected and nothing else**. The cards scroll past two rows. A set
      card reads top to bottom: its count (on the pencil's row), the name in
      the middle, when it was last played.
    - **It all fits one screen without scrolling**, down to a 1366×650
      viewport (a 1366×768 laptop with the browser's toolbar): the title,
      tile height (`--tile-h`), gaps and Start button all scale with the
      height (`vh`); "Make your first set" is one tile tall. Checked at
      1920×940, 1440×780 and 1366×650 with a game in progress.
    - **The nav's menus open over it**: `.showdown-page` / `.quiz-page` are
      `isolation: isolate`, so the start screen's `z-index: 30` stays inside
      the page and the top bar (`z-index: 20`) wins. Without that the Games
      menu was cut off by the start screen.
    - **The buttons**: `[Game setup] [START GAME] [How to play]` on one
      row (`.gs-sec` pills with an icon either side of `.gs-go`; under
      900px Start takes its own row above them). Start **breathes**
      (`gs-pulse` scale + a gold halo on its `::after`, paused on hover;
      off under reduced motion and Reduce effects).
    - **The sets / boards as cards** (`.gs-card`, `aria-pressed`): name,
      "8 questions" / "6 categories · 29 clues", and when it was last
      played ("Played today", "Played 3 days ago", "Not played yet": this
      browser, `teacherpal.showdown.played` / `teacherpal.quiz.played`,
      `{ id: ms }`, written on Start). Click picks one (`selId`;
      double-click starts it). An empty set can't be picked. The cards are
      a grid (`auto-fill`, ≥ 9.5rem: three across at 1366px), rows one
      fixed height (`--tile-h`), names clamped to two lines; past two rows
      the grid scrolls by whole rows (scroll snap). Each card is a
      `.gs-item` holding the card and, beside it (never inside: no button
      in a button), a **pencil** in its top-right corner (`.gs-edit`,
      `data-edit`) that opens that set's editor straight away (the hub's
      own `onSetupClick`; not the sample board or the starter set). The
      last card is **+ New set** / **+ New board** (`.gs-new`, `data-new`,
      the same tile with a dashed gold outline and a plus; once the table
      exists): it opens the editor on a new set's paste box, focused, not
      Game setup. Closing the editor repaints the start screen.
    - **No saved sets** (once the table exists): one big add-card fills the
      panel (`.gs-first`, two rows tall, the dashed gold `.gs-new`): a plus,
      **Make your first set** / **Make your first board**, and one line, "Or
      press Start to try the starter questions." / "… the sample board.". It
      goes straight to the editor's paste box, like + New set.
    - **Nothing in a tile scrolls or clips.** If copy doesn't fit, it is cut:
      a card says "29 clues" (not categories too), an empty one just
      "Empty", names clamp to two lines with the full name on hover. Tiles
      are `overflow: hidden` only as a guard; check with a script that every
      child stays inside its card.
    - **The teams** as plates: the names are inputs (type over them to
      rename), the student count under each, and **Split a class into
      teams** in the panel's head (Game setup → Teams).
    - **A game in progress** (`inProgress()`: Feud any score, pot, strike,
      revealed answer or a question past the first; Jeopardy any used
      clue, result, score fix or Round 2) and the same set picked: the
      button says **Resume game**, and a strip **in the header, in the
      tagline's place** (so it adds no row; `.gs-progress-wrap`: a red dot, "Game in progress: Owls 120 – 80
      Team 2, question 4 of 8", and **Start over** at its end). Picking a
      different set: **Start game**, and the strip says "Starting ends the
      game in progress: …" with **Resume that game**. Start / Start
      over = `startNew()` (that set from the top, scores to 0, teams and
      names kept; one Undo step); Resume changes nothing. Either way the
      screen goes and the board is ready.
    - While it's up the rest of the page is `inert` and the game keys are
      off (`startOn`). Game setup's **Start the game** also skips it; its X
      comes back to it, repainted (a set used in the hub is now picked).
    - **Loading**: until the sets are in, `commit()` neither saves nor
      moves the game (`listLoaded`); before that, a reload rendered the
      starter set first and saved over the game in progress (Feud lost
      the round, Jeopardy jumped to the first board).
  - **The bottom bar holds only what's touched while playing**:
    **Game setup**, Strike, Undo, ‹ Question n of N ›, Show all, Reset game, then the icon buttons: host view (`#sd-host-btn`,
    `aria-pressed`), sound, full screen window, mini window, full screen.
    Sets and teams live in Game setup.
  - **Game setup** (`#sd-setup` here, `#qb-setup` on Jeopardy; `dialog.gh`
    in the game's palette, the "Game setup" block in `style.css`, the
    `gh-*` classes): a full-screen hub for someone who isn't technical.
    Plain words only (no "import", "parse", "config"), no lines narrating
    what a section or field is for (only How to play keeps an opening
    line: it describes the game), big buttons, one primary
    action per screen. Four numbered sections down the left
    (`.gh-nav`, `showSection()`; a row of chips under 900px), one shown at
    a time, and a footer that's always there: a one-line summary
    ("Unit 3 · 8 questions · Owls vs Team 2", `paintSummary()`) and
    **Start the game** (closes it). It reopens on the section last open.
    - **Questions** (Jeopardy: **Boards**): a card per set (name, "8
      questions", or "6 categories · 29 clues"), the one playing ringed in
      the accent with "✓ Playing now"; the others have a big **Use this
      set** (`playSet()`, undoable) and **Edit** (opens `#sd-editor` over the
      hub). A dashed **Make a new set** card opens the editor on a new set's
      paste box, with "Or get questions with AI" under it. Before the
      migration: the built-in set's card only, and a plain note.
    - **Get questions with AI**: four numbered steps (copy this message,
      with **Copy**; open ChatGPT or Claude and change `[topic]`; copy what
      it writes back; paste it here), the paste box beside **a worked
      example** of a good answer, a live line ("Found 8 questions. Give
      them a name and save."), a name field and **Save these 8
      questions**, which creates the set (`createSurveySet`, or
      `newBoard()` on Jeopardy), plays it and goes back to Questions with
      "Saved … It's ready to play."
    - **Teams**: the names (Jeopardy: how many teams, then a box per
      team with its score), **Split into two teams** from a period's
      roster, and who's on each team: today's attendance (the table,
    else the absent cache) minus anyone sitting out, then
    `groupWithFormula(present, 2, rules)` when that period's **grouping**
    rules are on in Create Groups (impossible musts run as "try"), else a
    shuffle dealt alternately. Names are first names with the growing
    last-name prefix (Create Groups' rule). Click a name to move it across;
    **Clear the names** clears them.
    - **How to play**: six illustrated steps (small HTML/CSS pictures,
      `.hp-*`: the teams, the question, the board with one answer flipped,
      three X's, the pot going to a team, the final scores; Jeopardy's: a
      board with a square picked, a clue, +/− buttons, Double!) and a
      "Good to know" box (keys, the projector window, Undo).
    - **First time**: the start screen says so (below) and points at
      Game setup; it no longer opens by itself.
  - **Question sets**: each teacher keeps several named sets (one per
    unit, `survey_sets`); Game setup's cards pick the one playing (`playSet()`, undoable, back to question 1).
  - **Game editors** (`#sd-editor` here, `#qb-editor` on Jeopardy; the
    shared "Game editors" block in `style.css`, `ed-*` classes, in each
    game's own palette), full screen under 900px. **Nothing to save by
    hand**: every change saves itself 700ms later (`scheduleSave()` →
    one serialized PATCH), the head says Saving… / Saved / Not saved, and
    closing (or Esc) saves anything pending.
    **The calm pass** (the block of that name at the end of "Game editors"
    in `style.css`, scoped to `dialog.ed-dialog` and `dialog.gh`, so both
    editors and both Game setup hubs) keeps them from reading as generic
    built UI:
    - **Almost no outlines.** Only the fields you type in keep a border.
      Groups sit on soft white fills (`--calm-fill` / `-2` / `-3`), never
      rules or frames, and never a box in a box: the AI prompt is just its
      text on a lighter ground with Copy beside it (under it in Jeopardy's
      narrow column and on phones).
    - **Buttons**: a secondary button is a soft fill with no outline (a
      zero-specificity `:where()` rule, so components keep their own look).
      **The primary is solid gold**, the loudest thing on the screen, and
      stays gold at half opacity when disabled. The Game setup cards' "Use
      this set" is a fill (gold on hover), so only Start the game is solid
      there. Secondary links are muted (`.ed-link.ed-quiet`, `.gh-card
      .gh-link`).
    - **No monospace**: `--font-mono` is re-pointed at the body face inside
      them, so the paste boxes, the prompt, the counts and the points read in
      Rajdhani (tabular figures). Jeopardy's format line highlights the
      `|` (`.ed-sep`), since Rajdhani's pipe looks like an I.
    - **Tabs** are words with a gold underline under the selected one.
    - **Copy**: no narrating lines. An empty preview says "Nothing yet";
      the keyboard tip for Save and add another is its tooltip.
    - **One scroller**: Family Feud's paste panel doesn't scroll (only the
      box and the preview do), except on phones and under 560px tall.
    - **Spacing**: tight inside a group (a label 0.3–0.4rem from its
      field), generous between groups (the AI prompt and the Game setup
      blocks are `--space-6` away); headings `--fs-md` to `--fs-2xl`, bold.

    Jeopardy's is laid out
    differently (see the board editor below). Family Feud's
    (`dialog.sd-ed`, `min(66rem, 96vw)` × `min(46rem, 92vh)`) is **two tabs**:
    - **Head**: **the set's name as an editable title** (`#sd-set-name`,
      `.sd-title`: big bold text, no box; on hover a soft fill, a pencil
      and a pointer; a click selects the whole name so typing replaces it;
      Enter / blur saves, Esc puts it back; empty shows "Name this set"),
      then **Switch set** (`#sd-set-pick`, `.sd-pick`, a separate small
      select that only switches: the sets, ✓ on the open one, "+ New set"),
      a **⋯ menu** (`#sd-set-menu`, a `<details>`: Rename, which focuses
      the title; Duplicate set; Delete set, with a confirm), the save state,
      **Play this set**, and a close **X**. Nothing else up there.
    - **Naming a new set**: "+ New set" (and Game setup's / the start
      screen's new-set buttons) opens an unsaved draft with no name
      (`ed.unnamed`; a saved set still called "New set" / "Untitled set"
      counts as unnamed too). The first time it gets questions (Add these
      questions, Save and add another, the built-in questions, or closing /
      Play with questions in it), **a small prompt asks once**
      (`#sd-name-ask`, under the title, `askName()` / `finishAsk()`), with
      a name **suggested from the first question** filled in and selected
      (`suggestName()`, `window.__showdownSuggest`: a proper name in it
      — "Macbeth", "Romeo and Juliet" — else what it asks for — "Name a
      pizza topping" → Pizza Topping — else the place or thing after
      in / on / at — "…in your backpack" → Backpack). Enter or Save name
      takes it; Not now / Esc saves it as "Untitled set" and never asks
      again for that set. The draft isn't created on the server until the
      prompt is answered. Game setup's AI section names an unnamed save
      the same way.
    - **The tabs** (`.sd-tabs`, real `role="tab"`, ← → between them;
      `edView` = `'paste'` | `'write'`): **Paste questions** and **Write
      questions** (with a count badge). A set with questions opens on Write,
      an empty or new set on Paste with the box focused. Messages ("Added 3
      questions. See them on Write questions.", "Question 4 saved.") show
      at the right of the tab row (`#sd-ed-flash`).
    - **Paste questions** (`#sd-paste`): one hint line, then the box
      beside a **live preview** (`paintFound()`: each question read from
      it, its answers as pills with their points, "Points filled in for
      you", and the unfinished ones in red as "won't be added"; a count
      line on top). **Nothing is added until "Add N questions"** is pressed
      (pasting no longer adds straight away: the preview is the check). An
      empty set also offers "use the 8 built-in questions" (a quiet link). Under
      them, **always open**, the AI prompt (`.sd-ai`) with **Copy prompt**.
    - **Write questions** (`#sd-write`): the questions so far down the
      left (`.sd-wq-side`, click to jump; a red dot on an unfinished one;
      **+ New question**), and **one question at a time** on the right
      (`cur`): ‹ "Question 3 of 5" › with Play this one / Duplicate /
      Delete, the question in a big field, then the answer rows (number,
      text, a small points box on the right, × once it has text). **Three
      rows to start, one more as the last fills, up to 8** (`rowCount()`);
      while typing, rows are added or taken off the end in place
      (`syncRows()`, never a rebuild, so the box being typed in never
      changes under the cursor). **Fill in points for me** is a checkbox
      (`q.auto`; typing a number turns it off). Keys: Enter in the question
      goes to the first answer, Enter in an answer moves down a row, **Enter
      on an empty row (once there's an answer) is Save and add another**,
      ↑ ↓ move between rows, Backspace in an empty row goes back up. Footer:
      **Save and add another** (primary: the question needs its text and an
      answer, then it saves and opens a new one) and **Done** (saves and
      closes). A totally empty question is dropped when you leave it
      (`dropBlank()`).
    - **The parser** (`parseGame()`, `window.__showdownParse`): a blank
      line separates questions, the first line is the question, each line
      after it an answer. Forgiving: "Q:" / "A:" cues, bullets and "1." /
      "a)" numbering dropped; answers split on `|`, `;` or commas on one
      line; points trailing or leading ("Pencil 30", "Pencil - 30",
      "Pencil: 30", "Pencil (30 pts)", "30 - Pencil", tabs); a line that
      looks like a question ("…?", "Name a…", a wh-question) starts a new
      one even without a blank line; "Name a color: Red, Blue, Green" is a
      whole question on one line. If only a few answers in a question have
      a number, the numbers are part of the answer ("Route 66"). Up to 8
      answers; the extra are counted on the count line.
    - **Auto points** (`autoPoints(n)`, `window.__showdownPoints`): a
      question pasted with no numbers gets descending points totalling 100,
      each 0.7 of the one before (6 answers: 34/24/16/12/8/6), shown muted
      in italics with "Points filled in for you". Typing a number makes the
      question manual (`auto` off); "Fill in points for me" turns it back
      on. A few missing points in a manual question are filled the same way
      on save.
  - **Before `migration-feud-sets.sql`**: the editor is read-only (a note
    says to run it; the fields are disabled, no ⋯ menu) and the game plays the old `survey_questions` bank as
    "My questions", or `STARTER` without it. A teacher with no sets plays
    `STARTER` until they paste one.
  - **Host mode (two screens)**: the teacher drags the full screen window
    to the projector and runs the game from the laptop.
    - **When**: the projector window posts `{ type: 'here' }` every 2s
      (and `bye` on `pagehide`); while one was heard in the last 7s the
      main tab adds `.hosting` to `.showdown-page`, which hides
      `#sd-stage` and shows `#sd-host`. Close it and the board comes back
      on its own, so one screen still works. The host view icon button
      (`#sd-host-btn`, `aria-pressed`, first in the controls) overrides
      it for the visit (`hostPref`); opening the window from the page
      (`openProjector()`) goes back to following it.
    - **The host view** (`paintHost()`, from `commit()`): the question
      and "Question n of N"; every answer as a `.sd-ha` button (number,
      text, points, "Reveal"), which reveals it on the projector with the
      full flip; revealed = marked done (green number, "✓ On the board",
      or "Shown, no points"), and a click hides it again, like the board.
      Under them the pot, the three strikes and the round note
      (`roundNote()`, shared with the board). On the right: the projector
      status (a green / red dot, "Open projector window" when there is
      none), each team's score with **Give N to …**, and the key hints. The
      controls row stays under it (Game setup, Strike, Undo, the question
      arrows, Show all, Reset, the icons). Compact, laptop-sized, `--ss-*` look.
    - **The projector never gets the answers**: `send()` broadcasts
      `redacted(view())`, in which every hidden answer is
      `{ text: '', points: '' }`, so not even its page source gives one
      away; the mini window gets the same.
    - While hosting, the strike flash and the confetti play only in the
      other windows (`boardQuiet`), not over the teacher's sheet. Sounds
      stay in the main tab.
  - **Windows**: the main tab is the only writer and broadcasts
    `{ st, q, num, total }` on every change; the full screen window and
    the mini window (Chrome's Picture-in-Picture with
    `showdown-popout.html?mini=1` in an iframe) post `request-state` on
    opening. Sounds (Web Audio: a two-note ding, a sawtooth buzzer, a
    rising chime for Give) play only in the main tab; mute is
    `teacherpal.showdown.muted`.
  - **Layout**: the board fills the page at 1366×768 with the controls in
    one row under it; under 900px the board goes on top, the two teams
    side by side under it, and the page scrolls. Full screen hides the
    Questions / Teams / Reset group and the window buttons, and keeps
    Strike, Undo and the question arrows (the teacher runs the game from
    the projected screen).
- **Jeopardy** (`quiz.html` + `quiz-popout.html` + `quiz.js`), a
  category-and-value quiz game for 2–4 teams. **The name is the TV show's**
  (the teacher chose it; it was "Quiz Board" before; see the trademark note
  under Family Feud). The look is our own. Files, classes (`qb-*`),
  storage keys and the table keep their old `quiz` / `quiz_boards` names.
  It sits in the
  **Games** section with Family Feud.
  - **Its own look, independent of the themes and of Family Feud**: a
    classic quiz-show board, deep blue cells (`--qb-cell`, a radial
    gradient) divided by **heavy black lines** (the grid's `gap` over a
    black `.qb-boardwrap`, a heavier one under the category row) on a
    near-black ground; values in **gold with a hard black drop shadow**;
    category names in white condensed caps (**Oswald**, `--qb-display`);
    the clue in a **bold serif, upper case** (**Libre Baskerville**,
    `--qb-serif`). Both fonts load only on quiz.html and its window. The
    palette is `--qb-*` at the top of the "Jeopardy" block in
    `style.css`, which also re-points the shared tokens inside
    `.quiz-page`, `body.qb-popout` and its dialogs (`dialog.qb-game`:
    the editor and Game setup, framed in black with an Oswald gold title), exactly
    as Family Feud does: the same screens in every theme. `body.qb-popout` is in the themes' pop-out
    exclusion lists next to `body.sd-popout`.
  - **The board** (`buildStage()` / `render()`, every window): a header
    row of categories (`fitCats()` shrinks a long name until it fits its
    cell, down to half size; it wraps only between words), then five rows
    of values. Only the categories in use are shown (`playCols()`, each
    keeping its column index `c`, so a key never shifts). A clue with no
    text is a dark, unclickable `.blank` cell; a **used** cell goes dark
    too, but stays clickable: it reopens on its answer, to fix a score.
    Under the board, a podium per team (name, score, members); a score
    below zero is coral (`.neg`), the leader (above zero, not tied with
    everyone) is outlined in gold (`.lead`).
  - **A clue** (`st.open = { key, c, r, phase, wagerTeam, wager }`;
    phases `wager` → `clue` → `answer`): it opens over the board only
    (same grid cell, so the scores stay in view) and **grows out of its
    cell**: `zoomFrom()` measures the cell and the card and plays
    `qb-zoom` from the cell's box (each window measures its own), the
    text fading in after. Category · value on top, the clue large and
    centred. Space, a click on the clue or **Show answer** shows the answer
    in gold under a rule; then each team has **+value** and **−value**
    buttons (keys 1–4 / Shift+1–4); pressing one again clears it, and both
    teams can be marked (one right, one wrong). Space or Esc again (or
    **Back to board**) closes it and the cell is used.
  - **Scores** are derived, never stored as totals: a team's score is its
    `adjust` plus every result (`results[key] = { v, r: { team: ±1 } }`),
    so reopening a clue and changing a mark just works. Typing a score in
    Game setup's Teams changes `adjust`. Keys are `<boardId>:<round>:<c>-<r>`, so each
    board and round keeps its own used cells.
  - **Doubles**: any clue can be marked a hidden double in the editor.
    Opening one shows **Double!** (a bounce) and the wager form first: pick
    the team, the wager (0 up to its score, or the round's top value if
    that's more, `maxWager()`), then **Show the clue**; only that team
    can be marked, for the wager.
  - **Round 2 ×2** doubles every value (200–1000) and is a fresh board
    (its own used cells); Round 1 comes back as it was.
  - **The start screen** (`#qb-start`): Family Feud's (see there), with
    boards; the teams are 2–4 plates.
  - **Game setup** (`#qb-setup`): Family Feud's hub (see there), with
    Boards for Questions. **Teams** there: 2–4 teams (dropping one moves its
    members to the last team left), names, scores, and **Split the class
    into the teams** from a period: today's attendance minus anyone
    sitting out, then the period's **grouping** rules when they're on
    (`groupWithFormula` into N, impossible musts as "try"), else a shuffle
    dealt round. Click a name to move it to the next team.
  - **The board editor** (`#qb-editor`, from a board's Edit or Make a
    new board in Game setup): the game editor described under Family
    Feud (autosave, Close, the picker with "+ New board", Duplicate board,
    Delete board, Play this board). Its tabs:
    - **Paste the whole board** (default): the text box, the AI prompt with
      Copy, and the preview: the board as it will play (the categories in
      use, 5 rows, every clue with its value, answer and a DOUBLE tag; "No
      answer yet" in red). A click on a cell opens it in Clue by clue. Text
      ↔ board both ways (`parseImport()` / `boardText()`): a category on
      its own line, then its clues, easiest first, as "clue | answer"; a
      leading `*` or "(double)" marks a double; "(blank)" keeps a clue's
      place empty and "(no category name)" an unnamed category, so the text
      written back reads in exactly as it was. Forgiving: tabs, " — ",
      " = ", "Answer:", "100 | clue | answer", "$200." in front, Q: / A:
      pairs, numbering and bullets, blank lines anywhere; an optional
      "Board: Name" line names a board still called "New board". Extra
      clues past five and categories past six are counted on the count line.
    - **Clue by clue**: the 6 × 5 grid (category names on top, a button per
      clue showing its value and the start of its text, DOUBLE on a double)
      and the selected clue's form (clue, answer, the double box). Enter in
      the answer moves to the next clue down.
  - **The sample game** (`SAMPLE` in quiz.js, "Sample Game — General
    Knowledge": Word Nerd, Famous Firsts, Around the World, Movies and
    Music, Science-ish, Grab Bag). Before the migration the game plays it
    and the editor is read-only with a note. After it, a teacher with no
    boards still plays it straight away (nothing is saved for them). It is
    built in and never written over; three things save **a new board**
    with its clues and play it (`loadSample()` → `newBoard()`, which
    numbers the name if it's taken, "… 2"):
    - **Load sample game** in Game setup → Boards (the Make a new board
      card);
    - **Edit** on the sample's card, which then opens the copy in Clue by
      clue;
    - **Duplicate board** in the editor.

    The host view shows every answer, as for any board. There is no Final
    round in the game, so the sample has none.
  - **Host mode (two screens)**: the same as Family Feud's: the
    projector window's "here" every 2s puts `.hosting` on `.quiz-page`
    (the stage hides, `#qb-host` shows), the board comes back 7s after it
    closes, and the host view icon button (`#qb-host-btn`) overrides it.
    - **The host view** (`paintHost()`): on the left the whole board as a
      grid of `.qb-hc` buttons, each the value (and a DOUBLE tag), the
      clue (3 lines) and its answer in gold (2 lines); a played cell is dark
      with "✓ played" and who scored ("Team 1 +500"), the open one is ringed
      in gold. A click opens it on the projector (a played one reopens on
      its answer, as on the board). On the right: the projector status, the
      open clue (category · value, what the projector shows now, the clue,
      the answer always visible to the teacher), and its controls in
      phase order: the wager (team buttons, the amount, **Show the clue**),
      **Show answer**, then **+ / −** per team, and **Back to board**;
      then the scores and the key hints. `paintWager()` and
      `scoreButtons()` are shared with the clue card. The keys work the
      same in both views.
    - **The projector never gets a clue early**: `redacted()` blanks every
      clue to `'?'` (or `''` for a blank cell) and every answer, except
      the open clue, whose text arrives once the wager is in and its answer
      once it's shown.
  - **State and windows**: the main tab is the only writer (localStorage
    `teacherpal.quiz.game`, an Undo stack, Ctrl+Z) and broadcasts
    `{ st, board }` on every change over `BroadcastChannel('teacherpal-quiz')`;
    the full screen window and the mini window (Picture-in-Picture with
    `quiz-popout.html?mini=1`) post `request-state` when they open.
    Sounds (Web Audio: a rising sweep on open, a two-note reveal, a chime
    for right, a buzz for wrong, a fanfare for Double) play only in the
    main tab; mute is `teacherpal.quiz.muted`.
  - **Layout**: the board fills the page at 1366×768 with the teams and
    one row of controls under it; full screen hides Game setup, Reset
    and the window buttons; under 900px the page scrolls. Reduced
    motion: the clue fades in instead of zooming, no Double bounce. Reduce
    effects: no Double bounce, no gold glow on the leader.
- **BoardPal** (`board.html` + `board-popout.html` + `board.js`, the
  `board_games` table, `migration-board-game.sql`), a board game for 2–6
  teams, in **Games** after Jeopardy.
  - **Its own look, the same in every theme: a real board game on a table**
    (the "BoardPal" block in `style.css`, before Reduce effects; `--bp-*`
    tokens, which also re-point the shared tokens inside `.board-page`,
    `body.bp-popout` and the page's top bar). A warm wooden table (layered
    CSS gradients, no images), a cream cardboard board with an inset border
    rule and a contact shadow, ink `#1F1B3D` outlines and text, **Fredoka**
    (loaded by the page and its window). `body.bp-popout` is in the themes'
    pop-out exclusion lists.
  - **The world is one tilted object**: `.bp-table` > `.bp-tilt`
    (`perspective(1400px) rotateX(22deg) rotateZ(-2deg)`, `--bp-rx` /
    `--bp-rz`, the same numbers as `RX` / `RZ` in board.js) > `.bp-board`
    (the shake / bounce target) > `.bp-area`, which holds `svg.bp-road` (the
    painted path under the tiles, a band with dashed centre markings, drawn
    from the tiles' centres), `.bp-tiles` (the grid), `.bp-dim` (an
    opacity overlay that quiets the board while a card is up) and
    `.bp-layer` (props, pawns, shadows, the ring: all placed with
    transforms). `makeView()` / `viewBuild()` / `viewLayout()` /
    `placeView()` build it; the stage has one view and the setup preview
    another (the same board, small, swaying a few degrees).
  - **Tiles are slabs**: `.bp-tile` is the side colour, `.bp-top` the face
    (number, START / FINISH word), `--sh` the side's height (10–14px).
    Fills: question `#5AA9FF`, bonus `#3DDC84`, setback `#FF5A5A`, swap
    `#C58BFF`, lose a turn ink, START checkered, FINISH `#FFD23F`.
  - **Props stand on their tile** (`propHtml()`, `.bp-stand`: counter-rotated
    by the board's angles so they face the viewer): a bobbing, turning
    question gem; a green arrow-up sign on a post with its number; a red
    arrow-down sign; a tilted stop sign; two arrows chasing round a disc; a
    flag on a pole with a waving cloth. Transform-only CSS keyframes, paused
    while the dice rolls (`.bp-stage.rolling`).
  - **Pawns** (`.bp-pawn` > `.bp-pawn-in`: base, body, head, the team's
    letter) stand upright the same way, each with a flat shadow in the
    board's plane. Pawns sharing a space fan out (`slotAt()`: one row up to
    three, two staggered rows past that).
  - **A board** = `{ id, name, length, spaces, teams, source }`
    (`cleanBoard()`). Tiles are START (position 0) then 1..N; N is FINISH,
    on a grid of `COLS` (20 → 7, 30 → 8, 40 → 7) across, odd rows reversed,
    so the path snakes. **`generateSpaces(N)`** deals the types: about 22%
    questions, 13% bonus, 10% setback, 6% lose a turn, 4% swap (at least
    one), the rest normal; spaces 1–2 and FINISH are normal; no two of the
    same kind, and no setback / lose-a-turn pair, side by side.
  - **Setup** (`data-view="setup"`, where the page always opens): the saved
    boards as cards with **+ New board** and **Load sample board** (saves an
    editable copy of `SAMPLE`); the open board: name, Short / Standard /
    Long, a row per team (a real pawn that takes the colour at once, name,
    the eight `COLORS` swatches, ×; 2–6), **Questions** (No questions, Sample
    questions, the teacher's Jeopardy boards, their Family Feud sets), the
    tilted preview with Regenerate and a count per type. Every change saves
    itself 600ms later. Footer: Delete board, then **Start game**
    (`.bp-btn-arcade`: a visible bottom edge that compresses when pressed),
    or **Resume game** + Start over when this board has a game in progress
    (`st.boardId` and `st.sig` match).
  - **The sample**: `SAMPLE` in board.js (Standard, four teams, a fixed
    layout, `SAMPLE_QS`). With no saved boards, or before the migration, it
    is the one board listed, read-only and playable at once.
  - **No turn order: the teacher decides who rolls, every time.** (They ask
    their own question out loud; the team that gets it right rolls.) The
    side panel (`.bp-side`) is the dice in its tray, a line saying what
    just happened, and **a card per team** (`.bp-team`: its pawn, name,
    "Space 12", **−1 / +1**, and its own **Roll** button in the team's
    colour; main tab only). Don't bring back a rotation, a "whose turn"
    panel, Skip turn or a clickable dice.
    - **Roll** (`roll(k)`): draws 1–6 with `crypto.getRandomValues`, writes
      the final position at once and an `anim`. `st.turn` is only "the team
      that rolled last" (the dice wears its colour; null before the first
      roll).
    - **Every Roll button is disabled while `st.phase !== 'roll'`**: from
      the click until the pawn has landed and its space is resolved (the
      card answered, its own move done). `advance()` just goes back to
      `'roll'`.
    - **Landing** (`land()`): a space that does something sets `st.card`
      and a card slides up from the bottom of the table (the space's prop
      large, what it does in plain words, its button; main tab only):
      **Question** (drawn without repeats from the attached set; Correct =
      forward 2, Wrong = back 1; **with no set the space does nothing**:
      questions are optional), **Bonus / Setback** (OK), **Lose a turn**,
      **Swap** (a button per other team, or No swap). Effects don't chain.
      While a card is up its pawn has a pulsing ring and the board dims.
    - **Lose a turn** = `st.skip[k]`: that team's Roll is greyed with a
      small stop icon (the projector shows a "Lost a turn" pill) **until
      any other team is rolled for** (`roll()` clears everyone else's
      flag).
    - Reaching FINISH any way wins. **−1 / +1** (`nudge()`) move a team one
      space with no dice and no space effect; **Undo** (Ctrl+Z) steps back
      through everything. Space / Enter press a card's OK.
  - **Motion** (Web Animations API, `run()`; **transform and opacity only**,
    no filters, no animated shadows; `will-change` only while something
    moves; the block sets `transition: none` on everything but `.bp-dim`).
    Every element's final transform is written first, so skipping the
    animation is always correct. From `st.anim`, played by every window
    from its timestamps (`syncAnim()`):
    - a roll: the cube tumbles and lands at `DICE_HIT` 820 (overshoot, one
      bounce, the board dips), settled by `ROLL_MS` 1000, `HOLD_MS` 450;
      nothing else moves meanwhile;
    - forward: a hop per space, `STEP_MS` 260 (an arc, a forward tip, a
      squash; the tile presses 3px; the shadow shrinks at the top; a thump);
    - backward: the pawn faces back and slides low, `SLIDE_MS` 200 a space,
      a dust puff and a red flash on each tile it leaves, a board shake;
    - `kind: 'swap'`: both pawns arc past each other with a spin, 600ms;
    - `kind: 'slump'`: the pawn slumps and a stop sign pops over it;
    - `kind: 'glide'`: a fix by hand, Undo, New game;
    - winning (`paintWin()`, `st.wonAt`): the pawn leaps, the flag waves
      hard, 40 confetti pieces in the team's colours, a banner slides down
      with the name and New game, the other pawns turn to face the winner.
  - **Reduce effects** (`#bp-fx`, a switch in the controls;
    `teacherpal.boardgame.fx` = `full` | `reduced`): `calm` in board.js,
    `.calm` on `.board-page`. Every state change still happens; motion
    becomes instant position swaps and simple fades, and the CSS loops stop.
    Until the switch is touched it follows `prefers-reduced-motion` and the
    app-wide Reduce effects. The main tab sends `calm` with the state, so
    the other windows follow it.
  - **State** lives in the main tab: `localStorage
    ['teacherpal.boardgame.game']` = `{ boardId, sig, pos, skip, turn, phase:
    'roll' | 'moving' | 'card' | 'won', die, card, anim, after, note, qUsed,
    winner, wonAt }`. A reload mid-move finishes the move (`resume()`).
    Nothing is saved until the boards have loaded (`listLoaded`).
  - **Windows**: the main tab is the only writer and broadcasts `{ type:
    'state', calm, st, board }` on `BroadcastChannel('teacherpal-boardgame')`
    on every change; **the other windows keep no game of their own** and
    draw only that (`render()`, the same function, animations included).
    The full screen window shows the table and the side panel without
    buttons; the mini window (Picture-in-Picture, `?mini=1`) the side panel
    only. **Host**: a question's answer shows on its card while hosting;
    `redacted()` blanks it in what is broadcast until **Show answer to the
    class** sets `card.shown`. Sounds (Web Audio) play only in the main
    tab; mute is `teacherpal.boardgame.muted`.
  - **Testing**: a window that isn't in front doesn't run animations, so
    bring the tab to the front before checking a mid-move frame.
  - **Before `migration-board-game.sql`**: a status line says to run it,
    New / Load sample are disabled and the sample board plays.
- **StagePal** (`stagepal.html` + `stagepal-popout.html` + `stagepal.js`, `stagepal-plays.js`, `stagepal-backdrops.js`; `migration-stagepal.sql`). A class performance of a play: every scene, every period.
  - **Its own look, a playbill, the same in every theme** (like the Leaderboard; the "StagePal" block in `style.css`, `--sp-*` tokens, which also re-point the shared tokens inside `.stage-page`, `dialog.sp-dialog` and the page's top bar, fonts included). Deep aubergine ground `#1A1220`, panels `#241A2E`, cream text `#F5EFE4`, muted `#A898AE` (6.1:1). Headings in **Playfair Display**, everything else **DM Sans** (both loaded by the page); no Orbitron / Rajdhani / mono on it. Flat: no glows, gradients or neon edges. **Gold `#C9A14A` is only** the one primary button (Perform; Create / Save in a dialog), the selected thing (period tab underline, the open scene's left edge, a picked student's check), the act headings and the scene's kicker. **Crimson `#8B2635`** is a fill only (the performed check, cream on it); as text (warnings, "not yet cast") it is `--sp-crimson-ink` `#E58E98` (6.8:1). Buttons are `sp-btn` (outlined), `sp-btn-gold`, `sp-textbtn` (a quiet link); don't use the app's `.btn` in the tracker.
  - **Order of importance**: the scene title (Playfair, up to 3.3rem), the cast list, the period tabs, then everything else (small, muted).
  - **A production covers the periods it names** (`productions.period_ids`; Romeo and Juliet for the English 9 periods only). `allPeriods` is every taught period; `periods` is the open production's (`usePeriods()`, run when a production loads or its settings change; null, or none of its periods left on the roster = all). Everything reads `periods`, so the tabs, By student, the Cast list (and Print every period), the Perform picker and its period toggles, and "not yet cast" all follow it. Chosen in **the production dialog** (`#sp-new-dialog`, `openProdDialog()`): a poster click opens it with the name filled in and a checkbox per taught period, plus "English 9 only / ERWC 11 only / All" quick links when there is more than one course; ⋯ → **Settings…** opens the same dialog to rename it and change its periods. All ticked is stored as null. Casting for a period taken off stays in the table and comes back if the period is added again. Re-run `migration-stagepal.sql` for the column (`add column if not exists`); until then the choice lasts for the visit and a status line says so.
  - **One period at a time.** The head is one row: the production select (serif italic, borderless) + its ⋯ menu (New production…, Settings…, Add a scene…, Delete) · **period tabs** (`#sp-tabs`, "P1 P2 P3 P5 P6", the taught periods by bell number; the selected one underlined in gold; the bell's current period, `suggestedPeriod`, has a small dot and is selected on load, else the last one used, `teacherpal.stagepal.period`) · "4 not yet cast" (`#sp-uncast`, small, the selected period only, opens the names; a name opens By student; typed names don't count) · on the right, small: "3 of 24 performed", the save state (only Saving… / Not saved), and By scene / By student / Cast list as text links. `periodId` in stagepal.js drives everything: the scene list, the cast, the picker, By student, the cast list and Perform. There is no all-periods grid, no per-period progress strip and no "roles have nobody" line: don't bring them back.
  - **The frame** (the "the frame" rules near the end of the StagePal block): the tracker (`.sp-track`) is one centred container, at most 1400px, with equal gutters (`scrollbar-gutter: stable both-edges` keeps them equal); **the page scrolls as one piece** (`.stage-page[data-view="track"]`), nothing scrolls inside the scene. Three bands, each ending in a full-width hairline in muted plum (`--sp-rule` #4A3858): the head (play · period tabs · view links), the strip (acts, then scenes, both centred), the scene (a flat band, not a card; its actions row sits under its own hairline as a footer). Scene cards are all one width (`.sp-scenes` is a grid of `--n` equal columns, at most 11rem each; a long location wraps to two lines), hairline-bordered, gold on the open one. The cast grid is **three columns** (two under 1100px, one under 680px) with a vertical hairline between them (`column-rule`); the boxes have a visible muted border, gold when focused. **Gold is only the open act, the open scene, line counts and Perform** (plus a focused box): the period tab underline is cream and the scene kicker muted.
  - **Tone** (the "tone" rules after the frame): the head and the strip sit on a darker recessed band (`--sp-well` #150E1C, bled to the window edges with a 100vmax box-shadow + clip-path), a control panel; the scene is a raised lighter card (`--sp-card` #2A1E36, an inner top highlight and a soft drop shadow). Acts: the open one cream, bold, gold underline; the rest dim plum (`--sp-dim`), the dots dimmer still. Scene cards: flat in the well with a thin border; the open one filled lighter (`--sp-card-2`), gold border and number, lifted 2px with a shadow. Cast: 5rem gutters and a brighter column rule (`--sp-rule-2`); an empty role is a dim italic box, a filled one a cream name on a quiet gold left edge, so a cast scene reads differently from an empty one across the room.
  - **Periods are always stored by name**: `ensurePeriods()` gives a production with none every taught period (and saves it); the dialog saves the ticked ids (never null). A copy is kept in this browser (`teacherpal.stagepal.periods.<id>`, `storedPeriods()`), which is what applies while the `period_ids` column is still missing (the migration not re-run).
  - **By scene has no sidebar.** Under the head, **the scene strip** (`nav#sp-strip`, `paintStrip()`, By scene only): a row of acts ("ACT I · ACT II …", always Roman numerals, `roman()`, as is every act label: the kicker "Act I, Scene 1", the cast list, the projector title, small tracked caps, the open act in gold; a click opens that act's first scene), and under it that act's scenes in a row (`.sp-sc`: the number "1.1", its location small beneath, a gold underline on the open one, a small crimson check once the selected period has performed it). **← → walk the scenes**, across acts (not while typing, in a dialog, or with the period tabs focused). `#sp-side` now exists only for By student's roster; `paintSide()` hides it in the other views and calls `paintStrip()`.
  - **The scene panel** (`#sp-main`, the full width of the window; it scrolls inside itself only when taller than the screen): the kicker "Act 1, Scene 1" in gold small caps, the location large in the serif, and **Perform**, the only gold button on the screen. Then **the cast grid** (`ul.sp-cast.sp-cast-grid`, three CSS columns filled down then across; hairlines between rows, no cell boxes). Each entry (`.sp-row`): the character (its line count in gold beneath; the name opens its lines), then the student's box. A cut role is struck through and dimmed, with Restore; Cut is a quiet text button on the row's hover. Under the grid, text links: Read the scene, Mark performed (for the selected period), Edit scene, Add a scene.
  - **Casting is typing** (no picker dialog, no student panel, no drag and drop: all removed, don't bring them back).
    - An empty role is a box, `input.sp-in` ("Unassigned"). Typing drops the matching students of the selected period under it (`matchesFor()`, the floating `ul.sp-sug`, fixed-positioned so nothing clips it): names starting with the text first, then a word starting with it, then containing it; each with "no roles yet" / "3 roles", or in crimson "already Sampson". The last row is **Use “<text>”**, a name that isn't on the roster.
    - **Enter** takes the highlighted match (↑ ↓ move it) and goes to the next role; **Tab** does the same (Shift+Tab goes back), so a scene fills top to bottom from the keyboard. Tab order is box to box: the character button, Cut, × and + are `tabindex="-1"`. Esc empties the box, or puts a name being changed back.
    - A filled name is a button (`.sp-name-btn`): click it to retype it (emptied + Enter clears it). A small **×** clears it; a small **+** adds a second student to the role (a co-cast, shown joined with &). Both show on the row's hover.
    - **Already in this scene never blocks**: a quiet crimson line under the box while typing, and "Ava is also Sampson in this scene" under the name afterwards.
    - State: `edit = { roleId, key, adding, active, input }` (the box being typed in; `key` = the casting being changed, by its page key `_k`, since ids change when a row saves). `commitEdit(input, move)`, `cancelEdit()`, `addCast(roleId, who)` / `removeCast(casting)` (optimistic; a removal waits for a casting still saving). A `who` is `{ student_id }` or `{ name }`; `whoName(c)` / `sameWho(a, b)` are how every view reads a casting.
    - **A typed name** is a casting with `student_id` null and `name` set (`addCastingName()`). It shows everywhere a cast name does (cast list, playbill, script), but has no role count and isn't in By student. Before `migration-stagepal.sql` is re-run it can't be saved and a status line says so.
  - **The script** (`stagepal-scripts.js`, found by the production's `play_key` and the scene's `act.scene`; `sceneScript()`; a custom play, or a scene renumbered away from the text, has none and every script view hides). `speakersFor(script, roleName)` maps a role to its speakers: the exact name first ("First Witch", "Capulet"; a parenthesis is a second try, "Peter (Servingman)"), then `ALIAS` (Abram → Abraham, Prince Escalus → Prince, Captain → Sergeant, Servingman → Servant…), then a crowd role takes every numbered one ("Citizens" → First Citizen, "Servingmen" → First / Second Servant). "ALL" speeches belong to nobody. `reindex()` keeps `I.speakers`, `I.lines` (role → lines, from the text's own line breaks) and `I.stuLines` (period|student → lines across the play, cut roles left out).
    - **Line counts**: a small gold "54 lines" under the character on every role row that speaks (a silent part has none).
    - **A character's lines** (`openLines()`, `#sp-lines-dialog`): click the character's name (not the rest of the row): just their speeches in the open scene, each under its cue (the speaker before and their last line, or the stage direction).
    - **Read the scene** (`openRead()`, `#sp-read-dialog`, a link under the cast): the whole scene, stage directions in italics, each speaker's name with the selected period's student beside it.
  - **By student**: the selected period's roster with role counts on the left ("none" in crimson), and the student's roles scene by scene, or the roles still open in that period.
  - **Cast list**: the selected period's page on cream paper; Print that period, or Print every period (one page each); plain black-on-white HTML in a hidden iframe.
  - **The play picker** (`#sp-empty`, `playCards()`; shown only with no production yet, or from ⋯ → New production…, `picking`, with a "← Back to <production>" link; a teacher with a production lands straight on it). A small serif "Put on a play" over **three posters in one row** (`.sp-poster`, 3:4, equal, centred; one column only under 600px): a thin gold rule inset from the edge, a flat three-tone inline-SVG motif in the upper half (`MOTIF`: a balcony arch with a crescent moon, a crown over a dagger, parted curtains on an empty stage), the title in the serif and a gold small-caps line ("A tragedy in five acts · 24 scenes", "Build it from scratch"). Behind them, crimson curtain drapes down both screen edges (`.sp-drape`, hard-stop folds) and one warm radial pool of light. Hover lifts a poster 6px and brightens its frame (200ms); a click lifts it (`.going`, 220ms) before the screen changes; transform and opacity only, none of it under reduced motion. **All plays**, the first item of the production select, returns to the picker (`picking = true`); there, a built-in play the teacher already has a production of says "In production · open it" and opens that production instead of making a second copy (`existingOf()`). ⋯ → New production… opens the picker as `picking = 'new'`, where every poster makes a new one. Otherwise every poster opens the production dialog (name, numbered if taken by `uniqueName()`, and periods; a built-in play with only one taught period is created at once); a built-in play's scenes + roles are copied from `STAGE_PLAYS`, Your own play then opens the scene dialog. Esc on the picker goes back to the open production; Esc in Perform goes back to the tracker. Students come from `getAllStudents()`.
  - **Perform** asks first **who's performing** (`#sp-perf-dialog`, `askPeriods()`: a checkbox per taught period, the open tab ticked, any number; skipped with one period). Then the page switches to `data-view="perform"`: the stage preview (16:9) over the host controls — Tracker, ‹ scene ›, **a toggle per period** (`#sp-perf-periods`, `.sp-pchip`; change who's on screen without leaving, at least one stays on; `perf.periods`, separate from the tracker's tab), Cast list switch, Mark performed (writes `scenes.performed` for **every** period performing; all done → unmarks them), ‹ backdrop › (saved to the scene after 900ms), the window buttons. Keys: ← → backdrop, Shift+← → scene, C cast list, P performed, S script. Full screen hides the controls (`.no-present`); keys still work.
  - **The script on the projector** (`#sp-script-toggle`, a switch in the host controls, key S; **off by default**, hidden for a play with no text): the playbill gives way to `.sp-script`, one speech at a time: the speaker's name highlighted (a crimson tag), the student(s) playing them for the periods on stage, any stage direction just before, the lines large, "12 / 104" and "Next: GREGORY". `scriptSteps()` splits a speech longer than 9 lines into pages. While it is on, **← → step speech by speech** (the backdrop keeps its ‹ › buttons); ‹ n / N › buttons do the same; a new scene starts at its first speech. The main tab sends the open step as `view.script` (`{ speaker, who, lines, dir, i, n, cont, more, next }`), so the projector shows only what it is sent.
  - **Several periods on the playbill**: with one period the view is `{ period, cast: [{ role, names }] }` (the playbill as before); with more it is `{ periods: ['Period 1', …], cast: [{ role, cols: [[names], …] }] }` and `renderStage()` draws `.sp-bill.multi`: the characters down the left, a column per period under its heading, hairlines between rows, type sized from the row count (`--n`). From three periods up, names are first name + last initial. The projector gets the same view over the channel, so it mirrors the host's selection.
  - **The stage** (`makeStage()` / `renderStage()`, the same in every window, its own look in every theme): backdrop layers that cross-fade in 600ms (a new `.sp-bd` fades in over the old, which is removed), a title cartouche (Cinzel) and a parchment playbill (role · dot leader · student, 1–3 columns by count, co-casts joined with &), all in container units (`cqh`). Cast hidden (`.clean`) = backdrop only. Cut roles are left off; empty ones show —.
  - **Backdrops** are inline SVG from `stagepal-backdrops.js`; ambient motion is `.sp-a-*` classes, transform and opacity only (drifting clouds and mist, candle flicker, torch/lamp glow, twinkling stars, swaying banners, the heath's lightning). Stopped by reduced motion and Reduce effects (the end of the StagePal block in `style.css`). Opacity attributes on an animated element are overridden by the animation: wrap it in a `<g opacity>`.
  - **Windows**: the main tab is the only writer and broadcasts `{ type: 'state', view, effects }` on `teacherpal-stagepal`; the full screen window says `here` every 2s (the host shows a green dot). `body.sp-popout` is in the themes' pop-out exclusion lists.
- **Leaderboard** (`leaderboard.html` + `leaderboard-popout.html` +
  `leaderboard.js`, the `scoreboards` table, `migration-scoreboards.sql`).
  **A standalone scorekeeper** for whatever is happening in the room: a
  game, a competition, anything with points. **Nothing feeds it**: Family
  Feud and Jeopardy have no End game and don't know it exists (an earlier
  version summed their games; that, `game-end.js` and its three tables are
  gone). Don't wire the games back in.
  - **A scoreboard** = `{ id, name, kind: 'teams' | 'students', sortMode:
    'score' | 'order', periodId, buttons, startScore, entries: [{ id, name,
    score, members, sid?, pid? }] }` (`fromRow()` / `normEntries()` in
    leaderboard.js; `pid` marks a Period vs period entry, so the card says
    "3 classes"). Several per teacher, named, kept across days; the list is
    newest `updated_at` first, and the one open is remembered in
    `teacherpal.leaderboard.board` (this browser).
  - **The home screen** (`#lb-home`, `data-view="home"`, where the page
    always opens; it fits 1366×768 without scrolling, and scrolls inside
    itself when it can't): the title (Russo One), the scoreboards as cards
    (`.lb-bcard`, `aria-pressed` on the picked one: name, "4 teams ·
    today"; two rows, then they scroll; double-click opens one), the picked
    one's **top three, big** (`#lb-trio`, 2nd · 1st · 3rd; an open place is
    a faint "—"), or one block saying why not ("No points yet" with the
    names, "Nobody on it yet", not set up), a meta line ("4 teams · updated
    today"), **Keep score** (`#lb-go`, primary) and, under it, Projector
    window and Edit. Below a hairline, **New scoreboard**: the presets
    (`#lb-presets`, `PRESETS` in leaderboard.js), one row of seven small
    cards (icon, name, one line), wrapping on narrow screens; there is no
    other New button. **With no scoreboards yet** (`.lb-home.is-empty`) it
    is the title, one line ("Teams or students, for a game, a competition,
    anything in the room.", `#lb-tagline`) and the presets, centred.
  - **The presets** (each opens the setup dialog, titled with its name and
    line, its fields filled in; the save button says **Start**):
    - **Two teams** (Team 1, Team 2) and **Four teams** (Red, Blue, Green,
      Gold), with the optional Split the class.
    - **Whole class**: a period select; every student on its roster, one
      entry each (absent or not), reloaded when the period changes.
    - **Table groups**: a period select; `tableGroups()` reads the
      period's active seating chart (`getActiveSeating()`, geometry from
      `room.js`, which the page loads): desks whose boxes touch or nearly
      touch (0.6 grid units) are one cluster; each cluster with someone
      seated is "Group n" with those students as members, front row first,
      left to right. A line says how many students have no seat, or that
      the period has no chart.
    - **Period vs period**: one entry per taught period (Periods I teach),
      named after it, no class select.
    - **Teacher vs class**: the teacher's display name and "The class".
    - **Blank**: the Teams / Students choice and everything below.
    The name defaults to "Table groups · Period 3 - English 9" for the
    period presets, else "<preset>, Nov 6" ("Scoreboard, Nov 6" for Blank).
  - **Setting one up** (`#lb-setup`, `draft` in leaderboard.js; also Edit
    on an open one, which can't change the kind): a name, a class select
    (`fillPeriodSelect`), the entries under **On the scoreboard**, then
    **Scoring**:
    - **Starting score** (default 0): every entry starts there, and Reset
      scores goes back to it; entries added later in Edit start there too.
    - **Buttons on each row**: +1 +5 +10 −1 (default), +10 +25 +50 −10,
      +100 +200 +500 −100, or **Your own** (up to six whole numbers, not 0,
      typed with commas; anything else shakes). Rows show them lowest first.
    - **Order**: By score / Entry order (also switchable while scoring).
    - **Teams**: **+ Add team** (up to 200; not for Period vs period or
      Table groups), × removes one (not the last). **Split the class into
      these teams**: today's present students (the `attendance` table,
      else the absent cache), shuffled and dealt round the teams; each team
      then shows its students as chips, and a chip click moves that student
      to the next team. **Clear the names** empties them.
    - **Students**: **Add the class** (Blank only; the whole roster,
      skipping anyone already on it, each carrying `sid`) and/or a box of
      typed names, one per line (Enter adds, Shift+Enter a new line, a name
      already there is skipped); each is an editable row with ×.
    - Start saves it (`createScoreboard`) and opens it; Edit's Save is one
      undoable change (buttons, starting score and order included).
      **Delete scoreboard** (confirm) is in Edit's footer.
  - **Keeping score** (`data-view="score"`): the head is ‹ (home; Esc does
    the same, except from a dialog or a field, or the Esc that just left
    full screen), the name in Russo One, the save state (Saving… / Saved /
    "Not saved, retrying" in crimson), then **By score / Entry order**
    (`.lb-tabs`, `aria-pressed`, saved on the board), **Undo**, **Reset
    scores** (confirm; everyone back to the starting score, the names stay;
    disabled when they all are), **Edit**, and **Projector window** (primary). Then one big row per
    entry (`.lb-entry`, `#lb-entries`, a size up with ≤ 6 entries): the rank,
    the name (a team's members by first name under it), the score (Russo
    One, crimson ink when negative), the board's buttons (**−1 +1 +5 +10**
    by default), a box for **any
    amount** (Enter applies it; "-3" or "−3" takes away; anything else
    shakes), and ⋯ = the entry dialog (`#lb-entry`: rename, set the score,
    **Remove** with a confirm).
    - **Fast**: a click changes the score at once (it bumps, and the amount
      floats up off it, `.lb-delta`). **In score order the rows wait**:
      `holdUntil` keeps them where they are until 1.3s after the last
      click, then they slide to their new places (FLIP), so a row never
      jumps out from under the next click. The projector re-sorts at once.
    - **Ranks**: by score, ties share a rank (1 1 3). The top three ranks
      get `data-medal` (gold / silver / bronze: crimson first, violet second
      and third, a filled badge and a tinted row), **unless everyone is
      level** (a fresh board at 0 has no medals).
    - **Undo** (Ctrl+Z, `act()` / `doUndo()`): a snapshot stack of the open
      board, every change one step (points, an edit, a removal, a reset,
      Edit's Save); its tooltip names the step ("Undo +5 Owls"). Cleared when
      another board opens.
    - **Saving is automatic**: every change marks the board dirty and saves
      250ms later (`updateScoreboard`, one PATCH of the whole row, one save
      at a time, retried every 4s on failure); `beforeunload` warns while one
      is pending. Coming back to the tab reloads the list unless something
      is pending or a dialog is open (another device's changes show up).
  - **The standings alone** (`.lb-show`, `paintShow()`, shared by full
    screen and the projector window; the "standings, alive" rules in the
    Leaderboard block). Both windows draw from the same state and animate
    from the difference to what they last showed, so the projector moves
    with the host. **Motion is transform and opacity only** (Web Animations
    from leaderboard.js; no filters, no animated shadows).
    - **Up to six entries are blocks** (`BLOCK_MAX`, `.lb-blk`, tuned for
      four teams): side by side, highest first, the name large and the score
      much larger (sized from the block by container units and the score's
      length, `data-len`), a bar in the team's colour on top (`teamColor()`:
      a colour word in the name, else by position). Nothing scrolls.
    - **More than six are rows** (`.lb-srow`, 2–4 columns by count), with
      the same medals and egg, smaller.
    - **Medals here are real gold / silver / bronze** (the host's score rows
      keep crimson / violet): a metallic gradient frame, a medal disc with
      the rank in the corner; 1st is 6% larger with a **crown** above it.
      No medals while everyone is level.
    - **The goose egg** (`data-egg`): an entry on 0 **once someone has
      scored** goes dusty grey, shows a cracked egg instead of 0, and (blocks)
      a tumbleweed rolls along the bottom every 7.5s. A fresh board at 0 has
      no eggs. On its first points the egg's halves fly apart and the block
      pops back (`crack()`).
    - **A score change**: the number counts to its value over 500ms
      (`countTo()`), the block pulses once in its colour (`pulse()`), and
      blocks that change places slide past each other in 400ms (`flip()`).
    - **A lead change** (`leadChange()`): the old leader's crown lifts off,
      then the new leader's block rises, the crown drops onto it and a
      shimmer crosses its gold frame once.
    - **Reduced motion** (`reduced()`: the OS setting, or the app's Reduce
      effects read from its localStorage cache, since the projector has no
      shared.js): every state change still happens; reorders are instant,
      the rest are fades, and the tumbleweed stops.
    - Helpers in this section must not reuse the host's names
      (`makeRow`, `.lb-num` are the score rows').
    - **Full screen** (`body.present`, the app's one big-screen mode; the
      home, head and rows are `.no-present`).
    - **The projector window** (`leaderboard-popout.html`, `body.lb-popout`,
      `window.open(…, 'teacherpal-scoreboard')`): the **two-screen** setup
      the games use. The main tab is the only writer and broadcasts `{ type:
      'state', board: { name, sortMode, entries: [{ id, name, score }] } }` on
      `BroadcastChannel('teacherpal-scoreboard')` on every change; the window
      posts `request-state` on opening, `here` every 2s and `bye` on
      `pagehide`, and the Projector window buttons show a green dot while it
      was heard in the last 7s. No shared.js there, so no login and no
      Supabase; F or a double-click toggles its full screen. It's in the
      themes' pop-out exclusion lists with the games' windows.
  - **Before `migration-scoreboards.sql`**: the home says "Not set up yet",
    a status line says to run it, and New / Keep score are disabled.
  - **Its own look, purple and crimson** (not Family Feud's blue and gold
    or Jeopardy's board blue; the same in every theme, top bar and dialogs
    included: the `--lb-*` tokens at the top of the "Leaderboard" block in
    `style.css` also re-point the shared tokens inside `.leaderboard-page`,
    `dialog.lb-dialog` and its top bar). Ground `#1E1030`, panels
    `#2A1745`, borders `#43265E`, text `#F4ECFF` (14:1 on the panel), muted
    `#A890C4` (5.7:1). **Crimson `#E03A5C`** and **violet `#9B5DE5`** are
    fills and edges only (both are under 4.5:1 as text on the panel); as
    text they use `--lb-crimson-ink` `#FF8FA3` (7.4:1) and
    `--lb-violet-ink` `#C9A6FF` (7.9:1); under white text their deeper
    fills, `--lb-primary-fill` `#C42F51` (5.4:1) and `--lb-violet-fill`
    `#7E45C9` (5.9:1). Display face **Russo One** (loaded by the page and
    its window), for the titles, the scores and the ranks only. **First is
    crimson, second and third violet** (the `data-medal` values are still
    gold / silver / bronze).
  - **Built on shadcn/ui's design system, in plain CSS** (no npm, nothing
    from the package is loaded; it is scoped to this screen, so the rest of
    the app is untouched). The Leaderboard block's tokens use shadcn's
    names: `--lb-background`, `-foreground`, `-card`, `-muted`,
    `-muted-foreground`, `-accent` (the hover surface), `-primary`
    (crimson), `-secondary`, `-border`, `-input`, `-ring` (violet).
    Its scales: spacing `--lb-1` … `--lb-16` (0.25rem steps), radius
    `--lb-radius` 0.625rem with `-sm` / `-md` / `-lg` / `-xl`, shadows
    `--lb-shadow-xs` … `-lg` (alphas raised for the dark ground), type
    `--lb-text-xs` … `-7xl` with shadcn's line heights, weights 500 / 600
    / 700 (Rajdhani has no 400 here). **Text is one step up from shadcn's**
    (base where shadcn uses sm): Rajdhani runs small and this is a projector
    screen. Components with shadcn's anatomy: `button.lb-btn` +
    `lb-btn-primary` / `-secondary` / `-outline` / `-ghost` + `lb-btn-sm`
    / `-lg` / `-icon` (a button keeps its variant when `aria-pressed`; the
    +1 / +5 / +10 are secondary, −1 outline); `.lb-badge`; cards (the
    scoreboard cards, the top-three tiles, the score and standings rows);
    the two-way toggle (`.lb-tabs`: a muted list, the pressed button
    raised); the select, inputs and textarea (1px input border, a 3px
    violet focus ring); the dialog. **Restraint**: flat fills, one 1px
    border, no gradients, glows, text shadows or page texture; the one solid
    crimson button per screen is the primary action. No monospace
    (`--font-mono` is the body face on the page and in its dialogs, with
    tabular figures), no copy narrating the controls. **One scrollbar**:
    the rows scroll, the page doesn't (under 900px the page scrolls instead,
    and each row's buttons drop under its name).
- **Noise Meter** (`noise.html` + `noise-popout.html` + `noise.js`). One
  `.noise-stage` `.hud-box` that fills the page (`flex: 1`, up to 80rem
  wide, rows `auto 1fr auto` with the meter centred in the middle one; the
  reading is `clamp(3rem, 22vh, 14rem)`, the bar `clamp(1.5rem, 6vh,
  4rem)` tall): the `.seg` of activity presets (Silent work /
  Partner talk / Group work — each moves both zone handles), then the
  `.noise-meter` (huge mono reading + `dB≈` unit, the level bar, the
  QUIET / OK / TOO LOUD scale under its bands, and the zone word), then
  `.noise-foot`: **one
  footer row** (`.noise-foot-row`, flex-wrap) of Start/Stop, the chime
  `role="switch"` and "Full screen window" · **the two range handles side by side**
  (`.noise-zones`, two columns; compact labels "Quiet" / "Too loud", the full
  meaning in each `title` / `aria-label`) · full screen. **The handles stay
  on the main page, not in a settings dialog** (asked for explicitly). Under
  the row, one short privacy line ("Audio never leaves this browser.") whose
  `?` opens `#noise-privacy-dialog` with the full text. The presets share
  `.noise-head` with `#status` (right-aligned inside the card: just
  "Listening" while on, cleared on Stop because the zone word says "Mic
  off", errors in red). The chime's `.when-off/.when-on` rules are scoped to
  `#noise-mute`, so the full-screen button keeps the app-wide icon swap.
  **Measurement**: `getUserMedia({ audio: { echoCancellation: false,
  noiseSuppression: false, autoGainControl: false } })` — those three would
  normalise away the thing being measured — into an `AnalyserNode`
  (`fftSize` 2048). Each poll takes the RMS of `getFloatTimeDomainData`,
  converts to dBFS, and maps −70..0 dBFS onto a **35..95 display scale**
  (`DB_MIN`/`DB_MAX`); thresholds use the same units. It is a repeatable
  relative level, **not calibrated SPL**, and the page says so.
  **Smoothing** is a 500ms rolling average (`SMOOTH_MS`) so a cough or a
  dropped book doesn't spike the room. **Zones**: below `quiet` →
  `quiet`, below `loud` → `ok`, else `loud`; `data-zone` on `.noise-meter`
  drives every colour (`--noise-quiet/ok/loud`, defined per theme).
  **"Too loud"** needs `LOUD_HOLD_MS` 3000 of continuous red before
  `data-alert="1"` (flashing red reading + ringed bar) and a two-note Web
  Audio chime, rate-limited to one per 12s and skipped when muted.
  **Polling is `setInterval(50ms)`, never rAF** — rAF stops in a
  backgrounded window, which is exactly the pop-out-on-the-projector case;
  a timer only throttles to ~1s there. **Pop-out**
  (`window.open('noise-popout.html', …)`) is read-only and fed over
  `BroadcastChannel('teacherpal-noise')` at ~10/s; it never opens a mic of
  its own and shows "Press Start on the Noise Meter tab" when no state has
  arrived for 2s. **Mic lifecycle**: opens only on Start; Stop and
  `pagehide`/`beforeunload` stop every track and close the AudioContext.
  Nothing is recorded, buffered or uploaded — each poll reads the live
  signal and discards it. Settings (preset, both handles, mute) live in
  `teacherpal.noise.settings`; dragging a handle sets the preset to
  `custom`. Full screen hides the chrome (`.no-present`) and scales the
  reading/bar/zone word for the room.
  **The level bar** (every theme; the "level bar" rules at the top of the
  noise block, its look in each theme block's `--noise-bar-*` tokens): one
  continuous `.noise-bar` track filling left → right. **It is on a
  zone-aligned scale, not raw dB**: `levelFrac()` maps the smoothed reading
  so the quiet band fills 0–30%, OK 30–70%, and the room above "too loud"
  70–100% (`QUIET_AT` / `LOUD_AT` in `noise.js`); the threshold markers
  `#mark-quiet` / `#mark-loud` therefore sit at 30% / 70% in CSS, and the
  fill crosses one exactly as the zone changes. `renderLevel()` sets
  `--level` (0..1) on `.noise-meter` every poll (and `--rise` for the
  ghost). `.noise-fill` is a **full-width gradient revealed by `clip-path:
  inset(0 (1 − level)·100% 0 0 round …)`**, so the gradient's stops sit on
  the boundaries and the leading edge always wears the current zone's
  colour; clip-path and the rider's `left` ease 260ms linear between polls,
  so it glides instead of stepping (kept under reduced motion — it is the
  reading). `.noise-rider` (added by `buildMascot()`) rides the edge; the
  bar's height is `--bar-h`. Per theme:
    - **default**: an instrument. Tick marks (`::before`, short every 5%,
      long every 10%), a thin bright fill down the middle (`inset: 36% 0`),
      and a glowing cap line in the zone colour as the rider.
    - **pink**: lavender → pink → rose-red on a pale blush track with a
      glossy top, and a heart at the tip that bobs. It replaced the old
      row of hearts.
    - **halloween**: a glowing potion / ember trail (witch green → candle →
      pumpkin) in a dark purple vial with an inner glow, and a dark bat at
      the tip that flaps. Once it's too loud the trail glows orange and
      flickers like flame (`nh-flame`, stepped brightness).
  **pink skin — the bunny IS the meter** (the "Noise Meter — pink skin"
  block after the noise rules in `style.css`). `buildMascot()` in `noise.js`
  puts `.nm-stage` (one inline SVG, viewBox 0 0 200 200, built from
  `MASCOT_SVG`) at the top of every `.noise-meter`, page and pop-out alike
  (and halloween's `.nh-stage`, below). Outside pink it is `display: none`.
  **The mascot layout is shared by pink and halloween** (rules under
  `:root:is([data-theme="pink"], [data-theme="halloween"])`, at the top of
  the pink skin block): `.noise-scale` and `.noise-unit` hide; the reading
  is small and muted, shown as "~55" (the `~` is a `::before` while
  running); flex `order` stacks mascot (`.noise-mascot`) → level bar
  (`min(40rem, 92%)` wide) → zone word → reading. The card fills the page (`flex: 1` in
  `main.page`'s flex column, up to 76rem wide) and is itself a flex column
  of head · meter · foot, the footer on a hairline; the meter takes the
  leftover height and `.noise-mascot` (`flex: 1 1 0` + `aspect-ratio: 1`)
  grows into it. Full screen drops head and foot (`.no-present`) and the
  mascot takes their space too. Pink's zone word is Comfortaa, a solid
  `--noise-loud` pill while `data-alert="1"`. **Poses are pure CSS off `data-mood`** on
  `.noise-meter`:
    - `off`: asleep, greyed.
    - `quiet`: asleep (closed eyes, relaxed ears, head tipped, a breath), z's,
      a mint glow.
    - `ok`: awake (open eyes, ears up with a wiggle, a bob), floating hearts,
      a pink glow.
    - `loud`: paws up over its ears, ears pressed flat, wide worried eyes, a
      wobbly mouth, a shake. The fur, inner ears and blush warm to the
      `--nm-*-hot` coral, a warm glow, stars and sweat drops. Alert shakes
      harder and pulses the glow.
  **`state.mood` is the zone debounced by `MOOD_HOLD_MS` 600** (main window
  only, broadcast to the pop-out), so a reading on a boundary can't flicker
  the pose. Zones, the 3s hold and the chime are unchanged. Every pose change
  is a transition. Under reduced motion the loops stop, but the
  opacity/fill crossfades are exempted from the app-wide `transition: none
  !important`. SVG transforms use
  `transform-box: view-box` with origins in viewBox units, and each fx item
  has its own `<g>` so its animation never overrides its placement. The
  radial glows fade by `stop-opacity`, never to `transparent`: SVG gradients
  don't premultiply, so that goes grey. The presets are pill buttons (a
  heart on the checked one). The colours are `--nm-*` tokens in the pink
  block, and pink's `--noise-ok` is the accent. The pop-out isn't a flex
  layout, so there `.noise-mascot` is `flex: none` at `min(100vh − 11.5rem,
  92vw)`. The pop-out loads Comfortaa and Pirata One.
  **halloween skin — a ghost rising from a grave** (the "Noise Meter —
  halloween skin" block right after pink's). `GHOST_SVG` (viewBox 0 0 240
  240) is a static scene — a weathered headstone with RIP and a crack, a
  crooked wooden cross, grass tufts, a rounded mound with the grave's dark
  mouth — and the ghost. **Its height IS the level**: `renderLevel()` sets
  `--rise` on `.noise-meter` to `levelFrac()` (−0.45 with the mic off =
  fully sunk), and `.nh-rise` is `translateY((1 − rise) × 120)` on a 450ms
  ease, so it rises and sinks with the room instead of stepping. Quiet
  (0–0.3) only the head is out; OK (0.3–0.7) it's half risen; too loud
  (0.7–1) it's all the way up. The ghost sits in a group clipped at the
  grave's mouth (`#nh-clip`, y < 207), and the front lip of the mound is
  drawn over it, so it really comes up out of the ground; its tattered tail
  strands fade into the hole (`#nh-g-wisp`). Its opacity climbs with
  `--rise` (0.4 → 1). **Per mood** (`data-mood`, debounced like pink's):
    - `quiet`: eyes closed, a slow drift, pale blue-white.
    - `ok`: a friendly face with blush, a gentle hover, warm bone.
    - `loud`: arms thrown up (rotated 88°), a wailing mouth that pulses,
      hot orange, a drop-shadow glow, a big orange aura over the whole scene,
      and a shake. The three bats (two on the headstone, one on the cross)
      spread their wings and scatter off-screen, staggered, then fly back
      when it calms down.
    - `alert`: a harder shake, a pulsing aura, and the zone word (Pirata One,
      `--font-spooky`) becomes a solid pumpkin pill with a glow.
  Wisps peel off its sides as it rises. The colour shift is smooth because
  `--nh-ghost` / `--nh-glow` are registered with `@property` (`<color>`) and
  transitioned on the meter; every ghost colour reads them (gradient stops,
  arms, wisps, glows). Parts inside the moving ghost and the bats use
  `transform-box: fill-box` (view-box origins wouldn't follow the ghost).
  Colours are `--nh-*` tokens in the halloween block. Under reduced motion
  the loops stop and the bats only fade, but the rise and the colour/face
  crossfades keep their easing. **Testing animations in headless Edge**:
  `--virtual-time-budget` freezes transitions, so a theme or mood set after
  load is caught mid-transition (wrong colours, a ghost still sunk). Drive
  it over the DevTools protocol in real time instead.
  **thanksgiving skin — a turkey** (the "Noise Meter — thanksgiving skin"
  block). `TURKEY_SVG` (viewBox 0 0 200 200) in `noise.js`, built as
  `.nt-stage` beside the bunny and the ghost, uses the shared mascot layout
  (thanksgiving joins every `:root:is([data-theme="pink"],
  [data-theme="halloween"], …)` selector). Nine tail feathers, each turning
  about (100, 130) by `rotate(--o × --fan) scale(--flen)`, so the fan opens
  as one transition. **Per mood**:
    - `quiet`: sitting low, head tucked, eyes half shut (closed arcs), tail
      folded (`--fan` 6°), a slow breath, z's.
    - `ok`: head up, bright eyes, tail half fanned (14°), a little bob,
      leaves drifting by.
    - `loud`: tail fully fanned (21°, full length), chest puffed
      (`scale(1.09, 1.06)`), wide eyes with raised brows, the beak open
      mid-gobble, the wattle swinging and going hotter red, "GOBBLE!" and
      shout lines, the whole bird vibrating (`nt-vibrate`).
    - `alert`: a harder vibrate, a pulsing glow, and the zone word a solid
      orange pill.
  **The level bar is a feather**: a quill line and barbs over a sage →
  amber → orange → cranberry fill, with an acorn (`--noise-rider`) riding
  its tip and rocking. Colours are `--tk-*` tokens. Under reduced motion
  the loops stop, but the fan and the face crossfades keep their easing.
  **winter skin — a snow globe** (the "Noise Meter — winter skin" block).
  `GLOBE_SVG` (viewBox 0 0 200 200) in `noise.js`, built as `.nw-stage`
  beside the others, on the shared mascot layout (winter joins every
  `:root:is(…)` selector). A glass globe on a wooden base with a plaque; a
  tiny village inside (three houses with lit amber windows, pines, chimney
  smoke) under a night sky. **It reads `--level` directly, not the
  debounced mood**, so it always answers the room: the settled snow pile on
  the floor lifts away (`scaleY` from level 0.3), a gentle drift fades in
  from 0.3, a swirl from 0.55, a blizzard and a white haze from 0.7 that
  all but hides the village. The globe shakes with an amplitude computed
  from the level (`--shk` on the meter, `clamp((level − 0.5) × 9, 0, 4.5)`
  degrees) and the base rattles once loud. Quiet: nothing moves (the flake
  animations are paused outside `ok` / `loud`). Off: greyed. Alert: the
  zone word a solid red pill. **The level bar** is an icy tube (pine → ice
  → amber → red) with a snowflake (`--noise-rider`) at its leading edge,
  turning slowly. Colours are `--sg-*` tokens. Under reduced motion the
  shake and the falling stop; the layers still fade in with the level.
- **Attendance view (`attendance.js`) — the Attendance screen.**
  `.attendance[data-mode="full"]` is a grid `minmax(0,1fr) clamp(19rem, 26vw,
  26rem)` — the `.att-chart` box on the left, `.att-side` (counts card with
  Copy / Reset / save state, then the lists box) on the right; the chart
  header holds PERIOD, DATE + TODAY, the seated note, FIRST NAMES and
  EXPAND. (A 'compact' mode once fed the hub; only 'full' is used now.)
  - **Period**: `#period-select`, **no AUTO chip** (removed on purpose, like
    Bathroom's). It follows the bell (`followBell` starts true): while the
    date is today, every clock tick calls
    `suggestedPeriod(now, sched, n => byNumber.has(n))` — the bell period
    happening now if a roster period maps to it (`parsePeriodName`), else the
    next taught period, else the last one — and switches the select when it
    changes. Changing the select by hand stops that for the session; a
    reload follows again. `#att-date` (defaults to today) views
    or fixes any past day; a TODAY chip appears when it isn't today, and the
    bell never moves a past date.
  - **Chart** (`.hub-chart` > `.hub-room`): the period's active arrangement's own desks (`getActiveSeating()`, loaded per period) drawn with the
    same `.piece / .seat / .seat-label / .desk-block / .table-top /
    .piece.front` markup as the builder (geometry from `room.js`), scaled by
    `fitRoom()` (centred, dot grid scaled to match, re-fit by a
    `ResizeObserver`). **Full mode** fits `roomBounds` (whole room, zoom
    0.2–2.4, 12px margin). **Compact mode crops to what matters**:
    `fitBounds()` takes only pieces with an occupied seat — no teacher desk,
    empty desks or front marker — with a 4px margin and zoom up to 4, so the
    seats get the whole panel (~0.75 zoom at 1366px). Compact seat labels
    are sized by `fitLabels()` → `fitSeatLabel()` (room.js): starting at
    `LABEL_PX` 18px in room units, wrapped between words and shrunk to fit
    the seat, never below `LABEL_MIN` 13px (then an ellipsis); the full mode
    starts from the CSS size and fits the same way — so names land at 11–14 screen px on a
    laptop; if that ever gets too small, widen the column, don't shrink
    the text. The state ring is 2px / the A·T badge 12px so both survive
    the scale-down. Read-only: no drag, no rotate, no palette. Occupied seats
    are `<button class="seat taken" data-student>`; labels counter-rotate
    via `labelStyle`. **Names**: the FIRST NAMES chip (default on, saved in
    `teacherpal.hub.firstNames`; the compact view has its own key
    `teacherpal.hub.firstNames.compact`, also default on) shows first names only, disambiguating
    shared first names with a growing last-name prefix exactly like Create
    Groups; off = "First L." for everyone. Students who have no seat appear
    in a `.att-tiles.small` "NOT SEATED" strip under the room so they can
    still be marked. Header right shows `SEATING 27/27 SEATED`.
  - **Expand** = the shared full-screen mode (the chip is
    a `[data-fullscreen]` button, EXPAND ↔ EXIT via `.when-off/.when-on`; F
    and the top-bar button do the same). In `body.present` the side column
    narrows, the chart fills the rest, and `#exp-counts` (P / A / T) shows
    in the chart header. Attendance clicks work identically in both sizes.
  - **No chart yet** (no room pieces, or nobody seated for the period): the
    roster is a `.att-tiles` grid of `.att-tile` buttons (same
    `data-student` / `data-status` contract) and the header reads
    `ROSTER NO SEATING CHART · BUILD ONE` linking to `seating.html`.
    Empty states (`.chart-empty`) link to Rosters.
  - **Click to cycle**: one delegated click handler on `.dash-left` for any
    `[data-student]` → `cycle(id)`: none → `absent` → `tardy` → none.
    Marking stores `{ status, at: now }`; tardy `at` is shown as "9:42 AM"
    in the list and in the copied text. State is painted purely through
    `data-status` on every element for that student: absent = 45% opacity,
    `--att-absent` (danger red) outline/inset ring and soft fill; tardy =
    `--att-tardy` (amber #F5B84B) outline and soft fill; both get a mono
    `::after` badge (A / T) tucked into the top-right corner. Tokens
    `--att-absent(-soft)` / `--att-tardy(-soft)` sit in the HUD block. A
    `.dash-legend` line explains the colours and the click.
  - **Side column**: `.att-card` = `.att-counts` "**23** present · **2**
    absent · **2** tardy" (present = roster − absent − tardy; red / amber
    numbers) plus the action row; `.att-lists-box` (`flex: 1`) = two
    `.att-list`s, ABSENT nn **above** TARDY nn, each the column's full width
    and only as tall as it needs (scrolling only when both don't fit). **One
    compact line per student** (0.95rem, 22px rows): a small muted roster
    number (`rosterNumbers()`), a `·`, the name (ellipsis if it must, full
    name in `title`) and, for a tardy, its time in amber mono on the right;
    sorted by roster number so they go into Aeries in order; "none" when
    empty. The size is set twice, in the block and in the Type system block
    at the end (which wins). Change both. Under 900px the lists grow with
    the page instead of scrolling. Actions (full
    mode): **Copy list**
    (writes `Absent: 2 · A, 22 · B / Tardy: 8 · C (9:42 AM)` with "none" for empty
    sides via `navigator.clipboard`, textarea fallback, and echoes it in
    `#status`), **Reset attendance** (confirm → `marks = {}` → immediate
    save) and the mono `.save-state` (SAVING… / ● SAVED green / NOT SAVED
    red). `beforeunload` warns while a save is pending.
  - **Persistence**: every click calls `scheduleSave()` — 500ms debounce,
    then `saveAttendance(periodId, date, marks)` and, when the date is
    today, `writeAbsentCache(periodId, absentIdsOf(marks))` so Create Groups
    and Seating see the same absentees. `loadPeriod()` fetches students,
    the active arrangement (desks + seats) and the day's attendance in parallel, drops marks for
    students no longer on the roster, and guards against stale responses
    with a load sequence number. If the table is missing the page says
    "run migration-attendance.sql" and still shows the chart.
- **Schedule model — `schedule.js` (West High bell schedules).**
  `SCHEDULES[key]` = `{ name, short, segments }` built from `P(n, start,
  end, note?)` (a class period) and `B(label, start, end)` (Lunch / Break /
  Activity), 24-hour `'HH:MM'`, listed in clock order. Keys: `early_release`
  (Monday default), `regular` ("Tues–Fri", Tue–Fri default), `minimum`,
  `double_second` (two period-2 segments whose `note` names the assembly
  half), `homecoming`, `finals` (`pairs['1-2'|'3-4'|'5-6']`, two 120-min
  periods + break), `no_school` (no segments). `scheduleFor(key, pair)`
  flattens finals into `{ key, name: 'Finals · Periods 1/2', short, segments,
  finalsPair }`. **Resolution**: `resolveSchedule(date, overrides)` — a row
  in `schedule_overrides` whose `date === dateKey(date)` always wins;
  otherwise `defaultScheduleKey` (Mon → early_release, Tue–Fri → regular,
  Sat/Sun → a synthetic `weekend` schedule with no segments). **Classes**:
  `teachingMap(periods)` → `Map<bellPeriodNumber, course>` via
  `parsePeriodName("3rd Period - English 9")` = `{ n: 3, course: 'English
  9' }` (also "Period 6", "P3 Biology"; unparseable names are skipped).
  **Status** `scheduleStatus(now, sched, teaches)` → `{ state, label, parts,
  text }` with `text = [label, ...parts].join(' · ')`:
  `PERIOD 3 · ENGLISH 9 · 22:14 REMAINING` (course, or `PREP` for a period
  not on the roster; assembly halves add `1ST ASSEMBLY`), `LUNCH · 39:40
  REMAINING` / `BREAK` / `ACTIVITY`, `PASSING · 4:32 to Period 4` (also to
  Lunch), `BEFORE SCHOOL · Period 1 in 1:12:00` (counts to the first period
  actually taught, else the first bell), `SCHOOL DAY COMPLETE`, `WEEKEND`,
  `NO SCHOOL`. `formatCountdown` is `h:mm:ss` over an hour, else `m:ss`.
  States: `period | break | passing | before | after | weekend | no-school`.
- **Schedule page** (`schedule.html`, nav tab "Schedule" after Rosters in
  the setup group; also linked from the hub's SCHED stat). Two cards in
  `.schedule-layout` (30rem + 1fr, stacks under 900px). **Schedule
  overrides**: a `.today-line` (today's schedule, "(override)" / "(weekday
  default)", and the live status), the weekday-default hint, an `.ov-form`
  (date input defaulting to today, schedule select from
  `SCHEDULE_OPTIONS`, a finals-pair select shown only for Finals, optional
  note, "Save override" = upsert on date) and the `.ov-list` of `.ov-row`s
  (date · schedule name + note · trash icon-button with a confirm; past rows
  at 45% opacity, today's row pink-ringed). **Bell schedules**: a select of
  all eight schedules (five + three finals pairs, opening on today's), a
  `.chip` saying "Monday default / Tue–Fri default / By override only", and
  a `.bell-table` (Block · Time in the printed 12-hour form via `fmt12` ·
  Class from the roster or italic "Prep"; break rows muted; the segment
  happening right now gets `.live` with a pink left bar). Re-renders every
  second. If the table is missing the page shows a "run
  migration-schedule-overrides.sql" error and still renders the reference.
- **Create Groups page** (`groups.html`; the nav tab and hub panel also say
  "Create Groups"). **Three panels across the top, results below.**
  `.groups-panels` (`.no-present`) is a 3-column grid (`--ctl: 2.2rem`,
  one column under 900px) of `.gp-panel` cards, each headed by a small
  tracked `.gp-title`:
    1. **Group size** — the `.seg.mode-seg` "Groups" / "Per group" toggle
       and the number input, nothing else. The number's meaning lives in
       its `aria-label` / `title`, kept in sync by `updateSummary()`,
       which also sets `min` 1 vs 2.
    2. **Roster** — the period select, the one-line `#roster-summary`
       ("26 present · 1 absent · 2 sitting out", also written by
       `updateSummary()`) and **Edit Roster**. **The roster list itself is
       not on the page**: the full per-student panel lives in
       `<dialog id="attendance-dialog">` and closing it returns to the
       summary.
    3. **Options** — **Formula**, the **Follow rules** `role="switch"`
       (`#btn-use-formula`, moved out of the settings dialog), the gear
       and the full-screen button.
  **The three are deliberately identical boxes**: `1fr` columns (equal
  width), grid stretch (equal height), one `padding: var(--space-4)`, and
  `grid-template-rows: auto 1fr` + `justify-items: center` so every title
  lands on the same line and every panel's `.gp-body` is centred in the
  space beneath it. Measured at 1280×720: all three 388×88 with
  `titleT: 90` and `bodyMid: 131`. Keep new controls inside a panel's
  `.gp-body` or the symmetry breaks.
  **The primary action sits between the panels and the stage.**
  `#btn-shuffle` lives alone in a centred `.shuffle-row` (16rem × 3.3rem,
  accent glow), reading **Create Groups** then **Reshuffle**. That row is
  a **sibling of `#stage`, never inside it** — keeping it out of the stage
  is what stops it drifting when the cards appear (the old "button floats
  at the bottom" bug), and being content-sized (`flex: 0 0 auto`) it lets
  the stage keep all the remaining height. Measured: the row stays at
  `top: 177` across loaded / created / reshuffled.
  **`.stage` is just the results** and takes every pixel under it
  (`flex: 1 1 auto`, one `1fr` row) so the group cards are the focus.
  `.results` is `repeat(auto-fit, minmax(11rem, 1fr))` — auto-fit collapses
  the tracks it doesn't need, so six groups land on **one row** and the
  page fits 1280×720 without scrolling (full screen uses the same minimum
  for the same reason). With cards up, `.stage.has-groups .results` uses
  `repeat(var(--cols), …)`: `balanceColumns()` in `groups.html` finds how
  many rows the 11rem minimum needs and spreads the cards evenly over them
  (10 → 5 + 5, 7 → 4 + 3), re-run by a `ResizeObserver`. Cards **size to
  their names** (no stretch); grid stretch keeps one row one height, and
  `.group-names` centres the names in the card. **Group identity**: each
  `.group` derives `--g` from `--accent` with relative `oklch()` —
  `--g-shift` (hue) / `--g-dl` (lightness) per `:nth-child(10n+k)`, ten
  tones kept in the pink → violet / coral → amber band (never blue) — and
  uses it for the label, the top glow line, a border glow, a
  `--group-tint` background wash, the dot before each name and the faint
  `data-n` number watermark (`::after`). `--group-tint` / `--group-ink-dl`
  are per-theme tokens (pink darkens the ink for white cards). Each name is
  one line (`.chip-text` span in a flex row beside the dot): `fitNames()`
  scales a too-wide name down to 75%, past that it ellipsises and the
  chip `title` has the full name. The Formula run summary goes only to the
  Formula modal, never a status banner over the results. No dividers
  between names; hover lifts 3px and brightens. Empty, `.results`
  shows a dashed box with "PRESS CREATE GROUPS" (suppressed by
  `.stage.no-students` when the `#empty` line is already saying it).
  `.groups-page` sets `scrollbar-gutter: stable` and hides its empty
  `.status`. **Nothing inside `.stage` may get an `overflow`** — the FLIP
  chips fly in from the Roster panel *above* the stage and a scroll
  container clips them mid-flight (that is exactly how the animation got
  lost once); the page scrolls, the stage doesn't. For the same reason
  `flipTo()` sets `main.page`'s `scrollTop = 0` before measuring First:
  First and Last measured at different scroll offsets would send every
  chip flying from the wrong place. **No counts on the bar and no preview
  line**: how many groups you get is the number you typed, and any problem
  (no students, everyone absent, number < 1) is reported by `doShuffle()`
  through `setStatus()` when you press the button. **First names only** is
  now the single field in the gear's `.groups-settings-dialog`. Full
  screen hides `.groups-panels` and the `.present-only` `#present-bar`
  (big Reshuffle + "Space reshuffles · Esc exits") takes over above the
  stage. Attendance lives in
  `<dialog id="attendance-dialog">`. On load, today's `attendance` row
  (`getAttendance(periodId, todayKey())`) wins: its absent ids become the
  `absent` set (tardy = present) and the cache is refreshed; without a row
  the same-browser cache `readAbsentCache()` is used. Every change
  (`saveAbsent()`) writes the cache and, debounced 400ms, upserts the row —
  setting/clearing `absent` marks while keeping any tardies the hub
  recorded. So attendance taken on the hub is already reflected here and
  vice versa; it resets tomorrow because it is keyed by date.
  **Absent vs sitting out — two separate states.** `absent` is attendance
  (synced both ways, above). `sitOut` is *grouping only*: here today, but
  out of the groups (nurse, pulled for testing, working alone). It lives in
  `teacherpal.sitout.<periodId>` via `readSitOutCache` / `writeSitOutCache`,
  is keyed by date so it clears overnight, is per browser, and **never
  touches the attendance table or the absent cache**. Two helpers split the
  roster: `presentStudents()` (not absent — drives the roster summary and
  the first-name disambiguation set) and `groupingStudents()` (not absent
  and not sitting out — drives `doShuffle`, the group count and the
  Formula run). Toggling: the per-student **Sit out** button in `<dialog
  id="attendance-dialog">`, where each row has an absent checkbox *and*
  a sit-out toggle (disabled when the student is already absent) and the
  header counts `N present · N absent · N sitting out` ("Everyone in"
  clears both), or **click a name in a group card** (chips carry
  `role="button"` + `tabindex`; Enter/Space work too) — that one is off
  in full screen so a stray click on the projector can't drop someone.
  Sitting-out names are dimmed + struck through
  (`.name-chip.sitting-out`); since there is no pool they simply don't
  appear in the cards. Toggling while groups are on screen says
  "press Reshuffle to rebuild". **Formula rules involving someone sitting
  out are dropped for that run** exactly like an absence — `doShuffle`
  passes the `groupingStudents()` ids into `rulesForPresent` /
  `planRules`, and the modal's `absent:` callback gets the union of both
  sets so those rules read as "out today · rules ignored".
  Mode / number / first-names are remembered in `teacherpal.groups.*`. "First names only" =
  text before the first space; present students sharing one get a growing
  last-name prefix ("Maria G.", "Brandon Ce." / "Brandon Cl.").
  **Formula on Create Groups**: the Create panel has the same "Formula on/off"
  switch (saved per period as the grouping row's `use_formula`) and a Formula button
  opening the shared modal (`scope: 'grouping'` → grouping types and labels,
  footer button "Create Groups"), reading/writing only grouping-scope rules
  via `getFormulaRules(periodId, 'grouping')` / `saveFormulaRules(…)`. With the toggle on, `doShuffle()` first runs
  `findImpossibleHard(…, 'grouping', { groupCount, groupMax })` and, if
  anything is impossible, `confirmImpossible()` (Cancel aborts; Run anyway
  demotes those rules), then `groupWithFormula(present, g, rules, nameOf,
  { demote })` and `summarizeRun()` for the status line. With no grouping
  rules it refuses with a hint. Results go through the same `flipTo()`
  animation. Seating's `populateWithFormula()` follows the identical
  check → confirm → solve → summarize flow.
- **Create Groups animation (FLIP, plain CSS + JS).** `#stage` holds one
  `.name-chip` element per grouped student (kept in a `chips` Map) inside
  `.group > .group-names`. There is no pool any more, so there are **two
  take-off points**: a chip that was already in a card flies from where it
  stood (Reshuffle), and a chip appearing for the first time flies out of
  the **Roster panel** — `transformOrigin: center`, `scale(0.35)` and
  `opacity: 0` → 1 (the first Create). `flipTo()` measures First rects and
  the Roster panel's box, calls `mountGroups()` (new `.group.enter` cards
  built into `#results`), inverts with `translate(...) scale(...)`, forces
  a reflow, then plays with `transform 520ms cubic-bezier(.34,1.56,.64,1)`
  (+ `opacity 240ms`) and a per-chip delay (`120ms + i * min(18ms, 600/n)`,
  shuffled order) so the total stays ≈1–1.5s; cards drop `.enter`
  (opacity/scale 260ms) before names arrive. A reshuffle first adds
  `.shuffling` (chips lift/wiggle 320ms — skipped when there is nothing on
  screen yet) and then flies chips from old card to new. `setAnimating()`
  disables the buttons/select while running. Under `prefers-reduced-motion`
  the stage simply fades. Full screen uses the same stage; Space reshuffles.
  **Two things quietly kill the flight, so don't reintroduce them:** an
  `overflow` on `#stage` or any ancestor between it and `main.page` (the
  chips are clipped mid-flight), and starting a run at a non-zero
  `main.page.scrollTop` (First and Last get measured from different
  origins) — `flipTo()` zeroes the scroll before measuring for exactly
  that reason. To test the flight in headless Edge on this machine (OS
  animations off) pass `--blink-settings=prefersReducedMotion=false`;
  note the animation clock is frozen under `--virtual-time-budget`, so
  screenshots show start/end states only — check
  `document.getAnimations()` instead of trying to catch a frame.
- **Seating Chart = freeform room builder** (`seating.html`), built for a
  teacher who isn't tech savvy: **surface little, keep everything, few
  words.** Plain words in every label (no "formula", "populate", "pan",
  "marquee"), no explanatory sentences on the page — how-to lives in `?`.
  The bars are kept tight so the canvas gets the height. Top to bottom:
    - **One `.seat-bar` that keeps the same shape in both modes**:
      - Period, then the **Arrange room / Assign seats** `.seg`. Both
        halves are styled as options (bordered, `--text-2`); the checked
        one gets the app-wide pressed fill.
      - Then **one primary split button** (`#bar-action`): `.split-main`
        is **Change layout** in Arrange or **Fill seats** in Assign (same
        min-width), with a ▾ `#btn-action-menu` beside it.
      - **Fill seats** fills by the rules when the period has any
        (`rules.length`), otherwise at random.
      - The ▾ `#action-menu` holds the rest:
        - Arrange: Turn / Copy / Remove for the selected desk.
        - Assign: Fill randomly · Fill by rules · Clear seats.
        - Both: Edit rules…
      - Mode-specific elements carry `data-for-mode`; `renderSidebar()`
        hides the others. The old ids (`btn-randomize`,
        `btn-fill-rules`, `btn-clear-seats`, `btn-formula`,
        `btn-rotate`, …) live in that menu, so their handlers are
        unchanged.
      - Then the save state and **one `.bar-cluster`**: `?` · `⋯` ·
        full screen in a single bordered group.
      - The **`⋯` menu** (`#more-menu`) is now undo/redo, zoom −/%/+/Fit,
        the hand tool and "Show first names only".
      - Opening either menu closes the other; outside click and Esc close
        both.
      - **`?`** opens `#help-dialog`, the tips and shortcuts in plain
        words (including how to seat by dragging or clicking); don't put
        hint text back on the page.
    - **`.arr-bar`**, one compact row (~47px): the period's arrangements as **cards**
      (`.arr-card`, active first) — a `.arr-thumb` drawing of **that
      arrangement's own room** (`layoutPic()`, each desk's footprint + the
      Front bar), the name, a small `.arr-tag` ACTIVE (accent) / DRAFT
      (lavender), and `.arr-card-stats` icon stats (person `31/34` seated,
      tick `5/6` rules kept; the full sentence is only the tooltip). The open
      card is outlined and carries rename / copy / delete, and an open draft
      also **Make active**. Then **+ New**, right after the cards (`.arr-cards` is `flex: 0 1 auto`, not pinned to the edge). **No banner** — the tag says
      active vs draft.
    - **`.seat-layout`** (`data-mode`): the left column is the
      **`.desk-rail`** in Arrange (icon-only `.palette-item`s, name on hover
      via `data-name`; click drops the desk mid-view through
      `addPieceAtCentre()`, nudged clear of other desks; drag places it) or
      the **`.names-panel`** in Assign (Not seated, `31/34 seated` at the
      top, names listed vertically, absent ones dimmed last); the
      `.viewport` fills the rest.
  The **`.piece-tools`** bar (Turn / Copy / Remove; Turn only for the Front
  marker) floats beside the selection — placed in viewport pixels by
  `placePieceTools()` from `render()`/`applyView()`, under the turn ring
  while turning, hidden mid-drag, in Assign and in full screen; its
  pointerdown stops propagation so it never counts as a canvas click.
  **Starter layouts** (`STARTERS` + `buildStarter(id, n)`, in `room.js` since the setup wizard uses them too): Rows, Pairs,
  Groups of 4, U-shape, Stations, built for `seatTarget()` = this period's
  roster (min 12), in whole grid units under a centred Front bar with the
  teacher's desk to its right; their pictures use the same `layoutPic()`.
  `.starter` covers the canvas when the arrangement has no desks (a new
  period, or **+ New → Blank room**), or after **Change layout** (which
  first warns that seats are cleared, and — on the active one — that
  Attendance shows the new desks); `applyStarter()` is one `commit()`, so
  Undo restores the old room. Non-error status lines clear themselves after
  6s (a `MutationObserver` on `#status`) so the canvas gets its height back.
  The canvas mechanics: **The room is infinite**:
  the `.viewport` paints the dot grid (`background-size = G*zoom`,
  `background-position = pan`) so it fills the panel at every zoom, and
  `.room` is a zero-size origin transformed with `translate(pan) scale(zoom)`
  that pieces hang off at any coordinate, negative included — nothing is
  ever clamped to a room rectangle;
  `clientToRoom()` converts pointer coords; Ctrl+wheel zooms around the
  cursor, wheel pans, `fitToScreen()` frames all pieces. Pieces are `.piece`
  divs at `left:0; top:0` placed with `transform: translate3d(x*G, y*G, 0)
  rotate(deg)` (composited — never top/left), rotated about their centre; each holds
  `.seat` boxes (`data-seat="<pieceId>:<i>"`) and, for the teacher desk, a
  `.desk-block`; `.seat-label` counter-rotates so names stay upright (its box
  is the seat width when roughly level, the height when roughly sideways,
  the smaller side at odd angles). `bbox()` gives the axis-aligned box of the
  rotated piece (`w|cos|+h|sin|` × `w|sin|+h|cos|`) — snapping, marquee and
  fit all use it, so edge-snapping works against rotated pieces too. **All dragging is pointer events + pointer capture**
  (`touch-action: none`) so it works on an iPad. **Drag feel** (copied from
  RotationPal's hand-rolled court-bubble drag, not dnd-kit): 3px activation,
  then `.lifting` (z-index + brightness, no transition); every pointermove
  only stores numbers and calls `frame(fn)` — a one-slot
  `requestAnimationFrame` batcher, so there is exactly one DOM write per
  refresh; the piece follows the pointer 1:1 with **no snapping during the
  drag**, while a dashed `.snap-ghost` per piece shows where `snapBox()`
  (round to grid, then snap edges to nearby pieces within 0.75 units — how
  single desks "click" together) will land it. On release: `flushFrame()`,
  state set to the snapped spot, `.settling` (`transition: transform 120ms
  ease`) eases the DOM there, then `commit()` runs once after 130ms (one
  render, one autosave). Nothing re-renders or saves mid-drag. Palette drags
  show the same snap ghost on the canvas; pan, marquee, rotation (transforms
  + `.seat-label` restyle via `data-w/data-h`, no element replacement) and
  name drags all go through `frame()` too. Headless Edge does not run rAF
  under `--virtual-time-budget` — shim it onto `setTimeout` in test hooks. Shift-click toggles; **left-drag on empty canvas pans** (grab cursor),
  **Shift+drag box-selects** (`.marquee`), Space / the hand button /
  middle-mouse also pan; plain wheel scrolls the canvas, Shift+wheel scrolls
  sideways, Ctrl+wheel / trackpad pinch zooms about the cursor. **Rotation is a toggled mode**: a
  selected piece shows only its outline; R or the Rotate button
  (`aria-pressed` while on) calls `enterRotate()`, which captures `base` and a
  `rotSession` (ids, shared centre from `selectionGeom()`) and shows the
  `.rot-handle` on the piece's local "up", the `.rot-line`, a dashed
  `.rot-ring` and the `.rot-label` ("37°"). While it is on, a pointerdown on
  the handle **or the piece body** starts a rotate drag (`beginRotateDrag()`
  re-measures start angles so nothing jumps); `rotateTo()` follows the
  pointer angle around the centre, snaps to 15° with Shift and to
  0/90/180/270 within 3°, and orbits multi-selections around the shared
  centre — all batched through `frame()`. Releasing keeps the mode on. R
  again, Enter, or a click on empty canvas / another piece →
  `confirmRotate()` (keeps the angle; one `commit()` = one undo step, skipped
  if nothing turned; a click on another piece then selects it as normal);
  Esc → `cancelRotate()` restores the state from when the mode began.
  Duplicate (Ctrl+D),
  Delete (Del) act on the selection; the Front marker can't be duplicated
  or deleted, but it **moves and rotates exactly like a desk** (same
  handle, R, Shift = 15°, 0/90/180/270 snap). Its geometry lives in
  `room.js`: `layout.front.rotation` (saved with the room), `pieceDims()`,
  `frontMarkerHtml(rot)` (label along the bar, flipped by
  `frontLabelStyle()` so it never reads upside down, plus a `.front-face`
  notch on the room side), and `frontDistance(front, x, y)` →
  `{ dist, behind }`. **Facing = the marker's local +y** (down at 0°, left
  at 90°). `pieceById('front')` returns a copy, so rotation writes go through
  `setPieceGeom()`. `seatWorld()` ranks seats for the front/back rules by
  `frontDistance` — the nearest point on the turned bar — and seats
  *behind* the marker rank after every seat on the room side. Assign mode
  locks pieces. **Two ways to seat someone, both always on**: drag a name
  (from the Not seated list or a seat) onto a seat — `elementFromPoint` →
  `placeStudent()` (swap when occupied), or `unseat()` when dropped on
  `#names-panel` — or **click a name, then a seat**: under 4px of
  movement `startNameDrag()` treats it as a click and sets `picked`
  (`.picked` ring on the chip / seat; the list turns dashed when a picked
  seated student can be dropped out); the viewport's pointerdown then
  places `picked` on whatever seat is clicked, a click on the list unseats
  a picked seated student, Esc lets go.
  **Fill randomly** seats everyone not absent today; **Fill by rules** runs
  `populateWithFormula()` (no rules yet → opens the rules modal, whose
  footer button reads "Fill seats"); `use_formula` is still loaded and
  saved untouched but no longer has a switch here. "Show first names only"
  shares the `teacherpal.groups.firstNames` setting. The page's student-name
  helper is **`studentLabel()` — never call it `displayName`**: that would
  shadow shared.js's account-name `displayName()` and break nav.js's USER
  chip when the profile refreshes. **Undo/redo** is a snapshot stack of
  `{ front, pieces, assignments }` (`base` is captured before a change,
  `commit()` pushes it); Ctrl+Z / Ctrl+Shift+Z / Ctrl+Y.
  **Saved arrangements autosave.** `commit()` and undo/redo call
  `scheduleArrSave()` → `saveArrangement()` 800ms later (the first save in
  a period creates "Seating chart", active when nothing is); a change made
  during a save re-schedules itself. `flushArrSave()` saves anything
  pending and is awaited before every switch (card, period, New, Make
  active) and on Ctrl+S; it returns false only when the save failed, and
  the caller then stays put. **Switching is instant and asks nothing**:
  `loadArrangement()` flushes, then swaps in that arrangement's **own desks
  and seats** (`desksOf()`: its `layout`; a pre-migration null falls back
  to `legacyRoom`, no arrangement = `blankRoom()`), keeping zoom/pan so two
  arrangements on the same desks compare in place (`fitIfHidden()`
  re-frames only when desks would be cut off). **+ New** asks for a name and
  **Copy “<open one>”** (desks + seats) or **Blank room** (no desks — the
  starter layouts appear); new ones are drafts unless the period has no
  active one. The open card's copy icon is the old "Save as new". Statuses
  come from `arrStats()` (`close` rules excluded, same as the fill
  summary). **Nothing writes `room_layouts` any more** — each save writes
  only the open arrangement's `layout` + `assignments`, so a draft never
  touches the active one, another period, or Attendance. **Make active** is
  always one click (it only changes what this period shows). The active one
  can't be deleted.
  Names are unique per period (case-insensitive). Formula rules autosave
  separately through `scheduleSave()` (they belong to the period, not to an
  arrangement). Full screen forces Assign, hides the bars, rail, names list,
  starter and desk tools (`.no-present` / `isPresent()`) and fits the room
  with 14px labels. **Testing it** without a login: a throwaway copy of the
  page with a `<script>` before `shared.js` that writes a fake
  `teacherpal.session` and stubs `window.fetch`, and one after it that
  reassigns the data helpers (`getStudents`, `createSeatingArrangement`, …)
  to an in-memory store; drive it through Edge's DevTools protocol
  (`--remote-debugging-port`, Node 24's built-in `WebSocket`,
  `Input.dispatchMouseEvent`) so pointer events and rAF are real. If the room tables are
  missing the page still loads periods and shows a "run
  migration-room-builder.sql" error; if `seating_arrangements` is missing it
  says to run `migration-seating-arrangements.sql` and disables saving.
- **Formula system — `formula.js`: shared code, separate data.** Each page
  owns one rule set per period in its own `scope` (see the `seating_rules`
  schema) and passes `scope` into every helper and into
  `createFormulaModal({ scope })`; the modal is the same component pointed
  at different data. **Rule model**: `{ id, type, a, b?, hard }`; the array
  order is the priority list. `RULE_TYPES[type]` holds `pair` and
  `defaultHard`; `SCOPE_TYPES[scope]` lists which types exist in a scope and
  their wording — seating: "Don't sit near / Should sit next to / Can be
  close to / In the front / In the back"; grouping: "Should not be grouped
  with / Should be grouped with / Fine together" (no front/back at all — the
  chips, number keys 4–5 and `planRules` simply don't include them). Shared
  helpers: `ruleLabel`, `ruleSentence(r, nameOf, scope)`, `ruleContradictions`,
  `rulesForPresent`, `absentTodayFor`.
  **Priority & weights** (`planRules(rules, presentIds, scope, demote)`): drop
  rules that don't apply (absent participant, type not in this scope), order
  with `sortByPriority()` (all "Must meet" first, then "Try to meet", each
  keeping their list order) and attach a `weight`: hard = `HARD_WEIGHT` 1000
  (a broken must always outweighs every soft rule combined); soft = linear
  from `SOFT_MAX` 30 for the top soft rule down to `SOFT_MIN` 3 for the
  last, so when not everything fits the higher one wins. Rules in the
  `demote` set are treated as soft for that run (`demoted: true`, shown as
  'run as "try"' in the summary).
  **Feasibility first** (`findImpossibleHard(rules, nameOf, ctx, info)`):
  before solving, hard rules that cannot all hold are named with a reason —
  hard apart+together on one pair, hard front+back on one student, a
  must-together chain longer than the biggest group (`info.groupMax`), an
  apart pair joined by a together-chain, a mutually-apart clique bigger than
  `info.groupCount` (greedy clique), or more hard front/back students than
  zone seats. Pages call `confirmImpossible()` (a small `<dialog>`) — Cancel
  aborts, "Run anyway" demotes exactly those rules. **Solver**
  `annealAssign({ items, slots, evaluate })`: simulated annealing over slot
  swaps, 4000 steps, T 20→0.5, 6 random restarts, keep the best; every run
  starts from a fresh shuffle so reshuffles differ. `evaluate` returns
  `{ score, unmet: [{ rule, why }] }`; `summarizeRun()` turns that into
  "Grouped/Seated by your rules · all N rules kept." or "… · 2 rules missed:
  A ↔ B: … (must — ended up in the same group); …".
  **Groups** (`groupWithFormula`): balanced group-size slots; apart in the
  same group / together split cost the rule's weight, close split costs
  0.1×weight (mild, never listed as missed); a together-chain longer than
  the group size is explained in `notes` ("… they were split"). **Seating**
  (`evaluateSeating` in seating.html): apart near / together not adjacent
  / front outside the K closest seats cost the weight, back is a 0.2×
  pull, close a 0.02× pull per unit; front/back capacity for the check is
  K (tagged count) and the farther half.
  **Modal** (`createFormulaModal(opts)`, one per page from callbacks:
  `scope`, `periodId`, `periodName`, `students`, `absent`, `displayName`,
  `getRules`/`setRules`, `populateLabel`, `onPopulate`). It is 90vw × 90vh,
  with no max-width cap, and a header with Rules / Priority tabs.
  **Rules tab = a relationship map** (plain JS + inline SVG, no
  libraries), with two parts:
    - **The left list** (`clamp(17rem, 22vw, 25rem)`) is the full roster in
      **two compact columns**, so a class of ~30 fits without scrolling.
      Each row has search, a rule count, an accent left edge when the
      student is on the map, and absent students struck through. Click a
      row to pick the student, or drag it onto the map (a `.fm-ghost`
      follows the pointer).
    - **The map** (`#fm-map`) shows every student with a rule, plus anyone
      put there by hand (`staged`, this session only), as an HTML
      `.fm-node` over an SVG layer of `.fm-edge`s.
  **Lines and badges:** one line per pair rule, styled by type:
    - `apart` is a jagged zigzag in a warm red-orange (`.type-apart` =
      `color-mix(--danger 55%, --att-tardy)`, so it stays clear of the pink
      accent).
    - `together` is a thick solid line in the accent colour.
    - `close` is a thin muted line.
    - A ● at the line's midpoint means Must meet; a hollow ○ means Try.
    - Several rules on one pair fan out side by side, and an
      apart + together clash gets a red midpoint ring.
    - **Front/back are `.fm-badge`s on the node**, not lines: solid =
      must, dashed = try.
  **Layout:** `autoLayout()` is force-directed (repulsion measured in node
  half-widths, spring on links, gravity to the centre). It runs 10 starts
  (4 when some nodes are pinned), resolves overlaps, keeps linked pairs
  ≥ 80px apart so their line shows, and picks the start with the fewest
  crossings. **Tidy up** reruns it from scratch. Nodes drag to rearrange.
  Positions are a **view setting only**: `localStorage`
  `teacherpal.formula.map.<scope>.<periodId>` as fractions of the map,
  never rule data.
  **Selecting a student** (click their name in the list, click their
  node, or move with the arrow keys) is the main way to work:
    - `selectStudent()` outlines the node (`.focused`: outline ring,
      `.flash` on arrival).
    - Their lines and neighbours stay lit while the rest dims, the same as
      a hover.
    - **Front / Back are two small `.fm-chip` toggles in
      `.fm-node-tools`, right under the selected node on the map**
      (seating only; flipped above the node near the bottom; hidden while
      the node is dragged). A rule-less student placed by hand also gets a
      Remove chip. **There is no separate window for front/back**: the
      teacher found a panel holding only those two toggles pointless.
    - **The rules popover** (`#fm-panel`, absolutely positioned *inside*
      `#fm-map` with `--shadow-pop`) opens **only when the student has
      rules**. **The map never narrows or reflows for it.** It holds one
      card per rule: a type `<select>`, the other student, the Must/Try
      pill and a × delete; Clicking a card selects that rule, so M and Del
      act on it. It also has the "drag the dot…" hint.
      - `placePanel()` puts it to the node's right, flips it to the left
        when there's no room, and clamps it inside the map; it never covers
        the node or its Front/Back chips.
      - It can be dragged by its header (`.fp-head`); `panelAt` keeps
        the dragged spot while the same student stays selected, and
        selecting someone else re-anchors it.
      - It closes with its X, Esc, or a click on empty canvas (which
        deselects).
      - Its pointerdown stops propagation, so it never counts as a canvas
        click.
    - A student who isn't on the map yet is placed in the clearest spot
      (`emptySpot()`) first.
    - The map is never wider than its box, so there is no panning; nodes
      are clamped to stay wholly visible.
  **Arrow keys** move the selection to the nearest node in that direction
  (`stepSelection()`: within ~65° of the arrow, scored by distance along
  plus twice the sideways offset). The first press selects the top-left
  node.
  **Other interaction:**
    - **Hover** a node: its lines and neighbours stay lit and the rest dims.
    - **Click a line or badge:** opens a `.fm-pop` popover to change the
      type, toggle Must/Try, or **Delete rule** (a red button with a trash
      icon, so deleting never needs the Del key).
    - **Draw a rule:** drag the node's port (◇ in default/halloween/thanksgiving, ○ in
      pink), or Shift+drag the node, onto another student. A popover at
      the drop point asks which pair rule. It is created with
      `defaultHard` and selected so Must/Try is one click away.
    - **Drop a list name** on empty map to place the student there, or on
      a node to connect the two.
  **Skins:** default, halloween and thanksgiving are a technical node graph (straight lines,
  square nodes, diamond ports on a dot grid). pink is paper-and-string:
  tilted paper notes with a pin, round ports, and lines that **sag like
  string**. The sag is `softSkin()` in `formula.js` (`currentTheme() ===
  'pink'`), and the rest is `:root[data-theme="pink"] .fm-*` rules.
  Every colour is a token.
  New hard rules join at the bottom of the hard band, soft ones at the end.
  **Priority tab** is unchanged: every rule in one draggable list (HTML5
  DnD, band-locked — a rule can't be dragged across the divider; toggle
  Must/Try to change band) with "Must meet — constraints" / "Try to meet —
  highest first" dividers.
  **Keyboard** (one document listener while open; ignored while typing in
  the search box or a select):
    - ←↑↓→ move between nodes (Rules) or walk the list (Priority, ↑↓
      only); letters type into the search; Enter in the search selects the
      first match.
    - **M** toggles must/try on the selected rule; **Ctrl+↑/↓** moves it
      within its band; Del removes it.
    - Esc closes the popover → clears the search → deselects the rule →
      closes the panel → closes the modal.
    - Ctrl+Enter runs `onPopulate`.
    - **There are no number keys and no Enter-to-add**: rule types are
      picked in the popovers and the panel.
  The footer shows only that: "Drag a student's dot onto another to add a
  rule · ←↑↓→ move · M must/try · Del delete · Esc back · Ctrl Enter
  <populate>".
- **Layout is unchanged by theme work**: app shell grid (top bar / main,
  no sidebar) locked to `100dvh`, fluid root font, rem everywhere, each tool
  scrolls internally, roster is a sticky panel + numbered `columns: 18rem`
  list, the seating room is a zoom/pan canvas, full screen hides the nav
  links and slims the header. Check new work at 1366×768, 1080p, 4K and 375px.

## Dev server — start this at the beginning of every session

Run live-server in the background so the app opens in the browser and
auto-reloads on every file save:

```
npx --yes live-server --port=8080
```

URL: **http://127.0.0.1:8080**. Check first whether it is already up
(`curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:8080/` returns 200)
before starting another one. `npx` runs it from the npm cache — it must not add
a `package.json` or `node_modules` to the repo (rule 1 still applies).

## Setup (first time)

1. Run `schema.sql` in the Supabase SQL editor.
2. Paste the project URL and anon key into the two constants at the top of
   `shared.js` (Supabase dashboard → Settings → API).
3. Push to the Vercel-connected repo, or open `index.html` locally.
