// What there is to say about an item: the rows of its card, the short line of an offer, what it is good for. Data only, no DOM.
//   factLine(x)      one line: 「突撃銃 · 5.56mm · 30発」
//   factRows(x, o)   [{ k (label), v (text), p? (bar 0..1), m? (the bar cannot get beyond it again), tone? ('good' | 'bad' | 'own'), wide?, say? (a sentence below v) }]
//                    x: instance, definition or id; o.time(seconds, definition) → text: how long this runner takes to use it;
//                    o.sk: what he has learned (skills.js skillSet), for the amounts of medicine and meals
//   hands()          the o of the player as he is now, in the raid or in the port
//   usesOf(p, id)    [{ kind: 'set'|'barter'|'task'|'craft'|'upgrade'|'read', text, id, n }] what somebody wants the item for
import { CALIBER_NAMES, CAT_NAMES, ITEMS, TYPE_NAMES } from '../data/items.js';
import { CALIBERS, FAMILIES, PART_SLOTS, PART_STATS, WCLASS } from '../data/gunsys.js';
import { VAULT_BY_ID } from '../data/vaults.js';
import { LOCK_BY_ID } from '../data/locks.js';
import { DESTINATIONS as MAPS } from '../data/maps.js';
import { contentsOf } from '../game/unseal.js';
import { MARKET_GROUPS, marketGroup } from '../game/coastshop.js';
import { WARD } from '../game/atoll.js';
import { TRADERS } from '../data/traders.js';
import { goalPlace, goalText } from '../data/tasks.js';
import { taskState } from '../game/profile.js';
import { openWork } from '../game/board.js';
import { LAMP, TILE } from '../config.js';
import { def, gearEffects, goodsOf, magOf, wear } from '../game/itemutil.js';
import { gunDef, partFits } from '../game/gun.js';
import { MAT_CARE } from '../game/care.js';
import { barterUses } from '../game/shop.js';
import { GUN_SKILL, SKILLS, lesson, levelOf, skillSet, skilledUse } from '../game/skills.js';
import { G } from '../core/state.js';
import { setsWanting } from '../game/dex.js';
import { MODULES, RECIPES, moduleLevel, levelData, raidPerks } from '../game/hideout.js';
import { FX_NAMES, FX_SAY, capped } from '../raid/body.js';
import { decoyReach } from '../raid/throw.js';
import { traitOf } from '../data/traits.js';
import { GIST, cardOf, sides } from '../data/fogcards.js';
import { PAGES } from '../data/pages.js';
import { ODDS_NAME, oddsRows } from '../game/casket.js';
import { pageRead } from '../game/pages.js';
import { gunScore, piercing } from '../game/gunscore.js';

const sign = (v) => (v > 0 ? '+' : v < 0 ? '−' : '±') + Math.abs(Math.round(v * 10) / 10);
const COVER = { belly: '腹', arms: '腕', legs: '脚', neck: '首' };
export const UNIT = { stam: '%', run: '%', aim: '%', carry: ' kg', reg: '/分', res: '%', hear: '%', sight: '%', nv: '%', fog: '%', search: '%', quiet: '%', thirst: '%', hunger: '%', med: '%', blast: '%', clot: '%', swap: '%', toss: '%',
  rain: '%', metal: '%', mist: '%', first: '%', still: '%', grit: '%', jam: '%', plate: '%', pry: '%', purse: '%', way: ' m', learn: '%' };
const THROW = { frag: '破片手榴弾', smoke: '発煙弾', flash: '閃光弾', fire: '焼夷弾', decoy: 'おとり', gas: 'ガス弾', flare: '照明弾' };
export { THROW as THROW_NAMES };
// At 320px a half-row has room for roughly eight Japanese characters, including its label.
// Give long place names, effects and coverage a whole row in both versions of the item card.
function row(k, value, more) {
  const v = String(value);
  const units = k.length * 2 + v.replace(/[^ -~]/g, 'xx').length;
  return { k, v, ...(units > 16 ? { wide: true } : {}), ...more };
}
const tone = (v) => (v > 0 ? { tone: 'good' } : v < 0 ? { tone: 'bad' } : null);
const pctRow = (k, v, good = 1) => row(k, sign(v) + '%', tone(v * good));
const clock = (s) => (s >= 90 ? Math.round(s / 60 * 10) / 10 + '分' : s + '秒');

/** Where the best and the worst gun stand, so that a bar means the same on every card. */
let span = null;
const GUN_BARS = [
  ['dmg', '威力', (g) => { const a = def(CALIBERS[g.caliber].fmj); return a.dmg * (a.pellets || 1) * g.dmgMul; }], ['acc', '当てやすさ', (g) => 1 / g.spread], ['kick', '反動の軽さ', (g) => 1 / (g.bloom + g.kick * 2)],
  ['hand', '扱いやすさ', (g) => 1 / (g.equip + g.reload * 0.3 + g.moveSpread * 0.1)], ['range', '届く距離', (g) => g.range], ['quiet', '静かさ', (g) => 1 / g.noise],
];
function gunSpan() {
  if (!span) {
    const all = Object.values(ITEMS).filter((d) => d.type === 'weapon');
    span = GUN_BARS.map(([, , f]) => { const v = all.map((d) => f(d)); return [Math.min(...v), Math.max(...v)]; });
  }
  return span;
}
/** The six finer figures of a gun as it is (with its parts): [{ id, k, p (0..1), base (0..1, without parts) }] */
export function gunBars(it) {
  const g = gunDef(it), d = def(it);
  return GUN_BARS.map(([id, k, f], i) => {
    const [lo, hi] = gunSpan()[i], at = (x) => Math.max(0.04, Math.min(1, 0.06 + 0.94 * Math.sqrt(Math.max(0, (f(x) - lo) / (hi - lo || 1)))));
    return { id, k, p: at(g), base: at(d) };
  });
}

/** The verdict on a gun as a small badge (HTML) for cells, rows and lists: its letter, with { n: 1 } also its points, with { ammo: id } as it is with that round. '' for anything else. x: instance, definition or id. */
export function gradeBadge(x, o = {}) {
  const it = typeof x === 'string' ? { id: x } : x && x.type ? { id: x.id } : x, d = it ? def(it) : null;
  if (!d || d.type !== 'weapon' || d.missing) return '';
  const s = gunScore(it, o.ammo);
  return '<span class="gr gr-' + s.g + '" role="img" aria-label="強さ ' + s.g + '、' + s.n + '点"><b>' + s.g + '</b>' + (o.n ? '<i class="num">' + s.n + '</i>' : '') + '</span>';
}

/** How often a round goes through plates of a class that still have the share `left` of their points: the rule of Actor.pierce. */
const through = (pen, tier, left = 1) => Math.max(0.03, Math.min(0.97, 0.5 + (pen - tier * 10) * 0.05 + (1 - left) * 0.25));
/** The rounds one meets most, the weakest first: the plain and the hard one of the eight calibers that most guns use. */
let met = null;
function metRounds() {
  if (!met) {
    const guns = {}, all = Object.values(ITEMS);
    for (const d of all) if (d.type === 'weapon') guns[d.caliber] = (guns[d.caliber] || 0) + 1;
    met = Object.keys(guns).sort((a, b) => guns[b] - guns[a]).slice(0, 8).flatMap((c) => {
      const hard = all.filter((d) => d.type === 'ammo' && d.caliber === c && /AP弾|鉄芯弾|鋼芯弾|徹甲弾/.test(d.name)).sort((a, b) => a.rarity - b.rarity || a.pen - b.pen)[0];
      return [def(CALIBERS[c].fmj), ...(hard ? [hard] : [])];
    }).sort((a, b) => a.pen - b.pen);
  }
  return met;
}
/** What a vest or a helmet keeps out as it is now, and what goes through it every other time or oftener: examples a player knows. */
function stopRows(it, d) {
  const [now, , max] = wear(it), left = max ? now / max : 1, all = metRounds(), say = (l) => l.map((a) => a.name).join('、');
  const keeps = all.filter((a) => through(a.pen, d.tier, left) <= 0.3).slice(-2).reverse(), fails = all.filter((a) => through(a.pen, d.tier, left) >= 0.5).slice(0, 2);
  return [row('止める弾', keeps.length ? say(keeps) + (keeps.length > 1 ? ' など' : '') : 'ほとんどない', { wide: true, list: true, tone: keeps.length ? 'good' : 'bad' }),
    row('抜かれる弾', fails.length ? say(fails) + (fails.length > 1 ? ' など' : '') : 'ほとんどない', { wide: true, list: true, tone: fails.length ? 'bad' : 'good' })];
}
/** 「クラス2まで（クラス3は3割）」: the plates a round goes through at least every other time. */
function piercesRow(d) {
  const c = piercing(d), next = c < 6 ? Math.round(through(d.pen, c + 1) * 10) : 0;
  return row('抜ける防具', (c ? 'クラス' + c + 'まで' : 'なし') + (next ? '（クラス' + (c + 1) + 'は' + next + '割）' : ''), { wide: true, tone: c >= 4 ? 'good' : c ? undefined : 'bad' });
}

const buffRows = (u) => [...(u.b || []).map((f) => row(FX_NAMES[f.id] || f.id, sign(f.v) + (UNIT[f.id] || '%') + '（' + clock(f.s) + '）', tone(f.v))),
  ...(u.a || []).map((f) => row('反動：' + (FX_NAMES[f.id] || f.id), sign(f.v) + (UNIT[f.id] || '%') + '（' + clock(f.s) + '）', tone(f.v)))];
const wearRow = (it, k = '状態') => { const [now, top, max] = wear(it); return max ? [row(k, Math.ceil(now) + '/' + Math.ceil(top), { p: now / max, m: top / max, ...(now / max < 0.35 ? { tone: 'bad' } : null) })] : []; };
/** What worn gear does besides protecting and carrying (fx= in its row). */
/** What a worn thing does. An effect that needs a sentence takes a whole row and stands first, so that the two columns keep no gap. */
const wornRows = (d) => Object.keys(d.fx || {}).sort((a, b) => !FX_SAY[a] - !FX_SAY[b]).map((k) => row(FX_NAMES[k] || k, sign(d.fx[k]) + (UNIT[k] || '%'), { ...tone(d.fx[k]), ...(FX_SAY[k] ? { hint: FX_SAY[k], wide: true } : null) }));
const speedRow = (d) => (d.speedMul && d.speedMul !== 1 ? [pctRow('移動速度', Math.round((d.speedMul - 1) * 100))] : []);
const LAMPS = ['', '弱い', '中くらい', '強い'];   // lamp=1, 2, 3
const heatRow = (d) => (d.heat ? [row('熱を見る', d.heat + ' m', { tone: 'good' })] : []);
/** Lamp and night vision of a part, a helmet or a gun: how much farther one sees at night, and the price of a light, that others see it too. */
const lampRow = (d) => (d.lamp ? [row('ライト', LAMPS[d.lamp])] : []);
const nightRow = (d) => { const v = Math.max(d.nv || 0, LAMP.nv[d.lamp || 0]); return v ? [pctRow(FX_NAMES.nv, v)] : []; };
/** The same of a sight, on a gun or alone: it only helps the eye that looks through it. */
const aimedRows = (d) => [...(d.nv ? [row(FX_NAMES.nv, sign(d.nv) + '%（狙う間）', tone(d.nv))] : []), ...(d.heat ? [row('熱を見る', d.heat + ' m（狙う間）', { tone: 'good' })] : [])];
const shownRow = (d) => (d.lamp ? [row('敵が光に気づく', metres(LAMP.shows[d.lamp]) + ' m 先から（夜）', { tone: 'bad' })] : []);
const senses = (d) => [...['hear', 'sight'].filter((k) => d[k]).map((k) => pctRow(FX_NAMES[k], d[k])), ...nightRow(d),
  ...['fog', 'flash', 'aim'].filter((k) => d[k]).map((k) => pctRow(k === 'flash' ? '閃光への備え' : FX_NAMES[k], d[k])), ...heatRow(d)];
/** 「第二倉庫 三番棚」: where the lock of a key is. */
export function lockPlace(lock) {
  if (lock === 'any') return '陸の保管庫と箱';
  const l = LOCK_BY_ID[lock];
  return l ? (MAPS[l.map] ? MAPS[l.map].name : '') : '陸の保管庫の扉';
}

/** How well the player knows guns of this kind (腕前). The numbers of the gun stay those of the gun. */
const skillRow = (d) => { const id = GUN_SKILL[d.wclass]; return id && G.profile ? [row('腕前', SKILLS[id].n + ' Lv ' + levelOf(G.profile.skills?.[id]))] : []; };

const ROWS = {
  weapon(it, d) {
    const g = gunDef(it), ld = it.ld, own = traitOf(d);
    return [
      ...(own ? [row('持ち味', own.name, { wide: true, tone: 'own', say: own.say })] : []),
      row('口径', CALIBER_NAMES[d.caliber]), row('装弾数', magOf(it) + '発'), row('連射', g.rpm + '発/分'), row('射撃', d.auto ? '連射' : d.burst ? d.burst + '点射' : '単発'),
      ...(ld ? [row('装填中', ld.n > 0 && ld.a ? ld.n + '発 · ' + (def(ld.a).short || def(ld.a).name) : '空')] : []), ...(it.u ? wearRow(it) : []),
      ...lampRow(g), ...nightRow({ lamp: g.lamp }), ...aimedRows(g), ...skillRow(d),
    ];
  },
  ammo: (it, d) => [
    row('口径', CALIBER_NAMES[d.caliber]), row('威力', d.dmg + (d.pellets > 1 ? ' ×' + d.pellets : '')), row('貫通力', d.pen), piercesRow(d), row('防具の傷め方', Math.round(d.armorDmg * 100) + '%'),
    ...(d.acc ? [pctRow('精度', d.acc)] : []), ...(d.rec ? [pctRow('反動', d.rec, -1)] : []), ...(d.noi ? [pctRow('銃声', d.noi, -1)] : []), ...(d.spd ? [pctRow('弾速', d.spd)] : []), ...(d.frag ? [row('出血', '+' + d.frag + '%', { tone: 'good' })] : []),
    ...(d.jam ? [pctRow('弾詰まり', d.jam, -1)] : []), ...(d.lit ? [row('曳光', '当てた敵が3秒光る', { tone: 'good', wide: true })] : []), ...(d.stop ? [row('衝撃', '当てた敵がよろめく', { tone: 'good', wide: true })] : []),
  ],
  part: (it, d) => [
    row('取付位置', PART_SLOTS[d.slot].name), ...(d.mag ? [row('装弾数', d.mag + '発')] : []), ...(d.zoom ? [row('倍率', d.zoom + '倍')] : []), ...(d.sup ? [row('消音', 'あり', { tone: 'good' })] : []),
    ...(d.flash ? [row('発射炎', '隠す', { tone: 'good' })] : []), ...lampRow(d), ...nightRow({ lamp: d.lamp }), ...(d.laser ? [row('レーザー', 'あり')] : []), ...aimedRows(d), ...shownRow(d),
    ...(d.mount ? [row('照準器と併用', PART_STATS.stl.name + ' +3%', { tone: 'good' })] : []),
    ...Object.keys(PART_STATS).filter((k) => d.mod[k]).map((k) => pctRow(PART_STATS[k].name, d.mod[k], PART_STATS[k].good)),
  ],
  armor: (it, d) => [
    row('防護等級', 'クラス' + d.tier), ...wearRow(it, '耐久'), ...stopRows(it, d), row('素材', (MAT_CARE[d.mat] || MAT_CARE.aramid).name), row('守る所', ['胸', ...Object.keys(COVER).filter((k) => d.cov?.includes(k)).map((k) => COVER[k])].join('・')), ...wornRows(d), ...speedRow(d),
  ],
  helmet: (it, d) => [
    row('防護等級', 'クラス' + d.tier), ...wearRow(it, '耐久'), ...stopRows(it, d), row('素材', (MAT_CARE[d.mat] || MAT_CARE.aramid).name), row('守る所', d.face ? '頭・顔' : '頭'), ...lampRow(d), ...senses(d), ...shownRow(d), ...wornRows(d), ...speedRow(d), ...(d.noaux ? [row('補助装備', '付けられない', { tone: 'bad' })] : []),
  ],
  aux: (it, d) => [...senses(d), ...wornRows(d)],
  rig(it, d) {
    const g = it.g, [w, h] = g ? [g.w, g.h] : d.grid || [0, 0];
    return [row('容量', w + '×' + h + '（' + w * h + 'マス）'), ...(g ? [row('中身', g.items.length + '点')] : []), ...(d.load ? [pctRow('中身の重さ', d.load, -1)] : []), ...(d.cradle ? [pctRow(TYPE_NAMES[d.cradle] + 'はさらに', -d.relief, -1)] : []), ...(d.rld ? [pctRow('装填', d.rld)] : []),
      ...(d.tier ? ROWS.armor(it, d) : [...wornRows(d), ...speedRow(d)])];
  },
  backpack: (it, d) => ROWS.rig(it, d),
  med(it, d, o) {
    const u = o.sk ? skilledUse(d.use, o.sk) : d.use, t = o.time ? o.time(u.time, d) : u.time + '秒';
    return [
      ...(u.heal ? [row('回復', '+' + Math.round(u.heal) + ' HP', { tone: 'good' })] : []), ...(u.bl || u.stopBleed ? [row('止血', u.bl === 2 ? '大出血まで' : '軽い出血')] : []), ...(u.fr ? [row('骨折', '固定する')] : []),
      ...(u.sg ? [row('手術', '動かない部位を' + u.sg + '%まで戻す', { wide: true })] : []), ...(u.pk ? [row('痛み止め', clock(u.pk))] : []), ...(u.stamina ? [row('スタミナ', '全回復')] : []),
      ...(u.w ? [row('水分', sign(Math.round(u.w)), tone(u.w))] : []), ...(u.e ? [row('栄養', sign(Math.round(u.e)), tone(u.e))] : []), ...buffRows(u), row('使用時間', t, t.length > 6 ? { wide: true, tone: 'good' } : null), ...(d.uses > 1 ? [row('残り', (it.q ?? d.uses) + '/' + d.uses + '回')] : []),
    ];
  },
  food: (it, d, o) => ROWS.med(it, d, o),
  throw: (it, d) => [
    row('種類', THROW[d.kind]), ...(d.dmg && d.kind !== 'smoke' ? [row(d.kind === 'fire' || d.kind === 'gas' ? '毎秒のダメージ' : 'ダメージ', d.dmg)] : []), ...(d.kind === 'frag' ? [row('貫通力', d.pen || 20)] : []),
    ...(d.kind === 'decoy' ? [row('聞こえる範囲', metres(decoyReach(d)) + ' m')] : d.rad ? [row('範囲', '半径 ' + d.rad + ' m')] : []),
    ...(d.fuse ? [row('信管', d.fuse + '秒')] : []), ...(d.dur ? [row('続く時間', d.dur + '秒')] : []), row('飛距離', (d.thr || 10) + ' m'),
  ],
  charm: (it, d) => [
    row('効く場所', d.rarity < 7 ? 'ポケットかセーフポーチ' : 'ポケット', { wide: true }),
    ...(d.once === 'rise' ? [row('レイドで1度だけ', '倒れる代わりにHP1で踏みとどまる', { wide: true, tone: 'good', hint: '2.5秒のあいだ傷を負わず、強い光で近くの敵の目をくらませる' })] : []), ...wornRows(d),
  ],
  tool: (it, d) => [
    ...(d.fix ? [row('手入れ', d.fix === 'gun' ? '銃' : '防具'), row('直る量', '+' + d.amt), ...(d.loss ? [pctRow('上限の減り', -d.loss)] : [])] : []),
    ...(d.plate ? [row('リグに収納', '胴の防具の消耗を20％軽減。被弾ごとに1回分', { wide: true })] : []),
    ...(d.blade ? [row('近接の威力', d.blade.power), row('間合い', d.blade.reach + ' m'), row('次の一振り', d.blade.rest + '秒')] : []),
    ...(d.pick ? [row('解錠', d.t + '秒'), row('音', (d.noi ?? 50) + '%')] : []), ...(d.uses > 1 ? [row('残り', (it.q ?? d.uses) + '/' + d.uses + '回')] : []),
  ],
  key: (it, d) => d.vault ? [
    row('地区', MAPS[VAULT_BY_ID[d.vault].map].name),
    row('水際', VAULT_BY_ID[d.vault].zone),
    row('開く場所', VAULT_BY_ID[d.vault].mark + '・' + VAULT_BY_ID[d.vault].name, { wide: true }),
    row('貴重以上', '+' + VAULT_BY_ID[d.vault].points + 'ポイント'),
    row('残り', (it.q ?? d.uses) + '/' + d.uses + '回'),
  ] : d.entry ? [row('行き先', MAPS[d.entry].name), row('出撃時', '1枚消費')] : [row('開く場所', lockPlace(d.lock || ''), { wide: true }), ...(d.uses > 1 ? [row('残り', (it.q ?? d.uses) + '/' + d.uses + '回')] : [])],
};
/** 霧札, 宝の地図 and the sheets of the 日誌 (type 'slip'); a slip of another kind says nothing here */
ROWS.slip = (it, d) => {
  if (d.slip === 'card') { const { c, lv } = cardOf(d), s = sides(c, lv); return [row('よい面', s.up, { wide: true, tone: 'good', side: 1 }), row('悪い面', s.down, { wide: true, tone: 'bad', side: 1 })]; }
  if (d.slip === 'chart') return [row('地区', MAPS[d.chart.map].name), row('宝の格', d.chart.rank + '/6')];
  if (d.slip === 'page') return [row('日誌', pageRead(G.profile, d.page) ? 'もう綴じてある' : 'まだ綴じていない', { tone: pageRead(G.profile, d.page) ? '' : 'good' }), row('頁', d.page + '/' + PAGES.length)];
  return goodsRows(it, d);
};
const casketRows = (d) => [row('配分', ODDS_NAME[d.casket.odds] + '（平均は箱の値段とほぼ同じ）', { wide: true }), ...oddsRows(d).map((r) => row(r.name + ' ' + r.p + '%', r.text, { wide: true }))];
/** What reading a handbook brings this player: 「手当て Lv 6 → 9」, 「手当て +30」 where that is less than a level. */
export function teachText(p, t) {
  const from = (p && p.skills && p.skills[t.id]) || 0, gain = lesson(p, t), a = levelOf(from), b = levelOf(from + gain);
  return gain ? SKILLS[t.id].n + (b > a ? ' Lv ' + a + ' → ' + b : ' +' + gain) : '';
}
function teachRows(t) {
  const v = teachText(G.profile, t);
  return [row('読むと', v || '教わることは、もうない', { wide: true, tone: v ? 'good' : 'bad' }), row('教わる上限', 'Lv ' + t.to)];
}
function siteRows(ids) {
  return ids.map((id, i) => {
    const a = LOCK_BY_ID[id];
    return row('場所 ' + (i + 1), a.zone + '・' + a.box + '（' + a.x + ', ' + a.y + '）', { wide: true });
  });
}
/** The word for a kind of goods; what is still sealed goes by its shelf in the dock market: 「弾薬箱」, 「封入品」. */
export const goodsName = (d) => (d.parcel ? MARKET_GROUPS[marketGroup(d)] : CAT_NAMES[d.cat]) || TYPE_NAMES[d.type] || '';
const goodsRows = (it, d) => [
  ...(d.casket ? casketRows(d) : []),
  ...contentsOf(d).map((name, i) => row('中身 ' + (i + 1), name, { wide: true })),
  ...(d.points ? siteRows(d.points) : []),
  ...(d.bounty ? [row('懸賞', goalPlace(d.bounty.goal) + '。' + goalText(d.bounty.goal), { wide: true }), row('差出人', d.bounty.by, { wide: true })] : []),
  ...(d.teach ? teachRows(d.teach) : []), ...(CAT_NAMES[d.cat] ? [row('種類', goodsName(d))] : []), ...(d.map ? [row('出る場所', MAPS[d.map].name)] : [])];

/**
 * What the player makes of medicine and food, in the raid or in the port: { sk, mul(d) (the time of a use ×), time(sec, d) }, the last as
 * Actor.startHeal counts it and with what makes it faster: 「1.5秒（医務室 -25%）」, 「1.1秒（医務室と腕前 -40%）」.
 */
export function hands() {
  const a = G.raid && G.raid.player, p = G.profile, inv = a ? a.inv : p && p.loadout, sk = a ? a.sk : skillSet(p), gear = (inv && gearEffects(inv).med) || 0;
  const bay = a ? a.healMul || 1 : raidPerks(p).healMul, own = a && a.fit ? a.fit.hands / a.fit.med : 1 / (1 + capped('med', gear + sk.heal.med * 100) / 100);   // in the raid wounded arms count, too
  const mul = (d) => (d.type === 'med' ? bay * own : 1);
  return { sk, mul, time(sec, d) {
    const m = mul(d), why = m === 1 ? '' : [bay < 1 ? '医務室' : '', own < 1 && gear > 0 ? '装備' : '', own < 1 && sk.heal.med > 0 ? '腕前' : ''].filter(Boolean).join('と');
    return Math.round((sec || 2) * m * 100) / 100 + '秒' + (why && m < 0.995 ? '（' + why + ' -' + Math.round((1 - m) * 100) + '%）' : '');
  } };
}

/** Rows of the card of an item. x: instance, definition or id. */
export function factRows(x, o = {}) {
  const it = typeof x === 'string' ? { id: x } : x.type ? { id: x.id } : x, d = def(it);
  if (d.missing) return [];
  const relic = d.shore ? [
    row('入手先', '通常の4地区の箱', { wide: true }),
    row('セーフポーチ', '対象外', { wide: true }),
  ] : d.rarity === 8 ? [
    row('セーフポーチ・保険', '対象外', { wide: true }),
  ] : d.rarity === 7 ? [
    row('環礁の敵から受けるダメージ', it.d === 0 ? '破損中' : '−' + WARD + '%', { wide: true, tone: it.d === 0 ? 'bad' : 'good' }),
    row('セーフポーチ・保険', '対象外', { wide: true }),
  ] : [];
  return [...relic, ...(ROWS[d.type] ? ROWS[d.type](it, d, o) : goodsRows(it, d)), ...(d.stack ? [row('数量', (it.n || 1) + '/' + d.stack)] : [])];
}

/** One line for an offer. */
export function factLine(x) {
  const d = x && x.type ? x : def(x), join = (...l) => l.filter(Boolean).join(' · ');
  if (d.blade) return join('近接 ' + d.blade.power, '間合い ' + d.blade.reach + ' m', '解錠 ' + d.t + '秒');
  if (d.plate) return join('防護板', '消耗 −20%', d.uses + '回');
  if (d.band) return join('腕章', ...wornRows(d).slice(0, 2).map((q) => q.k + ' ' + q.v));
  if (d.cradle) return join('専用収納', d.grid.join('×') + 'マス', TYPE_NAMES[d.cradle] + ' −' + d.relief + '%');
  if (d.points) return join('地図', '鍵付きの箱 ' + d.points.length + 'か所');
  if (d.survey) return join(d.radius ? '測量器具' : '地図', d.radius ? '半径 ' + d.radius + ' m' : '近くの鍵付きの箱');
  switch (d.type) {
    case 'weapon': return join(WCLASS[d.wclass].name, CALIBER_NAMES[d.caliber], d.mag + '発', d.tr ? traitOf(d).name : '');
    case 'ammo': return join(CALIBER_NAMES[d.caliber], '威力 ' + d.dmg + (d.pellets > 1 ? '×' + d.pellets : ''), piercing(d) ? '防具' + piercing(d) + 'まで抜く' : '防具に弱い');
    case 'part': {   // what only this kind of part can do comes before the figures
      const own = [...(d.lamp ? lampRow(d) : nightRow(d)), ...heatRow(d)].map((r) => r.k + ' ' + r.v);
      return join(d.mount ? '取付金具' : PART_SLOTS[d.slot].name, d.mag ? d.mag + '発' : d.zoom ? d.zoom + '倍' : '', ...own, ...Object.keys(PART_STATS).filter((k) => d.mod[k]).slice(0, 2 - own.length).map((k) => PART_STATS[k].name + ' ' + sign(d.mod[k]) + '%'));
    }
    case 'armor': case 'helmet': return join(TYPE_NAMES[d.type], 'クラス' + d.tier, '耐久 ' + d.dur);
    case 'aux': {   // what it is bought for first, then what it costs
      const own = [...heatRow(d), ...nightRow(d)], rest = senses(d).filter((r) => !own.some((q) => q.k === r.k));
      return join(TYPE_NAMES.aux, ...[...own, ...rest.filter((r) => r.tone === 'good'), ...rest.filter((r) => r.tone !== 'good')].slice(0, 2).map((r) => r.k + ' ' + r.v));
    }
    case 'rig': case 'backpack': return join(TYPE_NAMES[d.type], d.grid[0] + '×' + d.grid[1] + 'マス', d.tier ? 'クラス' + d.tier : '');
    case 'med': case 'food': {
      const u = d.use;
      return join(u.heal ? '回復 ' + u.heal : '', u.bl === 2 ? '大出血も止血' : u.bl || u.stopBleed ? '止血' : '', u.sg ? '手術 ' + u.sg + '%' : '', u.fr ? '骨折' : '', u.pk ? '痛み止め' : '', u.w > 0 ? '水分 +' + u.w : '', u.e > 0 ? '栄養 +' + u.e : '',
        ...(u.heal || u.bl ? [] : (u.b || []).filter((f) => f.v > 0).slice(0, 2).map((f) => FX_NAMES[f.id] + ' ' + sign(f.v) + UNIT[f.id])), d.uses > 1 ? d.uses + '回' : '');
    }
    case 'charm': return join(TYPE_NAMES.charm, ...wornRows(d).slice(0, 2).map((r) => r.k + ' ' + r.v));
    case 'throw': return join(d.cast ? '発射装置' : '', THROW[d.kind], d.kind === 'decoy' ? metres(decoyReach(d)) + ' m 先まで聞こえる' : d.rad ? '半径 ' + d.rad + ' m' : '');
    case 'tool': return join(d.fix ? (d.fix === 'gun' ? '銃の手入れ' : '防具の手入れ') : d.pick ? '解錠 ' + d.t + '秒' : TYPE_NAMES.tool, d.uses > 1 ? d.uses + '回' : '');
    case 'key': return join(TYPE_NAMES.key, d.vault ? VAULT_BY_ID[d.vault].name : d.entry ? MAPS[d.entry].name + 'への渡航' : lockPlace(d.lock || ''));
    case 'slip': {
      if (d.slip === 'chart') return join(MAPS[d.chart.map].name, '宝の格 ' + d.chart.rank);
      if (d.slip === 'page') return join('日誌 ' + d.page + '頁', pageRead(G.profile, d.page) ? '綴じてある' : '');
      if (d.slip === 'card') return join('霧札', GIST[cardOf(d).c.id]);
      if (d.slip === 'bounty') return join('懸賞状', MAPS[d.bounty.goal.map].name);
      return TYPE_NAMES.slip;
    }
    default: return d.casket ? join('封じ箱', ODDS_NAME[d.casket.odds]) : d.parcel ? join('未開封', ...contentsOf(d)) : join(CAT_NAMES[d.cat] || TYPE_NAMES[d.type] || '', d.teach ? SKILLS[d.teach.id].n : '');
  }
}

/** Guns of the list (instances) that take this part. */
export const gunsFor = (part, guns) => guns.filter((g) => def(g).type === 'weapon' && partFits(g, part));
/** What a part or a round fits: 「ケストレル系の弾倉」, 「小銃など」. */
export function fitsText(d) {
  if (d.type === 'ammo') return CALIBER_NAMES[d.caliber] + 'の銃';
  if (d.type !== 'part') return '';
  const n = d.fits.map((f) => (FAMILIES[f] ? FAMILIES[f].name : WCLASS[f] ? WCLASS[f].name : f === 'hand' ? '拳銃' : f === 'long' ? '長物' : '')).filter(Boolean);
  if (n.length) return n.slice(0, 3).join('・') + (n.length > 3 ? 'など' : '');
  if (d.slot === 'stk') return '銃床が' + d.fits.map((t) => ({ A: '管の', B: '折り畳みの', C: '木箱型の', D: '散弾銃の', E: '針金の' }[t])).join('・') + '銃';
  return d.slot === 'mz' ? d.fits.map((t) => ({ S: '拳銃弾', M: '小口径の小銃弾', L: '大口径の小銃弾', X: '狙撃弾', G: '散弾' }[t])).filter(Boolean).join('・') + 'の銃' : '';
}

/** What somebody wants the item for now, the most useful first: [{ kind, id, text, n (units that are still asked for, of a swap or a recipe the units for one) }] */
export function usesOf(p, id) {
  const out = [], d = def(id);
  for (const t of openWork(p)) {
    const g = t.goal, st = taskState(p, t.id);
    if (g.type !== 'handover') continue;
    if (g.item === id || (g.cat && g.cat === goodsOf(d))) out.push({ kind: 'task', id: t.id, text: (t.kind ? '張り紙「' : '依頼「') + t.name + '」の品', n: Math.max(1, (g.n || 1) - (st.progress || 0)) });
  }
  if (d.parcel) out.push({ kind: 'find', text: '倉庫で開封すると中身をすべて取り出せる' });
  if (d.casket) out.push({ kind: 'find', text: '拠点で開けるまで中身は分からない' });
  if (d.slip === 'card') out.push({ kind: 'find', text: '1人の出撃の前に1枚だけ置く。出撃で使い切る。' });
  if (d.slip === 'chart') out.push({ kind: 'map', text: '持つか倉庫に置いて1人で出撃し、×の場所で掘る。' });
  if (d.slip === 'page' && !pageRead(p, d.page)) out.push({ kind: 'read', text: '拠点で読むと日誌に綴じられる', n: 1 });
  if (d.points || d.survey) out.push({ kind: 'map', text: '持ち歩くと地図に水色の目印が付く' });
  if (d.blade) out.push({ kind: 'find', text: '近くの敵に向き、調べるボタンで攻撃' });
  if (d.plate) out.push({ kind: 'find', text: 'リグに入れて使うか、拠点で防具の補修に使う' });
  if (d.cast) out.push({ kind: 'find', text: '投げ物の操作で発射。低く速く飛ぶ' });
  for (const s of setsWanting(p, id)) out.push({ kind: 'set', id: s.id, text: '収集「' + s.name + '」の品', n: 1 });
  if (d.teach && lesson(p, d.teach)) out.push({ kind: 'read', id: d.teach.id, text: '拠点で読むと' + SKILLS[d.teach.id].n + 'が伸びる。本はなくなる', n: 1 });
  for (const m of Object.keys(MODULES)) {
    const next = levelData(m, moduleLevel(p, m) + 1), need = next && next.items.find(([i]) => i === id);
    if (need) out.push({ kind: 'upgrade', id: m, text: MODULES[m].name + ' Lv ' + (moduleLevel(p, m) + 1) + ' に' + need[1] + '点', n: need[1] });
  }
  for (const r of RECIPES) { const need = r.in.find(([i]) => i === id); if (need) out.push({ kind: 'craft', id: r.id, text: def(r.out[0]).name + 'の材料', n: need[1] }); }
  const rows = barterUses(id), by = new Map();
  for (const b of rows) by.set(b.by, (by.get(b.by) || []).concat(b));
  for (const [t, l] of by) out.push({ kind: 'barter', id: l[0].id, text: TRADERS[t].name + 'が' + def(l[0].get[0]).name + (l.length > 1 ? 'など' : '') + 'と交換', n: Math.max(...l.map((b) => b.give.find(([i]) => i === id)[1])) });
  return out;
}
export const metres = (px) => Math.round(px / TILE);
