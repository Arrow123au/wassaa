// Tests for js/ui/coach.js (QA alpha 0.2 [14]) — run with: node --test tests/*.test.mjs
// Headless: HUD / InvUI methods are stubbed on their singletons; no DOM is needed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { G } from '../js/core/state.js';
import { emit } from '../js/core/events.js';
import { Coach } from '../js/ui/coach.js';
import { HUD } from '../js/ui/hud.js';
import { InvUI } from '../js/ui/invui.js';
import { Input } from '../js/core/input.js';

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

/** A player with a body, bags and a gun, as the hints read them. */
const whole = (raid) => Object.assign(raid.player, { x: 0, y: 0, weight: 5, throwId: null, body: { hp: { head: 40, chest: 90 }, max: { head: 40, chest: 90 }, light: {}, heavy: {}, frac: {}, water: 90, energy: 90 } });

test('coach: a wound that is being treated needs no hint, one that is left does', () => {
  const { raid, ui } = setup();
  const p = whole(raid);
  run(raid, 7);
  p.body.light.leg = 1; emit('bleed', { a: p }); p.heal = { t: 1 };
  run(raid, 12);
  assert.ok(!ui.toasts.includes(Coach.TIPS.bleed), 'the button it names would stop the treatment');
  p.heal = null;
  run(raid, 0.3);
  assert.deepEqual(ui.toasts, [Coach.TIPS.bleed]);
  Coach.end();
});

test('coach: a veteran gets the hints about what is new to him, not the basics', () => {
  const { raid, ui, tips } = setup();
  G.profile.stats.raids = 60;
  Coach.begin(raid);
  const p = whole(raid);
  run(raid, 60);
  assert.deepEqual(ui.toasts, [], 'neither the tap nor the sound ring');
  emit('jam', { a: p }); emit('bleed', { a: p, heavy: true }); p.body.heavy.legL = 1;
  run(raid, 0.3);
  assert.deepEqual(ui.toasts, [Coach.TIPS.heavy], 'one at a time, the most urgent first');
  run(raid, 5);
  assert.equal(ui.toasts.length, 1);
  run(raid, 1);
  assert.deepEqual(ui.toasts, [Coach.TIPS.heavy, Coach.TIPS.jam]);
  p.weight = 50; p.body.water = 20; raid.view = { zoom: 2 }; p.body.frac.armL = 1;
  run(raid, 30);
  assert.deepEqual(ui.toasts.slice(2).sort(), [Coach.TIPS.frac, Coach.TIPS.load, Coach.TIPS.scope, Coach.TIPS.water].sort());
  Coach.begin(raid); run(raid, 60);
  assert.equal(ui.toasts.length, 6, 'none of them a second time');
  assert.equal(tips().load, 1);
  Coach.end();
});

test('coach: nothing in the middle of a fight, and what is over by then waits for the next time', () => {
  const { raid, ui, tips } = setup();
  const p = whole(raid), foe = {};
  run(raid, 7);
  emit('bleed', { a: p, heavy: false }); p.body.light.chest = 60;
  for (let i = 0; i < 12; i++) { emit('shot', { a: foe, x: 300, y: 0 }); run(raid, 1); }
  assert.deepEqual(ui.toasts, []);
  p.body.light.chest = 0;
  run(raid, 5);
  assert.deepEqual(ui.toasts, [], 'the bleeding has stopped');
  assert.equal(tips().bleed, undefined);
  emit('shot', { a: foe, x: 3000, y: 0 }); emit('bleed', { a: p, heavy: false }); p.body.light.chest = 60;
  run(raid, 0.3);
  assert.deepEqual(ui.toasts, [Coach.TIPS.bleed], 'a shot far off is no fight');
  Coach.end();
});

test('coach: waits for the tip card of the first raid', () => {
  const { raid, ui } = setup();
  const was = HUD.tipsOpen; let card = true; HUD.tipsOpen = () => card;
  try {
    raid.player.hp = 30;
    run(raid, 30);
    assert.deepEqual(ui.toasts, []);
    card = false; run(raid, 3);
    assert.deepEqual(ui.toasts, [Coach.TIPS.lowhp]);
  } finally { HUD.tipsOpen = was; Coach.end(); }
});

test('coach: in the white tide it does not say to take cover', () => {
  const { raid, ui, tips } = setup();
  run(raid, 7);
  raid.timeLeft = 0; raid.player.hp = 30;
  run(raid, 20);
  assert.deepEqual(ui.toasts, []);
  assert.equal(tips().lowhp, undefined, 'still to be told, in a raid where it helps');
  Coach.end();
});

test('coach: a hit by somebody who held his gun on the corner tells why, once the fight is over', () => {
  const { raid, ui } = setup();
  raid.t = 100;
  run(raid, 7);
  emit('hit', { target: raid.player, from: { brain: { heldT: raid.t - 20 } }, dmg: 10 });
  run(raid, 60);
  assert.ok(!ui.toasts.includes(Coach.TIPS.corner));
  emit('hit', { target: raid.player, from: { brain: { heldT: raid.t - 0.5 } }, dmg: 10 });
  run(raid, 60);
  assert.ok(ui.toasts.includes(Coach.TIPS.corner));
  Coach.end();
});

test('coach: the first thing to throw is explained, without having to choose one first', () => {
  const { raid, ui } = setup();
  const was = Input.state.touch, p = whole(raid); Input.state.touch = true;
  try {
    for (const id of ['tap', 'sound']) G.profile.flags.tips[id] = 1;
    p.carriedGrids = () => [];
    run(raid, 40);
    assert.deepEqual(ui.toasts, [], 'nothing to throw');
    p.carriedGrids = () => [{ items: [{ it: { id: 'th_smoke_green' }, x: 0, y: 0 }] }];
    run(raid, 8);
    assert.deepEqual(ui.toasts, [Coach.TIPS.throw]);
  } finally { Input.state.touch = was; Coach.end(); }
});
