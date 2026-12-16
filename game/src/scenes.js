// Twinlight Harbor scene painter.
// Every picture is original vector art drawn here in code: a little harbor town
// rendered as SVG. A level builds a list of named elements; each element can
// draw itself in a base form (variant 0) and a mutated form (variant 1).
// The left picture draws every element at variant 0, the right picture draws
// the chosen difference elements at variant 1, so the two twins differ in
// exactly the listed spots and nowhere else.

export const VIEW_W = 800;
export const VIEW_H = 600;

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const LEVELS = [
  { name: 'Dawn Pier',        diffs: 5, seed: 101, sky: ['#ffe3ae', '#ffd1dc'], hill: '#9db8a4', sea: ['#7fc8bc', '#3d8b8f'], sun: '#ffb703', night: false, bunting: false },
  { name: 'Market Morning',   diffs: 5, seed: 202, sky: ['#bfe8ff', '#e8fbff'], hill: '#8fbf88', sea: ['#6fc3df', '#2f7fa8'], sun: '#ffd60a', night: false, bunting: true },
  { name: 'Garden Quay',      diffs: 6, seed: 303, sky: ['#d8f3dc', '#fefae0'], hill: '#74a57f', sea: ['#95d5b2', '#40916c'], sun: '#ffcf56', night: false, bunting: false },
  { name: 'Noon Regatta',     diffs: 6, seed: 404, sky: ['#90e0ef', '#caf0f8'], hill: '#7fb069', sea: ['#48cae4', '#0077b6'], sun: '#ffe45e', night: false, bunting: true },
  { name: 'Bakery Lane',      diffs: 7, seed: 505, sky: ['#ffe5d9', '#fff1e6'], hill: '#c08552', sea: ['#f4a261', '#bc6c25'], sun: '#fb8500', night: false, bunting: false },
  { name: 'Golden Hour',      diffs: 7, seed: 606, sky: ['#ffb4a2', '#ffe5d9'], hill: '#8a6d8f', sea: ['#e5989b', '#6d6875'], sun: '#ff7b54', night: false, bunting: true },
  { name: 'Lantern Festival', diffs: 8, seed: 707, sky: ['#5e548e', '#9f86c0'], hill: '#43365e', sea: ['#5e60ce', '#3a0ca3'], sun: '#f1fa8c', night: true,  bunting: true },
  { name: 'Observatory Dusk', diffs: 8, seed: 808, sky: ['#355070', '#b56576'], hill: '#2c3e50', sea: ['#457b9d', '#1d3557'], sun: '#eaac8b', night: true,  bunting: false },
  { name: 'Moonlit Marina',   diffs: 8, seed: 909, sky: ['#14213d', '#355070'], hill: '#1b263b', sea: ['#415a77', '#14213d'], sun: '#f4f1de', night: true,  bunting: false },
  { name: 'Twinlight Finale', diffs: 9, seed: 1111, sky: ['#3a0ca3', '#f72585'], hill: '#2b2d5c', sea: ['#7209b7', '#3a0ca3'], sun: '#ffd60a', night: true, bunting: true },
];

const ROOFS = ['#e76f51', '#2a9d8f', '#e9c46a', '#457b9d', '#9d4edd', '#ef476f'];
const WALLS = ['#fff3d6', '#ffe5ec', '#e0fbfc', '#fefae0', '#f1faee', '#ffe8d6'];
const SAILS = ['#ffffff', '#ffd166', '#ef476f', '#06d6a0', '#118ab2'];
const alt = (list, i) => list[(i + 2) % list.length];

// ---- little element painters (each returns an SVG fragment) ----

function sunMoon(x, y, color, night) {
  return (v) => {
    const r = v ? 30 : 40;
    const c = v ? alt(['#ffd166', '#8ecae6', '#ef6f6c'], 0) : color;
    const face = night
      ? `<circle cx="${x - 12}" cy="${y - 4}" r="6" fill="rgba(0,0,0,.14)"/><circle cx="${x + 14}" cy="${y + 12}" r="4.5" fill="rgba(0,0,0,.14)"/>`
      : `<circle cx="${x - 12}" cy="${y - 5}" r="4" fill="#7a4a00"/><circle cx="${x + 12}" cy="${y - 5}" r="4" fill="#7a4a00"/>
         <path d="M${x - 13} ${y + 9} Q${x} ${y + 20} ${x + 13} ${y + 9}" stroke="#7a4a00" stroke-width="4" fill="none" stroke-linecap="round"/>
         <circle cx="${x - 22}" cy="${y + 7}" r="6" fill="rgba(239,111,108,.55)"/><circle cx="${x + 22}" cy="${y + 7}" r="6" fill="rgba(239,111,108,.55)"/>`;
    const rays = night ? '' : Array.from({ length: 8 }, (_, i) => {
      const a = (i * Math.PI) / 4;
      return `<line x1="${x + Math.cos(a) * (r + 8)}" y1="${y + Math.sin(a) * (r + 8)}" x2="${x + Math.cos(a) * (r + 20)}" y2="${y + Math.sin(a) * (r + 20)}" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`;
    }).join('');
    return `${rays}<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="rgba(0,0,0,.12)" stroke-width="2"/>${v && !night ? '' : face}`;
  };
}

function cloud(x, y, s, night) {
  const fill = night ? '#8d99ae' : '#ffffff';
  return (v) => {
    if (v === 1) return ''; // the cloud is simply gone in the twin
    return `<g fill="${fill}" opacity=".95">
      <ellipse cx="${x}" cy="${y}" rx="${46 * s}" ry="${20 * s}"/>
      <ellipse cx="${x - 28 * s}" cy="${y + 6 * s}" rx="${30 * s}" ry="${15 * s}"/>
      <ellipse cx="${x + 30 * s}" cy="${y + 5 * s}" rx="${32 * s}" ry="${16 * s}"/>
      <ellipse cx="${x + 2 * s}" cy="${y - 13 * s}" rx="${28 * s}" ry="${17 * s}"/></g>`;
  };
}

function birds(x, y) {
  const one = (bx, by, s) => `<path d="M${bx - 13 * s} ${by} Q${bx - 4 * s} ${by - 9 * s} ${bx} ${by} Q${bx + 4 * s} ${by - 9 * s} ${bx + 13 * s} ${by}" stroke="#264653" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
  return (v) => {
    const flock = [one(x, y, 1), one(x + 44, y - 18, 0.8), one(x + 84, y + 4, 0.9)];
    if (v) flock.push(one(x + 22, y + 26, 0.7), one(x + 66, y + 30, 0.75));
    return flock.join('');
  };
}

function lighthouse(x, baseY, night) {
  return (v) => {
    const stripe = v ? '#2a9d8f' : '#e63946';
    const beam = night || v
      ? `<polygon points="${x},${baseY - 196} ${x + 190},${baseY - 238} ${x + 190},${baseY - 150}" fill="rgba(255,209,102,${v ? 0 : 0.35})"/>`
      : '';
    return `${beam}
      <path d="M${x - 26} ${baseY} L${x - 17} ${baseY - 168} L${x + 17} ${baseY - 168} L${x + 26} ${baseY} Z" fill="#fffdf7"/>
      <path d="M${x - 23} ${baseY - 42} L${x + 23} ${baseY - 42} L${x + 21} ${baseY - 78} L${x - 21} ${baseY - 78} Z" fill="${stripe}"/>
      <path d="M${x - 20} ${baseY - 112} L${x + 20} ${baseY - 112} L${x + 18} ${baseY - 146} L${x - 18} ${baseY - 146} Z" fill="${stripe}"/>
      <rect x="${x - 15}" y="${baseY - 192}" width="30" height="26" rx="4" fill="#264653"/>
      <circle cx="${x}" cy="${baseY - 179}" r="9" fill="${v ? '#5a6b7a' : '#ffd166'}"/>
      <path d="M${x - 20} ${baseY - 192} L${x} ${baseY - 216} L${x + 20} ${baseY - 192} Z" fill="#264653"/>
      <rect x="${x - 8}" y="${baseY - 34}" width="16" height="34" rx="7" fill="#264653"/>`;
  };
}

function house(x, baseY, w, h, i, night) {
  const wall = WALLS[i % WALLS.length];
  const roof = ROOFS[i % ROOFS.length];
  const kind = i % 4; // which attribute the twin changes
  return (v) => {
    const roofC = v && kind === 0 ? alt(ROOFS, i) : roof;
    const doorC = v && kind === 2 ? alt(ROOFS, i + 1) : '#7f5539';
    const lit = (n) => (night || (v && kind === 1) ? '#ffd60a' : '#bde0fe');
    const smoke = v && kind === 3 ? '' :
      `<circle cx="${x + w - 16}" cy="${baseY - h - 34}" r="7" fill="rgba(255,255,255,.85)"/>
       <circle cx="${x + w - 8}" cy="${baseY - h - 48}" r="9" fill="rgba(255,255,255,.7)"/>
       <circle cx="${x + w + 2}" cy="${baseY - h - 64}" r="11" fill="rgba(255,255,255,.5)"/>`;
    const win = (wx, wy, n) => `<rect x="${wx}" y="${wy}" width="17" height="21" rx="3" fill="${lit(n)}" stroke="#7f5539" stroke-width="2.5"/>
      <line x1="${wx + 8.5}" y1="${wy}" x2="${wx + 8.5}" y2="${wy + 21}" stroke="#7f5539" stroke-width="2"/>`;
    return `
      <rect x="${x + w - 26}" y="${baseY - h - 26}" width="15" height="30" fill="#9c6644"/>${smoke}
      <rect x="${x}" y="${baseY - h}" width="${w}" height="${h}" rx="5" fill="${wall}" stroke="rgba(0,0,0,.14)" stroke-width="2"/>
      <path d="M${x - 9} ${baseY - h + 4} L${x + w / 2} ${baseY - h - 42} L${x + w + 9} ${baseY - h + 4} Z" fill="${roofC}" stroke="rgba(0,0,0,.16)" stroke-width="2" stroke-linejoin="round"/>
      ${win(x + 12, baseY - h + 20, 0)}${win(x + w - 29, baseY - h + 20, 1)}
      ${h > 105 ? win(x + 12, baseY - 62, 2) + win(x + w - 29, baseY - 62, 3) : ''}
      <rect x="${x + w / 2 - 13}" y="${baseY - 46}" width="26" height="46" rx="12" fill="${doorC}"/>
      <circle cx="${x + w / 2 + 7}" cy="${baseY - 23}" r="3" fill="#ffd166"/>
      <rect x="${x + 6}" y="${baseY - 8}" width="${w - 12}" height="8" rx="3" fill="rgba(0,0,0,.13)"/>`;
  };
}

function tree(x, baseY, s, i) {
  const kind = i % 3;
  return (v) => {
    const fruit = v && kind === 1 ? '' : Array.from({ length: 7 }, (_, n) => {
      const fx = x + [-26, 8, 30, -8, 20, -34, 0][n] * s;
      const fy = baseY - [118, 138, 112, 96, 84, 88, 122][n] * s;
      return `<circle cx="${fx}" cy="${fy}" r="${6 * s}" fill="${v && kind === 0 ? '#ffd60a' : '#ef476f'}"/>`;
    }).join('');
    const top = v && kind === 2 ? 26 : 0;
    return `<path d="M${x - 7 * s} ${baseY} Q${x} ${baseY - 52 * s} ${x + 7 * s} ${baseY} Z" fill="#7f5539"/>
      <circle cx="${x}" cy="${baseY - (118 + top) * s}" r="${42 * s}" fill="#40916c"/>
      <circle cx="${x - 34 * s}" cy="${baseY - 92 * s}" r="${30 * s}" fill="#52b788"/>
      <circle cx="${x + 34 * s}" cy="${baseY - 92 * s}" r="${30 * s}" fill="#2d6a4f"/>
      <circle cx="${x - 12 * s}" cy="${baseY - 132 * s}" r="${24 * s}" fill="#74c69d"/>${fruit}`;
  };
}

function lamp(x, baseY, night) {
  return (v) => {
    const on = v ? !night : night;
    return `${on ? `<circle cx="${x}" cy="${baseY - 92}" r="30" fill="rgba(255,209,102,.4)"/>` : ''}
      <rect x="${x - 3}" y="${baseY - 84}" width="6" height="84" fill="#264653"/>
      <path d="M${x - 13} ${baseY - 84} L${x} ${baseY - 108} L${x + 13} ${baseY - 84} Z" fill="#264653"/>
      <circle cx="${x}" cy="${baseY - 88}" r="10" fill="${on ? '#ffd166' : '#ced4da'}" stroke="#264653" stroke-width="2.5"/>
      <rect x="${x - 10}" y="${baseY - 4}" width="20" height="6" rx="3" fill="#264653"/>`;
  };
}

function boat(x, y, s, i) {
  const sail = SAILS[i % SAILS.length];
  const kind = i % 2;
  return (v) => {
    const sailC = v && kind === 0 ? alt(SAILS, i) : sail;
    const flag = v && kind === 1 ? '' :
      `<path d="M${x} ${y - 118 * s} l${26 * s} ${7 * s} l${-26 * s} ${8 * s} Z" fill="#ef476f"/>`;
    return `<g>
      <ellipse cx="${x}" cy="${y + 26 * s}" rx="${74 * s}" ry="${9 * s}" fill="rgba(255,255,255,.35)"/>
      <line x1="${x}" y1="${y - 118 * s}" x2="${x}" y2="${y + 6 * s}" stroke="#7f5539" stroke-width="${5 * s}"/>
      <path d="M${x + 4 * s} ${y - 112 * s} L${x + 4 * s} ${y - 8 * s} L${x + 56 * s} ${y - 8 * s} Z" fill="${sailC}" stroke="rgba(0,0,0,.15)" stroke-width="2"/>
      <path d="M${x - 4 * s} ${y - 100 * s} L${x - 4 * s} ${y - 8 * s} L${x - 44 * s} ${y - 8 * s} Z" fill="#fff7e6" stroke="rgba(0,0,0,.15)" stroke-width="2"/>${flag}
      <path d="M${x - 66 * s} ${y} L${x + 66 * s} ${y} L${x + 46 * s} ${y + 26 * s} L${x - 46 * s} ${y + 26 * s} Z" fill="${i % 2 ? '#e76f51' : '#457b9d'}" stroke="rgba(0,0,0,.18)" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="${x - 30 * s}" cy="${y + 12 * s}" r="${6 * s}" fill="#fff7e6"/><circle cx="${x}" cy="${y + 13 * s}" r="${6 * s}" fill="#fff7e6"/><circle cx="${x + 30 * s}" cy="${y + 12 * s}" r="${6 * s}" fill="#fff7e6"/></g>`;
  };
}

function cat(x, y) {
  return (v) => {
    if (v === 2) return '';
    const fur = v ? '#f4a261' : '#3d405b';
    return `<g>
      <path d="M${x + 20} ${y - 6} Q${x + 44} ${y - 26} ${x + 38} ${y - 48}" stroke="${fur}" stroke-width="8" fill="none" stroke-linecap="round"/>
      <ellipse cx="${x}" cy="${y - 14}" rx="24" ry="17" fill="${fur}"/>
      <circle cx="${x - 20}" cy="${y - 34}" r="15" fill="${fur}"/>
      <path d="M${x - 32} ${y - 44} l4 -13 l9 9 Z M${x - 16} ${y - 47} l7 -11 l6 11 Z" fill="${fur}"/>
      <circle cx="${x - 25}" cy="${y - 35}" r="2.6" fill="#ffd166"/><circle cx="${x - 14}" cy="${y - 35}" r="2.6" fill="#ffd166"/>
      <path d="M${x - 22} ${y - 27} q3 3 6 0" stroke="#ffd166" stroke-width="2" fill="none" stroke-linecap="round"/>
      <rect x="${x - 16}" y="${y - 4}" width="9" height="8" rx="4" fill="${fur}"/><rect x="${x + 8}" y="${y - 4}" width="9" height="8" rx="4" fill="${fur}"/></g>`;
  };
}

function balloons(x, y) {
  return (v) => {
    const cols = v ? ['#06d6a0', '#118ab2', '#ffd166'] : ['#ef476f', '#ffd166', '#118ab2'];
    const list = v === 2 ? cols.slice(0, 2) : cols;
    return list.map((c, i) => {
      const bx = x + (i - 1) * 30, by = y + (i % 2) * 16;
      return `<path d="M${bx} ${by + 26} Q${x} ${y + 66} ${x} ${y + 96}" stroke="rgba(38,70,83,.6)" stroke-width="2" fill="none"/>
        <ellipse cx="${bx}" cy="${by}" rx="21" ry="26" fill="${c}"/>
        <ellipse cx="${bx - 7}" cy="${by - 9}" rx="6" ry="10" fill="rgba(255,255,255,.55)"/>
        <path d="M${bx - 4} ${by + 26} h8 l-4 7 Z" fill="${c}"/>`;
    }).join('');
  };
}

function signPost(x, y) {
  return (v) => `
    <rect x="${x - 4}" y="${y - 66}" width="8" height="66" fill="#7f5539"/>
    <rect x="${x - 40}" y="${y - 104}" width="80" height="44" rx="9" fill="${v ? '#2a9d8f' : '#e76f51'}" stroke="#fff7e6" stroke-width="3"/>
    ${v
      ? `<path d="M${x} ${y - 96} l5 11 l12 1 l-9 8 l3 12 l-11 -7 l-11 7 l3 -12 l-9 -8 l12 -1 Z" fill="#ffd166"/>`
      : `<path d="M${x - 22} ${y - 82} Q${x} ${y - 98} ${x + 18} ${y - 82} Q${x} ${y - 66} ${x - 22} ${y - 82} Z" fill="#fff7e6"/>
         <path d="M${x + 18} ${y - 82} l14 -11 v22 Z" fill="#fff7e6"/><circle cx="${x - 12}" cy="${y - 85}" r="3" fill="#264653"/>`}`;
}

function flowerRow(x, y, n) {
  return (v) => Array.from({ length: n }, (_, i) => {
    const fx = x + i * 26;
    const c = v ? ['#ffd166', '#ef476f', '#9d4edd'][i % 3] : ['#ef476f', '#ffd166', '#ffffff'][i % 3];
    const petals = Array.from({ length: 5 }, (_, p) => {
      const a = (p * Math.PI * 2) / 5;
      return `<circle cx="${fx + Math.cos(a) * 7}" cy="${y - 16 + Math.sin(a) * 7}" r="6" fill="${c}"/>`;
    }).join('');
    return `<line x1="${fx}" y1="${y}" x2="${fx}" y2="${y - 12}" stroke="#2d6a4f" stroke-width="3"/>${petals}<circle cx="${fx}" cy="${y - 16}" r="4.5" fill="#fb8500"/>`;
  }).join('');
}

function kite(x, y) {
  return (v) => {
    if (v === 2) return '';
    const c1 = v ? '#06d6a0' : '#ef476f';
    return `<path d="M${x} ${y + 34} Q${x - 30} ${y + 90} ${x - 64} ${y + 128}" stroke="rgba(38,70,83,.55)" stroke-width="2" fill="none" stroke-dasharray="5 5"/>
      <path d="M${x} ${y - 40} L${x + 30} ${y} L${x} ${y + 40} L${x - 30} ${y} Z" fill="${c1}"/>
      <path d="M${x} ${y - 40} L${x + 30} ${y} L${x} ${y} Z" fill="#ffd166"/>
      <path d="M${x} ${y} L${x - 30} ${y} L${x} ${y + 40} Z" fill="#118ab2"/>
      <path d="M${x - 12} ${y + 62} l16 6 l-12 10 Z M${x - 34} ${y + 96} l16 6 l-12 10 Z" fill="#ffd166"/>`;
  };
}

function clockTower(x, baseY) {
  return (v) => {
    const hourA = v ? -0.6 : 2.4, minA = v ? 2.8 : 0.4;
    const hand = (a, len, w) => `<line x1="${x}" y1="${baseY - 150}" x2="${x + Math.sin(a) * len}" y2="${baseY - 150 - Math.cos(a) * len}" stroke="#264653" stroke-width="${w}" stroke-linecap="round"/>`;
    return `<rect x="${x - 24}" y="${baseY - 168}" width="48" height="168" rx="6" fill="#f4f1de" stroke="rgba(0,0,0,.15)" stroke-width="2"/>
      <path d="M${x - 32} ${baseY - 168} L${x} ${baseY - 206} L${x + 32} ${baseY - 168} Z" fill="#6d597a"/>
      <circle cx="${x}" cy="${baseY - 150}" r="21" fill="#fffdf7" stroke="#264653" stroke-width="3.5"/>
      ${hand(hourA, 11, 4.5)}${hand(minA, 16, 3)}<circle cx="${x}" cy="${baseY - 150}" r="3.5" fill="#e63946"/>
      <rect x="${x - 10}" y="${baseY - 52}" width="20" height="52" rx="10" fill="#6d597a"/>`;
  };
}

// ---- scene assembly ----

function background(p, rng, uid) {
  const stars = p.night
    ? Array.from({ length: 70 }, () => {
        const sx = Math.round(rng() * VIEW_W), sy = Math.round(rng() * 300);
        return `<circle cx="${sx}" cy="${sy}" r="${(rng() * 1.8 + 0.8).toFixed(1)}" fill="#fff" opacity="${(0.35 + rng() * 0.6).toFixed(2)}"/>`;
      }).join('')
    : '';
  const waves = Array.from({ length: 26 }, (_, i) => {
    const wx = 20 + rng() * 740, wy = 492 + rng() * 96;
    return `<path d="M${wx} ${wy} q14 -8 28 0 q14 8 28 0" stroke="rgba(255,255,255,.5)" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  }).join('');
  const bunting = p.bunting
    ? [0, 1].map((row) => {
        const y0 = 252 + row * 6, sag = 44;
        const flags = Array.from({ length: 13 }, (_, i) => {
          const t = i / 12, fx = 60 + t * 680;
          const fy = y0 + Math.sin(t * Math.PI) * sag;
          const c = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#f78c6b'][(i + row * 2) % 5];
          return `<path d="M${fx - 13} ${fy} h26 l-13 24 Z" fill="${c}"/>`;
        }).join('');
        return `<path d="M60 ${y0} Q400 ${y0 + sag * 2} 740 ${y0}" stroke="rgba(38,70,83,.65)" stroke-width="2.5" fill="none"/>${flags}`;
      }).join('')
    : '';
  return `
  <defs>
    <linearGradient id="sky-${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${p.sky[0]}"/><stop offset="1" stop-color="${p.sky[1]}"/>
    </linearGradient>
    <linearGradient id="sea-${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${p.sea[0]}"/><stop offset="1" stop-color="${p.sea[1]}"/>
    </linearGradient>
  </defs>
  <rect width="${VIEW_W}" height="${VIEW_H}" fill="url(#sky-${uid})"/>${stars}
  <path d="M0 372 Q140 292 300 344 T620 330 T800 356 V440 H0 Z" fill="${p.hill}" opacity=".55"/>
  <path d="M0 404 Q200 336 420 384 T800 392 V452 H0 Z" fill="${p.hill}"/>
  <rect y="430" width="${VIEW_W}" height="52" fill="#e9cba7"/>
  <rect y="430" width="${VIEW_W}" height="8" fill="#d9b382"/>
  ${Array.from({ length: 16 }, (_, i) => `<line x1="${i * 52 + 8}" y1="440" x2="${i * 52 + 8}" y2="480" stroke="rgba(127,85,57,.35)" stroke-width="3"/>`).join('')}
  <rect y="482" width="${VIEW_W}" height="118" fill="url(#sea-${uid})"/>
  <rect y="482" width="${VIEW_W}" height="6" fill="rgba(255,255,255,.65)"/>${waves}${bunting}`;
}

/**
 * Build one level: returns { level, elements, diffs } where diffs is the list
 * of element ids that mutate in the twin picture, each with click target
 * { id, x, y, r, label } in viewBox coordinates.
 */
export function buildLevel(index) {
  const level = LEVELS[index];
  const rng = mulberry32(level.seed);
  const jit = (n) => Math.round((rng() - 0.5) * n);
  const flip = index % 2 === 1; // lighthouse swaps sides on odd levels
  const els = [];
  const add = (id, label, x, y, r, draw) => els.push({ id, label, x, y, r, draw });

  add('sun', level.night ? 'the moon' : 'the sun', flip ? 672 : 118, 96, 58, sunMoon(flip ? 672 : 118, 96, level.sun, level.night));
  add('cloud-a', 'a cloud', 300 + jit(30), 84, 56, cloud(300, 84, 1, level.night));
  add('cloud-b', 'a cloud', 520 + jit(30), 130, 48, cloud(520, 130, 0.8, level.night));
  add('cloud-c', 'a cloud', flip ? 150 : 640, 176, 44, cloud(flip ? 150 : 640, 176, 0.7, level.night));
  add('birds', 'the birds', 392, 168, 62, birds(356, 168));
  add('kite', 'the kite', flip ? 250 : 566, 226, 52, kite(flip ? 250 : 566, 226));
  add('lighthouse', 'the lighthouse', flip ? 66 : 734, 318, 62, lighthouse(flip ? 66 : 734, 438, level.night));
  add('clock', 'the clock tower', flip ? 716 : 92, 282, 48, clockTower(flip ? 716 : 92, 438));

  const houseX = [150, 300, 452, 596];
  houseX.forEach((hx, i) => {
    const w = 104 + (i % 2) * 14, h = 108 + ((i * 37 + index * 13) % 40);
    add(`house-${i}`, 'a house', hx + w / 2, 438 - h / 2 - 16, 66, house(hx, 438, w, h, i + index, level.night));
  });
  [238, 408, 566].forEach((tx, i) =>
    add(`tree-${i}`, 'a tree', tx, 356, 58, tree(tx, 440, 0.92, i + index)));
  [196, 402, 612].forEach((lx, i) =>
    add(`lamp-${i}`, 'a harbor lamp', lx, 362, 44, lamp(lx, 452, level.night)));

  add('sign', 'the harbor sign', 96, 386, 52, signPost(96, 478));
  add('flowers', 'the flower row', 640, 462, 66, flowerRow(572, 478, 6));
  add('balloons', 'the balloons', 700, 330, 56, balloons(700, 318));
  add('cat', 'the harbor cat', 318, 452, 46, cat(318, 478));
  add('boat-a', 'a sailboat', 212, 516, 72, boat(212, 528, 1, index));
  add('boat-b', 'a sailboat', 566, 540, 64, boat(566, 550, 0.82, index + 1));

  // Choose this level's differences: shuffled, but kept spread out so no two
  // targets sit on top of each other.
  const pool = [...els];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const diffs = [];
  for (const el of pool) {
    if (diffs.length >= level.diffs) break;
    if (diffs.some((d) => Math.hypot(d.x - el.x, d.y - el.y) < 108)) continue;
    diffs.push(el);
  }
  for (const el of pool) { // top up if the spread rule was too strict
    if (diffs.length >= level.diffs) break;
    if (!diffs.includes(el)) diffs.push(el);
  }
  return { level, elements: els, diffs };
}

/** Render one twin picture as an SVG string. mutatedIds draw variant 1. */
export function renderScene(built, mutatedIds, uid) {
  const rng = mulberry32(built.level.seed * 7 + 3); // same backdrop for both twins
  const body = built.elements
    .map((el) => el.draw(mutatedIds.has(el.id) ? 1 : 0))
    .join('');
  return `<svg viewBox="0 0 ${VIEW_W} ${VIEW_H}" role="img" aria-label="Harbor scene: ${built.level.name}" preserveAspectRatio="xMidYMid meet">${background(built.level, rng, uid)}${body}</svg>`;
}
