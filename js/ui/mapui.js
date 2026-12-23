// Maps on the hub screens (hub): the painted thumbnail with its numbered extracts, and what a new level opens.
import { fmt } from '../core/util.js';
import { UI } from '../core/scale.js';
import { MAPS } from '../data/maps.js';
import { levelUpNote } from '../game/profile.js';

const TILE_RGB = {
  '"': [24, 35, 31], ',': [29, 36, 34], '.': [31, 40, 38], ':': [33, 39, 34], P: [31, 40, 38], B: [31, 40, 38],
  _: [42, 53, 50], '=': [40, 49, 47], '+': [48, 60, 56],
  '#': [150, 168, 160], '%': [140, 146, 135], H: [77, 106, 120], w: [116, 146, 150], f: [70, 88, 82],
  '~': [10, 22, 27], T: [32, 52, 40], v: [62, 72, 68], c: [72, 70, 56], D: [190, 80, 64],
};
const EX_COLOR = { always: '#8cc49a', chance: '#d8c07a', paid: '#e8e4d8', switch: '#9fb3ab' };
const mapURLs = new Map();

/** Show new destinations before the usual broker stock notice, including multi-level jumps. */
export function levelNotice(before, after) {
  const maps = Object.values(MAPS).filter(m => m.minLevel > before && m.minLevel <= after);
  return [...maps.map(m => m.name + 'を解放'), levelUpNote(before, after)].filter(Boolean).join('。');
}

/** Survey map with numbered extracts, twice as fine where the page is drawn larger. Cache each destination separately. */
export function minimapURL(m = MAPS.port) {
  const fine = UI.z > 1 ? 2 : 1, key = m.id + fine;
  if (mapURLs.has(key)) return mapURLs.get(key);
  try {
    const rows = m.rows || [];
    const H = rows.length, W = H ? rows[0].length : 0;
    if (!W) return '';
    const S = 4 * fine;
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
    ctx.scale(fine, fine);
    const T = 4, w4 = W * T, h4 = H * T;
    // danger zones (tier 3): dashed flare-red outline
    ctx.setLineDash([10, 7]);
    ctx.lineWidth = 3;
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
      ctx.beginPath(); ctx.moveTo(cx, cy - 9); ctx.lineTo(cx + 9, cy); ctx.lineTo(cx, cy + 9); ctx.lineTo(cx - 9, cy); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#0e1514';
      ctx.beginPath(); ctx.arc(cx, cy, 3, 0, Math.PI * 2); ctx.fill();
    }
    // extracts: numbered discs
    (m.extracts || []).forEach((e, i) => {
      const [x, y, w, h] = e.rect;
      let cx = (x + w / 2) * T, cy = (y + h / 2) * T;
      cx = Math.max(20, Math.min(w4 - 20, cx)); cy = Math.max(20, Math.min(h4 - 20, cy));
      ctx.fillStyle = 'rgba(8,13,12,.85)';
      ctx.beginPath(); ctx.arc(cx, cy, 17, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = EX_COLOR[e.kind] || '#e8e4d8';
      ctx.beginPath(); ctx.arc(cx, cy, 15, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#e8e4d8';
      ctx.font = '700 20px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(i + 1), cx, cy + 1);
    });
    mapURLs.set(key, c.toDataURL('image/png'));
    c.width = c.height = 1;
  } catch (e) { console.error('[screens] minimap', e); return ''; }
  return mapURLs.get(key);
}

/** When an extract is open: 「常時」, 「不定期 55%」 … */
export function exKindLabel(e) {
  switch (e.kind) {
    case 'always': return '常時';
    case 'chance': return '不定期 ' + Math.round((e.p ?? 0.5) * 100) + '%';
    case 'paid': return '有料 ' + fmt(e.cost || 0) + ' CR';
    case 'switch': return '要起動';   // the route line below the list names the panel
    default: return '';
  }
}
