// Where the names on the chart of a raid stand (js/ui/chartnames.js): never on each other and never on a mark, on any map and at any size, and the ones that matter are never missing.
// The widths of the texts are estimated (one em a kanji); what is really drawn is looked at by tests/signal.e2e.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../js/data/maps.js';
import { barAt, besideMark, inArea, layNames } from '../js/ui/chartnames.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const em = (t) => [...t].reduce((n, c) => n + (c > '\u2fff' ? 1 : 0.57), 0);
const dice = (seed) => () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const box = ([x, y], n) => [x - n.w / 2, y - n.h / 2, x + n.w / 2, y + n.h / 2];
const over = (a, b) => Math.min(a[2], b[2]) > Math.max(a[0], b[0]) && Math.min(a[3], b[3]) > Math.max(a[1], b[1]);

const STATE = { chance: '　不明', paid: '　3,000 CR', switch: '　要起動', always: '' };
/** A raid on a chart in a window bw × bh, `near` times the whole of it: its marks lie anywhere, `keys` of them besides the radio, a dive and the crate. */
function chartOf(map, bw, bh, near, rnd, { bare = false, keys = 3 } = {}) {
  const w = map.w || map.rows[0].length, h = map.h || map.rows.length, s = Math.min(bw / w, bh / h) * near, cw = Math.floor(w * s), ch = Math.floor(h * s);
  const px = (k, a, b) => clamp(Math.round(s * k), a, b), zf = px(3.1, 10, 15), ef = px(3.3, 11, 15), marks = [], names = [];
  const mark = (x, y, r, q = r) => marks.push([x - r, y - q, x + r, y + q]) && marks[marks.length - 1], anywhere = (r) => mark(clamp(rnd() * cw, r, cw - r), clamp(rnd() * ch, r, ch - r), r);
  const name = (text, f, at, more) => { const n = { text, w: em(text) * f + (more.must ? 8 : 2), h: f * (more.must ? 1.4 : 1.2), ...more }; n.from = [(at[0] + at[2]) / 2, (at[1] + at[3]) / 2]; n.at = () => besideMark(at, n.w, n.h); names.push(n); };
  for (const { rect: [x, y, a, b], name: t, kind } of map.extracts) name(t + (bare ? '' : STATE[kind]), ef, mark((x + a / 2) * s, (y + b / 2) * s, Math.max(5, a * s) / 2, Math.max(5, b * s) / 2), { must: true });
  for (const q of map.switches) { const m = mark((q.x + 0.5) * s, (q.y + 0.5) * s, Math.max(4, s * 1.4)); if (map.switches.length > 1) name(q.name, zf, m, { must: true }); }
  for (let i = 0; i < keys; i++) anywhere(9);
  if (keys) { anywhere(12); anywhere(13); name('封鎖物資箱', px(3, 10, 13), anywhere(Math.max(5, s * 1.7) + 2), { must: true }); }
  const bar = 30 * s + 40; if (near === 1) mark(barAt(cw, ch, bar, marks) + bar / 2, ch - 10, bar / 2, 9);
  const me = map.playerSpawns[Math.floor(rnd() * map.playerSpawns.length)]; mark(me.x * s, me.y * s, 10).push(1);
  const mine = map.zones.find(({ rect: [x, y, a, b] }) => me.x >= x && me.x < x + a && me.y >= y && me.y < y + b), rank = (z) => (z === mine ? 9 : z.tier || 1);
  for (const z of [...map.zones].sort((a, b) => rank(b) - rank(a))) {
    const n = { text: z.name, area: true, w: em(z.name) * zf + 2, h: zf * 1.2, soft: true, must: rank(z) > 2, worth: 1 + rank(z) / 5 }, r = z.rect.map((v) => v * s);
    n.from = [r[0] + r[2] / 2, r[1] + r[3] / 2]; n.at = () => inArea(r, n.w, n.h); names.push(n);
  }
  return { cw, ch, marks, names, bar };
}
/** What is wrong with a layout; and how many areas have their names. */
function look({ cw, ch, marks, names }, at) {
  const bad = [];
  names.forEach((n, i) => {
    if (!at[i]) { if (n.must) bad.push(n.text + ' is missing'); return; }
    const b = box(at[i], n);
    if (b[0] < -0.1 || b[1] < -0.1 || b[2] > cw + 0.1 || b[3] > ch + 0.1) bad.push(n.text + ' leaves the chart');
    for (const m of marks) if (over(b, m) && !(m[4] && n.soft)) bad.push(n.text + ' lies on a mark');
    for (let j = 0; j < i; j++) if (at[j] && over(b, box(at[j], names[j]))) bad.push(n.text + ' lies on ' + names[j].text);
  });
  return { bad, areas: names.filter((n, i) => n.area && at[i]).length };
}

// the charts of the phones, the tablet and the desktop, from the smallest: 568×320 and 320×568, 360×640, 390×844 and 640×360, 844×390, 1280×720
const SIZES = [[296, 222], [338, 253], [368, 276], [493, 370], [933, 700]];

test('a mark has its name above it, an area in its middle; both go on from there, and never far', () => {
  const near = [...besideMark([100, 100, 110, 106], 60, 14)], [x, y] = near[0];
  assert.ok(x === 105 && y < 93 && y > 91, 'above it: ' + near[0]);
  assert.ok(near[1][1] > 113, 'then below it');
  for (const [px, py] of near) assert.ok(px - 30 < 122 && px + 30 > 88 && py - 7 < 118 && py + 7 > 88, 'within reach of its mark: ' + [px, py]);
  const inside = [...inArea([50, 40, 100, 30], 60, 12)];
  assert.deepEqual(inside[0], [100, 55]);
  for (const [px, py] of inside) assert.ok(px >= 50 && px <= 150 && py >= 40 && py <= 70, 'its middle stays in the area: ' + [px, py]);
});

test('a name without room pushes another one to its next place', () => {
  const at = (...l) => () => l, names = [{ w: 40, h: 12, from: [50, 50], at: at([50, 50], [50, 70]) }, { w: 40, h: 12, from: [50, 50], at: at([50, 50]) }];
  assert.deepEqual(layNames(100, 100, [], names), { at: [[50, 70, 1], [50, 50, 0]], loss: 0 });
});

test('with too little room the less important name is left out, and one that must stand goes further off', () => {
  const only = () => [[50, 50]], one = { w: 40, h: 12, from: [50, 50], at: only, worth: 2 }, two = { ...one, worth: 1 };
  let got = layNames(100, 100, [], [one, two]);
  assert.deepEqual(got.at, [[50, 50, 0], null]); assert.equal(got.loss, 1);
  got = layNames(100, 100, [], [one, { ...two, must: true }]);
  assert.equal(got.at[1][2], -1, 'further off'); assert.ok(got.at[0]);
  assert.ok(!over(box(got.at[0], one), box(got.at[1], two)));
  got = layNames(100, 100, [[45, 45, 55, 55]], [one]);
  assert.deepEqual(got.at, [null], 'its only place lies on a mark');
  got = layNames(100, 100, [[45, 45, 55, 55, 1]], [{ ...one, soft: true }]);
  assert.deepEqual(got.at, [[50, 50, 0]], 'under the arrow of the player rather than not at all');
});

test('no name lies on another one or on a mark: every map, every size, every zoom, wherever the marks are', () => {
  for (const [id, map] of Object.entries(MAPS)) for (const [bw, bh] of SIZES) for (const near of [1, 1.7, 1.7 ** 2, 1.7 ** 4]) {
    const rnd = dice(7);
    for (let i = 0; i < 8; i++) {
      const c = chartOf(map, bw, bh, near, rnd, { bare: near === 1, keys: i % 4 }), { bad } = look(c, layNames(c.cw, c.ch, c.marks, c.names).at);
      assert.deepEqual(bad, [], id + ' ' + bw + '×' + bh + ' ×' + near.toFixed(1) + ' raid ' + i);
    }
  }
});

test('the wide map: three quarters of its areas on the smallest chart, all of them on the others and one step nearer', () => {
  const map = MAPS.port, all = map.zones.length;
  for (const [bw, bh] of SIZES) for (const near of [1, 1.7]) {
    const rnd = dice(3), got = [];
    for (let i = 0; i < 18; i++) { const c = chartOf(map, bw, bh, near, rnd, { bare: near === 1, keys: 0 }); got.push(look(c, layNames(c.cw, c.ch, c.marks, c.names).at).areas); }
    const least = near > 1 || bw > 360 ? all : Math.ceil(all * 0.75);
    assert.ok(Math.min(...got) >= least, bw + '×' + bh + ' ×' + near + ': ' + got.join(' ') + ' of ' + all);
  }
});

test('the scale bar stands where no mark is: in the left corner, in the right one or in between; with too little room its margins are touched and not the bar', () => {
  const at = (...marks) => barAt(300, 200, 100, marks);
  assert.equal(at(), 0);
  assert.equal(at([5, 150, 20, 170]), 0, 'a mark above it is not in its way');
  assert.equal(at([5, 185, 20, 195]), 200, 'the left corner is taken');
  let x = at([5, 185, 20, 195], [280, 185, 295, 195]); assert.ok(x >= 20 && x <= 180, 'both are: ' + x);
  x = at([0, 180, 9, 199], [100, 180, 300, 199]); assert.ok(x + 6 >= 9 && x + 94 <= 100, 'just room for the bar: ' + x);
  const tight = [[0, 180, 9, 199], [70, 180, 200, 199], [270, 180, 300, 199]], under = (x) => tight.reduce((n, m) => n + Math.max(0, Math.min(m[2], x + 94) - Math.max(m[0], x + 6)), 0);
  x = at(...tight); for (let o = 0; o <= 200; o++) assert.ok(under(x) <= under(o), 'no room anywhere: at ' + x + ' marks cover ' + under(x) + ' px of it, at ' + o + ' only ' + under(o));
  // on every map at every size, with the radio anywhere along the lower edge
  for (const [id, map] of Object.entries(MAPS)) for (const [bw, bh] of SIZES) {
    const { cw, ch, marks, bar } = chartOf(map, bw, bh, 1, dice(1), { keys: 0 }), fixed = marks.slice(0, map.extracts.length + map.switches.length);
    for (let rx = 12; rx <= cw - 12; rx += 7) for (const ry of [12, 20, 30]) {
      const all = [...fixed, [rx - 12, ch - ry - 12, rx + 12, ch - ry + 12]], b = barAt(cw, ch, bar, all), ink = [b + 6, ch - 15, b + bar - 6, ch - 5];
      assert.ok(b >= 0 && b + bar <= cw + 0.01 && !all.some((m) => over(m, ink)), id + ' ' + bw + '×' + bh + ', the radio at ' + rx + ': the bar at ' + Math.round(b));
    }
  }
});

test('any map: nine exits, two panels and twenty-five districts with long names', () => {
  const zones = [], WORDS = ['旧', '北', '港湾', '管理', '事務所', 'コンテナ', '倉庫', '第二', '桟橋', '通り'], rnd = dice(11);
  for (let i = 0; i < 25; i++) {
    let name = ''; while (name.length < 4 + i % 5) name += WORDS[Math.floor(rnd() * WORDS.length)];
    zones.push({ name: name.slice(0, 8) + i, tier: i % 9 === 4 ? 3 : 1 + i % 2, rect: [4 + (i % 5) * 44, 3 + Math.floor(i / 5) * 33, 40 - i % 3 * 4, 29 - i % 4 * 2] });
  }
  const KIND = ['always', 'chance', 'switch', 'paid'], extracts = Array.from({ length: 9 }, (_, i) => ({ name: '脱出地点' + '北東南西'[i % 4] + i, kind: KIND[i % 4], rect: [i < 5 ? 10 + i * 50 : 218, i < 5 ? (i % 2) * 163 : 20 + (i - 5) * 38, 5, 4] }));
  const map = { w: 224, h: 168, zones, extracts, switches: [{ name: '西の配電盤', x: 60, y: 80 }, { name: '東の配電盤', x: 170, y: 90 }], playerSpawns: [{ x: 5, y: 5 }, { x: 110, y: 90 }, { x: 215, y: 160 }] };
  for (const [bw, bh] of SIZES) for (const near of [1, 1.7]) for (let i = 0; i < 6; i++) {
    const c = chartOf(map, bw, bh, near, rnd, { bare: near === 1, keys: i % 3 }), { bad, areas } = look(c, layNames(c.cw, c.ch, c.marks, c.names).at), at = bw + '×' + bh + ' ×' + near + ' raid ' + i;
    assert.deepEqual(bad, [], at);
    assert.ok(areas >= Math.ceil(25 * (near > 1 || bw > 360 ? 0.92 : 0.75)), at + ': ' + areas + ' of 25');
  }
});
