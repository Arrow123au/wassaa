// 「更新のお知らせ」: what a large update changed. It comes up once, in the hub, for people who played an earlier version; the
// settings show it again. A new player never sees it: everything is new to him, and the tips of the first raids explain it.
import { ph, tx } from './dialog.js';
import { sheet } from './kitui.js';

export const NEWS = {
  id: '1.4',
  title: 'BETA 1.4　広がる三つの岸',
  lead: '潮見製油所、黒崎造船所、鴎崎検疫岬が、どれも3倍をこえる広さになった。もとの場所は、前と変わらない。',
  rows: [
    ['潮見製油所', '球形貯槽、自家発電所、社宅跡、油槽船跡など、11の地区が加わった。分解塔は、中央制御棟と並ぶ危険な場所。'],
    ['黒崎造船所', '現図場、貯木場、跳ね橋、解体浜など、11の地区が加わった。潜水艇庫は、船体組立棟と並ぶ危険な場所。'],
    ['鴎崎検疫岬', '旧砲台、塩田跡、水先人の集落、座礁した検疫船など、10の地区が加わった。離れ病棟は、鴎崎灯台と並ぶ危険な場所。'],
    ['脱出地点', 'どこも4か所から7か所に増えた。新しい制御盤を起動すると、製油所では構内軌道車が動き、造船所には資材運搬車、鴎崎には信号船が迎えに来る。'],
    ['制限時間', 'これで、4つの出撃先のすべてが15分になった。'],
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
