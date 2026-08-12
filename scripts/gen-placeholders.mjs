/**
 * Generates abstract SVG placeholders for the work rail — one per project,
 * each evoking what the project actually is, in the site palette.
 * Replace with real screenshots when they exist.
 *
 *   node scripts/gen-placeholders.mjs
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const OUT = join(process.cwd(), 'public', 'img');
mkdirSync(OUT, { recursive: true });

const W = 800;
const H = 500;

const C = {
  bg0: '#12171b',
  bg1: '#1a2126',
  bg2: '#222b31',
  line: '#2b353d',
  accent: '#26c9c0',
  accent2: '#4f7cff',
  warm: '#ff9a2e',
  ink: 'rgba(231,237,242,0.72)',
  faint: 'rgba(231,237,242,0.16)',
};

const shell = (inner, glow = C.accent) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0.6" y2="1">
      <stop offset="0" stop-color="${C.bg1}"/><stop offset="1" stop-color="${C.bg0}"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.18" cy="0.05" r="0.9">
      <stop offset="0" stop-color="${glow}" stop-opacity="0.22"/>
      <stop offset="1" stop-color="${glow}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  ${inner}
</svg>`;

/** Window chrome with three dots — reads as "an application". */
const chrome = (label) => `
  <rect x="0" y="0" width="${W}" height="42" fill="${C.bg2}"/>
  <line x1="0" y1="42" x2="${W}" y2="42" stroke="${C.line}"/>
  <circle cx="26" cy="21" r="5" fill="#3a464f"/>
  <circle cx="44" cy="21" r="5" fill="#3a464f"/>
  <circle cx="62" cy="21" r="5" fill="#3a464f"/>
  <text x="90" y="26" font-family="monospace" font-size="13" fill="${C.faint}">${label}</text>`;

const bar = (x, y, w, h, fill, r = 4) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;

// ── 01 StudyLoop — document pane + grounded answer with citations ──
const studyloop = shell(
  `${chrome('studyloop — course/lecture-04.pdf')}
  <rect x="28" y="70" width="300" height="400" rx="8" fill="${C.bg2}" stroke="${C.line}"/>
  ${Array.from({ length: 13 }, (_, i) =>
    bar(48, 96 + i * 26, i % 4 === 3 ? 150 : 260, 8, C.faint, 3),
  ).join('')}
  ${bar(48, 96 + 5 * 26, 260, 8, C.accent, 3)}
  ${bar(48, 96 + 6 * 26, 190, 8, C.accent, 3)}

  <rect x="356" y="70" width="416" height="120" rx="10" fill="${C.bg2}" stroke="${C.line}"/>
  ${bar(378, 94, 90, 9, C.faint, 4)}
  ${bar(378, 116, 330, 8, C.ink, 3)}
  ${bar(378, 136, 290, 8, C.ink, 3)}
  ${bar(378, 156, 210, 8, C.ink, 3)}

  <rect x="356" y="206" width="416" height="150" rx="10" fill="${C.bg2}" stroke="${C.accent}" stroke-opacity="0.45"/>
  ${bar(378, 230, 340, 8, C.ink, 3)}
  ${bar(378, 250, 360, 8, C.ink, 3)}
  ${bar(378, 270, 250, 8, C.ink, 3)}
  <rect x="378" y="296" width="46" height="22" rx="11" fill="${C.accent}" fill-opacity="0.18" stroke="${C.accent}" stroke-opacity="0.6"/>
  <text x="401" y="311" font-family="monospace" font-size="11" fill="${C.accent}" text-anchor="middle">p.12</text>
  <rect x="432" y="296" width="46" height="22" rx="11" fill="${C.accent}" fill-opacity="0.18" stroke="${C.accent}" stroke-opacity="0.6"/>
  <text x="455" y="311" font-family="monospace" font-size="11" fill="${C.accent}" text-anchor="middle">p.31</text>

  <rect x="356" y="372" width="416" height="98" rx="10" fill="${C.bg2}" stroke="${C.line}"/>
  <text x="378" y="404" font-family="monospace" font-size="12" fill="${C.faint}">vector top-20 ∪ fts top-20 → rrf → 6</text>
  ${bar(378, 420, 372, 6, C.line, 3)}
  ${bar(378, 420, 240, 6, C.accent, 3)}
  <text x="378" y="452" font-family="monospace" font-size="11" fill="${C.accent}">READY</text>`,
);

// ── 02 CodeChamp — battle standings ──
const codechamp = shell(
  `${chrome('codechamp — battle #1284')}
  <rect x="28" y="70" width="744" height="52" rx="8" fill="${C.bg2}" stroke="${C.line}"/>
  <text x="52" y="102" font-family="monospace" font-size="15" fill="${C.accent}">dragoonSlayer</text>
  <text x="392" y="102" font-family="monospace" font-size="14" fill="${C.faint}" text-anchor="middle">vs</text>
  <text x="748" y="102" font-family="monospace" font-size="15" fill="${C.accent2}" text-anchor="end">challenger</text>
  ${Array.from({ length: 6 }, (_, i) => {
    const y = 142 + i * 54;
    const ok = i < 4;
    return `<rect x="28" y="${y}" width="744" height="44" rx="8" fill="${C.bg2}" stroke="${C.line}"/>
      <text x="52" y="${y + 28}" font-family="monospace" font-size="13" fill="${C.faint}">${String.fromCharCode(65 + i)}</text>
      ${bar(80, y + 17, 300 - i * 22, 8, C.faint, 3)}
      <rect x="620" y="${y + 12}" width="60" height="20" rx="10" fill="${ok ? C.accent : C.line}" fill-opacity="${ok ? 0.18 : 0.5}"/>
      <text x="650" y="${y + 26}" font-family="monospace" font-size="11" fill="${ok ? C.accent : C.faint}" text-anchor="middle">${ok ? 'AC' : '—'}</text>
      <text x="748" y="${y + 27}" font-family="monospace" font-size="12" fill="${C.faint}" text-anchor="end">${ok ? `${(i + 1) * 7}:0${i}` : ''}</text>`;
  }).join('')}`,
);

// ── 03 MowCraft — isometric voxel field ──
const voxels = () => {
  const out = [];
  const tw = 46;
  const th = 26;
  const ox = 400;
  const oy = 170;
  const heights = [
    [3, 3, 4, 4, 3, 2],
    [3, 4, 5, 4, 3, 2],
    [2, 4, 5, 5, 4, 3],
    [2, 3, 4, 4, 3, 3],
    [1, 2, 3, 3, 3, 2],
    [1, 2, 2, 2, 2, 1],
  ];
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 6; c++) {
      const h = heights[r][c];
      const x = ox + (c - r) * (tw / 2);
      const y = oy + (c + r) * (th / 2) - h * 12;
      const top = r === 0 || c === 0 ? C.accent : C.bg2;
      const op = 0.35 + h * 0.11;
      out.push(`<g opacity="${Math.min(op, 0.95)}">
        <polygon points="${x},${y} ${x + tw / 2},${y + th / 2} ${x},${y + th} ${x - tw / 2},${y + th / 2}" fill="${top}" fill-opacity="0.9"/>
        <polygon points="${x - tw / 2},${y + th / 2} ${x},${y + th} ${x},${y + th + 24} ${x - tw / 2},${y + th / 2 + 24}" fill="#0e1418"/>
        <polygon points="${x + tw / 2},${y + th / 2} ${x},${y + th} ${x},${y + th + 24} ${x + tw / 2},${y + th / 2 + 24}" fill="#161e23"/>
      </g>`);
    }
  }
  return out.join('');
};

const mowcraft = shell(
  `${chrome('mowcraft — chunk (0,0) · opengl')}
  ${voxels()}
  <rect x="28" y="418" width="336" height="52" rx="8" fill="${C.bg2}" stroke="${C.line}"/>
  ${Array.from({ length: 8 }, (_, i) =>
    `<rect x="${42 + i * 40}" y="432" width="30" height="24" rx="4" fill="${i === 2 ? C.accent : '#0e1418'}" fill-opacity="${i === 2 ? 0.35 : 1}" stroke="${C.line}"/>`,
  ).join('')}
  <text x="748" y="452" font-family="monospace" font-size="12" fill="${C.faint}" text-anchor="end">60 fps</text>`,
  C.accent2,
);

// ── 04 GymRunner — phone frame with a session chart ──
const gymrunner = shell(
  `${chrome('gym_runner — flutter')}
  <rect x="300" y="76" width="200" height="392" rx="26" fill="${C.bg2}" stroke="${C.line}" stroke-width="2"/>
  <rect x="368" y="88" width="64" height="8" rx="4" fill="${C.line}"/>
  ${bar(322, 122, 100, 10, C.faint, 4)}
  ${bar(322, 142, 60, 8, C.line, 3)}
  <rect x="322" y="170" width="156" height="120" rx="10" fill="#0e1418" stroke="${C.line}"/>
  ${Array.from({ length: 7 }, (_, i) => {
    const h = [30, 52, 40, 74, 60, 88, 46][i];
    return bar(336 + i * 20, 278 - h, 12, h, i === 5 ? C.accent : C.line, 3);
  }).join('')}
  ${Array.from(
    { length: 3 },
    (_, i) =>
      `<rect x="322" y="${306 + i * 44}" width="156" height="34" rx="8" fill="#0e1418" stroke="${C.line}"/>
     ${bar(334, 318 + i * 44, 70, 8, C.faint, 3)}
     <circle cx="462" cy="${323 + i * 44}" r="7" fill="${i === 0 ? C.accent : C.line}" fill-opacity="${i === 0 ? 0.9 : 1}"/>`,
  ).join('')}`,
  C.accent2,
);

// ── 05 CGum — chat thread ──
const cgum = shell(
  `${chrome('cgum — mentor chat')}
  ${[
    { x: 28, w: 300, y: 76, h: 66, me: false },
    { x: 380, w: 392, y: 158, h: 84, me: true },
    { x: 28, w: 340, y: 258, h: 66, me: false },
    { x: 452, w: 320, y: 340, h: 60, me: true },
  ]
    .map(
      (b) => `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="14" fill="${b.me ? C.accent : C.bg2}" fill-opacity="${b.me ? 0.14 : 1}" stroke="${b.me ? C.accent : C.line}" stroke-opacity="${b.me ? 0.5 : 1}"/>
       ${bar(b.x + 18, b.y + 20, b.w - 70, 8, b.me ? C.accent : C.faint, 3)}
       ${bar(b.x + 18, b.y + 38, b.w - 130, 8, b.me ? C.accent : C.faint, 3)}`,
    )
    .join('')}
  <rect x="28" y="418" width="744" height="52" rx="26" fill="${C.bg2}" stroke="${C.line}"/>
  <circle cx="60" cy="444" r="4" fill="${C.accent}"/>
  <circle cx="76" cy="444" r="4" fill="${C.accent}" fill-opacity="0.6"/>
  <circle cx="92" cy="444" r="4" fill="${C.accent}" fill-opacity="0.3"/>`,
);

// ── 06 CF Navigator — problem list with rating chips ──
const cfRatingColor = (r) =>
  r < 1200 ? '#918f8e' : r < 1400 ? '#4dae60' : r < 1600 ? C.accent : r < 1900 ? C.accent2 : '#b05be0';

const cfhelper = shell(
  `${chrome('cf problem navigator — javafx')}
  <rect x="28" y="70" width="744" height="42" rx="8" fill="${C.bg2}" stroke="${C.line}"/>
  <text x="52" y="97" font-family="monospace" font-size="13" fill="${C.faint}">rating 1400 – 1700</text>
  ${Array.from({ length: 7 }, (_, i) => {
    const y = 128 + i * 48;
    const r = [1400, 1500, 1600, 1300, 1700, 1900, 1200][i];
    const col = cfRatingColor(r);
    return `<rect x="28" y="${y}" width="744" height="38" rx="8" fill="${C.bg2}" stroke="${C.line}"/>
      <text x="52" y="${y + 25}" font-family="monospace" font-size="12" fill="${C.faint}">${1800 + i * 3}${String.fromCharCode(65 + (i % 5))}</text>
      ${bar(110, y + 15, 280 - i * 18, 8, C.faint, 3)}
      <rect x="640" y="${y + 9}" width="58" height="20" rx="10" fill="${col}" fill-opacity="0.16" stroke="${col}" stroke-opacity="0.55"/>
      <text x="669" y="${y + 23}" font-family="monospace" font-size="11" fill="${col}" text-anchor="middle">${r}</text>
      <circle cx="740" cy="${y + 19}" r="6" fill="${i % 3 === 0 ? C.accent : C.line}" fill-opacity="${i % 3 === 0 ? 0.9 : 1}"/>`;
  }).join('')}`,
);

const files = {
  'work-01.svg': studyloop,
  'work-02.svg': codechamp,
  'work-03.svg': mowcraft,
  'work-04.svg': gymrunner,
  'work-05.svg': cgum,
  'work-06.svg': cfhelper,
};

for (const [name, svg] of Object.entries(files)) {
  writeFileSync(join(OUT, name), svg, 'utf8');
  console.log('wrote public/img/' + name);
}
