// Juice: floating damage numbers, screen shake, hit flashes, turn banners and spray particles.
// Everything is positioned in stage units (the 1280x720 stage), whatever the window's size.

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let stage = null;
let layer = null;
let instant = false;

export function initFx(stageEl, layerEl) {
  stage = stageEl;
  layer = layerEl;
}

/** Scenes for screenshots skip every animation and wait. */
export function setInstant(value) {
  instant = value;
}

export function isInstant() {
  return instant;
}

export function wait(ms) {
  return instant ? Promise.resolve() : sleep(ms);
}

function scale() {
  return stage.getBoundingClientRect().width / 1280;
}

/** An element's centre (or a point on it) in stage units. */
export function stagePoint(el, fx = 0.5, fy = 0.5) {
  const s = stage.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  const k = scale();
  return { x: (r.left - s.left + r.width * fx) / k, y: (r.top - s.top + r.height * fy) / k };
}

export function floatText(x, y, text, cls = '', delay = 0) {
  if (instant || !layer) return;
  const el = document.createElement('div');
  el.className = `float-text ${cls}`;
  el.textContent = text;
  el.style.left = `${x + (Math.random() * 30 - 15)}px`;
  el.style.top = `${y}px`;
  el.style.animationDelay = `${delay}ms`;
  layer.appendChild(el);
  setTimeout(() => el.remove(), 1400 + delay);
}

export function shake(el, strong = false) {
  if (instant || !el) return;
  el.classList.remove('shake', 'shake-strong');
  void el.offsetWidth;
  el.classList.add(strong ? 'shake-strong' : 'shake');
}

export function flash(el, cls = 'flash') {
  if (instant || !el) return;
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}

export function spray(x, y, color = '#9fe8ff', count = 14) {
  if (instant || !layer) return;
  for (let i = 0; i < count; i += 1) {
    const p = document.createElement('div');
    p.className = 'particle';
    const a = Math.random() * Math.PI * 2;
    const d = 30 + Math.random() * 70;
    p.style.left = `${x}px`;
    p.style.top = `${y}px`;
    p.style.background = color;
    p.style.setProperty('--dx', `${Math.cos(a) * d}px`);
    p.style.setProperty('--dy', `${Math.sin(a) * d - 30}px`);
    layer.appendChild(p);
    setTimeout(() => p.remove(), 900);
  }
}

export function banner(text, cls = '') {
  if (instant || !layer) return Promise.resolve();
  const el = document.createElement('div');
  el.className = `turn-banner ${cls}`;
  el.innerHTML = `<span>${text}</span>`;
  layer.appendChild(el);
  setTimeout(() => el.remove(), 1200);
  return sleep(650);
}

/** A ghost of a played card flying from its place in the hand to a point (a target or the discard). */
export function flyCard(cardEl, to) {
  if (instant || !cardEl || !layer) return;
  const from = stagePoint(cardEl);
  const ghost = cardEl.cloneNode(true);
  ghost.classList.add('card-ghost');
  ghost.style.left = `${from.x - 75}px`;
  ghost.style.top = `${from.y - 105}px`;
  ghost.style.setProperty('--tx', `${to.x - from.x}px`);
  ghost.style.setProperty('--ty', `${to.y - from.y}px`);
  layer.appendChild(ghost);
  setTimeout(() => ghost.remove(), 520);
}
