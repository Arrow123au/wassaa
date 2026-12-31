// 「更新のお知らせ」: what a large update changed. It comes up once, in the hub, for people who played an earlier version; the
// settings show it again. A new player never sees it: everything is new to him, and the tips of the first raids explain it.
import { ph, tx } from './dialog.js';
import { plainWeb } from './inviteui.js';
import { fadeOut, sheet } from './kitui.js';

export const NEWS = {
  id: '1.8',
  title: 'BETA 1.8　海図の余白',
  lead: '高い品は、岸から離れた奥にある。拾った品は、持って脱出する。',
  rows: [
    ['セーフポーチ', '霧浜のほかでは、持ち込んだ品だけが入る。拾った品は、リグやバッグに入れて脱出する。霧浜は、前と同じ。'],
    ['箱の中身', '上陸した所の近くは、安い品が中心。奥の箱ほど値打ちがあり、危険な地区ほど多い。伝説級は、赤い区域のどこか1つの箱に、40回に1回ほど。'],
    ['新しい装備', '「海図の余白」の40点。銃が15挺、防具とヘルメットとリグが25点。4つの地区の箱と、商人の店に出る。'],
    ['倒した敵', '持ち物が、名前の並ぶ一覧になった。「マス」で前の形に戻る。その敵の銃に合う弾が必ずあり、「支給品」の弾は売れない。'],
    ['弾と手当て', '銃の札の「対応弾を見る」で、予備の弾を選ぶ。出撃中は、薬の札の「手当てで優先」で、次に使う品を決められる。'],
    ['倉庫', '「整頓」で、空きを作る並べ方か、種類別かを選ぶ。1回だけ、元に戻せる。'],
    ['仲間と', '版が違う人とは、同じ部屋に入れない。先に、全員が新しい版を開く。'],
    ['1つ前の版', '沿岸市、中継便、水上保管庫は、1.7で入った。'],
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
