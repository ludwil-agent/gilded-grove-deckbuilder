# Gilded Grove — Complete Edition

A colorful neon roguelike deckbuilder that runs in the browser, no install.

**Play:** https://ludwil-agent.github.io/gilded-grove-deckbuilder/game/

Cross **3 acts** of the glowing grove — Neon Grove, Velvet Mire and the
Heartrot Canopy. Read every comic-book monster's intent before it strikes,
build your deck card by card, gather relics, rest at campfires, haggle with
the wandering peddler, answer omens, open treasure — and cut out
**THE HEARTROT**, the final boss, in its two-phase fight.

- **Complete run:** 3 acts × 7 floors of branching rooms (battle, elite,
  rest, shop, omen, treasure, boss), act bosses (Moth Queen, Maw Mother),
  final boss with a phase change, victory and defeat screens with score,
  stats, seed and retry.
- **Deckbuilding:** 24 original cards with upgrades, 3 Energy / 5 cards a
  turn, draw/discard/exhaust piles, Exposed/Wilted/Blight/Bloom/Thorns
  synergies, 10 relics, card rewards, shop removal and healing.
- **Readable combat:** the pill above each monster is exactly its next move —
  except **bosses sometimes bluff** (about 1 turn in 4, never on their first
  turn, never twice in a row), showing a fake move of the opposite kind:
  attacking when they look calm, or calming down when they look ready to
  strike. The tell is a dashed, slightly tilted pill with a tiny `?`, the
  incoming-damage readout is marked `?` while a bluff is up, and the log
  reveals the real move when it lands ("It was a bluff!"). Executed moves
  are unchanged, so balance is untouched. Plus a live incoming-damage
  readout, floating damage numbers that spread
  into lanes instead of overlapping, and a **Full deck** button in combat
  (or the D key) showing every card you own grouped by hand / draw /
  discard / exhaust.
- **Balance (2026-12-25, beta feedback):** Acts 2 and 3 are tougher — more
  enemy HP, harder-hitting elites (especially Act 2) and a stronger Maw
  Mother — while Act 1 and the final boss THE HEARTROT are unchanged.
  Simulated win rate went from ~30% to ~22% (300 automated runs).
- **Boss bluff (2026-12-28, beta feedback):** Moth Queen, Maw Mother and
  THE HEARTROT lie about their intent roughly 1 turn in 4 (see Readable
  combat). Same-bot simulation over 1,000 runs: 13.0% wins before,
  13.1% after for a bot that reads the tell — balance unchanged.
- **Honest readout + persistent mute (2026-12-28, beta feedback):** the
  incoming-damage readout separates direct damage from status damage —
  a calm Spore Cloud now reads `⚔ Incoming damage: 0 · ☣ +2 Blight
  (status — ignores Block)` instead of claiming no damage is coming,
  counting Blight already on you too. And muting on the title screen
  now survives "Begin the descent" and is remembered between sessions.
- **Original 1990s comic-book (HQ) art (2026-12-30):** Wilson did not
  like the code-drawn pixel art, so he generated every character himself
  in his own generator, in the 1990s comic-book style of his reference —
  bold ink outlines, dramatic cel shading, vibrant saturated colors,
  dynamic poses. All 15 paintings ship in the game: Grove Keeper witch,
  black cat, ghost, pink horned Maw Mother, eye-winged moth, glowing-core
  golem, boar, golden-antler stag, treant, mushroom, fish, imp, Plush
  King (button eye + crown), THE HEARTROT (thorn crown + exposed heart)
  and the green Maw Blob. Each was cut out from its white background with
  clean transparency, trimmed and resized to display size (max 336px,
  WebP ~30 KB each, ~468 KB total in `game/art/`) so it stays light on
  weak phones. Neon palette: pink `#FF5CA8`, cyan `#00F0FF`, purple
  `#BC6CFF`, peach `#FFB86B` on deep night `#0B0F2B`. No copied
  characters.
- **Characters in action (2026-12-30):** Wilson then generated one
  action video per character (white background, fixed camera, ready →
  strike → ready). The frames were cut out, aligned so the loop does
  not jump, and shipped as animated WebP loops (`game/art/anim/`, 12
  frames, ~1.6 s, ~75–140 KB each, ~1.6 MB for all 15) playing inside
  the cards, in combat portraits and on the title screen. Playing a
  card makes its character leap at the target with a glowing trail.
  The still painting remains the fallback, and reduced-motion players
  get the still art.
- **Friendly:** English/Portuguese toggle, autosave in the browser, best
  score, keyboard (1–9, Enter, arrows, E) and mouse/touch, synthesized
  sound with mute, shareable `?seed=` runs, fully static/offline.

## Run locally

Serve the `game/` folder with any static HTTP server and open
`game/index.html`, or open the file directly in a browser.
Screenshot scenes: `?shot=title|map|combat|boss|victory`.

Built by Wilson de Jesus (Ludwil Unity) with AI assistance.
Feedback and beta testers welcome!

## License & names

Source code: **[PolyForm Noncommercial License 1.0.0](LICENSE)** — free to
study, test, use and share for **noncommercial purposes only**; commercial
use of the code is not permitted under that license.

This license applies to this and future versions; copies obtained under
the previous MIT license remain governed by that license for those
copies.

**Gilded Grove** is a name and creative work of
**Wilson de Jesus (Ludwil Unity)**, © 2026 — see [NOTICE.md](NOTICE.md).
The license grants no right to use those names or branding as your own
product. Want a commercial license or a partnership? Open an issue and let's
talk.
