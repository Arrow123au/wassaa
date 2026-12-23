// The keyboard: which key does what in a raid (KEY_MAP, or the player's own assignment), what is printed on the keys, and whether keyboard
// or mouse were the last thing in the player's hands. input.js asks actionOf() for every key, the pictures come from ui/padglyph.js, the
// table of the settings from ui/settingsui.js, the menus have keys of their own (ui/padnav.js).
// Keys go by KeyboardEvent.code, the place on the keyboard: so they work with a Japanese IME switched on and on JIS, US and French keyboards.
// Importing this file does nothing.
import { emit } from './events.js';

/** What each key does in a raid, unless the player has changed it (settings.keyMap). The mouse fires and aims; Esc is always `pause`. */
export const KEY_MAP = Object.freeze({
  up: 'KeyW', left: 'KeyA', down: 'KeyS', right: 'KeyD', sprint: 'ShiftLeft', sneak: 'KeyC', interact: 'KeyF', reload: 'KeyR',
  weapon1: 'Digit1', weapon2: 'Digit2', swap: 'KeyQ', heal: 'Digit3', eat: 'Digit4', throw: 'KeyG', throwNext: 'Digit5',
  inventory: 'Tab', body: 'KeyB', map: 'KeyM', guide: 'KeyN',
});
/** What these keys do as well, as long as nothing else has been put on them. KeyV is kept free for what is to come. */
const ALSO = Object.freeze({
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', ShiftRight: 'sprint', KeyX: 'sneak', KeyE: 'interact', Space: 'interact',
  KeyH: 'heal', KeyT: 'throwNext', KeyI: 'inventory', KeyP: 'pause',
});
/** Given to an action that has lost its key and cannot have the one that is free. */
const SPARE = ['KeyZ', 'KeyL', 'KeyO', 'KeyU', 'KeyK', 'KeyJ', 'KeyY', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0', 'Minus', 'Comma', 'Period', 'Slash', 'Enter', 'Backspace', 'KeyV'];
// Not here: Esc, F1 to F12 and Ctrl, Alt, Cmd (the browser's and the system's), 半角/全角 (Backquote) and the other keys of an IME
const USABLE = /^(Key[A-Z]|Digit\d|Numpad(\d|Add|Subtract|Multiply|Divide|Decimal|Enter)|Arrow(Up|Down|Left|Right)|Space|Tab|Enter|Backspace|Delete|Insert|Home|End|PageUp|PageDown|Minus|Equal|BracketLeft|BracketRight|Backslash|Semicolon|Quote|Comma|Period|Slash|IntlRo|IntlYen|IntlBackslash)$/;
const SHIFT = /^Shift(Left|Right)$/;
/** e.key where e.code is empty (some virtual keyboards). */
const BY_KEY = { Escape: 'Escape', Esc: 'Escape', Tab: 'Tab', Enter: 'Enter', ' ': 'Space', ArrowUp: 'ArrowUp', ArrowDown: 'ArrowDown', ArrowLeft: 'ArrowLeft', ArrowRight: 'ArrowRight', Shift: 'ShiftLeft' };

export const codeOf = (e) => e.code || BY_KEY[e.key] || '';
/** Is a word still being converted (Japanese input)? Then Enter and Esc belong to the IME; Safari says so only by the number of the key. */
export const converting = (e) => e.isComposing || e.keyCode === 229;
/** Can the key be given to the action? Shift alone only to 走る: anywhere else it would change what the next key writes. */
export const keyFits = (code, action) => USABLE.test(code) || (action === 'sprint' && SHIFT.test(code));

/** A saved assignment, repaired: unknown names go, no key does two things, every action has one. */
export function cleanKeyMap(m) {
  const out = {}, used = new Set(), acts = Object.keys(KEY_MAP);
  for (const a of acts) { const c = m && m[a]; if (typeof c === 'string' && keyFits(c, a) && !used.has(c)) { out[a] = c; used.add(c); } }
  for (const a of acts) {
    if (out[a]) continue;
    out[a] = !used.has(KEY_MAP[a]) ? KEY_MAP[a] : SPARE.find((c) => !used.has(c));
    used.add(out[a]);
  }
  return Object.fromEntries(acts.map((a) => [a, out[a]]));
}

// ------------------------------------------------------------------ what is printed on a key
const NAMES = {
  Space: 'スペース', Tab: 'Tab', Enter: 'Enter', Escape: 'Esc', Backspace: 'Back', Delete: 'Del', Insert: 'Ins', Home: 'Home', End: 'End', PageUp: 'PgUp', PageDown: 'PgDn', ShiftLeft: 'Shift', ShiftRight: 'Shift', AltLeft: 'Alt', AltRight: 'Alt', ControlLeft: 'Ctrl', ControlRight: 'Ctrl',
  Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Backslash: '\\', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', IntlRo: '_', IntlYen: '¥', IntlBackslash: '<',
  NumpadAdd: 'Num+', NumpadSubtract: 'Num-', NumpadMultiply: 'Num*', NumpadDivide: 'Num/', NumpadDecimal: 'Num.', NumpadEnter: 'NumEnter',
};
const SPOKEN = { ArrowUp: '上矢印', ArrowDown: '下矢印', ArrowLeft: '左矢印', ArrowRight: '右矢印', Escape: 'エスケープ', ShiftLeft: 'シフト', ShiftRight: 'シフト', Tab: 'タブ', Enter: 'エンター' };
const printed = Object.create(null);          // code -> what this keyboard prints there, as far as the browser or a press has told
/** One sign that a key can carry; on the letter keys only Latin ones (a Cyrillic keyboard shows both). */
const tell = (code, s) => {
  if (typeof s !== 'string' || [...s].length !== 1 || s === ' ' || !/^(Key|Minus|Equal|Bracket|Backslash|Semicolon|Quote|Comma|Period|Slash|Intl)/.test(code)) return;
  if (code.startsWith('Key') && !/^[!-~]$/.test(s)) return;
  printed[code] = s.toUpperCase();
};

/** The name of a key for the screen: 「R」 「Shift」 「スペース」. The arrows have none: they are drawn (padglyph.js). */
export function keyName(code) {
  if (printed[code]) return printed[code];
  if (NAMES[code]) return NAMES[code];
  const m = /^(?:Key([A-Z])|Digit(\d)|Numpad(\d))$/.exec(code);
  return m ? m[1] || m[2] || 'Num' + m[3] : '';
}
/** … and for a screen reader. */
export const keySpoken = (code) => SPOKEN[code] || keyName(code);

// ------------------------------------------------------------------ the assignment, and what is in the player's hands
const state = {
  /** Keyboard or mouse were used last. */
  used: false,
  /** There is a keyboard: the main pointer is no finger, or a key has been pressed. */
  there: false,
};
let map = { ...KEY_MAP }, by = null, listening = false;
const invert = () => { by = Object.assign(Object.create(null), ALSO); for (const a in map) by[map[a]] = a; by.Escape = 'pause'; };
invert();

const writes = (t) => !!t && (t.tagName === 'INPUT' ? !/^(range|checkbox|radio|button|submit)$/.test(t.type) : t.tagName === 'TEXTAREA' || t.isContentEditable === true);

function setUsed(v) {
  if (v) state.there = true;
  if (state.used === v) return;
  state.used = v;
  emit('keys_used', { on: v });
}

export const Keys = {
  state,
  /** What a key does in a raid, '' for nothing. */
  actionOf: (code) => by[code] || '',
  /** The key of an action, as it stands in the pictures. */
  keyOf: (action) => (action === 'pause' ? 'Escape' : map[action] || ''),
  get map() { return { ...map }; },
  /** What the settings store when `action` gets the key `code`: what had it gets the one that is free now. null when it cannot have it. */
  assign(action, code) {
    if (!keyFits(code, action)) return null;
    const m = { ...map };
    for (const a in m) if (m[a] === code && a !== action) m[a] = keyFits(m[action], a) ? m[action] : null;
    m[action] = code;
    return cleanKeyMap(m);
  },
  /** What the settings say: { map: { action: code } or null }. */
  setOptions(o) {
    if (!('map' in o)) return;
    map = cleanKeyMap(o.map); invert();
    emit('pad_signs');                        // what stands on the screen about the keys may be another now
  },

  /** Listen for the hand going to the keys, the mouse or the screen; ask the browser what is printed on the keys. */
  init() {
    if (listening || typeof window === 'undefined') return;
    listening = true;
    try { setUsed(!matchMedia('(pointer: coarse)').matches); } catch (e) { /* no mouse then */ }
    window.addEventListener('keydown', (e) => {
      if (e.isTrusted === false || writes(e.target) || !codeOf(e)) return;     // the keyboard of a phone that writes into a field is none
      if (!e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey && e.key !== 'Process' && printed[e.code] === undefined && e.key && e.key.length === 1) {
        const was = keyName(e.code);
        tell(e.code, e.key);
        if (keyName(e.code) !== was) emit('pad_signs');
      }
      setUsed(true);
    }, { capture: true, passive: true });
    window.addEventListener('pointerdown', (e) => setUsed(e.pointerType === 'mouse' || !e.pointerType), { capture: true, passive: true });
    let way = 0, wayT = 0;                    // browsers make up moves of a mouse: only one that travels is meant
    window.addEventListener('pointermove', (e) => {
      if (state.used || e.pointerType !== 'mouse') return;
      if (e.timeStamp - wayT > 250) way = 0;
      wayT = e.timeStamp; way += Math.abs(e.movementX) + Math.abs(e.movementY);
      if (way > 12) { way = 0; setUsed(true); }
    }, { capture: true, passive: true });
    try {
      if (navigator.keyboard && navigator.keyboard.getLayoutMap) navigator.keyboard.getLayoutMap().then((m) => { for (const [c, s] of m) tell(c, s); emit('pad_signs'); }, () => { /* not in a frame */ });
    } catch (e) { /* the names of a US keyboard then */ }
  },
  /** For the tests: what a layout map of the browser says. */
  tell,
};
