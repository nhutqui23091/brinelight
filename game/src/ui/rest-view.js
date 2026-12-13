// The campfire on a rocky islet: rest to heal 30% of Max HP, or temper (upgrade) one card.

import { CARDS } from '../data/cards.js';
import { restHeal } from '../engine/run.js';
import { icon } from '../art/icons.js';
import { heroSvg } from '../art/enemy-art.js';
import { sfx } from '../audio/sfx.js';
import { hudHtml } from './hud.js';

export function renderRest(app) {
  const run = app.run;
  const heal = Math.min(run.maxHp - run.hp, Math.round(run.maxHp * 0.3));
  let done = null;
  const draw = () => {
    app.screenEl.innerHTML = `
      ${hudHtml(run)}
      <div class="rest-screen">
        <div class="campfire">${heroSvg(run.hero, 'rest-keeper')}<div class="fire">${icon('rest')}</div></div>
        <div class="room-title">A Campfire on the Rocks</div>
        <div class="room-sub">${done ?? 'Driftwood crackles. The fog keeps its distance, for now.'}</div>
        ${done ? '<button class="btn primary" data-leave>Set sail (Enter)</button>' : `<div class="rest-options">
          <button class="rest-option" data-rest>${icon('heart')}<b>Rest</b><span>Heal ${heal} HP</span><i>1</i></button>
          <button class="rest-option" data-temper>${icon('hammer')}<b>Temper</b><span>Upgrade a card</span><i>2</i></button>
        </div>`}
      </div>`;
  };
  const rest = () => {
    if (done) return;
    const n = restHeal(run);
    sfx.heal();
    done = `You sleep by the fire and wake restored (+${n} HP).`;
    draw();
  };
  const temper = () => {
    if (done) return;
    const options = run.deck.filter((c) => !c.up && CARDS[c.id].rarity !== 'curse');
    app.pickCard('Temper a card (upgrade it)', options, (card) => {
      card.up = true;
      sfx.buff();
      done = `You temper ${CARDS[card.id].name} in the coals. It is now ${CARDS[card.id].name}+.`;
      draw();
    }, true);
  };
  draw();
  app.screenEl.onpointerdown = (ev) => {
    if (ev.target.closest('[data-rest]')) rest();
    else if (ev.target.closest('[data-temper]')) temper();
    else if (ev.target.closest('[data-leave]')) app.go('map');
  };
  app.keyHandler = (ev) => {
    if (ev.key === '1') rest();
    else if (ev.key === '2') temper();
    else if (ev.key === 'Enter' && done) app.go('map');
  };
}
