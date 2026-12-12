// Relics: passive treasures from elites, omens and the peddler. Each one
// bends a rule of the run, so two runs with the same deck still differ.

export const RELICS = {
  goldenAcorn: {
    name: "Golden Acorn", icon: "⬣",
    text: "Start each combat with +1 Energy on turn 1.",
  },
  dewChalice: {
    name: "Dew Chalice", icon: "♱",
    text: "Heal 2 HP after every combat.",
  },
  thornCrown: {
    name: "Thorn Crown", icon: "♛",
    text: "Start each combat with 2 Thorns.",
  },
  sunDial: {
    name: "Sun Dial", icon: "☀",
    text: "Draw +1 card on turn 1 of each combat.",
  },
  amberHeart: {
    name: "Amber Heart", icon: "♥",
    text: "+10 Max HP, and heal 10 now.",
  },
  pollenPouch: {
    name: "Pollen Pouch", icon: "◈",
    text: "Gain 25% more gold from battles.",
  },
  moonstone: {
    name: "Moonstone", icon: "☾",
    text: "Your first card each combat costs 0.",
  },
  rootBoots: {
    name: "Root Boots", icon: "❧",
    text: "Start each combat with 6 Block.",
  },
};

export function rollRelic(rng, owned) {
  const pool = Object.keys(RELICS).filter((id) => !owned.includes(id));
  if (!pool.length) return null;
  return pool[Math.floor(rng() * pool.length)];
}
