// GameMap: parses the ASCII map format (SPEC §3.7) and answers tile, collision and ray queries (core).
import { vaultCells } from '../data/vaults.js';
import { TILE, COMBAT } from '../config.js';
import { clamp } from '../core/util.js';

// Per-char property tables indexed by char code.
const MOVE = new Uint8Array(128);    // 1 = blocks movement
const SIGHT = new Uint8Array(128);   // 1 = blocks sight
const BULLET = new Uint8Array(128);  // 0 pass, 1 low cover, 2 full
const INDOOR = new Uint8Array(128);
const FLOOR = new Uint8Array(128);   // 1 = plain floor char (usable as floorChar)
const c = (ch) => ch.charCodeAt(0);
for (const ch of '",.:_=+P B') FLOOR[c(ch)] = 1;
FLOOR[c('P')] = 0; FLOOR[c('B')] = 0; FLOOR[c(' ')] = 0;
for (const ch of '#%HT') { MOVE[c(ch)] = 1; SIGHT[c(ch)] = 1; BULLET[c(ch)] = 2; }
for (const ch of 'wf~') { MOVE[c(ch)] = 1; }
for (const ch of 'vcKWMFXSL') { MOVE[c(ch)] = 1; BULLET[c(ch)] = 1; }
MOVE[c('D')] = 1; SIGHT[c('D')] = 1; BULLET[c('D')] = 2;
for (const ch of '_=+') INDOOR[c(ch)] = 1;
MOVE[c(' ')] = 1; SIGHT[c(' ')] = 1; BULLET[c(' ')] = 2; // unknown/void

const DECK = c('=');

export const CONTAINER_CHARS = 'KWMFXSLB';
const SURFACE = { '"': 'grass', ',': 'asphalt', '.': 'concrete', ':': 'gravel', '_': 'indoor', '=': 'metal', '+': 'indoor' };

export class GameMap {
  /** @param {object} mdef map definition module default export */
  constructor(mdef) {
    this.def = mdef;
    this.id = mdef.id;
    this.name = mdef.name;
    this.tile = TILE;
    this.decks = mdef.decks || null;
    const rows = mdef.rows;
    this.h = rows.length;
    this.w = rows.reduce((m, r) => Math.max(m, r.length), 0);
    this.pxW = this.w * TILE;
    this.pxH = this.h * TILE;
    this.tiles = new Uint8Array(this.w * this.h);
    this.containers = [];   // { ch, tx, ty }
    this.spawnTiles = [];   // P chars
    this.doors = [];        // { tx, ty, open }
    for (let y = 0; y < this.h; y++) {
      const row = rows[y];
      for (let x = 0; x < this.w; x++) {
        let code = x < row.length ? row.charCodeAt(x) : 35;
        if (code >= 128) code = 35;
        this.tiles[y * this.w + x] = code;
        const ch = String.fromCharCode(code);
        if (CONTAINER_CHARS.includes(ch)) this.containers.push({ ch, tx: x, ty: y });
        else if (ch === 'P') this.spawnTiles.push([x, y]);
        else if (ch === 'D') this.doors.push({ tx: x, ty: y, open: false });
      }
    }
    // Append after the scan: existing door 0 and all container numbers are stable.
    vaultCells(mdef, (tx, ty, ch, vault) => {
      this.tiles[ty * this.w + tx] = c(ch);
      if (ch === 'D') this.doors.push({ tx, ty, open: false, vault });
      if (ch === 'K') this.containers.push({ ch, tx, ty, vault });
    });
    // floor under special chars
    this.floor = new Uint8Array(this.w * this.h);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const i = y * this.w + x, code = this.tiles[i];
      if (FLOOR[code]) { this.floor[i] = code; continue; }
      const counts = {};
      let best = 46, bestN = 0; // '.'
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= this.w || ny >= this.h) continue;
        const n = this.tiles[ny * this.w + nx];
        if (!FLOOR[n]) continue;
        counts[n] = (counts[n] || 0) + 1;
        if (counts[n] > bestN) { bestN = counts[n]; best = n; }
      }
      this.floor[i] = best;
    }
    // zones index
    this.zones = (mdef.zones || []).map((z, i) => ({ ...z, index: i + 1 }));
    this.zoneGrid = new Uint8Array(this.w * this.h);
    for (const z of this.zones) {
      const [zx, zy, zw, zh] = z.rect;
      for (let y = Math.max(0, zy); y < Math.min(this.h, zy + zh); y++)
        for (let x = Math.max(0, zx); x < Math.min(this.w, zx + zw); x++)
          if (!this.zoneGrid[y * this.w + x] || (this.zones[this.zoneGrid[y * this.w + x] - 1].tier || 1) < (z.tier || 1)) this.zoneGrid[y * this.w + x] = z.index;
    }
    this.version = 0;
    this._stamp = null;
    this._gen = 0;
    this.buildSegments();
    // Reachability: tiles connected (4-way, locked doors closed) to any player spawn. Spawns, loose loot and
    // nearestFree() stay inside this region so nothing lands in a sealed room. null = no seeds (test maps).
    const seeds = this.spawnTiles.slice();
    for (const p of mdef.playerSpawns || []) seeds.push(Array.isArray(p) ? p : [p.x, p.y]);
    this.reach = seeds.length ? new Uint8Array(this.w * this.h) : null;
    for (const [sx, sy] of seeds) this._flood(sx, sy);
  }

  /** Mark walkable tiles 4-connected to (tx,ty) as reachable. */
  _flood(tx, ty) {
    if (!this.reach || !this.walkable(tx, ty) || this.reach[ty * this.w + tx]) return;
    const w = this.w, stack = [ty * w + tx];
    this.reach[ty * w + tx] = 1;
    while (stack.length) {
      const i = stack.pop(), x = i % w, y = (i - x) / w;
      if (x > 0 && !this.reach[i - 1] && this.walkable(x - 1, y)) { this.reach[i - 1] = 1; stack.push(i - 1); }
      if (x < w - 1 && !this.reach[i + 1] && this.walkable(x + 1, y)) { this.reach[i + 1] = 1; stack.push(i + 1); }
      if (y > 0 && !this.reach[i - w] && this.walkable(x, y - 1)) { this.reach[i - w] = 1; stack.push(i - w); }
      if (y < this.h - 1 && !this.reach[i + w] && this.walkable(x, y + 1)) { this.reach[i + w] = 1; stack.push(i + w); }
    }
  }

  /** True if the tile is walkable and connected to the player spawns (always true on maps without spawns). */
  reachable(tx, ty) {
    if (!this.walkable(tx, ty)) return false;
    return !this.reach || this.reach[ty * this.w + tx] === 1;
  }

  inBounds(tx, ty) { return tx >= 0 && ty >= 0 && tx < this.w && ty < this.h; }
  code(tx, ty) { return this.inBounds(tx, ty) ? this.tiles[ty * this.w + tx] : 32; }
  charAt(tx, ty) { return this.inBounds(tx, ty) ? String.fromCharCode(this.tiles[ty * this.w + tx]) : ''; }
  floorChar(tx, ty) { return this.inBounds(tx, ty) ? String.fromCharCode(this.floor[ty * this.w + tx]) : ''; }
  blocksMove(tx, ty) { return MOVE[this.code(tx, ty)] === 1; }
  blocksSight(tx, ty) { return SIGHT[this.code(tx, ty)] === 1; }
  bulletBlock(tx, ty) { return BULLET[this.code(tx, ty)]; }
  walkable(tx, ty) { return MOVE[this.code(tx, ty)] === 0; }
  isIndoor(tx, ty) { return INDOOR[this.floor[ty * this.w + tx] || 0] === 1 && this.inBounds(tx, ty) && !(this.decks && this.onDeck(tx, ty)); }
  /** Metal under the open sky (def.decks: a ship's deck, a turntable): it rains there, and no wall answers a shot. */
  onDeck(tx, ty) { return this.floor[ty * this.w + tx] === DECK && this.decks.some(([x, y, w, h]) => tx >= x && tx < x + w && ty >= y && ty < y + h); }
  /** Does a roof keep the rain off? Like isIndoor(), and besides for whatever has no floor of its own and stands wholly inside a hall: a basin, a big machine. */
  roofed(tx, ty) { return this.isIndoor(tx, ty) || (this.inBounds(tx, ty) && (this._inside || (this._inside = this._insides()))[ty * this.w + tx] === 1); }
  /** 1 for every tile of a connected piece without a floor of its own that touches floor under a roof and none under the sky. */
  _insides() {
    const w = this.w, h = this.h, out = new Uint8Array(w * h), seen = new Uint8Array(w * h);
    for (let i = 0; i < seen.length; i++) {
      if (seen[i] || FLOOR[this.tiles[i]]) continue;
      const cells = [i]; let roof = 0, sky = 0;
      seen[i] = 1;
      for (let k = 0; k < cells.length; k++) {
        const x = cells[k] % w, y = (cells[k] - x) / w;
        for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
          if (!this.inBounds(nx, ny)) continue;
          const j = ny * w + nx;
          if (FLOOR[this.tiles[j]]) { if (this.isIndoor(nx, ny)) roof++; else sky++; } else if (!seen[j]) { seen[j] = 1; cells.push(j); }
        }
      }
      if (roof && !sky) for (const c of cells) out[c] = 1;
    }
    return out;
  }
  isWater(tx, ty) { return this.code(tx, ty) === 126; }
  /** Footstep surface at world position. */
  surfaceAt(x, y) {
    const tx = Math.floor(x / TILE), ty = Math.floor(y / TILE);
    if (!this.inBounds(tx, ty)) return 'concrete';
    return SURFACE[String.fromCharCode(this.floor[ty * this.w + tx])] || 'concrete';
  }
  zoneAt(tx, ty) {
    if (!this.inBounds(tx, ty)) return null;
    const i = this.zoneGrid[ty * this.w + tx];
    return i ? this.zones[i - 1] : null;
  }
  tierAt(tx, ty) { const z = this.zoneAt(tx, ty); return z ? (z.tier || 1) : 1; }

  /** Open a locked door tile (becomes a doorway). */
  setDoorOpen(tx, ty) {
    if (this.charAt(tx, ty) !== 'D') return false;
    this.tiles[ty * this.w + tx] = 43; // '+'
    this.floor[ty * this.w + tx] = 43;
    const d = this.doors.find((o) => o.tx === tx && o.ty === ty);
    if (d) d.open = true;
    this.version++;
    this.buildSegments();
    // the room behind the door becomes reachable once a neighbour on the reachable side connects
    if (this.reach) {
      const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      if (nb.some(([dx, dy]) => this.inBounds(tx + dx, ty + dy) && this.reach[(ty + dy) * this.w + tx + dx])) this._flood(tx, ty);
    }
    return true;
  }

  /**
   * Move a circle by (dx,dy) with tile collision. Returns a shared {x,y} object (copy it).
   */
  moveCircle(x, y, r, dx, dy) {
    const out = this._mv || (this._mv = { x: 0, y: 0 });
    const maxStep = r * 0.5;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / maxStep));
    const sx = dx / steps, sy = dy / steps;
    const T = TILE;
    for (let s = 0; s < steps; s++) {
      x += sx; y += sy;
      for (let pass = 0; pass < 2; pass++) {
        const tx0 = Math.floor((x - r) / T), tx1 = Math.floor((x + r) / T);
        const ty0 = Math.floor((y - r) / T), ty1 = Math.floor((y + r) / T);
        for (let ty = ty0; ty <= ty1; ty++) {
          for (let tx = tx0; tx <= tx1; tx++) {
            if (!this.blocksMove(tx, ty)) continue;
            const bx0 = tx * T, by0 = ty * T, bx1 = bx0 + T, by1 = by0 + T;
            const cx = clamp(x, bx0, bx1), cy = clamp(y, by0, by1);
            const ddx = x - cx, ddy = y - cy;
            const d2 = ddx * ddx + ddy * ddy;
            if (d2 >= r * r) continue;
            if (d2 > 1e-6) {
              const d = Math.sqrt(d2), push = r - d;
              x += (ddx / d) * push; y += (ddy / d) * push;
            } else {
              const l = x - bx0, rr = bx1 - x, t = y - by0, b = by1 - y;
              const m = Math.min(l, rr, t, b);
              if (m === l) x = bx0 - r; else if (m === rr) x = bx1 + r; else if (m === t) y = by0 - r; else y = by1 + r;
            }
          }
        }
      }
    }
    out.x = clamp(x, r, this.pxW - r);
    out.y = clamp(y, r, this.pxH - r);
    return out;
  }

  /** True when the straight line between two points is not blocked for sight. */
  raySight(x0, y0, x1, y1) {
    return !this._dda(x0, y0, x1, y1, 0, 0, 0, null);
  }

  /**
   * Cast a bullet ray. Low cover is ignored within COMBAT.lowCoverReach of (ox,oy) (the shooter).
   * Returns a shared hit object {hit, x, y, t, tx, ty, nx, ny, block} (copy if you keep it).
   */
  rayBullet(x0, y0, x1, y1, ox, oy, over = false) {
    const hit = this._hit || (this._hit = { hit: false, x: 0, y: 0, t: 1, tx: 0, ty: 0, nx: 0, ny: 0, block: 0 });
    hit.hit = false; hit.t = 1; hit.x = x1; hit.y = y1;
    this._dda(x0, y0, x1, y1, 1, ox, oy, hit, over);
    return hit;
  }

  // Amanatides–Woo grid traversal. mode 0 = sight, 1 = bullet. Returns true if blocked.
  _dda(x0, y0, x1, y1, mode, ox, oy, hit, over = false) {
    const T = TILE;
    let tx = Math.floor(x0 / T), ty = Math.floor(y0 / T);
    const etx = Math.floor(x1 / T), ety = Math.floor(y1 / T);
    const dx = x1 - x0, dy = y1 - y0;
    const stepX = dx > 0 ? 1 : dx < 0 ? -1 : 0, stepY = dy > 0 ? 1 : dy < 0 ? -1 : 0;
    const tDeltaX = stepX ? Math.abs(T / dx) : Infinity, tDeltaY = stepY ? Math.abs(T / dy) : Infinity;
    let tMaxX = stepX > 0 ? ((tx + 1) * T - x0) / dx : stepX < 0 ? (tx * T - x0) / dx : Infinity;
    let tMaxY = stepY > 0 ? ((ty + 1) * T - y0) / dy : stepY < 0 ? (ty * T - y0) / dy : Infinity;
    let t = 0, nx = 0, ny = 0;
    const reach2 = COMBAT.lowCoverReach * COMBAT.lowCoverReach;
    for (let guard = 0; guard < 512; guard++) {
      if (guard > 0) {
        const code = this.code(tx, ty);
        if (mode === 0) {
          if (SIGHT[code]) return true;
        } else {
          const b = BULLET[code];
          if (b === 2 || (b === 1 && !over && !this._nearOrigin(tx, ty, ox, oy, reach2))) {
            if (hit) { hit.hit = true; hit.t = t; hit.x = x0 + dx * t; hit.y = y0 + dy * t; hit.tx = tx; hit.ty = ty; hit.nx = nx; hit.ny = ny; hit.block = b; }
            return true;
          }
        }
      }
      if (tx === etx && ty === ety) return false;
      if (tMaxX < tMaxY) { t = tMaxX; tMaxX += tDeltaX; tx += stepX; nx = -stepX; ny = 0; }
      else { t = tMaxY; tMaxY += tDeltaY; ty += stepY; nx = 0; ny = -stepY; }
      if (t > 1) return false;
    }
    return false;
  }

  _nearOrigin(tx, ty, ox, oy, reach2) {
    const cx = clamp(ox, tx * TILE, (tx + 1) * TILE), cy = clamp(oy, ty * TILE, (ty + 1) * TILE);
    const ddx = ox - cx, ddy = oy - cy;
    return ddx * ddx + ddy * ddy <= reach2;
  }

  /** Build merged sight-blocking edge segments and a coarse spatial index. */
  buildSegments() {
    const w = this.w, h = this.h, T = TILE;
    const bs = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? 1 : SIGHT[this.tiles[y * w + x]];
    const segs = [];
    // horizontal edges on line y (between rows y-1 and y)
    for (let y = 0; y <= h; y++) {
      let start = -1, kind = 0;
      for (let x = 0; x <= w; x++) {
        let k = 0;
        if (x < w) { const a = bs(x, y - 1), b = bs(x, y); if (a !== b) k = a ? 1 : 2; }
        if (k !== kind) {
          if (kind) segs.push(start * T, y * T, x * T, y * T);
          start = x; kind = k;
        }
      }
    }
    for (let x = 0; x <= w; x++) {
      let start = -1, kind = 0;
      for (let y = 0; y <= h; y++) {
        let k = 0;
        if (y < h) { const a = bs(x - 1, y), b = bs(x, y); if (a !== b) k = a ? 1 : 2; }
        if (k !== kind) {
          if (kind) segs.push(x * T, start * T, x * T, y * T);
          start = y; kind = k;
        }
      }
    }
    this.segs = new Float32Array(segs);
    this.segCount = segs.length / 4;
    // spatial buckets
    const C = 8 * T;
    this.bucketSize = C;
    this.bw = Math.ceil(this.pxW / C); this.bh = Math.ceil(this.pxH / C);
    const buckets = Array.from({ length: this.bw * this.bh }, () => []);
    for (let i = 0; i < this.segCount; i++) {
      const x0 = Math.min(this.segs[i * 4], this.segs[i * 4 + 2]), x1 = Math.max(this.segs[i * 4], this.segs[i * 4 + 2]);
      const y0 = Math.min(this.segs[i * 4 + 1], this.segs[i * 4 + 3]), y1 = Math.max(this.segs[i * 4 + 1], this.segs[i * 4 + 3]);
      const bx0 = clamp(Math.floor(x0 / C), 0, this.bw - 1), bx1 = clamp(Math.floor(x1 / C), 0, this.bw - 1);
      const by0 = clamp(Math.floor(y0 / C), 0, this.bh - 1), by1 = clamp(Math.floor(y1 / C), 0, this.bh - 1);
      for (let by = by0; by <= by1; by++) for (let bx = bx0; bx <= bx1; bx++) buckets[by * this.bw + bx].push(i);
    }
    this.buckets = buckets.map((b) => Int32Array.from(b));
    this._stamp = new Int32Array(this.segCount);
    this._gen = 0;
  }

  /** Fill `out` (Int32Array) with indices of segments within the square around (x,y). Returns count. */
  segsNear(x, y, r, out) {
    const C = this.bucketSize;
    const bx0 = clamp(Math.floor((x - r) / C), 0, this.bw - 1), bx1 = clamp(Math.floor((x + r) / C), 0, this.bw - 1);
    const by0 = clamp(Math.floor((y - r) / C), 0, this.bh - 1), by1 = clamp(Math.floor((y + r) / C), 0, this.bh - 1);
    const gen = ++this._gen;
    let n = 0;
    for (let by = by0; by <= by1; by++) for (let bx = bx0; bx <= bx1; bx++) {
      const b = this.buckets[by * this.bw + bx];
      for (let k = 0; k < b.length; k++) {
        const i = b[k];
        if (this._stamp[i] === gen) continue;
        this._stamp[i] = gen;
        if (n < out.length) out[n++] = i;
      }
    }
    return n;
  }

  /** Random walkable floor tile center inside rect [x,y,w,h] (tiles). Returns [x,y] world px or null. */
  randomFloor(rect, rng, indoorOnly = false, tries = 60) {
    const [rx, ry, rw, rh] = rect || [0, 0, this.w, this.h];
    for (let i = 0; i < tries; i++) {
      const tx = rx + Math.floor(rng() * rw), ty = ry + Math.floor(rng() * rh);
      if (!this.reachable(tx, ty)) continue;
      const ch = this.charAt(tx, ty);
      if (ch === 'B' || ch === 'P') continue;
      if (indoorOnly && !this.isIndoor(tx, ty)) continue;
      return [tx * TILE + TILE / 2, ty * TILE + TILE / 2];
    }
    return null;
  }

  /** Nearest walkable tile center to world point (search radius in tiles). */
  nearestFree(x, y, maxR = 4) {
    const tx = Math.floor(x / TILE), ty = Math.floor(y / TILE);
    for (let r = 0; r <= maxR; r++) {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        if (this.reachable(tx + dx, ty + dy)) return [(tx + dx) * TILE + TILE / 2, (ty + dy) * TILE + TILE / 2];
      }
    }
    return null;
  }
}
