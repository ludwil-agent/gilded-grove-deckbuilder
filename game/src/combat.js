// Combat engine: turns, energy, block, statuses and enemy intents.
// Pure state transitions on the run object; render.js draws the result and
// main.js wires input. Every notable event is pushed to state.fx (floating
// numbers) and state.log (the combat journal) so the player can follow it.

import { cardView } from "./cards.js";
import { makeEnemy, nextIntent } from "./enemies.js";
import { shuffle } from "./random.js";

export function log(state, text) {
  state.log.push(text);
  if (state.log.length > 40) state.log.shift();
}

function fx(state, target, text, kind) {
  state.fx.push({ id: Math.random().toString(36).slice(2), target, text, kind });
}

export function startCombat(state, enemyIds, floor) {
  const rng = state.rng;
  state.enemies = enemyIds.map((id) => makeEnemy(id, floor, rng));
  state.drawPile = shuffle(rng, state.deck);
  state.hand = [];
  state.discardPile = [];
  state.exhaustPile = [];
  state.turn = 1;
  state.block = state.relics.includes("rootBoots") ? 6 : 0;
  state.blockNext = 0;
  state.strength = 0;
  state.thorns = state.relics.includes("thornCrown") ? 2 : 0;
  state.drawPerTurn = 0;
  state.playerWeak = 0;
  state.playerVuln = 0;
  state.playerPoison = 0;
  state.firstCardFree = state.relics.includes("moonstone");
  state.selectedEnemy = state.enemies[0]?.uid ?? null;
  state.selectedCard = null;
  for (const enemy of state.enemies) nextIntent(enemy);
  beginPlayerTurn(state, true);
  log(state, `Turn 1 — ${state.enemies.map((e) => e.name).join(" and ")} block the path!`);
}

function drawCards(state, count) {
  for (let i = 0; i < count; i++) {
    if (!state.drawPile.length) {
      if (!state.discardPile.length) return;
      state.drawPile = shuffle(state.rng, state.discardPile);
      state.discardPile = [];
      log(state, "Discard pile shuffled into the deck.");
    }
    if (state.hand.length >= 10) return;
    state.hand.push(state.drawPile.pop());
  }
}

function beginPlayerTurn(state, first = false) {
  state.energy = 3 + (first && state.relics.includes("goldenAcorn") ? 1 : 0);
  if (!first) {
    state.block = state.blockNext;
    state.blockNext = 0;
  }
  const draw = 5 + state.drawPerTurn + (first && state.relics.includes("sunDial") ? 1 : 0);
  drawCards(state, draw);
}

export function cardCost(state, card) {
  const view = cardView(card);
  if (state.firstCardFree) return 0;
  return view.cost;
}

export function needsTarget(card) {
  const view = cardView(card);
  return (view.type === "attack" && !view.all) || !!view.weak || !!view.vuln;
}

function damageEnemy(state, enemy, raw, source) {
  let amount = raw;
  if (enemy.vuln > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp -= dealt;
  fx(state, `enemy-${enemy.uid}`, dealt > 0 ? `-${dealt}` : "Blocked", dealt > 0 ? "dmg" : "block");
  log(state, `${source} hits ${enemy.name} for ${dealt}${blocked ? ` (${blocked} blocked)` : ""}.`);
  if (enemy.hp <= 0) log(state, `${enemy.name} withers away!`);
  return dealt;
}

function damagePlayer(state, raw, source) {
  let amount = raw;
  if (state.playerVuln > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(state.block, amount);
  state.block -= blocked;
  const dealt = amount - blocked;
  state.hp -= dealt;
  fx(state, "player", dealt > 0 ? `-${dealt}` : "Blocked", dealt > 0 ? "hurt" : "block");
  log(state, `${source} hits you for ${dealt}${blocked ? ` (${blocked} blocked)` : ""}.`);
  return dealt;
}

export function livingEnemies(state) {
  return state.enemies.filter((e) => e.hp > 0);
}

// Play a card from hand. Returns { ok } or { ok:false, why }.
export function playCard(state, cardUid, targetUid) {
  const index = state.hand.findIndex((c) => c.uid === cardUid);
  if (index < 0) return { ok: false, why: "gone" };
  const card = state.hand[index];
  const view = cardView(card);
  const cost = cardCost(state, card);
  if (cost > state.energy) return { ok: false, why: "energy" };
  const target = livingEnemies(state).find((e) => e.uid === targetUid) || livingEnemies(state)[0];
  if (needsTarget(card) && !target) return { ok: false, why: "target" };

  state.energy -= cost;
  state.firstCardFree = false;
  state.hand.splice(index, 1);
  state.stats.cardsPlayed++;
  log(state, `You play ${view.displayName}.`);

  const targets = view.all ? livingEnemies(state) : target ? [target] : [];
  if (view.dmg) {
    const hits = view.hits || 1;
    for (const enemy of targets) {
      for (let h = 0; h < hits && enemy.hp > 0; h++) {
        let raw = view.dmg + state.strength;
        if (state.playerWeak > 0) raw = Math.floor(raw * 0.75);
        damageEnemy(state, enemy, raw, view.displayName);
      }
    }
  }
  for (const enemy of targets) {
    if (enemy.hp <= 0) continue;
    if (view.poison) { enemy.poison += view.poison; fx(state, `enemy-${enemy.uid}`, `☣ ${view.poison}`, "poison"); }
    if (view.vuln) { enemy.vuln += view.vuln; fx(state, `enemy-${enemy.uid}`, "Exposed", "debuff"); }
    if (view.weak) { enemy.weak += view.weak; fx(state, `enemy-${enemy.uid}`, "Wilted", "debuff"); }
  }
  if (view.block) { state.block += view.block; fx(state, "player", `⛨ +${view.block}`, "block"); }
  if (view.blockNext) state.blockNext += view.blockNext;
  if (view.thorns) state.thorns += view.thorns;
  if (view.strength) { state.strength += view.strength; fx(state, "player", `Bloom +${view.strength}`, "buff"); }
  if (view.drawPerTurn) state.drawPerTurn += view.drawPerTurn;
  if (view.energy) state.energy += view.energy;
  if (view.heal) {
    const healed = Math.min(view.heal, state.maxHp - state.hp);
    state.hp += healed;
    fx(state, "player", `+${healed} HP`, "heal");
  }
  if (view.draw) drawCards(state, view.draw);

  if (view.exhaust || view.type === "power") state.exhaustPile.push(card);
  else state.discardPile.push(card);
  state.selectedCard = null;
  if (target && target.hp <= 0) {
    state.selectedEnemy = livingEnemies(state)[0]?.uid ?? null;
  }
  return { ok: true };
}

// End the player turn: enemies act on the intents they showed, in order.
export function endTurn(state) {
  state.discardPile.push(...state.hand);
  state.hand = [];
  state.selectedCard = null;

  // Player blight ticks before the enemies move.
  if (state.playerPoison > 0) {
    state.hp -= state.playerPoison;
    fx(state, "player", `☣ -${state.playerPoison}`, "poison");
    log(state, `Blight burns you for ${state.playerPoison}.`);
    state.playerPoison = Math.max(0, state.playerPoison - 1);
  }

  for (const enemy of livingEnemies(state)) {
    if (state.hp <= 0) break;
    // Enemy blight ticks at the start of its turn, ignoring block.
    if (enemy.poison > 0) {
      enemy.hp -= enemy.poison;
      fx(state, `enemy-${enemy.uid}`, `☣ -${enemy.poison}`, "poison");
      log(state, `Blight eats ${enemy.name} for ${enemy.poison}.`);
      enemy.poison = Math.max(0, enemy.poison - 1);
      if (enemy.hp <= 0) { log(state, `${enemy.name} withers away!`); continue; }
    }
    enemy.block = 0;
    const move = enemy.intent;
    if (!move) continue;
    if (move.kind === "attack") {
      const hits = move.hits || 1;
      for (let h = 0; h < hits && state.hp > 0; h++) {
        let raw = move.value + enemy.strength;
        if (enemy.weak > 0) raw = Math.floor(raw * 0.75);
        damagePlayer(state, raw, enemy.name);
        if (state.thorns > 0 && enemy.hp > 0) {
          enemy.hp -= state.thorns;
          fx(state, `enemy-${enemy.uid}`, `♣ -${state.thorns}`, "dmg");
          log(state, `Thorns prick ${enemy.name} for ${state.thorns}.`);
        }
      }
    } else if (move.kind === "block") {
      enemy.block += move.value;
      fx(state, `enemy-${enemy.uid}`, `⛨ +${move.value}`, "block");
      log(state, `${enemy.name} braces (+${move.value} Block).`);
    } else if (move.kind === "buff") {
      enemy.strength += move.value;
      fx(state, `enemy-${enemy.uid}`, `Bloom +${move.value}`, "buff");
      log(state, `${enemy.name} grows stronger.`);
    } else if (move.kind === "hex") {
      state.playerWeak += move.value;
      state.playerVuln += 1;
      fx(state, "player", "Hexed!", "debuff");
      log(state, `${enemy.name} hexes you: Wilted and Exposed.`);
    } else if (move.kind === "blight") {
      state.playerPoison += move.value;
      fx(state, "player", `☣ +${move.value}`, "poison");
      log(state, `${enemy.name} coats you in blight spores.`);
    } else if (move.kind === "summon") {
      if (livingEnemies(state).length < 3) {
        const sapling = makeEnemy("blightSapling", state.floor, state.rng);
        nextIntent(sapling);
        state.enemies.push(sapling);
        log(state, `${enemy.name} calls a Blight Sapling to its side!`);
      } else {
        enemy.strength += 1;
        log(state, `${enemy.name} deepens its roots instead.`);
      }
    }
    if (enemy.vuln > 0) enemy.vuln--;
    if (enemy.weak > 0) enemy.weak--;
    nextIntent(enemy);
  }

  if (state.playerWeak > 0) state.playerWeak--;
  if (state.playerVuln > 0) state.playerVuln--;
  state.turn++;
  state.selectedEnemy = livingEnemies(state)[0]?.uid ?? null;
  if (state.hp > 0 && livingEnemies(state).length) {
    beginPlayerTurn(state);
    log(state, `Turn ${state.turn} — your move.`);
  }
}

export function combatWon(state) {
  return livingEnemies(state).length === 0;
}

export function incomingDamage(state) {
  let total = 0;
  for (const enemy of livingEnemies(state)) {
    const move = enemy.intent;
    if (move?.kind === "attack") {
      let per = move.value + enemy.strength;
      if (enemy.weak > 0) per = Math.floor(per * 0.75);
      if (state.playerVuln > 0) per = Math.floor(per * 1.5);
      total += per * (move.hits || 1);
    }
  }
  return total;
}
