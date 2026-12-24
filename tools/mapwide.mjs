// Common construction tools for the four east/south extensions (docs/CODEX_MAPS.md).
// The old generator runs to completion first. Its random stream and its arrays are never re-used.
import { makeRng } from '../js/core/util.js';

const FLOOR = '",.:_=';
const WALK = FLOOR + '+PB';
const inside = (x, y, [a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h;
const cells = function* ([x, y, w, h]) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) yield [i, j];
};

export function extend(base, plan, seed) {
  const { size: [W, H], land, cross, opened, strayCap, groundLoot, goods, wave, decks } = plan;
  const core = [0, 0, base.rows[0].length, base.rows.length];
  const map = { ...base, timeLimit: 900, strayCap, groundLoot, goods, wave, rivals: 5, decks, core, opened: opened.map(r => r.slice(0, 4)) };
  for (const k of ['zones', 'extracts', 'switches', 'playerSpawns', 'aiSpawns', 'props', 'decals']) map[k] = [...(base[k] || [])];
  const rows = Array.from({ length: H }, (_, y) => [...(base.rows[y] || '').padEnd(W, '~')]);
  const at = (x, y) => rows[y]?.[x] ?? ' ';
  const ensure = (x, y) => {
    if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || x >= W || y < 0 || y >= H) throw Error('Outside map ' + [x, y]);
    if (inside(x, y, core) && !map.opened.some(r => inside(x, y, r))) throw Error('Protected core ' + [x, y]);
  };
  // Metadata can put a picture, light pool or destination over old ground
  // without writing a tile. Check the full footprint, including partial tiles.
  function protect(x, y, w, h) {
    if (![x, y, w, h].every(Number.isFinite) || w <= 0 || h <= 0) throw Error('Invalid footprint ' + [x, y, w, h]);
    for (let j = Math.floor(y); j < y + h; j++) for (let i = Math.floor(x); i < x + w; i++) ensure(i, j);
  }
  function mark(x, y, c, over = FLOOR) {
    ensure(x, y);
    if (over && !over.includes(at(x, y))) throw Error('Cannot put ' + c + ' over ' + at(x, y) + ' at ' + [x, y]);
    rows[y][x] = c;
  }
  function block(x, y, w, h, c, over = FLOOR) {
    for (const [i, j] of cells([x, y, w, h])) mark(i, j, c, over);
  }
  const fill = (x, y, w, h, c) => block(x, y, w, h, c, null);
  for (const r of [...land, ...cross, ...opened]) fill(...r);
  function scatter(groups) {
    for (const [c, list] of Object.entries(groups)) for (const [x, y, w = 1, h = 1] of list) block(x, y, w, h, c);
  }
  function disc(x, y, n, c, thickness = n) {
    for (const [i, j] of cells([x, y, n, n])) {
      const r = Math.hypot(i - x + .5 - n / 2, j - y + .5 - n / 2);
      if (r < n / 2 && r >= n / 2 - thickness) mark(i, j, c);
    }
  }
  function gaps(doors, windows = []) {
    for (const [x, y, w = 1, h = 1] of doors) block(x, y, w, h, '+', '#%H');
    for (const [x, y] of windows) mark(x, y, 'w', '#%H');
  }
  function building(x, y, w, h, wall = '#', base = '_') {
    block(x, y, w, h, wall);
    fill(x + 1, y + 1, w - 2, h - 2, base);
  }
  // Art coordinates are in tiles. Larger installations are assembled from small pieces.
  function art(list, kind, x, y, w, h, extra) {
    const piece = { kind, x, y, w, h, ...extra };
    if (Math.max(piece.w, piece.h) > 16) throw Error('Split artwork ' + kind + ' at ' + [x, y]);
    protect(piece.x, piece.y, piece.w, piece.h);
    list.push(piece);
  }
  const decal = (...args) => art(map.decals, ...args);
  function prop(kind, x, y, w, h, solid, extra) {
    if (solid) block(x, y, w, h, solid);
    art(map.props, kind, x, y, w, h, extra);
  }
  function lamp(x, y, dir) {
    const side = dir === 'e' || dir === 'w', r = 3.5;
    decal('lamp', dir === 'w' ? x - r : dir === 'e' ? x + 1 : x + .5 - r,
      dir === 'n' ? y - r : dir === 's' ? y + 1 : y + .5 - r, side ? r : 2 * r, side ? 2 * r : r, { dir });
  }

  let number = 0;
  function district(id, name, rect, tier, build) {
    const rng = makeRng(seed ^ Math.imul(++number, 0x9e3779b1));
    protect(...rect);
    map.zones.push({ id, name, rect, tier });
    function patrol(strays, wardens = [], rivals = []) {
      for (const [faction, groups] of [['stray', strays], ['warden', wardens], ['rival', rivals]]) {
        for (const [x, y, n = 1] of groups) {
          if (!inside(x, y, rect)) throw Error('Out of district ' + id + ' ' + [x, y]);
          map.aiSpawns.push({ x, y, faction, n, zone: id, ...(faction === 'warden' && { post: 1 }) });
        }
      }
    }
    build({ ...kit, patrol, rng });
    // Stains around the gravel, grass and concrete boundaries, local to this district.
    for (const [x, y] of cells(rect)) {
      const c = at(x, y);
      if (c === ':' && rng.chance(.12)) mark(x, y, '"');
      else if (c === '.' && rng.chance(.07) && [at(x - 1, y), at(x, y - 1)].some(t => '":'.includes(t))) mark(x, y, ':');
    }
  }

  function finish(entries, exits, panel) {
    for (const [x, y] of entries) {
      mark(x, y, 'P');
      map.playerSpawns.push({ x, y });
    }
    for (const [id, name, rect, kind, options] of exits) {
      protect(...rect);
      for (const [x, y] of cells(rect)) if (!FLOOR.includes(at(x, y))) throw Error('Blocked exit ' + id + ' ' + [x, y]);
      map.extracts.push({ id, name, rect, kind, ...options });
    }
    ensure(panel.x, panel.y);
    if (!WALK.includes(at(panel.x, panel.y))) throw Error('Blocked panel ' + panel.id);
    map.switches.push(panel);
    map.rows = rows.map(r => r.join(''));
    return map;
  }
  const kit = { at, mark, block, fill, scatter, disc, gaps, building, decal, prop, lamp };
  return { ...kit, district, finish };
}

// One record per line to keep row and landmark diffs local. Preserve key and array order.
export function source(map, generator) {
  const lines = ['// ' + map.name + ' (' + map.rows[0].length + ' × ' + map.rows.length + '). Generated by tools/' + generator + '.mjs. See docs/SPEC.md §3.7.', 'export default {'];
  for (const [k, v] of Object.entries(map)) {
    if (v === undefined) continue;                                        // a field only some maps have
    if (Array.isArray(v) && typeof v[0] !== 'number') lines.push('  ' + k + ': [', ...v.map(o => '    ' + JSON.stringify(o) + ','), '  ],');
    else lines.push('  ' + k + ': ' + JSON.stringify(v) + ',');
  }
  return lines.join('\n') + '\n};\n';
}
