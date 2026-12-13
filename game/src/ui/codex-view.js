// The Compendium: every card, keepsake, potion and creature of the sea, browsable from the title.
// Cards filter by hero and flip to their upgraded side; creatures list their acts and moves.

import { CARDS } from '../data/cards.js';
import { RELICS } from '../data/relics.js';
import { POTIONS } from '../data/potions.js';
import { ENEMIES, ENCOUNTERS, ACT_NAMES } from '../data/enemies.js';
import { HEROES, HERO_IDS } from '../data/heroes.js';
import { enemySvg } from '../art/enemy-art.js';
import { icon } from '../art/icons.js';
import { cardHtml } from './card-view.js';
import { potionSvg } from './hud.js';
import { sfx } from '../audio/sfx.js';

const TABS = [['cards', 'Cards'], ['relics', 'Keepsakes'], ['potions', 'Bottled Tides'], ['foes', 'Creatures']];
const CARD_FILTERS = [['all', 'All'], ['shared', 'Shared'], ...HERO_IDS.map((id) => [id, HEROES[id].name.replace('The ', '')])];
const RARITY_ORDER = { starter: 0, common: 1, uncommon: 2, rare: 3, curse: 4 };
const TYPE_ORDER = { attack: 0, skill: 1, power: 2, curse: 3 };
const STATUS_WORD = { soaked: 'Soaked', brittle: 'Brittle', brine: 'Brine', swell: 'Swell', barnacles: 'Barnacles' };

/** The first act each creature turns up in, and whether it is an elite or a boss there. */
function actOf(id) {
  for (const act of Object.keys(ENCOUNTERS)) {
    for (const groups of Object.values(ENCOUNTERS[act])) if (groups.some((g) => g.includes(id))) return Number(act);
  }
  return 1;
}

function moveLine(name, m) {
  const parts = [];
  if (m.dmg) parts.push(`${m.dmg}${m.hits > 1 ? `×${m.hits}` : ''} dmg`);
  if (m.block) parts.push(`${m.block} Block`);
  for (const a of m.apply ?? []) parts.push(`${a.n} ${STATUS_WORD[a.status] ?? a.status}${a.to === 'player' ? '' : ' (self)'}`);
  if (m.summon) parts.push('summons');
  const label = name.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
  return `<li><b>${label}</b>${parts.length ? ` · ${parts.join(', ')}` : ` · ${m.intent.replace('_', ' ')}`}</li>`;
}

export function renderCodex(app) {
  const state = { tab: 'cards', filter: 'all', up: false };

  const cardsBody = () => {
    const ids = Object.keys(CARDS)
      .filter((id) => state.filter === 'all' || (state.filter === 'shared' ? !CARDS[id].hero && CARDS[id].rarity !== 'starter' : (CARDS[id].hero === state.filter || (CARDS[id].rarity === 'starter' && HEROES[state.filter].deck.some((d) => (d.id ?? d) === id)))))
      .sort((a, b) => (TYPE_ORDER[CARDS[a].type] - TYPE_ORDER[CARDS[b].type]) || (RARITY_ORDER[CARDS[a].rarity] - RARITY_ORDER[CARDS[b].rarity]) || CARDS[a].name.localeCompare(CARDS[b].name));
    const filters = CARD_FILTERS.map(([id, label]) => `<button class="codex-chip ${state.filter === id ? 'on' : ''}" data-filter="${id}">${label}</button>`).join('');
    return `<div class="codex-sub">${filters}<button class="codex-chip up ${state.up ? 'on' : ''}" data-up>${state.up ? 'Upgraded' : 'Base'} <small>(U)</small></button><span class="codex-count">${ids.length} cards</span></div>
      <div class="codex-grid cards">${ids.map((id) => cardHtml({ id, up: state.up && !CARDS[id].unplayable }, { extraClass: 'mini' })).join('')}</div>`;
  };

  const relicsBody = () => {
    const ids = Object.keys(RELICS).sort((a, b) => (RARITY_ORDER[RELICS[a].rarity] ?? -1) - (RARITY_ORDER[RELICS[b].rarity] ?? -1));
    return `<div class="codex-sub"><span class="codex-count">${ids.length} keepsakes · starter keepsakes belong to one hero</span></div>
      <div class="codex-grid tiles">${ids.map((id) => {
        const r = RELICS[id];
        const owner = HERO_IDS.find((h) => HEROES[h].relic === id);
        return `<div class="codex-tile r-${r.rarity}"><span class="relic big">${icon(r.glyph)}</span><div><b>${r.name}</b><em>${owner ? `${HEROES[owner].name}'s` : r.rarity}</em><p>${r.text}</p></div></div>`;
      }).join('')}</div>`;
  };

  const potionsBody = () => {
    const ids = Object.keys(POTIONS);
    return `<div class="codex-sub"><span class="codex-count">${ids.length} potions · three belt slots · drink on your turn for free (Q W R)</span></div>
      <div class="codex-grid tiles">${ids.map((id) => {
        const p = POTIONS[id];
        return `<div class="codex-tile r-${p.rarity}"><span class="codex-potion">${potionSvg(id)}</span><div><b>${p.name}</b><em>${p.rarity}</em><p>${p.text}</p></div></div>`;
      }).join('')}</div>`;
  };

  const foesBody = () => {
    const ids = Object.keys(ENEMIES).sort((a, b) => (actOf(a) - actOf(b)) || ((ENEMIES[a].boss ? 2 : ENEMIES[a].elite ? 1 : 0) - (ENEMIES[b].boss ? 2 : ENEMIES[b].elite ? 1 : 0)));
    return `<div class="codex-sub"><span class="codex-count">${ids.length} creatures across ${Object.keys(ACT_NAMES).length} acts</span></div>
      <div class="codex-grid foes">${ids.map((id) => {
        const e = ENEMIES[id];
        const tier = e.boss ? 'boss' : e.elite ? 'elite' : 'foe';
        const hp = e.hp[0] === e.hp[1] ? e.hp[0] : `${e.hp[0]}–${e.hp[1]}`;
        return `<div class="codex-foe ${tier}"><div class="codex-foe-art">${enemySvg(e.art)}</div><div class="codex-foe-info">
          <b>${e.name}</b><em>Act ${actOf(id)} · ${ACT_NAMES[actOf(id)]} · ${tier === 'foe' ? '' : `${tier} · `}${hp} HP</em>
          <ul>${Object.entries(e.moves).map(([n, m]) => moveLine(n, m)).join('')}</ul></div></div>`;
      }).join('')}</div>`;
  };

  const draw = () => {
    const body = { cards: cardsBody, relics: relicsBody, potions: potionsBody, foes: foesBody }[state.tab]();
    app.screenEl.innerHTML = `
      <div class="codex">
        <div class="codex-head">
          <div class="codex-title">Compendium<small>Everything the sea may give you, and everything it may send against you.</small></div>
          <div class="codex-tabs">${TABS.map(([id, label], i) => `<button class="codex-tab ${state.tab === id ? 'on' : ''}" data-tab="${id}"><i>${i + 1}</i>${label}</button>`).join('')}</div>
          <button class="btn ghost codex-back" data-back>Back <small>(Esc)</small></button>
        </div>
        <div class="codex-body">${body}</div>
      </div>`;
  };

  const setTab = (tab) => { if (tab && tab !== state.tab) { state.tab = tab; sfx.click(); draw(); } };
  app.screenEl.onpointerdown = (ev) => {
    const t = ev.target.closest('[data-tab]');
    if (t) return setTab(t.dataset.tab);
    const f = ev.target.closest('[data-filter]');
    if (f) { state.filter = f.dataset.filter; sfx.click(); return draw(); }
    if (ev.target.closest('[data-up]')) { state.up = !state.up; sfx.click(); return draw(); }
    if (ev.target.closest('[data-back]')) app.go('title');
  };
  app.keyHandler = (ev) => {
    if (ev.key === 'Escape' || ev.key === 'Backspace' || ev.key === 'k' || ev.key === 'K') return app.go('title');
    if (ev.key >= '1' && ev.key <= String(TABS.length)) return setTab(TABS[Number(ev.key) - 1][0]);
    if (ev.key === 'Tab') { ev.preventDefault(); return setTab(TABS[(TABS.findIndex(([id]) => id === state.tab) + 1) % TABS.length][0]); }
    if ((ev.key === 'u' || ev.key === 'U') && state.tab === 'cards') { state.up = !state.up; draw(); }
  };
  draw();
}
