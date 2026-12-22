// Static details for 潮見製油所. Positions and sizes are from the same plan as the
// collision grid. Each chunk can be painted independently, with no RNG or animation state.
import { TAU } from '../core/util.js';

export function disc(g, x, y, r, color) {
  g.fillStyle = color;
  g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
}
export function ring(g, r, width, color) {
  g.strokeStyle = color; g.lineWidth = width;
  g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke();
}
export function steel(g, x, y, w, h, light, dark) {
  const grad = g.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, dark); grad.addColorStop(0.28, light); grad.addColorStop(1, dark);
  g.fillStyle = grad; g.fillRect(x, y, w, h);
}

// Pipe runs lie low across the lanes. Saddles, flanges and red valve wheels.
function pipes(g, length) {
  g.fillStyle = '#07100e80'; g.fillRect(3, 6, length, 29);
  g.fillStyle = '#202927'; g.fillRect(0, 3, length, 26);
  steel(g, 0, 3, length, 8, '#aeb4a5', '#394641');
  steel(g, 0, 12, length, 11, '#c2855c', '#572f24');
  steel(g, 0, 24, length, 5, '#778885', '#2a3636');
  for (let i = 3; i < length; i += 48) {
    g.fillStyle = '#0b1212aa'; g.fillRect(i, 0, 6, 32);
    g.fillStyle = '#566660'; g.fillRect(i, 0, 4, 31);
    g.fillStyle = '#aab3a2'; g.fillRect(i, 1, 3, 2); g.fillRect(i, 28, 3, 2);
  }
  for (const x of [length * 0.3, length - 6]) {
    steel(g, x - 3, 10, 5, 15, '#c3b693', '#463730');
    g.fillStyle = '#372d23'; g.fillRect(x - 1, 10, 1, 15);
  }
  g.translate(Math.floor(length * 0.64), 17);
  disc(g, 0, 1, 9, '#121916');
  ring(g, 7, 2.7, '#bd503b');
  g.fillStyle = '#bf5c43'; g.fillRect(-7, -1, 14, 2); g.fillRect(-1, -7, 2, 14);
  disc(g, 0, 0, 2, '#c5c0a6');
}

// Welded roof plates, rust on the rim, a numbered hatch and an access gantry.
function tank(g, r, index, cool) {
  const rim = cool ? '#517a7a' : index % 2 ? '#9c5e42' : '#b69359';
  const roof = g.createRadialGradient(-0.36 * r, -0.44 * r, 2, 0, 0, r);
  roof.addColorStop(0, cool ? '#84a8a1' : '#aeb7a8');
  roof.addColorStop(0.76, cool ? '#4c6f70' : '#737e79');
  roof.addColorStop(1, '#293632');
  disc(g, 3, 6, r + 3, '#0a1312b0');
  disc(g, 0, 0, r + 1, '#192420');
  disc(g, 0, 0, r - 4, roof);
  ring(g, r - 7, 6, rim);
  ring(g, r - 12, 2, '#273432');
  ring(g, r - 14, 1, '#d0d4be');
  ring(g, r * 0.52, 2, '#36484380');
  g.save();
  for (let j = 0; j < 24; j++) {
    g.rotate(TAU / 24);
    g.fillStyle = '#1b2c2a55'; g.fillRect(12, 0, r - 26, 1.3);
    g.fillStyle = '#deebd72b'; g.fillRect(12, -1, r - 26, 1);
    g.fillStyle = '#68372250'; g.fillRect(r - 17 - (j * 11 % 15), 2, 10 + (j * 11 % 15), 2 + j % 4);
    disc(g, r - 7, 0, 2.5, '#26322f');
    disc(g, r - 8, -0.4, 1.6, '#c5c9b6');
  }
  g.restore();
  g.font = 'bold ' + Math.round(r * 0.32) + 'px monospace';
  g.textAlign = 'center'; g.fillStyle = '#243633b3';
  g.fillText(String(index + 1).padStart(2, '0'), 0, -r * 0.28);
  g.rotate(index % 2 ? 0.42 : Math.PI - 0.45);
  g.fillStyle = '#16231e85'; g.fillRect(0, -7, r, 22);
  g.fillStyle = '#27322e'; g.fillRect(0, -10, r, 20);
  g.fillStyle = '#71817a';
  for (let x = 5; x < r - 3; x += 5) g.fillRect(x, -8, 3, 16);
  g.fillStyle = '#c1a369'; g.fillRect(0, -10, r, 2); g.fillRect(0, 8, r, 2);
  disc(g, 0, 0, 17, '#293330');
  disc(g, 0, -1, 13, '#9eaa9f');
  ring(g, 10, 2, '#434e49');
  g.fillStyle = '#465551'; g.fillRect(-6, -2, 12, 4);
}

// A braced flare stack, looking straight down into the burner.
function stack(g, r) {
  disc(g, 0, 0, r, '#192322');
  ring(g, r - 4, 5, '#9a8870');
  g.setLineDash([10, 10]); ring(g, r - 4, 6, '#212624'); g.setLineDash([]);
  for (let i = 0; i < 8; i++) {
    g.rotate(TAU / 8);
    steel(g, 10, -7, r - 20, 14, '#985338', '#37261f');
    for (let j = 24; j < r - 14; j += 32) steel(g, j, -7, 13, 14, '#cfcbbc', '#50514a');
    disc(g, r - 18, 0, 8, '#55605a'); disc(g, r - 18, 0, 5, '#2c3430');
  }
  ring(g, r * 0.6, 4, '#808881');
  disc(g, 0, 0, 33, '#1c1715');
  ring(g, 30, 5, '#a36347');
  const glow = g.createRadialGradient(0, 0, 4, 0, 0, r * 1.3);
  glow.addColorStop(0, '#ffc663'); glow.addColorStop(0.23, '#fc5d32be'); glow.addColorStop(1, '#dd442100');
  disc(g, 0, 0, r * 1.3, glow);
  g.fillStyle = '#ff7836'; g.beginPath(); g.moveTo(-18, 9);
  g.bezierCurveTo(-31, -28, 14, -18, 32, -57); g.bezierCurveTo(42, -4, 8, 42, -18, 9); g.fill();
  disc(g, 1, 0, 15, '#ffba58'); disc(g, 4, -6, 10, '#fff0bd');
}

// Faded approach arrows at both crossings and a striped quay with fenders.
function quay(g, pier, tile) {
  g.save();
  g.translate((pier.x + pier.w) * tile, pier.y * tile);
  const h = pier.h * tile;
  g.fillStyle = '#111c19'; g.fillRect(-10, 0, 10, h);
  for (let y = 0; y < h - 10; y += 24) {
    g.fillStyle = '#c3984e'; g.beginPath();
    g.moveTo(-10, y); g.lineTo(-1, y + 5); g.lineTo(-1, y + 16); g.lineTo(-10, y + 11); g.fill();
  }
  for (let y = tile; y < h; y += 3 * tile) {
    disc(g, 1, y, 10, '#111816'); disc(g, 1, y, 5, '#24403c');
    disc(g, -19, y, 7, '#151c19'); disc(g, -20, y - 2, 5, '#8e8974');
  }
  for (const ty of pier.gangways) {
    const y = (ty + 2 - pier.y) * tile;
    g.strokeStyle = '#e3d6ad70'; g.lineWidth = 4;
    for (let i = 1; i <= 4; i++) {
      const x = -(pier.w + i) * tile;
      g.beginPath(); g.moveTo(x - 4, y - 10); g.lineTo(x + 5, y); g.lineTo(x - 4, y + 10); g.stroke();
    }
  }
  g.restore();
}

/** Paint only the site features intersecting this chunk's tile bounds. */
export function paintRefinery(g, def, tile, x0, y0, x1, y1) {
  const visible = (x, y, w, h) => x < x1 && x + w > x0 && y < y1 && y + h > y0;
  const pier = def.pier;
  if (visible(pier.x - 5, pier.y, pier.w + 6, pier.h)) quay(g, pier, tile);
  for (const { x, y, w, h } of def.racks) {
    if (!visible(x, y, w, h)) continue;
    g.save(); g.translate(x * tile, y * tile);
    if (h > w) { g.translate(tile, 0); g.rotate(Math.PI / 2); }
    pipes(g, Math.max(w, h) * tile);
    g.restore();
  }
  for (let i = 0; i <= def.tanks.length; i++) {
    const isStack = i === def.tanks.length;
    const { x, y, r } = isStack ? def.flare : def.tanks[i];
    if (!visible(x - r - 1, y - r - 1, 2 * r + 3, 2 * r + 3)) continue;
    g.save(); g.translate((x + 0.5) * tile, (y + 0.5) * tile);
    const radius = (r + 0.4) * tile;
    if (isStack) stack(g, radius); else tank(g, radius, i, def.tanks[i].cooling);
    g.restore();
  }
}

/** Draw the tug alongside the extraction zone, using the same arrival time as the raid. */
export function drawTug(g, pier, ex, t, tile, inView) {
  if (ex.openAt == null) return;
  const left = Math.max(0, ex.openAt - t);
  const x = (pier.x + pier.w + 1.85) * tile;
  const y = ex.y + ex.h / 2 - tile * left; // one tile per second, moving south
  if (!inView(x, y, 165)) return;
  g.save();
  g.translate(x + 1.2 * Math.sin(t * 1.6), y + 1.6 * Math.sin(t * 2.1));
  g.rotate(0.012 * Math.sin(t * 1.2));
  if (left > 0) {
    g.strokeStyle = '#97bfb14d'; g.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      const d = (i * 15 + t * 32) % 75;
      g.beginPath(); g.ellipse(0, -74 - d, 35 + d * 0.25, 9, 0, 0, Math.PI); g.stroke();
    }
  }
  // Deep bow, rubber tyres and an aft winch.
  g.fillStyle = '#4b2922'; g.strokeStyle = '#0d1515'; g.lineWidth = 5;
  g.beginPath(); g.moveTo(-38, -84); g.lineTo(38, -84);
  g.bezierCurveTo(45, -64, 60, 92, 0, 102); g.bezierCurveTo(-60, 92, -45, -64, -38, -84);
  g.closePath(); g.fill(); g.stroke();
  g.lineWidth = 4; g.strokeStyle = '#bd6948'; g.stroke();
  g.fillStyle = '#465553'; g.fillRect(-33, -78, 66, 137);
  for (const sx of [-43, 43]) for (let j = -60; j <= 48; j += 36) {
    disc(g, sx, j, 9, '#0c1414'); disc(g, sx, j, 5, '#2e3938');
  }
  disc(g, 0, -52, 17, '#1d2929'); disc(g, 0, -52, 12, '#ac9773');
  disc(g, 0, -52, 8, '#725e47'); disc(g, 0, -52, 5, '#253331');
  // Wheelhouse, wraparound windows, funnels and amber beacon.
  g.fillStyle = '#131e1c'; g.fillRect(-31, -25, 62, 78);
  g.fillStyle = '#c4bfa4'; g.fillRect(-29, -27, 58, 74);
  for (let j = -24; j < 24; j += 12) { g.fillStyle = '#1e3637'; g.fillRect(j, 31, 10, 12); }
  g.fillStyle = '#8b9b90'; g.fillRect(-23, -20, 46, 46);
  for (const sx of [-18, 18]) { disc(g, sx, -23, 8, '#a44c33'); disc(g, sx, -23, 6, '#131d1c'); }
  disc(g, 0, 7, 7, '#303c39'); disc(g, 0, 7, 4, '#f7ce70');
  disc(g, 0, 7, 10 + 3 * Math.sin(5 * t), '#ffd86c48');
  g.fillStyle = '#d3b071'; g.fillRect(-16, 69, 32, 4);
  g.restore();
}
