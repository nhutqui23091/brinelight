// Hand-drawn (in code) SVG portraits of the drowned coast's creatures and the Keeper. Every
// creature is built from simple shapes with soft gradients and a glow, in one shared palette, so
// the whole cast reads as one world. Each returns an <svg> string, 200x200 units (bosses wider).

const defs = (id, a, b) => `<defs>
  <radialGradient id="g${id}" cx="50%" cy="38%" r="65%"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>
  <filter id="glow${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs>`;

const eyes = (x1, x2, y, r = 6, color = '#ffe9a8') => `<g filter="url(#eyeglow)">
  <circle cx="${x1}" cy="${y}" r="${r}" fill="${color}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${color}"/>
  <circle cx="${x1}" cy="${y}" r="${r * 0.4}" fill="#1a0f1f"/><circle cx="${x2}" cy="${y}" r="${r * 0.4}" fill="#1a0f1f"/></g>`;

const shadow = (w = 70) => `<ellipse cx="100" cy="188" rx="${w}" ry="9" fill="#000" opacity=".35"/>`;
const EYE_FILTER = `<defs><filter id="eyeglow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`;

const ART = {
  jelly: (id) => `${defs(id, '#c79cff', '#5b2fa0')}${shadow(50)}
    <g class="bob">
    ${[60, 80, 100, 120, 140].map((x, i) => `<path d="M${x} 110 q${i % 2 ? 10 : -10} 25 0 45 q${i % 2 ? -8 : 8} 18 0 30" stroke="#b58cff" stroke-width="5" fill="none" opacity=".75" stroke-linecap="round"/>`).join('')}
    <path d="M40 112 Q40 40 100 38 Q160 40 160 112 Q150 104 140 114 Q130 104 120 114 Q110 104 100 114 Q90 104 80 114 Q70 104 60 114 Q50 104 40 112Z" fill="url(#g${id})" filter="url(#glow${id})"/>
    <ellipse cx="82" cy="62" rx="16" ry="9" fill="#fff" opacity=".35"/>
    ${eyes(82, 118, 86, 7)}</g>`,
  crab: (id) => `${defs(id, '#ff9a6b', '#a3361f')}${shadow(80)}
    <g class="bob">
    ${[0, 1, 2].map((i) => `<path d="M${70 - i * 12} 140 l-22 ${30 + i * 4}" stroke="#8c2c18" stroke-width="7" stroke-linecap="round"/><path d="M${130 + i * 12} 140 l22 ${30 + i * 4}" stroke="#8c2c18" stroke-width="7" stroke-linecap="round"/>`).join('')}
    <path d="M40 100 q-30 -10 -24 -44 q10 -10 22 0 q-8 10 2 22 q8 -14 20 -6 q-2 20 -20 28Z" fill="#e0603a"/>
    <path d="M160 100 q30 -10 24 -44 q-10 -10 -22 0 q8 10 -2 22 q-8 -14 -20 -6 q2 20 20 28Z" fill="#e0603a"/>
    <ellipse cx="100" cy="128" rx="62" ry="36" fill="url(#g${id})" filter="url(#glow${id})"/>
    <path d="M58 120 q42 -26 84 0" stroke="#ffd0b0" stroke-width="3" fill="none" opacity=".5"/>
    <line x1="84" y1="98" x2="80" y2="80" stroke="#a3361f" stroke-width="4"/><line x1="116" y1="98" x2="120" y2="80" stroke="#a3361f" stroke-width="4"/>
    ${eyes(80, 120, 78, 7)}</g>`,
  wisp: (id) => `${defs(id, '#b6fff1', '#1e8f86')}${shadow(36)}
    <g class="bob">
    <path d="M100 30 Q140 70 132 112 Q126 150 100 170 Q110 140 92 150 Q100 130 76 136 Q60 100 100 30Z" fill="url(#g${id})" filter="url(#glow${id})" opacity=".92"/>
    <circle cx="100" cy="104" r="22" fill="#e9fffb" opacity=".35"/>
    ${eyes(90, 112, 100, 5, '#ffffff')}</g>`,
  eel: (id) => `${defs(id, '#7fe0a0', '#1d5e45')}${shadow(70)}
    <g class="bob">
    <path d="M30 170 Q60 120 100 140 Q150 160 150 110 Q150 60 110 54 Q80 50 72 70" stroke="url(#g${id})" stroke-width="30" fill="none" stroke-linecap="round" filter="url(#glow${id})"/>
    <path d="M30 170 Q60 120 100 140 Q150 160 150 110" stroke="#d8ffd8" stroke-width="4" fill="none" opacity=".35" stroke-dasharray="6 10"/>
    <path d="M60 60 q-10 18 10 30 l28 -6 q-6 -26 -38 -24Z" fill="#2c7b58"/>
    <path d="M62 84 l6 8 l5 -8 l5 8 l5 -8" stroke="#fff" stroke-width="2.5" fill="none"/>
    ${eyes(76, 92, 66, 5, '#ffef6a')}</g>`,
  knight: (id) => `${defs(id, '#8fb3c9', '#2d4659')}${shadow(70)}
    <g class="bob">
    <rect x="36" y="80" width="22" height="70" rx="8" fill="#3d5b70"/><rect x="142" y="80" width="22" height="70" rx="8" fill="#3d5b70"/>
    <path d="M60 70 h80 l10 90 h-100Z" fill="url(#g${id})" filter="url(#glow${id})"/>
    <path d="M70 26 h60 q10 0 10 14 v40 h-80 v-40 q0 -14 10 -14Z" fill="#5c7f96"/>
    <rect x="72" y="50" width="56" height="10" rx="4" fill="#0b1520"/>
    ${eyes(88, 112, 55, 4, '#ff7b5c')}
    ${[[70, 100], [118, 118], [90, 140], [130, 88], [64, 132], [104, 96]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#d7d0bf"/><circle cx="${x}" cy="${y}" r="3" fill="#6d6555"/>`).join('')}
    <path d="M160 40 l6 120" stroke="#c8d6df" stroke-width="7" stroke-linecap="round"/><path d="M150 52 h26" stroke="#8a6a3b" stroke-width="6" stroke-linecap="round"/></g>`,
  siren: (id) => `${defs(id, '#9ae6ff', '#2a4ea8')}${shadow(50)}
    <g class="bob">
    <path d="M100 100 Q70 130 86 166 Q100 186 122 172 Q100 160 108 140 Q118 120 100 100Z" fill="#2a8fa8"/>
    <path d="M100 40 Q130 40 132 80 Q134 110 100 112 Q66 110 68 80 Q70 40 100 40Z" fill="url(#g${id})" filter="url(#glow${id})"/>
    <path d="M66 70 Q40 90 50 140 M134 70 Q160 90 150 140" stroke="#5fd3ff" stroke-width="10" fill="none" stroke-linecap="round" opacity=".7"/>
    ${eyes(88, 112, 76, 5, '#ffffff')}
    <path d="M90 96 q10 8 20 0" stroke="#10213f" stroke-width="3" fill="none"/>
    ${[0, 1, 2].map((i) => `<path d="M${140 + i * 12} ${50 - i * 6} l8 -12 l-4 12 l8 -10" stroke="#fff27a" stroke-width="2.5" fill="none" opacity=".85"/>`).join('')}</g>`,
  bell: (id) => `${defs(id, '#e6c27a', '#6a4a1a')}${shadow(90)}
    <g class="bob">
    <path d="M100 12 v20" stroke="#5a4320" stroke-width="8"/>
    <path d="M100 30 Q52 30 48 100 Q46 140 22 160 H178 Q154 140 152 100 Q148 30 100 30Z" fill="url(#g${id})" filter="url(#glow${id})"/>
    <path d="M30 156 H170" stroke="#3a2a10" stroke-width="6"/>
    <path d="M60 60 q8 -20 30 -22" stroke="#fff6d8" stroke-width="5" fill="none" opacity=".45" stroke-linecap="round"/>
    ${[[70, 120], [126, 92], [84, 80], [140, 130]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#4f9b7a" opacity=".8"/>`).join('')}
    ${eyes(80, 120, 104, 9, '#9ffcff')}
    <circle cx="100" cy="176" r="12" fill="#3a2a10"/></g>`,
  shade: (id) => `${defs(id, '#5d4b8a', '#0b0717')}${shadow(50)}
    <g class="bob">
    <path d="M100 26 Q150 50 146 110 Q146 150 160 176 Q130 160 120 176 Q108 156 100 178 Q92 156 80 176 Q70 160 40 176 Q54 150 54 110 Q50 50 100 26Z" fill="url(#g${id})" filter="url(#glow${id})"/>
    ${eyes(84, 116, 84, 6, '#ff5f9e')}
    <path d="M80 110 q20 14 40 0" stroke="#ff5f9e" stroke-width="3" fill="none" opacity=".7"/></g>`,
  sailor: (id) => `${defs(id, '#8fc7b4', '#2d5a52')}${shadow(60)}
    <g class="bob">
    <path d="M62 90 h76 l8 80 h-92Z" fill="#3b4e6b"/><path d="M62 90 h76 l2 20 h-80Z" fill="#c9c3b0"/>
    <circle cx="100" cy="62" r="30" fill="url(#g${id})" filter="url(#glow${id})"/>
    <path d="M66 46 h68 l-6 -16 h-56Z" fill="#1d2433"/>
    ${eyes(89, 111, 62, 5, '#d7ffb0')}
    <path d="M86 78 h28" stroke="#13302c" stroke-width="3"/>
    <path d="M150 70 q30 30 4 70" stroke="#c8d6df" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M70 120 q-6 20 6 40" stroke="#6e9c8f" stroke-width="4" fill="none" opacity=".6"/></g>`,
  angler: (id) => `${defs(id, '#5a6f91', '#121a2e')}${shadow(80)}
    <g class="bob">
    <path d="M100 60 Q104 20 140 16" stroke="#7c8fae" stroke-width="4" fill="none"/>
    <circle cx="142" cy="16" r="10" fill="#fff6a0" filter="url(#glow${id})"/>
    <path d="M30 120 Q40 60 110 62 Q176 66 176 120 Q170 170 104 172 Q46 172 30 120Z" fill="url(#g${id})"/>
    <path d="M176 120 l20 -24 v48Z" fill="#2c3a58"/>
    <path d="M40 130 Q100 168 166 128" stroke="#0a0f1c" stroke-width="16" fill="none"/>
    <path d="M48 128 l8 14 l8 -12 l8 16 l8 -14 l8 16 l8 -14 l8 16 l8 -14 l8 14 l8 -14 l8 12 l8 -12" stroke="#f2ead2" stroke-width="3" fill="none"/>
    ${eyes(70, 92, 100, 7, '#fff27a')}</g>`,
  golem: (id) => `${defs(id, '#ff9fae', '#8a2c48')}${shadow(80)}
    <g class="bob">
    <path d="M40 170 L50 90 Q60 50 100 46 Q140 50 150 90 L160 170Z" fill="url(#g${id})" filter="url(#glow${id})"/>
    ${[[60, 70, 22], [140, 74, 18], [100, 36, 16], [48, 120, 14], [154, 128, 16]].map(([x, y, r]) => `<path d="M${x} ${y} l-${r / 2} -${r} M${x} ${y} l${r / 2} -${r} M${x} ${y} l0 -${r * 1.2}" stroke="#ffc3cd" stroke-width="6" stroke-linecap="round"/>`).join('')}
    ${eyes(84, 116, 96, 7, '#a8fff4')}
    <path d="M78 130 h44" stroke="#4a1022" stroke-width="6" stroke-linecap="round"/></g>`,
  lamprey: (id) => `${defs(id, '#b48cc2', '#3a2045')}${shadow(70)}
    <g class="bob">
    <path d="M40 180 Q30 110 80 90 Q120 74 130 40" stroke="url(#g${id})" stroke-width="34" fill="none" stroke-linecap="round" filter="url(#glow${id})"/>
    <circle cx="132" cy="44" r="24" fill="#2a1430"/>
    ${Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return `<line x1="${132 + Math.cos(a) * 10}" y1="${44 + Math.sin(a) * 10}" x2="${132 + Math.cos(a) * 20}" y2="${44 + Math.sin(a) * 20}" stroke="#f0e6d0" stroke-width="3"/>`; }).join('')}
    ${eyes(100, 112, 70, 4, '#ff6b6b')}</g>`,
  leviathan: (id) => `${defs(id, '#3e6f8f', '#081420')}${shadow(95)}
    <g class="bob">
    <path d="M10 150 Q20 70 100 56 Q180 70 190 150 Q170 176 100 178 Q30 176 10 150Z" fill="url(#g${id})" filter="url(#glow${id})"/>
    ${[40, 70, 100, 130, 160].map((x) => `<path d="M${x} ${70 - Math.abs(100 - x) * 0.2} l8 -26 l8 26" fill="#1c3448"/>`).join('')}
    <path d="M28 140 Q100 186 172 140 Q100 158 28 140Z" fill="#05080c"/>
    ${Array.from({ length: 12 }, (_, i) => `<path d="M${40 + i * 11} ${143 + Math.sin(i / 11 * Math.PI) * 12} l5 10 l5 -10" fill="#e8e0c8"/>`).join('')}
    ${eyes(64, 136, 108, 10, '#7dfcff')}
    <circle cx="100" cy="96" r="7" fill="#7dfcff" opacity=".6"/></g>`,
  petrel: (id) => `${defs(id, '#d6e4f0', '#3d5670')}${shadow(40)}
    <g class="bob">
    <path d="M100 96 Q60 50 14 64 Q50 70 66 96 Q80 112 100 112 Q120 112 134 96 Q150 70 186 64 Q140 50 100 96Z" fill="url(#g${id})" filter="url(#glow${id})"/>
    <ellipse cx="100" cy="112" rx="18" ry="26" fill="url(#g${id})"/>
    <path d="M100 92 l16 6 l-16 5Z" fill="#ffb347"/>
    <path d="M90 136 l-6 16 M110 136 l6 16" stroke="#3d5670" stroke-width="4"/>
    <path d="M30 150 l14 -22 l-4 14 l12 -2 l-16 24" fill="#ffe36b" opacity=".8"/>
    ${eyes(94, 106, 100, 3.5, '#ff5a5a')}</g>`,
  ray: (id) => `${defs(id, '#6fb6ff', '#1a2f6a')}${shadow(85)}
    <g class="bob">
    <path d="M100 60 Q150 70 190 120 Q150 120 120 140 L100 150 L80 140 Q50 120 10 120 Q50 70 100 60Z" fill="url(#g${id})" filter="url(#glow${id})"/>
    <path d="M100 150 Q104 172 120 190" stroke="#1a2f6a" stroke-width="5" fill="none"/>
    <path d="M60 104 l12 -10 l-2 10 l12 -8 M128 94 l12 10 l-12 -2 l10 10" stroke="#d6f4ff" stroke-width="3" fill="none" opacity=".8"/>
    <circle cx="100" cy="104" r="10" fill="#d6f4ff" opacity=".35"/>
    ${eyes(86, 114, 86, 5, '#e8fbff')}</g>`,
  hulk: (id) => `${defs(id, '#8a7a5a', '#2a2014')}${shadow(85)}
    <g class="bob">
    <path d="M20 120 L180 120 L160 176 L40 176Z" fill="url(#g${id})" filter="url(#glow${id})"/>
    <path d="M30 136 H170 M36 152 H164" stroke="#1a140c" stroke-width="3"/>
    <path d="M100 120 V28 M100 36 L150 60 L100 84 M100 44 L60 64 L100 86" stroke="#4a3d2a" stroke-width="5" fill="none"/>
    <path d="M100 36 L148 60 L100 82Z M100 46 L62 64 L100 84Z" fill="#c9c1a8" opacity=".35"/>
    <circle cx="60" cy="140" r="7" fill="#0d0a06"/><circle cx="100" cy="140" r="7" fill="#0d0a06"/><circle cx="140" cy="140" r="7" fill="#0d0a06"/>
    ${[44, 76, 128, 156].map((x) => `<path d="M${x} 176 q4 10 0 16" stroke="#5c7a52" stroke-width="4" fill="none"/>`).join('')}
    ${eyes(84, 116, 102, 6, '#7dffb5')}</g>`,
  queen: (id) => `${defs(id, '#9fd0ff', '#1b1d4a')}${shadow(95)}
    <g class="bob">
    ${[0, 1, 2, 3].map((i) => `<path d="M100 186 Q${40 - i * 8} ${150 - i * 10} ${100} ${120 - i * 14} Q${160 + i * 8} ${100 - i * 10} 100 ${84 - i * 12}" stroke="url(#g${id})" stroke-width="${12 - i * 2}" fill="none" opacity="${0.9 - i * 0.15}" filter="url(#glow${id})"/>`).join('')}
    <ellipse cx="100" cy="74" rx="30" ry="34" fill="url(#g${id})" filter="url(#glow${id})"/>
    <path d="M68 48 L76 18 L88 40 L100 10 L112 40 L124 18 L132 48Z" fill="#ffd36b" stroke="#8a6a1a" stroke-width="2"/>
    <circle cx="100" cy="30" r="5" fill="#7dfcff"/>
    <path d="M70 80 Q40 120 30 96 M130 80 Q160 120 170 96" stroke="#9fd0ff" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M26 90 l8 -18 l-2 12 l10 -4 l-10 20" fill="#ffe36b"/>
    ${eyes(88, 112, 74, 6, '#ffffff')}</g>`,
};

let seq = 0;
export function enemySvg(art, className = '') {
  const id = `${art}${(seq += 1)}`;
  const draw = ART[art] ?? ART.wisp;
  return `<svg class="${className}" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">${EYE_FILTER}${draw(id)}</svg>`;
}

/** The Lantern Keeper: oilskin coat, a lantern held high, the light pooling around them. */
export function keeperSvg(className = '') {
  return `<svg class="${className}" viewBox="0 0 200 220" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="lampLight" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffd27a" stop-opacity=".75"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
    <linearGradient id="coat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0b43c"/><stop offset="1" stop-color="#a86a12"/></linearGradient>
  </defs>
  <circle cx="150" cy="58" r="64" fill="url(#lampLight)" class="lamp-flicker"/>
  <ellipse cx="96" cy="210" rx="56" ry="8" fill="#000" opacity=".35"/>
  <path d="M60 110 Q60 86 96 84 Q132 86 132 110 L142 206 H50Z" fill="url(#coat)"/>
  <path d="M96 92 V206" stroke="#7c4a0a" stroke-width="3"/>
  ${[118, 140, 162].map((y) => `<circle cx="104" cy="${y}" r="3.5" fill="#5a3606"/>`).join('')}
  <path d="M128 112 Q146 92 148 72" stroke="#c88a22" stroke-width="16" stroke-linecap="round" fill="none"/>
  <circle cx="96" cy="64" r="22" fill="#f2c9a0"/>
  <path d="M68 58 Q70 30 96 30 Q124 30 126 58 Q140 62 144 70 H50 Q54 62 68 58Z" fill="#e8a52c"/>
  <path d="M86 66 q3 3 6 0 M100 66 q3 3 6 0" stroke="#3a2412" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <path d="M74 80 Q96 96 118 80 L116 90 Q96 104 76 90Z" fill="#6b8fa3"/>
  <g transform="translate(150 54)">
    <path d="M-2 -22 h4 v6 h-4Z" fill="#3b2a14"/>
    <path d="M-12 -16 h24 l-3 30 h-18Z" fill="#2d2f3a" stroke="#c9a24a" stroke-width="2.5"/>
    <ellipse cx="0" cy="0" rx="7" ry="11" fill="#ffe7a0" class="lamp-flicker"/>
    <ellipse cx="0" cy="2" rx="3.5" ry="6" fill="#fff8dc"/>
  </g>
</svg>`;
}

/** The Salvage Diver: a brass helmet with a glowing porthole, a weighted suit, a harpoon. */
export function diverSvg(className = '') {
  return `<svg class="${className}" viewBox="0 0 200 220" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="brass" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#ffe09a"/><stop offset=".55" stop-color="#c8912e"/><stop offset="1" stop-color="#6a4410"/></radialGradient>
    <linearGradient id="suit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f7d8c"/><stop offset="1" stop-color="#1d3842"/></linearGradient>
    <radialGradient id="porthole" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#bffcff"/><stop offset="1" stop-color="#2aa6b8"/></radialGradient>
  </defs>
  <ellipse cx="96" cy="210" rx="58" ry="8" fill="#000" opacity=".35"/>
  <path d="M158 210 L150 40" stroke="#8a6a3a" stroke-width="5" stroke-linecap="round"/>
  <path d="M150 40 l-8 14 l16 0Z" fill="#d6dde0"/>
  <path d="M56 116 Q56 92 96 90 Q136 92 136 116 L144 204 H48Z" fill="url(#suit)"/>
  <path d="M60 150 H132 M58 176 H136" stroke="#c8912e" stroke-width="5"/>
  <path d="M132 120 Q150 110 152 96" stroke="#3d6876" stroke-width="16" stroke-linecap="round" fill="none"/>
  <circle cx="153" cy="94" r="9" fill="#2a4a55"/>
  <rect x="62" y="84" width="68" height="14" rx="6" fill="#a8792a"/>
  ${[70, 84, 98, 112, 124].map((x) => `<circle cx="${x}" cy="91" r="2.4" fill="#5a3a0a"/>`).join('')}
  <circle cx="96" cy="56" r="36" fill="url(#brass)" stroke="#6a4410" stroke-width="3"/>
  <circle cx="96" cy="58" r="17" fill="url(#porthole)" stroke="#6a4410" stroke-width="5" class="lamp-flicker"/>
  <path d="M88 52 q4 -5 9 -3" stroke="#fff" stroke-width="2.5" fill="none" opacity=".8"/>
  <circle cx="62" cy="58" r="8" fill="url(#brass)" stroke="#6a4410" stroke-width="2"/>
  <circle cx="130" cy="58" r="8" fill="url(#brass)" stroke="#6a4410" stroke-width="2"/>
  <path d="M96 20 V10" stroke="#6a4410" stroke-width="5"/>
  ${[0, 1, 2].map((i) => `<circle cx="${118 + i * 7}" cy="${26 - i * 12}" r="${3 + i}" fill="none" stroke="#bffcff" stroke-width="1.5" opacity=".6"/>`).join('')}
</svg>`;
}

/** The Old Whaler: knit cap, grey beard, oilskin, a long barbed harpoon over one shoulder. */
export function whalerSvg(className = '') {
  return `<svg class="${className}" viewBox="0 0 200 220" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="oilskin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f4f5c"/><stop offset="1" stop-color="#1b252e"/></linearGradient>
  </defs>
  <ellipse cx="96" cy="210" rx="58" ry="8" fill="#000" opacity=".35"/>
  <path d="M40 200 L170 20" stroke="#8a6a3a" stroke-width="6" stroke-linecap="round"/>
  <path d="M170 20 l-4 22 l-6 -10 l-10 6Z" fill="#d6dde0"/>
  <path d="M160 34 l-14 -2" stroke="#d6dde0" stroke-width="3"/>
  <path d="M54 112 Q54 88 96 86 Q138 88 138 112 L146 206 H46Z" fill="url(#oilskin)"/>
  <path d="M96 94 V206" stroke="#0e151b" stroke-width="3"/>
  <path d="M60 130 Q50 150 70 160" stroke="#2e3c47" stroke-width="16" stroke-linecap="round" fill="none"/>
  <path d="M134 116 Q152 100 148 80" stroke="#2e3c47" stroke-width="16" stroke-linecap="round" fill="none"/>
  <circle cx="96" cy="62" r="22" fill="#e8b892"/>
  <path d="M74 66 Q76 100 96 104 Q116 100 118 66 Q108 80 96 80 Q84 80 74 66Z" fill="#d9d4cc"/>
  <path d="M86 84 Q96 90 106 84" stroke="#8a7e70" stroke-width="2" fill="none"/>
  <path d="M72 54 Q72 26 96 26 Q120 26 120 54Z" fill="#b5322a"/>
  <rect x="70" y="50" width="52" height="9" rx="4" fill="#8c231c"/>
  <circle cx="96" cy="24" r="6" fill="#d9d4cc"/>
  <path d="M86 66 h6 M100 66 h6" stroke="#2a1a10" stroke-width="3" stroke-linecap="round"/>
</svg>`;
}

/** The portrait of whichever hero is sailing. */
export function heroSvg(hero, className = '') {
  if (hero === 'diver') return diverSvg(className);
  if (hero === 'whaler') return whalerSvg(className);
  return keeperSvg(className);
}
