// 「更新のお知らせ」: what a large update changed. It comes up once, in the hub, for people who played an earlier version; the
// settings show it again. A new player never sees it: everything is new to him, and the tips of the first raids explain it.
import { ph, tx } from './dialog.js';
import { sheet } from './kitui.js';

export const NEWS = {
  id: '1.4',
  title: 'BETA 1.4　広がる潮見と黒崎',
  lead: '潮見製油所と黒崎造船所も、約3.5倍の広さになった。もとの場所はそのままで、どちらも東と南に11の地区が加わった。',
  rows: [
    ['潮見製油所', '東に球形貯槽、分解塔、自家発電所、硫黄置場。南に油送車庫、排水処理池、品質試験所、社宅跡、消防分署、油槽船跡、受入桟橋。分解塔は、中央制御棟と並ぶ危険な場所。'],
    ['黒崎造船所', '東に現図場、推進器棟、製鎖工場、貯木場。南に試験水槽、潜水艇庫、跳ね橋、解体浜、工員宿舎、古鉄置場、汽缶置場。潜水艇庫は、船体組立棟と並ぶ危険な場所。'],
    ['脱出地点', 'どちらも4か所から7か所に増えた。自家発電所の発電機の起動盤を起動すると、構内軌道車が動く。跳ね橋の橋の信号盤を起動すると、資材運搬車が迎えに来る。'],
    ['制限時間', '潮見製油所と黒崎造船所も15分になった。鴎崎検疫岬は、これまでどおり10分。'],
    ['仲間と歩く', '2人から4人の「試し歩き」でも、広いマップを見て回れる。「出撃」の「仲間と歩く」から。'],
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
