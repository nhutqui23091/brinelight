// The top bar shown over the chart and in fights: the Keeper's HP and gold, keepsakes, the act
// and floor, a strip of the route sailed so far toward the boss, and the deck and sound buttons.

import { RELICS } from '../data/relics.js';
import { ACT_NAMES } from '../data/enemies.js';
import { MAP_ROWS } from '../engine/map-gen.js';
import { floorNumber } from '../engine/run.js';
import { icon } from '../art/icons.js';
import { isMuted } from '../audio/sfx.js';
import { HEROES } from '../data/heroes.js';
import { POTIONS, POTION_KEYS, POTION_SLOTS } from '../data/potions.js';

/** A stoppered flask, tinted with the potion's colour. */
export function potionSvg(id) {
  const color = POTIONS[id]?.color ?? '#8aa';
  return `<svg class="flask" viewBox="0 0 40 48"><path d="M15 4 H25 V14 Q34 19 34 31 Q34 44 20 44 Q6 44 6 31 Q6 19 15 14Z" fill="#0b1a24" stroke="#cfe6ee" stroke-width="2"/>
    <path d="M8.5 29 Q20 24 31.5 29 Q32 42 20 42 Q8 42 8.5 29Z" fill="${color}"/><ellipse cx="14" cy="32" rx="2.5" ry="4" fill="#fff" opacity=".45"/>
    <rect x="13" y="1" width="14" height="6" rx="2" fill="#a77b45"/></svg>`;
}

function potionBelt(run) {
  const slots = [];
  for (let i = 0; i < POTION_SLOTS; i += 1) {
    const id = (run.potions ?? [])[i];
    slots.push(id
      ? `<button class="potion-slot" data-potion="${i}" data-tip="<b>${POTIONS[id].name}</b><br>${POTIONS[id].text}<br><i>In a fight: click it or press ${POTION_KEYS[i].toUpperCase()}. Costs no Energy.</i>">${potionSvg(id)}</button>`
      : '<span class="potion-slot empty" data-tip="An empty belt slot for a Bottled Tide."></span>');
  }
  return `<div class="hud-potions">${slots.join('')}</div>`;
}

function routeStrip(run) {
  const row = run.pos ? run.pos.row : -1;
  const visited = run.visited.filter((v) => v.startsWith(`${run.act}:`)).map((v) => {
    const [, r, c] = v.split(':').map(Number);
    return run.map.nodes.find((n) => n.row === r && n.col === c);
  });
  const cells = [];
  for (let r = 0; r <= MAP_ROWS; r += 1) {
    const node = visited.find((n) => n && n.row === r);
    const kind = r === MAP_ROWS ? 'boss' : node ? node.kind : null;
    const cls = r === row ? 'here' : r < row ? 'done' : 'ahead';
    cells.push(`<span class="route-cell ${cls} k-${kind ?? 'none'}" data-tip="${r === MAP_ROWS ? 'The boss of this act' : node ? `Floor ${r + 1}: ${node.kind}` : `Floor ${r + 1}`}">${kind ? icon(kind) : ''}</span>`);
  }
  return `<div class="route-strip">${cells.join('<i></i>')}</div>`;
}

export function hudHtml(run, hpOverride = null) {
  const hp = hpOverride ?? run.hp;
  return `<div class="hud">
    <div class="hud-left">
      <div class="hud-name">${HEROES[run.hero ?? 'keeper'].name}</div>
      <div class="hud-stat hp" data-tip="Hit points. At 0 the light goes out.">${icon('heart')}<b>${hp}</b>/${run.maxHp}</div>
      <div class="hud-stat gold" data-tip="Gold, for the drifting shops.">${icon('coin')}<b>${run.gold}</b></div>
      <div class="hud-relics ${run.relics.length > 4 ? 'tight' : ''}">${run.relics.map((id) => `<span class="relic" data-tip="<b>${RELICS[id].name}</b><br>${RELICS[id].text}">${icon(RELICS[id].glyph)}</span>`).join('')}</div>
    </div>
    <div class="hud-center">
      <div class="hud-act">Act ${run.act} · ${ACT_NAMES[run.act]} <span class="hud-floor">Floor ${floorNumber(run)}</span></div>
      ${routeStrip(run)}
    </div>
    <div class="hud-right">
      ${potionBelt(run)}
      <button class="hud-btn" data-action="map" data-tip="Sea chart (M)">${icon('map')}</button>
      <button class="hud-btn" data-action="deck" data-tip="Your deck (D)">${icon('deck')}<b>${run.deck.length}</b></button>
      <button class="hud-btn" data-action="mute" data-tip="Sound (S)">${icon(isMuted() ? 'mute' : 'sound')}</button>
    </div>
  </div>`;
}
