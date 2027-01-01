// FOGLINE in-raid HUD (hud agent, SPEC §9).
// DOM for text (written only when a value changes) + one full-screen canvas for transient cues
// (sound-direction ring + edge arcs, damage wedges, hit markers, edge chevrons toward seen hostiles that are
// off-screen or under the HUD bands, grenades close by, the way out of fire and gas, radio calls). A burning supply flare gets a small DOM marker at the same edge.
// Positions follow Input.getLayout() so nothing sits under the touch controls. #hud is pointer-events:none;
// only the status block (tap = the body), the weapon card (tap = swap), the extract guide (tap = next extract), the tip card and the map overlay
// take pointer events.
import { Input } from '../core/input.js';
import { Pad } from '../core/pad.js';
import { Render } from '../render/render.js';
import { G } from '../core/state.js';
import { on } from '../core/events.js';
import { UI, onScreen, sideOf, lay, rectOf } from '../core/scale.js';
import { RAID, PLAYER, VISION, TILE } from '../config.js';
import { signalTarget, inSignalRange, listening } from '../raid/signal.js';
import { supplyState } from '../raid/supply.js';
import { onFoot } from '../world/ways.js';
import { guidePin, guidePins } from '../raid/relay.js';
import { diveTarget } from '../raid/dive.js';
import { drawDiveOnMap, diveRoute, drawSignalOnMap, exitLeg, signalRoute } from './signalnav.js';
import { def, WEAR_MAX } from '../game/itemutil.js';
import { PASS } from '../data/cat/atoll.js';
import { gunDef } from '../game/gun.js';
import { CALIBER_NAMES } from '../data/items.js';
import { BODY, PARTS, FX_NAMES } from '../raid/body.js';
import { healPick } from '../raid/player.js';
import { carriedThrows, throwPick } from '../raid/throw.js';
import { asleepHere } from '../raid/down.js';
import { isLocked, lockWay, opens } from '../raid/lock.js';
import { earshot } from '../raid/deeds.js';
import { VAULT_BY_ID, vaultLabel } from '../data/vaults.js';
import { vaultMark } from './mapui.js';
import { surveyMarks } from '../game/survey.js';
import { surveyPins, drawPins } from './surveypins.js';
import { cardBrief, cardRows, crossSpots, digRows, inkCross } from './slipmarks.js';
import { LOCK_BY_ID } from '../data/locks.js';
import { allItems, countItem } from '../game/inventory.js';
import { handoverHave, killsFor, taskState } from '../game/profile.js';
import { followed, openWork } from '../game/board.js';
import { errandNote, errandZones } from '../raid/errand.js';
import { iconURL } from '../render/plates.js';
import { liveFigure } from './bodyview.js';
import { MapView, mapGestures } from './mapview.js';
import { barAt, besideMark, inArea, layNames } from './chartnames.js';
import { InvUI } from './invui.js';
import { factionName, deathText, exitParticle, goalText } from '../data/tasks.js';
import { esc, fmt, fmtTime, clamp, angleDiff, TAU } from '../core/util.js';
import { tx as textHTML, ph as phrase, nm as nameHTML } from './dialog.js';
import { sign, signed } from './padglyph.js';
import { Keys } from '../core/keys.js';
import { drawSign, signNo } from './pingmarks.js';
import { stationList, dangerHere, stationNames, drawStations } from './atollnav.js';
import { callName, Mates, NOBODY, whyNot } from './matesui.js';
import { Down } from './downui.js';
import { Calls } from './callui.js';

/* ------------------------------------------------------------------------------------------------
 * Constants
 * ---------------------------------------------------------------------------------------------- */
const C_BONE = '#e8e4d8', C_MIST = '#9fb3ab', C_RED = '#ff4d3a', C_OCHRE = '#d6b56c', C_SODIUM = '#ffb44a';
const C_SHADE = 'rgba(4,7,6,0.62)';
const SIGN_OUT = 25;                 // px outside the sound ring: clear of the arrow of a shot
const PING_N = 32, PING_LIFE = 1.25;
const WEDGE_N = 8, WEDGE_LIFE = 1.35;
const HIT_N = 10;
const CH_N = 12;                                // edge chevrons drawn at most
const BAND_ROW = 26;                            // first toast row under the column top: part of the top band
const HIT_LIFE = [0.3, 0.34, 0.62, 0.46];        // hit, armor, kill, a hit the 持ち味 of the gun made stronger
const SLOW_STEP = 0.25;                         // s between low-rate refreshes (extract info, carried counts)
const INTRO_TWO = 540, INTRO_WIDE = 600;         // px: from what width on the ways out stand in two columns, and how wide the card gets then
const INTRO_LEAST = 5;                          // ways out it names at least, before it rather covers the player
const INTRO_TIME = 4.2, INTRO_ROW = 0.8;         // s the card of the beginning stays: so long at least, and so much for every way out it names
const TIP_TIME = 7, TIP_REST = 5;                // s a tip stays; s of peace at least after its ×
const TIP_LINE = 18.85, TIP_SLIM = 300;          // px: a line of its text; a narrower card has its number above the ×
const KEY_ROW = 172, KEY_CALL = 58;               // px: the names of three keys, to the left of the weapon card; and of a fourth in a raid with others
const MATES_W = 168, MATES_LEAST = 74, GUIDE_SLIM = 168, LYING_LOW = 560;     // px: width of the list of the others at most and at least, of the guide in two lines beside it; a lower window is a phone on its side
const PAD_TILES = 169, PAD_ROW = 83;             // px: width of the three tiles of the controller with the sign that hangs over; upright, from the card up to their top
const FEED_ROWS = 92, RING_WORDS = 162;         // px: height of the kill feed in its band; from the middle of a countdown ring to the end of its words
const CALLS_W = 207;                             // px: from the edge of the picture to the far side of the field of 合図 (js/ui/callui.js), and a little more
const TOAST_MAX = 3, TOAST_LIFE = 2.8, FEED_MAX = 3, FEED_LIFE = 4.6;
const VERB = { strike: '近接', collect: '集荷', deliver: '届ける', container: '調べる', corpse: '漁る', ground: '拾う', switch: '起動', dig: '掘る', door: '開ける', pay: '支払う', receive: '受信', cache: '開ける', help: '助ける' };
const STATUS_RANK = { open: 0, pending: 1, paid: 2, locked: 3, unknown: 4, closed: 5 };
const GUIDE_ONE = 244;                           // px of the guide at the top in which every way out fits on one line, with its state

// | = here a line may end, and nowhere else: they are the first words a new player reads
const tipSticks = (left) => (left ? '右スティックで|移動、|左で照準。' : '左スティックで|移動、|右で照準。') + '|外側のリングまで|倒すと射撃。';
const TIPS_TOUCH = [   // after the sticks
  '箱や遺体に|近づくと|ボタンが出る。|押すと|中身が少しずつ|見えてくる。',
  '上の矢印を|タップで|案内を切り替え。|脱出地点に|7秒とどまれば|帰還。',
  '傷を負ったら|「回復」の|ボタン。|いま要る手当てを|選んで使う。',
];
const TIPS_HELD = [   // with a controller, or with keys and mouse: the signs show what is in the hands
  '{ls}で移動、|{rs}で狙い、|{do:fire}で撃つ。|{do:sprint}を押すと走る。',
  '箱や遺体に|近づいて{do:interact}で|調べる。|中身は|少しずつ|見えてくる。',
  '{do:reload}で装填、|{do:swap}で|持ち替え。|{do:inventory}で所持品、|{do:map}で地図。',
  '{do:guide}で|案内を切り替え。|脱出地点に|7秒とどまれば|帰還。',
  '傷を負ったら{do:heal}。|いま要る手当てを|選んで使う。',
];

/** px every phrase of every tip needs (13 px text; a letter or a digit rather less; the picture of a button is as wide as two, a key wider). */
const tipParts = (t, wide) => t.replace(/\{ls\}/g, wide ? 'xxxxxxx' : 'xx').replace(/\{[^}]+\}/g, wide ? 'xxx' : 'xx').split('|').map((s) => s.length * 13);
// the two last of the first list: words that are gone, for which the card of a phone keeps its room
const TIP_PARTS = [...[tipSticks(false), tipSticks(true), ...TIPS_TOUCH].map((t) => tipParts(t)), [104, 91, 117, 117], [65, 65, 104, 65, 91, 39]], TIP_PARTS_PAD = TIPS_HELD.map((t) => tipParts(t)), TIP_PARTS_KEYS = TIPS_HELD.map((t) => tipParts(t, true));

// precomputed style strings (no per-frame string building)
const SX = new Array(201);
for (let i = 0; i <= 200; i++) SX[i] = 'scaleX(' + (i / 200).toFixed(3) + ')';
const ROT = new Array(180);
for (let i = 0; i < 180; i++) ROT[i] = 'rotate(' + (i * 2) + 'deg)';
const OPA = new Array(51);
for (let i = 0; i <= 50; i++) OPA[i] = (i / 50).toFixed(2);
const RING_C = 2 * Math.PI * 44;
const RING = new Array(101);
for (let i = 0; i <= 100; i++) RING[i] = (RING_C * (1 - i / 100)).toFixed(1);
const NUMS = new Array(1000);
const num = (n) => (n >= 0 && n < 1000 && (n | 0) === n ? (NUMS[n] || (NUMS[n] = String(n))) : String(n));

// map tile colours (one fill per legend char; containers/spawns/bodies use their floor)
const TILE_COL = {
  '"': '#1f2d24', ',': '#141b1a', '.': '#222d2a', ':': '#2a302a', '_': '#3a4540', '=': '#34403e', '+': '#3a4540',
  '#': '#9aa7a1', '%': '#a3826d', H: '#4d6a78', T: '#2f4b36', w: '#bcd2d4', f: '#56645f', '~': '#0b1f26',
  v: '#5d483a', c: '#6e5c40', D: '#ff4d3a',
};
const TILE_RGB = Object.fromEntries(Object.entries(TILE_COL).map(([k, v]) => [k, [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16))]));
const MAP_GRAIN = 4;                             // px a tile in the picture of the chart

/* ------------------------------------------------------------------------------------------------
 * Icons (24×24, stroke = currentColor unless class f)
 * ---------------------------------------------------------------------------------------------- */
const IC = {
  drop: '<path d="M12 3.2c-2.9 4.1-5.6 7.3-5.6 10.6a5.6 5.6 0 0 0 11.2 0c0-3.3-2.7-6.5-5.6-10.6z"/>',
  cross: '<rect x="4" y="4" width="16" height="16" rx="3.6"/><path d="M12 8.1v7.8M8.1 12h7.8"/>',
  weight: '<path d="M9.2 8.2a2.8 2.8 0 1 1 5.6 0"/><path d="M6.4 9.6h11.2l2 9.8H4.4z"/>',
  vest: '<path d="M8.7 3.6c.7 1.8 1.8 2.7 3.3 2.7s2.6-.9 3.3-2.7l3.5 1.7-1.7 4v10.9H6.9V9.3l-1.7-4z"/>',
  helm: '<path d="M4 16.2a8 8 0 0 1 16 0v2.2h-7v-3.6H4z"/>',
  arrow: '<path d="M21.2 12 8.8 4.2v5.1H2.8v5.4h6v5.1z"/>',
  bone: '<path d="M7.2 9.6a2.6 2.6 0 1 1 2.4-2.4l2 2-1.2 2.2 2.6.2-1.2 2.4 2.4 2.2a2.6 2.6 0 1 1-2.6 2.6l-2.2-2.4"/><path d="M9.8 11.8 7.2 9.6"/>',
  gone: '<circle cx="12" cy="12" r="8.4"/><path d="M8.6 8.6l6.8 6.8M15.4 8.6l-6.8 6.8"/>',
  pain: '<path d="M13.4 2.8 6.2 13h4.6l-1.4 8.2L17.8 10h-5z"/>',
  pill: '<rect x="2.6" y="8" width="18.8" height="8" rx="4" transform="rotate(-38 12 12)"/><path d="M9.6 8.9l5 6.3"/>',
  up: '<path d="M6 11.6l6-6 6 6M6 18l6-6 6 6"/>',
  down: '<path d="M6 6l6 6 6-6M6 12.4l6 6 6-6"/>',
  food: '<path d="M7 3.4v6.2a2.6 2.6 0 0 0 2.6 2.6V21M7 3.4M12.2 3.4v6.2a2.6 2.6 0 0 1-2.6 2.6M9.6 3.4v5M17 12.6V3.4c-2 1-2.8 3.6-2.8 6.4 0 1.7 1 2.8 2.8 2.8V21"/>',
  hush: '<rect x="8.4" y="8" width="13" height="8" rx="1.6"/><path d="M2.6 10.4h5.8M2.6 13.6h5.8M12.4 8v8M16.4 8v8"/>',
  fix: '<path d="M14.6 6.6a4.4 4.4 0 0 1 5.4-1.2l-2.8 2.8.6 2 2 .6 2.8-2.8a4.4 4.4 0 0 1-6 5L9 20.6a2 2 0 0 1-2.8 0l-.8-.8a2 2 0 0 1 0-2.8l7.6-7.6z"/>',
  close: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  plus: '<path d="M12 5.5v13M5.5 12h13"/>',
  minus: '<path d="M5.5 12h13"/>',
  swap: '<path d="M4.8 8.4h13.4"/><path d="M15 5.2l3.2 3.2-3.2 3.2"/><path d="M19.2 15.6H5.8"/><path d="M9 12.4l-3.2 3.2L9 18.8"/>',
  kill: '<path d="M6 6l12 12M18 6 6 18"/><circle cx="12" cy="12" r="4.2"/>',
  dot: '<circle cx="12" cy="12" r="3.4"/>',
  lamp: '<path d="M12 2.6a6.6 6.6 0 0 0-3.9 11.9c.8.6 1.2 1.3 1.2 2.2v.5h5.4v-.5c0-.9.4-1.6 1.2-2.2A6.6 6.6 0 0 0 12 2.6zM9.6 18.8h4.8v1.4H9.6zm1 2.4h2.8l-.6 1h-1.6z"/>',
  me: '<path d="M21 12 5 4.5l3.6 7.5L5 19.5z"/>',
  sneak: '<circle cx="15.7" cy="5.3" r="2.1"/><path d="M13.6 8.3c-2.6.5-4.6 2.1-5.4 4.8M12.9 9.6l2.3 3.1 2.7.5M8.2 13.1l4.7 1.8-.8 4.7h2.5M8.2 13.1l-2 4.2-2.6 2.2M3 21.4h18"/>',
  luck: '<path d="M12 2.6c-2.2 0-2.6 2.9 0 4.6 2.6-1.7 2.2-4.6 0-4.6z"/><path d="M8 8.4h8l1.6 2.4v9.4H6.4v-9.4z"/><path d="M9.6 15.2l1.8 1.8 3.2-3.8"/>',
  lob: '<path d="M7.2 15.4C8 9.6 11.9 6.3 18 6.2"/><path d="M14.9 3 18.2 6.2 15 9.5"/><circle cx="6.6" cy="18.4" r="2.6"/>',
};
/** A span of time on a chip: seconds of the last minute, else minutes. */
const span = (s) => (s < 60 ? num(s) : num(Math.ceil(s / 60)) + '分');
const times = (n) => (n > 1 ? '×' + n : '');
/** State chips, most urgent first (what does not fit is left out from the end): [class, icon, number → text, filled icon]. -1 hides one. */
const CHIPS = [
  ['vital', '', (v) => BODY[PARTS[v]].name + '！'], ['heavy', 'drop', times, 1], ['light', 'drop', times], ['gone', 'gone', times], ['frac', 'bone', times],
  ['pain', 'pain', () => '', 1], ['pk', 'pill', span], ['fxup', 'up', span], ['fxdn', 'down', span],
  ['arm', 'vest', (v) => v + '%'], ['hlm', 'helm', (v) => v + '%'], ['load', 'weight', (v) => (v / 10).toFixed(1) + 'kg'],
  ['luck', 'luck', () => ''],                                 // an お守り works: 0, one that catches him when he falls: 1, and has done so: 2
];
const CHIP = {};              // class → { el, b, v, say }
const svg = (inner, cls) => '<svg class="hi' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + inner + '</svg>';

/* ------------------------------------------------------------------------------------------------
 * Module state
 * ---------------------------------------------------------------------------------------------- */
let root = null, scr = null, invOv = null, modalEl = null, under = null;
let inited = false;
let cur = null;               // raid the HUD was begun for
let touchUI = false;          // coarse pointer device (phone / tablet)
let touchCls = null;          // last value of the root 'touch' class (mirrors Input.state.touch)
let mates = 0;                // how many others are in this raid; 0 = he plays alone, and matesui.js and callui.js are asked nothing
let frameAt = 0;              // ms of the day at the last frame with others in the raid
let downs = false;            // can one lie on the ground in this raid and be helped up? Only then is downui.js asked anything
let hand = '';                // what the player holds: 'pad', 'touch' (a phone) or 'keys'; it decides which words and pictures stand here
const E = {};                 // element refs

// cue canvas
let cv = null, ctx = null, cvW = 0, cvH = 0, cvDpr = 1, cvDirty = false, ro = null;

// pools (typed arrays, fixed size)
const pAng = new Float32Array(PING_N), pAge = new Float32Array(PING_N).fill(99), pLoud = new Float32Array(PING_N);
const pCat = new Uint8Array(PING_N), pSeen = new Uint8Array(PING_N), pFac = new Uint8Array(PING_N);   // pFac: sign of the faction (pingmarks.js), 0 = none
const pX = new Float32Array(PING_N), pY = new Float32Array(PING_N);   // world point of the noise
const chX = new Float32Array(CH_N), chY = new Float32Array(CH_N), chA = new Float32Array(CH_N), chK = new Uint8Array(CH_N);
let chN = 0;
const arX = new Float32Array(PING_N), arY = new Float32Array(PING_N);   // middle of the arcs at the edge that tell of a noise beyond the picture
let arN = 0;
const EP = [0, 0];                              // edgePoint() result
const wAng = new Float32Array(WEDGE_N), wAge = new Float32Array(WEDGE_N).fill(99), wAmt = new Float32Array(WEDGE_N);
const wX = new Float32Array(WEDGE_N), wY = new Float32Array(WEDGE_N), wR = new Float32Array(WEDGE_N);   // circle around the drawn wedge
const hX = new Float32Array(HIT_N), hY = new Float32Array(HIT_N), hAge = new Float32Array(HIT_N).fill(99);
const hKind = new Uint8Array(HIT_N), hWorld = new Uint8Array(HIT_N);
let lastNoise = null;
let rareId = null;                              // the 幻 item that was just found (event 'rare', before its toast)
let evX = 0, evY = 0, evPend = false;          // world point of the hit/death event being dispatched
let hurt = 0;                                   // red flash 0..1 (decays)

// low-rate data
let slowT = 0;
let exInfo = null, posts = null, objectives = null;
function listPosts(raid) {
  posts = stationList(raid);
  const alive = posts.filter(s => s.status === 'post');
  if (objectives && alive.length !== objectives.length) { gManual = false; gSel = gIdx = -1; }
  objectives = alive.length ? alive : null;
}
let nMeds = 0, nAmmo = 0, cntCal = null;

// layout (from Input.getLayout)
const LY = { w: -1, h: -1, s: -1, left: null, sl: -1, sr: -1, st: -1, sb: -1, port: null, ctl: null };
const THUMBS = ['sneak', 'sprint', 'heal', 'swap', 'reload', 'interact'];
const CORNERS = ['pause', 'inventory', 'map', 'call'];     // (the last only in a raid with others)
/** Derived layout (root CSS px) used by the per-frame code; set by syncLayout(). */
const LZ = {
  colDx: 0, colHome: 0, place: null, colTop: 0, colTopCur: -1, colMax: 1e9, colShift: 0, exY: 0, wpT: 1e9,
  prY: 0, prX: 0, prSide: 0, prRoom: 1e9, prB: 0, prW: 0, prMax: 200,   // prompt: middle row, anchor x, side (-1 right-anchored, 0 above the weapon card), room beside its button, bottom edge above the card, root width
  exX: 0, exR: 0,   // countdown ring: middle, radius
  tipDx: 0, tipW: 400,   // tip card: shift from the centre, width
  inA: { t: 0, h: 0, w: 0, w2: 0, over: 0 }, inB: { t: 0, h: 0, w: 0, over: 0 },   // w2: the width there is for two columns, over: the height above the player
  tcX: 0, tcW: 0, tcB: 0, wpW: 0,   // with others in the raid: clock and way out, middle, width, lower edge; width of the weapon card
  stL: 0, stR: 0, stB: 0,   // lying: the status block, left, right and lower edge (upright nothing of the world reaches up to it)
  bT: 0, bB: 1e9, sL: 0, sR: 1e9,   // free play area: below the top band, above the bottom band, inside the safe area
  bE: 1e9, tileT: 1e9, tileL: 0, tileR: 0,   // … as far down as the weapon card, for the pin of somebody who lies there; upright, the tiles of the controller over that card
};
let feedInCol = false;   // kill feed lives in the column (portrait / narrow landscape)
let colH = 0;            // last measured column height
let lineSeq = 0;         // creation order of toast / feed lines
let mapSay = 0;          // s that the line on the open chart still stands: about one of the others, or what is about to hit him
let tipYield = false;    // tip card stepped aside for a toast that did not fit
let tipThru = false;     // the runner stands under the tip card
const colB = [0, 0, 0, 0], colL = [0, 0, 0, 0], colR = [0, 0, 0, 0];
let colN = 0, colFeed = -1;   // visible column blocks (see fitColumn); which of them is the feed
let portrait = false;

// diff caches
let dHp = -1, dHpQ = -1, dTrQ = -1, dStQ = -1, dStFull = null, dTired = null, dNoRun = null, dLow = null, dCrit = null, dWat = -1, dEne = -1, dWatC = -1, dEneC = -1;
let chipsNew = true;   // the row of state chips has to be fitted again
let kgTold = 0;               // how heavy a load the player has been told about in this raid (1 = slower, 2 = cannot run)
let fig = null;               // the live figure (bodyview.js)
let vitality = 1;             // 0..1 how near death: the whole body, or head or chest alone, whichever is worse
let badFx = 0;                // after-effects at work, to say when one sets in
let trail = 1, trailHold = 0;
let dSecs = -1, dWarn = null, dTide = null, dDps = -1;
let gEx = null, gNone = null, gStatus = '', gLabel = null, gDist = -1, gInside = null, gRot = -1, gIdx = -1, gN = -1, gSel = -1, gManual = false, gTold = '';
const gRound = [];                               // the ways out shown since the first of this round, each once
let gReceived = -1;
let wW = undefined, wG = null, wId = null, wMag = -1, wMagMax = 0, wLow = null, wRes = -2, wAmmoId = undefined, wAct = -1, wProg = -1, wSlots = -1, wCond = -2;
let nameT = 0;                // s the name of the gun still stands over its box
// treatment, throwing, locks: looked up a few times a second (they walk through the bags)
let pick = null, pickUses = 0, pickImg = null, thr = null, thrNext = null, thrImg = null, thrNextImg = null, thrId = null, thrShown = false;
let iObj = null, iWay = null, iImg = null;
let lkOn = false, lkProg = -1, lkSec = -1, lkWay = '';
let helpUp = false;                                  // the countdown of the exit gives its place to the words 「…を助け起こす」
let careY = 1e9;                                     // px: the upper edge of the two of us while I can help somebody, or am at it: lines stand above it, or wait
let exOn = false, exN = -1, exProg = -1, exName = null;
let msgT = 0, msgOn = false;
let endKind = null;
let dVig = -1, dSup = -1, dTideV = -1, dHurt = -1, dHaz = -1;
let napper = null;                                   // who lies beside me and cannot be helped just now, and why: there is no button, and that has to be said
let promptTxt = null, promptOn = null, promptLow = null, promptOne = null, promptThru = null, promptAway = false, promptHush = false;
const FL_W = 31, FL_H = 12;                     // half size of the flare marker (matches the CSS)
let flOn = false, flX = -1, flY = -1, flRot = -1, flDist = -1, flSide = 1;

// interact / buttons
const B_INT = { visible: false, label: null, img: null, tone: '', progress: 0, highlight: false };
const B_HEAL = { visible: true, badge: null, progress: 0, enabled: true, img: null, tone: '', label: null };
const B_RELOAD = { visible: true, progress: 0, highlight: false, tone: '', label: null };
const B_SWAP = { visible: true, progress: 0, img: null, tone: '' };
const B_THROW = { visible: false, badge: null, img: null, progress: 0, tone: '' };
const B_NEXT = { visible: false, img: null };
const B_SPRINT = { visible: true, tone: '', label: null };

// intro / tips
let introOn = false, introT = 0, introLong = INTRO_TIME;
const later = [];          // good news while the opening card lies over the lines: told when it has gone
let tips = false, tipIdx = -1, tipT = 0, tipWait = 0;
let tipOff = false;      // its × put the card away; the next one comes when its time is over

// toasts / feed
const toasts = [];  // { el, t, life, msg }
const feeds = [];

// map overlay
let mapOn = false, mapImg = null, mapImgRaid = null, mapImgVer = -1, mapSig = '', mapS = 0, mapOX = 0, mapOY = 0;
const mapView = new MapView(), mapPart = [0, 0, 0, 0];   // what is in sight of the chart, and the part of it that is painted: x0, y0, x1, y1
let mapCompose = true, mapT = 0, mapMeRot = -1, mapMeX = -1e9, mapMeY = -1e9;

/* ------------------------------------------------------------------------------------------------
 * DOM
 * ---------------------------------------------------------------------------------------------- */
function build() {
  root.classList.add('hud');
  // cue canvas + full-screen tints lie beside the HUD, under the touch controls (z 3 < .tc-layer 5), so vignettes and edge wedges never
  // wash out or cover a button. The canvas has the pixels of the window, not of the page: inside a layer that is drawn larger
  // (js/core/scale.js) every frame of it would be scaled anew, which costs a computer without a graphics card half its frames
  cv = document.createElement('canvas');
  cv.className = 'hud-cv';
  cv.setAttribute('aria-hidden', 'true');
  under = document.createElement('div');
  under.className = 'hud-under';
  under.setAttribute('aria-hidden', 'true');
  under.innerHTML =
    '<div class="hud-vig hv-tide"></div>' +
    '<div class="hud-vig hv-sup"></div>' +
    '<div class="hud-vig hv-haz"></div>' +
    '<div class="hud-vig hv-hp"><i></i></div>' +
    '<div class="hud-vig hv-hurt"></div>';
  if (root.parentNode) root.parentNode.insertBefore(under, root); else root.appendChild(under);
  under.before(cv);
  root.innerHTML =
    // status (top-left, right of the pause button)
    '<div class="hud-st hud-tap" role="button" tabindex="-1" aria-label="体の状態を開く">' +
      '<span class="hs-fig"></span>' +
      '<div class="hs-body"><div class="hs-row"><b class="hs-hp num">300</b><span class="hs-bars">' +
        '<span class="hs-bar hs-hpb"><i class="hs-trail"></i><i class="hs-fill"></i></span>' +
        '<span class="hs-bar hs-stb"><i class="hs-fill"></i></span></span></div>' +
      '<div class="hs-need"><span class="hs-nd hs-wat">' + svg(IC.drop, 'f') + '<i class="hs-bar"><i class="hs-fill"></i></i></span>' +
        '<span class="hs-nd hs-ene">' + svg(IC.food) + '<i class="hs-bar"><i class="hs-fill"></i></i></span></div>' +
      '<div class="hs-chips">' + CHIPS.map(([k, icon, , fill]) => '<span class="hs-chip hs-' + k + '" hidden>' + (icon ? svg(IC[icon], fill ? 'f' : '') : '') + '<b class="num"></b></span>').join('') + '</div>' +
      '</div></div>' +
    // timer + extract guide (top-centre)
    '<div class="hud-top">' +
      '<div class="ht-clock"><span class="ht-time num">0:00</span><span class="ht-tide"><b>白潮</b><span class="num"></span></span></div>' +
      '<div class="ht-guide hud-tap" role="button" tabindex="-1" aria-label="タップで案内を切り替え">' +
        '<span class="ht-arr">' + svg(IC.arrow, 'f') + '</span><span class="ht-name"></span>' +
        '<span class="ht-dist num"></span><span class="ht-lbl"></span><span class="ht-dots"></span></div>' +
    '</div>' +
    // tip + toasts column (under the timer)
    '<div class="hud-col">' +
      '<div class="hud-tip hud-tap" hidden><span class="tp-n num"></span><p class="tp-t"></p>' +
        '<button class="tp-x" type="button" aria-label="ヒントを閉じる">' + svg(IC.close) + '</button></div>' +
      '<div class="hud-toasts" aria-live="polite"></div>' +
      '<div class="hud-feed"></div>' +
    '</div>' +
    // burning supply flare off-screen: arrow and distance at the edge of the free play area
    '<div class="hud-flare" aria-hidden="true"><span class="hf-arr">' + svg(IC.arrow, 'f') + '</span><b class="num"></b></div>' +
    // interact prompt (full contextual label next to the interact button)
    '<div class="hud-prompt" hidden><span class="hp-key num"></span><span class="hp-l"><span class="hp-t"></span><span class="hp-c"></span></span></div>' +
    // weapon card (bottom-centre)
    '<div class="hud-wp hud-tap" role="button" tabindex="-1" aria-label="武器を持ち替える">' +
      '<span class="hw-l"><span class="hw-pic"><i class="hw-gun"></i></span>' +
        '<span class="hw-meta"><span class="hw-cond num" hidden>' + svg(IC.fix) + '<b></b></span><span class="hw-hush" hidden>' + svg(IC.hush) + '</span><span class="hw-mode"></span><span class="hw-ammo"></span><span class="hw-cal"></span></span></span>' +
      '<span class="hw-r"><b class="hw-mag num"></b><span class="hw-res num"></span></span>' +
      '<span class="hw-slots"><i></i><i></i></span><span class="hw-k hw-k1">' + sign('do:weapon1') + '</span><span class="hw-k hw-k2">' + sign('do:weapon2') + '</span><span class="hw-k hw-kr">' + sign('do:reload') + '</span>' +
      '<span class="hw-act"></span><span class="hw-name"></span><span class="hw-jam"><b>弾詰まり</b><span></span></span><i class="hw-prog"><i></i></i>' +
    '</div>' +
    // extraction countdown + centre message
    // with a controller: what the treatment button, the throwing button and the quiet step are at
    '<div class="hud-acts" hidden>' + ACTS.map((k) => '<span class="ha ha-' + k + '" hidden><i class="ha-pic">' + svg(k === 'heal' ? IC.cross : k === 'sneak' ? IC.sneak : IC.lob) + '</i><b class="num"></b><small></small>' + sign('do:' + k) + '</span>').join('') + '</div>' +
    // with a keyboard: what else there is to press
    '<div class="hud-keys" aria-hidden="true">' + [['inventory', '所持品'], ['map', '地図'], ['body', '状態']].map(([k, t]) => '<span>' + sign('do:' + k) + t + '</span>').join('') + '</div>' +
    '<div class="hud-ex" hidden><svg class="hx-ring" viewBox="0 0 100 100" aria-hidden="true"><circle class="hx-bg" cx="50" cy="50" r="44"/>' +
      '<circle class="hx-fg" cx="50" cy="50" r="44"/></svg><b class="hx-n num"></b><span class="hx-l"><span>脱出中</span><span class="hx-name"></span></span></div>' +
    // work on a lock: how far, with what, and what it costs
    '<div class="hud-lock" hidden><svg class="hx-ring" viewBox="0 0 100 100" aria-hidden="true"><circle class="hx-bg" cx="50" cy="50" r="44"/>' +
      '<circle class="hx-fg" cx="50" cy="50" r="44"/></svg><b class="hk-n num"></b><span class="hk-l"><b></b><span></span></span></div>' +
    '<div class="hud-msg" aria-live="assertive"></div>' +
    '<div class="hud-intro" hidden></div>' +
    '<div class="hud-end" hidden><div class="he-in"><div class="he-t"></div><div class="he-s num"></div><div class="he-n"></div></div></div>' +
    // map overlay
    '<div class="hud-map" hidden role="dialog" aria-label="地図">' +
      '<div class="hm-side"><div class="hm-title"></div><div class="hm-en num"></div>' +
        '<div class="hm-meta"><span class="hm-time num"></span><span class="hm-cond"></span></div>' +
        '<div class="hm-scroll"><button class="hm-dive" type="button" hidden><i aria-hidden="true"></i><b></b><span></span></button>' +
        '<button class="hm-signal" type="button" hidden><span class="hm-sig-icon" aria-hidden="true"></span><b></b><span></span></button>' +
        '<ul class="hm-list"></ul><div class="hm-more"></div>' +
        '<div class="hm-legend"><span><i class="lg lg-open"></i>脱出可能</span><span><i class="lg lg-cond"></i>条件あり</span>' +
          '<span><i class="lg lg-off"></i>使用不可・不明</span><span><i class="lg lg-sw"></i><span class="hm-switch"></span></span></div></div></div>' +
      '<div class="hm-body"><div class="hm-view"><canvas class="hm-cv"></canvas><span class="hm-me">' + svg(IC.me, 'f') + '</span><span class="hm-bar num" hidden>30m</span></div><div class="hm-say" hidden></div></div>' +
      '<div class="hm-zoom" data-padrep><button class="hm-in" type="button" aria-label="地図を拡大">' + svg(IC.plus) + '</button>' +
        '<button class="hm-out" type="button" aria-label="地図を縮小">' + svg(IC.minus) + '</button></div>' +
      '<button class="hm-x" type="button" aria-label="地図を閉じる">' + svg(IC.close) + '</button>' +
    '</div>';

  const q = (s) => root.querySelector(s);
  const qu = (s) => under.querySelector(s);
  ctx = cv.getContext('2d');
  E.vTide = qu('.hv-tide'); E.vSup = qu('.hv-sup'); E.vHp = qu('.hv-hp'); E.vHurt = qu('.hv-hurt'); E.vHaz = qu('.hv-haz');
  E.st = q('.hud-st'); E.chips = q('.hs-chips'); E.hp = q('.hs-hp'); E.hpFill = q('.hs-hpb .hs-fill'); E.hpTrail = q('.hs-trail');
  E.stb = q('.hs-stb'); E.stFill = q('.hs-stb .hs-fill');
  E.wat = q('.hs-wat'); E.watF = q('.hs-wat .hs-fill'); E.ene = q('.hs-ene'); E.eneF = q('.hs-ene .hs-fill');
  for (const c of CHIPS) { const el = q('.hs-' + c[0]); CHIP[c[0]] = { el, b: el.lastChild, v: -1, len: 0, tone: null, say: c[2] }; }
  fig = liveFigure(q('.hs-fig'));
  E.top = q('.hud-top'); E.clock = q('.ht-clock'); E.time = q('.ht-time'); E.dps = q('.ht-tide .num');
  E.guide = q('.ht-guide'); E.arr = q('.ht-arr'); E.gName = q('.ht-name'); E.gDist = q('.ht-dist'); E.gLbl = q('.ht-lbl'); E.gDots = q('.ht-dots');
  E.col = q('.hud-col'); E.tip = q('.hud-tip'); E.tipN = q('.tp-n'); E.tipT = q('.tp-t'); E.tipX = q('.tp-x');
  E.toasts = q('.hud-toasts'); E.feed = q('.hud-feed');
  E.flare = q('.hud-flare'); E.flArr = q('.hf-arr'); E.flDist = q('.hud-flare b');
  E.prompt = q('.hud-prompt'); E.promptT = q('.hp-t'); E.promptC = q('.hp-c'); E.promptK = q('.hp-key');
  E.wp = q('.hud-wp'); E.wName = q('.hw-name'); E.wMode = q('.hw-mode'); E.wAmmo = q('.hw-ammo');
  E.wMag = q('.hw-mag'); E.wRes = q('.hw-res'); E.wSlots = q('.hw-slots'); E.wAct = q('.hw-act'); E.wProg = q('.hw-prog i');
  E.wGun = q('.hw-gun'); E.wHush = q('.hw-hush'); E.wCond = q('.hw-cond'); E.wCondN = q('.hw-cond b'); E.wCal = q('.hw-cal'); E.wJam = q('.hw-jam span');
  E.acts = q('.hud-acts');
  for (const k of ACTS) { const el = q('.ha-' + k); act3[k] = { el, pic: el.firstChild, num: el.querySelector('b'), lab: el.querySelector('small'), on: false, img: null, label: '', badge: null, tone: '' }; }
  E.lock = q('.hud-lock'); E.lkN = q('.hk-n'); E.lkFg = q('.hud-lock .hx-fg'); E.lkWay = q('.hk-l b'); E.lkSay = q('.hk-l span');
  E.ex = q('.hud-ex'); E.exN = q('.hx-n'); E.exFg = q('.hud-ex .hx-fg'); E.exName = q('.hx-name');
  E.msg = q('.hud-msg'); E.intro = q('.hud-intro');
  E.end = q('.hud-end'); E.endT = q('.he-t'); E.endS = q('.he-s'); E.endN = q('.he-n');
  E.map = q('.hud-map'); E.mTitle = q('.hm-title'); E.mEn = q('.hm-en'); E.mTime = q('.hm-time'); E.mCond = q('.hm-cond');
  E.mSwitch = q('.hm-switch');
  E.mDive = q('.hm-dive'); E.mFile = q('.hm-dive b'); E.mFollow = q('.hm-dive span');
  E.mSignal = q('.hm-signal'); E.mTarget = q('.hm-signal b'); E.mTrack = q('.hm-signal span:last-child');
  E.mScroll = q('.hm-scroll'); E.mMore = q('.hm-more'); E.mList = q('.hm-list'); E.mBody = q('.hm-body'); E.mCv = q('.hm-cv'); E.mMe = q('.hm-me'); E.mX = q('.hm-x');
  E.mView = q('.hm-view'); E.mSay = q('.hm-say'); E.mBar = q('.hm-bar'); E.mIn = q('.hm-in'); E.mOut = q('.hm-out');
  for (const c of [E.exFg, E.lkFg]) { c.style.strokeDasharray = RING_C.toFixed(1) + ' 999'; c.style.strokeDashoffset = RING[0]; }

  // ---- interactive bits (pointer events never reach the touch layer below)
  tap(E.st, () => {
    if (!cur || cur.state !== 'play' || cur.paused || cur.player.dead || cur.player.down || InvUI.isOpen()) return;
    if (InvUI.showBody) InvUI.showBody(cur); else InvUI.openRaid(cur);
  });
  tap(E.wp, () => {
    const r = cur;
    if (!r || r.state !== 'play' || r.paused || r.player.down) return;
    r.player.startSwap(r);
  });
  tap(E.guide, nextGuide);
  tap(E.tip, (ev, on) => { if (on?.closest?.('.tp-x')) dropTip(); else nextTip(); });
  const toggleSignal = () => {
    if (!mapOn || !signalTarget(cur?.signal)) return;
    trackPoint(cur.signal.tracking ? null : cur.signal);
    closeMap();
  };
  const toggleDive = () => {
    const pin = guidePin(cur);
    if (!mapOn || !diveTarget(pin)) return;
    trackPoint(pin.tracking ? null : pin);
    closeMap();
  };
  tap(E.mDive, toggleDive);
  E.mDive.addEventListener('click', (e) => { if (e.detail === 0) toggleDive(); });
  tap(E.mSignal, toggleSignal);
  E.mSignal.addEventListener('click', (e) => { if (e.detail === 0) toggleSignal(); });
  tap(E.map, (ev, on) => { if (mapOn && !on?.closest?.('.hm-scroll, .hm-zoom')) closeMap(); });   // the list is there to be read and scrolled
  for (const [b, by] of [[E.mIn, 1], [E.mOut, -1]]) {
    tap(b, () => zoomMap(by));
    b.addEventListener('click', (e) => { if (e.detail === 0) zoomMap(by); });
  }
  mapGestures(E.mView, (e) => { const r = rectOf(E.mView); return { x: lay(e.clientX) - r.left, y: lay(e.clientY) - r.top }; }, {
    zoom: (f, x, y) => { if (mapView.zoom(f, x, y)) mapCompose = true; },
    pan: (dx, dy) => { if (mapView.pan(dx, dy)) placeMap(); },
    tap: () => { if (mapOn) closeMap(); },
  });
  E.mScroll.addEventListener('scroll', mapFade, { passive: true });
}

/**
 * Pointer tap helper: acts on pointerup over the same element; never lets the touch reach the controls.
 * fn(event, the element the finger went down on): the captured pointer reports `el` itself on pointerup.
 */
function tap(el, fn) {
  let downId = -1, on = null;
  el.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    downId = e.pointerId;
    on = e.target;
    try { el.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  });
  el.addEventListener('pointerup', (e) => {
    e.stopPropagation();
    if (e.pointerId !== downId) return;
    downId = -1;
    const r = el.getBoundingClientRect();
    if (e.clientX < r.left - 8 || e.clientX > r.right + 8 || e.clientY < r.top - 8 || e.clientY > r.bottom + 8) return;
    try { fn(e, on); } catch (err) { console.error('[hud]', err); }
  });
  el.addEventListener('pointercancel', () => { downId = -1; });
  el.addEventListener('click', (e) => e.stopPropagation());
  el.addEventListener('contextmenu', (e) => e.preventDefault());
}

/** Changes the text node in place: cheaper than a new one, and these change up to every frame. */
const setText = (el, s) => { const t = el.firstChild; if (t && t.nodeType === 3 && !t.nextSibling) t.nodeValue = s; else el.textContent = s; };
const show = (el, on) => { if (el.hidden === on) el.hidden = !on; };

/* ------------------------------------------------------------------------------------------------
 * Layout: keep clear of the touch controls (Input.getLayout) and the safe areas
 * ---------------------------------------------------------------------------------------------- */
function syncLayout(force) {
  let L = null;
  try { L = Input.getLayout ? Input.getLayout() : null; } catch (e) { L = null; }
  if (!L || !(L.w > 0) || !(L.h > 0) || !L.buttons) return;
  const sf = L.safe || { l: 0, r: 0, t: 0, b: 0 };
  const tm = !!touchCls;
  if (!force && L.w === LY.w && L.h === LY.h && L.scale === LY.s && L.leftHanded === LY.left && tm === LY.tm &&
    sf.l === LY.sl && sf.r === LY.sr && sf.t === LY.st && sf.b === LY.sb) return;
  LY.w = L.w; LY.h = L.h; LY.s = L.scale; LY.left = L.leftHanded; LY.tm = tm; LY.sl = sf.l; LY.sr = sf.r; LY.st = sf.t; LY.sb = sf.b;
  const w = L.w, h = L.h, B = L.buttons;
  portrait = !!L.portrait;
  root.classList.toggle('is-portrait', portrait);
  const set = (k, v) => root.style.setProperty(k, Math.round(v) + 'px');
  const guideWide = (v) => { set('--tc-w', v); root.classList.toggle('tc-two', v < GUIDE_ONE); };
  const pz = B.pause, inv = B.inventory, mp = B.map;
  const top = Math.round(sf.t + 10);
  const stL = Math.round(tm && pz ? pz.x + pz.r + 10 : sf.l + 12);   // right of the pause button (touch only)
  const large = Math.round(onScreen(w)) >= 1000 && Math.round(onScreen(h)) >= 600, wpTop = h - sf.b - 8 - (large ? 56 : 52);    // weapon card top (matches the CSS, whose media rules see the window)
  // touch-control circles that boxes must keep clear of (none in desktop mode)
  const circ = (keys, skip) => {
    const out = [];
    if (tm) for (const k of keys) { const c = B[k]; if (c && c.r > 0 && k !== skip) out.push(c); }
    return out;
  };
  const thumbs = circ(portrait ? THUMBS : THUMBS.concat('throw', 'throwNext', 'call'));   // upright they stand beside the player, below the column
  // half-width of the widest centred box over rows y0..y1 that stays `pad` px clear of the circles
  const halfFree = (list, y0, y1, pad) => {
    let hw = w / 2 - Math.max(sf.l, sf.r) - 10;
    for (const c of list) {
      if (c.y + c.r + pad <= y0 || c.y - c.r - pad >= y1) continue;
      hw = Math.min(hw, (c.x >= w / 2 ? c.x - c.r - w / 2 : w / 2 - c.x - c.r) - pad);
    }
    return Math.max(0, hw);
  };
  set('--top', top);
  set('--st-l', stL);
  // weapon box: as wide as the button of the right thumb beside it allows; the tiles of the controller give way to it
  const pad = hand !== 'touch' && !tm;
  const wpW = clamp(2 * halfFree(circ(portrait ? [] : THUMBS), wpTop - 14, h, 8), 186, 236);
  set('--wp-w', LZ.wpW = wpW);
  root.classList.toggle('no-keyrow', portrait || w / 2 - 118 - sf.l - 12 - 14 < KEY_ROW);
  if (mates) root.classList.toggle('no-callkey', w / 2 - 118 - sf.l - 12 - 14 < KEY_ROW + KEY_CALL);
  root.classList.toggle('ha-slim', pad && !portrait && w / 2 - 118 - sf.r - 12 - 6 < PAD_TILES);
  set('--sb', sf.b);
  const A = LZ.inA, Bx = LZ.inB;
  /** What is free between the edges over rows y0..y1, pad px clear of circles: [left, right]. */
  const gap = (list, y0, y1, pad) => {
    let l = sf.l + 12, r = w - sf.r - 12;
    for (const c of list) {
      if (c.y + c.r + pad <= y0 || c.y - c.r - pad >= y1) continue;
      if (c.x < w / 2) l = Math.max(l, c.x + c.r + pad); else r = Math.min(r, c.x - c.r - pad);
    }
    return [l, r];
  };
  const mine = downs && Down.on;                          // I lie there: upright nothing stands beside me any more, and the lines end above me
  const about = mine && portrait ? [] : circ(THUMBS.concat('throw', 'throwNext', 'call')).filter((c) => c.visible || (c !== B.throw && c !== B.throwNext));
  /** The widest place beside the buttons from row t down that has `room` px of height (0: what the tip card needs at that width). */
  const beside = (t, room) => {
    let best = null;
    for (const c of about) {
      const y1 = c.y - c.r - 8, [l, r] = gap(about, t, y1, 8), wd = Math.min(380, r - l);
      if (y1 - t < (room || tipH(wd))) continue;
      if (!best || wd > best.w || (wd === best.w && y1 > best.max)) best = { w: wd, dx: clamp(w / 2, l + wd / 2, r - wd / 2) - w / 2, max: y1 };
    }
    return best;
  };
  let colTop, colMax, colW, colDx = 0, tipW, tipDx = 0, exR, exY, feedBand = false;
  if (!portrait) {
    const right = inv ? Math.min(inv.x - inv.r, mp ? mp.x - mp.r : 1e9) - 10 : w - sf.r - 120;
    let stW = clamp(Math.round(w * 0.24), 148, 214);
    const tcFit = () => Math.min(250, 2 * (w / 2 - (stL + stW) - 10), 2 * (right - w / 2));
    let tcW = tcFit();
    if (tcW < 210) { stW = Math.max(132, stW - (210 - tcW) / 2); tcW = tcFit(); }
    tcW = Math.max(180, tcW);
    if (mates) { root.classList.toggle('tc-slim', h < LYING_LOW); root.style.removeProperty('--tc-x'); if (h < LYING_LOW) tcW = GUIDE_SLIM; LZ.tcX = w / 2; LZ.tcW = tcW; LZ.tcB = top + 74; }
    set('--st-w', stW); LZ.stL = stL; LZ.stR = stL + stW; LZ.stB = top + 68;
    set('--tc-top', top);
    guideWide(tcW);
    colTop = top + 80;
    // extraction countdown: centred between the player and the weapon card
    exR = h < 360 ? 40 : 46;
    exY = Math.min(h / 2 + 84, wpTop - 8 - exR);
    colMax = exY - exR - 10;
    // kill feed: top-right band between the timer strip and the corner buttons when wide enough, else in the column
    let bandL = w / 2 + tcW / 2 + 8;
    if (mates) bandL = matesLying(h, top, stL, stW, bandL, tm && inv ? Math.min(inv.x - inv.r, mp ? mp.x - mp.r : 1e9) : w - sf.r, thumbs, gap);
    let bandR = (tm && inv ? Math.min(inv.x - inv.r, mp ? mp.x - mp.r : 1e9) : w - sf.r) - 8;
    for (const c of about) if (c.x > w / 2 && c.y - c.r - 6 < top + FEED_ROWS) bandR = Math.min(bandR, c.x - c.r - 8);
    feedBand = bandR - bandL >= 160;
    if (feedBand) { set('--fd-t', top); set('--fd-r', w - bandR); set('--fd-w', bandR - bandL); }
    // messages: in the middle, or aside where a button stands too near to it for that (the smallest phones)
    colW = 2 * halfFree(thumbs, colTop, colMax, 8);
    if (colW < 180) {
      const [l, r] = gap(thumbs, colTop, colMax, 8);
      colW = clamp(r - l, 180, 240);
      colDx = clamp(w / 2, l + colW / 2, Math.max(l + colW / 2, r - colW / 2)) - w / 2;
    }
    colW = Math.min(colW, w >= 1000 ? 440 : 380);
    // tip card: the widest box between the buttons of both sides, as near to the centre as they let it be (a narrow one would
    // have five lines and hide the player on a small phone); the lowest band that holds the lines it has at that width
    // (the throw button counts only while it is there: the first raid starts without anything to throw)
    for (let n = 2; n < 9; n++) {
      const bh = n * TIP_LINE + 12, [l, r] = gap(about, colTop, colTop + bh, 8);
      tipW = clamp(r - l, 200, 400);
      tipDx = clamp(w / 2, l + tipW / 2, Math.max(l + tipW / 2, r - tipW / 2)) - w / 2;
      if (tipH(tipW) <= bh) break;
    }
    // intro card: under the timer strip (A) or, if it does not fit there, from the top with the strip hidden (B)
    A.t = colTop; A.h = wpTop - 10 - colTop;
    const free = 2 * halfFree(circ(THUMBS.concat('call'), 'interact'), A.t, A.t + A.h, 8);
    A.w = clamp(free, 260, 440); A.w2 = Math.min(free, INTRO_WIDE, mates ? w - 2 * (stL + stW + 8) : INTRO_WIDE);   // (the list of the others stands under the status block)
    Bx.t = top; Bx.h = wpTop - 10 - top;
    Bx.w = clamp(2 * halfFree(circ(THUMBS.concat(CORNERS), 'interact'), Bx.t, Bx.t + Bx.h, 8), 240, 440);
  } else {
    LZ.stB = 0;
    const right = Math.min(inv ? inv.x - inv.r : w, mp ? mp.x - mp.r : w) - 8;
    set('--st-w', clamp((inv ? inv.x - inv.r - 10 : w - sf.r - 70) - stL, 140, 420));
    const tcTop = top + 74;            // under the status block, which spans the width here
    set('--tc-top', tcTop);
    guideWide(mates ? matesUpright(w, sf, tcTop, right) : Math.min(300, 2 * (right - w / 2)));
    colTop = tcTop + 82;
    if (tm && B.call) colTop = Math.max(colTop, B.call.y + B.call.r + 8);      // the third of the corner buttons reaches a little lower than the clock
    let cTop = wpTop;
    for (const c of thumbs) cTop = Math.min(cTop, c.y - c.r);
    colMax = cTop - 8 - (pad ? PAD_ROW : 0);
    colW = tipW = Math.min(380, w - sf.l - sf.r - 24);
    // extraction countdown: head of the column (the column moves down while it shows), smaller where that would leave no room
    // for a message between it and the buttons (a phone upright, with the bars of a browser)
    for (exR = 46; exR > 30 && !beside(colTop + 2 * exR + 10, 52); exR -= 2);
    exY = colTop + exR;
    A.t = colTop; A.h = colMax - colTop; A.w = Math.min(400, w - sf.l - sf.r - 24); A.w2 = Math.min(INTRO_WIDE, w - sf.l - sf.r - 24);
    Bx.t = top; Bx.h = colMax - top;
    Bx.w = clamp(2 * halfFree(circ(CORNERS), Bx.t, Bx.t + Bx.h, 8), 200, 400);
  }
  A.over = h / 2 - 22 - A.t; Bx.over = h / 2 - 22 - Bx.t;           // the player stands in the middle of the picture
  // free play area (edge chevrons, off-screen pings): below the timer / guide / first toast row, above the weapon
  // card (landscape) or the place where the thumbs rest (portrait); single buttons are avoided mark by mark. The
  // renderer's vertical look-ahead band ends at the weapon card in both orientations (portrait keeps its long
  // northward lead; the buttons stand beside the player there).
  LZ.bT = colTop + BAND_ROW;
  LZ.bB = LZ.bE = wpTop;
  if (portrait && tm) for (const c of Object.values(L.hints || {})) if (c.r > 0) LZ.bB = Math.min(LZ.bB, c.y - c.r);
  LZ.tileT = 1e9;
  if (portrait && pad) LZ.bB -= PAD_ROW;
  if (portrait && pad && !mine) { LZ.tileT = LZ.bB; LZ.tileR = w / 2 + wpW / 2 + 6; LZ.tileL = LZ.tileR - PAD_TILES - 10; }
  const low = mine ? Math.min(wpTop, Down.layout(L, tm, large)) : wpTop;      // the card of whoever lies there stands in the place of the weapon card, and is higher
  let linesT = colTop;                                    // where the messages begin
  if (mine) {
    LZ.bB = low;
    if (portrait || h / 2 - 34 - colTop >= 100) colMax = Math.min(colMax, h / 2 - 34);
    else {      // no room for a message and two lines between the clock and me: they stand beside me, on the side where the stick is not
      const m = tm && L.hints.move, k = m && m.x < w / 2 ? 1 : -1;
      colW = Math.min(colW, w / 2 - (k > 0 ? sf.r : sf.l) - 56); colDx = k * (44 + colW / 2);
      if (tm && B.call && k > 0) linesT = Math.max(colTop, B.call.y + B.call.r + 6);
    }
  }
  // between the figure and the card there is no room for words, nor for a countdown and for what helps somebody who lies in the exit: they go under the clock,
  // and in the lowest windows, where they would lie on the two of them there, beside them
  const above = h / 2 - 30 - colTop, aside = helpUp && !portrait && above < 40;
  if (helpUp && !portrait && h < 500) exR = aside ? 28 : Math.min(32, above / 2);
  const upTo = mine ? 18 : helpUp && !portrait ? exR + 4 : 0;
  if (upTo) exY = colTop + upTo;
  LZ.sL = sf.l; LZ.sR = w - sf.r;
  set('--col-w', Math.max(colW, tipW));
  set('--ln-w', colW);
  set('--tip-w', tipW);
  LZ.colHome = colDx; LZ.tipDx = tipDx - colDx;   // the card stands in the column
  set('--tip-dx', LZ.tipDx);
  set('--ex-y', exY);
  // the countdown and its words: in the middle, or as far aside as the buttons ask for; upright the words of 合図 open beside it, not over it
  const [exL, exRt] = gap(about, exY - exR, exY + exR, 6), calls = portrait && tm && B.call ? w - sf.r - CALLS_W - exR : 1e9;
  const left = w / 2 - 72 - RING_WORDS, exX = !aside ? Math.min(w / 2, exRt - RING_WORDS, calls) : left > exL + exR ? left : Math.min(w / 2 + 72 + exR, exRt - RING_WORDS);
  LZ.exX = Math.max(exL + exR, exX); LZ.exR = exR;
  set('--ex-x', LZ.exX);
  set('--ex-w', Math.max(60, exRt - LZ.exX - exR - 10));   // what is left beside the ring for the name of the exit
  const lkX = Math.max(exL + 30, exX);
  set('--lk-x', lkX);
  set('--lk-w', Math.max(86, exRt - lkX - 34));   // what is left beside the ring for its words
  set('--msg-x', clamp(w / 2, exL + 58, Math.max(exL + 58, exRt - 58)));
  // upright the column stands beside the thumb buttons where there is no room above them: the widest place with room for two
  // messages, or for the tip card while one is up; else for one, else for one line
  LZ.place = !portrait ? null : (t) => (tipUp() && beside(t, 0)) || beside(t, 96) || beside(t, 52) || beside(t, 26) ||
    { w: Math.min(380, w - sf.l - sf.r - 24), dx: 0, max: colMax };
  set('--ex-r', exR);
  set('--ex-n', exR < 46 ? exR : 46);
  LZ.colTop = linesT; LZ.colMax = colMax; LZ.colShift = portrait && !mine ? 2 * exR + 10 : Math.max(0, colTop + 2 * upTo - linesT); LZ.exY = exY; LZ.wpT = mine && portrait ? low - 20 : low; LZ.tipW = tipW;
  if (tips && tipIdx === 0) E.tipT.innerHTML = tipHTML();   // the hand may have changed: the first tip names it
  tipBand();
  // kill feed home
  feedInCol = !feedBand;
  const feedHome = feedBand ? root : E.col;
  if (E.feed.parentNode !== feedHome) feedHome.appendChild(E.feed);
  // interact prompt: beside the interact button (touch landscape), above the button grid (touch portrait), above the weapon card
  // (desktop, and wherever it would lie over the player beside the button: see promptAt)
  const bi = B.interact;
  LZ.prW = w; LZ.prMax = w * 0.46; LZ.prSide = 0; LZ.prRoom = 1e9;
  // without touch controls the name of the gun and 「弾詰まりを直している」 stand between the two (on a very low screen they give way), and
  // upright the tiles of the controller
  LZ.tight = !tm && h < 340;
  root.classList.toggle('pr-tight', LZ.tight);
  LZ.prB = wpTop - (tm || LZ.tight ? 8 : portrait && pad ? PAD_ROW + 6 : 23);
  set('--pr-b', h - LZ.prB);
  root.style.removeProperty('--pr-max');
  if (!tm) { LZ.prMax = Math.min(w - 40, Math.max(w * 0.46, 360)); set('--pr-max', LZ.prMax); }   // it has the width to itself
  if (tm && bi) {
    if (!portrait) {
      const leftSide = bi.x > w / 2;
      set('--pr-y', bi.y);
      set('--pr-x', leftSide ? w - (bi.x - bi.r - 10) : bi.x + bi.r + 10);
      root.classList.toggle('pr-l', leftSide);
      LZ.prY = bi.y; LZ.prX = leftSide ? bi.x - bi.r - 10 : bi.x + bi.r + 10; LZ.prSide = leftSide ? -1 : 1;
      LZ.prRoom = Math.abs(LZ.prX - w / 2);
    } else {
      // beside the button on the inner side, above the pair for the legs
      const rightSide = bi.x > w / 2, y = Math.min(bi.y, B.sprint.y - B.sprint.r - 8 - 21), [l, r] = gap(circ(THUMBS), y - 21, y + 21, 8);
      set('--pr-y', y);
      set('--pr-x', rightSide ? w - r : l);
      set('--pr-max', r - l);
      root.classList.toggle('pr-l', rightSide);
      LZ.prY = y; LZ.prX = rightSide ? r : l; LZ.prSide = rightSide ? -1 : 1; LZ.prMax = r - l;
    }
  }
  chipsNew = true;
  promptTxt = PW.txt = null;   // there may be more or less room for the words now
  LZ.colTopCur = -1;
  applyColTop();
  if (introOn) placeIntro();
  if (mapOn) mapCompose = true;
}

/**
 * The list of the others, held upright: left of the clock. One line of it fits there; two or three also need the rows beside the way out, and where the
 * window has no room for both, clock and way out step to the right, the way out in two lines. Returns the width of the two.
 */
function matesUpright(w, sf, y, right) {
  const x = sf.l + 12, wide = Math.min(300, 2 * (right - w / 2)), beside = w / 2 - wide / 2 - 8 - x, slim = mates > 1 && beside < 150;
  const tw = slim ? Math.min(GUIDE_SLIM, right - x - 8 - MATES_LEAST) : wide;
  root.classList.toggle('tc-slim', slim);
  LZ.tcX = Math.round(slim ? right - tw / 2 : w / 2); LZ.tcW = tw; LZ.tcB = y + 74;
  root.style.setProperty('--tc-x', LZ.tcX + 'px');
  Mates.layout(x, y, Math.min(MATES_W, slim ? right - tw - 8 - x : mates > 1 ? beside : w / 2 - 62 - x));   // 62: half the clock while the white tide takes its toll
  return tw;
}

/**
 * … on its side: under the status block where that is out of the way of the hands and of the fight (a tablet, a window). A phone has its only free place
 * between the clock and the corner buttons, above those for throwing; where that is too low for lines with a name they are half as high (mini).
 * Returns where the band is free to the right of it.
 */
function matesLying(h, top, stL, stW, bandL, bandR, thumbs, gap) {
  const y = top + 74, [l, r] = gap(thumbs, y, y + mates * 30 + 6, 8);
  if (h >= LYING_LOW && l <= stL && r >= stL + stW) { Mates.layout(stL, y, Math.min(214, stW)); return bandL; }
  /** Width of a box from bandL and top down to y1 that stays 4 px clear of every button. */
  const upTo = (y1) => {
    let x = bandR - 8;
    for (const c of thumbs) { const dy = Math.max(0, c.y - y1), q = c.r + 4; if (c.x > bandL && dy < q) x = Math.min(x, c.x - Math.sqrt(q * q - dy * dy)); }
    return Math.floor(Math.min(MATES_W, x - bandL));
  };
  let wide = upTo(top + mates * 25 + 6), mini = false;
  if (wide < MATES_LEAST) { wide = upTo(top + mates * 15 + 4); mini = true; }
  if (wide < MATES_LEAST) wide = 0;
  Mates.layout(bandL, top, wide, mini);
  return wide ? bandL + wide + 8 : bandL;
}

/** Is a tip card up (or aside for a message, for a moment)? */
const tipUp = () => !!tips && tipIdx >= 0 && !tipOff;
/** Rows the camera keeps the player in: below the tip card while one is up (landscape), else below the timer strip. */
function tipBand() {
  try { Render.setSafeBand(onScreen(tipUp() && !tipYield && !portrait ? Math.max(LZ.bT, LZ.colTop + tipH(LZ.tipW)) : LZ.bT), onScreen(LZ.wpT)); } catch (e) { /* renderer missing */ }
}
/** The words of the card. */
const tipCount = () => (hand === 'touch' ? TIPS_TOUCH.length + 1 : TIPS_HELD.length);
const tipHTML = () => signed(hand !== 'touch' ? TIPS_HELD[tipIdx] : tipIdx ? TIPS_TOUCH[tipIdx - 1] : tipSticks(!!G.profile?.settings?.leftHanded), phrase);

/** Height of the tip card at width w: the tip with the most lines, what stands beside the text taken off. */
function tipH(w) {
  const room = w - (w < TIP_SLIM ? 60 : 102);
  let most = 1;
  for (const parts of hand === 'pad' ? TIP_PARTS_PAD : hand === 'keys' ? TIP_PARTS_KEYS : TIP_PARTS) {
    let n = 1, x = 0;
    for (const p of parts) { if (x && x + p > room) { n++; x = 0; } x += p; }
    most = Math.max(most, n);
  }
  return Math.max(48, most * TIP_LINE + 12);
}

/** Column top (+ the portrait shift while the countdown / centre message holds the head), then refit. anew: upright, a tip card came or went. */
function applyColTop(anew = false) {
  const t = LZ.colTop + (exOn || msgOn || lkOn ? LZ.colShift : 0);
  const at = LZ.place && (anew || t !== LZ.colTopCur) ? LZ.place(t) : null;
  if (at) {
    LZ.colMax = at.max; LZ.colDx = at.dx; LZ.colW = at.w;
    root.style.setProperty('--col-w', Math.round(at.w) + 'px'); root.style.setProperty('--col-dx', Math.round(at.dx) + 'px');
  } else if (!LZ.place && LZ.colDx !== LZ.colHome) { LZ.colDx = LZ.colHome; root.style.setProperty('--col-dx', Math.round(LZ.colHome) + 'px'); }
  if (t !== LZ.colTopCur) { LZ.colTopCur = t; root.style.setProperty('--col-top', Math.round(t) + 'px'); }
  E.tip.classList.toggle('slim', (LZ.place ? Math.min(LZ.tipW, LZ.colW) : LZ.tipW) < TIP_SLIM);
  snug();
  fitColumn();
}

/**
 * Keep the tips + toasts (+ feed) column inside its band: drop the oldest lines (never the newest toast);
 * if the newest toast still does not fit, or a countdown or message holds the head of an upright column and leaves too little
 * room, the tip card steps aside (its timer pauses) until they are gone.
 * With somebody beside me whom I can help even the newest toast is kept back if it would lie over us.
 * Measures the column (one layout read) only when its content or the band changed, never per frame.
 */
let loose = false, kept = false;
function fitColumn() {
  if (!E.col) return;
  const lim = Math.min(LZ.colMax, careY) - LZ.colTopCur;
  if (kept) { kept = false; show(E.toasts, true); }
  if (tipYield && tips && tipIdx >= 0) { tipYield = false; show(E.tip, true); }   // try the card again
  if (loose) { loose = false; E.toasts.classList.remove('loose'); snug(); }
  let h = E.col.offsetHeight;
  for (let guard = 0; h > lim && guard < 10; guard++) {
    let best = null, list = null;
    const lastToast = toasts.length ? toasts[toasts.length - 1] : null;
    for (const o of toasts) if (o !== lastToast && (!best || o.born < best.born)) { best = o; list = toasts; }
    if (feedInCol) for (const o of feeds) if (!best || o.born < best.born) { best = o; list = feeds; }
    if (best) { best.el.remove(); list.splice(list.indexOf(best), 1); }
    else if (tips && !tipYield && !E.tip.hidden && (toasts.length || LZ.colTopCur > LZ.colTop)) { tipYield = true; show(E.tip, false); }
    else if (!loose && toasts.length) { loose = true; E.toasts.classList.add('loose'); snug(); }   // a tall toast on a small phone: its lines may end inside a phrase
    else if (!kept && toasts.length && careY < 1e9) { kept = true; show(E.toasts, false); }
    else break;
    h = E.col.offsetHeight;
  }
  colH = h;
  // visible blocks (tip card, toasts, column feed, the word that the line is gone): bottom edge, left and right edge from the centre, for the prompt check
  colN = 0; colFeed = -1;
  for (const el of [E.tip, E.toasts, feedInCol ? E.feed : null, mates ? Mates.block : null]) {
    if (!el || el.hidden || !el.firstChild) continue;
    const bh = el.offsetHeight;
    if (!bh) continue;
    const hw = el.offsetWidth / 2, dx = LZ.colDx + (el === E.tip ? LZ.tipDx : 0);
    if (el === E.feed) colFeed = colN;
    colB[colN] = el.offsetTop + bh; colL[colN] = dx - hw; colR[colN] = dx + hw; colN++;
  }
}

/** Would a box of half size hw × hh at (x, y) touch the lines of the column? */
function colHit(x, y, hw, hh) {
  const dx = x - LZ.prW / 2;
  for (let i = 0; i < colN; i++) if (dx + hw > colL[i] - 4 && dx - hw < colR[i] + 4 && y - hh < LZ.colTopCur + colB[i] + 4) return true;
  return false;
}
/** a: whom I can help, or am helping (null: nobody). The lines keep above the two of us: above the ring of his time and my head, and while I help also above his seconds (my work stands below us). */
function roomFor(a, p) {
  const c = a && camOf(cur), y = c && c.zoom > 0 ? c.vh / 2 + (Math.min(a.y - 34, p.y - 20) - c.y) * c.zoom - (cur.helping ? 35 : 4) : 1e9;
  if (Math.abs(y - careY) < 6) return;                 // the view glides
  careY = y; fitColumn();
}

/** Where the price of an action begins in its label (「…（9秒・大きな音）」), 0 = it has none. The price gets a line of its own. */
const costAt = (txt) => (txt.endsWith('）') && !txt.endsWith('（空）') ? Math.max(0, txt.lastIndexOf('（')) : 0);
/** Width in the 13 px prompt. Count wide Latin letters in labels like 9mm at full width. */
const lineW = (s) => { let n = 0; for (const c of s) n += c < '\u0100' && !'mMwW'.includes(c) ? 7.5 : 13; return n; };
/** The words of the prompt and their widths. Beside the button of a phone held upright a long label has no room: it leaves out what the button
 * says anyhow (調べる, 拾う, こじ開け), and a name that is still too long gets a second line. */
const PW = { txt: null, what: '', cost: '', w: 0, costW: 0, two: false };
function promptWords(txt) {
  if (txt === PW.txt) return;
  const i = costAt(txt), room = LZ.prMax - (touchCls ? 22 : 54);
  let what = i ? txt.slice(0, i) : txt;
  PW.txt = txt; PW.cost = i ? txt.slice(i + 1, -1) : ''; PW.costW = lineW(PW.cost) * 0.93; PW.two = false;
  // A long parcel name can also fill the space above the weapon on a small landscape phone.
  // Its touch button still says 拾う, so give the full name the label when both cannot fit.
  if ((portrait || (touchCls && txt.endsWith('を拾う'))) && lineW(what) > room) {
    what = what.replace(/(?:を(?:調べる|漁る|拾う|起動|助け起こす|(?:鍵で|こじ)?開ける)|の錠を外す)$/, '');
    if (!i && lineW(what) > room) {
      const parts = nameHTML(what).replace(/<(?!wbr>)[^>]*>/g, '').replace(/ |(?!^)(?=「)/g, '$&<wbr>').split('<wbr>');
      for (let k = 1, best = 1e9; k < parts.length; k++) {   // where both lines are shortest
        const a = parts.slice(0, k).join('').trimEnd(), b = parts.slice(k).join(''), w = Math.max(lineW(a), lineW(b));
        if (w < best) { best = w; what = a + '\n' + b; PW.two = true; }
      }
    }
  }
  PW.what = what; PW.w = Math.max(...what.split('\n').map(lineW));
}
/** The box of the prompt. On a phone held sideways the player stands so near to the action button that the words would lie over him and over
 * what they name; there they go above the weapon card, as they do without touch controls. */
const PR = { x0: 0, x1: 0, y0: 1e9, y1: 1e9, low: false, one: false };
const PR_ROOM = 190;   // px between the middle of the screen and the button that keep every usual label beside it
function promptAt(txt) {
  promptWords(txt);
  const key = touchCls ? 0 : 30, line = 32 + key + PW.w + PW.costW;   // without touch controls the cap of the key stands before the words
  let pw = Math.min(LZ.prMax, 24 + key + Math.max(PW.w, PW.costW));
  PR.low = LZ.prSide === 0 || LZ.prRoom < PR_ROOM || pw > LZ.prRoom - 24 || promptAway;
  PR.one = (touchCls || LZ.tight) && PR.low && !!PW.cost && line <= LZ.prMax;   // there the price stands in the same line: the player is not far above it
  if (PR.one) pw = line;
  const ph = (PW.cost || PW.two) && !PR.one ? 46 : touchCls ? 30 : 34;
  PR.x0 = PR.low ? (LZ.prW - pw) / 2 : LZ.prSide < 0 ? LZ.prX - pw : LZ.prX;
  PR.x1 = PR.x0 + pw;
  PR.y1 = PR.low ? LZ.prB : LZ.prY + ph / 2;
  PR.y0 = PR.y1 - ph;
}

/** Would the interact prompt touch a visible block of the column, or the countdown with its words? (The button itself says what it does.) */
function promptBlocked(txt) {
  if (!LZ.prW) return false;
  promptAt(txt);
  const { x0, x1, y0, y1 } = PR;
  if (exOn && x0 < LZ.exX + RING_WORDS && x1 > LZ.exX - LZ.exR - 4 && y0 < LZ.exY + LZ.exR + 4 && y1 > LZ.exY - LZ.exR - 4) return true;
  if (msgOn && PR.low && y0 < LZ.exY + 26) return true;
  for (let i = 0; i < colN; i++) {
    if (LZ.colTopCur + colB[i] <= y0 - 4) continue;
    if (LZ.prW / 2 + colR[i] + 4 > x0 && LZ.prW / 2 + colL[i] - 4 < x1) return true;
  }
  return false;
}

let inHW = -1, inY0 = 0, inY1 = 0;   // half the width of the intro card, its upper and its lower edge; -1: not measured since it was placed
/** Does a box of half size hw × hh at (x, y) touch the intro card? */
function introHit(x, y, hw, hh) {
  if (!introOn) return false;
  if (inHW < 0) { inHW = E.intro.offsetWidth / 2; inY0 = E.intro.offsetTop; inY1 = inY0 + E.intro.offsetHeight; }
  return Math.abs(x - LZ.prW / 2) < hw + inHW && y + hh > inY0 && y - hh < inY1;
}

/**
 * The ways out on the intro card, the nearest first (showIntro): the first n of them, and one line that says how many more there are.
 * The nearest one that is open for sure is always among them: with a full box it takes the last place.
 */
function introRows(n) {
  const rows = [...E.intro.querySelectorAll('.hi-list li')], sure = rows.findIndex((li) => li.classList.contains('sure')), more = E.intro.querySelector('.hi-more');
  rows.forEach((li, i) => { li.hidden = sure < n ? i >= n : i >= n - 1 && i !== sure; });
  more.hidden = n >= rows.length;
  if (!more.hidden) more.textContent = 'ほか' + (rows.length - n) + 'か所は地図に';
  return rows.length;
}

/**
 * Intro card box: A (under the timer strip), or B (from the top, the strip hidden), and there the roomiest form that leaves the player in sight: whole,
 * with the ways out in two columns, compact, or with at least INTRO_LEAST of them; what is left out stands on the chart. Where none does, the most that fits.
 * It stays longer the more it names, but not if he is under it.
 */
function placeIntro() {
  const el = E.intro, { inA: A, inB: B } = LZ, all = introRows(Infinity), two = all > 5 && A.w2 >= INTRO_TWO;
  let n = all;
  const put = (b, form = '') => {
    const w = form.includes('cols') ? b.w2 : b.w;
    root.style.setProperty('--in-t', Math.round(b.t) + 'px');
    root.style.setProperty('--in-w', Math.round(w) + 'px');
    root.style.setProperty('--in-h', Math.max(80, Math.round(b.h)) + 'px');
    for (const c of ['compact', 'cols']) el.classList.toggle(c, form.includes(c));
    el.classList.toggle('narrow', w < 300);
    root.classList.toggle('intro-hide', b === B);
    inHW = -1;
  };
  const need = () => el.scrollHeight, fits = (b, h, form) => { put(b, form); return need() <= h; };
  /** Compact, and only so many of the ways out, but not fewer than `least`, that it stays within h. */
  const fewer = (b, h, least) => {
    put(b, 'compact');
    for (n = all; n > least && need() > h;) introRows(--n);
    if (need() <= h) return true;
    n = introRows(Infinity);
    return false;
  };
  const place = () => {
    const a = Math.min(A.h, A.over), b = Math.min(B.h, B.over), least = Math.min(all, INTRO_LEAST);
    if (fits(A, a) || (two && fits(A, a, 'cols')) || fits(A, a, 'compact') || (two && fits(A, a, 'compact cols')) || fewer(A, a, least)) return true;
    if (portrait && (fits(B, b) || fewer(B, b, least))) return true;
    if (!fits(A, A.h) && !fits(A, A.h, 'compact') && !fits(B, B.h)) fewer(B, B.h, 1);
    return false;
  };
  el.style.setProperty('--in-r', Math.ceil(all / 2));
  introLong = place() ? Math.max(INTRO_TIME, n * INTRO_ROW) : INTRO_TIME;
  el.style.setProperty('--in-s', introLong + 's');
}

/* ------------------------------------------------------------------------------------------------
 * Canvas sizing
 * ---------------------------------------------------------------------------------------------- */
const CUE_PX = 3.7e6;   // px of the canvas at most: a window of 2560 × 1440
let renderQ = null; // effective render quality ('render_quality' events from the renderer's auto step-down)
function sizeCanvas(w, h) {
  if (!cv || !(w > 1) || !(h > 1)) return;
  const q = renderQ || (G.profile && G.profile.settings ? G.profile.settings.quality : 'med');
  // the full-screen cue canvas is cleared and redrawn every frame in fights: keep it cheap on slow phones
  const dpr = Math.min(Math.min(q === 'min' || q === 'low' ? 0.5 : q === 'med' ? 1 : 2, window.devicePixelRatio || 1) * UI.z, Math.sqrt(CUE_PX / (w * h)));
  if (w === cvW && h === cvH && dpr === cvDpr) return;
  cvW = w; cvH = h; cvDpr = dpr;
  cv.width = Math.max(1, Math.round(w * dpr));
  cv.height = Math.max(1, Math.round(h * dpr));
  cvDirty = false;
}

function onResize(entries) {
  let w = 0, h = 0;
  if (entries && entries[0] && entries[0].contentRect) { w = entries[0].contentRect.width; h = entries[0].contentRect.height; }
  else if (root) { w = root.clientWidth; h = root.clientHeight; }
  sizeCanvas(Math.round(w), Math.round(h));
  if (mapOn) mapCompose = true;
}

/** What a treatment did, in one line. */
const DID = { heavy: '大出血を止めた', light: '止血した', surgery: '手術した。部位が戻った', frac: '骨折を固定した' };
function told(use, did) {
  const parts = did.map((k) => DID[k]).filter(Boolean);
  if (use.b && use.b.length) { const l = fxList(use.b.filter((f) => f.v > 0)); if (l) parts.push('効き目：' + l); }
  else if (did.includes('pain')) parts.push('痛みが引いた');
  if (parts.length) HUD.toast(parts.join('。'), 'good');
}

/* ------------------------------------------------------------------------------------------------
 * Events (positions for hit markers, extraction cancel, map invalidation)
 * ---------------------------------------------------------------------------------------------- */
function bindEvents() {
  // registered before present.js (HUD.init runs first), so these record the world point that the
  // following HUD.hitMarker() call (from present.js, same dispatch) belongs to.
  on('hit', (e) => { if (e) { evX = e.x; evY = e.y; evPend = true; } });
  on('hit', (e) => { if (cur && e && e.target === cur.player) { if (e.part) fig.hit(e.part); slowT = 0; } });
  const mine = (e) => !!(cur && e && e.a === cur.player);
  on('bleed', (e) => { if (mine(e)) slowT = 0; });
  on('toss', (e) => { if (mine(e)) slowT = 0; });
  on('reload', (e) => { if (mine(e)) slowT = 0; });
  on('swap', (e) => { if (mine(e)) slowT = 0; });
  on('unlock', () => { slowT = 0; });
  on('heal', (e) => {
    if (!mine(e)) return;
    slowT = 0;
    if (e.phase === 'done' && e.it) told(def(e.it).use || {}, e.did || []);
  });
  on('radio', (e) => {
    if (!cur || !e || !e.a) return;
    if (e.phase === 'done') { if (rdA === e.a) rdDone = 0.001; return; }
    const p = cur.player;
    if (Math.hypot(e.a.x - p.x, e.a.y - p.y) < CALL_HEAR) { rdA = e.a; rdT = 0; rdDone = 0; }
  });
  on('rare', (e) => { rareId = e && e.id; });
  for (const k of ['death', 'fall']) on(k, (e) => { if (e && e.a && !e.fell) { evX = e.a.x; evY = e.a.y; evPend = true; } });
  on('extract_cancel', () => { if (cur && cur.state === 'play') centerMsg('脱出を中断', 'warn', 1.4); });
  on('tide', (e) => { if (e && e.phase === 'start') hurt = Math.max(hurt, 0.5); });
  on('door', () => { mapImgVer = -1; });
  on('switch', () => { mapCompose = true; });
  on('ui_scale', () => { mapImgRaid = null; mapCompose = true; });
  on('pad_bar', () => { mapCompose = true; });                    // the line at the foot takes some of its height (padnav.js)
  on('render_quality', (e) => {
    if (!e || !e.q || e.q === renderQ) return;
    renderQ = e.q;
    const w = cvW, h = cvH; cvW = 0; // force a re-size at the new resolution
    sizeCanvas(w, h);
  });
}

/* ------------------------------------------------------------------------------------------------
 * Low-rate look into the bags: what would be used, thrown, loaded (a few times a second, and after an event that changes it)
 * ---------------------------------------------------------------------------------------------- */
function walk(g) {
  const items = g.items;
  for (let i = 0; i < items.length; i++) {
    const it = items[i].it;
    if (!it) continue;
    const d = def(it);
    if (d.type === 'med') nMeds++;
    else if (d.type === 'ammo' && d.caliber === cntCal) nAmmo += it.n || 1;
    if (pick && pick.it && it.id === pick.it.id) pickUses += d.uses > 1 ? it.q ?? d.uses : it.n || 1;
    if (it.g) walk(it.g);
  }
}
/** Picture of an item for a button or a box; the icons keep the URL, so asking again costs nothing. */
const picture = (it, px) => (it ? iconURL(def(it), px, 2) || null : null);

function recount(p) {
  nMeds = 0; nAmmo = 0; pickUses = 0;
  const w = p.activeWeapon ? p.activeWeapon() : null;
  cntCal = w ? def(w).caliber : null;
  if (w && w === wW) wG = gunDef(w);
  pick = p.body && !p.dead ? healPick(p) : null;
  const inv = p.inv;
  if (!inv) return;
  if (inv.rig && inv.rig.g) walk(inv.rig.g);
  if (inv.pockets) walk(inv.pockets);
  if (inv.backpack && inv.backpack.g) walk(inv.backpack.g);
  if (inv.pouch) walk(inv.pouch);
  pickImg = pick ? picture(pick.it, 44) : null;
  // what would be thrown, and what the chip beside it would bring
  thr = throwPick(p); thrId = p.throwId;
  thrImg = null; thrNext = null; thrNextImg = null;
  if (thr) {
    const all = carriedThrows(p);
    thrImg = picture(thr.it, 44);
    if (all.length > 1) { thrNext = all[(all.findIndex((e) => e.id === thr.id) + 1) % all.length]; thrNextImg = picture(thrNext.it, 44); }
  }
  const o = p.weapons ? p.weapons[p.wi === 1 ? 0 : 1] : null;
  B_SWAP.img = o ? picture(o, 26) : null;
  B_SWAP.tone = !o ? 'calm' : !(o.ld && o.ld.n) ? 'warn' : '';
  lookAtTarget();
}

/** A locked container in reach: with what it would be opened (raid/lock.js). */
function lookAtTarget() {
  const t = cur ? cur.interactTarget : null;
  iObj = t ? t.obj : null;
  iWay = t && t.type === 'container' && isLocked(t.obj) ? lockWay(cur, t.obj) : null;
  iImg = iWay && iWay.it ? picture(iWay.it, 44) : null;
}

/* ------------------------------------------------------------------------------------------------
 * Status (top-left)
 * ---------------------------------------------------------------------------------------------- */
/** Limits of the colours. The runner dies of head or chest alone, so the worse of these two counts as much as the whole. */
const LOW = 0.4, CRIT = 0.2, THIRST = 35, PARCHED = 15, GEAR_LOW = 0.3;

function chip(k, v) {
  const c = CHIP[k];
  if (v === c.v) return;
  if ((v < 0) !== (c.v < 0)) { show(c.el, v >= 0); chipsNew = true; }
  if (v >= 0) { const t = c.say(v); c.b.textContent = t; if (t.length !== c.len) { c.len = t.length; chipsNew = true; } }   // a running clock does not measure the row anew
  c.v = v;
}

/** Share of the durability that is left, -1 = nothing worn. */
function gearLeft(it) {
  if (!it) return -1;
  const top = def(it).dur;
  return top > 0 ? clamp((it.d ?? top) / top, 0, 1) : 1;
}

function updateStatus(p, dt) {
  const b = p.body;
  const max = p.maxHp || 300;
  const hp = p.hp > 0 ? p.hp : 0;
  const hpI = Math.ceil(hp);
  if (hpI !== dHp) { dHp = hpI; setText(E.hp, num(hpI)); }
  const frac = clamp(hp / max, 0, 1);
  const q = Math.round(frac * 200);
  if (q !== dHpQ) { dHpQ = q; E.hpFill.style.transform = SX[q]; }
  // damage trail: holds briefly, then drains toward the current value
  if (frac >= trail) { trail = frac; trailHold = 0; }
  else { trailHold += dt; if (trailHold > 0.45) trail = Math.max(frac, trail - dt * 0.55); }
  const tq = Math.round(trail * 200);
  if (tq !== dTrQ) { dTrQ = tq; E.hpTrail.style.transform = SX[tq]; }
  const head = b ? b.hp.head / b.max.head : 1, chest = b ? b.hp.chest / b.max.chest : 1;
  vitality = Math.min(frac, head, chest);
  const low = vitality < LOW;
  if (low !== dLow) { dLow = low; E.st.classList.toggle('low', low); }
  const crit = vitality < CRIT && !p.dead;
  if (crit !== dCrit) { dCrit = crit; E.st.classList.toggle('crit', crit); }

  const sq = Math.round(clamp(p.stamina / PLAYER.stamina.max, 0, 1) * 200);
  if (sq !== dStQ) { dStQ = sq; E.stFill.style.transform = SX[sq]; }
  const full = sq >= 200;
  if (full !== dStFull) { dStFull = full; E.stb.classList.toggle('full', full); }
  const tired = sq < 30;
  if (tired !== dTired) { dTired = tired; E.stb.classList.toggle('tired', tired); }
  const fit = p.fit, noRun = !!(p.heavy || (fit && fit.noSprint));
  if (noRun !== dNoRun) { dNoRun = noRun; E.stb.classList.toggle('norun', noRun); }

  const arm = gearLeft(p.armor), hlm = gearLeft(p.helmet);
  if (b) {
    fig.update(b, arm, hlm);
    const wq = Math.round(clamp(b.water, 0, 100) * 2), eq = Math.round(clamp(b.energy, 0, 100) * 2);
    if (wq !== dWat) { dWat = wq; E.watF.style.transform = SX[wq]; }
    if (eq !== dEne) { dEne = eq; E.eneF.style.transform = SX[eq]; }
    const wc = b.water < PARCHED ? 2 : b.water < THIRST ? 1 : 0, ec = b.energy < PARCHED ? 2 : b.energy < THIRST ? 1 : 0;
    if (wc !== dWatC) { if (wc > dWatC && dWatC >= 0) HUD.toast(wc > 1 ? '喉がからからだ。何か飲め' : '喉が渇いてきた', 'warn'); dWatC = wc; E.wat.classList.toggle('low', wc === 1); E.wat.classList.toggle('out', wc === 2); }
    if (ec !== dEneC) { if (ec > dEneC && dEneC >= 0) HUD.toast(ec > 1 ? '空腹で力が出ない。何か食べろ' : '腹が減ってきた', 'warn'); dEneC = ec; E.ene.classList.toggle('low', ec === 1); E.ene.classList.toggle('out', ec === 2); }
    let heavy = 0, light = 0, bones = 0, gone = 0;
    for (let i = 0; i < PARTS.length; i++) {
      const k = PARTS[i];
      if (b.heavy[k]) heavy++;
      if (b.light[k]) light++;
      if (b.frac[k]) bones++;
      if (b.hp[k] <= 0.01) gone++;
    }
    let up = 0, dn = 0, bad = 0;
    for (let i = 0; i < b.fx.length; i++) { const f = b.fx[i]; if (f.wait > 0) continue; if (f.v > 0) up = Math.max(up, f.s); else { dn = Math.max(dn, f.s); bad++; } }
    if (bad > badFx) tellFx(b);
    badFx = bad;
    chip('vital', !p.dead && Math.min(head, chest) < LOW ? (head <= chest ? 0 : 1) : -1);
    chip('heavy', heavy || -1); chip('light', light || -1); chip('gone', gone || -1); chip('frac', bones || -1);
    chip('pain', fit && fit.pain > 0.3 ? 0 : -1);
    chip('pk', clock(b.pk)); chip('fxup', clock(up)); chip('fxdn', clock(dn));
  }
  chip('arm', arm >= 0 && arm < GEAR_LOW ? Math.round(arm * 100) : -1);
  chip('hlm', hlm >= 0 && hlm < GEAR_LOW ? Math.round(hlm * 100) : -1);

  // weight: always told, calm as long as it does not matter
  const kg = p.weight || 0, over = kg - PLAYER.weight.soft - ((fit && fit.carry) || 0), load = p.heavy ? 2 : over > 0 ? 1 : 0;
  const c = CHIP.load, was = c.v;
  chip('load', Math.round(kg * 10));
  if (was !== c.v || c.tone !== load) { c.tone = load; c.el.className = 'hs-chip hs-load' + (load > 1 ? ' hard' : load ? ' soft' : ' calm'); chipsNew = true; }
  if (load > kgTold && cur && cur.t > 3) {
    kgTold = load;
    HUD.toast(load > 1 ? '荷物が重すぎて走れない' : '荷物が ' + Math.round(kg - over) + ' kg を超えた。足が鈍る', 'warn');
  }
  const lk = p.luck ? (def(p.luck).once ? (cur && cur.risen ? 2 : 1) : 0) : -1;
  if (lk !== CHIP.luck.v) { chip('luck', lk); CHIP.luck.el.classList.toggle('rise', lk === 1); CHIP.luck.el.classList.toggle('spent', lk === 2); }
  if (chipsNew) fitChips();
}
/** Seconds as a chip shows them: whole ones in the last minute, then whole minutes. */
const clock = (s) => (s <= 0 ? -1 : s < 60 ? Math.ceil(s) : Math.ceil(s / 60) * 60);

/** 「狙い・足の速さ」 */
const fxList = (list) => [...new Set(list.map((f) => FX_NAMES[f.id] || ''))].filter(Boolean).join('・');
function tellFx(b) {
  const list = fxList(b.fx.filter((f) => f.wait <= 0 && f.v < 0));
  if (list) HUD.toast('薬の反動：' + list + 'が落ちる', 'warn');
}

/** One row of state chips, made smaller until they fit, the least urgent left out if need be: a second row would lie on the thumb buttons. */
const CHIP_STEPS = ['', ' c1', ' c2', ' c2 c3'];
function fitChips() {
  if (!E.chips.clientWidth) return;   // hidden: later
  chipsNew = false;
  const kids = E.chips.children;
  for (let i = 0; i < kids.length; i++) kids[i].classList.remove('cut');
  for (const step of CHIP_STEPS) { E.chips.className = 'hs-chips' + step; if (E.chips.scrollWidth <= E.chips.clientWidth) return; }
  for (let i = kids.length - 1; i > 0; i--) { if (kids[i].hidden) continue; kids[i].classList.add('cut'); if (E.chips.scrollWidth <= E.chips.clientWidth) return; }
}

/* ------------------------------------------------------------------------------------------------
 * Timer + extract guide (top-centre)
 * ---------------------------------------------------------------------------------------------- */
function updateTimer(raid) {
  const tide = raid.tide;
  const on = !!tide;
  if (on !== dTide) { dTide = on; E.clock.classList.toggle('tide', on); }
  if (on) {
    const dps = Math.round(tide.dps || RAID.tide.base);
    if (dps !== dDps) { dDps = dps; setText(E.dps, '−' + dps + '/s'); }
  }
  const secs = Math.ceil(Math.max(0, raid.timeLeft));
  if (secs !== dSecs) { dSecs = secs; setText(E.time, fmtTime(secs)); }
  const warn = raid.timeLeft < 120;
  if (warn !== dWarn) { dWarn = warn; E.clock.classList.toggle('warn', warn); }
}

const standsIn = (ex, p) => p.x >= ex.x && p.x <= ex.x + ex.w && p.y >= ex.y && p.y <= ex.y + ex.h;

/** The way out the arrow leads to by itself: the nearest of the best kind. But whoever stands in the frame and waits for the ride he has called wants to know how long. */
function autoIndex(list) {
  let best = -1, bestR = 99, bestD = Infinity;
  for (let i = 0; i < list.length; i++) {
    const e = list[i];
    const r = e.status === 'pending' && standsIn(e.ex, cur.player) ? -1 : STATUS_RANK[e.status] ?? 6;
    if (r < bestR || (r === bestR && e.dist < bestD)) { best = i; bestR = r; bestD = e.dist; }
  }
  return best;
}

function trackPoint(point) {
  if (cur.signal) cur.signal.tracking = point === cur.signal;
  if (cur.dive) cur.dive.tracking = point === cur.dive;
  if (cur.relay) cur.relay.tracking = point === cur.relay;
  gManual = false; gSel = -1; gIdx = -1;
  try { Input.haptic('tick'); } catch (e) { /* ignore */ }
}

/** On to the next thing the arrow at the top can lead to: every way out, the radio trail, the parcel, the investigation. */
function nextGuide() {
  if (!cur || !exInfo || !exInfo.length) return;
  const pins = guidePins(cur), at = pins.findIndex((d) => d.tracking);
  if (at >= 0 || cur.signal?.tracking) trackPoint(pins[at + 1] || null);
  else cycleGuide();
}

function cycleGuide() {
  // from the best one on to the nearest that has not been shown in this round, those that stay shut last
  const guides = objectives || exInfo;
  if (!gManual) { gRound.length = 0; gRound.push(autoIndex(guides)); }
  let next = -1, least = Infinity;
  guides.forEach((e, i) => {
    const off = e.dist + (e.status === 'closed' ? 1e6 : 0);
    if (off < least && !gRound.includes(i)) { least = off; next = i; }
  });
  if (next < 0 && signalTarget(cur.signal)) { trackPoint(cur.signal); return; }
  const [pin] = guidePins(cur);
  if (next < 0 && pin) { trackPoint(pin); return; }
  gManual = next >= 0; gSel = next;
  if (gManual) gRound.push(next);
  gIdx = -1;
  try { Input.haptic('tick'); } catch (e) { /* ignore */ }
}

function updateSignalGuide(raid, p) {
  const s = raid.signal;
  const receiving = s.phase === 'receiving', inside = receiving && (inSignalRange(raid) || listening(raid));   // it runs, whoever is with it
  const name = receiving ? (inside ? '受信中' : '受信中断') : s.phase === 'located' ? '通信箱' : '受信機';
  if (gStatus !== 'signal') {
    gStatus = 'signal'; gEx = null; gManual = false; gSel = -1; gIdx = -1;
    gLabel = null; gDist = -1; gInside = null; gReceived = -1;
    E.guide.className = 'ht-guide hud-tap st-signal';
    setText(E.gLbl, '');
  }
  if (name !== gLabel) {
    gLabel = name; setText(E.gName, name);
    E.guide.classList.toggle('receiving', inside);
    E.guide.classList.toggle('away', receiving && !inside);
  }
  // No arrow while receiving. Avoid solving a path as the player moves around the circle.
  if (inside) {
    const percent = Math.floor(100 * s.elapsed / s.need);
    if (percent !== gReceived) {
      gReceived = percent;
      E.guide.style.setProperty('--received', percent + '%');
    }
    const seconds = Math.ceil(s.need - s.elapsed);
    if (!gInside || seconds !== gDist) {
      gInside = true; gDist = seconds;
      setText(E.gDist, seconds + '秒');
    }
    return;
  }
  pointGuide(signalRoute(raid), p);
}

function updateDiveGuide(raid, p, d) {
  if (gStatus !== 'dive') {
    gStatus = 'dive'; gEx = null; gManual = false; gSel = -1; gIdx = -1;
    gLabel = null; gDist = -1; gInside = null;
    E.guide.className = 'ht-guide hud-tap st-dive';
    setText(E.gLbl, '');
  }
  E.guide.classList.toggle('st-relay', !!d.item);
  setText(E.gName, d.item ? !d.step ? '集荷先' : d.item.disposal ? '処分箱' : '届け先' : d.final ? '幻の品' : '調査箱');
  const route = diveRoute(raid, d);
  pointGuide(route, p, raid.interactTarget?.obj === d.box ? d.box : null);
}

function pointGuide(route, p, here = null) {
  const dx = (here?.x ?? route.pts[0] ?? route.to.x) - p.x, dy = (here?.y ?? route.pts[1] ?? route.to.y) - p.y;
  const d = here ? 0 : Math.round((Math.hypot(dx, dy) + route.tail) / TILE);
  if (d !== gDist || gInside) {
    gDist = d; gInside = false;
    setText(E.gDist, d ? d + 'm' : 'ここ');
  }
  const ri = (Math.round(Math.atan2(dy, dx) * 90 / Math.PI) + 180) % 180;
  if (ri !== gRot) { gRot = ri; E.arr.style.transform = ROT[ri]; }
}

function updateGuide(raid, p) {
  if (raid.signal?.tracking && signalTarget(raid.signal)) { updateSignalGuide(raid, p); return; }
  const pin = guidePins(raid).find((d) => d.tracking);
  if (pin) { updateDiveGuide(raid, p, pin); return; }
  if (gStatus === 'signal' || gStatus === 'dive') { gNone = null; gDist = -1; gInside = null; gLabel = null; }
  const guides = objectives || exInfo;
  if (raid.stations) {
    const alert = dangerHere(raid);
    if (alert) {
      if (gStatus !== 'danger') {
        E.guide.className = 'ht-guide hud-tap st-danger';
        gStatus = 'danger'; gDist = gIdx = -1; gEx = gLabel = null; gTold = '';
      }
      // the chart and the bag lie over this line, so they say it themselves: once for each attack, also if they are opened when the mark is there already
      const over = mapOn ? 'chart' : InvUI.isOpen() ? 'bag' : '';
      if (!over) gTold = '';               // opened again while the same mark lies there: said again
      if (over && gTold !== over + alert.skill) {
        gTold = over + alert.skill;
        if (mapOn) onChart('bad', '<span>' + textHTML(alert.skill + '・' + alert.hint) + '</span>', alert.left); else InvUI.alarm(alert.skill + '・' + alert.hint, alert.left);
      }
      setText(E.gName, alert.skill); setText(E.gLbl, alert.hint); setText(E.gDist, alert.clock);
      return;
    }
  }
  const none = !guides || !guides.length;
  if (none !== gNone) { gNone = none; E.guide.classList.toggle('none', none); }
  if (none) return;
  const n = guides.length;
  if (gManual && (gSel < 0 || gSel >= n)) { gManual = false; gSel = -1; }
  const idx = gManual ? gSel : autoIndex(guides);
  const e = guides[idx];
  const ex = e.ex;
  if (ex !== gEx) { gEx = ex; setText(E.gName, e.name); }
  if (e.status !== gStatus) { gStatus = e.status; E.guide.className = 'ht-guide hud-tap st-' + e.status + (gManual ? ' manual' : ''); gIdx = -1; }
  const lbl = e.status === 'open' ? '' : e.label;
  if (lbl !== gLabel) { gLabel = lbl; setText(E.gLbl, lbl); }
  // how far it is on foot, and where to go first: what lies across the water is not near, and nobody gets there straight on
  const [cx, cy] = exitLeg(raid, ex), dx = cx - p.x, dy = cy - p.y, foot = onFoot(raid.map, ex, p.x, p.y);
  const inside = standsIn(ex, p);
  const m = inside ? 0 : Math.max(1, Math.round((foot >= 0 ? foot : e.dist) / TILE));
  if (m !== gDist || inside !== gInside) { gDist = m; gInside = inside; setText(E.gDist, inside ? 'ここ' : num(m) + 'm'); }
  let ri = Math.round(Math.atan2(dy, dx) * 90 / Math.PI) % 180;
  if (ri < 0) ri += 180;
  if (ri !== gRot) { gRot = ri; E.arr.style.transform = ROT[ri]; }
  if (idx !== gIdx || n !== gN) {
    gIdx = idx;
    if (n !== gN) {
      gN = n;
      let h = '';
      for (let i = 0; i < n; i++) h += '<i></i>';
      if (n > 1) h += '<b class="ht-nx"></b>';   // small 'next' arrow: tapping the guide cycles the extracts
      E.gDots.innerHTML = h;
    }
    const dots = E.gDots.children, at = gManual ? gRound.length - 1 : 0;
    for (let i = 0; i < n; i++) dots[i].classList.toggle('on', i === at);
    E.guide.classList.toggle('manual', gManual);
  }
}

/* ------------------------------------------------------------------------------------------------
 * Weapon card (bottom-centre) + touch buttons
 * ---------------------------------------------------------------------------------------------- */
/** Kind of a round without its calibre, which stands beside it: 「9FMJ」 → 「FMJ」. */
const roundKind = (d) => (d.cell || (d.short || '').replace(/^[\d.]+/, '') || d.short || '');
const MODES = ['単発', '点射', '連射'];
const WORN_AT = 60, BAD_AT = 35;          // condition in % from which a gun shows it: stoppages become likely

function updateWeapon(p, dt) {
  const w = p.activeWeapon ? p.activeWeapon() : null;
  if (w !== wW) {
    const first = wW === undefined;
    wW = w; wG = w ? gunDef(w) : null; wId = null; wCond = -2;
    setText(E.wName, w ? def(w).name : '');
    nameT = w && !first ? 2.2 : 0;
    E.wp.classList.toggle('named', nameT > 0);
    E.wp.classList.toggle('none', !w);
    if (!w) { E.wGun.style.backgroundImage = ''; setText(E.wMode, '武器なし'); setText(E.wCal, ''); show(E.wHush, false); show(E.wCond, false); E.wp.setAttribute('aria-label', '武器なし'); }
    wMag = wRes = -2; wAmmoId = undefined; wMagMax = 0;      // (-1 is what stands there without a weapon)
  }
  const g = wG;         // with the fitted parts: magazine, silencer (looked up in recount: parts change slowly)
  if (g && g !== wId) {
    wId = g; wMagMax = g.mag || 0; wMag = -1;
    E.wGun.style.backgroundImage = 'url("' + (picture(w, 26) || '') + '")';
    E.wGun.style.backgroundSize = (g.w > 2 ? 92 : g.w > 1 && g.h > 1 ? 60 : 46) + 'px auto';   // the picture fills its cells, a long gun is wide in them
    setText(E.wMode, MODES[g.auto ? 2 : g.burst > 1 ? 1 : 0]);
    show(E.wHush, !!g.sup);
    setText(E.wCal, CALIBER_NAMES[g.caliber] || '');
    E.wp.setAttribute('aria-label', g.name + '。タップで持ち替え');
  }
  if (nameT > 0 && (nameT -= dt) <= 0) E.wp.classList.remove('named');
  const cond = w ? Math.ceil(clamp((w.d ?? WEAR_MAX) / WEAR_MAX, 0, 1) * 100) : 100, worn = cond <= WORN_AT ? cond : -1;
  if (w && worn !== wCond) {
    wCond = worn;
    show(E.wCond, worn >= 0);
    if (worn >= 0) { setText(E.wCondN, worn + '%'); E.wCond.classList.toggle('bad', worn <= BAD_AT); }
  }
  const ld = w && w.ld ? w.ld : null;
  const aId = ld && ld.n > 0 ? ld.a : null;
  if (aId !== wAmmoId) { wAmmoId = aId; setText(E.wAmmo, aId ? roundKind(def(aId)) : ''); }
  const mag = w ? (ld ? ld.n : 0) : -1;
  if (mag !== wMag) {
    wMag = mag;
    setText(E.wMag, mag < 0 ? '–' : num(mag));
    const low = mag >= 0 && wMagMax > 0 && mag <= Math.max(1, Math.round(wMagMax * 0.25));
    if (low !== wLow) { wLow = low; E.wp.classList.toggle('low', low); }
    E.wp.classList.toggle('empty', mag === 0);
  }
  const res = !w ? -1 : p.infiniteAmmo ? -3 : nAmmo;
  if (res !== wRes) { wRes = res; setText(E.wRes, res === -1 ? '' : res === -3 ? '/ ∞' : '/ ' + num(res)); E.wp.classList.toggle('dry', res === 0); }
  // a stoppage outshouts everything else on the card, until the hands are at it
  const clear = !!(p.reload && p.reload.clear), jam = !!w && !clear && p.jammed();
  const act = jam ? 5 : clear ? 4 : p.reload ? 1 : p.heal ? 2 : p.swap ? 3 : 0;
  if (act !== wAct) {
    wAct = act;
    setText(E.wAct, act === 1 ? '装填中' : act === 2 ? (def(p.heal.it).type === 'food' ? '飲食中' : '治療中') : act === 3 ? '持ち替え中' : act === 4 ? '弾詰まりを直している' : '');
    E.wp.classList.toggle('busy', act > 0 && act < 5);
    E.wp.classList.toggle('jam', act === 5);
    if (act === 5) jamWords();
  }
  const o = act === 1 || act === 4 ? p.reload : act === 2 ? p.heal : act === 3 ? p.swap : null;
  const pr = o && o.total > 0 ? Math.round(clamp(o.t / o.total, 0, 1) * 200) : 0;
  if (pr !== wProg) { wProg = pr; E.wProg.style.transform = SX[pr]; }
  const ws = p.weapons || [];
  const slots = (p.wi === 1 ? 1 : 0) | (ws[0] ? 2 : 0) | (ws[1] ? 4 : 0);
  if (slots !== wSlots) {
    wSlots = slots;
    const s = E.wSlots.children;
    for (let i = 0; i < 2; i++) { s[i].classList.toggle('on', (slots & 1) === i); s[i].classList.toggle('has', !!(slots & (2 << i))); }
    E.wp.classList.toggle('one', !(ws[0] && ws[1]));
  }
}

const jamWords = () => { E.wJam.innerHTML = touchCls ? '「直す」を押せ' : sign('do:reload') + 'で直す'; };

/** Another thing is in the player's hands now: what stands on the screen names its buttons. */
function handChanged(h) {
  hand = h;
  root.classList.toggle('pad', h === 'pad'); root.classList.toggle('keys', h === 'keys');
  document.body.classList.toggle('hudkeys', h === 'keys');
  if (h !== 'touch') E.promptK.innerHTML = sign('do:interact');
  if (wAct === 5) jamWords();
  if (tipUp()) { tipIdx = Math.min(tipIdx, tipCount() - 1); setText(E.tipN, (tipIdx + 1) + '/' + tipCount()); E.tipT.innerHTML = tipHTML(); }
  if (introOn) { const f = E.intro.querySelector('.hi-foot'); if (f) f.textContent = introFoot(); }
  LY.w = -1;                                         // the tip card may need another size
}

/**
 * Without the touch buttons nothing says what the treatment button would use, what is next to be thrown and whether the feet are
 * quiet: with a controller or a keyboard these three stand in the corner, each with its button. Written only when something has changed.
 */
const ACTS = ['sneak', 'throw', 'heal'], act3 = {};
function updateActs() {
  const on = hand !== 'touch' && !touchCls;
  if (on !== act3.on) { act3.on = on; show(E.acts, on); }
  if (!on) return;
  put3('sneak', Input.state.sneak, null, '', null, '');
  put3('throw', B_THROW.visible, B_THROW.img, '', B_THROW.badge, '');
  put3('heal', !!(B_HEAL.label || B_HEAL.badge), B_HEAL.img, B_HEAL.label || '', B_HEAL.badge, B_HEAL.tone);
}
function put3(k, on, img, label, badge, tone) {
  const a = act3[k];
  if (on !== a.on) { a.on = on; show(a.el, on); }
  if (!on) return;
  if (img !== a.img) { a.img = img; a.pic.style.backgroundImage = img ? 'url("' + img + '")' : ''; a.el.classList.toggle('pic', !!img); }
  if (label !== a.label) { a.label = label; setText(a.lab, label); }
  if (badge !== a.badge) { a.badge = badge; setText(a.num, badge > 1 ? '×' + num(badge) : ''); }
  if (tone !== a.tone) { a.tone = tone; a.el.dataset.tone = tone; }
}

const share = (o) => (o && o.total > 0 ? o.t / o.total : 0);
const LOCK_VERB = { key: '開錠', pick: '外す', force: 'こじ開け' };

function updateButtons(raid, p) {
  const playing = raid.state === 'play' && !p.dead && !p.down;
  const t = playing ? raid.interactTarget : null, work = playing ? raid.unlocking || raid.digging || raid.helping : null, help = !!t && t.type === 'help';
  if ((t ? t.obj : null) !== iObj) lookAtTarget();
  napper = downs && playing && !t && !work ? asleepHere(raid) : null;
  if (downs) roomFor(help ? t.obj : napper, p);
  B_INT.visible = !!t || !!work;
  let label = null;
  if (work) label = '中止';
  else if (iWay) label = LOCK_VERB[iWay.way];
  else if (t?.type === 'deliver' && raid.relay?.item.disposal) label = '入れる';
  else if (t) label = t.label.endsWith('（空）') ? '空' : VERB[t.type] || t.label;
  B_INT.label = label;
  B_INT.img = iWay ? iImg : null;
  B_INT.tone = iWay && iWay.way === 'force' ? 'warn' : help ? 'care' : '';
  const blow = !work && t?.type === 'strike' ? raid.blow : null, since = blow ? (raid.t - blow.t) / blow.rest : 1;   // after a blow the ring says when the next one goes
  B_INT.progress = work ? work.t / (work.need || work.total) : since < 1 ? Math.max(0.02, since) : 0;
  B_INT.highlight = help && !work;
  // full contextual label beside the button (or above the weapon card without touch controls)
  if (t && introOn && introT > 0.6 && raid.movedFromStart(24)) endIntro(false);   // walked up to something; a start beside a crate is no reason
  const txt = t && !work ? t.label : napper ? whyNot(napper) : null;
  if (txt !== promptTxt) {
    promptTxt = txt; promptAway = promptHush = false; E.prompt.classList.toggle('note', !!napper);
    if (txt) { promptWords(txt); setText(E.promptT, PW.what); setText(E.promptC, PW.cost); E.prompt.classList.toggle('loud', !!iWay && iWay.way === 'force'); E.prompt.classList.toggle('care', help); }
  }
  let pOn = !!txt && !promptBlocked(txt);
  // the view looks ahead and may bring the player under the words beside the button: they go above the weapon card, and stay there
  const over = pOn && !PR.low && help && standsAt(t.obj, PR.x0, PR.y0, PR.x1, PR.y1, 16);
  if (pOn && !PR.low && !portrait && (over || standsAt(raid.player, PR.x0, PR.y0, PR.x1, PR.y1, 14))) { promptAway = true; pOn = !promptBlocked(txt); }
  if (over && portrait) promptHush = true;               // … upright there is no other place, and it is he whom they would cover: the button says 「助ける」
  if (promptHush) pOn = false;
  const low = pOn && PR.low;
  if (pOn !== promptOn || low !== promptLow) { promptOn = pOn; promptLow = low; root.classList.toggle('pr-low', low); show(E.prompt, pOn); }
  if (pOn && PR.one !== promptOne) { promptOne = PR.one; E.prompt.classList.toggle('one', PR.one); }
  // somebody lies there and can be helped: a message gives way to those words, and the countdown of the exit goes under the clock
  if (help && msgOn && !pOn) msgT = 0;
  if ((help && exOn) !== helpUp) { helpUp = !helpUp; LY.w = -1; }
  // upright, and without touch controls, there is no other place for them: while he stands there they let him through
  const m = promptThru ? 16 : 12, thru = pOn && (standsAt(raid.player, PR.x0, PR.y0, PR.x1, PR.y1, m) || (!!napper && standsAt(napper, PR.x0, PR.y0, PR.x1, PR.y1, m)));
  if (thru !== promptThru) { promptThru = thru; E.prompt.classList.toggle('thru', thru); }

  // treatment: what would be used, how many are left, why, and how urgent it is
  if (p.heal) { B_HEAL.img = pickImg; B_HEAL.label = '中止'; B_HEAL.tone = 'mild'; B_HEAL.badge = null; }
  else if (!pick) { B_HEAL.img = null; B_HEAL.label = null; B_HEAL.tone = 'calm'; B_HEAL.badge = nMeds > 0 ? nMeds : null; }
  else {
    B_HEAL.img = pickImg; B_HEAL.label = pick.need.label;
    B_HEAL.tone = !pick.it ? 'none' : pick.need.w >= 60 && pick.need.id !== 'light' ? 'bad' : pick.need.w >= 40 ? 'warn' : 'mild';
    B_HEAL.badge = pick.it ? pickUses : null;
  }
  B_HEAL.progress = share(p.heal);
  const jam = wAct === 5, spare = p.infiniteAmmo || nAmmo > 0;
  B_RELOAD.progress = share(p.reload);
  B_RELOAD.highlight = playing && (jam || (wMag === 0 && !p.reload && spare));
  B_RELOAD.label = jam || wAct === 4 ? '直す' : wMag === 0 && !spare ? '弾切れ' : null;
  B_RELOAD.tone = jam ? 'bad' : wW && wMag === 0 && !spare ? 'none' : '';
  B_SWAP.progress = share(p.swap);
  B_THROW.visible = playing && !!thr;
  if (thr) { B_THROW.badge = thr.n; B_THROW.img = thrImg; }
  B_THROW.progress = share(p.toss);
  B_NEXT.visible = playing && !!thrNext;
  if (thrNext) B_NEXT.img = thrNextImg;
  B_SPRINT.tone = dNoRun ? 'none' : ''; B_SPRINT.label = dNoRun ? (p.heavy ? '重い' : '脚') : null;
  B_HEAL.visible = B_RELOAD.visible = B_SWAP.visible = B_SPRINT.visible = !p.down;
  try {
    Input.setButton('interact', B_INT);
    Input.setButton('heal', B_HEAL);
    Input.setButton('reload', B_RELOAD);
    Input.setButton('swap', B_SWAP);
    Input.setButton('throw', B_THROW);
    Input.setButton('throwNext', B_NEXT);
    Input.setButton('sprint', B_SPRINT);
    if ((tips || portrait) && B_THROW.visible !== thrShown) LY.w = -1;   // the tip card makes room
    thrShown = B_THROW.visible;
  } catch (e) { /* input not ready */ }
}

/* ------------------------------------------------------------------------------------------------
 * Work on a lock: ring, seconds, and with what (raid.unlocking); and on somebody who lies on the ground (raid.helping)
 * ---------------------------------------------------------------------------------------------- */
const LOCK_SAY = { key: ['鍵で|開けている', ''], pick: ['工具で|錠を|外している', '物音がする'], force: ['こじ開けて|いる', '大きな音。敵が寄る'], dig: ['土を|掘っている', '大きな音。敵が寄る'] };
/** Whom I help up, or have just helped: it takes a moment until he stands, and the ring stays full until then. */
const helping = (raid) => raid.helping || raid.party.find((a) => a.down && a.raised > 0);
function updateLock(raid) {
  const h = downs && raid.state === 'play' && !exOn ? helping(raid) : null, u = raid.state === 'play' && !exOn && !h ? raid.unlocking || raid.digging : null;
  if (!(u || h) !== !lkOn) { lkOn = !!(u || h); show(E.lock, lkOn); root.classList.toggle('lk-on', lkOn); lkProg = lkSec = -1; if (h) msgT = 0; applyColTop(); }
  if (h) { helpRing(h); return; }
  if (!u) return;
  const way = u.way || 'dig';
  if (way !== lkWay) {
    lkWay = way;
    const s = LOCK_SAY[way] || LOCK_SAY.pick;
    E.lkWay.innerHTML = phrase(s[0]); E.lkSay.innerHTML = s[1] && phrase(s[1]);
    E.lock.className = 'hud-lock ' + way;
  }
  // the ring shows the whole lock: work done on an earlier try is in it already
  const pr = Math.round(clamp(u.way === 'key' ? u.t / u.need : u.from + (1 - u.from) * u.t / u.need, 0, 1) * 100);
  if (pr !== lkProg) { lkProg = pr; E.lkFg.style.strokeDashoffset = RING[pr]; }
  const s = Math.max(1, Math.ceil(u.need - u.t));
  if (s !== lkSec) { lkSec = s; setText(E.lkN, num(s)); }
}
function helpRing(h) {
  const left = h.to ? h.total - h.t : 0;
  if (lkWay !== 'help') {
    lkWay = 'help';
    E.lkWay.innerHTML = phrase('助け起こして|いる…'); E.lkSay.innerHTML = phrase('離れるか撃つと|中断する');      // (whom: the ring round him is green, and his name stands there)
    E.lock.className = 'hud-lock help';
  }
  const pr = h.to ? Math.round(clamp(h.t / h.total, 0, 1) * 100) : 100, s = Math.ceil(left);
  if (pr !== lkProg) { lkProg = pr; E.lkFg.style.strokeDashoffset = RING[pr]; }
  if (s !== lkSec) { lkSec = s; setText(E.lkN, s > 0 ? num(s) : ''); }
}

/* ------------------------------------------------------------------------------------------------
 * Centre: extraction countdown, messages, end titles; full-screen tints
 * ---------------------------------------------------------------------------------------------- */
function centerMsg(text, kind, dur) {
  setText(E.msg, text);
  E.msg.className = 'hud-msg on ' + (kind || '');
  msgT = dur || 1.4;
  if (!msgOn) { msgOn = true; applyColTop(); }
}

function updateCenter(raid, dt) {
  const x = raid.state === 'play' && !raid.helping ? raid.extracting : null;      // (its clock stands still while he helps somebody up: raid.js)
  if (x) {
    if (!exOn) {
      exOn = true; show(E.ex, true); root.classList.add('ex-on'); exN = -1; exProg = -1;
      if (msgOn) { msgOn = false; E.msg.className = 'hud-msg'; }
      applyColTop();
    }
    if (x.ex !== exName) { exName = x.ex; E.exName.innerHTML = nameHTML(x.ex.name || ''); }
    const total = raid.extractTime;
    const left = Math.max(0, total - x.t);
    const n = Math.ceil(left);
    if (n !== exN) { exN = n; setText(E.exN, num(n)); }
    const pr = Math.round(clamp(x.t / total, 0, 1) * 100);
    if (pr !== exProg) { exProg = pr; E.exFg.style.strokeDashoffset = RING[pr]; }
  } else if (exOn) { exOn = false; show(E.ex, false); root.classList.remove('ex-on'); exName = null; applyColTop(); }

  if (msgOn) { msgT -= dt; if (msgT <= 0) { msgOn = false; E.msg.className = 'hud-msg'; applyColTop(); } }

  const st = raid.state;
  let k = null;
  if (st === 'dying' || st === 'dead') k = raid.deathState === 'mia' ? 'mia' : 'kia';
  else if (st === 'mia') k = 'mia';
  else if (st === 'extracted') k = 'ext';
  if (k !== endKind) {
    endKind = k;
    if (!k) { show(E.end, false); E.end.className = 'hud-end'; return; }
    if (mapOn) closeMap();
    endIntro(true); endTips(); clearLines(toasts); clearLines(feeds);   // the last wounds would lie on the big words
    msgOn = false; E.msg.className = 'hud-msg';                         // nor is there anything else to say: that a mate can still help him (downui.js)
    let big = '死亡', sub = 'KIA', note = '';
    if (k === 'kia') {
      const f = raid.stats && raid.stats.killer;
      note = deathText(f, raid.map.id, raid.stats && raid.stats.how) + (raid.stats?.left ? '\n' + NOBODY : '');
    } else if (raid.trial && k === 'mia') {                // nobody is missing: the time is up, or he has had enough
      big = '試し歩き終了'; sub = ''; note = raid.timeLeft > 0 ? '' : '時間になった';
    } else if (k === 'mia') {
      big = '行方不明'; sub = 'MIA';
      note = raid.tideKilled || (raid.stats && raid.stats.killer === 'tide') ? '白潮に呑まれた' : '霧の中に消えた';
    } else {
      big = '脱出成功'; sub = 'EXTRACTED';
      const nm = raid.result && raid.result.exName;
      note = nm ? nm + exitParticle(raid.result.map, raid.result.exId) + '脱出' : '';
    }
    setText(E.endT, big); setText(E.endS, sub); setText(E.endN, note);
    E.end.className = 'hud-end ' + k;
    show(E.end, true);
    // next frame: start the fade (lets the transition run from opacity 0)
    requestAnimationFrame(() => { if (endKind === k) E.end.classList.add('on'); });
  }
}

function updateTints(raid, p, dt) {
  const vig = p.dead ? 1 : p.down ? 0 : clamp((0.55 - vitality) / 0.45, 0, 1);      // on the ground another one stands there (downui.js)
  const v = Math.round(vig * 50);
  if (v !== dVig) { dVig = v; E.vHp.style.opacity = OPA[v]; E.vHp.classList.toggle('beat', vig > 0.55); }
  hurt = Math.max(0, hurt - dt * 2.4);
  const hq = Math.round(Math.min(1, hurt) * 50);
  if (hq !== dHurt) { dHurt = hq; E.vHurt.style.opacity = OPA[hq]; }
  const sup = p.down ? 0 : clamp(((raid.suppress || 0) - 0.25) / 0.75, 0, 1);
  const sq = Math.round(sup * 50);
  if (sq !== dSup) { dSup = sq; E.vSup.style.opacity = OPA[sq]; }
  const hz = Math.round((hzKind ? 1 : 0) * 50);
  if (hz !== dHaz) { dHaz = hz; if (hzKind) E.vHaz.className = 'hud-vig hv-haz ' + HAZ[hzKind].cls; E.vHaz.style.opacity = OPA[hz]; }
  let tv = 0;
  if (raid.tide) tv = clamp(0.45 + (raid.tide.t || 0) / 80, 0, 1);
  else if (raid.timeLeft < 30) tv = (30 - raid.timeLeft) / 30 * 0.3;
  const tq = Math.round(tv * 50);
  if (tq !== dTideV) { dTideV = tq; E.vTide.style.opacity = OPA[tq]; }
}

/* ------------------------------------------------------------------------------------------------
 * Toasts / feed / intro / tips
 * ---------------------------------------------------------------------------------------------- */
/** icon: markup of the picture in front of it; html: the line itself where it is not plain text (js/ui/matesui.js: names in it are no signs). */
function addLine(list, box, max, text, kind, life, icon, html) {
  if (kind === 'rare') { addRare(text, life); return; }
  const last = list.length ? list[list.length - 1] : null;
  if (last && last.msg === text && last.t < life * 0.6) {
    last.t = 0; last.n++;
    last.el.classList.remove('out');
    const c = last.el.querySelector('.ln-n');
    if (c) c.textContent = '×' + last.n;
    return;
  }
  const el = document.createElement('div');
  el.className = 'ln ' + (kind || 'info');
  el.innerHTML = (icon || '') + '<span class="ln-t"></span><span class="ln-n num"></span>';
  el.querySelector('.ln-t').innerHTML = html || signed(text, textHTML);
  box.appendChild(el);
  list.push({ el, t: 0, life, msg: text, n: 1, born: ++lineSeq });
  while (list.length > max) { const o = list.shift(); o.el.remove(); }
  snug([list[list.length - 1]]);
  if (mates && box === E.feed && !feedInCol) while (list.length > 1 && box.offsetHeight > FEED_ROWS) list.shift().el.remove();      // a line about one of the others may take two rows: the band ends above the column
  if (box === E.toasts || feedInCol) fitColumn();
}

/** A text of two lines is as wide as the longer one, not as wide as the column: no box that is half empty. Anew when the column gets another width. */
function snug(lines = [...toasts, ...feeds]) {
  const texts = lines.map((l) => l.el.querySelector('.ln-t'));
  for (const t of texts) t.style.width = '';
  const width = (t) => { const r = document.createRange(); r.selectNodeContents(t); const w = Math.ceil(r.getBoundingClientRect().width / UI.z) + 1; return w > 1 && w < t.clientWidth - 8 ? w + 'px' : ''; };
  const all = texts.map(width);
  texts.forEach((t, i) => { if (all[i]) t.style.width = all[i]; });
}

/** A 幻 find, or a 秘宝級 one: a card of its own in the column under the clock, where nothing of the fight is covered; its picture, its name. */
function addRare(text, life) {
  const d = rareId ? def(rareId) : null, el = document.createElement('div');
  rareId = null;
  el.className = 'ln rare' + (d?.rarity >= 7 ? ' r' + d.rarity : '');
  el.innerHTML = '<i class="rr-pic"></i><span class="rr-t"><b>' + (d?.rarity === 8 ? '暁級の品' : d?.shore ? '秘宝級の品' : d?.rarity === 7 ? '秘宝級の装備' : '幻の品') + '</b><span class="ln-t"></span></span><i class="rr-sheen"></i>';
  if (d) el.firstChild.style.backgroundImage = 'url("' + (iconURL(d, 44, 2) || '') + '")';
  el.querySelector('.ln-t').innerHTML = textHTML(d ? d.name : text);
  E.toasts.prepend(el);
  toasts.push({ el, t: 0, life, msg: text, n: 1, born: ++lineSeq + 1e6 });   // the last to give way when the column is full
  if (toasts.length > TOAST_MAX) { const o = toasts.shift(); o.el.remove(); }
  fitColumn();
}

function tickLines(list, dt) {
  let gone = false;
  for (let i = list.length - 1; i >= 0; i--) {
    const o = list[i];
    o.t += dt;
    if (o.t > o.life + 0.4) { o.el.remove(); list.splice(i, 1); gone = true; }
    else if (o.t > o.life && !o.out) { o.out = true; o.el.classList.add('out'); }
    else if (o.t <= o.life && o.out) { o.out = false; o.el.classList.remove('out'); }
  }
  if (gone && (list === toasts || feedInCol)) fitColumn();
}

function clearLines(list) { for (const o of list) o.el.remove(); list.length = 0; }

/** A page in the background has no frames, and a phone that sleeps stands still altogether; the others go on meanwhile. So what was called out before that is as old here as it is for them, and not as new as it was. */
function catchUp() {
  const day = Date.now(), s = (day - frameAt) / 1000;
  frameAt = day;
  if (s > 1) { tickLines(feeds, s); Calls.update(s); Mates.update(s); }
}

const introFoot = () => (hand === 'pad' ? 'ボタンを押すと閉じる' : hand === 'touch' ? 'タップで閉じる' : 'クリックかキーで閉じる');

function showIntro(raid) {
  const m = raid.map;
  const md = m.def || {};
  let list = [];
  try { list = raid.extractInfo ? raid.extractInfo() : []; } catch (e) { list = []; }
  if (posts) list = [...posts, ...list];
  list.sort((a, b) => a.dist - b.dist);
  const sure = list.find((e) => e.kind === 'always');
  let rows = '';
  for (const e of list) {
    let deg = Math.round(e.ang * 180 / Math.PI);
    const ex = e.ex || {};
    const kind = esc(ex.kindLabel || '') + (e.kind === 'paid' && ex.cost ? '<i> ' + esc(fmt(ex.cost)) + ' CR</i>' : '');
    rows += '<li class="st-' + esc(e.status) + (e === sure ? ' sure' : '') + '"><span class="hi-arr" style="transform:rotate(' + deg + 'deg)">' + svg(IC.arrow, 'f') + '</span>' +
      '<span class="hi-nm">' + esc(e.name) + '</span><span class="hi-kd">' + kind + '</span>' +
      '<span class="hi-d num">' + Math.max(1, Math.round(e.dist / TILE)) + 'm</span></li>';
  }
  E.intro.innerHTML =
    '<div class="hi-head"><span class="hi-map">' + esc(m.name || '') + '</span><span class="hi-en num">' + esc(md.hint || md.nameEn || '') + '</span></div>' +
    '<div class="hi-meta"><span>制限時間 <b class="num">' + esc(fmtTime(raid.timeLimit)) + '</b></span>' +
    '<span>天候 <b>' + esc(raid.cond.label || '') + '</b></span>' +
    '<span>視界 <b class="num">' + Math.round(((raid.view && raid.view.R) || raid.cond.visRange || 0) / TILE) + '</b>m</span></div>' +
    cardBrief(raid.card) +
    (posts ? '<div class="hi-sec goal">頭目を4人倒し、中央潜水艇へ' : '<div class="hi-sec">脱出地点') + '</div><ul class="hi-list">' + rows + '</ul><div class="hi-more" hidden></div>' +
    '<div class="hi-foot">' + introFoot() + '</div><i class="hi-bar"></i>';
  E.intro.className = 'hud-intro';
  show(E.intro, true);
  introOn = true; introT = 0; later.length = 0;
  placeIntro();
}

function endIntro(now) {
  if (!introOn) return;
  introOn = false;
  if (cur && (cur.trial || cur.line?.trial)) HUD.toast('試し歩き。敵は襲わず、撃っても効かない。装備は減らず、品も持ち帰れない', 'tip');
  for (const m of later.splice(0)) HUD.toast(m, 'good');
  root.classList.remove('intro-hide');
  if (now) { show(E.intro, false); return; }
  E.intro.classList.add('out');
  setTimeout(() => { if (!introOn) show(E.intro, false); }, 320);
  if (tips && tipIdx < 0) tipWait = 0.9;
}

function nextTip() {
  if (!tips) return;
  tipIdx++; tipOff = false;
  if (tipIdx >= tipCount()) { endTips(); return; }
  setText(E.tipN, (tipIdx + 1) + '/' + tipCount());
  E.tipT.innerHTML = tipHTML();
  show(E.tip, true);
  E.tip.classList.remove('in');
  void E.tip.offsetWidth; // restart the entry animation (once per tip)
  E.tip.classList.add('in');
  tipT = 0;
  tipBand();
  applyColTop(true);
}

/** The × puts this card away, not the ones after it: the next one still comes, in its own time. */
function dropTip() {
  if (!tips) return;
  if (tipIdx >= tipCount() - 1) { endTips(); return; }
  tipOff = true; tipT = Math.min(tipT, TIP_TIME - TIP_REST);
  show(E.tip, false);
  tipBand();
  applyColTop(true);
}

function endTips() {
  const was = !!tips;
  tips = false; tipIdx = -1; tipWait = 0; tipYield = tipOff = false;
  if (was) tipBand();
  if (E.tip) show(E.tip, false);
  if (was && E.col) applyColTop(true);
}

function overlayOpen(raid) {
  return !!(raid.paused || mapOn || (invOv && invOv.classList.contains('on')) || (modalEl && modalEl.classList.contains('on')));
}

function tickIntroTips(raid, dt) {
  const held = overlayOpen(raid);
  if (introOn && !held) {
    introT += dt;
    if (introT >= introLong || (introT > 0.35 && hand === 'pad' && performance.now() - Pad.state.t < 200)) endIntro(false);   // any button of the controller, too
  }
  if (!tips || introOn || held) return;
  // the card stepped aside for a toast that did not fit beside it: same tip, same time left once there is room
  // (fitColumn retries whenever the column changes)
  if (tipYield) return;
  if (tipIdx < 0) { tipWait -= dt; if (tipWait <= 0) nextTip(); return; }
  tipT += dt;
  if (tipT >= TIP_TIME) nextTip(); else if (!tipOff) seeThrough(raid);
}

/** The camera in px of the page the HUD is laid out in (the renderer counts in px of the window). */
const CAM = { x: 0, y: 0, zoom: 1, vw: 1, vh: 1 };
function camOf(raid) {
  const c = raid.cam, z = UI.z;
  if (!c || z === 1) return c;
  CAM.x = c.x; CAM.y = c.y; CAM.zoom = c.zoom / z; CAM.vw = c.vw / z; CAM.vh = c.vh / z;
  return CAM;
}

/** Is somebody drawn in this box of the screen, or within m px of it? */
function standsAt(a, x0, y0, x1, y1, m) {
  const c = cur && camOf(cur);
  if (!c || !(c.zoom > 0)) return false;
  const x = (a.x - c.x) * c.zoom + c.vw / 2, y = (a.y - c.y) * c.zoom + c.vh / 2;
  return x > x0 - m && x < x1 + m && y > y0 - m && y < y1 + m;
}

/** At the edge of the map, and on the smallest phones while he walks, the runner is drawn under the tip card: it lets him through. */
function seeThrough(raid) {
  if (!raid.cam || !colN) return;
  const mid = LZ.prW / 2, on = standsAt(raid.player, mid + colL[0], LZ.colTopCur, mid + colR[0], LZ.colTopCur + colB[0], tipThru ? 7 : 4);
  if (on !== tipThru) { tipThru = on; E.tip.classList.toggle('thru', on); }
}

/* ------------------------------------------------------------------------------------------------
 * Sound pings (noise scan) and the cue canvas
 * ---------------------------------------------------------------------------------------------- */
function inView(raid, p, x, y, d2) {
  const v = raid.view, P = VISION.peripheral;
  if (!v || d2 > v.R2 * v.R2) return false;
  if (d2 > P * P) {
    const off = Math.abs(angleDiff(p.face, Math.atan2(y - p.y, x - p.x)));
    if (off > VISION.coneDeg * Math.PI / 360 || (d2 > v.R * v.R && off > v.half)) return false;   // beyond the usual reach only along the scope
  }
  return raid.los(p.x, p.y, x, y);
}

function considerNoise(raid, p, n) {
  if (!n || n.src === p) return;
  const k = n.kind;
  if (k === 'impact') return;
  const cat = k === 'shot' ? 1 : (k === 'step' || k === 'voice') ? 0 : 2;
  const range = earshot(p, n);
  const dx = n.x - p.x, dy = n.y - p.y, d2 = dx * dx + dy * dy;
  if (d2 > range * range || d2 < 18 * 18) return;
  if (n.src?.remote) { if (mates) Mates.heard(n.src, n.x, n.y); return; }   // what the others do is no warning
  // a seen source needs no ping, unless it is off-screen or under the HUD bands (landscape: north / south)
  const seen = !!(n.src && n.src.seenByPlayer && !n.src.dead);
  if (seen) { if (!offScreen(raid, n.x, n.y)) return; }
  else if (!n.src && inView(raid, p, n.x, n.y, d2)) return;
  const d = Math.sqrt(d2);
  addPing(Math.atan2(dy, dx), cat, 0.5 + 0.5 * (1 - d / range), n.x, n.y, seen, p.sk.ear.top && n.src ? signNo(n.src.faction) : 0);
}

/** Free play area test for a screen point (CSS px): off-screen, or under the top / bottom HUD band. */
function offPlay(x, y, vw, vh) {
  return x < Math.max(0, LZ.sL) || x > Math.min(vw, LZ.sR) || y < Math.max(0, LZ.bT) || y > Math.min(vh, LZ.bB);
}

/** offPlay for a world point, with the camera of the last drawn frame. */
function offScreen(raid, wx, wy) {
  const c = camOf(raid);
  if (!c || !(c.zoom > 0)) return false;
  return offPlay((wx - c.x) * c.zoom + c.vw / 2, (wy - c.y) * c.zoom + c.vh / 2, c.vw, c.vh);
}

/**
 * Where the ray from the player's screen point (sx, sy) along (c, s) leaves the free play area (inset by pad),
 * pulled back toward the player until it clears the touch controls → EP.
 */
function edgePoint(sx, sy, c, s, pad, vw, vh) {
  const x0 = Math.max(0, LZ.sL) + pad, x1 = Math.min(vw, LZ.sR) - pad;
  const y0 = Math.max(0, LZ.bT) + pad, y1 = Math.max(y0, Math.min(vh, LZ.bB) - pad);
  const px = clamp(sx, x0, x1), py = clamp(sy, y0, y1);
  const tx = c > 1e-4 ? (x1 - px) / c : c < -1e-4 ? (x0 - px) / c : 1e9;
  const ty = s > 1e-4 ? (y1 - py) / s : s < -1e-4 ? (y0 - py) / s : 1e9;
  let t = Math.max(0, Math.min(tx, ty));
  for (let g = 0; g < 30 && t > 48; g++) {
    if (!ctlHit(px + c * t, py + s * t, pad)) break;
    t -= 6;
  }
  EP[0] = px + c * t; EP[1] = py + s * t;
}

/** Seen, living hostiles whose screen point is outside the free play area → chevron list (chX/chY/chA/chK). */
function collectChevrons(raid, cam, z, vw, vh, sx, sy) {
  chN = 0;
  const p = raid.player, acts = raid.actors;
  if (raid.state !== 'play' || p.dead || !acts) return;
  for (let i = 0; i < acts.length && chN < CH_N; i++) {
    const a = acts[i];
    if (!a || a === p || a.dead || !a.seenByPlayer) continue;
    const x = (a.x - cam.x) * z + vw / 2, y = (a.y - cam.y) * z + vh / 2;
    if (!offPlay(x, y, vw, vh)) continue;
    if (raid.hostile && !raid.hostile(p, a)) continue;
    const bs = a.brain ? a.brain.state : null;
    const k = bs === 'combat' ? 2 : (bs === 'suspicious' || bs === 'investigate' || bs === 'search' || a.alert > 0.12) ? 1 : 0;
    const ang = Math.atan2(y - sy, x - sx);
    edgePoint(sx, sy, Math.cos(ang), Math.sin(ang), 13, vw, vh);
    chX[chN] = EP[0]; chY[chN] = EP[1]; chA[chN] = ang; chK[chN] = k; chN++;
  }
}

function addPing(ang, cat, loud, wx, wy, seen, fac) {
  let slot = -1, oldest = -1, oldAge = -1;
  for (let i = 0; i < PING_N; i++) {
    const a = pAge[i];
    if (a < PING_LIFE) {
      if (pCat[i] === cat && pFac[i] === fac && a < 0.35 && Math.abs(angleDiff(pAng[i], ang)) < 0.2) {
        pAge[i] = 0; pAng[i] = ang; if (loud > pLoud[i]) pLoud[i] = loud;
        pX[i] = wx; pY[i] = wy; pSeen[i] = seen ? 1 : 0;
        return;
      }
      if (a > oldAge) { oldAge = a; oldest = i; }
    } else if (slot < 0) slot = i;
  }
  if (slot < 0) slot = oldest;
  pAng[slot] = ang; pCat[slot] = cat; pLoud[slot] = loud; pAge[slot] = 0;
  pX[slot] = wx; pY[slot] = wy; pSeen[slot] = seen ? 1 : 0; pFac[slot] = fac;
}

function scanNoises(raid) {
  const arr = raid.noises;
  const n = arr ? arr.length : 0;
  if (!n) return;
  let start = 0;
  if (lastNoise) {
    // noises are appended and expire oldest-first: everything after the last one seen is new;
    // if it already expired, every noise in the list is newer than it
    for (let i = n - 1; i >= 0; i--) if (arr[i] === lastNoise) { start = i + 1; break; }
  }
  const p = raid.player;
  for (let i = start; i < n; i++) considerNoise(raid, p, arr[i]);
  lastNoise = arr[n - 1];
}

function drawCues(raid, dt) {
  if (!ctx || !cvW) return;
  let any = false;
  for (let i = 0; i < PING_N; i++) { if (pAge[i] < PING_LIFE) { pAge[i] += dt; any = true; } }
  for (let i = 0; i < WEDGE_N; i++) { if (wAge[i] < WEDGE_LIFE) { wAge[i] += dt; any = true; } }
  for (let i = 0; i < HIT_N; i++) { if (hAge[i] < HIT_LIFE[hKind[i]]) { hAge[i] += dt; any = true; } }
  const cam = camOf(raid) || { x: 0, y: 0, zoom: 1, vw: cvW, vh: cvH };
  const z = cam.zoom || 1, vw = cam.vw || cvW, vh = cam.vh || cvH;
  const p = raid.player;
  const sx = (p.x - cam.x) * z + vw / 2, sy = (p.y - cam.y) * z + vh / 2;
  arN = 0;
  collectChevrons(raid, cam, z, vw, vh, sx, sy);
  collectDanger(raid, p, dt);
  if (nadeN > 0 !== alarm) { alarm = nadeN > 0; root.classList.toggle('alarm', alarm); }   // messages step back while a fuse burns
  if (chN || nadeN || hzKind || rdA) any = true;
  if (!any && !cvDirty) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, cv.width, cv.height);
  cvDirty = false;
  if (!any) return;
  cvDirty = true;
  ctx.setTransform(cvDpr, 0, 0, cvDpr, 0, 0);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // ---- sound ring
  const R = clamp(Math.min(vw, vh) * 0.18, 56, 86);
  let ringA = 0;
  for (let i = 0; i < PING_N; i++) {
    const age = pAge[i];
    if (age >= PING_LIFE) continue;
    const a = pLoud[i] * Math.min(1, age / 0.07) * Math.min(1, (PING_LIFE - age) / (PING_LIFE * 0.6));
    if (a > ringA) ringA = a;
  }
  if (ringA > 0.01) {
    ctx.globalAlpha = ringA * 0.3;
    ctx.strokeStyle = C_BONE;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(sx, sy, R, 0, TAU); ctx.stroke();
  }
  for (let i = 0; i < PING_N; i++) {
    const age = pAge[i];
    if (age >= PING_LIFE) continue;
    const a = pLoud[i] * Math.min(1, age / 0.07) * Math.min(1, (PING_LIFE - age) / (PING_LIFE * 0.6));
    if (a < 0.02) continue;
    const ang = pAng[i];
    const r = R + 8 * Math.max(0, 1 - age / 0.2);
    const cat = pCat[i];
    if (cat === 1) {
      // shot: thick red arc + outward chevron
      const c = Math.cos(ang), s = Math.sin(ang);
      ctx.globalAlpha = a * 0.6; ctx.strokeStyle = C_SHADE; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.arc(sx, sy, r, ang - 0.21, ang + 0.21); ctx.stroke();
      ctx.globalAlpha = a; ctx.strokeStyle = C_RED; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(sx, sy, r, ang - 0.21, ang + 0.21); ctx.stroke();
      const r1 = r + 6, r2 = r + 15, wv = 6;
      ctx.fillStyle = C_RED;
      ctx.beginPath();
      ctx.moveTo(sx + c * r2, sy + s * r2);
      ctx.lineTo(sx + c * r1 - s * wv, sy + s * r1 + c * wv);
      ctx.lineTo(sx + c * r1 + s * wv, sy + s * r1 - c * wv);
      ctx.closePath(); ctx.fill();
    } else if (cat === 0) {
      // footsteps / voices: three dots along the arc
      for (let k = -1; k <= 1; k++) {
        const aa = ang + k * 0.15;
        const x = sx + Math.cos(aa) * r, y = sy + Math.sin(aa) * r;
        ctx.globalAlpha = a * 0.6; ctx.fillStyle = C_SHADE;
        ctx.beginPath(); ctx.arc(x, y, 5.6, 0, TAU); ctx.fill();
        ctx.globalAlpha = a; ctx.fillStyle = C_BONE;
        ctx.beginPath(); ctx.arc(x, y, 3.8, 0, TAU); ctx.fill();
      }
    } else {
      // loot / doors / machinery: double thin arc
      ctx.globalAlpha = a * 0.55; ctx.strokeStyle = C_SHADE; ctx.lineWidth = 11;
      ctx.beginPath(); ctx.arc(sx, sy, r, ang - 0.18, ang + 0.18); ctx.stroke();
      ctx.globalAlpha = a; ctx.strokeStyle = C_OCHRE; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(sx, sy, r - 3, ang - 0.18, ang + 0.18); ctx.stroke();
      ctx.beginPath(); ctx.arc(sx, sy, r + 3, ang - 0.13, ang + 0.13); ctx.stroke();
    }
    if (pFac[i]) drawSign(ctx, pFac[i], sx + Math.cos(ang) * (r + SIGN_OUT), sy + Math.sin(ang) * (r + SIGN_OUT), Math.min(1, a * 1.4));
    // source off-screen / under a HUD band and not marked by a chevron: short arc at the edge of the play area
    if (!pSeen[i] && offPlay((pX[i] - cam.x) * z + vw / 2, (pY[i] - cam.y) * z + vh / 2, vw, vh)) {
      const c = Math.cos(ang), s = Math.sin(ang);
      edgePoint(sx, sy, c, s, 10, vw, vh);
      const er = Math.hypot(EP[0] - sx, EP[1] - sy), hs = 15 / er;
      if (er > R + 24) {   // (an edge that close to the ring adds nothing)
        arX[arN] = EP[0]; arY[arN++] = EP[1];
        ctx.globalAlpha = a * 0.55; ctx.strokeStyle = C_SHADE; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.arc(sx, sy, er, ang - hs, ang + hs); ctx.stroke();
        ctx.globalAlpha = a * 0.9; ctx.strokeStyle = cat === 1 ? C_RED : cat === 0 ? C_BONE : C_OCHRE; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(sx, sy, er, ang - hs, ang + hs); ctx.stroke();
      }
    }
  }

  // ---- edge chevrons toward seen hostiles off-screen / under the HUD bands (colour = alert state)
  for (let i = 0; i < chN; i++) {
    const c = Math.cos(chA[i]), s = Math.sin(chA[i]);
    const x = chX[i], y = chY[i];
    ctx.globalAlpha = 0.6; ctx.fillStyle = C_SHADE;
    chevPath(x, y, c, s, 13, 8, 12);
    ctx.fill();
    ctx.globalAlpha = chK[i] ? 1 : 0.85; ctx.fillStyle = chK[i] === 2 ? C_RED : chK[i] === 1 ? C_BONE : C_MIST;
    chevPath(x, y, c, s, 10, 6, 9);
    ctx.fill();
  }

  // ---- damage wedges at the screen edge toward the attacker
  const m = 12, mx = m + sideOf(cam.vw, cam.vh);   // an ultrawide window: at the edge of what is seen
  for (let i = 0; i < WEDGE_N; i++) {
    const age = wAge[i];
    if (age >= WEDGE_LIFE) continue;
    const k = age / WEDGE_LIFE;
    const a = (1 - k * k) * clamp(0.6 + wAmt[i] / 45, 0.6, 1);
    const ang = wAng[i];
    const c = Math.cos(ang), s = Math.sin(ang);
    const tx = c > 1e-4 ? (vw - mx - sx) / c : c < -1e-4 ? (mx - sx) / c : 1e9;
    const ty = s > 1e-4 ? (vh - m - sy) / s : s < -1e-4 ? (m - sy) / s : 1e9;
    let t = Math.max(40, Math.min(tx, ty));
    const L = 30 + Math.min(24, wAmt[i] * 0.6) + 6 * Math.max(0, 1 - age / 0.15);
    const W = L * 0.5;
    // pull the wedge in from the edge until it clears the touch controls
    for (let g = 0; g < 40 && t > 40 + L; g++) {
      if (!ctlHit(sx + c * t, sy + s * t, 8) && !ctlHit(sx + c * (t - L), sy + s * (t - L), W + 6)) break;
      t -= 6;
    }
    const b = t - L, nb = t - L * 0.62;
    wX[i] = sx + c * (t - L / 2); wY[i] = sy + s * (t - L / 2); wR[i] = L / 2 + 4;
    ctx.globalAlpha = a * 0.45; ctx.fillStyle = C_SHADE;
    wedgePath(sx, sy, c, s, t + 3, b - 3, nb, W + 4);
    ctx.fill();
    ctx.globalAlpha = a; ctx.fillStyle = C_RED;
    wedgePath(sx, sy, c, s, t, b, nb, W);
    ctx.fill();
    // faint arc behind the wedge
    ctx.globalAlpha = a * 0.35; ctx.strokeStyle = C_RED; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(sx, sy, Math.max(20, b - 6), ang - 0.32, ang + 0.32); ctx.stroke();
  }

  drawDanger(raid, p, sx, sy, R, vw, vh);

  // ---- hit markers
  for (let i = 0; i < HIT_N; i++) {
    const kind = hKind[i];
    const life = HIT_LIFE[kind];
    const age = hAge[i];
    if (age >= life) continue;
    const k = age / life;
    let x = vw / 2, y = vh / 2;
    if (hWorld[i]) { x = (hX[i] - cam.x) * z + vw / 2; y = (hY[i] - cam.y) * z + vh / 2; }
    const pop = Math.max(0, 1 - age / 0.08);
    let r1 = 5, r2 = 11, lw = 2.2, col = C_BONE;
    if (kind === 1) { r1 = 4; r2 = 8.5; lw = 2; col = C_MIST; }
    else if (kind === 2) { r1 = 7 + 3 * k; r2 = 17 + 4 * k; lw = 3; col = C_RED; }
    else if (kind === 3) { r1 = 6 + 2 * k; r2 = 15 + 2 * k; lw = 2.8; col = C_SODIUM; }
    r1 += pop * 2; r2 += pop * 3;
    const a = 1 - k * k;
    xPath(x, y, r1, r2);
    ctx.globalAlpha = a * 0.6; ctx.strokeStyle = C_SHADE; ctx.lineWidth = lw + 2.5; ctx.stroke();
    ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke();
    if (kind === 1) {
      ctx.beginPath(); ctx.arc(x, y, 3, 0, TAU);
      ctx.lineWidth = 1.6; ctx.stroke();
    } else if (kind === 2) {
      ctx.globalAlpha = a * 0.7; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, 12 + 16 * k, 0, TAU); ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}

/* ---- what must be left at once: a grenade close by, fire or gas underfoot; and a call for help on the radio */
const NADE_N = 3, NADE = { frag: '手榴弾', flash: '閃光弾', fire: '火炎', gas: '催涙ガス' };
const HAZ = { fire: { cls: 'fire', name: '火の中', col: '#ffa24a' }, gas: { cls: 'gas', name: '催涙ガスの中', col: '#d3dc72' } };
const nade = new Array(NADE_N);                  // the things themselves (raid.thrown), nearest fuse first come
let nadeN = 0, nadeTold = -1, alarm = false;
let hzKind = '', hzX = 0, hzY = 0;
let rdA = null, rdT = 0, rdDone = 0;            // who calls, since when; since when he is through
const CALL_TIME = 1.7, CALL_HEAR = 700, CALL_SHOWN = 1.8;
const TENTHS = Array.from({ length: 100 }, (_, i) => (i / 10).toFixed(1));
let cueFonts = null;

function collectDanger(raid, p, dt) {
  nadeN = 0; hzKind = '';
  if (rdA) {
    rdT += dt;
    if (rdA.dead && !rdDone) rdA = null;         // he fell before he was through: nobody comes
    else if (rdDone ? (rdDone += dt) > CALL_SHOWN : rdT > CALL_TIME + 1) rdA = null;
  }
  if (raid.state !== 'play' || p.dead || p.down) { rdA = null; return; }      // (nothing touches who lies on the ground)
  const th = raid.thrown || [];
  for (let i = 0; i < th.length && nadeN < NADE_N; i++) {
    const g = th[i];
    if (!NADE[g.kind] || g.by?.remote) continue;     // what a mate throws does nothing to him, nor does his fire (throw.js touches)
    const mine = g.by === p, reach = (g.d.rad || 4) * TILE * (mine ? 1 : 1.35) + (mine ? 0 : 24);
    const dx = g.tx - p.x, dy = g.ty - p.y, d2 = dx * dx + dy * dy;
    if (d2 > reach * reach || (mine && !g.landed)) continue;
    // he has to see it, or to hear it fall beside him
    if (d2 > 150 * 150 && !raid.map.raySight(p.x, p.y, g.x, g.y)) continue;
    nade[nadeN++] = g;
    if (!mine && !(g.id <= nadeTold)) { nadeTold = g.id; try { Input.haptic('hurt'); } catch (e) { /* ignore */ } }
  }
  const cl = raid.clouds || [];
  let deep = 0;
  for (let i = 0; i < cl.length; i++) {
    const c = cl[i];
    if (!(c.dps > 0) || !HAZ[c.kind] || c.by?.remote || (c.kind === 'gas' && p.feels('fog') >= 90)) continue;
    const dx = c.x - p.x, dy = c.y - p.y, in2 = c.r * c.r - dx * dx - dy * dy;
    if (in2 > deep) { deep = in2; hzKind = c.kind; hzX = c.x; hzY = c.y; }
  }
}

/**
 * Text on the cue canvas, readable on every ground. An outlined text costs more than all the rest of the HUD on a slow phone,
 * so each one is drawn once and then copied; numbers (cueNum) are put together from their digits.
 */
const cueArt = new Map();
let cueArtDpr = 0;
function cuePic(text, font, col) {
  const dpr = Math.max(1, cvDpr);
  if (dpr !== cueArtDpr || cueArt.size > 60) { cueArt.clear(); cueArtDpr = dpr; }
  const key = col + text;   // one font for each kind of text
  let a = cueArt.get(key);
  if (a) return a;
  ctx.font = font;
  const px = parseInt(font.slice(4), 10), adv = ctx.measureText(text).width, w = Math.ceil(adv) + 6, h = Math.ceil(px * 1.5) + 4;
  const c = document.createElement('canvas'); c.width = w * dpr; c.height = h * dpr;
  const g = c.getContext('2d');
  g.scale(dpr, dpr); g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 4; g.lineJoin = 'round';
  g.strokeStyle = 'rgba(4,7,6,0.85)'; g.strokeText(text, w / 2, h / 2);
  g.fillStyle = col; g.fillText(text, w / 2, h / 2);
  cueArt.set(key, a = { c, w, h, adv });
  return a;
}
function cueText(text, x, y, font, col) {
  const a = cuePic(text, font, col);
  ctx.drawImage(a.c, x - a.w / 2, y - a.h / 2, a.w, a.h);
}

function cueNum(text, x, y, font, col) {
  let w = 0;
  for (let i = 0; i < text.length; i++) w += cuePic(text[i], font, col).adv;
  for (let i = 0, at = x - w / 2; i < text.length; i++) { const a = cuePic(text[i], font, col); ctx.drawImage(a.c, at + a.adv / 2 - a.w / 2, y - a.h / 2, a.w, a.h); at += a.adv; }
}

/** The marks of this frame that are placed already: x, y, radius each. */
const spots = new Float32Array(3 * (NADE_N + 4));
let spotN = 0;
function spotTaken(x, y, r, hw = 0, hh = 0) {
  if (ctlHit(x, y, r, hw, hh)) return true;
  for (let i = 0; i < spotN; i += 3) {
    const dx = Math.max(0, Math.abs(x - spots[i]) - hw), dy = Math.max(0, Math.abs(y - spots[i + 1]) - hh), q = r + spots[i + 2];
    if (dx * dx + dy * dy < q * q) return true;
  }
  return false;
}
function spotAdd(x, y, r) { spots[spotN++] = x; spots[spotN++] = y; spots[spotN++] = r; }
/**
 * A place for a mark of radius r (its words lie `low` px off its middle) at t px from the player: in its direction, else as little
 * beside it as neither a button nor an earlier mark is in the way → EP. An arrow on the mark still points the true way.
 */
function placeMark(sx, sy, ang, t, r, low, vw, vh) {
  const x0 = Math.max(0, LZ.sL) + r, x1 = Math.min(vw, LZ.sR) - r, y0 = Math.max(0, LZ.bT) + r, y1 = Math.max(y0, Math.min(vh, LZ.bB) - r);
  for (let k = 0; k < 50; k++) {   // nothing free up to a right angle on both sides: the same again, further off
    const a = ang + (k & 1 ? 0.13 : -0.13) * ((k % 25 + 1) >> 1), d = k < 25 ? t : t * 1.45, x = sx + Math.cos(a) * d, y = sy + Math.sin(a) * d;
    if (x < x0 || x > x1 || y + low < y0 || y + low > y1 || spotTaken(x, y + low, r)) continue;
    EP[0] = x; EP[1] = y; spotAdd(x, y + low, r);
    return;
  }
  edgePoint(sx, sy, Math.cos(ang), Math.sin(ang), r, vw, vh);
  spotAdd(EP[0], EP[1] + low, r);
}

function drawDanger(raid, p, sx, sy, R, vw, vh) {
  if (!nadeN && !hzKind && !rdA) return;
  if (!cueFonts) { const s = getComputedStyle(root), n = s.getPropertyValue('--f-num'), j = s.getPropertyValue('--f-jp'); cueFonts = { big: '800 25px ' + n, word: '700 14px ' + j, small: '700 12px ' + j }; }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let hy = 0;
  if (hzKind) {   // fire, gas: the shortest way out
    let dx = p.x - hzX, dy = p.y - hzY;
    const l = Math.hypot(dx, dy);
    if (l < 1) { dx = 1; dy = 0; } else { dx /= l; dy /= l; }
    hy = dy;
    const step = 4 * Math.sin(raid.t * 9);
    ctx.lineWidth = 4; ctx.lineJoin = 'round';
    for (let k = 0; k < 2; k++) {
      const q = 34 + k * 14 + step;
      chevPath(sx + dx * q, sy + dy * q, dx, dy, 9, 6, 10);
      ctx.globalAlpha = 0.85; ctx.strokeStyle = C_SHADE; ctx.stroke(); ctx.fillStyle = HAZ[hzKind].col; ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  spotN = 0;   // the most urgent first: what comes later makes room
  // grenades: seconds first, then what it is; the ring runs out with the fuse, the arrow points at it
  for (let i = 0; i < nadeN; i++) {
    const g = nade[i], whole = Math.max(g.d.fuse || 0.1, g.fly), left = Math.max(0, whole - g.t);
    const ang = Math.atan2(g.y - p.y, g.x - p.x), c = Math.cos(ang), s = Math.sin(ang), up = s > 0.35 ? -1 : 1;
    placeMark(sx, sy, ang, R + 20, 34, up * 10, vw, vh);
    const x = EP[0], y = EP[1], r = 22;
    const beat = 0.5 + 0.5 * Math.sin(raid.t * (left < 1 ? 26 : 14));
    ctx.globalAlpha = 1;
    ctx.fillStyle = beat > 0.5 ? 'rgba(150,22,12,0.94)' : 'rgba(74,10,6,0.94)';
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(4,7,6,0.7)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#ffe2dc'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * left / whole); ctx.stroke();
    chevPath(x + c * (r + 9), y + s * (r + 9), c, s, 10, 5, 11);
    ctx.strokeStyle = C_SHADE; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = C_RED; ctx.fill();
    cueNum(TENTHS[Math.min(99, Math.round(left * 10))], x, y + 1, cueFonts.big, '#fff');
    cueText(NADE[g.kind], x, y + up * (r + 13), cueFonts.word, '#ffc9c0');
  }
  if (hzKind) {   // the words on the side the arrows do not need, further off where a mark or a button is in the way
    const h = HAZ[hzKind];
    const txt = h.name + '。離れろ', hw = cuePic(txt, cueFonts.word, h.col).adv / 2, side = hy > 0.3 ? -1 : 1;
    let y = sy + side * 42;
    for (let k = 0; k < 8; k++) {
      const q = sy + (k & 1 ? -side : side) * (42 + (k >> 1) * 24);
      if (q > LZ.bT + 10 && q < LZ.bB - 10 && !spotTaken(sx, q, 4, hw, 8)) { y = q; break; }
    }
    cueText(txt, sx, y, cueFonts.word, h.col);
    for (let k = -1; k <= 1; k++) spotAdd(sx + k * hw * 0.7, y, 14);
  }
  // a call on the radio: waves in the direction of the caller, closing in as long as he can still be stopped
  if (rdA) {
    const done = rdDone > 0;
    placeMark(sx, sy, Math.atan2(rdA.y - p.y, rdA.x - p.x), R + 34, 23, 9, vw, vh);
    const x = EP[0], y = EP[1];
    ctx.globalAlpha = done ? Math.min(1, (CALL_SHOWN - rdDone) * 2) : 1;
    ctx.fillStyle = 'rgba(20,16,8,0.82)'; ctx.beginPath(); ctx.arc(x, y, 14, 0, TAU); ctx.fill();
    ctx.strokeStyle = done ? C_RED : C_OCHRE; ctx.lineWidth = 2.4;
    if (!done) { ctx.beginPath(); ctx.arc(x, y, 14, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, rdT / CALL_TIME)); ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(x, y, 14, 0, TAU); ctx.stroke(); }
    ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y + 7); ctx.lineTo(x, y - 2); ctx.stroke();
    for (let k = 0; k < 2; k++) {
      const r = 4.5 + k * 3.6;
      ctx.globalAlpha *= 0.9;
      ctx.beginPath(); ctx.arc(x, y - 2, r, -Math.PI * 0.32, Math.PI * 0.22); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y - 2, r, Math.PI * 0.78, Math.PI * 1.32); ctx.stroke();
    }
    cueText(done ? '応援が来る' : '無線', x, y + 24, cueFonts.small, done ? '#ff9f92' : '#ffdfa3');
    ctx.globalAlpha = 1;
  }
}

/** Is the screen point (or a box of half size hw × hh around it) within `m` px of the prompt, the card of whoever lies there, a visible touch button or an idle stick ring? */
function ctlHit(x, y, m, hw = 0, hh = 0) {
  if (promptOn && x + hw > PR.x0 - m && x - hw < PR.x1 + m && y + hh > PR.y0 - m && y - hh < PR.y1 + m) return true;
  if (downs && Down.hit(x, y, m, hw, hh)) return true;
  if (!touchCls) return false;
  let L = null;
  try { L = Input.getLayout(); } catch (e) { return false; }
  if (!L) return false;
  const Bs = L.buttons;
  for (const k in Bs) {
    const b = Bs[k];
    if (!b.visible) continue;
    const dx = Math.max(0, Math.abs(x - b.x) - hw), dy = Math.max(0, Math.abs(y - b.y) - hh), rr = b.r + m;
    if (dx * dx + dy * dy < rr * rr) return true;
  }
  const H = L.hints;
  if (H) for (const k in H) {
    const b = H[k];
    const dx = Math.max(0, Math.abs(x - b.x) - hw), dy = Math.max(0, Math.abs(y - b.y) - hh), rr = b.r + m;
    if (b.r > 0 && dx * dx + dy * dy < rr * rr) return true;
  }
  return false;
}

const D45 = Math.SQRT1_2;
function xPath(x, y, r1, r2) {
  ctx.beginPath();
  ctx.moveTo(x + D45 * r1, y + D45 * r1); ctx.lineTo(x + D45 * r2, y + D45 * r2);
  ctx.moveTo(x - D45 * r1, y + D45 * r1); ctx.lineTo(x - D45 * r2, y + D45 * r2);
  ctx.moveTo(x + D45 * r1, y - D45 * r1); ctx.lineTo(x + D45 * r2, y - D45 * r2);
  ctx.moveTo(x - D45 * r1, y - D45 * r1); ctx.lineTo(x - D45 * r2, y - D45 * r2);
}

/** Arrow head at (x, y) pointing along (c, s): tip ahead, two wings `back` behind, `hw` to each side. */
function chevPath(x, y, c, s, tip, back, hw) {
  ctx.beginPath();
  ctx.moveTo(x + c * tip, y + s * tip);
  ctx.lineTo(x - c * back - s * hw, y - s * back + c * hw);
  ctx.lineTo(x - c * back * 0.25, y - s * back * 0.25);
  ctx.lineTo(x - c * back + s * hw, y - s * back - c * hw);
  ctx.closePath();
}

function wedgePath(sx, sy, c, s, tip, base, notch, W) {
  ctx.beginPath();
  ctx.moveTo(sx + c * tip, sy + s * tip);
  ctx.lineTo(sx + c * base - s * W, sy + s * base + c * W);
  ctx.lineTo(sx + c * notch, sy + s * notch);
  ctx.lineTo(sx + c * base + s * W, sy + s * base - c * W);
  ctx.closePath();
}

/** Would the flare marker at (x, y) touch a control, an enemy chevron, the toast column, the prompt or the centre message? */
function flareHit(x, y) {
  if (ctlHit(x, y, 6, FL_W, FL_H)) return true;
  for (let i = 0; i < chN; i++) if (Math.abs(x - chX[i]) < FL_W + 14 && Math.abs(y - chY[i]) < FL_H + 14) return true;
  const mid = Math.abs(x - LZ.prW / 2), top = y - FL_H - 4;
  for (let i = 0; i < colN; i++) if (mid < Math.max(-colL[i], colR[i]) + FL_W + 4 && top < LZ.colTopCur + colB[i]) return true;
  return msgOn && mid < 130 && Math.abs(y - LZ.exY) < 40;
}

/**
 * Place for the flare marker → EP: where the way to the crate leaves the picture, pulled in until it covers nothing.
 * If that would be on top of the player, the nearest direction beside it. False: no room at the moment.
 */
function flarePlace(sx, sy, ang, x0, y0, x1, y1) {
  x0 += FL_W + 6; x1 -= FL_W + 6; y0 += FL_H + 6; y1 -= FL_H + 6;
  const px = clamp(sx, x0, x1), py = clamp(sy, y0, y1);
  for (let k = 0; k < 13; k++) {
    const side = k & 1 ? flSide : -flSide, a = ang + side * ((k + 1) >> 1) * 0.2, c = Math.cos(a), s = Math.sin(a);
    let t = Math.min(c > 1e-4 ? (x1 - px) / c : c < -1e-4 ? (x0 - px) / c : 1e9, s > 1e-4 ? (y1 - py) / s : s < -1e-4 ? (y0 - py) / s : 1e9);
    for (; t >= 0; t -= 6) {
      const x = px + c * t, y = py + s * t;
      if (Math.hypot(Math.max(0, Math.abs(x - sx) - FL_W), Math.max(0, Math.abs(y - sy) - FL_H)) < 30) break;
      if (flareHit(x, y)) continue;
      if (k) flSide = side;   // stay on that side next time
      EP[0] = Math.round(x); EP[1] = Math.round(y);
      return true;
    }
  }
  return false;
}

/** With others in the raid: clock and way out. */
const onClock = (x, y, hw, hh) => y - hh < LZ.tcB && Math.abs(x - LZ.tcX) < hw + LZ.tcW / 2;
/** The countdown, or what I work at (a lock, somebody on the ground), and the words beside it. */
const ringHit = (x, y, hw, hh, m = 6, to = RING_WORDS) => (exOn || lkOn) && x + hw > LZ.exX - LZ.exR - m && x - hw < LZ.exX + to && Math.abs(y - LZ.exY) < hh + LZ.exR + m;

/**
 * Would a pin of the others (half size hw × hh) at (x, y) cover a control, words, a countdown, the flare, the cross of the mouse, or anything that tells of
 * danger: a mark round the runner, an enemy's arrow or a noise at the edge, a wedge? The mates are the first to make room.
 */
function pinHit(x, y, hw, hh) {
  if ((nadeN || hzKind || rdA ? spotTaken(x, y, 2, hw, hh) : ctlHit(x, y, 2, hw, hh)) || introHit(x, y, hw + 4, hh + 4)) return true;
  if (y + hh > LZ.tileT && x + hw > LZ.tileL && x - hw < LZ.tileR) return true;      // the tiles of the controller
  for (let i = 0; i < chN; i++) if (Math.abs(x - chX[i]) < hw + 15 && Math.abs(y - chY[i]) < hh + 15) return true;
  for (let i = 0; i < arN; i++) if (Math.abs(x - arX[i]) < hw + 17 && Math.abs(y - arY[i]) < hh + 17) return true;
  for (let i = 0; i < WEDGE_N; i++) {
    if (wAge[i] < WEDGE_LIFE && Math.hypot(Math.max(0, Math.abs(x - wX[i]) - hw), Math.max(0, Math.abs(y - wY[i]) - hh)) < wR[i] + 2) return true;
  }
  if (flOn && Math.abs(x - flX) < hw + FL_W + 4 && Math.abs(y - flY) < hh + FL_H + 4) return true;
  if (colHit(x, y, hw, hh) || ringHit(x, y, hw, hh)) return true;
  if (msgOn && Math.abs(x - LZ.prW / 2) < hw + 130 && Math.abs(y - LZ.exY) < hh + 28) return true;
  const mouse = Input.state.mouse;
  return !!(mouse && mouse.active && Math.abs(x - lay(mouse.x)) < hw + 30 && Math.abs(y - lay(mouse.y)) < hh + 30);
}

/** Edge marker toward the burning supply flare. It steps aside for damage wedges and is gone once the crate is reached. */
function updateFlare(raid, p) {
  const d = raid.supplyDrop, cam = camOf(raid);
  let on = !!(d && d.active && !d.reached && raid.state === 'play' && !p.dead && !p.down && !exOn && cam && cam.zoom > 0);
  if (on) {
    const z = cam.zoom, vw = cam.vw, vh = cam.vh;
    const x0 = Math.max(0, LZ.sL), x1 = Math.min(vw, LZ.sR), y0 = LZ.bT, y1 = Math.min(vh, LZ.wpT);
    const x = (d.x - cam.x) * z + vw / 2, y = (d.y - cam.y) * z + vh / 2;
    // it goes once the crate is well inside the picture: a swaying camera must not make it blink
    const m = flOn ? 28 : 0;
    on = x < x0 + m || x > x1 - m || y < y0 + m || y > y1 - m;
    if (on) {
      const sx = (p.x - cam.x) * z + vw / 2, sy = (p.y - cam.y) * z + vh / 2;
      on = flarePlace(sx, sy, Math.atan2(y - sy, x - sx), x0, y0, x1, y1);
      const mx = EP[0], my = EP[1];
      for (let i = 0; i < WEDGE_N && on; i++) {
        if (wAge[i] < WEDGE_LIFE && Math.hypot(Math.max(0, Math.abs(mx - wX[i]) - FL_W), Math.max(0, Math.abs(my - wY[i]) - FL_H)) < wR[i] + 2) on = false;
      }
      if (on) {
        if (mx !== flX || my !== flY) { flX = mx; flY = my; E.flare.style.transform = 'translate(' + mx + 'px,' + my + 'px)'; }
        const ri = (Math.round(Math.atan2(y - my, x - mx) * 90 / Math.PI) + 180) % 180;
        if (ri !== flRot) { flRot = ri; E.flArr.style.transform = ROT[ri]; }
        const n = Math.max(1, Math.round(Math.hypot(d.x - p.x, d.y - p.y) / TILE));
        if (n !== flDist) { flDist = n; setText(E.flDist, num(n) + 'm'); }
      }
    }
  }
  if (on !== flOn) { flOn = on; E.flare.classList.toggle('on', on); E.flare.classList.toggle('new', on && d.t < 3); }
}

function clearCues() {
  pAge.fill(99); wAge.fill(99); hAge.fill(99); chN = 0;
  nade.fill(null); nadeN = 0; nadeTold = -1; hzKind = ''; rdA = null; rareId = null;
  hurt = 0; lastNoise = null; evPend = false;
  if (ctx && cv) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); }
  cvDirty = false;
}

/* ------------------------------------------------------------------------------------------------
 * Map overlay
 * ---------------------------------------------------------------------------------------------- */
/**
 * The ground of the chart as a picture: every tile one px, and that grown to MAP_GRAIN px a tile, which is all it needs (composeMap draws it smooth where it is
 * smaller than that, and as plain squares where it is larger). A map of 224 × 168 tiles so takes 2.4 MB and a few ms; with a rectangle for every tile it was ten times that.
 */
function buildMapImage(raid) {
  const m = raid.map, one = document.createElement('canvas');
  one.width = m.w; one.height = m.h;
  const o = one.getContext('2d'), im = o.createImageData(m.w, m.h), px = im.data;
  for (let ty = 0, i = 0; ty < m.h; ty++) {
    for (let tx = 0; tx < m.w; tx++, i += 4) {
      const ch = m.charAt(tx, ty);
      let col = TILE_RGB[ch];
      if (!col) {
        if (m.isWater && m.isWater(tx, ty)) col = TILE_RGB['~'];
        else if (m.blocksMove(tx, ty) && !m.isIndoor(tx, ty) && ch !== 'B' && ch !== 'P' && 'KWMFXSL'.indexOf(ch) < 0) col = TILE_RGB['#'];
        else col = TILE_RGB[m.floorChar(tx, ty)] || (m.isIndoor(tx, ty) ? TILE_RGB._ : TILE_RGB['.']);
      }
      px[i] = col[0]; px[i + 1] = col[1]; px[i + 2] = col[2]; px[i + 3] = 255;
    }
  }
  o.putImageData(im, 0, 0);
  if (!mapImg) mapImg = document.createElement('canvas');
  mapImg.width = m.w * MAP_GRAIN; mapImg.height = m.h * MAP_GRAIN;
  const c = mapImg.getContext('2d');
  c.imageSmoothingEnabled = false;
  c.drawImage(one, 0, 0, mapImg.width, mapImg.height);
  mapImgRaid = raid; mapImgVer = m.version;
}

/** What the names on the chart must not cover, in its CSS px: [x0, y0, x1, y1, soft] (chartnames.js). */
const mapBox = [];
let mapNames = 0;                                // names of areas that found a place
const keepClear = (x, y, hw, hh, soft = 0) => mapBox.push([x - hw, y - hh, x + hw, y + hh, soft]);
const C_KEY = '#9fd4e4', C_RUMOR = '#e6a9c2';

/* What the player knows about this place: where his keys fit, the rumour, his jobs. Rebuilt a few times a second while the map is open. */
const know = { keys: [], survey: [], other: 0, master: false, rumor: null, jobs: [], sw: new Set(), ex: new Set(), areas: new Set(), sig: '' };
const RAID_GOALS = ['kill', 'unlock', 'switch', 'extract', 'extract_via', 'loot_value', 'handover', 'visit', 'wanted'];
const JOBS_SHOWN = 8;
function learn(raid) {
  const p = raid.player, prof = raid.profile || G.profile, id = raid.map.id, seen = new Set();
  know.keys.length = know.jobs.length = 0; know.other = 0; know.master = false; know.rumor = null; know.sw.clear(); know.ex.clear();
  const add = (it, name, box, x, y) => know.keys.push({ n: know.keys.length + 1, name, box, x, y, dist: Math.hypot(x - p.x, y - p.y) });
  const carried = allItems(raid.playerGrids());
  for (const it of carried) {
    const d = def(it);
    if (raid.stations || d.type !== 'key' || d.entry || seen.has(d.id)) continue;
    seen.add(d.id);
    if (d.lock === 'any') { know.master = true; continue; }
    if (d.vault) {
      const v = VAULT_BY_ID[d.vault], dr = raid.map.doors.find(dr => dr.vault === v);
      if (!dr) know.other++;
      else if (!dr.open) add(it, d.short, v.mark + 'の保管庫', (v.cx + .5) * TILE, (v.cy + .5) * TILE);
      continue;
    }
    if (!d.lock) {   // the common card fits only the land vault
      for (const dr of raid.map.doors || []) if (!dr.vault && !dr.open && opens(it, 'vault')) add(it, d.short || d.name, '保管庫の扉', (dr.tx + 0.5) * TILE, (dr.ty + 0.5) * TILE);
      continue;
    }
    const at = LOCK_BY_ID[d.lock];
    if (!at || at.map !== id) { know.other++; continue; }
    const c = raid.containers.find((q) => q.lock && q.lock.id === d.lock);
    if (c && isLocked(c)) add(it, d.short || d.name, at.box, c.x, c.y);
  }
  const ru = prof && prof.rumor, at = ru && ru.map === id && LOCK_BY_ID[ru.lock];
  if (at) {   // an area, not a point: the box is his to find
    const c = raid.containers.find((q) => q.lock && q.lock.id === ru.lock);
    if (c && isLocked(c)) know.rumor = { name: def(ru.id).name, zone: at.zone, box: at.box };
  }
  if (prof && prof.tasks) {
    const first = followed(prof)?.id;
    for (const t of openWork(prof)) {
      const card = raid.errands?.things.find((q) => q.id === t.id && q.item === PASS);
      if (card) { know.jobs.push({ here: true, lead: t.id === first, text: def(PASS).name + 'を持ち帰る', now: countItem(raid.playerGrids(), PASS) ? 1 : 0, of: 1, note: errandNote(raid, t.id), off: false }); continue; }
      const st = taskState(prof, t.id), g = t.goal, any = g.map === 'any' || (g.type === 'handover' && !g.map);   // goods are found on every shore
      if (!RAID_GOALS.includes(g.type) || (!any && (g.map || 'port') !== id)) continue;
      if (raid.stations && g.type === 'unlock') continue;   // no locked boxes here
      let now = st.progress || 0;
      const of = g.n || 1, s = raid.stats;
      if (g.type === 'kill') now += killsFor(g, s.kills, s.log, s.assists);
      else if (g.type === 'unlock') now += s.unlocked || 0;
      else if (g.type === 'switch') { if (s.switches.includes(g.switch)) now++; else know.sw.add(g.switch); }
      else if (g.type === 'handover') now += handoverHave(prof, t);
      else if (g.type === 'loot_value') now = raid.foundLoot().value;   // what he carries now: it counts when he gets out with it
      else if (g.type === 'extract_via') know.ex.add(g.extract);
      else if (g.type === 'wanted' && raid.errands?.marks.some((m) => m.id === t.id && m.a.dead)) now++;
      const done = now >= of, note = errandNote(raid, t.id);
      if (any && done && g.type === 'handover') continue;           // he has them: nothing to look for
      know.jobs.push({ here: !any, lead: t.id === first, text: goalText(g), now: Math.min(of, now), of, note, off: !!raid.errands?.away.includes(t.id) });
    }
    know.jobs.sort((a, b) => b.lead - a.lead || a.off - b.off || b.here - a.here || (a.now >= a.of) - (b.now >= b.of));
    know.areas = errandZones(raid);
  }
  know.survey = surveyMarks(raid, carried, know.keys);
  know.sig = know.survey.map((q) => q.n + q.x + '/' + q.y).join() + '|' + know.keys.map((k) => k.name + k.box).join() + '|' + (know.rumor ? know.rumor.zone : '') + '|' + [...know.sw, ...know.ex, ...know.areas].join();
}

/** Mark with a number: the box a key fits. The same number stands in the list. */
function keyMark(c, k, x, y) {
  c.beginPath(); c.arc(x, y, 8, 0, TAU);
  c.fillStyle = '#0c1a1f'; c.fill(); c.lineWidth = 1.8; c.strokeStyle = C_KEY; c.stroke();
  c.font = '800 13px "Big Shoulders Display", sans-serif'; c.textAlign = 'center'; c.fillStyle = C_KEY; c.fillText(k.n, x, y + 0.5);
}

const ST_COL = { open: '#8cc49a', pending: '#d8c07a', paid: '#d8c07a', locked: '#9fb3ab', unknown: '#9fb3ab', closed: '#6f827b' };

/* The names on the chart: what stands there (chartWords) and where (chartnames.js), kept as long as nothing in it has changed. So they stay where they are while
   the chart is moved, while a ride counts its seconds and while he walks: from = where he was when it was opened or zoomed. */
let chart = null;                                // { raid, s, key, from, bare, names, at, lost: areas without a name }
const chartWide = new Map();                     // width of a text in its font, while the chart is open
const chartFont = (n) => (n.plate || n.bold ? 700 : 500) + ' ' + n.px + 'px "Zen Kaku Gothic New", "Hiragino Sans", sans-serif';

/**
 * What is written on the chart, the more important first: the ways out, the panels, the crate, the areas (his own, the one of the rumour, the dangerous, the near ones).
 * bare: the names alone. On a small chart there is no room for more; the colour and the list beside it say the rest.
 */
function chartWords(raid, c, s, cw, ch, bare) {
  const k = s / TILE, bw = mapView.bw, most = clamp(Math.round(Math.min(s * 2.2, bw / 40)), 15, 20);   // larger on a map that is larger than any phone
  const zf = clamp(Math.round(s * 3.1), 10, most), ef = clamp(Math.round(s * 3.3), 11, most), list = [], sws = raid.switches || [], { zone, x: fx, y: fy } = chart.from;
  const add = (kind, text, px, color, more) => {
    const n = { kind, text, px, color, ...more }, font = chartFont(n), as = font + text.replace(/\d/g, '0');   // seconds go by: the plate stays as wide
    if (!chartWide.has(as)) { c.font = font; chartWide.set(as, c.measureText(as.slice(font.length)).width); }
    n.w = chartWide.get(as) + (n.plate ? 8 : 2); n.h = px * (n.plate ? 1.4 : 1.2);
    n.from = n.mark ? [(n.mark[0] + n.mark[2]) / 2, (n.mark[1] + n.mark[3]) / 2] : [n.rect[0] + n.rect[2] / 2, n.rect[1] + n.rect[3] / 2];
    n.at = () => (n.mark ? besideMark(n.mark, n.w, n.h) : inArea(n.rect, n.w, n.h));
    list.push(n);
  };
  for (const e of exInfo || []) {
    const ex = e.ex, x = (ex.x + ex.w / 2) * k, y = (ex.y + ex.h / 2) * k, hw = Math.max(5, ex.w * k) / 2 + ef * 0.1, hh = Math.max(5, ex.h * k) / 2 + ef * 0.1;
    add('exit', (know.ex.has(ex.id) ? '依頼・' : '') + e.name + (bare || e.status === 'open' ? '' : '　' + e.label), ef, ST_COL[e.status] || C_MIST, { plate: true, must: true, id: ex.id, strike: bare && e.status === 'closed', mark: [x - hw, y - hh, x + hw, y + hh] });
  }
  if (raid.stations) stationNames(raid, s, ef, add);
  // one panel: the legend has its name. Of several each says its own, until it has been started
  for (const sw of sws) {
    const job = know.sw.has(sw.id), x = sw.x * k, y = sw.y * k, r = Math.max(4, s * 1.4) + 1;
    if (sw.on || (sws.length < 2 && !job)) continue;
    add('panel', sws.length < 2 ? '依頼' : (job ? '依頼・' : '') + sw.name, sws.length < 2 ? ef : zf, C_OCHRE, { plate: sws.length < 2, bold: true, must: true, id: sw.id, mark: [x - r, y - r, x + r, y + r] });
  }
  const sd = raid.supplyDrop;
  if (sd) {
    const st = supplyState(sd), r = Math.max(5, s * 1.7) + 4;
    add('crate', sd.container.name + (st === 'empty' ? '（空）' : ''), clamp(Math.round(s * 3), 10, 13), st === 'burning' ? '#ffb3a8' : C_MIST, { plate: true, must: true, mark: [sd.x * k - r, sd.y * k - r, sd.x * k + r, sd.y * k + r] });
  }
  const areas = [];
  for (const z of raid.map.zones || []) {
    if (!z.rect || !z.name) continue;
    const [x, y, w, h] = z.rect, told = !!know.rumor && z.name === know.rumor.zone, job = know.areas.has(z.id);
    // On a phone the whole atoll fits into less than one pixel per metre. Show the signs at the four heads
    // and the current district, then the other buildings as soon as the chart is enlarged.
    if (raid.stations && s < 1.25 && z !== zone && !told && !job && !raid.stations.some(q => q.id === z.id)) continue;
    areas.push({ z, told, job, rank: z === zone ? 9 : told || job ? 8 : z.tier || 1, off: Math.hypot((x + w / 2) * s - fx, (y + h / 2) * s - fy) });
  }
  areas.sort((a, b) => b.rank - a.rank || a.off - b.off);
  for (const { z, told, job, rank } of areas) add('area', (bare ? '' : told ? '噂・' : job ? '依頼・' : '') + z.name, zf, told ? C_RUMOR : job ? C_OCHRE : 'rgba(200,214,208,0.78)', { rect: z.rect.map((v) => v * s), id: z.name, soft: true, must: rank > 2, worth: 1 + rank / 5 });
  return list;
}

/** Gives every name on the chart its place; mapBox holds the marks. */
function nameChart(raid, c, s, cw, ch) {
  const p = raid.player, k = s / TILE, here = raid.map.zoneAt(Math.floor(p.x / TILE), Math.floor(p.y / TILE));
  if (!chart || chart.raid !== raid || chart.s !== s || (here && chart.lost.includes(here.name)) || (raid.stations && s < 1.25 && here !== chart.from.zone)) chart = { raid, s, key: '', from: { x: p.x * k, y: p.y * k, zone: here }, bare: false, names: [], at: [], lost: [] };
  keepClear(chart.from.x, chart.from.y, 10, 10, 1);              // his arrow: it will move on
  const words = (bare) => chartWords(raid, c, s, cw, ch, bare), full = words(false);
  const key = [cw, ch, mapBox.map((b) => b.map(Math.round)), full.map((n) => n.text.replace(/\d/g, '0'))].join('|');
  if (key === chart.key) { chart.names = chart.bare ? words(true) : full; return chart; }
  // everything the ways out have to say, if nobody pays for it with his name
  let names = full, got = layNames(cw, ch, mapBox, full);
  const less = got.loss ? words(true) : null, alt = less && layNames(cw, ch, mapBox, less);
  if (less && alt.loss < got.loss) { names = less; got = alt; }
  return Object.assign(chart, { key, bare: names === less, names, at: got.at, lost: names.filter((n, i) => !got.at[i]).map((n) => n.id) });
}

/** Writes them: on a dark plate or with a dark edge, and with a line to the mark where one had to step aside. */
function drawNames(c, { names, at }) {
  c.textAlign = 'center';
  names.forEach((n, i) => {
    if (!at[i] || !(n.mark || at[i][2] < 0)) return;
    const [x, y, k] = at[i], [x0, y0, x1, y1] = n.mark || [n.rect[0] + 6, n.rect[1] + 6, n.rect[0] + n.rect[2] - 6, n.rect[1] + n.rect[3] - 6];
    const px = clamp(x, x0, x1), py = clamp(y, y0, y1), qx = clamp(px, x - n.w / 2, x + n.w / 2), qy = clamp(py, y - n.h / 2, y + n.h / 2);
    if (k >= 0 && Math.hypot(qx - px, qy - py) < 7) return;
    c.beginPath(); c.moveTo(px, py); c.lineTo(qx, qy);
    c.lineWidth = 3; c.strokeStyle = 'rgba(5,8,7,0.7)'; c.stroke(); c.lineWidth = 1.2; c.strokeStyle = n.color; c.stroke();
  });
  names.forEach((n, i) => {
    if (!at[i]) return;
    const [x, y] = at[i];
    c.font = chartFont(n);
    if (n.plate) { c.fillStyle = 'rgba(5,8,7,0.8)'; c.fillRect(x - n.w / 2, y - n.h / 2, n.w, n.h); } else { c.lineWidth = 3; c.strokeStyle = 'rgba(5,8,7,0.8)'; c.strokeText(n.text, x, y); }
    c.fillStyle = n.color; c.fillText(n.text, x, n.plate ? y + 0.5 : y);
    if (n.strike) c.fillRect(x - n.w / 2 + 3, Math.round(y) - 0.5, n.w - 6, 1);
    mapBox.push([x - n.w / 2, y - n.h / 2, x + n.w / 2, y + n.h / 2, 0]);
    if (n.kind === 'area') mapNames++;
  });
}

function composeMap(raid) {
  const m = raid.map;
  E.map.classList.toggle('near', !mapView.whole);              // upright its window is larger then: it has to be measured after this
  const bw = E.mBody.clientWidth, bh = E.mBody.clientHeight;
  if (!(bw > 20) || !(bh > 20)) return;
  mapView.size(bw, bh, m.w, m.h);
  const s = mapS = mapView.s;
  const cw = Math.floor(m.w * s), ch = Math.floor(m.h * s);
  const dpr = Math.min(UI.z > 1 ? 3 : 2, (window.devicePixelRatio || 1) * UI.z);
  // drawn is what is in sight and some way around it: a drag only moves the picture until it comes to the edge of that
  const px0 = mapPart[0] = clamp(-mapView.ox - MAP_ROUND, 0, cw), py0 = mapPart[1] = clamp(-mapView.oy - MAP_ROUND, 0, ch);
  const pw = (mapPart[2] = clamp(bw - mapView.ox + MAP_ROUND, 0, cw)) - px0, ph = (mapPart[3] = clamp(bh - mapView.oy + MAP_ROUND, 0, ch)) - py0;
  const mc = E.mCv;
  mc.style.width = pw + 'px'; mc.style.height = ph + 'px';
  const W = Math.round(pw * dpr), H = Math.round(ph * dpr);
  if (mc.width !== W) mc.width = W;
  if (mc.height !== H) mc.height = H;
  const c = mc.getContext('2d');
  c.setTransform(dpr, 0, 0, dpr, -px0 * dpr, -py0 * dpr);
  c.imageSmoothingEnabled = s * dpr < MAP_GRAIN;   // larger than it was painted it is all squares: they stay sharp
  try { c.imageSmoothingQuality = 'high'; } catch (e) { /* older engines */ }
  c.clearRect(px0, py0, pw, ph);
  c.drawImage(mapImg, 0, 0, cw, ch);
  // 10 m grid for a sense of scale
  c.strokeStyle = 'rgba(159,179,171,0.08)'; c.lineWidth = s / 8;
  c.beginPath();
  for (let x = 10; x < m.w; x += 10) { c.moveTo(x * s, 0); c.lineTo(x * s, ch); }
  for (let y = 10; y < m.h; y += 10) { c.moveTo(0, y * s); c.lineTo(cw, y * s); }
  c.stroke();
  const k = s / TILE; // world px -> map css px
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  // switches
  mapBox.length = mapNames = 0;
  if (raid.stations) drawStations(raid, c, s, gEx, keepClear);
  for (const dr of m.doors || []) if (dr.vault) {
    const v = dr.vault, x = (v.cx + .5) * s, y = (v.cy + .5) * s;
    keepClear(x, y, 8, 8);
    vaultMark(c, v, x, y, 8, dr.open);
  }
  for (const sw of raid.switches || []) {
    const x = sw.x * k, y = sw.y * k, r = Math.max(4, s * 1.4);
    keepClear(x, y, r, r);
    c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.closePath();
    c.fillStyle = sw.on ? '#8cc49a' : C_OCHRE; c.fill();
    c.lineWidth = 1.5; c.strokeStyle = 'rgba(5,8,7,0.9)'; c.stroke();
  }
  // the rumour: its area is hatched, its name carries the word
  const rz = know.rumor && (m.zones || []).find((z) => z.rect && z.name === know.rumor.zone);
  if (rz) {
    const [zx, zy, zw, zh] = rz.rect.map((v) => v * s);
    c.save(); c.beginPath(); c.rect(zx, zy, zw, zh); c.clip();
    c.fillStyle = 'rgba(230,169,194,0.1)'; c.fill();
    c.beginPath(); for (let i = -zh; i < zw; i += 9) { c.moveTo(zx + i, zy + zh); c.lineTo(zx + i + zh, zy); }
    c.lineWidth = 1; c.strokeStyle = 'rgba(230,169,194,0.26)'; c.stroke(); c.restore();
    c.setLineDash([5, 4]); c.lineWidth = 1.6; c.strokeStyle = C_RUMOR; c.strokeRect(zx + 1, zy + 1, zw - 2, zh - 2); c.setLineDash([]);
  }
  // where a request sends him: an edge in the colour of the requests
  for (const z of m.zones || []) if (z.rect && know.areas.has(z.id)) {
    const [zx, zy, zw, zh] = z.rect.map((v) => v * s);
    c.fillStyle = 'rgba(214,181,108,0.09)'; c.fillRect(zx, zy, zw, zh);
    c.setLineDash([5, 4]); c.lineWidth = 1.6; c.strokeStyle = C_OCHRE; c.strokeRect(zx + 1, zy + 1, zw - 2, zh - 2); c.setLineDash([]);
  }
  const keyAt = know.keys.map((q) => [q, clamp(q.x * k, 10, cw - 10), clamp(q.y * k, 10, ch - 10)]);
  for (const [, x, y] of keyAt) keepClear(x, y, 9, 9);
  const crosses = crossSpots(raid, k, cw, ch);
  for (const { x, y } of crosses) keepClear(x, y, 10, 10);
  // Marks first, then the names around them: switches, extracts, the radio or its box, the crate, and the scale bar at the lower edge where it is free of them
  const sb = 30 * s;
  const list = exInfo || [], sd = raid.supplyDrop, radio = signalTarget(raid.signal);
  const sr = Math.max(5, s * 1.7), dx = sd ? sd.x * k : 0, dy = sd ? sd.y * k : 0;
  for (const { ex } of list) keepClear((ex.x + ex.w / 2) * k, (ex.y + ex.h / 2) * k, Math.max(5, ex.w * k) / 2, Math.max(5, ex.h * k) / 2);
  const pins = guidePins(raid).sort((a, b) => a.tracking - b.tracking);      // the one that is followed lies on top
  for (const { box } of pins) keepClear(clamp(box.x * k, 12, cw - 12), clamp(box.y * k, 12, ch - 12), 13, 13);
  if (radio) keepClear(clamp(radio.x * k, 11, cw - 11), clamp(radio.y * k, 11, ch - 11), 12, 12);
  if (sd) keepClear(dx, dy, sr + 2, sr + 2);
  if (mates) for (const q of Calls.spots(k, cw)) keepClear(q.x, q.y, 13, 13);
  const bx = barAt(cw, ch, sb + 40, mapBox);
  if (mapView.whole) keepClear(bx + sb / 2 + 20, ch - 10, sb / 2 + 20, 9);
  const px = raid.player.x * k, py = raid.player.y * k;
  const surveyed = surveyPins(know.survey, k, cw, ch,
    know.survey.length ? [...mapBox, [px - 9, py - 9, px + 9, py + 9]] : mapBox);
  for (const { x, y } of surveyed) keepClear(x, y, 10, 10);
  nameChart(raid, c, s, cw, ch);
  // extracts
  for (const e of list) {
    const ex = e.ex;
    const col = ST_COL[e.status] || C_MIST;
    const x = ex.x * k, y = ex.y * k, w = Math.max(5, ex.w * k), h = Math.max(5, ex.h * k);
    c.globalAlpha = 0.35; c.fillStyle = col; c.fillRect(x, y, w, h);
    c.globalAlpha = 1; c.lineWidth = ex === gEx ? 2.5 : 1.5; c.strokeStyle = col;
    if (e.status === 'unknown') c.setLineDash([3, 2]);
    c.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    c.setLineDash([]);
  }
  // the supply crate: red while its flare burns, then grey, an empty ring once nothing is left in it
  if (sd) {
    const st = supplyState(sd), burning = st === 'burning';
    if (burning) { c.fillStyle = 'rgba(255,77,58,0.28)'; c.beginPath(); c.arc(dx, dy, sr * 2, 0, TAU); c.fill(); }
    c.beginPath(); c.arc(dx, dy, sr * 0.9, 0, TAU);
    c.fillStyle = burning ? C_RED : st === 'out' ? C_MIST : '#0b1110'; c.fill();
    c.lineWidth = 1.5; c.strokeStyle = st === 'empty' ? C_MIST : 'rgba(5,8,7,0.9)'; c.stroke();
  }
  drawNames(c, chart);
  // scale bar: 30 m (50 m would run over the exits in the middle of the bottom edge). Near by it stands in the corner of the window
  show(E.mBar, !mapView.whole); E.mBar.style.width = Math.round(sb) + 'px';
  if (mapView.whole) {
    c.strokeStyle = 'rgba(232,228,216,0.75)'; c.lineWidth = 2;
    const b0 = bx + 8, b1 = b0 + sb;
    c.beginPath(); c.moveTo(b0, ch - 10); c.lineTo(b1, ch - 10); c.moveTo(b0, ch - 14); c.lineTo(b0, ch - 6); c.moveTo(b1, ch - 14); c.lineTo(b1, ch - 6); c.stroke();
    c.font = '700 12px "Big Shoulders Display", sans-serif'; c.textAlign = 'left'; c.fillStyle = 'rgba(232,228,216,0.85)';
    c.fillText('30m', b1 + 6, ch - 10);
  }
  for (const pin of pins) drawDiveOnMap(c, raid, pin, k, cw, ch, know.keys.some((q) => q.x === pin.box.x && q.y === pin.box.y));
  drawPins(c, surveyed);
  for (const [q, x, y] of keyAt) keyMark(c, q, x, y);
  for (const q of crosses) inkCross(c, q);
  drawSignalOnMap(c, raid, k, cw, ch);
  mapCompose = false;
  E.mIn.disabled = mapView.most; E.mOut.disabled = mapView.whole;
  placeMap();
}

const MAP_ROUND = 180;                           // px of the chart painted beyond the edges of its window
/** The picture and the player's mark to where the view is; what comes into sight and is not painted yet is painted with the next frame. */
function placeMap() {
  mapOX = mapView.ox; mapOY = mapView.oy;
  const [x0, y0, x1, y1] = mapPart, cw = Math.floor(mapView.w * mapS), ch = Math.floor(mapView.h * mapS);
  E.mCv.style.transform = 'translate(' + (mapOX + x0) + 'px,' + (mapOY + y0) + 'px)';
  if (x0 > Math.max(0, -mapOX) || y0 > Math.max(0, -mapOY) || x1 < Math.min(cw, mapView.bw - mapOX) || y1 < Math.min(ch, mapView.bh - mapOY)) mapCompose = true;
  mapMeX = mapMeY = -1e9; mapMeRot = -1;
}

/** A step nearer (1) or further off (-1), from the whole chart to where the player is. */
function zoomMap(by) {
  if (!mapOn || !mapS || !cur) return;
  if (mapView.step(by, cur.player.x / TILE, cur.player.y / TILE)) mapCompose = true;
}

function mapSignature(raid) {
  let sig = '';
  if (raid.signal) {
    sig += raid.signal.phase;
    if (raid.signal.tracking) sig += Math.floor(raid.player.x / TILE) + ',' + Math.floor(raid.player.y / TILE);
  }
  for (const d of guidePins(raid)) {
    sig += d.item ? 'r' + d.step : 'd';
    if (d.tracking) sig += Math.floor(raid.player.x / TILE) + ',' + Math.floor(raid.player.y / TILE);
  }
  for (const e of posts || []) sig += e.status;
  for (const e of exInfo || []) sig += e.status + e.label + '|';
  for (const sw of raid.switches || []) sig += sw.on ? '1' : '0';
  if (raid.supplyDrop) sig += '|' + supplyState(raid.supplyDrop);
  for (const d of raid.digs) sig += d.box ? 'D' : 'd';
  if (mates) sig += Calls.sig;
  if (chart && chart.lost.length) sig += chart.lost.indexOf(raid.map.zoneAt(Math.floor(raid.player.x / TILE), Math.floor(raid.player.y / TILE))?.name);   // he walks into an area that has no name
  return sig + (gEx ? gEx.id : '') + know.sig + '/' + raid.map.version;
}

/** The list goes on below its edge: it fades out there. */
function mapFade() {
  const e = E.mScroll;
  e.classList.toggle('more', e.scrollHeight - e.clientHeight - e.scrollTop > 6);
}

function updateMapList(raid) {
  const s = raid.signal, d = guidePin(raid);
  show(E.mDive, !!d);
  E.mDive.classList.toggle('st-relay', !!d?.item);
  if (d) {
    const secured = !diveTarget(d);
    E.mDive.disabled = secured;
    E.mDive.setAttribute('aria-pressed', String(d.tracking));
    setText(E.mFile, d.item ? !d.step ? '集荷先' : d.item.disposal ? '処分箱' : '届け先' : d.copied ? '記録確保' : d.held ? '回収済み' : d.left ? '置いた品' : d.final ? '幻の品' : '調査箱');
    setText(E.mFollow, d.left ? '拾い直す' : secured ? '脱出へ' : d.tracking ? '案内をやめる' : '案内する');
  }
  show(E.mSignal, !!s);
  if (s) {
    const secured = s.phase === 'secured';
    E.mSignal.disabled = secured;
    E.mSignal.setAttribute('aria-pressed', String(s.tracking));
    setText(E.mTarget, secured ? (s.recording ? '記録確保' : '開封済み') : s.phase === 'located' ? '通信箱' : '受信機');
    setText(E.mTrack, secured ? '脱出へ' : s.tracking ? '追跡をやめる' : '追跡する');
  }
  let h = '';
  for (const e of [...exInfo || []].sort((a, b) => a.dist - b.dist)) {
    // the short form of a ride on its way: the column is narrow, and the name of the exit must stay whole
    // (always open: that is worth saying; of a ride that has come and a toll that is paid, that they are open now)
    const label = e.status === 'open' && e.kind === 'always' ? e.ex.kindLabel || '' : e.status === 'pending' ? e.label.replace(/^(到着|動く)まで /, 'あと') : e.label.replace(/^頭目(?=あと)/, '');
    const sw = e.status === 'locked' && raid.switches?.length > 1 && raid.switches.find((q) => q.id === e.ex.switchId);   // several panels: which one calls it
    h += '<li class="st-' + esc(e.status) + (e.ex === gEx ? ' sel' : '') + '"><i></i><span class="ml-n">' + esc(e.name) + '</span>' +
      '<span class="ml-l">' + esc(label) + '</span>' +
      '<span class="ml-d num">' + Math.max(1, Math.round(e.dist / TILE)) + 'm</span>' + (sw ? '<span class="ml-p"><i class="lg lg-sw"></i>' + esc(sw.name) + '</span>' : '') + '</li>';
  }
  if (h !== E.mList._h) { E.mList._h = h; E.mList.innerHTML = h; }
  const metres = (d) => '<span class="ml-d num">' + Math.max(1, Math.round(d / TILE)) + 'm</span>';
  h = '';
  h += digRows(raid, metres) + cardRows(raid.card);
  if (raid.relay) {
    const { step, item } = raid.relay;
    const line = step === 2 ? '受取票を持って脱出' : step ? item.to + (item.disposal ? 'の|処分箱に入れる' : 'に|荷を届ける') : item.from + 'で|荷を受け取る';
    h += '<h4 class="hm-h relay">中継便・' + esc(item.name) + '</h4><p class="hm-p">' + phrase(line) + '</p>';
  }
  if (raid.dive) {
    const { copied, held, left, final, site, title } = raid.dive;
    const label = copied ? '記録を持って脱出' : held ? '品を忘れずに脱出' : left ? '置いた品を拾い直す' : site.zone + 'の|' + site.box + 'を|' + (final ? '開けて回収' : '最後まで調べる');
    h += '<h4 class="hm-h dive">調査・' + esc(title) + '</h4><p class="hm-p">' + phrase(label) + '</p>';
  }
  if (posts) {
    h += '<h4 class="hm-h">頭目・' + posts.filter(e => e.status === 'cleared').length + '/4 撃破</h4>';
    for (const e of posts) h += '<div class="hm-row st-' + e.status + '"><span class="ml-n">' + esc(e.name) +
      '</span><span class="ml-l">' + esc(e.status === 'cleared' ? '撃破' : e.ex.kindLabel) + '</span>' + metres(e.dist) + '</div>';
  }
  if (mates) h += Mates.rows();
  if (know.keys.length || know.master || know.other) {
    h += '<h4 class="hm-h k">手持ちの鍵が合う箱</h4>';
    for (const q of know.keys) h += '<div class="hm-row k"><i>' + q.n + '</i><span class="ml-n">' + esc(q.name) + '</span><span class="ml-l">' + esc(q.box) + '</span>' + metres(q.dist) + '</div>';
    if (know.master) h += '<p class="hm-p">親鍵は陸の保管庫と箱に使える</p>';
    if (know.other) h += '<p class="hm-p">ほかの地区の鍵　' + know.other + '本</p>';
  }
  if (know.survey.length) {
    h += '<h4 class="hm-h">手持ちの資料・測量器具</h4>';
    for (const q of know.survey) h += '<div class="hm-row k hm-survey"><i>' + q.n + '</i><span class="ml-n">' + esc(q.name) + '</span><span class="ml-l">' + esc(q.source) + '</span>' + metres(q.dist) + '</div>';
  }
  if (know.rumor) h += '<h4 class="hm-h r">噂</h4><p class="hm-p"><b>' + esc(know.rumor.name) + '</b>' + phrase(know.rumor.zone + 'の|' + '鍵のかかった|' + know.rumor.box + 'の中らしい') + '</p>';
  if (know.jobs.length) {
    h += '<h4 class="hm-h j">依頼</h4>';
    for (const j of know.jobs.slice(0, JOBS_SHOWN)) h += '<div class="hm-job' + (j.now >= j.of ? ' done' : '') + (j.lead ? ' lead' : '') + (j.off ? ' off' : '') + '"><span>' + (j.lead ? '<i>次の目標</i>' : '') + textHTML(j.text) + (j.note ? '<small>' + textHTML(j.note) + '</small>' : '') + '</span>' + (j.of > 1 ? '<span class="ml-d num">' + fmt(j.now) + '/' + fmt(j.of) + '</span>' : '') + '</div>';
    if (know.jobs.length > JOBS_SHOWN) h += '<p class="hm-p">ほか' + (know.jobs.length - JOBS_SHOWN) + '件</p>';
  }
  // last: without a key they are only worth knowing about, and the jobs have to be in sight
  const hulls = raid.map.doors?.filter(dr => dr.vault);
  if (hulls?.length) {
    h += '<h4 class="hm-h">水上保管庫</h4><p class="hm-p">鍵・カード専用。貴重以上の品が少し出やすい</p>';
    for (const { vault: v, open } of hulls) {
      h += '<div class="hm-vault"><b style="color:' + v.color + '">' + phrase(vaultLabel(v)) + '</b>' +
        '<span>' + (open ? '開錠済み' : phrase(def(v.key).name)) + '</span></div>';
    }
  }
  if (h !== E.mMore._h) { E.mMore._h = h; E.mMore.innerHTML = h; mapFade(); }
  const t = raid.tide ? '白潮' : fmtTime(raid.timeLeft);
  if (t !== E.mTime._t) { E.mTime._t = t; setText(E.mTime, '残り ' + t); }
}

function openMap(raid) {
  if (!raid || !raid.map || !E.map) return;
  if (raid.state !== 'play') return;
  if (mapImgRaid !== raid || mapImgVer !== raid.map.version || !mapImg) buildMapImage(raid);
  if (!mapView.whole) mapView.goTo(raid.player.x / TILE, raid.player.y / TILE);   // as near as it was left, but where he is now
  endIntro(true);
  try { if (!exInfo) exInfo = raid.extractInfo(); } catch (e) { exInfo = []; }
  setText(E.mTitle, raid.map.name || '地図');
  setText(E.mEn, raid.map.def?.hint || raid.map.def?.nameEn || '');
  E.mSwitch.parentNode.classList.toggle('at-post', !!raid.stations);
  setText(E.mSwitch, raid.stations ? '頭目' : raid.switches?.length === 1 ? raid.switches[0].name : '制御盤');   // several: their names stand on the chart and in the rows of their exits
  setText(E.mCond, raid.cond ? raid.cond.label : '');
  E.mBody.style.setProperty('--ar', raid.map.w + '/' + raid.map.h);
  E.mList._h = E.mMore._h = null; E.mTime._t = null; E.mScroll.scrollTop = 0;
  show(E.map, true);
  mapOn = true;
  root.classList.add('map-on');
  mapCompose = true; mapSig = ''; mapT = 0;
  chart = null; chartWide.clear();
  updateMap(raid, 0, true);
}

function closeMap() {
  if (!mapOn) return;
  mapOn = false;
  show(E.map, false);
  mapSay = 0; show(E.mSay, false);
  root.classList.remove('map-on');
}

function updateMap(raid, dt, slow) {
  if (raid.state !== 'play') { closeMap(); return; }
  if (mapSay > 0 && (mapSay -= dt) <= 0) show(E.mSay, false);
  if (slow) {
    try { learn(raid); } catch (e) { console.error('[hud]', e); }
    const sig = mapSignature(raid);
    if (sig !== mapSig) { mapSig = sig; mapCompose = true; }
    updateMapList(raid);
  }
  if (mapImgVer !== raid.map.version) { buildMapImage(raid); mapCompose = true; }
  if (mapCompose) composeMap(raid);
  if (!mapS) return;
  const p = raid.player;
  const k = mapS / TILE;
  const x = Math.round(mapOX + p.x * k), y = Math.round(mapOY + p.y * k);
  if (mates) { Mates.chart(k, mapOX, mapOY, mapView.bw, mapView.bh, x, y); Calls.chart(k, mapOX, mapOY, mapView.bw, mapView.bh); }
  let ri = Math.round(p.face * 90 / Math.PI) % 180;
  if (ri < 0) ri += 180;
  if (x !== mapMeX || y !== mapMeY || ri !== mapMeRot) {
    mapMeX = x; mapMeY = y; mapMeRot = ri;
    E.mMe.style.transform = 'translate(' + x + 'px,' + y + 'px) ' + ROT[ri];
  }
}

/* ------------------------------------------------------------------------------------------------
 * Reset helpers
 * ---------------------------------------------------------------------------------------------- */
function resetCaches() {
  dHp = dHpQ = dTrQ = dStQ = -1; dStFull = dTired = dNoRun = dLow = dCrit = null; dWat = dEne = dWatC = dEneC = -1;
  for (const k in CHIP) { CHIP[k].v = -1; CHIP[k].tone = null; show(CHIP[k].el, false); }
  if (fig) fig.reset();
  vitality = 1; badFx = 0; chipsNew = true;
  trail = 1; trailHold = 0;
  dSecs = -1; dWarn = dTide = null; dDps = -1;
  gEx = null; gNone = null; gStatus = ''; gLabel = null; gDist = -1; gInside = null; gRot = -1; gIdx = -1; gN = -1; gSel = -1; gManual = false;
  wW = undefined; wG = wId = null; wMag = -1; wMagMax = 0; wLow = null; wRes = -2; wAmmoId = undefined; wAct = -1; wProg = -1; wSlots = -1; wCond = -2; nameT = 0;
  pick = pickImg = thr = thrNext = thrImg = thrNextImg = thrId = iObj = iWay = iImg = null; pickUses = 0; B_SWAP.img = null; B_SWAP.tone = '';
  lkOn = helpUp = false; careY = 1e9; lkProg = lkSec = -1; lkWay = '';
  exOn = false; exN = -1; exProg = -1; exName = null; msgT = 0; msgOn = false;
  endKind = null; dVig = dSup = dTideV = dHurt = dHaz = -1; promptTxt = napper = null; promptOn = promptLow = promptOne = promptThru = null; promptAway = promptHush = false;
  flOn = false; flX = flY = flRot = flDist = -1;
  slowT = 0; exInfo = posts = objectives = null; nMeds = 0; nAmmo = 0; cntCal = null;
  colH = 0; colN = 0; LZ.colTopCur = LY.w = -1;   // LY: lay out anew as soon as the screen has a size, even if it is that of the last raid
}

function resetDom() {
  if (!E.st) return;
  if (downs) { Down.end(); downs = false; }
  if (mates) { Calls.end(); Mates.end(); mates = 0; root.classList.remove('tc-slim'); root.style.removeProperty('--tc-x'); }
  show(E.ex, false); show(E.lock, false); E.msg.className = 'hud-msg';
  show(E.end, false); E.end.className = 'hud-end';
  show(E.intro, false); introOn = false;
  root.classList.remove('ex-on', 'lk-on', 'intro-hide', 'alarm', 'pr-low'); alarm = false;
  endTips();
  show(E.prompt, false);
  E.flare.classList.remove('on', 'new');
  clearLines(toasts); clearLines(feeds);
  closeMap();
  E.st.classList.remove('low', 'crit');
  E.clock.classList.remove('warn', 'tide');
  E.vHp.style.opacity = E.vSup.style.opacity = E.vTide.style.opacity = E.vHurt.style.opacity = E.vHaz.style.opacity = '0';
}

/** A line on the open chart. */
function onChart(kind, html, secs) { E.mSay.className = 'hm-say ' + (kind || ''); E.mSay.innerHTML = html; mapSay = secs; show(E.mSay, true); }
const underGun = (x, y, hw, hh) => y + hh > LZ.wpT && Math.abs(x - LZ.prW / 2) < hw + LZ.wpW / 2;
/** What matesui.js and callui.js use of this module. */
const LENT = {
  svg, SX, ROT, OPA, free: LZ, camera: camOf, standsAt, taken: (x, y, hw, hh) => pinHit(x, y, hw, hh) || Calls.covers(x, y, hw, hh), control: (x, y, hw, hh) => ctlHit(x, y, 0, hw, hh) || introHit(x, y, hw, hh) || ringHit(x, y, hw, hh), fit: fitColumn,
  words: (x, y, hw, hh) => colHit(x, y, hw, hh) || onClock(x, y, hw, hh) || Calls.covers(x, y, hw, hh),
  solid: (x, y, hw, hh) => onClock(x, y, hw + 4, hh + 4) + ringHit(x, y, hw, hh, 3, LZ.exR + 3) + (downs && Down.hit(x, y, 4, hw, hh)),
  aside: (x, y, hw, hh) => Mates.lists(x, y, hw, hh) + ringHit(x, y, hw, hh) + underGun(x, y, hw, hh),
  /** Would it lie under the card of my state or of the gun? */
  hidden: (x, y, hw, hh) => underGun(x, y, hw, hh) || (y - hh < LZ.stB && x + hw > LZ.stL && x - hw < LZ.stR),
  get root() { return root; }, get under() { return under; }, get column() { return E.col; }, get clock() { return E.clock; }, get view() { return E.mView; }, get modal() { return modalEl; },
  toast: (text, kind) => HUD.toast(text, kind),
  /** A line about one of them; hard: under the clock, where the eye goes first. key: what makes it the same line as another. */
  line(hard, key, cls, pic, html) {
    if (hard) addLine(toasts, E.toasts, TOAST_MAX, key, cls, 4, pic, html); else addLine(feeds, E.feed, FEED_MAX, key, cls, FEED_LIFE, pic, html);
    // the bag and the chart hide these lines, and he hears that there is one: it stands there as well
    const kind = /\b(?:good|warn|bad)\b/.exec(cls)?.[0];
    if (InvUI.isOpen()) InvUI.tell(pic + '<span>' + html + '</span>', kind, 4);
    else if (mapOn) onChart(kind, pic + '<span>' + html + '</span>', 4);
  },
  /** Is he, or the sign over his head, drawn under the lines of the feed, where these stand in the column? */
  underFeed: (a) => colFeed >= 0 && standsAt(a, LZ.prW / 2 + colL[colFeed], LZ.colTopCur + (colFeed ? colB[colFeed - 1] : 0), LZ.prW / 2 + colR[colFeed], LZ.colTopCur + colB[colFeed], 16),
  get feed() { return E.feed; },
  /** What he has called, his seat: one line for each of them, a new one takes the place of the last. */
  said(seat, cls, pic, html) {
    const key = 'call' + seat, i = feeds.findIndex((o) => o.msg === key);
    if (i >= 0) feeds.splice(i, 1)[0].el.remove();
    this.line(false, key, cls, pic, html);
  },
};

/** … and downui.js. fell: he lies there, or he is up again; what belongs to the fight goes, and comes back. */
const LENT_DOWN = {
  svg, SX, ROT, tap, say: centerMsg, toast: LENT.toast, again: () => { LY.w = -1; }, get root() { return root; }, get under() { return under; },
  fell(on) {
    root.classList.toggle('is-down', on); document.body.classList.toggle('isdown', on);
    if (on) { closeMap(); if (InvUI.isOpen()) InvUI.close(); endIntro(true); endTips(); }
    for (const k of ['sneak', 'inventory']) Input.setButton(k, { visible: !on });
    LY.w = -1;
  },
};

const handNow = () => (Input.state.pad ? 'pad' : Input.state.touch || (touchUI && !Keys.state.used) ? 'touch' : 'keys');

function beginRaid(raid, intro) {
  cur = raid; frameAt = Date.now();
  resetCaches();
  kgTold = 0;
  resetDom();
  clearCues();
  try { touchUI = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches); } catch (e) { touchUI = false; }
  touchCls = !!(Input.state && Input.state.touch);
  root.classList.toggle('touch', touchCls);
  handChanged(handNow());
  try { exInfo = raid.extractInfo ? raid.extractInfo() : []; } catch (e) { exInfo = []; }
  if (raid.stations) listPosts(raid);
  if (raid.player) recount(raid.player);
  if (raid.party && raid.party.length > 1 && (mates = Mates.begin(raid, LENT))) Calls.begin(raid, LENT);
  if (raid.co) { downs = true; Down.begin(raid, LENT_DOWN); }
  if (intro) {
    showIntro(raid);
    tips = !raid.trial && !!(G.profile && G.profile.flags && G.profile.flags.tutorial);
    tipIdx = -1; tipT = 0; tipWait = 0.9;
  }
  syncLayout(true);
}

/* ------------------------------------------------------------------------------------------------
 * Public API
 * ---------------------------------------------------------------------------------------------- */
export const HUD = {
  /**
   * Build the HUD inside #hud (idempotent).
   * @param {HTMLElement} rootEl the #hud element (pointer-events:none, above the touch layer)
   */
  init(rootEl) {
    if (inited || !rootEl) return;
    inited = true;
    root = rootEl;
    scr = root.parentElement || document.body;
    invOv = document.getElementById('inv-overlay');
    modalEl = document.getElementById('modal');
    build();
    bindEvents();
    // any touch / click / key dismisses the intro card (the touch still reaches the controls)
    const dismiss = () => { if (introOn && introT > 0.35) endIntro(false); };
    scr.addEventListener('pointerdown', dismiss, { capture: true, passive: true });
    scr.addEventListener('contextmenu', (e) => e.preventDefault());   // the right mouse button aims, also where the pointer lies over a box of the HUD
    window.addEventListener('keydown', dismiss, { capture: true, passive: true });
    try { if (typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(onResize); ro.observe(root); } } catch (e) { ro = null; }
    window.addEventListener('resize', () => { if (!ro) onResize(null); if (mapOn) mapCompose = true; });
    document.addEventListener('visibilitychange', () => { cueArtDpr = 0; mapImgRaid = null; mapCompose = true; if (mates && !document.hidden) catchUp(); });   // iOS may have thrown the canvases away; and what has come meanwhile is new, so it is not yet there
    onResize(null);
  },

  /** Show / hide the whole HUD. */
  show(on) {
    if (!root) return;
    root.style.display = on ? '' : 'none';
    if (under) under.style.display = cv.style.display = on ? '' : 'none';
    if (on) { onResize(null); syncLayout(true); if (introOn) placeIntro(); }   // begin() ran while the screen was hidden: nothing had a size yet
    else closeMap();
  },

  /**
   * New raid: reset every cue and cache, show the intro card (map, time limit, fog, extracts)
   * and, on the first raid (profile.flags.tutorial), four short tips one at a time.
   * @param {import('../raid/raid.js').Raid} raid
   */
  begin(raid) {
    if (!root || !raid) return;
    beginRaid(raid, true);
  },

  /**
   * Per frame (after the simulation). Diff-based DOM writes; drives the contextual touch buttons.
   * @param {import('../raid/raid.js').Raid} raid
   * @param {number} dt real frame time (s)
   */
  update(raid, dt) {
    if (!root || !raid || !raid.player) return;
    if (raid !== cur) beginRaid(raid, false);
    if (mates) catchUp();
    if (!(dt >= 0)) dt = 0;
    if (dt > 0.1) dt = 0.1;
    const p = raid.player;
    const cueDt = raid.paused ? 0 : dt;
    const tm = !!(Input.state && Input.state.touch);
    if (tm !== touchCls) { touchCls = tm; root.classList.toggle('touch', tm); }
    const h = handNow();
    if (h !== hand) handChanged(h);
    if (downs) Down.update(cueDt);
    syncLayout(false);
    if (!cvW) onResize(null);
    slowT -= dt;
    const slow = slowT <= 0;
    if (slow || p.throwId !== thrId || (posts && raid.stations.some((s, i) => !!s.chief.dead !== (posts[i].status === 'cleared')))) {
      slowT = SLOW_STEP;
      recount(p);
      try { exInfo = raid.extractInfo ? raid.extractInfo() : exInfo; } catch (e) { /* keep the last list */ }
      if (raid.stations) listPosts(raid);
    }
    updateStatus(p, dt);
    updateTimer(raid);
    updateGuide(raid, p);
    updateWeapon(p, dt);
    updateButtons(raid, p);
    updateActs();
    updateCenter(raid, dt);
    updateLock(raid);
    updateTints(raid, p, dt);
    if (!overlayOpen(raid) && !kept) tickLines(toasts, dt);   // a message under the loot screen or the map waits to be read, and so does one that is kept back
    tickLines(feeds, dt);
    tickIntroTips(raid, dt);
    if (raid.state === 'play' && !raid.paused) scanNoises(raid);
    drawCues(raid, cueDt);
    updateFlare(raid, p);
    if (mates) { Calls.update(cueDt); Mates.update(cueDt); }
    if (mapOn) updateMap(raid, dt, slow);
  },

  /**
   * Damage taken: red wedge at the screen edge toward the attacker + edge flash.
   * @param {number} fromAngle world angle from the player toward the damage source (rad)
   * @param {number} amount damage (HP)
   */
  damage(fromAngle, amount) {
    if (!(Number.isFinite(fromAngle))) return;
    const amt = Number(amount) || 10;
    hurt = Math.min(1, Math.max(hurt, 0.25) + amt / 60);
    for (let i = 0; i < WEDGE_N; i++) {
      if (wAge[i] < 0.3 && Math.abs(angleDiff(wAng[i], fromAngle)) < 0.26) { wAge[i] = 0; wAng[i] = fromAngle; wAmt[i] = Math.min(60, wAmt[i] + amt * 0.5); return; }
    }
    let slot = 0, old = -1;
    for (let i = 0; i < WEDGE_N; i++) { if (wAge[i] > old) { old = wAge[i]; slot = i; } }
    wAng[slot] = fromAngle; wAge[slot] = 0; wAmt[slot] = amt;
  },

  /**
   * Hit confirmation at the target's screen position (from the hit/death event being dispatched),
   * or the screen centre when no position is known.
   * @param {'hit'|'armor'|'kill'|'own'} kind  own: the 持ち味 of the gun made it stronger
   */
  hitMarker(kind) {
    const k = kind === 'kill' ? 2 : kind === 'own' ? 3 : kind === 'armor' ? 1 : 0;
    let slot = 0, old = -1;
    for (let i = 0; i < HIT_N; i++) {
      const a = hAge[i] >= HIT_LIFE[hKind[i]] ? 99 : hAge[i];
      if (a > old) { old = a; slot = i; }
    }
    hKind[slot] = k; hAge[slot] = 0;
    hWorld[slot] = evPend ? 1 : 0;
    hX[slot] = evX; hY[slot] = evY;
    evPend = false;
  },

  /**
   * Short kill / event feed line (top-right in landscape, under the toasts in portrait).
   * @param {string} text
   * @param {'good'|'info'|'warn'|'bad'} [kind]
   */
  feed(text, kind) {
    if (!E.feed || !text) return;
    addLine(feeds, E.feed, FEED_MAX, String(text), kind || 'info', FEED_LIFE, svg(kind === 'good' ? IC.kill : IC.dot, 'f'));
  },

  /**
   * In-raid toast line under the timer (max 3 visible, fades).
   * @param {string} msg
   * @param {'info'|'good'|'warn'|'bad'|'rare'|'tip'} [kind]  rare: a 幻 item, with its picture; tip: a hint of the coach, with a lamp
   */
  toast(msg, kind) {
    if (!E.toasts || !msg) return;
    const k = kind || 'info';
    const t = String(msg);
    if (introOn && k === 'good') { later.push(t); return; }
    // long lines (first-raid coaching) stay up long enough to read
    const life = k === 'rare' ? 6.5 : clamp(1.2 + t.length * (k === 'tip' ? 0.11 : 0.085), TOAST_LIFE, k === 'tip' ? 7 : 6) + (k === 'bad' ? 1 : 0);
    addLine(toasts, E.toasts, TOAST_MAX, t, k, life, k === 'tip' ? svg(IC.lamp, 'f') : '');
  },

  nextGuide,

  /** Open / close the full-screen map. */
  toggleMap(raid) {
    if (mapOn) closeMap();
    else openMap(raid || cur);
  },

  /** @returns {boolean} whether the tip card of the first raid is up or still has something to say; whoever lies on the ground has no use for hints either */
  tipsOpen() { return (!!tips && !tipOff) || (downs && Down.on); },

  /** @returns {boolean} whether the card of the beginning is still up: it lies over the messages */
  introOpen() { return introOn; },

  /** @returns {boolean} whether the map overlay is open */
  mapOpen() { return mapOn; },

  /** Of the open map: a step nearer (1) or further off (-1); moved by dx, dy px. @returns {boolean} mapNear: whether only a part of it is in sight */
  mapZoom(by) { zoomMap(by); },
  mapPan(dx, dy) { if (mapOn && mapView.pan(dx, dy)) placeMap(); },
  mapNear() { return mapOn && mapS > 0 && !mapView.whole; },

  /** dev / tests: what is written on the chart: px a tile, the ways out by their names alone, areas without a name, names and marks in px of the chart */
  _chart() {
    return mapOn && chart ? { s: chart.s, bare: chart.bare, lost: chart.lost, names: chart.names.map((n, i) => ({ kind: n.kind, id: n.id, text: n.text, at: chart.at[i], w: n.w, h: n.h })), marks: mapBox.slice(0, mapBox.length - chart.at.filter(Boolean).length) } : null;
  },

  /** dev / tests: a few internal counters */
  _dbg() {
    let pings = 0, wedges = 0, hits = 0;
    const wedge = [];
    for (let i = 0; i < PING_N; i++) if (pAge[i] < PING_LIFE) pings++;
    for (let i = 0; i < WEDGE_N; i++) if (wAge[i] < WEDGE_LIFE) { wedges++; wedge.push([wX[i], wY[i], wR[i]].map(Math.round)); }
    for (let i = 0; i < HIT_N; i++) if (hAge[i] < HIT_LIFE[hKind[i]]) hits++;
    return { pings, wedges, wedge, hits, chevrons: chN, chev: Array.from(chX.subarray(0, chN), (x, i) => [Math.round(x), Math.round(chY[i]), chK[i]]), bands: [LZ.bT, LZ.bB], cvW, cvH, cvDpr, portrait, mapOn, introOn, toasts: toasts.length, feeds: feeds.length,
      danger: { nades: nadeN, cloud: hzKind, radio: !!rdA, marks: Array.from({ length: spotN / 3 }, (_, i) => Array.from(spots.subarray(i * 3, i * 3 + 3), Math.round)) }, know: { keys: know.keys.length, rumor: know.rumor && know.rumor.zone, jobs: know.jobs.length },
      flare: flOn ? [flX, flY, flDist] : null, mates: mates ? Mates.dbg() : null, calls: mates ? Calls.dbg() : null, down: downs ? Down.dbg() : null, mapBox: mapBox.map((b) => b.map(Math.round)), mapNames };
  },

  /** Raid over: hide everything and reset state. */
  end() {
    resetCaches();
    resetDom();
    clearCues();
    cur = null;
    if (mapImg) { mapImg.width = 1; mapImg.height = 1; }
    mapImgRaid = null; mapImgVer = -1;
    if (E.mCv) { E.mCv.width = 1; E.mCv.height = 1; }
    mapS = 0; mapView.reset(); chart = null;
    try {
      const off = { img: null, tone: '', label: null, badge: null, progress: 0, highlight: false };
      for (const k of ['heal', 'reload', 'swap', 'sprint']) Input.setButton(k, { ...off, visible: true });
      for (const k of ['interact', 'throw', 'throwNext']) Input.setButton(k, { ...off, visible: false });
    } catch (e) { /* ignore */ }
  },
};
