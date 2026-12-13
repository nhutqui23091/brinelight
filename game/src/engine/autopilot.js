// A plain-rules autopilot that sails a run on its own: it picks headings, plays fights greedily,
// takes rewards and rests. The screenshot scenes use it to reach real mid-run states, and the
// self-test (tools/selftest.mjs) uses it to play whole runs and check the rules hold together.

import { CARDS } from '../data/cards.js';
import { addPotion } from '../data/potions.js';
import { Combat } from './combat.js';
import { ROOM } from './map-gen.js';
import { addCard, addRelic, advanceAct, combatRewards, encounterFor, eventApi, finishCombat, moveTo, nextChoices, pickEvent, restHeal, rollRelic, runRng } from './run.js';
import { EVENTS } from '../data/events.js';

const ROOM_TASTE = { fight: 3, event: 2, treasure: 4, shop: 1, rest: 2, elite: 2, boss: 5 };

/** Which room to sail to: rest when hurt, otherwise the autopilot's taste, first on ties. */
export function chooseHeading(run) {
  const options = nextChoices(run);
  const hurt = run.hp < run.maxHp * 0.5;
  let best = options[0];
  let bestScore = -Infinity;
  for (const n of options) {
    let s = ROOM_TASTE[n.kind] ?? 0;
    if (hurt && n.kind === ROOM.rest) s += 5;
    if (hurt && n.kind === ROOM.elite) s -= 4;
    if (s > bestScore) {
      best = n;
      bestScore = s;
    }
  }
  return best;
}

/** Plays the best-looking card it can: attacks the weakest foe, blocks when a big hit is coming. */
export function playOneCard(combat) {
  const living = combat.living();
  if (!living.length) return false;
  const incoming = living.reduce((sum, e) => { const i = combat.intentOf(e); return sum + i.dmg * i.hits; }, 0);
  const weakest = [...living].sort((a, b) => a.hp - b.hp)[0];
  const playable = combat.hand.filter((c) => combat.canPlay(c));
  if (!playable.length) return false;
  const score = (card) => {
    const def = CARDS[card.id];
    let s = 0;
    if (def.type === 'power') s += 6;
    const threatened = incoming > combat.player.block;
    if (def.type === 'attack') s += 4 + (threatened ? 0 : 2);
    if (def.type === 'skill') s += threatened ? 6 : 1;
    if (combat.costOf(card) === 0) s += 1.5;
    return s;
  };
  playable.sort((a, b) => score(b) - score(a));
  const card = playable[0];
  return combat.playCard(card.uid, weakest.uid);
}

export function autoFight(combat, maxTurns = 40) {
  combat.start();
  while (!combat.over && combat.turn < maxTurns) {
    // Drink the belt when the fight turns dangerous: low HP, or a big foe on the board.
    const danger = combat.player.hp < combat.player.maxHp * 0.45 || combat.living().some((e) => e.maxHp >= 100);
    while (danger && combat.run.potions?.length && combat.usePotion(0));
    let guard = 0;
    while (!combat.over && guard < 12 && playOneCard(combat)) guard += 1;
    if (!combat.over) combat.runEnemyTurn();
  }
  return combat.won;
}

/** Resolves one room with no screen. Returns false once the run is over. */
export function autoRoom(run, node) {
  moveTo(run, node);
  const kind = node.kind;
  if (kind === ROOM.fight || kind === ROOM.elite || kind === ROOM.boss) {
    const rng = runRng(run);
    const combat = new Combat(run, encounterFor(run, kind), rng);
    autoFight(combat);
    rng.save();
    finishCombat(run, combat, kind);
    if (run.over) return false;
    const rewards = combatRewards(run, kind);
    run.gold += rewards.gold;
    if (rewards.relic) addRelic(run, rewards.relic);
    if (rewards.potion) addPotion(run, rewards.potion);
    const pick = [...rewards.cards].sort((a, b) => rank(b.id) - rank(a.id))[0];
    if (pick) addCard(run, pick.id, pick.up);
    if (kind === ROOM.boss) return advanceAct(run) && !run.over;
  } else if (kind === ROOM.rest) {
    if (run.hp < run.maxHp * 0.7) restHeal(run);
    else eventApi(run).upgradeRandom();
  } else if (kind === ROOM.event) {
    const ev = EVENTS[pickEvent(run)];
    ev.choices[1]?.run(run, eventApi(run));
  } else if (kind === ROOM.treasure) {
    addRelic(run, rollRelic(run));
  }
  return !run.over;
}

function rank(id) {
  return { rare: 3, uncommon: 2, common: 1 }[CARDS[id].rarity] ?? 0;
}

/** Sails `floors` rooms (or to the end). Returns the run. */
export function autoSail(run, floors = Infinity) {
  for (let i = 0; i < floors && !run.over; i += 1) {
    const node = chooseHeading(run);
    if (!node) break;
    if (!autoRoom(run, node)) break;
  }
  return run;
}
