// 「更新のお知らせ」: what a large update changed. It comes up once, in the hub, for people who played an earlier version; the
// settings show it again. A new player never sees it: everything is new to him, and the tips of the first raids explain it.
import { ph, tx } from './dialog.js';
import { plainWeb } from './inviteui.js';
import { fadeOut, sheet } from './kitui.js';

export const NEWS = {
  id: '1.6',
  title: 'BETA 1.6　遠凪環礁へ',
  lead: 'カードキーで渡る、5つ目の出撃先。これまでの4つの地区は変わらない。',
  rows: [
    ['渡り方', '4つの地区の箱に、ごくまれに「遠凪のカードキー」が入っている。持ち帰って、「出撃」で「遠凪環礁」を選ぶ。1枚で1回渡れる。'],
    ['帰り道', '出口は中央潜水艇だけ。4人の頭目をすべて倒すと使える。倒す順番は自由。制限時間は25分。'],
    ['床の予告', '頭目は銃のほかに、床に印を出す攻撃もしてくる。印の外へ出れば、その攻撃は当たらない。持ち物や地図を開いていても、文字と音で知らせる。'],
    ['秘宝級', '頭目がまれに残す装備。着ていると、環礁の敵から受ける傷が軽くなる。保険はかけられず、セーフポーチにも入らない。'],
    ['仲間と', '2人から4人でも渡れる。まとめ役のカードキー1枚で、全員が渡れる。人数が増えると、頭目も強くなる。'],
    ['中断', '渡りきる前なら、装備もカードキーも戻る。渡ったあとは、中断してもカードキーは戻らない。'],
  ],
  /** On a plain web site there is nobody to set out with, and no button for it: there this row stands in the place of the one that begins alike. */
  web: ['仲間と', 'claude.aiで招待された人どうしなら、2人から4人でも渡れる。このサイトでは使えないので、一人で渡る。頭目の数は同じ。'],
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
