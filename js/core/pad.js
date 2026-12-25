// The controller (PS5, and any other the browser knows). The main loop polls it once a frame, before anybody asks: the raid takes
// sticks, triggers and presses from here (input.js), the menus take presses (ui/padnav.js). A press belongs to whoever takes it
// first, so that the × that closes a menu does not open the crate behind it.
// The names are those of the PS5 controller; what is printed on the others is a matter of the pictures (ui/padglyph.js).
// Importing this file does nothing. Without a controller poll() asks the browser twice a second whether there is one.
import { emit } from './events.js';

/** Buttons by index of the "standard" layout. 17 is the click of the touch pad, which Safari does not give. */
export const PAD_NAMES = Object.freeze(['cross', 'circle', 'square', 'triangle', 'l1', 'r1', 'l2', 'r2', 'create', 'options', 'l3', 'r3', 'up', 'down', 'left', 'right', 'ps', 'touch']);
const N = PAD_NAMES.length;
const IX = Object.freeze(Object.fromEntries(PAD_NAMES.map((n, i) => [n, i])));

/** What each button does in a raid, unless the player has changed it (settings.padMap). `fire`, `aim` and `throw` are held. */
export const PAD_MAP = Object.freeze({
  fire: 'r2', aim: 'l2', throw: 'r1', heal: 'l1', interact: 'cross', sneak: 'circle', reload: 'square', swap: 'triangle',
  sprint: 'l3', throwNext: 'r3', map: 'up', inventory: 'right', body: 'down', guide: 'left', pause: 'options',
});
/** What the two buttons in the middle do as well, where the browser knows them (Safari not the touch pad) and nothing else is on them. */
const ALSO = { create: 'map', touch: 'inventory' };
const CALL = 'create';                       // … and in a raid with others the first of them calls: input.js takes the press before anything asks for the map
/** `ls` is the stick that moves and `rs` the one that aims, `l3` and `r3` their presses: with the sticks changed over they lie on the other side. */
const OTHER_SIDE = { ls: 'rs', rs: 'ls', l3: 'r3', r3: 'l3' };

const TRIGGER_ON = 0.3, TRIGGER_OFF = 0.2;   // a trigger counts as pressed above the first and as let go below the second
const BUTTON_ON = 0.5;
const SEARCH_MS = 500;                       // how often to look for a controller while there is none
const RUMBLE_GAP = 45;                       // ms between two shots felt

// ---- PS controllers that an old browser hands over as they are, without the standard layout (Firefox before 152, Chrome before 88).
// b: raw button -> name (the triggers are among them, pressed or not); a: the axes of the sticks; pad: the two axes of the d-pad,
// else it is a hat, the one axis that rests beyond 1.
const HID = ['square', 'cross', 'circle', 'triangle', 'l1', 'r1', 'l2', 'r2', 'create', 'options', 'l3', 'r3', 'ps', 'touch'];
const RAW = {
  hid: { b: HID, a: [0, 1, 2, 5] },                                                                                                   // Windows, macOS
  mac: { b: HID, a: [0, 1, 2, 3] },                                                                                                   // Firefox on macOS
  linux: { b: ['cross', 'circle', 'triangle', 'square', 'l1', 'r1', 'l2', 'r2', 'create', 'options', 'ps', 'l3', 'r3'], a: [0, 1, 3, 4], pad: 6 },
  linuxOld: { b: HID, a: [0, 1, 2, 5], pad: 6 },                                                                                      // kernel before 5.12
};

const state = {
  /** A controller is there; `used`: it was the last thing the player touched. */
  on: false, used: false,
  /** 'ps' | 'xbox' | 'nin' (what is printed on it), and its name for the settings. */
  kind: 'ps', name: '',
  /** Sticks beyond the dead zone, stretched back to 0..1, with their magnitudes; triggers 0..1. */
  lx: 0, ly: 0, lm: 0, rx: 0, ry: 0, rm: 0, l2: 0, r2: 0,
  /** Can it shake? */
  rumbles: false,
  /** Time of the last press (ms, as performance.now()). */
  t: -1e9,
};
const held = new Uint8Array(N), hit = new Uint8Array(N), since = new Float64Array(N);
const val = new Float32Array(N);

let listening = false, fresh = true, searchT = -1e9, gone = false, hatAt = -1, frozen = 0;
let gp = null;                               // the controller of the last poll (a live object in Safari, a copy in Chrome)
let opt = { dead: 0.15, swap: false, swapSticks: false, rumble: true, signs: 'auto' };
let map = { ...PAD_MAP };
let shakeT = 0, shakeEnd = 0, shakeP = 0;

const num = (x) => (typeof x === 'number' && x === x ? x : 0);
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

/** A controller of Sony, by the ids that Chrome, Firefox and Safari use. */
const isSony = (id) => /\b0?54c\b|sony|dualsense|dualshock|playstation|ps[345]\b|^wireless controller/i.test(id);

export function padKind(id = '') {
  if (isSony(id)) return 'ps';
  if (/057e|nintendo|joy-?con|switch|pro controller/i.test(id)) return 'nin';
  if (/045e|xbox|xinput|x-?input|microsoft/i.test(id)) return 'xbox';
  return 'ps';
}
export function padName(id = '') {
  if (/\b0?df2\b|dualsense edge/i.test(id)) return 'DualSense Edge';
  if (/\b0?ce6\b|dualsense/i.test(id)) return 'DualSense';
  if (/\b0?5c4\b|\b0?9cc\b|dualshock ?4/i.test(id)) return 'DUALSHOCK 4';
  return String(id).replace(/\s*\((?:standard|vendor|xinput)[^]*$/i, '').replace(/^[0-9a-f]{3,4}-[0-9a-f]{3,4}-/i, '').replace(/ extended gamepad$/i, '').trim().slice(0, 40);
}

const kindNow = (id) => (opt.signs === 'ps' || opt.signs === 'xbox' || opt.signs === 'nin' ? opt.signs : padKind(id));
/** Does ○ decide? As the player wants it; on a Nintendo controller the right one of the two is A, which decides there. */
const swapped = () => opt.swap !== (!!gp && state.kind === 'nin');

/** Which of the raw layouts, or null when the browser has put it in order. */
function rawOf(p) {
  if (p.mapping === 'standard' || !isSony(p.id || '')) return null;
  const a = p.axes.length;
  return a === 8 ? (p.buttons.length < 14 ? RAW.linux : RAW.linuxOld) : a === 7 ? RAW.mac : RAW.hid;
}

/** How far down, 0..1. `pressed` comes at a tenth of the way of a trigger: it counts only where there is no value. */
function buttonValue(b) { return typeof b === 'object' && b ? num(b.value) || (b.pressed ? 1 : 0) : num(b); }

/** The eight ways of a hat that comes as one axis: -1 is up, each step of 2/7 one eighth clockwise, beyond 1 nothing; 0 is no report yet. */
function hat(v) {
  if (v === 0 || !(v >= -1.05 && v <= 1.05)) return;
  const i = Math.round((v + 1) * 3.5);                    // 0 up, 1 up right, 2 right … 7 up left
  if (i === 7 || i <= 1) val[12] = 1;
  if (i >= 1 && i <= 3) val[15] = 1;
  if (i >= 3 && i <= 5) val[13] = 1;
  if (i >= 5) val[14] = 1;
}

const axis = [0, 0, 0, 0];
/** Fill val[] and axis[] from a controller. */
function readRaw(p) {
  const raw = rawOf(p), bt = p.buttons, ax = p.axes;
  val.fill(0);
  if (!raw) {
    const n = Math.min(bt.length, N);
    for (let i = 0; i < n; i++) val[i] = buttonValue(bt[i]);
    for (let i = 0; i < 4; i++) axis[i] = num(ax[i]);
    return;
  }
  for (let i = 0; i < raw.b.length && i < bt.length; i++) val[IX[raw.b[i]]] = buttonValue(bt[i]);
  for (let i = 0; i < 4; i++) axis[i] = num(ax[raw.a[i]]);
  if (raw.pad) { const x = num(ax[raw.pad]), y = num(ax[raw.pad + 1]); val[14] = x < -0.5 ? 1 : 0; val[15] = x > 0.5 ? 1 : 0; val[12] = y < -0.5 ? 1 : 0; val[13] = y > 0.5 ? 1 : 0; return; }
  if (hatAt < 0) for (let i = 4; i < ax.length; i++) if (num(ax[i]) > 1.1) hatAt = i;
  if (hatAt >= 0) hat(num(ax[hatAt]));
}

function stick(x, y, side) {
  const m = Math.sqrt(x * x + y * y), d = opt.dead;
  let k = 0;
  if (m > d) k = Math.min(1, (m - d) / Math.max(0.05, 0.95 - d)) / m;      // full a little before the rim: worn sticks do not reach it
  if (side) { state.rx = x * k; state.ry = y * k; state.rm = Math.min(1, m * k); }
  else { state.lx = x * k; state.ly = y * k; state.lm = Math.min(1, m * k); }
}

function still() {
  held.fill(0); hit.fill(0);
  state.lx = state.ly = state.lm = state.rx = state.ry = state.rm = state.l2 = state.r2 = 0;
}

/** The controller to listen to: the one with something pressed, then the one of the last frame, then one in standard layout. */
function choose() {
  let list = null;
  try { list = navigator.getGamepads ? navigator.getGamepads() : null; } catch (e) { list = null; }
  if (!list) return null;
  let best = null, score = -1;
  for (let i = 0; i < list.length; i++) {
    const p = list[i];
    if (!p || p.connected === false || !p.buttons || !p.axes || p.buttons.length < 8) continue;
    let s = (gp && p.index === gp.index ? 2 : 0) + (p.mapping === 'standard' ? 1 : 0);
    for (let k = 0; k < p.buttons.length && s < 4; k++) if (buttonValue(p.buttons[k]) > BUTTON_ON) s += 4;
    if (s > score) { score = s; best = p; }
  }
  return best;
}

function setUsed(v) {
  if (state.used === v) return;
  state.used = v;
  if (typeof document !== 'undefined' && document.body) document.body.classList.toggle('pad', v);
  emit('pad_used', { on: v });
}

function lost() {
  const was = state.used;
  gp = null; fresh = true; hatAt = -1; state.on = false; state.rumbles = false;
  still();
  setUsed(false);
  emit('pad', { on: false, used: was, name: state.name });
}

export const Pad = {
  state,
  /** The main loop polls (js/main.js). Where there is none (the pages of the tests), input.js does it. */
  driven: false,

  /** Listen for controllers coming and going, and for the hand going back to the screen, the mouse or the keys. */
  init() {
    if (listening || typeof window === 'undefined') return;
    listening = true;
    window.addEventListener('gamepadconnected', () => { searchT = -1e9; });
    window.addEventListener('gamepaddisconnected', (e) => { if (gp && e.gamepad && e.gamepad.index === gp.index) gone = true; });
    // Safari stops the reports of a page that loses the focus and leaves the last one standing: a stick would stay pushed for ever
    const freeze = () => { still(); fresh = true; frozen = gp ? num(gp.timestamp) : 0; };
    window.addEventListener('blur', freeze);
    document.addEventListener('visibilitychange', freeze);
    const other = (e) => { if (state.used && e.isTrusted !== false) setUsed(false); };
    window.addEventListener('pointerdown', other, { capture: true, passive: true });
    window.addEventListener('keydown', other, { capture: true, passive: true });
    // a mouse has to be meant: a table that shakes, or the touch pad of the controller itself (a mouse on some computers), is not
    let way = 0, wayT = 0;
    window.addEventListener('pointermove', (e) => {
      if (!state.used || e.pointerType !== 'mouse') return;
      if (e.timeStamp - wayT > 250) way = 0;
      wayT = e.timeStamp; way += Math.abs(e.movementX) + Math.abs(e.movementY);
      if (way > 40) { way = 0; other(e); }
    }, { capture: true, passive: true });
  },

  /** What the settings say: { dead 0.05..0.4, swap: ○ decides, swapSticks, rumble, signs 'auto' | 'ps' | 'xbox' | 'nin', map: { action: button } }. */
  setOptions(o) {
    if (o.dead !== undefined) opt.dead = Math.min(0.4, Math.max(0.05, +o.dead || 0.15));
    if (o.swap !== undefined) opt.swap = !!o.swap;
    if (o.swapSticks !== undefined) opt.swapSticks = !!o.swapSticks;
    if (o.rumble !== undefined) opt.rumble = !!o.rumble;
    if (o.signs !== undefined) opt.signs = o.signs;
    if ('map' in o) map = cleanMap(o.map);
    if (gp) state.kind = kindNow(gp.id);
    emit('pad_signs');                                           // what stands on the screen about the buttons may be another now
  },

  /** Once a frame. */
  poll(t = now()) {
    if (!gp && t - searchT < SEARCH_MS) return;
    searchT = t;
    hit.fill(0);
    const p = gone ? null : choose();
    gone = false;
    if (!p) { if (gp) lost(); return; }
    if (!gp || p.id !== gp.id) {
      state.kind = kindNow(p.id); state.name = padName(p.id); fresh = true;
      const first = !gp;
      gp = p; state.on = true;
      state.rumbles = canShake(p);
      if (first) emit('pad', { on: true, name: state.name });
    }
    gp = p;
    if (frozen) { if (num(p.timestamp) === frozen) return; frozen = 0; }
    readRaw(p);
    const s = opt.swapSticks ? 2 : 0;
    if (s) { const q = val[10]; val[10] = val[11]; val[11] = q; }
    stick(axis[s], axis[s + 1], 0); stick(axis[2 - s], axis[3 - s], 1);
    state.l2 = val[6]; state.r2 = val[7];
    let any = state.lm > 0.25 || state.rm > 0.25;
    for (let i = 0; i < N; i++) {
      const trig = i === 6 || i === 7, on = trig ? val[i] > (held[i] ? TRIGGER_OFF : TRIGGER_ON) : val[i] > BUTTON_ON;
      if (on && !held[i]) { since[i] = state.t = t; if (!fresh) hit[i] = 1; any = true; }    // the press that wakes it up does nothing else
      held[i] = on ? 1 : 0;
    }
    fresh = false;
    if (any) setUsed(true);
  },

  /** Is the button down? For how long (ms)? */
  held(name) { return held[IX[name]] === 1; },
  heldFor(name, t = now()) { const i = IX[name]; return held[i] ? t - since[i] : 0; },
  /** Was it pressed in this frame? take() also uses the press up. */
  hit(name) { return hit[IX[name]] === 1; },
  take(name) { const i = IX[name], v = hit[i] === 1; hit[i] = 0; return v; },
  /** Use up every press of this frame. */
  takeAll() { hit.fill(0); },
  /** The first button pressed in this frame, '' for none (settings: "press the button for …"). */
  anyHit() { for (let i = 0; i < N; i++) if (hit[i]) return PAD_NAMES[i]; return ''; },

  /** The button that decides and the one that goes back: × and ○, or the other way round. */
  get ok() { return swapped() ? 'circle' : 'cross'; },
  get back() { return swapped() ? 'cross' : 'circle'; },
  /** What calls off a throw while it is held: the button that goes back, or the one that decides where the throw itself lies on that. */
  get off() { return this.buttonOf('throw') === this.back ? this.ok : this.back; },
  /** Where a stick or its press is on the controller itself, for the pictures. */
  real(name) { return (opt.swapSticks && OTHER_SIDE[name]) || name; },
  /** What each action has been given (a copy), and what the settings store when `action` gets `button`: the two change places. */
  get map() { return { ...map }; },
  assign(action, button) {
    const m = { ...map }, b = swapped() && (button === 'cross' || button === 'circle') ? (button === 'cross' ? 'circle' : 'cross') : button;
    for (const a in m) if (m[a] === b) m[a] = m[action];
    m[action] = b;
    return m;
  },
  /** The button of a raid action ('fire', 'reload' …), '' for a call where the player has put something else on it. ○ and × change places with the choice above. */
  buttonOf(action) {
    const b = action !== 'call' ? map[action] : Object.values(map).includes(CALL) ? '' : CALL;
    return !swapped() ? b : b === 'cross' ? 'circle' : b === 'circle' ? 'cross' : b;
  },
  /** Was the action's button, or the one in the middle that does it too, pressed? Uses the press up. */
  takeFor(action) {
    if (this.take(this.buttonOf(action))) return true;
    for (const b in ALSO) if (ALSO[b] === action && !Object.values(map).includes(b) && this.take(b)) return true;
    return false;
  },

  /**
   * Shake it, if it can, is in use and the player wants it.
   * @param {string|number|number[]} what a name of RUMBLE, ms, or a pattern as for navigator.vibrate: ms on, off, on …
   * @param {number} [k] how strong, 1 = as it stands in RUMBLE
   */
  rumble(what, k = 1) {
    if (!opt.rumble || !state.used || !gp) return false;
    if (Array.isArray(what)) { for (let i = 0, at = 0; i < what.length; at += what[i++]) if (!(i % 2)) setTimeout(shake, at, what[i] + 15, 0.4 * k, 0.4 * k); return true; }
    const e = typeof what === 'number' ? [Math.max(20, what), 0, 0.25] : RUMBLE[what];
    if (!e) return false;
    if (what === 'fire') { const t = now(); if (t - shakeT < RUMBLE_GAP) return false; shakeT = t; }
    return shake(e[0], e[1] * k, e[2] * k);
  },
};

function shake(ms, strong, weak) {
  strong = Math.min(1, strong); weak = Math.min(1, weak); ms = Math.min(2000, ms);
  const t = now(), p = strong + weak;
  if (t < shakeEnd && p < shakeP * 0.9) return false;        // each new one ends the one that runs: a weaker one waits for nothing
  shakeEnd = t + ms; shakeP = p;
  try {
    const v = gp && gp.vibrationActuator, h = gp && gp.hapticActuators && gp.hapticActuators[0];
    const r = v && v.playEffect ? v.playEffect('dual-rumble', { startDelay: 0, duration: ms, strongMagnitude: strong, weakMagnitude: weak }) : h && h.pulse ? h.pulse(Math.max(strong, weak), ms) : null;
    if (r && r.catch) r.catch(() => {});
    return !!r;
  } catch (e) { return false; }   // no shaking then
}

/** ms, slow heavy motor, quick light motor */
const RUMBLE = {
  fire: [55, 0.35, 0.6], hit: [40, 0, 0.45], hurt: [170, 0.85, 0.5], pickup: [30, 0, 0.3], extract: [420, 0.45, 0.45], error: [90, 0.3, 0],
  tick: [18, 0, 0.18], boom: [380, 1, 0.7], beat: [70, 0.35, 0],
};

function canShake(p) { try { return !!((p.vibrationActuator && p.vibrationActuator.playEffect) || (p.hapticActuators && p.hapticActuators[0])); } catch (e) { return false; } }

/** A saved assignment, repaired: unknown names go, no button does two things, everything has one. The PS button belongs to the system. */
export function cleanMap(m) {
  const out = {}, used = new Set();
  for (const a of Object.keys(PAD_MAP)) { const b = m && m[a]; if (PAD_NAMES.includes(b) && b !== 'ps' && !used.has(b)) { out[a] = b; used.add(b); } }
  for (const a of Object.keys(PAD_MAP)) {
    if (out[a]) continue;
    const b = !used.has(PAD_MAP[a]) ? PAD_MAP[a] : PAD_NAMES.find((n) => n !== 'ps' && n !== 'touch' && n !== 'create' && !used.has(n));
    out[a] = b; used.add(b);
  }
  return out;
}
