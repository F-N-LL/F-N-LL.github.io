// Renders every specimen plate in the cabinet: photos and SVG compositions,
// ordered-dithered (Bayer 8×8) into six pigments from the Mediterranean coast.
// Usage: node scripts/dither.mjs   (reads art/, writes public/img/)
import sharp from 'sharp';

// Same values as src/data/pigments.ts: slate, pine, terracotta, lemon, whitewash, sea.
const PIGMENTS = {
  charcoal: [38, 46, 58],
  olive: [96, 138, 82],
  red: [210, 96, 70],
  ochre: [236, 182, 86],
  cream: [248, 240, 222],
  aegean: [62, 154, 178],
};
const ALL = Object.keys(PIGMENTS);

const B8 = [
  [0, 32, 8, 40, 2, 34, 10, 42], [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38], [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41], [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37], [63, 31, 55, 23, 61, 29, 53, 21],
].map((r) => r.map((v) => (v + 0.5) / 64 - 0.5));

const W = 160;
const H = 200;
const c = (k) => `rgb(${PIGMENTS[k].join(',')})`;
const svg = (body) =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}</svg>`);
const grad = (id, a, b, x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${c(a)}"/><stop offset="1" stop-color="${c(b)}"/></linearGradient>`;
const mono = (x, y, text, fill, size = 10) =>
  `<text x="${x}" y="${y}" font-family="Noto Sans Mono, monospace" font-size="${size}" font-weight="700" fill="${c(fill)}">${text}</text>`;

// ── Compositions ──
const compositions = {
  'trackpad-curve': `
    <defs>${grad('g', 'cream', 'ochre')}</defs>
    <rect width="160" height="200" fill="url(#g)"/>
    <path d="M22 30 V172 H146" stroke="${c('charcoal')}" stroke-width="1.5" fill="none"/>
    ${[50, 78, 106, 134].map((x) => `<path d="M${x} 170 V174" stroke="${c('charcoal')}" stroke-width="1.5"/>`).join('')}
    <path d="M22 168 C70 166 92 150 108 110 S132 44 146 34" stroke="${c('charcoal')}" stroke-width="3.5" fill="none"/>
    <circle cx="108" cy="110" r="5" fill="${c('red')}"/>`,

  // An e-ink reader: a scanned page on the left, the same words reflowed larger.
  ligero: `
    <defs>${grad('g', 'olive', 'charcoal')}</defs>
    <rect width="160" height="200" fill="url(#g)"/>
    <rect x="30" y="20" width="100" height="160" rx="6" fill="${c('charcoal')}" stroke="${c('cream')}" stroke-width="1.5"/>
    <rect x="38" y="30" width="84" height="132" fill="${c('cream')}"/>
    ${[38, 44, 50, 56, 62].map((y, i) => `<rect x="44" y="${y}" width="${72 - (i % 2) * 10}" height="2" fill="${c('charcoal')}" opacity=".55"/>`).join('')}
    <path d="M44 72 H116" stroke="${c('red')}" stroke-width="1" stroke-dasharray="2 2"/>
    ${[82, 96, 110, 124, 138].map((y, i) => `<rect x="44" y="${y}" width="${[70, 62, 72, 48, 30][i]}" height="7" fill="${c('charcoal')}"/>`).join('')}
    <circle cx="80" cy="171" r="3" fill="${c('cream')}"/>`,

  // An iPhone 4S gone quiet: black screen, a big clock, a list of words.
  new_dumb_iPhone: `
    <defs>${grad('g', 'aegean', 'cream')}</defs>
    <rect width="160" height="200" fill="url(#g)"/>
    <rect x="42" y="18" width="76" height="164" rx="12" fill="${c('cream')}" stroke="${c('charcoal')}" stroke-width="2"/>
    <rect x="48" y="40" width="64" height="112" fill="${c('charcoal')}"/>
    <path d="M70 29 H90" stroke="${c('charcoal')}" stroke-width="2"/>
    <circle cx="80" cy="166" r="7" fill="none" stroke="${c('charcoal')}" stroke-width="1.5"/>
    ${mono(55, 68, '9:41', 'cream', 20)}
    ${['Phone', 'Messages', 'Camera', 'Music'].map((w, i) => mono(56, 92 + i * 13, w, i ? 'aegean' : 'ochre', 8)).join('')}`,

  // A bell tower at dusk, and the cross that fills in the menu bar.
  campanile: `
    <defs>${grad('g', 'ochre', 'red')}</defs>
    <rect width="160" height="200" fill="url(#g)"/>
    <rect width="160" height="16" fill="${c('cream')}"/>
    <path d="M136 4 V13 M132.5 7.5 H139.5" stroke="${c('red')}" stroke-width="2"/>
    ${[110, 120].map((x) => `<rect x="${x}" y="6" width="6" height="4" fill="${c('charcoal')}" opacity=".5"/>`).join('')}
    <path d="M58 200 V84 L80 50 L102 84 V200 Z" fill="${c('charcoal')}"/>
    <rect x="68" y="92" width="24" height="34" fill="${c('cream')}"/>
    <path d="M80 98 C72 98 72 112 70 118 H90 C88 112 88 98 80 98 Z" fill="${c('ochre')}"/>
    <circle cx="80" cy="121" r="2.5" fill="${c('ochre')}"/>
    <path d="M80 50 V38 M75 43 H85" stroke="${c('charcoal')}" stroke-width="2.5"/>
    ${[146, 166].map((y) => `<rect x="76" y="${y}" width="8" height="12" fill="${c('olive')}"/>`).join('')}`,

  // A dish on a roof aimed at a passing satellite, and a sensor node below.
  'amon-din': `
    <defs>${grad('g', 'charcoal', 'aegean')}</defs>
    <rect width="160" height="200" fill="url(#g)"/>
    ${[[20, 24], [52, 14], [140, 30], [100, 20], [30, 70], [146, 84]].map(([x, y]) => `<rect x="${x}" y="${y}" width="2" height="2" fill="${c('cream')}"/>`).join('')}
    <path d="M14 96 Q80 18 150 70" stroke="${c('cream')}" stroke-width="1" stroke-dasharray="3 3" fill="none"/>
    <rect x="112" y="40" width="14" height="10" fill="${c('ochre')}"/>
    <path d="M100 45 H112 M126 45 H138" stroke="${c('ochre')}" stroke-width="3"/>
    <path d="M44 132 A30 30 0 0 0 92 100 Z" fill="${c('cream')}"/>
    <path d="M68 116 L112 52" stroke="${c('red')}" stroke-width="1.5" stroke-dasharray="2 3"/>
    <path d="M66 118 V150" stroke="${c('cream')}" stroke-width="4"/>
    <rect x="20" y="150" width="120" height="50" fill="${c('charcoal')}"/>
    <rect x="98" y="164" width="26" height="18" fill="${c('olive')}"/>
    <circle cx="104" cy="170" r="2" fill="${c('red')}"/>
    <path d="M118 164 V156" stroke="${c('olive')}" stroke-width="2"/>`,

  // The prime-counting staircase, and the critical line where the zeros sit.
  'riemann-paso-a-paso': `
    <defs>${grad('g', 'cream', 'ochre')}</defs>
    <rect width="160" height="200" fill="url(#g)"/>
    <path d="M18 176 H146 M18 176 V24" stroke="${c('charcoal')}" stroke-width="1.5" fill="none"/>
    <path d="M18 176 H30 V164 H40 V152 H58 V140 H66 V128 H86 V116 H96 V104 H118 V92 H128 V80 H146" stroke="${c('charcoal')}" stroke-width="3" fill="none"/>
    <path d="M18 174 C60 150 100 106 146 76" stroke="${c('red')}" stroke-width="2" fill="none"/>
    <path d="M118 24 V60" stroke="${c('aegean')}" stroke-width="1.5" stroke-dasharray="3 2"/>
    ${[30, 40, 47, 54].map((y) => `<circle cx="118" cy="${y}" r="2.5" fill="${c('aegean')}"/>`).join('')}
    ${mono(98, 48, '½', 'charcoal', 12)}`,

  // A narrow dark player: cover, title, progress and play, and the speaker it sends to.
  spiiik: `
    <defs>${grad('g', 'red', 'ochre')}</defs>
    <rect width="160" height="200" fill="url(#g)"/>
    <rect x="22" y="22" width="80" height="156" rx="5" fill="${c('charcoal')}" stroke="${c('cream')}" stroke-width="1.5"/>
    <rect x="32" y="32" width="60" height="60" fill="${c('aegean')}"/>
    <circle cx="62" cy="62" r="16" fill="${c('cream')}"/>
    <circle cx="62" cy="62" r="4" fill="${c('aegean')}"/>
    <rect x="32" y="102" width="52" height="3" fill="${c('cream')}"/>
    <rect x="32" y="110" width="34" height="2" fill="${c('cream')}" opacity=".6"/>
    <rect x="32" y="124" width="60" height="2" fill="${c('cream')}" opacity=".4"/>
    <rect x="32" y="123" width="36" height="4" fill="${c('red')}"/>
    <path d="M56 140 L70 148 L56 156 Z" fill="${c('cream')}"/>
    <path d="M36 142 V154 M46 142 L38 148 L46 154 Z M88 142 V154 M78 142 L86 148 L78 154 Z" stroke="${c('cream')}" stroke-width="1.5" fill="${c('cream')}"/>
    <rect x="114" y="120" width="30" height="50" rx="6" fill="${c('charcoal')}"/>
    <circle cx="129" cy="152" r="9" fill="${c('olive')}"/>
    <circle cx="129" cy="132" r="3" fill="${c('olive')}"/>
    ${[10, 18, 26].map((r) => `<path d="M${129 - r} ${110 - r * 0.4} Q129 ${108 - r} ${129 + r} ${110 - r * 0.4}" stroke="${c('charcoal')}" stroke-width="1.5" fill="none"/>`).join('')}`,

  // A product card in a shop grid, and beside its price the tag with what it really adds.
  'precio-real': `
    <defs>${grad('g', 'aegean', 'cream')}</defs>
    <rect width="160" height="200" fill="url(#g)"/>
    <rect x="26" y="26" width="108" height="148" rx="4" fill="${c('cream')}" stroke="${c('charcoal')}" stroke-width="1.5"/>
    <rect x="34" y="34" width="92" height="72" fill="${c('olive')}"/>
    <circle cx="80" cy="70" r="20" fill="${c('ochre')}"/>
    ${[116, 124].map((y, i) => `<rect x="36" y="${y}" width="${[80, 56][i]}" height="3" fill="${c('charcoal')}" opacity=".5"/>`).join('')}
    ${mono(36, 146, '4,99 €', 'charcoal', 12)}
    <path d="M92 136 H130 V156 H92 L86 146 Z" fill="${c('red')}" stroke="${c('charcoal')}" stroke-width="1.5"/>
    <circle cx="92" cy="146" r="1.8" fill="${c('cream')}"/>
    ${mono(98, 150, '+6,42', 'cream', 9)}`,

  haskarm: `
    <defs><radialGradient id="g" cx=".7" cy=".25" r=".9"><stop offset="0" stop-color="${c('olive')}"/><stop offset="1" stop-color="${c('charcoal')}"/></radialGradient></defs>
    <rect width="160" height="200" fill="url(#g)"/>
    <circle cx="118" cy="52" r="20" stroke="${c('red')}" stroke-width="1.5" fill="none"/>
    <circle cx="118" cy="52" r="7" fill="${c('red')}"/>
    <path d="M118 22 V34 M118 70 V82 M88 52 H100 M136 52 H148" stroke="${c('red')}" stroke-width="1.5"/>
    <rect x="30" y="168" width="44" height="12" fill="${c('cream')}"/>
    <path d="M52 168 L70 112 L104 70" stroke="${c('cream')}" stroke-width="9" stroke-linecap="square" fill="none"/>
    <circle cx="70" cy="112" r="7" fill="${c('ochre')}"/>
    <circle cx="52" cy="166" r="6" fill="${c('ochre')}"/>`,

  dino_ML: `
    <defs>${grad('s', 'aegean', 'cream')}${grad('d', 'ochre', 'red')}</defs>
    <rect width="160" height="130" fill="url(#s)"/>
    <circle cx="104" cy="112" r="26" fill="${c('red')}"/>
    <rect y="128" width="160" height="72" fill="url(#d)"/>
    <path d="M0 128 H160" stroke="${c('charcoal')}" stroke-width="1.5"/>
    <g fill="${c('charcoal')}">
      <rect x="34" y="96" width="9" height="34"/><rect x="26" y="104" width="6" height="14"/><rect x="26" y="114" width="10" height="5"/>
      <rect x="45" y="100" width="6" height="12"/><rect x="41" y="108" width="10" height="5"/>
      <rect x="126" y="112" width="6" height="18"/><rect x="120" y="116" width="5" height="8"/>
    </g>
    ${[146, 158, 172, 188].map((y, i) => `<path d="M${10 + i * 14} ${y} H${40 + i * 22}" stroke="${c('charcoal')}" stroke-width="1.5" opacity=".6"/>`).join('')}`,

  HTTPServer_C: `
    <defs>${grad('g', 'charcoal', 'olive')}</defs>
    <rect width="160" height="200" fill="url(#g)"/>
    ${mono(14, 36, 'GET / HTTP/1.1', 'cream')}
    ${mono(14, 50, 'Host: localhost', 'aegean')}
    ${mono(14, 84, 'HTTP/1.1 200 OK', 'red')}
    ${mono(14, 98, 'Content-Type:', 'aegean')}
    ${mono(22, 112, 'text/html', 'aegean')}
    ${mono(14, 146, '&lt;h1&gt;hello&lt;/h1&gt;', 'cream')}
    <rect x="14" y="166" width="7" height="12" fill="${c('ochre')}"/>`,

  // A window, a question, an answer.
  'ui-ai': `
    <defs>${grad('g', 'aegean', 'cream')}</defs>
    <rect width="160" height="200" fill="url(#g)"/>
    <rect x="18" y="34" width="124" height="132" fill="${c('cream')}" stroke="${c('charcoal')}" stroke-width="2"/>
    <rect x="18" y="34" width="124" height="14" fill="${c('charcoal')}"/>
    <circle cx="27" cy="41" r="2.5" fill="${c('red')}"/><circle cx="35" cy="41" r="2.5" fill="${c('ochre')}"/>
    <rect x="62" y="60" width="70" height="18" fill="${c('ochre')}"/>
    <rect x="28" y="88" width="84" height="30" fill="${c('aegean')}"/>
    <rect x="28" y="146" width="104" height="10" fill="none" stroke="${c('charcoal')}" stroke-width="1.5"/>
    <path d="M100 120 l0 18 l5 -5 l4 8 l3 -1.5 l-4 -8 l7 0 z" fill="${c('charcoal')}"/>`,

  // An open notebook with a pencil across it: shared notes.
  notas: `
    <defs>${grad('g', 'ochre', 'red')}</defs>
    <rect width="160" height="200" fill="url(#g)"/>
    <rect x="34" y="32" width="96" height="136" fill="${c('charcoal')}"/>
    <rect x="40" y="28" width="92" height="134" fill="${c('cream')}" stroke="${c('charcoal')}" stroke-width="2"/>
    ${[44, 64, 84, 104, 124, 144].map((y) => `<circle cx="40" cy="${y}" r="3.5" fill="${c('charcoal')}"/>`).join('')}
    <rect x="54" y="44" width="50" height="6" fill="${c('charcoal')}"/>
    ${[64, 78, 92, 106].map((y, i) => `<rect x="54" y="${y}" width="${[66, 58, 64, 36][i]}" height="3" fill="${c('aegean')}"/>`).join('')}
    <path d="M86 146 L92 130 L128 94 L138 104 L102 140 Z" fill="${c('ochre')}" stroke="${c('charcoal')}" stroke-width="2"/>
    <path d="M86 146 L89 138 L94 143 Z" fill="${c('charcoal')}"/>`,

  // An hourglass: efficiency.
  eficiencia: `
    <defs>${grad('g', 'cream', 'ochre')}</defs>
    <rect width="160" height="200" fill="url(#g)"/>
    <rect x="44" y="30" width="72" height="8" fill="${c('charcoal')}"/>
    <rect x="44" y="162" width="72" height="8" fill="${c('charcoal')}"/>
    <path d="M52 38 H108 C108 72 86 90 82 100 C86 110 108 128 108 162 H52 C52 128 74 110 78 100 C74 90 52 72 52 38 Z" fill="${c('cream')}" stroke="${c('charcoal')}" stroke-width="2"/>
    <path d="M62 58 H98 C94 74 84 86 80 96 C76 86 66 74 62 58 Z" fill="${c('red')}"/>
    <path d="M79.5 100 V150" stroke="${c('red')}" stroke-width="1.5"/>
    <path d="M58 160 C64 140 96 140 102 160 Z" fill="${c('red')}"/>`,

  // Burying the twentieth century: a machine underground, a sprout above.
  'siglo-xx': `
    <defs>${grad('s', 'cream', 'aegean')}${grad('e', 'ochre', 'charcoal')}</defs>
    <rect width="160" height="92" fill="url(#s)"/>
    <rect y="92" width="160" height="108" fill="url(#e)"/>
    <path d="M80 92 V60" stroke="${c('olive')}" stroke-width="3"/>
    <path d="M80 72 C66 70 60 60 60 50 C72 50 80 58 80 72 Z M80 66 C92 64 100 54 100 44 C88 44 80 52 80 66 Z" fill="${c('olive')}"/>
    <rect x="50" y="124" width="60" height="46" fill="${c('charcoal')}" stroke="${c('cream')}" stroke-width="1.5"/>
    <rect x="58" y="131" width="44" height="28" fill="${c('olive')}"/>
    <path d="M80 92 C80 104 76 112 72 124" stroke="${c('cream')}" stroke-width="1" stroke-dasharray="2 3" fill="none"/>`,

  // Travel: sea, sun, a contrail.
  tui: `
    <defs>${grad('s', 'aegean', 'cream')}${grad('w', 'aegean', 'charcoal')}</defs>
    <rect width="160" height="126" fill="url(#s)"/>
    <circle cx="112" cy="126" r="22" fill="${c('ochre')}"/>
    <rect y="126" width="160" height="74" fill="url(#w)"/>
    ${[136, 146, 158, 172].map((y, i) => `<path d="M${96 - i * 6} ${y} H${128 + i * 6}" stroke="${c('ochre')}" stroke-width="2" opacity="${0.9 - i * 0.18}"/>`).join('')}
    <path d="M18 70 C50 56 84 48 118 44" stroke="${c('cream')}" stroke-width="2.5" fill="none"/>
    <path d="M118 40 l12 4 l-12 4 l2 -4 z M121 44 l-4 -7 l3 0 l6 7 z M121 44 l-4 7 l3 0 l6 -7 z" fill="${c('charcoal')}"/>
    <g transform="translate(10 6) scale(0.14)" fill="${c('red')}">
      <rect x="52" y="163" width="116" height="34" rx="12"/>
      <path d="M112 190 C122 270 165 320 225 320 C280 320 315 280 345 220" stroke="${c('red')}" stroke-width="44" stroke-linecap="round" fill="none"/>
      <circle cx="360" cy="112" r="30"/>
    </g>`,

  // An exam on paper, 08:00.
  uned: `
    <defs>${grad('g', 'olive', 'charcoal')}</defs>
    <rect width="160" height="200" fill="url(#g)"/>
    <rect x="26" y="30" width="96" height="140" fill="${c('cream')}" transform="rotate(-6 74 100)"/>
    <g transform="rotate(-6 74 100)">
      ${mono(34, 52, '#include', 'charcoal', 9)}
      ${mono(34, 64, 'int main(){', 'charcoal', 9)}
      ${[76, 88, 100, 112].map((y, i) => `<rect x="${42}" y="${y - 6}" width="${58 - i * 9}" height="4" fill="${c('aegean')}"/>`).join('')}
      ${mono(34, 136, '}', 'charcoal', 9)}
      <path d="M92 140 l6 6 l12 -14" stroke="${c('red')}" stroke-width="3" fill="none"/>
    </g>
    <circle cx="124" cy="160" r="18" fill="${c('cream')}" stroke="${c('charcoal')}" stroke-width="2"/>
    <path d="M124 160 V148 M124 160 H116" stroke="${c('red')}" stroke-width="2"/>`,



  // Teaching: a blackboard with code on it, chalk on the ledge.
  immune: `
    <defs>${grad('g', 'ochre', 'cream')}</defs>
    <rect width="160" height="200" fill="url(#g)"/>
    <rect x="14" y="34" width="132" height="96" fill="${c('olive')}" stroke="${c('charcoal')}" stroke-width="4"/>
    ${mono(24, 58, 'const app =', 'cream', 10)}
    ${mono(34, 74, 'useState()', 'aegean', 10)}
    ${mono(24, 90, '// why?', 'ochre', 10)}
    <path d="M24 110 C44 102 60 116 80 106" stroke="${c('cream')}" stroke-width="1.5" fill="none"/>
    <rect x="14" y="130" width="132" height="6" fill="${c('charcoal')}"/>
    <rect x="100" y="125" width="16" height="5" fill="${c('cream')}"/>
    ${[34, 62, 90, 118].map((x) => `<circle cx="${x}" cy="168" r="9" fill="${c('charcoal')}"/><rect x="${x - 12}" y="178" width="24" height="22" fill="${c('charcoal')}"/>`).join('')}`,

  // Small business on the web: a shopfront with an awning, open.
  afconsulting: `
    <defs>${grad('g', 'aegean', 'cream')}</defs>
    <rect width="160" height="200" fill="url(#g)"/>
    <rect x="22" y="60" width="116" height="118" fill="${c('cream')}" stroke="${c('charcoal')}" stroke-width="2"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${22 + i * 19.33} 60 h19.33 v22 a9.67 9.67 0 0 1 -19.33 0 z" fill="${c(i % 2 ? 'cream' : 'red')}" stroke="${c('charcoal')}" stroke-width="1.5"/>`).join('')}
    <rect x="34" y="102" width="50" height="40" fill="${c('aegean')}" stroke="${c('charcoal')}" stroke-width="1.5"/>
    <rect x="96" y="102" width="30" height="76" fill="${c('olive')}" stroke="${c('charcoal')}" stroke-width="1.5"/>
    <rect x="40" y="150" width="38" height="12" fill="${c('ochre')}"/>
    ${mono(42, 159, 'OPEN', 'charcoal', 8)}
    <path d="M0 178 H160" stroke="${c('charcoal')}" stroke-width="2"/>`,

  // Water tech: a drop falling from a tap into a rising level.
  fibsen: `
    <defs>${grad('g', 'cream', 'aegean')}</defs>
    <rect width="160" height="200" fill="url(#g)"/>
    <path d="M40 30 H104 V44 H92 V58 H80 V44 H40 Z" fill="${c('charcoal')}"/>
    <rect x="52" y="22" width="12" height="8" fill="${c('red')}"/>
    <path d="M86 74 C86 74 74 92 74 100 A12 12 0 0 0 98 100 C98 92 86 74 86 74 Z" fill="${c('aegean')}" stroke="${c('charcoal')}" stroke-width="1.5"/>
    <rect y="146" width="160" height="54" fill="${c('aegean')}"/>
    <path d="M0 146 C30 138 50 154 80 146 S130 138 160 146" stroke="${c('cream')}" stroke-width="2" fill="none"/>
    <circle cx="86" cy="146" r="10" fill="none" stroke="${c('cream')}" stroke-width="1.5"/>
    <circle cx="86" cy="146" r="20" fill="none" stroke="${c('cream')}" stroke-width="1" opacity=".6"/>`,

  // UX: a user flow of three wireframes, one of them picked.
  nuclio: `
    <defs>${grad('g', 'cream', 'aegean')}</defs>
    <rect width="160" height="200" fill="url(#g)"/>
    ${[[18, 40], [62, 40], [106, 40]].map(([x, y], i) => `
      <rect x="${x}" y="${y}" width="36" height="64" fill="${c('cream')}" stroke="${c('charcoal')}" stroke-width="1.5"/>
      <rect x="${x + 5}" y="${y + 7}" width="26" height="16" fill="${c(i === 1 ? 'red' : 'aegean')}"/>
      <rect x="${x + 5}" y="${y + 28}" width="20" height="3" fill="${c('charcoal')}"/>
      <rect x="${x + 5}" y="${y + 35}" width="24" height="3" fill="${c('charcoal')}" opacity=".5"/>
      <rect x="${x + 5}" y="${y + 50}" width="26" height="8" fill="${c('ochre')}"/>`).join('')}
    <path d="M54 72 H62 M98 72 H106" stroke="${c('charcoal')}" stroke-width="1.5"/>
    <path d="M30 128 C50 150 110 150 130 128" stroke="${c('charcoal')}" stroke-width="1.5" stroke-dasharray="3 3" fill="none"/>
    <path d="M86 132 l0 22 l6 -6 l5 10 l4 -2 l-5 -10 l8 0 z" fill="${c('charcoal')}"/>`,

  // A parliament: the hemicycle, one seat in red.
  uv: `
    <defs>${grad('g', 'ochre', 'cream')}</defs>
    <rect width="160" height="200" fill="url(#g)"/>
    ${[30, 42, 54, 66].map((r, k) => {
      const n = 7 + k * 3;
      return Array.from({ length: n }, (_, i) => {
        const a = Math.PI - (i / (n - 1)) * Math.PI;
        const x = 80 + r * Math.cos(a);
        const y = 132 - r * Math.sin(a);
        return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.6" fill="${c(k === 2 && i === 9 ? 'red' : 'charcoal')}"/>`;
      }).join('');
    }).join('')}
    <rect x="64" y="140" width="32" height="10" fill="${c('olive')}"/>
    <path d="M10 156 H150" stroke="${c('charcoal')}" stroke-width="1.5"/>`,

  // Statistics: a bell curve over its histogram.
  mitx: `
    <defs>${grad('g', 'cream', 'ochre')}</defs>
    <rect width="160" height="200" fill="url(#g)"/>
    ${[4, 9, 18, 32, 50, 64, 70, 64, 50, 32, 18, 9, 4]
      .map((h, i) => `<rect x="${17 + i * 10}" y="${160 - h * 1.5}" width="8" height="${h * 1.5}" fill="${c('aegean')}"/>`)
      .join('')}
    <path d="M14 158 C50 156 60 50 80 50 C100 50 110 156 146 158" stroke="${c('charcoal')}" stroke-width="2.5" fill="none"/>
    <path d="M80 44 V166" stroke="${c('red')}" stroke-width="1.5" stroke-dasharray="3 3"/>
    <path d="M12 160 H148" stroke="${c('charcoal')}" stroke-width="1.5"/>`,


  // A network of student groups.
  sfl: `
    <defs>${grad('g', 'charcoal', 'olive')}</defs>
    <rect width="160" height="200" fill="url(#g)"/>
    ${(() => {
      const pts = [[80, 100], [40, 52], [120, 48], [30, 118], [130, 112], [56, 160], [108, 162], [80, 36], [82, 176], [18, 80], [144, 78], [80, 68]];
      const lines = pts.slice(1).map(([x, y]) => `<path d="M80 100 L${x} ${y}" stroke="${c('aegean')}" stroke-width="1.2"/>`).join('');
      const dots = pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i ? 5 : 9}" fill="${c(i ? 'cream' : 'red')}"/>`).join('');
      return lines + dots;
    })()}`,

  // Night distribution: moon and bread.
  caritas: `
    <defs>${grad('g', 'charcoal', 'olive')}</defs>
    <rect width="160" height="200" fill="url(#g)"/>
    <circle cx="112" cy="46" r="16" fill="${c('cream')}"/>
    <circle cx="120" cy="40" r="14" fill="${c('charcoal')}"/>
    ${[[30, 30], [60, 60], [140, 90], [22, 96], [96, 20]].map(([x, y]) => `<rect x="${x}" y="${y}" width="2" height="2" fill="${c('cream')}"/>`).join('')}
    <path d="M28 150 C28 118 132 118 132 150 C132 162 28 162 28 150 Z" fill="${c('ochre')}"/>
    <path d="M52 132 l10 12 M76 128 l10 14 M100 130 l10 12" stroke="${c('red')}" stroke-width="3"/>`,



  // The phone's first card: the home planet in miniature, Zumo on top, the station in orbit.
  planet: `
    <defs>
      ${grad('sky', 'charcoal', 'aegean')}
      <radialGradient id="land" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="${c('olive')}"/><stop offset=".75" stop-color="${c('olive')}"/><stop offset="1" stop-color="${c('charcoal')}"/></radialGradient>
      <radialGradient id="sea" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="${c('aegean')}"/><stop offset="1" stop-color="${c('charcoal')}"/></radialGradient>
      <clipPath id="ball"><circle cx="80" cy="128" r="58"/></clipPath>
    </defs>
    <rect width="160" height="200" fill="url(#sky)"/>
    ${[[14, 14], [60, 22], [150, 10], [120, 46], [8, 80], [150, 92], [20, 180], [146, 170]].map(([x, y]) => `<rect x="${x}" y="${y}" width="2" height="2" fill="${c('cream')}"/>`).join('')}
    <circle cx="80" cy="128" r="66" fill="${c('aegean')}" opacity=".6"/>
    <circle cx="80" cy="128" r="58" fill="url(#sea)"/>
    <g clip-path="url(#ball)">
      <path d="M26 112 C30 84 56 70 82 70 C110 70 134 86 138 112 C130 126 118 132 108 150 C96 168 70 170 58 156 C46 142 30 136 26 112 Z" fill="${c('ochre')}"/>
      <path d="M30 112 C34 88 58 75 82 75 C108 75 130 89 134 112 C126 124 114 130 104 146 C94 162 72 164 61 152 C50 140 34 134 30 112 Z" fill="url(#land)"/>
      <ellipse cx="82" cy="82" rx="26" ry="8" fill="${c('cream')}"/>
      ${[[48, 100], [60, 92], [112, 98], [120, 110], [44, 118], [98, 130], [70, 140]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${c('olive')}" stroke="${c('charcoal')}" stroke-width=".8"/><circle cx="${x + 1.5}" cy="${y - 1}" r="1.2" fill="${c('ochre')}"/>`).join('')}
      <ellipse cx="88" cy="112" rx="10" ry="4" fill="${c('cream')}"/>
      <rect x="84" y="106" width="3" height="6" fill="${c('red')}"/>
    </g>
    <rect x="62" y="68" width="16" height="11" fill="${c('cream')}"/>
    <path d="M66 68 L72 62 L78 68 Z" fill="${c('red')}"/>
    <rect x="64" y="72" width="3" height="7" fill="${c('aegean')}"/>
    <path d="M100 79 C99 72 101 66 104 62" stroke="${c('ochre')}" stroke-width="1.6" fill="none"/>
    <path d="M104 62 l-6 2 M104 62 l6 1 M104 62 l-3 -4 M104 62 l4 -3" stroke="${c('olive')}" stroke-width="1.6"/>
    <rect x="84" y="62" width="9" height="12" fill="${c('ochre')}" stroke="${c('charcoal')}" stroke-width="1"/>
    <rect x="84" y="62" width="9" height="2.5" fill="${c('charcoal')}"/>
    <rect x="86" y="67" width="1.5" height="1.5" fill="${c('charcoal')}"/><rect x="89.5" y="67" width="1.5" height="1.5" fill="${c('charcoal')}"/>
    <path d="M91 62 L92.5 54" stroke="${c('red')}" stroke-width="1.2"/>
    <path d="M104 26 C112 20 126 20 132 26 C138 24 144 30 140 34 H102 C98 32 100 26 104 26 Z" fill="${c('cream')}"/>
    <circle cx="136" cy="64" r="11" fill="${c('ochre')}"/>
    <g transform="translate(34 40) rotate(-14)">
      <ellipse rx="15" ry="5" fill="none" stroke="${c('cream')}" stroke-width="1.6"/>
      <circle r="8" fill="${c('cream')}" stroke="${c('charcoal')}" stroke-width="1"/>
      <rect x="-5" y="-3" width="4" height="3" fill="${c('aegean')}"/><rect x="1" y="1" width="4" height="3" fill="${c('charcoal')}"/>
      <rect x="-24" y="-1" width="7" height="3" fill="${c('aegean')}"/><rect x="17" y="-1" width="7" height="3" fill="${c('aegean')}"/>
    </g>`,

  // ── The huerta ──
  eggplant: `
    <defs>${grad('g', 'cream', 'olive')}</defs>
    <rect width="160" height="200" fill="url(#g)"/>
    <path d="M76 58 C110 64 128 110 118 146 C108 182 62 186 46 160 C32 136 50 116 58 96 C64 80 62 62 76 58 Z" fill="${c('charcoal')}"/>
    <path d="M64 120 C62 140 70 158 86 166" stroke="${c('aegean')}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M70 62 C66 48 74 40 86 44 C96 46 100 56 92 64 C86 70 76 70 70 62 Z" fill="${c('olive')}"/>
    <path d="M82 46 L88 24" stroke="${c('olive')}" stroke-width="5" stroke-linecap="round"/>`,
  zucchini: `
    <defs>${grad('g', 'cream', 'ochre')}</defs>
    <rect width="160" height="200" fill="url(#g)"/>
    <g transform="rotate(-28 80 110)">
      <rect x="22" y="92" width="116" height="30" rx="15" fill="${c('olive')}"/>
      ${[40, 62, 84, 106].map((x) => `<path d="M${x} 96 V118" stroke="${c('charcoal')}" stroke-width="2" opacity=".55"/>`).join('')}
      <rect x="132" y="102" width="14" height="10" fill="${c('charcoal')}"/>
      <rect x="30" y="134" width="96" height="24" rx="12" fill="${c('charcoal')}"/>
    </g>
    <g transform="translate(118 46)">${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="9" ry="17" cy="-12" fill="${c('ochre')}" stroke="${c('red')}" stroke-width="1.5" transform="rotate(${a})"/>`).join('')}<circle r="6" fill="${c('red')}"/></g>`,
  pepper: `
    <defs>${grad('g', 'aegean', 'cream')}</defs>
    <rect width="160" height="200" fill="url(#g)"/>
    <path d="M44 74 C30 82 28 130 44 158 C54 176 70 170 76 160 C84 172 102 176 112 160 C128 132 126 82 112 74 C100 66 88 72 78 72 C66 72 56 66 44 74 Z" fill="${c('red')}"/>
    <path d="M58 92 C52 110 54 136 62 150" stroke="${c('cream')}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M66 72 C70 60 86 60 90 72 Z" fill="${c('olive')}"/>
    <path d="M78 64 C78 52 84 42 96 38" stroke="${c('olive')}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  leek: `
    <defs>${grad('g', 'cream', 'aegean')}</defs>
    <rect width="160" height="200" fill="url(#g)"/>
    ${[44, 80, 116].map((x, i) => `
      <path d="M${x} 112 L${x - 22} 30 M${x} 112 L${x - 4} 24 M${x} 112 L${x + 18} 34" stroke="${c('olive')}" stroke-width="10" stroke-linecap="round"/>
      <rect x="${x - 7}" y="104" width="14" height="${68 - i * 6}" rx="6" fill="${c('cream')}" stroke="${c('charcoal')}" stroke-width="1.5"/>
      <path d="M${x - 5} ${172 - i * 6} l-3 8 M${x} ${172 - i * 6} v9 M${x + 5} ${172 - i * 6} l3 8" stroke="${c('charcoal')}" stroke-width="1.5"/>`).join('')}`,
  lemon: `
    <defs>${grad('g', 'aegean', 'cream')}</defs>
    <rect width="160" height="200" fill="url(#g)"/>
    <path d="M0 52 C40 60 80 64 160 44" stroke="${c('charcoal')}" stroke-width="5" fill="none"/>
    ${[[30, 64, 30], [62, 70, -20], [100, 60, 40], [132, 52, -30], [84, 40, 160], [116, 34, 200]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y + 10}" rx="9" ry="20" fill="${c('olive')}" transform="rotate(${r} ${x} ${y})"/>`).join('')}
    ${[[52, 112], [104, 120], [76, 150]].map(([x, y]) => `<path d="M${x} 66 V${y - 24}" stroke="${c('charcoal')}" stroke-width="2"/><ellipse cx="${x}" cy="${y}" rx="22" ry="27" fill="${c('ochre')}" stroke="${c('red')}" stroke-width="1"/><path d="M${x - 8} ${y - 10} q4 -8 12 -8" stroke="${c('cream')}" stroke-width="3" fill="none"/>`).join('')}`,

  // ── The workshop ──
  workbench: `
    <defs>${grad('g', 'cream', 'ochre')}</defs>
    <rect width="160" height="200" fill="url(#g)"/>
    <rect x="10" y="40" width="70" height="52" fill="${c('cream')}" stroke="${c('charcoal')}" stroke-width="2.5"/>
    <rect x="16" y="46" width="44" height="34" fill="${c('aegean')}"/>
    <path d="M18 64 C24 50 28 50 34 64 S44 78 50 64 S56 52 58 60" stroke="${c('cream')}" stroke-width="2" fill="none"/>
    ${[72, 72, 72].map((x, i) => `<circle cx="${x}" cy="${52 + i * 12}" r="3.5" fill="${c('charcoal')}"/>`).join('')}
    <rect x="96" y="36" width="44" height="64" rx="5" fill="${c('ochre')}" stroke="${c('charcoal')}" stroke-width="2.5"/>
    <rect x="102" y="44" width="32" height="16" fill="${c('charcoal')}"/>
    ${mono(104, 56, '4.98', 'ochre', 11)}
    <circle cx="118" cy="80" r="9" fill="${c('cream')}" stroke="${c('charcoal')}" stroke-width="2"/>
    <path d="M118 80 L124 74" stroke="${c('red')}" stroke-width="2"/>
    <rect x="0" y="112" width="160" height="10" fill="${c('charcoal')}"/>
    <rect x="16" y="132" width="62" height="34" fill="${c('cream')}" stroke="${c('charcoal')}" stroke-width="1.5"/>
    ${Array.from({ length: 24 }, (_, i) => `<rect x="${22 + (i % 8) * 7}" y="${140 + Math.floor(i / 8) * 8}" width="2" height="2" fill="${c('charcoal')}"/>`).join('')}
    <path d="M30 146 C40 140 50 160 64 152" stroke="${c('red')}" stroke-width="2" fill="none"/>
    <path d="M94 176 L140 130" stroke="${c('charcoal')}" stroke-width="7" stroke-linecap="round"/>
    <path d="M140 130 L150 120" stroke="${c('red')}" stroke-width="3"/>
    <path d="M150 112 c-4 -6 4 -10 0 -16" stroke="${c('cream')}" stroke-width="1.5" fill="none"/>`,
  drawings: `
    <rect width="160" height="200" fill="${c('ochre')}"/>
    <path d="M40 190 L76 20 M120 190 L84 20 M80 60 V196" stroke="${c('charcoal')}" stroke-width="5"/>
    <rect x="34" y="40" width="92" height="110" fill="${c('cream')}" stroke="${c('charcoal')}" stroke-width="2"/>
    <rect x="30" y="150" width="100" height="8" fill="${c('charcoal')}"/>
    <path d="M52 112 C62 84 80 74 104 80" stroke="${c('aegean')}" stroke-width="1.5" stroke-dasharray="3 4" fill="none"/>
    ${mono(62, 132, 'soon', 'charcoal', 12)}
    <path d="M100 146 L124 122" stroke="${c('red')}" stroke-width="5" stroke-linecap="round"/>`,
  // Placeholders for the gallery until the real drawings arrive.
  'sketch-montgo': `
    <rect width="160" height="200" fill="${c('cream')}"/>
    <path d="M8 120 C30 112 40 70 62 62 C78 56 86 76 104 72 C120 68 130 96 152 112" stroke="${c('charcoal')}" stroke-width="2" fill="none"/>
    ${[70, 82, 94].map((y, i) => `<path d="M${40 + i * 10} ${y + 8} l14 -10" stroke="${c('charcoal')}" stroke-width="1" opacity=".5"/>`).join('')}
    <path d="M8 132 H152" stroke="${c('aegean')}" stroke-width="2"/>
    ${[142, 152, 164].map((y, i) => `<path d="M${20 + i * 14} ${y} h${50 - i * 8}" stroke="${c('aegean')}" stroke-width="1.5"/>`).join('')}
    <circle cx="122" cy="40" r="12" fill="none" stroke="${c('red')}" stroke-width="2"/>
    <path d="M60 150 l10 -2 l-6 -6 z" fill="${c('charcoal')}"/>`,
  'sketch-lemon': `
    <rect width="160" height="200" fill="${c('cream')}"/>
    <ellipse cx="80" cy="112" rx="40" ry="50" fill="none" stroke="${c('charcoal')}" stroke-width="2" transform="rotate(-20 80 112)"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${74 + i * 7} ${132 - i * 4} l14 -14" stroke="${c('ochre')}" stroke-width="2"/>`).join('')}
    <path d="M96 64 C110 40 136 38 142 46 C130 62 112 68 96 64 Z" fill="none" stroke="${c('olive')}" stroke-width="2"/>
    <path d="M100 62 L134 46" stroke="${c('olive')}" stroke-width="1"/>`,

  // ── Elsewhere, on the station ──
  x: `
    <rect width="160" height="200" fill="${c('charcoal')}"/>
    <path d="M44 56 L116 144 M116 56 L44 144" stroke="${c('cream')}" stroke-width="12"/>
    ${mono(28, 182, '@zumodeia', 'ochre', 13)}`,
  tiktok: `
    <defs>${grad('g', 'charcoal', 'aegean')}</defs>
    <rect width="160" height="200" fill="url(#g)"/>
    <path d="M86 40 V122" stroke="${c('cream')}" stroke-width="12"/>
    <circle cx="68" cy="124" r="20" fill="${c('cream')}"/>
    <path d="M86 46 C92 64 106 70 120 70" stroke="${c('red')}" stroke-width="10" fill="none"/>
    ${mono(28, 182, '@zumodeia', 'ochre', 13)}`,
  youtube: `
    <defs>${grad('g', 'cream', 'ochre')}</defs>
    <rect width="160" height="200" fill="url(#g)"/>
    <rect x="30" y="58" width="100" height="70" rx="18" fill="${c('red')}"/>
    <path d="M70 76 L98 93 L70 110 Z" fill="${c('cream')}"/>
    ${mono(28, 182, '@zumodeia', 'charcoal', 13)}`,
  linkedin: `
    <rect width="160" height="200" fill="${c('aegean')}"/>
    <rect x="40" y="48" width="80" height="80" rx="8" fill="${c('cream')}"/>
    <rect x="54" y="80" width="12" height="36" fill="${c('aegean')}"/><circle cx="60" cy="66" r="7" fill="${c('aegean')}"/>
    <path d="M78 116 V80 H90 V88 C94 80 112 78 112 96 V116 H100 V98 C100 88 90 88 90 98 V116 Z" fill="${c('aegean')}"/>
    ${mono(22, 182, 'daniel-fenoll', 'cream', 13)}`,
  github: `
    <defs>${grad('g', 'charcoal', 'olive')}</defs>
    <rect width="160" height="200" fill="url(#g)"/>
    <path d="M50 40 V160 M50 120 C50 96 110 104 110 78 V60" stroke="${c('cream')}" stroke-width="5" fill="none"/>
    <circle cx="50" cy="44" r="10" fill="${c('ochre')}"/><circle cx="50" cy="156" r="10" fill="${c('cream')}"/><circle cx="110" cy="58" r="10" fill="${c('red')}"/>
    ${mono(44, 186, 'F-N-LL', 'cream', 13)}`,
};

// ── Photographs (crop boxes chosen by eye, all 4:5) ──
const photos = {
  pyrenees: { src: 'art/pyrenees.jpg', crop: { left: 520, top: 0, width: 400, height: 500 } },
  tomatoes: { src: 'art/tomatoes.jpg', crop: { left: 0, top: 0, width: 400, height: 500 }, brightness: 1.2 },
  moth: { src: 'art/moth.jpg', crop: { left: 220, top: 275, width: 480, height: 600 }, contrast: 1.5, colors: ['charcoal', 'olive', 'ochre', 'cream'] },
};

async function dither(input, { flat = false, brightness = 1, contrast = 1.15, spread = 52, width = W, colors = ALL, out }) {
  let img = sharp(input).resize({ width, kernel: 'lanczos3' });
  if (!flat) img = img.modulate({ saturation: 1.15, brightness }).linear(contrast, 128 * (1 - contrast));
  const { data, info } = await img.removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const pal = colors.map((k) => PIGMENTS[k]);
  const buf = Buffer.alloc(info.width * info.height * 3);
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      const i = (y * info.width + x) * 3;
      const t = B8[y % 8][x % 8] * spread;
      let best = pal[0];
      let bestD = Infinity;
      for (const p of pal) {
        const d = 2 * (data[i] + t - p[0]) ** 2 + 4 * (data[i + 1] + t - p[1]) ** 2 + 3 * (data[i + 2] + t - p[2]) ** 2;
        if (d < bestD) (bestD = d), (best = p);
      }
      buf.set(best, i);
    }
  }
  await sharp(buf, { raw: { width: info.width, height: info.height, channels: 3 } })
    .png({ palette: true, colours: pal.length, compressionLevel: 9 })
    .toFile(out);
  console.log(`${out}  ${info.width}×${info.height}`);
}

for (const [name, body] of Object.entries(compositions)) {
  await dither(svg(body), { flat: true, spread: name === 'HTTPServer_C' || name === 'uned' ? 22 : 48, out: `public/img/s-${name}.png` });
}
for (const [name, p] of Object.entries(photos)) {
  const input = await sharp(p.src).extract(p.crop).toBuffer();
  await dither(input, { brightness: p.brightness, contrast: p.contrast, colors: p.colors, out: `public/img/s-${name}.png` });
}
// Wide panorama: the mosaic's source image and the social card.
await dither(await sharp('art/pyrenees.jpg').toBuffer(), { width: 360, spread: 60, out: 'public/img/panorama.png' });

// ── Horizons for the phone: the top of each world, dithered, on a clear sky ──
const HW = 320;
const HH = 130;
const horizon = (body) =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${HW}" height="${HH}" viewBox="0 0 ${HW} ${HH}">${body}</svg>`);
// a vertical gradient over the visible strip only
const band = (id, a, b) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="36" x2="0" y2="${HH}"><stop offset="0" stop-color="${c(a)}"/><stop offset="1" stop-color="${c(b)}"/></linearGradient>`;
const top = (r) => `cx="160" cy="${40 + r}" r="${r}"`; // a circle whose top sits at y=40
const horizons = {
  home: `
    <defs>${band('hg', 'olive', 'charcoal')}</defs>
    <circle ${top(300)} fill="${c('ochre')}"/>
    <circle cx="160" cy="346" r="300" fill="url(#hg)"/>
    <ellipse cx="160" cy="58" rx="60" ry="14" fill="${c('cream')}"/>
    ${[[60, 70], [92, 60], [236, 62], [268, 72], [36, 84], [292, 86]].map(([x, y]) => `<rect x="${x - 1}" y="${y - 2}" width="3" height="10" fill="${c('charcoal')}"/><circle cx="${x}" cy="${y - 6}" r="9" fill="${c('olive')}"/><circle cx="${x + 3}" cy="${y - 8}" r="2" fill="${c('ochre')}"/>`).join('')}
    <rect x="140" y="30" width="34" height="22" fill="${c('cream')}"/>
    <path d="M150 30 L162 20 L174 30 Z" fill="${c('red')}"/>
    <rect x="146" y="40" width="6" height="12" fill="${c('aegean')}"/>
    <circle cx="176" cy="40" r="6" fill="${c('red')}"/>
    <path d="M206 54 C204 40 208 28 214 22" stroke="${c('ochre')}" stroke-width="3" fill="none"/>
    <path d="M214 22 l-12 4 M214 22 l12 2 M214 22 l-6 -8 M214 22 l8 -6" stroke="${c('olive')}" stroke-width="3"/>
    <rect x="116" y="44" width="10" height="6" fill="${c('charcoal')}"/><rect x="117" y="38" width="8" height="6" fill="${c('ochre')}"/>`,
  pc: `
    <defs>${band('pg', 'olive', 'charcoal')}</defs>
    <circle ${top(300)} fill="url(#pg)"/>
    ${[0, 1, 2, 3].map((i) => `<path d="M${40 + i * 70} ${120 - i * 4} V${78 - (i % 2) * 14} H${80 + i * 60}" stroke="${c('ochre')}" stroke-width="2" fill="none"/>`).join('')}
    <ellipse cx="160" cy="54" rx="56" ry="12" fill="${c('aegean')}"/>
    <rect x="138" y="34" width="44" height="16" fill="${c('charcoal')}"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${141 + i * 7}" y="50" width="3" height="4" fill="${c('ochre')}"/>`).join('')}
    <rect x="150" y="38" width="20" height="6" fill="${c('cream')}"/>
    ${[[70, 70], [246, 66], [100, 92], [214, 90]].map(([x, y]) => `<rect x="${x}" y="${y}" width="16" height="9" fill="${c('charcoal')}"/>`).join('')}
    ${[[44, 90], [282, 88], [120, 70]].map(([x, y]) => `<rect x="${x}" y="${y}" width="7" height="10" fill="${c('aegean')}"/><rect x="${x}" y="${y}" width="7" height="2" fill="${c('cream')}"/>`).join('')}`,
  station: `
    <rect x="0" y="72" width="70" height="20" fill="${c('aegean')}"/><rect x="250" y="72" width="70" height="20" fill="${c('aegean')}"/>
    <rect x="0" y="81" width="320" height="2" fill="${c('charcoal')}"/>
    <ellipse cx="160" cy="96" rx="170" ry="34" fill="none" stroke="${c('cream')}" stroke-width="5"/>
    <defs>${band('sg', 'cream', 'aegean')}</defs>
    <circle ${top(300)} fill="url(#sg)"/>
    ${[[96, 66, 'aegean'], [196, 58, 'charcoal'], [226, 74, 'aegean'], [70, 90, 'ochre'], [128, 84, 'charcoal'], [250, 96, 'aegean']].map(([x, y, k]) => `<rect x="${x}" y="${y}" width="20" height="12" fill="${c(k)}"/>`).join('')}
    <rect x="152" y="12" width="16" height="30" rx="6" fill="${c('cream')}" stroke="${c('charcoal')}" stroke-width="1.5"/>
    <path d="M152 18 L160 2 L168 18 Z" fill="${c('red')}"/>
    <circle cx="160" cy="24" r="3.5" fill="${c('aegean')}"/>
    <path d="M152 36 l-6 8 h6 z M168 36 l6 8 h-6 z" fill="${c('red')}"/>`,
};
for (const [name, body] of Object.entries(horizons)) {
  const { data, info } = await sharp(horizon(body)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const pal = ALL.map((k) => PIGMENTS[k]);
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      const i = (y * info.width + x) * 4;
      if (data[i + 3] < 128) {
        data[i + 3] = 0;
        continue;
      }
      const t = B8[y % 8][x % 8] * 40;
      let best = pal[0];
      let bestD = Infinity;
      for (const p of pal) {
        const d = 2 * (data[i] + t - p[0]) ** 2 + 4 * (data[i + 1] + t - p[1]) ** 2 + 3 * (data[i + 2] + t - p[2]) ** 2;
        if (d < bestD) (bestD = d), (best = p);
      }
      data.set(best, i);
      data[i + 3] = 255;
    }
  }
  await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png({ compressionLevel: 9 }).toFile(`public/img/w-${name}.png`);
  console.log(`public/img/w-${name}.png  ${info.width}×${info.height}`);
}
