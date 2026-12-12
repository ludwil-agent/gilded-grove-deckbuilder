// Card definitions for Gilded Grove. Every card is data; combat.js applies it.
// Types: attack (needs a target unless `all`), skill, power (stays in play).
// Status words used in card text: Exposed = takes 50% more damage,
// Wilted = deals 25% less damage, Blight = poison that ticks each turn,
// Bloom = +damage on attacks, Thorns = attackers take damage back.

export const CARDS = {
  thornJab: {
    name: "Thorn Jab", cost: 1, type: "attack", rarity: "starter", glyph: "✦",
    hue: 95, dmg: 6, text: "Deal 6 damage.",
    up: { dmg: 9, text: "Deal 9 damage." },
  },
  barkShield: {
    name: "Bark Shield", cost: 1, type: "skill", rarity: "starter", glyph: "⬢",
    hue: 35, block: 5, text: "Gain 5 Block.",
    up: { block: 8, text: "Gain 8 Block." },
  },
  sunseed: {
    name: "Sunseed", cost: 0, type: "skill", rarity: "common", glyph: "☀",
    hue: 48, energy: 1, exhaust: true, text: "Gain 1 Energy. Exhaust.",
    up: { energy: 2, text: "Gain 2 Energy. Exhaust." },
  },
  emberPollen: {
    name: "Ember Pollen", cost: 1, type: "attack", rarity: "common", glyph: "✺",
    hue: 18, dmg: 4, poison: 3, text: "Deal 4 damage. Apply 3 Blight.",
    up: { dmg: 6, poison: 5, text: "Deal 6 damage. Apply 5 Blight." },
  },
  rootSnare: {
    name: "Root Snare", cost: 1, type: "skill", rarity: "common", glyph: "❧",
    hue: 130, weak: 2, text: "Apply 2 Wilted to an enemy.",
    up: { weak: 3, text: "Apply 3 Wilted to an enemy." },
  },
  goldenSap: {
    name: "Golden Sap", cost: 1, type: "skill", rarity: "common", glyph: "◆",
    hue: 44, block: 4, draw: 1, text: "Gain 4 Block. Draw 1 card.",
    up: { block: 7, draw: 1, text: "Gain 7 Block. Draw 1 card." },
  },
  vineLash: {
    name: "Vine Lash", cost: 1, type: "attack", rarity: "common", glyph: "∿",
    hue: 140, dmg: 3, hits: 2, text: "Deal 3 damage twice.",
    up: { dmg: 4, hits: 2, text: "Deal 4 damage twice." },
  },
  dewdrop: {
    name: "Dewdrop", cost: 0, type: "skill", rarity: "common", glyph: "◍",
    hue: 200, draw: 2, exhaust: true, text: "Draw 2 cards. Exhaust.",
    up: { draw: 3, text: "Draw 3 cards. Exhaust." },
  },
  sporeBurst: {
    name: "Spore Burst", cost: 1, type: "attack", rarity: "common", glyph: "✳",
    hue: 275, dmg: 5, all: true, text: "Deal 5 damage to ALL enemies.",
    up: { dmg: 8, text: "Deal 8 damage to ALL enemies." },
  },
  moonpetal: {
    name: "Moonpetal", cost: 1, type: "skill", rarity: "uncommon", glyph: "☾",
    hue: 255, vuln: 2, draw: 1, text: "Apply 2 Exposed. Draw 1 card.",
    up: { vuln: 3, draw: 1, text: "Apply 3 Exposed. Draw 1 card." },
  },
  stonefruit: {
    name: "Stonefruit", cost: 2, type: "attack", rarity: "uncommon", glyph: "⬣",
    hue: 28, dmg: 14, text: "Deal 14 damage.",
    up: { dmg: 19, text: "Deal 19 damage." },
  },
  brambleWall: {
    name: "Bramble Wall", cost: 2, type: "skill", rarity: "uncommon", glyph: "♜",
    hue: 110, block: 11, thorns: 2, text: "Gain 11 Block and 2 Thorns.",
    up: { block: 15, thorns: 3, text: "Gain 15 Block and 3 Thorns." },
  },
  waspCall: {
    name: "Wasp Call", cost: 1, type: "attack", rarity: "uncommon", glyph: "»",
    hue: 52, dmg: 2, hits: 3, text: "Deal 2 damage 3 times.",
    up: { dmg: 3, hits: 3, text: "Deal 3 damage 3 times." },
  },
  photosynthesis: {
    name: "Photosynthesis", cost: 1, type: "power", rarity: "uncommon", glyph: "❀",
    hue: 85, strength: 2, text: "Power: gain 2 Bloom (+2 attack damage).",
    up: { strength: 3, text: "Power: gain 3 Bloom (+3 attack damage)." },
  },
  heartwood: {
    name: "Heartwood", cost: 2, type: "skill", rarity: "uncommon", glyph: "♥",
    hue: 350, heal: 6, block: 6, exhaust: true,
    text: "Heal 6 HP. Gain 6 Block. Exhaust.",
    up: { heal: 9, block: 9, text: "Heal 9 HP. Gain 9 Block. Exhaust." },
  },
  amberAegis: {
    name: "Amber Aegis", cost: 2, type: "skill", rarity: "rare", glyph: "⛨",
    hue: 40, block: 8, blockNext: 8,
    text: "Gain 8 Block now and 8 Block next turn.",
    up: { block: 11, blockNext: 11, text: "Gain 11 Block now and 11 Block next turn." },
  },
  wildGrowth: {
    name: "Wild Growth", cost: 2, type: "power", rarity: "rare", glyph: "♣",
    hue: 150, strength: 1, drawPerTurn: 1,
    text: "Power: gain 1 Bloom. Draw +1 card each turn.",
    up: { cost: 1, text: "Power: gain 1 Bloom. Draw +1 card each turn." },
  },
  seedBomb: {
    name: "Seed Bomb", cost: 2, type: "attack", rarity: "rare", glyph: "✹",
    hue: 75, dmg: 9, all: true, poison: 2,
    text: "Deal 9 damage and 2 Blight to ALL enemies.",
    up: { dmg: 12, poison: 3, text: "Deal 12 damage and 3 Blight to ALL enemies." },
  },
  groveWrath: {
    name: "Grove's Wrath", cost: 3, type: "attack", rarity: "rare", glyph: "⚡",
    hue: 45, dmg: 24, text: "Deal 24 damage.",
    up: { dmg: 32, text: "Deal 32 damage." },
  },
  secondSpring: {
    name: "Second Spring", cost: 1, type: "skill", rarity: "rare", glyph: "✿",
    hue: 320, energy: 1, draw: 2, text: "Gain 1 Energy. Draw 2 cards.",
    up: { energy: 1, draw: 3, text: "Gain 1 Energy. Draw 3 cards." },
  },
};

let uid = 1;
// A card instance in a deck: { uid, id, upgraded }.
export function makeCard(id, upgraded = false) {
  return { uid: uid++, id, upgraded };
}

// Resolved view of a card instance (base def merged with its upgrade).
export function cardView(card) {
  const def = CARDS[card.id];
  const merged = card.upgraded ? { ...def, ...def.up } : { ...def };
  merged.id = card.id;
  merged.uid = card.uid;
  merged.upgraded = card.upgraded;
  merged.displayName = def.name + (card.upgraded ? "+" : "");
  return merged;
}

export function starterDeck() {
  const deck = [];
  for (let i = 0; i < 5; i++) deck.push(makeCard("thornJab"));
  for (let i = 0; i < 4; i++) deck.push(makeCard("barkShield"));
  deck.push(makeCard("emberPollen"));
  deck.push(makeCard("goldenSap"));
  return deck;
}

const REWARD_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== "starter");

// Weighted rarity roll: common 60%, uncommon 30%, rare 10% (elite/boss shift up).
export function rollRewardCards(rng, count = 3, luck = 0) {
  const picked = [];
  let guard = 0;
  while (picked.length < count && guard++ < 200) {
    const roll = rng() + luck;
    const rarity = roll < 0.6 ? "common" : roll < 0.9 ? "uncommon" : "rare";
    const pool = REWARD_POOL.filter((id) => CARDS[id].rarity === rarity && !picked.includes(id));
    if (!pool.length) continue;
    picked.push(pool[Math.floor(rng() * pool.length)]);
  }
  return picked;
}

export function cardPrice(id) {
  const rarity = CARDS[id].rarity;
  return rarity === "rare" ? 145 : rarity === "uncommon" ? 95 : 55;
}
