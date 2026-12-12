// Rendering: every screen of Gilded Grove as DOM, drawn from run state.
// Creatures and the keeper are inline SVG (no image files, works offline);
// cards are styled divs so their text stays crisp at any size.

import { cardView, makeCard } from "./cards.js";
import { intentView } from "./enemies.js";
import { ROOM_INFO } from "./map.js";
import { RELICS } from "./relics.js";
import { cardCost, incomingDamage, livingEnemies } from "./combat.js";

export function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

// ---------- portraits ----------
function creatureExtras(shape, dark, light) {
  switch (shape) {
    case "sapling":
      return `<path d="M60 26 Q46 4 30 8 Q44 24 58 30Z" fill="${light}"/>
              <path d="M68 24 Q82 2 98 8 Q84 24 70 30Z" fill="${light}"/>
              <path d="M40 108 Q30 124 18 126 M88 108 Q98 124 110 126" stroke="${dark}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    case "imp":
      return `<circle cx="34" cy="34" r="11" fill="${light}"/><circle cx="94" cy="34" r="11" fill="${light}"/>
              <circle cx="34" cy="34" r="5" fill="${dark}"/><circle cx="94" cy="34" r="5" fill="${dark}"/>`;
    case "hound":
      return `<path d="M34 44 L22 12 L52 30Z" fill="${dark}"/><path d="M94 44 L106 12 L76 30Z" fill="${dark}"/>
              <path d="M48 96 L56 110 L64 96 L72 110 L80 96" fill="#fff8e6"/>`;
    case "golem":
      return `<rect x="26" y="18" width="76" height="26" rx="10" fill="${dark}"/>
              <circle cx="40" cy="26" r="8" fill="${light}"/><circle cx="88" cy="22" r="6" fill="${light}"/>
              <rect x="8" y="62" width="22" height="48" rx="10" fill="${dark}"/>
              <rect x="98" y="62" width="22" height="48" rx="10" fill="${dark}"/>`;
    case "moth":
      return `<ellipse cx="22" cy="58" rx="24" ry="40" fill="${light}" opacity=".75" transform="rotate(-24 22 58)"/>
              <ellipse cx="106" cy="58" rx="24" ry="40" fill="${light}" opacity=".75" transform="rotate(24 106 58)"/>
              <path d="M54 30 Q44 8 30 6 M74 30 Q84 8 98 6" stroke="${dark}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    case "boar":
      return `<path d="M36 88 Q22 96 26 110 Q40 104 44 94Z" fill="#fff8e6"/>
              <path d="M92 88 Q106 96 102 110 Q88 104 84 94Z" fill="#fff8e6"/>
              <ellipse cx="64" cy="86" rx="17" ry="12" fill="${light}"/>
              <circle cx="58" cy="86" r="3.4" fill="${dark}"/><circle cx="70" cy="86" r="3.4" fill="${dark}"/>`;
    case "treant":
      return `<path d="M44 34 Q30 8 12 6 M52 28 Q48 4 34 0 M84 34 Q98 8 116 6 M76 28 Q80 4 94 0"
                stroke="${dark}" stroke-width="7" fill="none" stroke-linecap="round"/>
              <circle cx="16" cy="12" r="10" fill="${light}"/><circle cx="112" cy="12" r="10" fill="${light}"/>
              <path d="M52 92 Q64 102 76 92" stroke="${dark}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    case "stag":
      return `<path d="M42 36 Q26 18 14 20 M34 26 Q26 10 16 8 M86 36 Q102 18 114 20 M94 26 Q102 10 112 8"
                stroke="#f0c96a" stroke-width="6" fill="none" stroke-linecap="round"/>
              <path d="M36 52 L18 40 L30 66Z" fill="${dark}"/><path d="M92 52 L110 40 L98 66Z" fill="${dark}"/>`;
    case "heartrot":
      return `<path d="M64 116 C30 92 22 66 34 48 C44 33 62 36 64 50 C66 36 84 33 94 48 C106 66 98 92 64 116Z"
                fill="hsl(350 55% 34%)" stroke="hsl(350 70% 18%)" stroke-width="4"/>
              <path d="M40 60 Q20 44 10 48 M88 60 Q108 44 118 48 M48 104 Q36 122 24 124 M80 104 Q92 122 104 124"
                stroke="${dark}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    default:
      return "";
  }
}

export function enemyPortrait(enemy) {
  const hue = enemy.hue;
  const body = `hsl(${hue} 45% 38%)`;
  const dark = `hsl(${hue} 55% 20%)`;
  const light = `hsl(${hue} 60% 62%)`;
  const belly = enemy.shape === "heartrot" ? "" :
    `<ellipse cx="64" cy="72" rx="40" ry="44" fill="${body}" stroke="${dark}" stroke-width="4"/>
     <ellipse cx="64" cy="88" rx="24" ry="26" fill="${light}" opacity=".55"/>`;
  return `<svg class="portrait" viewBox="0 0 128 128" role="img" aria-label="${esc(enemy.name)}">
    ${creatureExtras(enemy.shape, dark, light)}
    ${belly}
    <circle cx="50" cy="62" r="6.5" fill="#fff8e6"/><circle cx="78" cy="62" r="6.5" fill="#fff8e6"/>
    <circle cx="50" cy="63" r="3.2" fill="#1c1206"/><circle cx="78" cy="63" r="3.2" fill="#1c1206"/>
    <path d="M42 50 L56 56 M86 50 L72 56" stroke="${dark}" stroke-width="4" stroke-linecap="round"/>
  </svg>`;
}

export function keeperPortrait() {
  return `<svg class="portrait" viewBox="0 0 128 128" role="img" aria-label="The Grove Keeper">
    <path d="M64 8 C34 22 26 52 30 92 L44 92 C42 58 48 36 64 28 C80 36 86 58 84 92 L98 92 C102 52 94 22 64 8Z" fill="#14532d"/>
    <circle cx="64" cy="52" r="21" fill="#e8b98a"/>
    <path d="M43 50 Q64 26 85 50 Q76 38 64 39 Q52 38 43 50Z" fill="#0b2e22"/>
    <circle cx="56" cy="53" r="2.8" fill="#1c1206"/><circle cx="72" cy="53" r="2.8" fill="#1c1206"/>
    <path d="M57 64 Q64 69 71 64" stroke="#8a5a2b" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M34 122 C38 96 50 84 64 84 C78 84 90 96 94 122Z" fill="#1d5c46"/>
    <path d="M64 88 L64 122" stroke="#d9a441" stroke-width="4"/>
    <circle cx="64" cy="98" r="6" fill="#f0c96a" stroke="#8a6420" stroke-width="2"/>
    <path d="M96 44 Q108 30 120 34 Q112 48 98 52Z" fill="#7fb069"/>
  </svg>`;
}

// ---------- cards ----------
export function cardHtml(card, opts = {}) {
  const view = cardView(card);
  const cost = opts.cost ?? view.cost;
  const classes = ["card", view.type];
  if (opts.unaffordable) classes.push("unaffordable");
  if (opts.selected) classes.push("selected");
  if (opts.pickable) classes.push("pickable");
  const style = `--hue:${view.hue}${opts.style ? ";" + opts.style : ""}`;
  return `<div class="${classes.join(" ")}" style="${style}" data-card="${card.uid}"
      ${opts.attrs || ""} title="${esc(view.displayName)} — ${esc(view.text)}">
    <div class="cost">${cost}</div>
    <div class="cname">${esc(view.displayName)}</div>
    <div class="art">${view.glyph}</div>
    <div class="ctype">${view.type.toUpperCase()}</div>
    <div class="ctext">${esc(view.text)}</div>
    <div class="rarity">${view.rarity.toUpperCase()}</div>
  </div>`;
}

// ---------- top bar ----------
export function renderTopbar(state) {
  const hpPct = Math.max(0, Math.min(100, (state.hp / state.maxHp) * 100));
  const relics = state.relics.map((id) =>
    `<div class="relic" title="${esc(RELICS[id].name)} — ${esc(RELICS[id].text)}">${RELICS[id].icon}</div>`).join("");
  return `
    <span class="brand">✿ GILDED GROVE</span>
    <span class="stat">♥ <span class="hpbar"><i style="width:${hpPct}%"></i></span> <b>${state.hp}/${state.maxHp}</b></span>
    <span class="stat">◈ <b>${state.gold}</b> gold</span>
    <span class="stat">Floor <b>${Math.min(state.floor + 1, 8)}/8</b></span>
    <button class="icon-btn" data-action="deck">Deck (${state.deck.length})</button>
    <span id="relics">${relics}</span>
    <button class="icon-btn" data-action="help">? Help</button>
    <button class="icon-btn" data-action="mute">${state.muted ? "♪̸ Muted" : "♪ Sound"}</button>`;
}

// ---------- screens ----------
export function renderTitle(state) {
  const preview = ["emberPollen", "moonpetal", "seedBomb"]
    .map((id) => cardHtml(makeCard(id))).join("");
  return `<div class="screen">
    <h1 class="title">GILDED GROVE</h1>
    <p class="subtitle">A roguelike deckbuilder — the blight is eating the golden grove.<br>
    Build your deck room by room, read every enemy's intent, and cut out the Heartrot.</p>
    <button class="big-btn" data-action="start">▶ Start the Run</button>
    <div class="choices" style="margin-top:22px">${preview}</div>
    <div class="howto">
      <b>How to play:</b> pick a glowing room on the map. In battle you have
      <b>3 Energy</b> and a hand of 5 cards — click a card to play it (attacks hit the
      <b>targeted enemy</b>; click an enemy to retarget, keys <b>1–9</b> select a card,
      <b>E</b> ends the turn). The pill above each enemy is its <b>intent</b>: exactly
      what it will do next. Win cards, gold and relics, rest at campfires, and face
      <b>The Heartrot</b> on floor 8. Death ends the run — the grove regrows differently
      every time. Seed <b>#${state.seed}</b>.
    </div>
  </div>`;
}

export function renderMap(state) {
  const W = 980, H = 560;
  const pos = (node) => {
    const x = node.cols === 1 ? W / 2 : 130 + (node.col / (node.cols - 1)) * (W - 260);
    const y = H - 52 - node.floor * ((H - 110) / 7);
    return { x, y };
  };
  let lines = "";
  for (const row of state.map) for (const node of row) {
    const a = pos(node);
    for (const link of node.links) {
      const target = state.map.flat().find((n) => n.uid === link);
      const b = pos(target);
      const live = state.available.includes(link) && node.uid === state.currentNode;
      lines += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"
        stroke="${live ? "#f0c96a" : "rgba(217,164,65,.38)"}" stroke-width="${live ? 4 : 2.5}"
        stroke-dasharray="${live ? "" : "7 7"}"/>`;
    }
  }
  const nodes = state.map.flat().map((node) => {
    const { x, y } = pos(node);
    const info = ROOM_INFO[node.kind];
    const classes = ["node", node.kind];
    if (node.done) classes.push("done");
    if (node.uid === state.currentNode) classes.push("current");
    if (state.available.includes(node.uid)) classes.push("available");
    return `<button class="${classes.join(" ")}" style="left:${(x / W) * 100}%;top:${(y / H) * 100}%"
      data-action="room" data-node="${node.uid}" title="${info.label} — ${info.blurb}">
      <span class="nicon">${node.done ? "✓" : info.icon}</span>
      <span class="nlabel">${info.label}</span></button>`;
  }).join("");
  const legend = Object.values(ROOM_INFO)
    .map((r) => `<span>${r.icon} ${r.label}</span>`).join("");
  return `<div class="screen">
    <h2>Choose your path</h2>
    <p class="lede">Eight floors of blighted rooms. Every path ends at the Heartrot — how you get there is your deck's story.</p>
    <div id="map-wrap">
      <svg id="map-lines" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${lines}</svg>
      ${nodes}
    </div>
    <div id="legend">${legend}</div>
  </div>`;
}

function statusBadges(state, enemy = null) {
  const badges = [];
  if (enemy) {
    if (enemy.block > 0) badges.push(`<span class="badge block">⛨ Block ${enemy.block}</span>`);
    if (enemy.poison > 0) badges.push(`<span class="badge poison">☣ Blight ${enemy.poison}</span>`);
    if (enemy.vuln > 0) badges.push(`<span class="badge debuff">Exposed ${enemy.vuln}</span>`);
    if (enemy.weak > 0) badges.push(`<span class="badge debuff">Wilted ${enemy.weak}</span>`);
    if (enemy.strength > 0) badges.push(`<span class="badge buff">Bloom +${enemy.strength}</span>`);
  } else {
    if (state.block > 0) badges.push(`<span class="badge block">⛨ Block ${state.block}</span>`);
    if (state.strength > 0) badges.push(`<span class="badge buff">Bloom +${state.strength}</span>`);
    if (state.thorns > 0) badges.push(`<span class="badge buff">♣ Thorns ${state.thorns}</span>`);
    if (state.playerPoison > 0) badges.push(`<span class="badge poison">☣ Blight ${state.playerPoison}</span>`);
    if (state.playerWeak > 0) badges.push(`<span class="badge debuff">Wilted ${state.playerWeak}</span>`);
    if (state.playerVuln > 0) badges.push(`<span class="badge debuff">Exposed ${state.playerVuln}</span>`);
  }
  return badges.join("") || `<span class="badge" style="opacity:.55">no effects</span>`;
}

export function renderCombat(state) {
  const incoming = incomingDamage(state);
  const energyOrbs = Array.from({ length: Math.max(3, state.energy) }, (_, i) =>
    `<span class="orb ${i < state.energy ? "" : "spent"}">${i < state.energy ? "✦" : "·"}</span>`).join("");
  const enemies = state.enemies.map((enemy) => {
    const intent = intentView(enemy);
    const hpPct = Math.max(0, (enemy.hp / enemy.maxHp) * 100);
    const calm = enemy.intent && enemy.intent.kind !== "attack";
    return `<div class="enemy ${enemy.hp <= 0 ? "dead" : ""} ${state.selectedEnemy === enemy.uid && enemy.hp > 0 ? "targeted" : ""}"
        data-action="enemy" data-enemy="${enemy.uid}" id="enemy-${enemy.uid}">
      ${enemy.hp > 0 ? `<div class="intent ${calm ? "calm" : ""}" title="Intent: ${esc(intent.label)}">${intent.icon} ${esc(intent.text)}<span class="ilabel">${esc(intent.label)}</span></div>` : ""}
      ${enemyPortrait(enemy)}
      <div class="fname" style="font-size:19px;font-weight:bold;color:var(--gold-2)">${esc(enemy.name)}${enemy.elite ? " ♛" : ""}${enemy.boss ? " ♥" : ""}</div>
      <div class="hpbar"><i style="width:${hpPct}%"></i></div>
      <div class="hptext">♥ ${Math.max(0, enemy.hp)}/${enemy.maxHp}</div>
      <div class="badges">${statusBadges(state, enemy)}</div>
    </div>`;
  }).join("");
  const hand = state.hand.map((card, i) => {
    const angle = (i - (state.hand.length - 1) / 2) * 4.5;
    const lift = Math.abs(i - (state.hand.length - 1) / 2) * 7;
    return cardHtml(card, {
      cost: cardCost(state, card),
      unaffordable: cardCost(state, card) > state.energy,
      selected: state.selectedCard === card.uid,
      style: `transform:rotate(${angle}deg) translateY(${lift}px);z-index:${i}`,
      attrs: `data-action="card" data-index="${i}"`,
    });
  }).join("");
  const logLines = state.log.slice(-9).map((line) => `<div>${esc(line)}</div>`).join("");
  return `<div class="screen" id="combat">
    <div id="arena">
      <div class="fighter" id="player">
        <div class="fname">The Grove Keeper</div>
        <div class="fsub">Turn ${state.turn} · Floor ${state.floor + 1}</div>
        ${keeperPortrait()}
        <div class="hpbar"><i style="width:${Math.max(0, (state.hp / state.maxHp) * 100)}%"></i></div>
        <div class="hptext">♥ ${state.hp}/${state.maxHp}</div>
        <div class="badges">${statusBadges(state)}</div>
        <div id="energy-row"><span>Energy</span>${energyOrbs}<b>${state.energy}</b></div>
        <div id="piles">
          <span class="pile"><b>${state.drawPile.length}</b>Deck</span>
          <span class="pile"><b>${state.hand.length}</b>Hand</span>
          <span class="pile"><b>${state.discardPile.length}</b>Discard</span>
          <span class="pile"><b>${state.exhaustPile.length}</b>Exhaust</span>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;min-width:0">
        <div id="enemies">${enemies}</div>
        <div id="incoming">${incoming > 0
          ? `⚔ Incoming next turn: <b>${incoming} damage</b>${state.block ? ` — your ⛨ ${state.block} Block absorbs first` : " — you have no Block!"}`
          : "✿ No attack incoming — a free turn to grow stronger."}</div>
      </div>
      <div id="log"><h3>COMBAT JOURNAL</h3><div class="lines">${logLines}</div></div>
    </div>
    <div id="hand-zone">
      <div id="hand">${hand || `<p style="font-size:18px;color:#cfe3c2;margin-bottom:60px">Hand empty — end the turn to draw again.</p>`}</div>
      <button id="end-turn" data-action="end-turn">End Turn<span class="key-hint">press E</span></button>
    </div>
  </div>`;
}

export function renderReward(state) {
  const reward = state.reward;
  const cards = reward.cards.map((card) =>
    cardHtml(card, { pickable: true, attrs: `data-action="reward-card" data-uid="${card.uid}"` })).join("");
  const relicLine = reward.relic
    ? `<p class="lede">Relic found: <b>${RELICS[reward.relic].icon} ${RELICS[reward.relic].name}</b> — ${RELICS[reward.relic].text}</p>` : "";
  return `<div class="screen">
    <h2>${reward.title}</h2>
    <p class="lede">You gain <b>◈ ${reward.gold} gold</b>. Choose a card to grow your deck — or skip to keep it lean.</p>
    ${relicLine}
    <div class="choices">${cards}</div>
    <button class="ghost-btn" data-action="reward-skip">Skip — keep the deck lean</button>
    <div class="summary" style="font-size:16.5px;margin-top:22px">
      Your deck so far: <b>${state.deck.length} cards</b> · HP <b>${state.hp}/${state.maxHp}</b> ·
      Gold <b>◈ ${state.gold}</b> · Relics <b>${state.relics.length}</b><br>
      <span style="color:#cfe3c2">A lean deck draws its best cards more often. Take a card that
      combos with what you already hold — Exposed before big attacks, Blight that stacks,
      Block that punishes multi-hits with Thorns.</span>
    </div>
  </div>`;
}

export function renderShop(state) {
  const shop = state.shop;
  const items = shop.cards.map((item) => `<div>
      ${cardHtml(item.card, { pickable: true, unaffordable: state.gold < item.price || item.sold,
        attrs: `data-action="shop-card" data-uid="${item.card.uid}"` })}
      <div class="price">${item.sold ? "Sold" : `◈ ${item.price}`}</div></div>`).join("");
  return `<div class="screen">
    <h2>◈ The Wandering Peddler</h2>
    <p class="lede">“Fine seeds, keeper. You have <b>◈ ${state.gold} gold</b>.”</p>
    <div class="choices">${items}</div>
    <div class="choices" style="margin-top:20px">
      <button class="ghost-btn" data-action="shop-remove" ${state.gold < 50 ? "disabled" : ""}>Prune a card from your deck — ◈ 50</button>
      <button class="ghost-btn" data-action="shop-heal" ${state.gold < 40 || state.hp >= state.maxHp ? "disabled" : ""}>Herbal poultice, heal 18 — ◈ 40</button>
      <button class="big-btn" data-action="leave" style="margin-top:0;font-size:19px;padding:10px 30px">Leave</button>
    </div>
  </div>`;
}

export function renderRest(state) {
  if (state.restMode === "upgrade") {
    const cards = state.deck.map((card) =>
      cardHtml(card, { pickable: !card.upgraded, unaffordable: card.upgraded,
        attrs: `data-action="upgrade-card" data-uid="${card.uid}"` })).join("");
    return `<div class="screen">
      <h2>♨ Sharpen at the campfire</h2>
      <p class="lede">Choose a card to upgrade for the rest of the run.</p>
      <div class="deck-grid">${cards}</div>
      <button class="ghost-btn" data-action="rest-back">Back</button>
    </div>`;
  }
  const heal = Math.round(state.maxHp * 0.3);
  return `<div class="screen">
    <h2>♨ Campfire</h2>
    <p class="lede">Golden sap crackles in the fire. The blight waits beyond the light.</p>
    <div class="choices">
      <div class="choice-box" data-action="rest-heal">
        <div class="cicon">♥</div><h3>Rest</h3>
        <p>Heal <b>${heal} HP</b> (30% of max). You are at ${state.hp}/${state.maxHp}.</p>
      </div>
      <div class="choice-box" data-action="rest-upgrade">
        <div class="cicon">✦</div><h3>Sharpen</h3>
        <p>Upgrade one card in your deck — stronger numbers for the whole run.</p>
      </div>
    </div>
  </div>`;
}

export function renderEvent(state) {
  const event = state.event;
  const options = event.options.map((option, i) => `
    <div class="choice-box" data-action="event-option" data-index="${i}">
      <div class="cicon">${option.icon}</div><h3>${esc(option.title)}</h3><p>${esc(option.text)}</p>
    </div>`).join("");
  return `<div class="screen">
    <h2>? ${esc(event.title)}</h2>
    <p class="lede" style="max-width:820px">${esc(event.body)}</p>
    <div class="choices">${options}</div>
  </div>`;
}

export function renderEnd(state) {
  const won = state.screen === "victory";
  const s = state.stats;
  return `<div class="screen">
    <h1 class="title" style="font-size:54px">${won ? "✿ THE GROVE BLOOMS AGAIN" : "☣ THE BLIGHT PREVAILS"}</h1>
    <p class="subtitle">${won
      ? "The Heartrot withers. Golden light returns to every leaf."
      : "The keeper falls, but seeds remember. The grove will try again."}</p>
    <div class="summary">
      Floors cleared <b>${s.floorsCleared}/8</b> · Battles won <b>${s.battlesWon}</b> ·
      Cards played <b>${s.cardsPlayed}</b><br>
      Deck size <b>${state.deck.length}</b> · Relics <b>${state.relics.length}</b> ·
      Gold <b>◈ ${state.gold}</b> · Seed <b>#${state.seed}</b>
    </div>
    <button class="big-btn" data-action="restart">↻ New Run</button>
    <button class="ghost-btn" data-action="deck">View final deck (${state.deck.length})</button>
  </div>`;
}

export function renderDeckOverlay(state) {
  const sorted = [...state.deck].sort((a, b) =>
    cardView(a).displayName.localeCompare(cardView(b).displayName));
  const cards = sorted.map((card) => cardHtml(card)).join("");
  return `<div class="overlay">
    <h2>Your Deck (${state.deck.length} cards)</h2>
    <p class="lede">Every card you have gathered this run.</p>
    <div class="deck-grid">${cards}</div>
    <button class="big-btn" data-action="close-overlay" style="font-size:19px;padding:10px 34px">Close (Esc)</button>
  </div>`;
}

export function renderHelpOverlay() {
  return `<div class="overlay">
    <h2>How to play Gilded Grove</h2>
    <div class="howto" style="margin-top:6px">
      <p><b>Goal:</b> climb 8 floors of branching rooms and defeat <b>The Heartrot</b>.
      Death ends the run; a new seed grows a new map and new rewards.</p>
      <p><b>Combat:</b> 3 Energy, draw 5 each turn. Click a card to play it — attacks and
      hexes hit the <b>targeted enemy</b> (gold outline); click an enemy to retarget.
      The pill above an enemy is its <b>intent</b>, the exact move it makes when you end
      the turn. Block absorbs damage and fades next turn.</p>
      <p><b>Status words:</b> <b>Exposed</b> +50% damage taken · <b>Wilted</b> −25% damage
      dealt · <b>Blight</b> poison that ticks through Block · <b>Bloom</b> +attack damage ·
      <b>Thorns</b> hurt attackers back. Combine them: Moonpetal → Stonefruit, Ember
      Pollen stacks, Bramble Wall punishes multi-hits.</p>
      <p><b>Keys:</b> 1–9 select a card, Enter plays it, ←/→ retarget, E or Space ends
      the turn, Esc closes panels.</p>
    </div>
    <button class="big-btn" data-action="close-overlay" style="font-size:19px;padding:10px 34px">Back to the grove (Esc)</button>
  </div>`;
}

export function renderRemoveOverlay(state) {
  const cards = state.deck.map((card) =>
    cardHtml(card, { pickable: true, attrs: `data-action="remove-card" data-uid="${card.uid}"` })).join("");
  return `<div class="overlay">
    <h2>Prune your deck</h2>
    <p class="lede">Choose a card to remove forever (◈ 50).</p>
    <div class="deck-grid">${cards}</div>
    <button class="ghost-btn" data-action="close-overlay">Cancel</button>
  </div>`;
}

export { livingEnemies };
