// Procedurally generated SVG artwork for demo data — works fully offline.
// Every object is drawn centred on x=600 with its base resting on y=760 (1200×900 canvas).

export const WOODS = {
  sheesham: { light: '#a8683f', dark: '#6b3d22', grain: '#4a2814' },
  mango: { light: '#d4a571', dark: '#a0703f', grain: '#7a4f28' },
  teak: { light: '#c18a4f', dark: '#86552a', grain: '#5e3a1b' },
  walnut: { light: '#7d5236', dark: '#46291a', grain: '#2c180d' },
  acacia: { light: '#b9773d', dark: '#7a4620', grain: '#55300f' },
  oak: { light: '#dcb684', dark: '#a98153', grain: '#7d5c35' },
  rosewood: { light: '#8e4a33', dark: '#542417', grain: '#36150c' },
  pine: { light: '#e6c99a', dark: '#c09a63', grain: '#94713f' },
};

export const BACKDROPS = {
  cream: ['#fbf6ee', '#e9dcc6'],
  sand: ['#f3e7d3', '#d8c2a0'],
  stone: ['#eeece6', '#cfcbc0'],
  sage: ['#e8ebe0', '#c3c9b4'],
  clay: ['#f4e2d6', '#d9b9a2'],
  dusk: ['#5a4434', '#2a1d14'],
};

const defs = (w, bg) => `
<defs>
  <linearGradient id="wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${w.light}"/><stop offset="1" stop-color="${w.dark}"/></linearGradient>
  <linearGradient id="woodV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${w.light}"/><stop offset="1" stop-color="${w.dark}"/></linearGradient>
  <linearGradient id="woodDark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${w.dark}"/><stop offset="1" stop-color="${w.grain}"/></linearGradient>
  <pattern id="grain" width="260" height="56" patternUnits="userSpaceOnUse">
    <path d="M0 8 Q65 0 130 9 T260 8 M0 22 Q70 15 130 24 T260 22 M0 38 Q60 31 130 40 T260 38 M0 50 Q80 46 130 52 T260 50" fill="none" stroke="${w.grain}" stroke-width="1.5" opacity=".42"/>
  </pattern>
  <pattern id="grainV" width="56" height="260" patternUnits="userSpaceOnUse">
    <path d="M8 0 Q0 65 9 130 T8 260 M24 0 Q17 70 26 130 T24 260 M40 0 Q33 60 42 130 T40 260" fill="none" stroke="${w.grain}" stroke-width="1.5" opacity=".38"/>
  </pattern>
  <radialGradient id="bg" cx=".5" cy=".38" r=".85"><stop offset="0" stop-color="${bg[0]}"/><stop offset="1" stop-color="${bg[1]}"/></radialGradient>
  <radialGradient id="shadow"><stop offset="0" stop-color="#1a0f08" stop-opacity=".32"/><stop offset="1" stop-color="#1a0f08" stop-opacity="0"/></radialGradient>
  <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".14"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
</defs>`;

// Draw a shape twice: wood fill + grain overlay.
const wood = (tag, attrs, vertical = false, fill = 'url(#wood)') =>
  `<${tag} ${attrs} fill="${fill}"/><${tag} ${attrs} fill="url(#${vertical ? 'grainV' : 'grain'})"/>`;
const shade = (tag, attrs, op = 0.25) => `<${tag} ${attrs} fill="#1a0f08" opacity="${op}"/>`;
const floorShadow = (rx = 300, cy = 765, ry = 34) => `<ellipse cx="600" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#shadow)"/>`;

const OBJECTS = {
  chair: () => `
    ${floorShadow(250)}
    ${wood('rect', 'x="452" y="250" width="28" height="510" rx="6"', true)}
    ${wood('rect', 'x="720" y="250" width="28" height="510" rx="6"', true)}
    ${wood('rect', 'x="440" y="236" width="320" height="46" rx="12"')}
    ${[505, 560, 615, 670].map((x) => wood('rect', `x="${x}" y="282" width="24" height="200" rx="4"`, true)).join('')}
    ${wood('rect', 'x="470" y="400" width="260" height="16" rx="4"')}
    ${wood('rect', 'x="410" y="482" width="380" height="54" rx="12"')}
    ${shade('rect', 'x="410" y="520" width="380" height="16" rx="6"', 0.22)}
    ${wood('rect', 'x="426" y="536" width="30" height="224" rx="6"', true)}
    ${wood('rect', 'x="744" y="536" width="30" height="224" rx="6"', true)}
    ${wood('rect', 'x="456" y="660" width="288" height="14" rx="4"')}
    <rect x="410" y="482" width="380" height="14" rx="8" fill="url(#sheen)"/>`,

  table: () => `
    ${floorShadow(360)}
    ${wood('polygon', 'points="380,560 405,560 396,756 384,756"', true)}
    ${wood('polygon', 'points="795,560 820,560 816,756 804,756"', true)}
    ${wood('rect', 'x="370" y="672" width="460" height="18" rx="5"')}
    ${shade('rect', 'x="370" y="684" width="460" height="6" rx="3"', 0.25)}
    ${wood('polygon', 'points="315,560 346,560 338,762 322,762"', true)}
    ${wood('polygon', 'points="854,560 885,560 878,762 862,762"', true)}
    ${wood('polygon', 'points="330,476 870,476 912,520 288,520"')}
    <polygon points="330,476 870,476 912,520 288,520" fill="url(#sheen)"/>
    ${wood('rect', 'x="288" y="520" width="624" height="42" rx="6"', false, 'url(#woodDark)')}
    ${shade('rect', 'x="300" y="558" width="600" height="8" rx="3"', 0.2)}`,

  stool: () => `
    ${floorShadow(220)}
    ${wood('polygon', 'points="500,470 528,470 470,758 444,758"', true)}
    ${wood('polygon', 'points="672,470 700,470 756,758 730,758"', true)}
    ${wood('polygon', 'points="580,470 620,470 618,764 582,764"', true)}
    ${wood('rect', 'x="478" y="636" width="244" height="16" rx="6"')}
    ${wood('rect', 'x="452" y="418" width="296" height="40" rx="8"', false, 'url(#woodDark)')}
    ${wood('ellipse', 'cx="600" cy="418" rx="148" ry="40"')}
    <ellipse cx="600" cy="412" rx="110" ry="24" fill="url(#sheen)"/>`,

  clock: () => `
    <circle cx="612" cy="462" r="238" fill="#1a0f08" opacity=".14"/>
    ${wood('circle', 'cx="600" cy="450" r="236"')}
    <circle cx="600" cy="450" r="236" fill="none" stroke="#1a0f08" stroke-opacity=".2" stroke-width="4"/>
    <circle cx="600" cy="450" r="186" fill="#f7efe2"/>
    <circle cx="600" cy="450" r="186" fill="none" stroke="#c9b08a" stroke-width="3"/>
    ${Array.from({ length: 12 }, (_, i) => {
      const a = (i * Math.PI) / 6;
      const r1 = i % 3 === 0 ? 140 : 156;
      return `<line x1="${600 + Math.sin(a) * r1}" y1="${450 - Math.cos(a) * r1}" x2="${600 + Math.sin(a) * 170}" y2="${450 - Math.cos(a) * 170}" stroke="#3b2618" stroke-width="${i % 3 === 0 ? 8 : 4}" stroke-linecap="round"/>`;
    }).join('')}
    <line x1="600" y1="450" x2="690" y2="390" stroke="#3b2618" stroke-width="10" stroke-linecap="round"/>
    <line x1="600" y1="450" x2="560" y2="320" stroke="#3b2618" stroke-width="6" stroke-linecap="round"/>
    <circle cx="600" cy="450" r="12" fill="#b08a4a"/>`,

  shelf: () => `
    <rect x="335" y="398" width="540" height="18" fill="#1a0f08" opacity=".12"/>
    <rect x="335" y="598" width="540" height="18" fill="#1a0f08" opacity=".12"/>
    <rect x="380" y="300" width="34" height="88" rx="4" fill="#7b8a6a"/><rect x="418" y="286" width="30" height="102" rx="4" fill="#c4a57a"/>
    <rect x="452" y="310" width="26" height="78" rx="4" fill="#5d4a3a"/><rect x="482" y="296" width="32" height="92" rx="4" fill="#a7a08f"/>
    <path d="M700 388 L690 320 Q720 300 750 320 L740 388 Z" fill="#e8dccb"/><path d="M712 318 Q700 260 690 240 M722 316 Q730 250 760 236 M718 318 Q716 270 724 226" stroke="#6b7d55" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="610" cy="560" r="28" fill="#d9c7a8"/><rect x="584" y="560" width="52" height="28" fill="#d9c7a8"/>
    <rect x="690" y="520" width="120" height="68" rx="6" fill="#efe6d6" stroke="#c9b08a" stroke-width="3"/>
    ${wood('rect', 'x="320" y="388" width="560" height="26" rx="4"')}
    ${wood('rect', 'x="320" y="588" width="560" height="26" rx="4"')}
    ${shade('rect', 'x="320" y="406" width="560" height="8" rx="3"', 0.2)}${shade('rect', 'x="320" y="606" width="560" height="8" rx="3"', 0.2)}
    ${wood('rect', 'x="420" y="414" width="14" height="40"', true)}${wood('rect', 'x="766" y="414" width="14" height="40"', true)}
    ${wood('rect', 'x="420" y="614" width="14" height="40"', true)}${wood('rect', 'x="766" y="614" width="14" height="40"', true)}`,

  vase: () => `
    ${floorShadow(150)}
    ${wood('path', 'd="M555 250 C525 300 530 340 548 384 C455 460 440 620 498 760 L702 760 C760 620 745 460 652 384 C670 340 675 300 645 250 Z"', true)}
    <path d="M520 470 Q600 450 680 470 M490 560 Q600 538 710 560 M492 650 Q600 628 708 650" fill="none" stroke="#1a0f08" stroke-opacity=".28" stroke-width="5"/>
    ${[505, 545, 585, 625, 665].map((x) => `<circle cx="${x + 15}" cy="604" r="7" fill="#1a0f08" opacity=".22"/>`).join('')}
    <ellipse cx="600" cy="250" rx="46" ry="13" fill="url(#woodDark)"/>
    <ellipse cx="600" cy="250" rx="30" ry="7" fill="#1a0f08" opacity=".5"/>
    <path d="M560 400 C510 470 500 600 530 740" stroke="#fff" stroke-opacity=".16" stroke-width="18" fill="none" stroke-linecap="round"/>`,

  bowl: () => `
    ${floorShadow(270, 762, 30)}
    ${wood('ellipse', 'cx="600" cy="740" rx="120" ry="20"', false, 'url(#woodDark)')}
    ${wood('path', 'd="M310 520 Q318 728 600 744 Q882 728 890 520 Z"')}
    <path d="M330 560 Q360 690 520 724" stroke="#fff" stroke-opacity=".15" stroke-width="20" fill="none" stroke-linecap="round"/>
    ${wood('ellipse', 'cx="600" cy="520" rx="290" ry="74"')}
    <ellipse cx="600" cy="524" rx="262" ry="60" fill="url(#woodDark)"/>
    <ellipse cx="600" cy="524" rx="262" ry="60" fill="url(#grain)"/>
    <circle cx="520" cy="520" r="30" fill="#c43c2f"/><circle cx="586" cy="508" r="32" fill="#e0a43a"/><circle cx="656" cy="522" r="30" fill="#7a9a3f"/>
    <circle cx="510" cy="510" r="7" fill="#fff" opacity=".3"/><circle cx="576" cy="496" r="7" fill="#fff" opacity=".3"/>`,

  board: () => `
    ${floorShadow(340, 762, 28)}
    <defs><clipPath id="bclip"><rect x="300" y="470" width="560" height="260" rx="34"/></clipPath></defs>
    ${wood('rect', 'x="300" y="492" width="560" height="260" rx="34"', false, 'url(#woodDark)')}
    ${wood('rect', 'x="840" y="562" width="110" height="110" rx="34"', false, 'url(#woodDark)')}
    ${wood('rect', 'x="840" y="540" width="110" height="110" rx="34"')}
    <circle cx="905" cy="595" r="20" fill="url(#bg)"/>
    ${wood('rect', 'x="300" y="470" width="560" height="260" rx="34"')}
    <g clip-path="url(#bclip)">${Array.from({ length: 10 }, (_, i) => `<rect x="${300 + i * 56}" y="470" width="56" height="260" fill="#1a0f08" opacity="${i % 2 ? 0.12 : 0}"/>`).join('')}</g>
    <rect x="300" y="470" width="560" height="40" rx="20" fill="url(#sheen)"/>`,

  spoons: () => `
    ${floorShadow(330, 768, 26)}
    <g transform="rotate(-16 600 600)">
      ${wood('rect', 'x="330" y="520" width="380" height="26" rx="13"')}
      ${wood('ellipse', 'cx="760" cy="533" rx="80" ry="52"')}
      <ellipse cx="764" cy="533" rx="56" ry="34" fill="#1a0f08" opacity=".22"/>
      ${wood('rect', 'x="320" y="610" width="360" height="24" rx="12"')}
      ${wood('rect', 'x="670" y="584" width="150" height="76" rx="20"')}
      ${[700, 730, 760, 790].map((x) => `<rect x="${x}" y="598" width="10" height="48" rx="4" fill="#1a0f08" opacity=".22"/>`).join('')}
      ${wood('rect', 'x="345" y="694" width="370" height="24" rx="12"')}
      ${wood('path', 'd="M705 682 L835 676 Q860 706 835 736 L705 730 Z"')}
    </g>`,

  box: () => `
    ${floorShadow(280)}
    ${wood('rect', 'x="400" y="728" width="40" height="32" rx="6"', true, 'url(#woodDark)')}
    ${wood('rect', 'x="760" y="728" width="40" height="32" rx="6"', true, 'url(#woodDark)')}
    ${wood('rect', 'x="380" y="476" width="440" height="256" rx="10"')}
    ${shade('rect', 'x="380" y="476" width="440" height="20"', 0.22)}
    <g fill="none" stroke="#1a0f08" stroke-opacity=".3" stroke-width="5">
      <rect x="410" y="510" width="380" height="192" rx="8"/>
      <circle cx="600" cy="606" r="62"/><circle cx="600" cy="606" r="36"/>
      ${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="600" cy="570" rx="12" ry="30" transform="rotate(${a} 600 606)"/>`).join('')}
      <path d="M440 540 q20 30 0 60 q-20 30 0 60 M760 540 q20 30 0 60 q-20 30 0 60"/>
    </g>
    ${wood('rect', 'x="364" y="402" width="472" height="78" rx="14"')}
    <rect x="364" y="402" width="472" height="22" rx="11" fill="url(#sheen)"/>
    <rect x="584" y="456" width="32" height="52" rx="6" fill="#c9a24a"/><circle cx="600" cy="490" r="6" fill="#7a5d1f"/>`,

  crate: () => `
    ${floorShadow(330)}
    ${wood('polygon', 'points="340,420 860,420 820,378 380,378"', false, 'url(#woodDark)')}
    <polygon points="372,412 828,412 806,388 394,388" fill="#1a0f08" opacity=".35"/>
    <rect x="340" y="420" width="520" height="340" fill="#2c180d" opacity=".55"/>
    ${[420, 536, 652].map((y) => wood('rect', `x="340" y="${y}" width="520" height="96" rx="4"`)).join('')}
    ${[420, 536, 652].map((y) => shade('rect', `x="340" y="${y + 88}" width="520" height="8"`, 0.2)).join('')}
    ${wood('rect', 'x="340" y="420" width="40" height="340"', true, 'url(#woodDark)')}
    ${wood('rect', 'x="820" y="420" width="40" height="340"', true, 'url(#woodDark)')}
    <rect x="540" y="452" width="120" height="30" rx="15" fill="#1a0f08" opacity=".55"/>`,

  cabinet: () => `
    ${floorShadow(260)}
    ${wood('rect', 'x="400" y="170" width="400" height="572" rx="8"', true)}
    <rect x="428" y="200" width="344" height="134" fill="#2c180d" opacity=".55"/>
    <rect x="428" y="352" width="344" height="134" fill="#2c180d" opacity=".55"/>
    ${[[440, 230, 26, '#c4a57a'], [470, 244, 22, '#7b8a6a'], [496, 222, 30, '#efe6d6'], [530, 236, 24, '#5d4a3a'], [690, 256, 60, '#d9c7a8']]
      .map(([x, y, w, c]) => `<rect x="${x}" y="${y}" width="${w}" height="${334 - y}" rx="3" fill="${c}"/>`).join('')}
    <circle cx="520" cy="452" r="34" fill="#e8dccb"/><rect x="486" y="452" width="68" height="34" fill="#e8dccb"/>
    ${[600, 628, 654].map((x, i) => `<rect x="${x}" y="${386 + i * 6}" width="24" height="${100 - i * 6}" rx="3" fill="${['#a7a08f', '#8b5e3c', '#c9b08a'][i]}"/>`).join('')}
    ${shade('rect', 'x="428" y="334" width="344" height="18"', 0.1)}${shade('rect', 'x="428" y="486" width="344" height="18"', 0.1)}
    ${wood('rect', 'x="428" y="512" width="168" height="206" rx="4"', true)}${wood('rect', 'x="604" y="512" width="168" height="206" rx="4"', true)}
    <rect x="444" y="528" width="136" height="174" rx="3" fill="none" stroke="#1a0f08" stroke-opacity=".25" stroke-width="4"/>
    <rect x="620" y="528" width="136" height="174" rx="3" fill="none" stroke="#1a0f08" stroke-opacity=".25" stroke-width="4"/>
    <circle cx="582" cy="614" r="8" fill="#c9a24a"/><circle cx="618" cy="614" r="8" fill="#c9a24a"/>
    ${wood('rect', 'x="390" y="160" width="420" height="22" rx="6"')}`,
};

const svgDoc = (w, h, inner) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${inner}</svg>`;

function background(w = 1200, h = 900, floorY = 760) {
  return `<rect width="${w}" height="${h}" fill="url(#bg)"/><rect y="${floorY}" width="${w}" height="${h - floorY}" fill="#1a0f08" opacity=".06"/>`;
}

/**
 * variant: 'main' | 'alt' | 'detail'
 */
export function productSvg(kind, woodKey = 'teak', backdrop = 'cream', variant = 'main') {
  const w = WOODS[woodKey] || WOODS.teak;
  const bg = BACKDROPS[backdrop] || BACKDROPS.cream;
  const draw = OBJECTS[kind] || OBJECTS.box;
  let body = draw();
  if (variant === 'detail') body = `<g transform="translate(600 450) scale(1.9) translate(-600 -500)">${body}</g>`;
  if (variant === 'alt') body = `<g transform="translate(1200 0) scale(-1 1)">${body}</g>`;
  return svgDoc(1200, 900, `${defs(w, bg)}${background()}${body}`);
}

const place = (kind, cx, baseY, s) =>
  `<g transform="translate(${cx - 600 * s} ${baseY - 760 * s}) scale(${s})">${OBJECTS[kind]()}</g>`;

export function sceneSvg(items, { woodKey = 'walnut', backdrop = 'cream', width = 1600, height = 1000, floorY = 820 } = {}) {
  const w = WOODS[woodKey] || WOODS.walnut;
  const bg = BACKDROPS[backdrop] || BACKDROPS.cream;
  return svgDoc(width, height, `${defs(w, bg)}${background(width, height, floorY)}${items.map((i) => place(...i)).join('')}`);
}

export const svgToBlob = (svg) => new Blob([svg], { type: 'image/svg+xml' });
