// One fight, as rules only (no DOM): piles, energy, the Tide, statuses, enemy intents and turns.
// The view drives it a step at a time (playCard, endTurn, enemyAct...) and listens to the events
// it emits (damage, block, tide, draw, death...) to animate them. The screenshot scenes and the
// self-test drive the very same object without a view.

import { CARDS, TIDE_MAX, cardCost, cardValues } from '../data/cards.js';
import { POTIONS } from '../data/potions.js';
import { ENEMIES } from '../data/enemies.js';
import { RELICS } from '../data/relics.js';
import { FADING, attackDamage, blockGain, statusOf } from './statuses.js';

const HAND_SIZE = 5;
const HAND_MAX = 10;
const MAX_ENEMIES = 4;

export class Combat {
  constructor(run, enemyIds, rng, listener = () => {}) {
    this.run = run;
    this.rng = rng;
    this.emit = listener;
    this.nextUid = 1;
    this.player = { uid: 'player', isPlayer: true, name: 'Keeper', hp: run.hp, maxHp: run.maxHp, block: 0, status: {} };
    this.enemies = enemyIds.map((id) => this.makeEnemy(id));
    this.drawPile = rng.shuffle(run.deck.map((c) => ({ uid: this.nextUid++, id: c.id, up: c.up })));
    this.hand = [];
    this.discard = [];
    this.exhausted = [];
    this.energy = 0;
    this.maxEnergy = 3;
    this.tide = 3;
    this.turn = 0;
    this.powers = {};
    this.phase = 'player';
    this.over = false;
    this.won = false;
    this.firstAttackUsed = false;
    this.stats = { dealt: 0, taken: 0, played: 0 };
  }

  makeEnemy(id) {
    const def = ENEMIES[id];
    const storm = this.run.storm ?? 0;
    const rolled = this.rng.int(def.hp[0], def.hp[1]);
    const hp = storm >= 1 ? Math.round(rolled * 1.1) : rolled;
    const status = { ...(def.startStatus ?? {}) };
    if (storm >= 2 && (def.elite || def.boss)) status.swell = (status.swell ?? 0) + 2;
    return { uid: `e${this.nextUid++}`, id, name: def.name, art: def.art, hp, maxHp: hp, block: 0, status, turn: 0, move: null, dead: false, elite: !!def.elite, boss: !!def.boss };
  }

  // ---------- setup and turns ----------
  start() {
    for (const e of this.enemies) this.chooseIntent(e);
    for (const id of this.run.relics) RELICS[id]?.combatStart?.(this.ctx());
    this.startPlayerTurn();
  }

  living() {
    return this.enemies.filter((e) => !e.dead);
  }

  startPlayerTurn() {
    if (this.over) return;
    this.turn += 1;
    this.phase = 'player';
    this.player.block = 0;
    this.surgedThisTurn = false;
    this.attacksThisTurn = 0;
    this.tidewrightUsed = 0;
    this.tideBellUsed = false;
    this.tickBrine(this.player);
    if (this.over) return;
    this.energy = this.maxEnergy;
    if (this.powers.vigil) {
      this.energy += this.powers.vigil;
      this.powers.vigil = 0;
    }
    this.draw(HAND_SIZE);
    const ctx = this.ctx();
    if (this.powers.fury) this.applyStatus(this.player, 'swell', this.powers.fury);
    if (this.powers.crushing) this.living().forEach((e) => this.applyStatus(e, 'brine', this.powers.crushing));
    if (this.powers.springtide) {
      ctx.surge(this.powers.springtide);
      ctx.draw(1);
    }
    for (const id of this.run.relics) RELICS[id]?.turnStart?.(ctx, this.turn);
    this.emit({ type: 'turn', who: 'player', turn: this.turn });
  }

  /** Ends the player's turn: discard the hand, fade the player's statuses, hand over to the enemies. */
  endPlayerTurn() {
    if (this.over || this.phase !== 'player') return;
    for (const card of this.hand) this.discard.push(card);
    this.emit({ type: 'discardHand', count: this.hand.length });
    this.hand = [];
    this.fade(this.player);
    this.phase = 'enemy';
    for (const e of this.living()) {
      e.block = 0;
      this.tickBrine(e);
    }
    this.emit({ type: 'turn', who: 'enemy', turn: this.turn });
  }

  /** One enemy carries out the intent it showed, then picks its next one. */
  enemyAct(enemy) {
    if (this.over || enemy.dead) return;
    const move = ENEMIES[enemy.id].moves[enemy.move];
    this.emit({ type: 'enemyMove', enemy: enemy.uid, move: enemy.move, intent: move.intent });
    if (move.dmg) {
      const hits = move.hits ?? 1;
      for (let i = 0; i < hits && !this.over && !enemy.dead; i += 1) this.attack(enemy, this.player, move.dmg);
    }
    if (move.block) this.gainBlock(enemy, move.block);
    for (const a of move.apply ?? []) this.applyStatus(a.to === 'self' ? enemy : this.player, a.status, a.n);
    if (move.summon) {
      for (let i = 0; i < (move.count ?? 1); i += 1) {
        if (this.living().length >= MAX_ENEMIES) break;
        const minion = this.makeEnemy(move.summon);
        this.chooseIntent(minion);
        this.enemies.push(minion);
        this.emit({ type: 'summon', enemy: minion.uid });
      }
    }
    this.fade(enemy);
    enemy.turn += 1;
    this.chooseIntent(enemy);
  }

  /** The whole enemy turn at once (used by scenes and tests; the view plays it step by step). */
  runEnemyTurn() {
    this.endPlayerTurn();
    for (const e of [...this.living()]) this.enemyAct(e);
    this.startPlayerTurn();
  }

  chooseIntent(enemy) {
    enemy.move = ENEMIES[enemy.id].pattern(enemy, enemy.turn, this.rng);
  }

  /** What an enemy's intent will do, as the player would see it now. */
  intentOf(enemy) {
    const move = ENEMIES[enemy.id].moves[enemy.move];
    const dmg = move.dmg ? attackDamage(move.dmg, enemy, this.player, this.tide) : 0;
    return { key: enemy.move, kind: move.intent, dmg, hits: move.hits ?? 1, block: move.block ?? 0, apply: move.apply ?? [], summon: move.summon ?? null };
  }

  // ---------- cards ----------
  costOf(card) {
    const def = CARDS[card.id];
    const base = cardCost(card.id, card.up);
    return def.costFn ? def.costFn(this, base) : base;
  }

  canPlay(card) {
    const def = CARDS[card.id];
    if (this.over || this.phase !== 'player' || def.unplayable) return false;
    return this.costOf(card) <= this.energy;
  }

  needsTarget(card) {
    return CARDS[card.id].target === 'enemy';
  }

  playCard(uid, targetUid = null) {
    const index = this.hand.findIndex((c) => c.uid === uid);
    if (index < 0) return false;
    const card = this.hand[index];
    if (!this.canPlay(card)) return false;
    const def = CARDS[card.id];
    let target = null;
    if (def.target === 'enemy') {
      target = this.living().find((e) => e.uid === targetUid) ?? this.living()[0];
      if (!target) return false;
    }
    this.energy -= this.costOf(card);
    this.hand.splice(index, 1);
    this.stats.played += 1;
    this.emit({ type: 'play', card, target: target?.uid ?? null });
    const ctx = this.ctx(target);
    if (def.type === 'attack') {
      this.attackBonus = 0;
      if (!this.firstAttackUsed) {
        this.firstAttackUsed = true;
        for (const id of this.run.relics) this.attackBonus += RELICS[id]?.firstAttackBonus ?? 0;
      }
    }
    def.play(ctx, { v: cardValues(card.id, card.up), up: card.up });
    this.attackBonus = 0;
    if (def.type === 'power') this.emit({ type: 'power', card });
    else if (def.exhaust) {
      this.exhausted.push(card);
      this.emit({ type: 'exhaust', card });
    } else this.discard.push(card);
    if (def.type === 'attack') {
      this.attacksThisTurn += 1;
      if (this.attacksThisTurn === 3) for (const id of this.run.relics) if (RELICS[id]?.attacksDraw) this.draw(1);
    }
    this.checkEnd();
    return true;
  }

  /** Drinks the potion in belt slot i: free, on your turn only. */
  usePotion(i) {
    const id = this.run.potions[i];
    if (!id || this.over || this.phase !== 'player') return false;
    this.run.potions.splice(i, 1);
    this.emit({ type: 'potion', id });
    POTIONS[id].use(this.ctx(null));
    this.checkEnd();
    return true;
  }

  /**
   * How much HP a card would take off an enemy if played on it now (after Block), or null for a
   * card that deals no attack damage. Counts Swell, Brittle, Soaked, High Tide, the first-attack
   * keepsake and Tide-scaled cards, so the view can show the hit before it lands.
   */
  previewDamage(card, enemy) {
    const def = CARDS[card.id];
    if (def.type !== 'attack' || enemy.dead) return null;
    const v = cardValues(card.id, card.up);
    // A card with an unusual damage rule says how to read it (preview); the rest deal dmg once.
    const shape = def.preview
      ? def.preview({ tide: this.tide, block: this.player.block, brine: statusOf(enemy, 'brine') }, v)
      : { dmg: v.dmg, hits: 1 };
    const base = shape.dmg;
    const hits = shape.hits;
    if (base === undefined) return null;
    let bonus = 0;
    if (!this.firstAttackUsed) for (const id of this.run.relics) bonus += RELICS[id]?.firstAttackBonus ?? 0;
    const first = attackDamage(base + bonus, this.player, enemy, this.tide);
    const rest = attackDamage(base, this.player, enemy, this.tide);
    const total = first + rest * Math.max(0, hits - 1);
    const hp = Math.max(0, Math.min(enemy.hp, total - enemy.block));
    return { total, hp, lethal: hp >= enemy.hp };
  }

  /** Whether a card would strike every enemy as things stand (Squall, Breaker at High Tide...). */
  hitsAll(card) {
    const def = CARDS[card.id];
    return def.target === 'all' || (card.id === 'breaker' && this.tide >= 4);
  }

  /** Tidewright: every Surge or Ebb draws, at most three times a turn. */
  tidewrightDraw() {
    if (!this.powers.tidewright || this.tidewrightUsed >= 3) return;
    this.tidewrightUsed += 1;
    this.draw(this.powers.tidewright);
  }

  draw(n) {
    for (let i = 0; i < n; i += 1) {
      if (this.hand.length >= HAND_MAX) return;
      if (this.drawPile.length === 0) {
        if (this.discard.length === 0) return;
        this.drawPile = this.rng.shuffle(this.discard);
        this.discard = [];
        this.emit({ type: 'shuffle', count: this.drawPile.length });
      }
      const card = this.drawPile.pop();
      this.hand.push(card);
      this.emit({ type: 'draw', card });
    }
  }

  // ---------- effects ----------
  attack(attacker, target, base, raw = false) {
    if (target.dead || this.over) return 0;
    let amount = raw ? base : attackDamage(base + (attacker?.isPlayer ? this.attackBonus ?? 0 : 0), attacker, target, this.tide);
    const blocked = Math.min(target.block, amount);
    target.block -= blocked;
    amount -= blocked;
    target.hp = Math.max(0, target.hp - amount);
    if (attacker?.isPlayer || raw) this.stats.dealt += amount;
    if (target.isPlayer) this.stats.taken += amount;
    this.emit({ type: 'damage', target: target.uid, amount, blocked });
    const thorns = statusOf(target, 'barnacles');
    if (thorns > 0 && attacker && !raw) {
      attacker.hp = Math.max(0, attacker.hp - thorns);
      this.emit({ type: 'damage', target: attacker.uid, amount: thorns, blocked: 0, thorns: true });
      this.checkDeath(attacker);
    }
    this.checkDeath(target);
    return amount;
  }

  gainBlock(unit, amount) {
    unit.block += amount;
    this.emit({ type: 'block', target: unit.uid, amount });
  }

  applyStatus(unit, key, n) {
    if (unit.dead) return;
    unit.status[key] = (unit.status[key] ?? 0) + n;
    this.emit({ type: 'status', target: unit.uid, key, n });
  }

  setTide(value) {
    const before = this.tide;
    this.tide = Math.max(0, Math.min(TIDE_MAX, value));
    if (this.tide !== before) {
      this.emit({ type: 'tide', from: before, to: this.tide });
      if ((this.tide === 0 || this.tide === TIDE_MAX) && !this.tideBellUsed) {
        for (const id of this.run.relics) {
          if (RELICS[id]?.onTideEdge) {
            this.tideBellUsed = true;
            RELICS[id].onTideEdge(this.ctx());
          }
        }
      }
    }
  }

  tickBrine(unit) {
    const brine = statusOf(unit, 'brine');
    if (brine <= 0) return;
    unit.hp = Math.max(0, unit.hp - brine);
    unit.status.brine = brine - 1;
    this.emit({ type: 'damage', target: unit.uid, amount: brine, blocked: 0, brine: true });
    this.checkDeath(unit);
  }

  fade(unit) {
    for (const key of FADING) if (unit.status[key] > 0) unit.status[key] -= 1;
  }

  checkDeath(unit) {
    if (unit.hp > 0 || unit.dead) return;
    if (unit.isPlayer) {
      this.over = true;
      this.won = false;
      this.emit({ type: 'lose' });
      return;
    }
    unit.dead = true;
    unit.block = 0;
    this.emit({ type: 'death', target: unit.uid });
    this.checkEnd();
  }

  checkEnd() {
    if (!this.over && this.living().length === 0) {
      this.over = true;
      this.won = true;
      this.emit({ type: 'win' });
    }
  }

  /** The verbs a card or keepsake may use, bound to this fight (and a target, for targeted cards). */
  ctx(target = null) {
    const combat = this;
    return {
      get tide() { return combat.tide; },
      get player() { return combat.player; },
      get surgedThisTurn() { return combat.surgedThisTurn; },
      status: (t, key) => (t ? statusOf(t, key) : 0),
      target,
      enemies: () => combat.living(),
      hit: (t, dmg) => t && combat.attack(combat.player, t, dmg),
      hitAll: (dmg) => combat.living().forEach((e) => combat.attack(combat.player, e, dmg)),
      block: (n, raw = false) => combat.gainBlock(combat.player, raw ? n : blockGain(n, combat.tide)),
      apply: (t, key, n) => t && combat.applyStatus(t, key, n),
      draw: (n) => combat.draw(n),
      energy: (n) => { combat.energy += n; combat.emit({ type: 'energy', amount: n }); },
      heal: (n) => {
        const before = combat.player.hp;
        combat.player.hp = Math.min(combat.player.maxHp, combat.player.hp + n);
        combat.emit({ type: 'heal', target: 'player', amount: combat.player.hp - before });
      },
      setTide: (v) => combat.setTide(v),
      surge: (n) => {
        if (n <= 0) return;
        combat.setTide(combat.tide + n);
        combat.surgedThisTurn = true;
        if (combat.powers.highwater) combat.gainBlock(combat.player, combat.powers.highwater);
        combat.tidewrightDraw();
      },
      ebb: (n) => {
        if (n <= 0) return;
        combat.setTide(combat.tide - n);
        if (combat.powers.deepcurrent) combat.living().forEach((e) => combat.attack(null, e, combat.powers.deepcurrent, true));
        combat.tidewrightDraw();
      },
      addPower: (key, n) => { combat.powers[key] = (combat.powers[key] ?? 0) + n; },
    };
  }
}
