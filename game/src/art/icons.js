// Small line-art glyphs, all on a 64x64 grid, for card art, intents, statuses, keepsakes and the
// rooms of the sea chart. Strokes use currentColor so CSS tints them per card type or room.

const P = {
  // card art
  oar: '<path d="M14 52 L46 16"/><path d="M42 12 q12 -4 12 8 l-6 6 q-10 2 -6 -14Z" fill="currentColor" fill-opacity=".25"/><path d="M10 48 l8 8"/>',
  shield: '<path d="M32 8 L52 16 V32 Q52 48 32 58 Q12 48 12 32 V16Z" fill="currentColor" fill-opacity=".18"/><path d="M32 18 V48 M22 30 H42"/>',
  wave: '<path d="M6 40 Q16 22 28 30 Q36 36 34 24 Q32 12 46 12 Q58 14 58 26" /><path d="M6 52 Q20 44 32 52 T58 52"/><path d="M6 40 Q20 46 34 40" opacity=".6"/>',
  spiral: '<path d="M32 32 m0 -3 a3 3 0 1 1 -3 3 a8 8 0 0 1 8 -8 a12 12 0 0 1 12 12 a17 17 0 0 1 -17 17 a22 22 0 0 1 -22 -22"/>',
  harpoon: '<path d="M10 54 L50 14"/><path d="M50 14 l-12 2 M50 14 l-2 12"/><path d="M38 22 l8 4" /><circle cx="14" cy="50" r="4"/>',
  lash: '<path d="M10 50 Q24 10 40 30 Q52 46 56 14"/><circle cx="56" cy="12" r="3" fill="currentColor"/>',
  storm: '<path d="M16 30 a10 10 0 0 1 10 -12 a12 12 0 0 1 22 4 a8 8 0 0 1 0 16 H18 a8 8 0 0 1 -2 -8Z" fill="currentColor" fill-opacity=".18"/><path d="M30 40 l-6 10 h8 l-6 10"/><path d="M44 42 l-3 6"/>',
  gull: '<path d="M6 30 Q18 18 32 32 Q46 18 58 30"/><path d="M32 32 v6"/>',
  barrel: '<rect x="16" y="10" width="32" height="44" rx="10" fill="currentColor" fill-opacity=".18"/><path d="M16 22 H48 M16 42 H48"/>',
  chart: '<rect x="10" y="12" width="44" height="40" rx="3" fill="currentColor" fill-opacity=".14"/><path d="M14 40 Q24 20 32 34 T50 24"/><path d="M44 46 l6 -6 m0 6 l-6 -6"/>',
  fog: '<path d="M8 24 H44 M14 34 H56 M8 44 H40 M20 54 H50"/>',
  kelp: '<path d="M20 58 Q12 40 22 28 Q30 18 22 6"/><path d="M36 58 Q46 42 36 30 Q28 20 38 8"/><path d="M22 34 q-8 -2 -10 -8 M37 30 q8 -2 10 -8"/>',
  drop: '<path d="M32 8 Q48 30 48 40 a16 16 0 0 1 -32 0 Q16 30 32 8Z" fill="currentColor" fill-opacity=".2"/><path d="M26 42 a6 6 0 0 0 6 6"/>',
  drops: '<path d="M18 14 q8 12 0 18 q-8 -6 0 -18Z M42 10 q8 12 0 18 q-8 -6 0 -18Z M30 34 q8 12 0 18 q-8 -6 0 -18Z" fill="currentColor" fill-opacity=".25"/>',
  bucket: '<path d="M14 22 H50 L44 56 H20Z" fill="currentColor" fill-opacity=".18"/><path d="M14 22 Q32 2 50 22"/><path d="M24 34 q4 6 0 10 M38 30 q4 6 0 10"/>',
  anchor: '<circle cx="32" cy="12" r="5"/><path d="M32 17 V56 M22 26 H42"/><path d="M10 40 Q12 56 32 56 Q52 56 54 40"/><path d="M10 40 l-4 6 m4 -6 l6 4 M54 40 l4 6 m-4 -6 l-6 4"/>',
  chain: '<rect x="8" y="24" width="22" height="14" rx="7"/><rect x="24" y="26" width="22" height="14" rx="7" transform="rotate(-10 35 33)"/><rect x="38" y="22" width="20" height="14" rx="7"/>',
  wall: '<path d="M8 54 V24 H56 V54"/><path d="M8 34 H56 M8 44 H56 M20 24 V34 M36 24 V34 M28 34 V44 M44 34 V44 M18 44 V54 M40 44 V54"/><path d="M6 20 Q20 10 32 18 T58 16"/>',
  beam: '<path d="M26 58 L30 24 H38 L42 58Z" fill="currentColor" fill-opacity=".18"/><rect x="28" y="14" width="12" height="10"/><path d="M40 18 L60 8 M40 20 L62 22 M28 18 L6 8 M28 20 L4 22" opacity=".8"/>',
  moon: '<path d="M40 8 A24 24 0 1 0 56 42 A18 18 0 1 1 40 8Z" fill="currentColor" fill-opacity=".22"/><path d="M8 54 Q20 48 32 54 T58 54"/>',
  cloud: '<path d="M14 40 a10 10 0 0 1 6 -18 a14 14 0 0 1 26 0 a9 9 0 0 1 4 18Z" fill="currentColor" fill-opacity=".2"/><path d="M22 48 l-2 6 M32 48 l-2 6 M42 48 l-2 6"/>',
  bottle: '<path d="M26 6 H38 V18 Q48 24 48 36 V54 H16 V36 Q16 24 26 18Z" fill="currentColor" fill-opacity=".16"/><path d="M22 36 H42 M22 44 H38"/>',
  hammer: '<path d="M18 22 L36 8 L46 18 L32 32Z" fill="currentColor" fill-opacity=".2"/><path d="M34 26 L12 54"/>',
  rise: '<path d="M8 52 Q20 44 32 52 T58 52"/><path d="M32 42 V10 M22 20 L32 10 L42 20"/>',
  shell: '<path d="M32 54 L10 30 Q12 10 32 10 Q52 10 54 30Z" fill="currentColor" fill-opacity=".18"/><path d="M32 54 L22 14 M32 54 V10 M32 54 L42 14"/>',
  blade: '<path d="M14 50 L48 10 L54 16 L20 54Z" fill="currentColor" fill-opacity=".2"/><path d="M10 46 l10 10 M16 58 l-8 -8"/>',
  ship: '<path d="M8 40 H56 L48 52 H16Z" fill="currentColor" fill-opacity=".2"/><path d="M32 40 V8 L50 34 H32"/><path d="M32 12 L18 34 H32"/>',
  current: '<path d="M6 20 Q18 12 30 20 T56 20 M6 34 Q18 26 30 34 T56 34 M6 48 Q18 40 30 48 T56 48"/><path d="M50 14 l6 6 l-6 6"/>',
  keel: '<path d="M4 24 H60 Q56 40 32 42 Q8 40 4 24Z" fill="currentColor" fill-opacity=".22"/><path d="M27 42 L32 60 L37 42"/><path d="M14 24 V14 M50 24 V16 M4 12 Q16 6 28 12" opacity=".8"/>',
  grip: '<path d="M18 58 V34 Q18 26 24 26 V14 Q24 10 28 10 Q32 10 32 14 V26 V10 Q32 6 36 6 Q40 6 40 10 V26 V14 Q40 10 44 10 Q48 10 48 14 V40 Q48 54 34 58Z" fill="currentColor" fill-opacity=".2"/><path d="M6 44 Q14 38 22 44 M42 50 Q50 44 58 50"/>',
  pearl: '<path d="M8 40 Q32 64 56 40 Q32 50 8 40Z" fill="currentColor" fill-opacity=".2"/><circle cx="32" cy="30" r="12" fill="currentColor" fill-opacity=".55"/><circle cx="27" cy="25" r="3"/>',
  lantern: '<path d="M26 8 H38 M32 8 V14"/><path d="M20 16 H44 L40 50 H24Z" fill="currentColor" fill-opacity=".2"/><ellipse cx="32" cy="34" rx="5" ry="9"/><path d="M18 54 H46"/>',
  // intents
  attack: '<path d="M14 50 L44 12 L52 12 L52 20 L18 54Z" fill="currentColor" fill-opacity=".9"/><path d="M10 44 L24 58 M14 56 L8 62"/>',
  defend: '<path d="M32 6 L54 14 V32 Q54 50 32 60 Q10 50 10 32 V14Z" fill="currentColor" fill-opacity=".9"/>',
  buff: '<path d="M32 6 L54 30 H40 V58 H24 V30 H10Z" fill="currentColor" fill-opacity=".9"/>',
  debuff: '<path d="M32 58 L10 34 H24 V6 H40 V34 H54Z" fill="currentColor" fill-opacity=".9"/>',
  summon: '<circle cx="22" cy="26" r="10" fill="currentColor"/><circle cx="44" cy="26" r="10" fill="currentColor"/><path d="M8 56 Q22 38 36 56 M30 56 Q44 38 58 56" fill="currentColor"/>',
  charge: '<path d="M36 4 L14 36 H30 L26 60 L50 26 H34Z" fill="currentColor" fill-opacity=".95"/>',
  unknown: '<path d="M22 22 Q22 10 32 10 Q44 10 44 22 Q44 30 34 34 V42"/><circle cx="34" cy="52" r="3" fill="currentColor"/>',
  // statuses
  swell: '<path d="M32 6 L54 30 H40 V58 H24 V30 H10Z" fill="currentColor"/>',
  barnacles: '<path d="M10 54 L20 22 L30 54 M28 54 L38 14 L48 54 M44 54 L52 34 L58 54" fill="currentColor" fill-opacity=".5"/>',
  soaked: '<path d="M32 6 Q50 30 50 40 a18 18 0 0 1 -36 0 Q14 30 32 6Z" fill="currentColor"/>',
  brittle: '<path d="M10 14 L30 30 L22 36 L46 56 M38 8 L32 26 L54 30" stroke-width="5"/>',
  brine: '<circle cx="32" cy="36" r="18" fill="currentColor" fill-opacity=".85"/><circle cx="24" cy="30" r="4" fill="#0b1a24"/><circle cx="38" cy="40" r="3" fill="#0b1a24"/>',
  block: '<path d="M32 6 L54 14 V32 Q54 50 32 60 Q10 50 10 32 V14Z" fill="currentColor"/>',
  // keepsakes
  compass: '<circle cx="32" cy="32" r="22" fill="currentColor" fill-opacity=".18"/><path d="M32 14 L38 32 L32 50 L26 32Z" fill="currentColor"/>',
  jar: '<path d="M22 10 H42 V18 Q50 22 50 34 V54 H14 V34 Q14 22 22 18Z" fill="currentColor" fill-opacity=".2"/><path d="M20 38 H44"/>',
  lens: '<circle cx="28" cy="28" r="16" fill="currentColor" fill-opacity=".18"/><path d="M40 40 L56 56 M22 22 L30 34 L26 40"/>',
  flask: '<path d="M26 8 H38 V24 L52 52 Q54 58 46 58 H18 Q10 58 12 52 L26 24Z" fill="currentColor" fill-opacity=".2"/><path d="M18 46 H46"/>',
  glass: '<path d="M18 8 H46 M18 56 H46 M22 8 Q22 30 32 32 Q42 34 42 56 M42 8 Q42 30 32 32 Q22 34 22 56"/>',
  tooth: '<path d="M16 10 Q32 4 48 10 Q50 30 40 56 Q34 44 32 36 Q30 44 24 56 Q14 30 16 10Z" fill="currentColor" fill-opacity=".25"/>',
  bell: '<path d="M32 8 Q16 10 16 34 V44 H48 V34 Q48 10 32 8Z" fill="currentColor" fill-opacity=".22"/><path d="M10 46 H54"/><circle cx="32" cy="52" r="4"/>',
  crown: '<path d="M10 48 L14 18 L24 32 L32 12 L40 32 L50 18 L54 48Z" fill="currentColor" fill-opacity=".25"/><path d="M10 54 H54"/>',
  scale: '<path d="M32 8 Q54 20 50 38 Q46 54 32 58 Q18 54 14 38 Q10 20 32 8Z" fill="currentColor" fill-opacity=".2"/><path d="M20 30 Q32 40 44 30 M22 42 Q32 50 42 42"/>',
  shard: '<path d="M22 8 L46 16 L52 40 L30 58 L12 34Z" fill="currentColor" fill-opacity=".22"/><path d="M22 8 L30 30 L52 40 M30 30 L12 34"/>',
  feather: '<path d="M50 8 Q20 14 14 52 L50 8Z" fill="currentColor" fill-opacity=".2"/><path d="M50 8 L10 58 M30 30 l-8 -2 M36 22 l-6 -4 M24 38 l-8 0"/>',
  // rooms
  fight: '<path d="M12 52 L44 14 L50 14 L50 20 L18 56Z M52 52 L20 14 L14 14 L14 20 L46 56Z" fill="currentColor" fill-opacity=".9"/>',
  elite: '<path d="M10 22 Q32 4 54 22 Q58 44 32 60 Q6 44 10 22Z" fill="currentColor" fill-opacity=".9"/><circle cx="24" cy="30" r="5" fill="#0b1a24"/><circle cx="40" cy="30" r="5" fill="#0b1a24"/><path d="M24 46 h16" stroke="#0b1a24"/>',
  rest: '<path d="M32 10 Q44 26 38 36 Q46 32 44 22 Q56 36 46 50 H18 Q8 36 20 22 Q20 32 26 36 Q20 22 32 10Z" fill="currentColor" fill-opacity=".9"/><path d="M12 56 L52 50 M12 50 L52 56"/>',
  shop: '<path d="M14 24 H50 L46 56 H18Z" fill="currentColor" fill-opacity=".9"/><path d="M24 24 Q24 10 32 10 Q40 10 40 24"/><circle cx="32" cy="40" r="5" fill="#0b1a24"/>',
  event: '<path d="M22 22 Q22 8 33 8 Q46 8 46 21 Q46 30 35 35 V42" stroke-width="6"/><circle cx="35" cy="53" r="4" fill="currentColor"/>',
  treasure: '<rect x="10" y="26" width="44" height="28" rx="3" fill="currentColor" fill-opacity=".9"/><path d="M10 26 Q32 8 54 26"/><rect x="28" y="32" width="8" height="10" fill="#0b1a24"/>',
  boss: '<path d="M8 40 Q14 12 32 10 Q50 12 56 40 Q46 58 32 58 Q18 58 8 40Z" fill="currentColor" fill-opacity=".9"/><path d="M18 34 l8 4 M46 34 l-8 4" stroke="#0b1a24" stroke-width="5"/><path d="M20 46 l4 6 l4 -6 l4 6 l4 -6 l4 6 l4 -6" stroke="#0b1a24"/>',
  energy: '<path d="M36 4 L14 36 H30 L26 60 L50 26 H34Z" fill="currentColor"/>',
  deck: '<rect x="12" y="14" width="30" height="42" rx="4" fill="currentColor" fill-opacity=".3"/><rect x="20" y="8" width="30" height="42" rx="4" fill="currentColor" fill-opacity=".6"/>',
  discard: '<rect x="14" y="14" width="30" height="42" rx="4" transform="rotate(-12 29 35)" fill="currentColor" fill-opacity=".3"/><rect x="22" y="10" width="30" height="42" rx="4" transform="rotate(10 37 31)" fill="currentColor" fill-opacity=".6"/>',
  heart: '<path d="M32 56 Q8 40 8 24 Q8 10 20 10 Q28 10 32 18 Q36 10 44 10 Q56 10 56 24 Q56 40 32 56Z" fill="currentColor"/>',
  coin: '<circle cx="32" cy="32" r="22" fill="currentColor"/><circle cx="32" cy="32" r="15" fill="none" stroke="#7a5200" stroke-width="3"/>',
  map: '<path d="M8 14 L24 8 L40 14 L56 8 V50 L40 56 L24 50 L8 56Z" fill="currentColor" fill-opacity=".2"/><path d="M24 8 V50 M40 14 V56"/>',
  sound: '<path d="M10 24 H20 L34 12 V52 L20 40 H10Z" fill="currentColor"/><path d="M42 22 Q48 32 42 42 M48 16 Q58 32 48 48"/>',
  mute: '<path d="M10 24 H20 L34 12 V52 L20 40 H10Z" fill="currentColor"/><path d="M42 24 L56 40 M56 24 L42 40"/>',
};

export function icon(name, className = '') {
  const body = P[name] ?? P.unknown;
  return `<svg class="ico ${className}" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

/** The intent glyph for an intent kind such as attack_debuff: its first part decides the icon. */
export function intentIcon(kind) {
  const main = kind.split('_')[0];
  return icon(main);
}
