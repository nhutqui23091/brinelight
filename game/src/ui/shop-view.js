// The Drifting Shop: a hermit's houseboat selling cards and a Keepsake, and, for a price, taking
// one card out of your deck for good.

import { RELICS } from '../data/relics.js';
import { addCard, addRelic, shopStock } from '../engine/run.js';
import { icon } from '../art/icons.js';
import { sfx } from '../audio/sfx.js';
import { cardHtml } from './card-view.js';
import { hudHtml, potionSvg } from './hud.js';
import { POTIONS, POTION_SLOTS, addPotion } from '../data/potions.js';

export function renderShop(app) {
  const run = app.run;
  const stock = shopStock(run);

  const draw = () => {
    app.screenEl.innerHTML = `
      ${hudHtml(run)}
      <div class="shop-screen">
        <div class="shop-head"><div class="room-title">The Drifting Shop</div><div class="room-sub">"Everything salvaged, nothing stolen. Mostly."</div></div>
        <div class="shop-cards">
          ${stock.cards.map((c, i) => `<div class="shop-slot ${c.sold ? 'sold' : ''}" data-buy-card="${i}">${cardHtml(c, { price: c.price, affordable: run.gold >= c.price })}</div>`).join('')}
        </div>
        <div class="shop-bottom">
          ${stock.potions.map((p, i) => `<button class="shop-potion ${p.sold ? 'sold' : ''} ${run.gold < p.price ? 'poor' : ''}" data-buy-potion="${i}" data-tip="<b>${POTIONS[p.id].name}</b><br>${POTIONS[p.id].text}">${potionSvg(p.id)}<span>${POTIONS[p.id].name}</span><b>${icon('coin', 'coin-ico')}${p.price}</b></button>`).join('')}
          ${stock.relics.map((r, i) => `<button class="shop-relic ${r.sold ? 'sold' : ''} ${run.gold < r.price ? 'poor' : ''}" data-buy-relic="${i}" data-tip="${RELICS[r.id].text}">${icon(RELICS[r.id].glyph)}<span>${RELICS[r.id].name}<small>${RELICS[r.id].text}</small></span><b>${icon('coin', 'coin-ico')}${r.price}</b></button>`).join('')}
          <button class="shop-relic remove ${stock.removed ? 'sold' : ''} ${run.gold < stock.removePrice ? 'poor' : ''}" data-remove>${icon('fog')}<span>Card Removal<small>Remove one card from your deck.</small></span><b>${icon('coin', 'coin-ico')}${stock.removePrice}</b></button>
          <button class="btn primary" data-leave>Leave shop (Enter)</button>
        </div>
      </div>`;
  };
  const pay = (price) => {
    if (run.gold < price) {
      sfx.deny();
      return false;
    }
    run.gold -= price;
    sfx.coin();
    return true;
  };
  draw();
  app.screenEl.onpointerdown = (ev) => {
    const c = ev.target.closest('[data-buy-card]');
    if (c) {
      const item = stock.cards[Number(c.dataset.buyCard)];
      if (!item.sold && pay(item.price)) {
        item.sold = true;
        addCard(run, item.id, item.up);
      }
      return draw();
    }
    const pb = ev.target.closest('[data-buy-potion]');
    if (pb) {
      const item = stock.potions[Number(pb.dataset.buyPotion)];
      if (!item.sold && run.potions.length >= POTION_SLOTS) sfx.deny();
      else if (!item.sold && pay(item.price)) {
        item.sold = true;
        addPotion(run, item.id);
      }
      return draw();
    }
    const r = ev.target.closest('[data-buy-relic]');
    if (r) {
      const item = stock.relics[Number(r.dataset.buyRelic)];
      if (!item.sold && pay(item.price)) {
        item.sold = true;
        addRelic(run, item.id);
      }
      return draw();
    }
    if (ev.target.closest('[data-remove]') && !stock.removed && run.gold >= stock.removePrice) {
      return app.pickCard('Remove a card from your deck', run.deck, (card) => {
        if (!pay(stock.removePrice)) return;
        stock.removed = true;
        run.deck = run.deck.filter((d) => d.uid !== card.uid);
        draw();
      });
    }
    if (ev.target.closest('[data-leave]')) app.go('map');
    return undefined;
  };
  app.keyHandler = (ev) => { if (ev.key === 'Enter') app.go('map'); };
}
