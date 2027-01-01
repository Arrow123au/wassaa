// Which gun is strong? One answer out of the real rules of a fight (core): how long a gun needs, with its parts, its wear and the
// round that is in it, to bring somebody down – near, in the middle and far off, bare and behind light and heavy plates. Out of
// these nine times come the grade (S A B C D and 1-100), the best distance, how it fares against plates, one sentence and the
// warnings. No DOM and no dice: every shot carries the whole spread of what it can do (zones, plates, misses), so that the same
// gun always gets the same answer in under a millisecond. tools/gunduel.mjs fires the guns for real and compares.
//   gunScore(x, ammo)   x: instance, definition or id; ammo: id of another round than the one in it
//   usualRound(x)       the round it is judged with: what is in the magazine, else the plain one of the caliber
//   piercing(ammo)      the class of plates a round still gets through more often than not (0-6)
import { COMBAT, PLAYER } from '../config.js';
import { def, WEAR_MAX } from './itemutil.js';
import { gunDef, jamChance } from './gun.js';
import { falloffMul, reachMul } from '../raid/combat.js';
import { TRAITS } from '../data/traits.js';
import { CALIBERS } from '../data/gunsys.js';

/** The three distances (px): across a room, across a yard, at the edge of the fog. walk: how much the shooter moves meanwhile (share of a walk). */
export const DISTANCES = [
  { id: 'near', name: '近距離', px: 120, walk: 0.8, w: 0.36 },
  { id: 'mid', name: '中距離', px: 280, walk: 0.4, w: 0.38 },
  { id: 'far', name: '遠距離', px: 480, walk: 0, w: 0.26 },
];
/** Who stands there: nothing on, class 3 (2-4), class 5 (5-6). dur: what an ordinary piece of the class holds; w: how often one meets it. */
export const PLATES = [
  { id: 'bare', tier: 0, vest: 0, helm: 0, w: 0.34 },
  { id: 'light', tier: 3, vest: 65, helm: 41, w: 0.4 },
  { id: 'heavy', tier: 5, vest: 92, helm: 70, w: 0.26 },
];
/** The fight that is asked about, the same in tools/gunduel.mjs. hp: of the enemy · foes: so many, one after another, with one magazine to begin with ·
 *  r: his radius (px) · wobble: of the hand (degrees) · dodge: how fast he moves aside (px/s), which a slow round does not catch · turn: s until he thinks better of it · cap: s, then it counts as not won */
export const FIGHT = { hp: 100, foes: 3, r: PLAYER.radius, wobble: 1, dodge: 35, turn: 0.33, cap: 12, draw: 0.5 };
/** s between two shots of a gun that wants a pull of the trigger each (js/raid/player.js). */
const PULL = 0.11, BURST = 0.26;
const BINS = 50, STEP = FIGHT.hp / BINS, DEG = Math.PI / 180;

// ------------------------------------------------------------------ one fight
/** ∫ of the normal distribution: z Φ(z) + φ(z). Good to four places, which is more than anybody aims. */
function psi(z) {
  const a = Math.abs(z), t = 1 / (1 + 0.2316419 * a), pdf = 0.3989423 * Math.exp(-a * a / 2);
  const up = pdf * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z * (z > 0 ? 1 - up : up) + pdf;
}
/** Chance to meet ±h when a shot lands anywhere in ±s/2 (degrees) around an aim that trembles by sd. */
function meets(h, s, sd) {
  const q = Math.max(0.02, s), a = (h + q / 2) / sd, b = (h - q / 2) / sd;
  return Math.max(0, Math.min(1, sd / q * (psi(a) - psi(b) - psi(-b) + psi(-a))));
}
const through = (pen, tier, left) => Math.max(0.03, Math.min(0.97, 0.5 + (pen - tier * 10) * 0.05 + (1 - left) * 0.25));   // as Actor.pierce

const kern = new Float64Array(BINS + 1), part = new Float64Array(BINS + 1), spare = new Float64Array(BINS + 1), life = new Float64Array(BINS + 1);
/** Which steps of a kernel are not empty (a handful of 51: nobody multiplies the others). They come to lie in `filled`. → how many */
const filled = new Int32Array(BINS + 1);
function gather(k) { let n = 0; for (let i = 0; i <= BINS; i++) if (k[i]) filled[n++] = i; return n; }
/** Put the chance p of so much damage into a kernel, split between the two steps it lies between. */
function put(k, dmg, p) {
  const x = Math.min(BINS, dmg / STEP), i = Math.floor(x), f = x - i;
  k[i] += p * (1 - f);
  if (f > 0) k[i + 1] += p * f;
}
/** What one ball does to somebody behind plates, given that it meets him with chance p. */
function ball(k, p, dmg, pen, plate, vest, helm) {
  k.fill(0);
  k[0] = 1 - p;
  const Z = COMBAT.zones, M = COMBAT.mul;
  for (const [share, mul, left] of [[Z.head, M.head, helm], [Z.torso, M.torso, vest]]) {
    const in_ = plate.tier && left > 0 ? through(pen, plate.tier, left) : 1;
    put(k, dmg * mul * (plate.tier && left > 0 ? COMBAT.penDmgMul : 1), p * share * in_);
    if (in_ < 1) put(k, dmg * mul * COMBAT.bluntMul, p * share * (1 - in_));
  }
  put(k, dmg * M.limbs, p * Z.limbs);
}

/**
 * The time a gun needs for somebody at this distance behind these plates: { t (s, on average for one of FIGHT.foes, his share of the reloads
 * included), first (s, the first of them), shots }. g: the gun with its parts; a: the round; jam: chance of a stoppage per shot.
 */
export function fight(g, a, D, plate, jam = 0) {
  const tr = g.tr, T = TRAITS, n = a.pellets || 1, m = D.px / 32, auto = !!g.auto, mag = Math.max(1, g.mag || 1);
  if (D.px >= g.range) return { t: FIGHT.cap, first: FIGHT.cap, shots: 99 };
  const slug = g.wclass === 'shotgun' && n === 1, speed = g.speed * (1 + (a.spd || 0) / 100);
  let dmg = a.dmg * (g.dmgMul || 1) * (a.falloff ? falloffMul(a.falloff, D.px, g.range / COMBAT.reach.shot) : slug ? 1 : reachMul(g.range, D.px));
  if (tr === 'near' && m <= T.near.m) dmg *= T.near.k;
  if (tr === 'far' && m >= T.far.m) dmg *= T.far.k;
  if (tr === 'last') dmg *= 1 + (T.last.k - 1) * T.last.part;                       // over a whole magazine
  const acc = 1 + (a.acc || 0) / 100, kick = (g.bloom || 1) * (1 + (a.rec || 0) / 100) * (tr === 'rest' && !D.walk ? T.rest.k : 1);
  const walk = (g.moveSpread || 4) * (tr === 'stride' ? T.stride.k : 1) * D.walk, half = Math.asin(Math.min(1, FIGHT.r / D.px)) / DEG;
  const fly = D.px / speed, sd = Math.hypot(FIGHT.wobble, FIGHT.dodge / speed / Math.sqrt(1 + fly / FIGHT.turn) / DEG), armorDmg = (a.armorDmg ?? 0.4) * (tr === 'shred' ? T.shred.k : 1);
  const clear = tr === 'sure' || tr === 'dawn' ? 0 : jam * PLAYER.clearJam * Math.max(0.8, Math.min(1.6, g.reload / 2));
  const load = g.reload * (tr === 'topup' ? 0.75 : 1) + (tr === 'shell' ? T.shell.open * 0.5 : 0), frees = tr === 'thrift' ? T.thrift.every / (T.thrift.every - 1) : 1;
  const between = 60 / (g.rpm || 300);
  life.fill(0); life[BINS] = 1;
  let alive = 1, t = 0, first = 0, shots = 0, bloom = 0, vest = 1, helm = 1, wounds = 0;
  for (let i = 0; i < 400; i++) {
    shots += alive;
    const q = tr === 'first' && i === 0 ? T.first.k : tr === 'snap' && i === 0 && D.id === 'near' ? 1 - (1 - T.snap.spread) * FIGHT.draw : 1, run = tr === 'groove' && i >= T.groove.from;
    const stand = g.spread * (run ? T.groove.k : 1) * q, s = stand * (slug ? 0.55 : 1) + walk * q + bloom;
    // ---- what this shot does
    let p;
    if (n > 1) {                       // a handful: a cone of its own, and half a turn of what the gun adds
      const w1 = stand * 1.4, w2 = s / acc * 0.5;
      p = meets(half, Math.max(w1, w2), Math.hypot(sd, Math.min(w1, w2) * 0.289));
    } else p = meets(half, s / acc, sd);
    ball(n > 1 ? part : kern, p, dmg, a.pen ?? 10, plate, vest, helm);
    if (n > 1) {
      kern.fill(0); kern[0] = 1;
      const few = gather(part);
      for (let c = 0; c < n; c++) {
        spare.fill(0);
        for (let x = 0; x <= BINS; x++) if (kern[x]) for (let j = 0; j < few; j++) spare[Math.min(BINS, x + filled[j])] += kern[x] * part[filled[j]];
        kern.set(spare);
      }
    }
    alive = 0;
    const many = gather(kern);
    for (let b = 1; b <= BINS; b++) {  // from the lowest up: what is above has not been touched yet
      let v = 0;
      for (let j = 0; j < many && b + filled[j] <= BINS; j++) v += kern[filled[j]] * life[b + filled[j]];
      life[b] = v; alive += v;
    }
    if (plate.tier) {                  // the plates get worse, on average
      const wear = (share, left, dur) => (left > 0 ? Math.max(0, left - n * p * share * dmg * armorDmg * (1 - 0.5 * through(a.pen ?? 10, plate.tier, left)) / dur) : 0);
      vest = wear(COMBAT.zones.torso, vest, plate.vest); helm = wear(COMBAT.zones.head, helm, plate.helm);
    }
    // ---- until the next one
    let gap = between / (tr === 'spin' ? 1 + Math.min(T.spin.max, T.spin.step * i) : 1);
    if (!auto && !(g.burst && (i + 1) % g.burst)) gap = Math.max(between, g.burst ? BURST : between / 2 + PULL);
    gap += clear;
    // he bleeds meanwhile
    const open = plate.tier && vest > 0 ? through(a.pen ?? 10, plate.tier, vest) : 1;
    wounds = Math.min(COMBAT.bleedMax, wounds + n * p * (COMBAT.zones.torso * open + COMBAT.zones.limbs) * (COMBAT.bleedChance + ((a.frag || 0) + (tr === 'gash' ? T.gash.frag : 0)) / 100));
    for (let f = wounds * COMBAT.bleedDps * gap / STEP; f > 0.01; f -= 1) { const q1 = Math.min(1, f); for (let b = 1; b <= BINS; b++) life[b] += q1 * ((b < BINS ? life[b + 1] : 0) - life[b]); }
    t += alive * gap;
    first += alive * (gap + ((i + 1) % mag ? 0 : load));
    if (alive < 0.004 || t > FIGHT.cap) break;
    bloom = Math.min(g.bloomMax || 8, bloom + kick * (run ? T.groove.bloom : 1));
    const fast = Math.min(COMBAT.gap[0], between) + COMBAT.gap[1];      // as Actor.tick: slowly while it fires, at full speed in a pause
    bloom = Math.max(0, bloom - (g.bloomRecover || 10) * (COMBAT.settle * Math.min(gap, fast) + Math.max(0, gap - fast)));
  }
  const x = FIGHT.foes * shots / (mag * frees), loads = x < 1 ? x * x / 2 : x - 0.5;       // reloads in the whole fight, on average
  return { t: Math.min(FIGHT.cap, t + fly + load * loads / FIGHT.foes), first: Math.min(FIGHT.cap, first + fly), shots };
}

// ------------------------------------------------------------------ the answer
/** What is in the magazine, else the plain round of the caliber. */
export function usualRound(x) {
  const ld = x && !x.type && x.ld, d = x && x.type ? x : def(x);
  return ld && ld.n > 0 && ld.a && def(ld.a).type === 'ammo' ? ld.a : (CALIBERS[d.caliber] || CALIBERS['9mm']).fmj;
}
/** The best class of plates this round gets through at least every other time, 0: none. */
export const piercing = (a) => Math.max(0, Math.min(6, Math.floor((a.pen ?? 0) / 10)));
/** The nine times of a gun: [distance][plates] → { t, first, shots }. */
export function times(x, ammo) {
  const it = x && x.type ? { id: x.id } : typeof x === 'string' ? { id: x } : x, g = gunDef(it), a = def(ammo || usualRound(it)), jam = jamChance(it, a);
  const draw = (g.equip || 0.6) * (g.tr === 'snap' ? TRAITS.snap.k : 1) * FIGHT.draw;
  return DISTANCES.map((D) => PLATES.map((P) => { const r = fight(g, a, D, P, jam); if (D.id === 'near') { r.t += draw; r.first += draw; } return r; }));
}

/** The nine times in one number per distance: fights won per second, the kinds of plates as often as one meets them. REACT: s that no gun takes off. */
const REACT = 0.6;
export const pace = (row) => row.reduce((s, r, j) => s + PLATES[j].w / (r.t + REACT), 0);
/**
 * How the paces of the guns in the catalogue lie, bare and with the plain round (node tools/gunduel.mjs --knots prints the lines): the
 * slowest, 6 %, 18 %, 47 %, 77 %, 94 % and the quickest stand at MARKS points. Written down, so that a grade does not wander with every new gun.
 */
const MARKS = [4, 14, 30, 50, 70, 85, 93];
const KNOTS = {
  near: [0.1071, 0.2619, 0.4084, 0.5798, 0.7236, 0.8264, 0.9812],
  mid: [0.0804, 0.1551, 0.2616, 0.4806, 0.7315, 0.8877, 1.11],
  far: [0.0794, 0.0794, 0.1108, 0.3177, 0.5531, 0.7368, 0.9614],
  all: [6.3936, 20.6423, 32.7022, 52.321, 71.4178, 83.2826, 92.224],
};
/** Below so many points lie a tenth, a third, two thirds and nine tenths of the guns of a class: for 「小銃の中では上のほう」. */
const PEERS = { pistol: [13, 27, 38, 49], smg: [40, 49, 64, 77], shotgun: [10, 23, 40, 56], rifle: [54, 66, 81, 88], dmr: [35, 46, 57, 67], sniper: [14, 24, 42, 61], lmg: [63, 72, 82, 88] };
export { KNOTS, MARKS, PEERS };
/** The points of a pace; what good parts and rounds add beyond the quickest plain gun creeps up to 100. */
function points(k, x) {
  const top = k.length - 1;
  if (x >= k[top]) return MARKS[top] + (100 - MARKS[top]) * (1 - Math.exp(-12 * (x / k[top] - 1)));
  let i = 1;
  while (x > k[i]) i++;
  const w = k[i] - k[i - 1];
  return Math.max(1, MARKS[i - 1] + (MARKS[i] - MARKS[i - 1]) * (w > 0 ? Math.max(0, x - k[i - 1]) / w : 0));
}
/** Nine times → the points at each distance and the raw sum behind the grade. What a gun does best counts more: nobody takes a shotgun to the far side of a yard. */
export function weigh(nine) {
  const at = nine.map((row, i) => points(KNOTS[DISTANCES[i].id], pace(row)));
  return { at, raw: 0.7 * at.reduce((s, v, i) => s + v * DISTANCES[i].w, 0) + 0.3 * Math.max(...at) };
}
/** Points → letter. */
export const GRADES = [['S', 85], ['A', 70], ['B', 50], ['C', 30], ['D', 0]];
export const letter = (n) => GRADES.find(([, from]) => n >= from)[0];

/** The word for the plates, and the class a round goes through. */
function plates(nine, a) {
  const c = piercing(a), slow = nine.slice(0, 2).reduce((s, row) => s + (row[1].t + row[2].t) / 2 / Math.max(0.2, row[0].t), 0) / 2;
  const id = c >= 3 && slow <= 1.55 ? 'strong' : c <= 1 || slow > 2.1 ? 'weak' : 'fair';
  return { id, word: { strong: '強い', fair: 'ふつう', weak: '弱い' }[id], cls: c, half: c < 6 && ((a.pen ?? 0) % 10 >= 4) };
}
/** What the gun is for, in a sentence or two. */
function sayOf([a, b, c], n, arm, out) {
  const hi = Math.max(a, b, c), lo = Math.min(a, b, c), best = hi === a ? 0 : hi === b ? 1 : 2, all = hi - lo < 14;
  const size = hi >= 70 ? 0 : hi >= 45 ? 1 : 2;
  const first = all ? (n >= 80 ? 'どの距離でも頼れる' : n >= 60 ? 'どの距離でもよく戦える' : n >= 38 ? 'どの距離でもそこそこ戦える' : 'どの距離でも力不足')
    : [['曲がり角や室内で強い', '近くの撃ち合いなら戦える', '近づいてから撃ちたい'], ['広場の撃ち合いに強い', 'ほどよく離れて撃つ銃', '中ほどの距離でなんとか戦える'], ['遠くの敵を先に倒せる', '離れて狙う銃', '離れて1発ずつ狙う銃']][best][size];
  const far = !all && best < 2 && (out || c < hi - 18), near = !all && best > 0 && a < hi - 18, weak = arm.id === 'weak';
  const then = far ? (weak ? '遠くと防具の敵には弱い' : out ? '遠くには弾が届かない' : '遠くは苦手') : near ? (weak ? '近くと防具の敵には弱い' : '近くで出くわすと不利')
    : weak ? '防具の敵には時間がかかる' : arm.id === 'strong' ? '防具の敵も倒せる' : '';
  return first + '。' + (then ? then + '。' : '');
}
/** What to know before taking it along: [{ id, t, good }], the worst first. man: how many a magazine is good for. */
function notes(g, jam, man, out) {
  const l = [], bad = (id, t) => l.push({ id, t, good: false }), good = (id, t) => l.push({ id, t, good: true }), s = (v) => (Math.round(v * 10) / 10).toFixed(1) + '秒';
  if (jam >= 0.012 && g.tr !== 'sure' && g.tr !== 'dawn') bad('jam', '傷んでいて、弾が詰まりやすい');
  if (out) bad('reach', Math.round(g.range / 32) + ' m より先には届かない');
  if (man < 0.9) bad('mag', '1人倒す前に弾が切れる'); else if (man < 1.5) bad('mag', '1人倒すごとに装填が要る');
  if (g.reload >= 4.2) bad('load', '装填に' + s(g.reload) + 'かかる');
  if (g.equip >= 1.1) bad('draw', '構えるまでに' + s(g.equip) + 'かかる');
  if (g.moveSpread >= 8.5) bad('walk', '歩きながらでは当たらない');
  if (g.auto && g.bloom >= 1.05) bad('kick', '撃ち続けると弾が散らばる');
  if (g.noise >= 1290) bad('loud', '銃声が' + Math.round(g.noise / 32) + ' m 先まで届く');
  if (jam >= 0.0026 && jam < 0.012 && g.tr !== 'sure' && g.tr !== 'dawn') bad('dirt', '汚れに弱く、詰まりやすい');
  if (g.tr === 'sure' || g.tr === 'dawn') good('clean', '弾がまったく詰まらない');
  if (g.noise <= 480) good('hush', '銃声が' + Math.round(g.noise / 32) + ' m しか届かない');
  if (man >= 9) good('deep', '弾倉ひとつで' + Math.min(20, Math.floor(man)) + '人分');
  if (g.reload <= 1.65) good('quick', '装填が速い');
  if (g.equip <= 0.34) good('fast', 'すぐに構えられる');
  if (g.moveSpread <= 2) good('steady', '歩きながらでも当たる');
  return l;
}

const cache = new Map(), MAX = 3000;
/**
 * The verdict on a gun as it is, or with another round (an id) in it. The answer is shared and must not be changed:
 * { n (1-100), g ('S' … 'D'), peer (how it stands among its class, in words), best ('near' | 'mid' | 'far'), ammo (id of the round),
 *   dist: [{ id, name, n, s (seconds for an enemy, on average) }], armour: { id, word, cls (class it pierces), half }, man, say, notes }
 */
export function gunScore(x, ammo) {
  const it = typeof x === 'string' || x.type ? { id: typeof x === 'string' ? x : x.id } : x, round = ammo || usualRound(it);
  const wear = it.d === undefined ? 10 : Math.ceil(Math.max(0, it.d) / WEAR_MAX * 10);
  let key = it.id + '*' + round + '*' + wear;
  if (it.p) for (const s in it.p) key += '|' + it.p[s];
  let r = cache.get(key);
  if (r) return r;
  const seen = { id: it.id, p: it.p, d: wear * WEAR_MAX / 10 }, g = gunDef(seen), a = def(round), jam = jamChance(seen, a), nine = times(seen, round);
  const { at, raw } = weigh(nine), n = Math.round(points(KNOTS.all, raw)), out = g.range <= DISTANCES[2].px;
  const arm = plates(nine, a), man = g.mag / nine[1][1].shots, top = Math.max(...at), peers = PEERS[g.wclass] || [];
  r = Object.freeze({
    n, g: letter(n), ammo: round, best: DISTANCES[at.indexOf(top)].id, armour: arm, man,
    peer: ['いちばん下のほう', '下のほう', '真ん中あたり', '上のほう', '最上位'][peers.filter((v) => n >= v).length],
    dist: DISTANCES.map((D, i) => ({ id: D.id, name: D.name, n: Math.round(at[i]), s: nine[i].reduce((s, q, j) => s + q.t * PLATES[j].w, 0) })),
    say: sayOf(at, n, arm, out), notes: notes(g, jam, man, out),
  });
  if (cache.size >= MAX) cache.delete(cache.keys().next().value);
  cache.set(key, r);
  return r;
}
