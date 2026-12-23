import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fit, lay, UI } from '../js/core/scale.js';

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
  UI.z = 1.4; assert.equal(lay(140), 100);
  UI.z = z; assert.equal(lay(140), 140);
});
