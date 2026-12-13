// Saving the voyage between visits: the run as JSON in localStorage, written on the chart and on
// entering a room, so closing the tab mid-fight restarts that fight rather than losing the run.

const KEY = 'brinelight.save.v1';
let enabled = true;

export function disableSaving() {
  enabled = false;
}

export function saveRun(run) {
  if (!enabled) return;
  try {
    localStorage.setItem(KEY, JSON.stringify(run));
  } catch {
    // Private windows may refuse storage: the run simply is not kept.
  }
}

export function loadRun() {
  if (!enabled) return null;
  try {
    const text = localStorage.getItem(KEY);
    return text ? JSON.parse(text) : null;
  } catch {
    return null;
  }
}

export function clearRun() {
  if (!enabled) return;
  try {
    localStorage.removeItem(KEY);
  } catch {
    // nothing to clear
  }
}
