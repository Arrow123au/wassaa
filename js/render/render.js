// FOGLINE — js/render/render.js (render agent)
//
// The raid view: camera, chunked static layer, fog of war / lighting, entity drawing, world overlays.
//
//   Render.init(canvas)          once at boot. Also watches the canvas with a ResizeObserver.
//   Render.resize()              window / orientation / visualViewport changes (main calls it; cheap when unchanged)
//   Render.setSafeBand(t, b)     HUD free band (CSS px): the vertical look-ahead keeps the player in [t + 24, b - 24]
//   Render.setQuality(q)         'low' | 'med' | 'high' → DPR cap 1 / 1.5 / 2, fog buffer ¼ / ½ / ½ res, wisp count.
//                                The user's setting is the upper bound: a frame-pacing watchdog steps the effective
//                                quality down (high → med → low → 'min' = low at ¾ CSS px) when frames keep missing
//                                vsync, never back up by itself; a different setting resets it. Render.quality()
//                                returns the effective level; a step emits 'render_quality' { q, auto, slow } and
//                                sets FX's quality to match.
//   Render.begin(raid)           new raid: reset camera, chunk cache, fog state
//   Render.invalidateStatic()    map tiles changed (vault door) → repaint only the touched chunks; called without a
//                                tile change (tab came back: iOS may purge canvas memory) → repaint everything
//   Render.draw(raid, dt)        one frame; writes raid.cam = { x, y, zoom, vw, vh } (CSS px) before anything else
//   Render.end()                 free the chunk canvases (shrunk to 1×1)
//   Render.stats                 live { ms: smoothed CPU ms of draw(), dpr, fps, q, qUser, autoDown, slow, chunks,
//                                slots, slotCap, chunkPx, chunkMB, repaints, … }; Render.stats() → a plain copy
//
// Frame order (SPEC §9): camera → static chunks (integer device-pixel blits) → water ripples → FX.drawGround →
// extracts / switches → loot piles → containers → corpses → actors → overhead (gantry crane) → FX.drawAir → fog layer →
// light glow → overlays (memory outlines, interaction highlight, aim laser, alert marks, extraction ring, crosshair).
//
// The world does not stop at the map border: the static layer is painted EDGE_T tiles further (outskirts(): the sea
// stays sea, the ground inside the fence runs on) and dissolves there into the fog bank. The lit area uses its own
// polygon without the border lines; everything that asks "can the player see it" keeps the exact one.
//
// Fog layer: one buffer at ½ (¼ on 'low') of the CSS resolution, shown as its own <canvas class="fog-cv"> right
// above the game canvas (z 1) and upscaled by the browser's compositor (free blur, no full-screen blend on the main
// thread; without a parent node it is drawn into the game canvas instead). Overlays drawn after it on the game canvas
// therefore sit under the fog: remembered-container outlines get the fog thinned along their brackets.
//   memory darkness (+ drifting wisps) → clip to the visibility polygon (vis.js) → pale haze at the edge of sight →
//   destination-out: dimmed sight everywhere in the polygon, full sight in the 115° view cone (soft sprite rotated to
//   p.face) and the peripheral circle → FX.lights punched out → faint veil wisps (+ white tide) on top.
// No shadowBlur, no ctx.filter, no destination-in / source-in. No allocations in the per-frame path.
import { COOP, TILE, VISION, RAID } from '../config.js';
import { TRAITS } from '../data/traits.js';
import { downShare, LAST } from '../raid/down.js';
import { steadyFeet } from '../raid/traits.js';
import { FX } from './fx.js';
import * as SP from './sprites.js';
import { laserOf, muzzleOf, setFigureScale, forgetFigures, SEATS } from './folk.js';
import { drawRailcar, drawTug } from './refinery.js';
import { drawBarge, drawCarrier, drawRaft, paintCraneTop, craneClearance } from './shipyard.js';
import { cageAloft, cageAt, drawCapeBoat, drawGondola, lighthouseBeam } from './cape.js';
import { drawBoat, drawTrain } from './port.js';
import { chiefMark, drawLamps, drawWarnings } from './atollfx.js';
import { drawSignal } from './signal.js';
import { drawDig } from './dig.js';
import { visibilityPolygon, pointInPolygon } from '../world/vis.js';
import { Input } from '../core/input.js';
import { emit } from '../core/events.js';
import { sideOf } from '../core/scale.js';
import { alphaSprite, calm, clamp, fbm, hash2, makeCanvas, sstep } from './soft.js';
import * as HZ from './haze.js';
import * as TH from './thrown.js';

/* ============================================================================================ constants */
const T = TILE || 32;
const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const HALF_PI = Math.PI / 2;

const VIEW_SHORT = 520;                 // world px across the short side of the canvas (portrait / square)
const VIEW_LAND = 680;                  // landscape: world px across the (vertical) short side, so threats north and
                                        // south inside sight range (light fog 560) come into view sooner
const ZOOM_LAND_MIN = 0.52;             // landscape widening never zooms out past this (actors stay readable)
const ZOOM_MIN = 0.5, ZOOM_MAX = 1.5;
const VIEW_MOST = 720;                  // ... but a very large window zooms in further: its short side never shows more world px than this
const SIDE_RGB = '9,14,13', SIDE_FOG = 260;                   // CSS px in which the fog at the sides of an ultrawide window closes, half of it on either side of the edge
const FOG_PX = 6e5;                     // px of the fog buffer at most (it is soft anyway)
const BAND_PAD = 24;                    // CSS px the player keeps from the HUD's top band / weapon card (look-ahead)
const CHUNK_TILES = 16;                 // preferred chunk size (tiles); halved while a chunk would exceed 1024 px
const CHUNK_MAX_PX = 1024;
const LRU_MIN = 12;                     // chunk canvases kept around at least
const CAM_EDGE = 0.55;                   // the camera may show up to this fraction of the half view beyond the map edge
const EDGE_T = 14;                      // tiles beyond the map border until the fog bank is closed (≥ what the camera shows)
const LOOK_AIM = 72, LOOK_AIM_FULL = 112, LOOK_FIRE = 124, LOOK_MOUSE = 128, LOOK_MOUSE_AIM = 190, LOOK_MOVE = 42, LOOK_IDLE = 14;
const LASER_LEN = 160;                  // the aiming line every gun has; a fitted laser reaches as far as the shot
const LAMP_LEN = [0, 260, 300, 350];    // px a lamp lights, by its strength
const SCOPE_REF = ((VISION && VISION.scopeDeg) || 34) * 0.5 * DEG;   // half angle of the wedge sprite (raid.view.half at 1x)
const SCOPE_SOFT = 4 * DEG;
const SCOPE_DARK = 0.44;                // how much of the dark comes back beside the wedge while looking through a strong scope
const CONE_HALF = ((VISION && VISION.coneDeg) || 115) * 0.5 * DEG;
const CONE_SOFT = 7 * DEG;
const PERI = (VISION && VISION.peripheral) || 90;
const EXTRACT_TIME = (RAID && RAID.extractTime) || 7;
// Automatic quality ladder (one way): when frames keep missing the display's refresh, step down one rung
// (high → med → low → 'min' = low at ¾ CSS-px resolution). Never steps back up by itself, so it cannot flip back
// and forth; the user's setting is the upper bound and choosing a different setting resets the ladder.
const AQ_WINDOW = 2.5;                  // s of play per verdict
const AQ_MIN_FRAMES = 40;
const AQ_SLOW_FRAC = 0.25;              // > this share of slow frames in two windows in a row → step down
const AQ_WARMUP = 2.5;                  // s ignored after raid start, resize, quality change, tab return
const WIND_X = 9, WIND_Y = -3.5;        // px/s, same breeze direction as fx.js smoke
const PAR_B = 1.14;                     // parallax of the veil wisps (fog above the ground)
const WISP_SPRITES = 3;
const WN = 34;                          // wisp pool size
const DIM_CUT = 0.5;                    // inside the polygon but outside the cone: darkness × (1 - DIM_CUT)
const TIDE_STEPS = 16;

const QUAL = {   // px: of the canvas at most, however large the window is
  min: { name: 'min', fx: 'low', rank: 0, dpr: 0.75, px: 1.2e6, fog: 4, wA: 4, wB: 0 },   // auto ladder only
  low: { name: 'low', fx: 'low', rank: 1, dpr: 1, px: 2.1e6, fog: 4, wA: 5, wB: 0 },
  med: { name: 'med', fx: 'med', rank: 2, dpr: 1.5, px: 3.7e6, fog: 2, wA: 9, wB: 3 },
  high: { name: 'high', fx: 'high', rank: 3, dpr: 2, px: 8.3e6, fog: 2, wA: 12, wB: 5 },
};
const LADDER = [QUAL.min, QUAL.low, QUAL.med, QUAL.high];

const CARE = '#8fd9b8', DANGER = '#ffa03c';
const BONE = '#e8e4d8', MIST = '#9fb3ab', RED = '#ff4d3a', INK = '#0a100f', VOID = '#18221f', BASE_FLOOR = '#141c1a';
const BANK = '#25312e', BANK_RGB = 'rgba(37,49,46,';   // the fog bank round the map
const TIDE_VEIL = '#c4cfc9';
const MARK_FONT = '800 19px "Big Shoulders Display", "Zen Kaku Gothic New", system-ui, sans-serif';
const DASH_UNKNOWN = [8, 8];
const NO_DASH = [];
const EMPTY = [];

/**
 * Zoom (CSS px per world px) for a w×h CSS px canvas, before chunk quantisation. Portrait: the short side shows
 * VIEW_SHORT world px. Landscape blends toward VIEW_LAND across the short side as the aspect grows (full at 1.3:1),
 * so the vertical half view is ~340 world px instead of ~260, without zooming a phone out past ZOOM_LAND_MIN.
 */
export function viewZoom(w, h) {
  if (!(w > 0) || !(h > 0)) return 1;
  const short = Math.min(w, h);
  let z = short / VIEW_SHORT;
  const k = clamp((w / h - 1) / 0.3, 0, 1);
  if (k > 0) z = Math.max(Math.min(z, ZOOM_LAND_MIN), short / (VIEW_SHORT + (VIEW_LAND - VIEW_SHORT) * k));
  return clamp(z, ZOOM_MIN, Math.max(ZOOM_MAX, short / VIEW_MOST));
}

/**
 * Vertical look-ahead limits (world px) so the player's screen y stays within [bandTop + BAND_PAD, bandBottom - BAND_PAD]
 * on a canvas vh CSS px tall at `z` CSS px per world px. → [maxNorth, maxSouth]: how far the camera may lead
 * north (negative ty) / south (positive ty). No band (bandBottom <= bandTop) → unlimited. A top band that reaches past the
 * middle of the screen (the first raid's tip card on a small phone) makes maxSouth negative: the camera then leads north all
 * the time. A band with no room for the player and both margins → no lead.
 */
export function lookLimits(vh, z, bandTop, bandBottom, out) {
  const o = out || [0, 0];
  if (!(bandBottom > bandTop) || !(z > 0)) { o[0] = Infinity; o[1] = Infinity; return o; }
  o[0] = Math.max(0, (bandBottom - BAND_PAD - vh * 0.5) / z);
  o[1] = (vh * 0.5 - bandTop - BAND_PAD) / z;
  if (o[1] < 0 && bandBottom - bandTop < 2 * BAND_PAD) o[1] = 0;
  return o;
}

function rgbaStr(r, g, b, a) { return 'rgba(' + Math.round(r) + ',' + Math.round(g) + ',' + Math.round(b) + ',' + a.toFixed(3) + ')'; }
function fogTable(from, to) {
  const out = [];
  for (let i = 0; i < TIDE_STEPS; i++) {
    const k = i / (TIDE_STEPS - 1);
    out.push(rgbaStr(from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k, from[2] + (to[2] - from[2]) * k, from[3] + (to[3] - from[3]) * k));
  }
  return out;
}
// memory darkness: dark slate (light fog) / greyer, thicker slate (heavy fog) → pale white tide
const MEM_LIGHT = fogTable([8, 14, 13, 0.83], [170, 184, 178, 0.9]);
const MEM_HEAVY = fogTable([21, 30, 28, 0.87], [170, 184, 178, 0.92]);
const MEM_RAIN  = fogTable([12, 20, 23, 0.86], [162, 176, 174, 0.91]);
const MEM_NIGHT = fogTable([3, 7, 12, 0.94], [148, 164, 162, 0.92]);

/* ============================================================================================ state */
let cv = null, ctx = null, ro = null;
let cssW = 0, cssH = 0, W = 0, H = 0;
let side = 0;                             // CSS px at the left and right of an ultrawide window that show nothing but fog
let dpr = 1;            // device px per CSS px
let S = 1;              // device px per world px (zoom × dpr, quantised so chunk sizes are integers)
let zoom = 1;           // CSS px per world px
let qual = QUAL.med;     // effective quality = min(user setting, auto rung)
let userQ = QUAL.med, autoRank = 3;
let aqWarm = AQ_WARMUP, aqT = 0, aqN = 0, aqSlow = 0, aqStrikes = 0;
let aqFloor = 1e9, aqFast = 0, aqFastMin = 1e9;   // display frame period (ms): boot probe, lowered by play frames
let needResize = true;

// fog buffer
let F = null, fctx = null, fw = 0, fh = 0, fogDiv = 2;
// The fog buffer is shown as its own <canvas> over the game canvas (z 1, under the HUD cue layer), upscaled by the
// browser's compositor: no full-screen bilinear blend pass on the main thread. Without a parent node (or with
// debug.fogLayer = false) it is composited into the game canvas as before.
let fogLayer = false, fogShown = false, fogCssW = -1, fogCssH = -1;

// camera (world px) and the integer device translation of the world origin
let camX = 0, camY = 0, ancX = 0, ancY = 0, lookX = 0, lookY = 0, camSnap = true;
let bandT = 0, bandB = 0;                 // HUD free band (CSS px, from HUD via setSafeBand); bandB <= bandT: none
let bandTopNow = 0;                       // its top edge as the camera follows it: a tip card comes and goes, the view glides
const LIM = [Infinity, Infinity];
let ox = 0, oy = 0;
let vx0 = 0, vy0 = 0, vx1 = 0, vy1 = 0;   // world view rect of this frame

// raid binding
let curRaid = null, curMap = null;
let artMap = null, seaMap = null;         // curMap with its surroundings: for the static painter / for the ripples
let seenC = new Uint8Array(0), visC = new Uint8Array(0);
const markS = new Uint8Array(256), markT = new Float32Array(256);

// static chunks
let chunkN = CHUNK_TILES, chunkD = 512, cCols = 0, cRows = 0, cPad = 0;   // cPad: chunk columns / rows beyond each border
let cGrid = [];                 // chunk index → slot | null
const slots = [];               // { cv, cx, ci, dirty, used }
let frameNo = 0, paintedVer = -1, tilesCopy = null, paints = 0;

// visibility polygon (world px)
const SEG_IDX = new Int32Array(16384);
const POLY = new Float32Array(16384);
const LIT = new Float32Array(16384);      // the same without the map border as an occluder: only for the light on the fog layer
let litN = 0;
let polyN = 0, polyX = NaN, polyY = NaN, polyR = 0, polyMap = null, polyVer = -1, polySegs = null;
let pbx0 = 0, pby0 = 0, pbx1 = 0, pby1 = 0;

// wisps (world px)
const wX = new Float32Array(WN), wY = new Float32Array(WN), wS = new Float32Array(WN), wA = new Float32Array(WN);
const wRot = new Float32Array(WN), wV = new Float32Array(WN), wPh = new Float32Array(WN);
const wK = new Uint8Array(WN), wL = new Uint8Array(WN);
let wCount = 0, wispsReady = false, wispHeavy = false;

// sight of this frame (raid.view, else the weather): range all round the cone, reach and half angle of the scope's wedge,
// how much it is "looking through glass" (0..1), and the farthest of all incl. a thermal device
let sR = 560, sR2 = 560, sHalf = SCOPE_REF, sZk = 0, sReach = 560;

// lights of this frame: FX.lights and whatever burns in the world. LIN: 0 outside the polygon, 1 inside; LG: how much its colour
// tints ground and fog (a flash hardly has time to, a fire does)
const LMAX = 64;
const LX = new Float32Array(LMAX), LY = new Float32Array(LMAX), LR = new Float32Array(LMAX), LI = new Float32Array(LMAX);
const LC = new Array(LMAX).fill('#ffd08c');
const LIN = new Uint8Array(LMAX), LG = new Float32Array(LMAX);
let nLgt = 0;
const lampK = new Float32Array(256);      // weapon lamps: how far each one is faded in, by actor id
const lampL = new Float32Array(256);      // and how long its beam is (walls), px
const glimK = new Float32Array(256);      // people beyond the sight on whom a light falls: how plain their outline is, by actor id
let beamN = null;                         // the beam of the lighthouse in this frame, when any of it is in view

// sprites
let SPR = null;
const glowCache = new Map();

// timing
let lastT = 0, frameDt = 0;
let after = null;               // runs after every drawn frame (onDrawn)
// Render.stats: a live object (main reads Render.stats.ms) that is also callable: Render.stats() → plain snapshot.
const stats = Object.assign(function snapshot() { return Object.assign({}, stats); }, {
  ms: 0, dpr: 1, fps: 0, q: 'med', qUser: 'med', autoDown: 0, slow: 0,
  chunks: 0, slots: 0, slotCap: 0, chunkPx: 0, chunkMB: 0, painted: 0, repaints: 0, poly: 0,
});
const debug = {
  fog: true, fogLayer: true, wisps: true, adapt: true, prof: false, dpr: 0,
  /** dev: cached static chunk canvas (i, j) or null, and the current chunk geometry */
  chunkAt: (i, j) => { i += cPad; j += cPad; const s = i >= 0 && j >= 0 && i < cCols && j < cRows ? cGrid[j * cCols + i] : null; return s && !s.dirty ? s.cv : null; },
  view: () => ({ S, ox, oy, chunkD, chunkN, W, H, dpr, zoom }),
};

/* ============================================================================================ sprites */
// view cone pointing east (+x): soft angular edges × radial falloff toward the range limit
function coneAlpha(r, dx, dy) {
  if (r >= 1) return 0;
  const rad = 1 - sstep((r - 0.7) / 0.3);
  if (r < 0.04) return rad;
  const th = Math.abs(Math.atan2(dy, dx));
  return (1 - sstep((th - CONE_HALF + CONE_SOFT) / (2 * CONE_SOFT))) * rad;
}
const dimAlpha = (r) => 1 - sstep((r - 0.6) / 0.4);
const hazeAlpha = (r) => sstep((r - 0.42) / 0.38) * (1 - sstep((r - 0.82) / 0.18));
// wedge of a scope pointing east: apex at the left edge, as wide as SCOPE_REF; drawn narrower for a stronger scope
function wedgeAlpha(r, dx, dy) {
  const x = (dx + 1) / 2, y = dy * Math.tan(SCOPE_REF + SCOPE_SOFT);
  const l = Math.sqrt(x * x + y * y);
  if (l >= 1) return 0;
  const th = Math.abs(Math.atan2(y, x));
  return (1 - sstep((th - SCOPE_REF + SCOPE_SOFT) / (2 * SCOPE_SOFT))) * (1 - sstep((l - 0.82) / 0.18));
}
const cutAlpha = (r) => (r >= 1 ? 0 : (1 - r * r) * (1 - r * r));
const glowAlpha = (r) => (r >= 1 ? 0 : Math.pow(1 - r, 1.7));

/** Soft, streaky fog wisp (elongated along the wind), pale mist colour, alpha from fractal value noise. */
function wispSprite(seed) {
  const w = 160, h = 112;
  const c = makeCanvas(w, h), x2 = c.getContext('2d');
  const img = x2.createImageData(w, h), d = img.data;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const ex = (x + 0.5) / w * 2 - 1, ey = (y + 0.5) / h * 2 - 1;
      const e = 1 - (ex * ex + ey * ey);
      let a = 0;
      if (e > 0) {
        const n = fbm(x / w * 2.4 + seed * 3.7, y / h * 3.4 + seed * 1.3, seed * 31);
        a = clamp((n - 0.33) * 2.1, 0, 1) * Math.pow(e, 1.25);
      }
      const i = (y * w + x) * 4;
      d[i] = 186; d[i + 1] = 200; d[i + 2] = 194; d[i + 3] = a * 255;
    }
  }
  x2.putImageData(img, 0, 0);
  return c;
}

let airReady = false, freshN = 0;   // airReady: the pictures of haze.js and thrown.js are there
/**
 * Everything that is painted once has to be painted (again): at the start, and when the tab comes back, because iOS may have
 * thrown it away. The air takes a slow phone a second and is only needed in a raid, so it is painted a little later and one
 * piece at a time; a raid that is running or starts earlier builds what is missing with its next frame.
 */
function freshPictures() {
  SPR = null; airReady = false; markDpr = 0;
  forgetFigures(); FX.forget();
  const n = ++freshN, then = (ms, fn) => setTimeout(() => { if (!SPR && n === freshN) fn(); }, ms);
  then(900, () => { HZ.build(); then(60, () => { TH.build(); airReady = true; then(60, buildSprites); }); });
}
function buildSprites() {
  glowCache.clear();
  try {
    const wisps = [];
    for (let k = 0; k < WISP_SPRITES; k++) wisps.push(wispSprite(k + 1));
    SPR = {
      cone: alphaSprite(320, coneAlpha, 0, 0, 0),
      dim: alphaSprite(192, dimAlpha, 0, 0, 0),
      haze: alphaSprite(192, hazeAlpha, 152, 170, 163),
      cut: alphaSprite(96, cutAlpha, 0, 0, 0),
      wedge: alphaSprite(256, wedgeAlpha, 0, 0, 0, 128),
      wisps,
    };
    if (!airReady) { HZ.build(); TH.build(); airReady = true; }
  } catch (e) {
    SPR = null;
    try { console.error('[render] sprites', e); } catch (_) { /* ignore */ }
  }
}

/** Additive glow sprite in a light's colour (built once per colour string, at most a handful). */
function glowFor(col) {
  const key = typeof col === 'string' ? col : '#ffd08c';
  let s = glowCache.get(key);
  if (s) return s;
  let r = 255, g = 208, b = 140;
  try {
    const c1 = makeCanvas(1, 1), x1 = c1.getContext('2d');
    x1.fillStyle = key; x1.fillRect(0, 0, 1, 1);
    const px = x1.getImageData(0, 0, 1, 1).data;
    r = px[0]; g = px[1]; b = px[2];
  } catch (e) { /* default colour */ }
  s = alphaSprite(96, glowAlpha, r, g, b);
  if (glowCache.size < 24) glowCache.set(key, s);
  return s;
}

/* ============================================================================================ fog layer */
function attachFog() {
  fogLayer = false; fogShown = false; fogCssW = -1; fogCssH = -1;
  if (!F || !cv || !cv.parentNode || debug.fogLayer === false) return;
  try {
    const st = F.style;
    st.position = 'absolute'; st.left = '0'; st.top = '0'; st.zIndex = '1';
    st.pointerEvents = 'none'; st.display = 'none';
    F.className = 'fog-cv';
    F.setAttribute('aria-hidden', 'true');
    if (F.parentNode !== cv.parentNode || F.previousSibling !== cv) cv.parentNode.insertBefore(F, cv.nextSibling);
    fogLayer = true;
  } catch (e) { fogLayer = false; }
}
function showFog(on) {
  if (!fogLayer || fogShown === on || !F) return;
  fogShown = on;
  F.style.display = on ? 'block' : 'none';
}
/** dev: switch between the compositor layer and the in-canvas composite (debug.fogLayer). */
function syncFogMode() {
  const want = debug.fogLayer !== false && !!(F && cv && cv.parentNode);
  if (want === fogLayer) return;
  if (want) attachFog();
  else { showFog(false); fogLayer = false; if (F) { F.style.width = ''; F.style.height = ''; } }
  needResize = true;
}

/* ============================================================================================ sizing */
function readSize() {
  if (!cv) return false;
  let w = 0, h = 0;
  try { const r = cv.getBoundingClientRect(); w = r.width; h = r.height; } catch (e) { w = 0; h = 0; }
  if (!(w > 1 && h > 1)) return false;
  let dev = 1;
  try { dev = window.devicePixelRatio || 1; } catch (e) { dev = 1; }
  const d = debug.dpr > 0 ? debug.dpr : Math.min(qual.dpr < 1 ? qual.dpr : Math.max(1, Math.min(dev, qual.dpr)), Math.sqrt(qual.px / (w * h)));
  cssW = w; cssH = h; dpr = d; side = sideOf(w, h);
  const nw = Math.max(1, Math.round(w * d)), nh = Math.max(1, Math.round(h * d));
  if (cv.width !== nw || cv.height !== nh) {
    cv.width = nw; cv.height = nh;
    aqReset(Math.max(aqWarm, AQ_WARMUP));   // repainting the chunks for the new size is not a slow device
  }
  W = nw; H = nh;

  // zoom: see viewZoom (portrait ~520 world px across the short side, landscape wider); S quantised so that a
  // chunk is an integer number of device px
  const z0 = viewZoom(w, h);
  const s0 = z0 * d;
  let n = CHUNK_TILES;
  while (n > 4 && n * T * s0 > CHUNK_MAX_PX) n >>= 1;
  const cd = Math.max(8, Math.round(n * T * s0 / 4) * 4);   // ×4: a 128 world px FX decal chunk is whole device px too
  if (n !== chunkN || cd !== chunkD) { chunkN = n; chunkD = cd; resetChunks(); }
  S = cd / (n * T);
  zoom = S / d;

  // fog buffer: its resolution follows CSS px (1/2, 'low' 1/4), not device px -- the fog is soft anyway and
  // its passes are fill-rate bound, so a dpr-2 canvas must not quadruple their cost
  fogDiv = Math.max(qual.fog, Math.sqrt(w * h / FOG_PX)) * d;
  const nfw = Math.max(1, Math.ceil(W / fogDiv)), nfh = Math.max(1, Math.ceil(H / fogDiv));
  if (F && (F.width !== nfw || F.height !== nfh)) { F.width = nfw; F.height = nfh; }
  fw = nfw; fh = nfh;
  if (fogLayer) {
    const fcw = fw * fogDiv / d, fch = fh * fogDiv / d;   // CSS px; ≥ the canvas (the screen clips the rest)
    if (fcw !== fogCssW || fch !== fogCssH) { fogCssW = fcw; fogCssH = fch; F.style.width = fcw + 'px'; F.style.height = fch + 'px'; }
  }
  stats.dpr = d;
  needResize = false;
  return true;
}

/* ============================================================================================ static chunks */
function resetChunks() {
  for (let k = 0; k < slots.length; k++) {
    const s = slots[k];
    s.ci = -1; s.dirty = true; s.used = 0;
    if (s.cv.width !== chunkD || s.cv.height !== chunkD) { s.cv.width = chunkD; s.cv.height = chunkD; }
  }
  cPad = Math.ceil(EDGE_T / chunkN);
  cCols = curMap ? Math.ceil(curMap.w / chunkN) + 2 * cPad : 0;
  cRows = curMap ? Math.ceil(curMap.h / chunkN) + 2 * cPad : 0;
  const n = cCols * cRows;
  if (cGrid.length !== n) cGrid = new Array(n);
  for (let k = 0; k < n; k++) cGrid[k] = null;
}

function freeChunks() {
  for (let k = 0; k < slots.length; k++) { const s = slots[k]; s.cv.width = 1; s.cv.height = 1; }
  slots.length = 0;
  for (let k = 0; k < cGrid.length; k++) cGrid[k] = null;
}

function markAllDirty() { for (let k = 0; k < slots.length; k++) slots[k].dirty = true; }

/** Mark the chunks whose painting can see tile (tx, ty) (neighbours + 1-tile prop overhang). */
function dirtyAround(tx, ty) {
  if (!cCols) return;
  const i0 = Math.max(0, Math.floor((tx - 2) / chunkN) + cPad), i1 = Math.min(cCols - 1, Math.floor((tx + 2) / chunkN) + cPad);
  const j0 = Math.max(0, Math.floor((ty - 2) / chunkN) + cPad), j1 = Math.min(cRows - 1, Math.floor((ty + 2) / chunkN) + cPad);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const s = cGrid[j * cCols + i]; if (s) s.dirty = true; }
}

/** map.version moved on: diff the tiles and repaint only the chunks around changed tiles. */
function syncVersion(map) {
  const tiles = map.tiles;
  if (tilesCopy && tiles && tilesCopy.length === tiles.length && map.w > 0) {
    for (let i = 0; i < tiles.length; i++) {
      if (tiles[i] !== tilesCopy[i]) { tilesCopy[i] = tiles[i]; dirtyAround(i % map.w, (i / map.w) | 0); }
    }
  } else {
    markAllDirty();
    tilesCopy = tiles ? new Uint8Array(tiles) : null;
  }
  paintedVer = map.version;
  polyMap = null;
}

/**
 * The map as its art continues beyond the border: sea tiles stay sea, land repeats the ground just inside the wall or
 * fence, roughened into gravel, grass and trees with the distance (roads run on). Stable per tile, no state.
 */
function outskirts(map) {
  const w = map.w, h = map.h;
  const ground = (x, y, dx, dy) => {   // first floor from the border inwards
    for (let i = 0; i < 6; i++) { const c = map.charAt(x + dx * i, y + dy * i); if (c && '",.:'.includes(c)) return c; if (c && '_=+'.includes(c)) return '.'; }
    return ':';
  };
  const side = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const N = side(w, (x) => ground(x, 0, 0, 1)), Z = side(w, (x) => ground(x, h - 1, 0, -1));
  const O = side(h, (y) => ground(0, y, 1, 0)), E = side(h, (y) => ground(w - 1, y, -1, 0));
  const charAt = (tx, ty) => {
    if (tx >= 0 && ty >= 0 && tx < w && ty < h) return map.charAt(tx, ty);
    const x = clamp(tx, 0, w - 1), y = clamp(ty, 0, h - 1), dx = Math.abs(tx - x), dy = Math.abs(ty - y);
    if (map.charAt(x, y) === '~') return '~';
    const c = dx > dy ? (tx < 0 ? O : E)[y] : (ty < 0 ? N : Z)[x], d = Math.max(dx, dy), k = hash2(tx, ty, 5);
    if (c === ',' || d < 1 + 3 * k) return c;
    return d > 1 && hash2(tx, ty, 6) < 0.08 ? 'T' : k < 0.4 ? '"' : ':';
  };
  artMap = { w, h, tile: map.tile, def: map.def, charAt, floorChar: (tx, ty) => map.floorChar(tx, ty), get version() { return map.version; } };
  seaMap = { tile: map.tile, charAt };
}
/** Beyond the border the fog thickens until nothing is left of sea and ground (g in world px). */
function fogBank(g, map) {
  const mw = map.w * T, mh = map.h * T, D = EDGE_T * T, far = 2 * CHUNK_TILES * T;
  for (let k = 0; k < 4; k++) {
    const x = k === 0 ? 0 : k === 1 ? mw : 0, y = k === 2 ? 0 : k === 3 ? mh : 0, sx = k === 0 ? -1 : k === 1 ? 1 : 0, sy = k === 2 ? -1 : k === 3 ? 1 : 0;
    const q = g.createLinearGradient(x, y, x + sx * D, y + sy * D);
    q.addColorStop(0, BANK_RGB + '0)'); q.addColorStop(0.3, BANK_RGB + '0.34)'); q.addColorStop(0.65, BANK_RGB + '0.82)'); q.addColorStop(1, BANK_RGB + '1)');
    g.fillStyle = q;
    g.fillRect(sx < 0 ? -far : sx > 0 ? mw : -far, sy < 0 ? -far : sy > 0 ? mh : -far, sx ? far : mw + 2 * far, sy ? far : mh + 2 * far);
  }
}

/** Chunk canvases are opaque: opaque blits are plain copies, no blending. */
function chunkCtx(c) {
  let g = null;
  try { g = c.getContext('2d', { alpha: false }); } catch (e) { g = null; }
  return g || c.getContext('2d');
}

let ki0 = 0, ki1 = -1, kj0 = 0, kj1 = -1;   // chunk rect kept warm this frame: the visible chunks + one ring
function inKeep(ci) {
  const i = ci % cCols, j = (ci / cCols) | 0;
  return i >= ki0 && i <= ki1 && j >= kj0 && j <= kj1;
}

/** Slot for chunk ci. LRU victim: never a chunk shown this frame, preferably one outside the visible + ring zone.
 *  A prefetch (force = false) never evicts inside that zone, so a ring larger than the spare slots cannot thrash. */
function getSlot(ci, cap, force) {
  const have = cGrid[ci];
  if (have) return have;
  let pick = null;
  if (slots.length < cap) {
    const c = makeCanvas(chunkD, chunkD);
    pick = { cv: c, cx: chunkCtx(c), ci: -1, dirty: true, used: 0 };
    slots.push(pick);
  } else {
    let pOut = null, pIn = null;
    for (let k = 0; k < slots.length; k++) {
      const s = slots[k];
      if (s.used === frameNo) continue;
      if (s.ci >= 0 && inKeep(s.ci)) { if (!pIn || s.used < pIn.used) pIn = s; } else if (!pOut || s.used < pOut.used) pOut = s;
    }
    pick = pOut || (force ? pIn : null);
    if (!pick) {
      if (!force) return null;
      const c = makeCanvas(chunkD, chunkD);
      pick = { cv: c, cx: chunkCtx(c), ci: -1, dirty: true, used: 0 };
      slots.push(pick);
    }
    if (pick.ci >= 0 && cGrid[pick.ci] === pick) cGrid[pick.ci] = null;
  }
  pick.ci = ci; pick.dirty = true;
  cGrid[ci] = pick;
  return pick;
}

function paintSlot(s, map) {
  const i = s.ci % cCols - cPad, j = ((s.ci / cCols) | 0) - cPad;
  const tx0 = i * chunkN, ty0 = j * chunkN;
  const g = s.cx;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = BASE_FLOOR;
  g.fillRect(0, 0, chunkD, chunkD);
  g.setTransform(S, 0, 0, S, -i * chunkD, -j * chunkD);
  try { if (typeof SP.paintTiles === 'function') SP.paintTiles(g, artMap || map, tx0, ty0, chunkN, chunkN); } catch (e) { /* sprites never throw */ }
  if (tx0 < 0 || ty0 < 0 || tx0 + chunkN > map.w || ty0 + chunkN > map.h) fogBank(g, map);
  g.setTransform(1, 0, 0, 1, 0, 0);
  s.dirty = false;
  paints++;
  stats.repaints++;
}

/** Give back the memory of chunk canvases beyond the cache size that have not been shown for ~2 s
 *  (one per frame; also shrinks the cache after an orientation or quality change). */
function trimSlots(cap) {
  if (slots.length <= cap) return;
  let k0 = -1, u = frameNo - 120;
  for (let k = 0; k < slots.length; k++) { const s = slots[k]; if (s.used < u) { u = s.used; k0 = k; } }
  if (k0 < 0) return;
  const s = slots[k0];
  if (s.ci >= 0 && cGrid[s.ci] === s) cGrid[s.ci] = null;
  s.cv.width = 1; s.cv.height = 1;
  slots[k0] = slots[slots.length - 1];
  slots.length--;
}

function drawStatic(map, t0) {
  const g = ctx;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  // one opaque fill of the whole canvas first: the browser then discards the previous frame instead of
  // copying it (copy-on-write after the compositor's snapshot), and it is the closed fog bank beyond the last chunk
  g.fillStyle = BANK;
  g.fillRect(0, 0, W, H);
  if (!cCols) return;
  const gx = ox - cPad * chunkD, gy = oy - cPad * chunkD;   // device px of the first chunk
  const i0 = Math.max(0, Math.floor(-gx / chunkD)), i1 = Math.min(cCols - 1, Math.floor((W - 1 - gx) / chunkD));
  const j0 = Math.max(0, Math.floor(-gy / chunkD)), j1 = Math.min(cRows - 1, Math.floor((H - 1 - gy) / chunkD));
  if (i1 < i0 || j1 < j0) return;
  // cache size from the most chunks this canvas can ever show (+6 ring), not from this frame's count: a camera
  // swinging over a chunk edge (aim look-ahead) must not trim and repaint the same chunks over and over
  const cap = Math.max(LRU_MIN, (Math.ceil(W / chunkD) + 1) * (Math.ceil(H / chunkD) + 1) + 6);
  ki0 = i0 - 1; ki1 = i1 + 1; kj0 = j0 - 1; kj1 = j1 + 1;
  let shown = 0;
  for (let j = j0; j <= j1; j++) {
    for (let i = i0; i <= i1; i++) {
      const s = getSlot(j * cCols + i, cap, true);
      s.used = frameNo;
      if (s.dirty) paintSlot(s, map);
      g.drawImage(s.cv, gx + i * chunkD, gy + j * chunkD);
      shown++;
    }
  }
  stats.chunks = shown;
  // prefetch one ring chunk per frame (nearest to where the camera is heading) while the frame is cheap
  if (paints === 0 && performance.now() - t0 < 5) {
    const hx = camX + lookX * 2, hy = camY + lookY * 2;
    let best = -1, bestD = Infinity;
    for (let j = j0 - 1; j <= j1 + 1; j++) {
      if (j < 0 || j >= cRows) continue;
      for (let i = i0 - 1; i <= i1 + 1; i++) {
        if (i < 0 || i >= cCols || (i >= i0 && i <= i1 && j >= j0 && j <= j1)) continue;
        const ci = j * cCols + i, s = cGrid[ci];
        if (s && !s.dirty) continue;
        const cx = (i - cPad + 0.5) * chunkN * T - hx, cy = (j - cPad + 0.5) * chunkN * T - hy;
        const d = cx * cx + cy * cy;
        if (d < bestD) { bestD = d; best = ci; }
      }
    }
    if (best >= 0) {
      const s = getSlot(best, cap, false);
      if (s) { s.used = frameNo; if (s.dirty) paintSlot(s, map); }
    }
  }
  trimSlots(cap);
  stats.slots = slots.length; stats.slotCap = cap; stats.chunkPx = chunkD;
  stats.chunkMB = Math.round(slots.length * chunkD * chunkD * 4 / 104857.6) / 10;
}

/* ============================================================================================ visibility */
function updatePoly(map, x, y, R) {
  if (x === polyX && y === polyY && R === polyR && map === polyMap && map.version === polyVer && map.segs === polySegs) return;
  polyX = x; polyY = y; polyR = R; polyMap = map; polyVer = map.version; polySegs = map.segs;
  let n = 0;
  litN = 0;
  try {
    const cnt = map.segsNear(x, y, R, SEG_IDX), sg = map.segs, mw = map.w * T, mh = map.h * T;
    n = visibilityPolygon(sg, SEG_IDX, cnt, x, y, R, POLY);
    let m = 0;   // the border lines (open sea, fences) hide nothing: without them the light runs on beyond the map
    for (let k = 0; k < cnt; k++) {
      const o = SEG_IDX[k] * 4, a = sg[o], b = sg[o + 1];
      if (!((a === sg[o + 2] && (a === 0 || a === mw)) || (b === sg[o + 3] && (b === 0 || b === mh)))) SEG_IDX[m++] = SEG_IDX[k];
    }
    if (m < cnt) litN = visibilityPolygon(sg, SEG_IDX, m, x, y, R, LIT);
  } catch (e) { n = 0; }
  if (!(n >= 3)) { // degrade gracefully: the whole sight square
    POLY[0] = x - R; POLY[1] = y - R; POLY[2] = x + R; POLY[3] = y - R;
    POLY[4] = x + R; POLY[5] = y + R; POLY[6] = x - R; POLY[7] = y + R;
    n = 4;
  }
  polyN = n;
  let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
  for (let k = 0; k < n; k++) {
    const px = POLY[2 * k], py = POLY[2 * k + 1];
    if (px < a) a = px; if (px > c) c = px; if (py < b) b = py; if (py > d) d = py;
  }
  pbx0 = a; pby0 = b; pbx1 = c; pby1 = d;
  stats.poly = n;
}

function inPoly(x, y) {
  if (x < pbx0 || x > pbx1 || y < pby0 || y > pby1) return false;
  return pointInPolygon(x, y, POLY, polyN);
}

/** Is this spot in sight? The polygon reaches as far as the scope or the thermal device, the eye only inside its own range. */
function sees(x, y) {
  if (!inPoly(x, y)) return false;
  const p = curRaid.player, dx = x - p.x, dy = y - p.y;
  if (dx <= sR && dx >= -sR && dy <= sR && dy >= -sR) return true;
  if (!(sR2 > sR) || dx * dx + dy * dy > sR2 * sR2) return false;
  let da = Math.abs(Math.atan2(dy, dx) - (p.face || 0)) % TAU;
  if (da > Math.PI) da = TAU - da;
  return da <= sHalf + 0.03;
}

const inView = (x, y, m) => x > vx0 - m && x < vx1 + m && y > vy0 - m && y < vy1 + m;

function extractVisible(ex, p) {
  const x0 = ex.x, y0 = ex.y, x1 = ex.x + ex.w, y1 = ex.y + ex.h;
  if (x1 < pbx0 || x0 > pbx1 || y1 < pby0 || y0 > pby1) return false;
  if (x1 < vx0 || x0 > vx1 || y1 < vy0 || y0 > vy1) return false;
  if (sees(clamp(p.x, x0 + 3, x1 - 3), clamp(p.y, y0 + 3, y1 - 3))) return true;
  if (sees((x0 + x1) * 0.5, (y0 + y1) * 0.5)) return true;
  return sees(x0 + 6, y0 + 6) || sees(x1 - 6, y0 + 6) || sees(x0 + 6, y1 - 6) || sees(x1 - 6, y1 - 6);
}

/* ============================================================================================ camera */
function updateCamera(raid, dt) {
  const p = raid.player, map = raid.map;
  const st = Input && Input.state;
  let tx = 0, ty = 0, kLook = 3.2;
  if (st && st.mouse && st.mouse.active && !st.touch && raid.state === 'play' && !p.dead) {
    // mouse: lead toward the cursor (screen offset from the view centre → world px)
    // with the right button held (aimActive) it looks farther ahead
    const k = st.aimActive ? 0.45 : 0.3, far = st.aimActive ? LOOK_MOUSE_AIM : LOOK_MOUSE;
    tx = (st.mouse.x - cssW * 0.5) / zoom * k;
    ty = (st.mouse.y - cssH * 0.5) / zoom * k;
    const l = Math.sqrt(tx * tx + ty * ty);
    if (l > far) { tx *= far / l; ty *= far / l; }
    kLook = 4.5;
  } else if (p.down) {
    // whoever lies there cannot aim, and what comes may come from anywhere: he stays in the middle, and the words beside him
  } else if (st && st.aimActive && st.aimMag > 0.12 && !p.dead) {
    const L = st.fire ? LOOK_FIRE : LOOK_AIM + (LOOK_AIM_FULL - LOOK_AIM) * clamp((st.aimMag - 0.12) / 0.5, 0, 1);
    tx = Math.cos(p.aim) * L; ty = Math.sin(p.aim) * L;
    kLook = 3.6;
  } else if (st && st.touch && p.sinceShot < 0.9 && !p.dead) {
    // just after a tap-shot (player.js snaps p.aim to the target and fires): lead toward it like the aim stick
    tx = Math.cos(p.aim) * LOOK_AIM; ty = Math.sin(p.aim) * LOOK_AIM;
    kLook = 3.6;
  } else if (!p.dead) {
    const L = p.moving ? (p.sprinting ? LOOK_MOVE * 1.4 : LOOK_MOVE) : LOOK_IDLE;
    tx = Math.cos(p.face) * L; ty = Math.sin(p.face) * L;
    kLook = 2.2;
  }
  // through a scope: far enough that the end of the wedge comes into the picture, never more than half the half view
  if (sZk > 0 && !p.dead) {
    const c = Math.cos(p.face), s = Math.sin(p.face), hw = (cssW * 0.5 - side) / zoom, hh = cssH * 0.5 / zoom;
    const nx = Math.min(hw * 0.52, Math.abs(c) * sR2 + 40 - hw), ny = Math.min(hh * 0.6, Math.abs(s) * sR2 + 40 - hh);
    if (nx > tx * Math.sign(c)) tx = nx * Math.sign(c);
    if (ny > ty * Math.sign(s)) ty = ny * Math.sign(s);
    kLook = 3.2;
  }
  // anisotropic: full lead sideways, the vertical lead keeps the player clear of the HUD's top band and weapon card
  bandTopNow = camSnap || !(dt > 0) ? bandT : bandTopNow + (bandT - bandTopNow) * (1 - Math.exp(-5 * dt));
  lookLimits(cssH, zoom, bandTopNow, bandB, LIM);
  if (ty < -LIM[0]) ty = -LIM[0]; else if (ty > LIM[1]) ty = LIM[1];
  if (camSnap) {
    ancX = p.x; ancY = p.y; lookX = tx; lookY = ty;
    camSnap = false;
  } else if (dt > 0) {
    const a = 1 - Math.exp(-kLook * dt), b = 1 - Math.exp(-14 * dt);
    lookX += (tx - lookX) * a; lookY += (ty - lookY) * a;
    ancX += (p.x - ancX) * b; ancY += (p.y - ancY) * b;
  }
  if (lookY < -LIM[0]) lookY = -LIM[0]; else if (lookY > LIM[1]) lookY = LIM[1];   // band changed (rotation)
  let cx = ancX + lookX, cy = ancY + lookY;
  // stay over the map: at most CAM_EDGE of the half view beyond its edge (spawns sit on the map edge, the
  // player must not end up under the thumb controls); outside the map is drawn as fog
  const hw = (cssW * 0.5 - side) / zoom, hh = cssH * 0.5 / zoom;
  const mx = hw * CAM_EDGE, my = hh * CAM_EDGE;
  const mw = map.w * T, mh = map.h * T;
  if (mw + 2 * mx <= 2 * hw) cx = mw * 0.5; else cx = clamp(cx, hw - mx, mw + mx - hw);
  if (mh + 2 * my <= 2 * hh) cy = mh * 0.5;
  else {
    // at the northern edge a band past the middle lets the view go on, as far as the surroundings are painted
    const top = LIM[1] < 0 ? Math.min(hh - my, Math.max(p.y + LIM[1], hh - cPad * chunkN * T)) : hh - my;
    cy = clamp(cy, top, mh + my - hh);
  }
  camX = cx; camY = cy;
  let cam = raid.cam;
  if (!cam) cam = raid.cam = { x: 0, y: 0, zoom: 1, vw: 1, vh: 1 };
  cam.x = cx; cam.y = cy; cam.zoom = zoom; cam.vw = cssW; cam.vh = cssH;
  let shx = 0, shy = 0;
  try { const sh = FX.getShake(); if (sh) { shx = sh.x || 0; shy = sh.y || 0; } } catch (e) { /* no shake */ }
  ox = Math.round(W * 0.5 - cx * S + shx * dpr);
  oy = Math.round(H * 0.5 - cy * S + shy * dpr);
  const cut = side ? (side - SIDE_FOG / 2) * dpr : 0;   // nothing is painted under closed fog
  vx0 = (cut - ox) / S; vy0 = -oy / S; vx1 = (W - cut - ox) / S; vy1 = (H - oy) / S;
}

/* ============================================================================================ wisps */
function initWisps(raid) {
  const heavy = !!(raid && raid.cond && raid.cond.fog === 'heavy');
  wispHeavy = heavy;
  const nA = Math.min(WN, Math.round(qual.wA * (heavy ? 1.5 : 1)));
  const nB = Math.min(WN - nA, Math.round(qual.wB * (heavy ? 1.6 : 1)));
  wCount = nA + nB;
  const hw = Math.max(300, cssW * 0.5 / zoom), hh = Math.max(240, cssH * 0.5 / zoom);
  for (let k = 0; k < wCount; k++) {
    const b = k >= nA ? 1 : 0;
    wL[k] = b;
    wS[k] = b ? 420 + Math.random() * 380 : 280 + Math.random() * 360;
    wA[k] = b ? (heavy ? 0.1 : 0.055) * (0.7 + Math.random() * 0.6) : (heavy ? 0.3 : 0.22) * (0.65 + Math.random() * 0.7);
    wX[k] = camX + (Math.random() * 2 - 1) * (hw + wS[k] * 0.6);
    wY[k] = camY + (Math.random() * 2 - 1) * (hh + wS[k] * 0.6);
    wRot[k] = (Math.random() - 0.5) * 0.45;
    wV[k] = 0.55 + Math.random() * 0.9;
    wPh[k] = Math.random() * TAU;
    wK[k] = (Math.random() * WISP_SPRITES) | 0;
  }
  wispsReady = true;
}

function updateWisps(dt) {
  const hw = cssW * 0.5 / zoom, hh = cssH * 0.5 / zoom;
  for (let k = 0; k < wCount; k++) {
    if (dt > 0) { wX[k] += WIND_X * wV[k] * dt; wY[k] += WIND_Y * wV[k] * dt; }
    const par = wL[k] ? PAR_B : 1, s = wS[k] * 0.6;
    const ex = hw / par + s, ey = hh / par + s;
    const rx = wX[k] - camX, ry = wY[k] - camY;
    if (rx > ex) wX[k] -= 2 * ex; else if (rx < -ex) wX[k] += 2 * ex;
    if (ry > ey) wY[k] -= 2 * ey; else if (ry < -ey) wY[k] += 2 * ey;
  }
}

function drawWisps(f, layer, fs, fx, fy, t, aMul) {
  if (!SPR || !debug.wisps) return;
  const par = layer ? PAR_B : 1;
  for (let k = 0; k < wCount; k++) {
    if (wL[k] !== layer) continue;
    const x = camX + (wX[k] - camX) * par, y = camY + (wY[k] - camY) * par;
    const s = wS[k];
    if (x + s < vx0 || x - s > vx1 || y + s < vy0 || y - s > vy1) continue;
    let a = wA[k] * aMul * (0.72 + 0.28 * Math.sin(t * 0.33 + wPh[k]));
    if (a <= 0.004) continue;
    if (a > 1) a = 1;
    const c = Math.cos(wRot[k]) * fs, sn = Math.sin(wRot[k]) * fs;
    f.setTransform(c, sn, -sn, c, fx + x * fs, fy + y * fs);
    f.globalAlpha = a;
    f.drawImage(SPR.wisps[wK[k]], -s * 0.5, -s * 0.35, s, s * 0.7);
  }
  f.globalAlpha = 1;
}

/* ============================================================================================ fog / light */
function tideK(raid) {
  const td = raid.tide;
  if (td && td.t >= 0) return 0.25 + 0.75 * sstep(td.t / 25);
  const left = raid.timeLeft;
  if (raid.state === 'play' && left < 40 && left >= 0) return (40 - left) / 40 * 0.22;
  return 0;
}

function punchMemory(raid, f, fs, fx, fy) {
  const cs = raid.containers;
  if (!cs || !cs.length) return;
  // the outlines themselves are drawn crisp on the game canvas (drawMemory); here the fog over them is thinned
  // along the same corner brackets (≥ 1.6 fog px wide) so they read through the darkness as before
  f.setTransform(fs, 0, 0, fs, fx, fy);
  f.globalCompositeOperation = 'destination-out';
  f.lineWidth = Math.max(4.5, 1.6 / fs);
  f.lineCap = 'round'; f.lineJoin = 'round';
  for (let pass = 0; pass < 2; pass++) {
    let any = false;
    f.beginPath();
    for (let k = 0; k < cs.length; k++) {
      if (!seenC[k] || visC[k]) continue;
      const c = cs[k];
      if (!c || !inView(c.x, c.y, 24)) continue;
      const empty = !!(c.searched && c.grid && c.grid.items && c.grid.items.length === 0);
      if ((pass === 1) !== empty) continue;
      bracketPath(f, c.x, c.y);
      any = true;
    }
    if (any) { f.globalAlpha = pass ? 0.5 : 0.8; f.stroke(); }
  }
  f.globalCompositeOperation = 'source-over';
  f.globalAlpha = 1;
  f.lineCap = 'butt'; f.lineJoin = 'miter';
}

/** Preview of a throw: ring and arc are drawn crisp under the fog layer, here the dark over them is taken away. */
function punchThrow(f, p, at, fs, fx, fy) {
  f.setTransform(fs, 0, 0, fs, fx, fy);
  f.globalCompositeOperation = 'destination-out';
  f.lineCap = 'round';
  f.globalAlpha = 0.85;
  f.lineWidth = Math.max(7, 2 / fs);
  f.beginPath(); f.arc(at.x, at.y, Math.max(10, at.r || 60), 0, TAU); f.stroke();
  TH.arcPath(f, p, at, 0); f.stroke();
  f.globalAlpha = 0.4;
  f.beginPath(); f.arc(at.x, at.y, Math.max(10, at.r || 60), 0, TAU); f.fill();
  f.globalCompositeOperation = 'source-over';
  f.globalAlpha = 1;
  f.lineCap = 'butt';
}

function bracketPath(g, cx, cy) {
  const x0 = cx - 11, y0 = cy - 11, x1 = cx + 11, y1 = cy + 11, q = 5;
  g.moveTo(x0, y0 + q); g.lineTo(x0, y0); g.lineTo(x0 + q, y0);
  g.moveTo(x1 - q, y0); g.lineTo(x1, y0); g.lineTo(x1, y0 + q);
  g.moveTo(x1, y1 - q); g.lineTo(x1, y1); g.lineTo(x1 - q, y1);
  g.moveTo(x0 + q, y1); g.lineTo(x0, y1); g.lineTo(x0, y1 - q);
}

/** raid.view → this frame's sight. Before the first step of a raid (and in the test pages) the weather alone counts. */
function readSight(raid) {
  const v = raid.view, r = (raid.cond && raid.cond.visRange) || 560;
  sR = v && v.R > 0 ? v.R : r;
  const z = v && v.zoom > 1 ? v.zoom : 1;
  sR2 = v && v.R2 > sR ? v.R2 : sR;               // a dark scope reaches farther even where it does not enlarge
  sHalf = v && v.half > 0 ? v.half : SCOPE_REF;
  sZk = clamp((z - 1.02) / 0.6, 0, 1);
  sReach = Math.max(sR, sR2, (v && v.heat) || 0);
}

/** Lights of this frame: flashes and sparks (FX.lights), burning ground, burning flares. */
function gatherLights(raid, p, t) {
  let n = 0;
  const L = FX.lights, m = L ? Math.min(L.length, LMAX) : 0;
  for (let k = 0; k < m; k++) {
    const l = L[k];
    if (l && l.i > 0.01 && l.r > 0 && lightAt(p, n, l.x, l.y, l.r, l.i)) { LG[n] = 1; LC[n++] = l.color; }
  }
  const cs = raid.clouds, still = calm();
  if (cs) for (let k = 0; k < cs.length && n < LMAX; k++) {
    const c = cs[k], fire = c.kind === 'fire';
    if (!fire && c.kind !== 'flare') continue;
    const on = Math.min(1, c.t / 0.25) * clamp((c.dur - c.t) / (fire ? 1.5 : 4), 0, 1);
    const fl = still ? 1 : 1 + 0.07 * Math.sin(t * 19 + c.id) + 0.05 * Math.sin(t * 31 + c.id * 2);
    if (lightAt(p, n, c.x, c.y, (fire ? c.r * 1.6 + 100 : c.R * 1.4) * (0.94 + 0.06 * fl), (fire ? 0.86 : 0.95) * on * fl)) { LG[n] = fire ? 1.6 : 2.1; LC[n++] = fire ? '#ff9c4a' : '#ff4c3a'; }
  }
  if (raid.map?.def?.tower && n < LMAX) {
    const tw = raid.map.def.tower, lx = (tw.x + tw.w / 2) * T, ly = (tw.y + tw.h / 2) * T;
    const night = raid.cond?.fog === 'night';
    if (lightAt(p, n, lx, ly, night ? 260 : 180, night ? 0.95 : 0.72)) { LG[n] = 1.7; LC[n++] = '#ffe29a'; }
  }
  nLgt = n;
}
function lightAt(p, n, x, y, r, i) {
  if (!(i > 0.01) || x + r < vx0 || x - r > vx1 || y + r < vy0 || y - r > vy1) return false;
  const dx = x - p.x, dy = y - p.y;
  LX[n] = x; LY[n] = y; LR[n] = r; LI[n] = i;
  LIN[n] = dx * dx + dy * dy < 3600 || inPoly(x, y) ? 1 : 0;
  return true;
}

/** How far a beam from (x, y) gets before a wall stops it. */
function beamLength(map, x, y, ang, len) {
  const c = Math.cos(ang), s = Math.sin(ang);
  if (map.raySight(x, y, x + c * len, y + s * len)) return len;
  let lo = 0, hi = len;
  for (let i = 0; i < 6; i++) { const m = (lo + hi) * 0.5; if (map.raySight(x, y, x + c * m, y + s * m)) lo = m; else hi = m; }
  return hi + 6;
}

/** How many px a lamp of this strength (1–3) lights in this weather: farther in the dark, less far in thick fog. */
export const lampLen = (lamp, cond) => (LAMP_LEN[lamp] || 0) * (cond?.lampMul || 1);

/**
 * Weapon lamps: whose beam is to be seen, and how strongly (lampK, lampL by actor id). A lamp gives its owner away: its
 * light is seen from farther off than the person, but not through walls or smoke.
 */
function updateLamps(raid, map, p, dt) {
  const acts = raid.actors, f = dt > 0 ? Math.min(1, dt * 9) : 0, reachMul = raid.cond?.fog === 'night' ? 1.85 : 1.5;
  for (let k = 0; k < acts.length; k++) {
    const a = acts[k], i = a.id & 255;
    if (!a.lamp && !(lampK[i] > 0)) continue;
    const lLen = lampLen(a.lamp, raid.cond);
    let want = 0;
    if (a.lamp && !a.dead && !a.swap && inView(a.x, a.y, lLen)) {
      if (a === p) want = raid.state === 'play' ? 1 : 0;
      else {
        const dx = a.x - p.x, dy = a.y - p.y, d = Math.sqrt(dx * dx + dy * dy);
        if (a.seenByPlayer && !a.warm) want = 1;
        else if (d < sR * reachMul && raid.los && raid.los(p.x, p.y, a.x, a.y)) want = 0.82 * (1 - sstep((d - sR) / (sR * (reachMul - 0.8))));
      }
      if (want > 0) lampL[i] = beamLength(map, a.x, a.y, a.aim, lLen);
    }
    lampK[i] += (want - lampK[i]) * (a.dead ? 1 : f);
    if (lampK[i] < 0.02) lampK[i] = 0;
  }
}

/**
 * How much light falls on somebody, 0..1: the lamp he carries, the lighthouse (b, only under the open sky) and the lamps of
 * the others. K and L: how plain each lamp is to be seen and how long its beam is, by actor id.
 */
export function lightOn(acts, a, open, b, K = lampK, L = lampL) {
  let v = a.lamp ? K[a.id & 255] : 0;
  if (b && open) v = Math.max(v, HZ.shaftAt(b.x, b.y, b.ang, b.len, a.x, a.y) * b.k * 1.8);
  for (let j = 0; j < acts.length; j++) {
    const o = acts[j], i = o.id & 255;
    if (K[i] > 0 && o !== a && o.lamp && !o.dead) v = Math.max(v, HZ.shaftAt(o.x, o.y, o.aim, L[i], a.x, a.y) * K[i] * 1.8);
  }
  return Math.min(1, v);
}

/**
 * A beam must not light an empty yard where somebody stands: on whom light falls, his outline is seen from beyond the sight
 * too, unless a wall or smoke is between. Only a picture: aiming and the people themselves go by raid.view as ever.
 */
function updateGlimpses(raid, map, p, dt) {
  const acts = raid.actors, n = acts.length, f = dt > 0 ? Math.min(1, dt * 8) : 0;
  for (let k = 0; k < n; k++) {
    const a = acts[k], i = a.id & 255;
    if (a === p) continue;
    if (a.seenByPlayer) { glimK[i] = -1; continue; }                       // whoever steps out of sight into light keeps his outline at once
    let want = 0;
    if (!a.dead && !p.dead && inView(a.x, a.y, 24)) {
      want = lightOn(acts, a, !roofed(map, a.x, a.y), beamN);
      if (want > 0 && !(want > 0.05 && raid.los && raid.los(p.x, p.y, a.x, a.y))) want = 0;
    }
    if (a.dead || glimK[i] < 0) glimK[i] = want; else glimK[i] += (want - glimK[i]) * f;
    if (glimK[i] < 0.03) glimK[i] = 0;
  }
}

function litPath(f) {
  const P = litN >= 3 ? LIT : POLY, nP = litN >= 3 ? litN : polyN;
  f.beginPath();
  f.moveTo(P[0], P[1]);
  for (let k = 1; k < nP; k++) f.lineTo(P[2 * k], P[2 * k + 1]);
  f.closePath();
}

/** An ultrawide window sees no further to the sides than a 16:9 one: there the fog is closed. */
function closeSides(f) {
  const k = dpr / fogDiv, a = (side - SIDE_FOG / 2) * k, b = (side + SIDE_FOG / 2) * k;
  f.setTransform(1, 0, 0, 1, 0, 0);
  f.globalAlpha = 1;
  f.fillStyle = 'rgb(' + SIDE_RGB + ')'; f.fillRect(0, 0, a + 1, fh); f.fillRect(fw - a - 1, 0, a + 1, fh);
  for (const [x0, x1] of [[a, b], [fw - a, fw - b]]) {
    const g = f.createLinearGradient(x0, 0, x1, 0);
    for (let i = 0; i <= 4; i++) g.addColorStop(i / 4, 'rgba(' + SIDE_RGB + ',' + sstep(1 - i / 4).toFixed(3) + ')');
    f.fillStyle = g; f.fillRect(Math.min(x0, x1), 0, b - a, fh);
  }
}

function drawFog(raid, p, t) {
  const f = fctx;
  if (!f || !SPR || fw < 2) return;
  const fogKind = (raid.cond && raid.cond.fog) || 'light';
  const heavy = fogKind === 'heavy', rain = fogKind === 'rain', night = fogKind === 'night';
  const tk = tideK(raid), R = sR;
  const fs = S / fogDiv, fx = ox / fogDiv, fy = oy / fogDiv;
  HZ.start(f, fs, fx, fy, vx0, vy0, vx1, vy1);
  f.setTransform(1, 0, 0, 1, 0, 0);
  f.globalCompositeOperation = 'source-over';
  f.globalAlpha = 1;
  f.clearRect(0, 0, fw, fh);
  const ti = Math.min(TIDE_STEPS - 1, Math.round(tk * (TIDE_STEPS - 1)));
  const dark = night ? MEM_NIGHT[ti] : rain ? MEM_RAIN[ti] : heavy ? MEM_HEAVY[ti] : MEM_LIGHT[ti];
  f.fillStyle = dark;
  f.fillRect(0, 0, fw, fh);
  // fog drifting through the dark
  drawWisps(f, 0, fs, fx, fy, t, 1 + tk * 0.6);

  // sight: clip to the visibility polygon, haze at its edge, then cut the darkness out (from inside a cloud of smoke: nothing)
  HZ.eye(p, R, qual.fog === 4);
  const Rv = R * (1 - 0.42 * tk), deep = HZ.depth(raid), open = 1 - deep;
  f.setTransform(fs, 0, 0, fs, fx, fy);
  f.save();
  try {
    litPath(f);
    f.clip();
    // (the haze ends at Rv like every cut sprite: the polygon is clipped to a square of half-size R,
    //  anything drawn past Rv would show that square's straight edges)
    f.globalAlpha = Math.min(1, (heavy ? 0.5 : 0.38) + 0.35 * tk) * open;
    f.drawImage(SPR.haze, p.x - Rv, p.y - Rv, Rv * 2, Rv * 2);
    f.globalCompositeOperation = 'destination-out';
    f.globalAlpha = DIM_CUT * (1 - 0.3 * sZk) * open;
    f.drawImage(SPR.dim, p.x - Rv, p.y - Rv, Rv * 2, Rv * 2);
    f.globalAlpha = (1 - SCOPE_DARK * sZk) * open;
    const fc = Math.cos(p.face || 0) * fs, fsn = Math.sin(p.face || 0) * fs;
    f.setTransform(fc, fsn, -fsn, fc, fx + p.x * fs, fy + p.y * fs);
    f.drawImage(SPR.cone, -Rv, -Rv, Rv * 2, Rv * 2);
    if (sR2 > sR) {   // the wedge of a scope: longer and clearer than the rest
      const l = sR2 * (1 - 0.42 * tk), h = l * Math.tan(SCOPE_REF + SCOPE_SOFT) * Math.tan(sHalf) / Math.tan(SCOPE_REF);
      f.globalAlpha = open;
      f.drawImage(SPR.wedge, 0, -h, l, 2 * h);
    }
    f.globalAlpha = open;
    f.setTransform(fs, 0, 0, fs, fx, fy);
    const pr = PERI * 1.4;
    f.drawImage(SPR.dim, p.x - pr, p.y - pr, pr * 2, pr * 2);
    const lk = lampK[p.id & 255];
    if (lk > 0 && !p.dead) HZ.drawShaft(p.x, p.y, p.aim, lampL[p.id & 255], lk);
  } finally {
    f.restore();
  }

  // lights punch through the darkness; weaker behind walls
  const nL = nLgt;
  if (nL) {
    f.setTransform(fs, 0, 0, fs, fx, fy);
    f.globalCompositeOperation = 'destination-out';
    for (let k = 0; k < nL; k++) {
      const rr = LIN[k] ? LR[k] : LR[k] * 0.75;
      f.globalAlpha = Math.min(1, LI[k] * (LIN[k] ? 0.92 : 0.3));
      f.drawImage(SPR.cut, LX[k] - rr, LY[k] - rr, rr * 2, rr * 2);
    }
    f.globalCompositeOperation = 'source-over';
  }
  const acts = raid.actors || EMPTY;
  for (let k = 0; k < acts.length; k++) {
    const a = acts[k], lk = lampK[a.id & 255];
    if (lk > 0 && a !== p && !a.dead && a.lamp) HZ.drawShaft(a.x, a.y, a.aim, lampL[a.id & 255], lk);
  }
  // (the lighthouse shines over walls and roofs: it lights the fog and hardly thins it, or it would show yards the runner cannot see into)
  if (beamN) HZ.drawShaft(beamN.x, beamN.y, beamN.ang, beamN.len, beamN.k, 0.2);

  // smoke and gas, only where walls do not hide them
  if (raid.clouds && raid.clouds.length && HZ.drawCloudsBehind(raid, t, inPoly)) {
    f.setTransform(fs, 0, 0, fs, fx, fy);
    f.save();
    try { litPath(f); f.clip(); HZ.drawClouds(raid, t, dark, sReach); } finally { f.restore(); }
    HZ.clearRound(deep);
  }
  // the fog itself takes on the colour of a light
  if (nL) {
    f.setTransform(fs, 0, 0, fs, fx, fy);
    f.globalCompositeOperation = 'source-over';
    for (let k = 0; k < nL; k++) {
      const rr = LR[k] * (LIN[k] ? 1.12 : 0.85);
      f.globalAlpha = Math.min(0.4, LI[k] * LG[k] * (heavy ? 0.2 : 0.14) * (LIN[k] ? 1 : 0.55));
      f.drawImage(glowFor(LC[k]), LX[k] - rr, LY[k] - rr, rr * 2, rr * 2);
    }
    f.globalAlpha = 1;
  }
  // people seen by their warmth alone, or as an outline in somebody's light
  for (let k = 0; k < acts.length; k++) { const a = acts[k]; if (a.warm && !a.dead) HZ.warmHole(a); else if (glimK[a.id & 255] > 0 && a !== p) HZ.glimpseHole(a, glimK[a.id & 255]); }

  // remembered containers: with the fog as its own layer their outlines (game canvas) sit under it → thin it there
  if (fogLayer) punchMemory(raid, f, fs, fx, fy);
  // the same for the preview of a throw, and for a thrown thing in sight: nobody should overlook it in the haze
  const at = p.throwAt, th = raid.thrown;
  if (at && !p.dead) punchThrow(f, p, at, fs, fx, fy);
  if (th) for (let k = 0; k < th.length; k++) if (sees(th[k].x, th[k].y)) HZ.thin(th[k].x, th[k].y - (th[k].z || 0) * 0.9, 34, 0.85);

  // veil: faint wisps over everything (parallax), the white tide whitening it all
  drawWisps(f, 1, fs, fx, fy, t, 1 + tk * 2.4);
  if (tk > 0.001) {
    f.setTransform(1, 0, 0, 1, 0, 0);
    f.globalAlpha = 0.26 * tk;
    f.fillStyle = TIDE_VEIL;
    f.fillRect(0, 0, fw, fh);
    f.globalAlpha = 1;
  }
  if (side) closeSides(f);
  if (raid.blind && !p.dead) HZ.drawBlind(raid.blind, fw, fh);

  if (debug.prof) profMark(profT, 7, f);
  // composite (bilinear upscale = soft edges for free): by the compositor (fog layer) or into the game canvas
  const g = ctx;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  if (fogLayer) showFog(true);
  else {
    g.imageSmoothingEnabled = true;
    g.drawImage(F, 0, 0, fw, fh, 0, 0, fw * fogDiv, fh * fogDiv);
  }
  drawGlow(g, acts, raid);
  if (rain) drawRain(g, raid.map, t);
}

/** Additive light on the ground: the same lights as in the fog, and the beams of the lamps. */
function drawGlow(g, acts, raid) {
  const night = raid?.cond?.fog === 'night', mul = night ? 1.35 : 1;
  g.setTransform(S, 0, 0, S, ox, oy);
  g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < nLgt; k++) {
    const r = LR[k] * (LIN[k] ? 0.85 : 0.7);
    g.globalAlpha = Math.min(1, LI[k] * LG[k] * (LIN[k] ? 0.32 : 0.16) * mul);
    g.drawImage(glowFor(LC[k]), LX[k] - r, LY[k] - r, r * 2, r * 2);
  }
  for (let k = 0; k < acts.length; k++) {
    const a = acts[k], i = a.id & 255;
    if (lampK[i] > 0 && a.lamp && !a.dead) HZ.shaftGlow(g, S, ox, oy, a.x, a.y, a.aim, lampL[i], lampK[i]);
  }
  if (beamN) HZ.shaftGlow(g, S, ox, oy, beamN.x, beamN.y, beamN.ang, beamN.len, beamN.k);
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = 1;
}

const wrap = (x, n) => ((x % n) + n) % n;
const drop = new Float32Array(3);         // of the streak or splash that is asked for: x, y and, of a splash, its age 0..1
/** Streak i of the rain over the world rect (x0, y0, w, h) at time t: its upper end in out; it falls by (-7, 26). False: a roof keeps it off. */
export function rainStreak(map, i, t, x0, y0, w, h, out = drop) {
  const h1 = hash2(i, 3, 11), sp = 520 + h1 * 240;
  const x = out[0] = x0 + wrap(hash2(i, 5, 17) * w - t * sp * 0.24, w), y = out[1] = y0 + wrap(hash2(i, 7, 23) * h + t * sp, h);
  return !roofed(map, x, y) && !roofed(map, x - 7, y + 26);
}
/** Splash i: a spot on open ground, a new one every half second. */
export function rainSplash(map, i, t, x0, y0, w, h, out = drop) {
  const q = t * 2.1 + hash2(i, 3, 11), c = Math.floor(q);
  const x = out[0] = x0 + wrap(hash2(i, c, 29) * 4093 - x0, w), y = out[1] = y0 + wrap(hash2(c, i, 31) * 4093 - y0, h);
  out[2] = q - c;
  return out[2] < 0.55 && !roofed(map, x, y);
}
const roofed = (map, x, y) => map.roofed(Math.floor(x / T), Math.floor(y / T));

/** Rain on the open ground: slanting streaks, and small rings where drops land. Two strokes, no allocation. */
function drawRain(g, map, t) {
  if (calm()) return;
  const low = qual.fx === 'low', n = low ? 26 : 64, x0 = vx0 - 60, y0 = vy0 - 60, w = vx1 - vx0 + 120, h = vy1 - vy0 + 120;
  if (!(w > 0 && h > 0)) return;
  g.setTransform(S, 0, 0, S, ox, oy);
  g.strokeStyle = 'rgba(186,210,214,0.26)';
  g.lineWidth = Math.max(1, 1.15 / zoom);
  g.beginPath();
  for (let i = 0; i < n; i++) if (rainStreak(map, i, t, x0, y0, w, h)) { g.moveTo(drop[0], drop[1]); g.lineTo(drop[0] - 7, drop[1] + 26); }
  g.stroke();
  if (low) return;
  g.strokeStyle = 'rgba(196,216,218,0.2)';
  g.lineWidth = 0.9 / zoom;
  g.beginPath();
  for (let i = 0; i < 34; i++) if (rainSplash(map, i, t, x0, y0, w, h)) {
    const r = 1.2 + drop[2] * 7;
    g.moveTo(drop[0] + r, drop[1]);
    g.ellipse(drop[0], drop[1], r, r * 0.72, 0, 0, TAU);
  }
  g.stroke();
}

/* ============================================================================================ overhead */
// The gantry's girders hang above everybody. They are one cached bitmap (painted when first seen or when the scale
// changes) and fade as soon as the player, or an enemy or a body with loot in sight, is under them.
let topCv = null, topS = 0, topA = 1, topF = -1;
const TOP_PAD = 48;                       // world px round the crane's tile rect (cantilevers, cab)
function drawOverhead(g, c, acts, p) {
  const x = c.x * T - TOP_PAD, y = c.y * T - TOP_PAD, w = c.w * T + 2 * TOP_PAD, h = c.h * T + 2 * TOP_PAD;
  if (x > vx1 || x + w < vx0 || y > vy1 || y + h < vy0) return;
  if (!topCv || topS !== S) {
    if (!topCv) topCv = makeCanvas(1, 1);
    topCv.width = Math.ceil(w * S); topCv.height = Math.ceil(h * S); topS = S;
    const k = topCv.getContext('2d');
    k.setTransform(S, 0, 0, S, -x * S, -y * S);
    try { paintCraneTop(k, c); } catch (e) { /* visual only */ }
  }
  let near = craneClearance(c, p.x, p.y);
  for (let k = 0; k < acts.length && near > 0; k++) {
    const a = acts[k];
    if (a && a !== p && a.seenByPlayer && (!a.dead || a.loot?.items.length)) near = Math.min(near, craneClearance(c, a.x, a.y));
  }
  const want = 0.22 + 0.78 * sstep((near - 20) / 60);   // 1 at 80 px from the steel, 0.22 within 20 px
  topA = frameNo - topF > 1 ? want : topA + (want - topA) * 0.16;
  topF = frameNo;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = topA;
  g.drawImage(topCv, Math.round(ox + x * S), Math.round(oy + y * S));
  g.globalAlpha = 1;
  g.setTransform(S, 0, 0, S, ox, oy);
}

/* ============================================================================================ world */
function drawWorld(raid, map, p, t) {
  const g = ctx;
  g.setTransform(S, 0, 0, S, ox, oy);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';

  // water ripples (only around the player: elsewhere they would sit under the darkness anyway)
  if (typeof SP.drawWater === 'function') {
    const o = 5 * T;   // beyond the border the ripples stop where the fog bank thickens
    const R = Math.max(sR, sR2), x0 = Math.max(vx0, p.x - R, -o), y0 = Math.max(vy0, p.y - R, -o), x1 = Math.min(vx1, p.x + R, map.w * T + o), y1 = Math.min(vy1, p.y + R, map.h * T + o);
    if (x1 > x0 && y1 > y0) { try { SP.drawWater(g, x0, y0, x1, y1, t, seaMap || map); } catch (e) { /* visual only */ } }
  }
  const pf = debug.prof ? profT : null;
  if (pf) profMark(pf, 4);
  try { FX.drawGround(g); } catch (e) { /* visual only */ }
  if (pf) profMark(pf, 5);
  g.setTransform(S, 0, 0, S, ox, oy);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';

  TH.drawBurning(g, raid, t, inView);

  const it = raid.state === 'play' && !p.dead ? raid.interactTarget : null;
  const hi = it ? it.obj : null;

  // extracts
  const exs = raid.extracts || EMPTY;
  const exing = raid.extracting ? raid.extracting.ex : null;
  for (let k = 0; k < exs.length; k++) {
    const ex = exs[k];
    if (ex?.id === 'tug' && map.def?.pier) drawTug(g, map.def.pier, ex, t, TILE, inView);
    if (ex?.id === 'railcar') drawRailcar(g, ex, t, TILE, inView);
    if (ex?.id === 'crane_barge' && map.def?.quay) drawBarge(g, map.def.quay, ex, t, TILE, inView);
    if (ex?.id === 'carrier') drawCarrier(g, ex, t, TILE, inView);
    if (ex?.id === 'timber_raft') drawRaft(g, ex, t, TILE, inView);
    if (ex?.id === 'gondola' && map.def?.cable && !cageAloft(ex, t)) drawGondola(g, map.def.cable, ex, t, TILE, inView);
    if (ex?.id === 'cove_boat' || ex?.id === 'pilot_boat' || ex?.id === 'signal_boat') drawCapeBoat(g, ex, t, TILE, inView);
    if (ex?.id === 'power_barge' || ex?.id === 'redlight_boat') drawBoat(g, ex, t, TILE, inView);
    if (ex?.id === 'train') drawTrain(g, ex, t, TILE, inView);
    if (!ex || !extractVisible(ex, p)) continue;
    ex.active = ex === exing;
    if (ex.kind === 'seals' && raid.stations) drawLamps(g, raid, ex);
    if (ex.known === false) {
      g.globalAlpha = 0.32; g.strokeStyle = MIST; g.lineWidth = 1.5;
      g.setLineDash(DASH_UNKNOWN);
      g.strokeRect(ex.x + 2, ex.y + 2, ex.w - 4, ex.h - 4);
      g.setLineDash(NO_DASH);
      g.globalAlpha = 1;
    } else if (typeof SP.drawExtract === 'function') SP.drawExtract(g, ex, t);
  }
  // switches (wall panels: test a few points around the panel)
  const sws = raid.switches || EMPTY;
  for (let k = 0; k < sws.length; k++) {
    const s = sws[k];
    if (!s || !inView(s.x, s.y, 32)) continue;
    if (!(sees(s.x, s.y) || sees(s.x, s.y + 14) || sees(s.x, s.y - 14) || sees(s.x + 14, s.y) || sees(s.x - 14, s.y))) continue;
    if (typeof SP.drawSwitch === 'function') SP.drawSwitch(g, s, t, hi === s);
  }
  drawSignal(g, raid, t, hi, inView, sees);
  // loot piles
  const gr = raid.ground || EMPTY;
  for (let k = 0; k < gr.length; k++) {
    const gi = gr[k];
    if (!gi || !inView(gi.x, gi.y, 24) || !sees(gi.x, gi.y)) continue;
    if (typeof SP.drawGroundItem === 'function') SP.drawGroundItem(g, gi, t);
  }
  for (const d of raid.digs || EMPTY) {
    if (!inView(d.x, d.y, 32) || !sees(d.x, d.y)) continue;
    const u = raid.digging?.dig === d ? raid.digging : null;
    drawDig(g, d, t, hi === d, u ? u.from + (1 - u.from) * u.t / u.need : d.share);
  }
  // containers
  const cs = raid.containers || EMPTY;
  if (seenC.length !== cs.length) { const was = seenC; seenC = new Uint8Array(cs.length); seenC.set(was.subarray(0, cs.length)); visC = new Uint8Array(cs.length); }
  visC.fill(0);
  for (let k = 0; k < cs.length; k++) {
    const c = cs[k];
    if (!c || !inView(c.x, c.y, 28) || !sees(c.x, c.y)) continue;
    visC[k] = 1; seenC[k] = 1;
    if (typeof SP.drawContainer === 'function') SP.drawContainer(g, c, t, hi === c);
    if (raid.relay?.box === c) {
      g.save(); g.translate(c.x, c.y - 19);
      g.fillStyle = '#173b3d'; g.strokeStyle = '#081919'; g.lineWidth = 5;
      g.strokeRect(-7, -6, 14, 12); g.fillRect(-7, -6, 14, 12);
      g.strokeStyle = g.fillStyle = '#80eed3'; g.lineWidth = 2; g.strokeRect(-7, -6, 14, 12);
      g.fillRect(-2, -6, 4, 6); g.fillRect(-5, 2, 5, 2); g.restore();
    }
    if (raid.dive?.box === c && !raid.dive.copied && !raid.dive.held && !raid.dive.left) {
      // The mark obeys the same fog and line of sight as the lid itself.
      const r = raid.dive.tracking ? 8 : 6;
      g.save(); g.translate(c.x, c.y - 19); g.rotate(Math.PI / 4);
      g.fillStyle = '#241934'; g.strokeStyle = '#100e18'; g.lineWidth = 4;
      g.fillRect(-r, -r, 2 * r, 2 * r); g.strokeRect(-r, -r, 2 * r, 2 * r);
      g.strokeStyle = g.fillStyle = '#d3bbff'; g.lineWidth = 2; g.strokeRect(-r, -r, 2 * r, 2 * r);
      g.fillRect(-2, -2, 4, 4); g.restore();
    }
  }
  // corpses (the player's own body always)
  const acts = raid.actors || EMPTY;
  for (let k = 0; k < acts.length; k++) {
    const a = acts[k];
    if (!a || !a.dead || !inView(a.x, a.y, 32)) continue;
    if (a !== p && !sees(a.x, a.y)) continue;
    if (typeof SP.drawCorpse === 'function') SP.drawCorpse(g, a, t);
  }
  if (raid.stations) drawWarnings(g, raid, inView);
  if (raid.party && raid.party.length > 1) drawRings(g, raid.party, t);
  // living actors: AI only when seen, the player last (on top)
  for (let k = 0; k < acts.length; k++) {
    const a = acts[k];
    if (!a || a.dead || a === p || !inView(a.x, a.y, 32)) continue;
    if (!a.seenByPlayer) { if (glimK[a.id & 255] > 0) HZ.drawGlimpse(g, a, t, glimK[a.id & 255]); }
    else if (a.warm) HZ.drawWarm(g, a, t); else SP.drawActor(g, a, t);
  }
  if (!p.dead && typeof SP.drawActor === 'function') SP.drawActor(g, p, t);
  if (map.def?.cable) for (let k = 0; k < exs.length; k++) if (exs[k]?.id === 'gondola' && cageAloft(exs[k], t)) drawCage(g, map.def.cable, exs[k], t, acts, p);
  // hit flash on enemies (sprites also swap to a flash palette)
  let ring = false;
  for (let k = 0; k < acts.length; k++) {
    const a = acts[k];
    if (!a || a.dead || a.kind === 'player' || !a.seenByPlayer || a.warm || !(a.hurtT < 0.08)) continue;
    if (!ring) { g.strokeStyle = BONE; g.lineWidth = 2.2; ring = true; }
    g.globalAlpha = 0.9 * (1 - a.hurtT / 0.08);
    g.beginPath(); g.arc(a.x, a.y, (a.r || 12) + 4 + a.hurtT * 60, 0, TAU); g.stroke();
  }
  g.globalAlpha = 1;
  TH.drawFlares(g, raid, t, inView);
  TH.drawFlames(g, raid, t, inView, qual.fx === 'low');
  TH.drawThrown(g, raid, t, sees);
  if (map.def?.crane) drawOverhead(g, map.def.crane, acts, p);
  if (pf) profMark(pf, 6);
  try { FX.drawAir(g); } catch (e) { /* visual only */ }
}

/** The cage on its way over the other shore hangs above everybody. With somebody right under it (whom the player sees) it is seen through, so that nobody is lost from sight. */
let cageCv = null;
function drawCage(g, cable, ex, t, acts, p) {
  const c = cageAt(cable, ex, t, TILE), R = 76;
  if (!inView(c.x, c.y, R)) return;
  let d = 9;                                                                       // how near is the nearest: 1 = his middle is at its rim
  for (let k = 0; k < acts.length; k++) { const a = acts[k]; if (a && !a.dead && (a === p || a.seenByPlayer)) d = Math.min(d, Math.max(Math.abs(a.x - c.x) / 27, Math.abs(a.y - c.y) / 35)); }
  const thin = 1 - clamp((d - 1.3) / 0.6, 0, 1);
  if (!thin) return drawGondola(g, cable, ex, t, TILE, inView);
  const px = Math.ceil(2 * R * S);
  if (!cageCv) cageCv = makeCanvas(px, px); else if (cageCv.width !== px) cageCv.width = cageCv.height = px;
  const f = cageCv.getContext('2d');
  f.setTransform(1, 0, 0, 1, 0, 0); f.clearRect(0, 0, px, px); f.setTransform(S, 0, 0, S, (R - c.x) * S, (R - c.y) * S);
  drawGondola(f, cable, ex, t, TILE, inView);
  g.globalAlpha = 1 - 0.62 * thin; g.drawImage(cageCv, c.x - R, c.y - R, px / S, px / S); g.globalAlpha = 1;
}

const DOWN_R = 34;                                        // px of the world: that ring where somebody lies on the ground
/** At the feet of everybody who came with the player: a ring in the colour of his seat, as plain as he himself is to be seen. Round one who lies on the
 *  ground it is wider and runs out like a clock, with the time in which he can still be helped. */
function drawRings(g, party, t) {
  for (let k = 0; k < party.length; k++) {
    const a = party[k];
    if (!a.remote || a.dead || a.left || !inView(a.x, a.y, 40)) continue;
    const v = a.seenByPlayer ? 1 : glimK[a.id & 255];
    if (!(v > 0)) continue;
    const pic = ringOf(a.seat), r = a.down ? Math.max(DOWN_R, 25 / zoom) : Math.max(22, 15 / zoom), al = v * (a.away || a.silent > 0 ? 0.5 : 1);
    g.globalAlpha = a.down ? 0.42 * al : al;
    g.drawImage(pic, a.x - r, a.y - r, 2 * r, 2 * r);
    if (!a.down) continue;
    const late = a.rest <= LAST, col = late ? RED : SEATS[a.seat & 3];
    g.globalAlpha = al * (late && !calm() ? 0.7 + 0.3 * Math.sin(t * 7) : 1);
    g.strokeStyle = col; g.lineCap = 'butt'; g.lineWidth = r * 0.17;
    g.beginPath(); g.arc(a.x, a.y, r * 0.86, -HALF_PI, -HALF_PI + TAU * downShare(a)); g.stroke();
  }
  g.globalAlpha = 1;
}
const rings = [];
/** The ring of a seat, drawn once: light on a dark edge, so that it stands out on every ground. */
function ringOf(seat) {
  const i = seat & 3;
  if (rings[i]) return rings[i];
  const c = rings[i] = makeCanvas(128, 128), g = c.getContext('2d');
  g.beginPath(); g.arc(64, 64, 55, 0, TAU);
  g.lineWidth = 17; g.strokeStyle = 'rgba(4,8,8,0.55)'; g.stroke();
  g.globalAlpha = 0.16; g.fillStyle = SEATS[i]; g.fill(); g.globalAlpha = 1;
  g.lineWidth = 9; g.strokeStyle = SEATS[i]; g.stroke();
  return c;
}

/* ============================================================================================ overlays */
function drawMemory(raid) {
  const cs = raid.containers;
  if (!cs || !cs.length) return;
  const g = ctx;
  g.lineWidth = 1.4 / zoom;
  g.strokeStyle = MIST;
  for (let pass = 0; pass < 2; pass++) {
    let any = false;
    g.beginPath();
    for (let k = 0; k < cs.length; k++) {
      if (!seenC[k] || visC[k]) continue;
      const c = cs[k];
      if (!c || !inView(c.x, c.y, 20)) continue;
      const empty = !!(c.searched && c.grid && c.grid.items && c.grid.items.length === 0);
      if ((pass === 1) !== empty) continue;
      bracketPath(g, c.x, c.y);
      any = true;
    }
    // under the fog layer (thinned along the brackets) a little stronger, so they read as before
    if (any) { g.globalAlpha = fogLayer ? (pass ? 0.3 : 0.62) : (pass ? 0.16 : 0.42); g.stroke(); }
  }
  g.globalAlpha = 1;
}

function highlightPath(g, kind, x, y, w, h) {
  g.beginPath();
  if (kind === 0) g.arc(x, y, w, 0, TAU);
  else g.rect(x, y, w, h);
}

function drawInteract(it, t) {
  const o = it.obj;
  if (!o) return;
  let kind = -1, x = 0, y = 0, w = 0, h = 0;
  switch (it.type) {
    case 'corpse': kind = 0; x = o.x; y = o.y; w = 23; break;
    case 'help': kind = 0; x = o.x; y = o.y; w = 28; break;
    case 'ground': kind = 0; x = o.x; y = o.y; w = 14; break;
    case 'door': kind = 1; x = o.tx * T - 4; y = o.ty * T - 4; w = T + 8; h = T + 8; break;
    case 'pay': kind = 1; x = o.x + 2; y = o.y + 2; w = o.w - 4; h = o.h - 4; break;
    default: return; // containers and switches carry their own highlight (drawn in the world pass)
  }
  const g = ctx;
  const pu = 0.5 + 0.5 * Math.sin(t * 4.4);
  g.strokeStyle = BONE;
  g.globalAlpha = 0.16 + 0.14 * pu; g.lineWidth = 4;
  highlightPath(g, kind, x, y, w, h); g.stroke();
  g.globalAlpha = 0.5 + 0.4 * pu; g.lineWidth = 1.4;
  highlightPath(g, kind, x, y, w - (kind === 0 ? 2 : 0), h); g.stroke();
  g.globalAlpha = 1;
}

function drawLaser(map, p, st) {
  const mouseAim = !!(st.mouse && st.mouse.active && !st.touch);
  const stickAim = !mouseAim && !!st.aimActive && st.aimMag > 0.12;
  if (!mouseAim && !stickAim) return;
  if (typeof p.activeWeapon === 'function' && !p.activeWeapon()) return;
  const c = Math.cos(p.aim), s = Math.sin(p.aim);
  const m0 = (p.r || 12) + 8;
  const mx = p.x + c * m0, my = p.y + s * m0;
  let len = LASER_LEN, hitWall = false;
  if (typeof map.rayBullet === 'function') {
    try {
      const h = map.rayBullet(mx, my, mx + c * LASER_LEN, my + s * LASER_LEN, p.x, p.y);
      if (h && h.hit) { len = Math.max(0, h.t * LASER_LEN); hitWall = true; }
    } catch (e) { /* full length */ }
  }
  if (len < 3) return;
  const g = ctx;
  const firing = !!st.fire;
  let base = (stickAim || st.aimActive ? 0.82 : 0.4) * (p.laser ? 0.45 : 1);     // a real laser is the better line
  if ((typeof p.busy === 'function' && p.busy()) || p.sprinting) base *= 0.35;
  const col = firing ? RED : BONE;
  const lw = 1.5 / zoom;
  g.lineCap = 'round';
  g.strokeStyle = col;
  g.globalAlpha = base * 0.2; g.lineWidth = lw * 3.4;
  g.beginPath(); g.moveTo(mx, my); g.lineTo(mx + c * len, my + s * len); g.stroke();
  g.lineWidth = lw;
  for (let k = 0; k < 4; k++) {
    const a0 = k * 0.25, a1 = a0 + 0.25;
    g.globalAlpha = base * (1 - a0 * 0.85);
    g.beginPath(); g.moveTo(mx + c * len * a0, my + s * len * a0); g.lineTo(mx + c * len * a1, my + s * len * a1); g.stroke();
  }
  if (hitWall) {
    g.globalAlpha = base * 0.9;
    g.fillStyle = col;
    g.beginPath(); g.arc(mx + c * len, my + s * len, 2.2 / zoom, 0, TAU); g.fill();
  }
  g.lineCap = 'butt';
  g.globalAlpha = 1;
}

/**
 * Lasers on the guns, the runner's and those of everybody in sight: a thin line from the barrel to what stops a bullet, with a
 * dot there. It runs into the line of fire, so it also tells an enemy's aim: the one that ends on you is thicker.
 */
function drawLasers(raid, map, p) {
  const g = ctx, acts = raid.actors || EMPTY, L = Math.max(sR, sR2);
  let on = false;
  for (let k = -1; k < acts.length; k++) {
    const a = k < 0 ? p : acts[k];
    if (!a || !a.laser || a.dead || a.down || (k >= 0 && (a === p || !a.seenByPlayer || a.warm)) || a.sprinting || a.busy() || !inView(a.x, a.y, 40)) continue;
    const col = laserOf(a), m = col ? muzzleOf(a) : null;
    if (!m) continue;
    const mx = m.x, my = m.y, c = Math.cos(a.aim), s = Math.sin(a.aim), h = map.rayBullet(a.x, a.y, a.x + c * L, a.y + s * L, a.x, a.y);
    let len = h && h.hit ? h.t * L : L, end = !!(h && h.hit), onYou = false;
    for (let i = k < 0 ? 0 : -1; i < acts.length; i++) {          // whoever stops a bullet stops it as well
      const o = i < 0 ? p : acts[i];
      if (!o || o === a || o.dead || (a.kind === 'player' && o.kind === 'player') || (o !== p && !o.seenByPlayer)) continue;
      const dx = o.x - a.x, dy = o.y - a.y, u = dx * c + dy * s, r = (o.r || 12) - 1, v = dx * s - dy * c;
      if (u > 8 && u < len && v < r && v > -r) { len = u - Math.sqrt(r * r - v * v); end = true; onYou = o === p; }
    }
    if (k >= 0 && !onYou) for (let d = T; d < len; d += 12) if (!map.raySight(p.x, p.y, a.x + c * d, a.y + s * d)) { len = d - 12; end = false; break; }   // not behind a wall
    const x1 = a.x + c * len, y1 = a.y + s * len;
    if ((x1 - mx) * c + (y1 - my) * s < 4) continue;
    if (!on) { on = true; g.globalCompositeOperation = 'lighter'; g.lineCap = 'butt'; }
    g.strokeStyle = col;
    g.beginPath(); g.moveTo(mx, my); g.lineTo(x1, y1);
    g.globalAlpha = 0.13; g.lineWidth = (onYou ? 5 : 3.6) / zoom; g.stroke();
    g.globalAlpha = onYou ? 0.72 : 0.46; g.lineWidth = (onYou ? 1.5 : 1.05) / zoom; g.stroke();
    if (!end) continue;
    const gl = glowFor(col), r = 9 / zoom;
    g.globalAlpha = 0.6; g.drawImage(gl, x1 - r, y1 - r, r * 2, r * 2);
    g.globalAlpha = 0.95; g.fillStyle = col; g.beginPath(); g.arc(x1, y1, 1.7 / zoom, 0, TAU); g.fill();
  }
  if (on) { g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
}

/** Looking through a scope: hairlines along the wedge and range marks every 5 m, so that the longer sight reads as glass. */
function drawScope(p) {
  if (!(sZk > 0.05) || p.dead) return;
  const g = ctx, c = Math.cos(p.face), s = Math.sin(p.face), a = Math.min(1, sZk * 1.6);
  const th = Math.tan(sHalf), x0 = 104, x1 = sR2 * 0.9;
  g.setTransform(c * S, s * S, -s * S, c * S, ox + p.x * S, oy + p.y * S);
  g.lineCap = 'butt';
  g.strokeStyle = BONE;
  g.lineWidth = 1 / zoom;
  g.globalAlpha = 0.2 * a;
  g.beginPath();
  g.moveTo(x0, -x0 * th); g.lineTo(x1, -x1 * th); g.moveTo(x0, x0 * th); g.lineTo(x1, x1 * th);
  g.stroke();
  g.globalAlpha = 0.42 * a;
  g.beginPath();
  for (let d = 5 * T, k = 1; d < x1; d += 5 * T, k++) {
    if (d < x0) continue;
    const h = (k & 1 ? 3 : 5.5) / zoom;
    g.moveTo(d, d * th - h); g.lineTo(d, d * th); g.moveTo(d, -d * th); g.lineTo(d, -d * th + h);
  }
  g.stroke();
  g.globalAlpha = 1;
  g.setTransform(S, 0, 0, S, ox, oy);
}

/** Over somebody who treats himself (cross, ring filling up) or is about to throw (a bomb in the warning colour). */
function drawDoing(g, a, m, sx, sy, t) {
  const w = m === 4 ? a.toss : a.heal, k = clamp((w.t || 0) / (w.total || 1), 0, 1), col = m === 4 ? DANGER : CARE;
  const r = m === 4 ? 11.5 + (calm() ? 0 : Math.sin(t * 18) * 1.2) : 10.5;
  g.globalAlpha = 0.84; g.fillStyle = INK; g.beginPath(); g.arc(sx, sy, r, 0, TAU); g.fill();
  g.lineWidth = 2; g.strokeStyle = col; g.globalAlpha = 0.3; g.beginPath(); g.arc(sx, sy, r, 0, TAU); g.stroke();
  g.globalAlpha = 1; g.beginPath(); g.arc(sx, sy, r, -HALF_PI, -HALF_PI + TAU * Math.max(0.04, k)); g.stroke();
  g.fillStyle = col;
  if (m === 3) { g.fillRect(sx - 5, sy - 1.6, 10, 3.2); g.fillRect(sx - 1.6, sy - 5, 3.2, 10); return; }
  g.beginPath(); g.arc(sx - 0.8, sy + 1.2, 4.2, 0, TAU); g.fill();
  g.lineWidth = 1.6; g.beginPath(); g.moveTo(sx + 1.8, sy - 2.2); g.quadraticCurveTo(sx + 3, sy - 5.4, sx + 5.6, sy - 4.6); g.stroke();
}

function drawMarks(raid, t) {
  const g = ctx, acts = raid.actors || EMPTY;
  for (let k = 0; k < acts.length; k++) {
    const a = acts[k];
    if (!a || a.kind === 'player' || a.dead) continue;
    const bs = a.brain ? a.brain.state : null;
    const al = typeof a.alert === 'number' && a.alert > 0 ? (a.alert > 1 ? 1 : a.alert) : 0;
    let m = bs === 'combat' ? 2 : (bs === 'suspicious' || bs === 'investigate' || bs === 'search') ? 1 : 0;
    if (a.info?.post && !a.warm) m = 2;
    if (!m && al > 0.12) m = 1;
    if (a.toss) m = 4; else if (a.heal && a.seenByPlayer) m = 3;            // he throws; he is busy with himself
    const slot = (a.id | 0) & 255;
    if (markS[slot] !== m) { markS[slot] = m; markT[slot] = t; }
    if (!m || !a.seenByPlayer) continue;
    const sx = (a.x * S + ox) / dpr, sy = (a.y * S + oy) / dpr - (a.r || 12) * zoom - 17;
    if (sx < side - 24 || sx > cssW - side + 24 || sy < -24 || sy > cssH + 24) continue;
    if (a.info?.post && !a.warm) {
      chiefMark(g, a, sx, sy - (m > 2 ? 25 : 1), side, cssW - side, bandT, bandB || cssH, sy + (a.r || 12) * zoom + 17);
      if (m === 2) continue;
    }
    if (m > 2) { drawDoing(g, a, m, sx, sy, t); continue; }
    const age = t - markT[slot];
    const pop = age >= 0 && age < 0.24 ? 1 + 0.55 * (1 - age / 0.24) : 1, h = MARK_R * 1.4 * pop;
    g.drawImage(markPic(m), sx - h, sy - h, h * 2, h * 2);
    if (m === 2) continue;
    g.lineWidth = 2; g.strokeStyle = BONE;
    g.beginPath(); g.arc(sx, sy, MARK_R * pop, -HALF_PI, -HALF_PI + TAU * Math.max(0.06, al)); g.stroke();
  }
}

const MARK_R = 10.5, markPics = [null, null];
let markDpr = 0;
/** The marks over an enemy's head, '?' and '!', painted once: text is what a slow phone draws slowest. */
function markPic(m) {
  if (markDpr !== dpr) { markDpr = dpr; markPics.fill(null); }
  if (markPics[m - 1]) return markPics[m - 1];
  const h = MARK_R * 1.4, c = makeCanvas(Math.ceil(h * 2 * dpr), Math.ceil(h * 2 * dpr)), x = c.getContext('2d');
  x.scale(c.width / (h * 2), c.height / (h * 2));
  x.beginPath(); x.arc(h, h, MARK_R, 0, TAU);
  x.globalAlpha = 0.84; x.fillStyle = INK; x.fill();
  x.globalAlpha = m === 2 ? 1 : 0.3; x.strokeStyle = m === 2 ? RED : MIST; x.lineWidth = 2; x.stroke();
  x.globalAlpha = 1; x.fillStyle = m === 2 ? RED : BONE;
  x.font = MARK_FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(m === 2 ? '!' : '?', h, h + 1);
  return markPics[m - 1] = c;
}

/** Round somebody, on top of everything: a time that fills up or runs out (prog 0..1): the way out, waiting on the ground, helping. */
function drawTimeRing(a, prog, col, t) {
  const g = ctx;
  const sx = (a.x * S + ox) / dpr, sy = (a.y * S + oy) / dpr;
  const r = a.down ? Math.max(27 + 14 * zoom, DOWN_R * zoom + 9) : 27 + 7 * zoom;      // round somebody who lies there it stands outside the ring of his time
  g.lineCap = 'butt';
  g.lineWidth = 5; g.strokeStyle = INK; g.globalAlpha = 0.55;
  g.beginPath(); g.arc(sx, sy, r, 0, TAU); g.stroke();
  g.lineWidth = 3; g.strokeStyle = col; g.globalAlpha = 0.95;
  g.beginPath(); g.arc(sx, sy, r, -HALF_PI, -HALF_PI + TAU * prog); g.stroke();
  const e = -HALF_PI + TAU * prog, pu = 0.5 + 0.5 * Math.sin(t * 9);
  g.fillStyle = col; g.globalAlpha = 0.6 + 0.4 * pu;
  g.beginPath(); g.arc(sx + Math.cos(e) * r, sy + Math.sin(e) * r, 3.2, 0, TAU); g.fill();
  g.globalAlpha = 1;
}

function drawCrosshair(p, st) {
  const x = Math.round(st.mouse.x), y = Math.round(st.mouse.y);
  if (!(x >= 0 && y >= 0 && x <= cssW && y <= cssH)) return;
  let gap = 6;
  const wd = typeof p.weaponDef === 'function' ? p.weaponDef() : null;
  if (wd) {
    const mf = clamp((p.speed || 0) / 115, 0, 1.4) * (wd.tr === 'stride' ? TRAITS.stride.k : 1) * steadyFeet(p, wd);
    let sp = (wd.spread || 3) + (wd.moveSpread || 4) * mf + (p.bloom || 0);
    if (p.sneaking) sp *= p.moving ? 0.75 : 0.6;
    sp *= p.accMul || 1;
    const wx = camX + (x - cssW * 0.5) / zoom, wy = camY + (y - cssH * 0.5) / zoom;
    const d = Math.sqrt((wx - p.x) * (wx - p.x) + (wy - p.y) * (wy - p.y));
    gap = clamp(Math.tan(sp * 0.5 * DEG) * d * zoom, 3, 46) + 2;
  }
  const g = ctx, L = 7;
  g.lineCap = 'butt';
  g.beginPath();
  g.moveTo(x - gap - L, y); g.lineTo(x - gap, y);
  g.moveTo(x + gap, y); g.lineTo(x + gap + L, y);
  g.moveTo(x, y - gap - L); g.lineTo(x, y - gap);
  g.moveTo(x, y + gap); g.lineTo(x, y + gap + L);
  g.strokeStyle = INK; g.globalAlpha = 0.6; g.lineWidth = 4; g.stroke();
  g.strokeStyle = st.fire ? RED : BONE; g.globalAlpha = 0.95; g.lineWidth = 2; g.stroke();
  g.fillStyle = st.fire ? RED : BONE;
  g.fillRect(x - 1, y - 1, 2, 2);
  g.globalAlpha = 1;
}

function drawOverlays(raid, map, p, t) {
  const g = ctx;
  const st = Input && Input.state;
  const up = raid.state === 'play' && !p.dead && !p.down, { helping: h, lying: l } = raid;
  g.setTransform(S, 0, 0, S, ox, oy);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  drawMemory(raid);
  if (up && raid.interactTarget && !h) drawInteract(raid.interactTarget, t);
  if (up) drawScope(p);
  if (up && p.throwAt) TH.drawThrowAim(g, p.throwAt, p, t, zoom);
  drawLasers(raid, map, p);
  if (up && st && !p.throwAt) drawLaser(map, p, st);
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawMarks(raid, t);
  if (h) drawTimeRing(h.to, clamp(h.t / h.total, 0, 1), CARE, t);
  else if (raid.extracting && !p.dead) drawTimeRing(p, clamp((raid.extracting.t || 0) / (raid.extractTime || EXTRACT_TIME), 0, 1), BONE, t);
  if (l && !p.dead) { if (l.by) drawTimeRing(p, clamp(l.work[l.by.seat] / COOP.down.help, 0, 1), CARE, t); else drawTimeRing(p, clamp(l.left / COOP.down.s, 0, 1), l.left <= LAST || l.lost ? RED : '#ffce76', t); }
  if (up && st && st.mouse && st.mouse.active && !st.touch && st.on !== false) drawCrosshair(p, st);
  g.globalAlpha = 1;
}

/* ============================================================================================ frame */
function blank() {
  showFog(false);
  if (!ctx || !cv) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = VOID;
  ctx.fillRect(0, 0, cv.width, cv.height);
}

/** ~0.6 s of bare rAF callbacks at boot: the display's frame period while nothing heavy runs. */
function probeRefresh() {
  if (typeof requestAnimationFrame !== 'function') return;
  let last = 0;
  const iv = [];
  const tick = (now) => {
    if (last > 0 && now - last >= 6) iv.push(now - last);
    last = now;
    if (iv.length < 40) { requestAnimationFrame(tick); return; }
    iv.sort((a, b) => a - b);
    const d = iv[10];                       // 25th percentile: robust to a stray short or long interval
    if (d < aqFloor) aqFloor = d;
  };
  try { requestAnimationFrame(tick); } catch (e) { /* no rAF */ }
}

/** Effective quality for a user setting and the auto rung. */
function pickQual() {
  const r = Math.min(userQ.rank, autoRank);
  return LADDER[r < 0 ? 0 : r];
}
function applyQual(nq) {
  if (nq === qual) return false;
  const fxChange = nq.fx !== qual.fx;
  qual = nq;
  stats.q = nq.name;
  wispsReady = false;
  needResize = true;
  if (cv) readSize();
  if (fxChange) { try { if (typeof FX.setQuality === 'function') FX.setQuality(nq.fx); } catch (e) { /* visual only */ } }
  return true;
}
function aqReset(warm) {
  aqWarm = warm; aqT = 0; aqN = 0; aqSlow = 0; aqFast = 0; aqFastMin = 1e9;
  if (warm > 0) aqStrikes = 0;
}
/**
 * Frame-pacing watchdog. A frame is slow when its interval exceeds 1.4× the display's frame period (and 20 ms,
 * so a 120 Hz screen running at 60 is fine). The period comes from a short rAF probe at boot on the idle title
 * screen (lowered later if ≥ 5 faster frames show up in a window), so a display capped at 30 Hz (iOS Low Power
 * Mode) is not mistaken for a slow renderer, and a renderer too slow to ever make 60 Hz still is.
 * @param {number} fd seconds since the previous draw() (hitch detection)
 * @param {number} sdt this frame's dt from main (rAF timestamps)  @param {boolean} live raid playing, not paused
 */
function adapt(fd, sdt, live) {
  if (!debug.adapt || !(fd > 0)) return;
  if (fd > 0.25) { aqReset(Math.max(aqWarm, 1)); return; }   // hitch / tab return
  if (!live || !(sdt > 0)) return;                            // paused
  // sdt: main's frame step from rAF timestamps (vsync-aligned; the moment draw() runs jitters within the frame)
  const ms = sdt * 1000;
  if (aqWarm > 0) { aqWarm -= sdt; return; }
  aqT += sdt; aqN++;
  if (ms >= 6 && ms < aqFloor * 0.9) { aqFast++; if (ms < aqFastMin) aqFastMin = ms; }
  if (ms > Math.max(20, (aqFloor < 1e8 ? aqFloor : 16.7) * 1.4)) aqSlow++;
  if (aqT < AQ_WINDOW || aqN < AQ_MIN_FRAMES) return;
  if (aqFast >= 5) aqFloor = aqFastMin;    // the display runs faster than measured so far (or the probe missed it)
  const frac = aqSlow / aqN;
  stats.slow = +frac.toFixed(2);
  aqStrikes = frac > AQ_SLOW_FRAC ? aqStrikes + 1 : 0;
  // stepped down: keep FX on the matching level (main re-applies the user's FX setting with the settings)
  if (autoRank < userQ.rank && aqT > 0) {
    try { const fs = FX.stats(); if (fs && fs.quality !== qual.fx) FX.setQuality(qual.fx); } catch (e) { /* visual only */ }
  }
  if (aqStrikes >= 2 && qual.rank > 0) {
    autoRank = qual.rank - 1;
    stats.autoDown++;
    applyQual(pickQual());
    try { emit('render_quality', { q: qual.name, auto: true, slow: frac }); } catch (e) { /* no listeners */ }
    aqReset(AQ_WARMUP);
  } else aqReset(0);
}

const PROF_N = ['static', 'world', 'fog', 'over', 'water', 'ground', 'ents', 'fogbuf'];
const profT = { t: 0, ms: new Float64Array(PROF_N.length) };
function profMark(pf, k, g) {
  if (!pf) return;
  try { (g || ctx).getImageData(0, 0, 1, 1); } catch (e) { /* dev only */ }
  const now = performance.now();
  if (k >= 0) pf.ms[k] = pf.ms[k] * 0.95 + (now - pf.t) * 0.05;
  pf.t = now;
  if (k === 3) { const o = {}; for (let i = 0; i < PROF_N.length; i++) o[PROF_N[i]] = +pf.ms[i].toFixed(2); stats.prof = o; }
}

function frame(raid, dt, t0) {
  const map = raid.map, p = raid.player;
  frameNo++;
  paints = 0;
  if (!SPR) buildSprites();
  if (map.version !== paintedVer) syncVersion(map);
  readSight(raid);
  updateCamera(raid, dt);
  setFigureScale(S);
  updatePoly(map, p.x, p.y, sReach);
  const t = typeof raid.t === 'number' ? raid.t : 0;
  const pf = debug.prof ? profT : null;   // dev: flush the canvas after each pass to time its raster
  if (pf) profMark(pf, -1);
  FX.world(raid, dt);
  drawStatic(map, t0);
  if (pf) profMark(pf, 0);
  beamN = map.def && map.def.tower ? lighthouseBeam(map.def, t, raid.cond && raid.cond.fog) : null;
  if (beamN && !inView(beamN.x, beamN.y, beamN.len)) beamN = null;
  updateLamps(raid, map, p, dt);
  updateGlimpses(raid, map, p, dt);
  drawWorld(raid, map, p, t);
  if (pf) profMark(pf, 1);
  if (!wispsReady || wispHeavy !== (raid.cond && raid.cond.fog === 'heavy')) initWisps(raid);
  updateWisps(dt);
  gatherLights(raid, p, t);
  if (debug.fog) drawFog(raid, p, t);
  else showFog(false);
  if (pf) profMark(pf, 2);
  drawOverlays(raid, map, p, t);
  if (pf) profMark(pf, 3);
  stats.painted = paints;
}

/* ============================================================================================ API */
/**
 * Raid renderer (SPEC §9). All methods are safe to call at any time and never throw on bad input.
 */
export const Render = {
  /** { ms: smoothed CPU ms of draw(), dpr: current device-pixel ratio, fps: smoothed frame rate } (+ debug counts) */
  stats,
  /** Dev toggles (window.__fog.Render.debug): { fog, wisps }. */
  debug,

  /**
   * Bind the raid canvas. Creates the fog buffer and the fog/light sprites; observes the canvas size.
   * @param {HTMLCanvasElement} canvas
   */
  init(canvas) {
    cv = canvas || null;
    if (!cv) return;
    try { ctx = cv.getContext('2d', { alpha: false }); } catch (e) { ctx = null; }
    if (!ctx) { try { ctx = cv.getContext('2d'); } catch (e) { ctx = null; } }
    if (!F) { F = makeCanvas(1, 1); fctx = F.getContext('2d'); }
    attachFog();
    freshPictures();
    probeRefresh();
    try {
      if (typeof ResizeObserver !== 'undefined' && !ro) { ro = new ResizeObserver(() => { needResize = true; readSize(); }); ro.observe(cv); }
    } catch (e) { ro = null; }
    needResize = true;
    readSize();
  },

  /** Re-read the canvas size and device-pixel ratio (call on resize / orientation change; cheap when unchanged). */
  resize() {
    if (!readSize()) needResize = true;
  },

  /**
   * Graphics quality from profile.settings.quality: the upper bound of the effective quality. Calling it again
   * with the same value keeps an automatic step-down; a different value resets it. When the watchdog steps down
   * it also sets FX's quality and emits 'render_quality' { q, auto: true }.
   * @param {'low'|'med'|'high'} q
   */
  setQuality(q) {
    const nq = q === 'low' || q === 'med' || q === 'high' ? QUAL[q] : QUAL.med;
    if (nq !== userQ) { userQ = nq; autoRank = 3; aqReset(AQ_WARMUP); }   // a new setting resets the auto ladder
    stats.qUser = userQ.name;
    applyQual(pickQual());
    stats.q = qual.name;
  },

  /**
   * The HUD's free band for the player (CSS px from the canvas top): the bottom of its top band (timer, extract
   * guide, first toast row) and the top of its bottom band (the weapon card). The vertical look-ahead
   * keeps the player's screen y within [top + 24, bottom - 24]; bottom <= top removes the limit.
   * @param {number} top @param {number} bottom
   */
  setSafeBand(top, bottom) {
    bandT = Number.isFinite(top) ? top : 0;
    bandB = Number.isFinite(bottom) ? bottom : 0;
  },

  /** Effective quality now ('high'|'med'|'low'|'min'): the user's setting, lowered by the frame-pacing watchdog. */
  quality() { return qual.name; },

  /**
   * Start rendering a new raid: reset the camera onto the player, the chunk cache, memory and fog state.
   * @param {object} raid
   */
  begin(raid) {
    curRaid = raid || null;
    curMap = (raid && raid.map) || null;
    artMap = seaMap = null;
    if (curMap) outskirts(curMap);
    camSnap = true;
    wispsReady = false;
    polyMap = null;
    paintedVer = curMap ? curMap.version : -1;
    tilesCopy = curMap && curMap.tiles ? new Uint8Array(curMap.tiles) : null;
    const nC = raid && raid.containers ? raid.containers.length : 0;
    seenC = new Uint8Array(nC); visC = new Uint8Array(nC);
    markS.fill(0);
    lampK.fill(0); glimK.fill(0);
    aqReset(AQ_WARMUP);
    stats.repaints = 0;
    if (!F) { F = makeCanvas(1, 1); fctx = F.getContext('2d'); }
    if (cv) readSize();
    resetChunks();
    if (raid && raid.player && raid.cam) { raid.cam.x = raid.player.x; raid.cam.y = raid.player.y; }
  },

  /**
   * The static layer is stale. After a tile change (map.version moved: vault door) only the chunks around
   * the changed tiles are repainted; otherwise (tab came back — iOS may have purged canvas memory) every
   * chunk and the fog sprites are rebuilt. Optional (tx, ty) marks the chunks around one tile.
   * @param {number} [tx] @param {number} [ty]
   */
  invalidateStatic(tx, ty) {
    if (!curMap) { freshPictures(); return; }
    if (curMap.version !== paintedVer) syncVersion(curMap);
    else if (typeof tx === 'number' && typeof ty === 'number') dirtyAround(tx | 0, ty | 0);
    else { markAllDirty(); freshPictures(); polyMap = null; topS = 0; }
  },

  /**
   * Draw one frame. Writes raid.cam first (HUD and raid.screenToWorld read it).
   * @param {object|null} raid
   * @param {number} dt simulation dt of this frame (0 while paused)
   */
  draw(raid, dt) {
    const t0 = performance.now();
    if (lastT > 0) {
      const fd = (t0 - lastT) / 1000;
      frameDt = fd;
      if (fd > 0 && fd < 1) stats.fps = stats.fps > 0 ? stats.fps * 0.9 + 0.1 / fd : 1 / fd;
    }
    lastT = t0;
    if (!ctx) return;
    if (!raid || !raid.player || !raid.map) { blank(); return; }
    if (raid !== curRaid) this.begin(raid);
    if ((debug.fogLayer !== false) !== fogLayer) syncFogMode();
    if (needResize || W < 2) readSize();
    if (W < 2 || H < 2) return;
    dt = dt > 0 ? (dt > 0.1 ? 0.1 : dt) : 0;
    try {
      frame(raid, dt, t0);
    } finally {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      const ms = performance.now() - t0;
      stats.ms = stats.ms > 0 ? stats.ms * 0.9 + ms * 0.1 : ms;
      adapt(frameDt, dt, raid.state === 'play');
    }
    if (after) after();
  },

  /** fn runs after every drawn frame, while raid.cam is the camera that drew it: whoever pins parts of the page to something in the world. null = nobody. */
  onDrawn(fn) { after = fn; },

  /** How plainly somebody who is not in sight betrays himself by light, 0..1: by the lamp he carries, or because light falls on him. */
  givenAway(a) { const i = a.id & 255; return a.seenByPlayer || a.dead ? 0 : Math.max(glimK[i], lampK[i]); },

  /** Raid over: free the chunk canvases and the fog buffer (shrunk to 1×1). */
  end() {
    freeChunks();
    cGrid.length = 0; cCols = 0; cRows = 0;
    curRaid = null; curMap = null; artMap = null; seaMap = null; polyMap = null; tilesCopy = null;
    if (F) { F.width = 1; F.height = 1; }
    if (topCv) { topCv.width = 1; topCv.height = 1; topCv = null; topS = 0; }
    fw = 0; fh = 0;
    wispsReady = false;
    stats.chunks = 0; stats.slots = 0; stats.poly = 0; stats.painted = 0;
    blank();
  },
};

export default Render;
