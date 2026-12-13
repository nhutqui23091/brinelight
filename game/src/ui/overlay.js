// Things drawn over any screen: the card grid (view a pile or the deck, or pick a card to remove
// or upgrade, with the upgrade previewed), the read-only sea chart, and hover tooltips.

import { cardHtml } from './card-view.js';
import { mapSvg } from './map-view.js';
import { sfx } from '../audio/sfx.js';

let overlayEl = null;
let tipEl = null;
let stageEl = null;
let onClose = null;

export function initOverlay(stage, overlay, tip) {
  stageEl = stage;
  overlayEl = overlay;
  tipEl = tip;
  stage.addEventListener('pointerover', (ev) => {
    const t = ev.target.closest('[data-tip]');
    if (!t) {
      tipEl.classList.remove('show');
      return;
    }
    tipEl.innerHTML = t.dataset.tip;
    tipEl.classList.add('show');
    placeTip(t);
  });
  stage.addEventListener('pointerleave', () => tipEl.classList.remove('show'));
}

function placeTip(target) {
  const s = stageEl.getBoundingClientRect();
  const k = s.width / 1280;
  const r = target.getBoundingClientRect();
  const x = (r.left - s.left + r.width / 2) / k;
  const top = (r.top - s.top) / k;
  const bottom = (r.bottom - s.top) / k;
  tipEl.style.left = `${Math.max(130, Math.min(1150, x))}px`;
  if (top > 160) {
    tipEl.style.top = `${top - 10}px`;
    tipEl.classList.add('above');
  } else {
    tipEl.style.top = `${bottom + 10}px`;
    tipEl.classList.remove('above');
  }
}

export function overlayOpen() {
  return overlayEl.classList.contains('show');
}

export function closeOverlay() {
  overlayEl.classList.remove('show');
  overlayEl.innerHTML = '';
  const cb = onClose;
  onClose = null;
  cb?.();
}

/** A grid of cards. With onPick, clicking a card picks it (and closes); preview shows upgrades. */
export function showCards(title, cards, onPick = null, previewUpgrade = false) {
  overlayEl.innerHTML = `<div class="overlay-panel">
    <div class="overlay-title">${title}</div>
    <div class="card-grid">${cards.length ? cards.map((c) => `<div class="grid-slot ${onPick ? 'pickable' : ''}" data-uid="${c.uid}">${cardHtml(previewUpgrade ? { ...c, up: true } : c)}</div>`).join('') : '<div class="empty-note">No cards here.</div>'}</div>
    <button class="btn ghost overlay-close">${onPick ? 'Cancel' : 'Close'} (Esc)</button>
  </div>`;
  overlayEl.classList.add('show');
  overlayEl.onpointerdown = (ev) => {
    if (ev.target.closest('.overlay-close') || ev.target === overlayEl) {
      sfx.click();
      closeOverlay();
      return;
    }
    const slot = ev.target.closest('.grid-slot.pickable');
    if (slot && onPick) {
      const card = cards.find((c) => String(c.uid) === slot.dataset.uid);
      closeOverlay();
      if (card) onPick(card);
    }
  };
}

export function showChart(run) {
  overlayEl.innerHTML = `<div class="overlay-panel chart-panel">${mapSvg(run, false)}<button class="btn ghost overlay-close">Close (Esc)</button></div>`;
  overlayEl.classList.add('show');
  overlayEl.onpointerdown = (ev) => {
    if (ev.target.closest('.overlay-close') || ev.target === overlayEl) closeOverlay();
  };
}
