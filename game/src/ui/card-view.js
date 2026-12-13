// One card face as HTML: cost gem, name banner, art window, type line and rules text. In a fight
// the numbers are live (Swell, Brittle and the Tide already counted) and tinted when they changed.

import { CARDS, cardCost, cardName, cardValues } from '../data/cards.js';
import { attackDamage, blockGain } from '../engine/statuses.js';
import { icon } from '../art/icons.js';

const KEYWORDS = /\b(Surge|Ebb|High Tide|Low Tide|Soaked|Brittle|Brine|Swell|Barnacles|Exhaust|Block|ALL|Energy|Tide)\b/g;

function liveValue(key, value, combat) {
  if (!combat) return { value, delta: 0 };
  if (key === 'dmg') {
    const live = attackDamage(value, combat.player, null, combat.tide);
    return { value: live, delta: live - value };
  }
  if (key === 'block') {
    const live = blockGain(value, combat.tide);
    return { value: live, delta: live - value };
  }
  return { value, delta: 0 };
}

export function cardText(id, up, combat = null) {
  const def = CARDS[id];
  const values = cardValues(id, up);
  return def.text
    .replace(/\{(\w+)\}/g, (_, key) => {
      const { value, delta } = liveValue(key, values[key], combat);
      const cls = delta > 0 ? 'num up' : delta < 0 ? 'num down' : up && CARDS[id].up[key] !== undefined && CARDS[id].up[key] !== CARDS[id].base[key] ? 'num plus' : 'num';
      return `<b class="${cls}">${value}</b>`;
    })
    .replace(KEYWORDS, '<em>$1</em>');
}

/** The full card element's HTML. opts: combat (live numbers and cost), playable, extraClass, price. */
export function cardHtml(card, opts = {}) {
  const def = CARDS[card.id];
  const combat = opts.combat ?? null;
  const printed = cardCost(card.id, card.up);
  const cost = combat ? combat.costOf(card) : printed;
  const costCls = cost < printed ? 'cost cheaper' : 'cost';
  const classes = ['card', `t-${def.type}`, `r-${def.rarity}`, card.up ? 'upgraded' : '', opts.playable === false ? 'unplayable' : '', opts.extraClass ?? ''].filter(Boolean).join(' ');
  return `<div class="${classes}" data-uid="${card.uid ?? ''}" data-id="${card.id}">
    <div class="card-frame">
      ${def.unplayable ? '' : `<div class="${costCls}">${cost}</div>`}
      <div class="card-name">${cardName(card.id, card.up)}</div>
      <div class="card-art">${icon(def.art, 'art-ico')}<div class="art-sheen"></div></div>
      <div class="card-type">${def.type}${def.rarity !== 'starter' && def.rarity !== 'curse' ? ` · ${def.rarity}` : ''}</div>
      <div class="card-text"><span>${cardText(card.id, card.up, combat)}</span></div>
    </div>
    ${opts.price !== undefined ? `<div class="price ${opts.affordable === false ? 'poor' : ''}">${icon('coin', 'coin-ico')}${opts.price}</div>` : ''}
  </div>`;
}
