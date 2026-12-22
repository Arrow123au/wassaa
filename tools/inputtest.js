// FOGLINE input test bed (input agent). Dark full-screen root with the touch controls, a live readout of
// Input.state, a log of pressed() actions and a few toggles. Exposes window.__tt for tests/input.e2e.mjs.
// CSP-safe: no inline script/style; styles are set through element.style.
import { Input } from '../js/core/input.js';

const P = new URLSearchParams(location.search);
const flag = (k, d) => (P.has(k) ? P.get(k) !== '0' : d);
const $ = (id) => document.getElementById(id);
const css = (el, o) => { Object.assign(el.style, o); return el; };
const FONT_JP = '"Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", "IPAGothic", sans-serif';

// The bundled fonts of the game (css/game.css has the same files).
for (const [name, file, weight] of [['Big Shoulders Display', 'BigShouldersDisplay', '100 900'], ['Zen Kaku Gothic New', 'ZenKakuGothicNew-Medium', '500'], ['Zen Kaku Gothic New', 'ZenKakuGothicNew-Bold', '700']]) {
  document.fonts.add(new FontFace(name, 'url("../assets/fonts/' + file + '.woff2") format("woff2")', { weight, display: 'swap' }));
}

css(document.documentElement, { height: '100%', background: '#050807' });
css(document.body, { margin: '0', height: '100%', overflow: 'hidden', position: 'fixed', inset: '0', color: '#e8e4d8', fontFamily: FONT_JP, touchAction: 'none', overscrollBehavior: 'none' });
const root = css($('root'), { position: 'absolute', inset: '0', overflow: 'hidden', touchAction: 'none', background: 'radial-gradient(120% 90% at 50% 40%, #243430 0%, #16201e 45%, #0e1514 100%)' });
const cv = css($('cv'), { position: 'absolute', inset: '0', width: '100%', height: '100%', zIndex: '0', display: 'block' });
const hud = css($('hud'), { position: 'absolute', inset: '0', zIndex: '10', pointerEvents: 'none' });
const ctx = cv.getContext('2d');

// ------------------------------------------------------------------ test hooks
const T = (window.__tt = {
  Input, ready: false, frames: 0, autoConsume: true,
  log: [], counts: {}, fireFrames: 0, edgeCount: 0, aimFrames: 0, sprintFrames: 0, maxMoveMag: 0,
  reset() { this.log.length = 0; this.counts = {}; this.fireFrames = 0; this.edgeCount = 0; this.aimFrames = 0; this.sprintFrames = 0; this.maxMoveMag = 0; },
  /** Visible button rects from the DOM (client px). */
  buttonRects() {
    const out = {};
    for (const el of root.querySelectorAll('.tc-btn')) {
      if (el.classList.contains('is-hide')) continue;
      const r = el.getBoundingClientRect();   // unscaled box (the face scales on press / pop-in)
      out[el.dataset.action] = { x: r.left, y: r.top, w: r.width, h: r.height };
    }
    return out;
  },
});

// ------------------------------------------------------------------ Input
Input.init(root);
Input.init(root); // idempotency check: must not double-bind
Input.setLayout({
  leftHanded: flag('left', false), showOnDesktop: flag('show', false),
  scale: P.has('scale') ? Number(P.get('scale')) : 1, opacity: P.has('opacity') ? Number(P.get('opacity')) : 1,
});
if (flag('interact', false)) Input.setButton('interact', { visible: true, label: '調べる' });
if (flag('throw', false)) { Input.setButton('throw', { visible: true, label: '破片', badge: 3 }); Input.setButton('throwNext', { visible: true }); }

// ------------------------------------------------------------------ panel (sits in the top-centre HUD strip)
const panel = css(document.createElement('div'), {
  position: 'absolute', left: '50%', top: 'calc(env(safe-area-inset-top, 0px) + 6px)', transform: 'translateX(-50%)',
  width: '290px', display: flag('panel', true) ? 'flex' : 'none', flexWrap: 'wrap', gap: '4px', justifyContent: 'center',
  pointerEvents: 'auto', zIndex: '2',
});
hud.appendChild(panel);
const S = { left: flag('left', false), on: true, show: flag('show', false), interact: flag('interact', false) ? 1 : 0, throw: flag('throw', false), prog: false, scaleI: 1, opI: 0 };
const SCALES = [0.8, 1, 1.3], OPS = [1, 0.6, 0.3];
const INTERACT = [null, ['調べる', false], ['開く', false], ['脱出', true]];
function pbtn(label, fn) {
  const b = css(document.createElement('button'), {
    font: '700 11px/1 ' + FONT_JP, color: '#e8e4d8', background: 'rgba(14,21,20,.72)', border: '1px solid rgba(232,228,216,.35)',
    borderRadius: '6px', padding: '6px 7px', cursor: 'pointer', touchAction: 'manipulation',
  });
  b.type = 'button';
  b.addEventListener('click', () => { fn(b); b.blur(); refreshPanel(); });
  panel.appendChild(b);
  b._label = label;
  return b;
}
const B = {
  left: pbtn('左手', () => { S.left = !S.left; Input.setLayout({ leftHanded: S.left }); }),
  on: pbtn('有効', () => { S.on = !S.on; Input.enable(S.on); }),
  interact: pbtn('調べる', () => { S.interact = (S.interact + 1) % INTERACT.length; applyInteract(); }),
  prog: pbtn('進捗', () => { S.prog = !S.prog; if (!S.prog) { Input.setButton('reload', { progress: 0 }); Input.setButton('heal', { badge: null }); } }),
  throw: pbtn('投げる', () => { S.throw = !S.throw; Input.setButton('throw', { visible: S.throw, label: '破片', badge: 3 }); Input.setButton('throwNext', { visible: S.throw }); }),
  show: pbtn('PC表示', () => { S.show = !S.show; Input.setLayout({ showOnDesktop: S.show }); }),
  scale: pbtn('大きさ', () => { S.scaleI = (S.scaleI + 1) % SCALES.length; Input.setLayout({ scale: SCALES[S.scaleI] }); }),
  op: pbtn('濃さ', () => { S.opI = (S.opI + 1) % OPS.length; Input.setLayout({ opacity: OPS[S.opI] }); }),
};
function applyInteract() {
  const v = INTERACT[S.interact];
  if (!v) Input.setButton('interact', { visible: false, highlight: false, progress: 0 });
  else Input.setButton('interact', { visible: true, label: v[0], highlight: v[1], progress: 0 });
}
function refreshPanel() {
  const st = { left: S.left, on: S.on, interact: S.interact > 0, throw: S.throw, prog: S.prog, show: S.show, scale: S.scaleI !== 1, op: S.opI !== 0 };
  for (const k in B) {
    const b = B[k];
    let txt = b._label;
    if (k === 'scale') txt += ' ' + SCALES[S.scaleI];
    if (k === 'op') txt += ' ' + OPS[S.opI];
    if (k === 'interact' && S.interact) txt = '操作:' + INTERACT[S.interact][0];
    b.textContent = txt;
    b.style.borderColor = st[k] ? '#e8e4d8' : 'rgba(232,228,216,.35)';
    b.style.background = st[k] ? 'rgba(232,228,216,.22)' : 'rgba(14,21,20,.72)';
  }
}
refreshPanel();

// ------------------------------------------------------------------ readout (never interactive; placed by placeFurniture)
const readout = css(document.createElement('pre'), {
  position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', margin: '0', padding: '8px 10px',
  font: '500 11px/1.45 ui-monospace, "DejaVu Sans Mono", monospace', color: 'rgba(232,228,216,.86)',
  background: 'rgba(8,13,12,.55)', border: '1px solid rgba(159,179,171,.18)', borderRadius: '6px',
  whiteSpace: 'pre', pointerEvents: 'none', zIndex: '1', maxWidth: '92vw', overflow: 'hidden',
});
hud.appendChild(readout);
let lastText = '';

// ------------------------------------------------------------------ demo (progress / badges)
let demoT = 0;
const demo = flag('demo', false);
if (demo) {
  S.prog = true;
  Input.setButton('heal', { badge: 2 });
  Input.setButton('swap', { enabled: true });
  refreshPanel();
}

// ------------------------------------------------------------------ canvas scene
let W = 0, H = 0, dpr = 1;
const pl = { x: 0, y: 0, a: 0 };
function resize() {
  dpr = Math.min(2, window.devicePixelRatio || 1);
  W = root.clientWidth; H = root.clientHeight;
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  if (!pl.x) { pl.x = W / 2; pl.y = H / 2; }
}
window.addEventListener('resize', resize);
resize();

/**
 * HUD regions the controls must avoid, in root px. Landscape: the strips from the input brief. Portrait: a 300 px
 * top-centre strip cannot sit beside the corner buttons below ~424 px width, so the suggested adaptation (reported
 * to the HUD agent) is: status block between the corner buttons, timer/compass strip under the corner buttons,
 * weapon strip at the bottom. tests/input.e2e.mjs checks the same rectangles.
 */
function reserved() {
  const L = Input.getLayout();
  const pz = L.buttons.pause;
  const x0 = pz.x + pz.r + 8;
  if (!L.portrait) {
    return [
      ['時計/方位', W / 2 - 150, 0, 300, 70],
      ['体力/状態', x0, 0, 230, 80],
      ['武器/弾薬', W / 2 - 140, H - 64, 280, 64],
    ];
  }
  const inv = L.buttons.inventory, mp = L.buttons.map;
  const xr = Math.min(inv.x - inv.r, mp.x - mp.r) - 8;
  const top2 = Math.max(80, inv.y + inv.r, mp.y + mp.r) + 8;
  const tw = Math.min(300, W - 20);
  return [
    ['体力/状態', x0, 0, Math.min(230, xr - x0), 80],
    ['時計/方位', W / 2 - tw / 2, top2, tw, 70],
    ['武器/弾薬', W / 2 - 140, H - 64, 280, 64],
  ];
}

// Test-page furniture (panel, readout, dummy player) is moved out of the controls' way when the layout changes.
let furnKey = '', playerY = 0;
function placeFurniture(L) {
  const key = W + 'x' + H + ':' + L.portrait + ':' + L.scale.toFixed(3) + ':' + L.leftHanded + ':' + panel.style.display;
  if (key === furnKey) return;
  furnKey = key;
  if (!L.portrait) {
    css(panel, { top: 'calc(env(safe-area-inset-top, 0px) + 6px)' });
    // readout just under the top-centre HUD strip, clear of the thumb clusters; player below it
    css(readout, { top: 'calc(env(safe-area-inset-top, 0px) + 78px)', transform: 'translate(-50%,0)', fontSize: W < 800 ? '10px' : '11px' });
    playerY = Math.max(H / 2, 78 + readout.offsetHeight + 28);
    return;
  }
  // portrait: panel under the corner buttons, readout under the panel, player between readout and thumb cluster
  const inv = L.buttons.inventory, mp = L.buttons.map;
  const top2 = Math.round(Math.max(80, inv.y + inv.r, mp.y + mp.r) + 8);
  css(panel, { top: top2 + 'px' });
  const ph = panel.style.display === 'none' ? 0 : panel.offsetHeight + 6;
  css(readout, { top: (top2 + ph) + 'px', transform: 'translate(-50%,0)', fontSize: W < 380 ? '9px' : '10px' });
  let cluster = Math.min(L.hints.move.y - L.hints.move.r, L.hints.aim.y - L.hints.aim.r);
  for (const k of ['reload', 'swap', 'heal', 'interact', 'throw', 'sprint', 'sneak']) {
    const b = L.buttons[k];
    if (b.visible) cluster = Math.min(cluster, b.y - b.r);
  }
  const rb = top2 + ph + readout.offsetHeight;
  playerY = cluster - rb > 40 ? (rb + cluster) / 2 : H * 0.4;
}

function draw() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  // grid
  ctx.strokeStyle = 'rgba(159,179,171,.06)'; ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = ((-pl.x % 32) + 32) % 32; x < W; x += 32) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, H); }
  for (let y = ((-pl.y % 32) + 32) % 32; y < H; y += 32) { ctx.moveTo(0, y + 0.5); ctx.lineTo(W, y + 0.5); }
  ctx.stroke();
  const L = Input.getLayout();
  // zones
  if (flag('zones', true)) {
    ctx.setLineDash([3, 5]); ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(159,179,171,.25)';
    const mz = L.moveZone, az = L.aimZone;
    ctx.strokeRect(mz.x + 0.5, mz.y + 0.5, mz.w - 1, mz.h - 1);
    ctx.strokeStyle = 'rgba(255,77,58,.22)';
    ctx.strokeRect(az.x + 0.5, az.y + 0.5, az.w - 1, az.h - 1);
    ctx.setLineDash([]);
  }
  // reserved HUD regions
  ctx.font = '600 10px ' + FONT_JP;
  for (const [label, x, y, w, h] of reserved()) {
    ctx.fillStyle = 'rgba(232,228,216,.05)'; ctx.fillRect(x, y, w, h);
    ctx.setLineDash([4, 4]); ctx.strokeStyle = 'rgba(232,228,216,.3)'; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(232,228,216,.35)'; ctx.fillText('HUD ' + label, x + 6, y + h - 6);
  }
  // player
  const st = Input.state;
  const cx = W / 2, cy = playerY || H / 2;
  let aim = null;
  if (st.mouse.active && !st.touch) aim = Math.atan2(st.mouse.y - cy, st.mouse.x - cx);
  else if (st.aimActive) aim = Math.atan2(st.aim.y, st.aim.x);
  if (aim != null) pl.a = aim;
  else if (st.moveMag > 0.05) pl.a = Math.atan2(st.move.y, st.move.x);
  if (aim != null) {
    ctx.strokeStyle = st.fire ? '#ff4d3a' : 'rgba(232,228,216,.5)'; ctx.lineWidth = st.fire ? 2 : 1;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(pl.a) * 220, cy + Math.sin(pl.a) * 220); ctx.stroke();
  }
  ctx.fillStyle = st.sneak ? '#9fb3ab' : st.sprint ? '#fff' : '#c9b98f';
  ctx.strokeStyle = '#0e1514'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, cy, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#0e1514'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(pl.a) * 12, cy + Math.sin(pl.a) * 12); ctx.stroke();
  if (st.throwAim.on) {      // where it would land (the game draws this in js/render/render.js)
    ctx.strokeStyle = '#ffce76'; ctx.lineWidth = 1.5;
    const tx = cx + st.throwAim.x * 160, ty = cy + st.throwAim.y * 160;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(tx, ty); ctx.moveTo(tx + 26, ty); ctx.arc(tx, ty, 26, 0, Math.PI * 2); ctx.stroke();
  }
  if (st.mouse.active && !st.touch) {
    ctx.strokeStyle = st.fire ? '#ff4d3a' : '#e8e4d8'; ctx.lineWidth = 1.5;
    const mx = st.mouse.x, my = st.mouse.y;
    ctx.beginPath(); ctx.arc(mx, my, 9, 0, Math.PI * 2); ctx.moveTo(mx - 14, my); ctx.lineTo(mx - 5, my); ctx.moveTo(mx + 5, my); ctx.lineTo(mx + 14, my);
    ctx.moveTo(mx, my - 14); ctx.lineTo(mx, my - 5); ctx.moveTo(mx, my + 5); ctx.lineTo(mx, my + 14); ctx.stroke();
  }
}

const f2 = (v) => (v >= 0 ? '+' : '') + v.toFixed(2);
const dot = (b) => (b ? '●' : '·');
function text() {
  const st = Input.state, L = Input.getLayout();
  const recent = T.log.slice(-6).join(' ');
  const counts = Object.keys(T.counts).map((k) => k + '×' + T.counts[k]).join(' ');
  return [
    'move  x ' + f2(st.move.x) + ' y ' + f2(st.move.y) + '  |' + st.moveMag.toFixed(2) + '|  sprint ' + dot(st.sprint) + ' sneak ' + dot(st.sneak),
    'aim   x ' + f2(st.aim.x) + ' y ' + f2(st.aim.y) + '  |' + st.aimMag.toFixed(2) + '|  active ' + dot(st.aimActive) + ' fire ' + dot(st.fire) + ' edges ' + T.edgeCount,
    'throw ' + dot(st.throwAim.on) + ' x ' + f2(st.throwAim.x) + ' y ' + f2(st.throwAim.y),
    'mouse ' + Math.round(st.mouse.x) + ',' + Math.round(st.mouse.y) + ' ' + dot(st.mouse.active) + '  touch ' + dot(st.touch) +
      '  ' + L.w + 'x' + L.h + (L.portrait ? ' portrait' : ' landscape') + ' s' + L.scale.toFixed(2) + (L.leftHanded ? ' left' : ''),
    'log   ' + (recent || '-'),
    'count ' + (counts || '-'),
  ].join('\n');
}

// ------------------------------------------------------------------ loop
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  let dt = (now - last) / 1000; last = now;
  if (!(dt > 0)) dt = 0; if (dt > 0.1) dt = 0.1;
  Input.update(dt);
  const st = Input.state;
  T.frames++;
  if (st.fire) T.fireFrames++;
  if (st.fireEdge) T.edgeCount++;
  if (st.aimActive) T.aimFrames++;
  if (st.sprint) T.sprintFrames++;
  if (st.moveMag > T.maxMoveMag) T.maxMoveMag = st.moveMag;
  if (T.autoConsume) {
    for (const a of Input.ACTIONS) {
      if (Input.pressed(a)) {
        T.log.push(a); T.counts[a] = (T.counts[a] || 0) + 1;
        if (T.log.length > 200) T.log.splice(0, 100);
        if (a === 'inventory' || a === 'map' || a === 'pause') Input.haptic('tick');
      }
    }
  }
  // move the dummy player so the readout has something to show
  const sp = st.sprint ? 185 : st.sneak || (st.touch && st.moveMag < 0.45) ? 55 : 115;
  if (st.moveMag > 0.05) { pl.x += st.move.x / st.moveMag * sp * dt; pl.y += st.move.y / st.moveMag * sp * dt; }
  if (S.prog) {
    demoT = (demoT + dt / 2.2) % 1;
    Input.setButton('reload', { progress: demo ? 0.62 : demoT });
    Input.setButton('heal', { badge: 2 });
  }
  draw();
  const t = text();
  if (t !== lastText) { lastText = t; readout.textContent = t; }
  placeFurniture(Input.getLayout());   // after the readout has its text (its height is measured)
}
requestAnimationFrame((now) => { last = now; T.ready = true; frame(now); });
