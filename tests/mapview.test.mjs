// The window onto the chart of a raid (js/ui/mapview.js): zoom, drag, edges.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MapView } from '../js/ui/mapview.js';

const near = (a, b, d = 1) => assert.ok(Math.abs(a - b) <= d, a + ' should be ' + b);
/** The tile under a point of the window. */
const under = (v, x, y) => [(x - v.ox) / v.s, (y - v.oy) / v.s];
const open = (bw = 540, bh = 370, w = 224, h = 168) => { const v = new MapView(); v.size(bw, bh, w, h); return v; };

test('the whole chart at first, in the middle of the window', () => {
  const v = open();
  assert.ok(v.whole && !v.most);
  near(v.s, 370 / 168, 1e-9);
  near(v.ox, (540 - 224 * v.s) / 2); assert.equal(v.oy, 0);
});

test('from the whole chart a step goes to the player, and further steps stay with him until the chart is moved by hand', () => {
  const v = open();
  assert.ok(v.step(1, 100, 90));
  assert.ok(!v.whole); near(under(v, 270, 185)[0], 100, 0.5); near(under(v, 270, 185)[1], 90, 0.5);
  v.step(1, 100, 90); near(under(v, 270, 185)[0], 100, 0.5);
  v.pan(-60, 0);
  const at = under(v, 270, 185);
  v.step(-1, 100, 90);                                         // now the middle of what he looks at stays
  near(under(v, 270, 185)[0], at[0], 0.5);
});

test('at an edge the chart ends at the edge of the window, and the player stays in sight', () => {
  const v = open();
  for (let i = 0; i < 6; i++) v.step(1, 1, 2);
  assert.ok(v.most);
  assert.equal(v.ox, 0); assert.equal(v.oy, 0);
  assert.equal(v.pan(50, 50), false, 'nothing beyond the edge');
  v.pan(-1e6, -1e6);
  near(v.ox + 224 * v.s, 540); near(v.oy + 168 * v.s, 370);
});

test('the point under two fingers or the cursor stays where it is', () => {
  const v = open(); v.step(1, 112, 84);
  const [x, y] = under(v, 400, 100);
  v.zoom(1.3, 400, 100);
  near(under(v, 400, 100)[0], x, 0.3); near(under(v, 400, 100)[1], y, 0.3);
});

test('neither smaller than the whole nor larger than the end; close to the whole it is the whole', () => {
  const v = open();
  assert.equal(v.zoom(0.5), false);
  assert.ok(v.zoom(50) && v.most); assert.equal(v.zoom(2), false);
  v.zoom(v.fit * 1.01 / v.s); assert.ok(v.whole); assert.equal(v.s, v.fit);
});

test('a small chart in a large window can still be made larger', () => {
  const v = open(1700, 1000, 100, 80);
  assert.ok(v.fit >= 12); assert.ok(v.step(1, 50, 40)); assert.ok(!v.whole);
});

test('another size of the window keeps what is in the middle, another chart starts anew', () => {
  const v = open(); v.step(1, 100, 90); v.step(1, 100, 90);
  const s = v.s;
  v.size(700, 300, 224, 168); assert.equal(v.s, s); near(under(v, 350, 150)[0], 100, 0.5); near(under(v, 350, 150)[1], 90, 0.5);
  v.size(700, 300, 120, 90); assert.ok(v.whole);
  v.step(1, 5, 5); v.reset(); v.size(700, 300, 120, 90); assert.ok(v.whole);
});

test('a chart that is less high than its window stays in the middle of it', () => {
  const v = open(366, 560, 120, 90); v.step(1, 60, 45);
  near(v.oy, (560 - 90 * v.s) / 2); assert.equal(v.pan(0, 40), false);
});
