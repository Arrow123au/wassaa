/**
 * The voice of a gun: how one of the fourteen recorded sets becomes the sound of this very gun (docs/SOUNDS.md).
 *
 * - voiceOf(definition) derives it from the data alone: the caliber decides weight and loudness, the platform (fam) the character, the
 *   barrel, the noise, the damage, the rate of fire and the trait move it, and a last little comes from the name. A gun that is added
 *   tomorrow has a voice of its own without a line here; HAND is for the few that deserve one made by hand.
 * - render() mixes a voice out of two recordings into one buffer. That happens once per gun and variant, never per shot: in the raid a
 *   shot costs as many audio nodes as the plain recording did.
 * - Loudness and bass are not hoped for but set: every buffer is measured while it is made and brought to the level of its caliber.
 *
 * Pure functions, no Web Audio, no clock, no random numbers (tools/guncheck.mjs, tests/gunvoice.test.mjs).
 */
import { CALIBERS, FAMILIES, WCLASS } from '../data/gunsys.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const own = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);

/**
 * Calibers, light to heavy. lvl: loudest 100 ms of a shot next to the gun (LUFS, before the compressor) · low: its bass (below 200 Hz)
 * against that (dB) · hi: treble (dB) · f: where the thump of the blast ends (Hz) · tail, brass: rate of the echo and of the falling case ·
 * rec: recording and its rate when neither platform nor class knows better
 */
export const CAL_VOICE = {
  '22':   { lvl: -19,   low: -16.5, hi: 1, f: 150, tail: 1.14, brass: 1.34, rec: ['smg', 1.2] },
  '57':   { lvl: -16.9, low: -15.5, hi: 2, f: 128, tail: 1.1,  brass: 1.2,  rec: ['smg', 1.12] },
  '9mm':  { lvl: -16,   low: -12.8, hi: 0.3, f: 112, tail: 1.06, brass: 1.14, rec: ['smg', 1] },
  '45':   { lvl: -15,   low: -9.9,  hi: -1, f: 84,  tail: 1,    brass: 1.06, rec: ['pistol_heavy', 0.98] },
  '545':  { lvl: -14.4, low: -13.4, hi: 1, f: 108, tail: 1.05, brass: 1.06, rec: ['rifle_light', 1.05] },
  '357':  { lvl: -14.2, low: -11, hi: -0.3, f: 88,  tail: 1,    brass: 1.08, rec: ['revolver', 0.98] },
  '556':  { lvl: -13.8, low: -11.1, hi: 0.6, f: 100, tail: 1.03, brass: 1.02, rec: ['rifle_light', 0.99] },
  '762s': { lvl: -13,   low: -10.7, hi: -0.4, f: 84,  tail: 0.98, brass: 0.98, rec: ['rifle_mid', 1] },
  '68':   { lvl: -12.3, low: -7.8,  hi: 0, f: 80,  tail: 0.96, brass: 0.96, rec: ['lmg', 1] },
  '20g':  { lvl: -11.9, low: -8.6,  hi: 0.8, f: 76,  tail: 0.98, brass: 1.12, rec: ['shotgun_semi', 1.1] },
  '762':  { lvl: -11.5, low: -8.3,  hi: -0.3, f: 72,  tail: 0.93, brass: 0.92, rec: ['rifle_heavy', 1] },
  '12g':  { lvl: -10.9, low: -7.8,  hi: -0.6, f: 64,  tail: 0.92, brass: 1,    rec: ['shotgun_semi', 1] },
  '86':   { lvl: -9.9,  low: -7,    hi: -0.3, f: 58,  tail: 0.88, brass: 0.84, rec: ['sniper', 0.94] },
  '127':  { lvl: -8.4,  low: -5,    hi: -1, f: 46,  tail: 0.82, brass: 0.68, rec: ['antimat', 1] },
};

/** Classes: lvl, low on top of the caliber (dB) · b, mb: second recording that glues the class together, and how much of it */
const CLASS_VOICE = {
  pistol:  { lvl: 0.5,  low: -0.6, b: 'pistol', mb: 0.3 },
  smg:     { lvl: 0,    low: 0,    b: 'smg', mb: 0.3 },
  shotgun: { lvl: 0,    low: 0,    b: 'shotgun', mb: 0.35 },
  rifle:   { lvl: 0,    low: 0,    b: 'rifle_light', mb: 0.3 },
  dmr:     { lvl: 0.4,  low: 0.2,  b: 'dmr', mb: 0.35 },
  sniper:  { lvl: 0.8,  low: 0.5,  b: 'sniper', mb: 0.35 },
  lmg:     { lvl: -0.4, low: 0.4,  b: 'lmg', mb: 0.4 },
};

/**
 * Platforms. rec: caliber → [recording, rate] (* = every other) · b, mb: second recording · p: pitch · f, g: the note the receiver rings on
 * (Hz) and how much (dB) · hi: treble (dB) · low: bass (dB) · snap: how sharp the first instant is (dB) · dry: how fast the sound dies
 * (1 = as recorded, above: faster) · mech: [rate, loudness] of the action · tail: loudness of the echo
 */
const FAM_VOICE = {
  // pistols
  hnd: { rec: { '45': ['pistol_heavy', 0.98], '357': ['pistol_heavy', 1.03], '*': ['pistol', 1] },        b: 'smg_heavy', mb: 0.4, p: 0.97, f: 540,  g: 5,    hi: -1,   low: 0.6,  snap: 1,   dry: 1,   mech: [1, 1],      tail: 1 },
  kwz: { rec: { '45': ['pistol_heavy', 1.1], '*': ['smg', 1.08] },        b: 'pistol', mb: 0.3,     p: 1.08, f: 1500, g: 4.5,  hi: 2.5,  low: -1.4, snap: 4,   dry: 1.7, mech: [1.18, 0.8], tail: 0.8 },
  rvl: { rec: { '45': ['revolver', 0.94], '22': ['revolver', 1.25], '*': ['revolver', 1] },      b: 'rifle_mid', mb: 0.4,  p: 0.97, f: 420,  g: 4,    hi: -0.5, low: 1,    snap: 2,   dry: 0.9, mech: [0.9, 1.2],  tail: 1.25 },
  gul: { rec: { '45': ['smg_heavy', 1.06], '*': ['pistol', 1.06] },     b: 'rifle_light', mb: 0.45, p: 1.03, f: 2400, g: 5.5, hi: 2.5, low: -0.6, snap: 2,   dry: 1.1, mech: [1.08, 0.9], tail: 1.1 },
  // submachine guns
  wsp: { rec: { '45': ['smg_heavy', 1.06], '357': ['revolver', 1.1], '762s': ['rifle_mid', 1.12], '*': ['smg', 1.03] },        b: 'pistol', mb: 0.3,     p: 1.05, f: 1900, g: 4,    hi: 2,    low: -0.8, snap: 3,   dry: 1.5, mech: [1.15, 1.1], tail: 0.85 },
  trn: { rec: { '45': ['smg_heavy', 0.95], '357': ['smg_heavy', 1.04], '762s': ['rifle_mid', 1.02], '*': ['smg', 0.96] },        b: 'smg_heavy', mb: 0.5,  p: 0.94, f: 460,  g: 5,    hi: -3.5, low: 0.8,  snap: -1,  dry: 1.2, mech: [0.95, 1.3], tail: 0.8 },
  tob: { rec: { '45': ['pistol_heavy', 1.04], '357': ['revolver', 1.02], '762s': ['lmg', 1.1], '*': ['pistol', 1.04] },     b: 'rifle_light', mb: 0.5, p: 1.02, f: 1150, g: 6,    hi: 1.5,  low: 0,    snap: 1.5, dry: 1,   mech: [1.05, 1],   tail: 1.1 },
  // shotguns
  mul: { b: 'rifle_heavy', mb: 0.35,         p: 0.96, f: 330,  g: 4,    hi: -1.5, low: 1,    snap: 1,   dry: 0.9, mech: [0.95, 1.1], tail: 1.1 },
  cor: { b: 'rifle_mid', mb: 0.45,           p: 1.05, f: 1150, g: 4,    hi: 1.5,  low: -0.8, snap: 2.5, dry: 1.3, mech: [1.1, 1],    tail: 0.95 },
  // rifles
  kes: { rec: { '545': ['rifle_light', 1.05], '556': ['rifle_light', 1], '762s': ['rifle_light', 0.9], '68': ['dmr', 1.1], '762': ['dmr', 1], '*': null }, b: 'dmr', mb: 0.25,
    p: 1.02, f: 2100, g: 3.5, hi: 2, low: -0.5, snap: 2, dry: 1.1, mech: [1.06, 1], tail: 1 },
  kum: { rec: { '545': ['rifle_mid', 1.14], '556': ['rifle_mid', 1.1], '762s': ['rifle_mid', 1], '68': ['rifle_mid', 0.94], '762': ['rifle_mid', 0.9], '*': null }, b: 'shotgun_semi', mb: 0.35,
    p: 0.97, f: 520, g: 5, hi: -1, low: 1, snap: 0, dry: 0.9, mech: [0.9, 1.3], tail: 1.1 },
  vul: { rec: { '545': ['lmg', 1.12], '556': ['lmg', 1.08], '762s': ['lmg', 1], '68': ['sniper', 1.14], '762': ['rifle_heavy', 1], '*': null }, b: 'sniper', mb: 0.4,
    p: 0.95, f: 300, g: 3.5, hi: 0.5, low: 1.2, snap: 1, dry: 0.75, mech: [0.88, 1.05], tail: 1.3 },
  yad: { rec: { '545': ['rifle_light', 1.1], '556': ['rifle_light', 1.05], '762s': ['rifle_mid', 1.08], '68': ['lmg', 1.1], '762': ['lmg', 1], '*': null }, b: 'pistol_heavy', mb: 0.5,
    p: 1.05, f: 1250, g: 5, hi: -0.5, low: 0.2, snap: 4, dry: 1.7, mech: [1.12, 1.15], tail: 0.85 },
  // marksman's rifles
  she: { rec: { '545': ['rifle_light', 1], '556': ['rifle_light', 0.95], '762s': ['rifle_mid', 1], '*': ['dmr', 1.05] }, b: 'rifle_light', mb: 0.3,
    p: 1.04, f: 1800, g: 4, hi: 1.5, low: -0.6, snap: 2.5, dry: 1.3, mech: [1.05, 1], tail: 1 },
  her: { rec: { '545': ['dmr', 1.15], '556': ['dmr', 1.1], '762s': ['lmg', 0.96], '68': ['rifle_heavy', 1.02], '*': ['rifle_heavy', 0.95] }, b: 'sniper', mb: 0.5,
    p: 0.95, f: 380, g: 3.5, hi: -0.5, low: 1, snap: 0.5, dry: 0.75, mech: [0.92, 1.05], tail: 1.3 },
  // rifles with a bolt
  owl: { rec: { '22': ['rifle_light', 1.22], '556': ['dmr', 1.1], '762s': ['rifle_heavy', 1.04], '68': ['sniper', 1.08], '*': ['sniper', 1] }, b: 'dmr', mb: 0.35,
    p: 1.03, f: 1400, g: 3.5, hi: 1.5, low: -0.5, snap: 2, dry: 1.1, mech: [1.05, 1], tail: 1.1 },
  orc: { rec: { '127': ['antimat', 1], '86': ['antimat', 1.18], '*': ['antimat', 1.28] }, b: 'shotgun', mb: 0.35,
    p: 0.95, f: 230, g: 3, hi: -1, low: 1, snap: 0, dry: 0.8, mech: [0.88, 1.15], tail: 1.3 },
  // machine guns
  wal: { rec: { '545': ['rifle_light', 0.97], '556': ['lmg', 1.06], '762s': ['lmg', 0.98], '68': ['lmg', 0.97], '*': ['rifle_heavy', 0.96] }, b: 'lmg', mb: 0.45,
    p: 0.97, f: 430, g: 4, hi: -0.5, low: 1, snap: 0, dry: 1.1, mech: [0.92, 1.1], tail: 1.15 },
  mam: { rec: { '545': ['rifle_mid', 1.12], '556': ['rifle_mid', 1.08], '762s': ['rifle_mid', 0.98], '68': ['dmr', 1.02], '*': ['lmg', 0.92] }, b: 'rifle_light', mb: 0.4,
    p: 1.03, f: 1050, g: 4.5, hi: 1.5, low: -0.4, snap: 2, dry: 1.5, mech: [1.08, 1.25], tail: 0.95 },
};

/** What the trait of a gun adds (js/data/traits.js). p: pitch factor, the rest in dB on top of the platform. */
const TRAIT_VOICE = {
  hush: { hi: -1.5, lvl: -0.5 }, ambush: { hi: -1 }, far: { hi: 0.8, tail: 1.15 }, near: { snap: 1.5, tail: 0.85 }, bore: { p: 0.97, low: 0.8 }, shove: { low: 1 }, slow: { p: 0.975 },
  snap: { snap: 2 }, first: { snap: 1 }, light: { p: 1.03, low: -0.6 }, shred: { g: 1.2 }, gash: { hi: 0.8 }, spin: { p: 1.015, g: 0.6 }, last: { g: 0.8 }, rico: { hi: 1, g: 1 }, steady: { p: 0.99 }, rest: { low: 0.5 },
};

/**
 * Voices made by hand, on top of what the data gives. ring: [Hz, loudness against the shot, seconds to fade, …] notes that ring on, Hz may glide
 * to `to` times itself · echo: [s, gain] the shot comes back · the rest as above (rec, b, mb, p, f, g, hi, low, snap, dry, lvl).
 */
const HAND = {
  // the three of the lighthouse: a deep shot, and out of it the lamp glows on like a struck glass
  dawn_gun:       { rec: ['sniper', 1.06], b: 'rifle_light', mb: 0.5, p: 1, f: 300, g: 2.5, hi: 1.5, low: 2, snap: 3, dry: 0.9, lvl: 0.8, tail: 1.35, ring: [587.3, 0.07, 0.24, 880, 0.055, 0.2, 1174.7, 0.05, 0.15, 1760, 0.03, 0.1], to: 1.012 },
  x_minogame:     { rec: ['revolver', 0.86], b: 'shotgun', mb: 0.5, f: 190, g: 4, hi: -2.5, low: 2.5, dry: 0.8, lvl: 0.6, ring: [196, 0.1, 0.12], to: 0.8 },              // steel from the sea bed
  x_kagero:       { rec: ['smg', 1.16], b: 'rifle_light', mb: 0.3, f: 3000, g: 5, hi: 3, low: -1.5, snap: 3, dry: 2.2, ring: [2640, 0.05, 0.02] },                       // wings
  x_toki:         { rec: ['shotgun_semi', 1.04], b: 'revolver', mb: 0.45, f: 760, g: 3, hi: 2.5, dry: 0.9, tail: 1.4, ring: [784, 0.06, 0.1, 1175, 0.05, 0.08] },         // a salute at a wedding
  x_ojiro:        { rec: ['dmr', 0.97], b: 'sniper', mb: 0.35, f: 2600, g: 4.5, hi: 3, low: 0.5, snap: 4, dry: 0.95, tail: 1.3, ring: [3100, 0.035, 0.05] },              // ice that cracks
  x_ikkaku:       { rec: ['antimat', 0.97], b: 'sniper', mb: 0.4, f: 210, g: 3, hi: 0, low: 1.5, dry: 0.7, lvl: 0.5, tail: 1.5, ring: [960, 0.08, 0.16], to: 0.55 },      // a twisted barrel sings
  x_t_flying:     { rec: ['pistol', 1.18], b: 'rifle_light', mb: 0.35, f: 2700, g: 4, hi: 2.5, dry: 1.3, ring: [1319, 0.05, 0.06, 1976, 0.03, 0.05] },
  x_t_loop:       { rec: ['smg', 0.9], b: 'pistol_heavy', mb: 0.4, f: 360, g: 4, hi: -4, low: 1, dry: 1.3, ring: [440, 0.05, 0.05] },
  x_t_feather:    { rec: ['sniper', 1.1], b: 'dmr', mb: 0.45, f: 1700, g: 3.5, hi: 2.5, low: 0.3, snap: 3.5, dry: 1, tail: 1.35, ring: [1480, 0.05, 0.1], to: 0.7 },     // it cuts the wind
  x_t_ember:      { rec: ['rifle_mid', 1.12], b: 'shotgun', mb: 0.4, f: 700, g: 5.5, hi: 0.5, low: 1, snap: 1, dry: 1.5 },
  x_t_lantern:    { rec: ['shotgun', 0.95], b: 'antimat', mb: 0.3, f: 260, g: 4.5, hi: -2.5, low: 1.5, dry: 0.85, lvl: 0.3, ring: [330, 0.06, 0.1] },
  x_t_keel:       { rec: ['antimat', 0.94], b: 'sniper', mb: 0.3, f: 170, g: 3, hi: -0.5, low: 1.5, dry: 0.8, lvl: 0.4, tail: 1.5, echo: [0.34, 0.34] },                  // in a quiet bay one shot is heard twice
  x_t_pilot:      { rec: ['lmg', 0.95], b: 'rifle_heavy', mb: 0.5, f: 560, g: 5, hi: 0, low: 1, dry: 1.3, ring: [622, 0.04, 0.05] },
  x_t_ribs:       { rec: ['rifle_light', 1.02], b: 'rifle_mid', mb: 0.5, f: 1450, g: 7, hi: 0.5, snap: 3, dry: 1.5, ring: [1450, 0.07, 0.07, 2190, 0.04, 0.05] },         // ribs of steel
  x_t_sanderling: { rec: ['pistol_heavy', 0.95], b: 'smg_heavy', mb: 0.3, f: 300, g: 3, hi: -5, low: 0.5, snap: -2, dry: 1.7 },                                            // rubber all over
  x_t_puffin:     { rec: ['lmg', 1.02], b: 'dmr', mb: 0.4, f: 820, g: 4.5, hi: 1, dry: 1.1, tail: 1.5, echo: [0.27, 0.16] },                                              // a cliff behind it
};

/** Which recording each old sound set stands for when nobody names a gun (a decoy, the tests). */
const SET_GUN = {
  pistol: ['pistol', '9mm'], pistol_heavy: ['pistol', '45'], revolver: ['pistol', '357'], smg: ['smg', '9mm'], smg_heavy: ['smg', '45'], shotgun: ['shotgun', '12g'], shotgun_semi: ['shotgun', '12g'],
  rifle_light: ['rifle', '556'], rifle_mid: ['rifle', '762s'], rifle_heavy: ['rifle', '762'], dmr: ['dmr', '762'], sniper: ['sniper', '762'], antimat: ['sniper', '127'], lmg: ['lmg', '68'],
};

/** Four steady numbers from a name, -1 … 1. */
function hash4(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  const out = [];
  for (let i = 0; i < 4; i++) { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; out.push((h >>> 0) / 2147483648 - 1); }
  return out;
}

const r3 = (v) => Math.round(v * 1000) / 1000;
const voices = new WeakMap(), plain = new Map();

/**
 * The voice of a weapon definition (gunDef: parts count), or of a sound set. Shared and frozen.
 * { key, set, a, pa, b, pb, mb, f, g, hi, low, snap, dry, lvl, ring, to, echo, th (Hz of the thump), sup, range, fade (s, how fast the round
 *   before gives way), tail: [rate, gain], mech: [rate, gain], brass, hand (rate of what the hands do), syn: what the synthesis plays instead }
 */
export function voiceOf(d, set) {
  let v = voices.get(d);
  if (!v) { v = make(d, set); voices.set(d, v); }
  return v;
}
export function voiceOfSet(set, sup) {
  const k = set + (sup ? '|sup' : '');
  let v = plain.get(k);
  if (!v) {
    const [wclass, caliber] = SET_GUN[set] || SET_GUN.rifle_mid;
    plain.set(k, v = make({ id: '', wclass, caliber, sup: sup ? 1 : 0, rpm: wclass === 'lmg' || wclass === 'smg' ? 800 : 400 }, set));
  }
  return v;
}

function make(d, set) {
  const cls = own(WCLASS, d.wclass) ? d.wclass : 'rifle', W = WCLASS[cls], C = CALIBERS[d.caliber], cal = CAL_VOICE[d.caliber] || CAL_VOICE['762s'], K = CLASS_VOICE[cls] || CLASS_VOICE.rifle;
  const F = own(FAM_VOICE, d.fam) ? FAM_VOICE[d.fam] : null, T = own(TRAIT_VOICE, d.tr) ? TRAIT_VOICE[d.tr] : {}, H = own(HAND, d.id) ? HAND[d.id] : d.voice || null;
  const u = d.id ? hash4(d.id) : [0, 0, 0, 0], sup = !!d.sup;
  // what the definition says about the gun itself: 1 = an average one of its class
  const barrel = d.speed > 0 && C ? clamp(d.speed / (C.v * W.vMul), 0.75, 1.3) : 1, loud = d.noise > 0 ? clamp(d.noise / W.noise, 0.25, 1.5) : sup ? 0.5 : 1, hit = clamp(d.dmgMul || 1, 0.7, 1.5);
  const has = (k, dflt) => (H && H[k] !== undefined ? H[k] : F && F[k] !== undefined ? F[k] : dflt);
  // the recordings: a shotgun goes by how it is worked, everything else by platform and caliber
  let rec = (H && H.rec) || (F && F.rec && (F.rec[d.caliber] !== undefined ? F.rec[d.caliber] : F.rec['*'])) || null;
  if (cls === 'shotgun' && !(H && H.rec)) rec = [set === 'shotgun' ? 'shotgun' : 'shotgun_semi', d.caliber === '20g' ? 1.1 : 1];
  if (!F && !H) rec = set ? [set, 1] : cal.rec;
  if (!rec) rec = cal.rec;
  // a platform that borrows a lighter or heavier recording is brought near its caliber
  const rel = (cls === 'pistol' || cls === 'smg') && { '22': 1.15, '57': 1.08 }[d.caliber] || 1;
  let b = has('b', F || H ? K.b : ''), mb = has('mb', K.mb);
  if (F && !H && b !== K.b && u[1] > 0.25) b = K.b;    // a third of a platform leans on the common recording of its class
  if (b === rec[0]) b = K.b !== rec[0] ? K.b : { pistol: 'revolver', smg: 'pistol', shotgun: 'rifle_heavy', rifle: 'dmr', dmr: 'sniper', sniper: 'antimat', lmg: 'rifle_heavy' }[cls];
  const p = has('p', 1) * (T.p || 1) * (1 - 0.22 * (barrel - 1)) * (1 - 0.07 * (hit - 1)) * (1 + 0.055 * u[0]);
  const pa = rec[1] * (H && H.rec ? 1 : rel) * p;
  const quick = d.auto && d.rpm > 650 ? clamp((d.rpm - 650) / 500, 0, 1) : 0;   // fast fire: a harder start and a shorter body, so that the rounds stay apart
  const supr = clamp((0.6 - loud) / 0.3, 0, 1.1);      // how good the silencer is, 0 … 1.1
  const v = {
    key: '', set: set || 'rifle_mid', a: rec[0], pa: r3(pa), b, pb: r3(p * (1 + 0.07 * u[3])), mb: b ? r3(clamp(mb * (1 + 0.5 * u[3]), 0, 0.9)) : 0,
    f: Math.round(clamp(has('f', 800) * Math.pow(2, 0.5 * u[1]) / Math.sqrt(barrel), 120, 5000)), g: r3(clamp(has('g', 0) + (T.g || 0) + (F || H ? 3.2 * u[2] : 0), -1, 8.5)),
    hi: r3(clamp(has('hi', 0) + (T.hi || 0) + (d.flash ? -1 : 0) + (sup ? -2.5 * supr : clamp((loud - 1) * 5, -1, 1.5)) + (F || H ? cal.hi + 2.2 * u[3] : 0), -8, 7)),
    low: r3(cal.low + K.low + has('low', 0) + (T.low || 0) + clamp((hit - 1) * 3, -0.8, 1.2)),
    snap: r3(has('snap', 0) + (T.snap || 0) + 1.5 * quick), dry: r3(Math.min(3.5, has('dry', 1) * (1 + 0.3 * u[0]) + 0.9 * quick)),
    // a silencer takes 9 to 15 dB, the better the more; otherwise a loud gun of its class is louder
    lvl: r3(cal.lvl + K.lvl + ((H && H.lvl) || 0) + (T.lvl || 0) + (sup ? -9 - 6 * supr : clamp(20 * Math.log10(loud) * 0.35, -1, 0.9)) + clamp((hit - 1) * 1.2, -0.3, 0.5)),
    ring: (H && H.ring) || null, to: (H && H.to) || 1, echo: (H && H.echo) || null, th: cal.f, sup,
    range: 0, fade: 0.08, tail: null, mech: null, brass: cal.brass, hand: 1, syn: null,
  };
  if (!v.ring && d.rarity >= 6) v.ring = [[523.3, 659.3, 784, 987.8, 1174.7][Math.floor((u[2] + 1) * 2.49)], 0.05, 0.08];   // the best guns ring a little
  v.key = [v.a, v.pa, v.b, v.pb, v.mb, v.f, v.g, v.hi, v.low, v.snap, v.dry, v.lvl, v.ring ? v.ring.join('_') + '@' + v.to : '', v.echo ? v.echo.join('_') : '', v.th, v.sup ? 's' : ''].join('|');
  const over = cal.lvl + K.lvl + 13;                   // dB over a middle rifle: how far it carries, how much comes back
  v.range = Math.round(clamp(1450 * Math.pow(10, over / 30) * (sup ? 0.4 : Math.sqrt(clamp(loud, 0.8, 1.3))), 380, 2400));
  if (d.rpm > 0) v.fade = clamp(60 / d.rpm * 0.62, 0.028, 0.08);
  v.tail = [r3(cal.tail * (1 + 0.03 * u[1])), r3(clamp(Math.pow(10, over / 30), 0.55, 1.45) * has('tail', 1) * (T.tail || 1))];
  const heavy = d.weight > 0 ? clamp(Math.pow(MEAN[cls] / d.weight, 0.14), 0.86, 1.14) : 1, M = F ? F.mech : [1, 1];
  v.mech = [r3(M[0] * heavy), r3(M[1])];
  v.hand = r3(clamp(M[0] * heavy * (1 + 0.02 * u[2]), 0.8, 1.25));
  v.syn = synth(cls, d.caliber, v);
  Object.freeze(v);
  return v;
}
/** Usual weight of a gun of the class (kg). */
const MEAN = { pistol: 0.95, smg: 2.6, shotgun: 3.4, rifle: 3.7, dmr: 4.5, sniper: 6.6, lmg: 8.7 };

/** While the recordings are not there the synthesis stands in: one of its five guns, tuned to caliber and loudness. */
const SYN = { '22': ['smg', 1.35], '57': ['smg', 1.12], '9mm': ['smg', 1], '45': ['pistol', 0.88], '357': ['pistol', 0.94], '545': ['rifle', 1.14], '556': ['rifle', 1.06], '762s': ['rifle', 0.95], '68': ['rifle', 0.9],
  '762': ['dmr', 0.97], '86': ['dmr', 0.82], '127': ['dmr', 0.64], '20g': ['shotgun', 1.14], '12g': ['shotgun', 1] };
const SYN_LVL = { smg: -16, pistol: -15.2, rifle: -13.2, dmr: -11.2, shotgun: -10.9 };
function synth(cls, caliber, v) {
  const [w, r] = SYN[caliber] || SYN['762s'], wclass = cls === 'pistol' && w === 'smg' ? 'pistol' : w;
  return { wclass, rate: r3(r * clamp(v.pa / (v.pa > 1.3 ? 1.2 : 1), 0.92, 1.1)), vol: r3(clamp(Math.pow(10, (v.lvl - SYN_LVL[wclass]) / 20), 0.12, 1.5)) };
}

// ---- the mix --------------------------------------------------------------------------------------------------------------------
/** Level and bass of a layer against the shot next to the gun (dB): made down the range, made far away, through a silencer. */
const LAYER = { near: [0, 0, 1], mid: [-3.5, 4.6, 0.6], far: [-3.2, 6.4, 0.3], sup: [0, -1, 0.8] };
const dB = (x) => Math.pow(10, x / 20);

/**
 * One buffer of a voice. A, B: { x: samples, i0, n, k: factor to -1 … 1 } (B may be null); layer: near, mid, far or sup.
 * @returns {Float32Array} at the level it is played with
 */
export function render(A, B, sr, v, layer) {
  const [lv, lo, tone] = LAYER[layer] || LAYER.near, n = Math.max(8, Math.floor((A.n - 2) / v.pa)), y = new Float32Array(n);
  add(y, A, v.pa, 1);
  if (B && v.mb > 0) add(y, B, v.pb, v.mb);
  if (v.echo && layer !== 'sup') { // the shot once more, dull, from across the water
    const d = Math.round(v.echo[0] * sr), a = 1 - Math.exp(-2 * Math.PI * 900 / sr), z = new Float32Array(n + d);
    z.set(y);
    for (let i = 0, s = 0; i < n; i++) { s += a * (y[i] - s); z[i + d] += s * v.echo[1] * 1.8; }
    return finish(z, sr, v, lv, lo, tone, layer);
  }
  return finish(y, sr, v, lv, lo, tone, layer);
}

/** Adds a recording at another pitch (four-point Hermite: a straight line would take the treble away). */
function add(y, S, p, g) {
  const { x, i0, n } = S, k = S.k * g, m = Math.min(y.length, Math.floor((n - 3) / p));
  for (let i = 0; i < m; i++) {
    const t = i * p, j = t | 0, f = t - j, q = i0 + j;
    const a = j > 0 ? x[q - 1] : 0, b = x[q], c = x[q + 1], d = x[q + 2];
    y[i] += k * (b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a))));
  }
}

function finish(y, sr, v, lv, lo, tone, layer) {
  const n = y.length, pole = (f) => 1 - Math.exp(-2 * Math.PI * f / sr);
  // the note of the receiver (a peaking filter), treble, the first instant, how fast it dies
  const w = 2 * Math.PI * Math.min(v.f, sr * 0.42) / sr, A = dB(v.g * tone / 2), al = Math.sin(w) / 2.6, c = Math.cos(w), a0 = 1 + al / A;
  const b0 = (1 + al * A) / a0, b1 = -2 * c / a0, b2 = (1 - al * A) / a0, a2 = (1 - al / A) / a0;
  const kh = pole(3000), gh = dB(v.hi * tone), sn = layer === 'near' || layer === 'sup' ? dB(v.snap) - 1 : 0, ds = Math.exp(-1 / (0.0035 * sr));
  const die = v.dry > 1 ? (v.dry - 1) * 9 * tone : (v.dry - 1) * 3.2 * tone, dd = Math.exp(-die / sr), kl = pole(200);
  const l = new Float32Array(n);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0, h = 0, s1 = 0, s2 = 0, sg = sn, e = 1;
  for (let i = 0; i < n; i++) {
    const x = y[i], z = b0 * x + b1 * (x1 - y1) + b2 * x2 - a2 * y2;
    x2 = x1; x1 = x; y2 = y1; y1 = z;
    h += kh * (z - h);
    const o = (h + (z - h) * gh) * (1 + sg) * e;
    sg *= ds; e *= dd;
    s1 += kl * (o - s1); s2 += kl * (s1 - s2);
    y[i] = o; l[i] = s2;
  }
  // the thump of the blast: a falling tone under the bass of the recording, stronger for the big calibers
  if (layer === 'near' || layer === 'mid') {
    const top = loudest(l, sr), T = clamp(4.2 / v.th, 0.022, 0.09), g = top * clamp(1.5 - v.th / 120, 0.25, 1.1) * 1.4, dt = Math.exp(-1 / (T * sr)), df = Math.exp(-1 / (T * 0.35 * sr)), m = Math.min(n, Math.round(T * 6 * sr)), up = 1 / (0.0015 * sr);
    for (let i = 0, ph = 0, a = g, f = 1.1; i < m; i++) { ph += 2 * Math.PI * v.th * (1 + f) / sr; f *= df; a *= dt; const o = Math.sin(ph) * a * Math.min(1, i * up); l[i] += o; y[i] += o; }
  }
  if (v.ring) { const top = loudest(y, sr) * (layer === 'far' ? 0.4 : layer === 'mid' ? 0.7 : 1); for (let r = 0; r < v.ring.length; r += 3) tone_(y, sr, v.ring[r], v.ring[r + 1] * top * 3.2, v.ring[r + 2], v.to); }
  // bass and loudness are set, not hoped for
  const want = v.low + lo, gl = clamp(dB(want) * loudness(y, sr) / Math.max(1e-6, loudest(l, sr)), 0.25, 4);
  for (let i = 0; i < n; i++) { y[i] += (gl - 1) * l[i]; }
  let g = dB(v.lvl + lv + 0.691) / Math.max(1e-6, loudness(y, sr));
  const f = Math.round(Math.min(n * 0.3, sr * 0.11)), a = Math.min(n >> 3, Math.round(sr * 0.0004));
  for (let i = 0; i < n; i++) { const q = y[i] * g, m = q < 0 ? -q : q; y[i] = m > 0.6 ? Math.sign(q) * (0.6 + 0.42 * Math.tanh((m - 0.6) / 0.42)) : q; }   // the tip of the crack bends before it breaks
  for (let i = 0; i < a; i++) y[i] *= i / a;
  for (let j = 0; j < f; j++) { const q = j / f; y[n - 1 - j] *= q * q * (3 - 2 * q); }   // many recordings stop while something still rings
  return y;
}

/** A note that fades (a resonator costs two products per sample). */
function tone_(y, sr, hz, g, tau, to) {
  const n = Math.min(y.length, Math.round(tau * 6 * sr)), d = Math.exp(-1 / (tau * sr)), up = 1 / (0.004 * sr);
  let w = 2 * Math.PI * hz / sr, ph = 0;
  const dw = Math.pow(to, 1 / (tau * 3 * sr));
  for (let i = 0; i < n; i++) { ph += w; w *= dw; g *= d; y[i] += Math.sin(ph) * g * Math.min(1, i * up); }
}

/** Loudest 100 ms (effective value), in steps of 5 ms. */
function loudest(x, sr) {
  const h = Math.max(1, Math.round(sr * 0.005)), m = Math.ceil(x.length / h), e = new Float32Array(m);
  for (let b = 0, i = 0; b < m; b++) { let s = 0; for (const z = Math.min(x.length, i + h); i < z; i++) s += x[i] * x[i]; e[b] = s; }
  return peakOf(e, h);
}
/** The same as the ear weighs it: no deep bass, 4 dB more presence (BS.1770, with two poles instead of two biquads). */
function loudness(x, sr) {
  const h = Math.max(1, Math.round(sr * 0.005)), m = Math.ceil(x.length / h), e = new Float32Array(m), k1 = 1 - Math.exp(-2 * Math.PI * 45 / sr), k2 = 1 - Math.exp(-2 * Math.PI * 1350 / sr);
  let p = 0, q = 0;
  for (let b = 0, i = 0; b < m; b++) { let s = 0; for (const z = Math.min(x.length, i + h); i < z; i++) { p += k1 * (x[i] - p); const t = x[i] - p; q += k2 * (t - q); const o = t + 0.58 * (t - q); s += o * o; } e[b] = s; }
  return peakOf(e, h);
}
function peakOf(e, h) {
  let s = 0, top = 0;
  for (let b = 0; b < e.length; b++) { s += e[b]; if (b >= 20) s -= e[b - 20]; if (s > top) top = s; }
  return Math.sqrt(top / (20 * h));
}

/** Family names with a character of their own (the tests check that none of js/data/gunsys.js is forgotten). */
export const VOICED = Object.keys(FAM_VOICE);
export const HAND_MADE = Object.keys(HAND);
export const UNVOICED = Object.keys(FAMILIES).filter((f) => !own(FAM_VOICE, f));
