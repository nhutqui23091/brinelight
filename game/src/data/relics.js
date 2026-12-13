// Keepsakes: trinkets washed up on the shore. Each one hooks into a moment of combat or the run
// (combatStart, turnStart, afterCombat, onSurge, onPickup...). The combat engine calls the hooks.

export const RELICS = {
  keepers_lantern: {
    name: "Keeper's Lantern", glyph: 'lantern', rarity: 'starter',
    text: 'At the end of each combat, heal 6 HP.',
    afterCombat: (run) => { run.hp = Math.min(run.maxHp, run.hp + 6); },
  },
  brass_helmet: {
    name: 'Brass Helmet', glyph: 'bell', rarity: 'starter',
    text: 'At the start of each combat, apply 3 Brine to ALL enemies.',
    combatStart: (ctx) => ctx.enemies().forEach((e) => ctx.apply(e, 'brine', 3)),
  },
  whalebone_charm: {
    name: 'Whalebone Charm', glyph: 'tooth', rarity: 'starter',
    text: 'At the start of each combat, gain 1 Swell.',
    combatStart: (ctx) => ctx.apply(ctx.player, 'swell', 1),
  },
  brass_compass: {
    name: 'Brass Compass', glyph: 'compass', rarity: 'common',
    text: 'At the start of each combat, Surge 1.',
    combatStart: (ctx) => ctx.surge(1),
  },
  salt_jar: {
    name: 'Salt Jar', glyph: 'jar', rarity: 'common',
    text: 'At the start of each combat, apply 1 Soaked to ALL enemies.',
    combatStart: (ctx) => ctx.enemies().forEach((e) => ctx.apply(e, 'soaked', 1)),
  },
  cracked_lens: {
    name: 'Cracked Lens', glyph: 'lens', rarity: 'common',
    text: 'Your first attack each combat deals 8 more damage.',
    firstAttackBonus: 8,
  },
  lantern_oil: {
    name: 'Flask of Lamp Oil', glyph: 'flask', rarity: 'common',
    text: 'Gain 1 extra Energy on your first turn of each combat.',
    turnStart: (ctx, turn) => { if (turn === 1) ctx.energy(1); },
  },
  storm_glass: {
    name: 'Storm Glass', glyph: 'glass', rarity: 'common',
    text: 'Draw 2 extra cards on your first turn of each combat.',
    turnStart: (ctx, turn) => { if (turn === 1) ctx.draw(2); },
  },
  whale_tooth: {
    name: 'Whale Tooth', glyph: 'tooth', rarity: 'uncommon',
    text: 'Start each combat with 1 Swell.',
    combatStart: (ctx) => ctx.apply(ctx.player, 'swell', 1),
  },
  tide_bell: {
    name: 'Tide Bell', glyph: 'bell', rarity: 'uncommon',
    text: 'Once a turn, when the Tide reaches 0 or 6, gain 1 Energy.',
    onTideEdge: (ctx) => ctx.energy(1),
  },
  coral_crown: {
    name: 'Coral Crown', glyph: 'crown', rarity: 'rare',
    text: 'Gain 1 Energy at the start of every turn.',
    turnStart: (ctx) => ctx.energy(1),
  },
  mermaid_scale: {
    name: 'Mermaid Scale', glyph: 'scale', rarity: 'uncommon',
    text: 'Raise your Max HP by 10 when picked up.',
    onPickup: (run) => { run.maxHp += 10; run.hp += 10; },
  },
  sea_glass: {
    name: 'Sea Glass Shard', glyph: 'shard', rarity: 'common',
    text: 'At the start of each combat, gain 6 Block.',
    combatStart: (ctx) => ctx.block(6, true),
  },
  gull_feather: {
    name: 'Gull Feather', glyph: 'feather', rarity: 'uncommon',
    text: 'Whenever you play 3 attacks in one turn, draw 1 card.',
    attacksDraw: 3,
  },
};

export function relicPool(run) {
  return Object.keys(RELICS).filter((id) => RELICS[id].rarity !== 'starter' && !run.relics.includes(id));
}
