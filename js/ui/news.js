// 「更新のお知らせ」: what a large update changed. It comes up once, in the hub, for people who played an earlier version; the
// settings show it again. A new player never sees it: everything is new to him, and the tips of the first raids explain it.
import { ph, tx } from './dialog.js';
import { sheet } from './kitui.js';

export const NEWS = {
  id: '0.9',
  title: 'BETA 0.9 で変わったこと',
  lead: '湾口の鴎崎検疫岬が開き、天候と通信傍受が出撃の判断を変える。',
  rows: [
    ['新地域・鴎崎検疫岬', 'Lv 7で解放。回転灯を擁する鴎崎灯台、旧検疫病棟、地下潮位渠、索道ゴンドラ。頭目「灯守」が待ち受ける。'],
    ['天候と夜間', '薄霧と濃霧に加え、足音や銃声が鈍る「雨」と、銃ライトや熱画像照準器が威力を発揮する「夜」が訪れる。'],
    ['通信室と製作', '隠れ家に6つ目の設備「通信室」を追加。出撃前に受信機区画や物資箱の時刻、不定期脱出地点を傍受できる。作業台レシピも32種へ拡充。'],
    ['投げ物と鍵', '手投げ弾や煙幕など7種。4マップすべてに、鍵か工具か力ずくで開ける箱が36か所ずつ（計144か所）。'],
    ['品物と無線', 'アイテムは1,779点。どこにも売っていない「幻」が36点あり、霧中通信には第4局「鴎崎灯台局 68.4 MHz」が加わった。'],
    ['商人と音楽', '6人の商人の台詞が増え、設定の拠点曲に新曲「岬の灯」を追加した。'],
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
