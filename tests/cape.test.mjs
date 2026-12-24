// 鴎崎検疫岬: what makes it the hardest of the four maps, its boss, its names and story, and its drawings.
// (tests/beta09.test.mjs covers the generator, the ways out, the locks and the radio station.)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TILE as T, WEATHER, XP, RAID } from '../js/config.js';
import { makeRng } from '../js/core/util.js';
import { ITEMS } from '../js/data/items.js';
import { LOCKS } from '../js/data/locks.js';
import { LOADOUTS, rollLoadout } from '../js/data/loot.js';
import { MAPS } from '../js/data/maps.js';
import { RECORDINGS } from '../js/data/signals.js';
import { ALL_TASKS, CAPE_TASKS, SHIPYARD_TASKS, exitParticle, goalText } from '../js/data/tasks.js';
import { TRADERS } from '../js/data/traders.js';
import { sockets } from '../js/game/gun.js';
import { def, newItem } from '../js/game/itemutil.js';
import { beginRaid, migrate, newProfile } from '../js/game/profile.js';
import { Raid } from '../js/raid/raid.js';
import { drawGondola, paintCape, paintCapeGround } from '../js/render/cape.js';
import { drawActor } from '../js/render/folk.js';
import { checkMap } from '../tools/mapcheck.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cape = MAPS.cape, zone = (id) => cape.zones.find((z) => z.id === id);
const inRect = ([x, y, w, h], px, py) => px >= x && px < x + w && py >= y && py < y + h;

/** A profile that is past its first raids and may go to the cape. */
function veteran() {
  const p = newProfile();
  p.flags.tutorial = false; p.level = 9; p.xp = XP.levels[8]; p.stats.raids = 12;
  return p;
}
const inMid = ([a, b], v) => v >= a && v <= b;

// ------------------------------------------------------------------ the raid
test('the cape: every raid begins on the landward side, far from the way out that is always open', () => {
  const always = cape.extracts.filter((e) => e.kind === 'always');
  assert.equal(always.length, 2);
  assert.deepEqual(always.map(e => e.id), ['seawall_stairs', 'gauge_pier']);
  const seen = new Set();
  for (let seed = 1; seed <= 60; seed++) {
    const p = veteran(), r = new Raid({ mapDef: 'cape', inv: beginRaid(p), profile: p, seed }), x = r.player.x / T, y = r.player.y / T;
    seen.add(Math.round(x) + ',' + Math.round(y));
    assert.ok(x < 34, 'seed ' + seed + ': starts at ' + x.toFixed(0) + ',' + y.toFixed(0));
    for (const { id, rect: [ex, ey, ew, eh] } of always) {
      assert.ok(Math.hypot(x - ex - ew / 2, y - ey - eh / 2) > 60, 'seed ' + seed + ': across the headland from ' + id);
    }
    for (const s of cape.aiSpawns.filter((a) => a.faction === 'warden')) assert.ok(Math.hypot(x - s.x, y - s.y) > 22, 'seed ' + seed + ': a warden post at the start');
  }
  assert.ok(seen.size >= 5, 'from several places: ' + [...seen].join(' '));
});

test('the cape: every group of good houses has its own warden patrol; posts away from the lighthouse are marked as such', () => {
  const wardens = cape.aiSpawns.filter((a) => a.faction === 'warden'), hq = cape.zones.find((z) => z.tier === 3);
  for (const id of ['weather', 'pavilion', 'cableway', 'lighthouse', 'soundwalls', 'battery', 'farward', 'stranded', 'furnace']) {
    const at = wardens.filter((w) => inRect(zone(id).rect, w.x, w.y));
    assert.ok(at.length >= 1 && at.every((w) => w.zone === id), zone(id).name + ' has a patrol of its own');
  }
  for (const w of wardens) assert.equal(!!w.post, w.zone !== hq.id, w.x + ',' + w.y);
  // the map check lets a marked post pass and still finds a warden who only got lost
  assert.deepEqual(checkMap(cape).errors, []);
  const lost = { ...cape, aiSpawns: cape.aiSpawns.map(({ post, ...a }) => a) };
  assert.equal(checkMap(lost).errors.filter((e) => /not in\/around HQ/.test(e)).length, wardens.filter((w) => w.post).length);
  // Compare the number that can be alive at once per reachable floor tile, even while only some maps have grown.
  const density = m => (m.strayCap ?? RAID.strayCap) / checkMap(m).stats.floor;
  const hardest = density(cape);
  for (const m of Object.values(MAPS)) if (m !== cape) assert.ok(hardest > density(m), m.id);
});

test('the cape: outdoors nobody is more than six tiles from the next piece of cover', () => {
  const { stats } = checkMap(cape);
  assert.ok(parseInt(stats.coverMaxGap, 10) <= 6, 'largest gap: ' + stats.coverMaxGap);
  assert.equal(stats.coverFarPct, 0);
});

// ------------------------------------------------------------------ the boss
test('霧角: no sniper rifle, mostly long bursts, and a mix that none of the other three bosses has', () => {
  const mix = (map) => {
    const n = {}, R = makeRng(77);
    for (let i = 0; i < 600; i++) { const c = def(rollLoadout('boss', R, { map }).primary).wclass; n[c] = (n[c] || 0) + 1 / 600; }
    return n;
  };
  const all = Object.fromEntries(Object.keys(MAPS).map((m) => [m, mix(m)])), own = all.cape;
  assert.equal(own.sniper || 0, 0);
  assert.ok((own.lmg || 0) + (own.rifle || 0) > 0.65, 'automatic guns: ' + JSON.stringify(own));
  assert.ok((own.lmg || 0) > 0.25 && (own.dmr || 0) > 0.1, JSON.stringify(own));
  for (const m of Object.keys(all)) {
    if (m === 'cape') continue;
    const apart = [...new Set([...Object.keys(own), ...Object.keys(all[m])])].reduce((s, c) => s + Math.abs((own[c] || 0) - (all[m][c] || 0)), 0) / 2;
    assert.ok(apart > 0.15, m + ': ' + JSON.stringify(all[m]) + ' against ' + JSON.stringify(own));
  }
  const smoke = LOADOUTS.boss_cape.throws[2].reduce((s, [tag, w]) => [s[0] + (/smoke/.test(tag) ? w : 0), s[1] + w], [0, 0]);
  assert.ok(smoke[0] / smoke[1] > 0.5, 'smoke first');
});

test('the wardens of the cape are better armed than those of the other maps', () => {
  const mean = (map) => {
    const rng = makeRng(31), n = 400; let plate = 0, gun = 0;
    for (let i = 0; i < n; i++) { const L = rollLoadout('warden', rng, { map }); plate += L.armor ? ITEMS[L.armor.id].tier : 0; gun += L.primary ? ITEMS[L.primary.id].rarity : 0; }
    return [plate / n, gun / n];
  };
  const own = mean('cape');
  for (const m of Object.keys(MAPS)) if (m !== 'cape') { const o = mean(m); assert.ok(own[0] > o[0] + 0.5 && own[1] > o[1] + 0.3, m + ' ' + o + ' against ' + own); }
});

test('霧角 keeps his ground and fires long bursts, where the others walk up to their man', () => {
  const W = 40, H = 24, rows = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => (x && y && x < W - 1 && y < H - 1 ? '.' : '#')).join(''));
  const fight = (map, seed) => {
    const p = veteran(), boss = { ...MAPS[map].boss, x: 26, y: 12, guards: 0 };
    const def0 = { id: map, name: 'arena', rows, zones: [{ id: 'a', name: 'a', rect: [1, 1, W - 2, H - 2], tier: 2 }], extracts: [], switches: [], playerSpawns: [[13, 12]], aiSpawns: [], boss };
    const r = new Raid({ mapDef: def0, inv: beginRaid(p), profile: p, seed, fog: 'light', near: true, supply: false, dev: { god: true } }), b = r.actors.find((a) => a.faction === 'boss');
    b.inv.primary = newItem('ar_condor', { ld: { a: 'a762_fmj', n: 25 } }); b.wi = 0; b.syncFromInv(); b.face = b.aim = Math.PI; b.alert = 0.99;
    r.nextReinforce = 1e9;
    let walked = 0, x = b.x, y = b.y, n = b.ammoInMag(), run = 0, last = -9, longest = 0;
    while (r.t < 12) {
      r.update(1 / 60, null);
      walked += Math.hypot(b.x - x, b.y - y) / T; x = b.x; y = b.y;
      const m = b.ammoInMag();
      if (m < n) { run = r.t - last < 0.25 ? run + n - m : n - m; last = r.t; longest = Math.max(longest, run); }
      n = m;
    }
    return { walked, longest };
  };
  const mean = (map) => { const f = [1, 2, 3, 4, 5, 6].map((s) => fight(map, s)); return { walked: f.reduce((s, q) => s + q.walked, 0) / 6, longest: Math.max(...f.map((q) => q.longest)) }; };
  const own = mean('cape');
  assert.ok(own.longest >= 7, 'longest burst ' + own.longest);
  for (const m of ['port', 'shipyard']) {
    const other = mean(m);
    assert.ok(own.walked < other.walked * 0.5, 'walked ' + own.walked.toFixed(1) + ' tiles, ' + m + ' ' + other.walked.toFixed(1));
    assert.ok(other.longest <= 10, m + ' keeps its short bursts: ' + other.longest);
  }
});

test('霧角 carries the brass horn, and nobody else does', () => {
  const pen = () => { const log = [], grad = { addColorStop(o, c) { log.push(c); } }; return new Proxy({}, { get: (o, k) => (k === 'log' ? log : k in o ? o[k] : () => (/Gradient/.test(String(k)) ? grad : undefined)), set: (o, k, v) => { o[k] = v; log.push(String(v)); return true; } }); };
  const look = (bossMap) => { const g = pen(); drawActor(g, { id: 7, kind: 'ai', faction: 'boss', bossMap, x: 50, y: 60, r: 12, face: 0.4, aim: 0.5, vx: 0, vy: 0, moving: false, hurtT: 99, wi: 0, weapons: [], inv: {}, brain: { kind: 'boss' } }, 1.3); return g.log.join('|'); };
  const horn = /const PAL_KEEPER = pal\(\{[^}]*horn: '(#[0-9a-f]{6})'/.exec(fs.readFileSync(path.join(root, 'js/render/folk.js'), 'utf8'));
  assert.ok(horn, 'his palette has a horn');
  assert.ok(look('cape').includes(horn[1]));
  for (const m of ['port', 'refinery', 'shipyard']) assert.ok(!look(m).includes(horn[1]), m);
});

// ------------------------------------------------------------------ names, texts, pay
test('names: a place never has the name of a way out, and the names of the cape fit their rows', () => {
  for (const m of Object.values(MAPS)) for (const e of m.extracts) assert.ok(!m.zones.some((z) => z.name === e.name), m.id + ': 「' + e.name + '」 is both');
  for (const e of cape.extracts) assert.ok([...e.name].length <= 5, e.name);
  assert.ok([...cape.hint].length <= 12, cape.hint);
  assert.match(cape.nameEn, /^Kamomezaki /);
  assert.equal(goalText({ map: 'cape', type: 'extract_via', extract: 'cove_boat', n: 1 }), '海食洞の舟で脱出する');
  assert.equal(goalText({ map: 'cape', type: 'extract_via', extract: 'gondola', n: 1 }), '荷揚げ籠で脱出する');
  assert.equal(exitParticle('cape', 'seawall_stairs'), 'から');
});

test('the old names of the boss, the cage, the landing and the headland are gone from the game, its tools and its papers', () => {
  const files = [];
  const walk = (dir) => { for (const e of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) if (e.isDirectory()) walk(dir + '/' + e.name); else if (/\.(js|mjs|md)$/.test(e.name)) files.push(dir + '/' + e.name); };
  for (const d of ['js', 'tools']) walk(d);
  for (const f of ['HANDOFF', 'SPEC', 'SYSTEMS']) files.push('docs/' + f + '.md');
  for (const f of files) {
    if (f === 'js/ui/news.js') continue;      // the news of the last versions are looked after by news.test.mjs
    const s = fs.readFileSync(path.join(root, f), 'utf8'), hit = /灯守|索道ゴンドラ|ゴンドラ|舟着場|Omezaki|カツオドリ K76/.exec(s);
    assert.equal(hit && hit[0], null, f);
  }
  assert.equal(cape.boss.name, '霧角');
});

test('the 36 keys name the area their box stands in, and no corner that is not there', () => {
  for (const [id, x, y, , area] of LOCKS.cape) {
    const z = cape.zones.find((q) => inRect(q.rect, x, y)), d = ITEMS['key_' + id];
    assert.equal(area, z.name, id);
    assert.ok(d.desc.startsWith(z.name), d.name + ': ' + d.desc);
  }
  // the basin has four stairs, in the middle of its sides; the box with the numbered tag stands just east of the southern one
  assert.deepEqual(cape.cistern.stairs.map((s) => s[4]).sort(), ['e', 'n', 's', 'w']);
  const south = cape.cistern.stairs.find((s) => s[4] === 's'), box = LOCKS.cape.find((l) => l[0] === 'cape_33');
  assert.ok(box[1] >= south[0] + south[2] && box[1] <= south[0] + south[2] + 3);
  assert.match(ITEMS.key_cape_33.desc, /南の階段のすぐ東/);
});

test('one story: the main light is out, the reserve light turns, the horn is silent', () => {
  const lens = RECORDINGS.find((r) => r.id === 'lens').text, texts = [...ALL_TASKS.map((t) => t.name + t.desc), ...RECORDINGS.map((r) => r.text), ...Object.values(TRADERS).flatMap((t) => [...t.greeting, ...Object.values(t.lines).flat()])];
  assert.match(lens, /主灯は今すぐ消す/); assert.match(lens, /予備灯/);
  assert.match(ITEMS.v_lens.desc, /予備灯/);
  for (const s of texts) assert.doesNotMatch(s, /回転灯|消えた灯台|灯台守/, s);
  const keeper = CAPE_TASKS.find((t) => t.id === 'cape_keeper');
  assert.match(keeper.name + keeper.desc, /霧笛番/); assert.ok(keeper.desc.includes('「' + cape.boss.name + '」'));
});

test('no trader promises what the game does not have: a box for the tide, a better radio in the rain, blood that runs in the cold', () => {
  for (const t of Object.values(TRADERS)) for (const s of [...t.greeting, ...Object.values(t.lines).flat()]) assert.doesNotMatch(s, /満潮|雨の夜|体温|足音が消える|雨の日は油/, t.name + ': ' + s);
  assert.ok(WEATHER.rain && WEATHER.night, 'rain and night are two different weathers');
});

test('the jobs of the last map pay more than those of the map before, and nothing the boss carries anyway', () => {
  const cr = (list) => list.reduce((s, t) => s + t.reward.cr, 0), bosses = ['iron_mask', 'keel_breaker', 'cape_keeper'].map((id) => ALL_TASKS.find((t) => t.id === id));
  assert.ok(cr(CAPE_TASKS) > cr(SHIPYARD_TASKS), cr(CAPE_TASKS) + ' against ' + cr(SHIPYARD_TASKS));
  for (let i = 1; i < bosses.length; i++) for (const k of ['cr', 'xp']) assert.ok(bosses[i].reward[k] > bosses[i - 1].reward[k], bosses[i].id + ' ' + k);
  for (const [id] of bosses[2].reward.items) assert.ok(!LOADOUTS.boss.always.includes(id), id);
  assert.ok(inMid([70000, 90000], bosses[2].reward.cr) && inMid([4000, 5000], bosses[2].reward.xp));
});

// ------------------------------------------------------------------ its three goods
test('the gun of the radio jobs: a name of its own, one silencer, the price of its kind', () => {
  const guns = Object.values(ITEMS).filter((d) => d.type === 'weapon'), stems = new Map();
  for (const d of guns) { const stem = d.name.split(' ')[0]; assert.ok(!stems.has(stem), d.id + ' and ' + stems.get(stem) + ' are both called ' + stem); stems.set(stem, d.id); }
  for (const d of guns) if (d.sup) assert.equal(sockets(d).mz, undefined, d.id + ' has a silencer and takes a second one');
  assert.ok(ITEMS.ar_gannet.sup && inMid([33000, 42000], ITEMS.ar_gannet.value));
  const watch = ALL_TASKS.find((t) => t.id === 'cape_watch');
  assert.ok(watch.desc.includes(ITEMS.ar_gannet.short), 'the job calls the gun by its name');
});

test('the log book lies the way its picture does, and one that was stored upright finds a new place', () => {
  assert.ok(ITEMS.v_logbook.w > ITEMS.v_logbook.h);
  const p = newProfile(), g = p.stash;
  g.items = [{ it: newItem('v_logbook'), x: g.w - 1, y: 0 }, { it: newItem('v_logbook'), x: 0, y: 0 }, { it: newItem('v_watch'), x: 1, y: 0 }];   // as saved when it was 1 × 2
  const q = migrate(JSON.parse(JSON.stringify(p))).stash, taken = new Set();
  assert.equal(q.items.length, 3);
  for (const e of q.items) for (let y = 0; y < ITEMS[e.it.id].h; y++) for (let x = 0; x < ITEMS[e.it.id].w; x++) {
    const k = (e.x + x) + ',' + (e.y + y);
    assert.ok(e.x + x < q.w && e.y + y < q.h && !taken.has(k), e.it.id + ' at ' + k);
    taken.add(k);
  }
});

// ------------------------------------------------------------------ the drawings
/** A context that keeps where every arc, line and picture box ends up. */
function sheet() {
  let m = [0, 0], cur = null; const stack = [], arcs = [], lines = [], grads = [], moves = [];
  const g = {
    fillStyle: '', strokeStyle: '', lineWidth: 1, arcs, lines, grads, moves,
    save() { stack.push(m); }, restore() { m = stack.pop() || [0, 0]; }, translate(x, y) { m = [m[0] + x, m[1] + y]; moves.push([...m]); }, rotate() {}, scale() {},
    beginPath() { cur = []; }, closePath() {}, moveTo(x, y) { cur?.push([x + m[0], y + m[1]]); }, lineTo(x, y) { cur?.push([x + m[0], y + m[1]]); },
    arc(x, y, r) { cur?.push({ x: x + m[0], y: y + m[1], r }); }, ellipse() {}, rect() {}, quadraticCurveTo() {}, bezierCurveTo() {}, clip() {}, setLineDash() {},
    fill() {}, fillRect() {}, strokeRect() {}, fillText() {},
    stroke() {
      assert.match(String(g.strokeStyle), /^(#|rgba?\()/, 'a colour, not ' + g.strokeStyle);
      for (const c of cur || []) if (!Array.isArray(c)) arcs.push({ ...c, width: g.lineWidth });
      const p = (cur || []).filter(Array.isArray); if (p.length > 1) lines.push({ from: p[0], to: p.at(-1), width: g.lineWidth });
    },
    createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient(x0, y0, r0, x1, y1, r1) { const q = { x: x1 + m[0], y: y1 + m[1], r: r1, stops: [] }; grads.push(q); return { addColorStop(o, c) { q.stops.push([o, c]); } }; },
  };
  return g;
}
const inside = (o, x, y, pad = 0) => x >= o.x * T - pad && x <= (o.x + o.w) * T + pad && y >= o.y * T - pad && y <= (o.y + o.h) * T + pad;

test('drawings: every ring sits on its own landmark, as thin as it was meant', () => {
  const kinds = new Set();
  const marks = [...cape.props.filter((p) => p.kind !== 'boxes').map((p) => ({ o: p, one: { props: [p] }, paint: paintCape })), { o: cape.tower, one: { tower: cape.tower }, paint: paintCape },
    ...cape.decals.filter((d) => ['cross', 'helipad'].includes(d.kind)).map((d) => ({ o: d, one: { decals: [d] }, paint: paintCapeGround }))];
  for (const { o, one, paint } of marks) {
    const g = sheet();
    paint(g, one, T, 0, 0, cape.rows[0].length, cape.rows.length);
    for (const a of g.arcs) {
      kinds.add(o.kind || 'tower');
      assert.ok(inside(o, a.x, a.y), (o.kind || 'tower') + ': a ring around ' + a.x.toFixed(0) + ',' + a.y.toFixed(0));
      assert.ok(a.r <= Math.max(o.w, o.h) * T * 0.75 && a.width <= 8, (o.kind || 'tower') + ': radius ' + a.r.toFixed(0) + ', line ' + a.width);
    }
  }
  for (const k of ['tank', 'mast', 'tower']) assert.ok(kinds.has(k), k + ' has a ring');
});

test('drawings: the light of a wall lamp ends inside its box instead of at a straight edge', () => {
  const lamps = cape.decals.filter((d) => d.kind === 'lamp');
  assert.ok(lamps.length > 10);
  for (const d of lamps) {
    const g = sheet();
    paintCapeGround(g, { decals: [d] }, T, 0, 0, cape.rows[0].length, cape.rows.length);
    const [q] = g.grads, x0 = d.x * T, y0 = d.y * T, x1 = x0 + d.w * T, y1 = y0 + d.h * T;
    // the lamp hangs on one side of the box; on the other three its light must have faded out
    for (const [k, room] of [['w', q.x - x0], ['e', x1 - q.x], ['n', q.y - y0], ['s', y1 - q.y]]) if (room > 1) assert.ok(q.r <= room + 0.5, 'lamp at ' + d.x + ',' + d.y + ': ' + q.r + ' px of light, ' + room + ' px of room to the ' + k);
    assert.match(q.stops.at(-1)[1], /,0\)$/);
  }
});

test('drawings: the cables run out of sight, and the cage hangs on them all the way in', () => {
  const g = sheet(), c = cape.cable, sight = Math.max(...Object.values(WEATHER).map((w) => w.visRange)) / T;
  paintCapeGround(g, { cable: c }, T, 0, 0, 200, cape.rows.length);
  const cables = g.lines.filter((l) => l.width >= 2 && l.width <= 4);
  assert.equal(cables.length, 2);
  for (const l of cables) assert.ok(l.to[0] / T >= c.x + c.w + sight, 'a cable ends at ' + (l.to[0] / T).toFixed(1));
  // a chunk of the ground far out has to know that the cables cross it
  const far = sheet(); paintCapeGround(far, { cable: c }, T, c.x + c.w + 18, 0, c.x + c.w + 26, cape.rows.length);
  assert.ok(far.lines.length >= 2, 'the last stretch is painted too');
  const at = (l, x) => l.from[1] + (l.to[1] - l.from[1]) * (x - l.from[0]) / (l.to[0] - l.from[0]);
  let shown = 0;
  for (let left = 0; left <= 55; left += 2.5) {
    const s = sheet();
    drawGondola(s, c, { openAt: 100 }, 100 - left, T, (x) => x / T < c.x + c.w + sight);
    if (!s.moves.length) continue;
    shown++;
    const [x, y] = s.moves[0], mid = (at(cables[0], x) + at(cables[1], x)) / 2;
    assert.ok(x <= cables[0].to[0], left + ' s before it arrives the cage hangs beyond the end of its cables');
    assert.ok(Math.abs(y - mid) < 6, left + ' s: ' + (y - mid).toFixed(1) + ' px beside the cables');
  }
  assert.ok(shown > 5);
});
