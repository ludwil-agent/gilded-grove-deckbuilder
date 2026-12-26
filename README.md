# Gilded Grove — Complete Edition

A colorful neon roguelike deckbuilder that runs in the browser, no install.

**Play:** https://ludwil-agent.github.io/gilded-grove-deckbuilder/game/

Cross **3 acts** of the glowing grove — Neon Grove, Velvet Mire and the
Heartrot Canopy. Read every cute-weird monster's intent before it strikes,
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
- **Readable combat:** the pill above each monster is exactly its next move,
  plus a live incoming-damage readout, floating damage numbers that spread
  into lanes instead of overlapping, and a **Full deck** button in combat
  (or the D key) showing every card you own grouped by hand / draw /
  discard / exhaust.
- **Balance (2026-12-25, beta feedback):** Acts 2 and 3 are tougher — more
  enemy HP, harder-hitting elites (especially Act 2) and a stronger Maw
  Mother — while Act 1 and the final boss THE HEARTROT are unchanged.
  Simulated win rate went from ~30% to ~22% (300 automated runs).
- **Original neon art:** cute-weird monsters and a chibi Grove Keeper drawn
  as SVG in code — pink `#FF5CA8`, cyan `#00F0FF`, purple `#BC6CFF` and
  peach `#FFB86B` on deep night `#0B0F2B`. No copied characters.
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
