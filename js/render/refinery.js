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
  if (def.core) extensions(g, def, tile, visible);
}


// Service flags are teal. Yellow marks the steam side, red lead the hull of the tanker.
// All drawings are tile-local and deterministic. None of these pieces needs an offscreen canvas.
const DARK = '#121c1c', STEEL = '#667574', PALE = '#bbc4b6', RED = '#9d4432', GOLD = '#d8a444';
const AQUA = '#328384', CHALK = '#e4e7ce7a', SHADE = '#050f119c';
function rect(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }
function line(g, c, n, ...p) {
  g.beginPath(); g.moveTo(p[0], p[1]); g.strokeStyle = c; g.lineWidth = n;
  for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.stroke();
}
function shape(g, c, ...p) {
  g.fillStyle = c; g.beginPath(); g.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.closePath(); g.fill();
}
function flange(g, x, y, r, c) {
  disc(g, x + 2, y + 3, r, SHADE); disc(g, x, y, r, DARK); disc(g, x, y, r - 2, c);
  for (let i = 0; i < 8; i++) disc(g, x + Math.cos(i * TAU / 8) * (r - 4), y + Math.sin(i * TAU / 8) * (r - 4), 1.4, CHALK);
  disc(g, x, y, r * .48, DARK);
}
function casing(g, x, y, w, h, c = STEEL) {
  rect(g, x + 4, y + 5, w, h, SHADE); rect(g, x, y, w, h, DARK); rect(g, x + 2, y + 2, w - 5, h - 6, c);
  rect(g, x + 3, y + 3, 2, h - 9, CHALK); rect(g, x + 4, y + 3, w - 10, 2, CHALK);
}
function slats(g, x, y, w, h) {
  rect(g, x, y, w, h, DARK);
  for (let j = 3; j < h - 3; j += 5) rect(g, x + 3, y + j, w - 6, 2, STEEL);
}
function hazard(g, x, y, w) {
  rect(g, x, y, w, 8, DARK);
  for (let i = 3; i + 8 < w; i += 15) shape(g, GOLD, x + i, y, x + i + 7, y, x + i + 3, y + 8, x + i - 4, y + 8);
}
function gear(g, x, y, r, c) {
  g.save(); g.translate(x, y);
  disc(g, 0, 0, r, DARK);
  for (let i = 0; i < 8; i++) {
    g.rotate(TAU / 8); shape(g, c, -3, -3, -6, -r + 5, 4, -r + 4, r * .4, -r * .58, 5, -4);
  }
  ring(g, r - 2, 3, PALE); flange(g, 0, 0, r * .28, STEEL); g.restore();
}
function lamp(g, w, h, p) {
  const x = p.dir === 'e' ? 0 : p.dir === 'w' ? w: w / 2;
  const y = p.dir === 'n' ? h: p.dir === 's' ? 0 : h / 2;
  const glow = g.createRadialGradient(x, y, 0, x, y, Math.min(w, h));
  glow.addColorStop(0, '#ffe19e50'); glow.addColorStop(.54, '#fdd48015'); glow.addColorStop(1, '#fcd37f00');
  rect(g, 0, 0, w, h, glow); disc(g, x, y, 6, DARK); disc(g, x, y, 3.5, '#ffdd8f');
}

const SURFACE = {
  // Shadow of the open sides of the boat shed. The hoist follows twin rails
  // down the centre. Keep all markings off the crates and load-bearing piers.
  boatHouse(g, w, h, p, def) {
    g.beginPath();
    for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
      if ('_='.includes(def.rows[p.y + y][p.x + x])) g.rect(x * 32, y * 32, 32, 32);
    }
    g.clip();
    if (h > w) { g.translate(w, 0); g.rotate(Math.PI / 2); [w, h] = [h, w]; }
    rect(g, 0, 0, w, h, '#12242336');
    for (let x = 0; x < w; x += 64) {
      line(g, '#05151bb0', 6, x, 8, x + 14, h - 8);
      line(g, '#11212450', 2, x + 16, 8, x + 76, h - 8);
    }
    for (const y of [8, h - 12]) {
      rect(g, 0, y, w, 5, '#47493e');
      for (let x = 9; x < w; x += 21) line(g, '#c69e5c', 3, x - 6, y + 5, x, y);
    }
    for (const y of [h / 2 - 16, h / 2 + 16]) {
      rect(g, 12, y, w - 24, 5, DARK); rect(g, 12, y, w - 24, 2, '#828d83');
      for (let x = 21; x < w - 15; x += 24) disc(g, x, y + 1, 1.7, CHALK);
    }
    rect(g, w * .63 - 4, h / 2 - 19, 8, 41, DARK);
    flange(g, w * .63, h / 2, 11, GOLD);
  },

  canal(g, w, h) {
    for (const x of [5, w - 8]) {
      rect(g, x, 0, 4, h, '#ccaf77'); rect(g, x + 4, 0, 2, h, DARK);
      for (let i = 6; i < h; i += 27) rect(g, x - 2, i, 8, 6, STEEL);
    }
    for (let y = 4; y < h; y += 35) rect(g, w / 2 - 2, y, 4, 14, CHALK);
  },
  pipewalk(g, w, h) {
    rect(g, 0, h / 2 - 13, w, 26, SHADE);
    for (let x = 0; x < w; x += 8) rect(g, x, h / 2 - 12, 3, 24, CHALK);
    for (const y of [2, h - 10]) steel(g, 0, y, w, 8, '#cba161', '#523925');
  },
  berm(g, w, h) {
    for (const y of [3, h - 9]) for (let x = 0; x < w; x += 22) {
      rect(g, x, y, 20, 5, '#202927'); rect(g, x, y, 19, 2, '#a2af9f');
    }
    for (let x = 8; x < w; x += 32) rect(g, x, h / 2, 18, 3, '#bdb79766');
  },
  rail(g, w, h) {
    for (let y = 3; y < h; y += 17) {
      rect(g, 16, y, w - 32, 7, '#48382c'); rect(g, 16, y, w - 32, 2, '#826853');
    }
    for (const x of [30, w - 35]) { rect(g, x, 0, 6, h, '#402c22'); rect(g, x, 0, 3, h, '#9c9e85'); }
  },
  caution(g, w, h) {
    g.strokeStyle = '#c8883b78'; g.lineWidth = 3; g.strokeRect(7, 7, w - 14, h - 14);
    for (let y = 23; y < h - 27; y += 43) line(g, '#f7bf5644', 4, w / 2 - 15, y + 12, w / 2, y, w / 2 + 15, y + 12);
  },
  shed(g, w, h) {
    for (const y of [14, h - 16]) rect(g, 0, y, w, 4, '#bc8a4f88');
    for (let x = 0; x < w; x += 64) line(g, '#0c141545', 7, x, 18, x + 22, h - 18);
  },
  stall(g, w, h) {
    line(g, '#dad7ae70', 3, 19, h - 14, 19, 14, w - 19, 14, w - 19, h - 14);
    for (let x = 30; x < w - 20; x += 22) rect(g, x, h - 15, 11, 3, CHALK);
  },
  washbay(g, w, h) {
    for (let y = 22; y < h; y += 36) rect(g, 0, y, w, 3, '#4f7a7966');
    for (const x of [8, w - 22]) slats(g, x, 10, 14, h - 20);
  },
  silt(g, w, h) {
    for (let i = 0; i < 72; i++) disc(g, (i * 123) % w, (i * 29) % h, 4 + i % 13, '#52693121');
  },
  sterile(g, w) {
    rect(g, 0, 21, w, 7, '#8fbbb373');
    for (let x = 14; x < w; x += 83) line(g, CHALK, 3, x, 14, x + 8, 9, x, 4);
  },
  rafters(g, w, h) {
    for (let x = 0; x < w - 30; x += 39) {
      const y = (x % 7) * 11;
      line(g, '#120e0c6a', 9, x, y, x + 20, h - 6); line(g, '#745a4780', 5, x, y, x + 20, h - 6);
    }
  },
  furrow(g, w, h) {
    for (let x = 9; x < w; x += 19) {
      rect(g, x, 0, 7, h, '#261b1466');
      for (let y = 4; y < h; y += 18) line(g, '#b99b6e77', 2, x - 3, y, x + 2, y + 7, x + 8, y - 1);
    }
  },
  burn(g, w, h) {
    for (let i = 0; i < 46; i++) disc(g, 17 + (i * 73) % (w - 32), 19 + (i * 41) % (h - 32), 6 + i % 12, '#120c0833');
    line(g, '#180a05a6', 4, 7, h - 5, 56, h - 62, 79, h - 65, w / 2, h / 2);
  },
  foam(g, w, h) {
    for (let j = 0; j < 3; j++) {
      const cx = 80 + j * 160;
      for (let i = 0; i < 17; i++) disc(g, cx + Math.sin(23 * i) * 31, i * 9 + 5, 6 + i % 10, '#bddad129');
      line(g, CHALK, 3, cx - 33, 10, cx - 33, h - 15, cx + 33, h - 15, cx + 33, 10);
    }
  },
  number(g, w, h) {
    g.translate(w / 2, h / 2); g.strokeStyle = '#cda4757a'; g.lineWidth = 3; g.strokeRect(-38, -38, 76, 76);
    line(g, '#eee5c47d', 8, 10, 30, 10, -29, -21, 10, 25, 10);
  },
  pier(g, w, h) {
    for (let y = 3; y < h; y += 10) rect(g, 6, y, w - 12, 3, '#070d1166');
    for (const x of [5, w - 8]) rect(g, x, 0, 3, h, CHALK);
    hazard(g, 9, h - 10, w - 18);
  },
};

// Riveted towers have offset highlights. The two gaps in each cooler match the walkable grid.
function sphere(g, w, h, p) {
  const r = w / 2, rim = ['#528185', '#b3854f', '#b16c4b'][p.index];
  g.translate(r, r);
  for (let i = 0; i < 8; i++) {
    g.rotate(TAU / 8); casing(g, -7, r - 24, 14, 26);
  }
  disc(g, 3, 5, r, SHADE); disc(g, 0, 0, r - 2, DARK);
  const grad = g.createRadialGradient(-43, -57, 2, -9, -15, r + 15);
  grad.addColorStop(0, '#e5e8d2'); grad.addColorStop(.53, '#97a8a1'); grad.addColorStop(.83, '#536665'); grad.addColorStop(1, '#1a292b');
  disc(g, 0, 0, r - 6, grad);
  ring(g, r - 13, 6, rim); ring(g, r - 19, 1.5, '#213a3f'); ring(g, r * .66, 1, '#2237368c');
  for (let i = 0; i < 12; i++) {
    g.rotate(TAU / 12);
    line(g, '#25373a66', 1.4, 0, 23, 0, r - 20);
    rect(g, -3, r - 14, 6, 8, '#3b4746'); rect(g, -2, r - 12, 2, 6, CHALK);
  }
  rect(g, -8, 8, 16, r - 16, SHADE);
  for (let y = 13; y < r - 7; y += 7) rect(g, -7, y, 14, 2, PALE);
  line(g, DARK, 2, -8, r - 7, -8, 5, 8, 5, 8, r - 7);
  flange(g, 0, 0, 23, rim); disc(g, -2, -2, 9, PALE);
}
function column(g, w, h) {
  casing(g, 0, 0, w, h, '#533d31'); g.translate(w / 2, h / 2);
  for (let i = 0; i < 4; i++) {
    g.rotate(TAU / 4);
    steel(g, -57, -58, 114, 8, PALE, DARK); line(g, GOLD, 3, -46, -46, -31, -31);
    disc(g, -51, -50, 7, DARK); disc(g, -52, -51, 4, GOLD);
  }
  flange(g, 0, 0, 51, '#84543b');
  for (let i = 0; i < 36; i++) {
    g.rotate(TAU / 36);
    rect(g, -2, 37, 4, 9, PALE); rect(g, -1, 38, 2, 9, '#544436');
  }
  ring(g, 46, 2, GOLD); ring(g, 33, 5, DARK); ring(g, 30, 4, '#bcc2a8');
  gear(g, 0, 0, 23, RED); hazard(g, -39, 51, 78);
}
function cooler(g, w, h) {
  const r = w / 2 - 3;
  g.translate(w / 2, h / 2);
  for (let i = 0; i < 2; i++) {
    g.rotate(Math.PI);
    for (const [radius, weight, col] of [[r - 20, 44, SHADE], [r - 21, 39, '#646b62'], [r - 6, 5, '#acafa0'], [r - 36, 6, '#283630']]) {
      g.beginPath(); g.arc(0, 0, radius, -1.16, 1.16); g.lineWidth = weight; g.strokeStyle = col; g.stroke();
    }
    for (let j = -6; j <= 6; j++) {
      g.save(); g.rotate(j * .177);
      rect(g, r - 39, 0, 34, 4, '#202c2a'); rect(g, r - 35, 4, 32, 2, CHALK); g.restore();
    }
    hazard(g, -42, r - 9, 84);
  }
  ring(g, 85, 4, '#546d6a7a'); ring(g, 66, 2, '#a7b19a55');
  for (let i = 0; i < 12; i++) {
    g.rotate(TAU / 12);
    shape(g, '#30565a66', -4, 14, -15, 61, 4, 50, 8, 22);
  }
}
function motor(g, w, h, c) {
  casing(g, 0, 0, w, h, c);
  for (const x of [6, w - 13]) steel(g, x, 5, 7, h - 11, PALE, '#202829');
  gear(g, w * .5, w * .47, w * .3, STEEL);
  slats(g, 16, w * .87, w - 32, h - w * .87 - 23);
  rect(g, 16, h - 18, w - 32, 7, DARK); rect(g, 17, h - 17, 6, 4, '#dca94d'); rect(g, 26, h - 17, 5, 4, RED);
}
function heap(g, w, h, p) {
  // The golden shoulders are low. Dark amber seams trace the solid ridge.
  const x = w / 2, y = h / 2, own = p ? p.x * 1.7 + p.y : 0;              // no two of them alike
  function drift(r, c) {
    const xy = [];
    for (let i = 0; i < 48; i++) {                                         // poured sulfur runs out softly: no corners
      const a = i * TAU / 48, mag = r * (.92 + .05 * Math.sin(a * 3 + r * 4 + own) + .03 * Math.sin(a * 5 + r * 9 - own));
      xy.push(x + Math.cos(a) * mag * w / 2, y + Math.sin(a) * mag * h / 2);
    }
    shape(g, c, ...xy);
  }
  drift(1.13, '#483d20'); drift(1.05, '#9b712d'); drift(.93, '#c99b39'); drift(.8, '#dbb446'); drift(.52, '#e9c65a'); drift(.27, '#f6db83');
  for (let i = 0; i < 26; i++) {                                           // runnels from the ridge to the foot
    const a = i * TAU / 26 + .06 * Math.sin(i * 5), n = .34 + .1 * Math.sin(i * 2.3), f = .82 + .1 * Math.sin(i * 1.7);
    line(g, i % 2 ? '#7a551f3d' : '#fff0b22e', 3, x + Math.cos(a) * n * x, y + Math.sin(a) * n * y, x + Math.cos(a + .05) * f * x, y + Math.sin(a + .05) * f * y);
  }
  for (let i = 0; i < 152; i++) {
    const r = Math.sqrt((i * 71 % 151) / 151) * .79, a = i * 1.98;
    rect(g, x + Math.cos(a) * r * x, y + Math.sin(a) * r * y, 2 + i % 5, 2 + i % 3, i % 3 ? '#4533114d' : '#fff0b18e');
  }
}
function truck(g, w, h, p) {
  const fire = p.kind === 'tender';
  if (p.dir === 's') { g.translate(w, h); g.rotate(Math.PI); }
  rect(g, 0, 0, w, h, '#283032');
  for (const y of [12, h - 35, h - 65]) {
    for (const x of [0, w - 9]) rect(g, x, y, 9, 19, '#090d0e');
  }
  const paint = fire ? '#b54832' : '#58757a';
  casing(g, 3, 1, w - 7, 43, paint); rect(g, 7, 8, w - 15, 10, '#142828'); rect(g, 11, 10, w - 27, 2, '#97babe');
  rect(g, 7, 3, 8, 4, '#d9d6ae'); rect(g, w - 17, 3, 8, 4, '#d9d6ae');
  steel(g, 10, 46, w - 20, h - 54, '#a8aea0', '#495456');
  if (fire) {
    for (const x of [13, 24]) flange(g, x + 6, 30, 8, RED);
    casing(g, 6, 45, w - 12, 76, '#913a28'); slats(g, 10, 64, 21, 51);
    flange(g, 39, 59, 12, '#ddd9b9'); flange(g, 43, 98, 11, PALE);
    rect(g, 5, 44, w - 10, 4, PALE);
  } else {
    for (const x of [9, w - 15]) rect(g, x, 47, 5, h - 56, '#d4dbbe77');
    for (const v of [68, 122]) { rect(g, 8, v, w - 16, 9, RED); rect(g, 8, v + 2, w - 16, 2, CHALK); }
    flange(g, w / 2, 96, 13, STEEL); hazard(g, 4, h - 10, w - 8);
  }
}
function basin(g, w, h, p) {
  const x = w / 2;
  rect(g, 0, 0, w, h, '#58665a'); rect(g, 6, 6, w - 12, h - 12, DARK);
  const water = g.createLinearGradient(0, 0, w, h);
  water.addColorStop(0, '#162e2b'); water.addColorStop(.55, '#254135'); water.addColorStop(1, '#132b2c');
  rect(g, 10, 10, w - 20, h - 20, water);
  for (let i = 0; i < 94; i++) {
    const u = (i * 145) % 212 + 16, v = (i * 53) % 224 + 14;
    line(g, '#adc4a221', 1.6, u, v, u + 5, v + 1, u + 11, v - 1);
  }
  for (let i = 5; i < w - 7; i += 24) {
    rect(g, i, 2, 18, 2, CHALK); rect(g, 2, i, 2, 18, CHALK);
  }
  if (!p.rake) {
    for (let i = 0; i < 5; i++) rect(g, 21 + i * 8, 8, 4, 22, '#899080');
    return;
  }
  for (const y of [52, 196]) {
    rect(g, 7, y, w - 14, 12, SHADE); steel(g, 5, y - 4, w - 10, 11, PALE, '#5d3923');
  }
  casing(g, x - 19, 12, 38, h - 24); slats(g, x - 12, 17, 24, h - 36);
  for (const v of [-15, 12]) rect(g, x + v, 14, 3, h - 28, GOLD);
  flange(g, x, h / 2, 24, '#964a2d');
}

// Both halves of the ship use the same rib spacing. Follow the actual broken hull one
// cell at a time so every opening and the hidden side door remain unpainted.
function hull(g, w, h, p, def) {
  for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) {
    const x = i * 32, y = j * 32, wx = p.x + i, wy = p.y + j, skin = i === 0 || i === p.w - 1;
    const tile = def.rows[wy][wx];
    if (tile === '=') {
      rect(g, x, y, 32, 32, (wx + wy) % 3 ? '#55433844' : '#8c593847');
      rect(g, x + 1, y, 1, 32, '#e8c8a42b');
      if (i === 1 || i === p.w - 2) rect(g, x + 13, y + 2, 3, 27, '#dde1be7d');
    }
    if (tile === '+') {
      if (skin) line(g, '#ebcf83ba', 3, x + 16, y, x + 16, y + 32);
      else line(g, '#ebcf83ba', 3, x, y + 16, x + 32, y + 16);
    }
    if (tile !== 'H') continue;
    const color = ['#9d4e38', '#9c4934', '#804538', '#ad5840'][(wy * 5 + wx) % 4];
    rect(g, x, y, 32, 32, '#342121'); rect(g, x + 1, y + 1, 30, 30, color);
    if (skin) {
      const dx = i === 0 ? 0 : 25;
      rect(g, x + dx, y, 7, 32, DARK); rect(g, x + dx + 3, y, 2, 32, '#a8b1a0');
      rect(g, x + 20 - dx * .6, y, 3, 32, '#e4916952');
      if (j % 3 === 1) flange(g, x + 19 - dx * .2, y + 15, 9, '#d99451');
    } else {
      rect(g, x, y + 6, 32, 7, DARK); rect(g, x, y + 7, 32, 2, PALE);
      disc(g, x + 6, y + 22, 2, '#e6a375'); disc(g, x + 25, y + 22, 2, '#e6a375');
    }
    if (wy === 99 || wy === 106) {
      const end = wy === 99 ? y + 32 : y;
      shape(g, DARK, x, end, x + 13, y + 12 + (wx * 5 % 11), x + 29, end);
    }
  }
  if (p.kind === 'stern') for (const x of [60, w - 60]) flange(g, x, h - 16, 12, GOLD);
  if (p.kind === 'prow') {
    const x = w / 2;
    shape(g, '#aa543e', x - 125, 72, x - 58, 4, x + 58, 4, x + 125, 72);
    line(g, PALE, 3, x - 125, 72, x - 58, 4, x + 58, 4, x + 125, 72);
    flange(g, x, 42, 24, STEEL);
    for (let i = 0; i < 7; i++) ringAt(g, x - 74 + i * 10, 52 - i % 3, 5, DARK);
  }
}
function ringAt(g, x, y, r, c) {
  g.strokeStyle = c; g.lineWidth = 3;
  g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
}

function boat(g, w, h) {
  line(g, '#9aa58b7a', 2, 4, h / 2 + 16, 31, h / 2, 58, h / 2 - 12);
  const shell = (d, c) => {
    shape(g, c, 5 + d, 10 + d, w - 44, 4 + d, w - 9 - d, h * .37, w - 5 - d, h / 2, w - 9 - d, h * .64, w - 44, h - 4 - d, 5 + d, h - 10 - d);
  };
  shell(0, DARK); shell(3, PALE); shell(7, '#b75a31'); shell(12, '#473e30');
  for (const x of [34, 67, 100]) rect(g, x, 14, 8, h - 28, '#c59162');
  casing(g, 1, h * .34, 14, 23);
}
function truss(g, w, h) {
  casing(g, 0, 0, w, h, '#383f3d');
  for (let y = 8; y < h - 32; y += 38) {
    line(g, DARK, 9, 7, y, w - 8, y + 33); line(g, GOLD, 5, 6, y, w - 9, y + 33);
    line(g, DARK, 8, w - 8, y, 7, y + 33); line(g, '#896237', 4, w - 9, y, 6, y + 33);
  }
  rect(g, 4, 4, 5, h - 8, GOLD); rect(g, w - 10, 4, 5, h - 8, GOLD);
}

const PLANT = {
  sphere, column, cooler, heap, basin, boat,
  prow: hull, hull, stern: hull,
  motor(g, w, h) { motor(g, w, h, '#556847'); },
  generator(g, w, h) {
    motor(g, w, h, AQUA);
    for (let x = 4; x < w; x += w - 13) for (let y = 8; y < h - 6; y += 20) disc(g, x + 2, y, 2, GOLD);
  },
  valves(g, w) { pipes(g, w); },
  starter(g, w, h) {
    casing(g, 0, 0, w, h, '#556d6a'); slats(g, 8, 6, 30, 21);
    for (const x of [50, 75]) { disc(g, x, 15, 10, DARK); disc(g, x, 15, 7, x === 50 ? '#99ce98' : '#ecb441'); }
  },
  stanchion(g, w, h) {
    casing(g, 0, 0, w, h, '#684131'); rect(g, 10, 3, 12, 26, DARK);
    steel(g, 6, 5, 20, 5, PALE, RED); steel(g, 6, 22, 20, 5, PALE, RED); rect(g, 14, 8, 4, 15, '#b57c4c');
  },
  shedFoot(g, w, h) { casing(g, 0, 0, w, h, '#675431'); flange(g, 16, 16, 11, PALE); },
  tram(g, w, h) {
    casing(g, 0, 0, w, h, '#935240');
    for (const y of [6, h - 38]) {
      rect(g, 9, y, w - 18, 31, DARK); rect(g, 13, y + 4, w - 27, 20, '#425954');
      rect(g, 17, y + 4, w - 38, 3, '#90a696');
    }
    for (const y of [49, 126]) {
      casing(g, 13, y, w - 26, 41); slats(g, 17, y + 4, w - 36, 31);
    }
    rect(g, 7, 92, w - 14, 18, PALE); hazard(g, 10, h - 11, w - 18);
  },
  lorry: truck, tender: truck,
  wash(g, w, h) {
    casing(g, 0, 0, w, h, '#387277');
    for (let y = 8; y < h - 5; y += 13) steel(g, 5, y, w - 10, 5, '#a6c5c6', DARK);
  },
  bench(g, w, h) {
    casing(g, 0, 0, w, h, '#a5bab4'); rect(g, 34, 7, 21, 15, DARK); rect(g, 36, 9, 17, 11, STEEL);
    for (let i = 0; i < 5; i++) disc(g, 9 + i % 3 * 8, 9 + Math.floor(i / 3) * 10, 3, i % 2 ? AQUA: RED);
  },
  glassgarden(g, w, h) {
    rect(g, 0, 0, w, h, DARK); rect(g, 5, 5, w - 10, h - 10, '#4b5840');
    for (let i = 0; i < 24; i++) disc(g, 11 + (i * 29) % (w - 22), 10 + (i * 13) % (h - 20), 6, i % 2 ? '#7e8b4f' : '#43604a');
    rect(g, 2, 2, w - 4, h - 4, '#a6d3d337');
    for (let x = 2; x < w; x += 23) rect(g, x, 0, 2, h, PALE);
    line(g, PALE, 3, 0, h / 2, w, h / 2); line(g, CHALK, 2, 20, 6, 4, 26);
  },
  hearth(g, w, h) { casing(g, 0, 0, w, h, '#634237'); flange(g, 15, 15, 11, '#34332d'); },
  well(g, w, h) {
    disc(g, 48, 48, 47, DARK); disc(g, 48, 48, 26, '#142b2c'); g.translate(48, 48);
    ring(g, 35, 17, '#7c7964'); ring(g, 26, 3, '#44443c');
    for (let i = 0; i < 14; i++) { g.rotate(TAU / 14); rect(g, 26, 0, 19, 2, '#383a32'); }
    rect(g, -42, -4, 84, 10, '#4b3121'); rect(g, -42, -6, 84, 4, '#a17750'); flange(g, 0, 0, 12, STEEL);
  },
  watch(g, w, h) {
    casing(g, 0, 0, w, h, '#573529');
    for (let i = 0; i < 4; i++) {
      g.translate(w, 0); g.rotate(Math.PI / 2);
      line(g, '#bb6550', 8, 6, 6, w - 6, 6, w - 40, 42, 39, 42, 6, 6);
      line(g, '#dfa68e', 2, 6, 5, w - 6, 5, w - 40, 40, 40, 40, 6, 5);
      for (let j = 0; j < 5; j++) rect(g, 40 + j * 19, 10, 6, 27, '#221818');
      disc(g, 10, 10, 5, PALE);
    }
    casing(g, 41, 41, w - 82, h - 82, '#bdb89f'); gear(g, w / 2, h / 2, 30, RED);
  },
  winch(g, w, h) {
    casing(g, 0, 0, w, h, '#763e31');
    for (const x of [36, 90]) flange(g, x, 49, 25, STEEL);
    for (let x = 16; x < w - 17; x += 10) ringAt(g, x, 13, 6, '#b19570');
  },
  hatch(g, w, h) {
    casing(g, 0, 0, w, h, RED); casing(g, 10, 8, w - 20, h - 16, '#7a4b3f');
    for (let i = 15; i < w - 16; i += 16) rect(g, i, 10, 5, h - 24, '#402a22');
  },
  diesel(g, w, h) { motor(g, w, h, RED); },
  drum(g, w, h) {
    rect(g, 0, 0, w, h, '#082c30'); disc(g, 16, 16, 15, DARK);
    line(g, '#82b6b580', 1.5, 19, 31, 26, 28, 30, 22);
    line(g, '#82b6b580', 1.5, 2, 13, 4, 7, 10, 3);
    disc(g, 15, 15, 13, RED); ringAt(g, 15, 15, 11, '#db9952'); disc(g, 20, 14, 3, DARK);
  },
  arm(g, w, h) {
    truss(g, w, h); rect(g, 33, 5, 31, h - 10, DARK);
    for (const x of [38, 51]) steel(g, x, 11, 10, h - 24, '#e0bea1', '#655245');
    flange(g, w / 2, 37, 34, RED); flange(g, w / 2, h - 34, 28, PALE);
  },
  swivel(g, w, h) {
    casing(g, 0, 0, w, h); gear(g, 34, h / 2, 25, '#b27457'); slats(g, 65, 10, 24, 42);
  },
  mooring(g, w, h) {
    for (const x of [17, w - 17]) { disc(g, x, 11, 10, DARK); disc(g, x, 10, 7, '#896442'); }
    line(g, '#bda581', 2, 17, 11, 49, 46, 193, 46, w - 17, 11);
    g.translate(48, 16); boat(g, 160, 64);
  },
};

function extensions(g, def, tile, visible) {
  function draw(p, paint) {
    const { x, y, w, h } = p;
    if (!visible(x, y, w, h)) return;
    g.save(); g.translate(x * tile, y * tile);
    paint(g, w * tile, h * tile, p, def); g.restore();
  }
  for (const p of def.decals) if (p.kind !== 'lamp') draw(p, SURFACE[p.kind]);
  for (const p of def.props) draw(p, PLANT[p.kind]);
  for (const p of def.decals) if (p.kind === 'lamp') draw(p, lamp);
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

/**
 * The railcar (構内軌道車) stands on its track in every raid, dark and without power. Once the generator feeds the line its lamps flicker;
 * they burn steadily, with the doors lit, as soon as it takes people along. The way out lies one tile south of it.
 */
export function drawRailcar(g, ex, t, tile, inView) {
  if (ex.openAt == null) return;
  const x = ex.x + 1.5 * tile, y = ex.y - tile, left = ex.openAt - t, on = left <= 0 ? 1 : Math.sin(t * 9) + Math.sin(t * 23) > 1.7 * Math.min(1, left / 40) - 0.7 ? 0.7 : 0.12;
  if (!inView(x, y, 9 * tile)) return;
  g.save(); g.translate(x, y); g.globalAlpha *= on;
  for (const sx of [-31, 31]) {
    const glow = g.createRadialGradient(sx, 0, 2, sx, 34, 92);
    glow.addColorStop(0, '#ffe7a6b0'); glow.addColorStop(1, '#ffe7a600');
    g.fillStyle = glow; g.beginPath(); g.moveTo(sx - 6, 0); g.lineTo(sx - 34, 96); g.lineTo(sx + 34, 96); g.lineTo(sx + 6, 0); g.closePath(); g.fill();
    disc(g, sx, -4, 6, '#2a2417'); disc(g, sx, -4, 4.4, '#fff1c4');
  }
  for (const wy of [-7 * tile + 10, -34]) rect(g, -34, wy, 68, 20, '#f6d68a80');   // the cab at either end, over its panes
  if (left <= 0) for (const sx of [-47, 43]) rect(g, sx, -4 * tile - 1, 4, 14, '#83e2a4');
  g.restore();
}
