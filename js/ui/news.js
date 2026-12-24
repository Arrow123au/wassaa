// 「更新のお知らせ」: what a large update changed. It comes up once, in the hub, for people who played an earlier version; the
// settings show it again. A new player never sees it: everything is new to him, and the tips of the first raids explain it.
import { ph, tx } from './dialog.js';
import { sheet } from './kitui.js';

export const NEWS = {
  id: '1.0',
  title: 'BETA 1.0　渡りの支度',
  lead: '使うほど腕前が育つ。iPadとパソコンでも、画面いっぱいに遊べる。',
  rows: [
    ['腕前', '銃の扱い、手当て、探し物、忍び足など18の技。使った技がLv 30まで育ち、倒れても下がらない。「記録」の「腕前」で見られる。'],
    ['効き目', '反動が軽くなる、治療が速くなる、箱を早く調べられる。Lv 30では、技ごとに特別な効き目が付く。'],
    ['これまでの分', '最初の腕前は、今までの戦績で決まっている。'],
    ['手引き書', '拠点で「読む」と、腕前が伸びる本。24点。品物は合わせて3,519点。'],
    ['iPadとパソコン', '広い画面に合わせて並べ直した。場所があれば、品物の説明が横に出たままになる。文字の大きさは「設定」で変えられる。'],
    ['キーボードとマウス', '品物はドラッグで動かし、右クリックで詳しく見る。キーは「設定」で替えられる。'],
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
