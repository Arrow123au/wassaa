// FOGLINE input (input agent): floating twin-stick touch controls + contextual buttons, keyboard/mouse
// and the controller (pad.js), merged into one live `Input.state` object.
//
// Integration (raid screen):
//   Input.init(raidRootEl)        once (idempotent). Builds <div class="tc-layer"> inside the root
//                                 (root: position:relative/absolute, full screen, holds <canvas> + HUD).
//   every frame: Input.update(dt) BEFORE the simulation, then raid.update(dt, Input); the HUD/main loop
//                                 calls Input.setButton(...) (cheap: DOM is touched only on change).
//   overlays open: Input.enable(false); closed: Input.enable(true).
// Styles live in css/input.css (class prefix tc-). Coordinates are CSS px relative to the root's top-left, screen axes (+x right,
// +y down): of the page the controls are laid out in (scale.js), only state.mouse counts in px of the window, as the world does. The module touches the DOM only from init() on, so importing it is
// side-effect free. update() does not allocate (DOM transform strings are built only when a stick moves).
import { clamp } from './util.js';
import { Pad } from './pad.js';
import { Keys, codeOf } from './keys.js';
import { on as listen } from './events.js';
import { lay } from './scale.js';

/* ------------------------------------------------------------------------------------------------
 * Tunables. Lengths are CSS px at control scale 1 (multiplied by the effective layout scale).
 * ---------------------------------------------------------------------------------------------- */
const STICK_BASE = 128;          // stick base diameter
const STICK_KNOB = 56;           // knob diameter
const STICK_RADIUS = 52;         // knob travel for full deflection (magnitude 1)
const DEAD_ZONE = 0.10;          // move stick radial dead zone (fraction of STICK_RADIUS)
const FOLLOW_SLACK = 20;         // finger further than radius + slack drags the stick origin along
const SNEAK_EDGE = 0.45;         // move magnitude below this = sneak (player.js); drawn as an inner ring
const SPRINT_EDGE = 0.85;        // auto-sprint: magnitude above this ...
const SPRINT_HOLD = 0.25;        // ... held this long (s)
const SPRINT_EXIT = 0.70;        // auto-sprint ends (and a cancelSprint() block clears) below this magnitude
const SPRINT_REST = 0.2;         // s without moving that end a sprint switched on: turning round passes through the middle of the stick (a finger that lifts ends it at once)
const LOCK_DIST = 92;            // sprint-lock chevron target: centre this far above the move base centre
const LOCK_R = 22;               // ... radius; the finger inside it locks sprint until the stick is released
const LOCK_LANE = 15;            // deg either side of straight up where the base does not drag-follow
const AIM_ACTIVE = 0.12;         // aim stick magnitude for aimActive
const FIRE_RING = 0.62;          // aim magnitude at/after which fire = true (drawn as the fire ring)
const FIRE_HYST = 0.04;          // fire releases below FIRE_RING - FIRE_HYST (no chatter on the ring)
const AIM_LINGER = 0.20;         // s aimActive stays on (fire off) after the aim finger lifts or the right stick is let go
const TAP_TIME = 180;            // ms: an aim-zone touch shorter than this ...
const TAP_MOVE = 12;             // px: ... that moved less than this = pressed('tapshot')
const MOVE_ZONE_W = 0.45;        // landscape move zone: near 45% of the width ...
const MOVE_ZONE_H = 0.75;        // ... x lower 75% of the height
const AIM_ZONE_W = 0.45;         // landscape aim zone: far 45% of the width ...
const AIM_ZONE_H = 0.65;         // ... x lower 65%
const PORTRAIT_ZONE_H = 0.45;    // portrait: both sticks in the lower 45%, split at the centre line
const BTN = 64;                  // reload / swap / heal
const BTN_INTERACT = 76;         // contextual interact
const BTN_SMALL = 52;            // sprint / sneak toggles
const BTN_THROW = 54;            // throw: tap = ahead, drag = aim
const BTN_NEXT = 40;             // the chip beside it: another kind of throwable
const NEXT_MIN = 36;             // ... never drawn smaller than this
const THROW_GAP = 9;             // from the throw button to 回復 and 調べる
const BTN_TOP = 48;              // inventory / map / call
const BTN_PAUSE = 44;            // pause
const HIT_PAD = 6;               // hit circle extends this far beyond the visual circle
const HIT_MIN_R = 22;            // ... and is never smaller than a 44 px target
const SCALE_MIN = 0.66;          // small controls on a small screen: no smaller than this, or the words leave their buttons
const EDGE = 12;                 // thumb-control margin from the safe-area edges
const TOP_EDGE = 10;             // margin of the corner system buttons
const GAP = 10;                  // min gap between neighbouring buttons in a cluster
const NOOK = 5;                  // ... and round 合図, where there is little room for it
const HUD_TOP_LEFT_H = 80;       // reserved HUD block (top-left, right of pause): controls stay below it
const HUD_BOTTOM_W = 280;        // reserved bottom-centre HUD strip (weapon / ammo): idle hints keep out
const HUD_BOTTOM_H = 64;
const TAB_W = 480, TAB_H = 880;  // a tablet: upright at least this large (px of the page) ...
const TAB_LOW = 690;             // ... lying at least this high. Two hands hold it by its edges, so the controls lie higher and a little further in
const TAB_SCALE = 1.15;          // ... and are this much larger
const TAB_EDGE = 28;             // ... buttons this far from the edge
const TAB_STICK = 32;            // ... the resting place of the sticks this far
const TAB_LIE = 0.66, TAB_UP = 0.76;   // ... with its middle at this part of the height: lying, upright
const CORNER = 194;              // landscape: reload centre this far above the bottom (corner left to the aim stick)
const THROW_FULL = 84;           // the throw drag: a finger this far from the button's centre = the whole range ...
const THROW_LEAST = 0.16;        // ... just off the rim = this much of it (below 0.12 the simulation picks the target itself)
const THROW_OUT = 4;             // the finger leaves the button this far beyond the rim ...
const THROW_BACK = 2;            // ... and calls the throw off when it is back this far inside it
const THROW_EDGE = 4;            // beside a screen edge the whole range is reached this far from it
const RING_REACH = 70;           // the ring of the calls: the mouse is a stick there, with its rim this far (px) from where it was when the ring opened; beyond that the middle comes along
const RING_MOVED = 0.45;         // ... and the right stick chooses once it is this far (1 = to the rim) from where it was then: it may still have been aiming
const PAD_AIM = 0.25;            // right stick magnitude for aimActive (its dead zone is already off, pad.js)
const PAD_FALL = 5;              // the right stick coming in faster than this (whole ways a second) has been let go: a throw stays aimed where it was ...
const PAD_SETTLE = 0.08;         // ... until it has been still, or on its way out, for this long (s)
const PRESS_TTL = 1000;          // ms an unconsumed press stays pending
const WHEEL_STEP = 40;           // accumulated wheel delta (px) per swap
const WHEEL_GAP = 220;           // ms min between wheel swaps
const WHEEL_REST = 160;          // ms without the wheel after which it begins anew
const WHEEL_FLOW = 60;           // ms between the steps of a swipe on a trackpad, which come with every frame: at most; the notches of a wheel lie further apart
const FIRE_HAPTIC_GAP = 60;      // ms min between 'fire' vibrations
const ENABLE_GRACE = 300;        // ms after re-enabling (an overlay closed): no tap-shot, no fire start
const TWIN = 400;                // ms: so soon after a finger has opened the words of the calls or said one, another tap there is the second half of that one (as in dialog.js) ...
const SPOT = 48;                 // ... there: so near (px) to the word it has said; or on their button, whatever lies over it by then
const HAPTIC_NAMED = { fire: 8, hit: 15, hurt: 40, pickup: 10, extract: [30, 50, 30], error: [20, 40, 20], tick: 6 };

/** Every action pressed() knows. */
const ACTIONS = Object.freeze(['reload', 'interact', 'swap', 'weapon1', 'weapon2', 'heal', 'eat', 'throw', 'throwNext', 'inventory', 'map', 'body', 'guide', 'pause', 'sprint', 'sneak', 'tapshot']);
/** Actions that the keyboard still registers while disabled (so the same key closes an overlay). */
const SYSTEM = { inventory: 1, map: 1, pause: 1 };

// Keyboard: which key does what is said in keys.js (KEY_MAP, or the player's own assignment). These are held; `throw` aims at the cursor,
// letting go throws, Esc or the right mouse button calls it off. All others are presses.
const KEY_DIR = { up: 0, down: 1, left: 2, right: 3 };
const SNEAK_HOLD = 250;          // ms: held longer than this, the key for the quiet step counts only as long as it is held

// Controller: which button does what is said in pad.js (PAD_MAP, or the player's own assignment). `fire`, `aim` and `throw` are held;
// the throw is aimed with the right stick and thrown by letting go, and the button that goes back in the menus (○) calls it off (Pad.off).
const PAD_PRESS = ['interact', 'sneak', 'reload', 'inventory', 'heal', 'swap', 'map', 'body', 'guide', 'pause', 'sprint', 'throwNext'];

// Button visuals: [action, size, caption]. Captions are short Japanese labels inside the circle.
const BTN_DEFS = [
  ['reload', BTN, 'リロード'], ['swap', BTN, '持替'], ['heal', BTN, '回復'], ['interact', BTN_INTERACT, '調べる'],
  ['throw', BTN_THROW, '投げる'], ['throwNext', BTN_NEXT, ''],
  ['sprint', BTN_SMALL, '走る'], ['sneak', BTN_SMALL, '忍び足'],
  ['inventory', BTN_TOP, '所持品'], ['map', BTN_TOP, '地図'], ['pause', BTN_PAUSE, ''],
];
const BTN_CALL = ['call', BTN_TOP, '合図'];                           // only while somebody has lent the calls (lendCalls)
const CONTEXTUAL = { interact: 1, throw: 1, throwNext: 1 };          // shown by the HUD when there is something to do
const MIRRORED = ['reload', 'swap', 'heal', 'interact', 'throw', 'throwNext', 'sprint', 'sneak'];   // left-handed layout

// Stroke icons, 24x24 viewBox, drawn with currentColor (no emoji, no fills).
const ICONS = {
  reload: '<path d="M18.06 8.5A7 7 0 1 1 12 5"/><path d="M9.3 2.3 12 5l-2.7 2.7"/>',
  swap: '<path d="M4.8 8.4h13.4"/><path d="M15 5.2l3.2 3.2-3.2 3.2"/><path d="M19.2 15.6H5.8"/><path d="M9 12.4l-3.2 3.2L9 18.8"/>',
  heal: '<rect x="4" y="4" width="16" height="16" rx="3.6"/><path d="M12 8.1v7.8M8.1 12h7.8"/>',
  sprint: '<path d="M6.4 12.4 12 6.8l5.6 5.6"/><path d="M6.4 18.2 12 12.6l5.6 5.6"/>',
  sneak: '<circle cx="15.7" cy="5.3" r="2.1"/><path d="M13.6 8.3c-2.6.5-4.6 2.1-5.4 4.8"/>' +
    '<path d="M12.9 9.6l2.3 3.1 2.7.5"/><path d="M8.2 13.1l4.7 1.8-.8 4.7h2.5"/><path d="M8.2 13.1l-2 4.2-2.6 2.2"/>' +
    '<path d="M3 21.4h18" opacity=".45"/>',
  inventory: '<path d="M6.4 9.7A3.7 3.7 0 0 1 10.1 6h3.8a3.7 3.7 0 0 1 3.7 3.7v8.9a1.5 1.5 0 0 1-1.5 1.5H7.9a1.5 1.5 0 0 1-1.5-1.5z"/>' +
    '<path d="M9.6 6V4.9A1.9 1.9 0 0 1 11.5 3h1a1.9 1.9 0 0 1 1.9 1.9V6"/><path d="M6.4 11.4h11.2"/><path d="M9.2 14.2h5.6v3.4H9.2z"/>',
  map: '<path d="M3.6 6.3 9 4.2l6 2.1 5.4-2.1v13.5L15 19.8l-6-2.1-5.4 2.1z"/><path d="M9 4.2v13.5M15 6.3v13.5"/>',
  pause: '<path d="M9 6.4v11.2M15 6.4v11.2" stroke-width="2.6"/>',
  call: '<path d="M6 21.2V3.6"/><path d="M6 4.9c2.6-1.5 5.1 1.4 7.6.3 1.7-.8 3.2-.9 4.9-.3v8.3c-1.7-.6-3.2-.5-4.9.3-2.5 1.1-5-1.8-7.6-.3"/>',
  throw: '<path d="M7.2 15.4C8 9.6 11.9 6.3 18 6.2"/><path d="M14.9 3 18.2 6.2 15 9.5"/><circle cx="6.6" cy="18.4" r="2.6"/>',
  throwNext: '<path d="M5.4 8.6h12"/><path d="M14.2 5.2l3.4 3.4-3.4 3.4"/><path d="M18.6 15.8h-12"/><path d="M9.8 12.4l-3.4 3.4 3.4 3.4"/>',
  cancel: '<path d="M6.8 6.8l10.4 10.4M17.2 6.8 6.8 17.2"/>',
  interact: '<path d="M8.4 12.3V6.5a1.4 1.4 0 0 1 2.8 0v4.7"/><path d="M11.2 11V4.9a1.4 1.4 0 0 1 2.8 0v6.2"/>' +
    '<path d="M14 11.2V6.7a1.4 1.4 0 0 1 2.8 0v6.5c0 3.9-2.4 6.9-5.9 6.9-2.5 0-3.9-1-5.2-3.1l-2.1-3.4a1.5 1.5 0 0 1 2.5-1.6l1.6 2"/>',
};

const RING_C = 2 * Math.PI * 46;           // progress ring circumference (viewBox 100, r 46)
const RING_DASH = [];                       // precomputed stroke-dashoffset strings, index = round(p*100)
for (let i = 0; i <= 100; i++) RING_DASH.push((RING_C * (1 - i / 100)).toFixed(2));
const COS_LANE = Math.cos(LOCK_LANE * Math.PI / 180);

/* ------------------------------------------------------------------------------------------------
 * Module state
 * ---------------------------------------------------------------------------------------------- */
/** Live input state (same object identity forever). See README of Input below. */
const state = {
  move: { x: 0, y: 0 }, moveMag: 0,
  aim: { x: 0, y: 0 }, aimActive: false, aimMag: 0,
  fire: false, fireEdge: false,
  sprint: false, sneak: false,
  throwAim: { on: false, x: 0, y: 0 },
  mouse: { x: 0, y: 0, active: false },
  touch: false, pad: false,      // what is in the player's hands: the screen, the controller, else keys and mouse
  on: true,                      // false while an overlay has the hands (enable)
};

let inited = false;
let root = null, layer = null, ctl = null, probe = null, ro = null;
let enabled = true;
let touchMode = false;
let showOnDesktop = false;
let leftHanded = false;
let userScale = 1;
let ctlOpacity = 1;
let hapticsOn = true;
let lastFireHaptic = 0;
let enableT = 0;                 // nowMs() of the last enable(true) after a disabled spell
let graceUntil = 0;              // ... + ENABLE_GRACE: impatient taps on 再開 / × must not shoot

const rect = { left: 0, top: 0 };
let rectTimer = 0;

/** Layout info (live, read-only for callers): positions of every control in root CSS px. */
const layoutInfo = {
  w: 0, h: 0, portrait: false, leftHanded: false, scale: 1,
  safe: { l: 0, r: 0, t: 0, b: 0 },
  moveZone: { x: 0, y: 0, w: 0, h: 0 },
  aimZone: { x: 0, y: 0, w: 0, h: 0 },
  hints: { move: { x: 0, y: 0, r: 0 }, aim: { x: 0, y: 0, r: 0 } },
  stick: { base: STICK_BASE, knob: STICK_KNOB, radius: STICK_RADIUS },
  /** action -> { x, y (centre), r (visual radius), size, hitR, visible, enabled } */
  buttons: {},
};

// ---- buttons
const btns = [];
const btnBy = Object.create(null);
function newBtn([action, size, caption]) {
  const b = {
    action, base: size, caption,
    el: null, face: null, cap: null, badgeEl: null, ringC: null, picEl: null,
    x: 0, y: 0, size, r: size / 2, hitR: Math.max(HIT_MIN_R, size / 2 + HIT_PAD),
    // external (setButton) state
    visible: !CONTEXTUAL[action], enabled: true, label: null, badge: null, extActive: false, pIdx: 0, highlight: false, img: null, tone: '',
    // internal
    downN: 0, denyT: 0, intActive: false,
    // applied DOM flags
    fHide: false, fDis: false, fAct: false, fDown: false, fHl: false, fDeny: false, fProg: false, fBadge: false, fPic: false, fTone: '',
    info: { x: 0, y: 0, r: size / 2, size, hitR: 0, visible: !CONTEXTUAL[action], enabled: true },
  };
  btns.push(b);
  btnBy[action] = b;
  layoutInfo.buttons[action] = b.info;
  return b;
}
for (const d of BTN_DEFS) newBtn(d);

// ---- sticks
function makeStick(kind) {
  return {
    kind, id: -1, active: false, t0: 0,
    sx: 0, sy: 0,          // touch-down point (tap detection)
    ox: 0, oy: 0,          // neutral origin (where the finger landed; drags along)
    bx: 0, by: 0,          // base visual centre (origin clamped inside the safe area)
    kx: 0, ky: 0,          // knob offset from the base centre
    vx: 0, vy: 0, mag: 0,  // output vector / magnitude
    maxD: 0, wasAim: false, fire: false, grace: false, beside: false,   // beside: it came while the words of the calls were open
    el: null, baseEl: null, knobEl: null, subEl: null, lockEl: null,
    // applied visuals
    vOn: false, vbx: 1e9, vby: 1e9, vkx: 1e9, vky: 1e9, vMode: -1, vFire: false, vLock: false,
  };
}
const mv = makeStick('move');
const am = makeStick('aim');
const hints = { move: null, aim: null };

// ---- pointers: pointerId -> owner (mv | am | OWN_MOUSE | button record)
const OWN_MOUSE = { mouse: true };
const owners = new Map();
let mouseFire = false, mouseAim = false, mouseLeft = false, mouseShut = false;   // the last two: the button itself, also while it may not fire yet, and not before it has been let go
let mouseRefX = NaN, mouseRefY = NaN;   // first mouse sample since touch mode began (fake-move filter)

// ---- throw: src = who holds it ('touch' | 'key' | 'pad', '' nobody), out = the finger has left the button once,
// far = it is off the button now, off = called off (letting go does nothing)
const thr = { src: '', out: false, far: false, off: false, kx: 0, ky: 0 };
let tossEl = null, tossLine = null, tossKnob = null, tossRing = null;
let vToss = false, vVoid = false, vtx = 1e9, vty = 1e9;

// ---- calls: what js/ui/callui.js lends for a raid with others in it. null: nobody to call, and neither a button nor a key for it
let caller = null;
let callBy = '';                        // who holds the ring: 'key' | 'pad', '' nobody
let ringX = 0, ringY = 0, ringOn = false;   // the middle of the mouse as a stick, once it has moved while the ring is open ...
let backX = 0, backY = 0;               // ... and where it really is: the aim goes there when the ring closes
let openT = -1e9, saidT = -1e9, saidX = 0, saidY = 0;   // when a finger has opened the words, and when and where it has said one
const isTwin = (t, x, y) => t - saidT < TWIN && Math.hypot(x - saidX, y - saidY) < SPOT;
let leanX = 0, leanY = 0, leanOn = false, padShut = false;   // the right stick when the button went down, then when the ring opened (NaN: it chooses); it does not steer until it has come to rest
let wasX = 0, wasY = 0, wasRest = 1e9;  // ... and where he aimed when the button went down, and for how long no more

// ---- presses
const pressT = Object.create(null);
for (const a of ACTIONS) pressT[a] = 0;

// ---- keyboard
const keyDown = Object.create(null);   // code -> its action, while held
const kbDir = [0, 0, 0, 0];             // up, down, left, right held counts
let sprintKeys = 0;                     // held keys for running
let sneakT = 0, sneakWas = false;       // the quiet step: since when its key is down (0 it is not), and whether it was on before

// ---- sprint / sneak
let sprintToggle = false, sprintToggleMoved = false, sprintRest = 0;
let autoSprint = false, sprintHold = 0, sprintLock = false, sprintBlocked = false;
let sneakToggle = false;

// ---- aim linger / fire
let aimLinger = 0, lastAimX = 0, lastAimY = 0, lastAimMag = 0;
let fireLatch = false, prevFire = false;

// ---- wheel
let wheelAcc = 0, wheelT = 0, wheelLast = 0, wheelDone = false;

// ---- gamepad
let padMoveX = 0, padMoveY = 0, padMoveMag = 0;
let padAimX = 0, padAimY = 0, padAimMag = 0;
let padFire = false, padAim = false, padThrow = false;
let padDirX = 1, padDirY = 0;    // where it aims while the right stick rests: as the player looked when the trigger went down, or as last aimed
let faceAng = NaN;               // where the player looks (setFace)
let padRest = 1e9;               // s since the right stick was let go
let padFall = 0, padWas = 0;     // the throw: s until the stick counts again, and how far out it was in the frame before
let shutFire = false, shutThrow = false;   // the button was down when the controls came back (a menu closed): nothing until it is let go

// ---- visual flags of the layer
let fShow = null, fTouch = null, fOff = null, fLeft = null, fPortrait = null, fMv = false, fAm = false;

/* ------------------------------------------------------------------------------------------------
 * Helpers
 * ---------------------------------------------------------------------------------------------- */
const nowMs = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

function press(action) {
  if (action in pressT) pressT[action] = nowMs() || 1;
}

function isTypingTarget(el) {
  if (!el || el === document.body) return false;
  const tag = el.tagName;
  return (tag === 'INPUT' ? !/^(range|checkbox|radio|button|submit)$/.test(el.type) : tag === 'TEXTAREA' || tag === 'SELECT') || !!el.isContentEditable;   // a slider takes no letters: Esc works on it
}

function cls(el, name, on) { if (el) el.classList.toggle(name, on); }

function setXY(el, x, y) { el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'; }

function setSize(el, d, centred) {
  el.style.width = d + 'px';
  el.style.height = d + 'px';
  if (centred) { el.style.left = (-d / 2) + 'px'; el.style.top = (-d / 2) + 'px'; }
}

/* ------------------------------------------------------------------------------------------------
 * DOM
 * ---------------------------------------------------------------------------------------------- */
function svg(c, inner, vb) {
  return '<svg class="' + c + '" viewBox="' + (vb || '0 0 24 24') + '" aria-hidden="true" focusable="false">' + inner + '</svg>';
}

const btnHtml = (b) => '<div class="tc-btn tc-btn-' + b.action + '" data-action="' + b.action + '"><div class="tc-face">' +
  svg('tc-ico', ICONS[b.action]) + '<i class="tc-pic"></i>' + (b.caption ? '<span class="tc-cap"></span>' : '') + '</div>' +
  (b.action === 'throw' ? '<div class="tc-void">' + svg('tc-ico', ICONS.cancel) + '<span>やめる</span></div>' : '') +
  svg('tc-ring', '<circle cx="50" cy="50" r="46"/>', '0 0 100 100') + '<span class="tc-badge"></span></div>';

function bindBtn(b) {
  b.el = layer.querySelector('.tc-btn-' + b.action);
  b.face = b.el.querySelector('.tc-face');
  b.cap = b.el.querySelector('.tc-cap');
  b.badgeEl = b.el.querySelector('.tc-badge');
  b.picEl = b.el.querySelector('.tc-pic');
  if (b.img) b.picEl.style.backgroundImage = 'url("' + b.img + '")';
  b.ringC = b.el.querySelector('.tc-ring circle');
  if (b.cap) b.cap.textContent = b.label == null ? b.caption : String(b.label);
  b.badgeEl.textContent = b.badge == null ? '' : String(b.badge);
  b.ringC.style.strokeDasharray = RING_C.toFixed(2) + ' 400';
  b.ringC.style.strokeDashoffset = RING_DASH[b.pIdx];
  applyBtn(b);
}

function buildDom() {
  layer = document.createElement('div');
  layer.className = 'tc-layer';
  layer.setAttribute('aria-hidden', 'true');
  let h = '<div class="tc-probe"></div><div class="tc-ctl">';
  h += '<div class="tc-hint tc-hint-move"><i class="tc-hint-ring"></i><i class="tc-hint-sub"></i></div>';
  h += '<div class="tc-hint tc-hint-aim"><i class="tc-hint-ring"></i><i class="tc-hint-sub"></i></div>';
  for (const b of btns) h += btnHtml(b);
  h += '<div class="tc-toss"><i class="tc-toss-ring"></i><i class="tc-toss-line"></i><i class="tc-toss-knob"></i></div>';
  h += '<div class="tc-stick tc-stick-move"><div class="tc-base"><i class="tc-sub"></i></div>' +
    '<div class="tc-lock">' + svg('tc-lock-ico', ICONS.sprint) + '</div><div class="tc-knob"><i class="tc-dot"></i></div></div>';
  h += '<div class="tc-stick tc-stick-aim"><div class="tc-base"><i class="tc-sub"></i></div>' +
    '<div class="tc-knob"><i class="tc-dot"></i></div></div>';
  h += '</div>';
  layer.innerHTML = h;
  probe = layer.querySelector('.tc-probe');
  ctl = layer.querySelector('.tc-ctl');
  hints.move = layer.querySelector('.tc-hint-move');
  hints.aim = layer.querySelector('.tc-hint-aim');
  for (const b of btns) bindBtn(b);
  tossEl = layer.querySelector('.tc-toss');
  tossRing = tossEl.children[0]; tossLine = tossEl.children[1]; tossKnob = tossEl.children[2];
  for (const st of [mv, am]) {
    st.el = layer.querySelector('.tc-stick-' + st.kind);
    st.baseEl = st.el.querySelector('.tc-base');
    st.subEl = st.el.querySelector('.tc-sub');
    st.knobEl = st.el.querySelector('.tc-knob');
    st.lockEl = st.el.querySelector('.tc-lock');
  }
}

/** Apply a button's DOM classes from its state (only touches what changed). */
function applyBtn(b) {
  const hide = !b.visible;
  if (hide !== b.fHide) { b.fHide = hide; cls(b.el, 'is-hide', hide); }
  const dis = !b.enabled;
  if (dis !== b.fDis) { b.fDis = dis; cls(b.el, 'is-dis', dis); }
  const act = b.extActive || b.intActive;
  if (act !== b.fAct) { b.fAct = act; cls(b.el, 'is-act', act); }
  const down = b.downN > 0;
  if (down !== b.fDown) { b.fDown = down; cls(b.el, 'is-down', down); }
  if (b.highlight !== b.fHl) { b.fHl = b.highlight; cls(b.el, 'is-hl', b.highlight); }
  const deny = b.denyT > 0;
  if (deny !== b.fDeny) { b.fDeny = deny; cls(b.el, 'is-deny', deny); }
  const prog = b.pIdx > 0;
  if (prog !== b.fProg) { b.fProg = prog; cls(b.el, 'is-prog', prog); }
  const badge = b.badge != null;
  if (badge !== b.fBadge) { b.fBadge = badge; cls(b.el, 'is-badge', badge); }
  const pic = b.img != null;
  if (pic !== b.fPic) { b.fPic = pic; cls(b.el, 'is-pic', pic); }
  if (b.tone !== b.fTone) { b.fTone = b.tone; b.el.dataset.tone = b.tone; }
}

function applyLayer() {
  if (!layer) return;
  const show = enabled && (touchMode || showOnDesktop);
  if (show !== fShow) { fShow = show; cls(layer, 'is-show', show); }
  if (touchMode !== fTouch) { fTouch = touchMode; cls(layer, 'is-touch', touchMode); }
  if (!enabled !== fOff) { fOff = !enabled; cls(layer, 'is-off', !enabled); }
  if (leftHanded !== fLeft) { fLeft = leftHanded; cls(layer, 'is-left', leftHanded); }
  if (layoutInfo.portrait !== fPortrait) { fPortrait = layoutInfo.portrait; cls(layer, 'is-portrait', layoutInfo.portrait); }
}

function controlsVisible() { return enabled && (touchMode || showOnDesktop); }

/* ------------------------------------------------------------------------------------------------
 * Layout
 * ---------------------------------------------------------------------------------------------- */
function refreshRect() {
  if (!root) return;
  const r = root.getBoundingClientRect();
  rect.left = r.left; rect.top = r.top;
}

function readSafe() {
  const s = layoutInfo.safe;
  s.l = s.r = s.t = s.b = 0;
  if (!probe) return;
  try {
    const cs = getComputedStyle(probe);
    s.t = parseFloat(cs.paddingTop) || 0;
    s.r = parseFloat(cs.paddingRight) || 0;
    s.b = parseFloat(cs.paddingBottom) || 0;
    s.l = parseFloat(cs.paddingLeft) || 0;
  } catch (e) { /* keep zeros */ }
}


function place(action, x, y, s) {
  const b = btnBy[action];
  b.size = Math.round(b.base * s);
  b.r = b.size / 2;
  b.hitR = Math.max(HIT_MIN_R, b.r + HIT_PAD);
  b.x = x; b.y = y;
}

/** The chip for another kind keeps a readable size, and a target that is no bigger than it must be: nobody means it by accident. */
function placeNext(x, y, r) {
  const b = btnBy.throwNext;
  b.size = Math.round(r * 2); b.r = b.size / 2; b.hitR = Math.max(HIT_MIN_R, b.r);
  b.x = x; b.y = y;
}

/** Recompute every control position for the root's current size (called on resize / setLayout). */
function layout() {
  if (!root || !layer) return;
  refreshRect();
  const w = Math.floor(lay(root.clientWidth)), h = Math.floor(lay(root.clientHeight));
  readSafe();
  const sf = layoutInfo.safe;
  const Lx = sf.l, Rx = w - sf.r, Ty = sf.t, By = h - sf.b;
  const portrait = h > w, tab = portrait ? w >= TAB_W && h >= TAB_H : h >= TAB_LOW, own = tab ? userScale * TAB_SCALE : userScale, edge = tab ? TAB_EDGE : EDGE;
  let s;
  if (portrait) {
    s = Math.max(SCALE_MIN, own * clamp(w / 390, 0.8, 1));
    s = Math.min(s, (Rx - Lx - 56) / 244);                      // sprint/sneak row must clear the button grid
    s = Math.min(s, (By - Ty - 66) / 590);                      // the column over the aim stick must clear the corner buttons and the clock
  } else {
    s = Math.max(SCALE_MIN, own * clamp(h / 390, 0.78, 1));
    // right cluster (swap on top) must clear the top-right buttons; mirrored it must clear the top-left HUD block
    s = Math.min(s, leftHanded ? (By - Ty - 100) / 290 : (By - Ty - 30) / 338);
    s = Math.min(s, (By - Ty - 72) / 296);                      // the throw button must clear the clock in the middle
  }
  s = clamp(s, 0.55, tab ? 1.3 * TAB_SCALE : 1.3);
  layoutInfo.w = w; layoutInfo.h = h; layoutInfo.portrait = portrait; layoutInfo.leftHanded = leftHanded; layoutInfo.scale = s;
  const st = layoutInfo.stick;
  st.base = STICK_BASE * s; st.knob = STICK_KNOB * s; st.radius = STICK_RADIUS * s;
  const rT = BTN_THROW * s / 2, rN = clamp(BTN_NEXT * s, NEXT_MIN, BTN_NEXT) / 2;

  const mz = layoutInfo.moveZone, az = layoutInfo.aimZone, hm = layoutInfo.hints.move, ha = layoutInfo.hints.aim;
  const rB = STICK_BASE * s / 2;
  hm.r = ha.r = rB;
  const calls = !!btnBy.call;
  // corner system buttons (never mirrored: the HUD is laid out around them)
  place('pause', Lx + TOP_EDGE + BTN_PAUSE * s / 2, Ty + TOP_EDGE + BTN_PAUSE * s / 2, s);
  if (portrait) {
    const ix = Rx - TOP_EDGE - BTN_TOP * s / 2;
    place('inventory', ix, Ty + TOP_EDGE + BTN_TOP * s / 2, s);
    place('map', ix, Ty + TOP_EDGE + BTN_TOP * s * 1.5 + 10, s);
    if (calls) place('call', ix, Ty + TOP_EDGE + BTN_TOP * s * 2.5 + 20, s);
    // idle hints rest where the thumbs do, but stay above the bottom-centre HUD strip at small scales
    hm.x = Lx + 100 * s; hm.y = Math.min(By - 140 * s, By - HUD_BOTTOM_H - rB - 4);
    ha.x = Rx - 100 * s;
    if (tab) { hm.x = Lx + TAB_STICK + rB; ha.x = Rx - TAB_STICK - rB; hm.y = Ty + (By - Ty) * TAB_UP; }
    ha.y = hm.y;
    const x2 = Rx - edge - BTN * s / 2;
    const x1 = x2 - (BTN * s / 2 + BTN_INTERACT * s / 2 + 12);
    const yb = ha.y - rB - 14 - BTN_INTERACT * s / 2;
    const yt = yb - (BTN_INTERACT * s / 2 + 12 + BTN * s / 2);
    place('interact', x1, yb, s); place('reload', x2, yb, s);
    place('heal', x1, yt, s); place('swap', x2, yt, s);
    // the throw button stays a little off the edge: there must be room to drag it outwards, too. Its chip sits above it, on a
    // short screen (no room under the clock) over 回復
    const xt = Rx - Math.max(edge + rT, 62), yth = yt - (BTN * s / 2 + 12 + rT);
    place('throw', xt, yth, s);
    if (yth - rT - 8 - 2 * rN >= Ty + (calls ? Math.max(100 + 2 * BTN_TOP * s, 40 + 3 * BTN_TOP * s) : 100 + 2 * BTN_TOP * s)) placeNext(Rx - edge - rN, yth - rT - 8 - rN, rN);
    else {
      const yn = yt - BTN * s / 2 - 8 - rN, far = rT + rN + 6;
      placeNext(Math.min(x1, xt - Math.sqrt(Math.max(0, far * far - (yn - yth) * (yn - yth)))), yn, rN);
    }
    const ys = hm.y - rB - 14 - BTN_SMALL * s / 2;
    const xs = Lx + edge + BTN_SMALL * s / 2;
    place('sneak', xs, ys, s); place('sprint', xs + BTN_SMALL * s + 12, ys, s);
    mz.x = 0; mz.w = w / 2; mz.y = h * (1 - PORTRAIT_ZONE_H); mz.h = h - mz.y;
    az.x = w / 2; az.w = w - az.x; az.y = mz.y; az.h = mz.h;
  } else {
    const my = Ty + TOP_EDGE + BTN_TOP * s / 2;
    const mx = Rx - TOP_EDGE - BTN_TOP * s / 2;
    place('map', mx, my, s);
    place('inventory', mx - BTN_TOP * s - 10, my, s);
    const rX = Rx - edge - BTN * s / 2;
    const Bt = tab ? Math.min(By, Ty + (By - Ty) * TAB_LIE + 100 * s) : By;   // what the thumbs take for the bottom
    const ry = Bt - CORNER * s;
    const half = BTN * s / 2 + GAP / 2 + 1;                   // swap/reload spacing is 2*half
    place('reload', rX, ry, s);
    place('swap', rX, ry - 2 * half, s);
    const need = BTN * s + GAP;                                // centre distance heal <-> swap/reload
    const hx = rX - Math.sqrt(need * need - half * half) - 2;
    place('heal', hx, ry - half, s);
    const needI = BTN * s / 2 + BTN_INTERACT * s / 2 + GAP;
    const ix = hx - Math.sqrt(Math.max(0, needI * needI - half * half)) - 2;
    place('interact', ix, ry, s);
    // throw: nestles against 回復 and 調べる from above. The chip sits in the pocket over 回復; mirrored, the HUD's status block
    // is there, so it goes to the inner side of the throw button
    const dh = BTN * s / 2 + rT + THROW_GAP, di = BTN_INTERACT * s / 2 + rT + THROW_GAP;
    const D = Math.sqrt((hx - ix) * (hx - ix) + half * half), al = (dh * dh - di * di + D * D) / (2 * D);
    const up = Math.sqrt(Math.max(0, dh * dh - al * al)), ux = (ix - hx) / D, uy = half / D;
    const xt = hx + ux * al - uy * up, yth = ry - half + uy * al + ux * up;
    place('throw', xt, yth, s);
    let ys = Math.max(Ty + HUD_TOP_LEFT_H + 12 + BTN_SMALL * s / 2, Bt - 272 * s), pocket = !leftHanded;
    if (calls) {
      // under 所持品, on a phone a little further in: 持替 is near there. The pocket is its place then; mirrored, the pair for the legs keeps below it
      const bx = mx - BTN_TOP * s - 10, r = BTN_TOP * s / 2, far = BTN * s / 2 + r + 8, dy = ry - 2 * half - my - 2 * r - 10;
      let x = leftHanded ? bx : Math.min(bx, rX - Math.sqrt(Math.max(0, far * far - dy * dy))), y = my + 2 * r + 10, q = r;
      if (leftHanded) ys = Math.max(ys, y + r + 8 + BTN_SMALL * s / 2);
      else if (Math.hypot(x - hx, y - ry + half) < BTN * s / 2 + r + NOOK) {      // large controls: 回復 is in its way. Between that, 所持品 and 投げる it is as large as they let it be
        const kx = hx - bx, ky = ry - half - my, d2 = kx * kx + ky * ky;
        do {
          const a = r + q + NOOK, b = BTN * s / 2 + q + NOOK, k = (a * a - b * b + d2) / (2 * d2), o = Math.sqrt(Math.max(0, a * a / d2 - k * k));
          x = bx + kx * k - ky * o; y = my + ky * k + kx * o;
        } while (Math.hypot(x - xt, y - yth) < rT + q + NOOK && --q > r * SCALE_MIN);
      }
      place('call', x, y, s * q / r);
      if (!leftHanded) pocket = ry - half - BTN * s / 2 - 6 - 2 * rN >= y + q + 8;
    }
    if (pocket) placeNext(hx - 6 * s, ry - half - BTN * s / 2 - 6 - rN, rN);
    else placeNext(xt - rT - 8 - rN, yth, rN);
    const xs = Lx + edge + BTN_SMALL * s / 2;
    place('sneak', xs, ys, s); place('sprint', xs + BTN_SMALL * s + 12, ys, s);
    // idle hints sit where thumbs rest, but keep out of the bottom-centre HUD strip on narrow screens
    const stripL = w / 2 - HUD_BOTTOM_W / 2 - rB - 4, stripR = w / 2 + HUD_BOTTOM_W / 2 + rB + 4;
    hm.x = Math.max(Lx + rB + 4, Math.min(Lx + 140 * s, stripL)); hm.y = Bt - 100 * s;
    ha.x = Math.min(Rx - rB - 4, Math.max(Rx - 130 * s, stripR)); ha.y = Bt - 96 * s;
    if (tab) { hm.x = Lx + TAB_STICK + rB; ha.x = Rx - TAB_STICK - rB; }
    const yCap = By - HUD_BOTTOM_H - rB - 4;
    if (hm.x > stripL) hm.y = Math.min(hm.y, yCap);
    if (ha.x < stripR) ha.y = Math.min(ha.y, yCap);
    mz.x = 0; mz.w = w * MOVE_ZONE_W; mz.y = h * (1 - MOVE_ZONE_H); mz.h = h - mz.y;
    az.w = w * AIM_ZONE_W; az.x = w - az.w; az.y = h * (1 - AIM_ZONE_H); az.h = h - az.y;
  }
  if (leftHanded) {
    // mirror the thumb controls (not the corner system buttons) inside the safe area
    const m = Lx + Rx;
    for (const a of MIRRORED) btnBy[a].x = m - btnBy[a].x;
    hm.x = m - hm.x; ha.x = m - ha.x;
    mz.x = w - mz.x - mz.w; az.x = w - az.x - az.w;
  }
  applyLayout();
}

function applyLayout() {
  const s = layoutInfo.scale;
  for (const b of btns) {
    const el = b.el;
    setSize(el, b.size, false);
    cls(el, 'is-sm', b.r < 27);
    setXY(el, Math.round(b.x - b.size / 2), Math.round(b.y - b.size / 2));
    const i = b.info;
    i.x = b.x; i.y = b.y; i.r = b.r; i.size = b.size; i.hitR = b.hitR; i.visible = b.visible; i.enabled = b.enabled;
  }
  const R = STICK_RADIUS * s, base = STICK_BASE * s, knob = STICK_KNOB * s;
  for (const st of [mv, am]) {
    setSize(st.baseEl, base, true);
    setSize(st.knobEl, knob, true);
    setSize(st.subEl, 2 * R * (st === mv ? SNEAK_EDGE : FIRE_RING), true);
    st.subEl.style.left = '50%'; st.subEl.style.top = '50%';
    st.subEl.style.marginLeft = st.subEl.style.marginTop = (-R * (st === mv ? SNEAK_EDGE : FIRE_RING)) + 'px';
    st.vbx = st.vby = st.vkx = st.vky = 1e9;
    if (st.active) clampBase(st);
  }
  setSize(mv.lockEl, 2 * LOCK_R * s, false);
  mv.lockEl.style.left = (-LOCK_R * s) + 'px';
  mv.lockEl.style.top = (-(LOCK_DIST + LOCK_R) * s) + 'px';
  setSize(tossRing, 2 * THROW_FULL * s, true);
  setXY(tossEl, Math.round(btnBy.throw.x), Math.round(btnBy.throw.y));
  vtx = vty = 1e9;
  for (const k of ['move', 'aim']) {
    const hEl = hints[k], hi = layoutInfo.hints[k];
    setXY(hEl, Math.round(hi.x), Math.round(hi.y));
    const ring = hEl.firstChild, sub = hEl.lastChild;
    setSize(ring, base, true);
    const subD = 2 * R * (k === 'move' ? SNEAK_EDGE : FIRE_RING);
    setSize(sub, subD, true);
  }
  applyLayer();
  refreshSticks(true);
}

/* ------------------------------------------------------------------------------------------------
 * Sticks
 * ---------------------------------------------------------------------------------------------- */
function clampBase(st) {
  const s = layoutInfo.scale, rB = STICK_BASE * s / 2, sf = layoutInfo.safe;
  const minX = sf.l + rB, maxX = layoutInfo.w - sf.r - rB, minY = sf.t + rB, maxY = layoutInfo.h - sf.b - rB;
  st.bx = minX <= maxX ? clamp(st.ox, minX, maxX) : layoutInfo.w / 2;
  st.by = minY <= maxY ? clamp(st.oy, minY, maxY) : layoutInfo.h / 2;
}

function stickStart(st, id, x, y, t) {
  st.id = id; st.active = true; st.t0 = t;
  st.sx = st.ox = x; st.sy = st.oy = y;
  st.kx = st.ky = 0; st.vx = st.vy = st.mag = 0; st.maxD = 0; st.wasAim = false; st.fire = false;
  st.beside = caller !== null && caller.field;
  st.grace = t < graceUntil || st.beside || isTwin(t, x, y);   // a tap that starts in the grace window, or that only closes the words, never becomes a tap-shot
  if (st.beside && (st === mv ? am : mv).active) caller.off();   // both thumbs steer: nobody is left to choose
  clampBase(st);
  if (st === am) aimLinger = 0;
  else { sprintHold = 0; autoSprint = false; sprintLock = false; }
}

function stickMove(st, x, y) {
  const s = layoutInfo.scale, R = STICK_RADIUS * s;
  const tx = x - st.sx, ty = y - st.sy;
  const td = Math.sqrt(tx * tx + ty * ty);
  if (td > st.maxD) st.maxD = td;
  let dx = x - st.ox, dy = y - st.oy;
  let d = Math.sqrt(dx * dx + dy * dy);
  let lane = false;
  if (st === mv && !sprintLock) {
    const lx = x - st.bx, ly = y - (st.by - LOCK_DIST * s), lr = LOCK_R * s;
    if (lx * lx + ly * ly <= lr * lr && d > R) lockSprint();
    else if (dy < 0 && d <= (LOCK_DIST + LOCK_R) * s && -dy >= d * COS_LANE) lane = true;
  }
  const lim = R + FOLLOW_SLACK * s;
  if (d > lim && !lane) {
    const k = (d - lim) / d;
    st.ox += dx * k; st.oy += dy * k;
    dx = x - st.ox; dy = y - st.oy; d = lim;
    clampBase(st);
  }
  let m = R > 0 ? d / R : 0;
  if (m > 1) m = 1;
  const ux = d > 0 ? dx / d : 0, uy = d > 0 ? dy / d : 0;
  st.kx = ux * m * R; st.ky = uy * m * R;
  if (st === mv) {
    const out = m < DEAD_ZONE ? 0 : m;
    st.mag = out; st.vx = ux * out; st.vy = uy * out;
  } else {
    st.mag = m; st.vx = ux * m; st.vy = uy * m;
    if (m > AIM_ACTIVE) { st.wasAim = true; lastAimX = ux; lastAimY = uy; lastAimMag = m; }
    if (!st.fire && m >= FIRE_RING && nowMs() >= graceUntil) { st.fire = true; fireLatch = true; haptic('tick'); }
    else if (st.fire && m < FIRE_RING - FIRE_HYST) st.fire = false;
  }
}

function stickEnd(st, t, cancelled) {
  if (!st.active) return;
  st.active = false; st.id = -1;
  const tap = !cancelled && t - st.t0 < TAP_TIME && st.maxD < TAP_MOVE;
  if (tap && st.beside && caller) caller.off();
  if (st === am) {
    if (tap && !st.grace) { press('tapshot'); aimLinger = 0; }
    else if (st.wasAim) aimLinger = AIM_LINGER;
    st.fire = false;
  } else {
    autoSprint = false; sprintLock = false; sprintHold = 0;
  }
  st.mag = st.vx = st.vy = 0; st.kx = st.ky = 0;
}

function lockSprint() {
  sprintLock = true; sprintBlocked = false; sneakToggle = false;
  press('sprint');
  haptic('tick');
}

/* ------------------------------------------------------------------------------------------------
 * Sprint / sneak toggles
 * ---------------------------------------------------------------------------------------------- */
function toggleSprint() {
  sprintToggle = !sprintToggle; sprintToggleMoved = false;
  if (sprintToggle) { sneakToggle = false; sprintBlocked = false; }
  press('sprint');
}
function toggleSneak() {
  sneakToggle = !sneakToggle;
  if (sneakToggle) { sprintToggle = false; autoSprint = false; sprintLock = false; }
  press('sneak');
}

/* ------------------------------------------------------------------------------------------------
 * Throw: a button that is held. Letting go throws: straight ahead after a tap, where the finger dragged to otherwise.
 * Back on the button (or Esc, the right mouse button, ○ on the controller) calls it off.
 * ---------------------------------------------------------------------------------------------- */
function throwStart(src) {
  if (thr.src) return;
  const a = state.throwAim;
  thr.src = src; thr.out = thr.far = thr.off = false;
  a.on = true; a.x = a.y = 0;
}

/** Called off while it is still held: the preview goes, letting go does nothing. */
function throwOff() {
  const a = state.throwAim;
  thr.off = true; thr.far = false;
  a.on = false; a.x = a.y = 0;
  haptic('tick');
}

/** The finger, key or trigger is up. go = false: something else took over (an overlay, a lost pointer). */
function throwEnd(go) {
  if (!thr.src) return;
  const a = state.throwAim;
  thr.src = ''; thr.far = false;
  a.on = false;
  if (go && !thr.off) press('throw'); else a.x = a.y = 0;
}

function throwDrag(x, y) {
  const b = btnBy.throw, a = state.throwAim, s = layoutInfo.scale;
  const dx = x - b.x, dy = y - b.y, d = Math.sqrt(dx * dx + dy * dy);
  const near = b.r + THROW_OUT * s;
  if (d < b.r - THROW_BACK) {
    if (thr.out && !thr.off) throwOff();
    return;
  }
  if (d <= near && !thr.far) return;
  if (!thr.far) { thr.out = thr.far = true; thr.off = false; haptic('tick'); }
  const ux = dx / d, uy = dy / d;
  // beside an edge there is less way for the finger: the whole range fits into what there is
  let full = THROW_FULL * s;
  if (ux > 0) full = Math.min(full, (layoutInfo.w - THROW_EDGE - b.x) / ux); else if (ux < 0) full = Math.min(full, (THROW_EDGE - b.x) / ux);
  if (uy > 0) full = Math.min(full, (layoutInfo.h - THROW_EDGE - b.y) / uy); else if (uy < 0) full = Math.min(full, (THROW_EDGE - b.y) / uy);
  if (full < near + 12) full = near + 12;
  const m = clamp(THROW_LEAST + (1 - THROW_LEAST) * (d - near) / (full - near), THROW_LEAST, 1);
  a.on = true; a.x = ux * m; a.y = uy * m;
  const k = Math.min(d, THROW_FULL * s);
  thr.kx = ux * k; thr.ky = uy * k;
}

function refreshThrow() {
  if (!tossEl) return;
  const on = thr.src === 'touch' && thr.far, off = thr.src === 'touch' && thr.off;
  if (on !== vToss) { vToss = on; cls(tossEl, 'is-on', on); cls(btnBy.throw.el, 'is-aim', on); }
  if (off !== vVoid) { vVoid = off; cls(btnBy.throw.el, 'is-void', off); }
  if (!on) return;
  const kx = Math.round(thr.kx), ky = Math.round(thr.ky);
  if (kx === vtx && ky === vty) return;
  vtx = kx; vty = ky;
  setXY(tossKnob, kx, ky);
  tossLine.style.transform = 'rotate(' + Math.atan2(ky, kx).toFixed(3) + 'rad) scaleX(' + Math.max(1, Math.sqrt(kx * kx + ky * ky)).toFixed(1) + ')';
}

/* ------------------------------------------------------------------------------------------------
 * Device mode
 * ---------------------------------------------------------------------------------------------- */
function setTouchMode(on) {
  if (touchMode === on) return;
  touchMode = on; state.touch = on;
  mouseRefX = mouseRefY = NaN;
  if (on) state.mouse.active = false;
  else releaseTouches();
  applyLayer();
}
function useMouse() { if (touchMode) setTouchMode(false); state.mouse.active = true; }
function useKeyboard() { if (touchMode) setTouchMode(false); }
function usePad() { if (touchMode) setTouchMode(false); state.mouse.active = false; }

/* ------------------------------------------------------------------------------------------------
 * Buttons
 * ---------------------------------------------------------------------------------------------- */
function hitButton(x, y) {
  let best = null, bestD = 2;
  for (let i = 0; i < btns.length; i++) {
    const b = btns[i];
    if (!b.visible) continue;
    const dx = x - b.x, dy = y - b.y, r = b.hitR;
    const nd = (dx * dx + dy * dy) / (r * r);
    if (nd <= 1 && nd < bestD) { bestD = nd; best = b; }
  }
  return best;
}

function buttonDown(b) {
  if (b === btnBy.call ? !caller.press() : !b.enabled) {
    b.denyT = 0.3; applyBtn(b);
    haptic('error');
    return;
  }
  if (b.action === 'throw') {
    if (nowMs() < graceUntil) return;             // an impatient second tap on × must not cost a grenade
    throwStart('touch');
  }
  b.downN++; applyBtn(b);
  if (b.action === 'sprint') toggleSprint();
  else if (b.action === 'sneak') toggleSneak();
  else if (b.action !== 'throw') press(b.action);
  haptic('tick');
}

/** cancelled: the pointer did not end by itself (an overlay opened, the system took it). */
function buttonUp(b, cancelled) {
  if (b.action === 'throw' && thr.src === 'touch') throwEnd(!cancelled);
  if (b.downN > 0) { b.downN--; applyBtn(b); }
}

/* ------------------------------------------------------------------------------------------------
 * Pointer events
 * ---------------------------------------------------------------------------------------------- */
function capture(id) { try { layer.setPointerCapture(id); } catch (e) { /* not capturable */ } }

const xOf = (e) => lay(e.clientX - rect.left), yOf = (e) => lay(e.clientY - rect.top);

/**
 * Has it come down on something: a word of the calls while they are open, or a button? Beside the words it closes them and does nothing else.
 * An impatient second tap on their button shuts them again, also where a word lies over it by then; on a word it does not press what lay under it.
 */
function onControl(id, x, y, t) {
  const words = caller !== null && caller.field, call = btnBy.call;
  const again = words && t - openT < TWIN && Math.hypot(x - call.x, y - call.y) <= call.r + 4;
  if (words && !again && caller.at(x, y)) { owners.set(id, call); capture(id); caller.slide(x, y); return true; }
  const b = isTwin(t, x, y) ? null : hitButton(x, y);
  if (!b) return false;
  if (words && b !== call) { caller.off(); return true; }
  owners.set(id, b); capture(id); buttonDown(b);
  if (b === call && !words) openT = t;
  return true;
}

function onPointerDown(e) {
  if (!enabled) return;
  const id = e.pointerId;
  if (owners.has(id)) return;
  if (e.timeStamp > 0 && e.timeStamp < enableT) return;     // began while an overlay was still up
  const x = xOf(e), y = yOf(e), t = e.timeStamp || nowMs();
  const ae = document.activeElement;
  if (ae && isTypingTarget(ae)) { try { ae.blur(); } catch (err) { /* ignore */ } }
  if (e.pointerType === 'mouse' || !e.pointerType) {
    useMouse();
    mouseAt(e);
    if (e.cancelable) e.preventDefault();
    if (controlsVisible() && onControl(id, x, y, t)) return;
    owners.set(id, OWN_MOUSE); capture(id);                 // also for the wheel or a thumb button: while one is held, the others come as moves
    mouseButtons(e.buttons || [1, 4, 2][e.button] || 0);
    return;
  }
  // touch / pen
  if (e.cancelable) e.preventDefault();
  const wasVisible = controlsVisible();
  setTouchMode(true);
  if (wasVisible && onControl(id, x, y, t)) return;
  if (!mv.active && inZone(layoutInfo.moveZone, x, y)) { owners.set(id, mv); capture(id); stickStart(mv, id, x, y, t); return; }
  if (!am.active && inZone(layoutInfo.aimZone, x, y)) { owners.set(id, am); capture(id); stickStart(am, id, x, y, t); return; }
  // anything else: ignored (centre / top strip)
  if (caller !== null && caller.field) caller.off();
}

/** What the buttons of the mouse do: left fires, right aims without firing and calls a throw off. The second one to go down comes as a move. */
function mouseButtons(b) {
  const left = (b & 1) !== 0, right = (b & 2) !== 0;
  if (!left) mouseShut = false; else if (!mouseLeft && caller !== null && caller.ring) mouseShut = true;     // a click while the ring of the calls is open is no shot, nor does it become one
  mouseLeft = left;
  if (left && !mouseFire && !mouseShut && nowMs() >= graceUntil) { mouseFire = true; fireLatch = true; }
  if (!left) mouseFire = false;
  if (right && !mouseAim && thr.src && !thr.off) throwOff();
  mouseAim = right;
}

function inZone(z, x, y) { return x >= z.x && x < z.x + z.w && y >= z.y && y < z.y + z.h; }

function onPointerMove(e) {
  const o = owners.get(e.pointerId);
  if (o === undefined) return;
  if (o === OWN_MOUSE) { if (e.button >= 0) mouseButtons(e.buttons); return; }
  if (o === mv || o === am) {
    if (e.cancelable) e.preventDefault();
    stickMove(o, xOf(e), yOf(e));
  } else if (o === btnBy.throw && thr.src === 'touch') {
    if (e.cancelable) e.preventDefault();
    throwDrag(xOf(e), yOf(e));
  } else if (o === btnBy.call) {
    if (e.cancelable) e.preventDefault();
    caller.slide(xOf(e), yOf(e));
  }
}

function onPointerEnd(e) {
  const id = e.pointerId;
  const o = owners.get(id);
  if (o === undefined) return;
  owners.delete(id);
  const cancelled = e.type !== 'pointerup';
  if (o === mv || o === am) stickEnd(o, e.timeStamp || nowMs(), cancelled);
  else if (o === OWN_MOUSE) mouseFire = mouseAim = mouseLeft = mouseShut = false;
  else {
    if (o === btnBy.call) {
      if (cancelled) caller.off(); else if (caller.drop(xOf(e), yOf(e))) { saidT = e.timeStamp || nowMs(); saidX = xOf(e); saidY = yOf(e); }
    }
    buttonUp(o, cancelled);
  }
}

/** A finger anywhere, also in the hub: who starts a raid with it finds the buttons there. (On the layer itself onPointerDown decides: what was not to be seen is not pressed.) */
function onWindowPointerDown(e) {
  if (touchMode || e.pointerType === 'mouse' || e.isTrusted === false || layer.contains(e.target)) return;
  setTouchMode(true);
}

/** The mouse has moved. While the ring of the calls is open it chooses there, a stick whose middle is where it was then, and the aim stays where it was. */
function mouseAt(e) {
  const x = e.clientX - rect.left, y = e.clientY - rect.top;
  if (caller === null || !caller.ring) { state.mouse.x = x; state.mouse.y = y; return; }
  if (!ringOn) { ringOn = true; ringX = state.mouse.x; ringY = state.mouse.y; }
  backX = x; backY = y;
  const dx = x - ringX, dy = y - ringY, d = Math.sqrt(dx * dx + dy * dy), k = d > RING_REACH ? RING_REACH / d : 1;
  ringX = x - dx * k; ringY = y - dy * k;
  caller.lean(dx * k / RING_REACH, dy * k / RING_REACH);
}

function onWindowPointerMove(e) {
  if (e.pointerType !== 'mouse') return;
  mouseAt(e);
  if (touchMode) {
    // Browsers send synthetic mouse moves (layout changes under a parked cursor, e.g. Chromium at load):
    // only real cursor travel (> 4 px from the first sample since touch mode began) leaves touch mode.
    if (mouseRefX !== mouseRefX) { mouseRefX = e.clientX; mouseRefY = e.clientY; return; }
    const dx = e.clientX - mouseRefX, dy = e.clientY - mouseRefY;
    if (dx * dx + dy * dy < 16) return;
    useMouse();
  } else if (!state.mouse.active) useMouse();
}

function onWheel(e) {
  if (!enabled || e.ctrlKey) return;                          // with Ctrl the browser makes the page larger
  if (e.cancelable) e.preventDefault();
  const t = nowMs(), rest = t - wheelLast;
  wheelLast = t;
  if (rest > WHEEL_REST) { wheelAcc = 0; wheelDone = false; }
  else if (wheelDone && rest < WHEEL_FLOW) return;            // a swipe on a trackpad rolls on for a second: it was one step
  let dy = e.deltaY;
  if (e.deltaMode === 1) dy *= 16; else if (e.deltaMode === 2) dy *= 400;
  wheelAcc += dy;
  if (Math.abs(wheelAcc) >= WHEEL_STEP) {
    wheelAcc = 0; wheelDone = true;
    if (t - wheelT >= WHEEL_GAP) { wheelT = t; press(thr.src ? 'throwNext' : 'swap'); useMouse(); }
  }
}

function releaseTouches() {
  if (caller !== null && caller.field) caller.off();
  for (const [id, o] of owners) {
    if (o === OWN_MOUSE) continue;
    owners.delete(id);
    try { layer.releasePointerCapture(id); } catch (e) { /* ignore */ }
    if (o === mv || o === am) stickEnd(o, nowMs(), true);
    else buttonUp(o, true);
  }
  aimLinger = 0;
}

/** Release every pointer, mouse button and held key (blur / hidden / disable). */
function releaseAll(keys) {
  if (caller !== null) caller.off();
  for (const [id, o] of owners) {
    owners.delete(id);
    try { if (layer) layer.releasePointerCapture(id); } catch (e) { /* ignore */ }
    if (o === mv || o === am) stickEnd(o, nowMs(), true);
    else if (o === OWN_MOUSE) mouseFire = mouseAim = mouseLeft = false;
    else { o.downN = 0; applyBtn(o); }
  }
  throwEnd(false);
  mouseFire = mouseAim = mouseLeft = mouseShut = false; fireLatch = false; aimLinger = 0;
  autoSprint = false; sprintLock = false; sprintHold = 0;
  if (keys) releaseKeys();
}

function releaseKeys() {
  for (const k in keyDown) delete keyDown[k];
  kbDir[0] = kbDir[1] = kbDir[2] = kbDir[3] = 0;
  sprintKeys = 0;
  if (thr.src === 'key') throwEnd(false);
  if (callBy === 'key') { callBy = ''; caller.off(); }
  if (sneakT) sneakUp();
}

/* ------------------------------------------------------------------------------------------------
 * Keyboard
 * ---------------------------------------------------------------------------------------------- */
/** True while the root is rendered (the game hides inactive screens with display:none). */
function rootShown() {
  return !!root && root.isConnected !== false && root.getClientRects().length > 0;
}

/** The quiet step: a tap switches it on or off; held longer, it is on only as long as the key is down. */
function sneakDown() { sneakT = nowMs() || 1; sneakWas = sneakToggle; if (!sneakWas) toggleSneak(); }
function sneakUp() { const long = nowMs() - sneakT >= SNEAK_HOLD; sneakT = 0; if (sneakToggle && (sneakWas || long)) toggleSneak(); }

/** While the key of the calls is down, 1 to 8 choose a word at once and Esc calls it off: neither does what it does otherwise. */
function callKey(e, code) {
  const n = /^(?:Digit|Numpad)([1-8])$/.exec(code);
  if (!n && code !== 'Escape') return false;
  if (e.cancelable) e.preventDefault();
  if (keyDown[code] || e.repeat) return true;
  keyDown[code] = 'none';
  if (n) caller.pick(n[1] - 1); else caller.off();
  return true;
}

function onKeyDown(e) {
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;     // the menus have used it; the shortcuts of browser and system are left alone
  if (isTypingTarget(e.target) || isTypingTarget(document.activeElement)) return;
  const code = codeOf(e), act = Keys.actionOf(code);                       // not e.key nor isComposing: with a Japanese IME switched on they say nothing
  if (callBy === 'key' && enabled && callKey(e, code)) return;
  if (!act || !rootShown()) return;                                        // raid screen not displayed: menus keep Tab, Space and arrows
  if (act === 'call' && caller === null) return;                           // alone there is no such key
  if (!enabled && !SYSTEM[act]) return;                                    // disabled: only inventory / map / pause
  if (e.cancelable) e.preventDefault();                                    // Tab, arrows, Space ...
  if (keyDown[code] || e.repeat) return;                                   // auto-repeat never re-triggers
  keyDown[code] = act;
  if (e.isTrusted !== false) useKeyboard();                                // the back gesture of a phone comes as a made-up Escape (invui.js)
  const dir = KEY_DIR[act];
  if (dir !== undefined) kbDir[dir]++;
  else if (act === 'sprint') { sprintKeys++; sprintBlocked = false; sneakToggle = false; press('sprint'); }
  else if (act === 'throw') throwStart('key');
  else if (act === 'sneak') { if (!sneakT) sneakDown(); }
  else if (act === 'call') { if (!callBy) { callBy = 'key'; caller.hold(); } }
  else if (act === 'pause' && enabled && thr.src && !thr.off) throwOff();
  else press(act);
}

function onKeyUp(e) {
  if (e.key === 'Meta') { releaseKeys(); return; }                         // a Mac does not tell which keys go up while Cmd is down
  const code = codeOf(e), act = keyDown[code];
  if (!act) return;
  delete keyDown[code];
  const dir = KEY_DIR[act];
  if (dir !== undefined) { if (kbDir[dir] > 0) kbDir[dir]--; }
  else if (act === 'sprint') { if (sprintKeys > 0) sprintKeys--; }
  else if (act === 'throw') { if (thr.src === 'key') throwEnd(true); }
  else if (act === 'call') { if (callBy === 'key') { callBy = ''; caller.release(); } }
  else if (act === 'sneak' && sneakT && !Object.values(keyDown).includes('sneak')) sneakUp();
}

/* ------------------------------------------------------------------------------------------------
 * Controller
 * ---------------------------------------------------------------------------------------------- */
/** The button of the calls, and the right stick while their ring is open: it chooses there, and steers again once it has come to rest. */
function padCalls(s) {
  if (enabled && !callBy && Pad.takeFor('call')) { callBy = 'pad'; leanX = s.rx; leanY = s.ry; wasX = padDirX; wasY = padDirY; wasRest = padRest; caller.hold(); }
  else if (callBy === 'pad' && !Pad.held(Pad.buttonOf('call'))) { callBy = ''; caller.release(); }
  if (callBy === 'pad' && Pad.take(Pad.off)) caller.off();
  if (!caller.ring) { leanOn = false; if (s.rm <= PAD_AIM) padShut = false; return; }
  const moved = Math.hypot(s.rx - leanX, s.ry - leanY);
  if (!leanOn) {
    leanOn = padShut = true;
    if (callBy !== 'pad') wasRest = padRest;
    // a thumb quicker than the ring has pushed it since the button went down, or across if he was aiming: that was meant for a word. Where it has turned the gun as well, that goes back
    // to where he aimed, or, if he did not, to where he walks
    if (callBy === 'pad' && moved >= (Math.hypot(leanX, leanY) > PAD_AIM ? 1 : RING_MOVED)) {
      leanX = NaN;
      const walks = wasRest >= AIM_LINGER && !padFire && !padAim && s.lm > 0.05;
      if (!padRest) { padDirX = walks ? s.lx / s.lm : wasX; padDirY = walks ? s.ly / s.lm : wasY; }
    } else { leanX = s.rx; leanY = s.ry; }
  } else if (moved >= RING_MOVED) leanX = NaN;       // it has moved: from now on it chooses
  if (leanX !== leanX) caller.lean(s.rx, s.ry);
}

function readPad(dt) {
  const s = Pad.state;
  state.pad = s.used;
  if (!s.on) { padMoveMag = padAimMag = 0; padRest = 1e9; padFire = padAim = padThrow = false; if (thr.src === 'pad') throwEnd(false); if (callBy === 'pad') { callBy = ''; caller.off(); } return; }
  padMoveX = s.lx; padMoveY = s.ly; padMoveMag = s.lm;
  if (caller !== null) padCalls(s);
  padAimX = s.rx; padAimY = s.ry; padAimMag = padShut ? 0 : s.rm;
  const steer = padAimMag > PAD_AIM, fireDown = Pad.held(Pad.buttonOf('fire')), tossDown = Pad.held(Pad.buttonOf('throw'));
  if (!fireDown) shutFire = false;
  if (!tossDown) shutThrow = false;
  const fire = enabled && fireDown && !shutFire, aim = enabled && Pad.held(Pad.buttonOf('aim')), toss = enabled && tossDown && !shutThrow;
  if (steer) padRest = 0; else if (!leanOn || wasRest >= AIM_LINGER) padRest += dt;      // (who was aiming goes on doing so while the ring of the calls is open)
  if (steer) { padDirX = s.rx / s.rm; padDirY = s.ry / s.rm; }
  else if (!padFire && !padAim && padRest >= AIM_LINGER) { if (faceAng === faceAng) { padDirX = Math.cos(faceAng); padDirY = Math.sin(faceAng); } else if (s.lm > 0.3) { padDirX = s.lx / s.lm; padDirY = s.ly / s.lm; } }
  if (fire && !padFire) fireLatch = true;
  padFire = fire; padAim = aim;
  if (toss && !padThrow) throwStart('pad');
  else if (!toss && padThrow && thr.src === 'pad') throwEnd(true);
  padThrow = toss;
  // thumb and trigger finger let go together, never quite: what the stick says on its way back does not count, and it stays aimed where it was
  padFall = padWas - s.rm > PAD_FALL * dt ? PAD_SETTLE : padFall - dt;
  padWas = s.rm;
  if (thr.src === 'pad' && !thr.off && steer && padFall <= 0) { state.throwAim.x = s.rx; state.throwAim.y = s.ry; }
  if (enabled && thr.src && !thr.off && Pad.take(Pad.off)) throwOff();
  for (let i = 0; i < PAD_PRESS.length; i++) {
    const act = PAD_PRESS[i];
    if ((!enabled && act !== 'pause') || !Pad.takeFor(act)) continue;      // in a menu the buttons belong to it (ui/padnav.js)
    if (act === 'sneak') toggleSneak();
    else if (act === 'sprint') toggleSprint();
    else press(act);
  }
  if (s.used) usePad();
}

/* ------------------------------------------------------------------------------------------------
 * Visual refresh (once per update; transform strings are built only when a value changes)
 * ---------------------------------------------------------------------------------------------- */
function refreshSticks(force) {
  for (let i = 0; i < 2; i++) {
    const st = i === 0 ? mv : am;
    if (!st.el) continue;
    if (st.active !== st.vOn) { st.vOn = st.active; cls(st.el, 'is-on', st.active); }
    if (st.active || force) {
      const bx = Math.round(st.bx), by = Math.round(st.by);
      if (bx !== st.vbx || by !== st.vby) { st.vbx = bx; st.vby = by; setXY(st.el, bx, by); }
      const kx = Math.round(st.kx), ky = Math.round(st.ky);
      if (kx !== st.vkx || ky !== st.vky) { st.vkx = kx; st.vky = ky; setXY(st.knobEl, kx, ky); }
    }
    if (st === am) {
      const f = st.active && st.fire;
      if (f !== st.vFire) { st.vFire = f; cls(st.el, 'is-fire', f); }
    } else {
      // 0 idle, 1 sneak, 2 walk, 3 sprint
      let mode = 0;
      if (st.active && st.mag > 0) mode = state.sprint ? 3 : sneakToggle || st.mag < SNEAK_EDGE ? 1 : 2;
      if (mode !== st.vMode) {
        cls(st.el, 'm-sneak', mode === 1); cls(st.el, 'm-walk', mode === 2); cls(st.el, 'm-sprint', mode === 3);
        st.vMode = mode;
      }
      if (sprintLock !== st.vLock) { st.vLock = sprintLock; cls(st.el, 'is-lock', sprintLock); }
    }
  }
  if (mv.active !== fMv) { fMv = mv.active; cls(layer, 'is-mv', fMv); }
  if (am.active !== fAm) { fAm = am.active; cls(layer, 'is-am', fAm); }
}

/* ------------------------------------------------------------------------------------------------
 * Public API
 * ---------------------------------------------------------------------------------------------- */
function onResize() { if (inited) layout(); }
function onBlur() { releaseAll(true); }
function onVisibility() { if (document.hidden) releaseAll(true); }
function onContext(e) { if (e.cancelable) e.preventDefault(); }

/**
 * FOGLINE input singleton.
 *
 * `state` fields (live object, same identity forever; refreshed by update()):
 *  - move {x,y} in [-1,1]^2, |move| <= 1 (screen axes); moveMag in [0,1]
 *  - aim {x,y} unit-ish aim-stick / right-stick vector; aimActive; aimMag in [0,1]
 *  - fire (trigger held: aim stick beyond the fire ring, LMB, the controller's R2); fireEdge (one update after false->true)
 *  - sprint, sneak (resolved toggles / holds / auto-sprint)
 *  - throwAim {on, x, y}: on while the throw is held and not called off; x, y the drag as a fraction of the range (|v| <= 1,
 *    0,0 = no drag). Letting go sets on = false, keeps x, y and presses 'throw'; a call-off presses nothing
 *  - mouse {x,y,active}: px of the window relative to the root, not of the page the controls are laid out in; active while a mouse is the current device
 *  - touch: last-used device was touch/pen; pad: … the controller; on: false while an overlay has the hands (enable)
 */
export const Input = {
  state,
  /** All action names pressed() understands. */
  ACTIONS,

  /**
   * Build the touch-control layer inside `rootEl` and attach keyboard and mouse listeners.
   * Idempotent: a second call never double-binds (a different root just re-parents the layer).
   * @param {HTMLElement} rootEl raid screen container (positioned, full screen; holds canvas + HUD)
   * @returns {typeof Input}
   */
  init(rootEl) {
    if (!rootEl || typeof document === 'undefined') return Input;
    if (inited) {
      if (rootEl !== root) {
        releaseAll(false);
        root = rootEl;
        root.appendChild(layer);
        if (ro) { ro.disconnect(); ro.observe(root); }
        layout();
      }
      return Input;
    }
    inited = true;
    root = rootEl;
    buildDom();
    root.appendChild(layer);
    layer.style.setProperty('--tc-alpha', String(ctlOpacity));
    const nf = { passive: false };
    layer.addEventListener('pointerdown', onPointerDown, nf);
    layer.addEventListener('pointermove', onPointerMove, nf);
    layer.addEventListener('pointerup', onPointerEnd, nf);
    layer.addEventListener('pointercancel', onPointerEnd, nf);
    layer.addEventListener('lostpointercapture', onPointerEnd, nf);
    layer.addEventListener('contextmenu', onContext, nf);
    layer.addEventListener('selectstart', onContext, nf);
    layer.addEventListener('dragstart', onContext, nf);
    layer.addEventListener('wheel', onWheel, nf);
    layer.addEventListener('touchmove', onContext, nf);   // belt and braces vs. page pan on old WebKit
    // control-layer touches never produce synthetic mouse events or clicks: buttons act on pointerdown and
    // may open an overlay (inventory, loot, pause) whose buttons would then catch the ghost click
    layer.addEventListener('touchend', onContext, nf);
    window.addEventListener('pointerdown', onWindowPointerDown, { capture: true, passive: true });
    window.addEventListener('pointermove', onWindowPointerMove, { passive: true });
    window.addEventListener('keydown', onKeyDown, nf);
    window.addEventListener('keyup', onKeyUp, { passive: true });
    window.addEventListener('blur', onBlur);
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    document.addEventListener('visibilitychange', onVisibility);
    Pad.init();
    try { if (window.visualViewport) window.visualViewport.addEventListener('resize', onResize); } catch (e) { /* ignore */ }
    try { if (typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(onResize); ro.observe(root); } } catch (e) { ro = null; }
    let coarse = false;
    try { coarse = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches); } catch (e) { coarse = false; }
    touchMode = coarse; state.touch = coarse;
    // the controller is unplugged or put down: a phone shows its buttons at once, not only after the first touch
    listen('ui_scale', onResize);
    listen('pad_used', (e) => { if (coarse && !e.on) setTouchMode(true); });
    layout();
    return Input;
  },

  /**
   * Enable/disable gameplay input. false: hides the touch controls, releases every pointer and zeroes
   * move/aim/fire/sprint, held keys are let go (a quiet step that is switched on stays: nobody stands up to search a box); keyboard presses for 'inventory', 'map' and 'pause' still register, and `pause` of the controller.
   * true after false starts a ~300 ms grace: touches that began before are ignored, touch taps that start
   * in it never become 'tapshot', and touch / mouse fire cannot start in it (moving works at once).
   * @param {boolean} [on=true]
   */
  enable(on) {
    on = on === undefined ? true : !!on;
    if (on === enabled) return;
    enabled = state.on = on;
    if (on) { enableT = nowMs(); graceUntil = enableT + ENABLE_GRACE; shutFire = Pad.held(Pad.buttonOf('fire')); shutThrow = Pad.held(Pad.buttonOf('throw')); padRest = 1e9; }
    if (!on) {
      releaseAll(true);                                       // a key that is held while a menu opens is let go: it counts again when it is pressed anew
      sprintToggle = false; sprintBlocked = false;
      for (const a of ACTIONS) if (!SYSTEM[a]) pressT[a] = 0;
      state.move.x = state.move.y = 0; state.moveMag = 0;
      state.aimActive = false; state.aimMag = 0;
      state.fire = false; state.fireEdge = false; prevFire = false;
      state.sprint = false; state.sneak = sneakToggle;
    }
    applyLayer();
    refreshSticks(false);
  },

  /**
   * Per-frame update; call once per frame BEFORE the simulation. Reads the controller, runs the
   * sprint-hold / aim-linger timers, resolves all sources into `state` and refreshes visuals.
   * Does not allocate.
   * @param {number} dt seconds since the previous frame
   */
  update(dt) {
    if (!(dt >= 0)) dt = 1 / 60;
    if (dt > 0.25) dt = 0.25;
    rectTimer -= dt;
    if (rectTimer <= 0 && inited) { rectTimer = 1; refreshRect(); }
    if (!Pad.driven) Pad.poll();                                // the main loop does it for the whole game
    readPad(dt);

    // ---- move: touch stick > controller > keyboard
    let mx = 0, my = 0, mag = 0;
    if (enabled) {
      if (mv.active) { mx = mv.vx; my = mv.vy; mag = mv.mag; }
      else if (padMoveMag > 0) { mx = padMoveX; my = padMoveY; mag = padMoveMag; }
      else {
        const kx = (kbDir[3] > 0 ? 1 : 0) - (kbDir[2] > 0 ? 1 : 0);
        const ky = (kbDir[1] > 0 ? 1 : 0) - (kbDir[0] > 0 ? 1 : 0);
        if (kx !== 0 || ky !== 0) {
          const k = kx !== 0 && ky !== 0 ? Math.SQRT1_2 : 1;
          mx = kx * k; my = ky * k; mag = 1;
        }
      }
    }
    state.move.x = mx; state.move.y = my; state.moveMag = mag;

    // ---- sprint
    if (enabled && mv.active && !sneakToggle) {
      if (mv.mag > SPRINT_EDGE) {
        sprintHold += dt;
        if (sprintHold >= SPRINT_HOLD && !sprintBlocked && !autoSprint) { autoSprint = true; press('sprint'); }
      } else {
        sprintHold = 0;
        if (mv.mag < SPRINT_EXIT) autoSprint = false;
      }
    } else { sprintHold = 0; autoSprint = false; }
    if (sprintBlocked && (mag === 0 || (mv.active && mv.mag < SPRINT_EXIT))) sprintBlocked = false;
    if (sprintToggle) {
      if (mag > 0.2) { sprintToggleMoved = true; sprintRest = 0; }
      else if (mag === 0 && sprintToggleMoved && ((state.touch && !mv.active) || (sprintRest += dt) >= SPRINT_REST)) { sprintToggle = false; sprintToggleMoved = false; }
    }
    state.sprint = enabled && !sprintBlocked && (autoSprint || sprintLock || sprintToggle || sprintKeys > 0);
    state.sneak = sneakToggle;

    // ---- aim: touch stick (+ linger) > controller > right mouse button
    if (enabled && am.active) {
      state.aim.x = am.vx; state.aim.y = am.vy; state.aimMag = am.mag;
      state.aimActive = am.mag > AIM_ACTIVE;
    } else if (enabled && aimLinger > 0) {
      aimLinger -= dt;
      state.aim.x = lastAimX; state.aim.y = lastAimY; state.aimMag = lastAimMag; state.aimActive = true;
    } else if (enabled && (padRest < AIM_LINGER || padFire || padAim)) {
      if (padAimMag > PAD_AIM) { state.aim.x = padAimX; state.aim.y = padAimY; state.aimMag = padAimMag; }
      else { state.aim.x = padDirX; state.aim.y = padDirY; state.aimMag = 1; }   // just let go, or a trigger without the right stick: hold the line
      state.aimActive = true;
    } else if (enabled && mouseAim) {                          // the right button: as L2 does, the way the player looks (at the cursor)
      let x = Math.cos(faceAng), y = Math.sin(faceAng);
      if (x !== x) { const dx = state.mouse.x - layoutInfo.w / 2, dy = state.mouse.y - layoutInfo.h / 2, d = Math.sqrt(dx * dx + dy * dy) || 1; x = dx / d; y = dy / d; }
      state.aim.x = x; state.aim.y = y; state.aimMag = 1; state.aimActive = true;
    } else {
      state.aimActive = false; state.aimMag = 0;
    }

    // ---- fire (latched so a click shorter than a frame still fires once)
    if (enabled && am.active && !am.fire && am.mag >= FIRE_RING && graceUntil > 0 && nowMs() >= graceUntil) {
      am.fire = true; fireLatch = true; graceUntil = 0;   // held past the ring through the grace window
    }
    if (enabled && mouseLeft && !mouseFire && !mouseShut && nowMs() >= graceUntil) { mouseFire = true; fireLatch = true; }   // ... and so the button of the mouse
    const f = enabled && ((am.active && am.fire) || mouseFire || padFire || fireLatch);
    const ring = caller !== null && caller.ring, mute = ring && !padFire && !(am.active && am.fire);   // while the ring of the calls is open the mouse does not fire; what was held goes on after it, and is no new shot
    fireLatch = false;
    state.fireEdge = f && !prevFire && !mute;
    prevFire = f;
    state.fire = f && !mute;
    if (ringOn && !ring) { ringOn = false; state.mouse.x = backX; state.mouse.y = backY; }

    // ---- visuals
    if (!inited) return;
    for (let i = 0; i < btns.length; i++) {
      const b = btns[i];
      if (b.denyT > 0) { b.denyT -= dt; if (b.denyT <= 0) { b.denyT = 0; applyBtn(b); } }
    }
    const bs = btnBy.sprint, bn = btnBy.sneak;
    const sa = state.sprint, na = state.sneak;
    if (sa !== bs.intActive) { bs.intActive = sa; applyBtn(bs); }
    if (na !== bn.intActive) { bn.intActive = na; applyBtn(bn); }
    refreshThrow();
    refreshSticks(false);
  },

  /**
   * Edge-triggered action query: true ONCE per press (consumes it). Unconsumed presses expire after 1 s.
   * @param {'reload'|'interact'|'swap'|'weapon1'|'weapon2'|'heal'|'eat'|'throw'|'throwNext'|'inventory'|'map'|'pause'|'sprint'|'sneak'|'tapshot'} action
   * @returns {boolean}
   */
  pressed(action) {
    const t = pressT[action];
    if (!t) return false;
    pressT[action] = 0;
    return nowMs() - t <= PRESS_TTL;
  },

  /**
   * Partial update of a touch button; DOM is touched only when a value changes (safe to call every frame).
   * Buttons: reload, swap, heal, interact, throw, throwNext (these three hidden until visible:true), sprint, sneak,
   * inventory, map, pause; call only while lent (lendCalls).
   * @param {string} action
   * @param {{visible?:boolean, enabled?:boolean, label?:string|null, badge?:string|number|null,
   *          active?:boolean, progress?:number, highlight?:boolean, img?:string|null, tone?:string}} o
   *   label: caption text (null = default caption); badge: small count text (null/''/false hides);
   *   progress: 0..1 ring (0 hides); highlight: pulsing flare-red ring; active: lit state;
   *   img: picture URL in the place of the icon (null = the icon); tone: '' | 'mild' | 'warn' | 'bad' (how urgent),
   *   'calm' (nothing to do), 'none' (something is wrong and nothing helps).
   */
  setButton(action, o) {
    const b = btnBy[action];
    if (!b || !o) return;
    let dirty = false;
    if (o.visible !== undefined) {
      const v = !!o.visible;
      if (v !== b.visible) {
        b.visible = v; b.info.visible = v; dirty = true;
        if (!v) {
          for (const [id, own] of owners) if (own === b) { owners.delete(id); b.downN = 0; }
          if (action === 'throw' && thr.src === 'touch') throwEnd(false);
        }
      }
    }
    if (o.enabled !== undefined) { const v = !!o.enabled; if (v !== b.enabled) { b.enabled = v; b.info.enabled = v; dirty = true; } }
    if (o.label !== undefined) {
      const v = o.label == null || o.label === '' ? null : o.label;
      if (v !== b.label) { b.label = v; if (b.cap) b.cap.textContent = v == null ? b.caption : String(v); }
    }
    if (o.badge !== undefined) {
      const v = o.badge == null || o.badge === '' || o.badge === false ? null : o.badge;
      if (v !== b.badge) { b.badge = v; if (b.badgeEl) b.badgeEl.textContent = v == null ? '' : String(v); dirty = true; }
    }
    if (o.active !== undefined) { const v = !!o.active; if (v !== b.extActive) { b.extActive = v; dirty = true; } }
    if (o.progress !== undefined) {
      let p = +o.progress;
      if (!(p > 0)) p = 0; else if (p > 1) p = 1;
      const idx = Math.round(p * 100);
      if (idx !== b.pIdx) {
        b.pIdx = idx; dirty = true;
        if (b.ringC) b.ringC.style.strokeDashoffset = RING_DASH[idx];
      }
    }
    if (o.highlight !== undefined) { const v = !!o.highlight; if (v !== b.highlight) { b.highlight = v; dirty = true; } }
    if (o.img !== undefined) {
      const v = o.img || null;
      if (v !== b.img) { b.img = v; if (b.picEl) b.picEl.style.backgroundImage = v ? 'url("' + v + '")' : ''; dirty = true; }
    }
    if (o.tone !== undefined) { const v = o.tone || ''; if (v !== b.tone) { b.tone = v; dirty = true; } }
    if (dirty && b.el) applyBtn(b);
  },

  /**
   * Layout / preference options (partial). Triggers a relayout.
   * @param {{leftHanded?:boolean, scale?:number, opacity?:number, showOnDesktop?:boolean, haptics?:boolean}} o
   *   scale: control size 0.8..1.3 (capped by the screen height in landscape); opacity: 0.3..1
   */
  setLayout(o) {
    if (!o) return;
    let re = false;
    if (o.leftHanded !== undefined && !!o.leftHanded !== leftHanded) {
      leftHanded = !!o.leftHanded; re = true;
      if (inited) releaseTouches();
    }
    if (o.scale !== undefined && Number.isFinite(+o.scale)) {
      const v = clamp(+o.scale, 0.8, 1.3);
      if (v !== userScale) { userScale = v; re = true; }
    }
    if (o.opacity !== undefined && Number.isFinite(+o.opacity)) {
      ctlOpacity = clamp(+o.opacity, 0.3, 1);
      if (layer) layer.style.setProperty('--tc-alpha', String(ctlOpacity));
    }
    if (o.showOnDesktop !== undefined) showOnDesktop = !!o.showOnDesktop;
    if (o.haptics !== undefined) hapticsOn = !!o.haptics;
    if (re && inited) layout();
    else applyLayer();
  },

  /**
   * Vibrate (Android Chrome only; silent no-op elsewhere or when haptics are off / before a user gesture).
   * @param {number|number[]|'fire'|'hit'|'hurt'|'pickup'|'extract'|'error'|'tick'} pattern
   * @returns {boolean} whether a vibration was requested
   */
  haptic(pattern) { return haptic(pattern); },
  /** Where the player looks (rad), before update(): a trigger pulled while the right stick rests goes there. */
  setFace(a) { faceAng = a; },

  /**
   * The calls (合図) of a raid with others in it. As long as they are lent there is a button and a key for them; null: neither.
   * @param {null|{field: boolean, ring: boolean, press: () => boolean, at: (x: number, y: number) => boolean, slide: (x: number, y: number) => void, drop: (x: number, y: number) => boolean,
   *   hold: () => void, release: () => void, lean: (x: number, y: number) => void, pick: (n: number) => void, off: () => void}} o  js/ui/callui.js.
   *   A finger: press() on the button opens the field (false: not now), at() is there a word, slide() it moves, drop() it is up: has it said a word? (px of the page) Key and button of the controller: hold() down, release() up,
   *   lean() the way that mouse or right stick show (0, 0 the middle, 1 the rim), pick() the n-th word round the ring. off(): nothing of it, whatever is open or held
   */
  lendCalls(o) {
    if (caller) caller.off();
    caller = o; callBy = '';
    ringOn = leanOn = padShut = mouseShut = false;
    const b = btnBy.call;
    if (o && !b) {
      const n = newBtn(BTN_CALL);
      if (layer) { btnBy.pause.el.insertAdjacentHTML('afterend', btnHtml(n)); bindBtn(n); }
    } else if (!o && b) {
      for (const [id, own] of owners) if (own === b) owners.delete(id);
      btns.splice(btns.indexOf(b), 1);
      delete btnBy.call;
      layoutInfo.buttons = Object.fromEntries(btns.map((q) => [q.action, q.info]));      // (made anew: after a `delete` every look through it, several in a frame, leaves garbage for the rest of the evening)
      if (b.el) b.el.remove();
    } else return;
    if (inited) layout();
  },

  /** A new raid begins at a walk: nothing of the last one is still switched on. */
  fresh() {
    sneakToggle = sprintToggle = sprintToggleMoved = false;
    autoSprint = sprintLock = false; sprintHold = 0;
    state.sneak = state.sprint = false;
  },

  /** Turn sprint off (toggle, auto-sprint, lock, Shift) until the move input is released or re-pushed. */
  cancelSprint() {
    sprintToggle = false; sprintToggleMoved = false;
    autoSprint = false; sprintLock = false; sprintHold = 0;
    sprintBlocked = true;
    state.sprint = false;
  },

  /**
   * Live layout info (read-only): control centres/radii in px of the page (scale.js), zones, scale, safe insets.
   * Lets the HUD keep clear of the controls. Updated on every relayout.
   */
  getLayout() { return layoutInfo; },
};

function haptic(pattern) {
  if (Pad.state.used) return Pad.rumble(pattern);              // the hands are on the controller: it has a setting of its own
  if (!hapticsOn) return false;
  const nav = typeof navigator !== 'undefined' ? navigator : null;
  if (!nav || typeof nav.vibrate !== 'function') return false;
  try { if (nav.userActivation && !nav.userActivation.hasBeenActive) return false; } catch (e) { /* ignore */ }
  let p = pattern;
  if (typeof p === 'string') {
    if (p === 'fire') { const t = nowMs(); if (t - lastFireHaptic < FIRE_HAPTIC_GAP) return false; lastFireHaptic = t; }
    p = HAPTIC_NAMED[p];
  }
  if (p == null || (typeof p !== 'number' && !Array.isArray(p))) return false;
  try { return !!nav.vibrate(p); } catch (e) { return false; }
}
