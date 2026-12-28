// 「更新のお知らせ」: what a large update changed. It comes up once, in the hub, for people who played an earlier version; the
// settings show it again. A new player never sees it: everything is new to him, and the tips of the first raids explain it.
import { ph, tx } from './dialog.js';
import { plainWeb } from './inviteui.js';
import { fadeOut, sheet } from './kitui.js';

export const NEWS = {
  id: '1.7',
  title: 'BETA 1.7　沿岸市と図書船',
  lead: '新しい使い道の品が、3,558点。出撃先の地図と敵は、前と変わらない。',
  rows: [
    ['沿岸市', '「取引」の新しい一覧。弾薬箱、防護板、腕章、発射装置など。近接用具は、敵のすぐ前で「近接」を押すと振れる。'],
    ['中継便', '「依頼」で荷を1点選び、箱から箱へ運んで脱出する。3点そろうと、手紙が1通読める。'],
    ['水上保管庫', '4つの地区の水際に3室ずつ。専用の鍵かカードで開く。どちらも、その地区の箱からまれに出る。'],
    ['調査と依頼', '鴎崎に、調査が16件。4つの地区に、依頼が4件ずつ。海岸の秘宝も、ごくまれに見つかる。'],
    ['持ち物', '品の札に「回転」と「印を付ける」、倉庫に「まとめて移す」が付いた。'],
    ['仲間と', '版が違う人とは、同じ部屋に入れない。先に、全員が新しい版を開く。'],
  ],
  /** On a plain web site there is nobody to set out with, and no button for it: there this row stands in the place of the one that begins alike. */
  web: ['仲間と', 'claude.aiで招待された人どうしなら、2人から4人で出撃できる。このサイトでは使えないので、一人で出撃する。'],
};

const rows = () => (plainWeb() ? NEWS.rows.map((r) => (r[0] === NEWS.web[0] ? NEWS.web : r)) : NEWS.rows);
const card = () => '<h3 class="dlg-title">' + ph(NEWS.title) + '</h3><p class="dlg-sub">' + tx(NEWS.lead) + '</p><dl class="news scroll">' +
  rows().map(([a, b]) => '<div><dt>' + ph(a) + '</dt><dd>' + tx(b) + '</dd></div>').join('') + '</dl><div class="dlg-row"><button class="btn primary" type="button" data-close>閉じる</button></div>';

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
  const s = sheet(card(), { cls: 'news-dlg', label: NEWS.title });
  fadeOut(s.root?.querySelector('.news'));
  await s.done;
}
