// Screenshot scenes behind ?shot=combat|map|reward|victory&seed=N. Each plays the real rules
// forward with the autopilot (no edits to state the rules could not reach), then shows the
// screen with animations off, so the same seed always gives the same frame.

import { createRun, runRng } from './engine/run.js';
import { Combat } from './engine/combat.js';
import { autoSail, playOneCard } from './engine/autopilot.js';
import { ROOM } from './engine/map-gen.js';
import { setInstant, stagePoint } from './ui/fx.js';
import { CARDS } from './data/cards.js';
import { STATUS_INFO } from './engine/statuses.js';

function sailedRun(seed, floors) {
  return autoSail(createRun(seed), floors);
}

/** The first seed from `seed` whose autopilot run is won: the victory screen shows a real win. */
function winningRun(seed, hero = 'keeper') {
  for (let s = seed; s < seed + 300; s += 1) {
    const run = autoSail(createRun(s, 0, hero));
    if (run.won) return run;
  }
  return autoSail(createRun(seed));
}

/** Turn one ridden up the Tide (Surge cards first), the autopilot spends the rest, the foes act. */
function openingTurns(c, started = false) {
  if (!started) c.start();
  for (const card of c.hand.filter((h) => ['riptide', 'tide_chart', 'tsunami', 'spring_tide', 'high_water'].includes(h.id))) c.playCard(card.uid, c.living()[0].uid);
  for (let i = 0; i < 3 && playOneCard(c); i += 1);
  c.runEnemyTurn();
}

/** How much of the game one frame of a fight shows: the Tide high, a varied hand, foes standing. */
function coverScore(c) {
  if (c.over || c.living().length < 3 || c.hand.length < 5) return 0;
  let score = 0;
  if (c.tide >= 4) score += 3;
  if (new Set(c.hand.map((h) => h.id)).size >= 4) score += 1;
  if (c.hand.filter((h) => CARDS[h.id].rarity !== 'starter').length >= 2) score += 1;
  if (c.living().some((e) => Object.values(e.status).some((n) => n > 0))) score += 1;
  if (c.hand.some((h) => CARDS[h.id].type === 'power')) score += 1;
  return score;
}

/**
 * A still frame of what the last play did: the real events it raised (hits, statuses, the Tide),
 * pinned over the units as the float text the live game shows for a moment.
 */
function stillFloats(app, events) {
  const layer = document.getElementById('fx');
  const pin = (el, fy, text, cls, dx = 0) => {
    if (!el) return;
    const p = stagePoint(el.querySelector('.portrait') ?? el, 0.5, fy);
    const f = document.createElement('div');
    f.className = `float-text still ${cls}`;
    f.textContent = text;
    f.style.left = `${p.x + dx}px`;
    f.style.top = `${p.y}px`;
    layer.appendChild(f);
  };
  const unit = (uid) => app.screenEl.querySelector(`[data-unit="${uid}"]`);
  // Hits on one unit add up into one number, as a multi-hit card reads at a glance.
  const dealt = new Map();
  for (const e of events) if (e.type === 'damage' && e.amount > 0) dealt.set(e.target, (dealt.get(e.target) ?? 0) + e.amount);
  for (const [uid, total] of dealt) pin(unit(uid), 0.42, `-${total}`, uid === 'player' ? 'hurt' : 'dmg', 92);
  for (const e of events) {
    if (e.type === 'damage') continue;
    else if (e.type === 'status' && e.n > 0) {
      pin(unit(e.target), 0.62, `+${e.n} ${STATUS_INFO[e.key].name}`, `status-${STATUS_INFO[e.key].kind}`);
    } else if (e.type === 'block') {
      pin(unit(e.target ?? 'player'), 0.75, `+${e.amount} Block`, 'block-gain');
    } else if (e.type === 'tide') {
      const g = app.screenEl.querySelector('.tide-gauge');
      const p = stagePoint(g, 0.5, 0.25);
      const f = document.createElement('div');
      f.className = `float-text still ${e.to > e.from ? 'surge' : 'ebb'}`;
      f.textContent = e.to > e.from ? `Surge → ${e.to}` : `Ebb → ${e.to}`;
      f.style.left = `${p.x + 95}px`;
      f.style.top = `${p.y}px`;
      layer.appendChild(f);
    }
  }
}

export function playScene(app, scene, seed) {
  setInstant(true);
  document.body.classList.add('shot');
  if (scene === 'combat') {
    // Mid-act, an elite fight on its second turn: of the seeds from `seed`, the first whose
    // real play reaches High Tide with a varied hand and all three foes standing. A card is
    // lifted and aimed at the Siren, its hit previewed on her HP bar.
    const group = ['static_siren', 'reef_eel', 'brinewisp'];
    let chosen = seed;
    for (let s = seed; s < seed + 120; s += 1) {
      const run = sailedRun(s, 8);
      if (run.over) continue;
      const c = new Combat(run, group, runRng(run));
      openingTurns(c);
      if (coverScore(c) >= 6) { chosen = s; break; }
    }
    app.run = sailedRun(chosen, 8);
    const screen = app.go('combat', { kind: ROOM.elite, group, options: { silent: true, noConfirm: true } });
    const c = screen.combat;
    openingTurns(c, true);
    screen.queue = [];
    // The frame catches the Keeper mid-turn: one targeted card has just landed on the Siren.
    const sweepFirst = c.hand.find((h) => c.hitsAll(h) && c.canPlay(h));
    const opener = c.hand.find((h) => h !== sweepFirst && CARDS[h.id].target === 'enemy' && CARDS[h.id].type === 'attack'
      && c.canPlay(h) && c.energy - c.costOf(h) >= (sweepFirst ? c.costOf(sweepFirst) : 1) && (c.previewDamage(h, c.living()[0])?.hp ?? 0) < c.living()[0].hp);
    let landed = [];
    if (opener) {
      c.playCard(opener.uid, c.living()[0].uid);
      landed = screen.queue;
      screen.queue = [];
    }
    const sweep = c.hand.find((h) => c.hitsAll(h) && c.canPlay(h) && c.previewDamage(h, c.living()[0]));
    if (sweep) {
      // Hovering a card that strikes every foe: its hit shown on each HP bar before it lands.
      screen.render();
      app.screenEl.querySelector(`.hand-slot[data-uid="${sweep.uid}"]`).classList.add('peek');
      screen.showPreview(sweep.uid);
      stillFloats(app, landed);
      document.body.dataset.ready = '1';
      return;
    }
    const mid = (c.hand.length - 1) / 2;
    const attack = c.hand.filter((h) => CARDS[h.id].target === 'enemy' && c.canPlay(h)).sort((a, b) => Math.abs(c.hand.indexOf(a) - mid) - Math.abs(c.hand.indexOf(b) - mid))[0];
    if (attack) screen.selected = attack.uid;
    screen.render();
    if (attack) {
      const slot = app.screenEl.querySelector(`.hand-slot[data-uid="${attack.uid}"]`);
      const target = app.screenEl.querySelector('.unit.enemy');
      screen.drawArrow(stagePoint(slot, 0.5, 0.1), stagePoint(target, 0.5, 0.45));
      target.classList.add('targeted');
      screen.showPreview(attack.uid);
    }
    stillFloats(app, landed);
  } else if (scene === 'boss') {
    // The last fight, played by the second hero, the Diver: the first seed whose autopilot reaches
    // the Maelstrom Queen alive, a few rounds in.
    let run = null;
    for (let s = seed; s < seed + 400 && !run; s += 1) {
      const r = autoSail(createRun(s, 0, 'diver'), 32);
      if (!r.over && r.act === 3 && r.pos && r.pos.row === 9) run = r;
    }
    app.run = run ?? sailedRun(seed, 6);
    const screen = app.go('combat', { kind: ROOM.boss, group: ['storm_queen'], options: { silent: true, noConfirm: true } });
    const c = screen.combat;
    for (let turn = 0; turn < 3 && !c.over; turn += 1) {
      for (let i = 0; i < 4 && playOneCard(c); i += 1);
      if (!c.over) c.runEnemyTurn();
    }
    screen.queue = [];
    screen.render();
    const sweep = c.hand.find((h) => c.hitsAll(h) && c.canPlay(h) && c.previewDamage(h, c.living()[0]));
    if (sweep) {
      app.screenEl.querySelector(`.hand-slot[data-uid="${sweep.uid}"]`).classList.add('peek');
      screen.showPreview(sweep.uid);
    }
  } else if (scene === 'map') {
    app.run = sailedRun(seed, 4);
    app.go('map');
  } else if (scene === 'reward') {
    app.run = sailedRun(seed, 5);
    app.go('reward', { kind: ROOM.elite });
  } else if (scene === 'victory') {
    app.run = winningRun(seed, 'whaler');
    app.go('end');
  } else if (scene === 'codex') {
    // The Compendium on its creatures page: every foe of the three acts, with its moves.
    app.go('codex');
    app.keyHandler({ key: String(seed), preventDefault() {} });
  } else if (scene === 'title') {
    app.go('title');
  }
  document.body.dataset.ready = '1';
}
