// Statuses and the damage formula. One place decides how Swell, Brittle, Soaked, High Tide and
// Barnacles bend a hit, so the cards, the intents and the damage preview always agree.

import { HIGH_TIDE, LOW_TIDE } from '../data/cards.js';

export const STATUS_INFO = {
  swell: { name: 'Swell', kind: 'buff', text: 'Attacks deal this much more damage.' },
  barnacles: { name: 'Barnacles', kind: 'buff', text: 'Whoever attacks this takes this much damage.' },
  soaked: { name: 'Soaked', kind: 'debuff', text: 'Takes 50% more attack damage. Counts down each turn.' },
  brittle: { name: 'Brittle', kind: 'debuff', text: 'Deals 25% less attack damage. Counts down each turn.' },
  brine: { name: 'Brine', kind: 'debuff', text: 'Loses this much HP at the start of its turn, then 1 less.' },
};

/** Statuses that count down by one at the end of their owner's turn. */
export const FADING = ['soaked', 'brittle'];

export function statusOf(unit, key) {
  return unit.status[key] ?? 0;
}

/**
 * Damage one attack of `base` deals from attacker to target (either may be null for a raw hit).
 * tide is the combat's Tide, which only empowers the player's attacks.
 */
export function attackDamage(base, attacker, target, tide) {
  let dmg = base;
  if (attacker) {
    dmg += statusOf(attacker, 'swell');
    if (attacker.isPlayer && tide >= HIGH_TIDE) dmg += 2;
    if (statusOf(attacker, 'brittle') > 0) dmg = Math.floor(dmg * 0.75);
  }
  if (target && statusOf(target, 'soaked') > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

/** Block the player gains from a card's printed amount (Low Tide adds 2). */
export function blockGain(base, tide) {
  return base + (tide <= LOW_TIDE ? 2 : 0);
}
