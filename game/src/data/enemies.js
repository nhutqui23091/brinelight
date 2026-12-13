// The creatures of the drowned coast. Each has moves (what it can do) and a pattern that picks
// the next move, so its intent is shown a full turn before it acts. Intent kinds drive the icon:
// attack, defend, buff, debuff, summon, charge (and combinations such as attack+debuff).

export const ENEMIES = {
  // ---------- Act 1: The Shallows ----------
  gloomjelly: {
    name: 'Gloomjelly', hp: [20, 24], art: 'jelly',
    moves: {
      sting: { intent: 'attack', dmg: 6 },
      pulse: { intent: 'attack_debuff', dmg: 4, apply: [{ to: 'player', status: 'soaked', n: 1 }] },
    },
    pattern: (e, turn) => (turn % 2 === 0 ? 'sting' : 'pulse'),
  },
  snapclaw: {
    name: 'Snapclaw', hp: [26, 30], art: 'crab',
    moves: {
      pinch: { intent: 'attack', dmg: 8 },
      shell: { intent: 'defend', block: 9 },
      sharpen: { intent: 'buff', apply: [{ to: 'self', status: 'swell', n: 2 }] },
    },
    pattern: (e, turn) => ['shell', 'pinch', 'sharpen', 'pinch'][turn % 4],
  },
  brinewisp: {
    name: 'Brinewisp', hp: [13, 16], art: 'wisp',
    moves: {
      seep: { intent: 'attack_debuff', dmg: 2, apply: [{ to: 'player', status: 'brine', n: 2 }] },
      flicker: { intent: 'attack', dmg: 5 },
    },
    pattern: (e, turn, rng) => (turn === 0 ? 'seep' : rng.chance(0.3) ? 'seep' : 'flicker'),
  },
  reef_eel: {
    name: 'Reef Eel', hp: [30, 34], art: 'eel',
    moves: {
      bite: { intent: 'attack', dmg: 11 },
      coil: { intent: 'defend_buff', block: 6, apply: [{ to: 'self', status: 'swell', n: 1 }] },
      lash: { intent: 'attack', dmg: 4, hits: 2 },
    },
    pattern: (e, turn) => ['coil', 'bite', 'lash'][turn % 3],
  },
  // elites
  barnacle_knight: {
    name: 'Barnacle Knight', hp: [58, 62], art: 'knight', elite: true, startStatus: { barnacles: 3 },
    moves: {
      slam: { intent: 'attack', dmg: 14 },
      guard: { intent: 'defend', block: 14 },
      rally: { intent: 'buff', apply: [{ to: 'self', status: 'swell', n: 3 }] },
      cleave: { intent: 'attack_debuff', dmg: 9, apply: [{ to: 'player', status: 'brittle', n: 2 }] },
    },
    pattern: (e, turn) => ['rally', 'slam', 'guard', 'cleave'][turn % 4],
  },
  static_siren: {
    name: 'Static Siren', hp: [46, 50], art: 'siren', elite: true,
    moves: {
      song: { intent: 'debuff', apply: [{ to: 'player', status: 'brittle', n: 2 }, { to: 'player', status: 'soaked', n: 2 }] },
      shriek: { intent: 'attack', dmg: 7, hits: 2 },
      crackle: { intent: 'attack', dmg: 12 },
    },
    pattern: (e, turn) => ['song', 'shriek', 'crackle'][turn % 3],
  },
  // boss
  bellringer: {
    name: 'The Drowned Bellringer', hp: [120, 120], art: 'bell', boss: true,
    moves: {
      toll: { intent: 'attack', dmg: 12 },
      peal: { intent: 'attack_debuff', dmg: 6, apply: [{ to: 'player', status: 'soaked', n: 1 }] },
      call: { intent: 'summon', summon: 'brinewisp', count: 2 },
      gather: { intent: 'charge', block: 12 },
      deep_toll: { intent: 'attack', dmg: 22 },
    },
    pattern: (e, turn) => ['peal', 'call', 'toll', 'gather', 'deep_toll', 'toll'][turn % 6],
  },

  // ---------- Act 2: The Lightless Deep ----------
  ink_shade: {
    name: 'Ink Shade', hp: [34, 38], art: 'shade',
    moves: {
      flurry: { intent: 'attack', dmg: 4, hits: 3 },
      veil: { intent: 'defend_debuff', block: 8, apply: [{ to: 'player', status: 'brittle', n: 1 }] },
    },
    pattern: (e, turn) => (turn % 2 === 0 ? 'flurry' : 'veil'),
  },
  drowned_sailor: {
    name: 'Drowned Sailor', hp: [44, 48], art: 'sailor',
    moves: {
      cutlass: { intent: 'attack_defend', dmg: 10, block: 6 },
      grog: { intent: 'buff', apply: [{ to: 'self', status: 'swell', n: 3 }] },
      gaff: { intent: 'attack_debuff', dmg: 8, apply: [{ to: 'player', status: 'soaked', n: 2 }] },
    },
    pattern: (e, turn) => ['gaff', 'cutlass', 'grog', 'cutlass'][turn % 4],
  },
  angler: {
    name: 'Abyss Angler', hp: [50, 54], art: 'angler',
    moves: {
      lure: { intent: 'debuff', apply: [{ to: 'player', status: 'brittle', n: 2 }, { to: 'player', status: 'brine', n: 4 }] },
      chomp: { intent: 'attack', dmg: 15 },
      glow: { intent: 'defend', block: 12 },
    },
    pattern: (e, turn) => ['lure', 'chomp', 'glow', 'chomp'][turn % 4],
  },
  coral_golem: {
    name: 'Coral Golem', hp: [62, 66], art: 'golem', startStatus: { barnacles: 2 },
    moves: {
      grow: { intent: 'defend', block: 16 },
      crush: { intent: 'attack', dmg: 17 },
    },
    pattern: (e, turn) => (turn % 2 === 0 ? 'grow' : 'crush'),
  },
  twin_lamprey: {
    name: 'Hollow Lamprey', hp: [64, 68], art: 'lamprey', elite: true,
    moves: {
      drain: { intent: 'attack_buff', dmg: 10, apply: [{ to: 'self', status: 'swell', n: 2 }] },
      latch: { intent: 'attack_debuff', dmg: 6, hits: 2, apply: [{ to: 'player', status: 'brine', n: 4 }] },
      writhe: { intent: 'defend', block: 15 },
    },
    pattern: (e, turn) => ['latch', 'drain', 'writhe', 'drain'][turn % 4],
  },
  // final boss
  old_gloam: {
    name: 'Old Gloam, the Lightless', hp: [220, 220], art: 'leviathan', boss: true,
    moves: {
      swallow: { intent: 'attack', dmg: 16 },
      undertow: { intent: 'attack_debuff', dmg: 10, apply: [{ to: 'player', status: 'soaked', n: 2 }, { to: 'player', status: 'brittle', n: 2 }] },
      gloom: { intent: 'buff', apply: [{ to: 'self', status: 'swell', n: 3 }], block: 16 },
      spawn: { intent: 'summon', summon: 'ink_shade', count: 1 },
      maw: { intent: 'charge', block: 15 },
      abyss: { intent: 'attack', dmg: 6, hits: 4 },
    },
    pattern: (e, turn) => ['undertow', 'swallow', 'spawn', 'gloom', 'maw', 'abyss', 'swallow'][turn % 7],
  },

  // ---------- Act 3: The Storm's Eye ----------
  storm_petrel: {
    name: 'Storm Petrel', hp: [20, 24], art: 'petrel',
    moves: {
      peck: { intent: 'attack', dmg: 3, hits: 3 },
      dive: { intent: 'attack', dmg: 11 },
      gust: { intent: 'debuff', apply: [{ to: 'player', status: 'brittle', n: 2 }] },
    },
    pattern: (e, turn, rng) => (turn === 0 ? 'peck' : rng.pick(['peck', 'dive', 'gust'])),
  },
  thunder_ray: {
    name: 'Thunder Ray', hp: [44, 48], art: 'ray',
    moves: {
      ripple: { intent: 'attack_debuff', dmg: 8, apply: [{ to: 'player', status: 'soaked', n: 2 }] },
      charge: { intent: 'charge', block: 10 },
      discharge: { intent: 'attack', dmg: 21 },
    },
    pattern: (e, turn) => ['ripple', 'charge', 'discharge'][turn % 3],
  },
  // elite
  wreck_hulk: {
    name: 'The Wreck That Walks', hp: [92, 98], art: 'hulk', elite: true, startStatus: { barnacles: 4 },
    moves: {
      broadside: { intent: 'attack', dmg: 8, hits: 2 },
      ram: { intent: 'attack', dmg: 19 },
      caulk: { intent: 'defend_buff', block: 18, apply: [{ to: 'self', status: 'swell', n: 2 }] },
      crows: { intent: 'summon', summon: 'storm_petrel', count: 1 },
    },
    pattern: (e, turn) => ['broadside', 'crows', 'ram', 'caulk'][turn % 4],
  },
  // the last boss
  storm_queen: {
    name: 'The Maelstrom Queen', hp: [250, 250], art: 'queen', boss: true,
    moves: {
      drown: { intent: 'attack_debuff', dmg: 11, apply: [{ to: 'player', status: 'brine', n: 5 }] },
      tempest: { intent: 'attack', dmg: 6, hits: 4 },
      call: { intent: 'summon', summon: 'storm_petrel', count: 2 },
      eye: { intent: 'defend_buff', block: 22, apply: [{ to: 'self', status: 'swell', n: 3 }] },
      lightning: { intent: 'attack', dmg: 25 },
    },
    pattern: (e, turn) => ['drown', 'tempest', 'call', 'eye', 'lightning', 'tempest'][turn % 6],
  },
};

/** Encounter tables: lists of enemy groups, by act and room kind. */
export const ENCOUNTERS = {
  1: {
    easy: [['gloomjelly'], ['snapclaw'], ['brinewisp', 'brinewisp']],
    normal: [['gloomjelly', 'brinewisp'], ['reef_eel'], ['snapclaw', 'gloomjelly'], ['brinewisp', 'gloomjelly'], ['reef_eel', 'brinewisp']],
    elite: [['barnacle_knight'], ['static_siren'], ['static_siren', 'brinewisp']],
    boss: [['bellringer']],
  },
  2: {
    easy: [['ink_shade'], ['drowned_sailor']],
    normal: [['ink_shade', 'drowned_sailor'], ['angler'], ['coral_golem'], ['drowned_sailor', 'brinewisp', 'brinewisp'], ['angler', 'ink_shade']],
    elite: [['twin_lamprey'], ['coral_golem', 'ink_shade'], ['barnacle_knight', 'static_siren']],
    boss: [['old_gloam']],
  },
  3: {
    easy: [['storm_petrel', 'storm_petrel'], ['thunder_ray']],
    normal: [['thunder_ray', 'storm_petrel'], ['drowned_sailor', 'storm_petrel'], ['angler', 'storm_petrel'], ['coral_golem', 'brinewisp'], ['thunder_ray', 'ink_shade']],
    elite: [['wreck_hulk'], ['twin_lamprey', 'storm_petrel'], ['thunder_ray', 'thunder_ray']],
    boss: [['storm_queen']],
  },
};

export const ACT_NAMES = { 1: 'The Shallows', 2: 'The Lightless Deep', 3: "The Storm's Eye" };
export const ACT_COUNT = 3;
export const ACT_BLURBS = {
  1: 'Bring the lantern through the fog-choked shallows to the drowned bell tower.',
  2: 'Below the bell, the sea has no floor. Something vast waits in the dark.',
  3: 'Old Gloam was only the dark. Past it, the storm that drowned the coast still turns.',
};
