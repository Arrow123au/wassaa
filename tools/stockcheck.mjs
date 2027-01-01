// tools/stockcheck.mjs — 渡りの支度 (js/data/trek.js): are the quotas of docs/CODEX_ITEMS.md met, and is every new thing worth its place?
//   node tools/stockcheck.mjs                 every module that has items, and the whole chapter
//   node tools/stockcheck.mjs field           one module (book | field | wear | guns | parts)
//   node tools/stockcheck.mjs field --rows    every new thing: nearest relative, neighbours in price it hardly differs from, price for what it does
//   node tools/stockcheck.mjs --find [--root=<checkout>]   how often eight open boxes hold what jobs and crafts ask for (docs/SYSTEMS.md §9)
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { KINDS, things, apart, edge, fair } from './balance.mjs';
import { MODULES } from './catlint.mjs';
import { FAMILIES, PART_STATS } from '../js/data/gunsys.js';
import { ITEMS } from '../js/data/items.js';
import SOUNDINGS from '../js/data/cat/soundings.js';
import { dexCode } from '../js/game/dex.js';
import { sockets } from '../js/game/gun.js';

const T = (type, more = () => true) => (d) => d.type === type && more(d);
const fx = (id) => (d) => !!((d.fx && d.fx[id] > 0) || (d.use && (d.use.b || []).some((b) => b.id === id)));
const goods = (d) => (d.type === 'valuable' || d.type === 'junk') && d.cat !== 'book';
const gun = (c, more) => T('weapon', (d) => d.wclass === c && (!more || more(d)));
const part = (s, more) => T('part', (d) => d.slot === s && (!more || more(d)));
const many = (list, make) => list.map(make);
const room = (d) => d.grid[0] * d.grid[1];
const LIGHT = [0, 1.5, 2.5, 5, 7, 8.5, 10.5];   // kg: armour below this is light for its class
const SKILLS = 'pistol smg shot rifle far load carry run wear food heal search lock quiet ear throw deal craft'.split(' ');   // what a handbook may teach
const isNew = /^k[bfwgp]_/;                      // the forms of this chapter

/** exact: [what, test, number by rarity r1…r5]; least: [what, test, at least so many] (one thing may count for several); most: at most so many */
export const PLAN = {
  book: { exact: [['手引き書', (d) => d.cat === 'book', [0, 0, 18, 6, 0]]], least: [] },
  field: {
    exact: [['薬', T('med'), [16, 22, 22, 14, 6]], ['食べ物', T('food', (d) => !d.drink), [17, 20, 15, 7, 3]], ['飲み物', T('food', (d) => d.drink), [11, 12, 9, 4, 2]],
      ['品物', goods, [9, 3, 6, 6, 12]]],
    least: [
      ['軽い出血を止める薬', T('med', (d) => d.use.bl === 1), 6], ['重い出血を止める薬', T('med', (d) => d.use.bl === 2), 8], ['骨折の薬', T('med', (d) => d.use.fr), 8], ['手術の薬', T('med', (d) => d.use.sg), 8],
      ['手術の薬 r1', T('med', (d) => d.use.sg && d.rarity === 1), 1], ['体力の薬（出血・骨折・手術なし）', T('med', (d) => d.use.heal >= 10 && !d.use.bl && !d.use.fr && !d.use.sg), 12], ['痛み止め', T('med', (d) => d.use.pk), 12],
      ['水か腹も満たす薬', T('med', (d) => d.use.w > 0 || d.use.e > 0), 5], ...many(['blast', 'med', 'nv', 'swap', 'toss', 'hunger', 'hear', 'quiet', 'search', 'thirst', 'carry', 'clot', 'sight'], (id) => ['効き目 ' + id + ' の薬', T('med', fx(id)), 1]),
      ['5回以上に分ける食べ物', T('food', (d) => !d.drink && d.uses >= 5), 14], ['全部で120以上の腹持ち', T('food', (d) => !d.drink && (d.use.e || 0) * d.uses >= 120), 10], ['1マス1回で30以上', T('food', (d) => !d.drink && d.uses === 1 && d.w * d.h === 1 && d.use.e >= 30), 10],
      ['水も10以上ある食べ物', T('food', (d) => !d.drink && d.use.w >= 10), 8], ...many(['res', 'toss', 'hear', 'med', 'quiet', 'carry', 'run'], (id) => ['効き目 ' + id + ' の食べ物・飲み物', T('food', fx(id)), 3]),
      ['全部で150以上の水', T('food', (d) => d.drink && (d.use.w || 0) * d.uses >= 150), 10], ['水15・腹10以上の飲み物', T('food', (d) => d.drink && d.use.w >= 15 && d.use.e >= 10), 6],
    ],
    // only kinds and rarities that no job, craft or collection asks for (docs/CODEX_ITEMS.md §7)
    cells: { souv: [3, 3, 3, 3, 3], art: [3, 0, 3, 0, 0], jewel: [3, 0, 0, 0, 0], house: [0, 0, 0, 3, 1], coll: [0, 0, 0, 0, 1], doc: [0, 0, 0, 0, 1], elec: [0, 0, 0, 0, 2], medsup: [0, 0, 0, 0, 1], office: [0, 0, 0, 0, 1], toy: [0, 0, 0, 0, 2] },
  },
  wear: {
    exact: [
      ...many([[10, 0, 0, 0, 0], [4, 9, 0, 0, 0], [0, 6, 10, 0, 0], [0, 0, 8, 7, 0], [0, 0, 0, 5, 5], [0, 0, 0, 0, 6]], (w, i) => ['防具 クラス' + (i + 1), T('armor', (d) => d.tier === i + 1), w]),
      ...many([[8, 0, 0, 0, 0], [5, 7, 0, 0, 0], [0, 7, 7, 0, 0], [0, 0, 6, 7, 0], [0, 0, 0, 4, 4], [0, 0, 0, 0, 5]], (w, i) => ['ヘルメット クラス' + (i + 1), T('helmet', (d) => d.tier === i + 1), w]),
      ['ヘッドギア', T('aux'), [10, 12, 12, 7, 4]], ['ふつうのリグ', T('rig', (d) => !d.tier), [10, 12, 8, 4, 2]], ['装甲リグ', T('rig', (d) => d.tier), [0, 2, 5, 4, 3]], ['バックパック', T('backpack'), [12, 14, 12, 8, 4]],
    ],
    least: [
      ...many([['alu', 12], ['titan', 10], ['ceramic', 12], ['comp', 10]], ([m, n]) => ['素材 ' + m + ' の防具', T('armor', (d) => d.mat === m), n]), ['脚も守る防具', T('armor', (d) => (d.cov || []).includes('legs')), 14], ['腕も守る防具', T('armor', (d) => (d.cov || []).includes('arms')), 16],
      ['クラスの割に軽い防具', T('armor', (d) => d.weight < LIGHT[d.tier]), 14], ...many(['hear', 'reg', 'run', 'sight', 'hunger', 'thirst', 'res', 'swap', 'med', 'search'], (id) => ['効き目 ' + id + ' の防具', T('armor', fx(id)), 4]),
      ['灯り付きのヘルメット', T('helmet', (d) => d.lamp), 8], ['暗視付きのヘルメット', T('helmet', (d) => d.nv), 5], ['耳が良くなるヘルメット', T('helmet', (d) => d.hear > 0), 8], ['目が良くなるヘルメット', T('helmet', (d) => d.sight > 0), 8], ...many(['reg', 'toss', 'med', 'carry'], (id) => ['効き目 ' + id + ' のヘルメット', T('helmet', fx(id)), 3]),
      ['暗視のヘッドギア', T('aux', (d) => d.nv), 8], ['暗視のヘッドギア r1〜r2', T('aux', (d) => d.nv && d.rarity < 3), 3], ['熱を見るヘッドギア', T('aux', (d) => d.heat), 4], ['耳のヘッドギア', T('aux', (d) => d.hear > 0), 9], ['霧のヘッドギア', T('aux', (d) => d.fog > 0), 10], ['目のヘッドギア', T('aux', (d) => d.sight > 0), 6], ['狙いのヘッドギア', T('aux', (d) => d.aim > 0), 5], ['閃光よけのヘッドギア', T('aux', (d) => d.flash > 0), 3],
      ...many(['carry', 'clot', 'run', 'toss'], (id) => ['効き目 ' + id + ' のヘッドギア', T('aux', fx(id)), 2]),
      ['装甲リグ クラス6', T('rig', (d) => d.tier === 6), 2], ['ふつうのリグ 8マスまで', T('rig', (d) => !d.tier && room(d) <= 8), 10], ['ふつうのリグ 9〜12マス', T('rig', (d) => !d.tier && room(d) > 8 && room(d) <= 12), 11], ['ふつうのリグ 15マス以上', T('rig', (d) => !d.tier && room(d) >= 15), 12],
      ...many([[1, 9, 8], [10, 12, 8], [15, 18, 10], [20, 24, 8], [25, 30, 8], [32, 40, 6], [42, 48, 2]], ([a, b, n]) => [`バックパック ${a}〜${b}マス`, T('backpack', (d) => room(d) >= a && room(d) <= b), n]), ...many(['res', 'hear', 'aim', 'swap'], (id) => ['効き目 ' + id + ' のバックパック', T('backpack', fx(id)), 2]),
    ],
  },
  guns: {
    exact: [['拳銃', gun('pistol'), [7, 8, 6, 3, 2]], ['短機関銃', gun('smg'), [5, 7, 5, 3, 2]], ['散弾銃', gun('shotgun'), [5, 5, 4, 3, 1]], ['小銃', gun('rifle'), [5, 7, 7, 5, 2]], ['選抜射手銃', gun('dmr'), [3, 4, 4, 2, 1]], ['狙撃銃', gun('sniper'), [3, 3, 3, 2, 1]], ['機関銃', gun('lmg'), [2, 4, 3, 2, 1]],
      ['弾薬', T('ammo'), [7, 8, 8, 5, 2]], ['弾倉', part('mag'), [8, 10, 11, 8, 3]], ['銃身', part('brl'), [8, 8, 7, 5, 2]]],
    most: [['消音の銃 r1〜r2', T('weapon', (d) => d.sup && d.rarity < 3), 4]],   // guards and strays draw from these: with nineteen of them twice as many enemies could not be heard
    least: [
      ['連射できる拳銃', gun('pistol', (d) => d.auto), 6], ['消音の拳銃', gun('pistol', (d) => d.sup), 3], ['点射の拳銃', gun('pistol', (d) => d.burst), 2], ['20発以上の拳銃', gun('pistol', (d) => d.mag >= 20), 3], ['灯りか暗視付きの拳銃', gun('pistol', (d) => d.lamp || d.nv), 2],
      ['単発の短機関銃（カービン）', gun('smg', (d) => !d.auto && !d.burst), 5], ['.22 の短機関銃', gun('smg', (d) => d.caliber === '22'), 3], ['.357 の短機関銃', gun('smg', (d) => d.caliber === '357'), 2], ['消音の短機関銃', gun('smg', (d) => d.sup), 2], ['点射の短機関銃', gun('smg', (d) => d.burst), 2], ['45発以上の短機関銃', gun('smg', (d) => d.mag >= 45), 2],
      ['消音の散弾銃', gun('shotgun', (d) => d.sup), 2], ['連射できる散弾銃', gun('shotgun', (d) => d.auto), 2], ['10発以上の散弾銃', gun('shotgun', (d) => d.mag >= 10), 2],
      ['点射の小銃', gun('rifle', (d) => d.burst), 4], ['消音の小銃', gun('rifle', (d) => d.sup), 3], ['単発の小銃', gun('rifle', (d) => !d.auto && !d.burst), 3], ['45発以上の小銃', gun('rifle', (d) => d.mag >= 45), 2], ['灯りか暗視付きの小銃', gun('rifle', (d) => d.lamp || d.nv), 2],
      ['消音の選抜射手銃', gun('dmr', (d) => d.sup), 2], ['5.45mm の選抜射手銃', gun('dmr', (d) => d.caliber === '545'), 2], ['7.62mm短 の選抜射手銃', gun('dmr', (d) => d.caliber === '762s'), 2], ['連射できる選抜射手銃', gun('dmr', (d) => d.auto), 2],
      ['6.8mm の狙撃銃', gun('sniper', (d) => d.caliber === '68'), 3], ['.22 の狙撃銃', gun('sniper', (d) => d.caliber === '22'), 1], ['消音の狙撃銃', gun('sniper', (d) => d.sup), 2], ['7.62mm短 の機関銃', gun('lmg', (d) => d.caliber === '762s'), 3], ['消音の機関銃', gun('lmg', (d) => d.sup), 1], ['点射の機関銃', gun('lmg', (d) => d.burst), 1],
      ...many([['127', 4], ['86', 4], ['68', 3], ['22', 2], ['357', 2], ['57', 2], ['20g', 2], ['45', 2], ['12g', 2], ['545', 2], ['762s', 2], ['9mm', 1], ['556', 1], ['762', 1]], ([c, n]) => ['弾薬 ' + c, T('ammo', (d) => d.caliber === c), n]),
      ...many(['hnd', 'kwz', 'gul', 'wsp', 'trn', 'tob', 'mul', 'cor', 'kes', 'kum', 'vul', 'yad', 'she', 'her', 'owl', 'orc', 'wal', 'mam'], (f) => ['弾倉 ' + f, part('mag', (d) => d.fits.includes(f)), 2]),
      ...many([[1, 'gul her mam orc trn vul yad'], [2, 'kes owl wal'], [3, 'cor gul mam orc trn'], [4, 'her hnd kes tob wal']], ([r, l]) => ['銃身 r' + r + '（' + l + '）', (d) => part('brl')(d) && d.rarity === r && d.fits.some((f) => l.split(' ').includes(f)), l.split(' ').length]),
    ],
  },
  parts: {
    exact: [['銃口', part('mz'), [8, 9, 9, 5, 3]], ['照準器', part('st'), [8, 9, 10, 6, 3]], ['ライト・レーザー', part('tac'), [7, 8, 8, 5, 2]], ['グリップ', part('grp'), [8, 9, 7, 4, 2]], ['ストック', part('stk'), [8, 9, 8, 5, 2]], ['内部部品', part('inr'), [6, 8, 7, 5, 2]], ['投げ物', T('throw'), [7, 12, 11, 7, 3]], ['工具', T('tool'), [6, 7, 6, 4, 2]]],
    least: [
      ...many(['S', 'M', 'L', 'X', 'G'], (f) => ['銃口 ' + f, part('mz', (d) => d.fits.includes(f)), 6]), ['銃口 X の r1', part('mz', (d) => d.fits.includes('X') && d.rarity === 1), 2], ['拳銃の照準器', part('st', (d) => d.fits.includes('hand')), 12], ['暗視か熱の照準器', part('st', (d) => d.nv || d.heat), 4],
      ['拳銃のライト・レーザー', part('tac', (d) => d.fits.includes('hand')), 12], ['拳銃のグリップ', part('grp', (d) => d.fits.includes('hand')), 10], ...many(['A', 'B', 'C', 'D', 'E'], (f) => ['ストック ' + f, part('stk', (d) => d.fits.includes(f)), 6]), ...many([['pistol', 4], ['smg', 5], ['shotgun', 4], ['rifle', 4], ['dmr', 4], ['sniper', 4], ['lmg', 4]], ([c, n]) => ['内部部品 ' + c, part('inr', (d) => d.fits.includes(c)), n]), ['内部部品 smg の r4', part('inr', (d) => d.fits.includes('smg') && d.rarity === 4), 2],
      ...many([['frag', 8], ['smoke', 7], ['fire', 6], ['flash', 6], ['gas', 5], ['decoy', 4], ['flare', 4]], ([k, n]) => ['投げ物 ' + k, T('throw', (d) => d.kind === k), n]), ...many(['smoke', 'decoy', 'flare'], (k) => [k + ' の r5', T('throw', (d) => d.kind === k && d.rarity === 5), 1]), ...many(['flash', 'gas'], (k) => [k + ' の r1', T('throw', (d) => d.kind === k && d.rarity === 1), 1]),
      ['防具を直す工具', T('tool', (d) => d.fix === 'armor'), 8], ['銃を直す工具', T('tool', (d) => d.fix === 'gun'), 8], ['錠前の工具', T('tool', (d) => d.pick), 9],
    ],
  },
};
export const TOTAL = 1000;

const TREK = new Map();                          // module → its items
for (const m of Object.keys(PLAN)) if (MODULES.includes('trek' + m)) TREK.set(m, (await import(`../js/data/cat/trek${m}.js`)).default);
const fresh = new Set([...TREK.values()].flat().map((d) => d.id));
const soundings = new Set(SOUNDINGS.map((d) => d.id));
// A separate collection. Preserve all five quotas and price checks for
// 渡りの支度, and apply the same comparisons to every later arrival.
const surveyPlan = {
  exact: [
    ['銃', T('weapon'), [2, 4, 5, 3, 1]],
    ['防具', T('armor'), [2, 2, 3, 2, 1]],
    ['ヘルメット', T('helmet'), [2, 3, 2, 2, 1]],
    ['装甲リグ', T('rig', d => !!d.tier), [0, 1, 2, 1, 1]],
  ],
  least: [['小銃', gun('rifle'), 10], ['精密射手銃', gun('dmr'), 5]],
};
const READ = new Set((/const READ = `([\s\S]*?)`/.exec(readFileSync(new URL('../js/ui/kana.js', import.meta.url), 'utf8')) || ['', ''])[1].split(/\s+/).map((e) => [...e][0]));

const gap = (a, b) => { const o = []; for (const k of new Set([...Object.keys(a.f), ...Object.keys(b.f)])) { const x = a.f[k], y = b.f[k], w = (x || y).w; o.push((x || y).c !== undefined ? ((x ? x.c : '') !== (y ? y.c : '') ? w : 0) : w * Math.abs((x ? x.v : 0) - (y ? y.v : 0))); } return o.sort((p, q) => q - p); };
/** Does nobody notice a difference? One clear step for everything, for a gun two (its trait counts as one). */
const same = (kind, a, b) => { const g = gap(a, b); return kind === 'weapon' ? !(g[0] >= 0.2 && g[1] >= 0.15) : g[0] < 0.2; };
const cellOf = (d) => [d.type, d.wclass || d.slot || d.kind || (d.type === 'tool' ? (d.pick ? 'pick' : d.fix) : d.type === 'food' ? !!d.drink : d.type === 'rig' ? !!d.tier : ''), d.rarity].join(' ');
const at = (list, q) => list[Math.min(list.length - 1, Math.floor(q * list.length))];
/** What came after both chapters does not move their prices (js/data/cat/dawn*.js). */
const later = new Set((await Promise.all(MODULES.filter((m) => m.startsWith('dawn')).map((m) => import(`../js/data/cat/${m}.js`)))).flatMap((m) => m.default.map((d) => d.id)));
/** The price of a new thing keeps to what things of the same kind and rarity cost before this chapter: 10 % … 90 % of them, a quarter to spare. */
function band(d) {
  const chapter = soundings.has(d.id) ? soundings : fresh;
  const v = Object.values(ITEMS).filter((x) => !chapter.has(x.id) && !later.has(x.id) && !x.issue && x.rarity < 6 && cellOf(x) === cellOf(d)).map((x) => x.value).sort((a, b) => a - b);
  return v.length < 4 ? null : [Math.round(at(v, 0.1) * 0.75), Math.round(at(v, 0.9) * 1.3)];
}

/** What gives light or sees in the dark or warmth: each does one thing better than all of its kind that cost no more, effects not counted (tests/senses.test.mjs). */
const sees = (d) => ({ lamp: d.lamp || 0, laser: d.laser ? 1 : 0, nv: d.nv || 0, heat: d.heat || 0, zoom: d.zoom || 1, tier: d.tier || 0, dur: d.dur || 0, speed: d.speedMul || 1, room: d.noaux ? 0 : 1, light: -(d.type === 'part' ? 0 : d.weight),
  ...Object.fromEntries(['hear', 'sight', 'fog', 'flash', 'aim'].map((k) => [k, d[k] || 0])), ...Object.fromEntries(Object.keys(PART_STATS).map((k) => [k, (d.mod?.[k] || 0) * PART_STATS[k].good])) });
const LIT = Object.values(ITEMS).filter((d) => ['part', 'aux', 'helmet'].includes(d.type) && (d.lamp || d.nv || d.heat));
const nothingBetter = (a, b) => a !== b && a.type === b.type && a.slot === b.slot && b.value <= a.value && (a.fits || []).every((f) => b.fits.includes(f)) && !Object.entries(sees(a)).some(([k, v]) => v > sees(b)[k]);

/** Everything that is wrong with a module: a list of sentences, empty when it is done. rows: collects one line per thing. */
export function check(m, rows = null) {
  const chapter = m === 'soundings';
  const list = chapter ? SOUNDINGS : TREK.get(m) || [], plan = chapter ? surveyPlan : PLAN[m], out = [], r5 = [1, 2, 3, 4, 5];
  const counted = new Set();
  for (const [what, is, want] of plan.exact) { const mine = list.filter(is); mine.forEach((d) => counted.add(d)); const have = r5.map((r) => mine.filter((d) => d.rarity === r).length); if (have.join() !== want.join()) out.push(`${what}: r1〜r5 が ${have.join('/')}、決まりは ${want.join('/')}`); }
  for (const d of list) if (!counted.has(d)) out.push(`${d.id}: この分担にない種類`);
  for (const [what, is, n] of plan.least) { const k = list.filter(is).length; if (k < n) out.push(`${what}: ${k}点（${n}点以上）`); }
  for (const [what, is, n] of plan.most || []) { const k = list.filter(is).length; if (k > n) out.push(`${what}: ${k}点（${n}点まで）`); }
  if (plan.cells) for (const d of list.filter(goods)) { const c = plan.cells[d.cat]; if (!c || !c[d.rarity - 1]) out.push(`${d.id}: ${d.cat} r${d.rarity} には足さない（頼まれる品が薄まる）`); }
  if (plan.cells) for (const [cat, c] of Object.entries(plan.cells)) c.forEach((n, i) => { const k = list.filter((d) => goods(d) && d.cat === cat && d.rarity === i + 1).length; if (n && k !== n) out.push(`${cat} r${i + 1}: ${k}点（${n}点）`); });
  // ids, names, readings, drawings
  const tails = {}, forms = {}, codes = {};
  for (const id of Object.keys(ITEMS)) (codes[dexCode(id)] = codes[dexCode(id)] || []).push(id);
  for (const d of list) {
    const twin = codes[dexCode(d.id)].find((id) => id !== d.id); if (twin) out.push(`${d.id}: 図鑑の符号が ${twin} と同じ（id を変える）`);
    const no = [...d.name + d.short].filter((c) => /[\u3400-\u9fff々]/.test(c) && c !== '々' && !READ.has(c)); if (no.length) out.push(`${d.id}: 読みのない漢字 ${no.join('')}（言いかえる）`);
    const t = d.type + [...d.name].slice(-2).join(''); if (d.type !== 'weapon') (tails[t] = tails[t] || []).push(d.id);
    if ((chapter ? /^so_/ : isNew).test(d.icon)) (forms[d.icon] = forms[d.icon] || []).push(d);
    if (d.cat === 'book' && !(d.teach && SKILLS.includes(d.teach.id) && d.teach.pt >= 10 && d.teach.pt <= 120 && d.teach.to >= 5 && d.teach.to < 30)) out.push(`${d.id}: teach=<腕前>:<伸び>:<何Lvまで> がない`);
  }
  for (const [t, ids] of Object.entries(tails)) if (ids.length > 4) out.push(`名前の終わりが同じ品が${ids.length}点: ${ids.join(' ')}`);
  const drawn = Object.values(forms).flat().length; if (list.length && drawn < list.length * 0.45) out.push(`新しい絵を使う品が ${drawn}点（${Math.ceil(list.length * 0.45)}点以上）`);
  for (const [f, ds] of Object.entries(forms)) if (ds.length > 14) out.push(`${f}: 1つの絵柄を${ds.length}点で使っている（14点まで）`);
  // words that promise something, read as the unit tests read them (senses, cape and inv .test.mjs)
  for (const d of list) {
    const text = d.name + ' ' + d.desc, gear = ['aux', 'helmet', 'part', 'weapon'].includes(d.type), dark = /暗視|増光|夜光鏡|暗所用|受光筒|光と熱を一枚|星明かりの|暗い所でも遠く|薄明かりを集める|大目玉/.test(text);
    if (gear && dark !== !!d.nv) out.push(d.nv ? `${d.id}: nv があるのに、名前と説明に「暗視」などの語がない` : `${d.id}: 暗視の語があるのに nv がない`);
    if ((d.type === 'aux' || d.type === 'part') && /熱画像|熱感|熱源|熱線|熱融合|暖視|体温|温度検査|温度差/.test(text) && !(d.heat >= 4)) out.push(`${d.id}: 熱を見る語があるのに heat がない`);
    if (((d.slot === 'tac' && /灯|ライト|投光/.test(d.name)) || (gear && /灯りは標準装備|灯りは弱い/.test(d.desc))) && ![1, 2, 3].includes(d.lamp)) out.push(`${d.id}: 灯りの語があるのに lamp（1〜3）がない`);
    if (d.slot === 'mag' && !d.fits.every((f) => d.name.includes(FAMILIES[f].name.replace('系', '')))) out.push(`${d.id}: 弾倉の名前に、合う銃の系統の名前（${d.fits.map((f) => FAMILIES[f].name.replace('系', '')).join('・')}）がない`);
    if (d.type !== 'weapon') continue;
    const stem = (q) => q.name.split(' ')[0], same = Object.values(ITEMS).find((q) => q !== d && q.type === 'weapon' && stem(q) === stem(d));
    if (same) out.push(`${d.id}: 銃の名前の最初の語が ${same.id} と同じ`);
    if (d.sup && sockets(d).mz) out.push(`${d.id}: 作り付けの消音には no=mz が要る`);
  }
  for (const d of list) if (LIT.includes(d)) {
    const low = LIT.find((q) => nothingBetter(d, q)), high = LIT.find((q) => nothingBetter(q, d));
    if (low) out.push(`${d.id}: 灯り・暗視・熱の品 ${low.id}（${low.value} CR）より高いのに、効き目のほかに勝つ数値がない`);
    if (high) out.push(`${d.id}: 灯り・暗視・熱の品 ${high.id}（${high.value} CR）が、効き目のほかに勝てなくなる`);
  }
  // what it does and what it costs
  for (const kind of Object.keys(KINDS)) {
    const K = KINDS[kind], all = things(kind), mine = all.filter((t) => list.includes(t.d)); if (!mine.length) continue;
    const price = fair(kind);
    for (const t of mine) {
      const near = all.filter((q) => q !== t && q.g === t.g && (!K.may || K.may(t.d, q.d))), by = near.filter((q) => { const x = q.d.value / t.d.value; return x >= 0.75 && x <= 1.334 && same(kind, t, q); });
      const close = near.map((q) => [apart(t, q), q.d.id]).sort((a, b) => a[0] - b[0])[0], b = kind === 'ammo' ? null : band(t.d), x = t.d.value / price.get(t.d.id);   // rounds cost what their caliber costs, not their rarity
      const low = near.find((q) => q.d.value < t.d.value * 0.97 && (!K.may || t.d.fits.every((f) => q.d.fits.includes(f))) && edge(t, q) < 0.06), high = near.find((q) => q.d.rarity < 6 && t.d.value < q.d.value * 0.97 && (!K.may || q.d.fits.every((f) => t.d.fits.includes(f))) && edge(q, t) < 0.06);
      const bad = [];
      if (close && close[0] < K.near) bad.push(`似すぎ ${close[1]}`);
      if (by.length) bad.push(`同じ値段の ${by.slice(0, 3).map((q) => q.d.id).join(' ')} とはっきり違う数値がない`);
      if (low) bad.push(`安い ${low.d.id} に何も勝てない`);
      if (high) bad.push(`高い ${high.d.id} が何も勝てなくなる`);
      if (b && (t.d.value < b[0] || t.d.value > b[1])) bad.push(`値段 ${t.d.value} が ${b[0]}〜${b[1]} の外`);
      if (kind !== 'part' && !t.d.nv && !t.d.heat && (x > 1.6 || x < 0.625)) bad.push(`値段が性能の${x.toFixed(2)}倍`);
      if (bad.length) out.push(`${t.d.id}: ${bad.join('、')}`);
      if (rows) rows.push(`${t.d.id.padEnd(18)} r${t.d.rarity} ${String(t.d.value).padStart(6)} CR  いちばん近い ${close ? close[1] + ' ' + close[0].toFixed(2) + '（' + K.near + ' 以上）' : '–'}  性能からの値段 ${Math.round(price.get(t.d.id))}（×${x.toFixed(2)}）${b ? '  同じ仲間 ' + b.join('〜') : ''}${bad.length ? '  ← ' + bad.join('、') : ''}`);
    }
  }
  return out;
}
export const size = (m) => m === 'soundings' ? SOUNDINGS.length : (TREK.get(m) || []).length;

/** 1,000 beginnings of a raid on each map, eight boxes without a lock each: how many hold one of the 44 materials of the 潮の記憶 recipes, and the books. */
async function find(root) {
  const url = (p) => new URL(p, pathToFileURL(root.replace(/\/?$/, '/'))).href, get = (p) => import(url(p));
  const [{ MAPS }, { RECIPES }, { Raid }, { newProfile }, { makeRng }] = await Promise.all(['js/data/maps.js', 'js/data/hideout.js', 'js/raid/raid.js', 'js/game/profile.js', 'js/core/util.js'].map(get)), { ITEMS: all } = await get('js/data/items.js');
  const asked = new Set(RECIPES.filter((r) => r.id.startsWith('r_t_')).flatMap((r) => r.in.map(([id]) => id)));
  for (const map of Object.keys(MAPS)) {
    const p = newProfile(), R = makeRng(345778), seen = new Map([...asked].map((id) => [id, 0])); let any = 0, books = 0, worth = 0;
    p.level = MAPS[map].minLevel || 1; p.stats.raids = 9;
    for (let i = 0; i < 1000; i++) {
      const r = new Raid({ mapDef: MAPS[map], inv: p.loadout, profile: p, seed: 700000 + i }), here = new Set();
      for (const c of R.shuffle(r.containers.filter((c) => !c.lock)).slice(0, 8)) for (const e of c.grid.items) { here.add(e.it.id); worth += all[e.it.id].value * (e.it.n || 1); }
      const hit = [...here].filter((id) => asked.has(id)); hit.forEach((id) => seen.set(id, seen.get(id) + 1)); any += hit.length > 0; books += [...here].some((id) => all[id].cat === 'book');
    }
    const n = [...seen.values()].sort((a, b) => a - b);
    console.log(`${map.padEnd(9)} 材料のどれかがある ${any}回  延べ ${n.reduce((a, b) => a + b, 0)}  真ん中 ${n[n.length >> 1]}  最少 ${n[0]}  手引き書がある ${books}回  8箱の値打ち ${Math.round(worth / 1000)} CR`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2), named = args.filter((a) => !a.startsWith('--'));
  if (args.includes('--find')) await find((args.find((a) => a.startsWith('--root=')) || '--root=' + new URL('..', import.meta.url).pathname).slice(7));
  else {
    let bad = 0;
    for (const m of named.length ? named : [...Object.keys(PLAN).filter(size), 'soundings']) {
      const rows = args.includes('--rows') ? [] : null, out = check(m, rows); bad += out.length;
      if (rows) console.log(rows.join('\n'));
      console.log(out.length ? out.map((s) => '  ' + s).join('\n') + `\n${m}: ${size(m)}点、直すところ ${out.length}` : `${m}: PASS ${size(m)}点`);
    }
    if (!named.length) console.log(`渡りの支度 ${fresh.size}点 / ${TOTAL}点`);
    process.exitCode = bad ? 1 : 0;
  }
}
