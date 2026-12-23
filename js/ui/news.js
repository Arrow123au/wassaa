// 「更新のお知らせ」: what a large update changed. It comes up once, in the hub, for people who played an earlier version; the
// settings show it again. A new player never sees it: everything is new to him, and the tips of the first raids explain it.
import { ph, tx } from './dialog.js';
import { sheet } from './kitui.js';

export const NEWS = {
  id: '0.9',
  title: 'BETA 0.9　潮の記憶',
  lead: '新しい岬と、1,500点の品。複数の端末で遊ぶ人は、どの端末も先に更新しよう。',
  rows: [
    ['鴎崎検疫岬', 'Lv 7で行ける4つ目の出撃先。頭目は、灯台に詰める「霧角」。'],
    ['雨と夜', '雨は足音を隠す。夜は灯りがあると遠くまで見えるが、敵にも見つかる。'],
    ['武器と装備', 'すべて見直した。どの銃にも「持ち味」が一つ。装備にも効果が付く。'],
    ['品物', '合わせて3,279点。店に並ばない「幻」は84点。収集は12組増えて38組。'],
    ['調査', '「記録」の「調査」で品を選び、紫の印へ。記録三つで、幻の品の場所が分かる。'],
    ['隠れ家', '「通信室」で次の天候が分かる。レシピは58種。漂着物は、足りない品と交換できる。'],
    ['コントローラー', 'PS5などのコントローラーをつなぐと、すべての操作ができる。操作の一覧は「設定」に。'],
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
