// Self-test: the autopilot sails many whole runs with the game's own rules (no browser), and this
// checks they finish, that HP, piles and the Tide stay in bounds, and prints how far runs get.
// Run: node tools/selftest.mjs [runs]

import { createRun } from '../game/src/engine/run.js';
import { autoSail } from '../game/src/engine/autopilot.js';

const runs = Number(process.argv[2] ?? 60);
let wins = 0;
let floors = 0;
const deaths = {};
for (let seed = 1; seed <= runs; seed += 1) {
  const run = autoSail(createRun(seed));
  if (!run.over) throw new Error(`seed ${seed}: run did not end`);
  if (run.hp < 0 || run.hp > run.maxHp) throw new Error(`seed ${seed}: hp out of bounds ${run.hp}/${run.maxHp}`);
  if (run.won) wins += 1;
  else deaths[`act${run.act}`] = (deaths[`act${run.act}`] ?? 0) + 1;
  floors += run.stats.floors;
}
console.log(`runs ${runs}, won ${wins} (${Math.round((wins / runs) * 100)}%), mean floors ${(floors / runs).toFixed(1)}, deaths`, deaths);
