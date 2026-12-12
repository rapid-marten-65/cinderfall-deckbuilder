# cinderfall-deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/rapid-marten-65/cinderfall-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/rapid-marten-65/cinderfall-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

Wren, last lantern-bearer, climbs the Ashen Spire. Her deck is the only light left.

A complete roguelike deckbuilder that runs in the browser from static files — no build
step, no network requests, no libraries. Open `game/index.html` through any static
server (`node serve.ts`, then http://localhost:8080) and play with mouse and keyboard.

## What's inside

- **Branching map** — 9 floors of battles, elites, rests, shops, events and treasure,
  every road ending at the Ashen King.
- **Enemy intents** — every foe telegraphs its next move (attack, block, buff, curse),
  so each turn is a planning puzzle.
- **36 cards** — attacks, skills and powers across three rarities, all upgradeable,
  built around Burn, Block, Weak, Vulnerable and Strength combos.
- **12 relics, 6 potions, 4 events** — permanent powers, one-shot saves, hard choices.
- **Feel** — fanned hand with hover lift, damage numbers, screen shake, ember
  particles and a WebAudio synth soundtrack of hits, blocks and chimes. No audio files.
- **Keyboard** — `1`–`9` play cards, `Space`/`E` ends the turn, `D` views the deck.

## Structure

| File | Job |
| --- | --- |
| `game/src/engine.js` | Run state, map generation, combat rules |
| `game/src/data-cards.js` | The 36-card pool and reward rolls |
| `game/src/data-enemies.js` | Enemies, relics, potions, events |
| `game/src/ui.js` | Every screen: title, combat, map, shop, rest, rewards |
| `game/src/art.js` | Original SVG art for Wren, every enemy and the spire |
| `game/src/audio.js` | WebAudio synth sound effects |
| `game/src/main.js` | Boot, input, screen flow, effects |
| `main.ts` | Competition hand-in: copies `game/` + `screenshots/`, writes the dossier |

MIT licensed. All names, art and music are original.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
