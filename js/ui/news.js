// 「更新のお知らせ」: what a large update changed. It comes up once, in the hub, for people who played an earlier version; the
// settings show it again. A new player never sees it: everything is new to him, and the tips of the first raids explain it.
import { ph, tx } from './dialog.js';
import { sheet } from './kitui.js';

export const NEWS = {
  id: '0.9',
  title: 'BETA 0.9 で変わったこと',
  lead: '湾口に新しい岬が開き、1,500点の品が流れ着いた。雨と夜が、出撃の判断を変える。',
  rows: [
    ['新地域・鴎崎検疫岬', 'Lv 7で解放。灯台や旧検疫病棟に、鍵のかかった箱が36か所。頭目は「霧角」。'],
    ['雨と夜', '足音や銃声が鈍る「雨」と、銃ライトや熱画像照準器が生きる「夜」が加わった。'],
    ['通信室と作業台', '隠れ家の「通信室」で、出撃前に天候や受信機の場所を探れる。レシピは32種に。'],
    ['潮の記憶', '新しい品が1,500点。合わせて3,279点になり、どこにも売っていない「幻」が84点ある。'],
    ['銃と装備', '性能を見直し、どれにも持ち味と弱みを付けた。投げ物は手投げ弾や煙幕など7種。'],
    ['無線・商人・音楽', '霧中通信に第4局、拠点曲に「岬の灯」。6人の商人も新しい話をする。'],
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
