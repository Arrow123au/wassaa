// 「更新のお知らせ」: what a large update changed. It comes up once, in the hub, for people who played an earlier version; the
// settings show it again. A new player never sees it: everything is new to him, and the tips of the first raids explain it.
import { ph, tx } from './dialog.js';
import { sheet } from './kitui.js';

export const NEWS = {
  id: '1.2',
  title: 'BETA 1.2　仲間と歩く',
  lead: '2人から4人で、同じマップを一緒に歩ける。まずは試し歩きから。',
  rows: [
    ['始め方', '「出撃」の「仲間と歩く」で部屋を作り、4文字のコードを仲間に伝える。最大4人。行き先はまとめ役が決める。'],
    ['入れる人', 'claude.aiにログインしていて、このゲームに招待された人。最初のレイドを終えると使える。'],
    ['試し歩き', '敵は襲わず、撃っても効かない。装備は減らず、品も持ち帰れない。脱出地点や箱の場所を、一緒に見て回れる。'],
    ['仲間の印', '名前と番号、色の輪。離れていても、方向と距離が分かる。'],
    ['回線', '戻ると、回線の良し悪しが出る。悪かったときは、招待した人に知らせる。'],
    ['一人のレイド', 'これまでと変わらない。港の渡し舟は、船に見えるように描き直した。'],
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
