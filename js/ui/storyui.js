// The main story 霧が晴れる日 on the screen of the requests: the lens that comes together, the chapters, あなたの特典, and the ending.
// Pictures and words only; what is open and what it has brought stands in js/game/campaign.js.
import { ENDING, STORY_TASKS, STORY_TITLE } from '../data/campaign.js';
import { chapters, lensPieces, storyDone, storyPerks, storyWait } from '../game/campaign.js';
import { POUCHES, pouchSize } from '../game/hideout.js';
import { TASK_BY_ID } from '../data/tasks.js';
import { cinema } from './cinema.js';
import { modal, ph, tx } from './dialog.js';
import { esc, fmt } from '../core/util.js';
import { Audio } from '../core/audio.js';
import { HUB_TUNES } from '../core/music.js';
import { TRADERS, TRADER_IDS } from '../data/traders.js';
import { cleanName } from '../net/codec.js';
import { foldHTML, svg } from './kitui.js';

const NAME = '霧が晴れる日';
const NO = ['', '一', '二', '三', '四', '五', '六'];
export const chapterName = (c) => (NO[c.id] ? '第' + NO[c.id] + '章　' : '') + c.name;

/** The lens of the lighthouse: five pieces around the burner. What is home shines; lit: the fire is in it; was: the pieces before, a new one flashes up. */
export function lensSVG(got, lit = false, was = null) {
  const P = (r, a) => (32 + r * Math.cos(a)).toFixed(1) + ' ' + (32 + r * Math.sin(a)).toFixed(1), w = Math.PI * 2 / 5, gap = 0.07;
  const piece = (i) => {
    const a = -Math.PI / 2 - w / 2 + i * w + gap, b = a + w - gap * 2, mid = (a + b) / 2;
    return '<g class="' + (got[i] ? 'on' + (was && !was[i] ? ' just' : '') : '') + '"><path d="M' + P(28, a) + 'A28 28 0 0 1 ' + P(28, b) + 'L' + P(13, b) + 'A13 13 0 0 0 ' + P(13, a) + 'Z"/><path class="cut" d="M' + P(20.5, a) + 'A20.5 20.5 0 0 1 ' + P(20.5, b) + 'M' + P(14, mid) + 'L' + P(27, mid) + '"/></g>';
  };
  return '<svg class="lens' + (lit ? ' lit' : '') + (was ? ' new' : '') + '" viewBox="0 0 64 64" focusable="false" aria-hidden="true">' + got.map((g, i) => piece(i)).join('') + '<circle class="fire" cx="32" cy="32" r="8"/></svg>';
}

/** The head of the story: the lens, how far it is, and in which chapter he stands. */
export function storyHead(p) {
  const got = lensPieces(p), n = got.filter(Boolean).length, done = storyDone(p), list = chapters(p).filter((c) => c.id <= 6), have = list.reduce((s, c) => s + c.have, 0);
  const now = list.find((c) => c.have < c.of) || list.at(-1);
  return '<section class="panel st-head">' + lensSVG(got, done) + '<div class="st-head-t"><h3>' + NAME + '</h3>' +
    '<p>' + ph(done ? '鴎崎の灯は、今夜も燃えている。' : n ? 'レンズの硝子 ' + n + '/5。|' + chapterName(now) : '消えた灯台の灯を、|もう一度ともす') + '</p></div>' +
    '<span class="st-n"><b class="num">' + have + '</b><small class="num">/' + STORY_TASKS.length + '</small></span></section>';
}

/** One finished request: its name, and what was told when it was paid. */
const told = (t) => '<li><b>' + ph(t.name) + '</b>' + (t.tale ? '<p>' + tx(t.tale) + '</p>' : '') + '</li>';

/** The chapters; card(t) draws an open request, lock(t) says what one still waits for. */
export function chaptersHTML(p, folds, card, lock, rank) {
  const wait = storyWait(p), now = [], shut = [], gone = [];      // where he is stands first, what is done last
  for (const c of chapters(p)) {
    const st = (t) => p.tasks?.[t.id]?.state || 'locked', by = (s) => c.tasks.filter((t) => st(t) === s), key = 'ch' + c.id, over = c.have === c.of;
    const past = by('claimed'), ahead = by('locked'), open = [...by('done'), ...by('active').sort(rank)];
    const title = '<b class="st-ct">' + ph(chapterName(c)) + '</b>';
    if (over) { gone.push(foldHTML(folds, key, '<span class="st-tick">' + svg('check') + '</span>' + title, c.of + '件', '<ul class="st-told">' + past.map(told).join('') + '</ul>', 'tk-fold st-over')); continue; }
    if (!open.length && !past.length) {
      const w = wait && wait.ch === c.id && wait.minLevel > (p.level || 1) ? 'Lv ' + wait.minLevel + ' で開く' : ph(c.id === 1 ? '依頼主の「霧の向こうへ」の|報酬を受け取ると開く' : '前の章を|進めると開く');
      shut.push('<section class="panel st-shut">' + svg('lock') + title + '<span>' + w + '</span></section>');
      continue;
    }
    now.push('<section class="st-ch"><header><h3>' + ph(chapterName(c)) + '</h3><span class="num">' + c.have + '/' + c.of + '</span><div class="bar"><i data-p="' + (c.have / c.of).toFixed(3) + '"></i></div><p>' + tx(c.lead) + '</p></header>' +
      (open.length ? '<div class="tk-grid">' + open.map(card).join('') + '</div>' : '<p class="tk-none">' + ph(wait && wait.minLevel > (p.level || 1) ? '続きは Lv ' + wait.minLevel + ' で開く。|ほかの依頼や張り紙で腕を上げよう' : 'ほかの章を進めると、|続きが開く') + '</p>') +
      (ahead.length ? foldHTML(folds, key + 'a', '<b>このあと</b><span class="tk-fold-n"><b class="num">' + ahead.length + '</b>件</span>', '', '<ul class="st-ahead">' + ahead.map((t) => '<li data-task="' + esc(t.id) + '"><b>' + ph(t.name) + '</b><span>' + svg('lock') + ph(lock(t)) + '</span></li>').join('') + '</ul>', 'tk-fold') : '') +
      (past.length ? foldHTML(folds, key + 'p', '<b>片付いた依頼</b><span class="tk-fold-n"><b class="num">' + past.length + '</b>件</span>', '', '<ul class="st-told">' + past.map(told).join('') + '</ul>', 'tk-fold') : '') + '</section>');
  }
  return now.join('') + (shut.length ? '<div class="tk-folds">' + shut.join('') + '</div>' : '') +
    (gone.length ? '<h3 class="tk-sec">片付いた章<span class="num">' + gone.length + '</span></h3><div class="tk-folds">' + gone.join('') + '</div>' : '');
}

// ------------------------------------------------------------------ あなたの特典
const cells = ([w, h], k = '') => '<i class="st-cells' + k + '" style="--w:' + w + ';--h:' + h + '">' + '<u></u>'.repeat(w * h) + '</i>';
export function perksHTML(p) {
  const list = storyPerks(p), n = list.filter((k) => k.got).length, size = pouchSize(p);
  const row = (k) => '<li class="' + (k.got ? 'got' : '') + '">' + svg(k.got ? 'check' : 'lock') + '<div><b>' + ph(k.name) + '</b><p>' + tx(k.text) + '</p>' + (k.got ? '' : '<small>' + ph('本筋の「' + k.task.name + '」の報酬') + '</small>') + '</div></li>';
  return '<section class="panel st-pouch">' + cells(size) + '<div><h3>セーフポーチ ' + size.join('×') + '</h3><p>' + ph(size.join() === POUCHES.at(-1).join() ? 'これがいちばん大きい。|倒れても|中身は残る' : '隠れ家の金庫を強化するか、|本筋を進めると大きくなる。|最大は 5×4') + '</p></div></section>' +
    '<h3 class="tk-sec">あなたの特典<span class="num">' + n + '/' + list.length + '</span><small>一度もらえばずっと続く</small></h3><ul class="st-perks">' + list.filter((k) => k.got).map(row).join('') + list.filter((k) => !k.got).map(row).join('') + '</ul>';
}

// ------------------------------------------------------------------ a step is done
/**
 * What is told when a request of the story has been paid: the words of whoever gave it, what it has changed for good, and the chapter that begins with it.
 * lens: the five pieces before, so that the new one can be seen lighting up. Resolves when it is closed.
 */
export function tellStep(p, t, before, chapter) {
  const perk = storyPerks(p).find((k) => k.task.id === t.id), after = lensPieces(p), r = t.reward;
  const glass = after.some((g, i) => g && !before[i]);
  return modal('<div class="st-tell">' + (glass ? lensSVG(after, false, before) : '') + '<h3>' + ph(t.name) + '</h3>' +
    (glass ? '<p class="st-glass">' + ph('レンズの硝子 ' + after.filter(Boolean).length + '/5') + '</p>' : '') + '<p class="st-words">' + tx(t.tale || '') + '</p>' +
    (perk ? '<div class="st-perk">' + svg('star') + '<div><b>' + ph('特典「' + perk.name + '」') + '</b><p>' + tx(perk.text) + '</p></div></div>' : '') +
    (r.items?.some(([id]) => id === 'key_atoll') ? '<p class="st-glass">' + ph('遠凪環礁のカードキーが|倉庫に届いた') + '</p>' : '') +
    (chapter ? '<div class="st-next"><small>次の章</small><b>' + ph(chapterName(chapter)) + '</b><p>' + tx(chapter.lead) + '</p></div>' : '') + '</div>');
}

/** Those who were there, and what he has done himself: they run up the picture before the last one. */
function names(p) {
  const s = p.stats || {}, h = (s.time || 0) / 3600, mine = cleanName(p.flags?.callsign);
  return { ...ENDING.at(-1), sound: null, logo: false, roll: true, ms: 19000, pos: [0.5, 0.5, 1.02], to: [0.5, 0.44, 1.16], tall: { pos: [0.4, 0.5, 1.02], to: [0.46, 0.46, 1.14] }, text: [NAME, '',
    ...TRADER_IDS.map((id) => TRADERS[id]).map((t) => [t.title, t.name]), '',
    ['出撃', fmt(s.raids || 0) + '回'], ['生還', fmt(s.survived || 0) + '回'], ...(h >= 1 ? [['霧の中にいた時間', fmt(Math.floor(h)) + '時間']] : []), ['稼いだ額', fmt(s.totalEarned || 0) + ' CR'], '',
    [STORY_TITLE, mine || 'あなた']] };
}
/** The pictures of the ending, from the request that lit the lamp or again from 設定. The music goes over to the song of the light of the cape for it. */
export function showEnding(p, onEnd) {
  Audio.setTune('capehorn');
  return cinema({ shots: [...ENDING.slice(0, -1), names(p), ENDING.at(-1)], label: '結末', onEnd });
}
/** The music he has chosen himself. */
export const endTune = (p) => Audio.setTune(p?.settings?.tune || HUB_TUNES[0]);

/** The ending, once the last request has been paid; afterwards what it has left behind. */
export function playEnding(p, after) {
  showEnding(p, () => {
    modal('<div class="st-tell end">' + lensSVG([1, 1, 1, 1, 1], true) + '<h3>' + ph(NAME) + '</h3><p class="st-words">' + ph('称号「' + STORY_TITLE + '」を得た。|記録の戦績に残る') + '</p>' +
      '<p class="st-words">' + ph('セーフポーチは ' + pouchSize(p).join('×') + '。|暁の羅針は倉庫にある') + '</p>' +
      '<p class="st-glass">' + ph('霧の奥には、|まだ暁のかけらが散っている。|十点ずつ集めれば、|カンナとヨイチが|形にしてくれる') + '</p></div>', [{ label: '拠点へ戻る', value: true, primary: true }]).then(() => { endTune(p); after?.(); });
  });
}
export const isFinal = (id) => TASK_BY_ID[id]?.ch === 6 && id === 'dw_dawn';
