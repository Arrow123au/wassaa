// 「更新のお知らせ」: what a large update changed. It comes up once, in the hub, for people who played an earlier version; the
// settings show it again. A new player never sees it: everything is new to him, and the tips of the first raids explain it.
import { ph, tx } from './dialog.js';
import { sheet } from './kitui.js';

export const NEWS = {
  id: '1.3',
  title: 'BETA 1.3　広がる霧浜',
  lead: '霧浜港湾地区が、約3.5倍の広さになった。もとの市街はそのままで、東と南に13の地区が加わった。',
  rows: [
    ['東の地区', '扇形車庫、東変電所、煉瓦倉庫街、冷凍倉庫、東の荷揚げ場。'],
    ['南の地区', '水路の向こうに、新客船ターミナルと客船桟橋、船員宿舎、網干し場、輸出車置場、穀物サイロ、灯浮標置場、赤灯台。ターミナルは、旧検疫本部と並ぶ危険な場所。'],
    ['脱出地点', '5か所から9か所に増えた。東変電所の給電盤を起動すると、電動艀が迎えに来る。'],
    ['制限時間', '霧浜港湾地区は15分。ほかの3つのマップは、これまでどおり10分。'],
    ['出撃の画面', '脱出地点を、使える条件ごとにまとめた。地図を押すと、大きく開く。'],
    ['仲間と歩く', '2人から4人の「試し歩き」でも、広い霧浜を見て回れる。「出撃」の「仲間と歩く」から。'],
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
