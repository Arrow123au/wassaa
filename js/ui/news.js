// 「更新のお知らせ」: what a large update changed. It comes up once, in the hub, for people who played an earlier version; the
// settings show it again. A new player never sees it: everything is new to him, and the tips of the first raids explain it.
import { ph, tx } from './dialog.js';
import { plainWeb } from './inviteui.js';
import { fadeOut, sheet } from './kitui.js';

export const NEWS = {
  id: '2.0',
  title: '製品版 2.0　霧が晴れる日',
  lead: '鴎崎の灯台に、もう一度火をともす。最後の依頼まで続く物語が加わった。',
  rows: [
    ['仲間と', '版が違う人とは、同じ部屋に入れない。先に、全員が新しい版を開く。'],
    ['本筋', '「依頼」に、6章43件の物語。進めると、セーフポーチの拡大など14の特典が付く。くり返し受けられる「張り紙」もある。'],
    ['箱の中身', '幻級以上は、危ない赤い地区を回って、20回から60回に1回ほど。ふつうの箱からは、もっとまれに出る。'],
    ['暁級', '秘宝級の上の、新しいランク。銃、お守り、大袋の3点しかない。'],
    ['新しい品', '3,060点。遊び方が変わる「霧札」と「宝の地図」、開けるまで分からない「封じ箱」、そろえると効く装備、1つだけ効く「お守り」。'],
    ['銃の強さ', 'SからDの総合の強さと、得意な距離、抜ける防具を、いまの銃と比べて見せる。'],
    ['倒した敵', '装備欄とマス目で、本人が持っていたとおりに見える。ポケット、リグ、バッグは、開けて1つずつ調べる。'],
    ['絵と音', 'タイトルを描き直し、オープニングを付けた。銃声は、556挺を1挺ずつ作り直した。'],
  ],
  /** On a plain web site there is nobody to set out with, and no button for it: there this row stands in the place of the one that begins alike. */
  web: ['仲間と', 'このサイトでは使えない。claude.aiに招待された人どうしなら、2人から4人で出撃できる。'],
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
