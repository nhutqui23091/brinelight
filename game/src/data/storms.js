// Storm levels: the difficulty ladder past a first win. Each level keeps every rule below it and
// adds one more. Winning a voyage at your highest Storm unlocks the next, up to Storm 5.

export const STORM_MAX = 5;

export const STORMS = [
  { level: 0, name: 'Calm Water', text: 'The voyage as charted.' },
  { level: 1, name: 'Squall', text: 'Every foe has 10% more HP.' },
  { level: 2, name: 'Gale', text: 'Elites and bosses begin each fight with 2 Swell.' },
  { level: 3, name: 'Tempest', text: 'Campfires heal 20% of your HP instead of 30%.' },
  { level: 4, name: 'Black Squall', text: 'You set out with a Waterlogged curse in your deck.' },
  { level: 5, name: 'The Long Night', text: 'You set out with 10 less max HP.' },
];

const KEY = 'brinelight.storm.v1';

/** The highest Storm unlocked on this machine. */
export function stormUnlocked() {
  try {
    return Math.min(STORM_MAX, Number(localStorage.getItem(KEY) ?? 0) || 0);
  } catch {
    return 0;
  }
}

/** Called on a win: unlocks the next Storm when this one was the highest. */
export function stormWon(level) {
  try {
    if (level >= stormUnlocked() && level < STORM_MAX) localStorage.setItem(KEY, String(level + 1));
  } catch {
    // Private mode: the ladder simply does not persist.
  }
}
