// 「更新のお知らせ」: what a large update changed. It comes up once, in the hub, for people who played an earlier version; the
// settings show it again. A new player never sees it: everything is new to him, and the tips of the first raids explain it.
import { ph, tx } from './dialog.js';
import { sheet } from './kitui.js';

export const NEWS = {
  id: '0.9',
  title: 'BETA 0.9　潮の記憶',
  lead: '湾口に新しい岬が開き、1,500点の品が流れ着いた。雨と夜が、出撃の判断を変える。',
  rows: [
    ['鴎崎検疫岬', 'Lv 7で行ける4つ目の出撃先。灯台や旧検疫病棟に、鍵のかかった箱が36か所。頭目は「霧角」。'],
    ['雨と夜', '雨は足音や銃声を消す。夜は見通しが縮み、暗視や銃のライトが役に立つ。ただし、灯りは敵にも見える。'],
    ['武器と装備', '性能をすべて見直した。銃には一丁ごとの「持ち味」が、防具やバッグには効果が付く。'],
    ['品物', '新しい品が1,500点。合わせて3,279点で、店に並ばない「幻」は84点。図鑑では「潮の記憶」で絞り込める。'],
    ['調査', '「記録」の「調査」で探す品を選び、地図の紫の印へ。記録を三つ集めると、幻の品の場所が分かる。'],
    ['隠れ家', '「通信室」で天候や受信機の場所を探れる。作業台のレシピは58種。漂着物は、足りない品と交換できる。'],
    ['収集と無線', '商人の頼みが12組増えた。霧中通信には第4局、拠点の曲には「岬の灯」が加わった。'],
    ['セーブ', '図鑑の記録を小さくした。複数の端末で遊ぶときは、どの端末も先に更新しよう。'],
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
