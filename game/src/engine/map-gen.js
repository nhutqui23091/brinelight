// The sea chart of one act: rows of rooms joined by currents, from the shore (row 0) up to the
// boss. Six paths wander upward a column at a time and never cross, so the chart reads as roads
// that fork and merge. Room kinds are dealt by row: an easy fight first, treasure mid-way, a
// campfire before the boss, and fights, elites, shops and strange tides in between.

export const MAP_ROWS = 10;
export const MAP_COLS = 7;
const PATHS = 6;

export const ROOM = {
  fight: 'fight', elite: 'elite', rest: 'rest', shop: 'shop', event: 'event', treasure: 'treasure', boss: 'boss',
};

function crosses(edges, row, c, nc) {
  return edges.some((e) => e.row === row && (e.from - c) * (e.to - nc) < 0);
}

export function generateMap(rng) {
  const nodes = new Map();
  const edges = [];
  const key = (r, c) => `${r}:${c}`;
  const ensure = (r, c) => {
    if (!nodes.has(key(r, c))) nodes.set(key(r, c), { row: r, col: c, kind: null, next: [], jx: rng.int(-12, 12), jy: rng.int(-5, 5) });
    return nodes.get(key(r, c));
  };

  const starts = [];
  for (let p = 0; p < PATHS; p += 1) {
    let col = p < 2 ? (p === 0 ? rng.int(0, 2) : rng.int(4, 6)) : rng.int(0, MAP_COLS - 1);
    starts.push(col);
    for (let row = 0; row < MAP_ROWS; row += 1) {
      const node = ensure(row, col);
      if (row === MAP_ROWS - 1) break;
      let nc = Math.max(0, Math.min(MAP_COLS - 1, col + rng.int(-1, 1)));
      if (crosses(edges, row, col, nc)) nc = col;
      if (!edges.some((e) => e.row === row && e.from === col && e.to === nc)) edges.push({ row, from: col, to: nc });
      if (!node.next.includes(nc)) node.next.push(nc);
      col = nc;
    }
  }

  // Deal room kinds row by row.
  const sorted = [...nodes.values()].sort((a, b) => a.row - b.row || a.col - b.col);
  const parents = (n) => sorted.filter((p) => p.row === n.row - 1 && p.next.includes(n.col));
  for (const n of sorted) {
    if (n.row === 0) n.kind = ROOM.fight;
    else if (n.row === MAP_ROWS - 1) n.kind = ROOM.rest;
    else if (n.row === 5) n.kind = ROOM.treasure;
    else {
      const avoid = new Set(parents(n).map((p) => p.kind).filter((k) => k !== ROOM.fight && k !== ROOM.event));
      const table = [[ROOM.fight, 46], [ROOM.event, 22]];
      if (n.row >= 2) table.push([ROOM.shop, 9]);
      if (n.row >= 3) table.push([ROOM.elite, 13]);
      if (n.row >= 4 && n.row !== MAP_ROWS - 2) table.push([ROOM.rest, 11]);
      let kind = rng.weighted(table);
      if (avoid.has(kind)) kind = ROOM.fight;
      if (n.row <= 2 && kind === ROOM.event && rng.chance(0.3)) kind = ROOM.fight;
      n.kind = kind;
    }
  }
  // Make sure an elite shows somewhere: the chart promises danger.
  if (!sorted.some((n) => n.kind === ROOM.elite)) {
    const candidates = sorted.filter((n) => n.row >= 6 && n.row <= 8 && n.kind === ROOM.fight);
    if (candidates.length) rng.pick(candidates).kind = ROOM.elite;
  }
  // Every chart carries at least two drifting shops and two strange tides, on different columns where
  // possible, so gold always has somewhere to go and no voyage is fights alone.
  const guarantee = (kind, count, minRow, maxRow) => {
    for (let have = sorted.filter((n) => n.kind === kind).length; have < count; have += 1) {
      const taken = new Set(sorted.filter((n) => n.kind === kind).map((n) => n.col));
      const pool = sorted.filter((n) => n.row >= minRow && n.row <= maxRow && n.kind === ROOM.fight
        && !parents(n).some((p) => p.kind === kind));
      if (!pool.length) return;
      const fresh = pool.filter((n) => !taken.has(n.col));
      rng.pick(fresh.length ? fresh : pool).kind = kind;
    }
  };
  guarantee(ROOM.shop, 2, 3, 7);
  guarantee(ROOM.event, 2, 1, 7);

  const boss = { row: MAP_ROWS, col: 3, kind: ROOM.boss, next: [], jx: 0, jy: 0 };
  for (const n of sorted) if (n.row === MAP_ROWS - 1) n.next.push(3);
  return { nodes: [...sorted, boss] };
}

export function findNode(map, row, col) {
  return map.nodes.find((n) => n.row === row && n.col === col) ?? null;
}

/** The rooms the player may sail to next: row 0 to start, else the current room's currents. */
export function reachableNodes(map, pos) {
  if (pos === null) return map.nodes.filter((n) => n.row === 0);
  const here = findNode(map, pos.row, pos.col);
  if (!here) return [];
  return here.next.map((c) => findNode(map, pos.row + 1, c)).filter(Boolean);
}
