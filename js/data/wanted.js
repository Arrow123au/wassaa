// FOGLINE — goods somebody asks for by name (data): the bench, a job, a collection, the list of Minato. With 960 kinds of goods each single one would turn
// up once in thirty raids or more, so these lie more often than the rest of their kind and rarity (pools.js). How rich a find is does
// not change: the rarity is rolled first. Things that belong to one map, the story or the 幻 have rules of their own.
import { ITEMS } from './items.js';
import { RECIPES } from './hideout.js';
import { SETS } from './sets.js';
import { ALL_TASKS } from './tasks.js';
import { BROKER } from './traders.js';

/** How many times as likely a thing is that a job or the bench asks for, and a piece of a collection or what Minato pays more for. */
export const WANTED = { work: 10, set: 3 };

const weight = new Map();
const want = (id, w) => {
  const d = ITEMS[id];
  if (d && (d.type === 'valuable' || d.type === 'junk') && !d.map && !d.story && !d.issue && d.rarity < 6) weight.set(id, Math.max(w, weight.get(id) || 1));
};
for (const s of SETS) for (const id of s.items) want(id, WANTED.set);
for (const { id } of BROKER.hotPool) want(id, WANTED.set);
for (const r of RECIPES) for (const [id] of r.in) want(id, WANTED.work);
for (const t of ALL_TASKS) if (t.goal && t.goal.type === 'handover' && t.goal.item) want(t.goal.item, WANTED.work);

/** How often a thing lies among the others of its kind and rarity: 1 for most. */
export const wantedWeight = (id) => weight.get(id) || 1;
