// The end of a run, won or lost: the voyage's route room by room, its numbers, the final deck
// and keepsakes, and a fresh start.

import { RELICS } from '../data/relics.js';
import { ACT_NAMES } from '../data/enemies.js';
import { deckSorted } from '../engine/run.js';
import { icon } from '../art/icons.js';
import { heroSvg } from '../art/enemy-art.js';
import { cardHtml } from './card-view.js';
import { STORMS, STORM_MAX, stormWon } from '../data/storms.js';

export function scoreOf(run) {
  return run.stats.floors * 5 + run.stats.fights * 10 + run.stats.elites * 25 + run.stats.bosses * 100 + (run.won ? 250 : 0) + (run.storm ?? 0) * 60 + Math.floor(run.gold / 10);
}

export function renderEnd(app) {
  const run = app.run;
  app.clearSave();
  const won = run.won;
  const storm = run.storm ?? 0;
  if (won) stormWon(storm);
  const deck = deckSorted(run);
  // Copies of one card stack into one tile with a count, so the whole final deck fits on screen.
  const stacks = [];
  for (const c of deck) {
    const top = stacks.find((st) => st.card.id === c.id && !!st.card.up === !!c.up);
    if (top) top.count += 1; else stacks.push({ card: c, count: 1 });
  }
  const acts = [1, 2, 3].map((a) => run.route.filter((r) => r.act === a));
  app.screenEl.innerHTML = `
    <div class="end-screen ${won ? 'won' : 'lost'}">
      <div class="sea-sky"></div><div class="sea-moon ${won ? 'big' : 'dim'}"></div><div class="sea-far"></div>
      <div class="end-left">
        <div class="end-title">${won ? 'The Light Endures' : 'The Lantern Gutters Out'}</div>
        <div class="end-storm">Storm ${storm} · ${STORMS[storm].name}${won && storm < STORM_MAX ? ` <b>— Storm ${storm + 1} unlocked</b>` : ''}</div>
        <div class="end-sub">${won ? 'The Maelstrom Queen unravels into rain. The storm breaks, and dawn finds the lighthouse burning.' : `Lost on floor ${run.stats.floors}, in ${ACT_NAMES[run.act]}. The sea keeps what it takes.`}</div>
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
        <div class="end-keeper">${heroSvg(run.hero, won ? '' : 'fallen')}</div>
        <div class="end-deck-title">Final deck · ${deck.length} cards</div>
        <div class="end-deck${stacks.length > 15 ? ' dense' : ''}">${stacks.map((st) => `<div class="deck-stack${st.count > 1 ? ' many' : ''}">${cardHtml(st.card, { extraClass: 'mini' })}${st.count > 1 ? `<span class="stack-count">×${st.count}</span>` : ''}</div>`).join('')}</div>
      </div>
    </div>`;
  app.screenEl.onpointerdown = (ev) => { if (ev.target.closest('[data-new]')) app.newRun(); };
  app.keyHandler = (ev) => { if (ev.key === 'Enter') app.newRun(); };
}
