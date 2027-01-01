// tools/gunduel.mjs — does the grade of a gun (js/game/gunscore.js) say what really happens? Fires the guns in an empty hall with the
// real trigger, the real spread, the real rounds in the air and the real plates, and compares the times with the ones of the grade.
//   node tools/gunduel.mjs                 every gun with the plain round: how well the order agrees (rank correlation)
//   node tools/gunduel.mjs rifle smg       only these classes     --reps=6   fights per gun, distance and plates (default 4)
//   node tools/gunduel.mjs --id=dawn_gun   one gun in full        --list     the guns from the strongest down, with both times
//   node tools/gunduel.mjs --grades        no fights: how the grades spread over the classes
//   node tools/gunduel.mjs --knots         no fights: the tables KNOTS and PEERS of gunscore.js for the catalogue as it is
import { pathToFileURL } from 'node:url';
import { ITEMS } from '../js/data/items.js';
import { TILE } from '../js/config.js';
import { clearAll } from '../js/core/events.js';
import { makeRng } from '../js/core/util.js';
import { Raid } from '../js/raid/raid.js';
import { updatePlayer } from '../js/raid/player.js';
import { updateBullets } from '../js/raid/combat.js';
import { beginRaid, newProfile } from '../js/game/profile.js';
import { def, newItem } from '../js/game/itemutil.js';
import { gunDef } from '../js/game/gun.js';
import { DISTANCES, FIGHT, KNOTS, PLATES, gunScore, pace, times, usualRound, weigh } from '../js/game/gunscore.js';

const DT = 1 / 60, W = 40, H = 21, AT = [6.5 * TILE, 10.5 * TILE];
const rows = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => (x === 0 || y === 0 || x === W - 1 || y === H - 1 ? '#' : '.')).join(''));
const HALL = { id: 'hall', name: 'hall', rows, zones: [{ id: 'hall', name: 'hall', rect: [1, 1, W - 2, H - 2], tier: 2 }], extracts: [], switches: [], playerSpawns: [[6, 10]], aiSpawns: [] };
const wearOf = (type, tier) => Object.values(ITEMS).find((d) => d.type === type && d.tier === tier && d.mat === 'aramid' && !d.cov?.length) || Object.values(ITEMS).find((d) => d.type === type && d.tier === tier);

/** Mean seconds per enemy: FIGHT.foes of them, one after another, at the distance D (DISTANCES) behind the plates P (PLATES). */
export function duel(it, D, P, reps = 4, seed = 1) {
  clearAll();
  const p = newProfile(), d = def(it), ammo = usualRound(it), hand = d.slot === 'secondary';
  p.settings = { ...p.settings, aimAssist: false };
  beginRaid(p);
  p.loadout.primary = hand ? newItem('ar_kestrel') : it; p.loadout.secondary = hand ? it : newItem('pistol_hound');
  const raid = new Raid({ mapDef: HALL, inv: p.loadout, seed, profile: p, fog: 'light', timeLimit: 1e6, supply: false }), a = raid.player, rng = makeRng(seed * 77 + 5);
  a.infiniteAmmo = true; raid.quiet = 0;
  const e = raid.spawnAI('stray', AT[0] + D.px, AT[1], { role: 'sentry', face: 0 });
  e.brain = null;
  const vest = { id: 't_duel_vest', d: 1 }, helm = { id: 't_duel_helm', d: 1 };
  if (P.tier) { ITEMS.t_duel_vest = { ...wearOf('armor', P.tier), id: 't_duel_vest', dur: P.vest, cov: [], mat: 'aramid' }; ITEMS.t_duel_helm = { ...wearOf('helmet', P.tier), id: 't_duel_helm', dur: P.helm, face: 0, mat: 'aramid' }; }
  e.inv.armor = P.tier ? vest : null; e.inv.helmet = P.tier ? helm : null; e.syncFromInv();
  const st = { move: { x: 0, y: 0 }, moveMag: 0, aim: { x: 1, y: 0 }, aimActive: true, aimMag: 1, fire: false, sprint: false, sneak: false, throwAim: { on: false, x: 0, y: 0 }, mouse: { x: 0, y: 0, active: false }, touch: true };
  const input = { state: st, pressed: () => false }, slot = hand ? 1 : 0;
  let all = 0, n = 0, t = 0, shake = 0, side = 0, turn = 0;
  const gauss = () => Math.sqrt(-2 * Math.log(1 - rng())) * Math.cos(6.283185 * rng());
  const frame = () => {
    raid.t += DT; t += DT;
    if (turn-- <= 0) { turn = FIGHT.turn * 60; shake = gauss() * FIGHT.wobble * Math.PI / 180; side = gauss() * FIGHT.dodge; }
    // he dodges around his place
    e.vx = e.vy = 0; e.x = AT[0] + D.px; e.y += side * DT; if (Math.abs(e.y - AT[1]) > 60) { side = -side; e.y = AT[1] + Math.sign(e.y - AT[1]) * 60; }
    const ang = Math.atan2(e.y - a.y, e.x - a.x) + shake;
    st.aim.x = Math.cos(ang); st.aim.y = Math.sin(ang);
    const walks = (raid.t * 1.0) % 1 < D.walk; st.move.y = walks ? (a.y > AT[1] ? (a.y > AT[1] + 20 ? -1 : st.move.y || -1) : (a.y < AT[1] - 20 ? 1 : st.move.y || 1)) : 0;
    st.moveMag = walks ? 1 : 0;
    updatePlayer(raid, a, DT, input);
    for (const x of raid.actors) x.tick(raid, DT);
    updateBullets(raid, DT);
  };
  for (let r = 0; r < reps; r++) {
    it.ld = { a: ammo, n: gunDef(it).mag }; a.jams.clear(); a.reload = null; a.swap = null; a.wi = slot; a.syncFromInv();
    for (let f = 0; f < FIGHT.foes; f++) {
      st.fire = false; raid.bullets.length = 0;
      e.dead = false; e.bleed = 0; e.hp = e.maxHp = FIGHT.hp; vest.d = P.vest; helm.d = P.helm; e.y = AT[1]; if (!raid.actors.includes(e)) raid.actors.push(e);
      for (let i = 0; i < 66; i++) { e.hp = FIGHT.hp; frame(); }       // he catches his breath, and the gun settles
      if (D.id === 'near' && (f + r) % 2) { a.wi = 1 - slot; a.reload = null; a.startSwap(raid, slot); }
      st.fire = true; t = 0;
      let down = false; const kill = raid.kill;
      raid.kill = (x) => { if (x === e) down = true; };
      while (!down && t < FIGHT.cap) { if (e.hp <= 0) break; frame(); it.d = undefined; }
      raid.kill = kill;
      all += Math.min(FIGHT.cap, t); n++;
    }
  }
  return all / n;
}
/** Agreement of two orders, 1: the same, 0: none (Spearman). */
export function rankCorrelation(x, y) {
  const rank = (v) => { const o = v.map((q, i) => [q, i]).sort((a, b) => a[0] - b[0]), r = []; for (let i = 0; i < o.length;) { let j = i; while (j < o.length && o[j][0] === o[i][0]) j++; for (let k = i; k < j; k++) r[o[k][1]] = (i + j - 1) / 2; i = j; } return r; };
  const a = rank(x), b = rank(y), m = (x.length - 1) / 2;
  let ab = 0, aa = 0, bb = 0;
  a.forEach((v, i) => { ab += (v - m) * (b[i] - m); aa += (v - m) ** 2; bb += (b[i] - m) ** 2; });
  return ab / Math.sqrt(aa * bb);
}
/** The same nine times as they were fought, in the shape the grade reads. */
const fought = (r) => r.map((q) => q.map((t) => ({ t })));
/** The value below which each of these shares of the list lies. */
const cuts = (list, shares) => { const s = list.slice().sort((a, b) => a - b); return shares.map((q) => s[Math.min(s.length - 1, Math.floor(q * s.length))]); };
const SHARES = [0, 0.06, 0.18, 0.47, 0.77, 0.94, 1], RANKS = [0.1, 0.35, 0.68, 0.92];

function main() {
  const words = process.argv.slice(2).filter((a) => !a.startsWith('--')), opt = (k) => (process.argv.find((a) => a.startsWith('--' + k + '=')) || '').split('=')[1], flag = (k) => process.argv.includes('--' + k);
  const reps = Number(opt('reps') || 4), guns = Object.values(ITEMS).filter((d) => d.type === 'weapon' && !d.id.startsWith('t_') && (opt('id') ? d.id === opt('id') : !words.length || words.includes(d.wclass)));
  if (flag('grades')) {
    const G = ['S', 'A', 'B', 'C', 'D'], by = {};
    for (const d of guns) { const s = gunScore(d); for (const k of [d.wclass, 'すべて']) ((by[k] ||= { S: 0, A: 0, B: 0, C: 0, D: 0, n: [] })[s.g]++, by[k].n.push(s.n)); }
    for (const k in by) { const n = by[k].n.sort((a, b) => a - b); console.log(k.padEnd(8), G.map((g) => g + ' ' + String(by[k][g]).padStart(3)).join('  '), ' ', n[0] + '–' + n[n.length >> 1] + '–' + n[n.length - 1]); }
    return;
  }
  if (flag('knots')) {                   // the lines for gunscore.js, after the catalogue or the rules of the fight have changed
    const nine = guns.filter((d) => !d.issue).map((d) => [d, times(d.id)]), f = (v) => v.map((x) => +x.toFixed(4)).join(', ');
    DISTANCES.forEach((D, i) => { KNOTS[D.id] = cuts(nine.map(([, t]) => pace(t[i])), SHARES); console.log('  ' + D.id + ': [' + f(KNOTS[D.id]) + '],'); });
    KNOTS.all = cuts(nine.map(([, t]) => weigh(t).raw), SHARES); console.log('  all: [' + f(KNOTS.all) + '],');
    const by = {}; for (const [d] of nine) (by[d.wclass] ||= []).push(gunScore(d).n);
    console.log('PEERS = { ' + Object.keys(by).map((k) => k + ': [' + cuts(by[k], RANKS).join(', ') + ']').join(', ') + ' };');
    return;
  }
  const said = [], real = [], cases = [], out = [];
  for (const d of guns) {
    const it = newItem(d.id), m = times(it), r = DISTANCES.map((D) => PLATES.map((P) => duel(it, D, P, reps)));
    it.ld = { a: null, n: 0 };
    const s = gunScore(d);
    said.push(s.n); real.push(weigh(fought(r)).raw); out.push([s, d, m, r]);
    DISTANCES.forEach((D, i) => PLATES.forEach((P, j) => cases.push([m[i][j].t, r[i][j], D.id + ' ' + P.id])));
  }
  if (opt('id') || flag('list')) for (const [s, d, m, r] of out.sort((x, y) => y[0].n - x[0].n)) console.log(s.g, String(s.n).padStart(3), d.wclass.padEnd(8), d.id.padEnd(22), DISTANCES.map((D, i) => PLATES.map((P, j) => m[i][j].t.toFixed(2) + '/' + r[i][j].toFixed(2)).join(' ')).join(' | '));
  if (guns.length > 2) {
    console.log(guns.length + ' guns, ' + reps * FIGHT.foes + ' enemies in each of nine cases');
    console.log('grade against the fights: rank correlation ' + rankCorrelation(said, real).toFixed(3));
    for (const k of new Set(cases.map((c) => c[2]))) { const l = cases.filter((c) => c[2] === k); console.log('  ' + k.padEnd(11), rankCorrelation(l.map((c) => c[0]), l.map((c) => c[1])).toFixed(3), ' mean time said ' + (l.reduce((s, c) => s + c[0], 0) / l.length).toFixed(2) + ' s, fought ' + (l.reduce((s, c) => s + c[1], 0) / l.length).toFixed(2) + ' s'); }
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
