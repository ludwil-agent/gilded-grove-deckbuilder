// The run map: 8 floors of branching rooms that end at the Heartrot.
// Floor 0 is the grove's edge (pick any of 3 paths), the boss waits alone
// on floor 7, and a campfire on floor 6 lets you breathe before it.
// Room kinds: battle, elite (relic), rest, shop, event, boss.

export const ROOM_INFO = {
  battle: { icon: "⚔", label: "Battle", blurb: "Blighted creatures. Win gold and a card." },
  elite: { icon: "♛", label: "Elite", blurb: "A mighty foe. Win a relic." },
  rest: { icon: "♨", label: "Campfire", blurb: "Heal, or upgrade a card." },
  shop: { icon: "◈", label: "Peddler", blurb: "Spend gold on cards and pruning." },
  event: { icon: "?", label: "Omen", blurb: "Something strange in the trees." },
  boss: { icon: "♥", label: "The Heartrot", blurb: "End the blight. End the run." },
};

const FLOOR_PLANS = [
  ["battle", "battle", "battle"],
  ["battle", "event", "battle"],
  ["battle", "shop", "elite"],
  ["event", "battle", "rest"],
  ["elite", "battle", "battle"],
  ["battle", "event", "shop"],
  ["rest", "rest", "rest"],
  ["boss"],
];

let nodeUid = 1;
export function buildMap(rng) {
  const floors = FLOOR_PLANS.map((plan, floor) => {
    // Shuffle the middle floors a little so runs differ, keeping the shape.
    const kinds = [...plan];
    if (floor > 0 && floor < 6) {
      for (let i = kinds.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [kinds[i], kinds[j]] = [kinds[j], kinds[i]];
      }
    }
    return kinds.map((kind, col) => ({
      uid: nodeUid++, floor, col, kind,
      cols: kinds.length, links: [], done: false, current: false,
    }));
  });
  // Link each room to the nearest one or two rooms on the next floor.
  for (let f = 0; f < floors.length - 1; f++) {
    for (const node of floors[f]) {
      const next = floors[f + 1];
      const x = node.cols === 1 ? 0.5 : node.col / (node.cols - 1);
      const sorted = [...next].sort((a, b) => {
        const ax = a.cols === 1 ? 0.5 : a.col / (a.cols - 1);
        const bx = b.cols === 1 ? 0.5 : b.col / (b.cols - 1);
        return Math.abs(ax - x) - Math.abs(bx - x);
      });
      node.links = [sorted[0].uid];
      if (sorted[1] && rng() < 0.55) node.links.push(sorted[1].uid);
    }
    // No orphan rooms: every next-floor room needs at least one path in.
    for (const target of floors[f + 1]) {
      const hasIn = floors[f].some((n) => n.links.includes(target.uid));
      if (!hasIn) {
        const donor = floors[f][Math.floor(rng() * floors[f].length)];
        donor.links.push(target.uid);
      }
    }
  }
  return floors;
}

export function findNode(floors, uid) {
  for (const row of floors) for (const node of row) if (node.uid === uid) return node;
  return null;
}

// Rooms the player may enter next: floor 0 at the start, then the links
// of the room just cleared.
export function availableNodes(floors, currentUid) {
  if (currentUid == null) return floors[0].map((n) => n.uid);
  const current = findNode(floors, currentUid);
  return current ? [...current.links] : [];
}
