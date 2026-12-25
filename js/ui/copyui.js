// 引き継ぎコード: the sheets in which the player takes his progress along as text, and goes on from such a text; and the rows that lead there, two in the
// settings and one on the 出撃 tab for who has no cloud (a friend, a plain web site). What the text holds: js/core/copy.js.
import { App } from '../core/app.js';
import { G, saveState } from '../core/state.js';
import { framed } from '../core/platform.js';
import { converting } from '../core/keys.js';
import { readCopy, worthCopy, writeCopy } from '../core/copy.js';
import { saveLine } from '../game/profile.js';
import { ph, tx } from './dialog.js';
import { fades, forgets } from './homeui.js';
import { memo, sheet, svg } from './kitui.js';

// Which progress lies in the last code that he has taken along, or has come with? Known by its raids and its XP; without a store of its own (`memo`) as long as the page is open.
let last = '';
const mark = (p) => ((p.stats && p.stats.raids) | 0) + '/' + (p.xp | 0);
const inCode = (p) => (last || memo.get('incode')) === mark(p);
const carried = (p) => { last = mark(p); memo.set('incode', last); };
const AGAIN = 5;
/** How many raids are not in that code; without one, any number of them. */
const since = (p) => { const m = last || memo.get('incode'); return m ? parseInt(mark(p), 10) - parseInt(m, 10) : Infinity; };

// ------------------------------------------------------------------ the rows
const GONE = { brief: 'ブラウザを終了すると|進行が消える。', none: 'ページを閉じると|進行が消える。' }, WEEK = '7日間開かないと|進行が消える。';
/** On the 出撃 tab, '' for everybody who has a cloud. Nothing here yet: the way in. Progress in a place that forgets it: the way out, until it is in a code; where that takes a week without a visit, not after every raid. */
export function copyRow(p) {
  if (G.cloud.status !== 'off') return '';
  const some = worthCopy(p), soon = GONE[saveState()], gone = soon || (fades() ? WEEK : '');
  if (some && (!gone || inCode(p) || (!soon && since(p) < AGAIN))) return '';
  const [act, icon, name, text] = some ? ['copy', 'warn', '引き継ぎコードを|作る', gone + 'その前に|文字にして残す'] : ['paste', 'key', '続きから遊ぶ', '前に遊んだ端末や|ブラウザの|引き継ぎコードを使う'];
  return '<section class="panel dp-news dp-back dp-copy"><button type="button" class="nw' + (some ? ' warn' : '') + '" data-act="' + act + '"><span class="nw-ic">' + svg(icon) + '</span><span class="nw-tx"><b>' + ph(name) + '</b><small>' + ph(text) + '</small></span>' + svg('chevron') + '</button></section>';
}

const stRow = (act, name, note, word, off) => '<div class="st-row"><span class="st-lab">' + ph(name) + '<span class="st-note">' + ph(note) + '</span></span><button class="btn small" type="button" data-st="' + act + '"' + (off ? ' disabled' : '') + '>' + word + '</button></div>';
/** In the settings, below where the save lies. */
export function copyRows() {
  const some = worthCopy(G.profile);
  return stRow('copy', '引き継ぎコードを|作る', some ? 'いまの進行を文字にする。|別の端末やブラウザで|続きから遊べる' : 'まだ残す進行がない。|最初のレイドのあとに作る', '作る', !some) +
    stRow('paste', '引き継ぎコードを|使う', 'コードを貼り付けて、|その続きから遊ぶ', '貼り付ける');
}

// ------------------------------------------------------------------ the sheets
const head = (title, text) => '<h3 class="dlg-title">' + ph(title) + '</h3><p class="dlg-sub">' + tx(text) + '</p>';
const field = (more) => '<input class="cy-f" type="text" aria-label="引き継ぎコード" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"' + more + '>';
const button = (act, text, cls = '') => '<button class="btn' + (cls && ' ' + cls) + '" type="button" ' + (act ? 'data-act="' + act + '"' : 'data-close') + '>' + text + '</button>';
const say = (s, icon, text) => { s.root.querySelector('.cy-say').innerHTML = text && svg(icon, icon) + '<span>' + tx(text) + '</span>'; };
const SAY = '<p class="cy-say" role="status"></p>';
/** What a save holds: the line of the question between two saves, in pieces that stay whole. */
const holds = (p) => ph(saveLine(p).replace(/ /g, '\u00a0').replace(/（(?=\d+\/)/, '|（'));

/** The progress as a code, to be taken along. */
export async function showCopy() {
  const p = G.profile, code = await writeCopy(p).catch(() => '');
  if (!code) { App.toast('まだ残す進行がない', 'warn'); return; }
  let t = 0;
  // A file: not in a page inside another's, where nothing can be stored, nor from the home screen of an iPhone, where it would open over the game
  const file = !framed() && !navigator.standalone;
  const s = sheet(head('引き継ぎコード', 'いまの進行を文字にしたもの。写して、メモや自分あてのメッセージに貼り付けて残す。' + (forgets() ? 'ホーム画面に追加したアイコンや、別の端末' : '別の端末やブラウザ') + 'で使うと、続きから遊べる。') +
    '<p class="cy-p">' + holds(p) + '</p>' + field(' readonly value="' + code + '"') + '<p class="cy-n">' + tx('このあと遊んだ分は入らない。遊んだら、また作る。') + '</p>' + SAY +
    '<div class="dlg-row">' + button('', '閉じる', 'ghost') + (file ? button('file', 'ファイルに残す') : '') + button('copy', '写す', 'primary') + '</div>', { cls: 'cy', label: '引き継ぎコード', click: async (b) => {
    App.sfx('ui_click');
    if (b.dataset.act === 'file') { keep(code); carried(p); say(s, 'check', 'ファイルに残した。使うときは、ファイルの中の文字を貼り付ける'); return; }
    let ok = true;
    try { await navigator.clipboard.writeText(code); } catch (e) { ok = byHand(f); }
    if (!s.root.isConnected) return;
    clearTimeout(t); b.textContent = ok ? '写した' : '写す';
    if (!ok) { say(s, 'warn', '写せなかった。上の文字を長押しし、すべて選んで写す'); return; }
    b.focus({ preventScroll: true });
    carried(p);
    say(s, 'check', '写した。メモなどに貼り付けて残す');
    t = setTimeout(() => { b.textContent = '写す'; }, 2500);
  } });
  if (!s.root) return;
  const f = s.root.querySelector('.cy-f');
  f.addEventListener('copy', () => { if (f.selectionEnd - f.selectionStart === code.length) carried(p); });      // with his own hands
  await s.done;
}
/** Where a page in a frame may not use the clipboard: out of the field, as people do it. It stays selected when that is refused as well. */
function byHand(f) {
  f.focus({ preventScroll: true }); f.setSelectionRange(0, f.value.length);
  try { return document.execCommand('copy'); } catch (e) { return false; }
}
function keep(code) {
  const a = document.createElement('a'), d = new Date();
  a.href = URL.createObjectURL(new Blob([code + '\n'], { type: 'text/plain' }));
  a.download = 'FOGLINE-' + [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-') + '.txt';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60e3);
}

const WRONG = {
  none: '引き継ぎコードがない。「FOGLINE」から最後の「.」までを貼り付ける', cut: 'コードが途中で切れている。最後の「.」まで写し直して貼り付ける',
  bad: 'コードが壊れている。もう一度写すか、作り直す', newer: '新しい版で作ったコード。ページを開き直してから、もう一度使う',
};
/** Goes on from the progress in a code. */
export async function showPaste() {
  const got = await paste(), was = last;
  if (!got || !await sure(got.p)) return;
  last = mark(got.p);                                  // before the 出撃 tab is drawn with it: it is in a code
  if (App.restoreSave(got.p)) carried(got.p); else last = was;
}
/** → what readCopy() makes of it, or null when he closes the sheet */
function paste() {
  const s = sheet(head('続きから遊ぶ', '引き継ぎコードを貼り付ける。コードは、前に遊んだ端末やブラウザの「設定」で作る。') + field(' data-padfirst enterkeyhint="go" placeholder="FOGLINE1…"') + SAY +
    '<div class="dlg-row">' + button('', '閉じる', 'ghost') + button('look', '確かめる', 'primary') + '</div>', { cls: 'cy', label: '続きから遊ぶ', click: () => look() });
  if (!s.root) return s.done;
  const f = s.root.querySelector('.cy-f');
  const look = (quiet) => {
    const r = readCopy(f.value);
    if (r.ok) { App.sfx('ui_click'); f.blur(); s.close(r); return; }
    say(s, 'warn', quiet ? '' : WRONG[r.why]);
    if (!quiet) App.sfx('ui_error');
  };
  f.addEventListener('input', (e) => look(e.inputType !== 'insertFromPaste'));      // a whole code goes on at once: the keyboard of a phone lies over the button
  f.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !converting(e)) { e.preventDefault(); look(); } });
  return s.done;
}
/** Both, before one takes the place of the other. */
function sure(p) {
  const here = worthCopy(G.profile), where = G.cloud.status === 'off' ? 'この端末' : 'この端末とクラウド';
  const s = sheet('<h3 class="dlg-title">' + ph('この進行で|続けますか？') + '</h3><dl class="cy-two"><div><dt>コード</dt><dd>' + holds(p) + '</dd></div><div><dt>この端末</dt><dd>' + (here ? holds(G.profile) : ph('まだ進行がない')) + '</dd></div></dl>' +
    (here ? '<p class="dlg-note dlg-danger">' + tx(where + 'の進行は消え、元に戻せません。残すなら、先に引き継ぎコードを作ります。') + '</p>' : '') +
    '<div class="dlg-row">' + button('', 'やめる', 'ghost') + button('go', 'この進行で続ける', here ? 'danger' : 'primary') + '</div>', { cls: 'cy', label: 'この進行で続けますか？', click: (b, sh) => sh.close(true) });
  const first = s.root && s.root.querySelector(here ? '[data-close]' : '[data-act]');
  if (first) { first.dataset.padfirst = ''; first.focus({ preventScroll: true }); }      // as in every question that cannot be taken back (dialog.js), for the ring as well (padnav.js)
  return s.done;
}
