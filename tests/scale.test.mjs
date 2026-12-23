import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fit, lay, onScreen, rectOf, isPhone, sideOf, applyScale, watchScale, OWN_MIN, OWN_MAX, UI } from '../js/core/scale.js';

test('a phone, and a window no larger than the layouts, stays as it is', () => {
  for (const [w, h] of [[320, 568], [390, 844], [844, 390], [932, 430], [507, 1180], [639, 1180]]) for (const own of [0.85, 1, 1.3]) assert.equal(fit(w, h, true, own), 1, w + '×' + h);
  for (const [w, h] of [[1280, 720], [1024, 600], [800, 600]]) assert.equal(fit(w, h, false), 1, w + '×' + h);
});

test('a tablet gets a little, a large window more, never more than twice', () => {
  const want = [[744, 1133, true, 1.05], [1133, 744, true, 1], [820, 1180, true, 1.15], [1180, 820, true, 1.05], [1024, 1366, true, 1.25], [1366, 1024, true, 1.2],
    [1366, 650, false, 1], [1920, 950, false, 1.25], [1920, 1080, false, 1.4], [2560, 1300, false, 1.6], [3440, 1330, false, 1.65], [3840, 2000, false, 2]];
  for (const [w, h, touch, z] of want) assert.equal(fit(w, h, touch), z, w + '×' + h);
  let last = 0;
  for (let w = 1280; w <= 5120; w += 40) { const z = fit(w, w * 9 / 16, false); assert.ok(z >= last && z <= 2); last = z; }
});

test('the own setting counts within its limits; nonsense counts as 1', () => {
  assert.equal(fit(1920, 1080, false, 1.3), 1.8);
  assert.equal(fit(1920, 1080, false, 9), fit(1920, 1080, false, 1.3));
  assert.equal(fit(1920, 1080, false, 0.1), fit(1920, 1080, false, 0.85));
  for (const own of [undefined, null, NaN, 'x', {}]) assert.equal(fit(1920, 1080, false, own), 1.4);
  for (const [w, h] of [[0, 0], [NaN, 10], [-5, 5]]) assert.equal(fit(w, h, false), 1);
});

test('px of the window become px of the page', () => {
  const z = UI.z;
  UI.z = 1.4; assert.equal(lay(140), 100); assert.equal(onScreen(100), 140);
  UI.z = z; assert.equal(lay(140), 140);
});

test('the own setting never makes the page smaller than the layouts need', () => {
  for (const [w, h, touch, lw, lh] of [[1280, 720, false, 1060, 600], [1366, 650, false, 1060, 600], [1920, 950, false, 1060, 600], [1180, 820, true, 980, 600], [1133, 744, true, 980, 600], [1180, 690, true, 980, 600], [1366, 890, true, 980, 600], [820, 1180, true, 680, 940], [744, 1133, true, 680, 940]]) {
    for (let own = OWN_MIN; own <= OWN_MAX + 1e-9; own += 0.05) {
      const z = fit(w, h, touch, own), at1 = fit(w, h, touch);
      assert.ok(z <= at1 || (w / z >= lw * 0.975 && h / z >= lh * 0.975), `${w}×${h} at ${own.toFixed(2)}: a page of ${Math.round(w / z)}×${Math.round(h / z)}`);
      if (own <= 1) assert.ok(z <= at1);
    }
  }
});

test('a phone is a touch window with a short side', () => {
  assert.ok(isPhone(390, 844, true) && isPhone(956, 440, true) && isPhone(639, 1180, true));
  assert.ok(!isPhone(744, 1133, true) && !isPhone(841, 701, true) && !isPhone(390, 844, false));
  // an iPad lying down, in a browser with its bars: it gets the setting, and can be drawn larger
  for (const [w, h] of [[1180, 690], [1133, 620], [1080, 690], [1024, 640]]) assert.ok(!isPhone(w, h, true) && fit(w, h, true) === 1 && fit(w, h, true, 1.3) > 1 && fit(w, h, true, 0.85) < 1, w + '×' + h);
  assert.ok(isPhone(1000, 480, true) && isPhone(920, 620, true));
});

test('only an ultrawide window keeps to its middle, and then to 16:9', () => {
  for (const [w, h] of [[844, 390], [932, 430], [568, 320], [1280, 720], [1366, 600], [1920, 860], [1920, 950], [2560, 1300], [3840, 2000], [1180, 820], [820, 1180]]) assert.equal(sideOf(w, h), 0, w + '×' + h);
  for (const [w, h] of [[3440, 1330], [2560, 960], [5120, 1330]]) assert.ok(Math.abs((w - 2 * sideOf(w, h)) / h - 16 / 9) < 1e-9);
});

test('the page learns of a new size, once; at 1 nothing is set at all', async () => {
  const { on } = await import('../js/core/events.js'), told = [], seen = {}, style = {}, cls = new Set();
  on('ui_scale', (e) => told.push(e.z));
  const root = { style: { setProperty: (k, v) => { style[k] = v; }, removeProperty: (k) => { delete style[k]; } }, classList: { toggle: (c, on) => { if (on) cls.add(c); else cls.delete(c); } } };
  Object.assign(globalThis, { document: { documentElement: root }, matchMedia: () => ({ matches: false, addEventListener() {} }),
    window: { DOMRect: class { constructor(x, y, width, height) { Object.assign(this, { left: x, top: y, width, height }); } }, innerWidth: 1280, innerHeight: 720, addEventListener: (k, f) => { seen[k] = f; } } });
  try {
    let own = 1; watchScale(() => own);
    assert.deepEqual([told, style, [...cls]], [[], {}, []]);
    Object.assign(window, { innerWidth: 1920, innerHeight: 1080 }); seen.resize(); seen.resize();
    assert.deepEqual([told, style, [...cls], Math.round(UI.w)], [[1.4], { '--z': '1.4' }, ['scaled'], 1371]);
    const r = { left: 14, top: 28, width: 140, height: 70 };
    assert.deepEqual(['left', 'top', 'width', 'height'].map((k) => Math.round(rectOf({ getBoundingClientRect: () => r })[k])), [10, 20, 100, 50]);
    own = 1.3; applyScale(); assert.equal(UI.z, 1.8);
    own = 1; Object.assign(window, { innerWidth: 1000, innerHeight: 700 }); seen.resize();
    assert.deepEqual([told, style, [...cls]], [[1.4, 1.8, 1], {}, []]);
    assert.equal(rectOf({ getBoundingClientRect: () => r }), r);
  } finally { for (const k of ['document', 'matchMedia', 'window']) delete globalThis[k]; }
});
