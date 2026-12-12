// Enemies of the blighted grove. Each has a move pattern; the intent shown
// to the player is always the move it will actually make next, so a turn is
// a planning puzzle: block the big hit, kill the buffer first, and so on.
// Move kinds: attack (value, optional hits), block, buff (gain Bloom),
// hex (apply Wilted/Exposed to the player), blight (poison the player),
// summon (boss only: call a sapling ally, capped by the room).

export const ENEMIES = {
  blightSapling: {
    name: "Blight Sapling", hp: 22, hue: 95, shape: "sapling",
    moves: [
      { kind: "attack", value: 6, label: "Slash 6" },
      { kind: "attack", value: 6, label: "Slash 6" },
      { kind: "block", value: 6, label: "Bark Up" },
    ],
  },
  sporeImp: {
    name: "Spore Imp", hp: 18, hue: 275, shape: "imp",
    moves: [
      { kind: "blight", value: 2, label: "Spore Cloud" },
      { kind: "attack", value: 5, label: "Poke 5" },
      { kind: "attack", value: 4, hits: 2, label: "Double Poke" },
    ],
  },
  thornHound: {
    name: "Thorn Hound", hp: 28, hue: 25, shape: "hound",
    moves: [
      { kind: "attack", value: 8, label: "Bite 8" },
      { kind: "attack", value: 4, hits: 2, label: "Snap Snap" },
      { kind: "buff", value: 1, label: "Growl" },
    ],
  },
  mossGolem: {
    name: "Moss Golem", hp: 38, hue: 130, shape: "golem",
    moves: [
      { kind: "block", value: 10, label: "Stone Skin" },
      { kind: "attack", value: 11, label: "Slam 11" },
      { kind: "attack", value: 7, label: "Swipe 7" },
    ],
  },
  hexMoth: {
    name: "Hex Moth", hp: 24, hue: 310, shape: "moth",
    moves: [
      { kind: "hex", value: 2, label: "Dust Hex" },
      { kind: "attack", value: 7, label: "Wing Cut 7" },
      { kind: "attack", value: 7, label: "Wing Cut 7" },
    ],
  },
  rotBoar: {
    name: "Rot Boar", hp: 32, hue: 45, shape: "boar",
    moves: [
      { kind: "buff", value: 2, label: "Rooting" },
      { kind: "attack", value: 12, label: "Charge 12" },
      { kind: "attack", value: 8, label: "Gore 8" },
    ],
  },
  // Elites: bigger, meaner, and they drop a relic.
  elderTreant: {
    name: "Elder Treant", hp: 60, hue: 100, shape: "treant", elite: true,
    moves: [
      { kind: "attack", value: 10, label: "Branch Sweep 10" },
      { kind: "block", value: 14, label: "Heartwood Guard" },
      { kind: "attack", value: 6, hits: 3, label: "Root Barrage" },
      { kind: "buff", value: 1, label: "Ancient Rage" },
    ],
  },
  gildedStag: {
    name: "Gilded Stag", hp: 52, hue: 48, shape: "stag", elite: true,
    moves: [
      { kind: "attack", value: 13, label: "Antler Gore 13" },
      { kind: "hex", value: 2, label: "Blinding Glint" },
      { kind: "attack", value: 5, hits: 3, label: "Hoofbeat" },
    ],
  },
  // The boss at the heart of the grove.
  heartrot: {
    name: "The Heartrot", hp: 88, hue: 350, shape: "heartrot", boss: true,
    moves: [
      { kind: "attack", value: 10, label: "Rot Pulse 10" },
      { kind: "summon", value: 1, label: "Call the Blight" },
      { kind: "attack", value: 6, hits: 2, label: "Twin Tendrils" },
      { kind: "blight", value: 3, label: "Miasma" },
      { kind: "buff", value: 2, label: "Deepen Roots" },
      { kind: "attack", value: 15, label: "Heart Crush 15" },
    ],
  },
};

let enemyUid = 1;
export function makeEnemy(id, floor, rng) {
  const def = ENEMIES[id];
  const scale = 1 + floor * 0.04;
  const hp = Math.round(def.hp * scale * (0.92 + rng() * 0.16));
  return {
    uid: enemyUid++, id, name: def.name, hue: def.hue, shape: def.shape,
    elite: !!def.elite, boss: !!def.boss,
    hp, maxHp: hp, block: 0,
    poison: 0, vuln: 0, weak: 0, strength: 0,
    moveIndex: Math.floor(rng() * def.moves.length),
    intent: null,
  };
}

export function nextIntent(enemy) {
  const def = ENEMIES[enemy.id];
  enemy.intent = def.moves[enemy.moveIndex % def.moves.length];
  enemy.moveIndex++;
  return enemy.intent;
}

// What the player sees above the enemy: an icon, the number that matters,
// and a plain-words label. Attack numbers already include Bloom/Wilted.
export function intentView(enemy) {
  const move = enemy.intent;
  if (!move) return { icon: "?", text: "…" };
  if (move.kind === "attack") {
    let per = move.value + enemy.strength;
    if (enemy.weak > 0) per = Math.floor(per * 0.75);
    const hits = move.hits || 1;
    return {
      icon: "⚔", danger: per * hits,
      text: hits > 1 ? `${per}×${hits}` : `${per}`,
      label: move.label,
    };
  }
  if (move.kind === "block") return { icon: "⛨", text: `${move.value}`, label: move.label };
  if (move.kind === "buff") return { icon: "▲", text: `+${move.value}`, label: move.label };
  if (move.kind === "hex") return { icon: "☾", text: "Hex", label: move.label };
  if (move.kind === "blight") return { icon: "☣", text: `${move.value}`, label: move.label };
  if (move.kind === "summon") return { icon: "✚", text: "Summon", label: move.label };
  return { icon: "?", text: move.label, label: move.label };
}

// Encounter tables by room kind and depth. Returns enemy ids.
export function encounterFor(kind, floor, rng) {
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  if (kind === "boss") return ["heartrot"];
  if (kind === "elite") return [pick(["elderTreant", "gildedStag"])];
  if (floor <= 1) return [pick(["blightSapling", "sporeImp", "thornHound"])];
  if (floor <= 3) {
    return rng() < 0.55
      ? [pick(["blightSapling", "thornHound", "hexMoth"]), pick(["sporeImp", "blightSapling"])]
      : [pick(["mossGolem", "rotBoar", "thornHound"])];
  }
  return rng() < 0.6
    ? [pick(["mossGolem", "rotBoar", "hexMoth"]), pick(["sporeImp", "thornHound", "hexMoth"])]
    : [pick(["rotBoar", "mossGolem"]), pick(["blightSapling", "sporeImp"]), pick(["hexMoth", "sporeImp"])];
}
