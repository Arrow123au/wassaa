// 遠凪環礁. Four installations on the rim of a flooded caldera. One survey, both for the ground and its fittings.
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { makeRng } from '../js/core/util.js';

const W = 448, H = 294;
const sectors = [
  { id: 'chain', name: '揚錨場', x: 104, y: 72, boss: '錨打' },
  { id: 'glass', name: '集光塩田', x: 343, y: 72, boss: '塩鏡' },
  { id: 'wire', name: '海鳴観測所', x: 343, y: 221, boss: '鳴線' },
  { id: 'well', name: '深層取水井', x: 104, y: 221, boss: '底鐘' },
];

export function survey() {
  const rng = makeRng(0x53414c54);
  const rows = Array.from({ length: H }, () => Array(W).fill('~'));
  const zones = [], props = [], decks = [], aiSpawns = [], playerSpawns = [];
  const rect = (x, y, w, h, c) => {
    if (x < 1 || x + w >= W || y < 1 || y + h >= H) throw Error([x, y, w, h].join());
    for (let b = y; b < y + h; b++) rows[b].fill(c, x, x + w);
  };
  const plain = (x, y, w, h, ok = '".,:') => {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (!ok.includes(rows[j]?.[i])) return false;
    return true;
  };
  function deck(x, y, w, h) {
    rect(x, y, w, h, '=');
    decks.push([x, y, w, h]);
  }
  // Long, stepped basalt shelves. The line on the inside and the angle of the cuts belong to the lagoon.
  for (let y = 3; y < H - 3; ++y) {
    for (let x = 3; x < W - 3; ++x) {
      const u = Math.abs(x - 223.5), v = Math.abs(y - 146.5);
      const surf = Math.sin(x * .12 + y * .09) * 2.7 + Math.sin(y * .32 - x * .16) * 1.9 + Math.cos(x * .53 - y * .4);
      const shore = Math.min(212 - u, 136 - v, 296 - .96 * u - v, 241 - u - .47 * v) + surf;
      const rim = Math.max(u - 74, v - 46, .63 * u + v - 72) - surf * .8;
      if (shore < 0 || rim < 0) continue;
      rows[y][x] = shore < 6 || rim < 5 ? ':' : Math.sin(x * .09) * Math.sin(y * .12) + surf * .08 > .06 ? '"' : '.';
    }
  }
  // Spillways separate the four stations. A pair of crossings on each shore and four ways into the eye.
  rect(210, 1, 28, H - 2, '~');
  rect(1, 136, W - 2, 22, '~');
  for (const y of [72, 221]) rect(27, y - 3, 394, 7, ',');
  for (const x of [104, 343]) rect(x - 3, 24, 7, 246, ',');
  for (const x of [45, 104, 343, 397]) deck(x - 4, 126, 9, 42);
  for (const y of [33, 72, 221, 259]) deck(192, y - 4, 64, 9);
  deck(218, 73, 12, 148);
  deck(106, 142, 236, 10);
  // The berth. Four piers end at the same diving bell, even if the crew splits up.
  rect(200, 128, 48, 38, '.');
  deck(211, 135, 26, 24);
  for (const x of [200, 238]) for (const y of [128, 156]) rect(x, y, 10, 10, '~');
  const extracts = [{ id: 'bell', name: '中央潜水艇', kind: 'seals', rect: [221, 144, 6, 6] }];
  const zone = (id, name, x, y, w, h, tier = 2) => zones.push({ id, name, tier, rect: [x, y, w, h] });
  zone('eye', '環礁中央桟橋', 198, 126, 52, 42);
  const machine = (k, x, y, w, h, side = 0) => {
    rect(x, y, w, h, 'H');
    props.push({ k, x, y, w, h, side });
  };
  for (const i of [-1, 1]) for (const j of [-1, 1]) machine('baffle', 222 + 9 * i, 145 + 9 * j, 4, 4);
  // Salt, chain, wire and water: keep a different shape of high and low cover round each head.
  for (const [s, { id, name, x, y }] of sectors.entries()) {
    const at = (a, b, w, h, c) => rect(x + a, y + b, w, h, c);
    const gear = (a, b, w, h) => machine(id, x + a, y + b, w, h, s);
    zone(id, name, x - 30, y - 25, 61, 51, 3);
    at(-30, -25, 61, 51, '.');
    deck(x - 10, y - 10, 21, 21);
    for (const i of [-1, 1]) {
      // Openings through the apron are staggered. There is always a back way into a gun position.
      at(-21, i * 21, 15, 1, '%'); at(7, i * 21, 15, 1, '%');
      at(i * 25, -15, 1, 9, '%'); at(i * 25, 7, 1, 9, '%');
      at(6 * i - 1, -17 * i, 3, 1, 'c'); at(-18 * i, 3 * i - 1, 1, 3, 'c');
      at(-15 * i, i * 17, 1, 1, 'M'); at(20 * i, i * 15, 1, 1, 'W');
      at(20 * i, -i * 16, 1, 1, 'S'); at(5 * i, -i * 10, 1, 1, 'X');
      if (s === 0) {
        gear(-4 + 10 * i, -2 + i * 5, 8, 3);
        gear(-2 - 17 * i, -2 + 11 * i, 4, 5);
        at(3 * i, -9 * i - 3, 1, 7, 'c');
        at(-10 * i - 4, i > 0 ? -16 : 12, 10, 3, '~');
      } else if (s === 1) {
        for (const j of [-1, 1]) {
          gear(i * 8 - 2, j * 7 - 2, 5, 5);
          at(i * 15 - 2, j * 9 - 3, 5, 7, '~');
        }
        at(13 * i, -1, 1, 3, 'c');
        at(-3 + 4 * i, 13 * i, 7, 1, 'c');
      } else if (s === 2) {
        gear(-1 - i * 5, -1 + i * 6, 3, 3);
        gear(-2 + i * 14, -2 + i * 9, 5, 5);
        gear(-2 - i * 14, -2 + i * 11, 5, 5);
        at(i * 4, i * 9, 3, 2, 'c');
        at(-6, i * 13, 13, 1, 'f');
      } else {
        gear(-3 - 12 * i, -3, 7, 7);
        at(-5, i * 13 - 1, 11, 3, '~');
        for (const j of [-1, 1]) {
          gear(13 * i - 2, j * 12 - 2, 5, 5);
          at(i * 6 - 1, j * 7, 3, 1, 'c');
        }
      }
    }
  }

  // Finger docks on the windward shore and the old chainways feeding the anchor pools.
  for (const [i, len] of [38, 46, 31].entries()) {
    const x = 11 + i * 13;
    rect(x, 1, 10, len, '~');
    deck(x + 2, len - 22, 6, 31);
    machine('chain', x + 3, len - 20, 4, 4);
    rect(x + 3, len - 12, 1, 1, ['X', 'W', 'M'][i]);
    rect(x + 6, len - 8, 1, 1, 'L');
  }
  deck(13, 46, 47, 4);
  zone('comb', '櫛形桟橋', 10, 18, 45, 33, 3);
  // On the lee side an arc of shallow brine pans, connected by narrow walkways.
  for (const [x, y, w, h] of [[240, 13, 18, 9], [249, 24, 9, 10], [265, 14, 25, 6], [298, 20, 11, 25],
    [312, 22, 15, 20], [375, 34, 8, 12], [387, 37, 10, 9], [375, 51, 13, 18],
    [362, 107, 5, 23], [375, 80, 18, 8], [400, 81, 14, 17], [418, 83, 6, 19]]) {
    rect(x - 1, y - 1, w + 2, h + 2, ':'); rect(x, y, w, h, '~');
    rect(x, y - 1, 2, 1, 'c'); rect(x + w - 2, y + h, 1, 1, 'K');
  }
  zone('pans', '白塩の干し場', 294, 17, 35, 27);
  // Stepped intake canals. Closer to the sea, a series of natural rock pools interrupts the long way round.
  for (let i = 0; i < 4; ++i) {
    rect(1, 169 + i * 7, 29 + i * 4, 4, '~');
    if (i < 3) machine('well', 25 + i * 4, 173 + i * 7, 3, 3, 3);
  }
  deck(17, 165, 6, 34);
  for (const [cx, cy, r] of [[64, 241, 7], [54, 257, 9], [116, 251, 6], [129, 266, 8], [195, 190, 10], [144, 194, 6]]) {
    for (let i = -r; i <= r; i++) {
      const w = Math.round(Math.sqrt(r * r - i * i) * 1.33 + Math.sin(i * 2 + cx) + 1);
      rect(cx - w, cy + i, 2 * w + 1, 1, '~');
    }
  }
  rect(208, 189, 2, 6, '~');
  zone('rake', '取水溝', 8, 164, 38, 34);
  // A line from a skiff to the station on each outside shore. The same piers are also useful for bypassing patrols.
  for (const x of [45, 397]) {
    deck(x - 9, 139, 19, 16);
    for (const y of [141, 152]) {
      playerSpawns.push({ x, y }); rect(x, y, 1, 1, 'P');
      for (const j of [-1, 1]) machine('baffle', x + j * 7 - 1, y - 1, 3, 3);
    }
  }
  for (const y of [33, 259]) {
    deck(213, y - 6, 22, 13);
    for (const x of [217, 230]) {
      playerSpawns.push({ x, y }); rect(x, y, 1, 1, 'P');
      for (const j of [-1, 1]) rect(x - 1, y + j * 5, 3, 1, 'H');
    }
  }
  // Service wings. Clockwise from NW, each line gives centre, size, use and orientation of a pair of rooms.
  const works = [
    ['moor','係船小屋', 39, 62, 24, 18, 'XXK', 0], ['tow','曳船工場', 60, 105, 29, 22, 'WKK', 1],
    ['link','鎖の検査棟', 81, 30, 32, 16, 'FFX', 2], ['spare','予備錨庫', 145, 36, 32, 18, 'KWW', 1],
    ['launch','進入管制室', 178, 77, 30, 17, 'MFL', 0], ['buoy','標識庫', 124, 116, 26, 14, 'LKM', 2],
    ['kiln','製塩炉', 279, 38, 30, 19, 'XXM', 0], ['prism','分光室', 356, 29, 33, 16, 'FFS', 1],
    ['bin','塩の搬出場', 408, 64, 25, 22, 'KLK', 2], ['ward','第一救護棟', 386, 112, 30, 18, 'MMF', 0],
    ['dry','風乾庫', 319, 116, 25, 16, 'KKL', 1], ['brine','濃縮槽', 272, 82, 29, 18, 'XLW', 2],
    ['sonar','水中聴音室', 318, 177, 24, 15, 'SFL', 2], ['radio','電探修理棟', 380, 186, 27, 16, 'XXM', 1],
    ['coil','送電庫', 410, 224, 29, 20, 'FKK', 0], ['knot','結線作業場', 355, 265, 33, 15, 'XLW', 0],
    ['log','波形保管棟', 283, 258, 26, 18, 'FFW', 2], ['fuse','断路器室', 270, 217, 27, 19, 'KKM', 1],
    ['grit','砂抜き棟', 175, 217, 32, 20, 'KXL', 0], ['clinic','潜水医療棟', 159, 256, 33, 20, 'MMF', 1],
    ['lab','採水試験室', 89, 264, 29, 14, 'FLX', 2], ['valve','逆止弁工場', 40, 225, 26, 22, 'XXW', 2],
    ['diver','潜水士宿舎', 63, 186, 24, 16, 'LML', 1], ['sluice','排砂門', 124, 178, 27, 16, 'WKK', 0],
  ];
  for (const [index, [id, name, cx, cy, w, h, loot, plan]] of works.entries()) {
    const x = cx - (w >> 1), y = cy - (h >> 1), wall = plan === 1 ? '%' : '#';
    zone(id, name, x - 2, y - 2, w + 4, h + 4);
    rect(x - 2, y - 2, w + 4, h + 4, '.');
    rect(x, y, w, h, wall);
    rect(x + 1, y + 1, w - 2, h - 2, plan === 2 ? '=' : '_');
    const cut = cx - 4 + 3 * plan, slot = cy - 3 + plan;
    rect(cut, y + 1, 1, h - 2, wall);
    rect(cut, slot, 1, 2, '+'); rect(cut, cy + 3, 1, 2, '+');
    rect(x, cy - plan, 1, 2, '+'); rect(x + w - 1, cy - 2 + plan, 1, 2, '+');
    for (const ny of [y, y + h - 1]) {
      rect(cut + (ny === y ? -4 : 4), ny, 2, 1, '+');
      rect(ny === y ? x + w - 6 : x + 4, ny, 2, 1, 'w');
    }
    if (plan === 0) rect(cx + 3, cy + 2, 6, 1, 'H');
    if (plan === 1) { rect(x + 5, cy - 4, 1, 7, 'c'); rect(cx + 4, cy - 3, 2, 2, 'H'); }
    if (plan === 2) { rect(x + 4, cy - 1, 5, 1, 'c'); rect(cx + 6, cy - 1, 3, 1, 'c'); }
    for (const [i, [a,b]] of [[x + 2, y + 2], [x + w - 3, y + 2], [x + 2, y + h - 3], [x + w - 3, y + h - 3]].entries()) {
      rect(a, b, 1, 1, loot[i % 3]);
    }
    // A loading dock, a fenced workbench or a bay with a side entrance. Leave two ways into each room.
    if (index % 4 === 0) {
      rect(x, y + 3, 1, 3, '+'); rect(x + 3, y + 4, 4, 1, 'c');
      rect(x + w - 7, y + 4, 4, 1, 'f'); rect(x + w - 4, y + 5, 1, 1, loot[1]);
    } else if (index % 4 === 1) {
      rect(x + w - 8, cy + 4, 4, 1, 'H'); rect(x + w - 8, cy + 3, 1, 1, 'X');
      rect(cx + 4, y + h - 1, 4, 1, '+');
    } else if (index % 4 === 2) {
      rect(x + w - 1, cy + 2, 1, 3, '+');
      rect(x + 4, y + 3, 3, 1, 'c'); rect(x + w - 9, y + 3, 4, 1, 'c');
      rect(x + w - 6, y + 4, 1, 1, loot[2]);
    } else {
      rect(x + 3, y + h - 1, 3, 1, '+'); rect(x + 3, y + 4, 5, 1, '%');
      rect(x + 4, y + 3, 1, 1, 'M'); rect(x + w - 5, y + h - 4, 1, 1, 'L');
    }
    // Some rooms are left silent. A crew can sneak past the posts, or raid the clinics for supplies.
    if (index % 3 !== 1) aiSpawns.push({ faction: 'warden', zone: id, x: cx + 3, y: cy, n: 2 });
  }
  // Four diver stops facing the lagoon. Supplies and extra ways onto the long exposed crossings.
  for (const [i, [x, y, w, h]] of [[153, 138, 19, 18], [276, 138, 19, 18], [214, 97, 20, 15], [214, 183, 20, 15]].entries()) {
    zone('halt' + i, ['西の潜水台', '東の潜水台', '北の潜水台', '南の潜水台'][i], x, y, w, h, 3);
    deck(x, y, w, h);
    for (const j of [0, 1]) {
      const a = x + 1 + (w - 5) * j, b = y + 1 + (h - 5) * j;
      machine('baffle', a, b, 3, 3);
      rect(a + (j ? -2 : 4), b, 1, 1, j ? 'M' : 'F');
      rect(x + 2 + (w - 7) * j, y + 1 + (h - 3) * (1 - j), 3, 1, 'c');
      rect(x + 1 + (w - 4) * j, y + 1 + (h - 4) * (1 - j), 1, 1, j ? 'W' : 'L');
    }
  }
  // The cable fan. Gaps along its length allow a crew to break flanking fire without falling into a cul-de-sac.
  for (const [cx, cy, n] of [[393, 246, 6], [248, 199, 6], [288, 183, 4], [363, 235, 4]]) {
    for (let j = 0; j < n; j++) {
      const x = cx + j * 5, y = cy + (j % 3) * 3;
      if (!plain(x - 1, y - 7, 5, 12)) continue;
      machine('wire', x, y, 3, 3, 2);
      rect(x + 1, y - 6, 1, 4, j % 2 ? 'c' : 'f');
      rect(x, y - 1, 1, 1, j % 2 ? 'X' : 'W');
    }
  }
  zone('fan', '海底線の扇', 391, 238, 31, 22, 3);
  // Breakwaters and rows of harvesting equipment make the approaches recognisable from the ground.
  for (let i = 0; i < 4; ++i) {
    const { id, x, y } = sectors[i];
    for (let j = -2; j <= 2; ++j) {
      const a = x + (i === 0 || i === 3 ? 37 : -42), b = y + 9 * j - 2;
      if (plain(a - 1, b - 1, 7, 7)) machine(id, a, b, 5, 5, i);
    }
    for (let j = 0; j < 25; j++) {
      const a = x + rng.int(-89, 89), b = y + rng.int(-55, 55);
      if (plain(a - 2, b - 2, 9, 9)) machine(id, a, b, 5, 5, i);
    }
  }
  // Outside the courtyards, interrupt long lines of fire with height, not just roadside low cover.
  const apron = (x, y) => sectors.some(s => Math.abs(s.x - x) <= 31 && Math.abs(s.y - y) <= 26) ||
    (Math.abs(x - 224) < 26 && Math.abs(y - 147) < 19);
  for (let b = 6; b < H - 7; b += 7) for (let a = 6; a < W - 7; a += 8) {
    const x = a + rng.int(-2, 2), y = b + rng.int(-2, 2);
    if (apron(x, y)) continue;
    const ch = rng.pick(rows[y][x] === '"' ? 'TTTHcc' : 'HHHcc%v');
    const w = ch === 'T' ? 1 : rng.int(2, 5), h = ch === 'H' || ch === 'v' ? 2 : 1;
    if (!plain(x - 1, y - 1, w + 2, h + 2)) continue;
    if (rng.chance(.5)) rect(x, y, w, h, ch);
    else if (plain(x - 1, y - 1, h + 2, w + 2)) rect(x, y, h, w, ch);
    if (ch === 'T' && rng.chance(.6) && plain(x + 1, y + 1, 3, 3)) rect(x + 2, y + 2, 1, 1, 'T');
  }
  // Smaller caches, especially at the mouths of crossings. Nothing impedes a landing or the centre berth.
  let placed = 0;
  for (let i = 0; i < 3000 && placed < 216; ++i) {
    const x = rng.int(12, W - 12), y = rng.int(12, H - 12);
    if (apron(x, y) || !plain(x - 1, y - 1, 3, 3) || playerSpawns.some(({ x: a, y: b }) => Math.hypot(a - x, b - y) < 9)) continue;
    rect(x, y, 1, 1, rng.pick('BWMKMLKX'));
    ++placed;
  }
  for (const [x, y, w, h] of decks) {
    const v = w < h;
    for (let i = 8; i < Math.max(w, h) - 4; i += 9) {
      const k = (i % 2) ? 1 : (v ? w : h) - 3;
      const px = x + (v ? k : i), py = y + (v ? i : k);
      if (plain(px - 1, py - 1, 4, 4, '=') && !apron(px, py) && playerSpawns.every(({ x: a, y: b }) => Math.hypot(a - px, b - py) > 8)) {
        rect(px, py, 2, 2, i % 3 === 0 ? 'c' : 'H');
      }
    }
  }
  return {
    id: 'atoll', name: '遠凪環礁', nameEn: 'Tonagi Atoll', minLevel: 1, timeLimit: 1500,
    groundLoot: [50, 64], strayCap: 0, sectors, zones, extracts, switches: [], playerSpawns, aiSpawns, props, decks,
    rows: rows.map(row => row.join('')),
  };
}

export const source = () => '// Survey of 遠凪環礁. Generated by tools/mapgen_atoll.mjs.\nexport default ' +
  JSON.stringify(survey(), null, 2).replace(/\[\s+(-?\d+(?:,\s+-?\d+){1,3})\s+\]/g, (_, a) => '[' + a.replace(/\s+/g, ' ') + ']') + ';\n';
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) writeFileSync(new URL('../js/data/map_atoll.js', import.meta.url), source());
