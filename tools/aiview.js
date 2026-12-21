// FOGLINE — AI debug viewer (ai agent tool). Runs a Raid on map_port with a top-down debug view of every actor:
// faction colours, state letters, view cones, current paths, noise circles, bullets. Keyboard/mouse or autopilot player.
// Serve the project (node tools/serve.mjs 8781) and open /tools/aiview.html
// URL params: seed=N, t=seconds to pre-simulate, x,y (tile to centre), zoom, speed (0|1|4|16), auto=1 (autopilot player),
// god=0 (mortal player), follow=1, sel=actorId, fog=heavy|light, cones=0, paths=0, noise=0, hidden=1 (park the player
// in the sealed vault so the AI is observed undisturbed).
import MAP from '../js/data/map_port.js';
import { Raid } from '../js/raid/raid.js';
import { AI_DEBUG } from '../js/raid/ai.js';
import { newProfile, beginRaid } from '../js/game/profile.js';
import { newItem } from '../js/game/itemutil.js';
import { findPath, smoothPath } from '../js/world/path.js';

const q = new URLSearchParams(location.search);
const T = 32;
const DT = 1 / 60;
const FC = { runner: '#d9c9a0', stray: '#a07a4a', warden: '#e8e4d8', rival: '#6f8fb8', boss: '#ff4d3a' };
const SC = { patrol: '#8d968f', suspicious: '#e8b04a', investigate: '#e8b04a', combat: '#ff4d3a', search: '#d98a3a', return: '#7fa39a' };
const SL = { patrol: 'P', suspicious: 'S', investigate: 'I', combat: 'C', search: 'F', return: 'R' };
const NC = { shot: '#ff4d3a', step: '#e8e4d8', loot: '#e8b04a', voice: '#6f8fb8', reload: '#9fb3ab', impact: '#555', heal: '#7fd17f', switch: '#fff', door: '#fff' };
const TILE_COL = {
  '"': '#24352a', ',': '#202628', '.': '#323a38', ':': '#3a362d', '_': '#3f3a31', '=': '#2f373b', '+': '#4a4334', 'P': '#323a38', 'B': '#3a2a28',
  '#': '#9aa09a', '%': '#8a5040', 'H': '#3d6c80', 'w': '#7fb0c0', 'f': '#59605a', '~': '#0f2a33', 'T': '#1b3b21', 'v': '#6d4a3b',
  'c': '#8b7b55', 'D': '#ff4d3a', 'K': '#b4884f', 'W': '#5d7f4f', 'M': '#c9d6d4', 'F': '#8f8f74', 'X': '#c4573a', 'S': '#2e3740', 'L': '#6b7d8f',
};

const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
const statsEl = document.getElementById('stats');
const selEl = document.getElementById('sel');
const ui = (id) => document.getElementById(id);

let raid = null, seed = 0, speed = q.has('speed') ? Number(q.get('speed')) : 1;
let auto = q.get('auto') === '1', god = q.get('god') !== '0', follow = q.get('follow') === '1';
let cam = { x: 0, y: 0, z: 0.25 };
let sel = null, acc = 0, lastMs = 0, frameMs = 0;
let layer = null;
const keys = new Set();
const once = new Set();
const mouse = { x: 0, y: 0, down: false, inside: false };
const input = {
  state: { move: { x: 0, y: 0 }, moveMag: 0, aim: { x: 1, y: 0 }, aimActive: false, aimMag: 0, fire: false, sprint: false,
    sneak: false, mouse: { x: 0, y: 0, active: false }, touch: false },
  pressed(a) { if (once.has(a)) { once.delete(a); return true; } return false; },
};
const pilot = { path: null, pi: 0, t: 0, goal: null };

ui('cones').checked = q.get('cones') !== '0';
ui('paths').checked = q.get('paths') !== '0';
ui('noise').checked = q.get('noise') !== '0';

function newRaid(s) {
  seed = s >>> 0;
  const p = newProfile();
  beginRaid(p);
  // a rifle for the test player so fights resolve
  p.loadout.primary = newItem('ar_kestrel', { ld: { a: 'a556_fmj', n: 30 } });
  if (p.loadout.pockets) p.loadout.pockets.items.length = 0;
  const rig = newItem('rig_assault');
  p.loadout.rig = rig;
  if (rig.g) { rig.g.items.length = 0; }
  raid = new Raid({ mapDef: MAP, inv: p.loadout, seed, profile: p, dev: { god }, fog: q.get('fog') || undefined, timeLimit: 3600 });
  raid.player.infiniteAmmo = true;
  raid.player.syncFromInv();
  if (q.get('hidden') === '1') hidePlayer();
  buildLayer();
  sel = null;
  if (q.has('sel')) sel = raid.actors.find((a) => a.id === Number(q.get('sel'))) || null;
  if (!q.has('x')) fitMap();
}

/** Park the player in the smallest enclosed walkable region (the sealed vault): unseen and unreachable. */
function hidePlayer() {
  const m = raid.map, w = m.w, h = m.h, comp = new Int32Array(w * h);
  let best = null, bestN = 1e9, label = 0;
  for (let i = 0; i < w * h; i++) {
    if (comp[i] || !m.walkable(i % w, (i / w) | 0)) continue;
    label++;
    const st = [i]; comp[i] = label; const cells = [];
    while (st.length) {
      const c = st.pop(); cells.push(c);
      const x = c % w, y = (c - x) / w;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const j = ny * w + nx;
        if (!comp[j] && m.walkable(nx, ny)) { comp[j] = label; st.push(j); }
      }
    }
    if (cells.length >= 4 && cells.length < bestN) { bestN = cells.length; best = cells; }
  }
  if (best && bestN < 200) {
    const c = best[best.length >> 1];
    raid.player.x = (c % w) * T + 16; raid.player.y = ((c / w) | 0) * T + 16;
  }
}

function buildLayer() {
  const m = raid.map;
  const S = 8;
  layer = document.createElement('canvas');
  layer.width = m.w * S; layer.height = m.h * S;
  const g = layer.getContext('2d');
  for (let y = 0; y < m.h; y++) {
    for (let x = 0; x < m.w; x++) {
      let ch = m.charAt(x, y);
      if ('KWMFXSLPB'.includes(ch) && ch !== 'B') ch = ch; // containers keep their own colour
      g.fillStyle = TILE_COL[ch] || '#000';
      g.fillRect(x * S, y * S, S, S);
    }
  }
  // zone outlines + names
  g.strokeStyle = 'rgba(159,179,171,0.35)'; g.lineWidth = 1; g.font = '10px sans-serif'; g.fillStyle = 'rgba(232,228,216,0.55)';
  for (const z of m.zones) {
    g.strokeRect(z.rect[0] * S + 0.5, z.rect[1] * S + 0.5, z.rect[2] * S - 1, z.rect[3] * S - 1);
    g.fillText(z.id + ' t' + (z.tier || 1), z.rect[0] * S + 3, z.rect[1] * S + 11);
  }
  // extracts
  for (const ex of raid.extracts) {
    g.strokeStyle = ex.open ? '#7fd17f' : '#ff4d3a'; g.lineWidth = 2;
    g.strokeRect(ex.x / T * S, ex.y / T * S, ex.w / T * S, ex.h / T * S);
  }
}

function fitMap() {
  const r = cv.getBoundingClientRect();
  const m = raid.map;
  cam.z = Math.min(r.width / m.pxW, r.height / m.pxH);
  cam.x = m.pxW / 2; cam.y = m.pxH / 2;
}

function resize() {
  const r = cv.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

const W2S = (wx, wy, out) => { const r = cv.getBoundingClientRect(); out[0] = (wx - cam.x) * cam.z + r.width / 2; out[1] = (wy - cam.y) * cam.z + r.height / 2; return out; };
const S2W = (sx, sy) => { const r = cv.getBoundingClientRect(); return [cam.x + (sx - r.width / 2) / cam.z, cam.y + (sy - r.height / 2) / cam.z]; };
const P = [0, 0];

// ───────────────────────────────────────────── player control ─────────────────────────────────────────────

function updateInput() {
  const st = input.state;
  if (auto) { autopilot(); return; }
  let mx = 0, my = 0;
  if (keys.has('KeyW')) my -= 1; if (keys.has('KeyS')) my += 1; if (keys.has('KeyA')) mx -= 1; if (keys.has('KeyD')) mx += 1;
  const l = Math.hypot(mx, my) || 1;
  st.move.x = mx / l; st.move.y = my / l; st.moveMag = mx || my ? 1 : 0;
  st.sprint = keys.has('ShiftLeft') || keys.has('ShiftRight');
  st.mouse.active = mouse.inside; st.mouse.x = mouse.x; st.mouse.y = mouse.y;
  st.fire = mouse.down;
  st.touch = false;
}

/** Scripted player: wander between random points, shoot visible hostiles. */
function autopilot() {
  const p = raid.player, st = input.state;
  st.touch = true; st.mouse.active = false; st.sprint = false;
  pilot.t -= DT;
  if (!pilot.path || pilot.t <= 0) {
    const pt = raid.map.randomFloor([Math.max(0, Math.floor(p.x / T) - 18), Math.max(0, Math.floor(p.y / T) - 18), 36, 36], raid.rng);
    const grid = { w: raid.map.w, h: raid.map.h, walkable: (x, y) => raid.map.walkable(x, y) };
    const path = pt ? findPath(grid, p.x, p.y, pt[0], pt[1]) : null;
    pilot.path = path ? smoothPath(grid, path, 13, T, p.x, p.y) : null; pilot.pi = 0; pilot.t = 12;
  }
  let mx = 0, my = 0;
  if (pilot.path && pilot.pi < pilot.path.length) {
    const wx = pilot.path[pilot.pi], wy = pilot.path[pilot.pi + 1];
    const dx = wx - p.x, dy = wy - p.y, d = Math.hypot(dx, dy);
    if (d < 12) pilot.pi += 2; else { mx = dx / d; my = dy / d; }
  } else pilot.t = 0;
  st.move.x = mx; st.move.y = my; st.moveMag = mx || my ? 0.8 : 0;
  let tgt = null, bd = 1e9;
  for (const a of raid.actors) {
    if (a === p || a.dead || !a.seenByPlayer || !raid.hostile(p, a)) continue;
    const d = Math.hypot(a.x - p.x, a.y - p.y);
    if (d < bd) { bd = d; tgt = a; }
  }
  if (tgt) {
    st.aimActive = true; st.aimMag = 1; st.aim.x = tgt.x - p.x; st.aim.y = tgt.y - p.y; st.fire = (raid.t * 2 % 1) < 0.6;
    st.move.x *= 0.4; st.move.y *= 0.4;
  } else { st.aimActive = false; st.fire = false; }
  if (p.ammoInMag() === 0) once.add('reload');
}

// ─────────────────────────────────────────────────── loop ───────────────────────────────────────────────────

function step(n) {
  for (let i = 0; i < n; i++) {
    updateInput();
    const t0 = performance.now();
    raid.update(DT, input);
    frameMs = frameMs * 0.95 + (performance.now() - t0) * 0.05;
    if (raid.state !== 'play' && raid.state !== 'dying') break;
  }
}

function syncCam() {
  const r = cv.getBoundingClientRect();
  if (follow && raid.player) { cam.x = raid.player.x; cam.y = raid.player.y; }
  raid.cam.x = cam.x; raid.cam.y = cam.y; raid.cam.zoom = cam.z; raid.cam.vw = r.width; raid.cam.vh = r.height;
}

function frame(ms) {
  const dt = Math.min(0.1, (ms - lastMs) / 1000 || 0);
  lastMs = ms;
  syncCam();
  if (speed > 0) {
    acc += dt * speed;
    let n = Math.floor(acc / DT);
    acc -= n * DT;
    if (n > 40) { n = 40; acc = 0; }
    step(n);
  }
  draw();
  requestAnimationFrame(frame);
}

// ─────────────────────────────────────────────────── draw ───────────────────────────────────────────────────

function sightRange(a) {
  const vr = raid.cond.visRange;
  return a.faction === 'stray' ? vr * 0.85 : vr;
}

function draw() {
  const r = cv.getBoundingClientRect();
  ctx.fillStyle = '#070b0a'; ctx.fillRect(0, 0, r.width, r.height);
  const m = raid.map;
  W2S(0, 0, P);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(layer, P[0], P[1], m.pxW * cam.z, m.pxH * cam.z);
  const z = cam.z;
  // noises
  if (ui('noise').checked) {
    for (const n of raid.noises) {
      W2S(n.x, n.y, P);
      ctx.globalAlpha = Math.max(0, 0.55 - n.t);
      ctx.strokeStyle = NC[n.kind] || '#fff'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(P[0], P[1], Math.max(2, n.r * z), 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  // view cones
  const conesOn = ui('cones').checked;
  for (const a of raid.actors) {
    if (a.dead || a.kind !== 'ai' || !a.brain || !conesOn) continue;
    const b = a.brain;
    const half = (a.faction === 'warden' || a.faction === 'boss' ? 50 : 45) * Math.PI / 180;
    W2S(a.x, a.y, P);
    ctx.fillStyle = SC[b.state] || '#888';
    ctx.globalAlpha = b.state === 'patrol' || b.state === 'return' ? 0.08 : 0.16;
    ctx.beginPath(); ctx.moveTo(P[0], P[1]); ctx.arc(P[0], P[1], sightRange(a) * z, a.face - half, a.face + half); ctx.closePath(); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // player view cone
  const pl = raid.player;
  if (pl && !pl.dead) {
    W2S(pl.x, pl.y, P);
    const half = 57.5 * Math.PI / 180;
    ctx.strokeStyle = 'rgba(217,201,160,0.5)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(P[0], P[1]); ctx.arc(P[0], P[1], raid.cond.visRange * z, pl.face - half, pl.face + half); ctx.closePath(); ctx.stroke();
  }
  // paths
  if (ui('paths').checked) {
    ctx.lineWidth = 1.2;
    for (const a of raid.actors) {
      const b = a.brain;
      if (a.dead || !b || !b.path || b.navState !== 2) continue;
      ctx.strokeStyle = SC[b.state] || '#888';
      ctx.setLineDash([4, 3]);
      ctx.beginPath(); W2S(a.x, a.y, P); ctx.moveTo(P[0], P[1]);
      for (let i = b.pi; i < b.pathN; i++) { W2S(b.path[i * 2], b.path[i * 2 + 1], P); ctx.lineTo(P[0], P[1]); }
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  // corpses, bullets
  for (const a of raid.actors) {
    if (!a.dead || a.left) continue;
    W2S(a.x, a.y, P);
    ctx.strokeStyle = '#5a2a28'; ctx.lineWidth = 2;
    const s = Math.max(3, a.r * z * 0.8);
    ctx.beginPath(); ctx.moveTo(P[0] - s, P[1] - s); ctx.lineTo(P[0] + s, P[1] + s); ctx.moveTo(P[0] + s, P[1] - s); ctx.lineTo(P[0] - s, P[1] + s); ctx.stroke();
  }
  ctx.strokeStyle = '#ffe9b0'; ctx.lineWidth = 1.5;
  for (const bl of raid.bullets) {
    W2S(bl.px, bl.py, P); ctx.beginPath(); ctx.moveTo(P[0], P[1]); W2S(bl.x, bl.y, P); ctx.lineTo(P[0], P[1]); ctx.stroke();
  }
  // actors
  ctx.font = 'bold 11px ui-monospace, monospace'; ctx.textAlign = 'center';
  for (const a of raid.actors) {
    if (a.dead) continue;
    W2S(a.x, a.y, P);
    const rad = Math.max(3, a.r * z);
    ctx.fillStyle = FC[a.faction] || '#fff';
    ctx.beginPath(); ctx.arc(P[0], P[1], rad, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#0e1514'; ctx.lineWidth = 1; ctx.stroke();
    ctx.strokeStyle = FC[a.faction] || '#fff'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(P[0], P[1]); ctx.lineTo(P[0] + Math.cos(a.face) * (rad + 6), P[1] + Math.sin(a.face) * (rad + 6)); ctx.stroke();
    if (a === sel) { ctx.strokeStyle = '#ff4d3a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(P[0], P[1], rad + 5, 0, Math.PI * 2); ctx.stroke(); }
    const b = a.brain;
    if (b) {
      const mark = b.state === 'combat' ? '!' : b.state === 'patrol' || b.state === 'return' ? '' : '?';
      ctx.fillStyle = SC[b.state] || '#fff';
      ctx.fillText((SL[b.state] || '?') + mark, P[0], P[1] - rad - 4);
      if (a.alert > 0.01 && b.state !== 'combat') {
        ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(P[0] - 9, P[1] + rad + 3, 18, 3);
        ctx.fillStyle = '#e8b04a'; ctx.fillRect(P[0] - 9, P[1] + rad + 3, 18 * a.alert, 3);
      }
      if (b.state === 'combat' && b.tgt && !b.tgt.dead && a === sel) {
        W2S(b.lkx, b.lky, P);
        ctx.strokeStyle = '#ff4d3a'; ctx.beginPath(); ctx.arc(P[0], P[1], 5, 0, Math.PI * 2); ctx.stroke();
      }
    }
  }
  ctx.textAlign = 'left';
  drawStats();
}

let statsT = 0;
function drawStats() {
  if (performance.now() - statsT < 250) return;
  statsT = performance.now();
  const alive = {}, states = {};
  for (const a of raid.actors) {
    if (a.kind !== 'ai') continue;
    if (a.left) { alive.left = (alive.left || 0) + 1; continue; }
    if (a.dead) { alive.dead = (alive.dead || 0) + 1; continue; }
    alive[a.faction] = (alive[a.faction] || 0) + 1;
    states[a.brain.state] = (states[a.brain.state] || 0) + 1;
  }
  const p = raid.player;
  statsEl.textContent = [
    `seed ${seed}  t ${raid.t.toFixed(1)}s  x${speed}  ${raid.cond.fog} (${raid.cond.visRange}px)`,
    `raid.update ${frameMs.toFixed(2)} ms  state ${raid.state}`,
    `player hp ${p.hp.toFixed(0)} ${god ? '(god)' : ''} ${auto ? 'autopilot' : ''}`,
    'alive ' + JSON.stringify(alive),
    'states ' + JSON.stringify(states),
    `A* ${AI_DEBUG.paths} (fail ${AI_DEBUG.pathFails}, queued ${AI_DEBUG.queued})  cover ${AI_DEBUG.covers}`,
    `unstick ${AI_DEBUG.unsticks}  rescue ${AI_DEBUG.rescues}  errors ${AI_DEBUG.errors}  left ${AI_DEBUG.left}`,
  ].join('\n');
  if (sel) {
    const a = sel, b = a.brain || {};
    const wd = a.weaponDef ? a.weaponDef() : null;
    selEl.textContent = [
      `#${a.id} ${a.faction} ${b.kind || ''}/${b.role || ''} ${a.dead ? (a.left ? 'LEFT' : 'DEAD') : ''}`,
      `state ${b.state}  cs ${AI_DEBUG.csNames[b.cs] || '-'}  alert ${(a.alert || 0).toFixed(2)}`,
      `hp ${a.hp.toFixed(0)}/${a.maxHp}  ${wd ? wd.id : '-'} ${a.ammoInMag()}/${wd ? wd.mag : 0}${a.reload ? ' reloading' : ''}`,
      `tile ${(a.x / T).toFixed(1)},${(a.y / T).toFixed(1)}  speed ${a.speed.toFixed(0)}  accMul ${a.accMul.toFixed(2)}`,
      `tgt ${b.tgt ? '#' + b.tgt.id + ' ' + b.tgt.faction : '-'}  vis ${b.tVis}  react ${(b.reactT || 0).toFixed(2)}  settle ${(b.settle || 0).toFixed(2)}  walk-in ${Math.max(0, b.P.walk * (1 - (b.settle || 0))).toFixed(2)}${b.missBand ? " (miss)" : ""}  leth ${(b.leth || 1).toFixed(2)}`,
      `nav ${['idle', 'wait', 'go', 'done', 'fail'][b.navState] || '?'}  wp ${b.pi}/${b.pathN}  stuckN ${b.stuckN}`,
      `cover ${['-', 'low', 'full'][b.covType] || '-'} ph ${b.cph}  blocked ${b.blocked}`,
      b.kind === 'rival' ? `rival ${b.rphase} leaveAt ${b.leaveAt.toFixed(0)} zone ${b.rzone ? b.rzone.id : '-'}` : '',
    ].join('\n');
  }
}

// ─────────────────────────────────────────────────── ui ─────────────────────────────────────────────────────

function setSpeed(s) {
  speed = s;
  for (const btn of document.querySelectorAll('[data-speed]')) btn.classList.toggle('on', Number(btn.dataset.speed) === s);
}
for (const btn of document.querySelectorAll('[data-speed]')) btn.addEventListener('click', () => setSpeed(Number(btn.dataset.speed)));
ui('step').addEventListener('click', () => { setSpeed(0); step(6); });
ui('restart').addEventListener('click', () => newRaid(Math.floor(Math.random() * 1e6)));
ui('auto').addEventListener('click', () => { auto = !auto; ui('auto').classList.toggle('on', auto); });
ui('god').addEventListener('click', () => { god = !god; raid.player.god = god; ui('god').classList.toggle('on', god); });
ui('follow').addEventListener('click', () => { follow = !follow; ui('follow').classList.toggle('on', follow); });

cv.addEventListener('contextmenu', (e) => e.preventDefault());
let drag = null;
cv.addEventListener('mousedown', (e) => {
  const r = cv.getBoundingClientRect();
  const sx = e.clientX - r.left, sy = e.clientY - r.top;
  if (e.button === 2) { drag = { sx, sy, cx: cam.x, cy: cam.y }; return; }
  // select an actor under the cursor, else fire
  let best = null, bd = 14;
  for (const a of raid.actors) { W2S(a.x, a.y, P); const d = Math.hypot(P[0] - sx, P[1] - sy); if (d < bd) { bd = d; best = a; } }
  if (best && best !== raid.player) { sel = best; statsT = 0; return; }
  mouse.down = true;
});
window.addEventListener('mouseup', () => { mouse.down = false; drag = null; });
cv.addEventListener('mousemove', (e) => {
  const r = cv.getBoundingClientRect();
  mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.inside = true;
  if (drag) { cam.x = drag.cx - (mouse.x - drag.sx) / cam.z; cam.y = drag.cy - (mouse.y - drag.sy) / cam.z; follow = false; }
});
cv.addEventListener('mouseleave', () => { mouse.inside = false; });
cv.addEventListener('wheel', (e) => {
  e.preventDefault();
  const r = cv.getBoundingClientRect();
  const [wx, wy] = S2W(e.clientX - r.left, e.clientY - r.top);
  cam.z = Math.max(0.1, Math.min(4, cam.z * (e.deltaY < 0 ? 1.15 : 1 / 1.15)));
  const [nx, ny] = S2W(e.clientX - r.left, e.clientY - r.top);
  cam.x += wx - nx; cam.y += wy - ny;
}, { passive: false });
window.addEventListener('keydown', (e) => {
  keys.add(e.code);
  if (e.code === 'KeyR') once.add('reload');
  if (e.code === 'KeyC') input.state.sneak = !input.state.sneak;
  if (e.code === 'Space') { setSpeed(speed ? 0 : 1); e.preventDefault(); }
  if (e.code === 'KeyF') follow = !follow;
  if (e.code === 'Digit1') setSpeed(1);
  if (e.code === 'Digit2') setSpeed(4);
  if (e.code === 'Digit3') setSpeed(16);
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
window.addEventListener('resize', resize);

// ─────────────────────────────────────────────────── boot ───────────────────────────────────────────────────

resize();
newRaid(Number(q.get('seed')) || 1 + Math.floor(Math.random() * 1e6));
if (q.has('t')) step(Math.round(Number(q.get('t')) / DT));
if (q.has('x')) {
  cam.x = Number(q.get('x')) * T + 16; cam.y = Number(q.get('y') || 0) * T + 16; cam.z = Number(q.get('zoom') || 1);
}
setSpeed(speed);
ui('auto').classList.toggle('on', auto); ui('god').classList.toggle('on', god); ui('follow').classList.toggle('on', follow);
syncCam();
draw();
requestAnimationFrame(frame);

/** Debug handle for scripted screenshots. */
window.__aiview = {
  get raid() { return raid; },
  sim(seconds) { step(Math.round(seconds / DT)); draw(); return raid.t; },
  view(tx, ty, zoom) { cam.x = tx * T + 16; cam.y = ty * T + 16; cam.z = zoom; follow = false; syncCam(); draw(); },
  select(id) { sel = raid.actors.find((a) => a.id === id) || null; statsT = 0; draw(); return !!sel; },
  speed: setSpeed,
  ready: true,
};
