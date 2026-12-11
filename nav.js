// nav.js — the shared top bar on every page: brand, horizontal nav, live
// status readouts (clock · date · schedule · current period + countdown) and
// the full-screen toggle. Loaded after shared.js and schedule.js.
//
// It fills <header class="topbar"> itself, marks the current page, and
// exposes:
//   navReady  — Promise<{ periods, overrides, teaches, byNumber }>
//   'teacherpal:tick' — document event every second, detail { now, sched }
// so pages (the attendance view) don't fetch periods/overrides twice.

// The nav mirrors the hub's sections: four triggers, each opening a menu of
// its pages. Add a screen to the right section here and every page's nav
// updates. The brand is the link to the hub itself.
const NAV_SECTIONS = [
  { id: 'daily', label: 'Daily', items: [
    { href: 'attendance.html', label: 'Attendance' },
    { href: 'bathroom.html', label: 'Bathroom' },
  ] },
  { id: 'tools', label: 'Teacher Tools', items: [
    { href: 'groups.html', label: 'Create Groups' },
    { href: 'timer.html', label: 'Timer' },
    { href: 'noise.html', label: 'Noise Meter' },
    { href: 'wheel.html', label: 'Name Wheel' },
  ] },
  { id: 'games', label: 'Games', items: [
    { href: 'showdown.html', label: 'Family Feud' },
    { href: 'quiz.html', label: 'Jeopardy' },
    { href: 'board.html', label: 'BoardPal' },
    { href: 'leaderboard.html', label: 'Leaderboard' },
  ] },
  { id: 'planning', label: 'Planning', items: [
    { href: 'lessons.html', label: 'Lesson Plans' },
    { href: 'seating.html', label: 'Seating' },
    { href: 'stagepal.html', label: 'StagePal' },
  ] },
  { id: 'system', label: 'System', items: [
    { href: 'schedule.html', label: 'Schedule' },
    { href: 'roster.html', label: 'Rosters' },
    { href: 'admin.html', label: 'Admin', admin: true },
  ] },
];
// flat list kept for anything that wants "every screen"
const NAV_ITEMS = NAV_SECTIONS.flatMap((s) => s.items);

const NAV_OPEN_MS = 120;     // hover-in delay, so a passing cursor doesn't open menus
const NAV_CLOSE_MS = 280;    // hover-out grace, so the menu survives the trip to it
const CARET = '<svg class="nav-caret" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';

const navPad = (n) => String(n).padStart(2, '0');
const navState = { periods: [], overrides: [], teaches: new Map(), byNumber: new Map(), today: null };

function currentPage() {
  const file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  return file === '' ? 'index.html' : file;
}

const SIGN_OUT_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/></svg>';
const SETTINGS_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>';

function renderTopNav() {
  const header = document.querySelector('header.topbar');
  if (!header) return;
  const page = currentPage();
  const admin = typeof isAdmin === 'function' && isAdmin();
  const links = NAV_SECTIONS.map((section) => {
    // Admin-only entries are always rendered, just hidden for non-admins, so
    // the profile refresh can reveal them in place (the cached session may
    // say is_admin false until shared.js re-reads the profile).
    const items = section.items;
    if (!items.some((it) => !it.admin || admin)) return '';
    const here = items.some((it) => it.href === page);               // highlight the section we're in
    const menu = items.map((it) => {
      const cur = it.href === page ? ' aria-current="page"' : '';
      const adm = it.admin ? ` data-admin${admin ? '' : ' hidden'}` : '';
      return `<a class="nav-item" role="menuitem" href="${it.href}"${cur}${adm}>${it.label}</a>`;
    }).join('');
    return `
      <div class="nav-group" data-section="${section.id}">
        <button type="button" class="tab nav-trigger"${here ? ' data-here="1"' : ''}
                aria-expanded="false" aria-haspopup="true" aria-controls="navmenu-${section.id}">
          ${section.label}${CARET}
        </button>
        <div class="nav-menu" id="navmenu-${section.id}" role="menu" aria-label="${section.label}" hidden>${menu}</div>
      </div>`;
  }).join('');
  // the hub (body.launcher) shows no links — its panels are the navigation;
  // every other page keeps the full nav, and the wordmark always links home
  const noLinks = document.body.classList.contains('launcher');
  const user = typeof currentUser === 'function' ? currentUser() : null;
  const showAccount = !!user;   // pages without a session hide it
  // How to address them: profiles.display_name → username → email local part.
  const shortName = accountLabel();
  const fullEmail = user ? (user.email || '') : '';
  header.classList.add('hud-bar', 'topnav');
  header.classList.toggle('no-links', noLinks);
  // The way out is a word: "◆ TeacherPal / Games / BoardPal", every part a
  // link (the hub, the hub's section, this tool's own first screen).
  const hereSection = NAV_SECTIONS.find((sec) => sec.items.some((it) => it.href === page));
  const hereItem = hereSection && hereSection.items.find((it) => it.href === page);
  const crumbs = noLinks || !hereItem ? '' : `
      <span class="crumb-sep" aria-hidden="true">/</span><a class="crumb" href="index.html#${hereSection.id}" title="Back to hub: ${hereSection.label}">${hereSection.label}</a>
      <span class="crumb-sep" aria-hidden="true">/</span><a class="crumb crumb-here" href="${hereItem.href}" aria-current="page" title="${hereItem.label}: back to its first screen">${hereItem.label}</a>`;
  header.classList.toggle('has-crumbs', !!crumbs);
  header.innerHTML = `
    <nav class="crumbs" aria-label="Where you are">
      <a class="hud-brand" href="index.html" title="${noLinks ? 'TeacherPal hub' : 'Back to hub'}"${noLinks ? ' aria-current="page"' : ''}><span class="hud-brand-mark" aria-hidden="true"></span>TeacherPal</a>${crumbs}
    </nav>
    ${noLinks ? '' : `<nav class="nav-links" aria-label="Screens">${links}</nav>`}
    <div class="hud-tail">
      ${showAccount ? `<span class="hud-stat hud-account" title="Signed in as ${escapeHtml(shortName)}${fullEmail && fullEmail !== shortName ? ' (' + escapeHtml(fullEmail) + ')' : ''}"><span class="hud-key">USER</span><span class="hud-val" id="hud-user">${escapeHtml(shortName)}</span></span>` : ''}
      ${renderSettingsMenu()}
      ${showAccount ? `<button type="button" class="icon-btn signout-btn" id="signout-btn" title="Sign out" aria-label="Sign out">${SIGN_OUT_ICON}</button>` : ''}
      <button type="button" class="icon-btn fs-btn" data-fullscreen aria-pressed="false" title="Full screen (F)" aria-label="Toggle full screen"><span class="when-off">${FS_ICON_ENTER}</span><span class="when-on">${FS_ICON_EXIT}</span></button>
    </div>
    <div class="hud-status" aria-live="off">
      <span class="hud-stat"><span class="hud-key">TIME</span><span class="hud-val" id="hud-time">--:--:--</span></span>
      <span class="hud-stat"><span class="hud-key">DATE</span><span class="hud-val" id="hud-date">—</span></span>
      <a class="hud-stat hud-link" href="schedule.html" title="Bell schedules and overrides"><span class="hud-key">SCHED</span><span class="hud-val" id="hud-sched">—</span></a>
      <span class="hud-stat"><span class="hud-key">NOW</span><span class="hud-val" id="hud-now">—</span></span>
    </div>`;

  const soBtn = header.querySelector('#signout-btn');
  if (soBtn) soBtn.addEventListener('click', () => { if (typeof signOut === 'function') signOut(); });
  wireSettingsMenu(header);
  wireNavMenus(header);
}

// Section dropdowns: hover with a short open delay and a longer close delay
// (so the cursor can travel to the panel), click/tap to toggle, full keyboard
// support. The panel lives inside .nav-group, so hovering it counts as
// hovering the group and it can't vanish underneath the pointer.
function wireNavMenus(header) {
  const groups = [...header.querySelectorAll('.nav-group')];
  if (!groups.length) return;
  let openTimer = null, closeTimer = null;

  const items = (g) => [...g.querySelectorAll('.nav-item:not([hidden])')];
  const isOpen = (g) => g.dataset.open === '1';

  function open(g, { focusFirst = false } = {}) {
    clearTimeout(openTimer); clearTimeout(closeTimer);
    groups.forEach((other) => { if (other !== g) close(other); });
    g.dataset.open = '1';
    g.querySelector('.nav-trigger').setAttribute('aria-expanded', 'true');
    g.querySelector('.nav-menu').hidden = false;
    if (focusFirst) { const first = items(g)[0]; if (first) first.focus(); }
  }
  function close(g) {
    if (!g) return;
    g.dataset.open = '';
    g.querySelector('.nav-trigger').setAttribute('aria-expanded', 'false');
    g.querySelector('.nav-menu').hidden = true;
  }
  const closeAll = () => { clearTimeout(openTimer); clearTimeout(closeTimer); groups.forEach(close); };

  groups.forEach((g) => {
    const trigger = g.querySelector('.nav-trigger');
    const menu = g.querySelector('.nav-menu');

    g.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'touch') return;          // touch uses tap, not hover
      clearTimeout(closeTimer);
      openTimer = setTimeout(() => open(g), NAV_OPEN_MS);
    });
    g.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'touch') return;
      clearTimeout(openTimer);
      closeTimer = setTimeout(() => close(g), NAV_CLOSE_MS);
    });

    // click / tap toggles (and is the whole story on touch)
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      if (isOpen(g)) close(g); else open(g);
    });

    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open(g, { focusFirst: true });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        open(g);
        const list = items(g); if (list.length) list[list.length - 1].focus();
      } else if (e.key === 'Escape') {
        close(g);
      }
    });

    menu.addEventListener('keydown', (e) => {
      const list = items(g);
      const i = list.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); (list[i + 1] || list[0]).focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); (list[i - 1] || list[list.length - 1]).focus(); }
      else if (e.key === 'Home') { e.preventDefault(); list[0].focus(); }
      else if (e.key === 'End') { e.preventDefault(); list[list.length - 1].focus(); }
      else if (e.key === 'Escape') { e.preventDefault(); close(g); trigger.focus(); }
      else if (e.key === 'Tab') { close(g); }        // tabbing out closes behind you
    });

    // focus moving right out of the group closes it
    g.addEventListener('focusout', () => {
      setTimeout(() => { if (!g.contains(document.activeElement)) close(g); }, 0);
    });
  });

  document.addEventListener('click', (e) => { if (!e.target.closest('.nav-group')) closeAll(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAll(); });
}

// Small gear dropdown: theme picker + "periods I teach" checkboxes.
// Rendered on every page (login included) so people can preview themes;
// the periods section only shows when there's a session (the setting
// lives on the profile).
function renderSettingsMenu() {
  const themes = (typeof THEMES !== 'undefined' && Array.isArray(THEMES)) ? THEMES : [];
  const current = (typeof currentTheme === 'function') ? currentTheme() : 'default';
  const themeItems = themes.map((t) => `
    <label class="hud-menu-item">
      <input type="radio" name="theme" value="${escapeHtml(t.id)}"${t.id === current ? ' checked' : ''}>
      <span>${escapeHtml(t.label)}</span>
    </label>`).join('');

  let periodsBlock = '';
  const teaches = typeof currentTeachesPeriods === 'function' ? currentTeachesPeriods() : null;
  if (teaches !== null) {
    const set = new Set(teaches);
    const cells = [0, 1, 2, 3, 4, 5, 6, 7].map((n) => `
      <label class="hud-period"${set.has(n) ? ' data-on="1"' : ''}>
        <input type="checkbox" name="teach" value="${n}"${set.has(n) ? ' checked' : ''}>
        <span>${n}</span>
      </label>`).join('');
    periodsBlock = `
      <div class="hud-menu-title">Periods I teach</div>
      <div class="hud-periods">${cells}</div>
      <button type="button" class="hud-menu-item hud-menu-btn" id="hud-courses">Courses…<span>which periods share a lesson plan</span></button>
      <button type="button" class="hud-menu-item hud-menu-btn" id="hud-farmer"${current === 'thanksgiving' ? '' : ' hidden'}>Your farmer…<span>how you look on the Name Wheel's farm</span></button>
      <a class="hud-menu-item hud-menu-btn" href="setup.html">Getting started<span>the setup steps, any time</span></a>`;
  }

  return `
    <details class="hud-settings" id="hud-settings">
      <summary class="icon-btn settings-btn" title="Settings" aria-label="Settings">${SETTINGS_ICON}</summary>
      <div class="hud-menu" role="menu">
        <div class="hud-menu-title">Theme</div>
        ${themeItems}
        <label class="hud-menu-item hud-effects" title="Keeps the scenes and the pick and timer animations; drops background motion, glows and blur, and uses fewer particles">
          <input type="checkbox" name="reduce-effects"${typeof reduceEffects === 'function' && reduceEffects() ? ' checked' : ''}>
          <span>Reduce effects<small>for slower computers</small></span>
        </label>
        ${periodsBlock}
      </div>
    </details>`;
}

function wireSettingsMenu(header) {
  const details = header.querySelector('#hud-settings');
  if (!details) return;
  // Close when clicking outside.
  document.addEventListener('click', (e) => {
    if (details.open && !details.contains(e.target)) details.open = false;
  });
  // Theme radios.
  details.querySelectorAll('input[name="theme"]').forEach((input) => {
    input.addEventListener('change', () => {
      if (!input.checked) return;
      if (typeof setMyTheme === 'function') setMyTheme(input.value);
      details.open = false;
    });
  });
  // Keep radios in sync with any programmatic theme change.
  document.addEventListener('teacherpal:theme', (e) => {
    const t = e.detail && e.detail.theme;
    details.querySelectorAll('input[name="theme"]').forEach((input) => {
      input.checked = input.value === t;
    });
  });
  // Reduce effects: saves at once (profile + this browser); the menu stays
  // open, like the period checkboxes. Kept in sync if the profile refresh
  // changes it.
  const effects = details.querySelector('input[name="reduce-effects"]');
  if (effects) {
    effects.addEventListener('change', () => {
      if (typeof setMyReduceEffects === 'function') setMyReduceEffects(effects.checked);
    });
    document.addEventListener('teacherpal:effects', (e) => { effects.checked = !!(e.detail && e.detail.reduced); });
  }
  // Your farmer… (thanksgiving only): farmer.js has the dialog; pages
  // without the Name Wheel load it on first use.
  const farmerBtn = details.querySelector('#hud-farmer');
  if (farmerBtn) {
    document.addEventListener('teacherpal:theme', (e) => { farmerBtn.hidden = !(e.detail && e.detail.theme === 'thanksgiving'); });
    farmerBtn.addEventListener('click', () => {
      details.open = false;
      if (window.FarmerArt) { FarmerArt.openDialog(); return; }
      const s = document.createElement('script');
      s.src = 'farmer.js';
      s.onload = () => FarmerArt.openDialog();
      document.head.appendChild(s);
    });
  }
  const coursesBtn = details.querySelector('#hud-courses');
  if (coursesBtn) coursesBtn.addEventListener('click', () => { details.open = false; openCoursesDialog(); });
  // Teach-periods checkboxes: save on every toggle. Menu stays open so the
  // user can toggle several without losing their place.
  details.querySelectorAll('input[name="teach"]').forEach((input) => {
    input.addEventListener('change', () => {
      const selected = Array.from(details.querySelectorAll('input[name="teach"]:checked'))
        .map((el) => Number(el.value));
      input.closest('.hud-period').toggleAttribute('data-on', input.checked);
      if (typeof setMyTheme === 'function' && typeof setMyTeachesPeriods === 'function') {
        setMyTeachesPeriods(selected);
      }
    });
  });
}

// The name in the top-bar USER chip: display_name ("Mr. Pal"), else the
// username, else the email's local part.
function accountLabel() {
  if (typeof displayName === 'function') return displayName();
  const u = typeof currentUser === 'function' ? currentUser() : null;
  if (!u) return '';
  return u.username || (u.email ? u.email.split('@')[0] : '');
}

// shared.js re-reads the profile on every page load; when a field actually
// changed (a display_name set in SQL, say) repaint the USER chip in place
// rather than rebuilding the whole bar — re-rendering would re-wire the
// settings menu's document listeners.
document.addEventListener('teacherpal:profile', () => {
  const el = document.getElementById('hud-user');
  if (el) {
    const name = accountLabel();
    el.textContent = name;
    const chip = el.closest('.hud-account');
    const email = (typeof currentUser === 'function' && currentUser() && currentUser().email) || '';
    if (chip) chip.title = `Signed in as ${name}${email && email !== name ? ' (' + email + ')' : ''}`;
  }
  const admin = typeof isAdmin === 'function' && isAdmin();
  document.querySelectorAll('.nav-item[data-admin]').forEach((a) => { a.hidden = !admin; });
});

// today's schedule, re-resolved only when the date rolls over
function navSchedFor(d) {
  const k = dateKey(d);
  if (!navState.today || navState.today.key !== k) {
    const sched = resolveSchedule(d, navState.overrides);
    navState.today = { key: k, sched };
    const el = document.getElementById('hud-sched');
    if (el) {
      el.textContent = sched.short + (sched.override ? ' *' : '');
      el.title = sched.name + (sched.override ? ' (override)' : ' (weekday default)');
    }
  }
  return navState.today.sched;
}

function navTick() {
  const d = new Date();
  const t = document.getElementById('hud-time'), dt = document.getElementById('hud-date'), now = document.getElementById('hud-now');
  if (!t) return;
  // 12h in pink, 24h in default (the default).
  const hour12 = (typeof currentTheme === 'function' && currentTheme() === 'pink');
  t.textContent = fmtWallClock(d, { hour12, seconds: true });
  dt.textContent = d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).toUpperCase();
  const sched = navSchedFor(d);
  const st = scheduleStatus(d, sched, navState.teaches);
  now.textContent = st.text;
  now.dataset.state = st.state;
  document.dispatchEvent(new CustomEvent('teacherpal:tick', { detail: { now: d, sched, status: st } }));
}

renderTopNav();   // nav.js is loaded at the end of <body>, so the header exists

// Esc on a tool's main screen = back to the hub. It only fires when nothing
// else wants the key: no dialog or menu open, not typing, not in full screen
// (Esc leaves that), and the page didn't use it. A page can speak for itself
// with window.tpLeave = () => false (I'm using Esc: stay) | 'question' (ask
// first: a game in progress, something running) | null (go).
(function wireEscapeHome() {
  if (document.body.classList.contains('launcher') || !NAV_ITEMS.some((it) => it.href === currentPage())) return;
  let presentOffAt = 0;
  document.addEventListener('teacherpal:present', (e) => { if (!(e.detail && e.detail.on)) presentOffAt = Date.now(); });
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || e.repeat || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;
    if (document.body.classList.contains('present') || document.fullscreenElement || Date.now() - presentOffAt < 400) return;
    if (document.querySelector('dialog[open], details[open], .nav-group[data-open="1"], .more-menu:not([hidden]), [id$="-menu"]:not([hidden]):not(details):not(.nav-menu)')) return;
    const t = document.activeElement;
    if (t && t.matches && t.matches('input, textarea, select, [contenteditable=""], [contenteditable="true"]')) return;
    let guard = null;
    try { guard = typeof window.tpLeave === 'function' ? window.tpLeave() : null; } catch (err) { console.error(err); return; }
    if (guard === false) return;
    // after the page's own handlers: if one of them took the key, stay
    setTimeout(() => {
      if (e.defaultPrevented) return;
      if (typeof guard === 'string' && guard && !confirm(guard)) return;
      location.href = 'index.html';
    }, 0);
  }, true);
})();

// periods + overrides feed the readouts; pages reuse them through navReady
const navReady = (async () => {
  if (!isConfigured()) return navState;
  try {
    const [periods, overrides] = await Promise.all([
      getPeriods(),
      getScheduleOverrides().catch((err) => { console.error('schedule overrides', err); setStatus(`Schedule overrides unavailable. ${dbProblem(err, 'migration-schedule-overrides.sql')}`, 'error'); return []; }),
    ]);
    navState.periods = periods;
    navState.overrides = overrides;
    navState.teaches = teachingMap(periods, currentTeachesPeriods());
    navState.byNumber = new Map();
    for (const p of periods) { const { n } = parsePeriodName(p.name); if (n !== null && !navState.byNumber.has(n)) navState.byNumber.set(n, p); }
    navState.today = null;
  } catch (err) { console.error('nav', err); }
  navTick();
  return navState;
})();

// Rebuild the teaches map + rerender when the user changes which periods
// they teach in the settings menu.
document.addEventListener('teacherpal:teachesPeriods', (e) => {
  const t = e.detail && e.detail.teachesPeriods;
  navState.teaches = teachingMap(navState.periods, t);
  navState.today = null;
  navTick();
});

// (shared.js wires [data-fullscreen] buttons at DOMContentLoaded, which fires after this script)

navTick();
setInterval(navTick, 1000);

// ---------------------------------------------------------------------------
// Settings → Courses: define courses and put periods in them. Several periods
// can share a course; Lesson Plans then keeps one plan per course per day.
// Attendance, seating, groups and bathroom stay per period. Changes save as
// they're made; 'teacherpal:courses' fires when the dialog closes after any
// change, so an open Lesson Plans page rebuilds its rows.
// ---------------------------------------------------------------------------
function openCoursesDialog() {
  let dlg = document.getElementById('courses-dialog');
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.id = 'courses-dialog';
    dlg.className = 'courses-dialog';
    dlg.innerHTML = `
      <div class="cd-inner">
        <div class="cd-head">
          <h2>Courses</h2>
          <button type="button" class="corner-btn" data-cd="close" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
        </div>
        <p class="cd-note">Periods in the same course share one lesson plan each day. Attendance, seating, groups and the bathroom log stay per period.</p>
        <div class="cd-body" id="cd-body"><p class="hint">Loading…</p></div>
      </div>`;
    document.body.appendChild(dlg);
    dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('[data-cd="close"]')) dlg.close(); });
    dlg.addEventListener('close', () => {
      if (dlg.dataset.changed) { delete dlg.dataset.changed; document.dispatchEvent(new CustomEvent('teacherpal:courses')); }
    });
  }
  const body = dlg.querySelector('#cd-body');
  let courses = [], periods = [];
  const changed = () => { dlg.dataset.changed = '1'; };
  const bellOf = (p) => { const { n } = parsePeriodName(p.name); return n; };
  const teaches = typeof currentTeachesPeriods === 'function' ? currentTeachesPeriods() : null;
  const taught = (p) => { const n = bellOf(p); return !teaches || n === null || teaches.includes(n); };

  function render() {
    const inCourse = (c) => periods.filter((p) => p.course_id === c.id).map((p) => (bellOf(p) !== null ? `P${bellOf(p)}` : p.name));
    body.innerHTML = `
      <section class="cd-sec">
        <h3>Your courses</h3>
        <ul class="cd-courses">${courses.map((c) => `
          <li data-course="${c.id}">
            <input type="text" value="${escapeHtml(c.name)}" aria-label="Course name" maxlength="80">
            <span class="cd-in${inCourse(c).length ? '' : ' none'}">${inCourse(c).length ? escapeHtml(inCourse(c).join(' · ')) : 'no periods'}</span>
            <button type="button" class="icon-btn" data-cd="delete" title="Delete course" aria-label="Delete ${escapeHtml(c.name)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg></button>
          </li>`).join('') || '<li class="cd-none">No courses yet — add the first one below.</li>'}
        </ul>
        <form class="cd-add" data-cd="add">
          <input type="text" placeholder="New course, e.g. English 9" aria-label="New course name" maxlength="80">
          <button type="submit">Add course</button>
        </form>
      </section>
      <section class="cd-sec">
        <h3>Periods</h3>
        <ul class="cd-periods">${periods.map((p) => `
          <li class="${taught(p) ? '' : 'not-taught'}">
            <span class="cd-pnum">${bellOf(p) !== null ? `P${bellOf(p)}` : ''}</span>
            <span class="cd-pname">${escapeHtml(p.name)}${taught(p) ? '' : ' <em>not taught</em>'}</span>
            <select data-period="${p.id}" aria-label="Course for ${escapeHtml(p.name)}">
              <option value="">No course</option>
              ${courses.map((c) => `<option value="${c.id}"${p.course_id === c.id ? ' selected' : ''}>${escapeHtml(c.name)}</option>`).join('')}
            </select>
          </li>`).join('') || '<li class="cd-none">No periods yet — add them on Rosters.</li>'}
        </ul>
      </section>`;
  }
  async function refresh() {
    try {
      [courses, periods] = await Promise.all([getCourses(), getPeriods()]);
      periods.sort((a, b) => (bellOf(a) ?? 99) - (bellOf(b) ?? 99) || a.sort_order - b.sort_order);
      render();
    } catch (err) {
      body.innerHTML = isMissingTableError(err)
        ? '<p class="cd-error">Courses aren\'t set up yet — run <b>migration-courses.sql</b> in the Supabase SQL editor.</p>'
        : `<p class="cd-error">Couldn't load your courses. ${escapeHtml(dbProblem(err))}</p>`;
    }
  }
  const fail = (err) => setStatus(/duplicate|23505|409/.test(String(err.message)) ? 'You already have a course with that name.' : String(err.message), 'error');

  body.onsubmit = async (e) => {
    e.preventDefault();
    const input = e.target.querySelector('input');
    const name = input.value.trim();
    if (!name) return;
    try { await createCourse(name, courses.length); changed(); input.value = ''; await refresh(); body.querySelector('.cd-add input').focus(); }
    catch (err) { fail(err); }
  };
  body.onchange = async (e) => {
    const sel = e.target.closest('select[data-period]');
    const li = e.target.closest('li[data-course]');
    try {
      if (sel) { await setPeriodCourse(sel.dataset.period, sel.value || null); changed(); await refresh(); }
      else if (li && e.target.matches('input')) {
        const c = courses.find((x) => x.id === li.dataset.course), name = e.target.value.trim();
        if (!name) { e.target.value = c.name; return; }
        if (name !== c.name) { await renameCourse(c.id, name); changed(); await refresh(); }
      }
    } catch (err) { fail(err); await refresh(); }
  };
  body.onkeydown = (e) => { if (e.key === 'Enter' && e.target.closest('li[data-course]') && e.target.matches('input')) { e.preventDefault(); e.target.blur(); } };
  body.onclick = async (e) => {
    const del = e.target.closest('[data-cd="delete"]'); if (!del) return;
    const c = courses.find((x) => x.id === del.closest('li').dataset.course);
    const n = await countCoursePlans(c.id).catch(() => 0);
    const msg = n
      ? `Delete ${c.name}?\n\nIts ${n} lesson plan${n === 1 ? '' : 's'} and their attachments are deleted too. Its periods keep their students, seating and attendance and go back to plans of their own.`
      : `Delete ${c.name}? Its periods go back to plans of their own.`;
    if (!confirm(msg)) return;
    try { await deleteCourse(c.id); changed(); await refresh(); } catch (err) { fail(err); }
  };
  body.innerHTML = '<p class="hint">Loading…</p>';
  if (!dlg.open) dlg.showModal();
  refresh();
}
