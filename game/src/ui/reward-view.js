// Spoils after a won fight: gold to scoop, a Keepsake from elites and bosses, and a choice of
// three cards (or skip). Keys: 1-3 take a card, S skips, Enter sets sail.

import { RELICS } from '../data/relics.js';
import { ROOM } from '../engine/map-gen.js';
import { addCard, addRelic, combatRewards } from '../engine/run.js';
import { icon } from '../art/icons.js';
import { sfx } from '../audio/sfx.js';
import { cardHtml } from './card-view.js';
import { hudHtml, potionSvg } from './hud.js';
import { POTIONS, POTION_SLOTS, addPotion } from '../data/potions.js';

export function renderReward(app, { kind, rewards: given }) {
  const run = app.run;
  const rewards = given ?? combatRewards(run, kind);
  const state = { gold: false, relic: !rewards.relic, potion: !rewards.potion, card: false };

  const draw = () => {
    app.screenEl.innerHTML = `
      ${hudHtml(run)}
      <div class="reward-screen">
        <div class="reward-head">
          <div class="reward-title">${kind === ROOM.boss ? 'The Boss Falls!' : kind === ROOM.elite ? 'Elite Defeated' : 'Victory'}</div>
          <div class="reward-sub">The sea gives up its spoils.</div>
        </div>
        <div class="reward-items">
          <button class="reward-item gold ${state.gold ? 'taken' : ''}" data-take="gold">${icon('coin')}<span>${rewards.gold} Gold</span>${state.gold ? '<i>taken</i>' : ''}</button>
          ${rewards.relic ? `<button class="reward-item relic ${state.relic ? 'taken' : ''}" data-take="relic" data-tip="${RELICS[rewards.relic].text}">${icon(RELICS[rewards.relic].glyph)}<div class="ri-text"><span>${RELICS[rewards.relic].name}</span><small>${RELICS[rewards.relic].text}</small></div>${state.relic ? '<i>taken</i>' : ''}</button>` : ''}
          ${rewards.potion ? `<button class="reward-item potion ${state.potion ? 'taken' : ''} ${!state.potion && run.potions.length >= POTION_SLOTS ? 'full' : ''}" data-take="potion" data-tip="${POTIONS[rewards.potion].text}">${potionSvg(rewards.potion)}<div class="ri-text"><span>${POTIONS[rewards.potion].name}</span><small>${!state.potion && run.potions.length >= POTION_SLOTS ? 'Your belt is full: drink one in a fight first.' : POTIONS[rewards.potion].text}</small></div>${state.potion ? '<i>taken</i>' : ''}</button>` : ''}
        </div>
        <div class="reward-cards-title">${state.card ? 'Card added to your deck' : 'Choose a card to add to your deck'}</div>
        <div class="reward-cards ${state.card ? 'chosen' : ''}">
          ${rewards.cards.map((c, i) => `<div class="pick ${state.card === i ? 'picked' : ''}" data-pick="${i}"><span class="hotkey">${i + 1}</span>${cardHtml(c)}</div>`).join('')}
        </div>
        <div class="reward-actions">
          ${state.card === false ? '<button class="btn ghost" data-skip>Skip card (S)</button>' : ''}
          <button class="btn primary" data-continue>${kind === ROOM.boss ? 'Onward, deeper' : 'Set sail'} (Enter)</button>
        </div>
      </div>`;
  };
  const take = (what) => {
    if (what === 'gold' && !state.gold) {
      state.gold = true;
      run.gold += rewards.gold;
      run.stats.gold += rewards.gold;
      sfx.coin();
    }
    if (what === 'potion' && !state.potion) {
      if (!addPotion(run, rewards.potion)) { sfx.deny(); return; }
      state.potion = true;
      sfx.buff();
    }
    if (what === 'relic' && !state.relic) {
      state.relic = true;
      addRelic(run, rewards.relic);
      sfx.buff();
    }
    draw();
  };
  const pick = (i) => {
    if (state.card !== false) return;
    state.card = i;
    addCard(run, rewards.cards[i].id, rewards.cards[i].up);
    sfx.card();
    draw();
  };
  const done = () => {
    if (!state.gold) take('gold');
    if (!state.relic) take('relic');
    if (!state.potion && run.potions.length < POTION_SLOTS) take('potion');
    sfx.click();
    if (kind === ROOM.boss) app.afterBoss();
    else app.go('map');
  };
  draw();
  app.screenEl.onpointerdown = (ev) => {
    const t = ev.target.closest('[data-take]');
    if (t) return take(t.dataset.take);
    const p = ev.target.closest('[data-pick]');
    if (p) return pick(Number(p.dataset.pick));
    if (ev.target.closest('[data-skip]')) { state.card = -1; return draw(); }
    if (ev.target.closest('[data-continue]')) return done();
    return undefined;
  };
  app.keyHandler = (ev) => {
    if (['1', '2', '3'].includes(ev.key)) pick(Number(ev.key) - 1);
    else if (ev.key === 's' || ev.key === 'S') { if (state.card === false) { state.card = -1; draw(); } }
    else if (ev.key === 'Enter') done();
  };
}
