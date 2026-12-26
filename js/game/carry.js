// Batch transfer at the base. Only loose items move. The worn slots and safe pouch
// are deliberately outside both the sources and destinations of this operation.
import { def } from './itemutil.js';
import { allowedIn, findSpace, place, stacksWith } from './inventory.js';

export function carryGrids(p) {
  const inv = p?.loadout;
  return [inv?.rig?.g, inv?.pockets, inv?.backpack?.g].filter(g => g && Array.isArray(g.items));
}

/**
 * Try the chosen objects in order. Show exactly which entries would move and which would stay.
 * Pass that preview as the final argument to approve it. Re-plan against the live inventory:
 * switching saves, changing bags or losing space between the two calls must not move a different set.
 */
export function carrySelection(p, fromStash, selected, approval = null) {
  const moves = new Map(), left = new Map(), touched = new Set();
  const result = { p, fromStash, moves, left, touched, saved: false };
  if (!p?.stash || !p.loadout || p.inRaid) return result;
  const carried = carryGrids(p), from = fromStash ? [p.stash] : carried, to = fromStash ? carried : [p.stash];
  if (new Set([...from, ...to]).size !== from.length + to.length || carried.includes(p.loadout.pouch)) return result;
  const source = new Map();
  for (const g of from) for (const { it } of g.items) {
    if (source.has(it)) return result;
    source.set(it, g);
  }
  if (to.some(g => g.items.some(e => source.has(e.it)))) return result;

  // New entries need their planned footprint. Existing stacks only need their proposed count.
  const counts = new Map(), originals = new Map(), shadow = new Map(to.map(g => [g, { ...g, items: g.items.slice() }]));
  const count = it => counts.get(it) ?? it.n ?? 1;
  for (const it of new Set(selected)) {
    if (!source.has(it) || def(it).missing) { left.set(it, '確認'); continue; }
    const targets = to.filter(g => allowedIn(g, it));
    const add = [], cap = def(it).stack;
    let n = it.n || 1;
    if (cap) {
      outer: for (const g of targets) for (const { it: dst } of shadow.get(g).items) {
        if (!stacksWith(it, dst)) continue;
        const amount = Math.min(n, cap - count(dst));
        if (amount <= 0) continue;
        add.push({ g, dst, pile: originals.get(dst) || dst, before: count(dst), amount });
        n -= amount;
        if (!n) break outer;
      }
    }
    // A partial stack stays intact if no cell is available for the rest.
    let next = null;
    if (n) {
      for (const g of targets) {
        const space = findSpace(shadow.get(g), it);
        if (!space) continue;
        next = { g, ...space };
        const twin = { ...it };
        originals.set(twin, it);
        if (cap) counts.set(twin, n);
        place(shadow.get(g), twin, space.x, space.y, space.r);
        break;
      }
      if (!next) { left.set(it, it.g?.items.length ? '中身あり' : !targets.length ? '対象外' : '空きなし'); continue; }
    }
    for (const { g, dst, amount } of add) { counts.set(dst, count(dst) + amount); touched.add(g); }
    const src = source.get(it);
    moves.set(it, { src, id: it.id, n: it.n || 1, next, add });
    if (next) touched.add(next.g);
    touched.add(src);
  }
  if (!approval || !moves.size || approval.p !== p || approval.fromStash !== fromStash || approval.moves.size !== moves.size) return result;
  for (const [it, { src, n, next, add }] of moves) {
    const last = approval.moves.get(it);
    if (last?.src !== src || last.id !== it.id || last.n !== n || last.next?.g !== next?.g ||
        last.next?.x !== next?.x || last.next?.y !== next?.y || last.next?.r !== next?.r ||
        last.add.length !== add.length || add.some(({ g, pile, before, amount }, i) => {
          const m = last.add[i];
          return g !== m.g || pile !== m.pile || before !== m.before || amount !== m.amount;
        })) return result;
  }
  for (const g of from) if (touched.has(g)) g.items = g.items.filter(e => !moves.has(e.it));
  for (const [it, { next }] of moves) if (next) place(next.g, it, next.x, next.y, next.r);
  for (const [it, n] of counts) (originals.get(it) || it).n = n;
  result.saved = true;
  return result;
}
