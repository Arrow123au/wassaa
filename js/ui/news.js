// 「更新のお知らせ」: what a large update changed. It comes up once, in the hub, for people who played an earlier version; the
// settings show it again. A new player never sees it: everything is new to him, and the tips of the first raids explain it.
import { ph, tx } from './dialog.js';
import { plainWeb } from './inviteui.js';
import { fadeOut, sheet } from './kitui.js';

export const NEWS = {
  id: '1.5',
  title: 'BETA 1.5　仲間と戦う',
  lead: '2人から4人で、本番のレイドへ。一人のレイドは、これまでと変わらない。',
  rows: [
    ['始め方', '「出撃」の「仲間と出撃」で部屋を作り、4文字のコードを仲間に伝える。本番か試し歩きかは、まとめ役が選ぶ。'],
    ['入れる人', '最大4人。claude.aiにログインし、「設定」の「友達を誘う」から招待された人。最初のレイドを終えると使える。'],
    ['本番', '人数が増えると、敵も増える。同じ箱を、それぞれが漁れる。仲間を撃っても当たらない。脱出は一人ずつ。'],
    ['倒れたとき', '45秒のうちなら、仲間が助け起こせる。レイド中に2回まで。起きている仲間がいなくなるか、間に合わなければ、持ち込んだ装備を失う。'],
    ['合図', '「合図」のボタン（キーボードはV）で、8つの言葉を仲間に送れる。声も文字もいらない。'],
    ['部屋', '「拠点に戻る」を押せば、部屋を出ずに売り買いや治療ができる。試し歩きなら、装備は減らず、何も持ち帰れない。'],
  ],
  /** On a plain web site there is nobody to set out with, and no button for it: there this row stands in the place of the one that begins alike. */
  web: ['入れる人', '最大4人。claude.aiにログインし、招待のリンクから開いた人。このサイトでは使えないので、一人のレイドを遊ぶ。'],
};

const rows = () => (plainWeb() ? NEWS.rows.map((r) => (r[0] === NEWS.web[0] ? NEWS.web : r)) : NEWS.rows);
const card = () => '<h3 class="dlg-title">' + ph(NEWS.title) + '</h3><p class="dlg-sub">' + tx(NEWS.lead) + '</p><dl class="news scroll">' +
  rows().map(([a, b]) => '<div><dt>' + ph(a) + '</dt><dd>' + tx(b) + '</dd></div>').join('') + '</dl><div class="dlg-row"><button class="btn primary" type="button" data-close>閉じる</button></div>';

/** Is there news this player has not seen? Marks a newcomer as up to date. */
export function newsDue(p) {
  if (!p || !p.flags || p.flags.news === NEWS.id) return false;
  if (p.stats && p.stats.raids > 0) return true;
  p.flags.news = NEWS.id;
  return false;
}

/** Shows the card and remembers it. @returns {Promise<void>} */
export async function showNews(p) {
  if (p && p.flags) p.flags.news = NEWS.id;
  const s = sheet(card(), { cls: 'news-dlg', label: NEWS.title });
  fadeOut(s.root?.querySelector('.news'));
  await s.done;
}
