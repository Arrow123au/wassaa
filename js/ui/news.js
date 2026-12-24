// 「更新のお知らせ」: what a large update changed. It comes up once, in the hub, for people who played an earlier version; the
// settings show it again. A new player never sees it: everything is new to him, and the tips of the first raids explain it.
import { ph, tx } from './dialog.js';
import { sheet } from './kitui.js';

export const NEWS = {
  id: '1.3',
  title: 'BETA 1.3　仲間と戦う',
  lead: '2人から4人で、本番のレイドへ。一人のレイドは、これまでと変わらない。',
  rows: [
    ['始め方', '「出撃」の「仲間と出撃」で部屋を作り、4文字のコードを仲間に伝える。本番か試し歩きかは、まとめ役が選ぶ。'],
    ['入れる人', '最大4人。claude.aiにログインしていて、このゲームに招待された人。最初のレイドを終えると使える。'],
    ['本番', '人数が増えると、敵も増える。同じ箱を、それぞれが漁れる。仲間を撃っても当たらない。'],
    ['倒れたとき', '45秒のうちなら、仲間が助け起こせる。レイド中に2回まで。間に合わなければ、持ち込んだ装備を失う。'],
    ['脱出', '一人ずつ。残った仲間がどうなったかは、結果の画面で分かる。'],
    ['部屋', '「拠点に戻る」を押せば、部屋を出ずに売り買いや治療ができる。'],
    ['試し歩き', '装備は減らず、何も持ち帰れない。回線を確かめられる。'],
  ],
};

const card = () => '<h3 class="dlg-title">' + ph(NEWS.title) + '</h3><p class="dlg-sub">' + tx(NEWS.lead) + '</p><dl class="news scroll">' +
  NEWS.rows.map(([a, b]) => '<div><dt>' + ph(a) + '</dt><dd>' + tx(b) + '</dd></div>').join('') + '</dl><div class="dlg-row"><button class="btn primary" type="button" data-close>閉じる</button></div>';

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
  await sheet(card(), { cls: 'news-dlg', label: NEWS.title }).done;
}
