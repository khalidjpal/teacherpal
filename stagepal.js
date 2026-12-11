// StagePal: a class performance of a play. Two halves:
//   * the sign-up tracker (main tab): productions → scenes → roles, cast per
//     period from the rosters, with warnings (a student twice in one scene, a
//     role with nobody, students not cast yet), By scene / By student / Cast
//     list views;
//   * Perform mode: a painted backdrop, the scene title and that period's cast
//     as a playbill, on the projector through the full screen window
//     (stagepal-popout.html) or the mini window (?mini=1), run from the host
//     controls under the preview in the main tab.
// The main tab is the only writer; the other windows draw what it sends on
// BroadcastChannel('teacherpal-stagepal') and keep nothing of their own.
// Needs stagepal-backdrops.js (both windows), and in the main tab shared.js,
// schedule.js, nav.js and stagepal-plays.js. Data: migration-stagepal.sql.

(() => {
  const POPOUT = document.body.classList.contains('sp-popout');
  const MINI = new URLSearchParams(location.search).has('mini');
  const bc = 'BroadcastChannel' in window ? new BroadcastChannel('teacherpal-stagepal') : null;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Acts are always Roman numerals (Act I, Act II…), in every view and window.
  const roman = (n) => { n = Math.floor(Number(n)); if (!(n > 0 && n < 4000)) return String(n); let out = ''; [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']].forEach(([v, r]) => { while (n >= v) { out += r; n -= v; } }); return out; };
  const sceneTitle = (s) => (s.scene === 0 ? `Act ${roman(s.act)}, Prologue` : `Act ${roman(s.act)}, Scene ${s.scene}`);

  // =====================================================================
  // The stage: backdrop + title + playbill. Drawn the same way in every window.
  // view = { play, act, scene, location, backdrop, showCast, period, cast: [{ role, names: [] }] }
  // With the script on: script: { speaker, who, lines: [], dir, i, n, cont, more, next } (one speech,
  // or one page of a long one) is drawn instead of the playbill.
  // Several periods at once: periods: ['P1', 'P3'] and cast: [{ role, cols: [[names], [names]] }],
  // drawn as a table, the characters down the left and a column per period.
  // =====================================================================
  function makeStage(root) {
    root.innerHTML = `
      <div class="sp-bds" aria-hidden="true"></div>
      <div class="sp-shade" aria-hidden="true"></div>
      <header class="sp-titlecard"><span class="sp-tc-play"></span><h2 class="sp-tc-title"></h2><span class="sp-tc-loc"></span></header>
      <section class="sp-bill" aria-label="Cast">
        <div class="sp-bill-head"><span class="sp-bill-rule"></span><span class="sp-bill-kicker">The Cast</span><span class="sp-bill-rule"></span></div>
        <ol class="sp-bill-list"></ol>
        <p class="sp-bill-period"></p>
      </section>
      <section class="sp-script" aria-label="Script" hidden>
        <div class="sp-script-head"><span class="sp-script-speaker"></span><span class="sp-script-who"></span><span class="sp-script-count"></span></div>
        <p class="sp-script-dir"></p>
        <p class="sp-script-lines"></p>
        <p class="sp-script-next"></p>
      </section>
      <p class="sp-stage-wait" hidden></p>`;
    return { root, bdId: null };
  }
  function setBackdrop(stage, id) {
    if (stage.bdId === id) return;
    stage.bdId = id;
    const box = stage.root.querySelector('.sp-bds');
    const old = [...box.children];
    const layer = document.createElement('div');
    layer.className = 'sp-bd';
    layer.innerHTML = backdropSvg(id);
    box.appendChild(layer);
    if (!old.length) { layer.classList.add('in'); return; }
    void layer.offsetWidth;            // start from opacity 0 so the fade runs
    layer.classList.add('in');         // the new one fades in over the old (~600ms)
    for (const o of old) { o.classList.add('out'); setTimeout(() => o.remove(), 700); }
  }
  function renderStage(stage, v, waitText) {
    const r = stage.root;
    const wait = r.querySelector('.sp-stage-wait');
    if (!v) {
      setBackdrop(stage, 'blank');
      r.classList.add('clean');
      wait.hidden = !waitText; wait.textContent = waitText || '';
      return;
    }
    wait.hidden = true;
    setBackdrop(stage, v.backdrop || 'blank');
    r.classList.toggle('clean', !v.showCast);
    r.querySelector('.sp-tc-play').textContent = v.play || '';
    r.querySelector('.sp-tc-title').textContent = v.scene === 0 ? `Act ${roman(v.act)}, Prologue` : `Act ${roman(v.act)}, Scene ${v.scene}`;
    r.querySelector('.sp-tc-loc').textContent = v.location || '';
    // the script, speech by speech, in the playbill's place
    const sc = r.querySelector('.sp-script');
    sc.hidden = !v.script;
    if (v.script) {
      const x = v.script;
      r.querySelector('.sp-bill').hidden = true;
      sc.style.setProperty('--n', Math.max(3, x.lines.length + (x.dir ? 1 : 0)));
      sc.querySelector('.sp-script-speaker').textContent = x.speaker + (x.cont ? ' (cont.)' : '');
      sc.querySelector('.sp-script-who').textContent = x.who || '';
      sc.querySelector('.sp-script-count').textContent = `${x.i} / ${x.n}`;
      sc.querySelector('.sp-script-dir').textContent = x.dir || '';
      sc.querySelector('.sp-script-dir').hidden = !x.dir;
      sc.querySelector('.sp-script-lines').innerHTML = x.lines.map(esc).join('<br>') + (x.more ? ' <i>…</i>' : '');
      sc.querySelector('.sp-script-next').textContent = x.next ? `Next: ${x.next}` : '';
      return;
    }
    const list = r.querySelector('.sp-bill-list');
    const cast = v.cast || [];
    const multi = Array.isArray(v.periods) && v.periods.length > 1;
    r.querySelector('.sp-bill').classList.toggle('multi', multi);
    if (multi) {
      const who = (names) => `<span class="sp-bl-who${names.length ? '' : ' open'}">${names.length ? names.map(esc).join(' <i>&amp;</i> ') : '—'}</span>`;
      list.style.setProperty('--p', v.periods.length);
      list.style.setProperty('--n', cast.length + 1);
      list.dataset.cols = 'multi';
      list.innerHTML = `<li class="sp-bl-headrow"><span></span>${v.periods.map((p) => `<span class="sp-bl-per">${esc(p)}</span>`).join('')}</li>`
        + cast.map((c) => `<li><span class="sp-bl-role">${esc(c.role)}</span>${(c.cols || []).map(who).join('')}</li>`).join('');
      r.querySelector('.sp-bill').hidden = !cast.length;
      r.querySelector('.sp-bill-period').textContent = '';
      return;
    }
    const cols = cast.length > 12 ? 3 : cast.length > 6 ? 2 : 1;
    list.style.setProperty('--cols', cols);
    list.style.setProperty('--rows', Math.max(1, Math.ceil(cast.length / cols)));
    list.dataset.cols = cols;
    list.innerHTML = cast.map((c) => `<li><span class="sp-bl-role">${esc(c.role)}</span><span class="sp-bl-dots" aria-hidden="true"></span><span class="sp-bl-who${c.names.length ? '' : ' open'}">${c.names.length ? c.names.map(esc).join(' <i>&amp;</i> ') : '—'}</span></li>`).join('');
    r.querySelector('.sp-bill').hidden = !cast.length;
    r.querySelector('.sp-bill-period').textContent = v.period || '';
  }

  // =====================================================================
  // The full screen window and the mini window: draw what the main tab sends.
  // =====================================================================
  if (POPOUT) {
    document.body.classList.toggle('sp-mini', MINI);
    const stage = makeStage($('sp-stage'));
    let heard = false;
    renderStage(stage, null, '');
    if (bc) {
      bc.onmessage = (ev) => {
        const d = ev.data;
        if (!d || d.type !== 'state') return;
        heard = true;
        document.documentElement.toggleAttribute('data-effects', false);
        if (d.effects) document.documentElement.setAttribute('data-effects', 'reduced');
        renderStage(stage, d.view, 'Open a scene in StagePal and press Perform');
      };
      bc.postMessage({ type: 'request-state' });
      if (!MINI) {
        const here = () => bc.postMessage({ type: 'here' });
        here();
        setInterval(here, 2000);
        addEventListener('pagehide', () => bc.postMessage({ type: 'bye' }));
        const fs = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); };
        document.addEventListener('dblclick', fs);
        document.addEventListener('keydown', (e) => { if (e.key.toLowerCase() === 'f' && !e.ctrlKey && !e.metaKey && !e.altKey) fs(); });
      }
    }
    setTimeout(() => { if (!heard) renderStage(stage, null, 'Open StagePal in the main tab'); }, 1500);
    return;
  }

  // =====================================================================
  // The main tab. One period at a time: the period tabs pick whose casting
  // is on screen (the bell's period by default), and everything — the scene
  // list's bars and checks, the cast list, the picker, By student, the cast
  // list page, Perform — is for that period.
  // =====================================================================
  const KEY_PROD = 'teacherpal.stagepal.production';
  const KEY_VIEW = 'teacherpal.stagepal.view';
  const KEY_PERIOD = 'teacherpal.stagepal.period';
  const keyScene = (pid) => `teacherpal.stagepal.scene.${pid}`;
  const page = document.querySelector('.stage-page');
  const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';

  let allPeriods = [];              // every taught period: { id, name, n, course, short }
  let periods = [];                 // the open production's periods (all of them unless it names some)
  const studentsBy = new Map();     // periodId → students, by name
  const studentById = new Map();
  let productions = [];
  let prodId = null;
  let scenes = [], roles = [], castings = [];
  let sceneId = null;
  let periodId = null;              // the selected period tab
  let view = ['scene', 'student', 'print'].includes(localStorage.getItem(KEY_VIEW)) ? localStorage.getItem(KEY_VIEW) : 'scene';
  let missing = false;
  let picking = false;              // the play picker is up over a production (New production…)
  let nowPeriodId = null;           // the period the bell says is being taught
  const sel = { studentId: null, q: '' };   // By student
  const perf = { on: false, showCast: true, periods: [], script: false, step: 0 };   // periods: the ones performing, in tab order
  let pending = 0;

  // ---------- the script (stagepal-scripts.js; none for a custom play) ----------
  const SCRIPTS = typeof STAGE_SCRIPTS !== 'undefined' ? STAGE_SCRIPTS : {};
  const sceneScript = (s) => { const p = curProd(); const play = p && SCRIPTS[p.play_key]; return (play && s && play[`${s.act}.${s.scene}`]) || null; };
  const hasScript = () => { const p = curProd(); return !!(p && SCRIPTS[p.play_key]); };
  const nLines = (t) => t.split('\n').length;
  // a role's name → the speakers it covers in a scene. Exact name first ("First
  // Witch", "Capulet"); else a crowd role takes every numbered one ("Citizens"
  // → First Citizen, "Servingmen" → First / Second Servant).
  const ALIAS = { abram: ['abraham'], 'prince escalus': ['prince'], 'cousin capulet': ['second capulet'], captain: ['sergeant'],
    servingman: ['servant'], servingmen: ['servants'], servant: ['attendant'], 'a lord': ['lord'] };
  const single = (k) => (/men$/.test(k) ? k.replace(/men$/, 'man') : /[^s]s$/.test(k) ? k.slice(0, -1) : k);
  function speakersFor(script, name) {
    const all = [...new Set(script.filter((e) => e[0]).map((e) => e[0]))];
    const m = String(name).toLowerCase().match(/^([^()]*)(?:\(([^)]*)\))?/);
    const keys = [m[1].trim(), (m[2] || '').trim()].filter(Boolean).flatMap((k) => [k, ...(ALIAS[k] || [])]);
    for (const k of keys) { const hit = all.filter((x) => x.toLowerCase() === k); if (hit.length) return new Set(hit); }
    for (const k of keys) {
      const b = single(k);
      const hit = all.filter((x) => { const base = x.toLowerCase().replace(/^(first|second|third|fourth|both)\s+/, ''); return base !== x.toLowerCase() && (base === b || single(base) === b); });
      if (hit.length) return new Set(hit);
    }
    return new Set();
  }

  // ---------- derived ----------
  let I = null;   // index, rebuilt by reindex()
  function reindex() {
    scenes = [...scenes].sort((a, b) => a.act - b.act || a.scene - b.scene || a.sort_order - b.sort_order);
    const rolesByScene = new Map(scenes.map((s) => [s.id, []]));
    const roleById = new Map();
    for (const r of [...roles].sort((a, b) => a.sort_order - b.sort_order)) {
      roleById.set(r.id, r);
      if (rolesByScene.has(r.scene_id)) rolesByScene.get(r.scene_id).push(r);
    }
    // lines per role, from the script (no entry = no script, or nothing to say)
    const speakers = new Map(), lines = new Map();
    for (const s of scenes) {
      const script = sceneScript(s);
      if (!script) continue;
      for (const r of rolesByScene.get(s.id)) {
        const who = speakersFor(script, r.name);
        if (!who.size) continue;
        speakers.set(r.id, who);
        lines.set(r.id, script.reduce((n, e) => n + (who.has(e[0]) ? nLines(e[1]) : 0), 0));
      }
    }
    const stuLines = new Map();       // period|student → lines across the play
    const cell = new Map();           // role|period → [casting]
    const count = new Map();          // period|student → non-cut castings
    for (const c of castings) {
      { const r0 = roleById.get(c.role_id); if (r0 && !r0.cut && lines.has(r0.id)) { const k0 = `${c.period_id}|${c.student_id}`; stuLines.set(k0, (stuLines.get(k0) || 0) + lines.get(r0.id)); } }
      const k = `${c.role_id}|${c.period_id}`;
      if (!cell.has(k)) cell.set(k, []);
      cell.get(k).push(c);
      const r = roleById.get(c.role_id);
      if (r && !r.cut) count.set(`${c.period_id}|${c.student_id}`, (count.get(`${c.period_id}|${c.student_id}`) || 0) + 1);
    }
    I = { rolesByScene, roleById, cell, count, speakers, lines, stuLines };
  }
  // a casting is a roster student (student_id) or a typed name (name) for someone who isn't on the roster
  const cellOf = (roleId, pid = periodId) => (I.cell.get(`${roleId}|${pid}`) || []).filter((c) => (c.student_id ? studentById.has(c.student_id) : !!c.name));
  const whoName = (c) => (c.student_id ? studentById.get(c.student_id).name : c.name);
  const sameWho = (a, b) => (a.student_id || b.student_id ? a.student_id === b.student_id : String(a.name).toLowerCase() === String(b.name).toLowerCase());
  const rolesOf = (sid) => I.rolesByScene.get(sid) || [];
  const roleCount = (studentId) => I.count.get(`${periodId}|${studentId}`) || 0;
  const linesOfStudent = (studentId) => I.stuLines.get(`${periodId}|${studentId}`) || 0;
  const uncast = () => (studentsBy.get(periodId) || []).filter((s) => !roleCount(s.id));
  const performed = (s) => !!(s.performed && periodId && s.performed[periodId]);
  // the other (non-cut) roles a student has in a scene, this period
  const otherRoles = (scene, roleId, who) => rolesOf(scene.id).filter((r) => r.id !== roleId && !r.cut && cellOf(r.id).some((c) => sameWho(c, who)));
  const curScene = () => scenes.find((s) => s.id === sceneId) || null;
  const curProd = () => productions.find((p) => p.id === prodId) || null;
  const periodById = (id) => periods.find((p) => p.id === id) || null;
  const firstName = (n) => String(n).trim().split(/\s+/)[0];

  // ---------- saving ----------
  let saveErr = false;
  function track(promise) {
    pending++; paintSave();
    return promise.finally(() => { pending--; paintSave(); });
  }
  function paintSave() {
    const el = $('sp-save');
    el.textContent = pending ? 'Saving…' : saveErr ? 'Not saved' : '';
    el.dataset.state = pending ? 'saving' : saveErr ? 'error' : 'ok';
  }
  function fail(err, what) {
    console.error(what, err);
    saveErr = true; paintSave();
    setStatus(`${what}: ${dbProblem(err, 'migration-stagepal.sql')}`, 'error');
  }

  // ---------- boot ----------
  async function boot() {
    let nav = null;
    try { nav = await navReady; } catch { /* ignore */ }
    const all = nav && nav.periods && nav.periods.length ? nav.periods : await getPeriods().catch(() => []);
    const teaches = currentTeachesPeriods();
    periods = allPeriods = all.map((p) => {
      const { n, course } = parsePeriodName(p.name);
      return { id: p.id, name: p.name, n, course: course || '', short: n !== null ? `P${n}` : p.name };
    }).filter((p) => p.n === null || !teaches || teaches.includes(p.n))
      .sort((a, b) => (a.n ?? 99) - (b.n ?? 99) || a.name.localeCompare(b.name));
    try {
      const students = await getAllStudents();
      for (const p of periods) studentsBy.set(p.id, []);
      for (const s of students) {
        if (!studentsBy.has(s.period_id)) continue;
        studentsBy.get(s.period_id).push(s);
        studentById.set(s.id, s);
      }
      for (const list of studentsBy.values()) list.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
    } catch (err) { setStatus(`Couldn't load the rosters. ${dbProblem(err)}`, 'error'); }
    if (nav) {
      try {
        const now = new Date();
        const sched = resolveSchedule(now, nav.overrides || []);
        const ids = new Set(periods.map((p) => p.id));
        const n = suggestedPeriod(now, sched, (k) => nav.byNumber.has(k) && ids.has(nav.byNumber.get(k).id));
        nowPeriodId = n !== null ? nav.byNumber.get(n).id : null;
      } catch { /* weekend, no bells */ }
    }
    const last = localStorage.getItem(KEY_PERIOD);
    periodId = nowPeriodId || (periodById(last) ? last : null) || (periods[0] && periods[0].id) || null;
    try {
      productions = await getProductions();
    } catch (err) {
      missing = isMissingTableError(err);
      setStatus(missing ? 'StagePal isn’t set up yet. Run migration-stagepal.sql in the Supabase SQL editor.' : `Couldn't load your productions. ${dbProblem(err)}`, 'error');
    }
    const want = localStorage.getItem(KEY_PROD);
    prodId = (productions.find((p) => p.id === want) || productions[0] || {}).id || null;
    if (prodId) await loadProduction(prodId);
    paint();
  }

  // The periods the open production covers: its tabs, cast list, Perform
  // choices and "not yet cast" all go through `periods`. A period that has
  // since left the roster is ignored; none left = every period.
  // The selection lives on the production (period_ids) and, as a copy, in this
  // browser: before migration-stagepal.sql has added the column, the copy is
  // what keeps Romeo and Juliet to P1–P3 across reloads.
  const keyPeriods = (id) => `teacherpal.stagepal.periods.${id}`;
  function localPeriods(id) { try { const v = JSON.parse(localStorage.getItem(keyPeriods(id)) || 'null'); return Array.isArray(v) && v.length ? v.map(String) : null; } catch { return null; } }
  function rememberPeriods(prod, ids) { prod.period_ids = ids; try { localStorage.setItem(keyPeriods(prod.id), JSON.stringify(ids)); } catch { /* private mode */ } }
  const storedPeriods = (p) => (p && Array.isArray(p.period_ids) && p.period_ids.length ? p.period_ids.map(String) : p ? localPeriods(p.id) : null);
  // A production with no selection stored gets one: this browser's copy, else every period taught.
  function ensurePeriods(prod) {
    if (!prod || !allPeriods.length || (Array.isArray(prod.period_ids) && prod.period_ids.length)) return;
    const ids = localPeriods(prod.id) || allPeriods.map((p) => p.id);
    rememberPeriods(prod, ids);
    updateProduction(prod.id, { periodIds: ids }).then((row) => { if (row && Array.isArray(row.period_ids)) prod.period_ids = row.period_ids; }).catch(() => { /* kept in this browser */ });
  }
  function usePeriods() {
    const p = curProd();
    const ids = storedPeriods(p) || [];
    const list = allPeriods.filter((x) => ids.includes(x.id));
    periods = list.length ? list : allPeriods;
    if (!periodById(periodId)) {
      const last = localStorage.getItem(KEY_PERIOD);
      periodId = (periodById(nowPeriodId) ? nowPeriodId : null) || (periodById(last) ? last : null) || (periods[0] && periods[0].id) || null;
    }
    if (sel.studentId && (studentById.get(sel.studentId) || {}).period_id !== periodId) sel.studentId = null;
    perf.periods = perf.periods.filter((id) => periodById(id));
  }
  async function loadProduction(id) {
    prodId = id;
    localStorage.setItem(KEY_PROD, id);
    try {
      const d = await getProductionData(id);
      scenes = d.scenes; roles = d.roles; castings = d.castings;
    } catch (err) {
      scenes = []; roles = []; castings = [];
      setStatus(`Couldn't load this production. ${dbProblem(err, 'migration-stagepal.sql')}`, 'error');
    }
    ensurePeriods(curProd());
    usePeriods();
    reindex();
    const want = localStorage.getItem(keyScene(id));
    sceneId = (scenes.find((s) => s.id === want) || scenes[0] || {}).id || null;
  }

  // =====================================================================
  // Painting the tracker
  // =====================================================================
  function paint() {
    if (!I) reindex();
    const none = !productions.length || picking;
    $('sp-empty').hidden = !none;
    $('sp-body').hidden = none;
    $('sp-head').hidden = none;
    if (none) { paintEmpty(); paintSave(); return; }
    paintHead();
    paintSide();
    paintMain();
    paintSave();
    if (perf.on) paintPerform();
  }

  // ---------- the play picker: three posters ----------
  // flat inline-SVG motifs, three tones each (no gradients)
  const MOTIF = {
    'romeo-juliet': '<rect width="120" height="90" fill="#1A1220"/><circle cx="68" cy="32" r="13" fill="#F5EFE4"/><circle cx="74" cy="28" r="11.5" fill="#1A1220"/><path fill-rule="evenodd" fill="#3A2C45" d="M0 0H120V90H0Z M30 90V46a30 30 0 0 1 60 0V90Z"/><g fill="#8B2635"><rect x="24" y="66" width="72" height="4"/><rect x="24" y="86" width="72" height="4"/><rect x="29" y="70" width="3.5" height="16"/><rect x="40" y="70" width="3.5" height="16"/><rect x="51" y="70" width="3.5" height="16"/><rect x="65.5" y="70" width="3.5" height="16"/><rect x="76.5" y="70" width="3.5" height="16"/><rect x="87.5" y="70" width="3.5" height="16"/></g>',
    macbeth: '<rect width="120" height="90" fill="#1A1220"/><path fill="#F5EFE4" d="M35 46 31 19l15 13 14-19 14 19 15-13-4 27Z"/><rect x="35" y="46" width="50" height="7" fill="#A898AE"/><g fill="#8B2635"><circle cx="31" cy="18" r="3.2"/><circle cx="60" cy="12" r="3.2"/><circle cx="89" cy="18" r="3.2"/></g><g transform="rotate(-7 60 72)"><path fill="#A898AE" d="M20 72 76 67.5v9Z"/><rect x="76" y="62" width="4" height="20" rx="1" fill="#8B2635"/><rect x="80" y="69" width="15" height="6" fill="#8B2635"/><circle cx="97.5" cy="72" r="3.6" fill="#8B2635"/></g>',
    custom: '<rect width="120" height="90" fill="#1A1220"/><rect y="74" width="120" height="16" fill="#3A2C45"/><ellipse cx="60" cy="81" rx="22" ry="4.5" fill="#F5EFE4"/><path fill="#8B2635" d="M0 0H46C43 30 32 56 9 76H0Z M120 0H74c3 30 14 56 37 76h9Z"/><rect width="120" height="10" fill="#5E1823"/>',
  };
  // A built-in play you already have a production of opens that production
  // (no second empty copy), unless the picker was opened by New production….
  const existingOf = (key) => (picking !== 'new' && STAGE_PLAYS[key] ? productions.find((p) => p.play_key === key) || null : null);
  function playCards() {
    const cards = [
      ...Object.values(STAGE_PLAYS).map((p) => ({ key: p.key, title: p.title, sub: existingOf(p.key) ? 'In production · open it' : `A tragedy in five acts · ${p.scenes.length} scenes` })),
      { key: 'custom', title: 'Your own play', sub: 'Build it from scratch' },
    ];
    return cards.map((c) => `<button type="button" class="sp-poster" data-play="${c.key}">
      <svg class="sp-poster-art" viewBox="0 0 120 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${MOTIF[c.key] || MOTIF.custom}</svg>
      <span class="sp-poster-text"><b>${esc(c.title)}</b><small>${esc(c.sub)}</small></span>
    </button>`).join('');
  }
  function paintEmpty() {
    $('sp-empty-plays').innerHTML = playCards();
    $('sp-empty-plays').querySelectorAll('button').forEach((b) => { b.disabled = missing; });
    const prod = curProd();
    $('sp-pick-back').hidden = !(picking && prod);
    if (prod) $('sp-pick-back-name').textContent = prod.name;
  }

  function paintHead() {
    const s = $('sp-prod');
    s.innerHTML = '<option value="">All plays</option>' + productions.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join('');
    s.value = prodId || '';
    $('sp-tabs').innerHTML = periods.map((p) => `<button type="button" role="tab" class="sp-tab${p.id === nowPeriodId ? ' now' : ''}" data-period="${p.id}" aria-selected="${p.id === periodId}" tabindex="${p.id === periodId ? 0 : -1}" title="${esc(p.name)}${p.id === nowPeriodId ? ' (now)' : ''}">${esc(p.short)}</button>`).join('');
    const un = scenes.length ? uncast().length : 0;
    $('sp-uncast').hidden = !un;
    $('sp-uncast').textContent = `${un} not yet cast`;
    const done = scenes.filter(performed).length;
    $('sp-perfcount').textContent = scenes.length && done ? `${done} of ${scenes.length} performed` : '';
    document.querySelectorAll('.sp-views [data-view]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
  }

  // The side column is By student's roster only. By scene has no sidebar:
  // its navigation is the strip across the top (paintStrip).
  function paintSide() {
    paintStrip();
    const side = $('sp-side');
    side.dataset.view = view;
    $('sp-body').dataset.view = view;
    side.hidden = view !== 'student';
    if (view !== 'student') { side.innerHTML = ''; return; }
    const list = (studentsBy.get(periodId) || []).filter((s) => !sel.q || s.name.toLowerCase().includes(sel.q.toLowerCase()));
    side.innerHTML = `
      <input type="search" id="sp-stu-q" placeholder="Find a student" value="${esc(sel.q)}" autocomplete="off" aria-label="Find a student">
      <ul class="sp-stu-list sp-side-scroll">${list.map((s) => {
        const n = roleCount(s.id);
        return `<li><button type="button" class="sp-stu" data-student="${s.id}" aria-current="${s.id === sel.studentId}"><span>${esc(s.name)}</span><span class="sp-stu-n${n ? '' : ' none'}">${n || 'none'}</span></button></li>`;
      }).join('') || '<li class="sp-muted">No students</li>'}</ul>`;
  }

  // Acts in a row, then the open act's scenes in a row under it: the number,
  // the location small beneath, a check once this period has performed it.
  function paintStrip() {
    const el = $('sp-strip');
    const cur = curScene() || scenes[0];
    const show = view === 'scene' && !!cur;
    el.hidden = !show;
    if (!show) { el.innerHTML = ''; return; }
    const acts = [...new Set(scenes.map((s) => s.act))];
    el.innerHTML = `
      <div class="sp-acts" aria-label="Acts">${acts.map((a) => `<button type="button" class="sp-actbtn" data-actn="${a}" aria-current="${a === cur.act}">Act ${roman(a)}</button>`).join('<span class="sp-dot" aria-hidden="true">·</span>')}</div>
      <div class="sp-scenes" aria-label="Scenes in this act" style="--n:${scenes.filter((s) => s.act === cur.act).length}">${scenes.filter((s) => s.act === cur.act).map((s) => {
        const done = performed(s);
        return `<button type="button" class="sp-sc${done ? ' done' : ''}" data-scene="${s.id}" aria-current="${s.id === cur.id}" title="${esc(sceneTitle(s))}${s.location ? ` · ${esc(s.location)}` : ''}${done ? ' · performed' : ''}">
          <span class="sp-sc-num">${s.act}.${s.scene}${done ? `<span class="sp-sc-check" aria-label="Performed">${CHECK}</span>` : ''}</span>
          <span class="sp-sc-loc">${esc(s.location || sceneTitle(s))}</span>
        </button>`;
      }).join('')}</div>`;
  }
  $('sp-strip').addEventListener('click', (e) => {
    const a = e.target.closest('[data-actn]'), sc = e.target.closest('[data-scene]');
    const to = sc ? sc.dataset.scene : a ? (scenes.find((s) => s.act === +a.dataset.actn) || {}).id : null;
    if (!to || to === sceneId) return;
    gotoScene(to); paintSide(); paintMain();
  });
  // ← → walk the scenes, across acts (not while typing, in a dialog, or on the period tabs)
  document.addEventListener('keydown', (e) => {
    if ((e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;
    if (view !== 'scene' || perf.on || picking || !productions.length || document.querySelector('dialog[open]')) return;
    const t = e.target;
    if (t instanceof Element && t.closest('input, textarea, select, [role="tablist"], [contenteditable]')) return;
    const i = scenes.findIndex((s) => s.id === sceneId), next = scenes[i + (e.key === 'ArrowLeft' ? -1 : 1)];
    if (i < 0 || !next) return;
    e.preventDefault();
    gotoScene(next.id); paintSide(); paintMain();
  });

  function paintMain() {
    const main = $('sp-main');
    main.dataset.view = view;
    if (!periodId) { main.innerHTML = '<p class="sp-nothing">No periods yet. Add them on the Rosters page.</p>'; return; }
    if (view === 'scene') return paintSceneMain(main);
    if (view === 'student') return paintStudentMain(main);
    const p = periodById(periodId);
    main.innerHTML = `<div class="sp-print-bar"><button type="button" class="sp-btn" data-act="print">Print ${esc(p.short)}</button><button type="button" class="sp-textbtn" data-act="print-all">Print every period</button></div><article class="sp-paper">${castListHtml(p)}</article>`;
  }

  // Casting is typing. An empty role is a box ("Unassigned"): type, and the
  // matching students of this period drop down; Enter takes the top one, or
  // the name as typed when nobody matches (someone who isn't on the roster).
  // Tab goes to the next role. A filled name is a button: click to retype it.
  let edit = null;   // the box being typed in: { roleId, key (the casting being changed), adding, active, input }
  let kseq = 0;
  const keyOf = (c) => c._k || (c._k = `k${++kseq}`);   // a casting's key on the page (its id changes when it saves)
  function paintSceneMain(main) {
    const s = curScene();
    if (!s) {
      main.innerHTML = `<p class="sp-nothing">${scenes.length ? 'Pick a scene.' : 'This play has no scenes yet.'}</p>${scenes.length ? '' : '<button type="button" class="sp-btn" data-act="add-scene">Add the first scene</button>'}`;
      return;
    }
    const done = performed(s);
    const script = sceneScript(s);
    const badge = (r) => (I.lines.has(r.id) ? `<small class="sp-lines">${I.lines.get(r.id)} ${I.lines.get(r.id) === 1 ? 'line' : 'lines'}</small>` : '');
    const roleName = (r) => (I.lines.has(r.id) ? `<button type="button" class="sp-role-btn" tabindex="-1" data-lines="${r.id}" title="See ${esc(r.name)}'s lines in this scene">${esc(r.name)}</button>` : esc(r.name));
    const rows = rolesOf(s.id).map((r) => {
      if (r.cut) return `<li class="sp-row cut"><span class="sp-row-role">${esc(r.name)}</span><span class="sp-row-who">Cut</span><button type="button" class="sp-cut" data-cut="${r.id}">Restore</button></li>`;
      const cs = cellOf(r.id);
      const ed = edit && edit.roleId === r.id ? edit : null;
      const box = (val, attr) => `<span class="sp-inwrap"><input type="text" class="sp-in" data-in="${r.id}"${attr} value="${esc(val)}" placeholder="Unassigned" maxlength="80" autocomplete="off" spellcheck="false" aria-label="${esc(r.name)}: type a student's name"><small class="sp-in-note"></small></span>`;
      const notes = [];
      for (const c of cs) {
        const other = otherRoles(s, r.id, c);
        if (other.length) notes.push(`${esc(firstName(whoName(c)))} is also ${other.map((o) => esc(o.name)).join(' and ')} in this scene`);
      }
      let who = cs.map((c) => (ed && ed.key === keyOf(c)
        ? box(whoName(c), ` data-key="${keyOf(c)}"`)
        : `<span class="sp-name"><button type="button" class="sp-name-btn" data-edit="${keyOf(c)}" title="Click to change">${esc(whoName(c))}</button><button type="button" class="sp-x" data-clear="${keyOf(c)}" tabindex="-1" title="Clear" aria-label="Clear ${esc(whoName(c))}">×</button></span>`)).join('<i>&amp;</i>');
      if (!cs.length) who = box('', '');
      else if (ed && ed.adding) who += `<i>&amp;</i>${box('', ' data-adding="1"')}`;
      else who += `<button type="button" class="sp-add" data-add="${r.id}" tabindex="-1" title="Add a second student to this role" aria-label="Add a second student to ${esc(r.name)}">+</button>`;
      return `<li class="sp-row${cs.length ? '' : ' open'}" data-role="${r.id}">
        <span class="sp-row-role">${roleName(r)}${badge(r)}</span>
        <span class="sp-row-who">${who}${notes.length ? `<small class="sp-row-note">${notes.join(' · ')}</small>` : ''}</span>
        <button type="button" class="sp-cut" tabindex="-1" data-cut="${r.id}" title="Skip this role in this scene">Cut</button>
      </li>`;
    }).join('');
    main.innerHTML = `
      <header class="sp-scene-head">
        <div class="sp-scene-titles"><p class="sp-kicker">${esc(sceneTitle(s))}</p><h2>${esc(s.location || sceneTitle(s))}</h2></div>
        <button type="button" class="sp-btn sp-btn-gold" data-act="perform">Perform</button>
      </header>
      <ul class="sp-cast sp-cast-grid">${rows || '<li class="sp-muted">No characters in this scene yet.</li>'}</ul>
      <footer class="sp-scene-foot">
        ${script ? '<button type="button" class="sp-textbtn" data-act="read">Read the scene</button>' : ''}
        <button type="button" class="sp-textbtn${done ? ' sp-performed' : ''}" data-act="performed" aria-pressed="${done}">${done ? `<span class="sp-sc-check">${CHECK}</span>Performed` : 'Mark performed'}</button>
        <button type="button" class="sp-textbtn" data-act="edit-scene">Edit scene</button>
        <button type="button" class="sp-textbtn" data-act="add-scene">Add a scene</button>
      </footer>`;
  }

  // ---------- the matches under the box ----------
  const sug = document.createElement('ul');
  sug.className = 'sp-sug';
  sug.hidden = true;
  sug.setAttribute('role', 'listbox');
  page.appendChild(sug);
  let sugItems = [];
  function matchesFor(text, roleId) {
    const typed = text.trim().replace(/\s+/g, ' ').slice(0, 80), q = typed.toLowerCase(), s = curScene();
    if (!q || !s) return [];
    const out = (studentsBy.get(periodId) || []).map((st) => {
      const n = st.name.toLowerCase();
      return { st, rank: n.startsWith(q) ? 0 : n.split(/\s+/).some((w) => w.startsWith(q)) ? 1 : n.includes(q) ? 2 : 9 };
    }).filter((x) => x.rank < 9).sort((a, b) => a.rank - b.rank || a.st.name.localeCompare(b.st.name)).slice(0, 8)
      .map(({ st }) => { const who = { student_id: st.id, name: null }; return { who, label: st.name, n: roleCount(st.id), other: otherRoles(s, roleId, who) }; });
    if (!out.some((x) => x.label.toLowerCase() === q)) { const who = { student_id: null, name: typed }; out.push({ who, label: typed, free: true, other: otherRoles(s, roleId, who) }); }
    return out;
  }
  function hideSug() { sug.hidden = true; sug.innerHTML = ''; sugItems = []; }
  function paintSug() {
    const inp = edit && edit.input;
    if (!inp || !inp.isConnected) { hideSug(); return; }
    sugItems = matchesFor(inp.value, edit.roleId);
    edit.active = Math.max(0, Math.min(edit.active, sugItems.length - 1));
    const note = inp.parentElement.querySelector('.sp-in-note');
    const top = sugItems[edit.active];
    if (note) note.textContent = top && top.other.length ? `Already ${top.other.map((o) => o.name).join(' and ')} in this scene` : '';
    if (!sugItems.length) { hideSug(); return; }
    sug.innerHTML = sugItems.map((x, i) => `<li role="option" data-i="${i}" aria-selected="${i === edit.active}"><span class="sp-sug-name">${x.free ? `Use “${esc(x.label)}”` : esc(x.label)}</span><span class="sp-sug-meta${x.other.length ? ' here' : ''}">${x.other.length ? `already ${esc(x.other.map((o) => o.name).join(', '))}` : x.free ? 'not on the roster' : x.n ? `${x.n} ${x.n === 1 ? 'role' : 'roles'}` : 'no roles yet'}</span></li>`).join('');
    sug.hidden = false;
    const r = inp.getBoundingClientRect(), w = Math.max(r.width, 272), h = sug.offsetHeight;
    sug.style.width = `${w}px`;
    sug.style.left = `${Math.max(8, Math.min(r.left, innerWidth - w - 8))}px`;
    sug.style.top = `${r.bottom + h + 6 > innerHeight && r.top - h - 4 > 0 ? r.top - h - 4 : r.bottom + 4}px`;
  }
  sug.addEventListener('mousedown', (e) => e.preventDefault());   // keep the caret in the box
  sug.addEventListener('click', (e) => {
    const li = e.target.closest('li[data-i]');
    if (!li || !edit || !edit.input) return;
    edit.active = +li.dataset.i;
    commitEdit(edit.input, 0);
  });
  addEventListener('resize', hideSug);
  $('sp-main').addEventListener('scroll', hideSug);

  // ---------- typing in a box ----------
  const castOrder = () => { const s = curScene(); return s ? rolesOf(s.id).filter((r) => !r.cut).map((r) => r.id) : []; };
  function focusRole(roleId) {
    const row = roleId && $('sp-main').querySelector(`.sp-row[data-role="${roleId}"]`);
    const el = row && (row.querySelector('.sp-in') || row.querySelector('.sp-name-btn'));
    if (el) el.focus();
    return !!el;
  }
  function focusNext(roleId, dir) {
    const order = castOrder(), to = order[order.indexOf(roleId) + dir];
    if (to && focusRole(to)) return;
    const el = $('sp-main').querySelector(dir > 0 ? '.sp-scene-foot button' : '[data-act="perform"]');
    if (el) el.focus();
  }
  function startEdit(roleId, key, adding) {
    edit = { roleId, key: key || null, adding: !!adding, active: 0, input: null };
    hideSug();
    paintMain();
    const inp = $('sp-main').querySelector(key ? `.sp-in[data-key="${key}"]` : '.sp-in[data-adding]');
    if (!inp) { edit = null; return; }
    edit.input = inp;
    inp.focus(); inp.select();
  }
  // Take what's in the box: the highlighted match, or nothing when it's empty
  // (which clears a name being changed). move: 1 next role, -1 previous, 0 stay.
  function commitEdit(inp, move) {
    const ed = edit;
    if (!ed) return;
    const text = inp.value.trim();
    const items = text ? matchesFor(text, ed.roleId) : [];
    const choice = items.length ? items[Math.min(ed.active, items.length - 1)].who : null;
    const old = ed.key ? castings.find((c) => c._k === ed.key) : null;
    edit = null; hideSug();
    if (!(old && choice && sameWho(old, choice))) {
      if (old) removeCast(old, true);
      if (choice && !cellOf(ed.roleId).some((c) => sameWho(c, choice))) addCast(ed.roleId, choice, true);
    }
    afterChange();
    if (move) focusNext(ed.roleId, move); else focusRole(ed.roleId);
  }
  function cancelEdit(refocus) {
    const ed = edit;
    if (!ed) return;
    edit = null; hideSug();
    if (ed.key || ed.adding) { paintMain(); if (refocus) focusRole(ed.roleId); }
    else if (ed.input && ed.input.isConnected) { ed.input.value = ''; const n = ed.input.parentElement.querySelector('.sp-in-note'); if (n) n.textContent = ''; }
  }
  $('sp-main').addEventListener('focusin', (e) => {
    const inp = e.target instanceof Element ? e.target.closest('.sp-in') : null;
    if (!inp || (edit && edit.input === inp)) return;
    const prev = edit;
    edit = { roleId: inp.dataset.in, key: inp.dataset.key || null, adding: inp.dataset.adding === '1', active: 0, input: inp };
    hideSug();
    if (prev && (prev.key || prev.adding)) { const id = edit.roleId; edit = null; paintMain(); focusRole(id); }   // put the half-changed name back
  });
  $('sp-main').addEventListener('focusout', (e) => {
    const inp = e.target instanceof Element ? e.target.closest('.sp-in') : null;
    const mine = edit;
    if (!inp || !mine || mine.input !== inp) return;
    setTimeout(() => { if (edit === mine && document.activeElement !== inp) cancelEdit(false); }, 0);
  });
  $('sp-main').addEventListener('input', (e) => {
    if (!(e.target instanceof Element) || !e.target.matches('.sp-in') || !edit || edit.input !== e.target) return;
    edit.active = 0;
    paintSug();
  });
  $('sp-main').addEventListener('keydown', (e) => {
    const inp = e.target instanceof Element && e.target.matches('.sp-in') ? e.target : null;
    if (!inp || !edit || edit.input !== inp) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!sugItems.length) return;
      e.preventDefault();
      edit.active = Math.max(0, Math.min(sugItems.length - 1, edit.active + (e.key === 'ArrowDown' ? 1 : -1)));
      paintSug();
    } else if (e.key === 'Enter') { e.preventDefault(); commitEdit(inp, 1); }
    else if (e.key === 'Tab') { e.preventDefault(); commitEdit(inp, e.shiftKey ? -1 : 1); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); const had = !!inp.value; cancelEdit(true); if (!had && inp.isConnected) inp.blur(); }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || document.querySelector('dialog[open]')) return;
    if (document.body.classList.contains('present') || document.fullscreenElement) return;   // Esc leaves full screen first
    if (perf.on) leavePerform();
    else if (picking && productions.length) { picking = false; paint(); }
  });
  // nav.js: Esc on the tracker itself goes back to the hub, once nothing is saving
  window.tpLeave = () => (perf.on || (picking && productions.length) ? false : pending ? 'Your last change is still saving. Go back to the hub anyway?' : null);

  // ---------- the script views: one character's lines, and the whole scene ----------
  const speechHtml = (t) => t.split('\n').map(esc).join('<br>');
  function openLines(roleId) {
    const r = I.roleById.get(roleId), s = curScene(), script = s && sceneScript(s), who = I.speakers.get(roleId);
    if (!r || !script || !who) return;
    const cast = cellOf(roleId).map((c) => whoName(c));
    const n = I.lines.get(roleId);
    $('sp-lines-h').textContent = r.name;
    $('sp-lines-sub').textContent = `${sceneTitle(s)} · ${n} ${n === 1 ? 'line' : 'lines'}${cast.length ? ` · ${cast.join(' & ')}` : ''}`;
    let html = '', prev = null;     // prev: what comes just before, their cue
    for (const e of script) {
      if (who.has(e[0])) {
        const cue = !prev ? '' : prev[0] ? `<p class="sp-cue"><b>${esc(prev[0])}</b> … ${esc(prev[1].split('\n').pop())}</p>` : `<p class="sp-cue"><i>${esc(prev[1])}</i></p>`;
        html += `<div class="sp-sl">${cue}<p class="sp-speech">${speechHtml(e[1])}</p></div>`;
      }
      prev = e;
    }
    $('sp-lines-body').innerHTML = html;
    $('sp-lines-dialog').showModal();
    $('sp-lines-body').scrollTop = 0;
  }
  function openRead() {
    const s = curScene(), script = s && sceneScript(s);
    if (!script) return;
    const p = periodById(periodId);
    const castOf = new Map();       // speaker → the students playing them (the selected period)
    for (const r of rolesOf(s.id)) {
      if (r.cut || !I.speakers.has(r.id)) continue;
      const names = cellOf(r.id).map((c) => whoName(c));
      for (const sp of I.speakers.get(r.id)) castOf.set(sp, [...(castOf.get(sp) || []), ...names]);
    }
    $('sp-read-h').textContent = s.location || sceneTitle(s);
    $('sp-read-sub').textContent = `${sceneTitle(s)}${p ? ` · ${p.name}` : ''}`;
    $('sp-read-body').innerHTML = script.map((e) => (e[0]
      ? `<div class="sp-sp"><h3>${esc(e[0])}${(castOf.get(e[0]) || []).length ? `<span>${esc([...new Set(castOf.get(e[0]))].join(' & '))}</span>` : ''}</h3><p class="sp-speech">${speechHtml(e[1])}</p></div>`
      : `<p class="sp-dir">${esc(e[1])}</p>`)).join('');
    $('sp-read-dialog').showModal();
    $('sp-read-body').scrollTop = 0;
  }
  $('sp-lines-close').addEventListener('click', () => $('sp-lines-dialog').close());
  $('sp-read-close').addEventListener('click', () => $('sp-read-dialog').close());

  // the roles a student has, scene by scene (the selected period)
  function partsOf(studentId) {
    const out = [];
    for (const s of scenes) {
      const rs = rolesOf(s.id).filter((r) => !r.cut && cellOf(r.id).some((c) => c.student_id === studentId));
      if (rs.length) out.push({ scene: s, roles: rs });
    }
    return out;
  }
  function paintStudentMain(main) {
    const st = studentById.get(sel.studentId);
    const p = periodById(periodId);
    if (!st || st.period_id !== p.id) { main.innerHTML = '<p class="sp-nothing">Pick a student to see every role they have.</p>'; return; }
    const parts = partsOf(st.id);
    const nRoles = parts.reduce((n, x) => n + x.roles.length, 0);
    let body;
    if (parts.length) {
      body = `<ul class="sp-cast">${parts.map(({ scene, roles: rs }) => `<li class="sp-row${performed(scene) ? ' done' : ''}" data-goto="${scene.id}" role="button" tabindex="0">
        <span class="sp-row-role">${esc(sceneTitle(scene))}<small>${esc(scene.location)}</small></span>
        <span class="sp-row-who">${rs.map((r) => esc(r.name)).join(' <i>&amp;</i> ')}${rs.length > 1 ? '<small class="sp-row-note">Two roles in one scene</small>' : ''}</span>
        ${performed(scene) ? `<span class="sp-sc-check" aria-label="Performed">${CHECK}</span>` : ''}
      </li>`).join('')}</ul>`;
    } else {
      const open = [];
      for (const s of scenes) for (const r of rolesOf(s.id)) if (!r.cut && !cellOf(r.id).length) open.push({ s, r });
      body = `<p class="sp-notcast">Not in anything yet.</p>${open.length ? `<p class="sp-sub">Roles still open in ${esc(p.short)}</p><div class="sp-open">${open.slice(0, 60).map(({ s, r }) => `<button type="button" class="sp-pill" data-goto="${s.id}"><span>${s.act}.${s.scene}</span>${esc(r.name)}</button>`).join('')}</div>` : ''}`;
    }
    main.innerHTML = `
      <header class="sp-scene-head"><div class="sp-scene-titles"><p class="sp-kicker">${esc(p.name)}${nRoles ? ` · ${nRoles} ${nRoles === 1 ? 'role' : 'roles'}` : ''}</p><h2>${esc(st.name)}</h2></div></header>
      ${body}`;
  }

  // ---------- the cast list (on screen and printed) ----------
  function castListHtml(p) {
    const prod = curProd();
    let html = `<header class="cl-head"><p class="cl-kicker">Cast list</p><h1>${esc(prod ? prod.name : '')}</h1><p class="cl-period">${esc(p.name)}</p></header>`;
    let act = null;
    for (const s of scenes) {
      if (s.act !== act) { if (act !== null) html += '</section>'; act = s.act; html += `<section class="cl-act"><h2>Act ${roman(s.act)}</h2>`; }
      const rs = rolesOf(s.id).filter((r) => !r.cut);
      html += `<div class="cl-scene"><h3>${s.scene === 0 ? 'Prologue' : `Scene ${s.scene}`}<span>${esc(s.location)}</span></h3><dl>${rs.map((r) => {
        const names = cellOf(r.id, p.id).map((c) => esc(whoName(c)));
        return `<div><dt>${esc(r.name)}</dt><dd${names.length ? '' : ' class="open"'}>${names.length ? names.join(' &amp; ') : '—'}</dd></div>`;
      }).join('')}</dl></div>`;
    }
    if (act !== null) html += '</section>';
    return html;
  }
  function printCastList(everyPeriod) {
    const list = everyPeriod ? periods : periods.filter((p) => p.id === periodId);
    if (!list.length) return;
    const css = `@page{margin:14mm}body{font:11pt/1.35 Georgia,'Times New Roman',serif;color:#000;margin:0}
      .sp-paper{page-break-after:always}.sp-paper:last-child{page-break-after:auto}
      .cl-head{text-align:center;border-bottom:2px solid #000;padding-bottom:8pt;margin-bottom:10pt}
      .cl-kicker{margin:0;letter-spacing:.3em;text-transform:uppercase;font-size:9pt}.cl-head h1{margin:4pt 0;font-size:22pt}.cl-period{margin:0;font-style:italic}
      .cl-act{columns:2;column-gap:18pt}
      .cl-act h2{column-span:all;font-size:13pt;letter-spacing:.2em;text-transform:uppercase;text-align:center;margin:12pt 0 4pt;border-bottom:1px solid #999}
      .cl-scene{break-inside:avoid;margin:0 0 8pt}.cl-scene h3{font-size:11pt;margin:0 0 2pt}.cl-scene h3 span{font-weight:normal;font-style:italic;margin-left:6pt}
      dl{margin:0}dl div{display:flex;gap:4pt;align-items:baseline;border-bottom:1px dotted #aaa}dt{white-space:nowrap}
      dd{margin:0 0 0 auto;text-align:right;font-weight:bold}dd.open{font-weight:normal;color:#777}`;
    const frame = document.createElement('iframe');
    frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
    document.body.appendChild(frame);
    const d = frame.contentDocument;
    d.open();
    d.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Cast list</title><style>${css}</style></head><body>${list.map((p) => `<article class="sp-paper">${castListHtml(p)}</article>`).join('')}</body></html>`);
    d.close();
    setTimeout(() => { frame.contentWindow.focus(); frame.contentWindow.print(); setTimeout(() => frame.remove(), 1000); }, 200);
  }

  // =====================================================================
  // Casting writes. Optimistic: the page changes at once, the row follows.
  // =====================================================================
  function addCast(roleId, who, quiet) {
    const pid = periodId;
    const tmp = { id: `tmp${Date.now()}${Math.random()}`, production_id: prodId, role_id: roleId, period_id: pid, student_id: who.student_id || null, name: who.student_id ? null : who.name };
    castings.push(tmp);
    if (!quiet) afterChange();
    tmp._p = (async () => {
      try {
        const row = await track(who.student_id ? addCasting(prodId, roleId, pid, who.student_id) : addCastingName(prodId, roleId, pid, who.name));
        Object.assign(tmp, row);
        saveErr = false; paintSave();
      } catch (err) {
        castings = castings.filter((c) => c !== tmp);
        afterChange();
        if (!who.student_id && ['PGRST204', '23502', '42703'].includes(err.pgCode)) { saveErr = true; paintSave(); setStatus('To cast someone who isn’t on the roster, run migration-stagepal.sql again in the Supabase SQL editor.', 'error'); }
        else fail(err, "Couldn't cast that");
      } finally { delete tmp._p; }
    })();
    return tmp._p;
  }
  async function removeCast(c, quiet) {
    castings = castings.filter((x) => x !== c);
    if (!quiet) afterChange();
    try {
      if (c._p) await c._p;                              // still saving: wait for its row
      if (String(c.id).startsWith('tmp')) return;        // it never saved
      await track(removeCasting(c.id));
      saveErr = false; paintSave();
    } catch (err) { castings.push(c); afterChange(); fail(err, "Couldn't remove that"); }
  }
  function afterChange() {
    reindex();
    paintHead(); paintSide(); paintMain();
    if (perf.on) paintPerform();
  }
  async function toggleCut(roleId) {
    const r = I.roleById.get(roleId);
    if (!r) return;
    r.cut = !r.cut;
    afterChange();
    try { await track(updateStageRole(r.id, { cut: r.cut })); saveErr = false; paintSave(); } catch (err) { r.cut = !r.cut; afterChange(); fail(err, "Couldn't change that role"); }
  }
  // one period (the tracker) or every period performing: all done → unmark them, else mark them all
  async function togglePerformed(ids) {
    const s = curScene();
    ids = (ids && ids.length ? ids : [periodId]).filter(Boolean);
    if (!s || !ids.length) return;
    const before = { ...(s.performed || {}) };
    const next = { ...before };
    const all = ids.every((id) => next[id]);
    for (const id of ids) { if (all) delete next[id]; else if (!next[id]) next[id] = new Date().toISOString(); }
    s.performed = next;
    afterChange();
    try { await track(updateStageScene(s.id, { performed: next })); saveErr = false; paintSave(); } catch (err) { s.performed = before; afterChange(); fail(err, "Couldn't mark it"); }
  }

  // =====================================================================
  // Productions and scenes
  // =====================================================================
  // A poster lifts for a moment, then the screen changes. A built-in play is
  // made straight away under its own title (numbered if that name is taken);
  // "Your own play" asks for a name first.
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function uniqueName(title) {
    const taken = new Set(productions.map((p) => p.name.toLowerCase()));
    if (!taken.has(title.toLowerCase())) return title;
    for (let n = 2; ; n++) if (!taken.has(`${title} ${n}`.toLowerCase())) return `${title} ${n}`;
  }
  let choosing = false;
  $('sp-empty-plays').addEventListener('click', (e) => {
    const b = e.target.closest('[data-play]');
    if (!b || b.disabled || choosing) return;
    choosing = true;
    b.classList.add('going');
    setTimeout(async () => {
      b.classList.remove('going');
      try {
        const key = b.dataset.play;
        const have = existingOf(key);
        if (have) { picking = false; if (have.id !== prodId) await loadProduction(have.id); paint(); return; }
        if (STAGE_PLAYS[key] && allPeriods.length < 2) await createFromPlay(key, uniqueName(STAGE_PLAYS[key].title), null);
        else openProdDialog({ mode: 'create', key });
      } finally { choosing = false; }
    }, still() ? 0 : 220);
  });
  // One dialog makes a production and edits its settings: the name and the
  // periods it covers (Romeo and Juliet for the English 9 periods only).
  let prodDlg = null;   // { mode: 'create', key } | { mode: 'edit' }
  function openProdDialog(d) {
    prodDlg = d;
    const edit = d.mode === 'edit', prod = curProd(), play = !edit && STAGE_PLAYS[d.key];
    $('sp-new-h').textContent = edit ? 'Production settings' : play ? play.title : 'Your own play';
    $('sp-new-name').value = edit ? prod.name : play ? uniqueName(play.title) : '';
    $('sp-new-go').textContent = edit ? 'Save' : 'Create';
    const on = new Set(edit ? periods.map((p) => p.id) : allPeriods.map((p) => p.id));
    $('sp-new-periods').innerHTML = allPeriods.map((p) => `<label class="sp-check"><input type="checkbox" value="${p.id}"${on.has(p.id) ? ' checked' : ''}><span><b>${esc(p.short)}</b>${p.course ? ` <small>${esc(p.course)}</small>` : ''}</span></label>`).join('');
    const courses = [...new Set(allPeriods.map((p) => p.course).filter(Boolean))];
    $('sp-new-quick').innerHTML = courses.length > 1 ? courses.map((c) => `<button type="button" class="sp-textbtn" data-course="${esc(c)}">${esc(c)} only</button>`).join('') + '<button type="button" class="sp-textbtn" data-course="">All</button>' : '';
    $('sp-new-periods-field').hidden = !allPeriods.length;
    $('sp-new-note').textContent = edit ? 'Casting for a period you take off is kept, in case you add it back.' : '';
    $('sp-new-note').hidden = !edit;
    $('sp-new-err').textContent = '';
    $('sp-new-dialog').showModal();
    if (edit || play) $('sp-new-go').focus(); else $('sp-new-name').focus();
  }
  $('sp-new-quick').addEventListener('click', (e) => {
    const b = e.target.closest('[data-course]');
    if (!b) return;
    const byId = new Map(allPeriods.map((p) => [p.id, p]));
    for (const c of $('sp-new-periods').querySelectorAll('input')) c.checked = !b.dataset.course || byId.get(c.value).course === b.dataset.course;
    $('sp-new-err').textContent = '';
  });
  $('sp-new-cancel').addEventListener('click', () => $('sp-new-dialog').close());
  $('sp-new-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const d = prodDlg;
    if (!d) return;
    const name = $('sp-new-name').value.trim();
    if (!name) { $('sp-new-name').focus(); return; }
    const ids = [...$('sp-new-periods').querySelectorAll('input:checked')].map((c) => c.value);
    if (allPeriods.length && !ids.length) { $('sp-new-err').textContent = 'Pick at least one period.'; return; }
    const periodIds = ids.length ? ids : null;     // always the periods by name, so the tabs never show one that wasn't picked
    $('sp-new-go').disabled = true;
    try {
      if (d.mode === 'edit') {
        const prod = curProd();
        try {
          Object.assign(prod, await track(updateProduction(prod.id, { name, periodIds })));
          if (periodIds) rememberPeriods(prod, periodIds);
          if (!productionPeriodsSaved()) setStatus('The periods are saved on this computer. To have them follow you to other computers, run migration-stagepal.sql again in the Supabase SQL editor.', 'error');
          usePeriods();
          paint();
        } catch (err) { fail(err, "Couldn't save the settings"); }
      } else await createFromPlay(d.key, name, periodIds);
      $('sp-new-dialog').close();
    } finally { $('sp-new-go').disabled = false; }
  });
  $('sp-pick-back').addEventListener('click', () => { picking = false; paint(); });

  async function createFromPlay(key, name, periodIds) {
    let prod;
    try {
      prod = await track(createProduction({ name, playKey: key, sortOrder: productions.length, periodIds }));
      if (periodIds) rememberPeriods(prod, periodIds);
      if (periodIds && !productionPeriodsSaved()) setStatus('The periods are saved on this computer. To have them follow you to other computers, run migration-stagepal.sql again in the Supabase SQL editor.', 'error');
      const play = STAGE_PLAYS[key];
      if (play) {
        const rows = await track(createStageScenes(prod.id, play.scenes.map((s) => ({ act: s.act, scene: s.scene, location: s.location, backdrop: s.backdrop, sort_order: s.act * 100 + s.scene }))));
        const idOf = new Map(rows.map((r) => [`${r.act}.${r.scene}`, r.id]));
        await track(createStageRoles(prod.id, play.scenes.flatMap((s) => s.roles.map((n, i) => ({ scene_id: idOf.get(`${s.act}.${s.scene}`), name: n, sort_order: i })))));
      }
      saveErr = false;
    } catch (err) { fail(err, "Couldn't create the production"); if (!prod) return; }
    productions.push(prod);
    picking = false;
    await loadProduction(prod.id);
    view = 'scene'; localStorage.setItem(KEY_VIEW, view);
    paint();
    if (!STAGE_PLAYS[key]) openSceneDialog(null);
  }

  async function prodAction(act) {
    $('sp-prod-menu').open = false;
    const prod = curProd();
    if (act === 'new') { picking = 'new'; paint(); }
    else if (act === 'add-scene') openSceneDialog(null);
    else if (act === 'settings' && prod) openProdDialog({ mode: 'edit' });
    else if (act === 'rename' && prod) {
      const name = prompt('Name this production', prod.name);
      if (!name || !name.trim()) return;
      try { Object.assign(prod, await track(renameProduction(prod.id, name))); paintHead(); } catch (err) { fail(err, "Couldn't rename it"); }
    } else if (act === 'delete' && prod) {
      if (!confirm(`Delete “${prod.name}”? Every scene, character and casting in it goes too.`)) return;
      try {
        await track(deleteProduction(prod.id));
        productions = productions.filter((p) => p !== prod);
        prodId = null; scenes = []; roles = []; castings = []; usePeriods(); reindex();
        if (productions[0]) await loadProduction(productions[0].id);
        picking = false;
        paint();
      } catch (err) { fail(err, "Couldn't delete it"); }
    }
  }
  $('sp-prod-menu').addEventListener('click', (e) => { const b = e.target.closest('[data-act]'); if (b) prodAction(b.dataset.act); });
  document.addEventListener('click', (e) => { if (!(e.target instanceof Element && e.target.closest('#sp-prod-menu'))) $('sp-prod-menu').open = false; });
  $('sp-prod').addEventListener('change', async (e) => {
    if (!e.target.value) { picking = true; paint(); return; }     // "All plays": back to the picker
    await loadProduction(e.target.value); paint();
  });

  // ---------- the scene dialog ----------
  let editing = null;   // the scene being edited, or null for a new one
  function roleRow(r) {
    return `<li data-id="${r ? r.id : ''}"><input type="text" maxlength="60" value="${esc(r ? r.name : '')}" aria-label="Character" placeholder="Character name"><button type="button" class="sp-textbtn" data-del aria-label="Remove">×</button></li>`;
  }
  function openSceneDialog(scene) {
    if (!prodId) return;
    editing = scene;
    $('sp-scene-h').textContent = scene ? `Edit ${sceneTitle(scene)}` : 'New scene';
    const last = scenes[scenes.length - 1];
    $('sp-sc-act').value = scene ? scene.act : last ? last.act : 1;
    $('sp-sc-num').value = scene ? scene.scene : last ? last.scene + 1 : 1;
    $('sp-sc-loc').value = scene ? scene.location : '';
    $('sp-sc-bd').innerHTML = BACKDROPS.map((b) => `<option value="${b.id}">${esc(b.name)}</option>`).join('');
    $('sp-sc-bd').value = scene ? scene.backdrop : 'blank';
    const rs = scene ? rolesOf(scene.id) : [];
    $('sp-sc-roles').innerHTML = (rs.length ? rs.map(roleRow) : [roleRow(null), roleRow(null)]).join('');
    $('sp-sc-delete').hidden = !scene;
    $('sp-scene-dialog').showModal();
    $('sp-sc-loc').focus();
  }
  $('sp-sc-addrole').addEventListener('click', () => {
    $('sp-sc-roles').insertAdjacentHTML('beforeend', roleRow(null));
    $('sp-sc-roles').lastElementChild.querySelector('input').focus();
  });
  $('sp-sc-roles').addEventListener('click', (e) => { const b = e.target.closest('[data-del]'); if (b) b.closest('li').remove(); });
  $('sp-sc-roles').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); $('sp-sc-addrole').click(); }
  });
  $('sp-sc-cancel').addEventListener('click', () => $('sp-scene-dialog').close());
  $('sp-scene-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const act = Math.max(1, Math.min(20, parseInt($('sp-sc-act').value, 10) || 1));
    const num = Math.max(0, Math.min(40, parseInt($('sp-sc-num').value, 10) || 0));
    const fields = { act, scene: num, location: $('sp-sc-loc').value.trim().slice(0, 120), backdrop: $('sp-sc-bd').value, sort_order: act * 100 + num };
    const rows = [...$('sp-sc-roles').children].map((li, i) => ({ id: li.dataset.id || null, name: li.querySelector('input').value.trim(), i })).filter((r) => r.name);
    try {
      let sid;
      if (editing) {
        sid = editing.id;
        const keep = new Set(rows.filter((r) => r.id).map((r) => r.id));
        const gone = rolesOf(sid).filter((r) => !keep.has(r.id));
        const lost = castings.filter((c) => gone.some((r) => r.id === c.role_id)).length;
        if (gone.length && lost && !confirm(`Removing ${gone.map((r) => r.name).join(', ')} also removes ${lost} casting${lost === 1 ? '' : 's'} (every period). Go ahead?`)) return;
        await track(updateStageScene(sid, fields));
        for (const r of gone) await track(deleteStageRole(r.id));
        for (const r of rows.filter((x) => x.id)) {
          const old = I.roleById.get(r.id);
          if (old && (old.name !== r.name || old.sort_order !== r.i)) await track(updateStageRole(r.id, { name: r.name, sort_order: r.i }));
        }
        const fresh = rows.filter((x) => !x.id);
        if (fresh.length) await track(createStageRoles(prodId, fresh.map((r) => ({ scene_id: sid, name: r.name, sort_order: r.i }))));
      } else {
        const [row] = await track(createStageScenes(prodId, [fields]));
        sid = row.id;
        if (rows.length) await track(createStageRoles(prodId, rows.map((r) => ({ scene_id: sid, name: r.name, sort_order: r.i }))));
      }
      saveErr = false;
      $('sp-scene-dialog').close();
      await loadProduction(prodId);
      sceneId = sid; localStorage.setItem(keyScene(prodId), sid);
      view = 'scene';
      paint();
    } catch (err) { fail(err, "Couldn't save the scene"); }
  });
  $('sp-sc-delete').addEventListener('click', async () => {
    if (!editing) return;
    const n = castings.filter((c) => rolesOf(editing.id).some((r) => r.id === c.role_id)).length;
    if (!confirm(`Delete ${sceneTitle(editing)}${n ? ` and its ${n} casting${n === 1 ? '' : 's'} (every period)` : ''}?`)) return;
    try {
      await track(deleteStageScene(editing.id));
      $('sp-scene-dialog').close();
      await loadProduction(prodId);
      paint();
    } catch (err) { fail(err, "Couldn't delete the scene"); }
  });

  // ---------- who isn't cast yet (the selected period) ----------
  $('sp-uncast').addEventListener('click', () => {
    const p = periodById(periodId), un = uncast();
    $('sp-uncast-h').textContent = `Not yet cast · ${p.short}`;
    $('sp-uncast-body').innerHTML = un.map((s) => `<button type="button" class="sp-pill" data-stu="${s.id}">${esc(s.name)}</button>`).join('');
    $('sp-uncast-dialog').showModal();
  });
  $('sp-uncast-close').addEventListener('click', () => $('sp-uncast-dialog').close());
  $('sp-uncast-body').addEventListener('click', (e) => {
    const b = e.target.closest('[data-stu]');
    if (!b) return;
    $('sp-uncast-dialog').close();
    sel.studentId = b.dataset.stu; sel.q = '';
    setView('student');
  });

  function setView(v) { view = v; localStorage.setItem(KEY_VIEW, v); paint(); }
  function setPeriod(id) {
    if (!periodById(id)) return;
    edit = null; hideSug();
    periodId = id; localStorage.setItem(KEY_PERIOD, id);
    if (sel.studentId && (studentById.get(sel.studentId) || {}).period_id !== id) sel.studentId = null;
    paint();
  }
  function gotoScene(id) { edit = null; hideSug(); sceneId = id; localStorage.setItem(keyScene(prodId), id); }

  // ---------- clicks in the tracker ----------
  document.querySelector('.sp-views').addEventListener('click', (e) => { const b = e.target.closest('[data-view]'); if (b) setView(b.dataset.view); });
  $('sp-tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-period]'); if (b) setPeriod(b.dataset.period); });
  $('sp-tabs').addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const next = periods[periods.findIndex((p) => p.id === periodId) + (e.key === 'ArrowLeft' ? -1 : 1)];
    if (!next) return;
    e.preventDefault();
    setPeriod(next.id);
    $('sp-tabs').querySelector('[aria-selected="true"]').focus();
  });
  $('sp-side').addEventListener('click', (e) => {
    const stu = e.target.closest('[data-student]');
    if (stu) { sel.studentId = stu.dataset.student; paintSide(); paintMain(); }
  });
  $('sp-side').addEventListener('input', (e) => {
    if (e.target.id !== 'sp-stu-q') return;
    sel.q = e.target.value;
    const pos = e.target.selectionStart;
    paintSide();
    const q = $('sp-stu-q'); q.focus(); q.setSelectionRange(pos, pos);
  });
  function mainAct(t) {
    const cut = t.closest('[data-cut]');
    if (cut) { edit = null; hideSug(); toggleCut(cut.dataset.cut); return; }
    const ln = t.closest('[data-lines]');
    if (ln) { openLines(ln.dataset.lines); return; }
    const row = t.closest('.sp-row[data-role]');
    const clr = t.closest('[data-clear]');
    if (clr && row) { const c = castings.find((x) => x._k === clr.dataset.clear); edit = null; hideSug(); if (c) removeCast(c); focusRole(row.dataset.role); return; }
    const ed = t.closest('[data-edit]');
    if (ed && row) { startEdit(row.dataset.role, ed.dataset.edit, false); return; }
    const add = t.closest('[data-add]');
    if (add) { startEdit(add.dataset.add, null, true); return; }
    const a = t.closest('[data-act]');
    if (a) {
      const act = a.dataset.act;
      if (act === 'edit-scene') openSceneDialog(curScene());
      else if (act === 'perform') askPeriods();
      else if (act === 'performed') togglePerformed();
      else if (act === 'read') openRead();
      else if (act === 'print') printCastList(false);
      else if (act === 'print-all') printCastList(true);
      else prodAction(act);
      return;
    }
    const go = t.closest('[data-goto]');
    if (go) { gotoScene(go.dataset.goto); setView('scene'); return; }
    if (row && !t.closest('.sp-in')) focusRole(row.dataset.role);   // anywhere on the row = its box
  }
  $('sp-main').addEventListener('click', (e) => { mainAct(e.target); });
  $('sp-main').addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.sp-row[role="button"]')) { e.preventDefault(); mainAct(e.target); }
  });

  // =====================================================================
  // Perform mode
  // =====================================================================
  const stage = makeStage($('sp-stage'));
  // first name + last initial, when several columns share the playbill
  const shortName = (n) => { const w = String(n).trim().split(/\s+/); return w.length > 1 ? `${w[0]} ${w[w.length - 1][0]}.` : w[0]; };
  const perfPeriods = () => periods.filter((p) => perf.periods.includes(p.id));
  // The scene's speeches as steps; a long speech is split into pages of at
  // most 9 lines, so each step fits the projector.
  let stepsFor = null, stepsList = [];
  function scriptSteps() {
    const s = curScene();
    const key = s ? `${prodId}:${s.id}` : '';
    if (key === stepsFor) return stepsList;
    stepsFor = key; stepsList = [];
    const script = s && sceneScript(s);
    if (!script) return stepsList;
    let dir = '';
    for (const e of script) {
      if (!e[0]) { dir = dir ? `${dir} ${e[1]}` : e[1]; continue; }
      const ls = e[1].split('\n');
      const parts = Math.ceil(ls.length / 9), size = Math.ceil(ls.length / parts);
      for (let k = 0; k < parts; k++) stepsList.push({ speaker: e[0], lines: ls.slice(k * size, (k + 1) * size), cont: k > 0, more: k < parts - 1, dir: k === 0 ? dir : '' });
      dir = '';
    }
    return stepsList;
  }
  // who plays a speaker, for the periods on stage
  function speakerCast(s, speaker, ps) {
    const rs = rolesOf(s.id).filter((r) => !r.cut && I.speakers.has(r.id) && I.speakers.get(r.id).has(speaker));
    const names = (p) => [...new Set(rs.flatMap((r) => cellOf(r.id, p.id).map((c) => whoName(c))))];
    if (ps.length === 1) return names(ps[0]).join(' & ');
    return ps.map((p) => { const n = names(p).map(shortName); return n.length ? `${p.short} ${n.join(' & ')}` : ''; }).filter(Boolean).join('  ·  ');
  }
  function perfView() {
    const s = curScene();
    if (!perf.on || !s) return null;
    const ps = perfPeriods();
    const prod = curProd();
    const rs = rolesOf(s.id).filter((r) => !r.cut);
    const namesOf = (r, p) => cellOf(r.id, p.id).map((c) => whoName(c));
    const v = {
      play: prod ? prod.name : '',
      act: s.act, scene: s.scene, location: s.location, backdrop: s.backdrop || 'blank',
      showCast: perf.showCast,
    };
    if (ps.length > 1) {
      const fmt = ps.length > 2 ? shortName : (n) => n;
      v.periods = ps.map((p) => (p.n !== null ? `Period ${p.n}` : p.name));
      v.cast = rs.map((r) => ({ role: r.name, cols: ps.map((p) => namesOf(r, p).map(fmt)) }));
    } else {
      v.period = ps[0] ? ps[0].name : '';
      v.cast = rs.map((r) => ({ role: r.name, names: ps[0] ? namesOf(r, ps[0]) : [] }));
    }
    const steps = perf.script ? scriptSteps() : [];
    if (steps.length) {
      perf.step = Math.max(0, Math.min(steps.length - 1, perf.step));
      const st = steps[perf.step], nx = steps[perf.step + 1];
      v.script = { speaker: st.speaker, who: speakerCast(s, st.speaker, ps), lines: st.lines, dir: st.dir, cont: st.cont, more: st.more,
        i: perf.step + 1, n: steps.length, next: nx && nx.speaker !== st.speaker ? nx.speaker : '' };
    }
    return v;
  }
  function send() {
    if (bc) bc.postMessage({ type: 'state', view: perfView(), effects: typeof reduceEffects === 'function' && reduceEffects() });
  }
  // the step before the stage: which periods are performing (the open tab is ticked)
  function askPeriods() {
    if (!curScene()) return;
    if (periods.length < 2) { perf.periods = periods.map((p) => p.id); enterPerform(); return; }
    $('sp-perf-checks').innerHTML = periods.map((p) => `<label class="sp-check"><input type="checkbox" value="${p.id}"${p.id === periodId ? ' checked' : ''}><span><b>${esc(p.short)}</b>${p.course ? ` <small>${esc(p.course)}</small>` : ''}${p.id === nowPeriodId ? ' <em>now</em>' : ''}</span></label>`).join('');
    paintAsk();
    $('sp-perf-dialog').showModal();
  }
  const askChecked = () => [...$('sp-perf-checks').querySelectorAll('input:checked')].map((i) => i.value);
  function paintAsk() { $('sp-perf-go').disabled = !askChecked().length; }
  $('sp-perf-checks').addEventListener('change', paintAsk);
  $('sp-perf-cancel').addEventListener('click', () => $('sp-perf-dialog').close());
  $('sp-perf-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const ids = askChecked();
    if (!ids.length) return;
    perf.periods = ids;
    $('sp-perf-dialog').close();
    enterPerform();
  });
  function enterPerform() {
    if (!curScene()) return;
    perf.on = true;
    perf.step = 0;
    page.dataset.view = 'perform';
    paintPerform();
    $('sp-next').focus();
  }
  function leavePerform() {
    perf.on = false;
    page.dataset.view = 'track';
    flushBackdrop();
    send();
    paint();
  }
  function paintPerform() {
    const s = curScene();
    if (!s) return;
    const i = scenes.indexOf(s);
    $('sp-host-scene').innerHTML = `<b>${esc(sceneTitle(s))}</b><span>${esc(s.location)}</span>`;
    $('sp-prev').disabled = i <= 0;
    $('sp-next').disabled = i >= scenes.length - 1;
    $('sp-perf-periods').innerHTML = periods.map((p) => `<button type="button" class="sp-pchip" data-period="${p.id}" aria-pressed="${perf.periods.includes(p.id)}" title="${esc(p.name)}">${esc(p.short)}</button>`).join('');
    $('sp-bd-name').textContent = backdropName(s.backdrop);
    $('sp-cast-toggle').setAttribute('aria-checked', String(perf.showCast));
    const ids = perfPeriods().map((p) => p.id);
    const done = ids.length > 0 && ids.every((id) => s.performed && s.performed[id]);
    $('sp-performed').setAttribute('aria-pressed', String(done));
    $('sp-performed').disabled = !ids.length;
    $('sp-performed-label').textContent = done ? 'Performed' : 'Mark performed';
    const steps = scriptSteps();
    $('sp-script-wrap').hidden = !steps.length;
    if (!steps.length) perf.script = false;
    $('sp-script-toggle').setAttribute('aria-checked', String(perf.script));
    $('sp-script-nav').hidden = !perf.script;
    if (perf.script) {
      perf.step = Math.max(0, Math.min(steps.length - 1, perf.step));
      $('sp-script-pos').textContent = `${perf.step + 1} / ${steps.length}`;
      $('sp-script-prev').disabled = perf.step <= 0;
      $('sp-script-next').disabled = perf.step >= steps.length - 1;
    }
    $('sp-host-keys').textContent = perf.script
      ? '← → speech · Shift ← → scene · S script · C show / hide · P performed · F full screen'
      : `← → backdrop · Shift ← → scene${steps.length ? ' · S script' : ''} · C cast list · P performed · F full screen`;
    renderStage(stage, perfView());
    send();
  }
  function stepSpeech(d) {
    const n = scriptSteps().length;
    const to = Math.max(0, Math.min(n - 1, perf.step + d));
    if (to === perf.step) return;
    perf.step = to;
    paintPerform();
  }
  function toggleScript() {
    if (!scriptSteps().length) return;
    perf.script = !perf.script;
    paintPerform();
  }
  $('sp-script-toggle').addEventListener('click', toggleScript);
  $('sp-script-prev').addEventListener('click', () => stepSpeech(-1));
  $('sp-script-next').addEventListener('click', () => stepSpeech(1));
  // change who's performing without leaving the stage (at least one stays on)
  $('sp-perf-periods').addEventListener('click', (e) => {
    const b = e.target.closest('[data-period]');
    if (!b) return;
    const id = b.dataset.period;
    if (perf.periods.includes(id)) { if (perf.periods.length > 1) perf.periods = perf.periods.filter((x) => x !== id); }
    else perf.periods = [...perf.periods, id];
    paintPerform();
    const again = $('sp-perf-periods').querySelector(`[data-period="${id}"]`);
    if (again) again.focus();
  });
  function stepScene(d) {
    const next = scenes[scenes.indexOf(curScene()) + d];
    if (!next) return;
    flushBackdrop();
    gotoScene(next.id);
    perf.step = 0;
    paintPerform();
  }
  let bdTimer = null, bdScene = null;
  function stepBackdrop(d) {
    const s = curScene();
    if (!s) return;
    const i = Math.max(0, BACKDROPS.findIndex((b) => b.id === s.backdrop));
    s.backdrop = BACKDROPS[(i + d + BACKDROPS.length) % BACKDROPS.length].id;
    paintPerform();
    clearTimeout(bdTimer); bdScene = s;
    bdTimer = setTimeout(flushBackdrop, 900);   // remembered for this scene once it settles
  }
  function flushBackdrop() {
    clearTimeout(bdTimer);
    const s = bdScene; bdScene = null;
    if (s) track(updateStageScene(s.id, { backdrop: s.backdrop })).catch((err) => fail(err, "Couldn't keep that backdrop"));
  }
  $('sp-back').addEventListener('click', leavePerform);
  $('sp-prev').addEventListener('click', () => stepScene(-1));
  $('sp-next').addEventListener('click', () => stepScene(1));
  $('sp-bd-prev').addEventListener('click', () => stepBackdrop(-1));
  $('sp-bd-next').addEventListener('click', () => stepBackdrop(1));
  $('sp-cast-toggle').addEventListener('click', () => { perf.showCast = !perf.showCast; paintPerform(); });
  $('sp-performed').addEventListener('click', () => togglePerformed(perf.periods));
  document.addEventListener('keydown', (e) => {
    if (!perf.on || document.querySelector('dialog[open]') || isTyping(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target instanceof Element && e.target.closest('select')) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      const d = e.key === 'ArrowLeft' ? -1 : 1;
      if (e.shiftKey) stepScene(d); else if (perf.script) stepSpeech(d); else stepBackdrop(d);
    } else if (e.key.toLowerCase() === 's') toggleScript();
    else if (e.key.toLowerCase() === 'c') { perf.showCast = !perf.showCast; paintPerform(); }
    else if (e.key.toLowerCase() === 'p') togglePerformed(perf.periods);
  });

  // ---------- the other windows ----------
  let projAt = 0;
  const projOn = () => Date.now() - projAt < 7000;
  function paintProj() {
    const on = projOn();
    $('sp-proj').dataset.on = on ? '1' : '0';
    $('sp-proj-text').textContent = on ? 'Projector window open' : 'No projector window';
  }
  setInterval(paintProj, 1000);
  $('sp-popout').addEventListener('click', () => {
    const w = window.open('stagepal-popout.html', 'teacherpal-stagepal', 'popup=yes,width=1280,height=720');
    if (w) w.focus();
    setTimeout(send, 400);
  });
  if ('documentPictureInPicture' in window) {
    $('sp-pip').hidden = false;
    $('sp-pip').addEventListener('click', async () => {
      let pip;
      try { pip = await window.documentPictureInPicture.requestWindow({ width: 480, height: 270 }); } catch { return; }
      const d = pip.document;
      d.body.style.cssText = 'margin:0;height:100vh;overflow:hidden;background:#000';
      const frame = d.createElement('iframe');
      frame.src = new URL('stagepal-popout.html?mini=1', location.href).href;
      frame.title = 'StagePal';
      frame.style.cssText = 'border:0;width:100%;height:100%;display:block';
      frame.addEventListener('load', () => setTimeout(send, 100));
      d.body.appendChild(frame);
    });
  }
  if (bc) {
    bc.onmessage = (ev) => {
      const t = ev.data && ev.data.type;
      if (t === 'request-state') send();
      else if (t === 'here') { projAt = Date.now(); paintProj(); }
      else if (t === 'bye') { projAt = 0; paintProj(); }
    };
  }
  document.addEventListener('teacherpal:effects', send);
  addEventListener('pagehide', flushBackdrop);

  boot();
})();
