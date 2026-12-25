// 霧浜港湾地区 — ballast, salt-stained enamel and the unopened passenger terminal.
// Only the pieces recorded by the generator are replaced. No full-size intermediate surface.
import { TAU } from '../core/util.js';
import { disc, steel } from './refinery.js';

const ink = '#121d1d', shadow = '#040a0b88', paper = '#d4d3b9', brass = '#bf9150', rust = '#913f2b';
const paint = '#ded7b561', light = '#fff6cf55', sea = '#346664';
const rect = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const ring = (g, x, y, r, c, n = 2) => {
  g.strokeStyle = c; g.lineWidth = n; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
};
const line = (g, c, n, ...p) => {
  g.strokeStyle = c; g.lineWidth = n; g.beginPath(); g.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.stroke();
};
function poly(g, c, ...p) {
  g.beginPath(); g.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.closePath(); g.fillStyle = c; g.fill();
}
function repeat(g, x, y, n, fn) {
  g.save(); g.translate(x, y);
  for (let i = 0; i < n; i++) { fn(i); g.rotate(TAU / n); }
  g.restore();
}
function plate(g, x, y, w, h, top = '#60706b', bot = '#283737') {
  rect(g, x + 4, y + 5, w, h, shadow); rect(g, x, y, w, h, ink);
  rect(g, x + 2, y + 2, w - 4, h - 4, bot); rect(g, x + 2, y + 2, w - 5, h - 8, top);
  rect(g, x + 2, y + 2, w - 5, 2, light); rect(g, x + 2, y + 2, 2, h - 8, light);
  if (Math.min(w, h) > 15) for (const v of [y + 5, y + h - 9]) for (const u of [x + 5, x + w - 6]) disc(g, u, v, 1.5, ink);
}
function vent(g, x, y, w, h) {
  rect(g, x, y, w, h, ink);
  for (let v = 3; v < h - 1; v += 5) rect(g, x + 2, y + v, w - 4, 2, '#6c7972');
}
function stripes(g, x, y, w, n = 7) {
  rect(g, x, y, w, n, '#252e2b');
  for (let i = 0; i <= w - 13; i += 14) poly(g, '#cc9a52', x + i, y + n, x + i + 5, y, x + i + 12, y, x + i + 7, y + n);
}
function hub(g, x, y, r, c) {
  disc(g, x + 4, y + 5, r, shadow); disc(g, x, y, r, ink);
  const grd = g.createRadialGradient(x - r * .4, y - r * .42, 0, x, y, r);
  grd.addColorStop(0, '#ced3bc'); grd.addColorStop(.34, c); grd.addColorStop(.86, '#313c3b'); grd.addColorStop(1, ink);
  disc(g, x, y, r - 2, grd); ring(g, x, y, r - 5, light);
}
function rope(g, x, y, r) {
  for (let i = 0; i < 4; i++) {
    ring(g, x + i * .7, y - i * 1.5, r - i * 2.8, '#392b1d', 3.7);
    ring(g, x + i * .7, y - i * 1.5 - 1, r - i * 2.8, '#ad8552', 2);
  }
}

// Hooded wall light. The half disc fits inside the ground decal. Even at night it is paint, not extra sight.
function lightAt(g, w, h, p, hood) {
  const x = p.dir === 'e' ? 0 : p.dir === 'w' ? w : w / 2, y = p.dir === 'n' ? h : p.dir === 's' ? 0 : h / 2;
  if (hood) {
    disc(g, x, y, 5, ink); disc(g, x, y, 3, '#ffde96');
    return;
  }
  const r = Math.min(w, h);
  const a = g.createRadialGradient(x, y, 2, x, y, r);
  a.addColorStop(0, '#ffdd9a43'); a.addColorStop(.48, '#ffce7919'); a.addColorStop(1, '#ffcc6800');
  rect(g, 0, 0, w, h, a);
}

function rail(g, x, y, u, v) {
  const d = Math.hypot(u - x, v - y);
  g.save(); g.translate(x, y); g.rotate(Math.atan2(v - y, u - x));
  for (let i = 4; i < d; i += 13) {
    rect(g, i, -17, 6, 35, '#1c201c93'); rect(g, i, -17, 4, 34, '#614937');
  }
  for (const j of [-11, 11]) {
    rect(g, 0, j - 1, d, 5, shadow); rect(g, 0, j - 2, d, 3, '#a1977d'); rect(g, 0, j, d, 2, '#614338');
  }
  g.restore();
}
function turntable(g, w, h) {
  const x = w / 2, y = h / 2, r = x - 5;
  disc(g, x, y, r + 3, '#25322f'); ring(g, x, y, r - 6, '#827964', 12);
  repeat(g, x, y, 48, i => {
    line(g, '#353d36', 3, 0, r - 13, 0, r);
    if (i % 2 === 0) rect(g, 3, r - 10, 10, 5, '#c5a76a');
    rect(g, -2, r - 34, 5, 20, '#756550');
  });
  ring(g, x, y, r - 24, '#081110', 7); ring(g, x, y, r - 24, '#b8afa0', 3);
  disc(g, x, y, r - 35, '#343d39');
  repeat(g, x, y, 16, () => line(g, '#161e1c6e', 2, 0, 42, 0, r - 35));
  g.save(); g.translate(x, y); g.rotate(Math.atan2(7, 12));
  plate(g, -r + 3, -26, 2 * r - 6, 54, '#675c49'); rail(g, -r, 0, r, 0);
  for (const j of [-24, 19]) stripes(g, -r + 9, j, 2 * r - 20, 5);
  vent(g, 104, -43, 43, 18); g.restore();
  hub(g, x, y, 19, '#78857c'); disc(g, x, y, 6, '#2e403e');
}
function launch(g, w, h, c) {
  const a = w * .5;
  poly(g, shadow, 5, h * .92, 9, 30, a + 4, 3, w, 34, w - 4, h * .92, a + 4, h + 5);
  poly(g, ink, 1, h * .91, 2, 27, a, 0, w - 2, 27, w - 1, h * .91, a, h);
  poly(g, c, 5, h * .88, 6, 30, a, 6, w - 6, 30, w - 5, h * .88, a, h - 6);
  poly(g, '#544635', 10, h * .82, 11, 35, a, 18, w - 11, 35, w - 10, h * .82, a, h - 15);
  for (let i = 36; i < h - 16; i += 8) rect(g, 11, i, w - 22, 1, '#261e14');
  for (const y of [.31, .64, .79]) plate(g, 8, h * y, w - 16, 10, '#9a7858');
  rope(g, a, h * .47, 12); rect(g, a - 7, h - 14, 14, 18, ink);
}

const GROUND = {
  lamp(g, w, h, p) { lightAt(g, w, h, p, false); },
  float(g, w, h) {
    for (let j = 0; j < h; j += 12) {
      rect(g, 0, j, w, 11, '#645441'); rect(g, 0, j, w, 1, '#b0976d');
      for (const x of [8, w - 8]) disc(g, x, j + 6, 1.7, ink);
    }
    for (const x of [1, w - 7]) rect(g, x, 0, 6, h, '#263a39');
  },
  joint(g, w, h) {
    for (const y of [2, h - 6]) rect(g, 0, y, w, 4, ink);
    for (let y = 0; y < h - 12; y += 32) rect(g, w / 2 - 2, y, 4, 14, paint);
    for (const x of [5, w - 9]) rect(g, x, 0, 4, h, '#c1824488');
  },
  checkpoint(g, w, h) {
    rect(g, w - 20, 0, 5, h, paint); stripes(g, 6, 5, w - 10); stripes(g, 6, h - 14, w - 10);
    for (let i = 0; i < 3; i++) line(g, paint, 4, 25 + i * 27, 95, 39 + i * 27, 111, 25 + i * 27, 127);
  },
  track(g) { rail(g, 0, 48, 80, 48); },
  trackBend(g, w) {
    rail(g, 16, 48, 68, 142);
    rail(g, 68, 142, 115, 192); rail(g, 115, 192, w, 192);
  },
  lead(g, w) { rail(g, 0, 32, w, 256); },
  fan(g, w, h, p) {
    const a = p.dx > 0 ? 32 : 32 + (Math.abs(p.dx) + .5) * 32;
    rail(g, a + p.dx * 32, 0, a, h - 32);
  },
  branch(g, w, h, p) {
    if (p.bend) rail(g, w - 48, 0, 32, h - 32);
    else rail(g, 48, 0, 48, 32);
  },
  spur(g, w, h) {
    rail(g, w / 2, 0, w / 2, h - 10);
    plate(g, 7, h - 14, w - 14, 8);
    stripes(g, 9, h - 14, w - 20, 4);
  },
  siding(g, w, h) { rail(g, w / 2, 22, w / 2, h); rect(g, 24, 18, w - 48, 5, brass); },
  turntable,
  warning(g, w, h) {
    g.strokeStyle = '#dca04670'; g.lineWidth = 3; g.strokeRect(13, 13, w - 26, h - 26);
    for (let i = 0; i < 3; i++) line(g, paint, 4, 25 + 19 * i, h - 18, 34 + 19 * i, h - 9);
  },
  cart(g, w, h) { for (const i of [w / 2 - 19, w / 2 + 19]) rect(g, i, 0, 4, h, '#151f1e6e'); },
  frost(g, w, h) {
    rect(g, 0, 0, w, h, '#c8e6e315');
    for (let y = 8; y < h - 2; y += 32) for (let x = 8; x < w - 2; x += 32) {
      rect(g, x, y, 16, 1, '#d3ede532'); rect(g, x, y, 1, 12, '#d3ede52c');
    }
  },
  berth(g, w, h, p) {
    // A tally at the end of each bay survives under the freight, even where the numbers have worn away.
    rect(g, 4, h - 12, w - 8, 4, paint);
    for (let i = 0; i < p.n; i++) rect(g, 8 + i * 13, h - 35, 6, 19, paint);
  },
  runner(g, w, h) { rect(g, 0, 3, w, h - 6, '#8f4a3044'); rect(g, 0, 5, w, 2, paint); rect(g, 0, h - 6, w, 2, paint); },
  rope(g, w, h) { rope(g, w / 2, h / 2, 22); },
  rose(g, w, h) {
    const r = w * .45, x = w / 2, y = h / 2;
    ring(g, x, y, r, paint, 4); ring(g, x, y, r - 12, paint, 2);
    repeat(g, x, y, 8, i => {
      const l = i % 2 ? r * .5 : r * .95;
      poly(g, i === 0 ? '#c4714e94' : paint, -14, -14, 0, -l, 14, -14, 0, 0);
      poly(g, '#131d1d65', 0, 0, 0, -l, 14, -14);
    });
    ring(g, x, y, 21, paint, 3);
  },
  trackLine(g, w, h) {
    for (let y = 0; y < h; y += 14) steel(g, 4, y, w - 8, 9, '#687571', '#283633');
    for (let y = 8; y < h; y += 64) line(g, '#d2b678b0', 4, 12, y + 12, w / 2, y, w - 12, y + 12);
  },
  deck(g, w, h) {
    rect(g, 0, 0, w, h, '#4f5f56');
    for (let j = 0; j < h; j += 11) rect(g, 0, j, w, 2, '#16272365');
    for (const y of [34, h - 36]) rect(g, 0, y, w, 3, '#daa26c9e');
  },
  gangway(g, w, h) {
    for (let y = 0; y < h; y += 8) {
      rect(g, 0, y, w, 8, '#6c7c74');
      rect(g, 0, y, w, 3, '#344a46');
    }
    for (const x of [3, w - 10]) rect(g, x, 0, 6, h, '#ddae68');
    for (const y of [12, h - 19]) line(g, '#d6dcc590', 4, w / 2 - 15, y + 7, w / 2, y, w / 2 + 15, y + 7);
  },
  tender(g, w, h) {
    g.save(); g.translate(w * .22, 12); launch(g, w * .56, h - 15, sea); g.restore();
    line(g, '#ae9063', 2, w * .75, 48, w - 6, 4);
  },
  bay(g, w, h) {
    line(g, paint, 2, 14, h - 11, 14, 16, w - 14, 16, w - 14, h - 11);
    rect(g, w - 17, h - 14, 4, 9, brass);
  },
  rim(g, w, h) { ring(g, w / 2, h / 2, w * .45, paint, 3); ring(g, w / 2, h / 2, w * .4, '#1218176b', 2); },
};

// Repairs left bare primer on the machines. Keep the tallest shapes dark at the foot and lighter above.
function winch(g, w, h) {
  plate(g, 1, 2, w - 3, h - 4, '#56645e');
  for (const x of [9, w - 18]) plate(g, x, 6, 10, h - 14, brass);
  steel(g, 14, h * .3, w - 28, h * .4, '#ae8a59', '#493a2d');
  for (let i = 17; i < w - 12; i += 4) rect(g, i, h * .3, 1.5, h * .4, shadow);
  stripes(g, 9, h - 12, w - 18, 5);
}
function lattice(g, w, h) {
  plate(g, 2, 2, w - 4, h - 4, '#344440');
  for (const [x, y] of [[10, 10], [w - 10, 10], [w - 10, h - 10], [10, h - 10]]) {
    disc(g, x, y, 8, ink); disc(g, x, y, 5, brass);
    line(g, shadow, 9, x + 3, y + 4, w / 2 + 4, h / 2 + 4); line(g, '#93775a', 7, x, y, w / 2, h / 2);
    line(g, light, 2, x - 1, y - 1, w / 2 - 1, h / 2 - 1);
  }
  plate(g, w * .22, h * .22, w * .56, h * .56, '#4e5850');
  for (const i of [0, 1]) {
    const a = i * w * .44 + w * .28;
    line(g, brass, 4, a, h * .27, w - a, h * .73); line(g, light, 1, a - 1, h * .27, w - a - 1, h * .73);
  }
  disc(g, w / 2, h / 2, 6, ink); disc(g, w / 2, h / 2, 3, '#d9754b');
}
function brickPier(g, w, h) {
  plate(g, 0, 0, w, h, '#883f2f', '#502d25');
  for (let y = 9; y < h - 4; y += 9) {
    rect(g, 3, y, w - 6, 1, shadow);
    for (let x = y % 2 ? 9 : 19; x < w - 4; x += 19) rect(g, x, y - 8, 1, 9, shadow);
  }
  plate(g, 3, 3, w - 6, h - 11, '#525650');
}
function tower(g, w, h) {
  const r = w * .46, x = w / 2, y = h / 2;
  hub(g, x, y, r, '#913523');
  repeat(g, x, y, 16, () => rect(g, -1, r - 16, 2, 14, brass));
  disc(g, x, y, r * .81, '#c1b8a3'); ring(g, x, y, r * .67, rust, 10);
  disc(g, x, y, r * .53, ink); ring(g, x, y, r * .55, brass, 3);
  repeat(g, x, y, 12, () => rect(g, -1, 24, 2, 17, '#b9b29b'));
  disc(g, x, y, 27, '#862c21'); disc(g, x, y, 20, '#c14a32'); ring(g, x, y, 13, '#ec9e58', 4);
  disc(g, x, y, 8, '#ffe4a6'); disc(g, x - 3, y - 3, 4, '#fff8df');
  const halo = g.createRadialGradient(x, y, 6, x, y, r);
  halo.addColorStop(0, '#ff844a80'); halo.addColorStop(1, '#ff552200'); rect(g, 0, 0, w, h, halo);
}
const PROPS = {
  // Split at the two gangways and the tender station. Both ends carry a life ring.
  bulwark(g, w, h, p) {
    if (p.south) { g.translate(w, h); g.rotate(Math.PI); }
    rect(g, 0, 0, w, h, ink);
    rect(g, 0, 2, w, 24, '#9f462e'); rect(g, 0, 6, w, 17, '#b2b7a1');
    rect(g, 0, 8, w, 13, '#586c6c'); rect(g, 0, 27, w, 3, brass);
    for (let x = 8; x < w; x += 32) {
      rect(g, x, 4, 4, 20, ink); rect(g, x + 1, 4, 1, 19, light);
      rect(g, x + 8, 11, 15, 8, '#172d34'); rect(g, x + 8, 11, 14, 1, '#93c5ba');
    }
    for (const x of [29, w - 29]) { disc(g, x, 2, 13, ink); ring(g, x, 2, 7, '#354040', 5); }
  },
  endcap(g, w, h) {
    plate(g, 0, 0, w, h, '#738581');
    for (let y = 9; y < h; y += 16) rect(g, 4, y, w - 8, 2, ink);
    for (const y of [29, h - 29]) {
      disc(g, w / 2, y, 15, ink); ring(g, w / 2, y, 10, '#c5532d', 7);
      repeat(g, w / 2, y, 4, () => rect(g, -2, 6, 4, 8, paper));
    }
  },
  bridgeDrive(g, w, h) {
    plate(g, 0, 0, w, h); vent(g, 10, 9, w - 20, 22);
    for (const x of [24, 68]) { hub(g, x, 54, 19, '#78765d'); ring(g, x, 54, 10, brass, 3); }
    stripes(g, 7, h - 14, w - 14);
  },
  locomotive(g, w, h, p) {
    if (p.reverse) { g.translate(w, h); g.rotate(Math.PI); }
    plate(g, 0, 1, w, h - 2, '#303c38'); stripes(g, 5, 6, w - 10);
    for (const i of [6, w - 12]) {
      rect(g, i, 12, 6, h - 27, '#904832');
      rect(g, i - 1, 15, 2, h - 47, '#d28957');
    }
    plate(g, 12, 20, w - 24, h - 93, '#4c5c54');
    for (let y = 32; y < 154; y += 42) vent(g, 18, y, w - 36, 29);
    hub(g, w / 2, 166, 13, '#839287');
    plate(g, 4, h - 65, w - 8, 55, '#85523e');
    rect(g, 8, h - 61, w - 16, 10, '#132e31'); line(g, '#83a29d', 2, 10, h - 59, w - 12, h - 59);
    plate(g, 10, h - 49, w - 20, 31, '#844a36'); rect(g, w / 2 - 7, h - 8, 14, 12, ink);
  },
  coaling(g, w, h) {
    lattice(g, w, h); plate(g, 24, 24, w - 48, h - 48, '#1d2a29');
    for (let i = 0; i < 58; i++) {
      const x = 31 + i * 37 % (w - 62), y = 32 + i * i * 11 % (h - 69);
      disc(g, x, y, 3 + i % 5, i % 2 ? '#111919' : '#303736'); rect(g, x - 2, y - 3, 4, 1, light);
    }
    stripes(g, 5, h - 10, w - 10);
  },
  transformer(g, w, h) {
    plate(g, 0, 0, w, h, '#384d4b'); plate(g, 16, 4, w - 32, h - 9, '#53726c');
    for (const x of [3, w - 14]) for (let y = 10; y < h - 9; y += 7) steel(g, x, y, 12, 5, '#8e9a91', '#243534');
    for (const x of [28, 48, 68]) for (const y of [18, 68]) {
      disc(g, x, y, 8, ink); disc(g, x, y, 6, '#b6b494'); disc(g, x, y, 3, '#452e1f');
    }
    vent(g, 24, 32, 48, 21);
  },
  transmission: lattice,
  panel(g, w, h) { plate(g, 0, 0, w, h); vent(g, 5, 5, 11, 15); disc(g, 23, 10, 3, '#d8aa47'); disc(g, 23, 19, 3, '#ce6344'); },
  gatepost: brickPier,
  clock(g, w, h) {
    brickPier(g, w, h); const x = w / 2, y = h * .45;
    disc(g, x, y, 24, ink); disc(g, x, y, 21, '#d6caa6');
    repeat(g, x, y, 12, () => rect(g, -1, -19, 2, 4, ink));
    line(g, ink, 3, x - 9, y - 8, x, y, x + 13, y - 6); disc(g, x, y, 3, rust);
  },
  chiller(g, w, h) {
    plate(g, 0, 0, w, h, '#829392');
    for (let i = 5; i < w - 18; i += 21) { vent(g, i, 6, 16, h - 14); rect(g, i, 3, 11, 2, '#d2ddd5'); }
    rect(g, 2, h - 6, w - 4, 3, '#659691');
  },
  iceTower(g, w, h) {
    plate(g, 0, 0, w, h, '#65878a'); plate(g, 10, 8, w - 20, h - 17, '#b7c1b0');
    for (const y of [h * .29, h * .7]) {
      disc(g, w / 2, y, 34, ink);
      repeat(g, w / 2, y, 8, () => poly(g, '#658583', 0, 0, 0, -29, 9, -27, 12, -21));
      for (const r of [12, 19, 26, 33]) ring(g, w / 2, y, r, '#a2bab1', 1.3);
      disc(g, w / 2, y, 7, '#869c8e');
    }
    for (const x of [14, w - 25]) vent(g, x, 16, 11, h - 35);
    line(g, '#a25f40', 4, 7, h - 23, 10, 16, w / 2, 16);
  },
  drum: winch,
  wash(g, w, h) {
    if (w < h) { g.translate(w, 0); g.rotate(Math.PI / 2); [w, h] = [h, w]; }
    plate(g, 1, 1, w - 2, h - 3, '#858576');
    for (let x = 5; x < w - 42; x += 46) {
      plate(g, x, 6, 40, h - 15, '#23433e'); rect(g, x + 6, 17, 26, 3, '#577d73'); disc(g, x + 19, 10, 4, '#ccba8b');
    }
  },
  net(g, w, h, p) {
    // Slats and mesh never cover up the gaps between frames.
    for (let y = 0; y < h; y += 9) {
      line(g, '#252d22ba', 1.4, 5, y, 25, y + 8); line(g, '#ad967689', 1.2, 25, y, 5, y + 8);
    }
    for (const x of [3, 25]) { rect(g, x, 0, 4, h, '#493728'); rect(g, x, 0, 1, h, '#b39064'); }
    for (let y = 4; y < h; y += 30) {
      steel(g, 2, y, 29, 5, '#ad9268', '#403321');
      disc(g, 15, y + 3, 4, p.n === 1 ? '#dda563' : '#b14f36');
    }
  },
  skiff(g, w, h) { launch(g, w, h, '#8d6149'); },
  seats(g, w, h) {
    rect(g, 0, 14, w, 6, ink);
    for (let i = 0; i < 3; i++) { plate(g, i * 32 + 1, 0, 28, h, '#396566'); rect(g, i * 32 + 2, 4, 25, 5, '#7e9c8c'); }
  },
  belt(g, w, h) {
    if (w < h) { g.translate(w, 0); g.rotate(Math.PI / 2); [w, h] = [h, w]; }
    rect(g, 0, 0, w, h, ink); for (let i = 3; i < w; i += 9) rect(g, i, 3, 6, h - 6, '#515e57');
    stripes(g, 0, 0, w, 4); rect(g, 0, h - 3, w, 3, brass);
  },
  customs(g, w, h) {
    plate(g, 1, 1, w - 2, h - 2, '#72624c'); plate(g, 7, 4, 17, 20, sea); rect(g, 11, 8, 10, 7, ink);
    if (w > 48) { rect(g, 48, 8, 23, 16, paper); rect(g, 54, 14, 10, 1, brass); vent(g, w - 25, 6, 18, 16); }
  },
  tankTruck(g, w, h) {
    plate(g, 0, 3, w, h - 6, '#266568'); rect(g, 9, 5, 10, h - 14, ink);
    steel(g, 36, 4, w - 41, h - 10, '#b1baa7', '#37474c');
    for (let i = 44; i < w - 10; i += 30) rect(g, i, 5, 4, h - 11, '#566e69');
    hub(g, 82, h / 2, 10, '#83918b'); rect(g, w - 8, 10, 6, 11, rust);
  },
  roller(g, w, h) {
    plate(g, 0, 0, w, h); for (let j = 10; j < h - 10; j += 20) steel(g, 3, j, w - 6, 15, '#949587', '#182424');
    stripes(g, 0, 4, w);
  },
  silo(g, w, h) {
    const r = w / 2 - 4, x = w / 2, y = h / 2;
    hub(g, x, y, r, '#969b85');
    repeat(g, x, y, 24, () => line(g, '#202b2b70', 1.8, 0, -13, 0, -r + 3));
    ring(g, x, y, r - 10, '#c2bda4', 3); ring(g, x, y, r - 19, '#282f2c', 2);
    for (let j = 9; j < y; j += 7) steel(g, x - 6, j, 12, 4, brass, '#563b29');
    hub(g, x, y, 16, '#ae8252'); ring(g, x, y, 19, ink, 3);
  },
  loader(g, w, h) { lattice(g, w, h); stripes(g, 0, h - 9, w); },
  buoy(g, w, h, p) {
    const x = w / 2, y = h / 2;
    plate(g, 0, 0, w, h, '#4b5549');
    const c = [rust, sea, '#af7830'][p.n];
    hub(g, x, y, 44, c); ring(g, x, y, 35, c, 8); ring(g, x, y, 24, '#cbbd93', 7);
    repeat(g, x, y, 4, () => rect(g, -2, 9, 4, 29, '#48362a'));
    disc(g, x, y, 15, ink); disc(g, x, y, 11, c); disc(g, x, y, 5, '#e3c488');
  },
  chain(g, w, h) {
    plate(g, 1, 1, w - 3, h - 4, '#3d4642');
    for (let i = 0; i < 16; i++) {
      const x = 12 + (i % 4) * 12, y = 11 + Math.floor(i / 4) * 11;
      g.beginPath(); g.ellipse(x, y, 8, 4, i * .82, 0, TAU);
      g.lineWidth = 5; g.strokeStyle = ink; g.stroke(); g.lineWidth = 2; g.strokeStyle = '#8c8470'; g.stroke();
    }
  },
  beacon: tower,
};

// The two passes use the same culling margin and stable ordering across chunk boundaries.
function pieces(g, list, painters, tile, x0, y0, x1, y1, heads = false) {
  for (const p of list) {
    if (p.x > x1 || p.y > y1 || p.x + p.w < x0 || p.y + p.h < y0) continue;
    if (heads && p.kind !== 'lamp') continue;
    g.save(); g.translate(p.x * tile, p.y * tile);
    if (heads) lightAt(g, p.w * tile, p.h * tile, p, true);
    else painters[p.kind](g, p.w * tile, p.h * tile, p);
    g.restore();
  }
}
export function paintPortGround(g, def, t, ...box) {
  pieces(g, def.decals, GROUND, t, ...box);
}
export function paintPort(g, def, t, ...box) {
  pieces(g, def.props, PROPS, t, ...box);
  pieces(g, def.decals, GROUND, t, ...box, true);
}

const owners = new WeakMap();
export function ownedTiles(map) {
  let o = owners.get(map.def);
  if (o) return o;
  o = new Uint8Array(map.w * map.h);
  for (const p of map.def.props) for (let j = p.y; j < p.y + p.h; j++) for (let i = p.x; i < p.x + p.w; i++) {
    if ('Hcfv'.includes(map.charAt(i, j))) o[j * map.w + i] = 1;
  }
  owners.set(map.def, o);
  return o;
}

/**
 * The vessels of two ways out are there only when somebody can board them. The electric barge (電動艀) comes in from the sea along the quay
 * once its panel is on, and lets down its ramp; the keeper's boat (赤灯台の舟) lies at the jetty in the raids in which it runs.
 */
export function drawBoat(g, ex, t, tile, inView) {
  const barge = ex.id === 'power_barge';
  if (barge ? ex.openAt == null : ex.id !== 'redlight_boat' || !ex.open) return;
  const left = barge ? Math.max(0, ex.openAt - t) : 0, x = ex.x + ex.w / 2 + left * tile * 0.9, y = ex.y + ex.h + (barge ? tile + 66 : 92);
  if (!inView(x, y, 190)) return;
  g.save();
  if (barge && !left) ramp(g, x, ex.y + ex.h - 10, tile + 22);
  g.translate(x + Math.sin(t * 1.3), y + 1.4 * Math.sin(t * 1.8)); g.rotate(0.008 * Math.sin(t));
  if (barge) lighter(g, t, left); else { g.translate(-36, -88); launch(g, 72, 176, sea); line(g, '#ae9063', 2, 52, 40, 70, -8); }
  g.restore();
}

/**
 * 最終貨物便: the box car beside the loading platform has stood there all along (it is part of the map). Once the signal box is on, the lamp at
 * the head of the platform blinks; in the last seconds the side door slides open, and a plank comes down as soon as the train takes people along.
 */
export function drawTrain(g, ex, t, tile, inView) {
  if (ex.openAt == null) return;
  const x = ex.x - tile, y = ex.y + ex.h / 2, left = Math.max(0, ex.openAt - t), k = Math.min(1, Math.max(0, 1 - left / 4)), H = 27;   // x: the side of the car; k: how far the door is open
  if (!inView(x, y, 150)) return;
  g.save(); g.translate(x, y);
  if (k > 0) {
    const glow = g.createLinearGradient(0, 0, 92, 0); glow.addColorStop(0, '#ffd98a8c'); glow.addColorStop(1, '#ffd98a00');
    poly(g, glow, 0, -H, 92, -H - 24, 92, -H + 2 * H * k + 24 * k, 0, -H + 2 * H * k);
  }
  if (!left) {
    rect(g, -2, -20, tile + 16, 48, shadow); rect(g, -6, -24, tile + 18, 48, ink);                       // the plank over the gap
    for (let i = 0; i < 4; i++) { rect(g, -4, -22 + i * 11.2, tile + 14, 10.4, i % 2 ? '#7d6748' : '#8b7450'); rect(g, -4, -22 + i * 11.2, tile + 14, 1.4, light); }
    for (const i of [2, tile + 3]) rect(g, i, -22, 4, 44, '#4f5d57');
  }
  if (k > 0) { rect(g, -13, -H, 14, 2 * H * k, '#0b0f0e'); rect(g, -11, -H + 2, 11, Math.max(0, 2 * H * k - 4), '#ffe3a0'); rect(g, -13, -H, 3, 2 * H * k, '#c08a45'); }
  rect(g, -4, -H - 2 + 2 * H * k, 7, 2 * H + 4, ink); rect(g, -3, -H + 2 * H * k, 5, 2 * H, '#74827c'); rect(g, -3, -H + 2 * H * k, 1.4, 2 * H, light);   // the door on its rail
  for (let i = 6; i < 2 * H; i += 14) rect(g, -3, -H + 2 * H * k + i, 5, 2, '#43524c');
  const lx = tile - 13, ly = -ex.h / 2 - 24, on = !left || Math.sin(t * 5.2) > -0.2, c = left ? '#ffb347' : '#83e2a4';
  disc(g, lx + 4, ly + 5, 8, shadow); disc(g, lx, ly, 8, ink); disc(g, lx, ly, 6, '#3c4a45');
  if (on) { disc(g, lx, ly, 15, c + '3a'); disc(g, lx, ly, 4.6, c); disc(g, lx - 1.4, ly - 1.4, 1.5, '#fffbe6'); } else disc(g, lx, ly, 4.6, '#5b4526');
  g.restore();
}

/** The ramp of the barge over the edge of the quay. */
function ramp(g, x, y, h) {
  rect(g, x - 38, y + 4, 84, h, shadow); rect(g, x - 42, y, 84, h, ink); rect(g, x - 40, y + 2, 80, h - 4, '#5f716b');
  for (let i = 6; i < h - 4; i += 7) rect(g, x - 38, y + i, 76, 2, '#33443f');
  for (const i of [-40, 35]) rect(g, x + i, y + 2, 5, h - 4, brass);
}

/** Seen from above, bow to the west: accumulators under steel lids, their cable to the wheelhouse at the stern. */
function lighter(g, t, left) {
  if (left > 0) {
    g.strokeStyle = '#97bfb14d'; g.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      const d = (i * 18 + t * 30) % 90;
      g.beginPath(); g.ellipse(94 + d, 0, 9, 40 + d * 0.3, 0, -Math.PI / 2, Math.PI / 2); g.stroke();
    }
  }
  poly(g, shadow, -88, -46, -74, -56, 98, -56, 98, 72, -74, 72, -88, 60);
  poly(g, ink, -98, -50, -84, -64, 88, -64, 94, -58, 94, 58, 88, 64, -84, 64, -98, 50);
  poly(g, '#2c4a49', -94, -48, -82, -60, 86, -60, 90, -56, 90, 56, 86, 60, -82, 60, -94, 48);
  poly(g, '#50635d', -86, -44, -77, -53, 82, -53, 82, 53, -77, 53, -86, 44);
  for (let i = -66; i < 82; i += 18) rect(g, i, -52, 1, 104, shadow);
  rect(g, -78, 0, 160, 1, shadow);
  stripes(g, -44, -53, 88, 8);                                                       // where the ramp comes down
  for (const i of [-66, 66]) { disc(g, i, -63, 8, '#0c1414'); disc(g, i, -63, 4, '#2e3938'); }
  for (let i = 0; i < 3; i++) {
    plate(g, -66 + i * 34, 14, 29, 32, '#76857d', '#2a3939'); vent(g, -61 + i * 34, 20, 19, 12);
    disc(g, -51.5 + i * 34, 39, 5, '#8fe0a62e'); disc(g, -51.5 + i * 34, 39, 2.2, left > 0 && i === (t * 3 | 0) % 3 ? '#e7ffe9' : '#8fd6a0');
  }
  line(g, ink, 5, 34, 30, 44, 30, 48, 22); line(g, '#c98d3f', 2.5, 34, 30, 44, 30, 48, 22);
  rope(g, -64, -24, 12);
  for (const [i, j] of [[-84, -36], [-84, 36], [76, -44], [76, 44]]) { disc(g, i, j, 4.5, ink); disc(g, i, j, 2.5, '#93a09a'); }
  plate(g, 42, -30, 36, 60, '#c6c3a9', '#59685f');                                   // the wheelhouse, glass all round
  for (let j = -25; j < 24; j += 11) rect(g, 44, j, 5, 8, '#1e3637');
  rect(g, 53, -22, 19, 40, '#98a596'); rect(g, 53, -22, 19, 2, light); vent(g, 56, -14, 13, 12);
  disc(g, 63, 10, 4, '#f7ce70'); disc(g, 63, 10, 8 + 2.5 * Math.sin(5 * t), '#ffd86c40');
}
