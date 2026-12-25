// 「更新のお知らせ」: what a large update changed. It comes up once, in the hub, for people who played an earlier version; the
// settings show it again. A new player never sees it: everything is new to him, and the tips of the first raids explain it.
import { ph, tx } from './dialog.js';
import { sheet } from './kitui.js';

export const NEWS = {
  id: '1.4.1',
  title: 'BETA 1.4.1　友達を誘えるように',
  lead: '友達に遊んでもらうための小さな更新。出撃先、敵、品物は変わらない。',
  rows: [
    ['友達を誘う', '「設定」のいちばん上で、いま誰が開けるかを見て、招待やリンクの用意ができる。'],
    ['引き継ぎコード', '進行を文字に写して、別の端末やブラウザで続きから遊べる。「設定」の「セーブデータ」で作る。'],
    ['保存の表示', '招待されて遊ぶ人に「同期エラー」と出続けていたのを直した。ブラウザを終了すると進行が消える端末では、先に知らせる。'],
    ['広がった岸', '潮見製油所、黒崎造船所、鴎崎検疫岬は、BETA 1.4 で3倍をこえる広さになった。脱出地点はどこも7か所、制限時間は4つの出撃先のすべてが15分。'],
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
