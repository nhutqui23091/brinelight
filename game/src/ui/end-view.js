// The end of a run, won or lost: the voyage's route room by room, its numbers, the final deck
// and keepsakes, and a fresh start.

import { RELICS } from '../data/relics.js';
import { ACT_NAMES } from '../data/enemies.js';
import { deckSorted } from '../engine/run.js';
import { icon } from '../art/icons.js';
import { keeperSvg } from '../art/enemy-art.js';
import { cardHtml } from './card-view.js';

export function scoreOf(run) {
  return run.stats.floors * 5 + run.stats.fights * 10 + run.stats.elites * 25 + run.stats.bosses * 100 + (run.won ? 250 : 0) + Math.floor(run.gold / 10);
}

export function renderEnd(app) {
  const run = app.run;
  app.clearSave();
  const won = run.won;
  const deck = deckSorted(run);
  const acts = [1, 2].map((a) => run.route.filter((r) => r.act === a));
  app.screenEl.innerHTML = `
    <div class="end-screen ${won ? 'won' : 'lost'}">
      <div class="sea-sky"></div><div class="sea-moon ${won ? 'big' : 'dim'}"></div><div class="sea-far"></div>
      <div class="end-left">
        <div class="end-title">${won ? 'The Light Endures' : 'The Lantern Gutters Out'}</div>
        <div class="end-sub">${won ? 'Old Gloam sinks into the dark below the dark. Dawn finds the lighthouse burning.' : `Lost on floor ${run.stats.floors}, in ${ACT_NAMES[run.act]}. The sea keeps what it takes.`}</div>
        <div class="end-route">
          ${acts.map((list, i) => list.length ? `<div class="route-act"><span class="ra-name">Act ${i + 1}</span>${list.map((r) => `<span class="ra-room k-${r.kind}">${icon(r.kind)}</span>`).join('<i></i>')}${won || i + 1 < run.act ? '<span class="ra-flag">✓</span>' : '<span class="ra-flag lost">✕</span>'}</div>` : '').join('')}
        </div>
        <div class="end-stats">
          <div><b>${run.stats.floors}</b><span>Floors</span></div>
          <div><b>${run.stats.fights}</b><span>Fights won</span></div>
          <div><b>${run.stats.elites}</b><span>Elites</span></div>
          <div><b>${run.stats.bosses}</b><span>Bosses</span></div>
          <div><b>${run.stats.dealt}</b><span>Damage dealt</span></div>
          <div><b>${run.stats.played}</b><span>Cards played</span></div>
          <div class="score"><b>${scoreOf(run)}</b><span>Score</span></div>
        </div>
        <div class="end-relics">${run.relics.map((id) => `<span class="relic" data-tip="<b>${RELICS[id].name}</b><br>${RELICS[id].text}">${icon(RELICS[id].glyph)}</span>`).join('')}</div>
        <button class="btn primary" data-new>New voyage (Enter)</button>
      </div>
      <div class="end-right">
        <div class="end-keeper">${keeperSvg(won ? '' : 'fallen')}</div>
        <div class="end-deck-title">Final deck · ${deck.length} cards</div>
        <div class="end-deck">${deck.slice(0, 12).map((c) => cardHtml(c, { extraClass: 'mini' })).join('')}</div>
      </div>
    </div>`;
  app.screenEl.onpointerdown = (ev) => { if (ev.target.closest('[data-new]')) app.newRun(); };
  app.keyHandler = (ev) => { if (ev.key === 'Enter') app.newRun(); };
}
