// 灯台守の日誌: a sheet that is read at the base is bound into the records (p.slips.read) and stays there; another copy of it is only worth its price.
import { ITEMS } from '../data/items.js';
import { PAGES } from '../data/pages.js';
import { def, newItem } from './itemutil.js';
import { autoPlace, removeItem } from './inventory.js';
import { dexAdd } from './dex.js';

export const pageRead = (p, n) => !!p?.slips?.read.includes(n);
export const pagesRead = (p) => p?.slips?.read.length || 0;

/** What lay between the sheets: at so many of them */
export const GIFTS = [
  { at: 15, ids: ['fc_wall3', 'fc_smith3'], say: '頁のあいだから、霧札が2枚出てきた。' },
  { at: 30, ids: ['fc_calm4', 'ck_med7'], say: '綴じ紐の先に、灯台守の薬箱の鍵がついていた。' },
  { at: 45, ids: ['ck_sea6'], say: '頁の数字をつなぐと、預けた船箪笥の番号になった。' },
  { at: 60, ids: ['dawn_shard', 'tc_c40'], say: '最後の頁に、硝子のかけらと、灯台の地図が貼ってあった。' },
];
/** The next gift that has not been taken: { at, ids, say, ready }, or null when he has all of them */
export function nextGift(p) {
  const g = GIFTS[p?.slips?.gifts | 0];
  return g ? { ...g, ready: pagesRead(p) >= g.at } : null;
}

/** Read a sheet and bind it. → { ok, msg, n, gift? (true: one is waiting now) } */
export function readPage(p, it, source) {
  const d = def(it);
  if (d.slip !== 'page' || p?.inRaid || !p?.slips) return { ok: false, msg: 'ここでは読めない' };
  if (pageRead(p, d.page)) return { ok: false, msg: 'この頁はもう綴じてある。売るか、交換に出せる' };
  if (!removeItem(source, it)) return { ok: false, msg: 'この頁は手もとにない' };
  p.slips.read.push(d.page);
  p.slips.read.sort((a, b) => a - b);
  dexAdd(p, [d.id]);
  return { ok: true, msg: '日誌に綴じた（' + pagesRead(p) + '/' + PAGES.length + '頁）', n: d.page, gift: GIFTS.some((g) => g.at === pagesRead(p)) };
}

/** Take the gift that is ready. Everything goes into the stash, or nothing. */
export function takeGift(p) {
  const g = nextGift(p);
  if (!g?.ready || p.inRaid) return { ok: false, msg: 'まだ頁が足りない' };
  const plan = { ...p.stash, items: p.stash.items.slice() }, items = g.ids.map((id) => newItem(id));
  for (const it of [...items].sort((a, b) => def(b).w * def(b).h - def(a).w * def(a).h)) if (!autoPlace(plan, it)) return { ok: false, msg: '倉庫に空きが足りない' };
  p.stash.items = plan.items;
  p.slips.gifts = (p.slips.gifts | 0) + 1;
  dexAdd(p, g.ids);
  return { ok: true, msg: g.ids.map((id) => ITEMS[id].name).join('と') + 'を倉庫に入れた', ids: g.ids };
}
