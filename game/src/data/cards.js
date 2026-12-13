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
    play: (ctx, c) => ctx.hit(ctx.target, c.v.dmg + c.v.k * ctx.tide),
  },
  cascade: {
    name: 'Cascade', type: 'attack', cost: 1, rarity: 'uncommon', target: 'enemy', art: 'drops',
    base: { dmg: 2 }, up: { dmg: 3 },
    text: 'Deal {dmg} damage once per point of Tide.',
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

export function cardsOfRarity(rarity) {
  return Object.keys(CARDS).filter((id) => CARDS[id].rarity === rarity);
}
