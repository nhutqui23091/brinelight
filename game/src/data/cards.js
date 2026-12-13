// Every card the Lantern Keeper can hold. A card is data plus a play(ctx, card) function that
// speaks the combat context's verbs (hit, block, surge, ebb, apply, draw...). Numbers live in
// `base` and, upgraded, `up`; text names them in braces so the card face shows live values.
//
// The Tide (0 to 6) is the deck's heart: Surge raises it, Ebb lowers it. At High Tide (4+) your
// attacks deal 2 more; at Low Tide (2 or less) your Block gains 2 more. Many cards do more at one end.

export const HIGH_TIDE = 4;
export const LOW_TIDE = 2;
export const TIDE_MAX = 6;

const high = (ctx) => ctx.tide >= HIGH_TIDE;
const low = (ctx) => ctx.tide <= LOW_TIDE;

export const CARDS = {
  // ---------- starter ----------
  oar_strike: {
    name: 'Oar Strike', type: 'attack', cost: 1, rarity: 'starter', target: 'enemy', art: 'oar',
    base: { dmg: 6 }, up: { dmg: 9 },
    text: 'Deal {dmg} damage.',
    play: (ctx, c) => ctx.hit(ctx.target, c.v.dmg),
  },
  brace: {
    name: 'Brace', type: 'skill', cost: 1, rarity: 'starter', target: 'self', art: 'shield',
    base: { block: 5 }, up: { block: 8 },
    text: 'Gain {block} Block.',
    play: (ctx, c) => ctx.block(c.v.block),
  },
  riptide: {
    name: 'Riptide', type: 'attack', cost: 1, rarity: 'starter', target: 'enemy', art: 'wave',
    base: { dmg: 7, n: 1 }, up: { dmg: 9, n: 2 },
    text: 'Deal {dmg} damage. Surge {n}.',
    play: (ctx, c) => { ctx.hit(ctx.target, c.v.dmg); ctx.surge(c.v.n); },
  },
  undertow: {
    name: 'Undertow', type: 'skill', cost: 1, rarity: 'starter', target: 'self', art: 'spiral',
    base: { block: 6, n: 1 }, up: { block: 9, n: 1 },
    text: 'Gain {block} Block. Ebb {n}.',
    play: (ctx, c) => { ctx.block(c.v.block); ctx.ebb(c.v.n); },
  },

  // ---------- common ----------
  harpoon: {
    name: 'Harpoon', type: 'attack', cost: 1, rarity: 'common', target: 'enemy', art: 'harpoon',
    base: { dmg: 8, s: 2 }, up: { dmg: 11, s: 3 },
    text: 'Deal {dmg} damage. Low Tide: apply {s} Soaked.',
    play: (ctx, c) => { ctx.hit(ctx.target, c.v.dmg); if (low(ctx)) ctx.apply(ctx.target, 'soaked', c.v.s); },
  },
  salt_lash: {
    name: 'Salt Lash', type: 'attack', cost: 0, rarity: 'common', target: 'enemy', art: 'lash',
    base: { dmg: 4, s: 1 }, up: { dmg: 6, s: 2 },
    text: 'Deal {dmg} damage. Apply {s} Brittle.',
    play: (ctx, c) => { ctx.hit(ctx.target, c.v.dmg); ctx.apply(ctx.target, 'brittle', c.v.s); },
  },
  squall: {
    name: 'Squall', type: 'attack', cost: 1, rarity: 'common', target: 'all', art: 'storm',
    base: { dmg: 5 }, up: { dmg: 8 },
    text: 'Deal {dmg} damage to ALL enemies.',
    play: (ctx, c) => ctx.hitAll(c.v.dmg),
  },
  gull_dive: {
    name: "Gull's Dive", type: 'attack', cost: 0, rarity: 'common', target: 'enemy', art: 'gull',
    base: { dmg: 3, d: 1 }, up: { dmg: 5, d: 1 },
    text: 'Deal {dmg} damage. Draw {d} card.',
    play: (ctx, c) => { ctx.hit(ctx.target, c.v.dmg); ctx.draw(c.v.d); },
  },
  whirlpool: {
    name: 'Whirlpool', type: 'attack', cost: 1, rarity: 'common', target: 'all', art: 'spiral',
    base: { dmg: 4, n: 2 }, up: { dmg: 7, n: 2 },
    text: 'Deal {dmg} damage to ALL enemies. Ebb {n}.',
    play: (ctx, c) => { ctx.hitAll(c.v.dmg); ctx.ebb(c.v.n); },
  },
  bilge_bash: {
    name: 'Bilge Bash', type: 'attack', cost: 1, rarity: 'common', target: 'enemy', art: 'barrel',
    base: { x: 0 }, up: { x: 4 },
    text: 'Deal damage equal to your Block (+{x}).',
    preview: (s, v) => ({ dmg: s.block + v.x, hits: 1 }),
    play: (ctx, c) => ctx.hit(ctx.target, ctx.player.block + c.v.x),
  },
  tide_chart: {
    name: 'Tide Chart', type: 'skill', cost: 0, rarity: 'common', target: 'self', art: 'chart',
    base: { n: 1, d: 1 }, up: { n: 2, d: 1 },
    text: 'Surge {n}. Draw {d} card.',
    play: (ctx, c) => { ctx.surge(c.v.n); ctx.draw(c.v.d); },
  },
  fog_bank: {
    name: 'Fog Bank', type: 'skill', cost: 1, rarity: 'common', target: 'self', art: 'fog',
    base: { block: 7, e: 1 }, up: { block: 10, e: 1 },
    text: 'Gain {block} Block. Low Tide: gain {e} Energy.',
    play: (ctx, c) => { ctx.block(c.v.block); if (low(ctx)) ctx.energy(c.v.e); },
  },
  kelp_snare: {
    name: 'Kelp Snare', type: 'skill', cost: 1, rarity: 'common', target: 'enemy', art: 'kelp',
    base: { block: 4, s: 2 }, up: { block: 6, s: 3 },
    text: 'Gain {block} Block. Apply {s} Brittle.',
    play: (ctx, c) => { ctx.block(c.v.block); ctx.apply(ctx.target, 'brittle', c.v.s); },
  },
  brine_dart: {
    name: 'Brine Dart', type: 'skill', cost: 1, rarity: 'common', target: 'enemy', art: 'drop',
    base: { s: 5 }, up: { s: 8 },
    text: 'Apply {s} Brine.',
    play: (ctx, c) => ctx.apply(ctx.target, 'brine', c.v.s),
  },
  bail_out: {
    name: 'Bail Out', type: 'skill', cost: 1, rarity: 'common', target: 'self', art: 'bucket',
    base: { n: 2, d: 2 }, up: { n: 2, d: 3 },
    text: 'Ebb {n}. Draw {d} cards.',
    play: (ctx, c) => { ctx.ebb(c.v.n); ctx.draw(c.v.d); },
  },

  ebb_jab: {
    name: 'Ebb Jab', type: 'attack', cost: 1, rarity: 'common', target: 'enemy', art: 'lash',
    base: { dmg: 7, n: 1 }, up: { dmg: 10, n: 1 },
    text: 'Deal {dmg} damage. Ebb {n}.',
    play: (ctx, c) => { ctx.hit(ctx.target, c.v.dmg); ctx.ebb(c.v.n); },
  },
  tidepool_ward: {
    name: 'Tidepool Ward', type: 'skill', cost: 1, rarity: 'common', target: 'self', art: 'drops',
    base: { block: 5, n: 1 }, up: { block: 8, n: 1 },
    text: 'Gain {block} Block. Surge {n}.',
    play: (ctx, c) => { ctx.block(c.v.block); ctx.surge(c.v.n); },
  },
  keel_strike: {
    name: 'Keel Strike', type: 'attack', cost: 2, rarity: 'common', target: 'enemy', art: 'keel',
    base: { dmg: 7 }, up: { dmg: 9 },
    text: 'Deal {dmg} damage twice.',
    preview: (s, v) => ({ dmg: v.dmg, hits: 2 }),
    play: (ctx, c) => { ctx.hit(ctx.target, c.v.dmg); ctx.hit(ctx.target, c.v.dmg); },
  },
  sea_spray: {
    name: 'Sea Spray', type: 'attack', cost: 1, rarity: 'common', target: 'all', art: 'drops',
    base: { dmg: 3, s: 1 }, up: { dmg: 5, s: 1 },
    text: 'Deal {dmg} damage to ALL enemies. Apply {s} Brittle to ALL.',
    play: (ctx, c) => { ctx.hitAll(c.v.dmg); ctx.enemies().forEach((e) => ctx.apply(e, 'brittle', c.v.s)); },
  },
  lantern_swing: {
    name: 'Lantern Swing', type: 'attack', cost: 1, rarity: 'common', target: 'enemy', art: 'lantern',
    base: { dmg: 7, d: 1 }, up: { dmg: 10, d: 1 },
    text: 'Deal {dmg} damage. High Tide: draw {d} card.',
    play: (ctx, c) => { ctx.hit(ctx.target, c.v.dmg); if (high(ctx)) ctx.draw(c.v.d); },
  },

  // ---------- uncommon ----------
  breaker: {
    name: 'Breaker', type: 'attack', cost: 2, rarity: 'uncommon', target: 'enemy', art: 'wave',
    base: { dmg: 12 }, up: { dmg: 16 },
    text: 'Deal {dmg} damage. High Tide: hits ALL enemies.',
    play: (ctx, c) => (high(ctx) ? ctx.hitAll(c.v.dmg) : ctx.hit(ctx.target, c.v.dmg)),
  },
  anchor_drop: {
    name: 'Anchor Drop', type: 'attack', cost: 2, rarity: 'uncommon', target: 'enemy', art: 'anchor',
    base: { dmg: 5, k: 3 }, up: { dmg: 7, k: 4 },
    text: 'Deal {dmg} damage, +{k} for each point of Tide.',
    preview: (s, v) => ({ dmg: v.dmg + v.k * s.tide, hits: 1 }),
    play: (ctx, c) => ctx.hit(ctx.target, c.v.dmg + c.v.k * ctx.tide),
  },
  cascade: {
    name: 'Cascade', type: 'attack', cost: 1, rarity: 'uncommon', target: 'enemy', art: 'drops',
    base: { dmg: 2 }, up: { dmg: 3 },
    text: 'Deal {dmg} damage once per point of Tide.',
    preview: (s, v) => ({ dmg: v.dmg, hits: s.tide }),
    play: (ctx, c) => { for (let i = 0; i < ctx.tide; i += 1) ctx.hit(ctx.target, c.v.dmg); },
  },
  tidal_chain: {
    name: 'Tidal Chain', type: 'attack', cost: 1, rarity: 'uncommon', target: 'enemy', art: 'chain',
    base: { dmg: 6, d: 2 }, up: { dmg: 9, d: 2 },
    text: 'Deal {dmg} damage. If you Surged this turn, draw {d}.',
    play: (ctx, c) => { ctx.hit(ctx.target, c.v.dmg); if (ctx.surgedThisTurn) ctx.draw(c.v.d); },
  },
  seawall: {
    name: 'Seawall', type: 'skill', cost: 2, rarity: 'uncommon', target: 'self', art: 'wall',
    base: { block: 12, x: 6 }, up: { block: 16, x: 8 },
    text: 'Gain {block} Block. High Tide: gain {x} more.',
    play: (ctx, c) => ctx.block(c.v.block + (high(ctx) ? c.v.x : 0)),
  },
  lighthouse_beam: {
    name: 'Lighthouse Beam', type: 'skill', cost: 1, rarity: 'uncommon', target: 'all', art: 'beam',
    base: { s: 2 }, up: { s: 3 },
    text: 'Apply {s} Soaked to ALL enemies.',
    play: (ctx, c) => ctx.enemies().forEach((e) => ctx.apply(e, 'soaked', c.v.s)),
  },
  moon_pull: {
    name: 'Moon Pull', type: 'skill', cost: 1, rarity: 'uncommon', target: 'self', art: 'moon',
    base: { d: 1 }, up: { d: 2 }, costUp: 0,
    text: 'Turn the Tide over (it becomes 6 minus Tide). Draw {d}.',
    play: (ctx, c) => { ctx.setTide(6 - ctx.tide); ctx.draw(c.v.d); },
  },
  brine_cloud: {
    name: 'Brine Cloud', type: 'skill', cost: 2, rarity: 'uncommon', target: 'all', art: 'cloud',
    base: { s: 6 }, up: { s: 9 },
    text: 'Apply {s} Brine to ALL enemies.',
    play: (ctx, c) => ctx.enemies().forEach((e) => ctx.apply(e, 'brine', c.v.s)),
  },
  bottle_message: {
    name: 'Bottled Note', type: 'skill', cost: 0, rarity: 'uncommon', target: 'self', art: 'bottle', exhaust: true,
    base: { d: 2 }, up: { d: 3 },
    text: 'Draw {d} cards. Exhaust.',
    play: (ctx, c) => ctx.draw(c.v.d),
  },
  patch_hull: {
    name: 'Patch the Hull', type: 'skill', cost: 1, rarity: 'uncommon', target: 'self', art: 'hammer', exhaust: true,
    base: { h: 5, block: 5 }, up: { h: 8, block: 6 },
    text: 'Heal {h} HP. Gain {block} Block. Exhaust.',
    play: (ctx, c) => { ctx.heal(c.v.h); ctx.block(c.v.block); },
  },
  high_water: {
    name: 'High Water', type: 'power', cost: 1, rarity: 'uncommon', target: 'self', art: 'rise',
    base: { n: 3 }, up: { n: 4 },
    text: 'Whenever you Surge, gain {n} Block.',
    play: (ctx, c) => ctx.addPower('highwater', c.v.n),
  },
  barnacle_hide: {
    name: 'Barnacle Hide', type: 'power', cost: 1, rarity: 'uncommon', target: 'self', art: 'shell',
    base: { n: 3 }, up: { n: 5 },
    text: 'Gain {n} Barnacles (attackers take damage).',
    play: (ctx, c) => ctx.apply(ctx.player, 'barnacles', c.v.n),
  },
  salted_blade: {
    name: 'Salted Blade', type: 'power', cost: 1, rarity: 'uncommon', target: 'self', art: 'blade',
    base: { n: 2 }, up: { n: 3 },
    text: 'Gain {n} Swell (your attacks deal more).',
    play: (ctx, c) => ctx.apply(ctx.player, 'swell', c.v.n),
  },

  rogue_wave: {
    name: 'Rogue Wave', type: 'attack', cost: 2, rarity: 'uncommon', target: 'enemy', art: 'wave',
    base: { dmg: 13, n: 2 }, up: { dmg: 17, n: 2 },
    text: 'Deal {dmg} damage. Surge {n}.',
    play: (ctx, c) => { ctx.hit(ctx.target, c.v.dmg); ctx.surge(c.v.n); },
  },
  slack_water: {
    name: 'Slack Water', type: 'skill', cost: 1, rarity: 'uncommon', target: 'self', art: 'current',
    base: { block: 6, d: 1 }, up: { block: 9, d: 2 },
    text: 'Set the Tide to 3. Gain {block} Block. Draw {d}.',
    play: (ctx, c) => { ctx.setTide(3); ctx.block(c.v.block); ctx.draw(c.v.d); },
  },
  salt_crust: {
    name: 'Salt Crust', type: 'skill', cost: 1, rarity: 'uncommon', target: 'all', art: 'shard',
    base: { block: 6, s: 1 }, up: { block: 9, s: 2 },
    text: 'Gain {block} Block. Apply {s} Soaked to ALL enemies.',
    play: (ctx, c) => { ctx.block(c.v.block); ctx.enemies().forEach((e) => ctx.apply(e, 'soaked', c.v.s)); },
  },
  drowning_grip: {
    name: 'Drowning Grip', type: 'attack', cost: 1, rarity: 'uncommon', target: 'enemy', art: 'grip',
    base: { dmg: 5 }, up: { dmg: 8 },
    text: "Deal {dmg} damage. Double the target's Brine.",
    play: (ctx, c) => { ctx.hit(ctx.target, c.v.dmg); ctx.apply(ctx.target, 'brine', ctx.status(ctx.target, 'brine')); },
  },
  flotsam: {
    name: 'Flotsam', type: 'skill', cost: 0, rarity: 'uncommon', target: 'self', art: 'barrel', exhaust: true,
    base: { e: 1, n: 1 }, up: { e: 2, n: 1 },
    text: 'Gain {e} Energy. Ebb {n}. Exhaust.',
    play: (ctx, c) => { ctx.energy(c.v.e); ctx.ebb(c.v.n); },
  },
  moonrise: {
    name: 'Moonrise', type: 'power', cost: 1, rarity: 'uncommon', target: 'self', art: 'moon',
    base: { n: 1, t: 2 }, up: { n: 2, t: 2 },
    text: 'Gain {n} Swell. Surge {t}.',
    play: (ctx, c) => { ctx.apply(ctx.player, 'swell', c.v.n); ctx.surge(c.v.t); },
  },

  // ---------- rare ----------
  capsize: {
    name: 'Capsize', type: 'attack', cost: 2, rarity: 'rare', target: 'enemy', art: 'ship', exhaust: true,
    base: { dmg: 22 }, up: { dmg: 30 },
    text: 'Deal {dmg} damage. Costs 0 at High Tide. Exhaust.',
    costFn: (ctx, base) => (high(ctx) ? 0 : base),
    play: (ctx, c) => ctx.hit(ctx.target, c.v.dmg),
  },
  maelstrom: {
    name: 'Maelstrom', type: 'attack', cost: 2, rarity: 'rare', target: 'all', art: 'storm',
    base: { dmg: 3 }, up: { dmg: 4 },
    text: 'Deal {dmg} damage to ALL enemies once per point of Tide. Ebb all Tide.',
    preview: (s, v) => ({ dmg: v.dmg, hits: s.tide }),
    play: (ctx, c) => { const t = ctx.tide; for (let i = 0; i < t; i += 1) ctx.hitAll(c.v.dmg); ctx.ebb(t); },
  },
  deep_current: {
    name: 'Deep Current', type: 'power', cost: 1, rarity: 'rare', target: 'self', art: 'current',
    base: { n: 3 }, up: { n: 5 },
    text: 'Whenever you Ebb, deal {n} damage to ALL enemies.',
    play: (ctx, c) => ctx.addPower('deepcurrent', c.v.n),
  },
  spring_tide: {
    name: 'Spring Tide', type: 'power', cost: 2, rarity: 'rare', target: 'self', art: 'moon', costUp: 1,
    base: { n: 1 }, up: { n: 1 },
    text: 'At the start of your turn, Surge {n} and draw 1 card.',
    play: (ctx, c) => ctx.addPower('springtide', c.v.n),
  },
  keepers_vigil: {
    name: "Keeper's Vigil", type: 'skill', cost: 2, rarity: 'rare', target: 'self', art: 'lantern', exhaust: true,
    base: { block: 10, e: 2 }, up: { block: 14, e: 2 },
    text: 'Gain {block} Block. Next turn gain {e} Energy. Exhaust.',
    play: (ctx, c) => { ctx.block(c.v.block); ctx.addPower('vigil', c.v.e); },
  },
  tsunami: {
    name: 'Tsunami', type: 'attack', cost: 3, rarity: 'rare', target: 'all', art: 'wave',
    base: { dmg: 14, n: 3 }, up: { dmg: 18, n: 3 },
    text: 'Surge {n}. Then deal {dmg} damage to ALL enemies.',
    play: (ctx, c) => { ctx.surge(c.v.n); ctx.hitAll(c.v.dmg); },
  },

  leviathan_call: {
    name: "Leviathan's Call", type: 'attack', cost: 3, rarity: 'rare', target: 'enemy', art: 'tooth',
    base: { dmg: 26 }, up: { dmg: 34 },
    text: 'Deal {dmg} damage. Costs 1 less for every 2 points of Tide.',
    costFn: (ctx, base) => Math.max(0, base - Math.floor(ctx.tide / 2)),
    play: (ctx, c) => ctx.hit(ctx.target, c.v.dmg),
  },
  tidewright: {
    name: 'Tidewright', type: 'power', cost: 2, rarity: 'rare', target: 'self', art: 'compass', costUp: 1,
    base: { n: 1 }, up: { n: 1 },
    text: 'Whenever you Surge or Ebb, draw {n} card (up to 3 a turn).',
    play: (ctx, c) => ctx.addPower('tidewright', c.v.n),
  },
  drown: {
    name: 'Drown', type: 'attack', cost: 2, rarity: 'rare', target: 'enemy', art: 'drop', exhaust: true,
    base: { k: 3 }, up: { k: 4 },
    text: "Deal {k} damage for each Brine on the target. Exhaust.",
    preview: (s, v) => ({ dmg: v.k * s.brine, hits: 1 }),
    play: (ctx, c) => ctx.hit(ctx.target, c.v.k * ctx.status(ctx.target, 'brine')),
  },
  black_pearl: {
    name: 'Black Pearl', type: 'skill', cost: 0, rarity: 'rare', target: 'self', art: 'pearl', exhaust: true,
    base: { e: 2, d: 2 }, up: { e: 3, d: 2 },
    text: 'Gain {e} Energy. Draw {d} cards. Exhaust.',
    play: (ctx, c) => { ctx.energy(c.v.e); ctx.draw(c.v.d); },
  },

  // ---------- the Keeper's own cards ----------
  lamp_flare: {
    name: 'Lamp Flare', type: 'attack', cost: 1, rarity: 'common', hero: 'keeper', target: 'enemy', art: 'lantern',
    base: { dmg: 7, block: 4 }, up: { dmg: 10, block: 6 },
    text: 'Deal {dmg} damage. If you Surged this turn, gain {block} Block.',
    play: (ctx, c) => { ctx.hit(ctx.target, c.v.dmg); if (ctx.surgedThisTurn) ctx.block(c.v.block); },
  },
  night_watch: {
    name: 'Night Watch', type: 'skill', cost: 1, rarity: 'common', hero: 'keeper', target: 'self', art: 'shield',
    base: { block: 6, d: 1 }, up: { block: 9, d: 1 },
    text: 'Gain {block} Block. High Tide: draw {d} card.',
    play: (ctx, c) => { ctx.block(c.v.block); if (high(ctx)) ctx.draw(c.v.d); },
  },
  trim_the_wick: {
    name: 'Trim the Wick', type: 'skill', cost: 0, rarity: 'common', hero: 'keeper', target: 'self', art: 'rise', exhaust: true,
    base: { n: 2 }, up: { n: 3 },
    text: 'Surge {n}. Exhaust.',
    play: (ctx, c) => ctx.surge(c.v.n),
  },
  searchlight: {
    name: 'Searchlight Sweep', type: 'attack', cost: 2, rarity: 'uncommon', hero: 'keeper', target: 'all', art: 'beam',
    base: { dmg: 8, s: 1 }, up: { dmg: 11, s: 1 },
    text: 'Deal {dmg} damage to ALL enemies. High Tide: apply {s} Brittle to ALL.',
    play: (ctx, c) => { ctx.hitAll(c.v.dmg); if (high(ctx)) ctx.enemies().forEach((e) => ctx.apply(e, 'brittle', c.v.s)); },
  },
  storm_lantern: {
    name: 'Storm Lantern', type: 'attack', cost: 1, rarity: 'uncommon', hero: 'keeper', target: 'enemy', art: 'storm',
    base: { dmg: 5, k: 3 }, up: { dmg: 7, k: 4 },
    text: 'Deal {dmg} damage, +{k} for each point of Tide above 3.',
    preview: (s, v) => ({ dmg: v.dmg + v.k * Math.max(0, s.tide - 3), hits: 1 }),
    play: (ctx, c) => ctx.hit(ctx.target, c.v.dmg + c.v.k * Math.max(0, ctx.tide - 3)),
  },
  keepers_resolve: {
    name: "Keeper's Resolve", type: 'skill', cost: 1, rarity: 'uncommon', hero: 'keeper', target: 'self', art: 'bell',
    base: { block: 7, n: 1 }, up: { block: 10, n: 1 },
    text: 'Gain {block} Block. High Tide: gain {n} Swell.',
    play: (ctx, c) => { ctx.block(c.v.block); if (high(ctx)) ctx.apply(ctx.player, 'swell', c.v.n); },
  },
  spring_crash: {
    name: 'Spring Tide Crash', type: 'attack', cost: 2, rarity: 'rare', hero: 'keeper', target: 'enemy', art: 'wave',
    base: { dmg: 14 }, up: { dmg: 19 },
    text: 'Raise the Tide to 6. Deal {dmg} damage.',
    preview: (s, v) => ({ dmg: v.dmg + (s.tide >= HIGH_TIDE ? 0 : 2), hits: 1 }),
    play: (ctx, c) => { if (ctx.tide < 6) ctx.surge(6 - ctx.tide); ctx.hit(ctx.target, c.v.dmg); },
  },
  last_light: {
    name: 'Last Light', type: 'attack', cost: 2, rarity: 'rare', hero: 'keeper', target: 'all', art: 'moon',
    base: { k: 3 }, up: { k: 4 },
    text: 'Deal {k} damage to ALL enemies for each point of Tide. The Tide falls to 0.',
    preview: (s, v) => ({ dmg: v.k * s.tide, hits: 1 }),
    play: (ctx, c) => { const t = ctx.tide; if (t > 0) ctx.hitAll(c.v.k * t); ctx.setTide(0); },
  },

  // ---------- the Diver's own cards (only the Diver finds these) ----------
  spear_jab: {
    name: 'Spear Jab', type: 'attack', cost: 1, rarity: 'starter', hero: 'diver', target: 'enemy', art: 'harpoon',
    base: { dmg: 5, s: 1 }, up: { dmg: 7, s: 2 },
    text: 'Deal {dmg} damage. Apply {s} Brine.',
    play: (ctx, c) => { ctx.hit(ctx.target, c.v.dmg); ctx.apply(ctx.target, 'brine', c.v.s); },
  },
  bubble_screen: {
    name: 'Bubble Screen', type: 'skill', cost: 1, rarity: 'common', hero: 'diver', target: 'all', art: 'drops',
    base: { block: 5, s: 2 }, up: { block: 7, s: 3 },
    text: 'Gain {block} Block. Apply {s} Brine to ALL enemies.',
    play: (ctx, c) => { ctx.block(c.v.block); ctx.enemies().forEach((e) => ctx.apply(e, 'brine', c.v.s)); },
  },
  deep_breath: {
    name: 'Deep Breath', type: 'skill', cost: 0, rarity: 'common', hero: 'diver', target: 'self', art: 'cloud',
    base: { n: 1, block: 4 }, up: { n: 1, block: 7 },
    text: 'Ebb {n}. Gain {block} Block.',
    play: (ctx, c) => { ctx.ebb(c.v.n); ctx.block(c.v.block); },
  },
  toxic_bloom: {
    name: 'Toxic Bloom', type: 'skill', cost: 1, rarity: 'uncommon', hero: 'diver', target: 'all', art: 'kelp',
    base: { s: 3 }, up: { s: 4 },
    text: 'Apply {s} Brine to ALL enemies. Low Tide: twice.',
    play: (ctx, c) => { const n = low(ctx) ? 2 : 1; for (let i = 0; i < n; i += 1) ctx.enemies().forEach((e) => ctx.apply(e, 'brine', c.v.s)); },
  },
  pressure_spike: {
    name: 'Pressure Spike', type: 'attack', cost: 1, rarity: 'uncommon', hero: 'diver', target: 'enemy', art: 'shard',
    base: { dmg: 4, k: 1 }, up: { dmg: 6, k: 2 },
    text: 'Deal {dmg} damage, +{k} for each Brine on the target.',
    preview: (s, v) => ({ dmg: v.dmg + v.k * s.brine, hits: 1 }),
    play: (ctx, c) => ctx.hit(ctx.target, c.v.dmg + c.v.k * ctx.status(ctx.target, 'brine')),
  },
  abyssal_lunge: {
    name: 'Abyssal Lunge', type: 'attack', cost: 2, rarity: 'uncommon', hero: 'diver', target: 'enemy', art: 'harpoon',
    base: { dmg: 9 }, up: { dmg: 12 },
    text: 'Deal {dmg} damage. Low Tide: deal it twice.',
    preview: (s, v) => ({ dmg: v.dmg, hits: s.tide <= LOW_TIDE ? 2 : 1 }),
    play: (ctx, c) => { ctx.hit(ctx.target, c.v.dmg); if (low(ctx)) ctx.hit(ctx.target, c.v.dmg); },
  },
  crushing_depth: {
    name: 'Crushing Depth', type: 'power', cost: 2, rarity: 'rare', hero: 'diver', target: 'self', art: 'anchor',
    base: { s: 2 }, up: { s: 3 },
    text: 'At the start of your turn, apply {s} Brine to ALL enemies.',
    play: (ctx, c) => ctx.addPower('crushing', c.v.s),
  },
  red_tide: {
    name: 'Red Tide', type: 'skill', cost: 2, rarity: 'rare', hero: 'diver', target: 'all', art: 'drop', exhaust: true, costUp: 1,
    base: {}, up: {},
    text: 'Double the Brine on ALL enemies. Exhaust.',
    play: (ctx) => ctx.enemies().forEach((e) => ctx.apply(e, 'brine', ctx.status(e, 'brine'))),
  },

  // ---------- the Whaler's own cards ----------
  twin_tines: {
    name: 'Twin Tines', type: 'attack', cost: 1, rarity: 'starter', hero: 'whaler', target: 'enemy', art: 'harpoon',
    base: { dmg: 3 }, up: { dmg: 5 },
    text: 'Deal {dmg} damage twice.',
    preview: (s, v) => ({ dmg: v.dmg, hits: 2 }),
    play: (ctx, c) => { ctx.hit(ctx.target, c.v.dmg); ctx.hit(ctx.target, c.v.dmg); },
  },
  gaff_hook: {
    name: 'Gaff Hook', type: 'attack', cost: 1, rarity: 'starter', hero: 'whaler', target: 'enemy', art: 'anchor',
    base: { dmg: 6, s: 1 }, up: { dmg: 8, s: 2 },
    text: 'Deal {dmg} damage. Apply {s} Brittle.',
    play: (ctx, c) => { ctx.hit(ctx.target, c.v.dmg); ctx.apply(ctx.target, 'brittle', c.v.s); },
  },
  flurry: {
    name: 'Flurry of Tines', type: 'attack', cost: 1, rarity: 'common', hero: 'whaler', target: 'enemy', art: 'drops',
    base: { dmg: 2 }, up: { dmg: 3 },
    text: 'Deal {dmg} damage 3 times.',
    preview: (s, v) => ({ dmg: v.dmg, hits: 3 }),
    play: (ctx, c) => { for (let i = 0; i < 3; i += 1) ctx.hit(ctx.target, c.v.dmg); },
  },
  war_chant: {
    name: 'Sea Shanty', type: 'skill', cost: 1, rarity: 'common', hero: 'whaler', target: 'self', art: 'bell',
    base: { block: 5, n: 1 }, up: { block: 7, n: 1 },
    text: 'Gain {block} Block. Gain {n} Swell.',
    play: (ctx, c) => { ctx.block(c.v.block); ctx.apply(ctx.player, 'swell', c.v.n); },
  },
  barrage: {
    name: 'Harpoon Barrage', type: 'attack', cost: 2, rarity: 'uncommon', hero: 'whaler', target: 'enemy', art: 'harpoon',
    base: { dmg: 3 }, up: { dmg: 4 },
    text: 'Deal {dmg} damage 4 times.',
    preview: (s, v) => ({ dmg: v.dmg, hits: 4 }),
    play: (ctx, c) => { for (let i = 0; i < 4; i += 1) ctx.hit(ctx.target, c.v.dmg); },
  },
  rising_fury: {
    name: 'Rising Fury', type: 'power', cost: 1, rarity: 'uncommon', hero: 'whaler', target: 'self', art: 'rise', costUp: 0,
    base: { n: 1 }, up: { n: 1 },
    text: 'At the start of your turn, gain {n} Swell.',
    play: (ctx, c) => ctx.addPower('fury', c.v.n),
  },
  killing_blow: {
    name: 'Killing Blow', type: 'attack', cost: 3, rarity: 'rare', hero: 'whaler', target: 'enemy', art: 'tooth',
    base: { dmg: 20 }, up: { dmg: 27 },
    text: 'Deal {dmg} damage. Costs 1 less for each attack played this turn.',
    costFn: (combat, base) => Math.max(0, base - combat.attacksThisTurn),
    play: (ctx, c) => ctx.hit(ctx.target, c.v.dmg),
  },
  whirling_harpoon: {
    name: 'Whirling Harpoon', type: 'attack', cost: 2, rarity: 'rare', hero: 'whaler', target: 'all', art: 'spiral',
    base: { dmg: 5 }, up: { dmg: 7 },
    text: 'Deal {dmg} damage to ALL enemies twice.',
    preview: (s, v) => ({ dmg: v.dmg, hits: 2 }),
    play: (ctx, c) => { ctx.hitAll(c.v.dmg); ctx.hitAll(c.v.dmg); },
  },

  // ---------- curse (from events) ----------
  waterlogged: {
    name: 'Waterlogged', type: 'curse', cost: -1, rarity: 'curse', target: 'none', art: 'drop', unplayable: true,
    base: {}, up: {},
    text: 'Unplayable. A soggy weight in your pack.',
    play: () => {},
  },
};

export const STARTER_DECK = ['oar_strike', 'oar_strike', 'oar_strike', 'oar_strike', 'brace', 'brace', 'brace', 'brace', 'riptide', 'undertow'];

export const RARITY_WEIGHTS = {
  normal: [['common', 60], ['uncommon', 34], ['rare', 6]],
  elite: [['common', 40], ['uncommon', 45], ['rare', 15]],
  boss: [['rare', 1]],
  shop: [['common', 45], ['uncommon', 40], ['rare', 15]],
};

export const CARD_PRICE = { common: 50, uncommon: 75, rare: 140, starter: 40, curse: 0 };

/** Card values for one copy, upgraded or not. */
export function cardValues(id, upgraded) {
  const def = CARDS[id];
  return upgraded ? { ...def.base, ...def.up } : { ...def.base };
}

/** The printed cost of one copy (before High Tide discounts and the like). */
export function cardCost(id, upgraded) {
  const def = CARDS[id];
  return upgraded && def.costUp !== undefined ? def.costUp : def.cost;
}

export function cardName(id, upgraded) {
  return CARDS[id].name + (upgraded ? '+' : '');
}

export function cardsOfRarity(rarity, hero = 'keeper') {
  // Shared cards plus the hero's own: a card marked for one hero never turns up for the other.
  return Object.keys(CARDS).filter((id) => CARDS[id].rarity === rarity && (!CARDS[id].hero || CARDS[id].hero === hero));
}
