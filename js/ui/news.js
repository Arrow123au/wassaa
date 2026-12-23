// 「更新のお知らせ」: what a large update changed. It comes up once, in the hub, for people who played an earlier version; the
// settings show it again. A new player never sees it: everything is new to him, and the tips of the first raids explain it.
import { ph, tx } from './dialog.js';
import { sheet } from './kitui.js';

export const NEWS = {
  id: '0.8',
  title: 'BETA 0.8 で変わったこと',
  lead: '前よりずっと厳しい。準備と、引きどきが命を分ける。',
  rows: [
    ['体とけが', '体は7つの部位に分かれた。頭か胸をやられると終わり。大出血は止血帯、骨折は副木で治す。'],
    ['銃と部品', '銃口、照準器、弾倉などを付け替えられる。使い込んだ銃は弾詰まりを起こす。'],
    ['投げ物と鍵', '手投げ弾や煙幕など7種。各マップに、鍵か工具か力ずくで開ける箱が36か所。'],
    ['品物', '新たに1,500点が加わり、合計3,240点。どこにも売っていない「幻」が84点ある。'],
    ['商人', '6人に増えた。取引を重ねると、よい品と物々交換が開く。診療所、修理、保険も使える。'],
    ['音', '銃声、足音、霧の音を録音から作り直した。足音は敵の近さを教えてくれる。'],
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
