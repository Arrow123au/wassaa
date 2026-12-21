// Hub building blocks for js/ui/screens.js (screens agent): the 出撃 / 取引 / 依頼 / 記録 / 設定 tab panes (隠れ家 lives
// in js/ui/hideoutui.js),
// the settings form (also used by the in-raid settings dialog), a procedural map thumbnail and the small
// SVG icon set. Every value from items/profile goes into HTML through esc().
import { App } from '../core/app.js';
import { G } from '../core/state.js';
import { esc, fmt, fmtTime } from '../core/util.js';
import { RAID, XP } from '../config.js';
import { def, itemValue, itemWeight, itemSize, itemBadge } from '../game/itemutil.js';
import { allItems, countItem } from '../game/inventory.js';
import {
  SLOTS, SLOT_NAMES, offersFor, buy, sell, sellPrice, netWorth, freeKitState, claimFreeKit, deployWarning, deployNotes,
  handover, handoverGrids, claimTask, taskDef, hasIssued, levelUpNote, hotDemand, isHotItem, quickResupply,
} from '../game/profile.js';
import { reserveForUpgrades } from '../game/hideout.js';
import * as TraderData from '../data/traders.js';
import * as TaskData from '../data/tasks.js';
import * as ItemData from '../data/items.js';
import { MAPS, mapById } from '../data/maps.js';

// icons.js is loaded dynamically so a missing or broken art module can never stop the game from booting.
let Icons = null;
const iconsReady = import('../render/icons.js').then((m) => { Icons = m; return true; }, (e) => { console.warn('[screens] icons.js unavailable', e); return false; });
/** Run fn once item icons are available (true) or known to be missing (false). */
export function whenIcons(fn) { iconsReady.then(fn); }
export const iconsLoaded = () => !!Icons;

// ------------------------------------------------------------------ small helpers
const BROKER = TraderData.BROKER || { name: 'ミナト', greeting: [], lines: {} };
const TASKS = TaskData.ALL_TASKS;
const FACTION_NAMES = { ...TaskData.FACTION_NAMES, boss: 'ボス' }; // lifetime totals combine both maps
const TYPE_NAMES = ItemData.TYPE_NAMES || {};
const CALIBER_NAMES = ItemData.CALIBER_NAMES || {};
const WCLASS_NAMES = { pistol: '拳銃', smg: '短機関銃', shotgun: '散弾銃', rifle: '小銃', dmr: '精密射手銃' };

const pick = (a) => (a && a.length ? a[Math.floor(Math.random() * a.length)] : '');
const goalText = (goal) => { try { return TaskData.goalText ? TaskData.goalText(goal) : ''; } catch (e) { return ''; } };

export function isTouch() { try { return matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } }
function isIOS() {
  try { return /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); } catch (e) { return false; }
}

/** Run fn and swallow errors (UI must never take the game down). */
export function safe(fn, fallback) { try { return fn(); } catch (e) { console.error('[screens]', e); return fallback; } }

// ------------------------------------------------------------------ SVG icons (original, 24×24 line art)
const ICON_PATHS = {
  deploy: '<circle cx="12" cy="12" r="7.2"/><path d="M12 2.5v4.2M12 17.3v4.2M2.5 12h4.2M17.3 12h4.2"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/>',
  stash: '<rect x="3.5" y="4.5" width="17" height="15" rx="1.6"/><path d="M3.5 12h17M12 4.5v15"/>',
  trade: '<path d="M4 8.5h15.5L16 5M20 15.5H4.5L8 19"/>',
  tasks: '<rect x="5" y="4.2" width="14" height="16.8" rx="2"/><path d="M9 4.2V2.8h6v1.4M8.6 12.6l2.4 2.4 4.4-4.8"/>',
  records: '<path d="M5.5 20v-6M10 20V8.5M14.5 20v-9M19 20V4.5M3 20.5h18"/>',
  settings: '<path d="M4 7h9.2M17.8 7H20M4 17h2.2M10.8 17H20"/><circle cx="15.5" cy="7" r="2.3"/><circle cx="8.5" cy="17" r="2.3"/>',
  cloud: '<path d="M7.2 18.5h10.3a4 4 0 0 0 .6-7.96A6 6 0 0 0 6.6 9.7a4.4 4.4 0 0 0 .6 8.8z"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8.2 10.5V8a3.8 3.8 0 0 1 7.6 0v2.5"/>',
  rotate: '<rect x="8" y="3.5" width="8" height="14" rx="1.6" transform="rotate(-90 12 12)"/><path d="M5.5 5.2A9 9 0 0 1 17 4.4M17 4.4l-2.6-.9M17 4.4l-.6 2.7"/>',
  speaker: '<path d="M4.5 9.2v5.6h3.6l4.9 4V5.2l-4.9 4z"/><path d="M16.2 8.8a4.6 4.6 0 0 1 0 6.4M18.8 6.3a8.2 8.2 0 0 1 0 11.4"/>',
  chevron: '<path d="M9.5 5.5l6.5 6.5-6.5 6.5"/>',
  back: '<path d="M14.5 5.5L8 12l6.5 6.5"/>',
  warn: '<path d="M12 3.8l9.2 16H2.8z"/><path d="M12 10v4.6M12 17.4v.4"/>',
  check: '<path d="M5 12.6l4.4 4.4L19 7.4"/>',
  clock: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.4V12l3.2 2"/>',
  fog: '<path d="M3 8.5h11M7 12.5h14M3 16.5h9.5M15.5 16.5H18"/>',
  exit: '<path d="M13.5 4.5h5v15h-5M10 8.2L6.2 12l3.8 3.8M6.4 12H16"/>',
  box: '<path d="M3.8 7.6L12 3.6l8.2 4v8.8L12 20.4l-8.2-4z"/><path d="M3.8 7.6L12 11.6l8.2-4M12 11.6v8.8"/>',
  minus: '<path d="M6 12h12"/>',
  plus: '<path d="M6 12h12M12 6v12"/>',
  x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  skull: '<path d="M6 15.5c-1.5-1.4-2.2-3.4-2.2-5.4a8.2 8.2 0 0 1 16.4 0c0 2-.7 4-2.2 5.4v3.4H6z"/><circle cx="9" cy="11.2" r="1.6"/><circle cx="15" cy="11.2" r="1.6"/><path d="M10.4 18.9v-2M13.6 18.9v-2"/>',
  star: '<path d="M12 3.8l2.5 5.3 5.7.7-4.2 3.9 1.1 5.7L12 16.6l-5.1 2.8L8 13.7 3.8 9.8l5.7-.7z"/>',
  flare: '<path d="M12 20.5V12"/><path d="M12 12c-2.2-1.6-2.4-4.2-1-6.2.5 1.3 1.4 1.8 2.1 1.6-.4-1.6.3-3.2 1.5-3.9-.3 2.1 1.9 3.3 1.9 5.7 0 1.6-1.6 2.8-4.5 2.8z"/>',
  // 隠れ家 (hideout): a shack above the waterline; its four modules
  hideout: '<path d="M3.5 11.2L12 4.5l8.5 6.7"/><path d="M6 9.6V17h12V9.6"/><path d="M10.4 17v-3.8h3.2V17"/><path d="M2.8 20.6c1.5-1 3.1-1 4.6 0s3.1 1 4.6 0 3.1-1 4.6 0 3.1 1 4.6 0"/>',
  bench: '<path d="M3 12.5h18M5 12.5V20M19 12.5V20M5 16.5h14"/><path d="M7.5 10.2l5.4-5.4M11.4 3.3l4.3 4.3"/>',
  net: '<path d="M3.5 6h17"/><path d="M5 6c.8 6.4 3.4 11 7 14 3.6-3 6.2-7.6 7-14"/><path d="M8.6 6l5.6 11.4M15.4 6L9.8 17.4M6 10.6h12M7.9 14.8h8.2"/>',
  med: '<path d="M12 20s-7.8-4.7-7.8-10.4A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.8 2.4C19.8 15.3 12 20 12 20z"/><path d="M5.5 12.6h3.2l1.6-2.6 2.2 4.6 1.6-2h4.4"/>',
  safe: '<rect x="3.8" y="4" width="16.4" height="14.6" rx="1.8"/><circle cx="12" cy="11.3" r="3.4"/><path d="M12 7.9v1.3M12 13.4v1.3M8.6 11.3h1.3M14.1 11.3h1.3M6.6 18.6v1.8M17.4 18.6v1.8"/>',
  coin: '<circle cx="12" cy="12" r="8.2"/><path d="M14.6 9.3a3.4 3.4 0 1 0 0 5.4"/>',
};

/** Inline SVG icon (stroke = currentColor). */
export function svg(name, cls = '') {
  return '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (ICON_PATHS[name] || '') + '</svg>';
}

/** Broker Minato: an original flat-cap silhouette in fog, one flare-red pin as the accent. */
export const MINATO_SVG = '<svg class="minato" viewBox="0 0 96 96" aria-hidden="true" focusable="false">' +
  '<rect x="1" y="1" width="94" height="94" rx="14" fill="#121b19" stroke="rgba(159,179,171,.32)" stroke-width="1.5"/>' +
  '<path d="M6 30h26M58 24h30M10 62h18M70 60h20" stroke="rgba(159,179,171,.18)" stroke-width="2.2" stroke-linecap="round"/>' +
  '<path d="M14 96c1.5-17 13.5-26.5 34-26.5S80.5 79 82 96z" fill="#2b3a36"/>' +
  '<path d="M33.5 70.5L48 86l14.5-15.5-3.4-6.4L48 74.6 36.9 64.1z" fill="#3b4d47"/>' +
  '<path d="M48 74.6v21.4" stroke="#1a2421" stroke-width="2"/>' +
  '<path d="M41 55.5h14v10.8L48 73l-7-6.7z" fill="#1d2926"/>' +
  '<ellipse cx="48" cy="46" rx="11.8" ry="13.6" fill="#2c3c37"/>' +
  '<path d="M36.2 47.5c3.6 2.6 7.6 3.8 11.8 3.8s8.2-1.2 11.8-3.8" stroke="#1d2926" stroke-width="2.4" fill="none"/>' +
  '<path d="M33 41.2c1.4-9.6 8.2-15 16.4-15 8.4 0 14 4.6 15.4 10.6l6.4 2.7c1.3.6 1 2.5-.5 2.5H34.2c-1.1 0-1.4-.4-1.2-.8z" fill="#9fb3ab"/>' +
  '<path d="M34.5 41.3h34.6" stroke="#0e1514" stroke-width="1.6"/>' +
  '<path d="M37 37.6c4-1.4 8.4-2 12.6-1.8" stroke="rgba(14,21,20,.35)" stroke-width="1.4" fill="none" stroke-linecap="round"/>' +
  '<circle cx="58.6" cy="35.8" r="2.3" fill="#ff4d3a"/>' +
  '</svg>';

/** Broker Minato portrait image (G1) layered over the vector emblem fallback. */
export const MINATO_AVATAR = '<div class="minato-wrap">' + MINATO_SVG +
  '<img class="minato-img" src="assets/minato.jpg" alt="" decoding="async" draggable="false"></div>';

// ------------------------------------------------------------------ item icons
/** <img> with the procedural icon for an item def (falls back to a text chip). */
export function itemImg(d, rotated = false, cls = '') {
  let url = null;
  try { if (Icons && typeof Icons.iconURL === 'function') url = Icons.iconURL(d, 48, 2, !!rotated); } catch (e) { url = null; }
  const c = 'it-img' + (cls ? ' ' + cls : '');
  if (typeof url === 'string' && url.startsWith('data:')) return '<img class="' + c + '" src="' + url + '" alt="" draggable="false" decoding="async">';
  return '<span class="' + c + ' it-ph">' + esc((d && (d.short || d.name)) || '?') + '</span>';
}

/** Replace innerHTML keeping the scroll position of the element and of children tagged data-sk. */
export function setHTML(el, html) {
  const keep = {};
  el.querySelectorAll('[data-sk]').forEach((s) => { keep[s.dataset.sk] = s.scrollTop; });
  const top = el.scrollTop;
  el.innerHTML = html;
  post(el);
  if (top) el.scrollTop = top;
  el.querySelectorAll('[data-sk]').forEach((s) => { const v = keep[s.dataset.sk]; if (v) s.scrollTop = v; });
}

/** Apply dynamic sizes after an innerHTML render (no inline style attributes in the markup). */
export function post(el) {
  el.querySelectorAll('[data-p]').forEach((b) => b.style.setProperty('--p', b.dataset.p));
  el.querySelectorAll('[data-cols]').forEach((g) => { g.style.setProperty('--cols', g.dataset.cols); g.style.setProperty('--rows', g.dataset.rows); });
  el.querySelectorAll('[data-gx]').forEach((n) => {
    const x = +n.dataset.gx + 1, y = +n.dataset.gy + 1;
    n.style.gridColumn = x + ' / span ' + n.dataset.gw;
    n.style.gridRow = y + ' / span ' + n.dataset.gh;
  });
}

// ------------------------------------------------------------------ map thumbnail (painted once from the ASCII map)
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

/** Survey map with numbered extracts. Cache each destination separately. */
export function minimapURL(m = MAPS.port) {
  if (mapURLs.has(m.id)) return mapURLs.get(m.id);
  try {
    const rows = m.rows || [];
    const H = rows.length, W = H ? rows[0].length : 0;
    if (!W) return '';
    const S = 4;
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
    const T = S;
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
      cx = Math.max(20, Math.min(c.width - 20, cx)); cy = Math.max(20, Math.min(c.height - 20, cy));
      ctx.fillStyle = 'rgba(8,13,12,.85)';
      ctx.beginPath(); ctx.arc(cx, cy, 17, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = EX_COLOR[e.kind] || '#e8e4d8';
      ctx.beginPath(); ctx.arc(cx, cy, 15, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#e8e4d8';
      ctx.font = '700 20px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(i + 1), cx, cy + 1);
    });
    mapURLs.set(m.id, c.toDataURL('image/png'));
    c.width = c.height = 1;
  } catch (e) { console.error('[screens] minimap', e); return ''; }
  return mapURLs.get(m.id);
}

function exKindLabel(e, map) {
  switch (e.kind) {
    case 'always': return '常時';
    case 'chance': return '不定期 ' + Math.round((e.p ?? 0.5) * 100) + '%';
    case 'paid': return '有料 ' + fmt(e.cost || 0) + ' CR';
    case 'switch': {
      const s = map.switches.find((w) => w.id === e.switchId);
      return ['要操作', s ? '（' + s.name + '）' : ''];
    }
    default: return '';
  }
}

// ------------------------------------------------------------------ 出撃 (deploy)
const SLOT_GHOST = { primary: 'ar_kestrel', secondary: 'pistol_hound', helmet: 'helm_combat', armor: 'vest_plate', rig: 'rig_chest', backpack: 'bp_day' };

function carriedGrids(lo) { return [lo.pockets, lo.pouch, lo.rig && lo.rig.g, lo.backpack && lo.backpack.g].filter(Boolean); }

function reserveAmmo(lo, cal) {
  let n = 0;
  for (const it of allItems(carriedGrids(lo))) { const d = def(it); if (d.type === 'ammo' && d.caliber === cal) n += it.n || 1; }
  return n;
}

function loadoutTotals(lo) {
  let v = 0, w = 0;
  for (const k of SLOTS) if (lo[k]) { v += itemValue(lo[k]); w += itemWeight(lo[k]); }
  for (const g of [lo.pockets, lo.pouch]) if (g) for (const e of g.items) { v += itemValue(e.it); w += itemWeight(e.it); }
  return { v, w };
}

function slotRow(lo, k) {
  const it = lo[k];
  const label = esc(SLOT_NAMES[k] || k);
  if (!it) {
    return '<div class="lo-row is-empty"><div class="lo-ic ghost">' + itemImg(def(SLOT_GHOST[k])) + '</div>' +
      '<div class="lo-tx"><span class="lo-slot">' + label + '</span><span class="lo-name">なし</span></div></div>';
  }
  const d = def(it);
  let meta = '';
  if (d.type === 'weapon') {
    const ld = it.ld || { n: 0 };
    meta = '<span class="num">' + (ld.n || 0) + '/' + (d.mag || 0) + '</span> · ' + esc(CALIBER_NAMES[d.caliber] || d.caliber || '') +
      ' 予備 <span class="num">' + fmt(reserveAmmo(lo, d.caliber)) + '</span>';
  } else if (d.type === 'armor' || d.type === 'helmet') {
    meta = 'クラス' + (d.tier || 1) + ' · 耐久 <span class="num">' + Math.ceil(it.d ?? d.dur ?? 0) + '/' + (d.dur || 0) + '</span>';
  } else if (it.g) {
    meta = '<span class="num">' + it.g.w + '×' + it.g.h + '</span> · ' + (it.g.items.length ? it.g.items.length + '点入り' : '空');
  }
  return '<div class="lo-row r' + (d.rarity || 1) + '"><div class="lo-ic">' + itemImg(d) + '</div>' +
    '<div class="lo-tx"><span class="lo-slot">' + label + '</span><span class="lo-name">' + esc(d.name) + '</span>' +
    (meta ? '<span class="lo-meta">' + meta + '</span>' : '') + '</div></div>';
}

/** Small read-only grid view (pockets / pouch). */
export function miniGrid(grid, cls = '') {
  if (!grid) return '';
  let h = '<div class="mg' + (cls ? ' ' + cls : '') + '" data-cols="' + grid.w + '" data-rows="' + grid.h + '">';
  for (const e of grid.items) {
    const d = def(e.it);
    const [w, hh] = itemSize(e.it);
    const badge = itemBadge(e.it);
    h += '<span class="mg-it r' + (d.rarity || 1) + '" data-gx="' + e.x + '" data-gy="' + e.y + '" data-gw="' + w + '" data-gh="' + hh + '" title="' + esc(d.name) + '">' +
      itemImg(d, !!e.it.r) + (badge ? '<b class="mg-b num">' + esc(badge) + '</b>' : '') + '</span>';
  }
  return h + '</div>';
}

// 「はじめての出撃」 tips: offered during the first few raids; open by default only before the first raid.
// The player's own open/closed choice is remembered (localStorage, best effort).
const TIPS_KEY = 'fogline.dpTips';
const TIPS_RAIDS = 5;
let tipsPref = loadTipsPref();          // null = automatic
function loadTipsPref() { try { const v = localStorage.getItem(TIPS_KEY); return v === 'open' ? true : v === 'closed' ? false : null; } catch (e) { return null; } }
function saveTipsPref(open) { tipsPref = open; try { localStorage.setItem(TIPS_KEY, open ? 'open' : 'closed'); } catch (e) { /* storage blocked */ } }

function tipsHTML(open) {
  const ctl = isTouch()
    ? ['左で移動、右スティックを大きく倒すと射撃。', '左を軽く倒すと忍び足。']
    : ['WASDで移動、クリックで射撃。', 'Shiftで走り、Cで忍び足。'];
  const tips = [
    ['見えるのは霧の手前だけ。', '視界の外の敵は、足音と銃声で探れ。'],
    ['脱出地点に7秒とどまれば帰還。', '10分を過ぎると白潮が来る。'],
    ['倒れたら装備はすべて失う。', 'セーフポーチの中身だけは残る。'],
    ctl,
  ];
  return '<details class="panel dp-tips"' + (open ? ' open' : '') + '>' +
    '<summary class="dp-tips-h" data-act="tips"><h3>はじめての出撃</h3><span class="tag red">新人向け</span>' +
    '<span class="dp-tips-tg"><span class="t-closed">コツを見る</span><span class="t-open">たたむ</span>' + svg('chevron') + '</span></summary><ol>' +
    tips.map(([a, b]) => '<li><span><b>' + esc(a) + '</b>' + esc(b) + '</span></li>').join('') + '</ol></details>';
}

function mapCardHTML(p, m) {
  const url = minimapURL(m);
  const choices = Object.values(MAPS).map((dest) => {
    const locked = p.level < (dest.minLevel ?? 1);
    const selected = dest === m;
    return '<button type="button" class="dp-choice" data-act="map" data-map="' + esc(dest.id) +
      '" aria-pressed="' + selected + '"' + (locked ? ' disabled' : '') + '>' +
      (locked ? svg('lock') : selected ? svg('check') : '') +
      '<span>' + esc(dest.name) + (locked ? '<small>Lv ' + dest.minLevel + ' で解放</small>' : '') + '</span></button>';
  }).join('');
  const exs = (m.extracts || []).map((e, i) => {
    const k = exKindLabel(e, m);
    const [k1, k2] = Array.isArray(k) ? k : [k, ''];
    return '<li class="ex k-' + esc(e.kind) + '" title="' + esc(e.name + ' ' + k1 + k2) + '"><b class="ex-n num">' + (i + 1) + '</b>' +
      '<span class="ex-name">' + esc(e.name) + '</span><span class="ex-k">' + esc(k1) + (k2 ? '<span class="ex-kx">' + esc(k2) + '</span>' : '') + '</span></li>';
  }).join('');
  const zones = (m.zones || []).map((z) => '<span class="zn t' + (z.tier || 1) + '"><i class="zn-p" aria-hidden="true"><b></b><b></b><b></b></i>' + esc(z.name) +
    ((z.tier || 1) >= 3 ? '<em>危険</em>' : '') + '</span>').join('');
  const route = m.extracts.find((e) => e.kind === 'switch');
  const sw = m.switches.find((s) => s.id === route?.switchId);
  return '<section class="panel dp-map" aria-label="出撃先">' +
    '<div class="dp-choices" role="group" aria-label="マップ選択">' + choices + '</div>' +
    '<div class="dp-map-body">' + (url ? '<div class="dp-mapimg"><img src="' + url + '" alt="' + esc(m.name || '') + 'の地図" draggable="false"></div>' : '') +
    '<div class="dp-ex-wrap"><div class="dp-sub">脱出地点</div><ol class="dp-ex">' + exs + '</ol></div></div>' +
    (sw ? '<div class="dp-route">' + svg('clock') + esc(sw.name) + 'を起動して' + route.delay + '秒後に' + esc(route.name) + 'が到着</div>' : '') +
    '<div class="dp-zwrap"><div class="dp-sub">区域と危険度</div><div class="dp-zones">' + zones + '</div></div>' +
    '<div class="dp-chips"><span class="dp-chip">' + svg('clock') + '<b class="num">' + fmtTime(RAID.timeLimit) + '</b></span><span class="dp-chip">' + svg('fog') + '霧はランダム</span></div>' +
    '</section>';
}

let deploying = false;

const Deploy = {
  render(el) {
    const p = G.profile;
    if (!p) return;
    const lo = p.loadout;
    const warn = safe(() => deployWarning(p), '') || '';
    const notes = warn ? [] : safe(() => deployNotes(p), []) || [];
    const tot = loadoutTotals(lo);
    const kitSt = safe(() => freeKitState(p), 'armed');
    const kit = kitSt === 'ok';
    const map = mapById(p.flags.map, p.level);
    const raids = (p.stats && p.stats.raids) || 0;
    const tips = raids < TIPS_RAIDS ? tipsHTML(tipsPref ?? raids === 0) : '';
    const card = mapCardHTML(p, map);
    const rplan = safe(() => quickResupply(p, true), { ok: false, needed: false, cost: 0 }) || { ok: false, needed: false, cost: 0 };
    const rbtn = '<button class="btn small' + (rplan.ok ? '' : ' ghost') + ' dp-resup" type="button" data-act="resupply"' +
      (rplan.ok ? '' : ' disabled') + ' title="倉庫から優先して弾薬と医薬品を補充し、足りない分は購入する">補充' +
      (rplan.ok && rplan.cost > 0 ? '<span class="num">−' + fmt(rplan.cost) + '</span>' : '') + '</button>';
    const html = '<div class="dp">' +
      '<div class="dp-scroll scroll" data-sk="dp">' +
        '<div class="dp-left scroll" data-sk="dp-l">' +
          '<section class="panel dp-lo"><header class="card-h"><h3>持ち込む装備</h3><div class="dp-lo-acts">' + rbtn + '<button class="btn small ghost" type="button" data-act="gostash">装備を変更' + svg('chevron') + '</button></div></header>' +
          '<div class="lo-list">' + SLOTS.map((k) => slotRow(lo, k)).join('') + '</div>' +
          '<div class="lo-grids"><div class="lo-g"><span class="lo-slot">ポケット</span>' + miniGrid(lo.pockets) + '</div>' +
          '<div class="lo-g"><span class="lo-slot">セーフポーチ<em>倒れても残る</em></span>' + miniGrid(lo.pouch, 'pouch') + '</div></div>' +
          '<footer class="lo-sum"><span>持ち込み総額 <b class="num">' + fmt(tot.v) + '</b> CR</span><span>重量 <b class="num">' + tot.w.toFixed(1) + '</b> kg</span></footer>' +
          '</section></div>' +
        '<div class="dp-right scroll" data-sk="dp-r">' + (raids === 0 && p.level === 1 ? tips + card : card + tips) + '</div>' +
      '</div>' +
      '<div class="dp-cta">' +
        (kit ? '<div class="dp-kit">' + svg('box') + '<div class="dp-kit-tx"><b>支給品を受け取れます</b><span>拳銃・9mm弾・包帯。武器も買う金もないときだけ。</span></div>' +
          '<button class="btn" type="button" data-act="freekit">受け取る</button></div>'
          : kitSt === 'cooldown' ? '<div class="dp-kit off">' + svg('box') + '<div class="dp-kit-tx"><b>支給品は受け取り済み</b><span>次の出撃のあと、また受け取れる。</span></div></div>' : '') +
        '<div class="dp-go-row"><div class="dp-state ' + (warn || notes.length ? 'warn' : 'ok') + (notes.length ? ' soft' : '') + '">' + svg(warn || notes.length ? 'warn' : 'check') +
          '<span>' + (warn ? esc(warn) : notes.length ? esc(notes.join('・')) : '準備よし') + '</span></div>' +
        '<button class="btn primary dp-go" type="button" data-act="deploy"' + (deploying ? ' disabled' : '') + '><span class="dp-go-jp">出撃する</span><span class="dp-map-name">' + esc(map.name) + '</span>' + svg('chevron') + '</button></div>' +
      '</div>' +
    '</div>';
    setHTML(el, html);
  },
  click(act, btn, ctx, e) {
    const p = G.profile;
    if (act === 'gostash') { ctx.goTab('stash'); return; }
    if (act === 'resupply') {
      const r = safe(() => quickResupply(p, false), { ok: false, msg: '' });
      if (r.ok) { App.sfx(r.cost > 0 ? 'ui_buy' : 'pickup'); App.save(); App.toast(r.msg, 'good'); }
      else { App.sfx('ui_error'); if (r.msg) App.toast(r.msg, 'warn'); }
      ctx.header(); ctx.rerender();
      return;
    }
    if (act === 'map') {
      const id = btn.dataset.map;
      if (deploying || id === p.flags.map || mapById(id, p.level).id !== id) return;
      p.flags.map = id;
      App.sfx('ui_click');
      App.save();
      ctx.rerender();
      document.querySelector('.dp-choice[aria-pressed="true"]')?.focus({ preventScroll: true });
      return;
    }
    if (act === 'tips') {
      const d = btn.closest('details');
      if (!d) return;
      if (e) e.preventDefault();          // toggle here so the choice can be remembered
      d.open = !d.open;
      saveTipsPref(d.open);
      App.sfx('ui_click');
      return;
    }
    if (act === 'freekit') {
      const r = safe(() => claimFreeKit(p), { ok: false, msg: '' });
      if (r.ok) { App.sfx('ui_buy'); App.save(); App.toast(r.msg, 'good'); } else { App.sfx('ui_error'); if (r.msg) App.toast(r.msg, 'warn'); }
      ctx.header(); ctx.rerender();
      return;
    }
    if (act === 'deploy') {
      if (deploying) return;
      deploying = true;
      btn.disabled = true;
      App.sfx('ui_click');
      Promise.resolve().then(() => App.startRaid()).catch(() => false).then((ok) => {
        deploying = false;
        if (!ok && btn.isConnected) btn.disabled = false;
      });
    }
  },
};

// ------------------------------------------------------------------ 取引 (trade)
const BUY_CATS = [['all', 'すべて'], ['weapon', '武器'], ['ammo', '弾薬'], ['armor', '防具'], ['gear', 'バッグ・リグ'], ['med', '医薬品']];
const SELL_CATS = [['all', 'すべて'], ['valuable', '貴重品'], ['junk', 'ガラクタ'], ['gear', '装備'], ['supply', '弾薬・医薬品']];
const buyCat = (d) => d.type === 'weapon' ? 'weapon' : d.type === 'ammo' ? 'ammo' : (d.type === 'armor' || d.type === 'helmet') ? 'armor'
  : (d.type === 'rig' || d.type === 'backpack') ? 'gear' : d.type === 'med' ? 'med' : 'other';
const sellCat = (d) => (d.type === 'valuable' || d.type === 'key') ? 'valuable' : d.type === 'junk' ? 'junk'
  : (d.type === 'ammo' || d.type === 'med') ? 'supply' : 'gear';
const isJunk = (d) => d.type === 'junk' && (d.rarity || 1) <= 1;

const trade = { mode: 'buy', cat: 'all', scat: 'all', qty: Object.create(null), line: '', lineKind: '' };

function say(kind) {
  const L = BROKER.lines || {};
  const s = kind === 'greet' ? pick(BROKER.greeting) : pick(L[kind]);
  if (s) { trade.line = s; trade.lineKind = kind; }
}

function itemMeta(d) {
  switch (d.type) {
    case 'weapon': return (WCLASS_NAMES[d.wclass] || TYPE_NAMES.weapon || '武器') + ' · ' + (CALIBER_NAMES[d.caliber] || d.caliber || '');
    case 'ammo': return (CALIBER_NAMES[d.caliber] || d.caliber || '') + ' · 威力 ' + (d.dmg || 0) + (d.pellets > 1 ? '×' + d.pellets : '') + ' · 貫通 ' + (d.pen || 0);
    case 'armor': case 'helmet': return (TYPE_NAMES[d.type] || '') + ' · クラス' + (d.tier || 1) + ' · 耐久 ' + (d.dur || 0);
    case 'rig': case 'backpack': return (TYPE_NAMES[d.type] || '') + ' · ' + (d.grid ? d.grid[0] + '×' + d.grid[1] + 'マス' : '');
    case 'med': {
      const u = d.use || {};
      const parts = [];
      if (u.heal) parts.push('回復 ' + u.heal);
      if (u.stopBleed) parts.push('止血');
      if (u.stamina) parts.push('スタミナ');
      return parts.join(' · ') + ((d.uses || 1) > 1 ? ' · ' + d.uses + '回' : '');
    }
    default: return TYPE_NAMES[d.type] || '';
  }
}

function activeHandoverFor(p, id) {
  for (const t of TASKS) {
    const s = p.tasks && p.tasks[t.id];
    if (s && s.state === 'active' && t.goal && t.goal.type === 'handover' && t.goal.item === id) return t;
  }
  return null;
}

function offerRow(o, i, p) {
  const d = o.def || def(o.id);
  const q = Math.max(1, trade.qty[i] || 1);
  const maxQ = Math.max(1, Math.min(20, Math.floor(p.credits / Math.max(1, o.price))));
  const total = o.price * q;
  const poor = total > p.credits;
  let ctl;
  if (o.locked) ctl = '<span class="of-lock">' + svg('lock') + 'Lv ' + (o.minLevel || 1) + ' で解放</span>';
  else {
    ctl = '<div class="qty" role="group" aria-label="数量"><button class="qb" type="button" data-act="qm" data-i="' + i + '" aria-label="減らす"' + (q <= 1 ? ' disabled' : '') + '>' + svg('minus') + '</button>' +
      '<b class="num">' + q + '</b><button class="qb" type="button" data-act="qp" data-i="' + i + '" aria-label="増やす"' + (q >= maxQ ? ' disabled' : '') + '>' + svg('plus') + '</button></div>' +
      '<button class="btn small of-buy' + (poor ? '' : ' primary') + '" type="button" data-act="buy" data-i="' + i + '"' + (poor ? ' aria-disabled="true"' : '') + '>買う</button>';
  }
  return '<div class="of r' + (d.rarity || 1) + (o.locked ? ' locked' : '') + (poor && !o.locked ? ' poor' : '') + '">' +
    '<div class="of-ic">' + itemImg(d) + '</div>' +
    '<div class="of-tx"><span class="of-name">' + esc(d.name) + (o.n > 1 ? ' <span class="of-n num">×' + o.n + '</span>' : '') + '</span><span class="of-meta">' + esc(itemMeta(d)) + '</span></div>' +
    '<div class="of-pr"><b class="num">' + fmt(q > 1 ? total : o.price) + '</b><small>CR</small>' + (q > 1 ? '<span class="of-each num">' + fmt(o.price) + ' ×' + q + '</span>' : '') + '</div>' +
    '<div class="of-ct">' + ctl + '</div></div>';
}

function sellRow(e, p) {
  const it = e.it, d = def(it);
  const hot = !it.issued && isHotItem(p, d.id);
  const price = sellPrice(it, p);
  const n = d.stack ? (it.n || 1) : 1;
  const task = activeHandoverFor(p, d.id);
  const tags = [];
  if (hot) tags.push('<span class="tag red">特需 +35%</span>');
  if (it.issued) tags.push('<span class="tag">支給品</span><span class="of-note">ミナトは支給品を買い取らない</span>');
  else if (hasIssued(it)) tags.push('<span class="tag">支給品入り</span>');
  if (it.g && it.g.items.length) tags.push('<span class="tag">中身あり</span>');
  if (task) tags.push('<span class="tag good">依頼の品</span>');
  if (isJunk(d)) tags.push('<span class="tag">ガラクタ</span>');
  return '<div class="of r' + (d.rarity || 1) + (hot ? ' is-hot' : '') + '">' +
    '<div class="of-ic">' + itemImg(d, false) + '</div>' +
    '<div class="of-tx"><span class="of-name">' + esc(d.name) + (n > 1 ? ' <span class="of-n num">×' + n + '</span>' : '') + '</span><span class="of-meta">' + esc(TYPE_NAMES[d.type] || '') + tags.join('') + '</span></div>' +
    '<div class="of-pr"><b class="num">' + fmt(price) + '</b><small>CR</small></div>' +
    '<div class="of-ct"><button class="btn small of-sell" type="button" data-act="sell" data-u="' + esc(it.u) + '">売る</button></div></div>';
}

function junkEntries(p) { return p.stash.items.filter((e) => isJunk(def(e.it))); }

/**
 * What one tap on ガラクタをまとめて売る sells: the common junk minus what the next 隠れ家 module levels need
 * (reserveForUpgrades). When only that reserve is left, the tap offers it and asks first (ask).
 * @returns {{ list: object[], kept: [string, number][], ask: boolean }}
 */
function junkPlan(p) {
  const junk = junkEntries(p);
  const r = safe(() => reserveForUpgrades(p, junk), null) || { sell: junk, keep: [], kept: [] };
  const ask = !r.sell.length && r.keep.length > 0;
  return { list: ask ? r.keep : r.sell, kept: r.kept, ask };
}
const keptText = (kept) => kept.map(([id, n]) => def(id).name + ' ×' + n).join('・');

const Trade = {
  render(el) {
    const p = G.profile;
    if (!p) return;
    if (!trade.line) say('greet');
    const buyMode = trade.mode === 'buy';
    let bar = '', list = '';
    if (buyMode) {
      const offers = safe(() => offersFor(p), []);
      bar = '<div class="tr-cats" role="group" aria-label="分類">' + BUY_CATS.map(([k, l]) => '<button class="chip-btn' + (trade.cat === k ? ' on' : '') + '" type="button" data-act="cat" data-v="' + k + '">' + l + '</button>').join('') + '</div>';
      const rows = [];
      offers.forEach((o, i) => { if (trade.cat === 'all' || buyCat(o.def || def(o.id)) === trade.cat) rows.push(offerRow(o, i, p)); });
      list = rows.join('') || '<p class="empty">この分類の品はない。</p>';
    } else {
      const items = p.stash.items.slice().filter((e) => trade.scat === 'all' || sellCat(def(e.it)) === trade.scat);
      items.sort((a, b) => (isHotItem(p, b.it.id) - isHotItem(p, a.it.id)) || (sellPrice(b.it, p) - sellPrice(a.it, p)));
      const junk = junkPlan(p).list;   // what one tap sells (keeps the 隠れ家's next-level materials while there is more)
      let jv = 0;
      for (const e of junk) jv += sellPrice(e.it, p);
      bar = '<div class="tr-cats" role="group" aria-label="分類">' + SELL_CATS.map(([k, l]) => '<button class="chip-btn' + (trade.scat === k ? ' on' : '') + '" type="button" data-act="scat" data-v="' + k + '">' + l + '</button>').join('') + '</div>' +
        '<button class="btn small tr-junk" type="button" data-act="selljunk"' + (junk.length ? '' : ' disabled') + '>ガラクタをまとめて売る' + (junk.length ? '<span class="num">+' + fmt(jv) + ' CR</span>' : '') + '</button>';
      list = items.map((e) => sellRow(e, p)).join('') || '<p class="empty">' + (p.stash.items.length ? 'この分類の品は倉庫にない。' : '倉庫は空っぽだ。霧の中で何か拾ってこい。') + '</p>';
    }
    const hotIds = safe(() => hotDemand(p), []) || [];
    const hotBox = hotIds.length ? '<div class="tr-hot"><span class="tr-hot-h">' + svg('flare') + '今回の特需 <b>+35%</b></span>' +
      '<div class="tr-hot-list">' + hotIds.map((id) => {
        const hd = def(id);
        const have = countItem([p.stash], id) > 0;
        return '<span class="tr-hot-it' + (have ? ' have' : '') + '">' + esc(hd.name) + (have ? '<i>所持</i>' : '') + '</span>';
      }).join('') + '</div></div>' : '';
    const html = '<div class="tr">' +
      '<aside class="tr-broker panel"><div class="tr-emb">' + MINATO_AVATAR + '</div><div class="tr-who"><span class="tr-role">' + esc(BROKER.title || 'ブローカー') + '</span>' +
      '<span class="tr-name">' + esc(BROKER.name || 'ミナト') + '</span></div><p class="tr-line' + (trade.lineKind === 'poor' || trade.lineKind === 'locked' ? ' sour' : '') + '">' + esc(trade.line) + '</p>' +
      hotBox +
      '<div class="tr-cr"><span>所持</span><b class="num">' + fmt(p.credits) + '</b><small>CR</small></div></aside>' +
      '<div class="tr-main"><div class="tr-top"><div class="seg" role="tablist" aria-label="取引">' +
      '<button class="seg-b' + (buyMode ? ' on' : '') + '" type="button" role="tab" aria-selected="' + buyMode + '" data-act="mode" data-v="buy">買う</button>' +
      '<button class="seg-b' + (!buyMode ? ' on' : '') + '" type="button" role="tab" aria-selected="' + !buyMode + '" data-act="mode" data-v="sell">売る</button></div>' + bar + '</div>' +
      '<div class="tr-list scroll" data-sk="tr-' + trade.mode + '-' + (buyMode ? trade.cat : trade.scat) + '">' + list + '</div></div>' +
      '</div>';
    setHTML(el, html);
  },
  click(act, btn, ctx) {
    const p = G.profile;
    if (!p) return;
    const i = Number(btn.dataset.i);
    switch (act) {
      case 'mode':
        if (trade.mode !== btn.dataset.v) { trade.mode = btn.dataset.v === 'sell' ? 'sell' : 'buy'; App.sfx('ui_click'); ctx.rerender(); }
        return;
      case 'cat': trade.cat = btn.dataset.v; App.sfx('ui_click'); ctx.rerender(); return;
      case 'scat': trade.scat = btn.dataset.v; App.sfx('ui_click'); ctx.rerender(); return;
      case 'qm': trade.qty[i] = Math.max(1, (trade.qty[i] || 1) - 1); App.sfx('ui_click'); ctx.rerender(); return;
      case 'qp': trade.qty[i] = Math.min(20, (trade.qty[i] || 1) + 1); App.sfx('ui_click'); ctx.rerender(); return;
      case 'buy': {
        const offers = safe(() => offersFor(p), []);
        const o = offers[i];
        if (!o) return;
        const packs = Math.max(1, trade.qty[i] || 1);
        const before = p.credits;
        const r = safe(() => buy(p, o, packs), { ok: false, msg: '' });
        if (r.ok) {
          App.sfx('ui_buy');
          App.save();
          App.toast((r.msg || '購入した') + (packs > 1 ? ' ×' + packs : '') + '（−' + fmt(before - p.credits) + ' CR）', 'good');
          trade.qty[i] = 1;
          say('buy');
        } else {
          App.sfx('ui_error');
          if (r.msg) App.toast(r.msg, 'warn');
          say(o.locked ? 'locked' : p.credits < o.price * packs ? 'poor' : '');
        }
        ctx.header(); ctx.rerender();
        return;
      }
      case 'sell': sellOne(p, btn.dataset.u, ctx); return;
      case 'selljunk': sellJunk(p, ctx);
    }
  },
};

/**
 * ガラクタをまとめて売る: sells the common junk in one tap but keeps what the next 隠れ家 module levels need (the toast
 * says what stayed). Only when nothing but that reserve is left does a tap offer it, and then it asks first.
 */
async function sellJunk(p, ctx) {
  let plan = junkPlan(p);
  if (!plan.list.length) return;
  if (plan.ask) {
    let v = 0;
    for (const e of plan.list) v += sellPrice(e.it, p);
    App.sfx('ui_click');
    const ok = await App.confirm('ガラクタ ' + plan.list.length + '点を ' + fmt(v) + ' CR で売りますか？\n' + keptText(plan.kept) + ' は隠れ家の強化に使えます。', '売る', 'やめる');
    if (!ok || G.profile !== p) return;
    plan = { list: junkEntries(p), kept: [], ask: true };   // the stash may have changed while the dialog was open
  }
  let total = 0, count = 0;
  for (const e of plan.list) { const r = safe(() => sell(p, e.it, p.stash), { ok: false }); if (r.ok) { total += r.price || 0; count++; } }
  if (count) {
    App.sfx('ui_sell');
    App.save();
    App.toast('ガラクタ ' + count + '点を ' + fmt(total) + ' CR で売却' + (plan.kept.length ? '。' + keptText(plan.kept) + ' は隠れ家用に残した' : ''), 'good');
    say('sell');
  }
  ctx.header(); ctx.rerender();
}

async function sellOne(p, u, ctx) {
  const e = p.stash.items.find((x) => x.it.u === u);
  if (!e) return;
  const it = e.it, d = def(it);
  const price = sellPrice(it, p);
  const n = d.stack ? (it.n || 1) : 1;
  const task = activeHandoverFor(p, d.id);
  const full = it.g && it.g.items.length > 0;
  if (price >= 5000 || (d.rarity || 1) >= 4 || full || task || hasIssued(it)) {
    App.sfx('ui_click');
    let msg = it.issued ? 'ミナトは支給品を買い取らない。\n' + d.name + ' を 0 CR で手放しますか？'
      : d.name + (n > 1 ? ' ×' + n : '') + ' を ' + fmt(price) + ' CR で売りますか？';
    if (!it.issued && hasIssued(it)) msg += '\n中の支給品は買い取られません。';
    if (full) msg += '\n中に入っている物もまとめて売却されます。';
    if (task) msg += '\n依頼「' + task.name + '」で納品できる品です。';
    const ok = await App.confirm(msg, '売る', 'やめる');
    if (!ok) return;
  }
  if (G.profile !== p || !p.stash.items.includes(e)) return; // the save changed while the dialog was open
  const r = safe(() => sell(p, it, p.stash), { ok: false });
  if (r.ok) { App.sfx('ui_sell'); App.save(); App.toast(r.msg, 'good'); say(r.hot ? 'hot' : 'sell'); } else App.sfx('ui_error');
  ctx.header(); ctx.rerender();
}

// ------------------------------------------------------------------ 依頼 (tasks)
const TASK_STATE = { active: ['進行中', ''], done: ['達成', 'good'], claimed: ['完了', ''], locked: ['ロック中', ''] };

function lockText(p, t) {
  const parts = [];
  for (const r of t.requires || []) {
    const s = p.tasks[r];
    if (!s || s.state !== 'claimed') { const rt = safe(() => taskDef(r)); parts.push('「' + ((rt && rt.name) || r) + '」を完了'); }
  }
  if ((t.minLevel || 1) > (p.level || 1)) parts.push('Lv ' + t.minLevel + ' 以上');
  return parts.join('・') || 'まもなく解放';
}

function taskCard(p, t) {
  const s = (p.tasks && p.tasks[t.id]) || { state: 'locked', progress: 0 };
  const n = (t.goal && t.goal.n) || 1;
  const prog = Math.min(n, s.progress || 0);
  const frac = s.state === 'done' || s.state === 'claimed' ? 1 : prog / n;
  const [label, tcls] = TASK_STATE[s.state] || TASK_STATE.locked;
  const rw = t.reward || {};
  const items = (rw.items || []).map(([id, k]) => { const d = def(id); return '<span class="tk-ri r' + (d.rarity || 1) + '" title="' + esc(d.name) + '">' + itemImg(d) + '<b class="num">×' + k + '</b></span>'; }).join('');
  let act = '';
  if (s.state === 'done') act = '<button class="btn primary" type="button" data-act="claim" data-id="' + esc(t.id) + '">報酬を受け取る</button>';
  else if (s.state === 'active' && t.goal && t.goal.type === 'handover') {
    const have = countItem(handoverGrids(p), t.goal.item);
    act = '<button class="btn" type="button" data-act="hand" data-id="' + esc(t.id) + '"' + (have ? '' : ' disabled') + '>納品する<span class="tk-have">持ち物に ' + have + '</span></button>';
  } else if (s.state === 'locked') act = '<div class="tk-lock">' + svg('lock') + '<span>' + esc(lockText(p, t)) + '</span></div>';
  return '<article class="panel tk st-' + esc(s.state) + '">' +
    '<header class="tk-h"><h3 class="tk-name">' + esc(t.name) + '</h3><span class="tag ' + tcls + '">' + label + '</span></header>' +
    (s.state === 'locked' ? '' : '<p class="tk-desc">' + esc(t.desc || '') + '</p>') +
    '<div class="tk-goal"><span>' + (t.goal.type === 'handover' ? '' : '<small>' + esc(mapById(t.goal.map).name) + '</small>') + esc(goalText(t.goal)) + '</span>' + (n > 1 || t.goal.type === 'handover' ? '<b class="num">' + prog + '/' + n + '</b>' : '') + '</div>' +
    '<div class="bar tk-bar"><i data-p="' + frac.toFixed(3) + '"></i></div>' +
    '<div class="tk-rw"><span class="tk-rw-l">報酬</span>' + (rw.cr ? '<b class="num">+' + fmt(rw.cr) + ' CR</b>' : '') + (rw.xp ? '<b class="num">+' + fmt(rw.xp) + ' XP</b>' : '') + items + '</div>' +
    (act ? '<div class="tk-act">' + act + '</div>' : '') +
    '</article>';
}

const Tasks = {
  render(el) {
    const p = G.profile;
    if (!p) return;
    const groups = { done: [], active: [], locked: [], claimed: [] };
    for (const t of TASKS) {
      const st = (p.tasks && p.tasks[t.id] && p.tasks[t.id].state) || 'locked';
      (groups[st] || groups.locked).push(t);
    }
    const sec = (key, title) => groups[key].length ? '<h3 class="tk-sec">' + title + '<span class="num">' + groups[key].length + '</span></h3><div class="tk-grid">' + groups[key].map((t) => taskCard(p, t)).join('') + '</div>' : '';
    const html = '<div class="tks">' +
      '<div class="tks-head"><div class="tr-emb small">' + MINATO_AVATAR + '</div><p>依頼はすべてミナトから。達成したら、ここで報酬を受け取る。</p></div>' +
      sec('done', '報酬を受け取れる') + sec('active', '進行中') + sec('locked', 'ロック中') + sec('claimed', '完了') +
      '</div>';
    setHTML(el, html);
  },
  click(act, btn, ctx) {
    const p = G.profile;
    if (!p) return;
    const id = btn.dataset.id;
    if (act === 'hand') {
      const r = safe(() => handover(p, id), { ok: false, msg: '' });
      if (r.ok) { App.sfx(r.done ? 'ui_task' : 'ui_sell'); App.save(); App.toast(r.msg + (r.done ? '。依頼達成' : ''), 'good'); } else { App.sfx('ui_error'); if (r.msg) App.toast(r.msg, 'warn'); }
      ctx.header(); ctx.rerender();
      return;
    }
    if (act === 'claim') {
      const lvBefore = p.level;
      const r = safe(() => claimTask(p, id), { ok: false, msg: '' });
      if (r.ok) {
        App.sfx('ui_task');
        App.save();
        const t = safe(() => taskDef(id));
        App.toast('「' + ((t && t.name) || '') + '」の報酬を受け取った', 'good');
        if (r.levelUps > 0 || p.level > lvBefore) {
          setTimeout(() => App.sfx('levelup'), 380);
          const note = safe(() => levelNotice(lvBefore, p.level), '') || '';
          App.toast('レベル ' + p.level + ' に上がった' + (note ? '。' + note : ''), 'good');
        }
        for (const u of r.unlocked || []) {
          const nt = safe(() => taskDef(u));
          if (!nt) continue;
          if (p.tasks[u] && p.tasks[u].state === 'done') App.toast('依頼「' + nt.name + '」はもう達成している。報酬を受け取れる', 'good');
          else App.toast('新しい依頼「' + nt.name + '」', 'info');
        }
      } else { App.sfx('ui_error'); if (r.msg) App.toast(r.msg, 'warn'); }
      ctx.header(); ctx.rerender();
    }
  },
};

// ------------------------------------------------------------------ 記録 (records)
const Records = {
  render(el) {
    const p = G.profile;
    if (!p) return;
    const s = p.stats || {};
    const k = s.kills || {};
    const raids = s.raids || 0;
    const rate = raids ? Math.round((s.survived || 0) / raids * 100) : 0;
    const worth = safe(() => netWorth(p), p.credits);
    const tile = (label, value, sub = '', cls = '') => '<div class="rc-t' + (cls ? ' ' + cls : '') + '"><span class="rc-l">' + label + '</span><b class="num">' + value + '</b>' + (sub ? '<span class="rc-s">' + sub + '</span>' : '') + '</div>';
    const kmax = Math.max(1, k.stray || 0, k.warden || 0, k.rival || 0, k.boss || 0);
    const krow = (f) => '<div class="rc-k"><span class="rc-kn">' + esc(FACTION_NAMES[f] || f) + '</span><span class="bar"><i data-p="' + ((k[f] || 0) / kmax).toFixed(3) + '"></i></span><b class="num">' + fmt(k[f] || 0) + '</b></div>';
    const ktotal = (k.stray || 0) + (k.warden || 0) + (k.rival || 0) + (k.boss || 0);
    const lr = G.lastResult && G.lastResult.result;
    let last = '';
    if (lr) {
      const st = lr.state === 'extracted' ? ['脱出成功', 'good'] : lr.state === 'dead' ? ['死亡', 'red'] : ['行方不明', ''];
      last = '<section class="panel rc-last"><header class="card-h"><h3>前回のレイド</h3><span class="tag ' + st[1] + '">' + st[0] + '</span></header>' +
        '<p>' + esc([lr.mapName, lr.exName, fmtTime(lr.time || 0), lr.cond].filter(Boolean).join(' · ')) + '</p>' +
        '<p class="num">' + (lr.state === 'extracted' ? '戦利品の価値 ' + fmt(lr.lootValue || 0) + ' CR' : '損失 ' + fmt(lr.lostValue || 0) + ' CR') + ' · ' + fmt(lr.xp || 0) + ' XP</p></section>';
    }
    const lv = p.level || 1;
    const html = '<div class="rc">' +
      '<div class="rc-grid">' +
        tile('出撃', fmt(raids), '回') +
        tile('生還率', raids ? rate + '%' : '—', fmt(s.survived || 0) + ' 回生還', rate >= 50 && raids ? 'good' : '') +
        tile('死亡 KIA', fmt(s.kia || 0), '', s.kia ? 'red' : '') +
        tile('行方不明 MIA', fmt(s.mia || 0)) +
        tile('連続生還', fmt(s.streak || 0), '最高 ' + fmt(s.bestStreak || 0)) +
        tile('最高の稼ぎ', fmt(s.bestHaul || 0), '戦利品の価値 CR / 1回') +
        tile('総売上', fmt(s.totalEarned || 0), 'CR') +
        tile('純資産', fmt(worth), 'CR（倉庫と装備を含む）', 'wide') +
        tile('レベル', 'Lv ' + lv, fmt(p.xp || 0) + ' XP' + (XP.levels[lv] ? ' / 次 ' + fmt(XP.levels[lv]) : ' · 最大')) +
      '</div>' +
      '<section class="panel rc-kills"><header class="card-h"><h3>撃破数</h3><b class="num">' + fmt(ktotal) + '</b></header>' +
        ['stray', 'warden', 'rival', 'boss'].map(krow).join('') + '</section>' +
      last +
    '</div>';
    setHTML(el, html);
  },
};

// ------------------------------------------------------------------ 設定 (settings form; hub tab + in-raid dialog)
const pct = (v) => Math.round(v * 100) + '%';
function settingDefs(opts) {
  const list = [
    { sec: '音' },
    { k: 'vol', type: 'range', label: '全体の音量', min: 0, max: 1, step: 0.05, fmt: pct },
    { k: 'sfx', type: 'range', label: '効果音', min: 0, max: 1, step: 0.05, fmt: pct },
    { k: 'amb', type: 'range', label: '環境音', min: 0, max: 1, step: 0.05, fmt: pct },
    { k: 'music', type: 'range', label: 'BGM', min: 0, max: 1, step: 0.05, fmt: pct, note: 'タイトル・拠点・結果画面のみ（レイド中は無音）' },
    { k: 'silentAudio', type: 'toggle', label: 'マナーモード中も鳴らす', note: 'iPhone向け。再生中はほかのアプリの音が止まります' },
    { sec: '操作' },
    { k: 'haptics', type: 'toggle', label: '振動', note: '対応している端末のみ' },
    { k: 'aimAssist', type: 'toggle', label: 'エイムアシスト', note: '見えている敵へ照準を少しだけ寄せる' },
    { k: 'leftHanded', type: 'toggle', label: '左利き操作', note: 'スティックとボタンを左右入れ替える' },
    { k: 'controlScale', type: 'range', label: 'ボタンの大きさ', min: 0.85, max: 1.25, step: 0.05, fmt: pct },
    { k: 'controlOpacity', type: 'range', label: 'ボタンの濃さ', min: 0.3, max: 1, step: 0.05, fmt: pct },
    { sec: '画面' },
    { k: 'quality', type: 'seg', label: '画質', opts: [['low', '低'], ['med', '中'], ['high', '高']], note: 'カクつくときは「低」に' },
    { k: 'shake', type: 'toggle', label: '画面の揺れ' },
    { k: 'showFps', type: 'toggle', label: 'FPSを表示' },
  ];
  // no vibration API (iPhone Safari): the toggle would do nothing, so it is not offered
  let vibOk = true;
  try { vibOk = typeof navigator.vibrate === 'function'; } catch (e) { vibOk = false; }
  if (!vibOk && !G.dev) list.splice(list.findIndex((d) => d.k === 'haptics'), 1);
  let fsOk = false;
  try { fsOk = !!document.documentElement.requestFullscreen && isTouch() && !isIOS(); } catch (e) { fsOk = false; }
  if (fsOk || G.dev) list.push({ k: 'fullscreen', type: 'toggle', label: '開始時にフルスクリーン', note: 'Android向け。タイトル画面をタップしたときに切り替える' });
  return list;
}

const SET_DEFAULT = { vol: 0.8, sfx: 1, amb: 0.7, music: 0.6, haptics: true, aimAssist: true, leftHanded: false, controlScale: 1, controlOpacity: 1, quality: 'med', shake: true, showFps: false, silentAudio: false, fullscreen: true };
function getSetting(k) {
  const s = (G.profile && G.profile.settings) || {};
  return s[k] === undefined ? SET_DEFAULT[k] : s[k];
}

function rowHTML(d) {
  const v = getSetting(d.k);
  const id = 'st-' + d.k;
  const note = d.note ? '<span class="st-note">' + esc(d.note) + '</span>' : '';
  if (d.type === 'range') {
    const n = Number(v) || 0;
    const frac = (n - d.min) / (d.max - d.min);
    return '<div class="st-row st-range"><label class="st-lab" for="' + id + '">' + esc(d.label) + note + '</label>' +
      '<div class="st-ctl"><input id="' + id + '" type="range" min="' + d.min + '" max="' + d.max + '" step="' + d.step + '" value="' + n + '" data-k="' + d.k + '" data-p="' + frac.toFixed(3) + '">' +
      '<output class="num" data-out="' + d.k + '">' + esc(d.fmt ? d.fmt(n) : String(n)) + '</output></div></div>';
  }
  if (d.type === 'toggle') {
    const on = v !== false && v !== 0 && v != null;
    return '<div class="st-row"><span class="st-lab" id="' + id + '">' + esc(d.label) + note + '</span>' +
      '<button class="st-tog" type="button" role="switch" aria-checked="' + on + '" aria-labelledby="' + id + '" data-st="tog" data-k="' + d.k + '"><i></i></button></div>';
  }
  if (d.type === 'seg') {
    return '<div class="st-row"><span class="st-lab" id="' + id + '">' + esc(d.label) + note + '</span><div class="seg st-seg" role="radiogroup" aria-labelledby="' + id + '">' +
      d.opts.map(([val, l]) => '<button class="seg-b' + (v === val ? ' on' : '') + '" type="button" role="radio" aria-checked="' + (v === val) + '" data-st="seg" data-k="' + d.k + '" data-v="' + val + '">' + l + '</button>').join('') + '</div></div>';
  }
  return '';
}

const CLOUD_TEXT = { off: 'この端末に保存しています（クラウド保存は使えません）', connecting: 'クラウドに接続しています…', ok: 'クラウドに同期しています', error: 'クラウド同期に失敗。この端末には保存されています' };

/** Settings form markup. opts.inRaid hides save management. */
export function settingsHTML(opts = {}) {
  let h = '<div class="st">';
  let open = false;
  for (const d of settingDefs(opts)) {
    if (d.sec) { if (open) h += '</section>'; h += '<section class="st-sec"><h3 class="st-h">' + esc(d.sec) + '</h3>'; open = true; continue; }
    h += rowHTML(d);
  }
  if (open) h += '</section>';
  if (!opts.inRaid) {
    const st = (G.cloud && G.cloud.status) || 'off';
    h += '<section class="st-sec"><h3 class="st-h">セーブデータ</h3><div class="st-row"><span class="st-lab">保存先<span class="st-note" data-cloudtext>' + esc(CLOUD_TEXT[st] || '') + '</span></span></div>' +
      '<div class="st-row"><span class="st-lab">最初からやり直す<span class="st-note">所持品・クレジット・進行状況がすべて消えます</span></span>' +
      '<button class="btn danger small" type="button" data-st="reset">セーブデータを初期化</button></div></section>';
  }
  h += '<p class="st-credit">FOGLINE ALPHA 0.6　効果音・環境音とレイド内の描画はプログラム生成。タイトルアート・アイコン・仲買人肖像・拠点BGMを収録しています。</p>';
  return h + '</div>';
}

let saveTimer = 0;
function saveSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(() => { saveTimer = 0; App.save(); }, 400); }
/** Write a pending settings save right away (dialog close). */
export function flushSettingsSave() { if (saveTimer) { clearTimeout(saveTimer); saveTimer = 0; App.save(); } }
// a change made just before the page is hidden or closed must not wait for the debounce
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => { if (document.hidden) flushSettingsSave(); });
  window.addEventListener('pagehide', flushSettingsSave);
}

function setSetting(k, v) {
  const p = G.profile;
  if (!p) return;
  p.settings = p.settings || {};
  if (p.settings[k] === v) return;
  p.settings[k] = v;
  try { App.applySettings(); } catch (e) { console.error(e); }
  saveSoon();
}

const bound = new WeakSet();
/** Wire a rendered settings form (idempotent per root element). */
export function bindSettings(root) {
  if (bound.has(root)) return;
  bound.add(root);
  let lastApply = 0;
  root.addEventListener('input', (e) => {
    const t = e.target;
    if (!t || t.type !== 'range' || !t.dataset.k) return;
    const d = settingDefs({}).find((x) => x.k === t.dataset.k);
    const v = Math.round(Number(t.value) * 100) / 100;
    const out = root.querySelector('[data-out="' + t.dataset.k + '"]');
    if (out) out.textContent = d && d.fmt ? d.fmt(v) : String(v);
    if (d) t.style.setProperty('--p', ((v - d.min) / (d.max - d.min)).toFixed(3));
    const now = performance.now();
    if (now - lastApply > 90) { lastApply = now; setSetting(t.dataset.k, v); }
  });
  root.addEventListener('change', (e) => {
    const t = e.target;
    if (!t || t.type !== 'range' || !t.dataset.k) return;
    setSetting(t.dataset.k, Math.round(Number(t.value) * 100) / 100);
    if (t.dataset.k === 'vol' || t.dataset.k === 'sfx') App.sfx('ui_click');
  });
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-st]');
    if (!b || !root.contains(b)) return;
    const k = b.dataset.k;
    if (b.dataset.st === 'tog') {
      const on = b.getAttribute('aria-checked') !== 'true';
      b.setAttribute('aria-checked', String(on));
      setSetting(k, on);
      App.sfx('ui_click');
      if (k === 'haptics' && on) App.haptic(18);
    } else if (b.dataset.st === 'seg') {
      const grp = b.parentElement;
      for (const x of grp.children) { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', String(on)); }
      setSetting(k, b.dataset.v);
      App.sfx('ui_click');
    } else if (b.dataset.st === 'reset') {
      App.sfx('ui_click');
      flushSettingsSave();
      Promise.resolve(App.resetSave()).catch(() => {});
    }
  });
}

/** Update the cloud line inside rendered settings forms. */
export function updateSettingsCloud(root, status) {
  const el = root && root.querySelector('[data-cloudtext]');
  if (el) el.textContent = CLOUD_TEXT[status] || '';
}

const Settings = {
  render(el) {
    setHTML(el, '<div class="st-wrap">' + settingsHTML({}) + '</div>');
    bindSettings(el);
  },
};

/** Tab panes by id (the 倉庫 tab is InvUI's and handled by screens.js). */
export const Panes = { deploy: Deploy, trade: Trade, tasks: Tasks, records: Records, settings: Settings };

/** Number of tasks whose rewards can be claimed (tab badge). */
export function claimableCount(p) {
  let n = 0;
  if (p && p.tasks) for (const k in p.tasks) if (p.tasks[k] && p.tasks[k].state === 'done') n++;
  return n;
}

/** Reset per-session trade UI state (new profile). */
export function resetTradeState() { trade.qty = Object.create(null); trade.line = ''; trade.lineKind = ''; }
