// FOGLINE — the weapon system in data: calibers, weapon classes, platforms (families) and the slots for parts.
// Plain objects and pure functions only. js/data/cat/guns.js holds the weapons and the ammunition, cat/parts_*.js the
// parts; js/game/gun.js puts a weapon and its parts together. Everything that lists calibers or classes reads them here.

/**
 * Calibers. name: UI label · thread: which muzzle devices fit · v: muzzle velocity in px/s of a full-length barrel ·
 * stack: rounds per cell · fmj: the plain round everybody loads · form: icon of the cartridge · say: how people call it, for the search
 */
export const CALIBERS = {
  '22':   { name: '5.6mm',     thread: 'S', v: 1000, stack: 90, fmj: 'a22_fmj',   form: 'ammo_small' },
  '9mm':  { name: '9mm',       thread: 'S', v: 1150, stack: 60, fmj: 'a9_fmj',    form: 'ammo_small' },
  '45':   { name: '11.4mm',    thread: 'S', v: 960,  stack: 50, fmj: 'a45_fmj',   form: 'ammo_small' },
  '357':  { name: '9.1mm',     thread: 'S', v: 1220, stack: 50, fmj: 'a357_fmj',  form: 'ammo_small' },
  '57':   { name: '5.7mm',     thread: 'S', v: 1420, stack: 60, fmj: 'a57_fmj',   form: 'ammo_rifle' },
  '545':  { name: '5.45mm',    thread: 'M', v: 1520, stack: 60, fmj: 'a545_fmj',  form: 'ammo_rifle' },
  '556':  { name: '5.56mm',    thread: 'M', v: 1540, stack: 60, fmj: 'a556_fmj',  form: 'ammo_rifle' },
  '762s': { name: '7.62mm短',  thread: 'L', v: 1360, stack: 50, fmj: 'a762s_fmj', form: 'ammo_rifle' },
  '68':   { name: '6.8mm',     thread: 'L', v: 1600, stack: 50, fmj: 'a68_fmj',   form: 'ammo_rifle' },
  '762':  { name: '7.62mm',    thread: 'L', v: 1640, stack: 40, fmj: 'a762_fmj',  form: 'ammo_rifle' },
  '86':   { name: '8.6mm',     thread: 'X', v: 1820, stack: 20, fmj: 'a86_fmj',   form: 'ammo_rifle' },
  '127':  { name: '12.7mm',    thread: 'X', v: 1860, stack: 10, fmj: 'a127_fmj',  form: 'ammo_rifle' },
  '12g':  { name: '12ga',      thread: 'G', v: 1000, stack: 24, fmj: 'a12_buck',  form: 'ammo_shell', say: '12ゲージ' },
  '20g':  { name: '20ga',      thread: 'G', v: 1000, stack: 30, fmj: 'a20_buck',  form: 'ammo_shell', say: '20ゲージ' },
};

/**
 * Weapon classes with the values of an average weapon of the class (a row in cat/guns.js scales them, see mkWeapon).
 * price: usual value in CR from plain to excellent.
 */
export const WCLASS = {
  pistol:  { name: '拳銃',       slot: 'secondary', w: 2, h: 1, spread: 3.2, moveSpread: 3.5, bloom: 1.6,  bloomMax: 7,   bloomRecover: 16, range: 620,  reload: 1.6, equip: 0.35, noise: 700,  kick: 0.16, vMul: 1,    price: [1400, 12000] },
  smg:     { name: '短機関銃',   slot: 'primary',   w: 3, h: 2, spread: 3.9, moveSpread: 2.5, bloom: 0.85, bloomMax: 9,   bloomRecover: 15, range: 640,  reload: 2.2, equip: 0.5,  noise: 750,  kick: 0.14, vMul: 1.04, price: [6500, 26000] },
  shotgun: { name: '散弾銃',     slot: 'primary',   w: 4, h: 2, spread: 6.3, moveSpread: 2.5, bloom: 2.0,  bloomMax: 6.5, bloomRecover: 10, range: 430,  reload: 3.4, equip: 0.6,  noise: 900,  kick: 0.48, vMul: 1,    price: [3800, 30000] },
  rifle:   { name: '小銃',       slot: 'primary',   w: 4, h: 2, spread: 2.6, moveSpread: 5,   bloom: 0.72, bloomMax: 7.8, bloomRecover: 13, range: 860,  reload: 2.5, equip: 0.65, noise: 1050, kick: 0.24, vMul: 1,    price: [10500, 52000] },
  dmr:     { name: '精密射手銃', slot: 'primary',   w: 5, h: 2, spread: 1.1, moveSpread: 6.6, bloom: 2.1,  bloomMax: 6,   bloomRecover: 9.5, range: 1060, reload: 2.6, equip: 0.78, noise: 1080, kick: 0.34, vMul: 1.07, price: [18000, 68000] },
  sniper:  { name: '狙撃銃',     slot: 'primary',   w: 5, h: 2, spread: 0.55, moveSpread: 9,  bloom: 4.5,  bloomMax: 7,   bloomRecover: 6,  range: 1380, reload: 3.3, equip: 0.95, noise: 1250, kick: 0.6,  vMul: 1.12, price: [16000, 110000] },
  lmg:     { name: '軽機関銃',   slot: 'primary',   w: 5, h: 2, spread: 3.3, moveSpread: 7.5, bloom: 0.5,  bloomMax: 9.5, bloomRecover: 10, range: 940,  reload: 5.2, equip: 1.05, noise: 1120, kick: 0.24, vMul: 1.02, price: [36000, 120000] },
};

/** Slots for parts, in the order of the modding screen. */
export const PART_SLOTS = {
  mz:  { name: '銃口',     hint: '消音器・制退器・消炎器' },
  brl: { name: '銃身',     hint: '射程と精度' },
  st:  { name: '照準器',   hint: 'ドットサイト・スコープ' },
  tac: { name: '補助装置', hint: 'ライト・レーザー' },
  grp: { name: 'グリップ', hint: '反動と構え' },
  mag: { name: '弾倉',     hint: '装弾数と装填' },
  stk: { name: '銃床',     hint: '反動と取り回し' },
  inr: { name: '内部機構', hint: '引き金・ばね・遊底' },
};

/**
 * Platforms. Weapons of a family share magazines (mag) and barrels (brl); stk names the stock mount:
 *   A tube at the back · B folding hinge · C bolt-action chassis · D shotgun stock · E wire stock of a submachine gun
 * no: slots the family does not have. name: shown on the item card as what fits.
 * base: the manner of the platform, factors as in a row (see mkWeapon); a gun has its own factors on top of them. say: that manner in words.
 */
export const FAMILIES = {
  hnd: { name: 'ハウンド系',     cls: 'pistol',  no: ['stk'], base: {}, say: '癖がなく、何でもこなす' },
  kwz: { name: 'カワズ系',       cls: 'pistol',  no: ['stk', 'brl'], base: { eq: 1.35, mv: 1.25, acc: 0.8, rng: 0.75 }, say: '小さく、抜くのが速い。遠くは当たらない' },
  rvl: { name: '回転式',         cls: 'pistol',  no: ['stk', 'mag', 'brl'], base: { dmg: 1.12, rel: 1.25, ctl: 0.8, rl: 0.66 }, say: '一発が重く、詰まりにくい。込めるのが遅い' },
  gul: { name: 'カモメ系',       cls: 'pistol',  no: ['stk'], base: { acc: 1.25, rng: 1.3, ctl: 1.1, dmg: 0.92 }, say: 'まっすぐ遠くへ飛ぶ。一発は軽い' },
  wsp: { name: 'ワスプ系',       cls: 'smg',     stk: 'E', base: { han: 1.1, acc: 0.9 }, say: '軽く振り回せる。狙いは粗い' },
  trn: { name: 'ウミツバメ系',   cls: 'smg',     stk: 'E', no: ['mz'], base: { acc: 1.15, ctl: 1.1, rng: 0.82, dmg: 0.92 }, say: '静かで狙いやすい。遠くと厚い防具は苦手' },
  tob: { name: 'トビウオ系',     cls: 'smg',     stk: 'E', base: { mv: 1.35, rl: 1.1, ctl: 0.85, rng: 0.92 }, say: '動きながら弾をばらまく。暴れやすい' },
  mul: { name: 'ミュール系',     cls: 'shotgun', stk: 'D', base: { dmg: 1.1, rng: 1.08, rel: 1.1 }, say: '一発が重く、頼れる。次の一発は遅い' },
  cor: { name: 'ウミウ系',       cls: 'shotgun', stk: 'D', base: { dmg: 0.9, ctl: 0.9, rel: 0.88, mv: 1.15 }, say: '続けて撃てる。一発は軽く、汚れに弱い' },
  kes: { name: 'ケストレル系',   cls: 'rifle',   stk: 'A', base: { acc: 1.12, ctl: 1.12, dmg: 0.95, rel: 0.92 }, say: '素直で当てやすい。一発は軽い' },
  kum: { name: 'クマタカ系',     cls: 'rifle',   stk: 'B', base: { dmg: 1.08, rel: 1.22, acc: 0.84, ctl: 0.9 }, say: '荒いが重い。汚れても止まらない' },
  vul: { name: 'ヴァルチャー系', cls: 'rifle',   stk: 'A', base: { rng: 1.18, acc: 1.08, dmg: 1.04, ctl: 0.84, han: 0.86 }, say: '重い弾を遠くへ送る。取り回しは悪い' },
  yad: { name: 'ヤドカリ系',     cls: 'rifle',   no: ['stk'], base: { eq: 1.22, mv: 1.4, rl: 0.72 }, say: '短く、角や室内で速い。装填は遅い' },
  she: { name: 'ミズナギ系',     cls: 'dmr',     stk: 'A', base: { han: 1.18, ctl: 1.18, dmg: 0.93, rng: 0.9 }, say: '軽く、次の一発が早い' },
  her: { name: 'ヘロン系',       cls: 'dmr',     stk: 'B', base: { dmg: 1.1, rng: 1.15, han: 0.86, ctl: 0.86 }, say: '重く、遠くまで届く' },
  owl: { name: 'フクロウ系',     cls: 'sniper',  stk: 'C', base: { han: 1.2, dmg: 0.95, rng: 0.92 }, say: '軽く、狙撃銃としては扱いやすい' },
  orc: { name: 'シャチ系',       cls: 'sniper',  stk: 'C', base: { dmg: 1.12, rng: 1.15, acc: 1.08, han: 0.78 }, say: '重く遅いが、一撃で倒す' },
  wal: { name: 'セイウチ系',     cls: 'lmg',     stk: 'B', base: { ctl: 1.15, rng: 1.1, han: 0.86 }, say: '据えて撃ち続ける。動きは鈍い' },
  mam: { name: 'マンモス系',     cls: 'lmg',     stk: 'B', base: { han: 1.25, ctl: 0.88, acc: 0.93 }, say: '持って歩ける機関銃。狙いは粗い' },
};

/** Sockets of a weapon: slot → the kind of part it takes. A part fits when its `fits` list names that kind. */
export function socketsOf(d) {
  const f = FAMILIES[d.fam];
  if (!f) return {};
  const hand = d.wclass === 'pistol' ? 'hand' : 'long';
  const all = { mz: (CALIBERS[d.caliber] || {}).thread, brl: d.fam, st: hand, tac: hand, grp: hand, mag: d.fam, stk: f.stk, inr: d.wclass };
  const no = new Set([...(f.no || []), ...(d.no || [])]);
  const out = {};
  for (const s in PART_SLOTS) if (all[s] && !no.has(s)) out[s] = all[s];
  return out;
}

const r2 = (v) => Math.round(v * 100) / 100;

/** The factors of a weapon row. eq, mv and rl are parts of han for guns that draw fast and load slowly, and the like. */
export const FACTORS = ['acc', 'ctl', 'han', 'dmg', 'rng', 'rel', 'noi', 'eq', 'mv', 'rl'];

/**
 * Full combat values of a weapon from a compact row. All factors are 1 for an average weapon of the class, above 1 is
 * better: acc accuracy · ctl recoil control · han handling (drawing, reloading, shooting on the move) · dmg damage ·
 * rng range · rel reliability · eq drawing · mv shooting on the move · rl reloading · noi loudness (here below 1 is
 * better). The manner of the platform (FAMILIES[fam].base) is multiplied in. tr: its 持ち味 (js/data/traits.js).
 */
export function mkWeapon(o) {
  const c = WCLASS[o.wclass], cal = CALIBERS[o.caliber], base = (FAMILIES[o.fam] && FAMILIES[o.fam].base) || {};
  const f = {};
  for (const k of FACTORS) f[k] = (o[k] ?? 1) * (base[k] ?? 1);
  const { acc, ctl, dmg, rng, noi } = f, eq = f.han * f.eq, mv = f.han * f.mv, rl = f.han * f.rl;
  return {
    slot: o.slot || c.slot, wclass: o.wclass, fam: o.fam, caliber: o.caliber, mag: o.mag, rpm: o.rpm, auto: !!o.auto,
    ...(o.burst ? { burst: o.burst } : null), ...(o.no ? { no: o.no } : null), ...(o.sup ? { sup: 1 } : null), ...(o.tr ? { tr: o.tr } : null),
    ...(o.lamp ? { lamp: o.lamp } : null), ...(o.nv ? { nv: o.nv } : null),   // built in: a lamp (1-3), a sight that sees at night
    spread: r2(c.spread / acc), moveSpread: r2(c.moveSpread / mv), bloom: r2(c.bloom / ctl), bloomMax: c.bloomMax, bloomRecover: r2(c.bloomRecover * Math.sqrt(ctl)),
    dmgMul: r2(dmg), speed: Math.round(cal.v * c.vMul * Math.sqrt(rng)), range: Math.round(c.range * rng), reload: r2(c.reload / rl), equip: r2(c.equip / eq),
    noise: Math.round(c.noise * noi), kick: Math.min(1, r2(c.kick / ctl)), rel: r2(f.rel),
  };
}

/** What a part changes, in per cent. good: +1 = more is better, -1 = less is better. */
export const PART_STATS = {
  acc: { name: '精度',     good: 1 },    // spread standing still
  mov: { name: '移動射撃', good: 1 },    // extra spread on the move
  rec: { name: '反動',     good: -1 },   // bloom per shot and kick
  stl: { name: '安定',     good: 1 },    // how fast the bloom settles
  han: { name: '取り回し', good: 1 },    // time to draw
  rld: { name: '装填',     good: 1 },    // reload speed
  rng: { name: '射程',     good: 1 },    // range and velocity
  dmg: { name: '威力',     good: 1 },
  rpm: { name: '連射',     good: 1 },
  noi: { name: '銃声',     good: -1 },   // how far the shot is heard
  rel: { name: '信頼性',   good: 1 },    // jams and wear
};
