// Strange tides ("?" rooms) and treasure chests: a scene, a few choices, and what came of them.

import { EVENTS } from '../data/events.js';
import { RELICS } from '../data/relics.js';
import { addRelic, eventApi, pickEvent, rollRelic } from '../engine/run.js';
import { icon } from '../art/icons.js';
import { sfx } from '../audio/sfx.js';
import { hudHtml } from './hud.js';

export function renderEvent(app) {
  const run = app.run;
  const event = EVENTS[pickEvent(run)];
  let outcome = null;
  const draw = () => {
    app.screenEl.innerHTML = `
      ${hudHtml(run)}
      <div class="event-screen">
        <div class="event-art">${icon(event.art)}</div>
        <div class="event-body">
          <div class="room-title">${event.title}</div>
          <p class="event-text">${outcome ?? event.text}</p>
          <div class="event-choices">
            ${outcome ? '<button class="choice" data-leave><b>Continue</b><span>Back to the chart</span></button>' : event.choices.map((c, i) => `<button class="choice" data-choice="${i}"><i>${i + 1}</i><b>${c.label}</b><span>${c.hint}</span></button>`).join('')}
          </div>
        </div>
      </div>`;
  };
  const choose = (i) => {
    if (outcome || !event.choices[i]) return;
    outcome = event.choices[i].run(run, eventApi(run));
    sfx.bell();
    draw();
  };
  draw();
  app.screenEl.onpointerdown = (ev) => {
    const c = ev.target.closest('[data-choice]');
    if (c) choose(Number(c.dataset.choice));
    else if (ev.target.closest('[data-leave]')) app.go('map');
  };
  app.keyHandler = (ev) => {
    if (outcome && (ev.key === 'Enter' || ev.key === ' ')) app.go('map');
    else choose(Number(ev.key) - 1);
  };
}

export function renderTreasure(app) {
  const run = app.run;
  const relic = rollRelic(run);
  let opened = false;
  const draw = () => {
    app.screenEl.innerHTML = `
      ${hudHtml(run)}
      <div class="event-screen treasure">
        <div class="chest ${opened ? 'open' : ''}" data-open>${icon('treasure')}</div>
        <div class="event-body">
          <div class="room-title">A Chest in the Kelp</div>
          <p class="event-text">${opened ? (relic ? `Inside, wrapped in oilcloth: <b>${RELICS[relic].name}</b>. ${RELICS[relic].text}` : 'Empty, but for sand.') : 'Barnacled and heavy. The lock has long rusted through.'}</p>
          <div class="event-choices">${opened ? '<button class="choice" data-leave><b>Continue</b><span>Back to the chart</span></button>' : '<button class="choice" data-open><i>1</i><b>Open it</b><span>See what the sea kept.</span></button>'}</div>
        </div>
      </div>`;
  };
  const open = () => {
    if (opened) return;
    opened = true;
    addRelic(run, relic);
    sfx.coin();
    sfx.buff();
    draw();
  };
  draw();
  app.screenEl.onpointerdown = (ev) => {
    if (ev.target.closest('[data-open]')) open();
    else if (ev.target.closest('[data-leave]')) app.go('map');
  };
  app.keyHandler = (ev) => {
    if (!opened && (ev.key === '1' || ev.key === 'Enter')) open();
    else if (opened && ev.key === 'Enter') app.go('map');
  };
}
