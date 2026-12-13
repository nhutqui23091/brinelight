// Bottled Tides: one-shot flasks the Keeper carries in three belt slots. Drunk during your turn for
// free (no Energy), they turn a bad draw around. Won after fights (always after an elite), sold in
// the drifting shops. Each uses the same combat verbs a card does, so none needs a target: the ones
// that strike, strike ALL.

export const POTION_SLOTS = 3;
export const POTION_KEYS = ['q', 'w', 'r'];

export const POTIONS = {
  storm_flask: {
    name: 'Storm in a Flask', color: '#7fd0ff', rarity: 'common',
    text: 'Deal 10 damage to ALL enemies.',
    use: (ctx) => ctx.hitAll(10),
  },
  deep_draught: {
    name: 'Deep Draught', color: '#5aa9e0', rarity: 'common',
    text: 'Gain 12 Block.',
    use: (ctx) => ctx.block(12, true),
  },
  kelp_salve: {
    name: 'Kelp Salve', color: '#7fcf8a', rarity: 'common',
    text: 'Heal 12 HP.',
    use: (ctx) => ctx.heal(12),
  },
  moon_tonic: {
    name: 'Moon Tonic', color: '#d8d2ff', rarity: 'uncommon',
    text: 'Surge 3. Draw 2 cards.',
    use: (ctx) => { ctx.surge(3); ctx.draw(2); },
  },
  lantern_oil: {
    name: 'Lantern Oil', color: '#ffc861', rarity: 'uncommon',
    text: 'Gain 2 Energy.',
    use: (ctx) => ctx.energy(2),
  },
  brine_vial: {
    name: 'Vial of Brine', color: '#4fd6b8', rarity: 'uncommon',
    text: 'Apply 6 Brine to ALL enemies.',
    use: (ctx) => ctx.enemies().forEach((e) => ctx.apply(e, 'brine', 6)),
  },
  siren_tear: {
    name: "Siren's Tear", color: '#ff8fb8', rarity: 'rare',
    text: 'Apply 3 Soaked and 3 Brittle to ALL enemies.',
    use: (ctx) => ctx.enemies().forEach((e) => { ctx.apply(e, 'soaked', 3); ctx.apply(e, 'brittle', 3); }),
  },
};

export const POTION_PRICE = { common: 45, uncommon: 65, rare: 90 };

/** A random potion, rarer ones less often. */
export function rollPotion(rng) {
  const rarity = rng.weighted([['common', 60], ['uncommon', 32], ['rare', 8]]);
  return rng.pick(Object.keys(POTIONS).filter((id) => POTIONS[id].rarity === rarity));
}

/** Adds a potion to the belt; false when all slots are full. */
export function addPotion(run, id) {
  if (!id || run.potions.length >= POTION_SLOTS) return false;
  run.potions.push(id);
  return true;
}
