// Maps on the hub screens (hub): the painted thumbnail with its numbered extracts, the exits by kind, the districts by danger, and what a new level opens.
import { esc, fmt } from '../core/util.js';
import { UI } from '../core/scale.js';
import { VAULTS } from '../data/vaults.js';
import { MAPS } from '../data/maps.js';
import { levelUpNote } from '../game/profile.js';

export const TILE_RGB = {
  '"': [24, 35, 31], ',': [29, 36, 34], '.': [31, 40, 38], ':': [33, 39, 34], P: [31, 40, 38], B: [31, 40, 38],
  _: [42, 53, 50], '=': [40, 49, 47], '+': [48, 60, 56],
  '#': [150, 168, 160], '%': [140, 146, 135], H: [77, 106, 120], w: [116, 146, 150], f: [70, 88, 82],
  '~': [10, 22, 27], T: [32, 52, 40], v: [62, 72, 68], c: [72, 70, 56], D: [190, 80, 64],
};
export const EX_COLOR = { always: '#8cc49a', chance: '#d8c07a', paid: '#e8e4d8', switch: '#9fb3ab', seals: '#82e3dd' };
const mapURLs = new Map();

/** Show new destinations before the usual broker stock notice, including multi-level jumps. */
export function levelNotice(before, after) {
  const maps = Object.values(MAPS).filter(m => m.minLevel > before && m.minLevel <= after);
  return [...maps.map(m => m.name + 'を解放'), levelUpNote(before, after)].filter(Boolean).join('。');
}

/** Survey map with numbered extracts, twice as fine where the page is drawn larger. Cache each destination separately. Discs, diamonds and dashes are a share
 *  of the picture (k), however wide the map is: the thumbnail is never larger for a larger map. */
// One, two or three strokes match the lock and the key. The open shackle is independent of colour.
export function vaultMark(c, v, x, y, r, open = false) {
  c.save(); c.translate(x, y); c.scale(r / 10, r / 10);
  c.fillStyle = '#0b151b'; c.fillRect(-9, -9, 18, 18);
  c.strokeStyle = v.color; c.fillStyle = v.color; c.lineWidth = 2;
  c.beginPath(); c.arc(open ? 0 : -.1, -3, 4.1, Math.PI, 2 * Math.PI);
  c.lineTo(4, 1); c.stroke();
  if (!open) c.fillRect(-5, -4, 2, 5);
  c.fillRect(-7, 0, 14, 8); c.fillStyle = '#172531';
  for (let i = 0; i < v.grade; i++) c.fillRect(-1 - 2 * (v.grade - 1) + 4 * i, 2, 2, 4);
  if (open) { c.fillStyle = '#0b151b'; c.fillRect(-6, -4, 5, 4); }
  c.restore();
}

export function minimapURL(m = MAPS.port) {
  const wide = m.rows?.[0]?.length || 0, fine = UI.z > 1 && wide < 150 ? 2 : 1, k = Math.max(1, wide / 100), key = m.id + fine;
  if (mapURLs.has(key)) return mapURLs.get(key);
  try {
    const rows = m.rows || [];
    const H = rows.length, W = H ? rows[0].length : 0;
    if (!W) return '';
    const S = (m.sectors ? 2 : 4) * fine;
    const c = document.createElement('canvas');
    c.width = W * S; c.height = H * S;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(W * S, H * S);
    const px = img.data;
    const floorIn = TILE_RGB._;
    for (let ty = 0; ty < H; ty++) {
      const row = rows[ty];
      for (let tx = 0; tx < W; tx++) {
        const ch = row[tx];
        const col = TILE_RGB[ch] || floorIn; // container chars sit on indoor floor
        for (let yy = 0; yy < S; yy++) {
          let o = ((ty * S + yy) * W * S + tx * S) * 4;
          for (let xx = 0; xx < S; xx++) { px[o] = col[0]; px[o + 1] = col[1]; px[o + 2] = col[2]; px[o + 3] = 255; o += 4; }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    ctx.scale(S / 4, S / 4);
    const T = 4, w4 = W * T, h4 = H * T;
    // danger zones (tier 3): dashed flare-red outline
    ctx.setLineDash([10 * k, 7 * k]);
    ctx.lineWidth = 3 * k;
    ctx.strokeStyle = 'rgba(255,77,58,.75)';
    for (const z of m.zones || []) {
      if ((z.tier || 1) < 3) continue;
      const [x, y, w, h] = z.rect;
      ctx.strokeRect(x * T + 2, y * T + 2, w * T - 4, h * T - 4);
    }
    ctx.setLineDash([]);
    // switches: small diamonds
    for (const s of m.switches || []) {
      const cx = s.x * T + T / 2, cy = s.y * T + T / 2;
      ctx.fillStyle = '#e8e4d8';
      ctx.beginPath(); ctx.moveTo(cx, cy - 9 * k); ctx.lineTo(cx + 9 * k, cy); ctx.lineTo(cx, cy + 9 * k); ctx.lineTo(cx - 9 * k, cy); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#0e1514';
      ctx.beginPath(); ctx.arc(cx, cy, 3 * k, 0, Math.PI * 2); ctx.fill();
    }
    // At this scale the four staff positions are red diamonds, the only disc is the bell.
    for (const p of m.sectors || []) {
      const x = (p.x + .5) * T, y = (p.y + .5) * T, r = 14 * k;
      ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.closePath();
      ctx.fillStyle = '#f77658'; ctx.fill();
      ctx.fillStyle = '#371616'; ctx.fillRect(x - r / 4, y - r / 4, r / 2, r / 2);
    }
    // extracts: numbered discs
    (m.extracts || []).forEach((e, i) => {
      const [x, y, w, h] = e.rect;
      let cx = (x + w / 2) * T, cy = (y + h / 2) * T;
      cx = Math.max(20 * k, Math.min(w4 - 20 * k, cx)); cy = Math.max(20 * k, Math.min(h4 - 20 * k, cy));
      ctx.fillStyle = 'rgba(8,13,12,.85)';
      ctx.beginPath(); ctx.arc(cx, cy, 19 * k, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 3.4 * k; ctx.strokeStyle = EX_COLOR[e.kind] || '#e8e4d8';
      ctx.beginPath(); ctx.arc(cx, cy, 17 * k, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#e8e4d8';
      ctx.font = '700 ' + 25 * k + 'px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(i + 1), cx, cy + 1);
    });
    for (const v of VAULTS[m.id] || []) vaultMark(ctx, v, (v.cx + .5) * T, (v.cy + .5) * T, 7 * k);
    mapURLs.set(key, c.toDataURL('image/png'));
    c.width = c.height = 1;
  } catch (e) { console.error('[screens] minimap', e); return ''; }
  return mapURLs.get(key);
}

/** The corner of the picture where a sign covers no exit: the lower right one, if it can be. */
export function freeCorner(m) {
  const H = m.rows.length, W = m.rows[0].length;
  const near = (x, y) => Math.min(0.3, ...(m.extracts || []).map(({ rect: [a, b, w, h] }) => Math.hypot((a + w / 2) / W - x, (b + h / 2) / H - y)));
  return [['br', 1, 1], ['tr', 1, 0], ['bl', 0, 1], ['tl', 0, 0]].map(([c, x, y]) => [near(x, y), c]).sort((a, b) => b[0] - a[0])[0][1];
}

// ------------------------------------------------------------------ the exits by kind and the districts by danger
/** The kinds of exits, the surest first. */
export const KINDS = [['always', '常時'], ['chance', '不定期'], ['paid', '有料'], ['switch', '要起動'], ['seals', '要撃破']];
/** What sets an exit apart from the others of its kind: how likely it is open, what it costs, which panel starts it and how long it then takes to come
 *  (.brief: the same in fewer letters, for the narrowest lists). */
function exitNote(m, e) {
  if (e.kind === 'chance') return '<b class="num">' + Math.round((e.p ?? 0.5) * 100) + '%</b>';
  if (e.kind === 'paid') return '<b class="num">' + fmt(e.cost || 0) + '</b> CR';
  const s = e.kind === 'switch' && (m.switches || []).find((q) => q.id === e.switchId);
  if (!s) return '';
  const sec = '<b class="num">' + e.delay + '</b>秒';
  return esc(s.name) + '<span class="opt">を起動後' + sec + '</span><span class="brief">で' + sec + '後</span>';
}
const listHTML = (cls, groups) => '<dl class="' + cls + '">' + groups.filter(([, , own]) => own.length)
  .map(([mark, word, own]) => '<div class="' + mark + '"><dt>' + word + '</dt><dd><ul>' + own.map((h) => '<li>' + h + '</li>').join('') + '</ul></dd></div>').join('') + '</dl>';
/** Where one gets out, by kind. The number is the one on the picture; it never parts from its name, and no name is cut in two. */
export const exitsHTML = (m) => listHTML('dp-ex', KINDS.map(([kind, word]) => ['k-' + kind, word, (m.extracts || []).flatMap((e, i) => {
  if (e.kind !== kind) return [];
  const note = exitNote(m, e);
  return '<span class="ex-name"><b class="ex-n num">' + (i + 1) + '</b>' + esc(e.name) + '</span>' + (note && '<span class="ex-k">' + note + '</span>');
})]));
/** The districts, the dangerous ones first. */
export const zonesHTML = (m) => listHTML('dp-zones', [[3, '危険'], [2, '警戒'], [1, '注意']].map(([tier, word]) => ['t' + tier, word, (m.zones || []).filter((z) => (z.tier || 1) === tier).map((z) => esc(z.name))]));
