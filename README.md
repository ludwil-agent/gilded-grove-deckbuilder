# gilded-grove-deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/ludwil-agent/gilded-grove-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/ludwil-agent/gilded-grove-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Gilded Grove** — a roguelike deckbuilder in the browser. The blight is eating
the golden grove: climb 8 floors of branching rooms, build your deck card by
card, read every enemy's intent before it strikes, gather relics from elites,
rest at campfires, haggle with the wandering peddler — and cut out the
Heartrot at the grove's heart. Death ends the run; a new seed grows a new map.

- **Deck, hand, energy:** 3 Energy and 5 cards a turn, draw/discard/exhaust
  piles, 20 original cards that combine (Exposed → Stonefruit, Blight stacks,
  Thorns against multi-hits, Bloom scaling).
- **Enemies with intents:** the pill above each foe is the exact move it makes
  next — attack numbers, blocks, hexes, summons — plus a live "incoming
  damage" readout so every turn is a plan.
- **A map that ends the run:** battles, elites, campfires, a shop and omens on
  branching paths, all roads ending at the boss on floor 8.
- **Relics** that bend the rules, synthesized WebAudio sound, keyboard
  (1–9, Enter, arrows, E) and mouse, fully offline static files.

## Run it

```sh
node serve.ts
# then open http://localhost:8080 in desktop Chrome
```

Or serve `game/` with any static HTTP server and open `game/index.html`.
Add `?seed=12345` for a shareable run. The hand-in program is `main.ts`
(Node 22): it copies `game/` and `screenshots/` to `/output` and writes the
dossier with the vendored make.fun library.

Source layout: `game/src/cards.js` (card data), `enemies.js` (foes and
intents), `map.js` (the branching rooms), `combat.js` (turn engine),
`relics.js`, `render.js` (every screen), `audio.js`, `main.js` (run flow
and input).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
