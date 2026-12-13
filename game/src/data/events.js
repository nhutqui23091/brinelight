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
      { label: 'Trade a Strike', hint: 'Remove a starter attack. Add a random uncommon card.', run: (run, api) => { const old = api.removeStarterAttack(); if (!old) return 'You have no starter attack left to trade. The crab sulks.'; const c = api.addRandomCard('uncommon'); return `The crab takes your ${old} and clacks happily. You receive ${c}.`; } },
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
  siren: {
    title: 'The Siren\'s Rock',
    art: 'shell',
    text: 'A voice drifts over the black rocks, sweet as a lullaby. It knows your name, and your mother\'s.',
    choices: [
      { label: 'Row toward the song', hint: 'Add a random rare card. Lose 10 HP.', run: (run, api) => { api.hurt(10); const c = api.addRandomCard('rare'); return `The rocks scrape your hull. You come away humming ${c}.`; } },
      { label: 'Sing back', hint: 'Gain a random potion.', run: (run, api) => { const p = api.potion(); return p ? `Silence, then a laugh. A bottle of ${p} bobs against the bow.` : 'She laughs, but your belt is too full to take her gift.'; } },
      { label: 'Stop your ears with wax', hint: 'Heal 6 HP.', run: (run, api) => { api.heal(6); return 'You row on in muffled peace.'; } },
    ],
  },
  smugglers: {
    title: 'Smugglers\' Cove',
    art: 'barrel',
    text: 'Lanterns hooded, crates stacked high. A one-eyed quartermaster eyes your purse.',
    choices: [
      { label: 'Buy the sealed crate', hint: 'Pay 60 gold. Gain a Keepsake.', run: (run, api) => { if (!api.hasGold(60)) return '"Come back with real coin," she spits.'; api.gold(-60); const r = api.randomRelic(); return `Inside, wrapped in oilcloth: the ${r}.`; } },
      { label: 'Share their grog', hint: 'Heal 15 HP. Add Waterlogged.', run: (run, api) => { api.heal(15); api.addCard('waterlogged'); return 'Warm, loud, and your head is heavy for days.'; } },
      { label: 'Slip away', hint: 'Gain 15 gold on the way out.', run: (run, api) => { api.gold(15); return 'A coin purse, left unattended. Their loss.'; } },
    ],
  },
  whirlpool: {
    title: 'A Small Whirlpool',
    art: 'spiral',
    text: 'The sea turns in a slow, patient circle, hungry for something you no longer need.',
    choices: [
      { label: 'Feed it a card', hint: 'Remove a curse, or else a starter attack.', run: (run, api) => { const c = api.cleanse(); return c ? `${c} spins down and is gone.` : 'You have nothing it wants.'; } },
      { label: 'Ride the current', hint: 'Lose 5 HP. Upgrade a random card. Gain 20 gold.', run: (run, api) => { api.hurt(5); api.gold(20); const c = api.upgradeRandom(); return `You are flung clear, bruised and richer${c ? `, your ${c} honed by the salt` : ''}.`; } },
    ],
  },
};
