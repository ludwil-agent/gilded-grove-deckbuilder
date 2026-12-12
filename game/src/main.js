// Gilded Grove — a roguelike deckbuilder in the browser, no build step.
// Run flow: title → map of branching rooms → battles with readable enemy
// intents → card rewards, campfires, a peddler and omens → the Heartrot.
// This file owns the run state and input; combat.js resolves turns and
// render.js draws every screen from that state.

import { makeCard, rollRewardCards, cardPrice, starterDeck, cardView } from "./cards.js";
import { encounterFor } from "./enemies.js";
import { buildMap, findNode, availableNodes } from "./map.js";
import { RELICS, rollRelic } from "./relics.js";
import { makeRng } from "./random.js";
import {
  startCombat, playCard, endTurn, combatWon, livingEnemies, log,
} from "./combat.js";
import {
  renderTopbar, renderTitle, renderMap, renderCombat, renderReward,
  renderShop, renderRest, renderEvent, renderEnd, renderDeckOverlay,
  renderHelpOverlay, renderRemoveOverlay, esc,
} from "./render.js";
import { sfx, setMuted } from "./audio.js";

const screenEl = document.getElementById("screen");
const topbarEl = document.getElementById("topbar");
const overlayEl = document.getElementById("overlay-root");
const toastEl = document.getElementById("toast-root");

const params = new URLSearchParams(location.search);
let state = null;
let overlay = null; // "deck" | "help" | "remove" | null
let busy = false;   // brief lock while enemy turns animate

function newRun(seed) {
  const rng = makeRng(seed);
  return {
    seed, rng,
    screen: "title",
    hp: 78, maxHp: 78, gold: 60,
    deck: starterDeck(),
    relics: [],
    map: buildMap(rng),
    currentNode: null, available: [],
    floor: 0, roomKind: null,
    enemies: [], hand: [], drawPile: [], discardPile: [], exhaustPile: [],
    energy: 3, block: 0, blockNext: 0, strength: 0, thorns: 0, drawPerTurn: 0,
    playerWeak: 0, playerVuln: 0, playerPoison: 0, firstCardFree: false,
    turn: 1, selectedEnemy: null, selectedCard: null,
    log: [], fx: [],
    reward: null, shop: null, event: null, restMode: null,
    muted: false,
    stats: { floorsCleared: 0, battlesWon: 0, cardsPlayed: 0 },
  };
}

function toast(text) {
  toastEl.innerHTML = `<div class="toast">${esc(text)}</div>`;
  setTimeout(() => { toastEl.innerHTML = ""; }, 1900);
}

function render() {
  topbarEl.innerHTML = renderTopbar(state);
  const screens = {
    title: renderTitle, map: renderMap, combat: renderCombat,
    reward: renderReward, shop: renderShop, rest: renderRest,
    event: renderEvent, victory: renderEnd, defeat: renderEnd,
  };
  screenEl.innerHTML = (screens[state.screen] || renderMap)(state);
  overlayEl.innerHTML =
    overlay === "deck" ? renderDeckOverlay(state) :
    overlay === "help" ? renderHelpOverlay() :
    overlay === "remove" ? renderRemoveOverlay(state) : "";
  showFx();
}

// Floating combat numbers, anchored to the fighter they belong to.
function showFx() {
  if (!state.fx.length) return;
  const items = state.fx.splice(0);
  items.forEach((item, i) => {
    const anchor = document.getElementById(item.target);
    if (!anchor) return;
    const el = document.createElement("div");
    el.className = `fx ${item.kind}`;
    el.textContent = item.text;
    const rect = anchor.getBoundingClientRect();
    el.style.left = `${rect.left + rect.width / 2 - 30 + (i % 3) * 26}px`;
    el.style.top = `${rect.top + 46 + Math.floor(i / 3) * 30}px`;
    el.style.position = "fixed";
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1300);
  });
}

function gainRelic(id) {
  if (!id || state.relics.includes(id)) return null;
  state.relics.push(id);
  if (id === "amberHeart") {
    state.maxHp += 10;
    state.hp = Math.min(state.maxHp, state.hp + 10);
  }
  return id;
}

function enterRoom(nodeUid) {
  const node = findNode(state.map, nodeUid);
  if (!node || !state.available.includes(nodeUid)) return;
  node.done = true;
  state.currentNode = nodeUid;
  state.floor = node.floor;
  state.roomKind = node.kind;
  state.stats.floorsCleared = Math.max(state.stats.floorsCleared, node.floor);
  sfx.click();

  if (node.kind === "battle" || node.kind === "elite" || node.kind === "boss") {
    state.screen = "combat";
    state.log = [];
    startCombat(state, encounterFor(node.kind, node.floor, state.rng), node.floor);
    sfx.draw();
  } else if (node.kind === "rest") {
    state.screen = "rest";
    state.restMode = null;
  } else if (node.kind === "shop") {
    state.screen = "shop";
    state.shop = {
      cards: rollRewardCards(state.rng, 3, 0.08).map((id) => ({
        card: makeCard(id), price: cardPrice(id) + Math.floor(state.rng() * 16), sold: false,
      })),
    };
  } else if (node.kind === "event") {
    state.screen = "event";
    state.event = rollEvent();
  }
  render();
}

function afterRoom() {
  state.available = availableNodes(state.map, state.currentNode);
  state.screen = "map";
  render();
}

function combatVictory() {
  state.stats.battlesWon++;
  if (state.relics.includes("dewChalice")) {
    state.hp = Math.min(state.maxHp, state.hp + 2);
  }
  const kind = state.roomKind;
  if (kind === "boss") {
    state.screen = "victory";
    state.stats.floorsCleared = 8;
    sfx.victory();
    render();
    return;
  }
  const baseGold = kind === "elite" ? 42 : 16 + state.floor * 3;
  let gold = baseGold + Math.floor(state.rng() * 14);
  if (state.relics.includes("pollenPouch")) gold = Math.round(gold * 1.25);
  state.gold += gold;
  const relic = kind === "elite" ? gainRelic(rollRelic(state.rng, state.relics)) : null;
  state.reward = {
    title: kind === "elite" ? "♛ Elite felled!" : "⚔ Victory!",
    gold,
    relic,
    cards: rollRewardCards(state.rng, 3, kind === "elite" ? 0.22 : 0)
      .map((id) => makeCard(id)),
  };
  state.screen = "reward";
  sfx.coin();
  render();
}

function checkCombatEnd() {
  if (state.hp <= 0) {
    state.hp = 0;
    state.screen = "defeat";
    sfx.defeat();
    render();
    return true;
  }
  if (combatWon(state)) {
    combatVictory();
    return true;
  }
  return false;
}

function tryPlayCard(cardUid) {
  if (busy || state.screen !== "combat") return;
  const result = playCard(state, cardUid, state.selectedEnemy);
  if (!result.ok) {
    if (result.why === "energy") {
      toast("Not enough Energy — end the turn or play a cheaper card.");
      const el = document.querySelector(`[data-card="${cardUid}"]`);
      if (el) { el.classList.add("shake"); setTimeout(() => el.classList.remove("shake"), 400); }
    }
    return;
  }
  sfx.play();
  render();
  checkCombatEnd();
}

function doEndTurn() {
  if (busy || state.screen !== "combat") return;
  busy = true;
  endTurn(state);
  sfx.hurt();
  render();
  setTimeout(() => {
    busy = false;
    if (!checkCombatEnd()) { sfx.draw(); render(); }
  }, 420);
}

// ---------- omens (events) ----------
function rollEvent() {
  const events = [
    {
      title: "The Gilded Fountain",
      body: "A fountain of liquid gold light bubbles between the roots. Its water mends bark and bone alike — but something glitters at the bottom.",
      options: [
        { icon: "♥", title: "Drink deep", text: "Heal 16 HP.", apply() {
          state.hp = Math.min(state.maxHp, state.hp + 16); sfx.heal(); } },
        { icon: "◈", title: "Fish for glitter", text: "Gain 70 gold, but take 6 damage from the thorns below.", apply() {
          state.gold += 70; state.hp -= 6; sfx.coin(); } },
      ],
    },
    {
      title: "A Wounded Stag",
      body: "A young stag with antlers of pale gold limps into the clearing, blight creeping up one leg. It watches you, unafraid.",
      options: [
        { icon: "✿", title: "Tend its leg", text: "Lose 8 HP to the blight, gain a relic in thanks.", apply() {
          state.hp -= 8; gainRelic(rollRelic(state.rng, state.relics)); sfx.heal(); } },
        { icon: "➤", title: "Walk on", text: "Nothing happens. The grove keeps its secrets.", apply() {} },
      ],
    },
    {
      title: "The Hollow Library",
      body: "Inside a hollow oak, bark-books line the walls. One page, read aloud, rewrites a single card in your deck — for better or worse, it grows stronger.",
      options: [
        { icon: "✦", title: "Read the page", text: "Upgrade a random card in your deck.", apply() {
          const pool = state.deck.filter((c) => !c.upgraded);
          if (pool.length) pool[Math.floor(state.rng() * pool.length)].upgraded = true;
          sfx.play(); } },
        { icon: "◈", title: "Sell the bark-books", text: "Gain 55 gold.", apply() {
          state.gold += 55; sfx.coin(); } },
      ],
    },
    {
      title: "Spore Market",
      body: "Tiny mushroom folk wave glowing caps at you. “Trade, keeper? A little blood for a little bloom?”",
      options: [
        { icon: "♥", title: "Trade blood", text: "Lose 10 HP, gain a rare card.", apply() {
          state.hp -= 10;
          const rare = rollRewardCards(state.rng, 3, 0.6);
          state.deck.push(makeCard(rare[rare.length - 1])); sfx.play(); } },
        { icon: "◈", title: "Trade gold", text: "Pay 45 gold, heal 14 HP.", apply() {
          if (state.gold >= 45) { state.gold -= 45; state.hp = Math.min(state.maxHp, state.hp + 14); }
          sfx.heal(); } },
      ],
    },
  ];
  return events[Math.floor(state.rng() * events.length)];
}

// ---------- input ----------
document.addEventListener("click", (event) => {
  const el = event.target.closest("[data-action]");
  if (!el) return;
  const action = el.dataset.action;

  if (action === "start") {
    state.available = availableNodes(state.map, null);
    state.screen = "map";
    sfx.click(); render();
  } else if (action === "restart") {
    const seed = Math.floor(Math.random() * 900000) + 1000;
    state = newRun(seed);
    state.available = availableNodes(state.map, null);
    state.screen = "map";
    render();
  } else if (action === "room") {
    enterRoom(Number(el.dataset.node));
  } else if (action === "enemy") {
    const uid = Number(el.dataset.enemy);
    if (livingEnemies(state).some((e) => e.uid === uid)) {
      state.selectedEnemy = uid;
      sfx.click(); render();
      if (state.selectedCard) tryPlayCard(state.selectedCard);
    }
  } else if (action === "card") {
    const card = state.hand[Number(el.dataset.index)];
    if (card) tryPlayCard(card.uid);
  } else if (action === "end-turn") {
    doEndTurn();
  } else if (action === "reward-card") {
    const card = state.reward.cards.find((c) => c.uid === Number(el.dataset.uid));
    if (card) {
      state.deck.push(card);
      toast(`${cardView(card).displayName} added to your deck (${state.deck.length} cards).`);
      sfx.play();
    }
    afterRoom();
  } else if (action === "reward-skip") {
    afterRoom();
  } else if (action === "shop-card") {
    const item = state.shop.cards.find((i) => i.card.uid === Number(el.dataset.uid));
    if (item && !item.sold && state.gold >= item.price) {
      state.gold -= item.price;
      item.sold = true;
      state.deck.push(item.card);
      sfx.coin(); render();
    } else if (item && !item.sold) {
      toast("Not enough gold.");
    }
  } else if (action === "shop-remove") {
    if (state.gold >= 50) { overlay = "remove"; render(); }
  } else if (action === "remove-card") {
    const uid = Number(el.dataset.uid);
    state.deck = state.deck.filter((c) => c.uid !== uid);
    state.gold -= 50;
    overlay = null;
    sfx.click(); render();
  } else if (action === "shop-heal") {
    if (state.gold >= 40 && state.hp < state.maxHp) {
      state.gold -= 40;
      state.hp = Math.min(state.maxHp, state.hp + 18);
      sfx.heal(); render();
    }
  } else if (action === "leave") {
    afterRoom();
  } else if (action === "rest-heal") {
    state.hp = Math.min(state.maxHp, state.hp + Math.round(state.maxHp * 0.3));
    sfx.heal();
    afterRoom();
  } else if (action === "rest-upgrade") {
    state.restMode = "upgrade"; render();
  } else if (action === "rest-back") {
    state.restMode = null; render();
  } else if (action === "upgrade-card") {
    const card = state.deck.find((c) => c.uid === Number(el.dataset.uid));
    if (card && !card.upgraded) {
      card.upgraded = true;
      toast(`${cardView(card).displayName} — upgraded for the run!`);
      sfx.play();
      afterRoom();
    }
  } else if (action === "event-option") {
    const option = state.event.options[Number(el.dataset.index)];
    if (option) option.apply();
    if (state.hp <= 0) { state.hp = 0; state.screen = "defeat"; sfx.defeat(); render(); }
    else afterRoom();
  } else if (action === "deck") {
    overlay = "deck"; render();
  } else if (action === "help") {
    overlay = "help"; render();
  } else if (action === "close-overlay") {
    overlay = null; render();
  } else if (action === "mute") {
    state.muted = !state.muted;
    setMuted(state.muted);
    render();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") { overlay = null; render(); return; }
  if (overlay) return;
  if (state.screen === "title" && (event.key === "Enter" || event.key === " ")) {
    state.available = availableNodes(state.map, null);
    state.screen = "map"; render(); return;
  }
  if (state.screen !== "combat") return;
  if (event.key === "e" || event.key === "E" || event.key === " ") {
    event.preventDefault(); doEndTurn();
  } else if (/^[1-9]$/.test(event.key)) {
    const card = state.hand[Number(event.key) - 1];
    if (card) {
      state.selectedCard = state.selectedCard === card.uid ? null : card.uid;
      sfx.click(); render();
    }
  } else if (event.key === "Enter" && state.selectedCard) {
    tryPlayCard(state.selectedCard);
  } else if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
    const alive = livingEnemies(state);
    if (!alive.length) return;
    const idx = alive.findIndex((e) => e.uid === state.selectedEnemy);
    const step = event.key === "ArrowRight" ? 1 : -1;
    state.selectedEnemy = alive[(idx + step + alive.length) % alive.length].uid;
    render();
  }
});

// ---------- screenshot scenes (?shot=…) ----------
// Deterministic mid-run states rendered by the real game code, so the
// entry's screenshots show actual play: combat, map, reward, boss.
function shotScene(name) {
  state.available = availableNodes(state.map, null);
  if (name === "map") {
    // Walk a believable path up three floors.
    let node = state.map[0][1];
    for (let f = 0; f < 3; f++) {
      node.done = true;
      state.currentNode = node.uid;
      state.available = availableNodes(state.map, node.uid);
      const nextUid = state.available[0];
      node = findNode(state.map, nextUid);
    }
    state.floor = 2;
    state.hp = 54; state.gold = 132;
    state.deck.push(makeCard("moonpetal"), makeCard("vineLash"), makeCard("brambleWall"));
    gainRelic("goldenAcorn"); gainRelic("thornCrown");
    state.screen = "map";
  } else if (name === "reward") {
    state.floor = 3; state.hp = 49; state.gold = 158;
    state.deck.push(makeCard("sporeBurst"), makeCard("rootSnare"));
    gainRelic("sunDial");
    state.reward = {
      title: "⚔ Victory!", gold: 27, relic: null,
      cards: [makeCard("seedBomb"), makeCard("photosynthesis"), makeCard("waspCall", true)],
    };
    state.screen = "reward";
  } else if (name === "boss") {
    state.floor = 7; state.roomKind = "boss";
    state.hp = 58; state.gold = 210;
    state.deck.push(
      makeCard("moonpetal"), makeCard("stonefruit", true), makeCard("brambleWall"),
      makeCard("seedBomb"), makeCard("secondSpring"), makeCard("vineLash"),
      makeCard("heartwood"), makeCard("sporeBurst"),
    );
    gainRelic("goldenAcorn"); gainRelic("thornCrown"); gainRelic("amberHeart");
    state.screen = "combat";
    state.log = [];
    startCombat(state, ["heartrot", "blightSapling"], 7);
    state.turn = 4;
    state.hand = [makeCard("moonpetal"), makeCard("stonefruit", true),
      makeCard("barkShield"), makeCard("seedBomb"), makeCard("sunseed")];
    state.energy = 3; state.block = 5; state.strength = 2; state.thorns = 2;
    state.enemies[0].hp = 84; state.enemies[0].maxHp = 104; state.enemies[0].poison = 4; state.enemies[0].vuln = 2;
    log(state, "Turn 4 — the Heartrot pulses: Rot Pulse 10 incoming.");
    log(state, "Moonpetal exposes it. Stonefruit+ is ready.");
  } else { // combat (the cover)
    state.floor = 2; state.roomKind = "battle";
    state.hp = 57; state.gold = 96;
    state.deck.push(makeCard("moonpetal"), makeCard("vineLash"), makeCard("sporeBurst"));
    gainRelic("goldenAcorn"); gainRelic("dewChalice");
    state.screen = "combat";
    state.log = [];
    startCombat(state, ["thornHound", "hexMoth"], 2);
    state.turn = 3;
    state.hand = [makeCard("thornJab"), makeCard("emberPollen"), makeCard("barkShield"),
      makeCard("moonpetal"), makeCard("vineLash")];
    state.energy = 3; state.block = 5;
    state.enemies[0].hp = 19; state.enemies[0].poison = 3;
    state.enemies[1].hp = 24;
    log(state, "Turn 3 — Thorn Hound winds up a Bite. Hex Moth prepares a hex.");
    log(state, "Block up, Blight ticking. Moonpetal into Vine Lash?");
  }
}

const seedParam = Number(params.get("seed"));
state = newRun(Number.isFinite(seedParam) && seedParam > 0 ? seedParam : 20261212);
const shot = params.get("shot");
if (shot) shotScene(shot);
render();
