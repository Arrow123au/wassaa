// How seldom the finest things lie about (data). The boxes (js/raid/fieldstock.js), the draws of the daybreak (js/raid/dawn.js), the
// measure (tools/finds.mjs) and the line on the departure screen (js/ui/deployui.js) all read it here.

/** What one person opens on a good raid: boxes without a lock on red ground (tier 3), and others. */
export const ROUTE = { red: 6, plain: 8 };

/**
 * A 幻 (rank 6) turns up once in so many raids: for somebody whose way leads through the red district, and for somebody who opens as many
 * boxes but keeps to ordinary ground. Every box has a draw of its own, by its tile. So it pays neither to look twice nor to start again.
 */
export const TOP_EVERY = {
  port: { red: 30, plain: 260 }, refinery: { red: 28, plain: 230 }, shipyard: { red: 25, plain: 200 }, cape: { red: 22, plain: 170 }, atoll: { red: 20, plain: 150 },
};
/** A 伝説級 (rank 5) lies in a box so many times as often as a 幻. */
export const LEGEND = 2;
/** Whoever has to open a lock for it has better odds. */
export const LOCKED = 2.5;
const TIER = [0.7, 1.25];   // ordinary ground is not all alike either: danger 1 and 2

const box = {};
for (const [map, { red, plain }] of Object.entries(TOP_EVERY)) {
  const p = 1 - (1 - 1 / plain) ** (1 / (ROUTE.red + ROUTE.plain));
  box[map] = { plain: p, red: 1 - ((1 - 1 / red) / (1 - p) ** ROUTE.plain) ** (1 / ROUTE.red) };
}
/** The chance that one box holds a 幻. 0 on a map that is not on the list (the small ones of the tests). */
export function topChance(map, tier, locked = false) {
  const b = Object.hasOwn(box, map) ? box[map] : null;
  return b ? (tier === 3 ? b.red : b.plain * TIER[tier === 2 ? 1 : 0]) * (locked ? LOCKED : 1) : 0;
}
/** The same, for the whole way: once in how many raids, as the departure screen says it. */
export function topOdds(map) {
  const b = Object.hasOwn(box, map) ? box[map] : null, every = (p) => Math.round(1 / p);
  return b && { red: every(1 - (1 - b.red) ** ROUTE.red * (1 - b.plain) ** ROUTE.plain), plain: every(1 - (1 - b.plain) ** (ROUTE.red + ROUTE.plain)) };
}

/** 暁級 (rank 8): one draw for a whole raid. On the four shores in a box of the red districts, at the atoll in the locked chest of the central pier. */
export const DAWN_EVERY = { port: 400, refinery: 400, shipyard: 400, cape: 400, atoll: 60 };
/** 暁のかけら: somebody on that route through red ground finds one in every fifth raid; each chief of the atoll has one in six. */
export const SHARD_EVERY = 5;
export const shardChance = 1 - (1 - 1 / SHARD_EVERY) ** (1 / ROUTE.red);
export const CHIEF_SHARD = 1 / 6;
