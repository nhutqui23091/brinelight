// Strange tides: the "?" rooms. Each event is a short scene with choices; a choice's run(run, api)
// changes the run and returns the line shown after. api offers the run's verbs (addCard, relic...).

export const EVENTS = {
  wreck: {
    title: 'The Singing Wreck',
    art: 'ship',
    text: 'A capsized schooner hums in the fog. Something glints in its hold, below the waterline.',
    choices: [
      { label: 'Dive into the hold', hint: 'Gain a Keepsake. Lose 8 HP.', run: (run, api) => { api.hurt(8); const r = api.randomRelic(); return `You surface gasping, clutching the ${r}.`; } },
      { label: 'Salvage the deck', hint: 'Gain 45 gold.', run: (run, api) => { api.gold(45); return 'Coins rattle in a waterlogged purse.'; } },
      { label: 'Leave it singing', hint: 'Nothing happens.', run: () => 'The song follows you a while, then fades.' },
    ],
  },
  tidepool: {
    title: 'A Moonlit Tidepool',
    art: 'moon',
    text: 'Still water mirrors a second moon. Your reflection holds out a card you have never seen.',
    choices: [
      { label: 'Take the card', hint: 'Add a random rare card. Add Waterlogged.', run: (run, api) => { const c = api.addRandomCard('rare'); api.addCard('waterlogged'); return `${c} joins your deck, and a heavy dampness with it.`; } },
      { label: 'Drink from the pool', hint: 'Heal 20 HP.', run: (run, api) => { api.heal(20); return 'Cold, clean, impossibly sweet.'; } },
    ],
  },
  hermit: {
    title: 'The Hermit Crab Merchant',
    art: 'crab',
    text: '"Old shells for new!" A crab the size of a rowboat offers to swap one of your cards.',
    choices: [
      { label: 'Trade a Strike', hint: 'Remove an Oar Strike. Add a random uncommon card.', run: (run, api) => { if (!api.removeCard('oar_strike')) return 'You have no Oar Strike left to trade. The crab sulks.'; const c = api.addRandomCard('uncommon'); return `The crab clacks happily. You receive ${c}.`; } },
      { label: 'Polish its shell', hint: 'Upgrade a random card.', run: (run, api) => { const c = api.upgradeRandom(); return c ? `In thanks, it sharpens your ${c}.` : 'It thanks you warmly.'; } },
    ],
  },
  beacon: {
    title: 'An Unlit Beacon',
    art: 'lantern',
    text: 'A drowned lighthouse rises from the shoals. Its great lamp is dark, its oil long spilled.',
    choices: [
      { label: 'Relight it with your own flame', hint: 'Lose 6 Max HP. Upgrade 2 random cards.', run: (run, api) => { api.loseMaxHp(6); const a = api.upgradeRandom(); const b = api.upgradeRandom(); return `The beam sweeps the sea. ${[a, b].filter(Boolean).join(' and ') || 'Your deck'} glow brighter.`; } },
      { label: 'Search the keeper\'s room', hint: 'Gain 25 gold and heal 8 HP.', run: (run, api) => { api.gold(25); api.heal(8); return 'A dry blanket, a tin of biscuits, a few coins.'; } },
    ],
  },
};
