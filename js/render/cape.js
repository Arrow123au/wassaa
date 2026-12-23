// Site art for 鴎崎検疫岬 (Kamomezaki Quarantine Cape): the Fresnel lighthouse tower and foghorn promontory, the pre-war
// quarantine pavilions, the stepped stone tide cistern (地下潮位渠), the Stevenson weather screens and the cargo cage of the
// cliffside ropeway (荷揚げ籠, exit id 'gondola'). All geometry comes from the map definition (tools/mapgen_cape.mjs). Static
// chunks paint statelessly with deterministic coordinates; dynamic hooks animate the arriving cage and the sweeping beam of
// the auxiliary light (予備灯).
import { TAU } from '../core/util.js';
import { disc, steel } from './refinery.js';

const T = 32;
const INK = '#060a0a';
const SHADE = 'rgba(2,6,6,';
const CHALK = 'rgba(220,224,212,';
const STONE = ['#464f4c', '#525b58', '#3c4542', '#5b6460'];
const WOOD = ['#5d4830', '#6c5338', '#54412c', '#77603f'];

function rnd(a, b = 0) { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); }
function rect(g, x, y, w, h, color) { g.fillStyle = color; g.fillRect(x, y, w, h); }
function ring(g, x, y, r, width, color) { g.strokeStyle = color; g.lineWidth = width; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); }
function blot(g, x, y, rx, ry, color, a = 0) { g.fillStyle = color; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, TAU); g.fill(); }
function line(g, color, width, pts) {
  g.strokeStyle = color; g.lineWidth = width; g.beginPath(); g.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  g.stroke();
}

/** Sunken stone tide cistern (地下潮位渠): stepped granite walls, central drainage channel, four stone stairways. */
function paintCistern(g, c) {
  const x = c.x * T, y = c.y * T, w = c.w * T, h = c.h * T, st = (c.step || 2) * T;
  rect(g, x - 3, y - 3, w + 6, h + 6, INK);
  rect(g, x, y, w, h, '#2c3635');
  // stepped stone ledges
  for (let k = 1; k <= 2; k++) {
    const o = k * (st / 2);
    rect(g, x + o - 2, y + o - 2, w - 2 * o + 4, h - 2 * o + 4, INK);
    rect(g, x + o, y + o, w - 2 * o, h - 2 * o, k === 1 ? '#364240' : '#232c2b');
    g.strokeStyle = 'rgba(210,224,218,0.16)'; g.lineWidth = 1.5;
    g.strokeRect(x + o + 1, y + o + 1, w - 2 * o - 2, h - 2 * o - 2);
  }
  // central wet tidal sluice groove (flush with floor)
  const gx = x + st + 16, gy = y + h / 2 - 10, gw = w - 2 * st - 32;
  rect(g, gx, gy, gw, 20, '#131d1d');
  rect(g, gx + 2, gy + 3, gw - 4, 14, '#1b2d2e');
  for (let sx = gx + 12; sx < gx + gw - 12; sx += 18) rect(g, sx, gy + 1, 3, 18, '#394644');
  // moss & salt stains
  for (let i = 0; i < 18; i++) {
    const px = x + st + 14 + rnd(i, 3) * (w - 2 * st - 28);
    const py = y + st + 14 + rnd(i, 7) * (h - 2 * st - 28);
    blot(g, px, py, 8 + rnd(i, 11) * 14, 5 + rnd(i, 13) * 9, i & 1 ? 'rgba(62,92,76,0.22)' : 'rgba(195,208,204,0.1)', rnd(i, 19) * 3);
  }
  // stone stairways
  for (const [sx, sy, sw, sh, dir] of c.stairs || []) {
    const px = sx * T, py = sy * T, pw = sw * T, ph = sh * T;
    rect(g, px - 1, py - 1, pw + 2, ph + 2, INK);
    rect(g, px, py, pw, ph, '#4c5754');
    const horiz = dir === 'e' || dir === 'w';
    const steps = horiz ? Math.max(3, sw * 3) : Math.max(3, sh * 3);
    for (let i = 0; i < steps; i++) {
      if (horiz) {
        const tx = px + (i / steps) * pw;
        rect(g, tx, py + 1, 2, ph - 2, 'rgba(12,18,17,0.65)');
        rect(g, tx + 2, py + 1, 1.5, ph - 2, 'rgba(226,234,228,0.2)');
      } else {
        const ty = py + (i / steps) * ph;
        rect(g, px + 1, ty, pw - 2, 2, 'rgba(12,18,17,0.65)');
        rect(g, px + 1, ty + 2, pw - 2, 1.5, 'rgba(226,234,228,0.2)');
      }
    }
  }
}

// The haul cables run RUN tiles out over the sea (farther than anybody on the platform sees) and sag SAG px per px on the way
// out; the cage comes in on them at CAGE_V tiles per second.
const RUN = 26, SAG = 0.0184, CAGE_V = 0.68;
const cableY = (h, k) => h * (k ? 0.68 : 0.32);

/** Cliffside ropeway platform and steel suspension cables extending over the eastern sea cliff. */
function paintCablePlatform(g, cb) {
  const x = cb.x * T, y = cb.y * T, w = cb.w * T, h = cb.h * T;
  rect(g, x - 2, y - 2, w + 4, h + 4, INK);
  rect(g, x, y, w, h, '#3a4341');
  // timber & steel decking planks
  for (let py = y + 4; py < y + h - 4; py += 10) {
    rect(g, x + 3, py, w - 6, 7, WOOD[(py / 10 | 0) % 4]);
    rect(g, x + 3, py, w - 6, 1.5, 'rgba(255,238,208,0.14)');
  }
  // yellow/black hazard edge facing the cliff
  for (let py = y + 2; py < y + h - 6; py += 16) {
    rect(g, x + w - 9, py, 7, 8, '#c79b46');
    rect(g, x + w - 9, py + 8, 7, 8, '#1a201f');
  }
  // heavy twin haul cables stretching east out over the sea
  const x0 = x + 8, x1 = x + w + RUN * T, fall = (x1 - x0) * SAG;
  for (const cy of [y + cableY(h, 0), y + cableY(h, 1)]) {
    line(g, 'rgba(6,10,10,0.65)', 5, [x0, cy + 4, x1, cy + 6 + fall]);
    line(g, '#8d9994', 2.8, [x0, cy, x1, cy + fall]);
    line(g, 'rgba(232,240,236,0.35)', 1, [x0, cy - 0.8, x1, cy - 0.8 + fall]);
    disc(g, x + 12, cy, 6, INK);
    disc(g, x + 12, cy, 4, '#67736f');
  }
}

/** Seawall stone steps & landing terrace on the southern shore. */
function paintSeawall(g, sw) {
  const x = sw.x * T, y = sw.y * T, w = sw.w * T, h = sw.h * T;
  rect(g, x - 2, y - 2, w + 4, h + 4, INK);
  rect(g, x, y, w, h, '#46514e');
  for (let i = 0; i < 6; i++) {
    const sy = y + 6 + i * ((h - 12) / 6);
    rect(g, x + 4, sy, w - 8, 2.2, 'rgba(8,14,13,0.62)');
    rect(g, x + 4, sy + 2.2, w - 8, 1.4, 'rgba(222,232,226,0.22)');
  }
  for (let bx = x + 18; bx < x + w - 12; bx += 48) {
    disc(g, bx, y + h - 10, 6.5, INK);
    disc(g, bx, y + h - 10, 4.5, '#7c857e');
  }
}

/** Ground decals: quarantine cross markings, bay outlines, drainage trenches, wall lamp light pools. */
function drawDecal(g, p) {
  const x = p.x * T, y = p.y * T, w = p.w * T, h = p.h * T;
  if (p.kind === 'bay') {
    g.save();
    g.strokeStyle = 'rgba(208,184,116,0.34)'; g.lineWidth = 2;
    g.setLineDash([10, 7]); g.strokeRect(x + 2, y + 2, w - 4, h - 4); g.setLineDash([]);
    g.restore();
  } else if (p.kind === 'cross') {
    // faded pre-war quarantine emblem painted on courtyard concrete
    const cx = x + w / 2, cy = y + h / 2, r = Math.min(w, h) * 0.42;
    ring(g, cx, cy, r, 2.5, 'rgba(196,186,154,0.24)');
    rect(g, cx - r * 0.55, cy - r * 0.17, r * 1.1, r * 0.34, 'rgba(182,92,74,0.26)');
    rect(g, cx - r * 0.17, cy - r * 0.55, r * 0.34, r * 1.1, 'rgba(182,92,74,0.26)');
  } else if (p.kind === 'trench') {
    rect(g, x, y, w, h, '#141b1a');
    g.strokeStyle = 'rgba(140,152,146,0.28)'; g.lineWidth = 1;
    if (w > h) {
      for (let tx = x + 4; tx < x + w - 4; tx += 7) line(g, 'rgba(120,132,128,0.34)', 1.4, [tx, y + 1, tx, y + h - 1]);
    } else {
      for (let ty = y + 4; ty < y + h - 4; ty += 7) line(g, 'rgba(120,132,128,0.34)', 1.4, [x + 1, ty, x + w - 1, ty]);
    }
  } else if (p.kind === 'helipad') {
    const cx = x + w / 2, cy = y + h / 2, r = Math.min(w, h) * 0.44;
    ring(g, cx, cy, r, 3.2, 'rgba(216,188,108,0.3)');
    rect(g, cx - 14, cy - 18, 5, 36, 'rgba(216,188,108,0.3)');
    rect(g, cx + 9, cy - 18, 5, 36, 'rgba(216,188,108,0.3)');
    rect(g, cx - 14, cy - 2.5, 28, 5, 'rgba(216,188,108,0.3)');
  } else if (p.kind === 'lamp') {
    const cx = p.dir === 'w' ? x + w : p.dir === 'e' ? x : x + w / 2;
    const cy = p.dir === 'n' ? y + h : p.dir === 's' ? y : y + h / 2;
    const R = Math.min(w, h);            // the box holds half a disc: a larger radius is cut off in straight edges
    const gr = g.createRadialGradient(cx, cy, 2, cx, cy, R);
    gr.addColorStop(0, 'rgba(255,214,142,0.22)');
    gr.addColorStop(0.5, 'rgba(255,196,112,0.08)');
    gr.addColorStop(1, 'rgba(255,196,112,0)');
    g.fillStyle = gr;
    g.fillRect(x, y, w, h);
  }
}

function lampHead(g, p) {
  const cx = (p.dir === 'w' ? p.x + p.w : p.dir === 'e' ? p.x : p.x + p.w / 2) * T;
  const cy = (p.dir === 'n' ? p.y + p.h : p.dir === 's' ? p.y : p.y + p.h / 2) * T;
  disc(g, cx, cy, 4.2, INK);
  disc(g, cx, cy, 2.6, '#ffdf9a');
}

/** Fresnel lighthouse tower of the cape (鴎崎灯台): 4x4 tile stone plinth, white concrete cylinder, brass lantern & gallery. */
function paintLighthouse(g, tw) {
  const cx = (tw.x + tw.w / 2) * T, cy = (tw.y + tw.h / 2) * T, w = tw.w * T, h = tw.h * T;
  const x0 = tw.x * T, y0 = tw.y * T;
  // cast shadow south-east
  blot(g, cx + 14, cy + 16, w * 0.52, h * 0.52, SHADE + '0.48)');
  // octagonal granite base plinth
  rect(g, x0 + 2, y0 + 2, w - 4, h - 4, INK);
  rect(g, x0 + 5, y0 + 5, w - 10, h - 10, '#4d5653');
  rect(g, x0 + 5, y0 + 5, w - 10, 3, 'rgba(232,238,232,0.25)');
  // weathered white concrete tower drum
  const rOuter = Math.min(w, h) * 0.42;
  disc(g, cx, cy, rOuter + 2.5, INK);
  const gr = g.createRadialGradient(cx - rOuter * 0.28, cy - rOuter * 0.28, 4, cx, cy, rOuter);
  gr.addColorStop(0, '#d8ddd6');
  gr.addColorStop(0.62, '#a5aea8');
  gr.addColorStop(1, '#66706c');
  disc(g, cx, cy, rOuter, gr);
  // salt streaks & rust ribs
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    line(g, 'rgba(34,42,40,0.35)', 1.4, [cx + Math.cos(a) * (rOuter * 0.55), cy + Math.sin(a) * (rOuter * 0.55), cx + Math.cos(a) * rOuter, cy + Math.sin(a) * rOuter]);
  }
  // iron gallery walkway & handrail
  ring(g, cx, cy, rOuter * 0.72, 4, INK);
  ring(g, cx, cy, rOuter * 0.72, 2.2, '#394341');
  // brass & glass Fresnel lantern dome
  const rLan = rOuter * 0.48;
  disc(g, cx, cy, rLan + 2, INK);
  disc(g, cx, cy, rLan, '#263435');
  ring(g, cx, cy, rLan * 0.84, 2.4, '#b88f4a');
  const lens = g.createRadialGradient(cx - 2, cy - 2, 1, cx, cy, rLan * 0.72);
  lens.addColorStop(0, '#fff4cf');
  lens.addColorStop(0.45, '#e8b95c');
  lens.addColorStop(1, 'rgba(184,132,54,0.2)');
  disc(g, cx, cy, rLan * 0.72, lens);
  // copper cupola cap & lightning rod finial
  disc(g, cx, cy, rLan * 0.28, '#4c6d63');
  disc(g, cx, cy, 2.5, '#dfe6dc');
}

const PROP = {
  /** Stevenson meteorological screen (百葉箱) on wooden legs. */
  screen(g, w, h) {
    rect(g, 4, 6, w - 4, h - 4, SHADE + '0.38)');
    rect(g, 3, 3, w - 6, h - 6, INK);
    rect(g, 5, 5, w - 10, h - 10, '#cfd4cb');
    for (let y = 8; y < h - 8; y += 5) rect(g, 7, y, w - 14, 1.8, '#7e8782');
    line(g, 'rgba(255,255,255,0.45)', 1.5, [5, 5, w - 5, 5]);
  },
  /** Steel radio / weather anemometer lattice mast (68.4 MHz). */
  mast(g, w, h) {
    const cx = w / 2, cy = h / 2;
    blot(g, cx + 8, cy + 10, w * 0.42, h * 0.36, SHADE + '0.4)');
    rect(g, 4, 4, w - 8, h - 8, INK);
    rect(g, 6, 6, w - 12, h - 12, '#343e3c');
    line(g, '#8d9893', 2.4, [7, 7, w - 7, h - 7]);
    line(g, '#8d9893', 2.4, [w - 7, 7, 7, h - 7]);
    ring(g, cx, cy, Math.min(w, h) * 0.28, 2.2, '#c56b3e');
    disc(g, cx, cy, 5, INK);
    disc(g, cx, cy, 3.2, '#ff6a46');
  },
  /** Pre-war horizontal steam autoclave sterilizer for quarantine bedding. */
  autoclave(g, w, h) {
    rect(g, 3, 5, w - 2, h - 4, SHADE + '0.42)');
    rect(g, 2, 3, w - 4, h - 6, INK);
    steel(g, 4, 5, w - 8, h - 10, '#7e908a', '#2c3735');
    for (const fx of [0.22, 0.5, 0.78]) rect(g, w * fx - 2, 4, 4, h - 8, '#46524f');
    disc(g, 7, h / 2, h * 0.28, INK);
    disc(g, 7, h / 2, h * 0.22, '#b58b47');
  },
  /** Disinfection chemical / formalin cylindrical storage tank. */
  tank(g, w, h) {
    const cx = w / 2, cy = h / 2, r = Math.min(w, h) * 0.44;
    blot(g, cx + 6, cy + 8, r, r * 0.92, SHADE + '0.42)');
    disc(g, cx, cy, r + 1.8, INK);
    const gr = g.createRadialGradient(cx - r * 0.3, cy - r * 0.3, 2, cx, cy, r);
    gr.addColorStop(0, '#8ca19a');
    gr.addColorStop(0.7, '#556661');
    gr.addColorStop(1, '#2d3836');
    disc(g, cx, cy, r, gr);
    ring(g, cx, cy, r * 0.58, 1.8, 'rgba(22,30,28,0.6)');
    disc(g, cx + r * 0.25, cy - r * 0.15, 4, '#b8683e');
  },
  /** Haulage winch drum of the ropeway with steel wire coils. */
  winch(g, w, h) {
    rect(g, 3, 5, w - 2, h - 3, SHADE + '0.44)');
    rect(g, 1, 2, w - 2, h - 4, INK);
    rect(g, 3, 4, w - 6, h - 8, '#36413f');
    steel(g, 9, 7, w - 18, h - 14, '#9aa39c', '#3c4340');
    for (let x = 12; x < w - 12; x += 4) line(g, 'rgba(20,26,25,0.55)', 1.3, [x, 7, x, h - 7]);
    rect(g, 4, 5, 5, h - 10, '#a35235');
    rect(g, w - 9, 5, 5, h - 10, '#a35235');
  },
  /** Stone cistern / verandah support pillar. */
  pillar(g, w, h, k) {
    rect(g, 3, 5, w - 2, h - 2, SHADE + '0.42)');
    rect(g, 1, 1, w - 2, h - 2, INK);
    rect(g, 3, 3, w - 6, h - 6, STONE[k % 4]);
    rect(g, 3, 3, w - 6, 2, 'rgba(232,238,234,0.24)');
    rect(g, 3, h - 6, w - 6, 3, 'rgba(14,20,19,0.5)');
  },
  /** Wave-breaker concrete tetrapod cluster along the cliff shore. */
  tetra(g, w, h, k) {
    const n = Math.max(1, Math.round(Math.max(w, h) / T));
    for (let i = 0; i < n; i++) {
      const cx = w > h ? (i + 0.5) * (w / n) : w / 2 + (rnd(k, i) - 0.5) * 5;
      const cy = h >= w ? (i + 0.5) * (h / n) : h / 2 + (rnd(i, k) - 0.5) * 5;
      blot(g, cx + 3, cy + 4, 12, 10, SHADE + '0.4)');
      for (let a = 0; a < 3; a++) {
        const th = rnd(k + i, a) * 2 + a * (TAU / 3);
        line(g, INK, 9.5, [cx, cy, cx + Math.cos(th) * 11, cy + Math.sin(th) * 11]);
        line(g, '#7c847e', 6.5, [cx, cy, cx + Math.cos(th) * 10, cy + Math.sin(th) * 10]);
      }
      disc(g, cx - 1, cy - 1, 4.5, '#9da59e');
    }
  },
  /** Stone parapet / low windbreak wall on exposed cliff paths. */
  parapet(g, w, h, k) {
    rect(g, 2, 4, w - 1, h - 2, SHADE + '0.35)');
    rect(g, 0, 1, w, h - 2, INK);
    rect(g, 2, 3, w - 4, h - 6, '#58625e');
    rect(g, 2, 3, w - 4, 2, 'rgba(228,236,230,0.25)');
    if (w > h) {
      for (let x = 16; x < w - 8; x += 20) rect(g, x, 3, 1.6, h - 6, 'rgba(18,24,23,0.55)');
    } else {
      for (let y = 16; y < h - 8; y += 20) rect(g, 3, y, w - 6, 1.6, 'rgba(18,24,23,0.55)');
    }
    blot(g, 8 + rnd(k, 1) * Math.max(8, w - 16), h / 2, 5, 3, 'rgba(72,98,78,0.25)');
  },
  /** Foghorn compressed-air horn bank on the headland edge. */
  foghorn(g, w, h) {
    rect(g, 3, 5, w - 2, h - 3, SHADE + '0.44)');
    rect(g, 1, 2, w - 2, h - 4, INK);
    rect(g, 3, 4, w - 6, h - 8, '#3f4946');
    for (const fy of [0.3, 0.7]) {
      const cy = h * fy;
      g.fillStyle = INK;
      g.beginPath(); g.moveTo(8, cy - 4); g.lineTo(w - 4, cy - 9); g.lineTo(w - 4, cy + 9); g.lineTo(8, cy + 4); g.closePath(); g.fill();
      g.fillStyle = '#b68c48';
      g.beginPath(); g.moveTo(9, cy - 2.8); g.lineTo(w - 6, cy - 7.2); g.lineTo(w - 6, cy + 7.2); g.lineTo(9, cy + 2.8); g.closePath(); g.fill();
    }
  },
};

function drawProp(g, p) {
  const fn = PROP[p.kind];
  if (!fn) return;
  g.save();
  g.translate(p.x * T, p.y * T);
  fn(g, p.w * T, p.h * T, p.x * 13 + p.y);
  g.restore();
}

export function paintCapeGround(g, def, tile, x0, y0, x1, y1) {
  const vis = (x, y, w, h) => x < x1 && x + w > x0 && y < y1 && y + h > y0;
  if (def.cistern && vis(def.cistern.x - 1, def.cistern.y - 1, def.cistern.w + 2, def.cistern.h + 2)) paintCistern(g, def.cistern);
  if (def.cable && vis(def.cable.x - 1, def.cable.y - 1, def.cable.w + RUN + 2, def.cable.h + 2)) paintCablePlatform(g, def.cable);
  if (def.seawall && vis(def.seawall.x - 1, def.seawall.y - 1, def.seawall.w + 2, def.seawall.h + 2)) paintSeawall(g, def.seawall);
  for (const d of def.decals || []) if (vis(d.x - 1, d.y - 1, d.w + 2, d.h + 2)) drawDecal(g, d);
}

export function paintCape(g, def, tile, x0, y0, x1, y1) {
  const vis = (x, y, w, h) => x < x1 && x + w > x0 && y < y1 && y + h > y0;
  for (const p of def.props || []) if (p.kind !== 'boxes' && vis(p.x, p.y, p.w + 1, p.h + 1)) drawProp(g, p);
  if (def.tower && vis(def.tower.x - 1, def.tower.y - 1, def.tower.w + 2, def.tower.h + 2)) paintLighthouse(g, def.tower);
  for (const d of def.decals || []) if (d.kind === 'lamp' && vis(d.x - 1, d.y - 1, d.w + 2, d.h + 2)) lampHead(g, d);
}

const _own = new WeakMap();
/** Tiles drawn by cape.js landmarks so sprites.js skips default shipping-box / cover art on them. */
export function ownedTiles(map) {
  let o = _own.get(map.def);
  if (o) return o;
  o = new Uint8Array(map.w * map.h);
  const own = (x, y, w, h) => {
    for (let j = Math.floor(y); j < y + h; j++) for (let i = Math.floor(x); i < x + w; i++) {
      if ('Hcf'.includes(map.charAt(i, j)) && map.charAt(i, j)) o[j * map.w + i] = 1;
    }
  };
  if (map.def.tower) own(map.def.tower.x, map.def.tower.y, map.def.tower.w, map.def.tower.h);
  if (map.def.cistern) own(map.def.cistern.x, map.def.cistern.y, map.def.cistern.w, map.def.cistern.h);
  for (const p of map.def.props || []) if (p.kind !== 'boxes') own(p.x, p.y, p.w, p.h);
  _own.set(map.def, o);
  return o;
}

/** The cargo cage (荷揚げ籠, exit id 'gondola') on its way in from the sea: an open crate of steel and planks slung under the two haul cables. */
export function drawGondola(g, cable, ex, t, tile, inView) {
  if (ex.openAt == null || !cable) return;
  const left = Math.max(0, ex.openAt - t);
  const x = (cable.x + cable.w + 0.9 + CAGE_V * left) * tile;
  const y = (cable.y + cable.h / 2) * tile + (x - cable.x * tile - 8) * SAG;
  if (!inView(x, y, 160)) return;
  const away = left > 0;
  g.save();
  g.translate(x, y);
  const span = (cableY(cable.h, 1) - cableY(cable.h, 0)) / 2 * tile;
  blot(g, 12, 16, 34, 38, 'rgba(2,8,8,0.42)');                                   // shadow on the surf below
  g.save();
  g.translate(0, 1.5 * Math.sin(t * 2.1));
  g.rotate(away ? 0.035 * Math.sin(t * 2.4) : 0.008 * Math.sin(t * 1.5));       // the load swings, the trolleys stay on their cables
  // floor of planks, open to the sky
  rect(g, -27, -35, 54, 70, INK);
  for (let i = 0; i < 6; i++) { rect(g, -23, -31 + i * 10.4, 46, 9.4, WOOD[i % 4]); rect(g, -23, -31 + i * 10.4, 46, 1.4, 'rgba(255,238,208,0.16)'); }
  // cargo lashed to the seaward side: a crate, a drum, a coil of rope
  rect(g, 3, -27, 18, 24, SHADE + '0.5)'); rect(g, 1, -29, 18, 24, INK); rect(g, 2, -28, 16, 22, '#8a6c44');
  line(g, 'rgba(38,26,14,0.7)', 1.6, [2, -28, 18, -6]); line(g, 'rgba(38,26,14,0.7)', 1.6, [18, -28, 2, -6]);
  disc(g, 12, 9, 8.5, INK); disc(g, 11, 8, 7.4, '#4d6f6a'); ring(g, 11, 8, 4.6, 1.4, 'rgba(12,20,19,0.55)');
  ring(g, 11, 24, 5, 3.2, '#b79c67'); ring(g, 11, 24, 5, 1, 'rgba(60,44,22,0.6)');
  // knee-high rails on three sides, corner posts; the landward side is a chain between two striped posts
  for (const r of [[-24, -34, 48, 4], [-24, 30, 48, 4], [22, -32, 4, 64]]) { rect(g, r[0], r[1], r[2], r[3], '#6f7d78'); rect(g, r[0], r[1], r[2], 1.2, 'rgba(236,244,238,0.45)'); }
  for (let k = -14; k <= 14; k += 14) { rect(g, k - 1, -34, 2, 4, '#2a3432'); rect(g, k - 1, 30, 2, 4, '#2a3432'); }
  for (let k = -20; k <= 20; k += 4) disc(g, -24, k, 1.3, '#c79b46');
  for (const [px, py] of [[-24, -32], [-24, 32], [24, -32], [24, 32]]) { disc(g, px, py, 4.6, INK); disc(g, px, py, 3.2, px < 0 ? '#d8a94c' : '#93a09a'); }
  // sling: four chains from the corners to the hook
  for (const [px, py] of [[-24, -32], [-24, 32], [24, -32], [24, 32]]) { line(g, 'rgba(6,10,10,0.8)', 3.2, [px, py, 0, 0]); line(g, '#a7b1ab', 1.5, [px, py, 0, 0]); }
  disc(g, -24, 0, 9 + 3 * Math.sin(t * 5.2), 'rgba(255,135,64,0.34)'); disc(g, -24, 0, 4.2, '#ff8d42');      // lamp at the way in
  g.restore();
  // spreader beam between the cables, the hook under its middle, a trolley with two sheaves on each cable
  rect(g, -5, -span, 10, 2 * span, INK); rect(g, -3.4, -span, 6.8, 2 * span, '#8f5a36'); rect(g, -3.4, -span, 1.4, 2 * span, 'rgba(255,214,170,0.35)');
  disc(g, 0, 0, 7, INK); ring(g, 0, 0, 4.2, 2.4, '#d2b06a');
  for (const sy of [-span, span]) {
    rect(g, -18, sy - 5, 36, 10, INK); rect(g, -16.5, sy - 3.5, 33, 7, '#7c8883'); rect(g, -16.5, sy - 3.5, 33, 1.4, 'rgba(236,244,238,0.4)');
    for (const sx of [-10, 10]) { disc(g, sx, sy, 4.6, INK); disc(g, sx, sy, 3.4, '#b89047'); }
  }
  g.restore();
}

/**
 * Rotating auxiliary Fresnel beam of 鴎崎灯台: returns { x, y, ang, len, intensity } in world px so render.js can
 * sweep a pale warm beam through the fog and night sky.
 */
export function lighthouseBeam(def, t, condFog) {
  const tw = def && def.tower;
  if (!tw) return null;
  const x = (tw.x + tw.w / 2) * T, y = (tw.y + tw.h / 2) * T;
  const ang = (t * 0.32) % TAU;
  const night = condFog === 'night', heavy = condFog === 'heavy' || condFog === 'rain';
  return { x, y, ang, len: night ? 620 : heavy ? 480 : 400, k: night ? 0.92 : heavy ? 0.65 : 0.45 };
}
