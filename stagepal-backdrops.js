// StagePal's painted backdrops: storybook scenes drawn as inline SVG (no image
// files), 1600 × 900, sliced to fill any window. Depth comes from layers: a sky
// or back wall gradient, far shapes, the set, then a dark silhouetted
// foreground and a vignette. Ambient motion is CSS only, transform and
// opacity (no filters): .sp-a-drift (clouds, mist), .sp-a-flicker (candles),
// .sp-a-glow (torch and lamp glow), .sp-a-twinkle (stars), .sp-a-sway
// (banners), .sp-a-flash (lightning). Reduce effects and reduced motion stop
// them (the StagePal block in style.css).
//
// BACKDROPS: [{ id, name }] in arrow order; backdropSvg(id) → an <svg> string.
// Everything is seeded, so every window draws the same picture.
/* exported BACKDROPS, backdropSvg, backdropName */

const BACKDROPS = [
  { id: 'street', name: 'Verona street' },
  { id: 'hall', name: 'Capulet hall' },
  { id: 'orchard', name: 'Capulet orchard at night' },
  { id: 'cell', name: "Friar Laurence's cell" },
  { id: 'chamber', name: "Juliet's chamber" },
  { id: 'apothecary', name: 'Mantua apothecary' },
  { id: 'tomb', name: 'The tomb' },
  { id: 'heath', name: 'Stormy heath' },
  { id: 'blank', name: 'Blank stage' },
];
function backdropName(id) { const b = BACKDROPS.find((x) => x.id === id); return b ? b.name : 'Blank stage'; }

const backdropSvg = (() => {
  let uid = 0;
  const rng = (seed) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const f = (n) => Math.round(n * 10) / 10;

  // ---------- shared pieces ----------
  const lin = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
  const rad = (id, stops, cx = 0.5, cy = 0.5, r = 0.5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
  const flame = (x, y, s, cls = 'sp-a-flicker', d = 0) => `<g class="${cls}" style="--d:${f(d)}s"><path d="M${f(x)} ${f(y - s)} C ${f(x + s * 0.55)} ${f(y - s * 0.3)}, ${f(x + s * 0.45)} ${f(y + s * 0.38)}, ${f(x)} ${f(y + s * 0.42)} C ${f(x - s * 0.45)} ${f(y + s * 0.38)}, ${f(x - s * 0.55)} ${f(y - s * 0.3)}, ${f(x)} ${f(y - s)} Z" fill="#FFB547"/><path d="M${f(x)} ${f(y - s * 0.55)} C ${f(x + s * 0.28)} ${f(y - s * 0.1)}, ${f(x + s * 0.24)} ${f(y + s * 0.3)}, ${f(x)} ${f(y + s * 0.34)} C ${f(x - s * 0.24)} ${f(y + s * 0.3)}, ${f(x - s * 0.28)} ${f(y - s * 0.1)}, ${f(x)} ${f(y - s * 0.55)} Z" fill="#FFF1C2"/></g>`;
  const glow = (P, x, y, r, cls = 'sp-a-glow', d = 0) => `<circle class="${cls}" style="--d:${f(d)}s" cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="url(#${P}glow)"/>`;
  const candle = (x, y, h, d) => `<rect x="${f(x - 5)}" y="${f(y - h)}" width="10" height="${f(h)}" rx="2" fill="#F3E6C8"/><rect x="${f(x - 5)}" y="${f(y - h)}" width="4" height="${f(h)}" rx="2" fill="#FFFFFF" opacity=".35"/>${flame(x, y - h - 12, 11, 'sp-a-flicker', d)}`;
  const cloud = (x, y, s, fill, op) => `<g opacity="${op}" fill="${fill}"><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(90 * s)}" ry="${f(26 * s)}"/><ellipse cx="${f(x - 40 * s)}" cy="${f(y - 14 * s)}" rx="${f(44 * s)}" ry="${f(28 * s)}"/><ellipse cx="${f(x + 22 * s)}" cy="${f(y - 24 * s)}" rx="${f(52 * s)}" ry="${f(36 * s)}"/><ellipse cx="${f(x + 62 * s)}" cy="${f(y - 6 * s)}" rx="${f(40 * s)}" ry="${f(22 * s)}"/></g>`;
  const arch = (x, y, w, h) => { const r = w / 2; return `M${f(x)} ${f(y + h)} V${f(y + r)} A${f(r)} ${f(r)} 0 0 1 ${f(x + w)} ${f(y + r)} V${f(y + h)} Z`; };
  const vignette = (P, a = 0.75) => `<rect width="1600" height="900" fill="url(#${P}vig)" opacity="${a}"/>`;
  const vigDef = (P) => rad(`${P}vig`, [[0.55, '#000', 0], [1, '#000', 1]], 0.5, 0.48, 0.78);
  const glowDef = (P, c = '#FFC46B') => rad(`${P}glow`, [[0, c, 0.55], [0.4, c, 0.18], [1, c, 0]]);
  const stones = (r, x0, y0, w, h, bw, bh, cols) => {
    let s = '';
    for (let y = y0, row = 0; y < y0 + h; y += bh, row++) {
      for (let x = x0 - (row % 2 ? bw / 2 : 0); x < x0 + w; x += bw) {
        const c = cols[Math.floor(r() * cols.length)];
        s += `<rect x="${f(x + 2)}" y="${f(y + 2)}" width="${f(bw - 4)}" height="${f(bh - 4)}" rx="5" fill="${c}"/>`;
      }
    }
    return s;
  };
  const stars = (r, n, h, d0 = 0) => {
    let s = '';
    for (let i = 0; i < n; i++) {
      const x = r() * 1600, y = r() * h, z = 0.8 + r() * 2.2;
      s += `<circle class="${i % 3 ? '' : 'sp-a-twinkle'}" style="--d:${f(d0 + r() * 4)}s" cx="${f(x)}" cy="${f(y)}" r="${f(z)}" fill="#FFF8E0" opacity="${f(0.45 + r() * 0.5)}"/>`;
    }
    return s;
  };

  // ---------- the scenes ----------
  const S = {};

  S.street = (P) => {
    const r = rng(11);
    const bld = (x, w, h, wall, roof, shade) => {
      const top = 690 - h;
      let win = '';
      for (let yy = top + 60; yy < 560; yy += 90) for (let xx = x + 26; xx < x + w - 40; xx += 62) {
        win += `<path d="${arch(xx, yy, 30, 52)}" fill="#3A2A2E"/><rect x="${xx - 4}" y="${yy + 50}" width="38" height="6" fill="${shade}"/>`;
      }
      return `<rect x="${x}" y="${top}" width="${w}" height="${h}" fill="${wall}"/><rect x="${x + w - 26}" y="${top}" width="26" height="${h}" fill="${shade}" opacity=".55"/>`
        + `<path d="M${x - 14} ${top + 6} L${x + w / 2} ${top - 46} L${x + w + 14} ${top + 6} Z" fill="${roof}"/><rect x="${x - 14}" y="${top}" width="${w + 28}" height="10" fill="${roof}" opacity=".85"/>${win}`;
    };
    let arcade = '';
    for (let i = 0; i < 5; i++) arcade += `<path d="${arch(520 + i * 118, 560, 92, 140)}" fill="#4A3330"/>`;
    let cobbles = '';
    for (let y = 712; y < 900; y += 22) for (let x = -20; x < 1620; x += 46 + (y - 700) * 0.12) {
      cobbles += `<ellipse cx="${f(x + r() * 12)}" cy="${f(y + r() * 6)}" rx="${f(16 + (y - 700) * 0.07)}" ry="${f(6 + (y - 700) * 0.025)}" fill="${r() > 0.5 ? '#B99A79' : '#A88A6A'}" opacity=".7"/>`;
    }
    const banner = (x, y, c, c2, d) => `<g class="sp-a-sway" style="--d:${d}s"><path d="M${x} ${y} h56 v120 l-28 -22 l-28 22 Z" fill="${c}"/><path d="M${x + 8} ${y + 10} h40 v6 h-40z M${x + 22} ${y + 34} h12 v30 h-12z" fill="${c2}"/></g>`;
    return `<defs>${lin(`${P}sky`, [[0, '#7FB6E0'], [0.55, '#CFE3EC'], [1, '#F6DFB8']])}${lin(`${P}ground`, [[0, '#C7A882'], [1, '#8C6B4E']])}${rad(`${P}sun`, [[0, '#FFF6D8', 0.95], [0.3, '#FFE7A6', 0.45], [1, '#FFE7A6', 0]])}${vigDef(P)}${glowDef(P)}</defs>`
      + `<rect width="1600" height="900" fill="url(#${P}sky)"/><circle cx="1210" cy="170" r="260" fill="url(#${P}sun)"/>`
      + `<g class="sp-a-drift" style="--d:0s">${cloud(240, 150, 1.3, '#FFFFFF', 0.85)}${cloud(780, 95, 0.9, '#FFFFFF', 0.7)}${cloud(1380, 210, 1.1, '#FFF8EC', 0.75)}${cloud(2000, 130, 1.2, '#FFFFFF', 0.8)}</g>`
      + `<path d="M0 520 Q 260 440 520 500 T 1060 480 T 1600 470 V 700 H0 Z" fill="#9FB28A" opacity=".75"/>`
      + `<rect x="1060" y="260" width="58" height="260" fill="#C9A486"/><path d="M1052 262 L1089 205 L1126 262 Z" fill="#A4583E"/><path d="${arch(1074, 290, 30, 50)}" fill="#5A4240"/>`
      + [120, 170, 1300, 1340, 1500].map((x, i) => `<ellipse cx="${x}" cy="${470 + (i % 2) * 14}" rx="16" ry="70" fill="#4C6B47"/>`).join('')
      + bld(-30, 300, 520, '#E2B88E', '#A9523A', '#B98A63') + bld(270, 230, 430, '#EBCDA0', '#B5603F', '#C49A70')
      + `<rect x="500" y="430" width="600" height="270" fill="#D8AE84"/><rect x="500" y="430" width="600" height="16" fill="#B5603F"/>${arcade}`
      + bld(1100, 260, 470, '#E8C298', '#9E4A35', '#BE9067') + bld(1360, 280, 560, '#DDAF86', '#A9523A', '#B38560')
      + `<path d="M260 250 Q 420 300 560 260" stroke="#4A3330" stroke-width="3" fill="none"/><path d="M1050 255 Q 1210 305 1370 250" stroke="#4A3330" stroke-width="3" fill="none"/>`
      + banner(330, 270, '#B3263A', '#F2C14E', 0) + banner(460, 268, '#27508A', '#F2C14E', 0.7) + banner(1120, 272, '#27508A', '#F2C14E', 1.3) + banner(1260, 280, '#B3263A', '#F2C14E', 0.4)
      + `<rect y="690" width="1600" height="210" fill="url(#${P}ground)"/>${cobbles}`
      + `<path d="M0 900 V 140 H 70 V 120 H 150 V 900 Z" fill="#2B1E1E"/><path d="M1600 900 V 210 H1520 V 900 Z" fill="#2B1E1E"/>`
      + `<g fill="#241919"><rect x="1430" y="560" width="10" height="250"/><path d="M1410 560 h50 l-8 -40 h-34 z"/><ellipse cx="190" cy="860" rx="140" ry="48"/><rect x="150" y="770" width="80" height="70" rx="8"/></g>`
      + vignette(P, 0.45);
  };

  S.hall = (P) => {
    const r = rng(22);
    let windows = '', pillars = '', tapestry = '';
    for (let i = 0; i < 4; i++) {
      const x = 230 + i * 330;
      windows += `<path d="${arch(x, 150, 120, 300)}" fill="#1C2348"/><path d="${arch(x + 8, 158, 104, 292)}" fill="url(#${P}win)"/><path d="M${x + 60} 160 V450 M${x + 8} 300 H${x + 112}" stroke="#3B2A22" stroke-width="5"/>`;
    }
    for (let i = 0; i < 5; i++) { const x = 140 + i * 330; pillars += `<rect x="${x}" y="110" width="56" height="500" fill="url(#${P}pillar)"/><rect x="${x - 10}" y="100" width="76" height="22" fill="#6E4A2E"/><rect x="${x - 10}" y="596" width="76" height="20" fill="#6E4A2E"/>`; }
    tapestry = `<path d="M720 130 h160 v240 l-80 30 l-80 -30 Z" fill="#7A1E2C"/><path d="M740 150 h120 v200 l-60 22 l-60 -22 Z" fill="none" stroke="#E2B04A" stroke-width="4"/><circle cx="800" cy="240" r="34" fill="none" stroke="#E2B04A" stroke-width="5"/>`;
    const chandelier = (x, y, s, d) => {
      let c = `<path d="M${x} 0 V${y - 40 * s}" stroke="#5A4126" stroke-width="${3 * s}"/><ellipse cx="${x}" cy="${y}" rx="${120 * s}" ry="${18 * s}" fill="none" stroke="#C8973F" stroke-width="${7 * s}"/><ellipse cx="${x}" cy="${y - 30 * s}" rx="${60 * s}" ry="${10 * s}" fill="none" stroke="#C8973F" stroke-width="${5 * s}"/>`;
      c += glow(P, x, y - 10 * s, 240 * s, 'sp-a-glow', d);
      for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2, cx = x + Math.cos(a) * 112 * s, cy = y + Math.sin(a) * 16 * s; c += `<rect x="${f(cx - 4 * s)}" y="${f(cy - 22 * s)}" width="${f(8 * s)}" height="${f(22 * s)}" fill="#F3E6C8"/>${flame(cx, cy - 32 * s, 10 * s, 'sp-a-flicker', d + i * 0.23)}`; }
      return c;
    };
    let floor = '';
    for (let row = 0; row < 7; row++) {
      const y0 = 640 + row * row * 6 + row * 18, y1 = 640 + (row + 1) * (row + 1) * 6 + (row + 1) * 18;
      for (let col = -8; col < 9; col++) {
        const sp0 = 70 + row * 22, sp1 = 70 + (row + 1) * 22;
        floor += `<path d="M${f(800 + col * sp0)} ${y0} L${f(800 + (col + 1) * sp0)} ${y0} L${f(800 + (col + 1) * sp1)} ${y1} L${f(800 + col * sp1)} ${y1} Z" fill="${(row + col) % 2 ? '#3A2618' : '#6A4A30'}"/>`;
      }
    }
    let plates = '';
    for (let i = 0; i < 6; i++) plates += `<ellipse cx="${520 + i * 112}" cy="684" rx="26" ry="7" fill="#E9DCC0"/>`;
    return `<defs>${lin(`${P}wall`, [[0, '#2A1810'], [0.6, '#5A3520'], [1, '#3A2216']])}${lin(`${P}win`, [[0, '#2B3B78'], [1, '#121A3C']])}${lin(`${P}pillar`, [[0, '#5B3B24'], [0.45, '#9A6B43'], [1, '#4A2F1C']], 1, 0)}${lin(`${P}cloth`, [[0, '#F1E5CB'], [1, '#C9B48F']])}${vigDef(P)}${glowDef(P)}</defs>`
      + `<rect width="1600" height="900" fill="url(#${P}wall)"/>${windows}${tapestry}${pillars}`
      + `<rect y="610" width="1600" height="30" fill="#2A1A10"/>${floor}`
      + glow(P, 800, 560, 520, 'sp-a-glow', 0.4)
      + `<path d="M420 670 L1180 670 L1250 760 L350 760 Z" fill="url(#${P}cloth)"/><path d="M350 760 h900 v26 h-900z" fill="#A8926C"/><rect x="380" y="786" width="22" height="100" fill="#2A1A10"/><rect x="1198" y="786" width="22" height="100" fill="#2A1A10"/>${plates}`
      + [560, 800, 1040].map((x, i) => `<rect x="${x - 6}" y="610" width="12" height="62" fill="#C8973F"/><path d="M${x - 40} 612 h80" stroke="#C8973F" stroke-width="6"/>${candle(x - 34, 612, 28, i * 0.5)}${candle(x, 612, 36, i * 0.5 + 0.3)}${candle(x + 34, 612, 28, i * 0.5 + 0.6)}`).join('')
      + chandelier(420, 210, 0.9, 0) + chandelier(1180, 210, 0.9, 0.8) + chandelier(800, 150, 1.1, 0.4)
      + `<path d="M0 0 H170 Q 120 300 160 900 H0 Z" fill="#4E0F1A"/><path d="M1600 0 H1430 Q 1480 300 1440 900 H1600 Z" fill="#4E0F1A"/><path d="M0 0 H1600 V60 Q 800 120 0 60 Z" fill="#3D0B14"/>`
      + `<g fill="#140A06"><path d="M180 900 V700 h20 v-80 h70 v80 h20 v200 Z"/><path d="M1310 900 V700 h20 v-80 h70 v80 h20 v200 Z"/></g>`
      + vignette(P, 0.7);
  };

  S.orchard = (P) => {
    const r = rng(33);
    let leaves = '';
    for (let i = 0; i < 46; i++) { const a = r() * Math.PI * 2, d = r() * 190; leaves += `<circle cx="${f(330 + Math.cos(a) * d * 1.3)}" cy="${f(300 + Math.sin(a) * d * 0.75)}" r="${f(40 + r() * 50)}" fill="${['#132A26', '#183530', '#0F221F'][i % 3]}"/>`; }
    let fruit = '';
    for (let i = 0; i < 14; i++) fruit += `<circle cx="${f(200 + r() * 280)}" cy="${f(230 + r() * 160)}" r="7" fill="#C85A4A" opacity=".85"/>`;
    let bal = '';
    for (let i = 0; i < 9; i++) bal += `<rect x="${1012 + i * 30}" y="470" width="12" height="54" rx="5" fill="#9C8FA8"/>`;
    let wall = '';
    for (let x = 0; x < 1600; x += 64) wall += `<rect x="${x + 2}" y="${620 + ((x / 64) % 2) * 2}" width="60" height="28" rx="4" fill="${r() > 0.5 ? '#2C2740' : '#332D4A'}"/>`;
    return `<defs>${lin(`${P}sky`, [[0, '#070B22'], [0.55, '#1C1D4A'], [1, '#3C2E5C']])}${rad(`${P}moon`, [[0, '#FFF7DA', 0.9], [0.25, '#E8E4FF', 0.35], [1, '#E8E4FF', 0]])}${lin(`${P}house`, [[0, '#3A3352'], [1, '#221D33']], 1, 0)}${vigDef(P)}${glowDef(P)}</defs>`
      + `<rect width="1600" height="900" fill="url(#${P}sky)"/>${stars(r, 120, 520)}`
      + `<circle cx="1320" cy="160" r="300" fill="url(#${P}moon)"/><circle cx="1320" cy="160" r="62" fill="#FFF5D6"/><circle cx="1302" cy="150" r="10" fill="#E9DEB8"/><circle cx="1338" cy="178" r="7" fill="#E9DEB8"/>`
      + `<g class="sp-a-drift" style="--d:-20s">${cloud(300, 120, 1.4, '#8B87B8', 0.25)}${cloud(1000, 240, 1.1, '#8B87B8', 0.2)}${cloud(1900, 160, 1.3, '#8B87B8', 0.22)}</g>`
      + `<path d="M0 600 Q 400 540 800 580 T 1600 560 V 900 H0 Z" fill="#141B2E"/>`
      + `<rect x="900" y="160" width="520" height="560" fill="url(#${P}house)"/><path d="M880 170 L1160 70 L1440 170 Z" fill="#1A1528"/>`
      + `<path d="${arch(1090, 300, 140, 170)}" fill="#F2B866"/><path d="${arch(1100, 310, 120, 160)}" fill="#FFD891"/><path d="M1160 312 V470 M1100 380 H1220" stroke="#5A3A2A" stroke-width="5"/>${glow(P, 1160, 400, 260, 'sp-a-glow', 0.2)}`
      + `<path d="M990 470 h340 v10 h-340z M980 524 h360 v20 h-360z" fill="#B4A6C2"/>${bal}<path d="M1000 544 q160 60 320 0" fill="#2A2440"/>`
      + `<path d="M930 210 h60 v90 h-60z M1330 210 h60 v90 h-60z" fill="#4A3A2E"/><path d="M936 216 h48 v78 h-48z M1336 216 h48 v78 h-48z" fill="#C9893F" opacity=".7"/>`
      + `<g fill="#3C6A3A" opacity=".8"><circle cx="910" cy="520" r="16"/><circle cx="930" cy="560" r="20"/><circle cx="905" cy="610" r="18"/><circle cx="1390" cy="560" r="18"/><circle cx="1410" cy="600" r="22"/></g>`
      + `<rect y="616" width="1600" height="40" fill="#241F36"/>${wall}`
      + `<path d="M300 900 Q 320 640 310 480 Q 300 420 330 360 L350 370 Q 330 440 345 500 Q 360 650 390 900 Z" fill="#0A1210"/><path d="M325 420 Q 250 380 200 330 M340 400 Q 420 340 470 330" stroke="#0A1210" stroke-width="16" fill="none" stroke-linecap="round"/>${leaves}${fruit}`
      + `<path d="M0 900 V760 Q 80 700 170 740 Q 260 690 360 750 Q 470 700 560 770 V900 Z" fill="#070C0B"/><path d="M1600 900 V780 Q 1500 720 1400 770 Q 1300 730 1230 800 V900 Z" fill="#070C0B"/>`
      + vignette(P, 0.75);
  };

  S.cell = (P) => {
    const r = rng(44);
    const bottles = (x0, y, w) => {
      let b = '';
      for (let x = x0 + 10; x < x0 + w - 20; x += 24 + r() * 16) {
        const h = 30 + r() * 46, c = ['#5C8A4A', '#8A3B3B', '#3E5D8A', '#B3863B', '#6A4A8A'][Math.floor(r() * 5)];
        b += r() > 0.4
          ? `<rect x="${f(x)}" y="${f(y - h)}" width="20" height="${f(h)}" rx="6" fill="${c}"/><rect x="${f(x + 6)}" y="${f(y - h - 12)}" width="8" height="14" fill="${c}"/><rect x="${f(x + 3)}" y="${f(y - h + 4)}" width="4" height="${f(h - 10)}" rx="2" fill="#FFFFFF" opacity=".25"/>`
          : `<ellipse cx="${f(x + 12)}" cy="${f(y - 16)}" rx="16" ry="16" fill="${c}"/><rect x="${f(x + 8)}" y="${f(y - 42)}" width="8" height="14" fill="${c}"/>`;
      }
      return b;
    };
    let herbs = '';
    for (let i = 0; i < 7; i++) { const x = 640 + i * 46; herbs += `<path d="M${x} 130 v${40 + (i % 3) * 14}" stroke="#5A4630" stroke-width="2"/><ellipse cx="${x}" cy="${180 + (i % 3) * 14}" rx="12" ry="26" fill="${i % 2 ? '#6E7E3E' : '#8A6E3A'}"/>`; }
    return `<defs>${lin(`${P}wall`, [[0, '#4A4038'], [1, '#2C2622']])}${lin(`${P}beam`, [[0, '#FFE9B0', 0.42], [1, '#FFE9B0', 0]], 0.5, 1)}${lin(`${P}sky`, [[0, '#A8D3EE'], [1, '#F4E3B8']])}${vigDef(P)}${glowDef(P)}</defs>`
      + `<rect width="1600" height="900" fill="url(#${P}wall)"/>${stones(r, 0, 0, 1600, 720, 120, 64, ['#57493F', '#5F5045', '#4E4239', '#655649'])}`
      + `<path d="${arch(980, 150, 150, 230)}" fill="#2A221D"/><path d="${arch(996, 166, 118, 214)}" fill="url(#${P}sky)"/><path d="M1055 168 V380" stroke="#2A221D" stroke-width="8"/>`
      + `<path class="sp-a-glow" style="--d:1s" d="M996 220 L1114 220 L1300 780 L700 780 Z" fill="url(#${P}beam)"/>`
      + `<rect x="80" y="200" width="420" height="16" fill="#5A3E26"/><rect x="80" y="330" width="420" height="16" fill="#5A3E26"/><rect x="80" y="460" width="420" height="16" fill="#5A3E26"/>${bottles(80, 200, 420)}${bottles(80, 330, 420)}${bottles(80, 460, 420)}`
      + `<rect x="600" y="120" width="380" height="12" fill="#4A3320"/>${herbs}`
      + `<rect y="720" width="1600" height="180" fill="#3A302A"/>${stones(r, 0, 720, 1600, 180, 160, 45, ['#433730', '#4B3E36', '#3D322C'])}`
      + `<path d="M560 640 h560 v24 h-560z" fill="#6A4628"/><path d="M590 664 h30 v200 h-30z M1060 664 h30 v200 h-30z" fill="#4A2F1A"/>`
      + `<ellipse cx="720" cy="630" rx="44" ry="12" fill="#7A6A58"/><path d="M684 630 q36 50 72 0" fill="#8C7C68"/><rect x="900" y="560" width="70" height="84" rx="6" fill="#7A2E2A"/><rect x="900" y="570" width="70" height="8" fill="#D8B060"/>`
      + glow(P, 1000, 560, 230, 'sp-a-glow', 0) + candle(1000, 640, 60, 0)
      + `<path d="M0 0 H1600 V40 H0Z" fill="#1E1915"/><path d="M0 900 V620 Q 60 600 120 640 V900Z M1600 900 V660 Q 1540 640 1480 680 V900Z" fill="#110E0C"/>`
      + vignette(P, 0.75);
  };

  S.chamber = (P) => {
    const r = rng(55);
    let rug = '';
    for (let i = 0; i < 5; i++) rug += `<ellipse cx="800" cy="800" rx="${380 - i * 70}" ry="${70 - i * 12}" fill="none" stroke="${i % 2 ? '#D9A441' : '#7A2B3E'}" stroke-width="10"/>`;
    let folds = '';
    for (let i = 0; i < 6; i++) folds += `<path d="M${f(240 + i * 26)} 230 Q ${f(250 + i * 26)} 480 ${f(232 + i * 30)} 700" stroke="#5A1630" stroke-width="5" fill="none" opacity=".5"/>`;
    return `<defs>${lin(`${P}wall`, [[0, '#4A2338'], [1, '#2C1424']])}${lin(`${P}dawn`, [[0, '#3E5A9A'], [0.45, '#E8A2A8'], [0.75, '#FFD39A'], [1, '#FFE9C2']])}${lin(`${P}beam`, [[0, '#FFD9A8', 0.38], [1, '#FFD9A8', 0]], 0.3, 1)}${lin(`${P}drape`, [[0, '#8A2245'], [0.5, '#B83A5E'], [1, '#6E1636']], 1, 0)}${lin(`${P}bed`, [[0, '#F7EBDD'], [1, '#D8C2B2']])}${vigDef(P)}${glowDef(P, '#FFCF9A')}</defs>`
      + `<rect width="1600" height="900" fill="url(#${P}wall)"/>`
      + Array.from({ length: 12 }, (_, i) => `<path d="M${i * 140} 0 V700" stroke="#5E2E48" stroke-width="2" opacity=".6"/><circle cx="${i * 140 + 70}" cy="${120 + (i % 2) * 140}" r="10" fill="#7A3A5A" opacity=".55"/>`).join('')
      + `<path d="${arch(1060, 140, 300, 420)}" fill="#24101C"/><path d="${arch(1076, 156, 268, 404)}" fill="url(#${P}dawn)"/><circle cx="1210" cy="470" r="46" fill="#FFF2CF" opacity=".9"/><path d="M1076 470 Q 1150 430 1210 460 T 1344 440 V560 H1076 Z" fill="#3E3050" opacity=".75"/><path d="M1210 158 V560 M1076 340 H1344" stroke="#24101C" stroke-width="8"/>`
      + `<path class="sp-a-glow" style="--d:.5s" d="M1076 250 L1344 250 L1200 860 L640 860 Z" fill="url(#${P}beam)"/>`
      + `<rect y="700" width="1600" height="200" fill="#3A1E22"/>${Array.from({ length: 16 }, (_, i) => `<path d="M${i * 110} 700 L${i * 110 - 120} 900" stroke="#2A1418" stroke-width="3"/>`).join('')}${rug}`
      + `<rect x="200" y="200" width="22" height="560" fill="#5A3420"/><rect x="760" y="200" width="22" height="560" fill="#5A3420"/><path d="M180 180 H800 V250 Q 490 300 180 250 Z" fill="url(#${P}drape)"/><path d="M180 250 Q 490 300 800 250" stroke="#E2B04A" stroke-width="5" fill="none"/>`
      + `<path d="M222 250 Q 300 480 250 760 H222 Z" fill="url(#${P}drape)"/>${folds}<path d="M760 250 Q 690 480 740 760 H760 Z" fill="url(#${P}drape)"/>`
      + `<rect x="250" y="560" width="500" height="130" rx="14" fill="url(#${P}bed)"/><path d="M250 600 Q 500 560 750 610 V690 H250 Z" fill="#B83A5E" opacity=".85"/><ellipse cx="350" cy="560" rx="80" ry="34" fill="#FFF8EE"/><ellipse cx="520" cy="556" rx="80" ry="32" fill="#FFF8EE"/><rect x="236" y="690" width="528" height="70" fill="#4A2A18"/>`
      + `<rect x="880" y="620" width="120" height="16" fill="#5A3420"/><rect x="900" y="636" width="12" height="120" fill="#4A2A18"/><rect x="968" y="636" width="12" height="120" fill="#4A2A18"/>${glow(P, 940, 560, 160, 'sp-a-glow', 0.3)}${candle(940, 620, 40, 0.2)}`
      + `<path d="M0 0 H130 Q 90 400 120 900 H0Z M1600 0 H1470 Q 1510 400 1480 900 H1600Z" fill="#300A1C"/>`
      + vignette(P, 0.6);
  };

  S.apothecary = (P) => {
    const r = rng(66);
    const jars = (y, x0, x1) => {
      let s = '';
      for (let x = x0; x < x1 - 30; x += 34 + r() * 14) {
        const w = 26 + r() * 12, h = 34 + r() * 40, c = ['#6E7B3C', '#7A4A2A', '#4A5E6E', '#8A6A3A', '#5A3A4E', '#3E6A5A'][Math.floor(r() * 6)];
        s += `<rect x="${f(x)}" y="${f(y - h)}" width="${f(w)}" height="${f(h)}" rx="7" fill="${c}"/><rect x="${f(x - 2)}" y="${f(y - h - 6)}" width="${f(w + 4)}" height="8" rx="3" fill="#3A2A1C"/><rect x="${f(x + 4)}" y="${f(y - h * 0.6)}" width="${f(w - 8)}" height="12" fill="#D9C79E" opacity=".75"/>`;
      }
      return s;
    };
    let shelves = '';
    for (const y of [190, 300, 410, 520]) shelves += `<rect x="40" y="${y}" width="520" height="14" fill="#4A3220"/>${jars(y, 54, 560)}<rect x="1040" y="${y}" width="520" height="14" fill="#4A3220"/>${jars(y, 1054, 1560)}`;
    let hang = '';
    for (let i = 0; i < 12; i++) { const x = 560 + i * 44, l = 60 + (i % 4) * 22; hang += `<path d="M${x} 80 V${80 + l}" stroke="#3A2A1C" stroke-width="2"/><path d="M${x - 10} ${80 + l} q10 ${30 + (i % 3) * 10} 20 0" fill="${['#5A5A2E', '#6A3E2A', '#4A4A3A'][i % 3]}"/>`; }
    return `<defs>${lin(`${P}wall`, [[0, '#2A2016'], [1, '#1A140E']])}${vigDef(P)}${glowDef(P, '#F2B25A')}</defs>`
      + `<rect width="1600" height="900" fill="url(#${P}wall)"/>${stones(r, 560, 120, 480, 520, 96, 56, ['#33281E', '#3A2E22', '#2E241B'])}`
      + `<path d="${arch(700, 220, 200, 260)}" fill="#141016"/><path d="${arch(712, 232, 176, 248)}" fill="#2A3350"/><circle cx="830" cy="300" r="20" fill="#E8E2C8" opacity=".6"/>`
      + `<rect x="0" y="60" width="1600" height="30" fill="#2A1C12"/><rect x="0" y="130" width="1600" height="20" fill="#24180F"/>${hang}`
      + `<rect x="30" y="140" width="540" height="420" fill="#20170F"/><rect x="1030" y="140" width="540" height="420" fill="#20170F"/>${shelves}`
      + `<rect y="660" width="1600" height="240" fill="#1E150E"/>`
      + glow(P, 800, 520, 420, 'sp-a-glow', 0) + `<path d="M800 90 V440" stroke="#3A2A1C" stroke-width="3"/><path d="M770 440 h60 l-10 70 h-40 z" fill="#5A4026"/><rect x="782" y="452" width="36" height="46" fill="#FFCF7A" opacity=".85"/>${flame(800, 478, 12, 'sp-a-flicker', 0.3)}`
      + `<path d="M380 600 h840 v40 h-840z" fill="#5A3A20"/><path d="M400 640 h800 v220 h-800z" fill="#3A2614"/><path d="M420 660 h360 v180 h-360z M820 660 h360 v180 h-360z" fill="#2E1E10"/>`
      + `<ellipse cx="560" cy="596" rx="44" ry="10" fill="#7A6A58"/><path d="M520 596 q40 46 80 0" fill="#8C7C68"/><rect x="960" y="560" width="22" height="40" fill="#6A8A5A"/><rect x="996" y="540" width="26" height="60" rx="8" fill="#8A3B3B"/><path d="M640 590 h120 l-10 -8 h-100z" fill="#C9B48F"/>`
      + `<path d="M0 900 V640 H120 V900Z M1600 900 V600 H1480 V900Z" fill="#0C0806"/>`
      + vignette(P, 0.92);
  };

  S.tomb = (P) => {
    const r = rng(77);
    const archLayer = (s, c, op) => {
      const w = 1600 * s, x0 = 800 - w / 2, h = 820 * s, y0 = 470 - h / 2;
      return `<path d="M${f(x0 - 400)} -10 H${f(x0 + w + 400)} V910 H${f(x0 - 400)} Z ${arch(x0, y0, w, h + 400)}" fill="${c}" fill-rule="evenodd" opacity="${op}"/>`;
    };
    const torch = (x, y, d) => `${glow(P, x, y - 40, 260, 'sp-a-glow', d)}<path d="M${x - 8} ${y} l-6 60 h28 l-6 -60 z" fill="#3A2A1C"/><rect x="${x - 14}" y="${y - 6}" width="28" height="12" fill="#5A4026"/>${flame(x, y - 30, 30, 'sp-a-flicker', d)}`;
    return `<defs>${rad(`${P}back`, [[0, '#4A3A2E'], [0.6, '#211915'], [1, '#0A0706']], 0.5, 0.45, 0.65)}${vigDef(P)}${glowDef(P, '#FFAE4A')}</defs>`
      + `<rect width="1600" height="900" fill="url(#${P}back)"/>${stones(r, 300, 120, 1000, 600, 110, 60, ['#3A2E25', '#33281F', '#3F3228'])}`
      + archLayer(0.42, '#1C1511', 1) + archLayer(0.62, '#241B15', 1) + archLayer(0.82, '#2C221A', 1)
      + `<path d="M0 700 L1600 700 L1600 900 L0 900 Z" fill="#1A130F"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${800 + (i - 4) * 60} 700 L${800 + (i - 4) * 260} 900" stroke="#100B08" stroke-width="3"/>`).join('')}`
      + glow(P, 800, 600, 380, 'sp-a-glow', 0.6)
      + `<path d="M560 590 h480 l30 40 h-540 z" fill="#6E6258"/><rect x="560" y="630" width="480" height="120" fill="#4E443C"/><path d="M590 650 h420 v80 h-420z" fill="none" stroke="#6E6258" stroke-width="4"/><path d="M640 560 q160 -50 320 0 v30 h-320z" fill="#D8D0C4"/><ellipse cx="660" cy="560" rx="30" ry="18" fill="#E8E0D4"/>`
      + torch(300, 380, 0) + torch(1300, 380, 0.7) + torch(560, 330, 1.2) + torch(1040, 330, 0.4)
      + `<path d="M0 0 H1600 V120 Q 800 20 0 120 Z" fill="#080504"/><path d="M0 900 V200 Q 120 300 180 900 Z M1600 900 V200 Q 1480 300 1420 900 Z" fill="#050302"/>`
      + vignette(P, 0.95);
  };

  S.heath = (P) => {
    const r = rng(88);
    let grass = '';
    for (let i = 0; i < 90; i++) { const x = r() * 1600, y = 700 + r() * 200, h = 14 + r() * 26; grass += `<path d="M${f(x)} ${f(y)} l${f(-4 + r() * 8)} ${f(-h)} M${f(x + 5)} ${f(y)} l${f(-2 + r() * 8)} ${f(-h * 0.8)}" stroke="#1E2418" stroke-width="3"/>`; }
    return `<defs>${lin(`${P}sky`, [[0, '#1A1F2A'], [0.5, '#3A4250'], [1, '#6A6A60']])}${lin(`${P}mist`, [[0, '#C9CCC4', 0], [0.5, '#C9CCC4', 0.2], [1, '#C9CCC4', 0]], 1, 0)}${vigDef(P)}${glowDef(P, '#DDE6FF')}</defs>`
      + `<rect width="1600" height="900" fill="url(#${P}sky)"/>`
      + `<rect class="sp-a-flash" width="1600" height="900" fill="#E8EEFF"/><path class="sp-a-flash" d="M1180 0 l-40 120 l30 -6 l-50 140 l26 -4 l-40 120" stroke="#FFFFFF" stroke-width="5" fill="none"/>`
      + `<g class="sp-a-drift" style="--d:-10s">${cloud(200, 120, 2.2, '#2A303C', 0.9)}${cloud(800, 90, 2.6, '#323844', 0.85)}${cloud(1400, 140, 2.2, '#2A303C', 0.9)}${cloud(2000, 110, 2.4, '#323844', 0.85)}</g>`
      + `<path d="M0 560 Q 300 470 640 540 T 1240 510 T 1600 530 V900 H0 Z" fill="#2E3529"/><path d="M0 640 Q 400 580 800 630 T 1600 610 V900 H0 Z" fill="#262C21"/>`
      + `<g fill="#3A3A38"><path d="M980 600 l12 -120 h50 l10 120z"/><path d="M1080 600 l6 -90 h44 l8 90z"/><path d="M1170 600 l10 -110 h46 l6 110z"/><path d="M1060 480 h120 v20 h-120z"/></g>`
      + `<rect class="sp-a-drift" style="--d:-30s" x="-1600" y="580" width="4800" height="120" fill="url(#${P}mist)"/>`
      + `<path d="M330 900 Q 350 700 320 600 Q 300 540 250 500 M320 600 Q 380 520 460 490 M330 660 Q 260 620 200 640" stroke="#0E110C" stroke-width="26" fill="none" stroke-linecap="round"/><path d="M250 500 l-40 -30 M460 490 l30 -40 M460 490 l50 0 M200 640 l-40 -20" stroke="#0E110C" stroke-width="10" stroke-linecap="round"/>`
      + `<path d="M0 760 Q 300 700 640 760 T 1600 740 V900 H0Z" fill="#161A12"/>${grass}`
      + `<rect class="sp-a-drift" style="--d:-50s" x="-1600" y="760" width="4800" height="140" fill="url(#${P}mist)" opacity=".8"/>`
      + vignette(P, 0.75);
  };

  S.blank = (P) => {
    let folds = '';
    for (let i = 0; i < 26; i++) folds += `<rect x="${i * 64 - 20}" y="0" width="64" height="760" fill="url(#${P}fold)"/>`;
    let fringe = '';
    for (let x = 0; x < 1600; x += 18) fringe += `<path d="M${x} 150 v24" stroke="#E2B04A" stroke-width="5"/>`;
    let boards = '';
    for (let i = 0; i < 10; i++) boards += `<path d="M0 ${770 + i * i * 2 + i * 10} H1600" stroke="#3E2414" stroke-width="2" opacity=".6"/>`;
    return `<defs>${lin(`${P}fold`, [[0, '#4A0A14'], [0.5, '#9A1A2E'], [1, '#4A0A14']], 1, 0)}${lin(`${P}floor`, [[0, '#7A4A28'], [1, '#3A2010']])}${lin(`${P}val`, [[0, '#6E0E1E'], [1, '#A4182E']])}${rad(`${P}spot`, [[0, '#FFF2D0', 0.5], [0.6, '#FFF2D0', 0.12], [1, '#FFF2D0', 0]])}${vigDef(P)}${glowDef(P, '#FFE3A8')}</defs>`
      + `<rect width="1600" height="900" fill="#2A0810"/>${folds}`
      + `<rect y="740" width="1600" height="160" fill="url(#${P}floor)"/>${boards}`
      + `<ellipse class="sp-a-glow" style="--d:0s" cx="800" cy="790" rx="520" ry="150" fill="url(#${P}spot)"/><g opacity=".07"><path class="sp-a-glow" style="--d:0s" d="M700 0 L900 0 L1260 800 L340 800 Z" fill="#FFF2D0"/></g>`
      + `<path d="M0 0 H1600 V150 Q 1400 200 1200 150 Q 1000 200 800 150 Q 600 200 400 150 Q 200 200 0 150 Z" fill="url(#${P}val)"/>${fringe}`
      + `<path d="M0 0 H260 Q 220 400 300 900 H0Z M1600 0 H1340 Q 1380 400 1300 900 H1600Z" fill="#5A0C18"/><path d="M60 0 Q 40 400 90 900 M150 0 Q 130 400 190 900 M1540 0 Q 1560 400 1510 900 M1450 0 Q 1470 400 1410 900" stroke="#3A0610" stroke-width="12" fill="none" opacity=".7"/>`
      + vignette(P, 0.55);
  };

  return function backdropSvg(id) {
    const draw = S[id] || S.blank;
    const P = `bd${++uid}-`;
    return `<svg class="sp-bd-svg" data-bd="${id}" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${draw(P)}</svg>`;
  };
})();
