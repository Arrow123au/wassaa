// 「更新のお知らせ」: what a large update changed. It comes up once, in the hub, for people who played an earlier version; the
// settings show it again. A new player never sees it: everything is new to him, and the tips of the first raids explain it.
import { ph, tx } from './dialog.js';
import { sheet } from './kitui.js';

export const NEWS = {
  id: '1.1',
  title: 'BETA 1.1　渡りの支度',
  lead: '支度の品が出そろった。銃から弁当まで、新しく976点。レイド中の地図も拡大できる。',
  rows: [
    ['新しい品', '銃130挺、防具とバッグなど275点、銃の部品260点、薬と食べ物180点ほか。品物は合わせて4,279点。'],
    ['選ぶ理由', '同じ性能の品は一つもない。銃は「持ち味」と、得意な距離で選ぶ。'],
    ['手に入れ方', '箱の中、倒した敵、商人の入れ替わる品、物々交換。これまでの品と同じ場所で見つかる。'],
    ['図鑑', '「記録」の「図鑑」で「渡りの支度」を選ぶと、増えた品だけが並ぶ。'],
    ['レイド中の地図', '大きくして、なぞって動かせる。2本の指でも、ボタンでも、ホイールでも。コントローラーではL2とR2。'],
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
