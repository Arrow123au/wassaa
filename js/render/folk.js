// FOGLINE — js/render/folk.js
//
// People on the game canvas and what they carry: body, armour of class 1 to 6, rig, pack, helmet, goggles, and the gun in
// their hands with its parts. World units (1 = 1 px at zoom 1), camera transform set by the caller.
//
//   drawActor(ctx, a, t)        somebody alive, on his feet or on the ground (a.down)          drawCorpse(ctx, a, t)   somebody dead
//   drawGun(g, it)              a gun lying about (item instance, or a class name); medPack(g, x, y)
//   muzzleOf(a, out)            where the barrel ends (world px), silencer included
//   setFigureScale(px)          device px per world px, for the resolution of the cached pictures
//
// Gun, torso, head and boots are painted once into small canvases and put together per frame, so detail costs nothing. What
// somebody looks like (`look`) is worked out again only when one of the things he wears or a part of the gun changes.
import { TAU, wrapAngle } from '../core/util.js';
import { def } from '../game/itemutil.js';
import { gunDef } from '../game/gun.js';
import { calm, clamp, desat, fillCirc, makeCanvas, mix, mul, rgba, rr, strHash } from './soft.js';
import { drawThrowable } from './thrown.js';
import { SWING } from '../raid/melee.js';

const OUT = '#060a0a';         // outline
const RIM = 'rgba(236,240,232,0.26)';
export const RARE = '#c9b3ea';  // 幻, as --rc of .r6 in the screens
const fin = (v, d) => (typeof v === 'number' && v - v === 0 ? v : d);
let _warned = 0;
function warn(e) { if (_warned++ < 4) { try { console.error('[folk]', e); } catch (_) { /* ignore */ } } }

/* ------------------------------------------------------------------------------------------ cached pictures */
let scale = 3, gen = 1;
const pics = new Map();
const CAN = typeof document !== 'undefined';
/** Resolution of the cached pictures; a change (rotated phone, other quality) paints them again. */
export function setFigureScale(px) {
  const s = clamp(Math.ceil(px * 1.1 * 2) / 2, 1.5, 6);
  if (s === scale) return;
  scale = s; forgetFigures();
}
/** The pictures are painted again when they are asked for. */
export function forgetFigures() { gen++; pics.clear(); }
/** Picture of what paint(g) draws within x, y, w, h (world units), kept under `key`. */
function pic(key, x, y, w, h, paint) {
  let p = pics.get(key);
  if (p) return p;
  p = { cv: null, x, y, w, h, paint };
  if (CAN) {
    const c = makeCanvas(Math.ceil(w * scale), Math.ceil(h * scale)), g = c.getContext('2d');
    if (g) {
      g.setTransform(c.width / w, 0, 0, c.height / h, -x * c.width / w, -y * c.height / h);
      try { paint(g); p.cv = c; } catch (e) { warn(e); }
    }
  }
  if (pics.size > 240) { pics.clear(); gen++; }   // new looks ask for theirs again
  pics.set(key, p);
  return p;
}
function put(g, p) { if (p.cv) g.drawImage(p.cv, p.x, p.y, p.w, p.h); else p.paint(g); }

/* ------------------------------------------------------------------------------------------ palettes */
let palN = 0;
function derive(p, fn) {
  const o = {};
  for (const k in p) { const v = p[k]; o[k] = typeof v === 'string' && v.length === 7 && v[0] === '#' ? fn(v) : v; }
  return o;
}
function finishPal(p) {
  const flash = derive(p, (c) => mix(c, '#fff4ec', 0.62));
  const dead = derive(p, (c) => mul(desat(c, 0.55), 0.8));
  flash.id = p.id + 'f'; dead.id = p.id + 'd';
  p.flash = flash; p.dead = dead; flash.flash = flash; flash.dead = dead; dead.flash = flash; dead.dead = dead;
  return p;
}
const BASE = { boot: '#1c1a17', glove: '#26231f', hair: '#2f261e', skin: '#c19d82', roll: '#77725f', visor: '#11181a', band: '', mask: '', hood: '', patch: '' };
function pal(o) { const p = Object.assign({}, BASE, o); p.capDk = mul(p.cap, 0.78); p.id = ++palN; return finishPal(p); }

const PAL_RUNNER = pal({
  cloth: '#ab9870', cloth2: '#958259', pants: '#55503e', vest: '#68654a', vest2: '#4e4c36', vestHi: '#838062', pouch: '#5b5840',
  helm: '#787152', cap: '#686146', pack: '#5f5943', pack2: '#48432f',
});
const PAL_WARDEN = pal({
  cloth: '#3b4242', cloth2: '#313838', pants: '#232828', vest: '#2a3131', vest2: '#1f2525', vestHi: '#4a5353', pouch: '#343c3c',
  helm: '#2f3636', cap: '#2a3030', pack: '#272d2d', pack2: '#1d2222', band: '#e8e4d8', skin: '#b49a86',
});
const PAL_RIVAL = pal({
  cloth: '#506883', cloth2: '#435a72', pants: '#2f3b49', vest: '#3b4f65', vest2: '#2d3d4e', vestHi: '#5b7590', pouch: '#455a70',
  helm: '#41566b', cap: '#3a4c60', pack: '#35475c', pack2: '#283646', skin: '#bf9a7f',
});
const PAL_BOSS = pal({
  cloth: '#2c3131', cloth2: '#252a2a', pants: '#1c2020', vest: '#3b4343', vest2: '#2a3131', vestHi: '#8c9696', pouch: '#323a3a',
  helm: '#2f3535', cap: '#2f3535', pack: '#262b2b', pack2: '#1e2323', mask: '#aab3b1', skin: '#b09784',
});
// 残火 — red fire helmet, dark visor and reflective bands on the turnout coat.
const PAL_EMBER = pal({
  cloth: '#92432c', cloth2: '#603927', pants: '#242d2a', vest: '#34413f', vest2: '#222d2c', vestHi: '#cf9758', pouch: '#3e4540',
  helm: '#c5482d', cap: '#ab3525', pack: '#393d38', pack2: '#222929', band: '#efcf79', stripe: '#f3d991',
});
// 鯨骨 — deep navy welding coat, brass welding face-shield and pale cyan shipyard band.
const PAL_KEEL = pal({
  cloth: '#263a49', cloth2: '#1d2d39', pants: '#1c2428', vest: '#2d3b3e', vest2: '#1f292c', vestHi: '#b88a4b', pouch: '#324145',
  helm: '#2b3e4c', cap: '#22313c', pack: '#2a3438', pack2: '#1c2427', mask: '#c28e4e', band: '#8fd2dc', stripe: '#8fd2dc',
});
// 霧角 — bottle-green oilskins with amber bands, leather ear defenders and the brass horn of the fog signal across his back.
const PAL_KEEPER = pal({
  cloth: '#35524a', cloth2: '#243a34', pants: '#1a2523', vest: '#3b4d43', vest2: '#27342d', vestHi: '#c99a45', pouch: '#36453b',
  helm: '#41604f', cap: '#304a3f', pack: '#2c3a33', pack2: '#1d2823', band: '#e9b95e', stripe: '#e9b95e',
  horn: '#c3934a', horn2: '#5f431f', cups: '#8a5a34',
});
// The four helms take their enamel from the nearby machinery.
const WATCH_COLORS = {
  chain: pal({ cloth: '#854728', cloth2: '#643c2e', vest: '#475157', helm: '#966239', cap: '#c58440',
    vestHi: '#ffd395', stripe: '#ffdf97', band: '#f3b064', mask: '#d29f63' }),
  glass: pal({ cloth: '#849d96', cloth2: '#577277', vest: '#465861', helm: '#d8ddc3', cap: '#abd8d2',
    vestHi: '#dde5cf', stripe: '#68e3ef', band: '#c5f1e8', mask: '#518e9a' }),
  wire: pal({ cloth: '#654960', cloth2: '#493851', vest: '#554957', helm: '#78617b', cap: '#9e779c',
    vestHi: '#f6c290', stripe: '#f7c6ed', band: '#dda9ee', cups: '#e19455' }),
  well: pal({ cloth: '#286276', cloth2: '#20505c', vest: '#355055', helm: '#307482', cap: '#388a8a',
    vestHi: '#80c8ba', stripe: '#f0c47c', band: '#7ae8ee', mask: '#e1a15b' }),
};
const PAL_CIV = pal({
  cloth: '#4b5661', cloth2: '#434d57', pants: '#2f3438', vest: '#4a4f4c', vest2: '#3a3f3d', vestHi: '#5d6360', pouch: '#444947',
  helm: '#4a4a40', cap: '#3e4a52', pack: '#46443b', pack2: '#38362f', hair: '#2a2520', skin: '#b39883',
});
const RAG = ['#6e5438', '#5b4a35', '#74603f', '#4f5536', '#66503f', '#5a5a3c'];
const RAG2 = ['#565e3b', '#6b5a3e', '#4a4f35', '#7a6648', '#5c4a3a'];
const HOODS = ['#3c382e', '#4b3f31', '#2f3329', '#5a3f2c'];
const PAL_STRAY = [];
for (let i = 0; i < 8; i++) {
  const a = RAG[i % RAG.length], b = RAG2[(i * 3 + 1) % RAG2.length];
  PAL_STRAY.push(pal({
    cloth: a, cloth2: b, pants: ['#3f3a2f', '#4a4334', '#363a2c'][i % 3], vest: '#57493a', vest2: '#44382b', vestHi: '#6d5d48', pouch: '#4e4232',
    helm: '#4d4b3a', cap: '#3e3a31', pack: '#4c4434', pack2: '#3b3428', skin: i & 1 ? '#b8927a' : '#a8846a',
    hood: (i % 3 === 0) ? HOODS[i % HOODS.length] : '', patch: (i % 2 === 0) ? RAG2[(i + 2) % RAG2.length] : '',
  }));
}


/**
 * Colours of the people by seat, for the band on the arm, the ring at the feet and everything js/ui/matesui.js shows of them, there always with the number.
 * None is a red or the yellow of an alarm, and they stay apart from those and from each other for every kind of colour blindness (CIEDE2000 12 at least).
 */
export const SEATS = ['#4785ff', '#46f0b2', '#ccadeb', '#c2f5ff'];

const cloth = (c) => desat(c, 0.22);
/** Colours of the gear somebody chose himself: only the runner's things show their own, the others keep the colour of their side. */
const ARM_COL = { ar_wvest: '#8f6a3a', ar_apron: '#6b5340', ar_scrap: '#6f736d', ar_jacket: '#4f4c3b', ar_soft: '#4a5450', ar_shell: '#5b635d', ar_band: '#7b6b49', ar_pc: '#5b6045', ar_guard: '#4b5a48',
  ar_suit: '#46525c', ar_light: '#6a7368', vest_soft: '#5a5f52', vest_plate: '#68654a', vest_heavy: '#4e5648', bg_plate: '#5c5a43' };
const HELM_COL = { ar_hat: '#6c5c44', ar_hard: '#b08a3c', ar_sport: '#5d6d78', ar_moto: '#7a4a3e', ar_pot: '#66694f', ar_tac: '#5a604a', ar_riot: '#3f4b55', ar_closed: '#4a5150', ar_dive: '#8a744a', ar_high: '#59645f' };
const own = new Map();
/** band: colour on the upper arm, '' for the runner himself. */
function runnerPal(armor, helmet, pack, band) {
  const ad = armor && def(armor), hd = helmet && def(helmet), pd = pack && def(pack);
  const v = ad ? ad.tint || ARM_COL[ad.icon] || '' : '', h = hd ? hd.tint || HELM_COL[hd.icon] || '' : '', b = pd ? pd.tint || '' : '';
  if (!v && !h && !b && !band) return PAL_RUNNER;
  const key = v + h + b + band;
  let p = own.get(key);
  if (p) return p;
  const o = { cloth: '#ab9870', cloth2: '#958259', pants: '#55503e', vest: '#68654a', vest2: '#4e4c36', vestHi: '#838062', pouch: '#5b5840', helm: '#787152', cap: '#686146', pack: '#5f5943', pack2: '#48432f' };
  if (v) { const c = cloth(v); o.vest = mix(c, '#5a5a4c', 0.18); o.vest2 = mul(o.vest, 0.74); o.vestHi = mix(o.vest, '#dfe3d6', 0.24); o.pouch = mul(o.vest, 0.88); }
  if (h) { const c = cloth(h); o.helm = mix(c, '#66644e', 0.12); o.cap = mul(o.helm, 0.95); }
  if (b) { const c = cloth(b); o.pack = mul(mix(c, '#5f5943', 0.15), 0.95); o.pack2 = mul(o.pack, 0.76); o.roll = mix(o.pack, '#77725f', 0.6); }
  if (band) o.band = band;
  if (own.size > 60) own.clear();
  own.set(key, p = pal(o));
  return p;
}
function palOf(a) {
  switch (a.faction) {
    case 'stray': return PAL_STRAY[strHash(a.id) % PAL_STRAY.length];
    case 'warden': return PAL_WARDEN;
    case 'rival': return PAL_RIVAL;
    case 'boss': return a.info?.post ? WATCH_COLORS[a.info.post.id] : a.bossMap === 'cape' ? PAL_KEEPER : a.bossMap === 'shipyard' ? PAL_KEEL : a.bossMap === 'refinery' ? PAL_EMBER : PAL_BOSS;
    case 'civ': case 'civilian': return PAL_CIV;
    default: return runnerPal(a.armor, a.helmet, a.inv && a.inv.backpack, a.remote ? SEATS[a.seat & 3] : '');
  }
}

/* ------------------------------------------------------------------------------------------ guns */
// From above, the barrel along +x, the origin in the gripping hand. A model is a list of parts [x, y, w, h, colour] with the
// ones below first; magazines are turned out to the right a little so that a long one or a drum is seen.
const IRON = '#28302f', IRON2 = '#394342', IRON3 = '#303938', STEEL = '#56625f', WOOD = '#5a3f2a', DARK = '#121616';
const GRIP = { pistol: [10.5, 0.6], smg: [6.5, 3.4] }, GRIP0 = [6, 3.6];
const DOUBLE = new Set(['sg_yagi', 'sg_yaku', 'sg_kisouma']);
const SMALL = { icon: '', mag: 0 };

/** Model of a gun: { cls, parts, drum, grip, sup, tip, w }. d: its definition with the parts worked in, p: the parts, plain: without. */
function gunModel(cls, d, p, plain) {
  const L = [], add = (x, y, w, h, c) => { L.push([x, y, w, h, c]); };
  const tint = d.tint ? cloth(d.tint) : '';
  const body = tint ? mix(IRON, tint, 0.42) : IRON, fore = tint ? mix(IRON3, tint, 0.55) : IRON3;
  const part = (s) => (p && p[s] ? def(p[s]) : null), col = (q, c) => (q && q.tint ? mix(c, cloth(q.tint), 0.7) : c);
  const brl = part('brl'), stk = part('stk'), mz = part('mz'), grp = part('grp'), st = part('st'), tac = part('tac');
  const more = brl && brl.mod ? clamp((brl.mod.rng || 0) * 0.28, -2.5, 4) : 0;
  const wood = tint && cls === 'shotgun' ? mix(WOOD, tint, 0.45) : WOOD;
  let sup = 12.5, tip = 0, top = 1, drum = null, bi = 0;
  const mag = d.mag || 0, base = (plain && plain.mag) || mag;
  const box = (x, w) => {                      // the magazine under the gun
    if (mag >= 60) drum = [x + w / 2, 4.4, 3.5];
    else { const h = mag <= 5 ? 1 : mag <= 10 ? 1.8 : mag <= 20 ? 2.8 : mag <= 32 ? 3.8 : 5.6; add(x, 1, w, h + 0.8, IRON2); add(x + 0.5, 1.6 + h - 0.6, w - 1, 0.8, STEEL); }
  };
  switch (cls) {
    case 'pistol': {
      sup = 0;
      if (mag > Math.max(17, base)) add(-0.8, 1, 2.6, mag > 25 ? 4.6 : 3, IRON2);
      if (d.fam === 'rvl') { add(-1.6, -1.2, 4, 2.4, body); add(4, -1, 6 + more, 2, IRON2); add(1.4, -2.2, 3.2, 4.4, STEEL); add(2.8, -1.8, 0.7, 3.6, IRON); tip = 10 + more; }
      else { const big = d.fam === 'gul' ? 1.4 : 0; add(-1.5, -1.5, 9 + big, 3, body); add(-0.5, -0.6, 7.5 + big, 1.2, IRON2); add(5.6 + big, -1.5, 0.7, 3, IRON3); tip = 7.5 + big + more; if (more > 0) add(7 + big, -0.8, more + 0.5, 1.6, IRON2); }
      break;
    }
    case 'smg': {
      sup = 9.5; box(4, 2.6);
      const s = col(stk, IRON2);
      if (stk) add(-8.5, -1.5, 7.5, 3, s); else { add(-8, -1.7, 7, 0.9, s); add(-8, 0.8, 7, 0.9, s); add(-8.9, -2, 1.3, 4, s); }
      add(-2, -1.9, 10.5, 3.8, body); add(0, -0.7, 6, 1.4, IRON3);
      if (d.fam === 'trn') { add(8.5, -1.8, 10 + more, 3.6, col(brl, fore)); tip = 18.5 + more; }
      else { add(8.5, -1.2, 5 + more, 2.4, col(brl, fore)); add(8.8, -1.6, 2, 3.2, IRON2); tip = 13.5 + more; }
      break;
    }
    case 'shotgun': {
      add(-10, -1.6, 9, 3.2, col(stk, wood)); add(-10.6, -1.7, 1.2, 3.4, DARK);
      if (DOUBLE.has(d.id)) { add(-1, -2, 6, 4, body); add(5, -2, 14 + more, 1.9, IRON2); add(5, 0.1, 14 + more, 1.9, IRON2); add(7.5, -2.3, 7, 4.6, wood); sup = 11; tip = 19 + more; }
      else {
        const box2 = d.fam === 'cor' && mag > 5;
        if (box2 && !d.pump) box(3, 3.2);
        add(-1, -1.8, 7, 3.6, body); add(6, -1.1, 15.5 + more, 2.2, IRON2); add(6, -1.6, 13, 0.7, IRON3); add(9.5, -2.2, 6.5, 4.4, col(grp, wood));
        add(11, -2.2, 0.6, 4.4, 'rgba(0,0,0,0.35)'); add(13, -2.2, 0.6, 4.4, 'rgba(0,0,0,0.35)'); tip = 21.5 + more;
      }
      break;
    }
    case 'dmr': {
      sup = 14.5; box(2.6, 3.4);
      add(-11, -1.6, 10, 3.2, col(stk, tint ? mix(IRON2, tint, 0.5) : IRON2)); add(-9, -2.1, 5, 4.2, col(stk, IRON2)); add(-1, -1.7, 11, 3.4, body); add(10, -1.4, 9, 2.8, fore); add(19, -0.6, 10 + more, 1.2, col(brl, IRON));
      add(28 + more, -1.2, 1.8, 2.4, IRON2); tip = 29.8 + more; top = 1.6;
      break;
    }
    case 'sniper': {
      sup = 14; box(3, 3);
      const wd = col(stk, tint ? mix(WOOD, tint, 0.6) : WOOD);
      add(-13, -1.7, 13, 3.4, wd); add(-13.6, -1.9, 1.3, 3.8, DARK); add(-9.5, -2.2, 5.5, 4.4, wd); add(-1, -1.6, 10, 3.2, body); add(9, -1.9, 8, 3.8, wd);
      add(1.6, 1.4, 1.2, 2.6, STEEL); add(1.3, 3.4, 1.8, 1.5, STEEL);         // the bolt
      add(17, -0.9, 16 + more, 1.8, col(brl, IRON2)); if (!mz) add(32 + more, -1.6, 3, 3.2, IRON);
      tip = 33 + more; top = 2; bi = 15;
      break;
    }
    case 'lmg': {
      sup = 13;
      add(-11, -1.9, 10.5, 3.8, col(stk, IRON2)); add(-11.6, -2.2, 1.4, 4.4, DARK);
      if (mag >= 90) drum = [4.6, -4.8, 4.2]; else { add(1.4, -7.4, 6.6, 5.4, tint ? mix('#39402f', tint, 0.35) : '#39402f'); add(1.4, -5, 6.6, 0.8, 'rgba(0,0,0,0.4)'); }
      add(-1, -2.6, 13, 5.2, body); add(1.5, -2.7, 7, 1.6, '#8f7440');             // belt
      add(12, -2, 10, 4, fore); for (let k = 0; k < 4; k++) add(13 + k * 2.3, -0.7, 1.2, 1.4, DARK);
      add(22, -1, 8 + more, 2, col(brl, IRON2)); add(28.6 + more, -1.5, 2, 3, IRON); add(5, -0.7, 5, 1.4, STEEL);
      tip = 30.6 + more; bi = 18;
      break;
    }
    default: {
      box(d.fam === 'yad' ? -4.5 : 3.2, 3.2);
      if (d.fam === 'yad') {               // magazine behind the grip, short and thick
        add(-10, -2.1, 11, 4.2, tint ? mix(IRON2, tint, 0.45) : IRON2); add(1, -1.8, 9, 3.6, body); add(10, -0.8, 6 + more, 1.6, col(brl, IRON)); tip = 16 + more; sup = 8;
      } else {
        const big = d.fam === 'vul' ? 1.5 : 0;
        add(-10, -1.5, 9, 3, col(stk, big ? wood : IRON2)); add(-10.5, -1.8, 1.4, 3.6, DARK); add(-1, -1.8, 9.5, 3.6, body); add(8.5, -1.6, 8 + big, 3.2, big && !tint ? WOOD : fore);
        for (let k = 0; k < 3; k++) add(10 + k * 2.2, -0.5, 1.1, 1, DARK);
        add(16.5 + big, -0.7, 6 + more, 1.4, col(brl, IRON)); add(20.5 + big + more, -1.1, 1.6, 2.2, IRON2); tip = 22.5 + big + more;
      }
    }
  }
  if (grp && cls !== 'pistol' && cls !== 'shotgun') add(sup - 0.6, 1.4, 1.8, 2.4, col(grp, IRON2));
  if (bi) { add(bi, -3.4, 7, 0.9, STEEL); add(bi, 2.5, 7, 0.9, STEEL); add(bi - 0.8, -3.4, 1.2, 6.8, IRON2); }
  // muzzle: a silencer is long and thick, a flame hider or a brake is a short collar
  if (d.sup && !mz && d.fam !== 'trn') {
    const l = cls === 'pistol' ? 5 : 8;
    add(tip - 1, -1.7, l + 1, 3.4, fore); tip += l;
  } else if (mz) {
    if (mz.sup) { const l = cls === 'pistol' ? 7.5 : cls === 'smg' ? 8.5 : 10, r = cls === 'pistol' ? 1.6 : cls === 'shotgun' ? 2.2 : 1.9; add(tip, -r, l, r * 2, col(mz, DARK)); add(tip, -r, 1, r * 2, STEEL); add(tip + l - 1, -r, 1, r * 2, IRON2); tip += l; }
    else { add(tip - 0.3, -1.5, 3.2, 3, col(mz, IRON2)); add(tip + 0.7, -1.5, 0.6, 3, DARK); add(tip + 1.9, -1.5, 0.6, 3, DARK); tip += 2.9; }
  }
  // sight: a small window up to 1.2×, a tube above; the long guns bring theirs
  const z = d.zoom || (st && st.zoom) || 0, sx = cls === 'pistol' ? 1 : 0.6;
  let glass = null;
  if (z >= 1.25 || (!z && top > 1)) {
    const l = z ? 6 + Math.min(1, z - 1) * 7 : top > 1.8 ? 12 : 10, r = z >= 1.7 || top > 1.8 ? 2 : 1.6, c = col(st, STEEL);
    add(sx, -r * 0.72, l, r * 1.44, c); add(sx - 0.8, -r, 2.4, r * 2, c); add(sx + l - 2.4, -r - 0.3, 2.8, r * 2 + 0.6, c); add(sx + l * 0.45, -r - 0.9, 1.8, 1.2, c);
    glass = [sx + l - 0.4, -r + 0.3, 0.9, r * 2 - 0.6];
  } else if (st && !z) add(sx + 1.4, -1.2, 1.6, 2.4, col(st, STEEL));           // iron sights
  else if (z || cls === 'rifle') { add(sx + 0.6, -1.5, z ? 3.6 : 4, 3, col(st, STEEL)); glass = [sx + (z ? 3.6 : 4), -1.1, 0.8, 2.2]; }
  // lamp and laser on the left of the fore-end
  const eye = [];
  if (tac || d.lamp || d.laser) {
    const x = cls === 'pistol' ? 3 : Math.max(5, sup - 2.5), y = cls === 'pistol' ? 1.6 : -3.9;
    add(x, y, 4.6, 2.2, col(tac, IRON2));
    if (d.lamp) eye.push([x + 4.4, y + 0.2, 0.9, 1.8, '#fff3cf']);
    if (d.laser) eye.push([x + (d.lamp ? 2.4 : 4.2), y + (d.lamp ? -0.5 : 0.6), 1, 1, beamOf(p) || '#ff5a4a']);
  }
  return { cls, L, drum, glass, eye, heat: !!d.heat, rare: d.rarity === 6, grip: GRIP[cls] || GRIP0, sup, tip };
}
function paintGun(g, m) {
  const L = m.L;
  g.fillStyle = OUT;
  if (m.drum) { g.beginPath(); g.arc(m.drum[0], m.drum[1], m.drum[2] + 1, 0, TAU); g.fill(); }
  for (let i = 0; i < L.length; i++) { const p = L[i]; g.fillRect(p[0] - 0.9, p[1] - 0.9, p[2] + 1.8, p[3] + 1.8); }
  if (m.drum) {
    const [x, y, r] = m.drum;
    fillCirc(g, x, y, r, IRON2); fillCirc(g, x, y, r * 0.38, DARK);
    g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 0.7; g.beginPath(); g.arc(x, y, r * 0.75, 2.6, 5); g.stroke();
  }
  for (let i = 0; i < L.length; i++) {
    const p = L[i];
    g.fillStyle = p[4]; g.fillRect(p[0], p[1], p[2], p[3]);
    if (p[3] > 1.3) { g.fillStyle = 'rgba(255,255,255,0.11)'; g.fillRect(p[0], p[1], p[2], 0.7); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(p[0], p[1] + p[3] - 0.7, p[2], 0.7); }
  }
  if (m.rare) { g.fillStyle = rgba(RARE, 0.6); g.fillRect(-1, -0.35, m.tip * 0.62, 0.7); }
  if (m.glass) { const q = m.glass; g.fillStyle = m.heat ? '#ff9a5a' : 'rgba(150,216,210,0.85)'; g.fillRect(q[0], q[1], q[2], q[3]); }
  for (const e of m.eye) { fillCirc(g, e[0] + e[2] / 2, e[1] + e[3] / 2, 2.4, rgba(e[4], 0.22)); g.fillStyle = e[4]; g.fillRect(e[0], e[1], e[2], e[3]); }
}
const beams = new Map();
/** Colour of the laser on a gun with the parts p, '' without one: red, or the light that parts_a.js draws on the part (its second tint). */
export function beamOf(p) {
  const id = p && p.tac;
  if (!id) return '';
  let c = beams.get(id);
  if (c === undefined) { const d = def(id); c = !d.laser ? '' : /^tac_[hl]_/.test(id) && d.tint2 || '#ff4a3c'; beams.set(id, c); }
  return c;
}
const GP = ['mz', 'brl', 'st', 'tac', 'mag', 'stk', 'grp'];
const models = new Map();
/** Model and picture of a gun: it = item instance, or null with the bare class. */
function gunPic(it, cls) {
  let key = it && it.id ? it.id : cls;
  if (it && it.p) for (let i = 0; i < GP.length; i++) key += '|' + (it.p[GP[i]] || '');
  let m = models.get(key);
  if (!m) {
    const d = it && it.id ? gunDef(it) : SMALL;
    if (models.size > 200) models.clear();
    models.set(key, m = gunModel(d.wclass || cls || 'rifle', d, it && it.p, it && it.id ? def(it) : null));
  }
  m.pic = pic('g' + key, -16, -10, m.tip + 19, 20, (g) => paintGun(g, m));
  return m;
}
/** A gun lying about, the origin at its grip: an item instance or the name of a class. */
export function drawGun(g, it) {
  let m = typeof it === 'string' ? models.get(it) : lying.get(it);
  if (!m || m.gen !== gen) { m = typeof it === 'string' ? gunPic(null, it) : gunPic(it, 'rifle'); m.gen = gen; if (typeof it !== 'string') lying.set(it, m); }
  put(g, m.pic);
  return m.tip;
}
const lying = new WeakMap();

/* ------------------------------------------------------------------------------------------ body */
// Everything looks along +x. at: armour class 0..6 (cloth, soft, plates, plates with shoulders, heavy, full suit),
// rig: 0 none, 1 belt, 2 chest rig, 3 vest full of pouches; plates: the armour is the rig itself.
function shoulders(g, P, rx, ry, y, seg) {
  g.fillStyle = OUT; g.beginPath(); g.ellipse(0, -y, rx + 0.9, ry + 0.8, 0, 0, TAU); g.ellipse(0, y, rx + 0.9, ry + 0.8, 0, 0, TAU); g.fill();
  g.fillStyle = P.vest2; g.beginPath(); g.ellipse(0, -y, rx, ry, 0, 0, TAU); g.ellipse(0, y, rx, ry, 0, 0, TAU); g.fill();
  if (!seg) return;
  g.strokeStyle = 'rgba(0,0,0,0.4)'; g.lineWidth = 0.8; g.beginPath();
  for (const q of [-1, 1]) { g.moveTo(-rx * 0.75, q * (y - 0.8)); g.quadraticCurveTo(0, q * (y + 0.6), rx * 0.75, q * (y - 0.8)); g.moveTo(-rx * 0.55, q * (y + 1.2)); g.quadraticCurveTo(0, q * (y + 2.4), rx * 0.55, q * (y + 1.2)); }
  g.stroke();
  g.strokeStyle = P.vestHi; g.lineWidth = 0.7; g.beginPath(); g.ellipse(0, -y, rx - 0.6, ry - 0.5, 0, 3.5, 5.4); g.ellipse(0, y, rx - 0.6, ry - 0.5, 0, 3.5, 5.4); g.stroke();
}
function pouches(g, P, x, n, w) {
  const h = 14.4 / n;
  for (let i = 0; i < n; i++) {
    const y = -7.2 + i * h;
    g.fillStyle = OUT; g.fillRect(x - 0.5, y - 0.1, w + 1, h - 0.2);
    g.fillStyle = P.pouch; g.fillRect(x, y + 0.35, w, h - 1.1);
    g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(x, y + 0.35, w * 0.45, 0.6);
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(x + w * 0.42, y + 0.35, 0.6, h - 1.1);
  }
}
function paintTorso(g, P, at, rig, plates, pk) {
  g.lineWidth = 1.6; g.strokeStyle = OUT;
  g.fillStyle = P.cloth; g.beginPath(); g.ellipse(-0.6, 0, 7.6, 11.2, 0, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = 'rgba(0,0,0,0.16)'; g.beginPath(); g.ellipse(-3.2, 0, 4.2, 9.4, 0, 0, TAU); g.fill();
  if (P.patch) { g.fillStyle = P.patch; g.fillRect(-4.5, 2.5, 5, 4.2); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(-4.5, 2.5, 5, 0.8); }
  if (at >= 4) {                                  // big plates: shoulders, collar, ridge — more of each with the class
    shoulders(g, P, at >= 6 ? 6.4 : 5.2, at >= 6 ? 3.9 : at === 5 ? 3.4 : 3, at >= 6 ? 10.6 : 10.4, at >= 5);
    const w = at >= 6 ? 16.4 : 15.2;
    g.fillStyle = OUT; g.beginPath(); rr(g, -w / 2, -9, w, 18, 3.4); g.fill();
    g.fillStyle = P.vest; g.beginPath(); rr(g, -w / 2 + 0.8, -8.2, w - 1.6, 16.4, 2.8); g.fill();
    g.fillStyle = P.vestHi; g.fillRect(w / 2 - 3.2, -7.4, 1.5, 14.8);
    g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(-w / 2 + 0.8, -2.8, w - 1.6, 1); g.fillRect(-w / 2 + 0.8, 2.6, w - 1.6, 1);
    if (at === 4) { g.fillStyle = P.pouch; g.fillRect(-5.4, -6.8, 2.8, 4); g.fillRect(-5.4, 2.8, 2.8, 4); }
    if (at >= 5) {                                 // collar
      g.fillStyle = OUT; g.beginPath(); g.ellipse(0.6, 0, 7.2, 7.4, 0, 0, TAU); g.fill();
      g.fillStyle = P.vest2; g.beginPath(); g.ellipse(0.6, 0, 6.5, 6.7, 0, 0, TAU); g.fill();
      g.strokeStyle = P.vestHi; g.lineWidth = 0.8; g.beginPath(); g.ellipse(0.6, 0, 6, 6.2, 0, 2.2, 4.1); g.stroke();
    }
    if (at >= 6) {                                 // spine and bright edges of the ceramic
      g.fillStyle = P.vest2; g.fillRect(-7.4, -1.5, 5, 3); g.fillStyle = P.vestHi; g.fillRect(-7.2, -0.4, 4.8, 0.8);
      g.strokeStyle = mix(P.vestHi, '#eef2ea', 0.35); g.lineWidth = 0.8; g.beginPath(); rr(g, -w / 2 + 1.1, -7.9, w - 2.2, 15.8, 2.6); g.stroke();
    }
  } else if (at === 3) {
    g.fillStyle = P.vest2; g.fillRect(-5, -10, 7, 2.5); g.fillRect(-5, 7.5, 7, 2.5);
    g.fillStyle = OUT; g.beginPath(); rr(g, -6.9, -8.3, 13.8, 16.6, 3); g.fill();
    g.fillStyle = P.vest; g.beginPath(); rr(g, -6.1, -7.5, 12.2, 15, 2.5); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(-6.1, -0.5, 8.4, 1);
    if (!rig) pouches(g, P, 3, 3, 3.4);
  } else if (at >= 1) {
    const r = at === 1 ? 5.4 : 6.1;
    g.fillStyle = OUT; g.beginPath(); g.ellipse(-0.3, 0, r + 0.8, 9.4, 0, 0, TAU); g.fill();
    g.fillStyle = P.vest; g.beginPath(); g.ellipse(-0.3, 0, r, 8.6, 0, 0, TAU); g.fill();
    if (at === 1) { g.fillStyle = P.vestHi; g.fillRect(-4.6, -5.2, 8.6, 1.3); g.fillRect(-4.6, 3.9, 8.6, 1.3); }
    else { g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(-5, -3.4); g.lineTo(5, -3.4); g.moveTo(-5.6, 0); g.lineTo(5.6, 0); g.moveTo(-5, 3.4); g.lineTo(5, 3.4); g.stroke(); }
  }
  if (rig === 1) { g.fillStyle = OUT; g.fillRect(3.4, -8.4, 2.6, 16.8); g.fillStyle = P.pouch; g.fillRect(3.9, -7.8, 1.8, 15.6); g.fillStyle = P.vest2; g.fillRect(3.9, -6.6, 2.6, 2.6); g.fillRect(3.9, 4, 2.6, 2.6); }
  else if (rig) {
    g.strokeStyle = P.vest2; g.lineWidth = 1.7; g.beginPath(); g.moveTo(-5.5, -5.4); g.lineTo(4, -6.4); g.moveTo(-5.5, 5.4); g.lineTo(4, 6.4); g.stroke();
    pouches(g, P, at >= 4 ? 4.4 : 3.2, rig === 2 ? 3 : 4, rig === 2 ? 3.2 : 4);
    if (rig === 3) for (const q of [-1, 1]) { g.fillStyle = OUT; g.fillRect(-4.6, q > 0 ? 8.4 : -12, 6.4, 3.6); g.fillStyle = P.pouch; g.fillRect(-4, q > 0 ? 9 : -11.4, 5.2, 2.4); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(-1.6, q > 0 ? 9 : -11.4, 0.6, 2.4); }
    if (plates) { g.strokeStyle = P.vestHi; g.lineWidth = 0.8; g.beginPath(); g.moveTo(2.4, -7); g.lineTo(2.4, 7); g.stroke(); }
  }
  // pack: 1 sling bag, 2 day pack, 3 rucksack with a roll, 4 frame pack
  if (pk === 1) {
    g.strokeStyle = OUT; g.lineWidth = 2; g.beginPath(); g.moveTo(-6, 5.4); g.lineTo(5, -7.4); g.stroke();
    g.strokeStyle = P.pack2; g.lineWidth = 1.2; g.stroke();
    g.fillStyle = OUT; g.beginPath(); rr(g, -11.4, -1.6, 7.2, 9.2, 2.8); g.fill();
    g.fillStyle = P.pack; g.beginPath(); rr(g, -10.7, -0.9, 5.8, 7.8, 2.2); g.fill();
    g.fillStyle = P.pack2; g.fillRect(-10.7, 0.8, 2, 4.6);
  } else if (pk === 2) {
    g.fillStyle = OUT; g.beginPath(); rr(g, -12.8, -7.2, 8.8, 14.4, 3.2); g.fill();
    g.fillStyle = P.pack; g.beginPath(); rr(g, -12.1, -6.5, 7.4, 13, 2.6); g.fill();
    g.fillStyle = P.pack2; g.beginPath(); rr(g, -12.1, -4.8, 3, 9.6, 1.4); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(-8.6, -3.4, 3.6, 0.9); g.fillRect(-8.6, 2.6, 3.6, 0.9);
  } else if (pk >= 3) {
    const l = pk >= 4 ? 3.2 : 0, hw = pk >= 4 ? 9.6 : 8.8;
    g.fillStyle = OUT; g.beginPath(); rr(g, -15.2 - l, -hw, 11.6 + l, hw * 2, 3.4); g.fill();
    g.fillStyle = P.pack; g.beginPath(); rr(g, -14.4 - l, -hw + 0.8, 10 + l, hw * 2 - 1.6, 2.8); g.fill();
    g.fillStyle = P.pack2; g.fillRect(-14.4 - l, -hw + 0.8, 3.4, hw * 2 - 1.6);
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(-10.5 - l, -4.5, 6 + l, 1); g.fillRect(-10.5 - l, 3.5, 6 + l, 1);
    g.fillStyle = 'rgba(255,255,255,0.09)'; g.fillRect(-11 - l, -hw + 0.8, 6.4 + l, 0.8);
    g.fillStyle = OUT; g.beginPath(); rr(g, -17.4 - l, -hw - 1, 5.2, hw * 2 + 2, 2.6); g.fill();
    g.fillStyle = P.roll; g.beginPath(); rr(g, -16.8 - l, -hw - 0.4, 4, hw * 2 + 0.8, 2); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(-16.8 - l, -4, 4, 0.8); g.fillRect(-16.8 - l, 3.2, 4, 0.8);
    if (pk >= 4) {                                 // side pockets and a tin cup on the frame
      for (const q of [-1, 1]) { g.fillStyle = OUT; g.beginPath(); rr(g, -13.6, q > 0 ? hw - 1.2 : -hw - 2.4, 7.6, 3.6, 1.6); g.fill(); g.fillStyle = P.pack2; g.beginPath(); rr(g, -13, q > 0 ? hw - 0.6 : -hw - 1.8, 6.4, 2.4, 1.2); g.fill(); }
      fillCirc(g, -19.4, 5.2, 2.1, OUT); fillCirc(g, -19.4, 5.2, 1.4, '#8d948e');
    }
  }
  if (P.horn) {                                    // slung from the left shoulder to the right hip, over everything else
    g.strokeStyle = OUT; g.lineWidth = 3; g.beginPath(); g.moveTo(6, 5.8); g.quadraticCurveTo(4.4, -2, 1.4, -9); g.stroke();
    g.strokeStyle = P.cups; g.lineWidth = 1.7; g.stroke();
    fogHorn(g, P, 0.8, -9.6, 2.36, 0.8);
  }
}
/** A brass fog horn from above: the mouthpiece at (x, y), the bell k · 34 px away in the direction a. */
function fogHorn(g, P, x, y, a, k) {
  const cone = (o) => { g.beginPath(); g.moveTo(-1 - o, -1.5 - o); g.lineTo(18, -3 - o); g.quadraticCurveTo(27, -4 - o, 33 + o, -9.4 - o); g.lineTo(33 + o, 9.4 + o); g.quadraticCurveTo(27, 4 + o, 18, 3 + o); g.lineTo(-1 - o, 1.5 + o); g.closePath(); };
  g.save();
  g.translate(x, y); g.rotate(a); if (k !== 1) g.scale(k, k);
  g.fillStyle = OUT; cone(1.1); g.fill();
  g.fillStyle = P.horn; cone(0); g.fill();
  g.fillStyle = 'rgba(0,0,0,0.24)'; g.beginPath(); g.moveTo(-1, 0.4); g.lineTo(18, 0.9); g.quadraticCurveTo(27, 1.2, 33, 3.4); g.lineTo(33, 9.4); g.quadraticCurveTo(27, 4, 18, 3); g.lineTo(-1, 1.5); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,246,214,0.5)'; g.beginPath(); g.moveTo(1, -0.9); g.lineTo(18, -2); g.quadraticCurveTo(26, -2.8, 31.4, -6.8); g.lineTo(31, -5); g.quadraticCurveTo(26, -1.8, 18, -1); g.lineTo(1, -0.3); g.closePath(); g.fill();
  g.fillStyle = P.horn2; for (const q of [4, 11, 18]) g.fillRect(q, q > 15 ? -3.1 : -2.5, 1.4, q > 15 ? 6.2 : 5);   // joints of the tube
  g.fillStyle = OUT; g.beginPath(); g.ellipse(33.4, 0, 3.7, 10.6, 0, 0, TAU); g.fill();                     // the mouth, a little open to the sky
  g.fillStyle = P.horn; g.beginPath(); g.ellipse(33.4, 0, 2.8, 9.6, 0, 0, TAU); g.fill();
  g.fillStyle = P.horn2; g.beginPath(); g.ellipse(33.9, 0, 1.7, 7.4, 0, 0, TAU); g.fill();
  g.restore();
}

/** Radius of the head by the class of the helmet, for the light on its edge. */
const headR = (ht, P) => (ht >= 6 ? 7.6 : ht === 5 ? 7.3 : ht === 4 ? 7 : ht === 3 ? 6.5 : ht === 2 ? 6 : ht === 1 ? 5.3 : P.hood ? 6 : 5.2);
function paintHead(g, P, ht, face, sd, stray) {
  const hx = 0.9, r = headR(ht, P);
  g.lineWidth = 1.4; g.strokeStyle = OUT;
  if (ht >= 4) {
    g.fillStyle = OUT; g.fillRect(hx - 3, -r - 0.6, 4.4, r * 2 + 1.2);
    if (ht >= 5) { g.fillStyle = OUT; g.beginPath(); rr(g, hx - r - 1.4, -4, 5, 8, 2); g.fill(); g.fillStyle = P.vest2; g.beginPath(); rr(g, hx - r - 0.7, -3.3, 4, 6.6, 1.5); g.fill(); }   // neck guard
    g.fillStyle = P.helm; g.beginPath(); g.arc(hx, 0, r, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = P.vest2; g.fillRect(hx - 2.4, -r - 0.3, 3.2, 2); g.fillRect(hx - 2.4, r - 1.7, 3.2, 2);
    if (P.stripe) { g.fillStyle = P.stripe; g.fillRect(hx - 5, -1, 7, 2); }
    if (ht >= 6) {                                 // ridge and jaw plates: closed all round
      g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(hx - r + 1, -1.6, r + 2.4, 3.2);
      g.fillStyle = mix(P.helm, '#e6ebe2', 0.32); g.fillRect(hx - r + 1.2, -0.7, r + 2, 1.4);
      g.strokeStyle = 'rgba(0,0,0,0.42)'; g.lineWidth = 0.8; g.beginPath(); g.arc(hx, 0, r - 2.2, 1.9, 4.4); g.stroke();
    } else if (ht === 5) { g.strokeStyle = 'rgba(0,0,0,0.32)'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(hx - 5, -3); g.lineTo(hx + 1.6, -2.2); g.moveTo(hx - 5, 3); g.lineTo(hx + 1.6, 2.2); g.stroke(); }
    if (P.mask) {
      g.fillStyle = P.mask; g.strokeStyle = OUT; g.lineWidth = 1.4; g.beginPath(); g.arc(hx, 0, r - 0.4, -1.3, 1.3); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = '#0b0f0f'; g.lineWidth = 1.1; g.beginPath();
      g.moveTo(hx + 3.6, -3.2); g.lineTo(hx + 5.3, -1.2); g.moveTo(hx + 3.6, 3.2); g.lineTo(hx + 5.3, 1.2); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(hx + 2.2, -0.4, 1, 0.8);
    } else {
      g.strokeStyle = P.visor; g.lineWidth = ht >= 6 ? 2.2 : 2.8; g.beginPath(); g.arc(hx, 0, r - 1.8, -0.95, 0.95); g.stroke();
      g.strokeStyle = ht >= 6 ? 'rgba(196,235,225,0.75)' : 'rgba(160,200,200,0.4)'; g.lineWidth = 0.8; g.beginPath(); g.arc(hx, 0, r - 1.2, -0.6, ht >= 6 ? 0.5 : -0.1); g.stroke();
    }
  } else if (ht >= 2) {
    g.fillStyle = P.helm; g.beginPath(); g.arc(hx, 0, r, 0, TAU); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 0.9; g.beginPath(); g.arc(hx, 0, r - 1.3, 0, TAU); g.stroke();
    if (ht === 3) { g.fillStyle = OUT; g.fillRect(hx + 4.2, -1.6, 3.2, 3.2); g.fillStyle = '#3a4141'; g.fillRect(hx + 4.6, -1.1, 2.2, 2.2); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(hx - 1.5, -r + 0.6, 3, 1.2); g.fillRect(hx - 1.5, r - 1.8, 3, 1.2); }
    else { g.fillStyle = P.capDk; g.fillRect(hx - 4.4, -0.6, 8.6, 1.2); }
  } else if (ht === 1) {
    g.fillStyle = OUT; g.beginPath(); g.ellipse(hx + 4.2, 0, 4, 5, 0, -1.57, 1.57); g.fill();
    g.fillStyle = P.capDk; g.beginPath(); g.ellipse(hx + 4, 0, 3.2, 4.2, 0, -1.57, 1.57); g.fill();
    g.fillStyle = P.cap; g.beginPath(); g.arc(hx, 0, 5.3, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.arc(hx, 0, 1, 0, TAU); g.fill();
  } else if (P.hood) {
    g.fillStyle = P.hood; g.beginPath(); g.arc(hx - 0.4, 0, 6, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = P.skin; g.beginPath(); g.ellipse(hx + 3.4, 0, 2.2, 3.4, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.ellipse(hx + 2.6, 0, 1.2, 3, 0, 0, TAU); g.fill();
  } else {
    g.fillStyle = P.skin; g.beginPath(); g.ellipse(hx + 2.4, 0, 3.1, 3.8, 0, 0, TAU); g.fill(); g.stroke();
    const beanie = stray && (sd >>> 3) % 3 === 0;
    g.fillStyle = beanie ? P.cloth2 : P.hair; g.beginPath(); g.arc(hx - 0.4, 0, 5, 0, TAU); g.fill(); g.stroke();
    if (beanie) { g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 0.8; g.beginPath(); g.arc(hx - 0.4, 0, 3.4, 0, TAU); g.stroke(); }
  }
  if (P.cups && face !== 'muff') {                 // ear defenders: he stands beside the horn all night
    for (const q of [-1, 1]) {
      g.fillStyle = OUT; g.beginPath(); g.ellipse(hx - 0.4, q * (r + 0.4), 4, 2.7, 0, 0, TAU); g.fill();
      g.fillStyle = P.cups; g.beginPath(); g.ellipse(hx - 0.4, q * (r + 0.5), 3.2, 1.9, 0, 0, TAU); g.fill();
      g.fillStyle = P.horn; g.beginPath(); g.ellipse(hx - 0.4, q * (r + 0.9), 1.5, 0.8, 0, 0, TAU); g.fill();
    }
  }
  if (face) paintFace(g, face, hx, r);
}
const lens = (g, x, y, r, c) => {
  const q = g.createRadialGradient(x, y, 0, x, y, r * 3.6);
  q.addColorStop(0, rgba(c, 0.55)); q.addColorStop(0.4, rgba(c, 0.2)); q.addColorStop(1, rgba(c, 0));
  g.fillStyle = q; g.fillRect(x - r * 3.6, y - r * 3.6, r * 7.2, r * 7.2);
  fillCirc(g, x, y, r + 0.7, OUT); fillCirc(g, x, y, r, c); fillCirc(g, x + r * 0.2, y - r * 0.3, r * 0.4, 'rgba(255,255,255,0.8)');
};
/** What is worn on the head besides the helmet. */
function paintFace(g, face, hx, r) {
  const x = hx + r - 0.6;
  switch (face) {
    case 'muff':
      g.strokeStyle = OUT; g.lineWidth = 2.6; g.beginPath(); g.moveTo(hx - 0.6, -r); g.lineTo(hx - 0.6, r); g.stroke();
      g.strokeStyle = '#3a4444'; g.lineWidth = 1.3; g.stroke();
      for (const q of [-1, 1]) { g.fillStyle = OUT; g.beginPath(); g.ellipse(hx, q * (r + 0.5), 3.3, 2.3, 0, 0, TAU); g.fill(); g.fillStyle = '#566362'; g.beginPath(); g.ellipse(hx, q * (r + 0.6), 2.5, 1.5, 0, 0, TAU); g.fill(); }
      fillCirc(g, hx + 0.8, r + 1, 0.6, '#8fe0c4');
      break;
    case 'ear': fillCirc(g, hx, r - 0.4, 1.6, OUT); fillCirc(g, hx, r - 0.4, 0.9, '#c9cfc4'); break;
    case 'gog':
      g.strokeStyle = OUT; g.lineWidth = 2.2; g.beginPath(); g.arc(hx, 0, r - 0.6, 1, 5.28); g.stroke();
      g.strokeStyle = '#4a5453'; g.lineWidth = 1.1; g.stroke();
      g.strokeStyle = OUT; g.lineWidth = 4; g.beginPath(); g.arc(hx, 0, r - 1.4, -0.85, 0.85); g.stroke();
      g.strokeStyle = '#d79a48'; g.lineWidth = 2.4; g.beginPath(); g.arc(hx, 0, r - 1.4, -0.74, 0.74); g.stroke();
      g.strokeStyle = 'rgba(255,240,205,0.7)'; g.lineWidth = 0.8; g.beginPath(); g.arc(hx, 0, r - 0.9, -0.6, -0.15); g.stroke();
      break;
    case 'shield':
      g.strokeStyle = OUT; g.lineWidth = 3.4; g.beginPath(); g.arc(hx + 0.8, 0, r - 0.1, -1.15, 1.15); g.stroke();
      g.strokeStyle = 'rgba(168,205,203,0.75)'; g.lineWidth = 1.9; g.beginPath(); g.arc(hx + 0.8, 0, r - 0.1, -1.05, 1.05); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 0.7; g.beginPath(); g.arc(hx + 0.8, 0, r + 0.3, -0.8, -0.2); g.stroke();
      break;
    case 'mask':
      g.fillStyle = OUT; g.beginPath(); rr(g, x - 2.6, -2.9, 4.8, 5.8, 1.8); g.fill(); g.fillStyle = '#434c4a'; g.beginPath(); rr(g, x - 2, -2.2, 3.5, 4.4, 1.3); g.fill();
      for (const q of [-1, 1]) { fillCirc(g, x + 0.4, q * 3.5, 2.3, OUT); fillCirc(g, x + 0.4, q * 3.5, 1.6, '#76806e'); fillCirc(g, x + 0.4, q * 3.5, 0.6, '#2b3333'); }
      break;
    case 'mono': g.fillStyle = OUT; g.fillRect(x - 2, 0.6, 4.6, 3); g.fillStyle = '#586261'; g.fillRect(x - 1.4, 1.2, 3.2, 1.8); lens(g, x + 2.2, 2.1, 1.1, '#9fdcd2'); break;
    default: {                                    // night eyes, warm ones, the abyss
      const c = face === 'heat' ? '#ff9a5a' : face === 'abyss' ? '#b9a2f0' : '#8dffb0', n = face === 'heat' ? 1 : 2;
      g.fillStyle = OUT; g.fillRect(x - 3, -3.6, 3, 7.2); g.fillStyle = '#3c4645'; g.fillRect(x - 2.4, -3, 1.9, 6);
      for (let i = 0; i < n; i++) { const y = n > 1 ? (i ? 1.9 : -1.9) : 0; g.fillStyle = OUT; g.fillRect(x - 1, y - 1.7, 3.6, 3.4); g.fillStyle = '#4d5957'; g.fillRect(x - 0.6, y - 1.1, 2.8, 2.2); lens(g, x + 2.4, y, 1.25, c); }
    }
  }
}
const FACES = {
  tw_cans: 'muff', tw_valve: 'mask', tw_heat: 'heat', tr_quartz: 'mask',
  ar_muff: 'muff', ar_ear: 'ear', ar_gog: 'gog', ar_shield: 'shield', ar_mask: 'mask', ar_mono: 'mono', ar_nv: 'nv', rx_abysseye: 'abyss',
};
function faceOf(it) {
  if (!it) return '';
  const d = def(it);
  if (d.icon === 'tw_band') return d.fog ? 'mask' : 'gog';
  if (d.icon === 'ar_nv' && d.heat) return 'heat';
  return FACES[d.icon] || (d.heat ? 'heat' : d.nv ? 'nv' : d.flash > 0 ? 'shield' : d.hear > 0 ? 'ear' : d.fog > 0 ? 'mask' : 'gog');   // a drawing without a line above: by what the thing does
}
function paintLeg(g, P) {
  g.lineCap = 'round';
  g.strokeStyle = OUT; g.lineWidth = 5.4; g.beginPath(); g.moveTo(-9, 0); g.lineTo(0, 0); g.stroke();
  g.strokeStyle = P.pants; g.lineWidth = 3.8; g.stroke();
  g.fillStyle = OUT; g.beginPath(); g.ellipse(1.4, 0, 3.9, 2.8, 0, 0, TAU); g.fill();
  g.fillStyle = P.boot; g.beginPath(); g.ellipse(1.4, 0, 3, 2, 0, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(-0.4, -1.3, 3, 0.6);
}

/* ------------------------------------------------------------------------------------------ looks */
const TIER_IDS = { vest_soft: 2, vest_plate: 3, vest_heavy: 4, helm_cap: 1, helm_combat: 3, helm_heavy: 4 };
const tierOf = (n, it) => (typeof n === 'number' ? n : it && it.id ? def(it).tier || TIER_IDS[it.id] || 3 : 0);
const cellsOf = (it) => { const q = it ? def(it).grid : null; return q ? q[0] * q[1] : 0; };
function packOf(a, it) {
  const n = cellsOf(it);
  if (n) return n >= 36 ? 4 : n >= 20 ? 3 : n >= 10 ? 2 : 1;
  return a.packSize >= 2 ? 3 : a.packSize === 1 ? 2 : 0;
}
function rigOf(it) { const n = cellsOf(it); return !n ? 0 : n <= 4 ? 1 : n <= 8 ? 2 : 3; }
const looks = new WeakMap();
const NONE = {}, PN = GP.length;
function sameParts(p, l) { p = p || NONE; for (let i = 0; i < PN; i++) if (p[GP[i]] !== l[i]) return false; return true; }
/** What somebody looks like now: { P, pics …, m gun model }. Built when something he wears or holds has changed. */
function lookOf(a) {
  let l = looks.get(a);
  const w = a.weapons ? a.weapons[a.wi | 0] || null : null, inv = a.inv || NONE;
  if (l && l.gen === gen && l.w === w && l.wc === a.wclass && l.at0 === a.armorTier && l.ht0 === a.helmetTier && l.ps === a.packSize && l.f === a.faction && l.id === a.id && l.k === a.kind
    && l.armor === a.armor && l.helmet === a.helmet && l.aux === a.aux && l.rig === inv.rig && l.pack === inv.backpack && (!w || sameParts(w.p, l.parts))) return l;
  if (!l) { l = { parts: new Array(PN) }; looks.set(a, l); }
  l.gen = gen; l.w = w; l.wc = a.wclass; l.at0 = a.armorTier; l.ht0 = a.helmetTier; l.ps = a.packSize; l.f = a.faction; l.id = a.id; l.k = a.kind;
  l.armor = a.armor; l.helmet = a.helmet; l.aux = a.aux; l.rig = inv.rig; l.pack = inv.backpack;
  for (let i = 0; i < PN; i++) l.parts[i] = w && w.p ? w.p[GP[i]] : undefined;
  l.sd = strHash(a.id);
  l.P = palOf(a);
  l.at = tierOf(a.armorTier, a.armor); l.ht = tierOf(a.helmetTier, a.helmet);
  l.rg = rigOf(inv.rig); l.plates = !!(inv.rig && a.armor === inv.rig); l.pk = packOf(a, inv.backpack); l.face = faceOf(a.aux);
  l.headR = headR(l.ht, l.P);
  l.m = w && w.id ? gunPic(w, a.wclass) : a.wclass ? gunPic(null, a.wclass) : null;
  l.a = dress(l, l.P, false); l.b = null; l.dead = null;
  return l;
}
function dress(l, P, flash) {
  const q = P.horn ? 5 : 0;                        // the horn sticks out behind him
  const beanie = (l.sd >>> 3) % 3 === 0 && l.f === 'stray';
  return {
    P: P,
    torso: pic('t' + P.id + '/' + l.at + l.rg + (l.plates ? 'p' : '') + l.pk, -23 - q, -15.5 - q, 36 + 2 * q, 31 + 2 * q, (g) => paintTorso(g, P, l.at, l.rg, l.plates, l.pk)),
    head: pic('h' + P.id + '/' + l.ht + l.face + (beanie ? 'b' : ''), -9, -10.5, 26, 21, (g) => paintHead(g, P, l.ht, l.face, l.sd, l.f === 'stray')),
    leg: pic('l' + P.id, -12.5, -3.5, 19, 7, (g) => paintLeg(g, P)),
  };
}

/* ------------------------------------------------------------------------------------------ somebody alive */
function arms(g, P, lsx, lsy, rsx, rsy, lhx, lhy, rhx, rhy, band) {
  g.lineCap = 'round';
  g.strokeStyle = OUT; g.lineWidth = 5.6; g.beginPath();
  g.moveTo(lsx, lsy); g.lineTo(lhx, lhy); g.moveTo(rsx, rsy); g.lineTo(rhx, rhy); g.stroke();
  g.strokeStyle = P.cloth2; g.lineWidth = 3.8; g.stroke();
  g.lineCap = 'butt';
  if (band) {
    g.strokeStyle = band; g.lineWidth = 3.9; g.beginPath();
    g.moveTo(lsx + (lhx - lsx) * 0.14, lsy + (lhy - lsy) * 0.14); g.lineTo(lsx + (lhx - lsx) * 0.36, lsy + (lhy - lsy) * 0.36); g.stroke();
  }
  g.lineWidth = 1; g.strokeStyle = OUT; g.fillStyle = P.glove;
  g.beginPath(); g.moveTo(lhx + 2.3, lhy); g.arc(lhx, lhy, 2.3, 0, TAU); g.moveTo(rhx + 2.3, rhy); g.arc(rhx, rhy, 2.3, 0, TAU); g.fill(); g.stroke();
}

export function medPack(g, x, y) {
  g.fillStyle = OUT; g.fillRect(x - 3.6, y - 2.9, 7.2, 5.8);
  g.fillStyle = '#d6d1c2'; g.fillRect(x - 3, y - 2.3, 6, 4.6);
  g.fillStyle = '#3d8b80'; g.fillRect(x - 3, y - 0.6, 6, 1.2); g.fillRect(x - 0.6, y - 2.3, 1.2, 4.6);
}
const KIT = 0, ROLL = 1, JAB = 2, PILL = 3, DRINK = 4, EAT = 5;
const HOWS = new Map();
/** How a remedy is used: from the picture of the item. */
function howOf(it) {
  const id = it && it.id;
  if (!id) return KIT;
  let k = HOWS.get(id);
  if (k === undefined) {
    const d = def(it), i = d.icon || '';
    k = d.type === 'food' ? (d.drink || /jelly/.test(i) ? DRINK : EAT) : /inj|syringe|amp|serum|antidote/.test(i) ? JAB : /pill|blister|tube|drop|inhal|sach/.test(i) ? PILL
      : /wrap|bandage|hemostat|tq|splint|brace|patch/.test(i) ? ROLL : KIT;
    HOWS.set(id, k);
  }
  return k;
}
function remedy(g, how, t) {
  switch (how) {
    case ROLL: fillCirc(g, 9.6, 0, 3.1, OUT); fillCirc(g, 9.6, 0, 2.4, '#e2dccb'); fillCirc(g, 9.6, 0, 0.8, '#8f8a7c'); g.strokeStyle = '#e2dccb'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(9.6, 2.2); g.lineTo(5, 4 + Math.sin(t * 8)); g.stroke(); break;
    case JAB: g.fillStyle = OUT; g.fillRect(5.6, -7.4, 8.6, 3.2); g.fillStyle = '#cfd8d2'; g.fillRect(6.2, -6.8, 6.6, 2); g.fillStyle = '#e0a24a'; g.fillRect(8, -6.8, 2.6, 2); break;
    case PILL: fillCirc(g, 12.8, 0.4, 2, OUT); fillCirc(g, 12.8, 0.4, 1.4, '#e4e0d2'); break;
    case DRINK: g.fillStyle = OUT; g.fillRect(10.4, -2.2, 8.2, 4.4); g.fillStyle = '#6fa3a6'; g.fillRect(12, -1.6, 6, 3.2); g.fillStyle = '#d6d1c2'; g.fillRect(11, -0.9, 1, 1.8); break;
    case EAT: g.fillStyle = OUT; g.fillRect(10.6, -2.4, 5.8, 4.8); g.fillStyle = '#c79c60'; g.fillRect(11.2, -1.8, 4.6, 3.6); break;
    default: medPack(g, 9.8, 0);
  }
}

/* ------------------------------------------------------------------------------------------ on the ground, but alive */
// He lies on his belly, head to +x, on his forearms, the pack on his back and the gun slung across it, in the colours he has on his feet. The dead lie on
// their backs, grey, with the pack beside them: nobody shall take the one for the other.
/** Back, armour and pack of somebody who lies there. */
function paintBack(g, P, at, pk) {
  const trunk = (o) => {
    g.beginPath(); g.moveTo(8.6 + o, 0); g.bezierCurveTo(8.6 + o, -8, 7, -11 - o, 1, -10.6 - o); g.bezierCurveTo(-5, -9.8 - o, -8, -7 - o, -15 - o, -6.4 - o);
    g.lineTo(-15 - o, 6.4 + o); g.bezierCurveTo(-8, 7 + o, -5, 9.8 + o, 1, 10.6 + o); g.bezierCurveTo(7, 11 + o, 8.6 + o, 8, 8.6 + o, 0); g.closePath();
  };
  g.fillStyle = OUT; trunk(0.9); g.fill();
  g.fillStyle = P.cloth; trunk(0); g.fill();
  g.save(); trunk(0); g.clip();
  g.fillStyle = P.pants; g.fillRect(-16, -8, 5.4, 16);
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(-11.4, -8, 1.5, 16);                                    // belt
  g.fillStyle = 'rgba(0,0,0,0.15)'; g.beginPath(); g.ellipse(-3, 5.4, 11, 5.6, -0.1, 0, TAU); g.fill();
  g.restore();
  if (at >= 3) {
    if (at >= 4) shoulders(g, P, at >= 6 ? 6 : 5, at >= 6 ? 3.6 : 3, 10.4, at >= 5);
    g.fillStyle = OUT; g.beginPath(); rr(g, -9.4, -8.4, 16, 16.8, 3); g.fill();
    g.fillStyle = P.vest; g.beginPath(); rr(g, -8.6, -7.6, 14.4, 15.2, 2.4); g.fill();
    g.fillStyle = P.vestHi; g.fillRect(3.6, -6.6, 1.4, 13.2);
    g.fillStyle = 'rgba(0,0,0,0.26)'; g.fillRect(-8.6, -2.6, 12, 0.9); g.fillRect(-8.6, 2.2, 12, 0.9);
  } else if (at) {
    g.fillStyle = OUT; g.beginPath(); g.ellipse(-0.6, 0, 7.6, 9.2, 0, 0, TAU); g.fill();
    g.fillStyle = P.vest; g.beginPath(); g.ellipse(-0.6, 0, 6.8, 8.4, 0, 0, TAU); g.fill();
  }
  if (!pk) return;
  const w = [0, 8, 10.4, 12.6, 15.4][pk], h = [0, 9.4, 12.6, 15, 16.4][pk], x = 3.8 - w;                 // from the shoulders down
  g.strokeStyle = OUT; g.lineWidth = 2.4; g.beginPath(); g.moveTo(6.6, -6.4); g.lineTo(1, -4.4); g.moveTo(6.6, 6.4); g.lineTo(1, 4.4); g.stroke();
  g.strokeStyle = P.pack2; g.lineWidth = 1.4; g.stroke();
  g.fillStyle = OUT; g.beginPath(); rr(g, x - 0.8, -h / 2 - 0.8, w + 1.6, h + 1.6, 3.2); g.fill();
  g.fillStyle = P.pack; g.beginPath(); rr(g, x, -h / 2, w, h, 2.6); g.fill();
  g.fillStyle = P.pack2; g.beginPath(); rr(g, x + w - 3.8, -h / 2, 3.8, h, 1.6); g.fill();               // the flap
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(x, -h * 0.26, w - 3.8, 0.9); g.fillRect(x, h * 0.26 - 0.9, w - 3.8, 0.9);
  if (pk >= 3) { g.fillStyle = OUT; g.beginPath(); rr(g, x - 4.4, -h / 2 + 0.6, 4.8, h - 1.2, 2.2); g.fill(); g.fillStyle = P.roll; g.beginPath(); rr(g, x - 3.7, -h / 2 + 1.3, 3.4, h - 2.6, 1.6); g.fill(); }
}
/** Limbs as a line through three points, with the hand or the boot at its end. */
function limb(g, wide, c, x0, y0, x1, y1, x2, y2) {
  g.lineCap = g.lineJoin = 'round';
  g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineTo(x2, y2);
  g.strokeStyle = OUT; g.lineWidth = wide + 1.8; g.stroke();
  g.strokeStyle = c; g.lineWidth = wide; g.stroke();
}
/** He lies there: one arm stretched out, the other hand pressed to his side; when he crawls, elbows and knees take turns. */
function crawler(g, a, l, D, x, y, t) {
  const P = D.P, moving = !!a.moving, r0 = fin(a.r, 12), still = calm() && !moving;
  if (!(t - l.lay >= 0 && t - l.lay < 0.5)) l.fell = t;                                                  // (a guest's clock may be set back)
  l.lay = t;
  const q = clamp((t - l.fell) / 0.28, 0, 1), k = (r0 > 0 ? r0 : 12) / 12 * 0.94 * (0.8 + 0.2 * q);     // he drops
  const s = still ? 0 : Math.sin(t * (moving ? 6.4 : 1.8) + (l.sd & 1023) * 0.006136);
  g.translate(x, y); g.scale(k, k); g.rotate(fin(a.face, 0) + (moving ? s * 0.07 : 0));
  g.fillStyle = 'rgba(0,0,0,0.32)'; g.beginPath(); g.ellipse(-5, 1.6, 25, 13, 0, 0, TAU); g.fill();
  for (const u of [-1, 1]) {                                                                              // legs: the knee opposite the arm that reaches comes up
    const v = moving ? u * s : u < 0 ? 0.55 : -0.7, up = Math.max(0, v), fx = -30 + v * 4.6, fy = u * (6.4 + up * 2);
    limb(g, 4.6, P.pants, -12, u * 3.6, -20.5 + v * 3.6, u * (5.6 + up * 5), fx, fy);
    g.fillStyle = OUT; g.beginPath(); g.ellipse(fx - 2.2, fy, 4, 2.9, 0, 0, TAU); g.fill();
    g.fillStyle = P.boot; g.beginPath(); g.ellipse(fx - 2.2, fy, 3.1, 2.1, 0, 0, TAU); g.fill();
  }
  for (const u of [-1, 1]) {
    const v = moving ? -u * s : 0, on = moving || u < 0, sy = u * 8.6;
    const ex = on ? 10.5 + v * 3 : -1.5, ey = u * (on ? 13.4 : 14.8), hx = on ? 19 + v * 5.4 + (moving ? 0 : s * 0.7) : 5, hy = u * (on ? 8.4 : 11.4);
    limb(g, 4, P.cloth2, 3.6, sy, ex, ey, hx, hy);
    if (P.band) { g.lineCap = 'butt'; g.strokeStyle = P.band; g.lineWidth = 4.1; g.beginPath(); g.moveTo(3.6 + (ex - 3.6) * 0.2, sy + (ey - sy) * 0.2); g.lineTo(3.6 + (ex - 3.6) * 0.8, sy + (ey - sy) * 0.8); g.stroke(); }   // on both arms
    g.fillStyle = P.glove; g.strokeStyle = OUT; g.lineWidth = 1; g.beginPath(); g.arc(hx, hy, 2.4, 0, TAU); g.fill(); g.stroke();
  }
  put(g, D.back || (D.back = pic('b' + P.id + '/' + l.at + l.pk, -19, -16, 30, 32, (c) => paintBack(c, P, l.at, l.pk))));
  if (l.m) { g.save(); g.translate(3, 6.4); g.rotate(2.86); put(g, l.m.pic); g.restore(); }
  g.translate(12.4 + (moving ? 0.8 : 0), moving ? -s * 0.6 : 0.8); g.rotate(moving ? -s * 0.12 : 0.24);    // he keeps his head low
  put(g, D.head);
}

function actorBody(g, a, x, y, t) {
  const l = lookOf(a), hurt = fin(a.hurtT, 99);
  const D = hurt >= 0 && hurt < 0.12 ? l.b || (l.b = dress(l, l.P.flash)) : l.a, P = D.P;
  if (a.down) { crawler(g, a, l, D, x, y, t); return; }
  const sneak = !!a.sneaking, moving = !!a.moving, fit = a.fit, lame = moving && fit && fit.legs > 0 ? fit.legs : 0;
  const sprint = !!a.sprinting && moving && !lame;
  const r0 = fin(a.r, 12), helps = a.doing === 'help', treat = (a.heal || helps) && !sprint;
  const k = (r0 > 0 ? r0 : 12) / 12 * (sneak ? 0.9 : treat && !moving ? 0.94 : 1);
  let face = fin(a.face, 0);
  const aim = fin(a.aim, face), sd = l.sd;
  const amp = moving ? (sprint ? 8.5 : sneak ? 3.6 : 6) : 0, freq = lame ? 7.5 : sprint ? 15.5 : sneak ? 7 : 11;
  const ph = t * freq + (sd & 1023) * 0.006136, st = Math.sin(ph);
  // a broken leg: the good one steps, the other is dragged after it and the body drops onto it
  const bad = lame ? (a.body && a.body.frac && a.body.frac.legL ? -1 : 1) : 0, dip = lame ? Math.max(0, st) : 0;
  g.translate(x, y);
  if (k !== 1) g.scale(k, k);
  g.fillStyle = 'rgba(0,0,0,0.30)'; g.beginPath(); g.ellipse(2.2 + dip, 3.2 + dip, 12.5, 11, 0, 0, TAU); g.fill();
  // legs (stride along the movement direction; backpedal keeps hips facing forward)
  let legA = face, back = 1;
  const vx = fin(a.vx, 0), vy = fin(a.vy, 0);
  if (moving && vx * vx + vy * vy > 1) {
    legA = Math.atan2(vy, vx);
    const d = wrapAngle(legA - face);
    if (d > 1.9 || d < -1.9) { legA += Math.PI; back = -1; }
  }
  const sw = st * amp * back;
  g.rotate(legA);
  let fl = sneak ? sw * 0.8 - 1 : sw, fr = sneak ? -sw * 0.8 - 1 : -sw, sl = -4.4, sr = 4.4;
  if (treat && !moving) { fl = 3; fr = -5; sl = -5; }                         // down on one knee
  if (bad > 0) { fr = fr * 0.3 - 4; sr = 5.8; fl *= 1.15; } else if (bad < 0) { fl = fl * 0.3 - 4; sl = -5.8; fr *= 1.15; }
  g.translate(fl, sl); put(g, D.leg); g.translate(fr - fl, sr - sl); put(g, D.leg); g.translate(-fr, -sr);
  if (bad) { g.translate(-dip * 1.4, bad * dip * 2.2); }
  g.rotate(-legA);
  if (bad) face += bad * (dip - 0.3) * 0.14;
  const lightW = -2.356;
  g.rotate(face);
  put(g, D.torso);
  g.strokeStyle = RIM; g.lineWidth = 1.1; g.beginPath(); g.ellipse(-0.6, 0, 6.8, 10.4, 0, lightW - face - 0.75, lightW - face + 0.75); g.stroke();
  if (a.bleed > 0) {                                                            // the wound shows through the clothes
    const u = (sd >>> 5) & 1 ? 1 : -1;
    g.fillStyle = 'rgba(152,30,22,0.85)'; g.beginPath(); g.ellipse(-3.4, u * 7.4, 2.6, 1.9 + Math.min(1.4, a.bleed * 0.4), 0.5, 0, TAU); g.ellipse(-0.4, u * 9, 1.3, 1.1, 0, 0, TAU); g.fill();
  }
  g.rotate(-face);
  // weapon + arms in the aim frame
  const d = face - aim, cd = Math.cos(d), sn = Math.sin(d);
  const lsx = 0.4 * cd + 9.6 * sn, lsy = 0.4 * sn - 9.6 * cd;   // left shoulder (0.4,-9.6) in face frame
  const rsx = 0.4 * cd - 9.6 * sn, rsy = 0.4 * sn + 9.6 * cd;   // right shoulder (0.4, 9.6)
  g.rotate(aim);
  const m = a.swing > 0 ? null : l.m, pistol = m && m.cls === 'pistol';
  let lhx, lhy, rhx, rhy, gx = 0, gy = 0, wr = 0;
  if (m) {
    let sx = m.sup, sy = 0, e = 0;
    gx = m.grip[0]; gy = m.grip[1];
    if (a.heal || helps) { wr = 1.1; gx -= 3; gy += 1.5; }
    else if (a.toss) { wr = pistol ? -0.9 : -0.55; gx -= 4; gy -= 5; }
    else if (a.reload) {
      const tot = fin(a.reload.total, 1) || 1;
      e = Math.sin(Math.min(1, Math.max(0, fin(a.reload.t, 0) / tot)) * Math.PI);
      wr = 0.5 * e; gx -= 2 * e; sx += (1.5 - sx) * e; sy = -3.6 * e;
    } else if (sprint) { wr = -0.72; gx -= 3; gy -= 0.5; } else if (a.swap) { wr = 0.8; gx -= 2; }
    else if (a.blindT > 0) { wr = 0.5; gx -= 2; gy += 2; }
    const cw = Math.cos(wr), sw2 = Math.sin(wr);
    g.translate(gx, gy); g.rotate(wr);
    put(g, m.pic);
    if (e > 0.55) { g.fillStyle = OUT; g.fillRect(sx - 1.8, sy - 3.4, 3.6, 4.4); g.fillStyle = IRON2; g.fillRect(sx - 1.2, sy - 2.8, 2.4, 3.2); }
    g.rotate(-wr); g.translate(-gx, -gy);
    if (pistol) { lhx = gx + 0.6 * cw + 1.6 * sw2; lhy = gy + 0.6 * sw2 - 1.6 * cw; rhx = gx - 1.1 * sw2; rhy = gy + 1.1 * cw; }
    else { lhx = gx + sx * cw - sy * sw2; lhy = gy + sx * sw2 + sy * cw; rhx = gx - 0.9 * sw2; rhy = gy + 0.9 * cw; }
  } else { const s = moving ? st * 3.2 : 0; lhx = 4 + s; lhy = -8.8; rhx = 4 - s; rhy = 8.8; }
  if (a.swing > 0) {
    const t = calm() ? .46 : clamp(1 - a.swing / SWING, 0, 1), arc = 1.15 - 2.2 * t * t * (3 - 2 * t);
    const arm = 13 + 4 * Math.sin(t * Math.PI);
    rhx = arm * Math.cos(arc); rhy = 3 + arm * Math.sin(arc);
    arms(g, P, lsx, lsy, rsx, rsy, 6, -9, rhx, rhy, P.band);
    g.save(); g.translate(rhx, rhy); g.rotate(arc - .28);
    g.fillStyle = '#594837'; g.fillRect(-4, -1.6, 8, 3.2);
    g.fillStyle = '#95b5bc'; g.beginPath(); g.moveTo(3, -2); g.lineTo(17, -1); g.lineTo(13, 2); g.lineTo(3, 2); g.fill();
    g.strokeStyle = '#ecfff8'; g.lineWidth = .9; g.beginPath(); g.moveTo(4, 1.5); g.lineTo(13, 1.5); g.lineTo(17, -1); g.stroke();
    g.restore();
  } else if (a.heal || helps) {
    const how = helps ? ROLL : howOf(a.heal.it), u = calm() ? 0 : Math.sin(t * 7);
    const near = how >= PILL ? -2.6 + u * 0.8 : 0;                               // to the mouth, or at work on the wound
    if (how === JAB) { lhx = 4; lhy = -7; rhx = 9.4; rhy = -3.4 + u * 0.5; }
    else if (how >= PILL) { lhx = 6; lhy = -8; rhx = 12 + near; rhy = 3; }
    else { lhx = 8.2 + u * 1.3; lhy = -2.8; rhx = 8.2 - u * 1.3; rhy = 2.8; }
    arms(g, P, lsx, lsy, rsx, rsy, lhx, lhy, rhx, rhy, P.band);
    if (near) { g.translate(near, 0); remedy(g, how, t); g.translate(-near, 0); } else remedy(g, how, t);
  } else if (a.toss) {
    // the arm goes far back, then comes over
    const q = clamp(fin(a.toss.t, 0) / (fin(a.toss.total, 1) || 1), 0, 1), w = q < 0.72 ? 1 : 1 - (q - 0.72) / 0.28, aa = 0.35 + 1.75 * w * Math.min(1, q * 4 + 0.25);
    rhx = Math.cos(aa) * 16; rhy = Math.sin(aa) * 15 + 3;
    arms(g, P, lsx, lsy, rsx, rsy, lhx, lhy, rhx, rhy, P.band);
    if (a.toss.it) drawThrowable(g, def(a.toss.it), rhx + 2.4, rhy + 1, aa - 1.2, 0.72);
  } else if (a.blindT > 0) arms(g, P, lsx, lsy, rsx, rsy, 7.4, -2.4, rhx, rhy, P.band);   // a hand before the eyes
  else arms(g, P, lsx, lsy, rsx, rsy, lhx, lhy, rhx, rhy, P.band);
  g.rotate(-aim);
  g.rotate(face);
  put(g, D.head);
  g.strokeStyle = RIM; g.lineWidth = 1; g.beginPath(); g.arc(0.9, 0, l.headR - 0.9, lightW - face - 0.9, lightW - face + 0.9); g.stroke();
}

/**
 * Draw a living actor at a.x, a.y. Reads faction, face, aim, moving, sprinting, sneaking, vx, vy, r, weapons/wi (or wclass),
 * armor, helmet, aux, inv.rig, inv.backpack (or armorTier, helmetTier, packSize), reload, heal, toss, swap, bleed, fit, blindT, hurtT.
 * Never throws.
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} a actor
 * @param {number} t time in seconds (animation clock)
 */
export function drawActor(ctx, a, t) {
  if (!ctx || !a) return;
  const x = fin(a.x, NaN), y = fin(a.y, NaN);
  if (x !== x || y !== y) return;
  ctx.save();
  try { actorBody(ctx, a, x, y, fin(t, 0)); } catch (e) { warn(e); } finally { ctx.restore(); }
}

const tipAt = { x: 0, y: 0, ang: 0 };
/** End of the barrel of the gun in hand, in world px (the same object every time), or null: nothing in hand. */
export function muzzleOf(a) {
  const m = lookOf(a).m;
  if (!m) return null;
  const k = fin(a.r, 12) / 12 * (a.sneaking ? 0.9 : 1), c = Math.cos(a.aim), s = Math.sin(a.aim), u = (m.grip[0] + m.tip) * k, v = m.grip[1] * k;
  tipAt.x = a.x + c * u - s * v; tipAt.y = a.y + s * u + c * v; tipAt.ang = a.aim;
  return tipAt;
}
/** Colour of the laser on the gun in hand, '' without one. */
export function laserOf(a) { const w = a.weapons ? a.weapons[a.wi | 0] : null; return w && w.p ? beamOf(w.p) : ''; }

/* ------------------------------------------------------------------------------------------ the dead */
const POSE_LH = [[7, -17], [17, -8], [-5, -12.5]];
const POSE_RH = [[10, 15], [1, 14.5], [3, 15]];
export function fallen(g, P, at, ht, pk, sd) {
  g.fillStyle = 'rgba(0,0,0,0.28)'; g.beginPath(); g.ellipse(-3, 2, 20, 12.5, 0, 0, TAU); g.fill();
  const pose = sd % 3;
  const la = pose === 0 ? 0.3 : pose === 1 ? 0.12 : 0.42, lb = pose === 2 ? 0.05 : 0.22;
  // legs
  for (let s = -1; s <= 1; s += 2) {
    const sp = s < 0 ? la : lb;
    const fx = -6 - 15 * Math.cos(sp), fy = s * (3.2 + 15 * Math.sin(sp));
    g.lineCap = 'round';
    g.strokeStyle = OUT; g.lineWidth = 6; g.beginPath(); g.moveTo(-5, s * 3.2); g.lineTo(fx, fy); g.stroke();
    g.strokeStyle = P.pants; g.lineWidth = 4.2; g.stroke();
    g.fillStyle = OUT; g.beginPath(); g.ellipse(fx - 1.2, fy, 3.2, 2.7, sp * s, 0, TAU); g.fill();
    g.fillStyle = P.boot; g.beginPath(); g.ellipse(fx - 1.2, fy, 2.4, 1.9, sp * s, 0, TAU); g.fill();
  }
  // arms
  const lh = POSE_LH[pose], rh = POSE_RH[pose];
  g.strokeStyle = OUT; g.lineWidth = 5.6; g.beginPath(); g.moveTo(4, -7.5); g.lineTo(lh[0], lh[1]); g.moveTo(4, 7.5); g.lineTo(rh[0], rh[1]); g.stroke();
  g.strokeStyle = P.cloth2; g.lineWidth = 3.8; g.stroke();
  g.lineCap = 'butt';
  g.lineWidth = 1; g.strokeStyle = OUT; g.fillStyle = P.glove;
  g.beginPath(); g.arc(lh[0], lh[1], 2.2, 0, TAU); g.fill(); g.stroke();
  g.beginPath(); g.arc(rh[0], rh[1], 2.2, 0, TAU); g.fill(); g.stroke();
  // pack under / beside the body
  if (pk >= 3) { g.fillStyle = OUT; g.beginPath(); rr(g, -11, -18, 15, 10.5, 3); g.fill(); g.fillStyle = P.pack; g.beginPath(); rr(g, -10.3, -17.3, 13.6, 9, 2.4); g.fill(); g.fillStyle = P.pack2; g.fillRect(-10.3, -17.3, 13.6, 2.6); }
  else if (pk) { g.fillStyle = OUT; g.beginPath(); rr(g, -9, -15, 12, 7, 2.5); g.fill(); g.fillStyle = P.pack; g.beginPath(); rr(g, -8.3, -14.3, 10.6, 5.6, 2); g.fill(); }
  if (P.horn) fogHorn(g, P, 6, 13, 3.02, 0.72);   // fell down beside him
  // torso
  g.lineWidth = 1.5; g.strokeStyle = OUT; g.fillStyle = P.cloth;
  g.beginPath(); g.ellipse(0, 0, 8.6, 9.8, 0, 0, TAU); g.fill(); g.stroke();
  if (at >= 5) shoulders(g, P, 4.6, 3, 9, true);
  if (at >= 3) { g.fillStyle = OUT; g.beginPath(); rr(g, -6.4, -7.4, 12.8, 14.8, 2.6); g.fill(); g.fillStyle = P.vest; g.beginPath(); rr(g, -5.7, -6.7, 11.4, 13.4, 2.2); g.fill(); }
  else if (at >= 1) { g.fillStyle = P.vest; g.beginPath(); g.ellipse(0, 0, 6.4, 7.6, 0, 0, TAU); g.fill(); }
  g.fillStyle = 'rgba(0,0,0,0.15)'; g.beginPath(); g.ellipse(-2.5, 2, 5, 6, 0, 0, TAU); g.fill();
  // head (turned slightly)
  const hy = pose === 1 ? -1.5 : 1.2;
  g.lineWidth = 1.3; g.strokeStyle = OUT;
  if (ht >= 2) { g.fillStyle = P.helm; g.beginPath(); g.arc(12.2, hy, ht >= 5 ? 6.8 : ht >= 4 ? 6.4 : 5.8, 0, TAU); g.fill(); g.stroke(); if (P.mask) { g.fillStyle = P.mask; g.beginPath(); g.arc(12.2, hy, 5.8, -1.2 + 0.3, 1.2 + 0.3); g.closePath(); g.fill(); } }
  else {
    g.fillStyle = P.skin; g.beginPath(); g.arc(12, hy, 4.8, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = ht === 1 ? P.cap : (P.hood || P.hair); g.beginPath(); g.arc(12.6, hy, 4.6, -1.9, 1.9, true); g.closePath(); g.fill();
  }
}

/**
 * Draw a dead actor: a fallen, desaturated figure (no gore). Uses a.face (fall direction),
 * a.id (pose variation) and a.deathT (seconds since death, for a short settle). Never throws.
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} a actor
 * @param {number} t time in seconds
 */
export function drawCorpse(ctx, a, t) {
  if (!ctx || !a) return;
  const x = fin(a.x, NaN), y = fin(a.y, NaN);
  if (x !== x || y !== y) return;
  ctx.save();
  try {
    const l = lookOf(a), sd = l.sd, r0 = fin(a.r, 12), k = (r0 > 0 ? r0 : 12) / 12;
    const dt = fin(a.deathT, 9), settle = dt < 0.3 ? 0.82 + 0.18 * (dt / 0.3) : 1;
    if (!l.dead) { const P = l.P.dead, q = P.horn ? 4 : 0; l.dead = pic('c' + P.id + '/' + l.at + l.ht + l.pk + sd % 3, -26 - q, -21 - q, 47 + 2 * q, 42 + 2 * q, (g) => fallen(g, P, l.at, l.ht, l.pk, sd)); }
    ctx.translate(x, y);
    ctx.rotate(fin(a.face, 0) + Math.PI + (((sd >>> 8) & 255) / 255 - 0.5) * 1.1);
    ctx.scale(k * settle, k * settle);
    put(ctx, l.dead);
  } catch (e) { warn(e); } finally { ctx.restore(); }
}
/** Palette of a body found lying (container kind 'body'). */
export const FALLEN = PAL_CIV.dead;
