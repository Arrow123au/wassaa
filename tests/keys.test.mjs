// Tests for the keyboard (js/core/keys.js) and the pictures of its keys (js/ui/padglyph.js) — node --test tests/keys.test.mjs
// How the game is played with keyboard and mouse: tests/keys.e2e.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { on } from '../js/core/events.js';
import { KEY_MAP, Keys, cleanKeyMap, codeOf, keyFits, keyName, keySpoken } from '../js/core/keys.js';
import { defaultSettings, migrate, newProfile } from '../js/game/profile.js';

const ACTS = Object.keys(KEY_MAP);
const whole = (m, why) => {
  assert.deepEqual(Object.keys(m), ACTS, why + ': every action, in the order of the table');
  assert.equal(new Set(Object.values(m)).size, ACTS.length, why + ': no key twice');
  for (const a of ACTS) assert.ok(keyFits(m[a], a), why + ': ' + a + ' ' + m[a]);
};

test('as made: every action has a key of its own, V is the call, no Ctrl; some keys do a thing as well', () => {
  whole(KEY_MAP, 'as made');
  Keys.setOptions({ map: null });
  assert.deepEqual(['KeyV', 'ControlLeft', 'AltLeft', 'F5', '', 'constructor'].map(Keys.actionOf), ['call', '', '', '', '', '']);
  for (const [code, act] of Object.entries({ ArrowUp: 'up', ShiftRight: 'sprint', KeyX: 'sneak', KeyE: 'interact', Space: 'interact', KeyH: 'heal', KeyT: 'throwNext', KeyI: 'inventory', KeyP: 'pause', Escape: 'pause', Digit1: 'weapon1', Digit4: 'eat', KeyB: 'body', KeyN: 'guide' })) assert.equal(Keys.actionOf(code), act, code);
  assert.deepEqual([Keys.keyOf('reload'), Keys.keyOf('pause'), Keys.keyOf('nothing')], ['KeyR', 'Escape', '']);
});

test('a key given to an action: the two change places; Shift only for running, Esc and the keys of browser and system never', () => {
  Keys.setOptions({ map: null });
  let m = Keys.assign('reload', 'KeyF');
  whole(m, 'swap'); assert.deepEqual([m.reload, m.interact], ['KeyF', 'KeyR']);
  m = Keys.assign('heal', 'KeyE');
  assert.equal(m.heal, 'KeyE');
  Keys.setOptions({ map: m });
  assert.deepEqual([Keys.actionOf('KeyE'), Keys.actionOf('Digit3'), Keys.actionOf('KeyF')], ['heal', '', 'interact'], 'what a key did as well gives way');
  assert.equal(Keys.keyOf('heal'), 'KeyE');
  Keys.setOptions({ map: null });
  m = Keys.assign('sprint', 'KeyR');
  whole(m, 'running on R'); assert.equal(m.sprint, 'KeyR'); assert.ok(!/^Shift/.test(m.reload), 'nothing but running lies on Shift: ' + m.reload);
  for (const c of ['Escape', 'F1', 'F11', 'ControlLeft', 'AltRight', 'MetaLeft', 'CapsLock', 'Backquote', 'Convert', 'KanaMode', 'ContextMenu', 'BrowserBack', '', 'Unidentified', 'toString']) assert.equal(Keys.assign('reload', c), null, c);
  assert.equal(Keys.assign('reload', 'ShiftLeft'), null);
  assert.equal(Keys.assign('sprint', 'ShiftRight').sprint, 'ShiftRight');
  assert.deepEqual(Keys.assign('map', 'KeyM'), { ...KEY_MAP }, 'the key it has');
});

test('a saved assignment is repaired: nothing twice, nothing unknown, nothing without a key', () => {
  assert.deepEqual(cleanKeyMap(null), { ...KEY_MAP });
  for (const m of [undefined, {}, [], 'x', 7, { reload: null }, { reload: 'KeyG', throw: 'KeyG' }, { reload: 'F5', map: 'Escape' }, { up: 'KeyS', down: 'KeyS', left: 'KeyS' }, { heal: 'ShiftLeft', sprint: 'ShiftLeft' }, { nonsense: 'KeyA' }, { reload: { a: 1 } },
    Object.fromEntries(ACTS.map((a) => [a, 'KeyZ'])), Object.fromEntries(ACTS.map((a, i) => [a, KEY_MAP[ACTS[(i + 1) % ACTS.length]]]))]) whole(cleanKeyMap(m), JSON.stringify(m));
  assert.equal(cleanKeyMap({ reload: 'KeyG' }).reload, 'KeyG', 'what the player chose stays …');
  assert.notEqual(cleanKeyMap({ reload: 'KeyG' }).throw, 'KeyG', '… and what had it moves away');
  const { call, ...before } = KEY_MAP, old = cleanKeyMap({ ...before, heal: call });          // a save from before the calls, of somebody who had put 回復 on the V that was free then
  whole(old, 'an older save'); assert.equal(old.heal, 'KeyV'); assert.ok(!Object.values(before).includes(old.call), 'the call gets a key that nothing else has: ' + old.call);
});

test('what is printed on the keys: by their place, or as the keyboard says', () => {
  for (const [c, n] of [['KeyR', 'R'], ['Digit4', '4'], ['Space', 'スペース'], ['ShiftLeft', 'Shift'], ['Escape', 'Esc'], ['Numpad3', 'Num3'], ['ArrowUp', ''], ['Lang1', '']]) assert.equal(keyName(c), n, c);
  for (const a of ACTS) assert.ok(keySpoken(KEY_MAP[a]), a);
  assert.equal(keySpoken('ArrowLeft'), '左矢印');
  Keys.tell('KeyQ', 'a'); Keys.tell('KeyW', 'z'); Keys.tell('KeyR', 'к'); Keys.tell('Digit1', '&'); Keys.tell('Semicolon', 'm'); Keys.tell('KeyT', 'Dead'); Keys.tell('Space', ' ');
  assert.deepEqual(['KeyQ', 'KeyW', 'KeyR', 'Digit1', 'Semicolon', 'KeyT', 'Space'].map(keyName), ['A', 'Z', 'R', '1', 'M', 'T', 'スペース'], 'a French keyboard; a Cyrillic letter stays Latin, a digit a digit');
  Keys.tell('KeyQ', 'q'); Keys.tell('KeyW', 'w'); Keys.tell('Semicolon', ';');
  assert.deepEqual([codeOf({ code: 'KeyA', key: 'Process' }), codeOf({ code: '', key: 'Esc' }), codeOf({ code: '', key: 'Unidentified' })], ['KeyA', 'Escape', '']);
});

test('settings: the defaults, an old save gets them, a new assignment is told to the screen', () => {
  const d = defaultSettings();
  assert.deepEqual([d.keyMap, d.keySigns], [null, true]);
  const old = newProfile();
  delete old.settings.keyMap; delete old.settings.keySigns; old.settings.vol = 0.3;
  const p = migrate(JSON.parse(JSON.stringify(old)));
  assert.deepEqual([p.settings.keyMap, p.settings.keySigns, p.settings.vol], [null, true, 0.3]);
  p.settings.keyMap = { reload: 'KeyZ' };
  assert.deepEqual(migrate(JSON.parse(JSON.stringify(p))).settings.keyMap, { reload: 'KeyZ' });
  let n = 0; const off = on('pad_signs', () => { n++; });
  Keys.setOptions({ map: p.settings.keyMap }); assert.equal(n, 1); assert.equal(Keys.keyOf('reload'), 'KeyZ');
  Keys.setOptions({ map: null }); off();
});
