// Brinelight's entry point: sizes the 1280x720 stage to the window, owns the current run, and
// routes between screens (title, chart, fight, rewards, shop, campfire, events, the end).
// ?shot=<scene>&seed=<n> instead plays a scene forward for a screenshot (see shots.js).

import { createRun, advanceAct, encounterFor, moveTo, syncCardUid } from './engine/run.js';
import { ROOM } from './engine/map-gen.js';
import { ACT_NAMES } from './data/enemies.js';
import { clearRun, disableSaving, loadRun, saveRun } from './core/save.js';
import { seedFromString } from './core/rng.js';
import { initFx, banner } from './ui/fx.js';
import { initOverlay, closeOverlay, overlayOpen, showCards, showChart } from './ui/overlay.js';
import { deckSorted } from './engine/run.js';
import { CombatScreen } from './ui/combat-view.js';
import { renderMap } from './ui/map-view.js';
import { renderReward } from './ui/reward-view.js';
import { renderShop } from './ui/shop-view.js';
import { renderRest } from './ui/rest-view.js';
import { renderEvent, renderTreasure } from './ui/event-view.js';
import { renderCodex } from './ui/codex-view.js';
import { renderTitle } from './ui/title-view.js';
import { renderEnd } from './ui/end-view.js';
import { sfx, startDrone, toggleMute } from './audio/sfx.js';
import { icon } from './art/icons.js';

const stageEl = document.getElementById('stage');
const screenEl = document.getElementById('screen');
initFx(stageEl, document.getElementById('fx'));
initOverlay(stageEl, document.getElementById('overlay'), document.getElementById('tip'));

function fitStage() {
  const k = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  stageEl.style.transform = `translate(-50%, -50%) scale(${k})`;
}
window.addEventListener('resize', fitStage);
fitStage();

const app = {
  stageEl,
  screenEl,
  run: null,
  combat: null,
  keyHandler: null,

  go(screen, data = {}) {
    closeOverlay();
    app.keyHandler = null;
    app.combat = null;
    screenEl.onpointerdown = null;
    screenEl.onpointermove = null;
    screenEl.onpointerup = null;
    screenEl.className = `screen s-${screen}`;
    if (screen === 'map') {
      app.run.room = null;
      saveRun(app.run);
    }
    switch (screen) {
      case 'title': return renderTitle(app);
      case 'map': return renderMap(app);
      case 'combat': {
        app.combat = new CombatScreen(app, data.kind, data.group, data.options);
        app.keyHandler = (ev) => app.combat?.onKey(ev);
        app.combat.start();
        return app.combat;
      }
      case 'reward': return renderReward(app, data);
      case 'shop': return renderShop(app);
      case 'rest': return renderRest(app);
      case 'event': return renderEvent(app);
      case 'treasure': return renderTreasure(app);
      case 'end': return renderEnd(app);
      case 'codex': return renderCodex(app);
      default: return renderTitle(app);
    }
  },

  openRoom(kind) {
    if (kind === ROOM.fight || kind === ROOM.elite || kind === ROOM.boss) {
      return app.go('combat', { kind, group: encounterFor(app.run, kind) });
    }
    return app.go(kind);
  },

  enterRoom(node) {
    sfx.click();
    moveTo(app.run, node);
    app.run.room = node.kind;
    saveRun(app.run);
    app.openRoom(node.kind);
  },

  afterBoss() {
    if (advanceAct(app.run)) {
      app.go('map');
      banner(`Act ${app.run.act}: ${ACT_NAMES[app.run.act]}`, 'boss');
    } else app.go('end');
  },

  newRun(seed = null) {
    startDrone();
    const s = seed ?? seedFromString(`${Date.now()}:${Math.random()}`);
    app.run = createRun(s, app.storm ?? 0, app.hero ?? 'keeper');
    app.go('map');
  },

  continueRun() {
    const run = loadRun();
    if (!run) return app.newRun();
    startDrone();
    app.run = run;
    run.potions ??= [];
    syncCardUid(run);
    if (run.room) return app.openRoom(run.room);
    return app.go('map');
  },

  hasSave: () => !!loadRun(),
  clearSave: () => clearRun(),
  save: () => saveRun(app.run),

  showPile(title, cards) {
    showCards(title, cards);
  },

  pickCard(title, cards, onPick, previewUpgrade = false) {
    showCards(title, cards, onPick, previewUpgrade);
  },
};

/** Sound on or off; the HUD's speaker shows which. */
function flipSound() {
  const muted = toggleMute();
  const btn = screenEl.querySelector('[data-action="mute"]');
  if (btn) btn.innerHTML = icon(muted ? 'mute' : 'sound');
}

window.addEventListener('keydown', (ev) => {
  if (overlayOpen()) {
    if (ev.key === 'Escape' || ev.key === 'd' || ev.key === 'D' || ev.key === 'm' || ev.key === 'M') closeOverlay();
    return;
  }
  if (app.run && (ev.key === 'd' || ev.key === 'D')) return showCards(`Your deck (${app.run.deck.length})`, deckSorted(app.run));
  if (app.run && !app.run.over && (ev.key === 'm' || ev.key === 'M') && !screenEl.classList.contains('s-map')) return showChart(app.run);
  if (ev.key === 's' || ev.key === 'S') {
    if (screenEl.classList.contains('s-reward')) return app.keyHandler?.(ev);
    return flipSound();
  }
  return app.keyHandler?.(ev);
});

stageEl.addEventListener('pointerdown', (ev) => {
  const potion = ev.target.closest('[data-potion]');
  if (potion && app.run) {
    ev.stopPropagation();
    if (app.combat) app.combat.usePotion(Number(potion.dataset.potion));
    else sfx.deny();
    return;
  }
  const b = ev.target.closest('.hud-btn');
  if (!b || !app.run) return;
  ev.stopPropagation();
  if (b.dataset.action === 'deck') showCards(`Your deck (${app.run.deck.length})`, deckSorted(app.run));
  if (b.dataset.action === 'map') showChart(app.run);
  if (b.dataset.action === 'mute') flipSound();
}, true);

// Exposed for play-testing from the browser console.
window.brinelight = app;

const params = new URLSearchParams(location.search);
if (params.has('shot')) {
  disableSaving();
  import('./shots.js').then((m) => m.playScene(app, params.get('shot'), Number(params.get('seed') ?? 1)));
} else app.go('title');
