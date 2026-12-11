// BoardPal: a classroom board game. A snaking path of numbered spaces on a
// tilted 3D board, a pawn per team, one dice. First team to FINISH wins.
//
// One file, three windows (like Family Feud and Jeopardy):
//   * the main tab (board.html): the only writer, and the host's screen. Holds
//     the saved boards (Supabase, board_games, through shared.js), the game
//     state, the setup view, the dice, the cards' buttons and the manual-fix
//     controls; plays the sounds.
//   * the full screen window (board-popout.html) and the mini window (the same
//     page at ?mini=1, in a Picture-in-Picture iframe): read-only. They draw
//     exactly what the main tab sends on BroadcastChannel('teacherpal-boardgame')
//     and keep no game of their own. They load no shared.js and never touch
//     Supabase. A question's answer is only sent once the host shows it.
//   * host view: while the full screen window is open (it says "here" every
//     2s) a question's answer shows on the main tab's card. The Host view
//     button overrides that either way.
//
// A board: { id, name, length: 20|30|40, spaces: [{ t, n? }] (one per space;
//   spaces[i - 1] is space i, the last one is FINISH), teams: [{ name, color }]
//   (2-6), source: null | { kind: 'sample' } | { kind: 'quiz'|'feud', id } }.
// Tokens start on START (position 0) and move to 1..length.
//
// Game state (localStorage teacherpal.boardgame.game, so a reload keeps it):
//   { boardId, sig, pos: [n per team], skip: [bool per team], turn, phase:
//     'roll'|'moving'|'card'|'won', die, card, anim, after, note, qUsed, winner }
//   `pos` is always where every token ends up. `anim` describes the move that
//   got it there: { id, team, die, from, path, at } (a roll or a card's move:
//   hops forward, a slide back), { kind: 'swap', a, b }, { kind: 'slump', team }
//   (lose a turn) or { kind: 'glide' } (a fix by hand, Undo). Every window
//   plays it from the same timestamps, so they move together.
(function () {
  'use strict';

  const POPOUT = document.body.classList.contains('bp-popout');
  const MINI = POPOUT && new URLSearchParams(location.search).get('mini') === '1';
  const HOST = !POPOUT;
  const GAME_KEY = 'teacherpal.boardgame.game';
  const MUTE_KEY = 'teacherpal.boardgame.muted';
  const SEL_KEY = 'teacherpal.boardgame.board';
  const FX_KEY = 'teacherpal.boardgame.fx';        // 'full' | 'reduced': the game's own Reduce effects
  const pageEl = document.querySelector('.board-page');
  const bc = 'BroadcastChannel' in window ? new BroadcastChannel('teacherpal-boardgame') : null;
  const $ = (id) => document.getElementById(id);
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const uid = () => Math.random().toString(36).slice(2, 10);
  function randInt(n) {            // 0..n-1, every value equally likely
    const lim = Math.floor(0x100000000 / n) * n;
    const buf = new Uint32Array(1);
    do { crypto.getRandomValues(buf); } while (buf[0] >= lim);
    return buf[0] % n;
  }
  const mix = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = randInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const LENGTHS = { 20: 'Short', 30: 'Standard', 40: 'Long' };
  const COLS = { 20: 7, 30: 8, 40: 7 };          // tiles across (START + the spaces, snaking)
  const MIN_TEAMS = 2, MAX_TEAMS = 6;
  // the preset palette; `ink` = dark lettering on the token instead of white
  const COLORS = [
    { id: 'red', label: 'Red', hex: '#E5383B' },
    { id: 'blue', label: 'Blue', hex: '#1D6FE8' },
    { id: 'green', label: 'Green', hex: '#1E9E4A' },
    { id: 'yellow', label: 'Yellow', hex: '#FFC914', ink: true },
    { id: 'purple', label: 'Purple', hex: '#8E44EC' },
    { id: 'orange', label: 'Orange', hex: '#FF8A1F', ink: true },
    { id: 'pink', label: 'Pink', hex: '#FF6FB5', ink: true },
    { id: 'teal', label: 'Teal', hex: '#17B8B8', ink: true },
  ];
  const colorOf = (id) => COLORS.find((c) => c.id === id) || COLORS[0];
  const TYPES = {
    normal: { label: 'Normal' },
    question: { label: 'Question' },
    bonus: { label: 'Bonus' },
    setback: { label: 'Setback' },
    skip: { label: 'Lose a turn' },
    swap: { label: 'Swap' },
  };
  const Q_RIGHT = 2, Q_WRONG = 1;                 // a question: forward 2, or back 1
  // the dice lands at DICE_HIT and has bounced by ROLL_MS; then a pause, then a
  // hop (forward) or a slide (back) per space
  const DICE_HIT = 820, ROLL_MS = 1000, HOLD_MS = 450, STEP_MS = 260, SLIDE_MS = 200, SWAP_MS = 600, SLUMP_MS = 1200, GLIDE_MS = 600;


  // ---------- the built-in sample: playable before anyone builds anything ----------
  const SAMPLE_QS = [
    ['What is the capital of France?', 'Paris'],
    ['How many sides does a hexagon have?', 'Six'],
    ['What planet is known as the Red Planet?', 'Mars'],
    ['Who wrote "Romeo and Juliet"?', 'William Shakespeare'],
    ['What is 9 × 7?', '63'],
    ['What is the largest ocean on Earth?', 'The Pacific Ocean'],
    ['What do bees make?', 'Honey'],
    ['How many days are in a leap year?', '366'],
    ['What gas do plants take in from the air?', 'Carbon dioxide'],
    ['What is the opposite of "ancient"?', 'Modern (or new)'],
    ['Which continent is Egypt in?', 'Africa'],
    ['What is the past tense of "run"?', 'Ran'],
    ['How many minutes are in two hours?', '120'],
    ['What is frozen water called?', 'Ice'],
    ['Name a word that rhymes with "light".', 'Night, bright, kite, right…'],
    ['What is the first month of the year?', 'January'],
    ['How many legs does a spider have?', 'Eight'],
    ['What punctuation mark ends a question?', 'A question mark'],
    ['What is half of 250?', '125'],
    ['What is the tallest animal on Earth?', 'The giraffe'],
  ].map(([text, answer]) => ({ text, answer }));
  const code = (str) => str.split(' ').map((c) => {
    const t = { n: 'normal', q: 'question', b: 'bonus', s: 'setback', L: 'skip', w: 'swap' }[c[0]];
    return c.length > 1 ? { t, n: +c.slice(1) } : { t };
  });
  const SAMPLE = {
    id: 'sample', sample: true, name: 'Sample board', length: 30,
    spaces: code('n n q b2 n s1 q n L b1 q n w s2 n q b3 n q s1 n L q b2 w s3 q n n n'),
    teams: [{ name: 'Red', color: 'red' }, { name: 'Blue', color: 'blue' }, { name: 'Green', color: 'green' }, { name: 'Yellow', color: 'yellow' }],
    source: { kind: 'sample' },
  };

  // ---------- generating a board ----------
  // A mix that keeps the game moving: about a fifth questions, a few more
  // bonuses than setbacks, the odd lost turn and swap. The first two spaces
  // are plain, and no two of the same kind sit side by side.
  function generateSpaces(N) {
    const slots = N - 1;                              // FINISH is always plain
    const counts = {
      question: Math.round(N * 0.22), bonus: Math.round(N * 0.13), setback: Math.round(N * 0.1),
      skip: Math.round(N * 0.06), swap: Math.max(1, Math.round(N * 0.04)),
    };
    const bag = [];
    Object.entries(counts).forEach(([t, n]) => { for (let i = 0; i < n; i++) bag.push(t); });
    while (bag.length < slots - 2) bag.push('normal');
    let best = null, bestBad = Infinity;
    for (let tries = 0; tries < 400 && bestBad > 0; tries++) {
      const row = ['normal', 'normal', ...mix(bag)].slice(0, slots);
      let bad = 0;
      for (let i = 1; i < row.length; i++) {
        if (row[i] !== 'normal' && row[i] === row[i - 1]) bad++;
        if ((row[i] === 'setback' || row[i] === 'skip') && (row[i - 1] === 'setback' || row[i - 1] === 'skip')) bad++;
      }
      if (bad < bestBad) { best = row; bestBad = bad; }
    }
    const out = best.map((t) => (t === 'bonus' || t === 'setback' ? { t, n: 1 + randInt(3) } : { t }));
    out.push({ t: 'normal' });
    return out;
  }
  const defaultTeams = (n = 2) => Array.from({ length: n }, (_, k) => ({ name: `Team ${k + 1}`, color: COLORS[k].id }));
  function cleanBoard(b) {
    const length = LENGTHS[b.length] ? +b.length : 30;
    let spaces = Array.isArray(b.spaces) ? b.spaces.filter((s) => s && TYPES[s.t]).map((s) => (s.t === 'bonus' || s.t === 'setback' ? { t: s.t, n: clamp(Math.round(+s.n) || 1, 1, 3) } : { t: s.t })) : [];
    if (spaces.length !== length) spaces = generateSpaces(length);
    let teams = Array.isArray(b.teams) ? b.teams.slice(0, MAX_TEAMS).map((t, k) => ({ name: String((t && t.name) || `Team ${k + 1}`).slice(0, 24), color: colorOf(t && t.color).id })) : [];
    if (teams.length < MIN_TEAMS) teams = defaultTeams();
    const src = b.source || b.question_source;
    const source = src && (src.kind === 'sample' || ((src.kind === 'quiz' || src.kind === 'feud') && src.id)) ? { kind: src.kind, ...(src.id ? { id: src.id } : {}) } : null;
    return { id: b.id, name: String(b.name || 'Untitled board'), length, spaces, teams, source, sample: !!b.sample };
  }
  const sigOf = (b) => `${b.id}|${b.length}|${b.teams.length}|${b.spaces.map((s) => s.t[0] + (s.n || '')).join('')}`;
  const teamName = (b, k) => (b.teams[k] && b.teams[k].name.trim()) || `Team ${k + 1}`;

  // ---------- drawing: the same in every window ----------
  // The board is a tilted 3D object (.bp-tilt). Tiles are flat slabs in its
  // plane; props, pawns, their shadows and the turn ring live in one layer
  // over them (.bp-layer). Props and pawns are "stands": counter-rotated by
  // the board's own angles so they face the viewer upright.
  // All motion is the Web Animations API on transform / opacity only (the
  // app-wide reduced-motion rule kills CSS transitions, not these), and every
  // element's final transform is written to its style first, so `calm` mode
  // (Reduce effects) is simply "don't animate".
  const RX = 22, RZ = -2;                          // the same as --bp-rx / --bp-rz
  const standT = (x, y, w, h) => `translate(${(x - w / 2).toFixed(1)}px, ${(y - h).toFixed(1)}px) rotateZ(${-RZ}deg) rotateX(${-RX}deg)`;
  const flatT = (x, y, w, h) => `translate(${(x - w / 2).toFixed(1)}px, ${(y - h / 2).toFixed(1)}px) translateZ(1px)`;
  let calm = false;
  // will-change only while something is moving
  function run(el, kf, opt) {
    el.style.willChange = 'transform';
    const a = el.animate(kf, opt);
    const done = () => { if (!el.getAnimations().length) el.style.willChange = ''; };
    a.onfinish = done; a.oncancel = done;
    return a;
  }

  const SWAP_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="#1F1B3D" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 11a7.5 7.5 0 0 1 13-4"/><path d="M18 2.5V7h-4.5"/><path d="M19.5 13a7.5 7.5 0 0 1-13 4"/><path d="M6 21.5V17h4.5"/></svg>';
  function propHtml(sp, i) {
    const wrap = (inner) => `<span class="bp-prop" style="--i:${i || 0}">${inner}</span>`;
    if (sp.t === 'question') return wrap('<span class="bp-bob"><span class="bp-gem"><i></i><b>?</b></span></span>');
    if (sp.t === 'bonus') return wrap(`<span class="bp-post"></span><span class="bp-sign up"><i></i><b>+${sp.n}</b></span>`);
    if (sp.t === 'setback') return wrap(`<span class="bp-post"></span><span class="bp-sign down"><i></i><b>−${sp.n}</b></span>`);
    if (sp.t === 'skip') return wrap('<span class="bp-post"></span><span class="bp-stop"><i></i><b></b></span>');
    if (sp.t === 'swap') return wrap(`<span class="bp-swapdisc">${SWAP_SVG}</span>`);
    if (sp.t === 'finish') return wrap(`<span class="bp-pole"></span><span class="bp-cloth">${'<i></i>'.repeat(5)}</span>`);
    return '';
  }
  const spaceAt = (b, i) => (i === 0 ? { t: 'start' } : i === b.length ? { t: 'finish' } : (b.spaces[i - 1] || { t: 'normal' }));
  function pawnHtml() { return '<span class="bp-pawn-in"><i class="bp-pawn-base"></i><i class="bp-pawn-body"></i><b class="bp-pawn-l"></b></span>'; }
  function dressPawn(el, b, k) {
    const c = colorOf(b.teams[k].color);
    el.style.setProperty('--c', c.hex);
    el.classList.toggle('ink', !!c.ink);
    el.querySelector('.bp-pawn-l').textContent = (teamName(b, k)[0] || String(k + 1)).toUpperCase();
    el.title = teamName(b, k);
  }

  // a board view: the stage has one, the setup preview another
  function makeView(host, preview) {
    host.insertAdjacentHTML('afterbegin', '<div class="bp-tilt"><div class="bp-board"><div class="bp-area"><svg class="bp-road" aria-hidden="true"><path class="bp-road-a"/><path class="bp-road-b"/></svg><div class="bp-tiles"></div><div class="bp-dim"></div><div class="bp-layer"><div class="bp-ring" hidden><i></i></div></div></div></div></div>');
    const q = (c) => host.querySelector(c);
    const v = {
      host, preview, board: q('.bp-board'), area: q('.bp-area'), roadA: q('.bp-road-a'), roadB: q('.bp-road-b'),
      tilesEl: q('.bp-tiles'), dim: q('.bp-dim'), layer: q('.bp-layer'), ring: q('.bp-ring'),
      tiles: [], tops: [], flashes: [], props: [], pawns: [], shadows: [], spot: [], sig: '', m: null, b: null, onLayout: null,
    };
    if ('ResizeObserver' in window) new ResizeObserver(() => { viewLayout(v); v.spot = []; if (v.onLayout) v.onLayout(); }).observe(v.tilesEl);
    return v;
  }
  function viewBuild(v, b) {
    const N = b.length, C = COLS[N] || 7, sig = sigOf(b);
    if (sig !== v.sig) {
      v.sig = sig;
      v.tilesEl.style.setProperty('--cols', C);
      v.tilesEl.style.setProperty('--rows', Math.ceil((N + 1) / C));
      v.props.forEach((p) => p.el.remove());
      v.tiles = []; v.tops = []; v.flashes = []; v.props = [];
      for (let i = 0; i <= N; i++) {
        const sp = spaceAt(b, i);
        const el = document.createElement('div');
        el.className = 'bp-tile';
        const row = Math.floor(i / C), col = i % C;
        el.style.gridRow = row + 1;
        el.style.gridColumn = (row % 2 ? C - 1 - col : col) + 1;
        el.dataset.t = sp.t;
        const what = { start: 'Start', finish: 'Finish', question: 'Question', bonus: `Bonus, forward ${sp.n}`, setback: `Setback, back ${sp.n}`, skip: 'Lose a turn', swap: 'Swap places' }[sp.t];
        el.title = i === 0 ? 'Start' : `Space ${i}${what ? `: ${what}` : ''}`;
        el.innerHTML = `<div class="bp-top">${i ? `<span class="bp-num">${i}</span>` : ''}${sp.t === 'start' ? '<span class="bp-word">START</span>' : sp.t === 'finish' ? '<span class="bp-word">FINISH</span>' : ''}<i class="bp-flash"></i></div>`;
        v.tiles.push(el); v.tops.push(el.firstChild); v.flashes.push(el.querySelector('.bp-flash'));
        const html = propHtml(sp, i);
        if (html) {
          const p = document.createElement('div');
          p.className = 'bp-stand';
          p.innerHTML = html;
          v.layer.appendChild(p);
          v.props.push({ el: p, i });
        }
      }
      v.tilesEl.replaceChildren(...v.tiles);
      v.spot = [];
    }
    v.b = b;
    while (v.pawns.length > b.teams.length) { v.pawns.pop().remove(); v.shadows.pop().remove(); v.spot.length = v.pawns.length; }
    b.teams.forEach((t, k) => {
      if (!v.pawns[k]) {
        const sh = document.createElement('div'); sh.className = 'bp-shadow'; sh.innerHTML = '<i></i>';
        v.layer.insertBefore(sh, v.ring.nextSibling);
        const el = document.createElement('div'); el.className = 'bp-pawn bp-stand'; el.innerHTML = pawnHtml();
        v.layer.appendChild(el);
        v.shadows[k] = sh; v.pawns[k] = el;
      }
      dressPawn(v.pawns[k], b, k);
    });
    viewLayout(v);
  }
  // measure the tiles (transforms don't change offsets), then draw the road
  // and stand the props up
  function viewLayout(v) {
    const t0 = v.tiles[0];
    if (!t0 || !t0.offsetWidth) { v.m = null; return; }
    const w = t0.offsetWidth, h = t0.offsetHeight;
    const sh = v.preview ? clamp(Math.round(h * 0.14), 3, 6) : clamp(Math.round(h * 0.13), 10, 14);
    const th = h - sh;
    const ph = Math.min(th * 0.95, w * 0.62), fs = Math.min(th * 0.6, w * 0.46);
    const m = v.m = { w, h, sh, th, ph, pw: ph * 0.62, fs, at: v.tiles.map((el) => ({ l: el.offsetLeft, t: el.offsetTop })) };
    v.area.style.setProperty('--sh', `${sh}px`);
    v.area.style.setProperty('--th', `${th}px`);
    v.layer.style.setProperty('--ph', `${ph.toFixed(1)}px`);
    const d = m.at.map((p, i) => `${i ? 'L' : 'M'}${(p.l + w / 2).toFixed(1)} ${(p.t + th / 2 + sh * 0.6).toFixed(1)}`).join(' ');
    v.roadA.setAttribute('d', d); v.roadB.setAttribute('d', d);
    v.props.forEach(({ el, i }) => {
      el.firstChild.style.fontSize = `${fs.toFixed(1)}px`;
      el.style.transform = standT(m.at[i].l + w * 0.66, m.at[i].t + th * 0.56, fs, fs * 1.25);
    });
  }
  // where pawn i of the n on tile p stands: one row for up to three, two
  // staggered rows for more, so none is hidden
  function slotAt(m, p, i, n) {
    const a = m.at[p] || m.at[0];
    const two = n > 3, per = two ? Math.ceil(n / 2) : n;
    const row = two && i >= per ? 1 : 0, inRow = row ? n - per : per, col = row ? i - per : i;
    const gap = inRow > 1 ? Math.min(m.pw * 0.95, (m.w * 0.94 - m.pw) / (inRow - 1)) : 0;
    return {
      x: a.l + m.w / 2 + (col - (inRow - 1) / 2) * gap + (two && row ? gap * 0.25 : 0),
      y: a.t + m.th * (!two ? 0.9 : row ? 0.97 : 0.7),
      z: 1 + row * 10 + col,
    };
  }
  function targets(v, pos, mover) {
    const b = v.b, at = new Map(), out = [];
    b.teams.forEach((_, k) => {
      let p = clamp(pos[k] || 0, 0, b.length);
      if (mover && mover.team === k) {
        p = mover.pos;
        if (mover.lifted) { out[k] = { ...slotAt(v.m, p, 0, 1), z: 50 }; return; }
      }
      if (!at.has(p)) at.set(p, []);
      at.get(p).push(k);
    });
    at.forEach((ks, p) => ks.forEach((k, i) => { out[k] = slotAt(v.m, p, i, ks.length); }));
    return out;
  }
  function setPawn(v, k, s) {
    const m = v.m;
    v.pawns[k].style.transform = standT(s.x, s.y, m.pw, m.ph);
    v.pawns[k].style.zIndex = s.z;
    v.shadows[k].style.transform = flatT(s.x, s.y, m.ph * 0.72, m.ph * 0.26);
    v.spot[k] = s;
  }
  const pT = (v, s) => standT(s.x, s.y, v.m.pw, v.m.ph);
  const sT = (v, s) => flatT(s.x, s.y, v.m.ph * 0.72, v.m.ph * 0.26);
  function tween(v, k, from, to, ms) {
    run(v.pawns[k], [{ transform: pT(v, from) }, { transform: pT(v, to) }], { duration: ms, easing: 'ease-in-out' });
    v.shadows[k].animate([{ transform: sT(v, from) }, { transform: sT(v, to) }], { duration: ms, easing: 'ease-in-out' });
  }
  // a swap: up high, round each other on a curve, a little spin on the way
  function arc(v, k, from, to, side) {
    const dx = to.x - from.x, dy = to.y - from.y, len = Math.hypot(dx, dy) || 1;
    const off = Math.min(len * 0.28, v.m.w * 0.8) * side;
    const mid = { x: (from.x + to.x) / 2 - (dy / len) * off, y: (from.y + to.y) / 2 + (dx / len) * off };
    const o = { duration: SWAP_MS, easing: 'ease-in-out' };
    v.pawns[k].style.zIndex = 60;
    run(v.pawns[k], [{ transform: pT(v, from) }, { transform: pT(v, mid) }, { transform: pT(v, to) }], o).onfinish = () => { v.pawns[k].style.zIndex = to.z; v.pawns[k].style.willChange = ''; };
    v.shadows[k].animate([{ transform: sT(v, from) }, { transform: sT(v, mid) }, { transform: sT(v, to) }], o);
    const up = v.m.ph * 1.5;
    run(v.pawns[k].firstChild, [
      { transform: 'translateY(0px) rotate(0deg)', easing: 'ease-out' },
      { transform: `translateY(${-up}px) rotate(${180 * side}deg)`, easing: 'ease-in' },
      { transform: `translateY(0px) rotate(${360 * side}deg)` },
    ], { duration: SWAP_MS });
    v.shadows[k].firstChild.animate([{ transform: 'scale(1)' }, { transform: 'scale(0.45)' }, { transform: 'scale(1)' }], { duration: SWAP_MS });
  }
  // put every pawn where the state says. o.glide: ease there; o.swap: the two
  // swapping pawns fly; otherwise an instant swap of position
  function placeView(v, pos, o = {}) {
    if (!v.m || !v.b) return;
    targets(v, pos, o.mover).forEach((s, k) => {
      const from = v.spot[k];
      const moved = from && (Math.abs(from.x - s.x) > 0.5 || Math.abs(from.y - s.y) > 0.5);
      setPawn(v, k, s);
      if (!moved || calm) return;
      if (o.swap && (k === o.swap.a || k === o.swap.b)) arc(v, k, from, s, k === o.swap.a ? 1 : -1);
      else if (o.glide) tween(v, k, from, s, o.glide);
    });
  }

  // ---------- the stage: the table, the turn panel, the animations ----------
  let cur = null;                 // the view on screen: { st, board }
  let ui = null, V = null;
  let animPos = null;             // { team, pos, lifted }: the pawn that is mid-move
  let lastAnim = null, animTimers = [], rollingUntil = 0, nextPlace = null, pendingSlump = null;
  let face = 5, cardShown = false, lastWon = null;
  const FACE = { 1: [0, 0], 2: [90, 0], 3: [0, -90], 4: [0, 90], 5: [-90, 0], 6: [0, 180] };
  const cubeT = (ax, ay, az) => `rotateX(-18deg) rotateY(-22deg) rotateX(${ax}deg) rotateY(${ay}deg) rotateZ(${az || 0}deg)`;
  const later = (ms, fn) => { animTimers.push(setTimeout(fn, Math.max(0, ms))); };

  function buildStage(root) {
    root.innerHTML = `
      <div class="bp-table" id="bp-table">
        <div class="bp-confetti" id="bp-confetti" aria-hidden="true"></div>
        <div class="bp-banner" id="bp-banner" hidden><span class="bp-banner-k">Winner!</span><b class="bp-banner-name" id="bp-banner-name"></b>${HOST ? '<button type="button" class="bp-btn bp-btn-sm" data-act="newgame">New game</button>' : ''}</div>
        <div class="bp-cardwrap" id="bp-cardwrap" hidden><div class="bp-card" id="bp-card" role="group" aria-label="Space card"><div class="bp-card-prop" id="bp-card-prop" aria-hidden="true"></div><div class="bp-card-body" id="bp-card-body"></div></div></div>
      </div>
      <aside class="bp-side" aria-label="Dice and teams">
        <div class="bp-tray"><div role="img" aria-label="Dice" class="bp-die" id="bp-die"><span class="bp-die-shadow"><i></i></span><span class="bp-die-float"><span class="bp-cube">${[1, 2, 3, 4, 5, 6].map((n) => `<span class="bp-face" data-n="${n}">${'<i></i>'.repeat(9)}</span>`).join('')}</span></span></div></div>
        <div class="bp-say"><p class="bp-die-label" id="bp-die-label"></p><p class="bp-note" id="bp-note"></p></div>
        <ul class="bp-teams" id="bp-teams"></ul>
      </aside>`;
    ui = {
      root, table: $('bp-table'), confetti: $('bp-confetti'), banner: $('bp-banner'), bannerName: $('bp-banner-name'),
      cardwrap: $('bp-cardwrap'), card: $('bp-card'), cardProp: $('bp-card-prop'), cardBody: $('bp-card-body'),
      die: $('bp-die'), dieLabel: $('bp-die-label'), note: $('bp-note'), teams: $('bp-teams'),
    };
    ui.float = ui.die.querySelector('.bp-die-float');
    ui.cube = ui.die.querySelector('.bp-cube');
    ui.dieShadow = ui.die.querySelector('.bp-die-shadow i');
    V = makeView(ui.table, false);
    V.onLayout = () => { if (cur && cur.board) placeStage(); };
    setFace(face);
  }
  function setCalm(on) {
    calm = !!on;
    pageEl.classList.toggle('calm', calm);
    if (calm && ui) ui.root.getAnimations({ subtree: true }).forEach((a) => { try { a.finish(); } catch { a.cancel(); } });
  }

  function setFace(n) { face = n; ui.cube.style.transform = cubeT(FACE[n][0], FACE[n][1], 0); }
  function stopAnim() {
    animTimers.forEach(clearTimeout); animTimers = [];
    rollingUntil = 0; animPos = null; nextPlace = null; pendingSlump = null;
    ui.root.classList.remove('rolling');
    V.pawns.forEach((el) => { el.classList.remove('flip'); el.firstChild.style.transform = ''; });
  }
  // the dice: a tumble that slows hard, overshoots a little, drops and bounces once
  function playDice(a, now) {
    const el = now - a.at;
    if (el >= DICE_HIT) { setFace(a.die); return; }
    rollingUntil = a.at + DICE_HIT;
    ui.root.classList.add('rolling');
    ui.die.classList.remove('idle');
    ui.dieLabel.textContent = 'Rolling…';
    if (!calm) {
      const [x0, y0] = FACE[face], [x1, y1] = FACE[a.die];
      const spin = run(ui.cube, [
        { transform: cubeT(x0 + 1080, y0 - 720, -360), easing: 'cubic-bezier(0.1, 0.55, 0.25, 1)' },
        { offset: 0.86, transform: cubeT(x1 - 16, y1 + 13, 7), easing: 'ease-out' },
        { transform: cubeT(x1, y1, 0) },
      ], { duration: DICE_HIT });
      const hit = DICE_HIT / ROLL_MS;
      const toss = run(ui.float, [
        { transform: 'translateY(-16%)', easing: 'ease-out' },
        { offset: hit * 0.4, transform: 'translateY(-92%)', easing: 'ease-in' },
        { offset: hit, transform: 'translateY(0%)', easing: 'ease-out' },
        { offset: hit + (1 - hit) * 0.5, transform: 'translateY(-19%)', easing: 'ease-in' },
        { transform: 'translateY(0%)' },
      ], { duration: ROLL_MS });
      const sh = ui.dieShadow.animate([
        { transform: 'scale(0.86)' }, { offset: hit * 0.4, transform: 'scale(0.5)' }, { offset: hit, transform: 'scale(1)' },
        { offset: hit + (1 - hit) * 0.5, transform: 'scale(0.84)' }, { transform: 'scale(1)' },
      ], { duration: ROLL_MS });
      spin.currentTime = el; toss.currentTime = el; sh.currentTime = el;
    }
    later(a.at + DICE_HIT - now, () => {
      rollingUntil = 0;
      setFace(a.die);
      if (!calm) V.board.animate([{ transform: 'translateY(0px)' }, { transform: 'translateY(5px)' }, { transform: 'translateY(0px)' }], { duration: 190, easing: 'ease-out' });
      if (cur && cur.board) paintSide(cur.st, cur.board);
      if (HOST) sound.thud();
    });
    later(a.at + ROLL_MS - now, () => ui.root.classList.remove('rolling'));
  }
  // forward: one hop a space. Up in an arc, tipping forward, down with a squash;
  // the tile gives 3px under it; the shadow shrinks at the top
  function hop(k, from, to, p, i) {
    const m = V.m, el = V.pawns[k], dir = to.x < from.x - 1 ? -1 : 1;
    run(el, [{ transform: pT(V, from) }, { transform: pT(V, to) }], { duration: STEP_MS, easing: 'ease-in-out' });
    run(el.firstChild, [
      { transform: 'translateY(0px) rotate(0deg) scale(1, 1)', easing: 'ease-out' },
      { offset: 0.42, transform: `translateY(${(-m.ph * 0.55).toFixed(1)}px) rotate(${9 * dir}deg) scale(1, 1)`, easing: 'ease-in' },
      { offset: 0.82, transform: 'translateY(0px) rotate(0deg) scale(1.16, 0.82)', easing: 'ease-out' },
      { transform: 'translateY(0px) rotate(0deg) scale(1, 1)' },
    ], { duration: STEP_MS });
    V.shadows[k].animate([{ transform: sT(V, from) }, { transform: sT(V, to) }], { duration: STEP_MS, easing: 'ease-in-out' });
    V.shadows[k].firstChild.animate([{ transform: 'scale(1)' }, { offset: 0.42, transform: 'scale(0.55)' }, { offset: 0.82, transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: STEP_MS });
    if (V.tops[p]) V.tops[p].animate([{ transform: 'translateY(0px)' }, { transform: 'translateY(3px)' }, { transform: 'translateY(0px)' }], { duration: 180, delay: STEP_MS * 0.8, easing: 'ease-out' });
    if (HOST) later(STEP_MS * 0.8, () => sound.hop(i));
  }
  // backward: facing back, low and fast, a dust puff on each space, the tile
  // it leaves flashing red
  function slide(k, from, to, prev, i) {
    const m = V.m, el = V.pawns[k], dir = to.x < from.x - 1 ? -1 : 1;
    el.classList.toggle('flip', true);
    el.firstChild.style.transform = `rotate(${-13 * dir}deg) scale(1, 0.86)`;
    run(el, [{ transform: pT(V, from) }, { transform: pT(V, to) }], { duration: SLIDE_MS, easing: 'linear' });
    V.shadows[k].animate([{ transform: sT(V, from) }, { transform: sT(V, to) }], { duration: SLIDE_MS, easing: 'linear' });
    if (V.flashes[prev]) V.flashes[prev].animate([{ opacity: 0 }, { opacity: 0.6 }, { opacity: 0 }], { duration: 340 });
    const puff = document.createElement('div');
    puff.className = 'bp-puff';
    const pw = m.ph * 0.5, phh = m.ph * 0.3;
    V.layer.appendChild(puff);
    const base = flatT(from.x, from.y, pw, phh);
    puff.animate([{ transform: `${base} scale(0.5)`, opacity: 0.85 }, { transform: `${base} scale(2)`, opacity: 0 }], { duration: 420, easing: 'ease-out' }).onfinish = () => puff.remove();
    if (i === 0) V.board.animate([{ transform: 'translate(0px, 0px)' }, { transform: 'translate(-6px, 2px)' }, { transform: 'translate(5px, -2px)' }, { transform: 'translate(-3px, 1px)' }, { transform: 'translate(0px, 0px)' }], { duration: 300 });
    if (HOST) sound.scrape();
  }
  function doStep(a, p, i, back) {
    const k = a.team, prev = animPos.pos;
    animPos.pos = p; animPos.lifted = true;
    if (V.m && V.pawns[k]) {
      const from = V.spot[k] || slotAt(V.m, prev, 0, 1), to = { ...slotAt(V.m, p, 0, 1), z: 50 };
      setPawn(V, k, to);
      V.ring.hidden = true;
      if (!calm) { if (back) slide(k, from, to, prev, i); else hop(k, from, to, p, i); }
      else if (HOST) { if (back) sound.scrape(); else sound.hop(i); }
    }
    paintSide(cur.st, cur.board);
  }
  // lose a turn: the pawn slumps, a stop sign pops over it
  function slump(k) {
    const m = V.m, s = V.spot[k];
    if (!m || !s) return;
    const pop = document.createElement('div');
    pop.className = 'bp-pop bp-stand';
    pop.innerHTML = '<span><span class="bp-stop"><i></i><b></b></span></span>';
    const size = m.ph * 0.62;
    pop.style.transform = standT(s.x, s.y - m.ph * 1.02, size, size);
    pop.style.zIndex = 70;
    V.layer.appendChild(pop);
    if (calm) { pop.firstChild.animate([{ opacity: 1 }, { offset: 0.75, opacity: 1 }, { opacity: 0 }], { duration: SLUMP_MS }).onfinish = () => pop.remove(); return; }
    pop.firstChild.animate([
      { transform: 'scale(0)', opacity: 1, easing: 'ease-out' }, { offset: 0.18, transform: 'scale(1.2)', opacity: 1 },
      { offset: 0.28, transform: 'scale(1)', opacity: 1 }, { offset: 0.72, transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1)', opacity: 0 },
    ], { duration: SLUMP_MS }).onfinish = () => pop.remove();
    run(V.pawns[k].firstChild, [
      { transform: 'rotate(0deg)', easing: 'ease-in' }, { offset: 0.22, transform: 'rotate(21deg)' },
      { offset: 0.7, transform: 'rotate(21deg)', easing: 'ease-in-out' }, { transform: 'rotate(0deg)' },
    ], { duration: SLUMP_MS });
  }
  // Play the move the state describes, from its own timestamps (so every
  // window, and one that joins late, is in step with the others).
  function syncAnim(s) {
    const a = s.anim, id = a ? a.id : null;
    if (id === lastAnim) return;
    lastAnim = id;
    stopAnim();
    if (!a) return;
    const now = Date.now(), fresh = now - a.at;
    if (a.kind === 'glide') { if (fresh < GLIDE_MS) nextPlace = { glide: GLIDE_MS - 150 }; return; }
    if (a.kind === 'swap') { if (fresh < SWAP_MS) { nextPlace = { swap: a }; if (HOST) sound.whoosh(); } return; }
    if (a.kind === 'slump') { if (fresh < SLUMP_MS - 200) { pendingSlump = a.team; if (HOST) sound.slump(); } return; }
    const back = a.path.length && a.path[0] < a.from;
    const per = back ? SLIDE_MS : STEP_MS;
    const stepsAt = a.at + (a.die ? ROLL_MS + HOLD_MS : 150);
    const end = stepsAt + a.path.length * per;
    if (now >= end) { if (a.die) setFace(a.die); return; }
    if (a.die) playDice(a, now);
    animPos = { team: a.team, pos: a.from, lifted: false };
    a.path.forEach((p, i) => {
      const t = stepsAt + i * per;
      if (t + per <= now) { animPos.pos = p; animPos.lifted = true; } else later(t - now, () => doStep(a, p, i, back));
    });
    later(end - now + 50, () => {
      const el = V.pawns[a.team];
      if (el) { el.classList.remove('flip'); el.firstChild.style.transform = ''; }
      animPos = null;
      placeStage({ glide: 170 });
      paintSide(cur.st, cur.board);
    });
  }
  // the pawns, the ring under the team whose card is up, the dimmed board
  function placeStage(o) {
    const s = cur.st, b = cur.board;
    placeView(V, s.pos, { ...(o || {}), mover: animPos });
    if (!V.m) return;
    const fk = s.phase === 'card' && s.card ? s.card.team : null;
    const focus = fk != null && !animPos && V.spot[fk];
    V.ring.hidden = !focus;
    V.dim.classList.toggle('on', !!focus);
    if (focus) {
      const sp = V.spot[fk];
      V.ring.style.transform = flatT(sp.x, sp.y, V.m.ph * 1.2, V.m.ph * 0.52);
      V.ring.style.setProperty('--c', colorOf(b.teams[fk].color).hex);
    }
    if (s.phase === 'won' && s.winner != null && V.spot[s.winner]) {   // everyone turns to the winner
      const wx = V.spot[s.winner].x;
      V.pawns.forEach((el, k) => el.classList.toggle('flip', k !== s.winner && !!V.spot[k] && V.spot[k].x > wx));
    }
  }

  // The dice and a card per team. There is no turn order: the teacher picks
  // who rolls, every time, with the Roll button on that team's card (main tab
  // only). s.turn is just the team that rolled last (the dice wears its colour).
  const STOP_ICON = '<svg class="bp-stopicon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#E5383B" stroke="#1F1B3D" stroke-width="2"/><rect x="6" y="10" width="12" height="4" rx="1" fill="#FFFFFF"/></svg>';
  function paintSide(s, b) {
    const last = s.phase === 'won' && s.winner != null ? s.winner : s.turn;
    const c = last != null && b.teams[last] ? colorOf(b.teams[last].color) : { hex: '#FFFDF5', ink: true };
    ui.die.style.setProperty('--c', c.hex);
    ui.die.classList.toggle('ink', !!c.ink);
    const rolling = Date.now() < rollingUntil;
    const ready = s.phase === 'roll';
    ui.die.classList.toggle('idle', ready && !rolling);
    if (!rolling) {
      if (s.die && s.die !== face && !ui.cube.getAnimations().length) setFace(s.die);
      ui.dieLabel.textContent = s.phase === 'won' ? 'Game over' : s.die && last != null && (!ready || s.note) ? `${teamName(b, last)} rolled ${s.die}` : ready ? (HOST ? 'Pick a team to roll' : 'Ready') : '';
    }
    ui.note.textContent = rolling ? `${teamName(b, s.turn)} is rolling…` : (s.note || '');
    const busy = s.phase === 'moving' || s.phase === 'won';
    ui.teams.replaceChildren(...b.teams.map((t, i) => {
      const li = document.createElement('li');
      li.className = 'bp-team';
      const out = !!s.skip[i];
      if (s.phase === 'won' && i === s.winner) li.classList.add('won');
      else if (s.phase !== 'won' && !ready && i === s.turn) li.classList.add('now');
      if (out) li.classList.add('out');
      const pawn = document.createElement('span'); pawn.className = 'bp-pawn bp-pawn-static'; pawn.innerHTML = pawnHtml();
      dressPawn(pawn, b, i);
      const txt = document.createElement('span'); txt.className = 'bp-team-txt';
      const nm = document.createElement('b'); nm.className = 'bp-team-name'; nm.textContent = teamName(b, i); nm.title = teamName(b, i);
      const p = animPos && animPos.team === i ? animPos.pos : (s.pos[i] || 0);     // counts with the pawn
      const where = document.createElement('span'); where.className = 'bp-where';
      where.textContent = p <= 0 ? 'Start' : p >= b.length ? 'Finish' : `Space ${p}`;
      txt.append(nm, where);
      li.append(pawn, txt);
      if (out && !HOST) { const mi = document.createElement('span'); mi.className = 'bp-miss'; mi.innerHTML = `${STOP_ICON}<span>Lost a turn</span>`; li.appendChild(mi); }
      if (HOST) {
        const fix = document.createElement('span'); fix.className = 'bp-fix';
        [[-1, '−1', 'back'], [1, '+1', 'forward']].forEach(([d, label, word]) => {
          const btn = document.createElement('button');
          btn.type = 'button'; btn.className = 'bp-fixbtn'; btn.dataset.fix = `${i}:${d}`;
          btn.textContent = label;
          btn.title = `Move ${teamName(b, i)} ${word} one space (no dice, no space effect)`; btn.setAttribute('aria-label', btn.title);
          btn.disabled = busy || (d < 0 ? p <= 0 : p >= b.length);
          fix.appendChild(btn);
        });
        const rb = document.createElement('button');
        rb.type = 'button'; rb.className = 'bp-rollbtn'; rb.dataset.roll = String(i);
        const tc = colorOf(t.color);
        rb.style.setProperty('--c', tc.hex); rb.classList.toggle('ink', !!tc.ink);
        rb.disabled = !ready || out;
        if (out) { rb.innerHTML = `${STOP_ICON}<span>Roll</span>`; rb.title = `${teamName(b, i)} lost a turn: roll for another team first`; }
        else { rb.textContent = 'Roll'; rb.title = `Roll the dice for ${teamName(b, i)}`; }
        rb.setAttribute('aria-label', rb.title);
        li.append(fix, rb);
      }
      return li;
    }));
  }

  // the event card: slides up from the bottom with the space's prop on it,
  // what it does in plain words and (main tab only) its button
  function paintCard(s, b) {
    const c = s.card && s.card.type !== 'win' ? s.card : null;
    if (!c) {
      if (!cardShown) return;
      cardShown = false;
      const done = () => { if (!cardShown) ui.cardwrap.hidden = true; };
      if (calm) done();
      else {                       // a timer too: a window that isn't being drawn never finishes an animation
        ui.card.animate([{ transform: 'translateY(0%)' }, { transform: 'translateY(135%)' }], { duration: 230, easing: 'ease-in', fill: 'forwards' });
        setTimeout(done, 240);
      }
      return;
    }
    const k = c.team, name = teamName(b, k);
    const tc = colorOf(b.teams[k] ? b.teams[k].color : null);
    ui.card.dataset.type = c.type;
    const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
    const btn = (act, text, cls) => { const e = el('button', `bp-btn ${cls || 'bp-btn-primary'} bp-btn-lg`, text); e.type = 'button'; e.dataset.act = act; return e; };
    const who = el('p', 'bp-card-who'); who.style.setProperty('--c', tc.hex);
    who.append(el('span', 'bp-chip'), el('span', null, name));
    const kids = [who];
    const acts = el('div', 'bp-card-acts');
    if (c.type === 'question') {
      kids.push(el('p', 'bp-card-q', c.q.text));
      const ans = c.q.answer;
      const show = HOST ? (hosting() || c.shown) : !!ans;
      if (show && ans) {
        const a = el('p', 'bp-card-a'); a.append(el('span', null, c.shown || !HOST ? 'Answer' : 'Answer (only you see this)'), el('b', null, ans));
        kids.push(a);
      }
      kids.push(el('p', 'bp-card-sub', `Right: forward ${Q_RIGHT}. Wrong: back ${Q_WRONG}.`));
      if (HOST) {
        if (!c.shown) acts.append(btn('show', hosting() ? 'Show answer to the class' : 'Show answer', 'bp-btn-line'));
        acts.append(btn('wrong', 'Wrong', 'bp-btn-bad'), btn('correct', 'Correct', 'bp-btn-good'));
      }
    } else if (c.type === 'bonus' || c.type === 'setback') {
      const fwd = c.type === 'bonus';
      kids.push(el('h2', 'bp-card-h', fwd ? 'Bonus!' : 'Setback!'), el('p', 'bp-card-sub', `${name} ${fwd ? 'jumps ahead' : 'slides back'} ${c.n} space${c.n === 1 ? '' : 's'}.`));
      if (HOST) acts.append(btn('ok', 'OK'));
    } else if (c.type === 'skip') {
      kids.push(el('h2', 'bp-card-h', 'Lose a turn'), el('p', 'bp-card-sub', `${name} sits out their next turn.`));
      if (HOST) acts.append(btn('ok', 'OK'));
    } else if (c.type === 'swap') {
      kids.push(el('h2', 'bp-card-h', 'Swap!'), el('p', 'bp-card-sub', `${name} trades places with another team.`));
      if (HOST) {
        b.teams.forEach((t, j) => {
          if (j === k) return;
          const oc = colorOf(t.color);
          const p = s.pos[j] || 0;
          const e = btn(`swap:${j}`, `${teamName(b, j)} · ${p <= 0 ? 'Start' : p}`, 'bp-btn-team');
          e.style.setProperty('--c', oc.hex); e.classList.toggle('ink', !!oc.ink);
          acts.append(e);
        });
        acts.append(btn('noswap', 'No swap', 'bp-btn-line'));
      }
    }
    if (acts.children.length) kids.push(acts);
    ui.cardProp.innerHTML = propHtml({ t: c.type, n: c.n }, 0);
    ui.cardBody.replaceChildren(...kids);
    if (cardShown) return;
    cardShown = true;
    ui.card.getAnimations().forEach((a) => a.cancel());
    ui.cardwrap.hidden = false;
    if (calm) ui.card.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160 });
    else ui.card.animate([{ transform: 'translateY(135%)' }, { transform: 'translateY(0%)' }], { duration: 360, easing: 'cubic-bezier(0.2, 0.9, 0.3, 1.12)' });
  }

  // winning: the banner comes down, the pawn leaps, confetti in the team's colours
  function paintWin(s, b) {
    const id = s.phase === 'won' && s.winner != null ? (s.wonAt || 1) : null;
    ui.root.classList.toggle('won', !!id);
    if (id === lastWon) return;
    lastWon = id;
    ui.confetti.replaceChildren();
    ui.banner.hidden = !id;
    if (!id) return;
    const k = s.winner, c = colorOf(b.teams[k].color);
    ui.banner.style.setProperty('--c', c.hex);
    ui.banner.classList.toggle('ink', !!c.ink);
    ui.bannerName.textContent = teamName(b, k);
    if (Date.now() - (s.wonAt || 0) > 5000) return;                   // an old win (a reload): just show it
    if (calm) { ui.banner.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200 }); return; }
    ui.banner.animate([{ transform: 'translate(-50%, -115%)' }, { transform: 'translate(-50%, 0%)' }], { duration: 520, easing: 'cubic-bezier(0.2, 0.9, 0.3, 1.15)' });
    if (V.m && V.pawns[k]) {
      const up = V.m.ph * 1.9;
      V.pawns[k].style.zIndex = 60;
      run(V.pawns[k].firstChild, [
        { transform: 'translateY(0px) scale(1, 1)', easing: 'ease-out' }, { offset: 0.2, transform: `translateY(${-up}px) scale(0.94, 1.08)`, easing: 'ease-in' },
        { offset: 0.42, transform: 'translateY(0px) scale(1.2, 0.8)', easing: 'ease-out' }, { offset: 0.62, transform: `translateY(${-up * 0.55}px) scale(1, 1)`, easing: 'ease-in' },
        { offset: 0.84, transform: 'translateY(0px) scale(1.12, 0.88)', easing: 'ease-out' }, { transform: 'translateY(0px) scale(1, 1)' },
      ], { duration: 1500 });
      V.shadows[k].firstChild.animate([{ transform: 'scale(1)' }, { offset: 0.2, transform: 'scale(0.4)' }, { offset: 0.42, transform: 'scale(1.2)' }, { offset: 0.62, transform: 'scale(0.6)' }, { offset: 0.84, transform: 'scale(1.1)' }, { transform: 'scale(1)' }], { duration: 1500 });
    }
    const H = ui.table.offsetHeight + 60, cols = [c.hex, c.hex, '#FFFFFF', '#FFD23F'];
    for (let i = 0; i < 40; i++) {
      const bit = document.createElement('i');
      bit.style.left = `${(Math.random() * 100).toFixed(1)}%`;
      bit.style.background = cols[i % cols.length];
      ui.confetti.appendChild(bit);
      const dx = (Math.random() - 0.5) * 160, turn = (Math.random() < 0.5 ? -1 : 1) * (360 + Math.random() * 540);
      bit.animate([{ transform: 'translate(0px, 0px) rotate(0deg)' }, { transform: `translate(${dx.toFixed(0)}px, ${H}px) rotate(${turn.toFixed(0)}deg)` }],
        { duration: 1900 + Math.random() * 1500, delay: Math.random() * 1100, easing: 'cubic-bezier(0.3, 0.1, 0.8, 1)', fill: 'forwards' });
    }
    const mine = id;
    setTimeout(() => { if (lastWon === mine) ui.confetti.replaceChildren(); }, 4800);
  }

  function render(v) {
    cur = v;
    const { st: s, board: b } = v;
    ui.root.classList.toggle('empty', !b);
    if (!b) return;
    viewBuild(V, b);
    ui.root.dataset.len = b.length;
    syncAnim(s);
    paintSide(s, b);
    paintCard(s, b);
    const o = nextPlace; nextPlace = null;
    placeStage(o);
    if (pendingSlump != null) { slump(pendingSlump); pendingSlump = null; }
    paintWin(s, b);
  }

  // ---------- sound (Web Audio, the main tab only) ----------
  let muted = HOST && localStorage.getItem(MUTE_KEY) === '1';
  const sound = (() => {
    let ctx = null;
    const ac = () => {
      if (muted || !HOST) return null;
      try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    };
    const tone = (c, freq, t0, dur, type = 'sine', vol = 0.14, to) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t0);
      if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g).connect(c.destination);
      o.start(t0); o.stop(t0 + dur + 0.05);
    };
    return {
      roll() { const c = ac(); if (!c) return; const t = c.currentTime; for (let i = 0; i < 8; i++) tone(c, 180 + Math.random() * 240, t + i * i * 0.012, 0.06, 'square', 0.05); },
      thud() { const c = ac(); if (!c) return; tone(c, 170, c.currentTime, 0.2, 'triangle', 0.24, 70); },
      hop(i) { const c = ac(); if (!c) return; const t = c.currentTime; tone(c, 150, t, 0.12, 'sine', 0.22, 80); tone(c, 420 + (i % 6) * 30, t, 0.05, 'triangle', 0.05); },
      scrape() { const c = ac(); if (!c) return; tone(c, 95, c.currentTime, 0.17, 'sawtooth', 0.07, 70); },
      whoosh() { const c = ac(); if (!c) return; const t = c.currentTime; tone(c, 260, t, 0.3, 'sine', 0.1, 900); tone(c, 900, t + 0.3, 0.3, 'sine', 0.1, 260); },
      slump() { const c = ac(); if (!c) return; const t = c.currentTime; tone(c, 330, t, 0.25, 'triangle', 0.12, 220); tone(c, 220, t + 0.25, 0.4, 'triangle', 0.12, 140); },
      card() { const c = ac(); if (!c) return; const t = c.currentTime; tone(c, 659.25, t, 0.2); tone(c, 880, t + 0.1, 0.3); },
      good() { const c = ac(); if (!c) return; const t = c.currentTime; [523.25, 659.25, 783.99].forEach((f, i) => tone(c, f, t + i * 0.08, 0.3, 'triangle')); },
      bad() { const c = ac(); if (!c) return; tone(c, 160, c.currentTime, 0.4, 'sawtooth', 0.12, 110); },
      win() { const c = ac(); if (!c) return; const t = c.currentTime; [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach((f, i) => tone(c, f, t + i * 0.13, 0.4, 'triangle', 0.16)); },
    };
  })();
  let hosting = () => false;      // the main tab replaces this

  // ---------- the full screen window / the mini window ----------
  if (POPOUT) {
    document.body.classList.toggle('bp-mini', MINI);
    buildStage($('bp-stage'));
    let heard = false;
    render({ st: null, board: null });
    if (bc) {
      bc.onmessage = (ev) => {
        const d = ev.data;
        if (d && d.type === 'state') { heard = true; $('bp-waiting').hidden = !!d.board; if (!!d.calm !== calm) setCalm(d.calm); render(d); }
      };
      bc.postMessage({ type: 'request-state' });
      if (!MINI) {
        const here = () => bc.postMessage({ type: 'here' });
        here();
        setInterval(here, 2000);
        document.addEventListener('visibilitychange', here);
        addEventListener('pagehide', () => bc.postMessage({ type: 'bye' }));
        const fs = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); };
        document.addEventListener('dblclick', fs);
        document.addEventListener('keydown', (e) => { if (e.key.toLowerCase() === 'f' && !e.ctrlKey && !e.metaKey && !e.altKey) fs(); });
      }
    }
    setTimeout(() => { if (!heard) $('bp-waiting').hidden = false; }, 1500);
    return;
  }

  // ---------- the main tab: the game ----------
  const page = pageEl;
  // Reduce effects: this game's switch. Until it is touched it follows the
  // computer (prefers-reduced-motion) and the app-wide Reduce effects.
  const osCalm = () => matchMedia('(prefers-reduced-motion: reduce)').matches || (typeof reduceEffects === 'function' && reduceEffects());
  { const pref = localStorage.getItem(FX_KEY); setCalm(pref ? pref === 'reduced' : osCalm()); }
  let boards = [cleanBoard(SAMPLE)];
  let bankMissing = false;        // Supabase said the table isn't there (not just unreachable)
  let bankReady = false;          // false = the table isn't there (the sample board only)
  let listLoaded = false;
  let quizBoards = [], feudSets = [];
  const wantId = localStorage.getItem(SEL_KEY) || null;   // the board last opened here
  let selId = null;
  const undo = [];
  let pending = null;             // the timer that finishes the move in progress
  let hostPref = null;            // null: follow the projector window; true / false: the button (this visit)
  let projAt = 0, shownProj = false;
  const projOn = () => Date.now() - projAt < 7000;
  hosting = () => (hostPref == null ? projOn() : hostPref);

  const freshGame = (b) => ({
    boardId: b ? b.id : null, sig: b ? sigOf(b) : '', pos: b ? b.teams.map(() => 0) : [], skip: b ? b.teams.map(() => false) : [],
    turn: null, phase: 'roll', die: null, card: null, anim: null, after: null, note: '', qUsed: [], winner: null, wonAt: null,
  });
  function loadGame() {
    try {
      const g = JSON.parse(localStorage.getItem(GAME_KEY) || 'null');
      if (g && Array.isArray(g.pos) && Array.isArray(g.skip)) return { ...freshGame(null), ...g, qUsed: Array.isArray(g.qUsed) ? g.qUsed : [] };
    } catch { /* ignore */ }
    return freshGame(null);
  }
  let st = loadGame();
  const saveGame = () => { try { localStorage.setItem(GAME_KEY, JSON.stringify(st)); } catch { /* ignore */ } };
  const selBoard = () => boards.find((b) => b.id === selId) || boards[0];
  // the board being played: only while it still is the board the game began on
  const playBoard = () => { const b = boards.find((x) => x.id === st.boardId); return b && sigOf(b) === st.sig ? b : null; };
  const inProgress = () => st.phase === 'won' || st.die != null || st.pos.some((p) => p > 0);
  // Esc on the page = back to the hub (nav.js); never mid-move, and a game in progress asks first
  if (!POPOUT) window.tpLeave = () => (st.phase === 'moving' ? false : inProgress() && st.phase !== 'won' ? 'A game is in progress. Go back to the hub? The game is kept: you can resume it when you come back.' : null);
  const playing = () => page.dataset.view === 'play';

  function view() {
    const b = playBoard();
    return { type: 'state', calm, st, board: b ? { id: b.id, name: b.name, length: b.length, spaces: b.spaces, teams: b.teams } : null };
  }
  // what the other windows get: the answer only once the host has shown it
  function redacted(v) {
    const c = v.st.card;
    if (!c || c.type !== 'question' || c.shown) return v;
    return { ...v, st: { ...v.st, card: { ...c, q: { text: c.q.text, answer: '' } } } };
  }
  const send = () => { if (bc) bc.postMessage(playing() ? redacted(view()) : { type: 'state', calm, st: null, board: null }); };
  function commit() {
    if (listLoaded) saveGame();
    const v = view();
    if (v.board) render(v);
    send();
    $('bp-undo').disabled = !undo.length || st.phase === 'moving';
  }
  function act(fn) {
    undo.push(JSON.stringify(st));
    if (undo.length > 100) undo.shift();
    fn();
    commit();
  }
  const live = (msg) => { $('bp-live').textContent = msg; };
  const wait = (ms, fn) => { clearTimeout(pending); pending = setTimeout(() => { pending = null; fn(); }, ms); };
  const animMs = (a) => (a.kind === 'glide' ? GLIDE_MS : (a.die ? ROLL_MS + HOLD_MS : 150) + a.path.length * (a.path[0] < a.from ? SLIDE_MS : STEP_MS) + 300);

  // questions: from the attached Jeopardy board or Family Feud set
  function questionsFor(b) {
    const s = b.source;
    if (!s) return [];
    if (s.kind === 'sample') return SAMPLE_QS;
    if (s.kind === 'quiz') {
      const q = quizBoards.find((x) => x.id === s.id);
      return q ? (q.categories || []).flatMap((cat) => (cat.clues || []).filter((k) => k && k.q && k.q.trim()).map((k) => ({ text: k.q.trim(), answer: (k.a || '').trim() }))) : [];
    }
    const f = feudSets.find((x) => x.id === s.id);
    return f ? (f.questions || []).filter((q) => q && q.question && q.question.trim()).map((q) => ({ text: q.question.trim(), answer: (q.answers || []).map((a) => a.text).filter(Boolean).join(' · ') })) : [];
  }
  function drawQuestion(b) {
    const pool = questionsFor(b);
    if (!pool.length) return null;
    let left = pool.map((_, i) => i).filter((i) => !st.qUsed.includes(i));
    if (!left.length) { st.qUsed = []; left = pool.map((_, i) => i); }      // every one asked: go round again
    const i = left[randInt(left.length)];
    st.qUsed.push(i);
    return { text: pool[i].text, answer: pool[i].answer };
  }

  // The move and its space are done: every team can be rolled for again.
  // No turn order, so nothing passes to anyone.
  function advance() {
    st.phase = 'roll'; st.card = null; st.after = null;
  }
  function win(k) {
    const b = playBoard();
    st.phase = 'won'; st.winner = k; st.after = null;
    st.card = null; st.wonAt = Date.now();
    st.note = `${teamName(b, k)} wins!`;
    commit();
    sound.win();
    live(st.note);
  }
  // the roll's move is over: what does this space do?
  function land() {
    const b = playBoard(); if (!b) return;
    const k = st.turn, p = st.pos[k];
    if (p >= b.length) { win(k); return; }
    const sp = b.spaces[p - 1] || { t: 'normal' };
    let card = null;
    if (sp.t === 'question') { const q = drawQuestion(b); if (q) card = { type: 'question', team: k, q, shown: false }; }
    else if (sp.t === 'bonus' || sp.t === 'setback') card = { type: sp.t, team: k, n: sp.n };
    else if (sp.t === 'skip' || sp.t === 'swap') card = { type: sp.t, team: k };
    if (!card) { advance(); commit(); return; }
    st.phase = 'card'; st.card = card; st.after = null;
    commit();
    sound.card();
    live(`${teamName(b, k)} landed on ${TYPES[sp.t].label}.`);
  }
  // a card's own move is over (no chain: the space it ends on does nothing)
  function settle() {
    const b = playBoard(); if (!b) return;
    if (st.pos[st.turn] >= b.length) { win(st.turn); return; }
    advance(); commit();
  }
  // Roll for team k: the teacher's choice, any team, any time nothing is moving.
  // A team that lost a turn can't be rolled for until another team has been.
  function roll(k) {
    const b = playBoard();
    if (!b || st.phase !== 'roll' || !playing() || !(k >= 0 && k < b.teams.length) || st.skip[k]) return;
    const d = 1 + randInt(6);
    const from = st.pos[k] || 0, to = Math.min(b.length, from + d);
    const path = []; for (let p = from + 1; p <= to; p++) path.push(p);
    act(() => {
      st.turn = k;
      st.skip = b.teams.map((_, j) => (j === k ? !!st.skip[j] : false));   // the others have sat theirs out
      st.die = d; st.pos[k] = to; st.phase = 'moving'; st.after = 'land';
      st.anim = { id: uid(), team: k, die: d, from, path, at: Date.now() };
      st.note = `${teamName(b, k)} rolled ${d}.`;
    });
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();   // a disabled button that keeps focus would swallow Space
    sound.roll();
    live(st.note);
    wait(animMs(st.anim), land);
  }
  function moveBy(k, delta, note) {
    const b = playBoard();
    const from = st.pos[k], to = clamp(from + delta, 0, b.length);
    if (to === from) { act(() => { st.note = note; advance(); }); return; }
    const path = []; for (let p = from; p !== to;) { p += to > from ? 1 : -1; path.push(p); }
    act(() => {
      st.pos[k] = to; st.card = null; st.phase = 'moving'; st.after = 'settle';
      st.anim = { id: uid(), team: k, die: null, from, path, at: Date.now() };
      st.note = note;
    });
    wait(animMs(st.anim), settle);
  }
  function glide(fn, then) {
    act(() => { fn(); st.anim = { id: uid(), kind: 'glide', at: Date.now() }; });
    if (then) wait(GLIDE_MS, then);
  }
  function cardAct(a) {
    if (a === 'newgame') { newGame(); return; }
    const b = playBoard(), c = st.card;
    if (!b || !c || st.phase === 'moving') return;
    const k = c.team, name = teamName(b, k);
    if (c.type === 'question') {
      if (a === 'show') { act(() => { st.card.shown = true; }); return; }
      if (a === 'correct') { sound.good(); moveBy(k, Q_RIGHT, `Correct! ${name} moves forward ${Q_RIGHT}.`); }
      else if (a === 'wrong') { sound.bad(); moveBy(k, -Q_WRONG, `Wrong. ${name} moves back ${Q_WRONG}.`); }
    } else if (c.type === 'bonus' && a === 'ok') moveBy(k, c.n, `Bonus: ${name} moves forward ${c.n}.`);
    else if (c.type === 'setback' && a === 'ok') moveBy(k, -c.n, `Setback: ${name} moves back ${c.n}.`);
    else if (c.type === 'skip' && a === 'ok') {          // the pawn slumps; its Roll button is off until another team rolls
      act(() => {
        st.skip[k] = true; st.card = null; st.phase = 'moving'; st.after = 'settle';
        st.anim = { id: uid(), kind: 'slump', team: k, at: Date.now() };
        st.note = `${name} loses a turn: roll for another team first.`;
      });
      wait(SLUMP_MS, settle);
    }
    else if (c.type === 'swap' && a === 'noswap') act(() => { st.note = `${name} keeps their place.`; advance(); });
    else if (c.type === 'swap' && a.startsWith('swap:')) {
      const j = +a.slice(5);
      if (!(j >= 0 && j < b.teams.length) || j === k) return;
      act(() => {
        [st.pos[k], st.pos[j]] = [st.pos[j], st.pos[k]];
        st.card = null; st.phase = 'moving'; st.after = 'settle';
        st.anim = { id: uid(), kind: 'swap', a: k, b: j, at: Date.now() };
        st.note = `${name} swaps places with ${teamName(b, j)}.`;
      });
      wait(SWAP_MS + 250, settle);
    }
  }
  // fixing things by hand (+1 / −1 on a team's card): no dice, no card
  function nudge(k, d) {
    const b = playBoard();
    if (!b || st.phase === 'moving' || st.phase === 'won') return;
    const to = clamp((st.pos[k] || 0) + d, 0, b.length);
    if (to === st.pos[k]) return;
    glide(() => { st.pos[k] = to; st.note = `${teamName(b, k)} moved ${d > 0 ? 'forward' : 'back'} one space.`; });
    if (to >= b.length) win(k);
  }
  function newGame() {
    const b = playBoard();
    if (!b) return;
    if (inProgress() && st.phase !== 'won' && !confirm('Start a new game? Every team goes back to START.')) return;
    clearTimeout(pending); pending = null;
    act(() => { st = freshGame(b); st.anim = { id: uid(), kind: 'glide', at: Date.now() }; });
  }
  function doUndo() {
    if (!undo.length || st.phase === 'moving') return;
    clearTimeout(pending); pending = null;
    st = JSON.parse(undo.pop());
    st.anim = { id: uid(), kind: 'glide', at: Date.now() };     // tokens glide back to where they were
    commit();
  }
  // a reload in the middle of a move: finish it
  function resume() {
    if (st.phase !== 'moving') return;
    if (st.after === 'land') land(); else settle();
  }

  // ---------- views ----------
  function setView(v) {
    page.dataset.view = v;
    if (v === 'play') { commit(); resume(); }
    else { clearTimeout(pending); pending = null; if (st.phase === 'moving' && playBoard()) resume(); send(); paintSetup(); }
    paintMode();
  }
  function paintMode() {
    shownProj = projOn();
    $('bp-host-btn').setAttribute('aria-pressed', String(hosting()));
    $('bp-proj').dataset.on = shownProj ? '1' : '0';
    $('bp-proj-text').textContent = shownProj ? 'Projector window is open' : 'No projector window';
    if (cur && cur.board && cur.st) paintCard(cur.st, cur.board);
  }

  // ---------- setup: the boards, and the open one's settings ----------
  let PV = null;                  // the preview: the same tilted board, small
  const dirty = new Set();
  let saveTimer = null, saving = false;
  const editable = () => { const b = selBoard(); return bankReady && !!b && !b.sample; };
  const paintSave = (text, kind) => { const el = $('bp-save'); el.textContent = text; el.dataset.kind = kind || ''; };
  function scheduleSave() { clearTimeout(saveTimer); paintSave('Saving…'); saveTimer = setTimeout(saveNow, 600); }
  async function saveNow() {
    clearTimeout(saveTimer); saveTimer = null;
    if (saving) { saveTimer = setTimeout(saveNow, 300); return; }
    saving = true;
    try {
      for (const id of [...dirty]) {
        const b = boards.find((x) => x.id === id);
        dirty.delete(id);
        if (b && !b.sample) await updateBoardGame(id, { name: b.name.trim() || 'Untitled board', length: b.length, spaces: b.spaces, teams: b.teams, source: b.source });
      }
      paintSave('Saved', 'ok');
    } catch (err) {
      paintSave('Not saved', 'error');
      showError(err);
    } finally { saving = false; }
  }
  async function flushSave() { if (dirty.size || saveTimer) await saveNow(); }
  function edit(fn, repaint) {
    const b = selBoard();
    if (!editable()) return;
    fn(b);
    dirty.add(b.id);
    scheduleSave();
    if (repaint !== false) paintSetup(repaint === 'keep');
  }
  const sourceValue = (s) => (!s ? '' : s.kind === 'sample' ? 'sample' : `${s.kind}:${s.id}`);
  function fillSources(b) {
    const sel = $('bp-source');
    const opt = (v, t) => { const o = document.createElement('option'); o.value = v; o.textContent = t; return o; };
    const kids = [opt('', 'No questions'), opt('sample', `Sample questions (${SAMPLE_QS.length})`)];
    const group = (label, items) => { if (!items.length) return; const g = document.createElement('optgroup'); g.label = label; g.append(...items); kids.push(g); };
    group('Jeopardy boards', quizBoards.map((q) => {
      const n = (q.categories || []).reduce((s, c) => s + (c.clues || []).filter((k) => k && k.q && k.q.trim()).length, 0);
      return opt(`quiz:${q.id}`, `${q.name} (${n} clue${n === 1 ? '' : 's'})`);
    }));
    group('Family Feud sets', feudSets.map((f) => { const n = (f.questions || []).length; return opt(`feud:${f.id}`, `${f.name} (${n} question${n === 1 ? '' : 's'})`); }));
    sel.replaceChildren(...kids);
    const want = sourceValue(b.source);
    sel.value = [...sel.options].some((o) => o.value === want) ? want : '';
    const n = questionsFor(b).length;
    $('bp-source-note').textContent = !b.source ? 'Question spaces do nothing until a set is attached.'
      : n ? `Question spaces draw from these ${n}. Right: forward ${Q_RIGHT}. Wrong: back ${Q_WRONG}.`
        : 'That set is empty or was deleted: question spaces will do nothing.';
  }
  function paintTeamRows(b) {
    const can = editable();
    $('bp-teamrows').replaceChildren(...b.teams.map((t, k) => {
      const li = document.createElement('li'); li.className = 'bp-teamrow';
      const tok = document.createElement('span'); tok.className = 'bp-pawn bp-pawn-static'; tok.innerHTML = pawnHtml();
      dressPawn(tok, b, k);
      const inp = document.createElement('input');
      inp.type = 'text'; inp.maxLength = 24; inp.value = t.name; inp.dataset.tname = k; inp.disabled = !can;
      inp.setAttribute('aria-label', `Team ${k + 1} name`);
      const sw = document.createElement('span'); sw.className = 'bp-swatches'; sw.setAttribute('role', 'group'); sw.setAttribute('aria-label', `Team ${k + 1} color`);
      COLORS.forEach((col) => {
        const s = document.createElement('button');
        s.type = 'button'; s.className = 'bp-sw'; s.style.setProperty('--c', col.hex);
        s.dataset.color = `${k}:${col.id}`; s.title = col.label; s.setAttribute('aria-label', col.label);
        s.setAttribute('aria-pressed', String(t.color === col.id));
        s.disabled = !can || (t.color !== col.id && b.teams.some((o) => o.color === col.id));
        sw.appendChild(s);
      });
      const rm = document.createElement('button');
      rm.type = 'button'; rm.className = 'bp-x'; rm.dataset.rm = k; rm.textContent = '×';
      rm.title = 'Remove this team'; rm.setAttribute('aria-label', `Remove ${teamName(b, k)}`);
      rm.disabled = !can || b.teams.length <= MIN_TEAMS;
      li.append(tok, inp, sw, rm);
      return li;
    }));
    $('bp-addteam').disabled = !can || b.teams.length >= MAX_TEAMS;
  }
  function paintPreview(b) {
    if (!PV) { PV = makeView($('bp-preview'), true); PV.onLayout = () => { if (PV.b) placeView(PV, PV.b.teams.map(() => 0)); }; }
    viewBuild(PV, b);
    placeView(PV, b.teams.map(() => 0));
    const counts = {};
    b.spaces.slice(0, b.length - 1).forEach((s) => { counts[s.t] = (counts[s.t] || 0) + 1; });
    $('bp-legend').replaceChildren(...Object.keys(TYPES).map((t) => {
      const li = document.createElement('li');
      const sw = document.createElement('span'); sw.className = 'bp-key'; sw.dataset.t = t;
      li.append(sw, document.createTextNode(`${TYPES[t].label} `));
      const n = document.createElement('b'); n.textContent = counts[t] || 0;
      li.appendChild(n);
      return li;
    }));
  }
  function paintStartRow() {
    const b = selBoard();
    const mine = st.boardId === b.id && st.sig === sigOf(b) && inProgress();
    $('bp-start').textContent = mine ? 'Resume game' : 'Start game';
    $('bp-startover').hidden = !mine;
    $('bp-progress').textContent = !mine ? '' : st.phase === 'won' ? `Game over: ${teamName(b, st.winner)} won.`
      : 'Game in progress.';
  }
  // keepFields: don't rewrite the text boxes (someone is typing in one)
  function paintSetup(keepFields) {
    const b = selBoard();
    selId = b.id;
    const can = editable();
    $('bp-boards').replaceChildren(...boards.map((x) => {
      const el = document.createElement('button');
      el.type = 'button'; el.className = 'bp-bcard'; el.dataset.id = x.id;
      el.setAttribute('aria-pressed', String(x.id === b.id));
      const nm = document.createElement('b'); nm.textContent = x.name.trim() || 'Untitled board';
      const meta = document.createElement('span'); meta.textContent = `${LENGTHS[x.length]} · ${x.teams.length} teams${x.sample ? ' · built in' : ''}`;
      el.append(nm, meta);
      return el;
    }));
    $('bp-new').disabled = !bankReady;
    $('bp-sample').disabled = !bankReady;
    $('bp-delete').hidden = !can;
    if (!keepFields) { $('bp-name').value = b.name; paintTeamRows(b); }
    $('bp-name').disabled = !can;
    $('bp-len').querySelectorAll('button').forEach((x) => { x.setAttribute('aria-pressed', String(+x.dataset.len === b.length)); x.disabled = !can; });
    fillSources(b);
    $('bp-source').disabled = !can;
    $('bp-regen').disabled = !can;
    paintPreview(b);
    paintStartRow();
    $('bp-list-note').textContent = !bankReady ? (!listLoaded ? '' : bankMissing ? 'Run migration-board-game.sql in Supabase to make and save your own boards. Until then you can play the sample board.' : "Your boards couldn't be loaded just now. You can play the sample board; reload to try again.")
      : b.sample ? 'This is the built-in sample: press Start to play it, or Load sample board to get a copy you can change.' : '';
  }
  const freeName = (base) => { let name = base, n = 2; while (boards.some((x) => x.name.trim().toLowerCase() === name.toLowerCase())) name = `${base} ${n++}`; return name; };
  async function addBoard(fields) {
    if (!bankReady) return;
    await flushSave();
    try {
      const row = await createBoardGame({ ...fields, sortOrder: boards.filter((x) => !x.sample).length });
      boards = boards.filter((x) => !x.sample).concat(cleanBoard(row));
      selId = row.id;
      localStorage.setItem(SEL_KEY, selId);
      paintSetup();
      paintSave('Saved', 'ok');
      return row;
    } catch (err) { showError(err); }
  }
  async function deleteBoard() {
    const b = selBoard();
    if (!editable() || !confirm(`Delete “${b.name.trim() || 'Untitled board'}”? This can't be undone.`)) return;
    clearTimeout(saveTimer); saveTimer = null; dirty.delete(b.id);
    try {
      await deleteBoardGame(b.id);
      boards = boards.filter((x) => x.id !== b.id);
      if (!boards.length) boards = [cleanBoard(SAMPLE)];
      selId = boards[0].id;
      paintSetup();
      paintSave('');
    } catch (err) { showError(err); }
  }
  async function start(fresh) {
    await flushSave();
    const b = selBoard();
    localStorage.setItem(SEL_KEY, b.id);
    const mine = st.boardId === b.id && st.sig === sigOf(b) && inProgress();
    if (!mine || fresh) {
      if (mine && fresh && st.phase !== 'won' && !confirm('Start over? Every team goes back to START.')) return;
      undo.length = 0;
      st = freshGame(b);
    }
    setView('play');
  }
  async function loadAll() {
    const [mine, quiz, feud] = await Promise.all([
      getBoardGames().then((rows) => ({ rows }), (err) => ({ err })),
      getQuizBoards().catch(() => []),
      getSurveySets().catch(() => []),
    ]);
    quizBoards = quiz || []; feudSets = feud || [];
    if (mine.rows) {
      bankReady = true;
      if (mine.rows.length) boards = mine.rows.map(cleanBoard);
    } else {
      bankReady = false;
      const missing = isMissingTableError(mine.err);
      bankMissing = missing;
      setStatus(missing ? 'Playing the sample board. Run migration-board-game.sql to make your own.' : `Couldn't load your boards; playing the sample board. ${dbProblem(mine.err)}`, missing ? 'info' : 'error');
    }
    listLoaded = true;
    selId = [wantId, st.boardId].find((id) => boards.some((b) => b.id === id)) || boards[0].id;
    paintSetup();
  }

  // ---------- wiring ----------
  buildStage($('bp-stage'));
  paintSetup();
  paintMode();
  loadAll();

  ui.table.addEventListener('click', (e) => { const b = e.target.closest('[data-act]'); if (b) cardAct(b.dataset.act); });
  ui.teams.addEventListener('click', (e) => {
    const r = e.target.closest('[data-roll]');
    if (r) { if (!r.disabled) roll(+r.dataset.roll); return; }
    const b = e.target.closest('[data-fix]');
    if (b && !b.disabled) { const [k, d] = b.dataset.fix.split(':'); nudge(+k, +d); }
  });
  $('bp-undo').addEventListener('click', doUndo);
  $('bp-newgame').addEventListener('click', newGame);
  $('bp-to-setup').addEventListener('click', () => setView('setup'));

  // setup
  $('bp-boards').addEventListener('click', async (e) => {
    const c = e.target.closest('.bp-bcard');
    if (!c || c.dataset.id === selId) return;
    await flushSave();
    selId = c.dataset.id;
    localStorage.setItem(SEL_KEY, selId);
    paintSetup();
  });
  $('bp-new').addEventListener('click', async () => {
    const row = await addBoard({ name: freeName('New board'), length: 30, spaces: generateSpaces(30), teams: defaultTeams(), source: null });
    if (row) { $('bp-name').focus(); $('bp-name').select(); }
  });
  $('bp-sample').addEventListener('click', () => addBoard({ name: freeName('Sample board'), length: SAMPLE.length, spaces: SAMPLE.spaces, teams: SAMPLE.teams, source: SAMPLE.source }));
  $('bp-delete').addEventListener('click', deleteBoard);
  $('bp-name').addEventListener('input', (e) => edit((b) => { b.name = e.target.value.slice(0, 80); }, 'keep'));
  $('bp-len').addEventListener('click', (e) => {
    const x = e.target.closest('button[data-len]');
    if (x && +x.dataset.len !== selBoard().length) edit((b) => { b.length = +x.dataset.len; b.spaces = generateSpaces(b.length); }, 'keep');
  });
  $('bp-regen').addEventListener('click', () => edit((b) => { b.spaces = generateSpaces(b.length); }, 'keep'));
  $('bp-source').addEventListener('change', (e) => {
    const v = e.target.value;
    edit((b) => { b.source = !v ? null : v === 'sample' ? { kind: 'sample' } : { kind: v.slice(0, v.indexOf(':')), id: v.slice(v.indexOf(':') + 1) }; }, 'keep');
  });
  $('bp-teamrows').addEventListener('input', (e) => {
    const k = e.target.dataset.tname;
    if (k == null) return;
    edit((b) => { b.teams[+k].name = e.target.value.slice(0, 24); }, 'keep');
    const tok = e.target.parentElement.querySelector('.bp-pawn');
    if (tok) dressPawn(tok, selBoard(), +k);
  });
  $('bp-teamrows').addEventListener('click', (e) => {
    const s = e.target.closest('[data-color]');
    if (s && !s.disabled) { const [k, id] = s.dataset.color.split(':'); edit((b) => { b.teams[+k].color = id; }); return; }
    const rm = e.target.closest('[data-rm]');
    if (rm && !rm.disabled) edit((b) => { b.teams.splice(+rm.dataset.rm, 1); });
  });
  $('bp-addteam').addEventListener('click', () => edit((b) => {
    if (b.teams.length >= MAX_TEAMS) return;
    const free = COLORS.find((c) => !b.teams.some((t) => t.color === c.id)) || COLORS[0];
    b.teams.push({ name: `Team ${b.teams.length + 1}`, color: free.id });
  }));
  $('bp-start').addEventListener('click', () => start(false));
  $('bp-startover').addEventListener('click', () => start(true));
  addEventListener('beforeunload', (e) => { if (dirty.size) { e.preventDefault(); e.returnValue = ''; } });

  // sound, windows, host view
  const muteBtn = $('bp-mute');
  const paintMute = () => { muteBtn.setAttribute('aria-checked', String(muted)); muteBtn.title = muted ? 'Sound off' : 'Sound on'; };
  paintMute();
  muteBtn.addEventListener('click', () => { muted = !muted; localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); paintMute(); });
  const fxBtn = $('bp-fx');
  const paintFx = () => { fxBtn.setAttribute('aria-checked', String(calm)); };
  paintFx();
  fxBtn.addEventListener('click', () => { setCalm(!calm); localStorage.setItem(FX_KEY, calm ? 'reduced' : 'full'); paintFx(); if (playing()) commit(); else send(); });
  $('bp-host-btn').addEventListener('click', () => { hostPref = !hosting(); paintMode(); });
  $('bp-popout').addEventListener('click', () => {
    hostPref = null;             // host view follows the window from here
    const w = window.open('board-popout.html', 'teacherpal-boardgame', 'popup=yes,width=1200,height=720');
    if (w) w.focus();
    setTimeout(send, 400);
  });
  const pipBtn = $('bp-pip');
  if ('documentPictureInPicture' in window) {
    pipBtn.hidden = false;
    pipBtn.addEventListener('click', async () => {
      let pip;
      try { pip = await window.documentPictureInPicture.requestWindow({ width: 360, height: 420 }); } catch { return; }
      const d = pip.document;
      d.body.style.cssText = 'margin:0;height:100vh;overflow:hidden;background:#B07A48';
      const frame = d.createElement('iframe');
      frame.src = new URL('board-popout.html?mini=1', location.href).href;
      frame.title = 'BoardPal';
      frame.style.cssText = 'border:0;width:100%;height:100%;display:block';
      frame.addEventListener('load', () => setTimeout(send, 100));
      d.body.appendChild(frame);
    });
  }
  if (bc) {
    bc.onmessage = (ev) => {
      const t = ev.data && ev.data.type;
      if (t === 'request-state') send();
      else if (t === 'here') { const was = projOn(); projAt = Date.now(); if (!was) paintMode(); }
      else if (t === 'bye') { projAt = 0; paintMode(); }
    };
  }
  setInterval(() => { if (projOn() !== shownProj) paintMode(); }, 1000);

  // keys: Space / Enter presses a card's OK; Ctrl+Z undoes (rolling is a team's own button)
  document.addEventListener('keydown', (e) => {
    if (!playing() || document.querySelector('dialog[open]') || isTyping(e.target)) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); doUndo(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('button, a, select')) return;
    if (e.key === ' ' || e.code === 'Space' || e.key === 'Enter') {
      if (st.phase === 'card' && st.card && ['bonus', 'setback', 'skip'].includes(st.card.type)) { e.preventDefault(); cardAct('ok'); }
    }
  });

  window.__boardGenerate = generateSpaces;   // for tests
})();
