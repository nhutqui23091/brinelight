# Brinelight

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/nhutqui23091/brinelight/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/nhutqui23091/brinelight/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Brinelight** is an original roguelike deckbuilder about a lighthouse keeper carrying a lantern down through a drowned coast. It runs offline in a desktop browser from plain static files: no build step, no library, no network request. Every picture is drawn in code (SVG and CSS) and every sound is synthesised with the Web Audio API.

![A fight against the Static Siren, the Reef Eel and a Brinewisp](screenshots/1-combat.jpg)

## The Tide

The deck is built around one gauge, **the Tide** (0 to 6):

- **Surge** raises it, **Ebb** lowers it.
- At **High Tide** (4+) your attacks deal 2 more damage.
- At **Low Tide** (2 or less) your Block grows by 2.
- Many cards do more at one end: *Breaker* hits every enemy at High Tide, *Harpoon* soaks its target at Low Tide, *Anchor Drop* scales with every point of Tide, *Moon Pull* turns the tide over, *Maelstrom* spends it all at once, and powers such as *Deep Current* and *High Water* reward riding it up and down.

## A run

- **Three heroes**, chosen on the title screen (`H` or click), each with a starting deck, a starting keepsake and 8 cards only they find: **the Keeper** (80 HP, rides the Tide high, heals after fights; Last Light turns every point of Tide into damage to all foes), **the Diver** (72 HP, a Brine deck that works at Low Tide; the Brass Helmet soaks every foe in Brine as a fight opens) and **the Whaler** (78 HP, many hits a turn and stacking Swell; Killing Blow gets cheaper with every attack played).

- A branching **sea chart** per act: fights, elites, campfires (rest or temper a card), drifting shops, 7 strange-tide events (sirens, smugglers, a hungry whirlpool...) and treasure, up to a boss.
- **Three acts**: *The Shallows* (boss: the Drowned Bellringer), *The Lightless Deep* (boss: Old Gloam, the Lightless) and *The Storm's Eye* (boss: the Maelstrom Queen). Beat all three to end the run.
- **74 cards** (attacks, skills, powers, a curse), **19 keepsakes**, **7 Bottled Tides** (potions, three belt slots, drunk for free on your turn), **17 creatures** (3 bosses) whose **intents** (attack, defend, buff, debuff, summon, charge) show a turn ahead with the damage they will really deal.
- Every hand card previews its hit on each enemy's HP bar before you play it, and marks it LETHAL when it kills.
- An **incoming** banner adds up every attack the foes show against the Block you hold, and says how much gets through (and when it would be lethal).
- **Storm levels 0–5**: win a voyage to unlock the next. Each adds a rule (tougher foes, buffed elites and bosses, weaker campfires, a starting curse, less max HP); the end screen shows the Storm you beat.
- Statuses: Swell, Barnacles, Soaked, Brittle and Brine.
- A **Compendium** (`K` on the title screen) lists every card (filter by hero, flip to the upgraded side with `U`), keepsake, potion and creature, with each creature's act, HP and moves.
- The run is saved in the browser between visits.

## Controls

| | Mouse | Keyboard |
|---|---|---|
| Play a card | drag it onto an enemy (or up, for untargeted cards), or click it then click an enemy | `1`–`0` pick a card, `Tab` / arrows choose a target, `Enter` plays |
| End the turn | End Turn button (asks again if Energy is unspent) | `E` |
| Drink a potion | click a flask in the top bar | `Q`, `W`, `R` |
| Deck, chart, sound | buttons in the top bar | `D`, `M`, `S` |
| Storm level | arrows on the title screen | `←` `→` on the title screen |
| Choose a room / reward | click | `1`–`4`, `Enter` |

## Run it

```sh
node serve.ts            # then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand-in: copies game/ and screenshots/, writes dossier.json
node tools/selftest.mjs  # the autopilot plays whole runs with the game's own rules
node tools/capture.mjs   # retakes screenshots/ (serve on port 8137 first)
```

Node.js 22.18 or later. The game itself is `game/index.html` and its ES modules:

- `game/src/engine/`: the rules, with no DOM (`combat.js`, `run.js`, `map-gen.js`, `statuses.js`, `autopilot.js`)
- `game/src/ui/codex-view.js`: the Compendium
- `game/src/data/`: cards, enemies, keepsakes, potions, Storm levels and events
- `game/src/ui/`: one view per screen, the card face, the HUD, effects and overlays
- `game/src/art/`, `game/src/audio/`: the drawn-in-code creatures and glyphs, the synthesised sounds

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
