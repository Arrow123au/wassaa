// How often does a raid meet something of the finest ranks, and what is a full bag worth? Real raids are built, box by box, and the
// draws that are one for a whole raid are counted on their own. No fights, no walking: what lies there, not who comes home with it.
//   node tools/finds.mjs                     every map, 300 raids each (about a minute)
//   node tools/finds.mjs cape atoll --n=100  some maps, fewer raids
//   --root=<checkout>   the same measure on another version (one without js/data/finds.js counts the route of this one)
// A route: 14 boxes without a lock, 6 of them on red ground (ROUTE in js/data/finds.js). Beside it: 14 boxes none of which is red.
// Everything of rank 6 and above comes from here, and from nowhere else:
//   boxes      TOP_EVERY (js/data/finds.js), one draw for each box: js/raid/fieldstock.js
//   leaders    `rare` of BOSS (js/data/loot.js): the one leader of each of the four shores, never a patrol, a guard or a chief of the atoll
//   chiefs     RELIC_RATE (js/game/atoll.js), one draw for each person and chief: js/raid/atoll.js
//   the shore  SHORE_RATE (js/raid/shore.js), rank 7, one draw for a raid; the daybreak: DAWN_EVERY (js/data/finds.js, js/raid/dawn.js), rank 8
//   the pass   PASS_RATE, LOCKED_RATE (js/game/atoll.js): a card for the crossing. Counted apart: it is a ticket, not a treasure
//   rumours    RUMOR (js/game/dex.js) lays one 幻 behind a lock that somebody has heard of; an investigation (js/raid/dive.js) the piece it was about
// The card of the vault, which every leader has on him, is of rank 5 and a key as well: it is left out of the counts.
// Vaults, supply crates, the radio case, shipments and the ground hold nothing above rank 5.
import { pathToFileURL } from 'node:url';

const opt = (k, d) => (process.argv.find((a) => a.startsWith('--' + k + '=')) || '').split('=')[1] || d;
const root = opt('root', new URL('..', import.meta.url).pathname).replace(/\/?$/, '/'), N = Number(opt('n', 300));
const get = (p) => import(new URL(p, pathToFileURL(root)).href), maybe = (p) => get(p).catch(() => ({}));
const { DESTINATIONS } = await get('js/data/maps.js'), { Raid } = await get('js/raid/raid.js'), { GameMap } = await get('js/world/map.js');
const { def, itemWeight } = await get('js/game/itemutil.js'), { sellPrice } = await get('js/game/profile.js');
const { makeRng } = await get('js/core/util.js'), { TILE } = await get('js/config.js'), { rollSupplyDrop } = await get('js/data/loot.js');
const { prizes } = await get('js/raid/fieldstock.js'), { lockAt } = await get('js/raid/lock.js'), atoll = await get('js/game/atoll.js'), shore = await get('js/raid/shore.js'), dawn = await maybe('js/raid/dawn.js');
const finds = await maybe('js/data/finds.js'), { clearAll } = await get('js/core/events.js');
const ROUTE = finds.ROUTE || { red: 6, plain: 8 }, BOXES = ROUTE.red + ROUTE.plain;

const PASS = 'key_atoll', grade = (it) => def(it).story || def(it).id === 'key_vault' ? 0 : def(it).rarity;
const parts = (it) => it.p ? Object.values(it.p).map((id) => ({ id })) : [];
/** The ranks in a list of things, with what is fitted to the guns: [.., r5, r6, r7, r8] and the cards and splinters apart. */
function count(into, items) {
  for (const it of items) for (const x of [it, ...parts(it)]) {
    const id = def(x).id;
    if (id === PASS) into.pass++; else if (id === 'dawn_shard') into.shard++; else into[grade(x)]++;
  }
  into.n++; into.cr += bag(items);
}
const tally = () => Object.assign(Array(9).fill(0), { n: 0, pass: 0, shard: 0, cr: 0 });
const mean = (l) => l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0;
const top = (t) => (t[6] + t[7] + t[8]) / Math.max(1, t.n);
const once = (p) => p > 0 ? '1/' + (p > 0.1 ? (1 / p).toFixed(1) : Math.round(1 / p)) : '–';
const cr = (v) => Math.round(v).toLocaleString('en');

/** The dearest 30 cells and 8 kg out of a heap, sold at home, 幻 and better left out. Greedy by price for room and weight, for several shares of the two. */
export function bag(items, cells = 30, kg = 8) {
  const all = items.filter((it) => def(it).rarity < 6 && def(it).id !== 'dawn_shard').map((it) => ({ v: sellPrice({ ...it, g: undefined }), c: def(it).w * def(it).h, w: itemWeight(it) })).filter((e) => e.v > 0);
  let best = 0;
  for (const k of [0, 0.25, 0.5, 0.75, 1]) {
    let c = cells, w = kg, v = 0;
    for (const e of all.map((x) => [x.v / (k * x.c / cells + (1 - k) * x.w / kg + 1e-6), x]).sort((a, b) => b[0] - a[0])) if (e[1].c <= c && e[1].w <= w) { c -= e[1].c; w -= e[1].w; v += e[1].v; }
    best = Math.max(best, v);
  }
  return best;
}

function measure(id) {
  const map = DESTINATIONS[id], R = makeRng(77), sum = {}, at = (k) => sum[k] || (sum[k] = tally());
  const bags = [], inland = [], plain = [];
  let boxes = 0, red = 0;
  for (let i = 1; i <= N; i++) {
    clearAll();
    const r = new Raid({ mapDef: map, seed: i }), red6 = [], rest = [], close = [], far = [], near = [];
    for (const c of r.containers) {
      const its = c.grid.items.map((e) => e.it), kind = c.door ? 'vault' : (c.tier === 3 ? 'red' : 'plain') + (c.lock ? 'Lock' : '');
      count(at(kind), its);
      if (c.door || c.lock) continue;
      const deep = Math.hypot(c.x - r.start[0], c.y - r.start[1]) >= 38 * TILE;
      (c.tier === 3 ? red6 : deep ? rest : close).push(its);
      (deep ? far : near).push(its);
    }
    boxes += red6.length + rest.length + close.length; red += red6.length;
    for (const g of r.ground) count(at('ground'), g.grid.items.map((e) => e.it));
    if (r.signal) count(at('radio'), r.signal.cache.grid.items.map((e) => e.it));
    for (let k = 0; k < 5; k++) if (!r.stations) count(at('supply'), rollSupplyDrop(makeRng(i * 5 + k), map.minLevel ?? 1));
    for (const a of r.enemies) {
      count(at(a.faction === 'boss' ? (r.stations ? 'chief' : 'boss') : a.info.role === 'guard' ? 'guard' : a.faction), r.buildCorpseLoot(a).items.map((e) => e.it));
    }
    // (the same draws of boxes on every version: the lists are in the order of the map)
    const some = (l, n) => R.shuffle(l.slice()).slice(0, n).flat();
    bags.push(bag([...some(red6, ROUTE.red), ...some(rest, ROUTE.plain >> 1), ...some(close, ROUTE.plain + 1 >> 1)]));
    plain.push(bag([...some(rest, BOXES >> 1), ...some(close, BOXES + 1 >> 1)]));
    inland.push(bag([...some(far, 7), ...some(near, 6)]));
  }
  return { sum, bags, plain, inland, boxes: boxes / N, red: red / N };
}
/** The draws of the boxes alone, which cost nothing: 20,000 raids, each box as it stands on the map. Chance per box of 幻 and of 伝説級. */
function drawn(id) {
  if (!finds.topOdds) return null;
  const map = new GameMap(DESTINATIONS[id]), t = {};
  const l = map.containers.filter((c) => !c.vault).map((c) => ({ ...c, tier: map.tierAt(c.tx, c.ty), lock: lockAt(id, c.tx, c.ty) })), kind = (c) => (c.tier === 3 ? 'red' : 'plain') + (c.lock ? 'Lock' : '');
  for (const c of l) (t[kind(c)] ||= [0, 0, 0])[2] += 20000;
  for (let s = 1; s <= 20000; s++) for (const [c, r] of prizes(map, l, s)) t[kind(c)][r === 6 ? 0 : 1]++;
  return (k, six) => t[k] ? t[k][six ? 0 : 1] / t[k][2] : 0;
}

const ids = process.argv.slice(2).filter((a) => !a.startsWith('--')), all = Object.keys(DESTINATIONS).filter((id) => !ids.length || ids.includes(id));
console.log('1つのマップにつき ' + N + ' 回の出撃。道すじ＝錠のない箱 ' + BOXES + ' 個（うち赤い地区 ' + ROUTE.red + ' 個）');
for (const id of all) {
  const { sum, bags, plain, inland, boxes, red } = measure(id), by = (k) => sum[k] || tally();
  const per = (k, r) => by(k)[r] / Math.max(1, by(k).n), route = (f) => ROUTE.red * f('red') + ROUTE.plain * f('plain'), side = (f) => BOXES * f('plain');
  const set = finds.topOdds?.(id), pure = drawn(id), six = (k) => pure ? pure(k, true) : top(by(k)), five = (k) => pure ? pure(k) : per(k, 5);
  console.log('\n' + DESTINATIONS[id].name + '（' + id + '）　錠のない箱 ' + Math.round(boxes) + ' 個、うち赤い地区 ' + Math.round(red));
  console.log('  幻級以上　　赤い道すじ ' + once(1 - Math.exp(-route(six))) + '　ふつうの箱だけ ' + once(1 - Math.exp(-side(six))) + (set ? '　（設定 1/' + set.red + '・1/' + set.plain + '）' : ''));
  console.log('  伝説級の数　赤い道すじ ' + route(five).toFixed(3) + '　ふつうの箱だけ ' + side(five).toFixed(3) + '　暁のかけら ' + route((k) => per(k, 'shard')).toFixed(3) + '　カードキー ' + once(route((k) => per(k, 'pass'))));
  console.log('  1個あたり　 ' + ['red', 'redLock', 'plain', 'plainLock', 'vault', 'supply', 'radio', 'ground'].filter((k) => sum[k]).map((k) => k + ' r5 ' + per(k, 5).toFixed(4) + ' 幻〜 ' + once(top(by(k))) + ' ' + cr(per(k, 'cr')) + ' CR').join('｜'));
  console.log('  1人あたり　 ' + ['stray', 'warden', 'rival', 'guard', 'boss', 'chief'].filter((k) => sum[k]).map((k) => k + ' r5 ' + per(k, 5).toFixed(3) + ' 幻〜 ' + once(top(by(k))) + ' ' + cr(per(k, 'cr')) + ' CR').join('｜') + (id === 'atoll' ? '　頭目の秘宝 1人 ' + once(atoll.RELIC_RATE) + '、脱出できた人（4人とも倒している）で ' + once(1 - (1 - atoll.RELIC_RATE) ** 4) : ''));
  const has = (l, r) => l.reduce((n, k) => n + (r === 5 ? by(k)[5] : by(k)[6] + by(k)[7] + by(k)[8]), 0) / N;
  console.log('  マップ全体　 ' + [['箱', ['red', 'redLock', 'plain', 'plainLock']], ['倒した敵', ['stray', 'warden', 'rival', 'guard', 'boss', 'chief']], ['保管庫', ['vault']], ['信号の箱', ['radio']], ['地面', ['ground']]].filter(([, l]) => l.some((k) => sum[k])).map(([n, l]) => n + ' 幻〜 ' + has(l, 6).toFixed(3) + ' 伝説級 ' + has(l, 5).toFixed(3)).join('｜') + '（1回の出撃にある数）');
  console.log('  かばん（30マス・8 kg の売値、幻を除く）　赤い道すじ ' + cr(mean(bags)) + '　ふつうの箱だけ ' + cr(mean(plain)) + '　奥の7箱と手前の6箱 ' + cr(mean(inland)));
}
if (!ids.length) {
  const { rollRumor } = await get('js/game/dex.js'), { newProfile } = await get('js/game/profile.js'), { DIVES } = await get('js/data/dives.js'), { DIVE_EVERY } = await get('js/game/dive.js'), p = Object.assign(newProfile(), { level: 17 }), R = makeRng(5);
  let told = 0; for (let i = 0; i < 20000; i++) { p.rumor = null; told += !!rollRumor(p, R); }
  console.log('\n人ごとの約束　噂が立つ出撃 ' + once(told / 20000) + '（錠のかかった箱に幻が1つ）　調査 ' + DIVES.length + ' 件（最後の「潮の記憶」の確かな幻は、出撃 ' + DIVE_EVERY + ' 回に1度）');
  let n = 0; for (let s = 0; s < 400000; s++) n += !!shore.shoreFind(s);
  console.log('1回の出撃に1度の抽選　岸辺の秘宝 ' + once(n / 4e5) + (dawn.dawnFind ? ['port', 'atoll'].map((id) => { let k = 0; for (let s = 0; s < 200000; s++) k += !!dawn.dawnFind(s, id); return '　暁級（' + id + '） ' + once(k / 2e5); }).join('') : ''));
}
