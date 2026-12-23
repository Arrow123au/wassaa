// Tests for the raid camera helpers in js/render/render.js (zoom per screen shape, vertical look-ahead band).
// Run with: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { viewZoom, lookLimits } from '../js/render/render.js';

const halfV = (w, h) => h / 2 / viewZoom(w, h);

test('landscape phones see ~330-360 world px north and south (was ~260)', () => {
  for (const [w, h] of [[844, 390], [667, 375], [750, 342]]) {
    const hv = halfV(w, h);
    assert.ok(hv >= 325 && hv <= 360, `${w}x${h}: half view ${hv.toFixed(0)}`);
  }
});

test('small landscape phone keeps a readable zoom floor', () => {
  assert.ok(viewZoom(568, 320) >= 0.52 - 1e-9);
  assert.ok(halfV(568, 320) > 290);
});

test('portrait keeps the short side at ~520 world px', () => {
  assert.ok(Math.abs(viewZoom(390, 844) - 0.75) < 1e-9);
  assert.ok(Math.abs(viewZoom(375, 667) - 375 / 520) < 1e-9);
});

test('tablet / desktop landscape: wider vertical view, zoom within the clamp', () => {
  for (const [w, h] of [[1024, 768], [1280, 800], [1920, 1080]]) {
    const z = viewZoom(w, h);
    assert.ok(z >= 0.5 && z <= 1.5, `${w}x${h}: zoom ${z}`);
    assert.ok(halfV(w, h) >= 330, `${w}x${h}: half view ${halfV(w, h).toFixed(0)}`);
  }
});

test('a very large window zooms in instead of showing more', () => {
  for (const [w, h] of [[2560, 1300], [3840, 2000], [3440, 1330]]) assert.ok(halfV(w, h) <= 360.01, `${w}x${h}: half view ${halfV(w, h).toFixed(0)}`);
  // the widest view of all: a low window that is not yet ultrawide
  for (const [w, h] of [[1920, 860], [1920, 950], [2560, 1300], [3840, 2000]]) assert.ok(w / 2 / viewZoom(w, h) <= 782, `${w}x${h}: half width ${(w / 2 / viewZoom(w, h)).toFixed(0)}`);
});

test('zoom is continuous through a square screen (rotation does not jump at 1:1)', () => {
  assert.ok(Math.abs(viewZoom(600, 600) - viewZoom(601, 600)) < 0.01);
  assert.ok(Math.abs(viewZoom(600, 600) - viewZoom(600, 601)) < 0.01);
});

test('lookLimits keeps the player between the HUD bands (+/-24 px)', () => {
  // 844x390 landscape at zoom 0.57: top band ends at 116, weapon card starts at 330
  const [north, south] = lookLimits(390, 0.57, 116, 330);
  // leading south moves the player up: screen y = 195 - south*z must stay >= 140
  assert.ok(Math.abs(195 - south * 0.57 - 140) < 1e-6);
  // leading north moves the player down: screen y = 195 + north*z must stay <= 306
  assert.ok(Math.abs(195 + north * 0.57 - 306) < 1e-6);
});

test('lookLimits: a top band past the middle of the screen (tip card on a small phone) makes the camera lead north', () => {
  const [north, south] = lookLimits(320, 0.52, 159, 260);
  // the player stands at least 24 px below the card and 24 px above the weapon card
  assert.ok(south < 0 && Math.abs(160 - south * 0.52 - 183) < 1e-6);
  assert.ok(Math.abs(160 + north * 0.52 - 236) < 1e-6 && north >= -south);
});

test('lookLimits: no band -> unlimited; inverted room -> zero lead', () => {
  assert.equal(lookLimits(390, 0.57, 0, 0)[0], Infinity);
  const [n, s] = lookLimits(200, 1, 90, 120);
  assert.equal(n, 0); assert.equal(s, 0);
});
