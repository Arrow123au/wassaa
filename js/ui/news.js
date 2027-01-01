// 「更新のお知らせ」: what a large update changed. It comes up once, in the hub, for people who played an earlier version; the
// settings show it again. A new player never sees it: everything is new to him, and the tips of the first raids explain it.
import { ph, tx } from './dialog.js';
import { plainWeb } from './inviteui.js';
import { fadeOut, sheet } from './kitui.js';

export const NEWS = {
  id: '1.8',
  title: 'BETA 1.8　海図の余白',
  lead: '新しい銃と装備が40点。倉庫の並べ方も選べる。',
  rows: [
    ['倉庫', '「整頓」で「空き優先」「種類別」「束だけ」を選ぶ。配置を見てから決められる。'],
    ['補給', '倒した敵を調べると、装備中の銃に合う弾が先に並ぶ。「対応弾」でまとめて取れる。'],
    ['弾の選択', '銃の「対応弾を見る」で予備弾を確認。出撃中は、次に込める弾を選べる。'],
    ['探索', '上陸地点の近くでは高額品が出にくい。伝説級は赤い危険地区でもまれ。セーフポーチの中身は倒れても残る。'],
    ['図鑑', '「海図の余白」に銃15挺と、防具やヘルメット、装甲リグが25点。'],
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
