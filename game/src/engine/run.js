// A whole run: the Keeper's HP, gold, deck and keepsakes, the act's sea chart, where the boat is,
// and what each room hands out. Pure state and rules, saved as plain JSON between visits.

import { CARDS, CARD_PRICE, RARITY_WEIGHTS, cardName, cardsOfRarity } from '../data/cards.js';
import { HEROES } from '../data/heroes.js';
import { POTIONS, POTION_PRICE, addPotion, rollPotion } from '../data/potions.js';
import { ACT_COUNT, ENCOUNTERS } from '../data/enemies.js';
import { EVENTS } from '../data/events.js';
import { RELICS, relicPool } from '../data/relics.js';
import { createRng } from '../core/rng.js';
import { MAP_ROWS, ROOM, findNode, generateMap, reachableNodes } from './map-gen.js';

let cardUid = 1;
const newCard = (id, up = false) => ({ id, up, uid: cardUid++ });

/** After loading a saved run, keep new card ids clear of the saved ones. */
export function syncCardUid(run) {
  cardUid = Math.max(cardUid, ...run.deck.map((c) => c.uid + 1));
}

export function createRun(seed, storm = 0, hero = 'keeper') {
  const rng = createRng(seed);
  const h = HEROES[hero] ?? HEROES.keeper;
  const run = {
    seed,
    rngState: 0,
    act: 1,
    hero: HEROES[hero] ? hero : 'keeper',
    hp: h.hp,
    maxHp: h.hp,
    gold: 99,
    deck: h.deck.map((id) => newCard(id)),
    relics: [h.relic],
    potions: [],
    storm,
    map: generateMap(rng),
    pos: null,
    visited: [],
    route: [],
    seenEvents: [],
    stats: { floors: 0, fights: 0, elites: 0, bosses: 0, dealt: 0, played: 0, gold: 0 },
    over: false,
    won: false,
  };
  // Storm 4 adds a curse to the starting deck, Storm 5 trims max HP.
  if (storm >= 4) run.deck.push(newCard('waterlogged'));
  if (storm >= 5) { run.maxHp -= 10; run.hp = run.maxHp; }
  run.rngState = rng.state;
  return run;
}

/** A run's own random stream, resumed from its saved state; call save() after drawing from it. */
export function runRng(run) {
  const rng = createRng(1);
  rng.state = run.rngState;
  rng.save = () => { run.rngState = rng.state; };
  return rng;
}

export function currentNode(run) {
  return run.pos ? findNode(run.map, run.pos.row, run.pos.col) : null;
}

export function nextChoices(run) {
  return reachableNodes(run.map, run.pos);
}

export function floorNumber(run) {
  return (run.act - 1) * (MAP_ROWS + 1) + (run.pos ? run.pos.row + 1 : 0);
}

export function moveTo(run, node) {
  run.pos = { row: node.row, col: node.col };
  run.visited.push(`${run.act}:${node.row}:${node.col}`);
  run.route.push({ act: run.act, kind: node.kind });
  run.stats.floors += 1;
}

export function encounterFor(run, kind) {
  const rng = runRng(run);
  const table = ENCOUNTERS[run.act];
  let pool;
  if (kind === ROOM.boss) pool = table.boss;
  else if (kind === ROOM.elite) pool = table.elite;
  else pool = run.stats.fights < 2 && run.act === 1 ? table.easy : table.normal;
  const group = rng.pick(pool);
  rng.save();
  return group;
}

export function rollCardChoices(run, weights, count = 3) {
  const rng = runRng(run);
  const picks = [];
  let guard = 0;
  while (picks.length < count && guard < 100) {
    guard += 1;
    const id = rng.pick(cardsOfRarity(rng.weighted(weights), run.hero ?? 'keeper'));
    if (!picks.includes(id)) picks.push(id);
  }
  const result = picks.map((id) => ({ id, up: run.act > 1 && rng.chance(0.25) }));
  rng.save();
  return result;
}

export function rollRelic(run) {
  const rng = runRng(run);
  const pool = relicPool(run);
  const id = pool.length ? rng.pick(pool) : null;
  rng.save();
  return id;
}

export function addRelic(run, id) {
  if (!id || run.relics.includes(id)) return;
  run.relics.push(id);
  RELICS[id].onPickup?.(run);
}

export function addCard(run, id, up = false) {
  run.deck.push(newCard(id, up));
}

/** What a won fight pays: gold, a card choice and, for elites and bosses, a keepsake. */
export function combatRewards(run, kind) {
  const rng = runRng(run);
  const gold = kind === ROOM.boss ? rng.int(90, 110) : kind === ROOM.elite ? rng.int(30, 40) : rng.int(12, 20);
  // A Bottled Tide: always from an elite or a boss, four fights in ten otherwise.
  const potion = kind !== ROOM.fight || rng.chance(0.4) ? rollPotion(rng) : null;
  rng.save();
  const weights = kind === ROOM.boss ? RARITY_WEIGHTS.boss : kind === ROOM.elite ? RARITY_WEIGHTS.elite : RARITY_WEIGHTS.normal;
  return {
    gold,
    cards: rollCardChoices(run, weights),
    relic: kind === ROOM.elite || kind === ROOM.boss ? rollRelic(run) : null,
    potion,
  };
}

export function finishCombat(run, combat, kind) {
  run.hp = combat.player.hp;
  run.stats.dealt += combat.stats.dealt;
  run.stats.played += combat.stats.played;
  if (!combat.won) {
    run.over = true;
    run.won = false;
    return;
  }
  run.stats.fights += 1;
  if (kind === ROOM.elite) run.stats.elites += 1;
  if (kind === ROOM.boss) run.stats.bosses += 1;
  for (const id of run.relics) RELICS[id]?.afterCombat?.(run);
}

/** After a boss: the next act's chart, or the end of the run. */
export function advanceAct(run) {
  if (run.act >= ACT_COUNT) {
    run.over = true;
    run.won = true;
    return false;
  }
  const rng = runRng(run);
  run.act += 1;
  run.map = generateMap(rng);
  rng.save();
  run.pos = null;
  run.hp = Math.min(run.maxHp, run.hp + Math.round((run.maxHp - run.hp) * 0.75));
  return true;
}

export function shopStock(run) {
  const cards = rollCardChoices(run, RARITY_WEIGHTS.shop, 5).map((c) => ({ ...c, price: CARD_PRICE[CARDS[c.id].rarity] + (c.up ? 25 : 0) }));
  const relics = [rollRelic(run)].filter(Boolean).map((id) => ({ id, price: { common: 120, uncommon: 160, rare: 220 }[RELICS[id].rarity] }));
  const rng = runRng(run);
  const potions = [rollPotion(rng), rollPotion(rng)].map((id) => ({ id, price: POTION_PRICE[POTIONS[id].rarity] }));
  rng.save();
  return { cards, relics, potions, removePrice: 75, removed: false };
}

export function pickEvent(run) {
  const rng = runRng(run);
  const unseen = Object.keys(EVENTS).filter((id) => !run.seenEvents.includes(id));
  const id = rng.pick(unseen.length ? unseen : Object.keys(EVENTS));
  rng.save();
  run.seenEvents.push(id);
  return id;
}

/** The verbs an event choice may use. Each returns names for the line shown afterwards. */
export function eventApi(run) {
  return {
    hurt: (n) => { run.hp = Math.max(1, run.hp - n); },
    heal: (n) => { run.hp = Math.min(run.maxHp, run.hp + n); },
    gold: (n) => { run.gold += n; if (n > 0) run.stats.gold += n; },
    loseMaxHp: (n) => { run.maxHp -= n; run.hp = Math.min(run.hp, run.maxHp); },
    randomRelic: () => { const id = rollRelic(run); addRelic(run, id); return id ? RELICS[id].name : 'nothing'; },
    addCard: (id) => addCard(run, id),
    addRandomCard: (rarity) => { const rng = runRng(run); const id = rng.pick(cardsOfRarity(rarity, run.hero ?? 'keeper')); rng.save(); addCard(run, id); return cardName(id, false); },
    removeCard: (id) => { const i = run.deck.findIndex((c) => c.id === id); if (i < 0) return false; run.deck.splice(i, 1); return true; },
    /** Removes the first curse, or else the first starter attack; the removed card's name, or null. */
    cleanse: () => {
      let i = run.deck.findIndex((c) => CARDS[c.id].rarity === 'curse');
      if (i < 0) i = run.deck.findIndex((c) => CARDS[c.id].rarity === 'starter' && CARDS[c.id].type === 'attack');
      if (i < 0) return null;
      const [card] = run.deck.splice(i, 1);
      return cardName(card.id, card.up);
    },
    removeStarterAttack: () => {
      const i = run.deck.findIndex((c) => CARDS[c.id].rarity === 'starter' && CARDS[c.id].type === 'attack');
      if (i < 0) return null;
      const [card] = run.deck.splice(i, 1);
      return cardName(card.id, card.up);
    },
    potion: () => { run.potions ??= []; const rng = runRng(run); const id = rollPotion(rng); rng.save(); return addPotion(run, id) ? POTIONS[id].name : null; },
    hasGold: (n) => run.gold >= n,
    upgradeRandom: () => {
      const rng = runRng(run);
      const options = run.deck.filter((c) => !c.up && CARDS[c.id].rarity !== 'curse');
      const card = options.length ? rng.pick(options) : null;
      rng.save();
      if (!card) return null;
      card.up = true;
      return cardName(card.id, false);
    },
  };
}

export function restHeal(run) {
  const amount = Math.round(run.maxHp * ((run.storm ?? 0) >= 3 ? 0.2 : 0.3));
  run.hp = Math.min(run.maxHp, run.hp + amount);
  return amount;
}

export function deckSorted(run) {
  const order = { attack: 0, skill: 1, power: 2, curse: 3 };
  return [...run.deck].sort((a, b) => order[CARDS[a.id].type] - order[CARDS[b.id].type] || CARDS[a.id].name.localeCompare(CARDS[b.id].name));
}
