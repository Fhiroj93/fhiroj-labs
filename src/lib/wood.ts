/** A made-up repository: how many commits it got in each month of its life. */
export const months = [3, 9, 14, 22, 18, 30, 41, 38, 26, 12, 6, 2, 1, 1, 3, 8, 19, 27, 35, 44, 52, 47, 33, 29, 24, 31, 40, 36, 22, 15, 9, 4, 2, 1, 2, 7, 16, 28, 37, 45] as const;

/** Directions in which a ring is measured. */
export const TURNS = 360;
const TAU = Math.PI * 2;
/** Where the wood ends and the bark begins. The whole slice has a radius of 1. */
const WOOD = 0.93;

/** Numbers that look random and are the same every time. */
export function dice(seed: number) {
  let state = seed;
  return () => (state = (state * 16807) % 2147483647) / 2147483647;
}

/** The outer edge of every ring in every direction. The first edge is the middle of the tree. */
export function growWood(commits: readonly number[]): Float32Array[] {
  const random = dice(20261);
  const most = Math.max(...commits);
  const widths = commits.map((count) => 0.3 + (1.7 * count) / most);
  const whole = widths.reduce((sum, width) => sum + width, 0);
  // Every ring takes over the bumps of the one before and adds a few of its own, like a real tree.
  const bumps = new Float32Array(TURNS);
  const edges = [new Float32Array(TURNS)];
  let grown = 0;
  for (const width of widths) {
    grown += width / whole;
    const waves = Array.from({ length: 4 }, () => ({ often: 4 + Math.floor(random() * 11), at: random() * TAU, deep: (random() - 0.5) * 0.009 }));
    const edge = new Float32Array(TURNS);
    for (let turn = 0; turn < TURNS; turn++) {
      const angle = (turn / TURNS) * TAU;
      bumps[turn] = bumps[turn] * 0.9 + waves.reduce((sum, { often, at, deep }) => sum + deep * Math.cos(often * angle + at), 0);
      // The middle of a tree is hardly ever in the middle.
      const shape = 0.075 * Math.cos(angle - 0.7) + 0.03 * Math.cos(2 * angle + 1) + 0.016 * Math.cos(3 * angle + 4);
      edge[turn] = grown * WOOD * (0.94 + shape * grown + bumps[turn] * grown);
    }
    edges.push(edge);
  }
  return edges;
}

/** Which ring lies at this place, counted from the inside. -1 is outside of the wood. */
export function ringAt(edges: readonly Float32Array[], angle: number, radius: number): number {
  const turn = ((Math.round((angle / TAU) * TURNS) % TURNS) + TURNS) % TURNS;
  return edges.findIndex((edge, i) => i > 0 && radius <= edge[turn]) - 1;
}

/** What a ring tells. */
export function readRing(ring: number, commits: readonly number[] = months): string {
  const count = commits[ring];
  const said = `${count} ${count === 1 ? "commit" : "commits"}.`;
  if (count >= 35) return `${said} A wide ring is a busy time.`;
  if (count >= 10) return `${said} Steady work.`;
  if (count >= 3) return `${said} A thin ring, not much happened.`;
  return `${said} Hardly a ring at all. A quiet time.`;
}
