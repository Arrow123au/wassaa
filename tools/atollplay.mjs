// Reproducible, mortal boss runs. Real input, rounds, injuries, paths, aim assist, telegraphs, four kills and seven seconds at the bell.
// node tools/autoplay.mjs atoll 150 --kit=best   (or --kit=relic) --skills=30 --from=1 --log
import { TILE as T, XP } from '../js/config.js';
import { makeRng, dist2 } from '../js/core/util.js';
import { clearAll } from '../js/core/events.js';
import { RELICS } from '../js/data/cat/atoll.js';
import { autoPlaceAny } from '../js/game/inventory.js';
import { def, newItem, magOf } from '../js/game/itemutil.js';
import { fixBagKind, newProfile, emptyLoadout } from '../js/game/profile.js';
import { pointsAt, SKILL_IDS } from '../js/game/skills.js';
import { depart } from '../js/game/intel.js';
import { inside } from '../js/raid/atoll.js';
import { busy, counts } from '../js/raid/party.js';
import { healPick } from '../js/raid/player.js';
import { danger } from '../js/raid/throw.js';
import { Raid } from '../js/raid/raid.js';
import { findPath, lineWalkable, smoothPath } from '../js/world/path.js';

export function expedition(kit = 'best', skills = 30) {
  if (!['best', 'relic'].includes(kit)) throw Error('atoll: --kit=best or --kit=relic');
  const p = newProfile();
  p.level = XP.levels.length; p.xp = XP.levels.at(-1); p.stats.raids = 100;
  Object.assign(p.flags, { tutorial: false, shop: 7, map: 'atoll' });
  p.hideout.med = 3;
  for (const k of SKILL_IDS) p.skills[k] = pointsAt(skills);
  const inv = p.loadout = emptyLoadout();
  inv.primary = newItem('x_t_pilot', {
    ld: { a: 'a68_ap2', n: 150 },
    p: { mz: 'mz_l_shinkai', brl: 'brl_mam_shell', st: 'st_dot_koro', grp: 'grp_a_carbon', tac: 'tac_l_miotsukushi', stk: 'stk_t_beam' },
  });
  const gear = { armor: 'vest_t_arch', helmet: 'helm_t_silk', rig: 'x_rig_seasilk', backpack: 'x_t_wings' };
  for (const k in gear) inv[k] = newItem(kit === 'relic' ? RELICS.find(d => d.type === k).id : gear[k]);
  inv.aux = newItem('x_aux_abyss');
  for (const k of ['rig', 'backpack']) fixBagKind(k, inv[k]);
  const store = (id, n) => {
    if (def(id).missing || !autoPlaceAny([inv.backpack.g, inv.rig.g], newItem(id, { n }))) throw Error(id);
  };
  for (let i = 0; i < 10; i++) store('a68_ap2', 50);
  for (let i = 0; i < 3; i++) { store('med_in_tk_crew'); store('food_peach'); }
  store('md_tk_bell'); store('md_tk_bell'); store('key_atoll');
  return p;
}

const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const centre = c => ({ x: c.x + c.w / 2, y: c.y + c.h / 2 });
const direction = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const thumb = a => ({ x: Math.cos(a), y: Math.sin(a) });
const rest = { x: 0, y: 0 };

/** Follow the chart to each post. No positions or health of unseen opponents. Search round the marker if the guard has left it.
 * Decisions every tenth of a second. A thumb takes another .3–.6 s to get on target. Duck behind cover to change a magazine. */
export function pilot(r, seat = 0, listen = null) {
  const p = r.player, m = r.map, rng = makeRng(r.seed * 7919 + 5 + seat * 71), known = new Map();
  const q = new Set(), state = { touch: true, aimMag: 1, aim: rest, move: rest, throwAim: {} };
  const input = { state, pressed: k => q.delete(k) };
  let path, i = 0, until = 0, aimErr = 0, hold = 0, last = -10, noise = -10, hear, turn = 0, target, near, goal;
  let inspect = 0, turnAt = 0, avoid = 0, leg, cue, hide, repair = 0, burst = 0;
  const walk = (dest, t) => {
    if (distance(dest, p) < 10) return;
    if (!path || leg !== dest || until <= t) {
      const pts = findPath(m, p.x, p.y, dest.x, dest.y, { maxNodes: m.w * m.h });
      path = pts && smoothPath(m, pts, p.r + 1, T, p.x, p.y);
      if (!path) return;
      i = 0; leg = dest; until = t + 4;
    }
    while (i < path.length && Math.hypot(path[i] - p.x, path[i + 1] - p.y) < 11) i += 2;
    if (i >= path.length) { path = null; return; }
    state.move = thumb(Math.atan2(path[i + 1] - p.y, path[i] - p.x));
  };
  const clear = v => lineWalkable(m, p.x, p.y, v.x, v.y, p.r, T);
  function moveAway(bad, must, t) {
    // Choose a safe spot among the same marks the HUD draws, giving preference to a clear route and a wall.
    let best = null, score = Infinity;
    for (let j = 0; j < 16; j++) {
      const u = thumb(j * Math.PI / 8);
      for (let d = 1; d <= (must ? 5 : 8); d++) {
        const to = { x: p.x + u.x * d * T, y: p.y + u.y * d * T };
        if (!clear(to)) break;
        if (bad(to)) continue;
        const s = d - (near && !m.raySight(near.x, near.y, to.x, to.y) ? 2 : 0);
        if (s < score) { best = u; score = s; }
        break;
      }
    }
    if (best) { hide = best; avoid = t + .35; }
  }
  const aim = a => { state.aimActive = true; state.aim = thumb(a); };
  // In a raid of several he goes by what he sees of the others: they fight a post together, wait for each other on the way, and help up whoever has fallen.
  const mates = r.co ? r.party.filter(q => q !== p) : [], fired = new Map();
  listen?.('shot', e => { if (e.a.remote) fired.set(e.a, r.t); });
  const here = () => mates.filter(q => counts(q) && !q.silent);
  const fallen = () => mates.filter(q => q.down && !q.dead && !q.left && !q.away && !q.silent && !(q.raised > 0) && distance(q, p) / 110 + 6 < q.rest
    && !mates.some(o => busy(o, 'help') && distance(o, q) < 3 * T)).sort((a, b) => distance(a, p) - distance(b, p))[0];
  const chart = r.stations.map(s => ({ s, ...centre(s.point) })), bell = centre(r.extracts[0]);
  return {
    input,
    think() {
      const t = r.t;
      q.clear();
      state.sprint = state.fire = state.aimActive = false;
      state.move = rest;
      if (r.state !== 'play') return;
      if (p.down) { path = goal = target = null; return; }      // he lies still, so that whoever comes finds him
      let best = null, weight = Infinity;
      for (const a of r.actors) {
        if (a.dead || !a.seenByPlayer || a.kind !== 'ai') continue;
        const old = known.get(a);
        if (!old || t - old.time > 1.3) known.set(a, { ready: t + rng.range(.3, .6) });
        const k = known.get(a);
        k.time = t;
        if (t < k.ready) continue;
        const w = distance(a, p) / T - (target === a ? 4 : 0) - (a.faction === 'boss' ? 2 : 0);
        if (w < weight) { best = a; weight = w; }
      }
      if (t - noise > 1) {
        const n = r.noises.find(e => e.src?.kind === 'ai' && e.kind === 'shot' && e.t >= .3 && dist2(p.x, p.y, e.x, e.y) < (17 * T) ** 2);
        if (n) { hear = direction(p, n) + rng.range(-.24, .24); noise = t; }
      }
      if (best) {
        if (target !== best) { hold = t + rng.range(.12, .25); burst = hold; turn = t; }
        if (t >= turn) { aimErr = rng.range(-.08, .08); turn = t + .35; }
        last = t; near = { x: best.x, y: best.y };
        aim(direction(p, best) + aimErr);
        state.fire = t > hold && ((t - burst) % 1.1 < .87) && !p.busy() && !p.jammed() && p.ammoInMag() > 0;
      } else if (t - last < 1.2) aim(direction(p, near));
      else if (t - noise < 1.3) aim(hear);
      target = best;
      if (t >= avoid) {
        const pulse = r.stations.find(s => s.pulse && s.pulse.total - s.pulse.left > .45 && inside(s.pulse, p))?.pulse;
        const bomb = danger(r, p);
        if (pulse) moveAway(v => inside(pulse, v), true, t);
        else if (bomb) moveAway(v => distance(bomb, v) < bomb.r, true, t);
        else if (best && (p.reload || p.jammed() || p.bleed || p.hp < p.maxHp * .52))
          moveAway(v => m.raySight(near.x, near.y, v.x, v.y), false, t);
      }
      const calm = !best && t - last > 1.4;
      if (!p.busy()) {
        if (p.jammed() || (p.ammoCount('68') && p.ammoInMag() < (calm ? magOf(p.inv.primary) * .68 : 1))) q.add('reload');
        else if (calm && t >= repair) {
          repair = t + .45;
          const next = healPick(p);
          if (next?.it && next.need.id !== 'stamina' && (next.need.id !== 'heal' || p.maxHp - p.hp > 22)) q.add('heal');
        }
      }
      if (t < avoid) { state.move = hide; state.sprint = !state.fire; path = null; return; }
      if (r.helping) {
        if (best && p.hurtT < .3 && r.helping.t < 2.5 && r.helping.t > .7) q.add('interact'); else { q.clear(); state.fire = false; return; }
      }
      const lies = mates.length && t - last > .8 && !(p.bleed && p.hp < p.maxHp * .4) ? fallen() : null;
      if (lies && !best) {
        if (p.heal || p.reload) { if (p.heal && distance(lies, p) > 2 * T) return; } else q.clear();
        if (r.interactTarget?.type === 'help') { if (!p.heal && !p.reload) { q.add('interact'); path = null; } } else { walk(lies, t); state.sprint = !state.aimActive && p.stamina > 15; }
        return;
      }
      if (best) {
        path = null;
        // Move across a long burst, or round a low obstacle when shots are blocked.
        const wall = m.rayBullet(p.x, p.y, best.x, best.y, p.x, p.y);
        if (wall.hit || p.hurtT < .55 || t % 3 < .7) {
          const side = Math.floor(t / 1.6 + seat) % 2 ? 1 : -1;
          const u = thumb(direction(p, best) + side * (wall.hit ? 1.12 : 1.63));
          state.move = clear({ x: p.x + u.x * T, y: p.y + u.y * T }) ? u : { x: -u.x, y: -u.y };
        }
        return;
      }
      if (p.heal || t - last < .7) return;
      const l = mates.length ? here() : mates, fight = l.filter(o => t - (fired.get(o) ?? -9) < 2.5).sort((a, b) => distance(a, p) - distance(b, p))[0];
      if (fight && distance(fight, p) > 8 * T) { walk(fight, t); state.sprint = !state.aimActive && p.stamina > (p.sprinting ? 12 : 40); return; }
      if (!goal || goal.s?.chief.dead) {
        // In a group agree on the same order by chart markers, before setting out.
        if (!cue) {
          cue = [];
          let from = { x: r.start[0], y: r.start[1] };
          const list = chart.slice();
          while (list.length) { list.sort((a, b) => distance(a, from) - distance(b, from)); cue.push(from = list.shift()); }
        }
        goal = cue.find(g => !g.s.chief.dead) || bell; inspect = 0;
      }
      // Nobody runs ahead: whoever is nearer to the next post waits for him who is far behind.
      const late = !inspect && l.find(o => distance(o, p) > 13 * T && distance(o, goal) > distance(p, goal) + 4 * T);
      if (late) { if (!state.aimActive) aim(direction(p, goal) + Math.sin(t) * 1.2); return; }
      if (goal.s && distance(p, goal) < 3 * T && !inspect) { inspect = t; turnAt = 0; }
      if (inspect) {
        if (t > turnAt) {
          turnAt = t + 5;
          const v = thumb((t - inspect) * .51 + seat);
          const [x, y] = m.nearestFree(goal.x + v.x * 7 * T, goal.y + v.y * 7 * T, 4) || [goal.x, goal.y];
          goal.scan = { x, y };
        }
        if (!state.aimActive) aim((t - inspect) * 1.07);
      }
      walk(goal.scan || goal, t);
      if (!state.aimActive && distance(p, goal) < 22 * T) aim(direction(p, goal) + Math.sin(t * 2) * .5);
      state.sprint = !state.aimActive && p.stamina > (p.sprinting ? 26 : 80);
    },
  };
}

/** The same player as a page of tools/coplay.mjs, which hands out the steps: { inp } for each of them, and at the end the row of its table. */
export function* crossing(r, { dt = 1 / 60, on } = {}) {
  const bot = pilot(r, r.seat, on), every = Math.max(1, Math.round(.1 / dt)); let i = r.seat;
  const brought = [r.player.inv.primary?.id, r.player.inv.armor?.id];
  while (!r.result) { if (i++ % every === 0) bot.think(); yield { inp: bot.input }; }
  const { state, kills, lootValue, killer, how, chiefs, shots, hits, dmgTaken } = r.result;
  return { seed: r.seed, map: r.map.id, state, t: +r.t.toFixed(1), kills, loot: lootValue || 0, killer, diedOf: how, fog: r.cond.fog, gun: brought[0], armor: brought[1], chiefs, shots, hits, dmgTaken };
}

export function run(seed, { kit, skills, fog, trace } = {}) {
  clearAll();
  const p = expedition(kit, skills), r = new Raid({ ...depart(p), inv: p.loadout, profile: p, seed, fog });
  const bot = pilot(r);
  let i = 0, previous = '';
  while (!r.result && r.t < r.timeLimit + 90) {
    if (i++ % 6 === 0) bot.think();
    r.update(1 / 60, bot.input);
    if (trace) {
      const s = r.stations.map(q => Math.ceil(q.chief.hp / 100)).join('/');
      if ((i % 1200 === 1 || s !== previous)) console.log(r.t.toFixed(1), [r.player.x, r.player.y].map(x => Math.round(x / T)), Math.round(r.player.hp), r.player.ammoInMag(), s, r.stats.kills);
      previous = s;
    }
  }
  if (!r.result || r.enemies.some(a => a.brainError || a.brain.err)) throw Error('raid ' + seed + ' did not run cleanly');
  const { state, time, chiefs, killer, how, shots, hits, dmgTaken } = r.result;
  return { seed, state, time: Math.round(time), chiefs, killer, how, shots, hits, dmgTaken, fog: r.cond.fog };
}

export function report(rs) {
  const n = rs.length, wins = rs.filter(r => r.state === 'extracted');
  const mean = k => Math.round(rs.reduce((v, r) => v + r[k], 0) / n);
  const dist = f => rs.reduce((o, r) => { const k = f(r); o[k] = (o[k] || 0) + 1; return o; }, {});
  return { n, clear: wins.length, pct: +(100 * wins.length / n).toFixed(2), kills: dist(r => r.chiefs.length),
    end: dist(r => r.killer || r.state), shots: mean('shots'), hits: mean('hits'), dmgTaken: mean('dmgTaken'), seconds: mean('time') };
}
