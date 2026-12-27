// The large map of 出撃 (hub): the chart of a destination over the whole screen, with every exit, its number, its name and its kind, the panels that
// start one, and the districts by name. It tells no more than the deploy tab does: boxes are painted as the floor they stand on.
// At first the whole of it. + and −, two fingers, the wheel, L2 and R2 (Q and E) make it larger, a drag, the right stick and the arrow keys move it (mapview.js).
// deployui.js loads this module when the map is opened for the first time.
//   openChart(m)              the sheet → { done: Promise, key(e) → used? }: the keys come from deployui.js, before the ring sees them
//   layNames(m, s, width, o)  what is written on the chart at s px a tile, and where: no name on another one, none on a mark
//   paintGround(m)            the ground alone on a canvas of its own, P px a tile
//   BigMap.now()              for the tests: what is drawn at this moment
import { App } from '../core/app.js';
import { Pad } from '../core/pad.js';
import { UI, lay, rectOf } from '../core/scale.js';
import { clamp, esc } from '../core/util.js';
import { MapView, mapGestures } from './mapview.js';
import { VAULTS, vaultCells, vaultLabel } from '../data/vaults.js';
import { EX_COLOR, KINDS, TILE_RGB, vaultMark } from './mapui.js';
import { sheet, svg } from './kitui.js';

const P = 8;                                                                // px a tile of the painted ground
const MOST = 9e6;                                                           // px of the canvas: a large screen with fine dots does not need them all
const PAN = 620;                                                            // px a second with the right stick or an arrow key, as in a raid (padplaces.js)
const NEARER = new Set(['+', '=', ';']), FURTHER = new Set(['-', '_']);     // as they are printed on the boards
const ARROW = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
const WORD = Object.fromEntries(KINDS);
const JP = 'px "Zen Kaku Gothic New", "Hiragino Sans", sans-serif', NUM = 'px "Big Shoulders Display", sans-serif';

// ------------------------------------------------------------------ the names
/** Where the plate of a mark can stand: beside it, below, above, across, then pushed along above and below. Shares of the way to its edge. */
const AROUND = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 0.9], [-1, 0.9], [1, -0.9], [-1, -0.9], [0.6, 1], [-0.6, 1], [0.6, -1], [-0.6, -1]];
/** Where in its district a name can stand: shares of the way from the middle to the edges, the nearest first. */
const SPOTS = [];
for (let i = -6; i <= 6; i++) for (let j = -8; j <= 8; j++) SPOTS.push([i / 6, j / 8]);
SPOTS.sort((a, b) => Math.hypot(a[0] * 1.5, a[1]) - Math.hypot(b[0] * 1.5, b[1]));

const hits = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
const around = (x, y, hw, hh) => [x - hw, y - hh, x + hw, y + hh];

/**
 * At `s` px a tile: { r, d, exits: [{ n, kind, x, y }], panels: [{ n, x, y }], names: [{ of, text, word, x, y, w, h, px … }] }, px of the chart, x and y the middle.
 * width(text, px, bold) measures. o.px, o.small: type of the exits and of the districts; o.taken: [x0, y0, x1, y1] that have to stay free (the scale).
 * Exits come first, those with the least room before the others, then the dangerous districts, the panels, the other districts and the vaults on the water. What has no room is left out until the chart is larger.
 */
export function layNames(m, s, width, { px = 12, small = 11.5, taken = [] } = {}) {
  const W = m.rows[0].length * s, H = m.rows.length * s, r = clamp(Math.round(s * 1.9), 10, 14), d = clamp(Math.round(s * 1.3), 5, 9);
  const exits = (m.extracts || []).map((e, i) => ({ n: i + 1, kind: e.kind, name: e.name, x: clamp((e.rect[0] + e.rect[2] / 2) * s, r + 2, W - r - 2), y: clamp((e.rect[1] + e.rect[3] / 2) * s, r + 2, H - r - 2) }));
  const panels = (m.switches || []).map((q) => ({ n: (m.extracts || []).findIndex((e) => e.switchId === q.id) + 1, name: q.name, x: (q.x + 0.5) * s, y: (q.y + 0.5) * s }));
  const posts = (m.sectors || []).map(q => ({ text: q.boss, x: (q.x + .5) * s, y: (q.y + .5) * s, w: width(q.boss, px, true) + 14, h: px + 8 }));
  const vaults = (VAULTS[m.id] || []).map(v => ({ v, x: (v.cx + .5) * s, y: (v.cy + .5) * s }));
  const full = [...taken, ...vaults.map(q => around(q.x, q.y, 8, 8)), ...posts.map(q => around(q.x, q.y, q.w / 2, q.h / 2)), ...exits.map((e) => around(e.x, e.y, r + 1, r + 1)), ...panels.map((q) => around(q.x, q.y, d + 1, d + 1))], names = [];
  const fits = (b) => b[0] >= 1 && b[1] >= 1 && b[2] <= W - 1 && b[3] <= H - 1 && !full.some((t) => hits(b, t));
  const put = (n) => { full.push(around(n.x, n.y, n.w / 2 + 1, n.h / 2 + 1)); names.push(n); };
  const h = Math.round(px * 1.5);
  /** The places left for a plate w wide around the mark q of the size g. */
  const places = (q, g, w) => AROUND.map(([i, j]) => [q.x + i * (g + 3 + w / 2), q.y + j * (g + 3 + h / 2)]).filter(([x, y]) => fits(around(x, y, w / 2, h / 2)));
  let left = exits.map((e) => { const a = width(e.name, px, true), word = WORD[e.kind] || ''; return { q: e, forms: [[word, a + width(word, px, true) + 17], ['', a + 10]] }; });
  while (left.length) {
    const ways = left.map((e) => { for (const [word, w] of e.forms) { const at = places(e.q, r, w); if (at.length) return { e, word, w, at }; } return { e, at: [] }; });
    const next = ways.reduce((a, b) => (b.at.length < a.at.length ? b : a));
    if (next.at.length) put({ of: 'exit', n: next.e.q.n, kind: next.e.q.kind, text: next.e.q.name, word: next.word, px, x: next.at[0][0], y: next.at[0][1], w: next.w, h });
    left = left.filter((e) => e !== next.e);
  }
  const red = (m.zones || []).filter((z) => z.tier === 3).map(({ rect: [x, y, w, h] }) => [x * s, y * s, (x + w) * s, (y + h) * s]);
  /**
   * The names of the districts from the danger `most` down to `least`, the dangerous ones first. A red one that is a little too small for its name has it below or above:
   * a red square on the chart that says nothing is a riddle.
   */
  const zones = (most, least) => {
    for (const z of (m.zones || []).filter((z) => (z.tier || 1) <= most && (z.tier || 1) >= least).sort((a, b) => (b.tier || 1) - (a.tier || 1))) {
      const [a, b, zw, zh] = z.rect.map((v) => v * s), w = width(z.name, small, false) + 4, hz = Math.round(small * 1.3);
      const out = w > zw + 6 || hz > zh, box = ([x, y]) => around(x, y, w / 2, hz / 2);
      if (out && (z.tier !== 3 || w > zw * 2.4)) continue;
      const at = out ? [b + zh + hz / 2 + 2, b - hz / 2 - 2].map((y) => [a + zw / 2, y]).find((q) => fits(box(q)) && !red.some((r) => hits(r, box(q))))
        : SPOTS.map(([i, j]) => [a + zw / 2 + j * Math.max(0, (zw - w) / 2), b + zh / 2 + i * Math.max(0, (zh - hz) / 2)]).find((q) => fits(box(q)));
      if (at) put({ of: 'zone', tier: z.tier || 1, text: z.name, px: small, x: at[0], y: at[1], w, h: hz });
    }
  };
  zones(3, 3);                                      // before the plates of the panels: one of those on a red district without a name would be taken for its name
  for (const q of panels) { const w = width(q.name, px, true) + (q.n ? h + 9 : 10), at = places(q, d, w)[0]; if (at) put({ of: 'panel', n: q.n, text: q.name, px, x: at[0], y: at[1], w, h }); }
  zones(2, 1);
  for (const q of vaults) { const text = vaultLabel(q.v), w = width(text, px, true) + 10, at = places(q, 8, w)[0]; if (at) put({ of: 'vault', text, color: q.v.color, px, x: at[0], y: at[1], w, h }); }
  return { r, d, exits, panels, names, posts, vaults };
}

// ------------------------------------------------------------------ the picture
/** The floor under what stands on it: the kind most of its four neighbours have. */
function under(rows, x, y) {
  const n = {};
  let best = '.';
  for (const ch of [rows[y][x + 1], rows[y][x - 1], rows[y + 1]?.[x], rows[y - 1]?.[x]]) if ('",.:_=+'.includes(ch || '#')) { n[ch] = (n[ch] || 0) + 1; if (n[ch] > (n[best] || 0)) best = ch; }
  return best;
}
/** The ground of a map without any mark, with a line every 10 m. */
export function paintGround(m) {
  const c = document.createElement('canvas'), { rows } = m, W = rows[0].length, H = rows.length, g = (c.width = W * P, c.height = H * P, c.getContext('2d'));
  for (let y = 0; y < H; y++) {
    let was = '', from = 0;
    for (let x = 0; x <= W; x++) {
      const ch = x < W ? rows[y][x] : '', col = !ch ? '' : 'rgb(' + (TILE_RGB[ch] && !'PB'.includes(ch) ? TILE_RGB[ch] : TILE_RGB[under(rows, x, y)]).join() + ')';
      if (col === was) continue;
      if (was) { g.fillStyle = was; g.fillRect(from * P, y * P, (x - from) * P, P); }
      was = col; from = x;
    }
  }
  g.fillStyle = 'rgba(159,179,171,0.07)';
  for (let x = 10; x < W; x += 10) g.fillRect(x * P, 0, 1, H * P);
  for (let y = 10; y < H; y += 10) g.fillRect(0, y * P, W * P, 1);
  return c;
}

function ring(c, x, y, r, n, color) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = 'rgba(8,13,12,0.9)'; c.fill();
  c.lineWidth = r > 9 ? 2 : 1.5; c.strokeStyle = color; c.beginPath(); c.arc(x, y, r - 1, 0, Math.PI * 2); c.stroke();
  c.font = '800 ' + Math.max(11.5, Math.round(r * 1.3)) + NUM; c.textAlign = 'center'; c.fillStyle = '#e8e4d8'; c.fillText(String(n), x, y + 0.5);
}

function drawChart(c, m, s, L) {
  // Floating hulls are a chart overlay. Keep the water underneath intact and the contents hidden.
  vaultCells(m, (x, y, ch) => {
    c.fillStyle = 'rgb(' + (ch === '#' || ch === 'D' ? TILE_RGB[ch] : TILE_RGB._).join() + ')';
    c.fillRect(x * s, y * s, s + .25, s + .25);
  });
  const named = new Set(L.names.filter((n) => n.of === 'zone').map((n) => n.text));
  for (const z of m.zones || []) {
    const [x, y, w, h] = z.rect.map((v) => v * s), risky = (z.tier || 1) > 2;
    if (risky && w < 30 && !named.has(z.name)) continue;       // a small red square without a name is a riddle: both come together, nearer by
    c.lineWidth = risky ? 2 : 1; c.strokeStyle = risky ? 'rgba(255,77,58,0.8)' : 'rgba(159,179,171,0.2)';
    c.setLineDash(risky ? [8, 6] : []);
    c.strokeRect(x + 1, y + 1, w - 2, h - 2);
  }
  c.setLineDash([]);
  for (const e of m.extracts || []) {
    const [x, y, w, h] = e.rect.map((v) => v * s), col = EX_COLOR[e.kind];
    c.globalAlpha = 0.35; c.fillStyle = col; c.fillRect(x, y, w, h);
    c.globalAlpha = 1; c.lineWidth = 1.5; c.strokeStyle = col; c.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  }
  c.lineJoin = 'round';
  for (const n of L.names) {
    if (n.of !== 'zone') continue;
    c.font = (n.tier > 2 ? '700 ' : '500 ') + n.px + JP; c.textAlign = 'center';
    c.lineWidth = 3; c.strokeStyle = 'rgba(5,8,7,0.85)'; c.strokeText(n.text, n.x, n.y);
    c.fillStyle = n.tier > 2 ? '#ff9c8f' : '#c8d6d0'; c.fillText(n.text, n.x, n.y);
  }
  for (const { v, x, y } of L.vaults) vaultMark(c, v, x, y, 8);
  for (const q of L.panels) {
    c.beginPath(); c.moveTo(q.x, q.y - L.d); c.lineTo(q.x + L.d, q.y); c.lineTo(q.x, q.y + L.d); c.lineTo(q.x - L.d, q.y); c.closePath();
    c.fillStyle = '#e8e4d8'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(5,8,7,0.9)'; c.stroke();
  }
  for (const q of L.posts) {
    c.fillStyle = '#411915'; c.strokeStyle = '#ff8d78'; c.lineWidth = 1.5;
    c.fillRect(q.x - q.w / 2, q.y - q.h / 2, q.w, q.h); c.strokeRect(q.x - q.w / 2, q.y - q.h / 2, q.w, q.h);
    c.textAlign = 'center'; c.font = '700 ' + (q.h - 8) + JP;
    c.fillStyle = '#ffe0c8'; c.fillText(q.text, q.x, q.y);
  }
  for (const e of L.exits) ring(c, e.x, e.y, L.r, e.n, EX_COLOR[e.kind]);
  for (const n of L.names) {
    if (n.of === 'zone') continue;
    const x = n.x - n.w / 2;
    c.fillStyle = 'rgba(5,8,7,0.84)'; c.fillRect(x, n.y - n.h / 2, n.w, n.h);
    c.font = '700 ' + n.px + JP; c.textAlign = 'left'; c.fillStyle = n.color || '#e8e4d8'; c.fillText(n.text, x + 5, n.y + 0.5);
    if (n.of === 'vault') continue;
    if (n.of === 'panel') { if (n.n) ring(c, x + n.w - n.h / 2 - 1, n.y, n.h / 2 - 1, n.n, EX_COLOR.switch); continue; }
    c.textAlign = 'right'; c.fillStyle = EX_COLOR[n.kind]; c.fillText(n.word, x + n.w - 5, n.y + 0.5);
  }
}

// ------------------------------------------------------------------ the sheet
/** The corners of the window in which the scale may stand, those at the foot first: [class, at the right, at the top]. */
const CORNERS = [['', 0, 0], ['right', 1, 0], ['top', 0, 1], ['top right', 1, 1]], BAR = 30;
/** How much of the box b lies under the others. */
const lapOf = (b, boxes) => boxes.reduce((n, q) => n + Math.max(0, Math.min(b[2], q[2]) - Math.max(b[0], q[0])) * Math.max(0, Math.min(b[3], q[3]) - Math.max(b[1], q[1])), 0);
/** Where the scale stands, `wide` px long, in the window `bw` × `bh` of the view `v`: over none of the `boxes` (exits and their plates) if there is such a corner, and in the one it had (`last`) until
 *  something comes under it. On the whole chart only at the foot: there the names keep clear of it. → { corner, box on the chart } */
export function scaleSpot(v, bw, bh, wide, boxes, last = 0) {
  const at = CORNERS.map(([, right, top]) => { const x = (right ? bw - wide : 0) - v.ox, y = (top ? 0 : bh - BAR) - v.oy; return [x, y, x + wide, y + BAR]; }), lies = at.map((b) => lapOf(b, boxes));
  const corner = v.whole ? (lies[0] && !lies[1] ? 1 : 0) : lies[last] ? lies.indexOf(Math.min(...lies)) : last;
  return { corner, box: at[corner] };
}
let now = null;
export const BigMap = { now: () => now && { ...now } };

export function openChart(m) {
  const button = (act, word, inner) => '<button type="button" class="bm-b' + (act === 'whole' ? ' on' : '') + '" data-act="' + act + '" aria-label="' + word + '"' + (act === 'in' ? ' data-padfirst' : '') + '>' + inner + '</button>';
  const s = sheet('<h3 class="bm-name">' + esc(m.name) + '</h3><button type="button" class="bm-b bm-x" data-close aria-label="閉じる">' + svg('x') + '</button>' +
    '<div class="bm-view" role="img" aria-label="' + esc(m.name) + 'の地図"><canvas></canvas><span class="bm-bar"><i></i><b></b></span></div>' +
    '<div class="bm-zoom" role="group" aria-label="地図の大きさ" data-padtabs="縮小・拡大">' + button('out', '縮小', svg('minus')) + button('whole', '全体を見る', '全体') + button('in', '拡大', svg('plus')) + '</div>',
  { cls: 'bigmap', label: m.name + 'の地図', click: (b) => { App.sfx('ui_click'); if (b.dataset.act === 'whole') { view.reset(); dirty = true; } else step(b.dataset.act === 'in' ? 1 : -1); } });
  if (!s.root) return { done: s.done, key: () => false };
  const box = s.root.querySelector('.bm-view'), cv = box.querySelector('canvas'), bar = box.querySelector('.bm-bar'), c = cv.getContext('2d'), [out, , into] = s.root.querySelectorAll('.bm-zoom button');
  const view = new MapView(), W = m.rows[0].length, H = m.rows.length, ground = paintGround(m), held = new Set();
  let dirty = true, laid = null, laidFor = '', corner = 0, raf = 0, last = 0;
  const step = (by) => { if (view.step(by, W / 2, H / 2)) dirty = true; };
  const width = (text, px, bold) => { c.font = (bold ? '700 ' : '500 ') + px + JP; return c.measureText(text).width; };

  function paint() {
    const bw = box.clientWidth, bh = box.clientHeight;
    if (!(bw > 20) || !(bh > 20)) return;
    dirty = false;
    view.size(bw, bh, W, H);
    const { s: k, ox, oy, whole, most } = view, dpr = Math.min(UI.z > 1 ? 3 : 2, (window.devicePixelRatio || 1) * UI.z, Math.sqrt(MOST / (bw * bh))), cw = W * k, ch = H * k;
    if (cv.width !== Math.round(bw * dpr) || cv.height !== Math.round(bh * dpr)) { cv.width = Math.round(bw * dpr); cv.height = Math.round(bh * dpr); }
    // Resizing resets the context. Measure and draw the same fractional glyph widths
    // so コンテナヤード fits after one zoom step even on a 320 px phone.
    if ('textRendering' in c) c.textRendering = 'geometricPrecision';
    // the scale: over no exit and no plate. The names of the whole chart are laid around it
    const m30 = k * 30 > bw * 0.45 ? 10 : 30, long = Math.round(m30 * k), marks = (m.extracts || []).map(({ rect: [a, d, w, h] }) => around((a + w / 2) * k, (d + h / 2) * k, 16, 16));
    for (const q of m.sectors || []) marks.push(around((q.x + .5) * k, (q.y + .5) * k, 30, 16));
    let spot = scaleSpot(view, bw, bh, long + 48, marks, corner);
    const top = clamp(Math.round(Math.min(k * 2.2, bw / 40)), 14, 19), px = clamp(Math.round(k * 3), 12, top), small = clamp(Math.round(k * 2.8), Math.min(UI.w, UI.h) < 600 ? 11.5 : 12, top - 1), key = [k, bw, bh, px].join();
    if (key !== laidFor) { laid = layNames(m, k, width, { px, small, taken: whole ? [spot.box] : [] }); laidFor = key; }
    if (!whole) spot = scaleSpot(view, bw, bh, long + 48, [...marks, ...laid.names.filter((n) => n.of !== 'zone').map((n) => around(n.x, n.y, n.w / 2, n.h / 2))], corner);
    corner = spot.corner;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
    c.setTransform(dpr, 0, 0, dpr, ox * dpr, oy * dpr);
    c.imageSmoothingEnabled = k * dpr < P;                                  // larger than it was painted it is all squares: they stay sharp
    c.imageSmoothingQuality = 'high';
    c.textBaseline = 'middle';
    c.drawImage(ground, 0, 0, cw, ch);
    drawChart(c, m, k, laid);
    bar.lastChild.textContent = m30 + 'm'; bar.firstChild.style.width = long + 'px'; bar.className = 'bm-bar ' + CORNERS[corner][0];
    s.root.classList.toggle('near', !whole);
    s.root.dataset.padstick = whole ? '' : '動かす';                          // what the foot says of the right stick (padnav.js)
    out.setAttribute('aria-disabled', whole); into.setAttribute('aria-disabled', most);
    now = { s: k, whole, most, ox, oy, bw, bh, bar: spot.box, ...laid };
  }

  /** Once a frame: what the stick and the held arrow keys move, and the picture when something has changed. */
  const tick = (t) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (t - last) / 1000), p = Pad.state;
    last = t;
    let x = 0, y = 0;
    if (p.used && p.rm >= 0.12) { x -= p.rx * p.rm; y -= p.ry * p.rm; }
    for (const k of held) { x -= ARROW[k][0]; y -= ARROW[k][1]; }
    if ((x || y) && view.pan(x * PAN * dt, y * PAN * dt)) dirty = true;
    if (dirty) paint();
  };

  mapGestures(box, (e) => { const r = rectOf(box); return { x: lay(e.clientX) - r.left, y: lay(e.clientY) - r.top }; }, {
    zoom: (f, x, y) => { if (view.zoom(f, x, y)) dirty = true; },
    pan: (dx, dy) => { if (view.pan(dx, dy)) dirty = true; },
    tap() {},
  });
  // the browser makes nothing of these touches: after a flick it would swallow the next tap for half a second, also one on + or ×
  box.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
  const size = new ResizeObserver(() => { dirty = true; }), up = (e) => held.delete(e.code), none = () => held.clear();
  size.observe(box);
  window.addEventListener('keyup', up, true); window.addEventListener('blur', none);
  if (document.fonts?.ready) document.fonts.ready.then(() => { laidFor = ''; dirty = true; });
  raf = requestAnimationFrame((t) => { last = t; tick(t); });
  s.done.then(() => {
    cancelAnimationFrame(raf); size.disconnect(); now = null;
    window.removeEventListener('keyup', up, true); window.removeEventListener('blur', none);
    ground.width = ground.height = cv.width = cv.height = 0;               // Safari keeps the memory of a canvas until it is collected
  });
  return {
    done: s.done,
    /** + and − at any time; the arrow keys while there is something to move, else they are the ring's. */
    key(e) {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || !s.root.isConnected) return false;
      if (NEARER.has(e.key) || FURTHER.has(e.key)) { step(NEARER.has(e.key) ? 1 : -1); return true; }
      if (!ARROW[e.code] || view.whole) return false;
      if (!e.repeat && view.pan(ARROW[e.code][0] * -24, ARROW[e.code][1] * -24)) dirty = true;      // a short tap can lie between two frames
      held.add(e.code);
      return true;
    },
  };
}
