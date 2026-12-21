// Tests for js/ui/coach.js (QA alpha 0.2 [14]) — run with: node --test tests/*.test.mjs
// Headless: HUD / InvUI methods are stubbed on their singletons; no DOM is needed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { G } from '../js/core/state.js';
import { Coach } from '../js/ui/coach.js';
import { HUD } from '../js/ui/hud.js';
import { InvUI } from '../js/ui/invui.js';

function setup() {
  G.profile = { stats: { raids: 1 }, flags: { tips: {}, tutorial: false }, settings: {} };
  const raid = { state: 'play', paused: false, timeLeft: 900, interactTarget: null, player: { hp: 100, maxHp: 100 } };
  const ui = { inv: false, map: false, toasts: [], hints: [] };
  HUD.toast = (m) => { ui.toasts.push(m); };
  HUD.mapOpen = () => ui.map;
  InvUI.isOpen = () => ui.inv;
  InvUI.hint = (m) => { if (!ui.inv) return false; ui.hints.push(m); return true; };
  Coach.begin(raid);
  return { raid, ui, tips: () => G.profile.flags.tips };
}
const run = (raid, secs, dt = 0.1) => { for (let t = 0; t < secs; t += dt) Coach.update(raid, dt); };

test('coach: no hint is shown or marked seen while the inventory or the map covers the HUD', () => {
  const { raid, ui, tips } = setup();
  run(raid, 7);                          // past the intro card
  raid.player.hp = 30;                    // 'lowhp' becomes due
  ui.inv = true;
  run(raid, 20);
  assert.equal(ui.toasts.length, 0);
  assert.equal(tips().lowhp, undefined);
  ui.inv = false; ui.map = true;
  run(raid, 20);
  assert.equal(ui.toasts.length, 0);
  ui.map = false;
  run(raid, 0.3);
  assert.deepEqual(ui.toasts, [Coach.TIPS.lowhp]);
  assert.equal(tips().lowhp, 1);
  Coach.end();
});

test('coach: pause freezes the raid clock and the spacing timer', () => {
  const { raid, ui, tips } = setup();
  run(raid, 7);
  raid.paused = true;
  run(raid, 60);                          // on real time this would pass the 50 s 'sound' threshold
  raid.paused = false;
  run(raid, 5);
  assert.equal(ui.toasts.length, 0);
  assert.equal(tips().sound, undefined);
  run(raid, 40);
  assert.deepEqual(ui.toasts, [Coach.TIPS.sound]);
  Coach.end();
});

test("coach: the 'inv' hint appears in the overlay's message line, never as a HUD toast", () => {
  const { raid, ui, tips } = setup();
  run(raid, 1);
  ui.inv = true;                          // opened from the 所持品 button (no loot_open)
  run(raid, 0.2);
  assert.deepEqual(ui.hints, [Coach.TIPS.inv]);
  assert.equal(tips().inv, 1);
  ui.inv = false;
  run(raid, 30);
  assert.ok(!ui.toasts.includes(Coach.TIPS.inv));
  Coach.end();
});
