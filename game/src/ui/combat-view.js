// The fight screen: the Keeper and the Tide gauge on the left, enemies with their intents on the
// right, the fanned hand, energy, draw and discard piles below. Cards are played by dragging them
// onto an enemy (or up, for untargeted cards), by click-then-click, or by keys 1-0 then Enter.
// The view never decides a rule: it asks the Combat and animates the events it emits.

import { CARDS, HIGH_TIDE, LOW_TIDE, TIDE_MAX } from '../data/cards.js';
import { ENEMIES } from '../data/enemies.js';
import { Combat } from '../engine/combat.js';
import { STATUS_INFO } from '../engine/statuses.js';
import { finishCombat, runRng } from '../engine/run.js';
import { ROOM } from '../engine/map-gen.js';
import { enemySvg, heroSvg } from '../art/enemy-art.js';
import { HEROES } from '../data/heroes.js';
import { icon, intentIcon } from '../art/icons.js';
import { sfx } from '../audio/sfx.js';
import { cardHtml } from './card-view.js';
import { hudHtml } from './hud.js';
import { POTIONS, POTION_KEYS } from '../data/potions.js';
import { banner, flash, floatText, flyCard, shake, spray, stagePoint, wait } from './fx.js';

const POWER_INFO = {
  highwater: { name: 'High Water', glyph: 'rise', text: (n) => `Whenever you Surge, gain ${n} Block.` },
  deepcurrent: { name: 'Deep Current', glyph: 'current', text: (n) => `Whenever you Ebb, deal ${n} damage to ALL enemies.` },
  springtide: { name: 'Spring Tide', glyph: 'moon', text: (n) => `At the start of your turn, Surge ${n} and draw 1.` },
  vigil: { name: 'Vigil', glyph: 'lantern', text: (n) => `Next turn, gain ${n} Energy.` },
};

const INTENT_WORDS = {
  attack: 'attack', defend: 'defend', buff: 'grow stronger', debuff: 'curse you', summon: 'call for help', charge: 'gather its strength',
};

function intentTip(intent, enemy) {
  const parts = intent.kind.split('_').map((k) => INTENT_WORDS[k]);
  let text = `<b>${enemy.name}</b> intends to ${parts.join(' and ')}`;
  if (intent.dmg) text += ` for <b>${intent.dmg}</b>${intent.hits > 1 ? ` × ${intent.hits}` : ''} damage`;
  if (intent.block) text += `, gaining ${intent.block} Block`;
  for (const a of intent.apply) text += `, ${a.to === 'self' ? 'gaining' : 'giving you'} ${a.n} ${STATUS_INFO[a.status].name}`;
  return `${text}.`;
}

function statusChips(unit, powers = null) {
  const chips = Object.entries(unit.status).filter(([, n]) => n > 0).map(([key, n]) => {
    const info = STATUS_INFO[key];
    return `<span class="chip s-${info.kind}" data-tip="<b>${info.name} ${n}</b><br>${info.text}">${icon(key)}<b>${n}</b></span>`;
  });
  if (powers) {
    for (const [key, n] of Object.entries(powers)) {
      if (!n) continue;
      const info = POWER_INFO[key];
      chips.push(`<span class="chip s-power" data-tip="<b>${info.name}</b><br>${info.text(n)}">${icon(info.glyph)}<b>${n}</b></span>`);
    }
  }
  return chips.join('');
}

function hpBar(unit, previews = []) {
  const pct = Math.max(0, (unit.hp / unit.maxHp) * 100);
  return `<div class="hpbar ${unit.block > 0 ? 'has-block' : ''}">
    <div class="hp-fill" style="width:${pct}%"></div>
    ${previews.map((p) => { const lost = (p.hp / unit.maxHp) * 100; return `<div class="hp-preview" data-for="${p.uid}" data-aoe="${p.aoe ? 1 : 0}" style="left:${pct - lost}%;width:${lost}%"></div><div class="dmg-preview ${p.lethal ? 'lethal' : ''}" data-for="${p.uid}" data-aoe="${p.aoe ? 1 : 0}">${p.lethal ? 'LETHAL ' : ''}−${p.hp}</div>`; }).join('')}
    ${unit.block > 0 ? `<div class="block-badge" data-tip="Block: absorbs damage until your next turn.">${icon('block')}<b>${unit.block}</b></div>` : ''}
    <span class="hp-text">${unit.hp}/${unit.maxHp}</span>
  </div>`;
}

function tideGauge(tide) {
  const state = tide >= HIGH_TIDE ? 'high' : tide <= LOW_TIDE ? 'low' : 'mid';
  const label = state === 'high' ? 'High Tide' : state === 'low' ? 'Low Tide' : 'Slack Water';
  const effect = state === 'high' ? 'Attacks +2' : state === 'low' ? 'Block +2' : 'No bonus';
  const marks = Array.from({ length: TIDE_MAX + 1 }, (_, i) => `<span class="tide-mark ${i === tide ? 'on' : ''}" style="bottom:${(i / TIDE_MAX) * 100}%">${i}</span>`).join('');
  return `<div class="tide-gauge tide-${state}" data-tip="<b>The Tide: ${tide}</b><br>Surge raises it, Ebb lowers it.<br>High Tide (4+): your attacks deal 2 more.<br>Low Tide (2 or less): your Block gains 2 more.">
    <div class="tide-title">TIDE</div>
    <div class="tide-tube">
      <div class="tide-zone zone-high"></div><div class="tide-zone zone-low"></div>
      <div class="tide-water" style="height:${(tide / TIDE_MAX) * 100}%"><div class="tide-wave"></div></div>
      ${marks}
    </div>
    <div class="tide-value">${tide}</div>
    <div class="tide-state">${label}</div>
    <div class="tide-effect">${effect}</div>
  </div>`;
}

export class CombatScreen {
  constructor(app, kind, group, options = {}) {
    this.app = app;
    this.run = app.run;
    this.kind = kind;
    this.queue = [];
    this.rng = runRng(this.run);
    this.combat = new Combat(this.run, group, this.rng, (e) => this.queue.push(e));
    this.busy = false;
    this.selected = null;
    this.kbTarget = 0;
    this.drag = null;
    this.gone = new Set();
    this.confirmEnd = false;
    this.options = options;
  }

  start() {
    this.combat.start();
    this.rng.save();
    this.queue = [];
    this.render(true);
    this.bind();
    if (!this.options.silent) {
      sfx.turn();
      banner(this.kind === ROOM.boss ? 'The Boss Rises' : this.kind === ROOM.elite ? 'Elite Foe' : 'Your Turn', this.kind === ROOM.boss ? 'boss' : '');
    }
  }

  // ---------- rendering ----------
  enemyHtml(enemy) {
    const intent = this.combat.intentOf(enemy);
    const gone = this.gone.has(enemy.uid);
    const value = intent.dmg ? `${intent.dmg}${intent.hits > 1 ? `<small>×${intent.hits}</small>` : ''}` : intent.block && intent.kind.startsWith('defend') ? intent.block : '';
    const moveName = enemy.move.replace(/_/g, ' ');
    const previews = this.combat.phase === 'player' ? this.combat.hand.map((card) => {
      const p = this.combat.previewDamage(card, enemy);
      return p && { uid: card.uid, aoe: this.combat.hitsAll(card), ...p };
    }).filter(Boolean) : [];
    return `<div class="unit enemy ${enemy.elite ? 'elite' : ''} ${enemy.boss ? 'boss' : ''} ${gone ? 'gone' : ''}" data-unit="${enemy.uid}">
      ${enemy.dead ? '<div class="intent hidden"></div>' : `<div class="intent k-${intent.kind.split('_')[0]}" data-tip="${intentTip(intent, enemy)}">
        <div class="intent-ico">${intentIcon(intent.kind)}${intent.kind.includes('_') ? `<span class="intent-sub">${icon(intent.kind.split('_')[1])}</span>` : ''}</div>
        ${value !== '' ? `<b class="intent-val">${value}</b>` : ''}
        <span class="intent-name">${moveName}</span>
      </div>`}
      <div class="portrait">${enemySvg(enemy.art)}</div>
      ${hpBar(enemy, previews)}
      <div class="unit-name">${enemy.name}</div>
      <div class="statuses">${statusChips(enemy)}</div>
    </div>`;
  }

  /** What the foes' intents add up to this turn, against the Block you hold: the number that matters. */
  incomingHtml() {
    const c = this.combat;
    if (c.phase !== 'player' || c.over) return '';
    const incoming = c.living().reduce((sum, e) => { const i = c.intentOf(e); return sum + i.dmg * i.hits; }, 0);
    const brine = c.player.status.brine ?? 0;
    const block = c.player.block;
    const through = Math.max(0, incoming - block);
    const brineNote = brine ? `<span class="inc-brine">+${brine} Brine</span>` : '';
    if (!incoming) return `<div class="incoming calm" data-tip="No foe attacks this turn.">${icon('shield')}<span>No attacks incoming</span>${brineNote}</div>`;
    const state = through === 0 ? 'safe' : through >= c.player.hp ? 'deadly' : 'hurt';
    const verdict = through === 0 ? '<b class="inc-ok">all blocked</b>' : `<b class="inc-through">${through}</b> through${state === 'deadly' ? ' · <b class="inc-lethal">LETHAL</b>' : ''}`;
    return `<div class="incoming ${state}" data-tip="Every attack the foes show, added up, against the Block you hold now. Block fades at the start of your next turn.">
      ${intentIcon('attack')}<span>Incoming <b>${incoming}</b></span><i></i>${icon('block')}<span>Block <b>${block}</b></span><i></i><span>${verdict}</span>${brineNote}
    </div>`;
  }

  handHtml() {
    const hand = this.combat.hand;
    const n = hand.length;
    const spacing = n <= 1 ? 0 : Math.min(140, 640 / (n - 1));
    return hand.map((card, i) => {
      const off = i - (n - 1) / 2;
      const x = off * spacing;
      const rot = off * (n > 6 ? 3 : 4.5);
      const y = Math.abs(off) * Math.abs(off) * (n > 6 ? 1.6 : 3);
      const playable = this.combat.canPlay(card);
      const sel = this.selected === card.uid ? 'selected' : '';
      return `<div class="hand-slot ${sel}" style="--x:${x}px;--rot:${rot}deg;--y:${y}px;--i:${i};z-index:${10 + i}" data-uid="${card.uid}">
        <span class="hotkey">${(i + 1) % 10}</span>
        ${cardHtml(card, { combat: this.combat, playable })}
      </div>`;
    }).join('');
  }

  render(deal = false) {
    const c = this.combat;
    const p = c.player;
    const anyPlayable = c.hand.some((card) => c.canPlay(card));
    const warn = c.phase === 'player' && c.energy > 0 && anyPlayable;
    this.app.screenEl.innerHTML = `
      ${hudHtml(this.run, p.hp)}
      <div class="battle act-${this.run.act}">
        <div class="sea-sky"></div><div class="sea-moon"></div><div class="sea-far"></div><div class="sea-glint"></div><div class="sea-fog"></div><div class="sea-near"></div>
        ${tideGauge(c.tide)}
        ${this.incomingHtml()}
        <div class="unit keeper" data-unit="player">
          <div class="portrait">${heroSvg(this.run.hero)}</div>
          ${hpBar(p)}
          <div class="unit-name">${HEROES[this.run.hero ?? 'keeper'].name}</div>
          <div class="statuses">${statusChips(p, c.powers)}</div>
        </div>
        <div class="enemies n${c.enemies.length}">${c.enemies.map((e) => this.enemyHtml(e)).join('')}</div>
      </div>
      <div class="hand-zone ${c.phase === 'enemy' ? 'enemy-phase' : ''}">
        <div class="energy-orb ${c.energy === 0 ? 'empty' : ''}" data-tip="Energy: cards cost Energy to play. Refills to ${c.maxEnergy} each turn.">
          <div class="orb-glow"></div><b>${c.energy}</b><small>/${c.maxEnergy}</small><span class="orb-label">Energy</span>
        </div>
        <button class="pile draw-pile" data-pile="draw" data-tip="Draw pile: ${c.drawPile.length} cards. Click to see them (in random order).">${icon('deck')}<b>${c.drawPile.length}</b><span>Deck</span></button>
        <div class="hand ${deal ? 'dealing' : ''}">${this.handHtml()}</div>
        <button class="pile discard-pile" data-pile="discard" data-tip="Discard pile: ${c.discard.length} cards. Shuffled back into the deck when it runs dry.">${icon('discard')}<b>${c.discard.length}</b><span>Discard</span></button>
        ${c.exhausted.length ? `<button class="pile exhaust-pile" data-pile="exhaust" data-tip="Exhausted: ${c.exhausted.length} cards, gone for this fight.">${icon('fog')}<b>${c.exhausted.length}</b></button>` : ''}
        <button class="end-turn ${warn ? 'warn' : ''} ${this.confirmEnd ? 'confirm' : ''}" ${c.phase !== 'player' ? 'disabled' : ''}>
          <span class="et-main">${c.phase !== 'player' ? 'Enemy Turn' : this.confirmEnd ? 'End anyway?' : 'End Turn'}</span>
          <span class="et-sub">${c.phase !== 'player' ? '...' : warn ? `${c.energy} Energy unspent` : 'Press E'}</span>
        </button>
      </div>
      <svg class="target-arrow" viewBox="0 0 1280 720"><defs><marker id="arrowHead" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6Z" fill="#ffd27a"/></marker></defs><path class="arrow-path" d="" marker-end="url(#arrowHead)"/></svg>
      <div class="combat-help">Drag a card onto an enemy · or press 1-${Math.min(9, Math.max(1, c.hand.length))} then Enter · Tab to switch target · E ends the turn</div>`;
    this.markTarget();
  }

  unitEl(uid) {
    return this.app.screenEl.querySelector(`[data-unit="${uid}"]`);
  }

  // ---------- event animation ----------
  async playQueue() {
    const events = this.queue;
    this.queue = [];
    for (const e of events) {
      const el = e.target ? this.unitEl(e.target) : null;
      const pt = el ? stagePoint(el.querySelector('.portrait') ?? el, 0.5, 0.35) : null;
      switch (e.type) {
        case 'damage': {
          if (e.amount > 0) {
            floatText(pt.x, pt.y, `${e.amount}`, e.brine ? 'brine' : e.thorns ? 'thorns' : e.target === 'player' ? 'dmg hurt' : 'dmg', 0);
            shake(el.querySelector('.portrait'), e.amount >= 15);
            flash(el, 'hit-flash');
            spray(pt.x, pt.y, e.brine ? '#7dff9b' : e.target === 'player' ? '#ff8a7a' : '#bdefff', e.amount >= 15 ? 22 : 12);
            sfx.hit(e.amount >= 15);
            if (e.target === 'player') shake(this.app.screenEl.querySelector('.battle'), e.amount >= 15);
          }
          if (e.blocked > 0) {
            floatText(pt.x + 40, pt.y - 20, `${e.blocked} blocked`, 'blocked');
            sfx.blocked();
          }
          await wait(e.amount >= 15 ? 200 : 120);
          break;
        }
        case 'block':
          floatText(pt.x, pt.y + 40, `+${e.amount}`, 'block-gain');
          flash(el, 'block-flash');
          sfx.block();
          break;
        case 'status': {
          const info = STATUS_INFO[e.key];
          floatText(pt.x, pt.y - 40, `${info.name} ${e.n > 0 ? '+' : ''}${e.n}`, `status-${info.kind}`);
          if (info.kind === 'debuff') sfx.debuff(); else sfx.buff();
          break;
        }
        case 'tide': {
          const g = this.app.screenEl.querySelector('.tide-gauge');
          flash(g, e.to > e.from ? 'tide-rise' : 'tide-fall');
          const gp = stagePoint(g, 0.5, 0.3);
          floatText(gp.x + 40, gp.y, e.to > e.from ? `Surge → ${e.to}` : `Ebb → ${e.to}`, e.to > e.from ? 'surge' : 'ebb');
          if (e.to > e.from) sfx.surge(); else sfx.ebb();
          break;
        }
        case 'heal':
          if (e.amount > 0) { floatText(pt.x, pt.y, `+${e.amount}`, 'heal'); sfx.heal(); }
          break;
        case 'energy': {
          const orb = this.app.screenEl.querySelector('.energy-orb');
          flash(orb, 'orb-flash');
          const op = stagePoint(orb);
          floatText(op.x, op.y - 50, `+${e.amount} Energy`, 'energy-gain');
          break;
        }
        case 'death':
          el.classList.add('dying');
          this.gone.add(e.target);
          sfx.death();
          spray(pt.x, pt.y, '#e6f7ff', 30);
          await wait(200);
          break;
        case 'summon':
          if (el) flash(el, 'appear');
          sfx.bell();
          break;
        case 'potion': {
          const kp = stagePoint(this.unitEl('player'), 0.5, 0.15);
          floatText(kp.x, kp.y, POTIONS[e.id].name, 'potion-text');
          spray(kp.x, kp.y + 40, POTIONS[e.id].color, 18);
          sfx.buff();
          await wait(180);
          break;
        }
        case 'shuffle': {
          const pile = this.app.screenEl.querySelector('.draw-pile');
          const pp = stagePoint(pile);
          floatText(pp.x + 30, pp.y - 50, 'Shuffled!', 'shuffle');
          break;
        }
        default:
          break;
      }
    }
  }

  // ---------- actions ----------
  async play(uid, targetUid) {
    const c = this.combat;
    const card = c.hand.find((h) => h.uid === uid);
    if (!card || this.busy) return;
    const slot = this.app.screenEl.querySelector(`.hand-slot[data-uid="${uid}"]`);
    if (!c.canPlay(card)) {
      sfx.deny();
      shake(slot);
      const pt = stagePoint(slot, 0.5, 0);
      floatText(pt.x, pt.y, CARDS[card.id].unplayable ? 'Unplayable' : 'Not enough Energy', 'warn-text');
      this.selected = null;
      this.render();
      return;
    }
    this.busy = true;
    this.selected = null;
    this.confirmEnd = false;
    const targetEl = targetUid ? this.unitEl(targetUid) : null;
    const discardEl = this.app.screenEl.querySelector('.discard-pile');
    flyCard(slot?.querySelector('.card'), targetEl ? stagePoint(targetEl, 0.5, 0.4) : CARDS[card.id].type === 'power' ? stagePoint(this.unitEl('player')) : stagePoint(discardEl));
    sfx.card();
    c.playCard(uid, targetUid);
    this.rng.save();
    this.render();
    await this.playQueue();
    this.render();
    this.busy = false;
    if (c.over) this.finish();
  }

  /** Drinks a Bottled Tide from the belt, then plays out what it did. */
  async usePotion(i) {
    const c = this.combat;
    if (this.busy || c.phase !== 'player' || c.over) return;
    if (!c.usePotion(i)) return;
    this.busy = true;
    this.rng.save();
    this.app.save?.();
    this.render();
    await this.playQueue();
    this.render();
    this.busy = false;
    if (c.over) this.finish();
  }

  async endTurn() {
    const c = this.combat;
    if (this.busy || c.phase !== 'player' || c.over) return;
    const anyPlayable = c.hand.some((card) => c.canPlay(card));
    if (c.energy > 0 && anyPlayable && !this.confirmEnd && !this.options.noConfirm) {
      this.confirmEnd = true;
      sfx.click();
      this.render();
      clearTimeout(this.confirmTimer);
      this.confirmTimer = setTimeout(() => { if (this.confirmEnd) { this.confirmEnd = false; if (!this.busy) this.render(); } }, 2200);
      return;
    }
    this.confirmEnd = false;
    this.busy = true;
    this.selected = null;
    this.app.screenEl.querySelector('.hand')?.classList.add('discarding');
    await wait(260);
    c.endPlayerTurn();
    this.render();
    await this.playQueue();
    if (!c.over) await banner('Enemy Turn', 'enemy');
    for (const enemy of [...c.living()]) {
      if (c.over) break;
      const el = this.unitEl(enemy.uid);
      flash(el, ENEMIES[enemy.id].moves[enemy.move].dmg ? 'lunge' : 'pulse');
      await wait(240);
      c.enemyAct(enemy);
      this.render();
      await this.playQueue();
      await wait(320);
    }
    if (!c.over) {
      c.startPlayerTurn();
      this.rng.save();
      this.render(true);
      await this.playQueue();
      sfx.turn();
      await banner('Your Turn');
    }
    this.rng.save();
    this.render();
    this.busy = false;
    if (c.over) this.finish();
  }

  async finish() {
    if (this.finished) return;
    this.finished = true;
    this.busy = true;
    const c = this.combat;
    await wait(700);
    finishCombat(this.run, c, this.kind);
    if (c.won) {
      sfx.victory();
      this.app.go('reward', { kind: this.kind });
    } else {
      sfx.defeat();
      this.app.go('end', {});
    }
  }

  // ---------- input ----------
  stagePos(ev) {
    const r = this.app.stageEl.getBoundingClientRect();
    const k = r.width / 1280;
    return { x: (ev.clientX - r.left) / k, y: (ev.clientY - r.top) / k };
  }

  drawArrow(from, to) {
    const path = this.app.screenEl.querySelector('.target-arrow .arrow-path');
    if (!path) return;
    if (!from) {
      path.setAttribute('d', '');
      return;
    }
    const mx = (from.x + to.x) / 2;
    const my = Math.min(from.y, to.y) - 120;
    path.setAttribute('d', `M${from.x} ${from.y} Q${mx} ${my} ${to.x} ${to.y}`);
  }

  enemyAt(ev) {
    const el = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.unit.enemy:not(.gone)');
    return el?.dataset.unit ?? null;
  }

  /** Shows the hit a card would land (selected, aimed or only hovered) on the HP bars it reaches. */
  showPreview(uid) {
    const screen = this.app.screenEl;
    const targeted = screen.querySelector('.unit.enemy.targeted')?.dataset.unit;
    screen.querySelectorAll('[data-for]').forEach((el) => {
      const enemy = el.closest('.unit')?.dataset.unit;
      const on = uid !== null && el.dataset.for === String(uid) && (el.dataset.aoe === '1' || !targeted || targeted === enemy);
      el.classList.toggle('show', on);
    });
  }

  markTarget() {
    const screen = this.app.screenEl;
    screen.querySelectorAll('.unit.enemy').forEach((el) => el.classList.remove('targeted'));
    if (this.selected === null) return;
    const living = this.combat.living();
    if (!living.length) return;
    const t = living[this.kbTarget % living.length];
    this.unitEl(t.uid)?.classList.add('targeted');
    this.showPreview(this.selected);
  }

  select(uid) {
    const card = this.combat.hand.find((h) => h.uid === uid);
    if (!card) return;
    if (!this.combat.needsTarget(card)) {
      this.play(uid, null);
      return;
    }
    if (!this.combat.canPlay(card)) {
      this.play(uid, null);
      return;
    }
    this.selected = this.selected === uid ? null : uid;
    sfx.click();
    this.render();
  }

  bind() {
    const screen = this.app.screenEl;
    screen.onpointerdown = (ev) => {
      if (this.busy || ev.button !== 0) return;
      const slot = ev.target.closest('.hand-slot');
      if (slot) {
        this.drag = { uid: Number(slot.dataset.uid), start: this.stagePos(ev), slot, moved: false, pointer: ev.pointerId };
        return;
      }
      const enemy = ev.target.closest('.unit.enemy:not(.gone)');
      if (enemy && this.selected !== null) {
        this.play(this.selected, enemy.dataset.unit);
        return;
      }
      if (ev.target.closest('.end-turn')) {
        this.endTurn();
        return;
      }
      const pile = ev.target.closest('.pile');
      if (pile) {
        const c = this.combat;
        const cards = pile.dataset.pile === 'draw' ? [...c.drawPile].sort((a, b) => a.id.localeCompare(b.id)) : pile.dataset.pile === 'discard' ? c.discard : c.exhausted;
        this.app.showPile(`${pile.dataset.pile === 'draw' ? 'Draw pile' : pile.dataset.pile === 'discard' ? 'Discard pile' : 'Exhausted'} (${cards.length})`, cards);
        return;
      }
      if (this.selected !== null && !ev.target.closest('.hud')) {
        this.selected = null;
        this.render();
      }
    };
    screen.onpointermove = (ev) => {
      const pos = this.stagePos(ev);
      if (this.drag) {
        const d = this.drag;
        const dx = pos.x - d.start.x;
        const dy = pos.y - d.start.y;
        if (!d.moved && Math.hypot(dx, dy) > 10) {
          d.moved = true;
          d.slot.classList.add('dragging');
          const card = this.combat.hand.find((h) => h.uid === d.uid);
          d.targeted = card && this.combat.needsTarget(card);
        }
        if (d.moved) {
          if (d.targeted) {
            d.slot.style.setProperty('--dx', '0px');
            d.slot.style.setProperty('--dy', '-70px');
            d.slot.classList.add('aiming');
            const from = stagePoint(d.slot, 0.5, 0.15);
            this.drawArrow(from, pos);
            const hover = this.enemyAt(ev);
            screen.querySelectorAll('.unit.enemy').forEach((el) => el.classList.toggle('targeted', el.dataset.unit === hover));
            this.showPreview(this.drag?.uid ?? this.selected);
          } else {
            d.slot.style.setProperty('--dx', `${dx}px`);
            d.slot.style.setProperty('--dy', `${dy}px`);
            d.slot.classList.toggle('will-play', pos.y < 470);
          }
        }
        return;
      }
      if (this.selected !== null) {
        const slot = screen.querySelector(`.hand-slot[data-uid="${this.selected}"]`);
        if (slot) this.drawArrow(stagePoint(slot, 0.5, 0.1), pos);
        const hover = this.enemyAt(ev);
        if (hover) screen.querySelectorAll('.unit.enemy').forEach((el) => el.classList.toggle('targeted', el.dataset.unit === hover));
            this.showPreview(this.drag?.uid ?? this.selected);
      }
    };
    screen.onpointerup = (ev) => {
      const d = this.drag;
      if (!d) return;
      this.drag = null;
      this.drawArrow(null);
      if (!d.moved) {
        this.select(d.uid);
        return;
      }
      const pos = this.stagePos(ev);
      if (d.targeted) {
        const target = this.enemyAt(ev);
        if (target) this.play(d.uid, target);
        else this.render();
      } else if (pos.y < 470) this.play(d.uid, null);
      else this.render();
    };
    screen.onpointerover = (ev) => {
      if (this.drag || this.selected !== null || this.busy) return;
      const slot = ev.target.closest('.hand-slot');
      this.showPreview(slot ? Number(slot.dataset.uid) : null);
    };
    screen.oncontextmenu = (ev) => {
      ev.preventDefault();
      if (this.selected !== null) {
        this.selected = null;
        this.render();
      }
    };
  }

  onKey(ev) {
    if (this.busy) return;
    const k = ev.key;
    if (/^[0-9]$/.test(k)) {
      const index = k === '0' ? 9 : Number(k) - 1;
      const card = this.combat.hand[index];
      if (card) this.select(card.uid);
      return;
    }
    const potionIndex = POTION_KEYS.indexOf(k.toLowerCase());
    if (potionIndex >= 0) {
      this.usePotion(potionIndex);
      return;
    }
    if (k === 'e' || k === 'E') {
      this.endTurn();
      return;
    }
    if (k === 'Escape' && this.selected !== null) {
      this.selected = null;
      this.render();
      return;
    }
    if ((k === 'Tab' || k === 'ArrowRight' || k === 'ArrowLeft') && this.selected !== null) {
      ev.preventDefault();
      const n = this.combat.living().length;
      this.kbTarget = (this.kbTarget + (k === 'ArrowLeft' ? n - 1 : 1)) % Math.max(1, n);
      this.markTarget();
      return;
    }
    if ((k === 'Enter' || k === ' ') && this.selected !== null) {
      ev.preventDefault();
      const living = this.combat.living();
      const t = living[this.kbTarget % living.length];
      if (t) this.play(this.selected, t.uid);
    }
  }
}
