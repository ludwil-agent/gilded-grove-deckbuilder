/* Robert C. Alfredson feedback round (2026-12-29) + regressions.
   Run: node tests/robert-feedback.cjs
   Loads the game script out of game/index.html and exercises it headless. */
const fs = require("fs"), path = require("path"), assert = require("assert");
const html = fs.readFileSync(path.join(__dirname, "..", "game", "index.html"), "utf8");
const js = html.split("<script>")[1].split("</script>")[0];
fs.writeFileSync("/tmp/gg-under-test.js", js);
const G = require("/tmp/gg-under-test.js");

let pass = 0, fail = 0;
function check(name, fn) {
  try { fn(); pass++; console.log("ok  ", name); }
  catch (e) { fail++; console.log("FAIL", name, "-", e.message); }
}
function fresh(seed = 20261229) {
  G.newRun(seed);
  G.S.available = G.availableNodes(G.S.map, null);
  G.S.screen = "map";
  return G.S;
}
function combat(ids, seed) {
  const S = fresh(seed);
  S.screen = "combat"; S.roomKind = "battle"; S.log = [];
  G.startCombat(ids);
  return S;
}

/* 7. Spore Burst hits ALL enemies (and Seed Bomb too, poison to all) */
check("Spore Burst damages every living enemy", () => {
  const S = combat(["sapling", "imp", "hound"]);
  const before = S.enemies.map(e => e.hp);
  S.hand = [G.makeCard("sporeBurst")]; S.energy = 3;
  assert.strictEqual(G.playCard(S.hand[0].uid).ok, true);
  S.enemies.forEach((e, i) => assert.ok(e.hp < before[i], e.name + " took no damage"));
});
check("Spore Burst upgraded still hits all; dead enemies skipped safely", () => {
  const S = combat(["imp", "imp"]);
  S.enemies[0].hp = 1;
  S.hand = [G.makeCard("sporeBurst", true)]; S.energy = 3;
  G.playCard(S.hand[0].uid);
  assert.strictEqual(S.enemies[0].hp, 0);
  assert.ok(S.enemies[1].hp < S.enemies[1].maxHp);
});
check("Seed Bomb: damage + poison to all", () => {
  const S = combat(["sapling", "hound"]);
  S.hand = [G.makeCard("seedBomb")]; S.energy = 3;
  G.playCard(S.hand[0].uid);
  S.enemies.forEach(e => { assert.ok(e.hp < e.maxHp); assert.strictEqual(e.poison, 2); });
});

/* 4. Drawn cards: announced in log + marked just-drawn */
check("Second Spring logs drawn card names and marks them", () => {
  const S = combat(["sapling"]);
  S.hand = [G.makeCard("secondSpring")]; S.energy = 3; S.log = [];
  const pileTop = S.drawPile.slice(-2).map(c => G.cardView(c).displayName);
  G.playCard(S.hand[0].uid);
  const line = S.log.find(l => /Drew:|Comprou:/.test(l));
  assert.ok(line, "no Drew line in log: " + S.log.join(" | "));
  pileTop.forEach(n => assert.ok(line.includes(n), line + " missing " + n));
  assert.strictEqual(S.justDrawn.length, 2);
  S.justDrawn.forEach(uid => assert.ok(S.hand.some(c => c.uid === uid)));
});
check("turn-start draw does not spam the log", () => {
  const S = combat(["sapling"]);
  S.log = [];
  G.endTurn();
  assert.ok(!S.log.some(l => /Drew:|Comprou:/.test(l)), S.log.join(" | "));
});

/* 3. Card text: every card (base+upgraded, EN+PT strings present) fits the
      longtext rule; Seed Bomb / Wild Growth flagged long */
check("long cards get the compact layout class", () => {
  for (const id of Object.keys(G.CARDS)) {
    for (const up of [false, true]) {
      const v = G.cardView(G.makeCard(id, up));
      const len = G.cardText(v).length;
      assert.ok(len <= 110, id + " text too long: " + len);
    }
  }
  const sb = G.cardView(G.makeCard("seedBomb"));
  assert.ok(G.cardText(sb).length > 52, "Seed Bomb should be longtext");
  assert.ok(html.includes(".card.longtext .ctext"), "longtext CSS missing");
  assert.ok(html.includes("overflow:hidden"), "ctext overflow guard missing");
});

/* 1. Trade Blood / Sing along: reveal card is set and in deck */
check("event card grants set revealCard (Trade Blood path)", () => {
  assert.ok(html.includes("S.revealCard=c"), "reveal assignment missing");
  assert.ok(html.includes('data-action="reveal-ok"'), "reveal button missing");
  assert.ok(html.includes("renderReveal"), "reveal screen missing");
});

/* 2/5/6. Gold tooltip, removal why, Exhaust in help (EN+PT) */
check("gold tooltip, removal explanation, Exhaust help present EN+PT", () => {
  for (const needle of ["goldTip", "removeWhy", "Exhaust</b> = the card leaves",
    "Exaurir</b> = a carta sai", "leaner deck draws your strongest",
    "baralho mais enxuto", "gold-stat"]) {
    assert.ok(html.includes(needle), "missing: " + needle);
  }
});

/* 8. Persistence: save shape round-trips (Continue mid-battle) */
check("autosave fields survive JSON round-trip incl. justDrawn", () => {
  const S = combat(["hound", "moth"]);
  S.justDrawn = [S.hand[0].uid];
  const copy = JSON.parse(JSON.stringify({ ...S, fx: [] }));
  assert.strictEqual(copy.screen, "combat");
  assert.strictEqual(copy.enemies.length, 2);
  assert.deepStrictEqual(copy.justDrawn, S.justDrawn);
  assert.ok(html.includes("continueNote"), "persistence note missing on title");
});

/* 9/10. Music themes per act/boss + 1990s comic-book (HQ) character art
   (2026-12-30: Wilson generated every character in his own generator,
   replacing the code-drawn pixel art he did not like) */
check("music themes for acts 1-3 and boss; idle/boss animation kept", () => {
  for (const needle of ["THEMES={", "boss:{melody", "currentTheme",
    "idleBob", "bossGlow", "act-2", "act-3", "boss-room",
    "HQ_ART={", "hq-art", "object-fit:contain"]) {
    assert.ok(html.includes(needle), "missing: " + needle);
  }
  assert.ok(!html.includes("PIXEL_SPRITES") && !html.includes("pixelated"),
    "pixel art still present");
});
check("every character renders its HQ painting; files exist and stay light", () => {
  const kinds = ["hero","cat","ghost","maw","moth","golem","boar","stag",
    "treant","shroom","fish","plush","heart","imp","blob"];
  let total = 0;
  for (const kind of kinds) {
    const file = path.join(__dirname, "..", "game", G.HQ_ART[kind]);
    assert.ok(fs.existsSync(file), "missing art file " + G.HQ_ART[kind]);
    const size = fs.statSync(file).size;
    assert.ok(size > 5000 && size < 90000, kind + " art size " + size);
    total += size;
    const img = kind === "hero" ? G.heroSVG(126)
      : G.monsterSVG(kind, "#FF5CA8", "#5F3DC4", 7);
    assert.ok(img.includes("<img") && img.includes(G.HQ_ANIM[kind]) &&
      img.includes(G.HQ_ART[kind]),
      kind + " does not render its action loop with painting fallback");
  }
  assert.ok(total < 700000, "art total too heavy: " + total);
  // every card and enemy kind resolves to a painting
  for (const c of Object.values(G.CARDS))
    assert.ok(G.HQ_ART[c.art[0]], "card art kind without painting: " + c.art[0]);
  for (const e of Object.values(G.ENEMIES))
    assert.ok(G.HQ_ART[e.art[0]], "enemy art kind without painting: " + e.art[0]);
});
check("Maw Mother has her own painting; bosses keep identity art", () => {
  assert.strictEqual(G.monsterArt("blob", "mawMother"), G.HQ_ART.maw);
  assert.ok(G.monsterSVG("blob", "#BC6CFF", "#4A0E2E", 9, "mawMother")
    .includes("art/anim/maw.webp"));
  assert.ok(G.monsterSVG("plush", "#FFB86B", "#862E9C", 9, "plushKing")
    .includes("art/anim/plush.webp"));
  assert.ok(G.monsterSVG("heart", "#FF4D6D", "#4A0E2E", 9, "heartrot")
    .includes("art/anim/heart.webp"));
  assert.ok(G.heroSVG(196).includes("art/anim/hero.webp"), "hero loop gone");
  assert.ok(html.includes("1990s comic-book monsters") &&
    html.includes("monstros em HQ anos 90"), "HQ texts EN/PT missing");
});

/* Action loops from Wilson's videos (2026-12-30): every character has an
   animated WebP, light enough for weak phones, still painting as
   fallback, attack leap on play, reduced-motion respected */
check("every character has a light action loop; leap + fallback wired", () => {
  const kinds = Object.keys(G.HQ_ANIM);
  assert.strictEqual(kinds.length, 15, "expected 15 animated characters");
  let total = 0;
  for (const kind of kinds) {
    const file = path.join(__dirname, "..", "game", G.HQ_ANIM[kind]);
    assert.ok(fs.existsSync(file), "missing animation " + G.HQ_ANIM[kind]);
    const buf = fs.readFileSync(file);
    assert.strictEqual(buf.toString("ascii", 0, 4), "RIFF", kind + " not WebP");
    assert.ok(buf.includes("ANIM"), kind + " WebP is not animated");
    assert.ok(buf.length > 8000 && buf.length < 220000,
      kind + " animation size " + buf.length);
    total += buf.length;
    assert.ok(G.HQ_ART[kind], kind + " lost its still fallback");
  }
  assert.ok(total < 2000000, "animations too heavy in total: " + total);
  for (const needle of ["leapFx", "leap-clone", "leap-trail",
    "prefers-reduced-motion: reduce", "onerror"]) {
    assert.ok(html.includes(needle), "missing: " + needle);
  }
  // variants share loops exactly like they shared paintings
  assert.strictEqual(G.animArt("blob", "mawMother"), G.HQ_ANIM.maw);
  assert.strictEqual(G.animArt("plush", "plushKing"), G.HQ_ANIM.plush);
  assert.strictEqual(G.animArt("moth", "mothQueen"), G.HQ_ANIM.moth);
  assert.strictEqual(G.animArt("treant", "elderTreant"), G.HQ_ANIM.treant);
  assert.strictEqual(G.animArt("cat", "kitten"), G.HQ_ANIM.cat);
});

/* Regressions: Ömer (mute pref + blight readout), Demian (boss bluff) */
check("Ömer: incoming blight readout math intact", () => {
  const S = combat(["imp"]);
  S.enemies[0].intent = { kind: "blight", value: 2, label: "Spore Cloud" };
  S.enemies[0].shownIntent = S.enemies[0].intent; S.enemies[0].bluffing = false;
  assert.strictEqual(G.incomingShownDamage(), 0);
  assert.strictEqual(G.incomingShownBlight(), 2);
  assert.ok(html.includes("gg-muted"), "mute persistence missing");
});
check("Demian: only bosses bluff, never first intent, never twice", () => {
  const S = fresh();
  for (const id of ["sapling", "elderTreant"]) {
    const e = G.makeEnemy(id, 1, 3, G.rand);
    for (let i = 0; i < 200; i++) { G.nextIntent(e); assert.strictEqual(e.bluffing, false, id); }
  }
  const boss = G.makeEnemy("mothQueen", 1, 7, G.rand);
  let bluffs = 0, prev = false;
  for (let i = 0; i < 2000; i++) {
    G.nextIntent(boss);
    if (i === 0) assert.strictEqual(boss.bluffing, false, "first intent bluffed");
    assert.ok(!(prev && boss.bluffing), "two bluffs in a row");
    if (boss.bluffing) {
      bluffs++;
      assert.notStrictEqual(boss.shownIntent.kind === "attack", boss.intent.kind === "attack");
    }
    prev = boss.bluffing;
  }
  const rate = bluffs / 2000;
  assert.ok(rate > 0.15 && rate < 0.35, "bluff rate " + rate);
});

/* Balance simulation: greedy bot, 300 runs, report win rate */
function botRun(seed) {
  const S = fresh(seed);
  let guard = 0;
  while (guard++ < 400) {
    if (S.screen === "victory") return true;
    if (S.screen === "defeat" || S.hp <= 0) return false;
    if (S.screen === "map") {
      const opts = S.available.map(uid => G.findNode(S.map, uid)).filter(Boolean);
      if (!opts.length) return false;
      const pick = (S.hp < S.maxHp * 0.45 && opts.find(n => n.kind === "rest"))
        || opts.find(n => n.kind === "elite" && S.hp > S.maxHp * 0.6)
        || opts.find(n => n.kind === "shop" && S.gold >= 95)
        || opts[0];
      G.enterRoom(pick.uid);
    } else if (S.screen === "combat") {
      let acted = true, inner = 0;
      while (acted && inner++ < 30 && S.hp > 0 && G.living().length) {
        acted = false;
        const inc = G.incomingDamage();
        const cards = S.hand.map(c => ({ c, v: G.cardView(c) }))
          .filter(x => (S.firstCardFree ? 0 : x.v.cost) <= S.energy)
          .sort((a, b) => ((b.v.dmg || 0) * (b.v.hits || 1) + (b.v.block || 0)) -
                          ((a.v.dmg || 0) * (a.v.hits || 1) + (a.v.block || 0)));
        for (const { c, v } of cards) {
          if (v.type === "attack" && !v.all) {
            const t = G.living().sort((a, b) => a.hp - b.hp)[0];
            if (t) S.selectedEnemy = t.uid;
          }
          if (inc > S.block + 6 && !v.block && cards.some(x => x.v.block)) continue;
          if (G.playCard(c.uid).ok) { acted = true; break; }
        }
      }
      if (S.hp <= 0) return false;
      if (G.combatWon()) { G.combatVictory(); continue; }
      G.endTurn();
      if (S.hp <= 0) return false;
      if (G.combatWon()) G.combatVictory();
    } else if (S.screen === "reward") {
      const c = S.reward.cards[0];
      if (c) S.deck.push(c);
      G.afterRoom();
    } else if (S.screen === "actClear") {
      const c = S.reward.cards[0];
      if (c) S.deck.push(c);
      G.nextAct();
    } else if (S.screen === "shop") {
      const item = S.shop.cards.find(i => !i.sold && S.gold >= i.price);
      if (item) { S.gold -= item.price; item.sold = true; S.deck.push(item.card); }
      if (S.gold >= 50 && S.deck.length > 11) {
        const weak = S.deck.findIndex(c => c.id === "thornJab" && !c.upgraded);
        if (weak >= 0) { S.deck.splice(weak, 1); S.gold -= 50; }
      }
      G.afterRoom();
    } else if (S.screen === "rest") {
      if (S.hp < S.maxHp * 0.65) S.hp = Math.min(S.maxHp, S.hp + Math.round(S.maxHp * 0.4));
      else { const c = S.deck.find(c => !c.upgraded); if (c) c.upgraded = true; }
      G.afterRoom();
    } else if (S.screen === "treasure") {
      G.afterRoom();
    } else if (S.screen === "event") {
      S.revealCard = null;
      S.event.options[0].apply();
      if (S.hp <= 0) return false;
      S.revealCard = null;
      G.afterRoom();
    } else if (S.screen === "reveal") {
      S.revealCard = null; G.afterRoom();
    } else return false;
  }
  return false;
}
let wins = 0; const N = 300;
for (let i = 0; i < N; i++) if (botRun(1000 + i * 7919)) wins++;
console.log(`simulation: ${wins}/${N} wins (${(wins / N * 100).toFixed(1)}%) greedy bot`);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
