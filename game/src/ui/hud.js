// The top bar shown over the chart and in fights: the Keeper's HP and gold, keepsakes, the act
// and floor, a strip of the route sailed so far toward the boss, and the deck and sound buttons.

import { RELICS } from '../data/relics.js';
import { ACT_NAMES } from '../data/enemies.js';
import { MAP_ROWS } from '../engine/map-gen.js';
import { floorNumber } from '../engine/run.js';
import { icon } from '../art/icons.js';
import { isMuted } from '../audio/sfx.js';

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
      <div class="hud-name">The Keeper</div>
      <div class="hud-stat hp" data-tip="Hit points. At 0 the light goes out.">${icon('heart')}<b>${hp}</b>/${run.maxHp}</div>
      <div class="hud-stat gold" data-tip="Gold, for the drifting shops.">${icon('coin')}<b>${run.gold}</b></div>
      <div class="hud-relics">${run.relics.map((id) => `<span class="relic" data-tip="<b>${RELICS[id].name}</b><br>${RELICS[id].text}">${icon(RELICS[id].glyph)}</span>`).join('')}</div>
    </div>
    <div class="hud-center">
      <div class="hud-act">Act ${run.act} · ${ACT_NAMES[run.act]} <span class="hud-floor">Floor ${floorNumber(run)}</span></div>
      ${routeStrip(run)}
    </div>
    <div class="hud-right">
      <button class="hud-btn" data-action="map" data-tip="Sea chart (M)">${icon('map')}</button>
      <button class="hud-btn" data-action="deck" data-tip="Your deck (D)">${icon('deck')}<b>${run.deck.length}</b></button>
      <button class="hud-btn" data-action="mute" data-tip="Sound (S)">${icon(isMuted() ? 'mute' : 'sound')}</button>
    </div>
  </div>`;
}
