// 「更新のお知らせ」: what a large update changed. It comes up once, in the hub, for people who played an earlier version; the
// settings show it again. A new player never sees it: everything is new to him, and the tips of the first raids explain it.
import { ph, tx } from './dialog.js';
import { sheet } from './kitui.js';

export const NEWS = {
  id: '0.9',
  title: 'BETA 0.9　潮の記憶',
  lead: '「記録」の「調査」から、探す品を一つ選ぼう。',
  rows: [
    ['品物', '銃120点、装備270点など1,500点を追加。図鑑に計3,240点。新しい品は「潮の記憶」で絞り込める。'],
    ['幻の品', '店に並ばない「幻」が84点。このうち48点には、封鎖の夜の記録が残る。'],
    ['調査', '地図の紫の印へ。各地区の鍵のかかった箱36か所のうち、指定の箱を調べて生還。記録を三つ集めると、品の場所が分かる。'],
    ['作業台', '煙幕など7種の投げ物に加え、部品、薬、工具も作れる。材料があと1点でそろう品も分かる。'],
    ['漂着網', '回収前の漂着物1点とCRを使って、足りない材料や収集の品と交換できる。'],
    ['収集', '商人6人の頼みが12組増えた。交換は計606通り。'],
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
