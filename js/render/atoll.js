// Far offshore. Each installation fits exactly on its solid tiles. Static paint in world coordinates;
// nothing is redrawn or rerolled per frame. Short runnels in the steel carry the same colours as the keepers.
import { TAU } from '../core/util.js';

const beds = new WeakMap();
const PAINT = { chain: '#efac59', glass: '#c4e9d3', wire: '#c9a6e8', well: '#70cbd6', baffle: '#90aaac' };
const tar = '#101c20', shade = '#243335', rim = '#789092', hi = '#bcceca', bronze = '#9c6841';

export function ownedTiles(map) {
  let a = beds.get(map);
  if (!a) {
    a = new Uint8Array(map.w * map.h);
    for (const { x, y, w, h } of map.def.props) for (let j = y; j < y + h; j++) a.fill(1, j * map.w + x, j * map.w + x + w);
    beds.set(map, a);
  }
  return a;
}

function slab(g, color, x, y, w, h) { g.fillStyle = color; g.fillRect(x, y, w, h); }
function edge(g, color, w, ...xy) {
  g.strokeStyle = color; g.lineWidth = w; g.beginPath(); g.moveTo(xy[0], xy[1]);
  for (let i = 2; i < xy.length; i += 2) g.lineTo(xy[i], xy[i + 1]);
  g.stroke();
}
function disk(g, color, r, x = 0, y = 0) { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
function ring(g, color, r, w, a = 0, b = TAU) {
  g.lineWidth = w; g.strokeStyle = color; g.beginPath(); g.arc(0, 0, r, a, b); g.stroke();
}
function repeat(g, n, each) {
  g.save();
  for (let i = 0; i < n; i++) { each(i); g.rotate(TAU / n); }
  g.restore();
}
function bolt(g, x, y) {
  disk(g, tar, 2.9, x + .5, y + 1); disk(g, rim, 1.8, x, y); slab(g, hi, x - 1, y - 1, 1.5, 1);
}
function lip(g, x, y, w, h, color) {
  slab(g, tar, x, y, w, h);
  slab(g, color, x + 1, y + 1, w - 2, h - 4);
  edge(g, '#ecffff53', 1.5, x + 2, y + h - 4, x + 2, y + 2, x + w - 2, y + 2);
  edge(g, '#050f1485', 2, x + 2, y + h - 4, x + w - 2, y + h - 4, x + w - 2, y + 2);
}

// Chain-chest, staggered links and two speeds on the capstan. One long windlass on either side of the pool.
function chain(g, w, h, ink) {
  const r = Math.min(w, h) * .38, long = w > h * 1.5;
  for (const d of [-1, 1]) {
    lip(g, -w / 2 + 8, d * (h / 2 - 16) - 5, w - 16, 11, bronze);
    edge(g, ink, 2, -w / 2 + 12, d * (h / 2 - 16) - 3, w / 2 - 12, d * (h / 2 - 16) - 3);
  }
  slab(g, tar, -w / 2, -9, w, 18);
  for (let x = -w / 2 + 7; x < w / 2 - 6; x += 13) {
    g.beginPath(); g.ellipse(x, 0, 7, 4.5, 0, 0, TAU); g.strokeStyle = rim; g.lineWidth = 2.8; g.stroke();
    slab(g, '#d4c398', x + 1, -1, 10, 2);
  }
  for (const d of long ? [-1, 1] : [0]) {
    g.save(); g.translate(w * .25 * d, 0);
    disk(g, '#101512a8', r + 3, 4, 6); disk(g, tar, r + 1); disk(g, bronze, r - 2);
    ring(g, '#ddad75', r - 3, 2, 2.6, 5.9);
    repeat(g, 16, i => {
      slab(g, shade, r - 11, -3.5, 8, 7); slab(g, i % 4 ? '#cf8f4d' : '#eece8a', r - 10, -3.5, 7, 3);
    });
    disk(g, shade, r * .68); ring(g, tar, r * .53, 5); ring(g, rim, r * .53, 1.5);
    repeat(g, 6, () => { lip(g, 0, -3, r * .69, 8, '#a6754a'); });
    disk(g, tar, r * .28); disk(g, ink, r * .2); slab(g, bronze, -2, -5, 4, 10);
    g.restore();
  }
}

// A bank of cracked heliostats. Each facet is set at its own angle.
function glass(g, w, h, ink, n) {
  const r = Math.min(w, h) * .36;
  disk(g, tar, r * 1.18, 2, 6); disk(g, '#617b78', r * 1.14); ring(g, ink, r * 1.11, 1.5, 2.8, 5.9);
  repeat(g, 12, () => { slab(g, tar, r, -2, 8, 4); });
  g.rotate(((n % 5) - 2) * .16);
  const colors = ['#82a8ac','#577e8a','#4c6c79','#75969d','#527886','#88a7ac','#6d8c8f','#c0d2c0'];
  repeat(g, 8, i => {
    g.beginPath(); g.moveTo(5, 0); g.lineTo(.96 * r, -.4 * r); g.lineTo(.96 * r, .4 * r); g.closePath();
    g.fillStyle = colors[(i + n) % 8]; g.fill(); g.strokeStyle = shade; g.lineWidth = 2; g.stroke();
    slab(g, '#f2ffec99', r * .89, -r * .32, 1.5, r * .66);
  });
  ring(g, '#213b439f', .6 * r, 1);
  edge(g, '#f8fff88f', 2.3, -r * .91, -r * .15, -r * .34, -r * .74);
  edge(g, '#daffc758', 4, -.91 * r, .04 * r, -.26 * r, -.65 * r);
  edge(g, shade, 1.3, .6 * r, .24 * r, r * .75, .05 * r, .65 * r, -.13 * r, .85 * r, -.15 * r);
  repeat(g, 4, () => {
    edge(g, '#18263095', 4, 5, 2, r + 4, 2); edge(g, ink, 2.2, 0, 0, r + 5, -1);
  });
  disk(g, shade, 11); disk(g, ink, 8); disk(g, '#518289', 5); disk(g, '#ecffdd', 2, -2, -2);
}

// The listening station. Copper loops round three ceramic insulators, with a directional horn on top.
function wire(g, w, h, ink, n) {
  const r = Math.min(w, h) * .41;
  g.rotate(n * .61);
  disk(g, tar, r + 1); disk(g, '#474857', r - 2);
  for (const m of [.96,.83,.68]) { ring(g, '#482e29', r * m, 5); ring(g, '#bd8056', r * m - 1, 2); }
  repeat(g, 3, () => {
    edge(g, tar, 9, r + 4, 0, 0, 0); edge(g, rim, 5, r, -1, 0, -1);
    disk(g, shade, 7, r * .8, 0); disk(g, ink, 5, r * .8, -2); disk(g, '#77667d', 3, r * .8, -3);
  });
  g.save(); g.scale(.76, 1);
  disk(g, tar, r * .77, 3, 5); disk(g, rim, r * .73); disk(g, '#505470', r * .69);
  ring(g, '#a495b6', .55 * r, 3, .4, 4.2);
  repeat(g, 8, () => edge(g, '#a2b3c3', 1, 0, 0, r * .72, 0));
  g.restore();
  edge(g, tar, 6, -4, r * .56, r * .5, 1, -4, -r * .56);
  edge(g, ink, 2.5, -4, r * .56, r * .5, -1, -4, -r * .56);
  disk(g, tar, 6, r * .5, 0); disk(g, '#feab8a', 4, r * .5, -1);
}

// Suction drum. Visible steps down to green water through the intake grille.
function well(g, w, h, ink) {
  const r = Math.min(w, h) * .438;
  disk(g, tar, r + 2); disk(g, '#587779', r - 1); ring(g, ink, r - 2, 1.5, 3, 5.7);
  repeat(g, 16, i => {
    if (i % 4) bolt(g, .9 * r, 0);
    else lip(g, r - 11, -6, 13, 14, '#97734a');
  });
  disk(g, '#0d181c', r * .78); disk(g, '#163a41', r * .7, 2, 3);
  for (let i = 0; i < 4; i++) {
    const m = r * (.65 - i * .12);
    ring(g, '#4b868d', m, 2.1, i, i + 1.9); ring(g, '#101d29', m - 3, 3, i, i + 4);
  }
  disk(g, tar, r * .19);
  for (let k = -3; k <= 3; k++) {
    const x = k * .19 * r, b = Math.sqrt(.64 * r * r - x * x);
    slab(g, '#080e15c4', x, -b + 2, 5, b * 2);
    slab(g, '#6b8785', x - 2, -b, 3, b * 2);
    slab(g, '#b9d8d28a', x - 2, -b, 1.2, b * 2);
  }
  ring(g, '#85a5a1', .78 * r, 2); ring(g, tar, .82 * r, 1);
}

function baffle(g, w, h) {
  for (let i = -1; i < 2; i++) {
    const x = i * (w - 12) / 3, a = (w - 16) / 6;
    lip(g, x - a, -h * .4, a * 2, h * .8, '#48606a');
    for (let y = -h * .31; y < h * .33; y += 7) {
      slab(g, '#263b45', x - a + 4, y, a * 2 - 8, 3);
      slab(g, '#719596', x - a + 5, y, a * 2 - 10, 1);
    }
  }
  lip(g, -w * .44, -8, w * .88, 16, '#b67a49');
  for (let x = -w * .38; x < w * .37; x += 13) edge(g, shade, 5, x + 6, -6, x, 3);
}

const machines = { chain, glass, wire, well, baffle };

export function paintAtoll(g, def, t, x0, y0, x1, y1) {
  for (const { k, x, y, w, h } of def.props) {
    if (x >= x1 || y >= y1 || x + w < x0 || y + h < y0) continue;
    const a = t * w / 2, b = t * h / 2, n = (x * 43 + y * 17) % 37;
    g.save(); g.translate(t * x + a, t * y + b);
    lip(g, -a, -b, a * 2, b * 2, '#425155');
    lip(g, -a + 4, -b + 4, a * 2 - 8, b * 2 - 9, shade);
    for (const i of [-1, 1]) for (const j of [-1, 1]) {
      bolt(g, i * (a - 11), j * (b - 12));
      slab(g, PAINT[k], i * (a - 19) - 6, j * (b - 3) - 1, 12, 2);
    }
    machines[k](g, 2 * a, 2 * b, PAINT[k], n);
    g.restore();
  }
}

// Faded yard stencils. The four diagonal bars always point to the centre of the lagoon.
function compass(g, radius, color, n) {
  ring(g, color, radius, 2); ring(g, color, radius * .91, 1);
  repeat(g, 32, i => slab(g, color, radius * .91, -1, i % 4 ? 4 : radius * .16, 2));
  repeat(g, 4, i => {
    edge(g, color, 4, radius * .58, -10, radius * .72, 0, radius * .58, 10);
    if (i === n) edge(g, color, 4, radius * .45, -10, radius * .59, 0, radius * .45, 10);
  });
}

function deckPaint(g, x, y, w, h, t) {
  g.save(); g.translate(x * t, y * t);
  if (h > w) { g.translate(w * t, 0); g.rotate(Math.PI / 2); [w, h] = [h, w]; }
  const length = w * t, wide = h * t;
  slab(g, '#35586145', 0, 0, length, wide);
  for (const side of [0, 1]) {
    g.save();
    if (side) { g.translate(length, wide); g.rotate(Math.PI); }
    slab(g, '#151e23ce', 0, 1, length, 6); slab(g, '#86a7a7b0', 0, 2, length, 2);
    slab(g, '#f2bf7180', 0, 14, length, 2);
    for (let i = 0; i < w; i += 2) {
      const a = (i + .5) * t;
      slab(g, '#101924', a - 5, 0, 10, 6); slab(g, '#86b1b7', a - 4, 1, 8, 3);
      if (i % 6 === 0) {
        lip(g, a - 11, 8, 22, 12, '#59747c'); slab(g, '#8bdfdb', a - 6, 11, 12, 2);
        slab(g, '#86d4dd24', a - 8, 13, 16, 11);
      }
    }
    g.restore();
  }
  if (w >= h * 2) {
    for (let i = 1; i < w; i += 3) {
      slab(g, '#eee9bd59', i * t, wide / 2 - 2, t, 4);
      slab(g, '#0a1d2163', i * t, 23, 3, wide - 46); slab(g, '#90bfc846', i * t + 3, 23, 1, wide - 46);
    }
  }
  g.restore();
}

function hatch(g, t) {
  // The top of the diving bell is flush with the deck. The moving lights are painted with the extraction ring.
  g.save(); g.translate(224 * t, 147 * t);
  disk(g, tar, 94); disk(g, '#405258', 91); ring(g, '#89a3a3', 89, 2.5, 2.6, 5.9);
  repeat(g, 24, i => {
    bolt(g, 84, 0);
    if (i % 6) slab(g, '#dcab6e', 72, -5, 5, 10);
  });
  disk(g, tar, 67); disk(g, '#385558', 62);
  repeat(g, 8, () => {
    lip(g, 34, -7, 29, 16, '#738580');
    slab(g, shade, 46, -4, 10, 6);
  });
  disk(g, '#15272a', 33); disk(g, '#2c4449', 29);
  ring(g, tar, 23, 7); ring(g, '#ad6942', 22, 5);
  repeat(g, 5, () => edge(g, '#cf8752', 4, 0, 0, 23, 0));
  disk(g, shade, 9); bolt(g, 0, 0);
  g.restore();
}

export function paintAtollGround(g, def, t, x0, y0, x1, y1) {
  const touches = (x, y, w, h) => x < x1 && y < y1 && x + w >= x0 && y + h >= y0;
  for (const [x, y, w, h] of def.decks) {
    if (!touches(x, y, w, h)) continue;
    deckPaint(g, x, y, w, h, t);
  }
  for (const [i, s] of def.sectors.entries()) {
    if (!touches(s.x - 23, s.y - 19, 47, 39)) continue;
    const ink = PAINT[s.id];
    g.save(); g.translate((s.x + .5) * t, (s.y + .5) * t);
    g.globalAlpha = .29; compass(g, t * 4.9, ink, i);
    g.globalAlpha = .41;
    g.font = '700 27px "Zen Kaku Gothic New",sans-serif'; g.textAlign = 'center'; g.fillStyle = ink;
    g.fillText(s.name, 0, -1);
    g.fillStyle = hi; g.font = '700 24px "Big Shoulders Display",sans-serif'; g.fillText('0' + (i + 1), 0, 31);
    repeat(g, 4, j => {
      g.globalAlpha = .37;
      const r = (j % 2 ? 17.7 : 21.8) * t;
      for (let u = 0; u < 3; u++) edge(g, ink, 6, r + u * 16, -25, r + u * 16 - 13, 0, r + u * 16, 25);
      for (const d of [-1,1]) {
        edge(g, ink, 4, 7 * t, t * d, 9.5 * t, t * d, 9.5 * t, 6 * t * d);
        for (let a = 0; a < 8; a++) slab(g, ink, 8.8 * t, (2 + a * .5) * t * d, 11, 4);
      }
    });
    g.restore();
  }
  for (const s of def.playerSpawns) {
    if (!touches(s.x - 2, s.y - 2, 5, 5)) continue;
    g.save(); g.translate((s.x + .5) * t, (s.y + .5) * t); g.globalAlpha = .5;
    compass(g, t * 1.8, '#a5daca', 4);
    g.restore();
  }
  if (touches(220, 143, 8, 8)) hatch(g, t);
}
