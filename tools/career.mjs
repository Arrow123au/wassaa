// Careers: the player of tools/autoplay.mjs raids again and again with the real economy. He buys, sells, repairs, pays the clinic and
// the insurance and gains levels; jobs are not counted. Wealth = credits + what everything he owns would sell for.
//   node tools/career.mjs --n=12 --raids=30              12 beginners, 30 raids each; the map follows level and money
//   node tools/career.mjs --map=cape --level=10 --credits=150000 --hold --n=16 --raids=12     one map at one level
//   --skills=20 or --skills=heal:30,load:15  what they have learned before (default: nothing; it grows by itself)   --still  it stays as it is
//   --noins no insurance   --free only the free kit and what was found   --zero starts with nothing   --seed=1   --log
import * as care from '../js/game/care.js';
import { autoPlace, removeItem } from '../js/game/inventory.js';
import { def, itemValue, wear } from '../js/game/itemutil.js';
import * as prof from '../js/game/profile.js';
import { XP } from '../js/config.js';
import { ammoFor } from '../js/data/loot.js';
import { play, train } from './autoplay.mjs';

const opt = (k, d) => (process.argv.find((a) => a.startsWith('--' + k + '=')) || '').split('=')[1] || d, flag = (k) => process.argv.includes('--' + k);
const mean = (x) => x.length ? x.reduce((a, b) => a + b, 0) / x.length : 0, se = (x) => { const m = mean(x); return x.length > 1 ? Math.sqrt(x.reduce((a, b) => a + (b - m) ** 2, 0) / (x.length - 1) / x.length) : 0; };
const med = (x) => x.slice().sort((a, b) => a - b)[x.length >> 1];
const SL = ['primary', 'secondary', 'armor', 'helmet', 'aux', 'rig', 'backpack'];
const wealth = (p) => p.credits + prof.ownedItems(p).reduce((s, it) => s + prof.sellPrice({ ...it, g: undefined }, p), 0);
const buyFor = (p, id, lim) => { const o = prof.offersFor(p).find((x) => x.id === id && !x.locked); if (!o || o.price > lim || !prof.buy(p, o).ok) return null; return o; };
const inStash = (p, f) => p.stash.items.map((e) => e.it).filter(f);
const cond = (it) => { const [n, , m] = wear(it); return m ? n / m : 1; };
const CS = { rifle: 3, smg: 2, shotgun: 1.6, dmr: 2.3, lmg: 2.4, sniper: 1.2, pistol: 0.2 };
const gunScore = (it) => { const d = def(it), a = ammoFor(d.caliber); return a && cond(it) > 0.4 ? CS[d.wclass] + 0.25 * d.rarity : -1; };

function home(p) {      // unload, sell, keep spares
  care.collectReturns(p);
  const L = p.loadout;
  for (const g of [L.pockets, L.pouch, L.rig?.g, L.backpack?.g].filter(Boolean)) for (const e of g.items.slice()) { removeItem(g, e.it); if (!autoPlace(p.stash, e.it)) { p.credits += prof.sellPrice(e.it, p); } }
  for (const it of inStash(p, (x) => x.g && x.g.items.length)) for (const e of it.g.items.slice()) { removeItem(it.g, e.it); if (!autoPlace(p.stash, e.it)) p.credits += prof.sellPrice(e.it, p); }
  const keep = new Set(), top = (f, score, n) => inStash(p, f).filter((x) => score(x) > 0).sort((a, b) => score(b) - score(a)).slice(0, n).forEach((x) => keep.add(x));
  const T = (t) => (x) => def(x).type === t;
  top(T('weapon'), (x) => gunScore(x) > 1 ? gunScore(x) : 0, 2); top(T('armor'), (x) => cond(x) > 0.45 ? def(x).tier : 0, 2); top(T('helmet'), (x) => cond(x) > 0.45 ? def(x).tier : 0, 2);
  top(T('rig'), (x) => def(x).value, 1); top(T('backpack'), (x) => def(x).value, 1);
  top((x) => def(x).use?.heal >= 30, () => 1, 3); top((x) => def(x).use?.bl === 2, () => 1, 3); top((x) => def(x).use?.surg || def(x).use?.surgery, () => 1, 1); top(T('throw'), (x) => ['frag', 'smoke'].includes(def(x).kind) ? 1 : 0, 3);
  const cal = new Set([L.primary, ...keep].filter((x) => x && def(x).type === 'weapon').map((x) => def(x).caliber)); for (const x of inStash(p, T('ammo'))) if (cal.has(def(x).caliber)) keep.add(x);
  for (const it of inStash(p, (x) => !keep.has(x))) if (it.issued && def(it).type === 'weapon' && !prof.hasAnyWeapon({ ...p, stash: { items: [] } })) continue; else prof.sell(p, it, p.stash);
}
function wear1(p, slot, it) { const L = p.loadout, old = L[slot]; removeItem(p.stash, it); L[slot] = it; prof.fixBagKind(slot, it); if (old && !autoPlace(p.stash, old)) prof.sell(p, old, null); }
function kit(p) {        // what a sensible player takes: the best he owns that suits him, else what a third of his money buys
  const L = p.loadout, lv = p.level, c0 = p.credits; let spent = 0; const free = flag('free'), rich = c0;
  const best = (slot, type, score) => { const c = inStash(p, (x) => def(x).type === type).map((x) => [score(x), x]).filter((x) => x[0] > 0).sort((a, b) => b[0] - a[0])[0]; if (c && (!L[slot] || c[0] > score(L[slot]))) wear1(p, slot, c[1]); };
  const get = (slot, ids, share) => { if (free) return; for (const id of ids) { const o = buyFor(p, id, c0 * share); if (o) { spent += o.price; const it = inStash(p, (x) => x.id === id)[0]; if (it) wear1(p, slot, it); return; } } };
  best('primary', 'weapon', (x) => gunScore(x) > 1 ? gunScore(x) : 0);
  if (L.primary && gunScore(L.primary) < 0) { prof.sell(p, L.primary, 'primary'); }
  if (!L.primary) get('primary', lv >= 5 ? ['ar_kestrel', 'smg_wasp', 'sg_mule'] : lv >= 3 ? (rich > 70000 ? ['ar_kestrel', 'smg_wasp', 'sg_mule'] : ['smg_wasp', 'sg_mule']) : ['sg_mule'], 0.3);
  if (!L.primary && !L.secondary) { best('secondary', 'weapon', () => 1); if (!L.secondary && !prof.claimFreeKit(p).ok) get('secondary', ['pistol_hound'], 1); }
  best('armor', 'armor', (x) => cond(x) > 0.45 ? def(x).tier + cond(x) * 0.5 : 0); if (L.armor && cond(L.armor) < 0.45 && !care.repairOffer(L.armor, p)) prof.sell(p, L.armor, 'armor');
  if (!L.armor) get('armor', rich > 160000 ? ['vest_heavy', 'vest_plate', 'vest_soft'] : ['vest_plate', 'vest_soft'], 0.2);
  best('helmet', 'helmet', (x) => cond(x) > 0.45 ? def(x).tier + cond(x) * 0.5 : 0); if (!L.helmet) get('helmet', rich > 200000 ? ['helm_heavy', 'helm_combat', 'helm_cap'] : ['helm_combat', 'helm_cap'], 0.1);
  best('backpack', 'backpack', (x) => def(x).value); if (!L.backpack) get('backpack', ['bp_hiker', 'bp_day', 'bp_sling'], 0.08);
  best('rig', 'rig', (x) => def(x).value); if (!L.rig) get('rig', ['rig_chest'], 0.1);
  for (const s of ['primary', 'armor', 'helmet']) { const o = L[s] && care.repairOffer(L[s], p); if (o && cond(L[s]) < 0.75 && o.cr < c0 * 0.1) care.repair(p, L[s]); }
  if (!free) prof.quickResupply(p); else { for (const x of inStash(p, (y) => def(y).type === 'ammo' || def(y).type === 'med')) { const g = L.pockets; removeItem(p.stash, x); if (!autoPlace(L.backpack?.g || g, x) && !autoPlace(g, x)) autoPlace(p.stash, x); } }
  const bags = [L.rig?.g, L.backpack?.g].filter(Boolean);
  for (const x of inStash(p, (y) => def(y).type === 'throw' || def(y).use?.surg || def(y).use?.surgery).slice(0, 2)) { removeItem(p.stash, x); if (!bags.some((g) => autoPlace(g, x))) autoPlace(p.stash, x); }
}
const N = Number(opt('n', 12)), R = Number(opt('raids', 30)), L0 = Number(opt('level', 1)), S0 = Number(opt('seed', 1)), MAP = opt('map', 'auto'), rows = [], paths = [];
const auto = (p) => p.level >= 10 && p.credits > 150000 ? 'shipyard' : p.level >= 6 && p.credits > 70000 ? 'refinery' : 'port';
for (let c = 0; c < N; c++) {
  const p = prof.newProfile(); p.flags.shop = 100 + c + S0; p.flags.ins = !flag('noins');
  if (L0 > 1) { p.xp = XP.levels[L0 - 1]; p.level = L0; p.flags.tutorial = false; p.stats.raids = 20; }
  if (opt('credits')) { p.credits = Number(opt('credits')); }
  train(p, opt('skills')); const learned = JSON.stringify(p.skills);
  if (flag('zero')) { p.credits = 0; p.stash.items = []; p.loadout = prof.emptyLoadout(); }
  const way = [];
  for (let r = 0; r < R; r++) {
    if (flag('still')) p.skills = JSON.parse(learned);
    if (flag('hold')) { p.level = L0; p.xp = XP.levels[L0 - 1]; }
    home(p); const w0 = r ? rows.at(-1).w : wealth(p); if (r) { rows.at(-1).dw = wealth(p) - rows.at(-1).w0; }
    const w = wealth(p);
    const o = care.clinicOffer(p); let cl = 0; if (o) { if (o.free) care.treat(p, true); else if (o.cr < p.credits * 0.4) { care.treat(p); cl = o.cr; } }
    const c1 = p.credits; kit(p); const bought = c1 - p.credits;
    const map = MAP === 'auto' ? auto(p) : MAP, seed = (S0 + c * 101 + r * 13) >>> 0, kv = SL.reduce((s, k) => s + (p.loadout[k] ? itemValue({ ...p.loadout[k], g: undefined }) : 0), 0), g = p.loadout.primary || p.loadout.secondary;
    const row = { c, r, map, lv: p.level, w0: w, w, cl, bought, kv: Math.round(kv), gun: g?.id, ar: p.loadout.armor?.id, cr: p.credits };
    // the first raid is in thin fog and the enemies are slower at first, as in the game (nextRaid in js/game/intel.js, main.js)
    const q = play(p, map, seed, { career: true, near: L0 === 1 && r < 2, fog: L0 === 1 && r === 0 ? 'light' : undefined, skill: L0 === 1 ? (r < 2 ? 0.8 : r < 5 ? 0.95 : 0) : 0, K: { tier3: 0.6 + Math.min(0.4, p.level * 0.04), cap: !p.loadout.primary ? 2 : p.level < 5 ? 3.2 : p.level < 9 ? 4 : 5 } });
    prof.applyRaidResult(p, q.result); if (r === 0) p.flags.tutorial = false;
    p.body && (p.body.at = Date.now());
    row.state = q.result.state; row.t = q.t; row.loot = q.result.lootValue || 0; rows.push(row); way.push(row);
    if (flag('log')) console.log(JSON.stringify(row));
  }
  home(p); rows.at(-1).dw = wealth(p) - rows.at(-1).w0;
  paths.push([way[0].w0, ...way.map((x) => x.w0 + x.dw)]);
}
const line = (k, rs) => { const al = rs.filter((r) => r.state === 'extracted'), s = al.length / rs.length, d = rs.map((r) => r.dw); console.log(`${k.padEnd(18)} n=${String(rs.length).padEnd(4)} surv ${(100 * s).toFixed(0)}% ±${(100 * Math.sqrt(s * (1 - s) / rs.length)).toFixed(0)} | per raid ${mean(d).toFixed(0)} ±${se(d).toFixed(0)} (alive ${mean(al.map((r) => r.dw)).toFixed(0)}, lost ${mean(rs.filter((r) => r.state !== 'extracted').map((r) => r.dw)).toFixed(0)}) | gear ${mean(rs.map((r) => r.kv)).toFixed(0)} bought ${mean(rs.map((r) => r.bought)).toFixed(0)} clinic ${mean(rs.map((r) => r.cl)).toFixed(0)} | t alive ${al.length ? med(al.map((r) => r.t)).toFixed(0) : '-'} dead ${rs.length > al.length ? med(rs.filter((r) => r.state !== 'extracted').map((r) => r.t)).toFixed(0) : '-'}`); };
line('all', rows); for (const m of ['port', 'refinery', 'shipyard', 'cape']) { const q = rows.filter((r) => r.map === m); if (q.length && q.length < rows.length) line(m, q); }
if (!flag('hold')) { line('raid 1-2', rows.filter((r) => r.r < 2)); for (const [a, b] of [[1, 2], [3, 5], [6, 8], [9, 11], [12, 20]]) { const q = rows.filter((r) => r.lv >= a && r.lv <= b); if (q.length) line('level ' + a + '-' + b, q); } }
console.log('wealth median after raid 0/2/5/10/15/20/30: ' + [0, 2, 5, 10, 15, 20, 30].filter((k) => k <= R).map((k) => Math.round(med(paths.map((x) => x[k])) / 1000) + 'k').join(' ') + ' | min ' + Math.round(Math.min(...paths.map((x) => x.at(-1))) / 1000) + 'k max ' + Math.round(Math.max(...paths.map((x) => x.at(-1))) / 1000) + 'k');
