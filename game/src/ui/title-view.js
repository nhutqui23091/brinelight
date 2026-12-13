// The title screen: the lighthouse at night, the game's name, New Voyage / Continue, and a short
// primer on the Tide for first-time Keepers.

import { heroSvg } from '../art/enemy-art.js';
import { HEROES, HERO_IDS } from '../data/heroes.js';
import { RELICS } from '../data/relics.js';
import { icon } from '../art/icons.js';
import { STORMS, stormUnlocked } from '../data/storms.js';

export function renderTitle(app) {
  const hasSave = app.hasSave();
  const unlocked = stormUnlocked();
  app.storm = Math.min(app.storm ?? unlocked, unlocked);
  const stormPicker = () => {
    const s = STORMS[app.storm];
    const pips = STORMS.map((x) => `<i class="${x.level <= app.storm ? 'on' : ''} ${x.level > unlocked ? 'locked' : ''}"></i>`).join('');
    return `<button class="storm-arrow" data-storm="-1" ${app.storm <= 0 ? 'disabled' : ''}>‹</button>
      <div class="storm-info"><div class="storm-name">Storm ${s.level} · ${s.name}</div><div class="storm-pips">${pips}</div><div class="storm-text">${s.level === 0 ? s.text : STORMS.slice(1, s.level + 1).map((x) => x.text).join(' ')}</div></div>
      <button class="storm-arrow" data-storm="1" ${app.storm >= unlocked ? 'disabled' : ''}>›</button>`;
  };
  app.hero = HEROES[app.hero] ? app.hero : 'keeper';
  const heroPicker = () => {
    const h = HEROES[app.hero];
    return `<div class="title-keeper">${heroSvg(app.hero)}</div>
      <div class="hero-card">
        <div class="hero-tabs">${HERO_IDS.map((id) => `<button class="hero-tab ${id === app.hero ? 'on' : ''}" data-hero="${id}">${HEROES[id].name.replace('The ', '')}</button>`).join('')}</div>
        <div class="hero-title">${h.title} · ${h.hp} HP</div>
        <div class="hero-blurb">${h.blurb}</div>
        <div class="hero-relic">Starts with <b>${RELICS[h.relic].name}</b>: ${RELICS[h.relic].text}</div>
        <div class="hero-hint">H or click to switch hero</div>
      </div>`;
  };
  const redrawHero = () => { app.screenEl.querySelector('.hero-pick').innerHTML = heroPicker(); };
  const redrawStorm = () => { app.screenEl.querySelector('.storm-picker').innerHTML = stormPicker(); };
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
          <button class="btn ghost codex-btn" data-codex>Compendium <small>(K)</small></button>
        </div>
        <div class="storm-picker" data-tip="Storm levels: win a voyage to unlock the next, up to Storm 5. Each adds one rule to the ones below it. ← → to change.">${stormPicker()}</div>
        <div class="primer">
          <div>${icon('wave')}<span><b>Surge</b> and <b>Ebb</b> move the Tide from 0 to 6.</span></div>
          <div>${icon('attack')}<span><b>High Tide</b> (4+): your attacks hit 2 harder.</span></div>
          <div>${icon('block')}<span><b>Low Tide</b> (2-): your Block grows by 2.</span></div>
          <div>${icon('map')}<span>Chart a course through 3 acts and break the storm.</span></div>
        </div>
      </div>
      <div class="hero-pick">${heroPicker()}</div>
      <div class="title-foot">Mouse: drag cards onto foes · Keys: 1-0 pick a card, Enter play, E end turn, Q W R potions, D deck, M chart, K compendium, S sound</div>
    </div>`;
  app.screenEl.onpointerdown = (ev) => {
    const tab = ev.target.closest('[data-hero]');
    if (tab) { app.hero = tab.dataset.hero; redrawHero(); return; }
    const arrow = ev.target.closest('[data-storm]');
    if (arrow && !arrow.disabled) { app.storm += Number(arrow.dataset.storm); redrawStorm(); return; }
    if (ev.target.closest('[data-codex]')) return app.go('codex');
    if (ev.target.closest('[data-new]')) app.newRun();
    else if (ev.target.closest('[data-continue]')) app.continueRun();
  };
  app.keyHandler = (ev) => {
    if (ev.key === 'h' || ev.key === 'H') { app.hero = HERO_IDS[(HERO_IDS.indexOf(app.hero) + 1) % HERO_IDS.length]; redrawHero(); return; }
    if (ev.key === 'ArrowLeft' && app.storm > 0) { app.storm -= 1; redrawStorm(); return; }
    if (ev.key === 'ArrowRight' && app.storm < unlocked) { app.storm += 1; redrawStorm(); return; }
    if (ev.key === 'k' || ev.key === 'K') return app.go('codex');
    if (ev.key === 'n' || ev.key === 'N') app.newRun();
    else if ((ev.key === 'c' || ev.key === 'C' || ev.key === 'Enter') && hasSave) app.continueRun();
    else if (ev.key === 'Enter') app.newRun();
  };
}
