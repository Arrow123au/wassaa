// 友達を誘う: the way from the game to the people who are to play it too. On claude.ai the platform lends the page its own button (claude.use('ui'), share):
// it knows who can open the page, and opens the sheet in which the owner invites people. By asking for it the page has claimed it, so it stands nowhere
// else any more: what is not drawn here nobody finds. On a plain web site there is the link itself; in somebody else's frame without that button, nothing.
import { App } from '../core/app.js';
import { lay } from '../core/scale.js';
import { esc } from '../core/util.js';
import { lineThere } from '../net/room.js';
import { modalOpen, ph, tx } from './dialog.js';
import { isTouch, sheet, svg } from './kitui.js';

const SOON = 1000, SHEET = 2500, LATE = 15000, READ = 7000;      // ms: in which a link is copied, or not; the sheet of the platform is open, or not (over a slow line it may take its time); after which an answer is no longer waited for; to read a word
// LINE opens a link in a browser of its own, without a home screen and with a store apart. This at the end of the address tells it to use the phone's own browser instead; everybody else takes no notice of it
const OUTSIDE = '?openExternalBrowser=1';
let asked = false, wait = false, link = '';                      // whether the platform has been asked, and has not answered yet; the address of a plain web site
let share = null, st = null;                                     // the button of the platform, and what it says: null while it is not offered to this person
let presses = 0, opened = false, word = null;                    // which press counts, whether the sheet is open or has opened since, and what has been said in the line of the meeting

/** The page stands by itself in the browser, on a web site of its own. */
export const plainWeb = () => { try { return !lineThere() && window.top === window.self && /^https?:$/.test(location.protocol); } catch (e) { return false; } };

/** When the hub is entered for the first time. The button is kept for as long as the page lives. Not by useCap() (platform.js): what has not come after 15 s never comes there. */
export async function readyInvite() {
  if (asked) return;
  asked = true;
  if (!lineThere()) { if (plainWeb()) link = location.origin + location.pathname.replace(/index\.html$/, '') + OUTSIDE; redraw(); return; }
  wait = true; redraw();
  const over = () => { wait = false; redraw(); }, late = setTimeout(over, LATE);      // then no row that cannot be pressed; if an answer comes after all, so does the row
  try {
    const ui = await window.claude.use('ui');
    if (ui && typeof ui.share === 'function') share = await ui.share({ change(s) { st = s && typeof s === 'object' ? s : null; if (st && st.open) opened = true; redraw(); } });
  } catch (e) { /* not for this visitor */ }
  clearTimeout(late); over();
}

// ------------------------------------------------------------------ words
// Who can open the game now, and what brings the others in. A | is where a line may end (ph() in dialog.js)
// Whom claude.ai lets into a room: 'Commenter' was let in when it was tried, the lowest access, 'Viewer', was not. So the word that stands in its share sheet is named here
const LEVEL = 'Commenter|（コメント可）';
const HOST = {                                                   // whoever may invite
  owner: ['lock', 'いまは自分だけが|開ける', 'メールで招待するか、|リンクを公開すると、|友達も遊べる。|一緒に出撃する友達は、|' + LEVEL + 'で|招待する'],
  users: ['check', '招待した人が|開ける', 'ほかの友達も、|ここから招待する。|一緒に出撃する友達は、|' + LEVEL + 'で|招待する'],
  org: ['check', '同じ組織の人が|開ける', 'ほかの友達は、|ここから招待する'],
  public: ['check', 'リンクがあれば|誰でも開ける', '開けない友達には、|Claude に|ログインしてもらう。|一緒に出撃する友達は、|' + LEVEL + 'で|招待する'],
}, GUEST = {                                                     // whoever can only pass the link on
  owner: ['lock', 'いまは自分だけが|開ける', 'リンクを送っても、|まだ誰も開けない'],
  users: ['lock', '招待された人だけが|開ける', '友達の招待は、|持ち主に頼む'],
  org: ['check', '同じ組織の人が|開ける', 'リンクを写して、|友達に送る'],
  public: ['check', 'リンクがあれば|誰でも開ける', 'リンクを写して、|友達に送る'],
};
const NOT_KNOWN = [HOST.owner[2], 'リンクを写して、|友達に送る。|開けない友達の招待は、|持ち主に頼む'];
const AGAIN = '|もう一度、|指かマウスで押す', COPIED = 'リンクを写した。|友達とのトークに|貼り付けて送る', NO_COPY = 'リンクを|写せなかった。' + AGAIN, NO_SHEET = '共有の画面が|開かなかった。' + AGAIN, NO_MORE = '画面が|開かなかった。' + AGAIN;
const COPIED_BUT = { owner: 'リンクを写した。|送っても、|まだ誰も開けない', users: 'リンクを写した。|開けるのは、|招待された人だけ' };      // to a friend who cannot open it the link is of no use
const touchShare = () => isTouch() && typeof navigator.share === 'function';

/** What stands in the row: { title, sign, who, how, act: the word on the button, main: nobody else can come yet, off: why it cannot be pressed }; null: nothing to invite with. */
function row() {
  const title = ph('友達を誘う');
  if (link) return { title, sign: 'check', who: ph('誰でも遊べる'), how: ph('アカウントは要らない。|このサイトでは|一人で遊ぶ'), act: touchShare() ? 'リンクを送る' : 'リンクを写す' };
  if (wait && !(share && st)) return { title, sign: 'clock', who: ph('確かめている…'), how: '', act: '共有する', off: 'まだ確かめている。少し待って、もう一度押す' };
  if (!share || !st) return null;
  const copy = st.action === 'copy', out = st.action === 'export', known = !out && Object.hasOwn(HOST, st.access) && (copy ? GUEST : HOST)[st.access], says = typeof st.description === 'string' ? tx(st.description) : '';
  const off = st.disabled ? (typeof st.disabled === 'string' ? st.disabled : 'いまは共有できない') : '';
  return { title: out && st.label ? esc(st.label) : title, sign: known ? known[0] : '', who: known ? ph(known[1]) : says, how: off ? tx(off) : out ? '' : ph(known ? known[2] : NOT_KNOWN[+copy]), act: copy ? 'リンクを写す' : out ? '開く' : '共有する',
    main: !copy && !off && st.access === 'owner', off, badge: ['string', 'number'].includes(typeof st.badge) && +st.badge !== 0 && String(st.badge).length < 4 ? esc(st.badge) : '' };
}
const whoHTML = (r) => (r.who ? (r.sign ? svg(r.sign) : '') + '<span>' + r.who + '</span>' : ''), actHTML = (r) => r.act + (r.badge ? '<b class="iv-n num">' + r.badge + '</b>' : '');
const whoClass = (r) => 'st-note iv-who ' + (r.sign === 'check' ? 'good' : r.sign), btnClass = (r) => 'btn small' + (r.main ? ' primary' : '');

// ------------------------------------------------------------------ the row of the settings (settingsui.js)
/** Always there, so that it can come and go while somebody looks at it. The button says why it is off when it is pressed. */
export function inviteHTML() {
  const r = row() || { title: '', who: '', how: '', act: '', sign: '' };
  return '<div class="st-row iv" data-invite' + (r.act ? '' : ' hidden') + '><div class="st-lab"><span class="iv-t">' + r.title + '</span><span class="' + whoClass(r) + '">' + whoHTML(r) + '</span><span class="st-note iv-how">' + r.how + '</span></div>' +
    '<button class="' + btnClass(r) + '" type="button" data-st="invite" aria-disabled="' + !!r.off + '">' + actHTML(r) + '</button></div>';
}
export const invitable = () => !!row();

/** What the platform says has changed: the row changes in its place. The button stays the same one, with the ring on it, and what one is reading further down does not move. */
function redraw() {
  if (typeof document === 'undefined') return;
  const r = row();
  for (const el of document.querySelectorAll('[data-invite]')) {
    const sec = el.closest('.st-sec'), box = el.closest('.scroll'), next = sec.nextElementSibling, y = () => next.getBoundingClientRect().top, was = next && y(), gone = box && sec.getBoundingClientRect().bottom < box.getBoundingClientRect().top;
    const put = (sel, html, cls) => { const e = el.querySelector(sel); if (e._was !== html) { e._was = html; e.innerHTML = html; } if (cls) e.className = cls; return e; };
    el.hidden = !r;
    sec.hidden = !r && !sec.querySelector('.st-row:not([data-invite])');
    if (r) {
      put('.iv-t', r.title); put('.iv-how', r.how); put('.iv-who', whoHTML(r), whoClass(r));
      put('button', actHTML(r), btnClass(r)).setAttribute('aria-disabled', String(!!r.off));
    }
    if (gone && next) box.scrollTop += lay(y() - was);           // it lies above the window: Safari would let all that is in sight jump
  }
}

// ------------------------------------------------------------------ the line of the meeting (coopui.js)
/** Above the open rooms, only while the page knows that nobody else can open it: he would wait there for people who cannot come. */
export function inviteLine() {
  if (!share || !st || st.access !== 'owner') return '';
  const w = word && performance.now() < word.till ? word : null;
  return '<p' + (w ? ' class="' + w.kind + '"' : '') + '>' + svg(!w ? 'lock' : w.kind === 'good' ? 'check' : 'warn') + ph(w ? w.text : 'いまは自分しか|開けない。|Commenter\u00a0で|招待する') + '</p>' + (['copy', 'export'].includes(st.action) ? '' : '<button class="btn small" type="button" data-act="invite">友達を誘う</button>');      // those two invite nobody
}

// ------------------------------------------------------------------ a press
/** Every press ends in something one can see. A toast lies under the dark of the meeting: what was pressed there is answered in its line. */
function say(text, kind, inLine = modalOpen()) {
  if (kind === 'warn') App.sfx('ui_error');
  if (inLine && modalOpen()) word = { text, kind, till: performance.now() + READ }; else App.toast(text.replaceAll('|', ''), kind);
}

/** To be called in the handler of the press itself: the platform and the browser want the person's own click for it. A press of the controller is none. */
export function pressInvite() {
  const r = row();
  if (!r) return;
  if (r.off) { say(r.off, 'warn'); return; }
  App.sfx('ui_click');
  if (link) { sendLink(); return; }
  const mine = ++presses, copy = st.action === 'copy', out = st.action === 'export', own = navigator.userActivation?.isActive !== false, inLine = modalOpen(), here = document.hasFocus();
  opened = !!st.open; word = null;                               // open already, from the first half of a double tap: then it says nothing more
  let done, told = false;
  try { done = share.set({ open: true }); } catch (e) { done = Promise.reject(e); }
  const tell = (text, kind) => { if (!told && mine === presses && st) { told = true; say(text, kind, inLine); } };
  const there = () => opened || (!copy && here && !document.hasFocus());                 // the platform says that its sheet is open, or something outside this page has taken the focus
  const no = () => { if (!there()) tell(copy ? NO_COPY : out ? NO_MORE : NO_SHEET, 'warn'); }, yes = () => { if (copy && own) tell(Object.hasOwn(COPIED_BUT, st?.access) ? COPIED_BUT[st.access] : COPIED, 'good'); else no(); };
  Promise.resolve(done).then(() => { if (copy) yes(); }, no);
  setTimeout(yes, copy ? SOON : SHEET);
}

/** The link of a plain web site: under a finger the phone's own sheet, else the clipboard, and if both refuse, the link itself to be taken by hand. */
async function sendLink() {
  if (touchShare()) {
    try { await navigator.share({ title: 'FOGLINE', text: '霧の港から、生きて持ち帰る脱出シューター。ブラウザですぐ遊べる', url: link }); return; } catch (e) { if (e && ['AbortError', 'InvalidStateError'].includes(e.name)) return; }      // he has thought better of it, or it is open already
  }
  let ok = true;
  try { await navigator.clipboard.writeText(link); } catch (e) { ok = byHand(link); }
  if (ok) { say(COPIED, 'good'); return; }
  const s = sheet('<h3 class="dlg-title">' + ph('リンクを送る') + '</h3><p class="dlg-sub">' + tx('自動では写せなかった。このリンクをコピーして、友達に送る。') + '</p><input class="iv-url" type="text" readonly value="' + esc(link) + '" aria-label="ゲームのリンク"><div class="dlg-row"><button class="btn primary" type="button" data-close>閉じる</button></div>', { cls: 'iv-dlg', label: 'リンクを送る' });
  const f = s.root && s.root.querySelector('input');
  if (f) { f.focus({ preventScroll: true }); f.setSelectionRange(0, link.length); }
}
/** Out of a field, as people do it: where the clipboard is refused to a script. */
function byHand(text) {
  const f = document.createElement('textarea'), had = document.activeElement;
  f.value = text; f.readOnly = true; f.className = 'co-out'; document.body.append(f); f.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch (e) { /* not there either */ }
  f.remove(); if (had) had.focus({ preventScroll: true });
  return ok;
}
