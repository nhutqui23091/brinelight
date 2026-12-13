// The three who can set out: each with a starting deck, a starting keepsake and HP of their own.
// Shared cards turn up for both; a card marked with a hero only for that one.

import { STARTER_DECK } from './cards.js';

export const HEROES = {
  keeper: {
    name: 'The Keeper', title: 'Lantern Keeper', hp: 80, relic: 'keepers_lantern', deck: STARTER_DECK,
    blurb: 'Rides the Tide high and hits hard. Heals a little after every fight.',
  },
  diver: {
    name: 'The Diver', title: 'Salvage Diver', hp: 72, relic: 'brass_helmet',
    deck: ['spear_jab', 'spear_jab', 'spear_jab', 'spear_jab', 'brace', 'brace', 'brace', 'brace', 'brine_dart', 'undertow'],
    blurb: 'Works in the deep: Brine eats foes away while Low Tide keeps the Diver shielded.',
  },
  whaler: {
    name: 'The Whaler', title: 'Old Whaler', hp: 78, relic: 'whalebone_charm',
    deck: ['twin_tines', 'twin_tines', 'twin_tines', 'twin_tines', 'brace', 'brace', 'brace', 'brace', 'gaff_hook', 'undertow'],
    blurb: 'Strikes many times a turn and builds Swell, so every hit lands harder.',
  },
};

export const HERO_IDS = Object.keys(HEROES);
