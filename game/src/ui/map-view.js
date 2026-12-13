// The sea chart: the act's rooms drawn as an inked chart, currents between them, the route sailed
// in lantern-gold, and the rooms you can sail to next glowing. Click one (or press 1-4) to go.

import { ACT_NAMES, ENEMIES, ENCOUNTERS } from '../data/enemies.js';
import { MAP_ROWS, ROOM } from '../engine/map-gen.js';
import { nextChoices } from '../engine/run.js';
import { enemySvg } from '../art/enemy-art.js';
import { icon } from '../art/icons.js';
import { hudHtml } from './hud.js';

const ROOM_INFO = {
  fight: { name: 'Fight', text: 'A creature of the shallows.' },
  elite: { name: 'Elite', text: 'A deadly foe. Drops a Keepsake.' },
  rest: { name: 'Campfire', text: 'Rest to heal, or temper a card.' },
  shop: { name: 'Drifting Shop', text: 'Buy cards and Keepsakes, or remove a card.' },
  event: { name: 'Strange Tide', text: 'Something unexpected.' },
  treasure: { name: 'Treasure', text: 'A chest washed ashore.' },
  boss: { name: 'Boss', text: 'The master of this act.' },
};

export function nodeXY(node) {
  if (node.kind === ROOM.boss) return { x: 640, y: 112 };
  return { x: 340 + node.col * 100 + node.jx, y: 655 - node.row * 51 + node.jy };
}

export function mapSvg(run, interactive = true) {
  const choices = interactive ? nextChoices(run) : [];
  const isChoice = (n) => choices.includes(n);
  const visited = new Set(run.visited.filter((v) => v.startsWith(`${run.act}:`)).map((v) => v.slice(v.indexOf(':') + 1)));
  const key = (n) => `${n.row}:${n.col}`;
  const nodes = run.map.nodes;
  const lines = [];
  for (const n of nodes) {
    for (const c of n.next) {
      const m = nodes.find((x) => x.row === n.row + 1 && (x.kind === ROOM.boss ? true : x.col === c));
      if (!m) continue;
      const a = nodeXY(n);
      const b = nodeXY(m);
      const sailed = visited.has(key(n)) && visited.has(key(m));
      const open = run.pos && key(n) === `${run.pos.row}:${run.pos.col}` && isChoice(m);
      lines.push(`<path class="current-line ${sailed ? 'sailed' : ''} ${open ? 'open' : ''}" d="M${a.x} ${a.y} Q${(a.x + b.x) / 2 + (n.col % 2 ? 8 : -8)} ${(a.y + b.y) / 2} ${b.x} ${b.y}"/>`);
    }
  }
  const here = run.pos ? `${run.pos.row}:${run.pos.col}` : null;
  const bossGroup = ENCOUNTERS[run.act].boss[0];
  const circles = nodes.map((n) => {
    const { x, y } = nodeXY(n);
    const k = key(n);
    const state = k === here ? 'here' : visited.has(k) ? 'visited' : isChoice(n) ? 'choice' : n.row <= (run.pos?.row ?? -1) ? 'past' : 'ahead';
    const index = choices.indexOf(n);
    const info = ROOM_INFO[n.kind];
    if (n.kind === ROOM.boss) {
      return `<g class="map-node boss ${state}" data-row="${n.row}" data-col="${n.col}" transform="translate(${x} ${y})" data-tip="<b>${ENEMIES[bossGroup[0]].name}</b><br>${info.text}">
        <circle r="54" class="boss-ring"/><foreignObject x="-50" y="-56" width="100" height="100">${enemySvg(ENEMIES[bossGroup[0]].art, 'boss-portrait')}</foreignObject>
        <text y="62" class="boss-name">${ENEMIES[bossGroup[0]].name}</text>
        ${index >= 0 ? `<text y="-60" class="node-key">${index + 1}</text>` : ''}</g>`;
    }
    return `<g class="map-node k-${n.kind} ${state}" data-row="${n.row}" data-col="${n.col}" transform="translate(${x} ${y})" data-tip="<b>${info.name}</b><br>${info.text}">
      <circle r="21" class="node-bg"/>
      <g transform="translate(-14 -14) scale(.4375)" class="node-ico">${icon(n.kind).replace('<svg', '<svg width="64" height="64"')}</g>
      ${state === 'here' ? '<circle r="29" class="here-ring"/>' : ''}
      ${index >= 0 ? `<text x="24" y="-16" class="node-key">${index + 1}</text>` : ''}
    </g>`;
  }).join('');
  return `<svg class="chart" viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="chartPaper" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="#1b3a4a"/><stop offset="1" stop-color="#0a1822"/></radialGradient>
      <pattern id="chartGrid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0 H0 V40" fill="none" stroke="#2b5468" stroke-width=".6" opacity=".5"/></pattern>
    </defs>
    <rect x="270" y="64" width="740" height="646" rx="18" fill="url(#chartPaper)" stroke="#3b6d80" stroke-width="2"/>
    <rect x="270" y="64" width="740" height="646" rx="18" fill="url(#chartGrid)"/>
    <g class="compass-rose" transform="translate(950 640)"><circle r="34" fill="none" stroke="#4d8197" stroke-width="1.5"/><path d="M0 -40 L7 0 L0 40 L-7 0Z" fill="#c9a24a" opacity=".8"/><path d="M-40 0 L0 -6 L40 0 L0 6Z" fill="#4d8197"/><text y="-46" text-anchor="middle" class="rose-n">N</text></g>
    ${lines.join('')}
    ${circles}
  </svg>`;
}

export function renderMap(app) {
  const run = app.run;
  const choices = nextChoices(run);
  const counts = {};
  for (const n of run.map.nodes) counts[n.kind] = (counts[n.kind] ?? 0) + 1;
  app.screenEl.innerHTML = `
    ${hudHtml(run)}
    <div class="map-screen">
      <div class="map-side left">
        <div class="act-title">Act ${run.act}</div>
        <div class="act-name">${ACT_NAMES[run.act]}</div>
        <p class="act-blurb">${run.act === 1 ? 'Bring the lantern through the fog-choked shallows to the drowned bell tower.' : 'Below the bell, the sea has no floor. Something vast waits in the dark.'}</p>
        <div class="map-prompt">${choices.length ? 'Choose your heading' : 'The way is shut'}</div>
        <div class="map-progress">Floor ${run.pos ? run.pos.row + 1 : 0} of ${MAP_ROWS + 1}</div>
      </div>
      ${mapSvg(run)}
      <div class="map-side right">
        <div class="legend-title">Legend</div>
        ${Object.entries(ROOM_INFO).map(([k, info]) => `<div class="legend-row k-${k}">${icon(k)}<span>${info.name}</span><small>${counts[k] ?? 0}</small></div>`).join('')}
        <div class="legend-hint">Click a glowing room<br>or press 1–${Math.max(1, choices.length)}</div>
      </div>
    </div>`;
  app.screenEl.onpointerdown = (ev) => {
    const g = ev.target.closest('.map-node.choice');
    if (!g) return;
    const node = run.map.nodes.find((n) => n.row === Number(g.dataset.row) && n.col === Number(g.dataset.col));
    if (node) app.enterRoom(node);
  };
  app.keyHandler = (ev) => {
    const index = Number(ev.key) - 1;
    if (index >= 0 && index < choices.length) app.enterRoom(choices[index]);
  };
}
