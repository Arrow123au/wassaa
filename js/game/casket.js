// 封じ箱: a sealed box is opened at the base. What is in it was settled when it was made (the seed is the name of the item in the save), and the odds
// stand on its card as they are used here. It is only ever found: no trader sells one (js/data/pools.js).
import { makeRng } from '../core/util.js';
import { def } from './itemutil.js';
import { hoard, hoardWorth, made, seedOf } from './hoard.js';
import { stow } from './unseal.js';
import { noteSlip } from './slips.js';

/** How the worth of the content strays: [%, from, to] times the price of the box. On the average each comes to about the price (tests/casket.test.mjs). */
export const ODDS = {
  steady: [[30, .5, .8], [50, .8, 1.15], [18, 1.25, 1.8], [2, 2.5, 3.5]],
  plain: [[45, .25, .5], [34, .7, 1.1], [16, 1.4, 2.4], [5, 3.5, 6]],
  wild: [[64, .08, .3], [22, .6, 1.1], [10, 1.8, 3.6], [4, 8, 13]],
};
export const BANDS = ['はずれ', 'ふつう', '当たり', '大当たり'];
export const ODDS_NAME = { steady: '手堅い', plain: 'ふつう', wild: '荒い' };
const times = (v) => v.toFixed(v < 10 && v * 10 % 1 ? 2 : 1).replace(/\.?0+$/, '');
/** The rows of the card: [{ name, p (%), lo, hi, text }] */
export const oddsRows = (d) => ODDS[d.casket.odds].map(([p, lo, hi], i) => ({ name: BANDS[i], p, lo, hi, text: '値段の' + times(lo) + '〜' + times(hi) + '倍' }));

/** What is in it: { list: [{ id, n }], band: 0–3, worth } */
export function contentOf(it) {
  const d = def(it), R = makeRng(seedOf(it.u, 0x5ea1ed));
  let u = R() * 100, band = 0;
  const rows = ODDS[d.casket.odds];
  while (band < 3 && u >= rows[band][0]) u -= rows[band++][0];
  const list = hoard(R, d.casket.in, d.value * R.range(rows[band][1], rows[band][2]), { most: d.w * d.h > 1 ? 4 : 3 });
  return { list, band, worth: hoardWorth(list) };
}

/** Open it: the content goes into the stash in the same step, before anything is shown. → { ok, msg, list: [{ id, n }], band, worth, d } */
export function openCasket(p, it, source) {
  const d = def(it);
  if (!d.casket || it.issued) return { ok: false, msg: 'この箱は開けられない' };
  const { list, band, worth } = contentOf(it);
  const r = stow(p, it, source, made(list));
  if (!r.ok) return r;
  noteSlip(p, 'opened');
  return { ok: true, msg: d.name + 'を開けた', list, band, worth, d };
}
