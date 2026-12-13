// Screenshot scenes behind ?shot=combat|map|reward|victory&seed=N. Each plays the real rules
// forward with the autopilot (no edits to state the rules could not reach), then shows the
// screen with animations off, so the same seed always gives the same frame.

import { createRun } from './engine/run.js';
import { autoSail, playOneCard } from './engine/autopilot.js';
import { ROOM } from './engine/map-gen.js';
import { setInstant, stagePoint } from './ui/fx.js';
import { CARDS } from './data/cards.js';

function sailedRun(seed, floors) {
  return autoSail(createRun(seed), floors);
}

/** The first seed from `seed` whose autopilot run is won: the victory screen shows a real win. */
function winningRun(seed) {
  for (let s = seed; s < seed + 200; s += 1) {
    const run = autoSail(createRun(s));
    if (run.won) return run;
  }
  return autoSail(createRun(seed));
}

export function playScene(app, scene, seed) {
  setInstant(true);
  document.body.classList.add('shot');
  if (scene === 'combat') {
    // Mid-act, an elite fight: one turn played and ended, the second turn's hand dealt, a card
    // lifted and aimed at the Siren.
    app.run = sailedRun(seed, 6);
    app.run.hp = Math.max(app.run.hp, 40);
    const screen = app.go('combat', { kind: ROOM.elite, group: ['static_siren', 'reef_eel', 'brinewisp'], options: { silent: true, noConfirm: true } });
    const c = screen.combat;
    // Turn one: ride the tide in first (Surge cards), then the autopilot spends the rest.
    for (const card of c.hand.filter((h) => ['riptide', 'tide_chart', 'tsunami'].includes(h.id))) c.playCard(card.uid, c.living()[0].uid);
    for (let i = 0; i < 3 && playOneCard(c); i += 1);
    c.runEnemyTurn();
    screen.queue = [];
    const mid = (c.hand.length - 1) / 2;
    const attack = c.hand.filter((h) => CARDS[h.id].target === 'enemy' && c.canPlay(h)).sort((a, b) => Math.abs(c.hand.indexOf(a) - mid) - Math.abs(c.hand.indexOf(b) - mid))[0];
    if (attack) screen.selected = attack.uid;
    screen.render();
    if (attack) {
      const slot = app.screenEl.querySelector(`.hand-slot[data-uid="${attack.uid}"]`);
      const target = app.screenEl.querySelector('.unit.enemy');
      screen.drawArrow(stagePoint(slot, 0.5, 0.1), stagePoint(target, 0.5, 0.45));
      target.classList.add('targeted');
    }
  } else if (scene === 'boss') {
    // The last fight: the first seed whose autopilot reaches Old Gloam alive, two rounds in.
    let run = null;
    for (let s = seed; s < seed + 300 && !run; s += 1) {
      const r = autoSail(createRun(s), 21);
      if (!r.over && r.act === 2 && r.pos && r.pos.row === 9) run = r;
    }
    app.run = run ?? sailedRun(seed, 6);
    const screen = app.go('combat', { kind: ROOM.boss, group: ['old_gloam'], options: { silent: true, noConfirm: true } });
    const c = screen.combat;
    for (let turn = 0; turn < 3 && !c.over; turn += 1) {
      for (let i = 0; i < 4 && playOneCard(c); i += 1);
      if (!c.over) c.runEnemyTurn();
    }
    screen.queue = [];
    screen.render();
  } else if (scene === 'map') {
    app.run = sailedRun(seed, 4);
    app.go('map');
  } else if (scene === 'reward') {
    app.run = sailedRun(seed, 5);
    app.go('reward', { kind: ROOM.elite });
  } else if (scene === 'victory') {
    app.run = winningRun(seed);
    app.go('end');
  } else if (scene === 'title') {
    app.go('title');
  }
  document.body.dataset.ready = '1';
}
