// Tests for the controller (js/core/pad.js, js/ui/padglyph.js, the way of the ring in js/ui/padnav.js) — node --test tests/pad.test.mjs
// Headless: navigator.getGamepads is made up. How the game is played with it: tests/pad.e2e.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { on } from '../js/core/events.js';
import { Pad, PAD_MAP, PAD_NAMES, cleanMap, padKind, padName } from '../js/core/pad.js';
import { glyph, sign, signed, spoken } from '../js/ui/padglyph.js';
import { cost } from '../js/ui/padnav.js';
import { ph, tx } from '../js/ui/dialog.js';
import { defaultSettings } from '../js/game/profile.js';

const SONY = 'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)';
const IX = Object.fromEntries(PAD_NAMES.map((n, i) => [n, i]));
let list = [], t = 1e6;
navigator.getGamepads = () => list;
const make = (o = {}) => ({ id: SONY, index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: Array(o.nAxes || 4).fill(0), buttons: Array.from({ length: o.nButtons || 18 }, () => ({ pressed: false, value: 0 })), ...o });
const poll = (ms = 16) => { t += ms; Pad.poll(t); };
const set = (p, i, v = 1) => { p.buttons[typeof i === 'string' ? IX[i] : i] = { pressed: v > 0.04, value: v }; };
const hits = () => PAD_NAMES.filter((n) => Pad.hit(n)), downs = () => PAD_NAMES.filter((n) => Pad.held(n));
/** A controller that is there and awake, with the settings of a new profile. */
function plug(o) {
  list = []; poll(600);
  Pad.setOptions({ dead: 0.15, swap: false, swapSticks: false, rumble: true, signs: 'auto', map: null });
  const p = make(o); list = [null, p]; poll(600); poll();
  return p;
}

test('a press counts once, for whoever takes it first; the one that wakes the controller does nothing', () => {
  const p = plug();
  set(p, 'cross'); poll();
  assert.deepEqual([hits(), Pad.held('cross'), Pad.anyHit()], [['cross'], true, 'cross']);
  assert.equal(Pad.take('cross'), true);
  assert.deepEqual([Pad.take('cross'), Pad.hit('cross'), Pad.held('cross')], [false, false, true], 'taken');
  poll(200);
  assert.deepEqual([hits(), Math.round(Pad.heldFor('cross', t))], [[], 200], 'held is no new press');
  set(p, 'cross', 0); poll();
  assert.deepEqual([downs(), Pad.heldFor('cross', t)], [[], 0]);
  set(p, 'square'); set(p, 'l1'); poll(); Pad.takeAll();
  assert.deepEqual(hits(), []);
  list = []; poll(600);
  assert.deepEqual([Pad.state.on, Pad.state.used, downs()], [false, false, []], 'gone: nothing stays down');
  const q = make(); set(q, 'cross'); list = [q]; poll(600);
  assert.deepEqual([Pad.state.on, Pad.state.used, hits(), downs()], [true, true, [], ['cross']], 'browsers show it at its first press');
  set(q, 'cross', 0); poll(); set(q, 'cross'); poll();
  assert.deepEqual(hits(), ['cross']);
});

test('who is told: plugged in, in use, unplugged (and whether it was in use)', () => {
  const said = [], offs = ['pad', 'pad_used'].map((n) => on(n, (e) => said.push([n, e.on, e.used, e.name])));
  const p = plug(); said.length = 0;
  list = []; poll(600);
  assert.deepEqual(said, [['pad', false, false, 'DualSense']], 'it lay on the table');
  list = [p]; said.length = 0; poll(100);
  assert.deepEqual(said, [], 'without one the browser is asked twice a second, not every frame');
  poll(500); set(p, 'down'); poll();
  assert.deepEqual(said, [['pad', true, undefined, 'DualSense'], ['pad_used', true, undefined, undefined]]);
  said.length = 0; p.connected = false; poll();
  assert.deepEqual(said.at(-1), ['pad', false, true, 'DualSense']);
  offs.forEach((off) => off());
});

test('triggers: pressed at a third of the way, let go at a fifth; `pressed` of the browser (a tenth) does not count', () => {
  const p = plug();
  const seen = [0.1, 0.29, 0.31, 0.25, 0.21, 0.19, 0.29, 1, 0].map((v) => { set(p, 'r2', v); poll(); return Pad.held('r2'); });
  assert.deepEqual(seen, [false, false, true, true, true, false, false, true, false]);
  p.buttons[7] = { pressed: true, value: 0 }; poll();                                      // a browser that knows only pressed or not
  assert.equal(Pad.held('r2'), true);
  p.buttons[7] = { pressed: false, value: 0 }; p.buttons[0] = 1; poll();                    // … and very old ones that give numbers
  assert.deepEqual(downs(), ['cross']);
});

test('sticks: nothing in the dead zone, all of the way beyond it, never more than 1; changed over on request', () => {
  const p = plug(), s = Pad.state, at = (x, y, rx = 0, ry = 0) => { p.axes = [x, y, rx, ry]; poll(); };
  at(0.1, 0.1); assert.deepEqual([s.lx, s.ly, s.lm], [0, 0, 0]);
  at(0.2, 0); assert.ok(s.lm > 0 && s.lm < 0.1, 'it starts from nothing, not with a jump');
  at(0.96, 0); assert.ok(Math.abs(s.lm - 1) < 1e-9, 'a worn stick that does not reach the rim runs, too');
  at(1, 1); assert.ok(s.lm <= 1 && Math.hypot(s.lx, s.ly) <= 1 + 1e-9);
  at(0, -1, 0.7, 0); assert.ok(s.ly < -0.99 && s.rx > 0.6 && s.rm > 0.6);
  at(NaN, undefined); assert.deepEqual([s.lx, s.ly], [0, 0]);
  Pad.setOptions({ swapSticks: true }); at(0, -1, 0.7, 0); assert.ok(s.ry < -0.99 && s.lx > 0.6);
  Pad.setOptions({ swapSticks: false, dead: 0.35 }); at(0.3, 0); assert.equal(s.lm, 0);
  for (const [v, w] of [[9, 0.39], [0, 0.14], [NaN, 0.14], [-3, 0.04]]) { Pad.setOptions({ dead: v }); at(w, 0); assert.equal(s.lm, 0, 'dead ' + v); }
  at(0.45, 0); assert.ok(s.lm > 0);
});

test('PS controllers without the standard layout (old browsers): every button and every way of the d-pad is where it belongs', () => {
  const HID = ['square', 'cross', 'circle', 'triangle', 'l1', 'r1', 'l2', 'r2', 'create', 'options', 'l3', 'r3', 'ps', 'touch'];
  const LAYOUTS = {
    'Chrome on Windows': [{ id: 'Wireless Controller (Vendor: 054c Product: 0ce6)', nAxes: 10, nButtons: 14 }, HID, [0, 1, 2, 5], 9],
    'Firefox on Windows': [{ id: '054c-0ce6-Wireless Controller', nAxes: 10, nButtons: 14 }, HID, [0, 1, 2, 5], 9],
    'Firefox on macOS': [{ id: '54c-ce6-DualSense Wireless Controller', nAxes: 7, nButtons: 14 }, HID, [0, 1, 2, 3], 6],
    'Linux': [{ id: '054c-0ce6-Sony Interactive Entertainment DualSense Wireless Controller', nAxes: 8, nButtons: 13 }, ['cross', 'circle', 'triangle', 'square', 'l1', 'r1', 'l2', 'r2', 'create', 'options', 'ps', 'l3', 'r3'], [0, 1, 3, 4], null],
    'Linux, old kernel': [{ id: '054c-0ce6-Sony Interactive Entertainment Wireless Controller', nAxes: 8, nButtons: 14 }, HID, [0, 1, 2, 5], null],
  };
  for (const [name, [o, names, sticks, hatAxis]] of Object.entries(LAYOUTS)) {
    const p = plug({ ...o, mapping: '' });
    names.forEach((n, i) => { set(p, i); poll(); assert.deepEqual(downs(), [n], name + ' button ' + i); set(p, i, 0); poll(); });
    sticks.forEach((a, i) => { p.axes[a] = 1; poll(); assert.ok(Pad.state[['lx', 'ly', 'rx', 'ry'][i]] > 0.9, name + ' axis ' + a); p.axes[a] = 0; });
    poll();
    if (hatAxis === null) {
      for (const [a, v, w] of [[6, -1, 'left'], [6, 1, 'right'], [7, -1, 'up'], [7, 1, 'down']]) { p.axes[a] = v; poll(); assert.deepEqual(downs(), [w], name); p.axes[a] = 0; }
      continue;
    }
    assert.deepEqual(downs(), [], name + ': 0 is a hat that has not reported yet, not a direction');
    p.axes[hatAxis] = 9 / 7; poll();
    assert.deepEqual(downs(), [], name + ': at rest it lies beyond 1');
    [['up'], ['up', 'right'], ['right'], ['down', 'right'], ['down'], ['down', 'left'], ['left'], ['up', 'left']].forEach((w, i) => { p.axes[hatAxis] = -1 + i * 2 / 7; poll(); assert.deepEqual(downs(), w, name + ' hat ' + i); });
    p.axes[hatAxis] = 9 / 7; poll();
    assert.deepEqual(downs(), []);
  }
});

test('what it is: the ids of Chrome, Firefox and Safari', () => {
  for (const [id, kind, name] of [
    [SONY, 'ps', 'DualSense'], ['054c-0ce6-DualSense Wireless Controller', 'ps', 'DualSense'], ['DualSense Wireless Controller Extended Gamepad', 'ps', 'DualSense'], ['54c-ce6-Wireless Controller', 'ps', 'DualSense'],
    ['DualSense Edge Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0df2)', 'ps', 'DualSense Edge'], ['Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)', 'ps', 'DUALSHOCK 4'],
    ['Xbox 360 Controller (XInput STANDARD GAMEPAD)', 'xbox', 'Xbox 360 Controller'], ['Xbox Wireless Controller Extended Gamepad', 'xbox', 'Xbox Wireless Controller'], ['045e-0b13-Xbox Wireless Controller', 'xbox', 'Xbox Wireless Controller'],
    ['Pro Controller (STANDARD GAMEPAD Vendor: 057e Product: 2009)', 'nin', 'Pro Controller'], ['Joy-Con L+R (STANDARD GAMEPAD Vendor: 057e Product: 200e)', 'nin', 'Joy-Con L+R'],
    ['Some Pad (STANDARD GAMEPAD Vendor: 1234 Product: 5678)', 'ps', 'Some Pad'], ['', 'ps', ''],
  ]) assert.deepEqual([padKind(id), padName(id)], [kind, name], id);
});

test('× decides and ○ goes back, on a Nintendo controller the other way round; in the raid the two change places with it', () => {
  plug();
  assert.deepEqual([Pad.ok, Pad.back, Pad.buttonOf('interact'), Pad.buttonOf('sneak')], ['cross', 'circle', 'cross', 'circle']);
  Pad.setOptions({ swap: true });
  assert.deepEqual([Pad.ok, Pad.back, Pad.buttonOf('interact'), Pad.buttonOf('sneak'), Pad.buttonOf('reload')], ['circle', 'cross', 'circle', 'cross', 'square']);
  plug({ id: 'Pro Controller (STANDARD GAMEPAD Vendor: 057e Product: 2009)' });
  assert.deepEqual([Pad.state.kind, Pad.ok, Pad.buttonOf('interact')], ['nin', 'circle', 'circle'], 'its A is the right one');
  Pad.setOptions({ swap: true });
  assert.equal(Pad.ok, 'cross');
  Pad.setOptions({ swap: false, signs: 'ps' });
  assert.deepEqual([Pad.state.kind, Pad.ok], ['ps', 'cross'], 'the signs that are shown decide');
});

test('what calls a throw off: the button that goes back, or the other one where the throw lies on it', () => {
  plug();
  assert.equal(Pad.off, 'circle');
  Pad.setOptions({ map: Pad.assign('throw', 'circle') }); assert.deepEqual([Pad.buttonOf('throw'), Pad.off], ['circle', 'cross']);
  Pad.setOptions({ map: null, swap: true }); assert.equal(Pad.off, 'cross');
  Pad.setOptions({ map: Pad.assign('throw', 'cross') }); assert.deepEqual([Pad.buttonOf('throw'), Pad.off], ['cross', 'circle']);
});

test('sticks changed over: their presses go with them, and the pictures name the side they are on', () => {
  const p = plug();
  Pad.setOptions({ signs: 'ps' });
  const before = ['ls', 'rs', 'l3', 'r3'].map((n) => [glyph(n), spoken(n)]);
  Pad.setOptions({ swapSticks: true });
  assert.deepEqual(['rs', 'ls', 'r3', 'l3'].map((n) => [glyph(n), spoken(n)]), before);
  assert.equal(glyph('l1'), glyph(Pad.real('l1')));
  set(p, 'r3'); poll();
  assert.deepEqual(hits(), ['l3'], 'R3 is under the thumb that moves now, and runs');
  Pad.setOptions({ swapSticks: false });
});

test('the assignment: whatever was saved, every action has one button and no button two', () => {
  assert.deepEqual(cleanMap(null), { ...PAD_MAP });
  assert.deepEqual(cleanMap(defaultSettings().padMap), { ...PAD_MAP });
  for (const m of [{}, 7, 'x', { reload: 'cross' }, { reload: 'ps' }, { reload: 'nothing', fire: 3, more: 'l1' }, { reload: 'toString', fire: 'constructor' }, { reload: 'touch', swap: 'touch' }, { fire: 'cross', interact: 'cross', aim: 'circle' }, Object.fromEntries(Object.keys(PAD_MAP).map((a) => [a, 'l1']))]) {
    const c = cleanMap(m), b = Object.values(c);
    assert.deepEqual(Object.keys(c).sort(), Object.keys(PAD_MAP).sort());
    assert.ok(new Set(b).size === b.length && b.every((x) => PAD_NAMES.includes(x) && x !== 'ps'), JSON.stringify([m, c]));
    assert.deepEqual(cleanMap(c), c, 'a repaired one stays as it is');
  }
  assert.equal(cleanMap({ reload: 'cross' }).reload, 'cross');
  plug();
  const m = Pad.assign('reload', 'triangle');
  assert.deepEqual([m.reload, m.swap, Pad.buttonOf('reload')], ['triangle', 'square', 'square'], 'the two change places; nothing is changed until the settings say so');
  Pad.setOptions({ map: m });
  assert.deepEqual([Pad.buttonOf('reload'), Pad.buttonOf('swap'), cleanMap(m)], ['triangle', 'square', m]);
  assert.deepEqual(Pad.assign('reload', 'triangle'), m, 'the same button again: nothing happens');
  Pad.setOptions({ swap: true, map: null });
  const n = Pad.assign('reload', 'circle');                                     // what the player presses is what the action gets, also with ○ and × changed over
  Pad.setOptions({ map: n });
  assert.equal(Pad.buttonOf('reload'), 'circle');
});

test('Create opens the map and the touch pad the bags, unless something has been put there', () => {
  const p = plug(), tap = (b, a) => { set(p, b); poll(); const r = Pad.takeFor(a), left = hits(); set(p, b, 0); poll(); return [r, left]; };
  assert.deepEqual([tap('create', 'map'), tap('up', 'map'), tap('touch', 'inventory'), tap('right', 'inventory')], [[true, []], [true, []], [true, []], [true, []]]);
  assert.deepEqual(tap('create', 'inventory'), [false, ['create']]);
  Pad.setOptions({ map: Pad.assign('reload', 'create') });
  assert.deepEqual([tap('create', 'map'), tap('create', 'reload')], [[false, ['create']], [true, []]]);
});

test('Create calls in a raid with others, where that is asked for first; whoever has put something else there has it there', () => {
  const p = plug(), tap = (b, ...as) => { set(p, b); poll(); const r = as.map((a) => Pad.takeFor(a)); set(p, b, 0); poll(); return r; };
  assert.deepEqual([Pad.buttonOf('call'), tap('create', 'call', 'map'), tap('create', 'map'), tap('up', 'call', 'map')], ['create', [true, false], [true], [false, true]]);
  Pad.setOptions({ map: Pad.assign('reload', 'create') });
  assert.deepEqual([Pad.buttonOf('call'), tap('create', 'call', 'reload')], ['', [false, true]]);
  assert.ok(!('call' in PAD_MAP) && !('call' in cleanMap({ call: 'cross' })), 'it is no button that one could put elsewhere');
});

test('two controllers: the one on which something is pressed, and it stays', () => {
  const p = plug(), q = make({ index: 1, id: 'Xbox 360 Controller (XInput STANDARD GAMEPAD)' });
  list = [p, q]; poll();
  assert.equal(Pad.state.kind, 'ps');
  set(q, 'cross'); poll(); set(q, 'cross', 0); poll();
  assert.equal(Pad.state.kind, 'xbox');
  poll(1000);
  assert.equal(Pad.state.kind, 'xbox');
  list = [make({ index: 2, id: 'Remote', nButtons: 2, mapping: '' }), q]; poll();
  assert.equal(Pad.state.name, 'Xbox 360 Controller', 'something with two buttons is no controller');
});

test('it shakes only in use, when it can and when the player wants it; a weak one never cuts off a strong one', async () => {
  const got = [], p = plug({ vibrationActuator: { playEffect: (k, v) => { got.push([k, v.duration, v.strongMagnitude, v.weakMagnitude]); return Promise.resolve(); } } });
  assert.deepEqual([Pad.state.rumbles, Pad.rumble('hurt'), got.length], [true, false, 0], 'it lies on the table');
  set(p, 'cross'); poll();
  assert.equal(Pad.rumble('tick'), true);
  assert.equal(Pad.rumble('hurt'), true);
  assert.equal(Pad.rumble('pickup'), false, 'hurt goes on');
  assert.equal(Pad.rumble('no such thing'), false);
  assert.ok(got.length === 2 && got.every(([k, ms, a, b]) => k === 'dual-rumble' && ms > 0 && ms <= 2000 && a >= 0 && a <= 1 && b >= 0 && b <= 1));
  Pad.rumble('boom', 9);
  assert.deepEqual(got.at(-1).slice(2), [1, 1]);
  Pad.setOptions({ rumble: false });
  assert.equal(Pad.rumble('boom', 9), false);
  const mute = plug(); set(mute, 'cross'); poll();
  assert.deepEqual([Pad.state.rumbles, Pad.rumble('hurt')], [false, false]);
});

test('texts with buttons in them: the picture that is on the controller, a name for screen readers, no line end behind it', () => {
  plug();
  const a = signed('弾が詰まったら{do:reload}。傷んだ銃ほどよく詰まる', tx);
  assert.match(a, /<span class="nb"><i class="pgs" role="img" data-pg="do:reload" aria-label="四角"><svg[^]*<\/svg><\/i>。<\/span>/);
  assert.equal(signed('そのまま', ph), ph('そのまま'));
  assert.ok(!/[\ue000-\ue01f{}]/.test(signed('{l2} {r2}で{ok}、|{back}で&戻る', ph)));
  assert.equal(signed('<b>', ph), ph('<b>'), 'the text itself is still escaped');
  Pad.setOptions({ signs: 'xbox' });
  assert.match(sign('do:reload'), /aria-label="X"/); assert.match(glyph('l2'), />LT</);
  Pad.setOptions({ signs: 'nin' });
  assert.match(sign('ok'), /aria-label="A"/); assert.match(glyph('r2'), />ZR</);
  Pad.setOptions({ signs: 'ps', map: Pad.assign('reload', 'l3') });
  assert.match(sign('do:reload'), /aria-label="左スティックの押し込み"/);
  for (const k of ['ps', 'xbox', 'nin']) { Pad.setOptions({ signs: k }); for (const n of [...PAD_NAMES.filter((x) => x !== 'ps'), 'ls', 'rs', 'dpad', 'dpadx', 'dpady']) assert.ok(glyph(n).startsWith('<svg') && (spoken(n) || n === 'dpadx' || n === 'dpady'), k + ' ' + n); }
  assert.equal(glyph('nothing'), '');
});

test('the way of the ring: what lies straight ahead before what lies aside, never backwards', () => {
  const b = (l, y, w = 40, h = 40) => ({ l, t: y, r: l + w, b: y + h }), a = b(100, 100);
  const best = (d, ...l) => { const c = l.map((x) => cost(a, x, d)), m = Math.min(...c); return m === Infinity ? -1 : c.indexOf(m); };
  assert.equal(cost(a, b(20, 100), 'right'), Infinity); assert.equal(cost(a, b(100, 20), 'down'), Infinity); assert.equal(cost(a, a, 'left'), Infinity);
  assert.ok(cost(a, b(140, 100), 'right') < cost(a, b(200, 100), 'right'));
  assert.equal(best('right', b(400, 110), b(150, 150)), 0, 'beside it, far off, before one a line further down');
  assert.equal(best('down', b(100, 300), b(260, 150)), 1, 'the next line before one further on that lies straight below');
  assert.equal(best('down', b(100, 150), b(260, 150)), 0, 'in the same line the one straight below');
  assert.equal(best('up', b(0, 40, 300, 30), b(100, 0)), 0, 'a broad one above');
  assert.equal(best('left', b(200, 100), b(100, 200)), -1, 'nothing there');
});
