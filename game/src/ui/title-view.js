// The title screen: the lighthouse at night, the game's name, New Voyage / Continue, and a short
// primer on the Tide for first-time Keepers.

import { keeperSvg } from '../art/enemy-art.js';
import { icon } from '../art/icons.js';

export function renderTitle(app) {
  const hasSave = app.hasSave();
  app.screenEl.innerHTML = `
    <div class="title-screen">
      <div class="sea-sky"></div><div class="sea-moon big"></div>
      <div class="lighthouse"><div class="beam"></div><div class="tower"></div><div class="lamp"></div></div>
      <div class="sea-far"></div><div class="sea-near"></div>
      <div class="title-block">
        <div class="logo">BRINELIGHT</div>
        <div class="tagline">A deckbuilding voyage beneath the tide</div>
        <div class="title-buttons">
          ${hasSave ? '<button class="btn primary" data-continue>Continue voyage <small>(C)</small></button>' : ''}
          <button class="btn ${hasSave ? 'ghost' : 'primary'}" data-new>New voyage <small>(N)</small></button>
        </div>
        <div class="primer">
          <div>${icon('wave')}<span><b>Surge</b> and <b>Ebb</b> move the Tide from 0 to 6.</span></div>
          <div>${icon('attack')}<span><b>High Tide</b> (4+): your attacks hit 2 harder.</span></div>
          <div>${icon('block')}<span><b>Low Tide</b> (2-): your Block grows by 2.</span></div>
          <div>${icon('map')}<span>Chart a course through 2 acts and put out the dark.</span></div>
        </div>
      </div>
      <div class="title-keeper">${keeperSvg()}</div>
      <div class="title-foot">Mouse: drag cards onto foes · Keys: 1-0 pick a card, Enter play, E end turn, D deck, M chart, S sound</div>
    </div>`;
  app.screenEl.onpointerdown = (ev) => {
    if (ev.target.closest('[data-new]')) app.newRun();
    else if (ev.target.closest('[data-continue]')) app.continueRun();
  };
  app.keyHandler = (ev) => {
    if (ev.key === 'n' || ev.key === 'N') app.newRun();
    else if ((ev.key === 'c' || ev.key === 'C' || ev.key === 'Enter') && hasSave) app.continueRun();
    else if (ev.key === 'Enter') app.newRun();
  };
}
