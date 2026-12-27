// In-page dialogs and toasts (core). alert/confirm/prompt are blocked in the artifact sandbox.
import { esc } from '../core/util.js';

// Japanese may wrap after any character, which strands single ones on the last line. Two escaped wrappers (css/game.css).
// Range ends that no text uses are escapes: tests/fonts.test.mjs takes every literal character for one on screen.
const nb = (h) => '<span class="nb">' + h + '</span>';
// explicit marks, because some engines let keep-all text break at spaces only; an ellipsis that opens a sentence keeps its first word
const brk = (h) => h.replace(/([。！？]　?)(…+[\u3400-\u9fffァ-\u30f6ー]{0,4}[\u3041-ん]{0,3})/g, (m, end, open) => end + nb(open))
  .replace(/([。、・：！？]　?)(?=[^。、・：！？」）　<|]|<span)/g, '$1<wbr>');
/** A label: a line ends only after punctuation, a dot or a | mark; "Lv 3 以上", "1,200 CR", "+2/分", "ケストレル AR" and 「隠れ家」で stay in one piece. */
export const ph = (s) => '<span class="ph">' + brk(esc(s).replace(/\b[A-Z]{1,4}-\d{1,4}\b|[^\s·;|。、・「」]{1,6} \d[\d,.×]*(?: 以上|[\u3400-\u9fff]?\/[\u3400-\u9fff]| ?(?:kg|g|mm|m|x)(?![a-zA-Z]))?|\d[\d,]* CR|[+−]?\d[\d,.]*[\u3400-\u9fff]?\/[\u3400-\u9fff]|[ァ-\u30f6ー]{2,10} [A-Z][A-Z\d]*|「[^」]*」[\u3041-ん]|[\u3400-\u9fff]の[\u3400-\u9fff]$/g, nb))
  .replace(/ ·/g, '\u00a0·').replace(/\|/g, '<wbr>') + '</span>';
/** Words in katakana after which a long name may break, before four letters or more of another one (tests/hub.e2e.mjs lets a line end there). */
export const SEAMS = 'ディスク|ロータリー|ラチェット|トイレット|デジタル|クランプ|マイクロ|テープ|アシナガ|クロハラ|カオジロ|ハイイロ|リュウキュウ|ホロー';
const SEAM = new RegExp('(' + SEAMS + ')(?=[\u30a1-\u30f6\u30fc]{4})', 'g');
/** An item's name: a label that may also break where kanji or hiragana meets katakana; a long one also before a new word in kanji and between two loan words. */
export const nm = (s) => ph((String(s).length > 8 ? String(s).replace(/[^|]{3,}?(?:[\u3044\u3046\u304f\u3059\u305f\u3064\u3068\u306a\u306b\u306e\u3080\u308b](?=[\u3400-\u9fff][^|])|[\u3041-ん](?=[\u3400-\u9fff]{2}))/g, '$&|')
  .replace(SEAM, '$1|') : String(s)).replace(/([\u3400-\u9fff\u3041-ん])(?=[ァ-\u30f6])|(の)(?=[^\s|]{2})/g, '$1$2|').replace(/しの\|び|手の\|ひら|の\|(?:れん|ぞき|せ帽|り塩)|小\|/g, (q) => q.replace('|', '')).replace(/「[^「」]{1,9}」/g, (q) => q.replace(/\|/g, '')));   // a short 「…」 stays whole, as in tx()
/** Several names in a row; every one may break where a single name may. */
export const nms = (list, sep = '・') => list.map(nm).join(sep + '<wbr>');
// Running text ends its lines between phrases (弾の|一発が|親指より|太い), so no word is cut in two. A phrase ends with hiragana before kanji,
// katakana, a number, Latin or an opening bracket. What only looks like an end stays together: 取り出す, 真ん中, 取っ手, お守り, 一か所.
const CJK = '\u3400-\u9fff\u3005', NEXT = '(?=[' + CJK + 'ァ-\u30f6A-Za-z\\d「（\ue000-\ue01f])';   // the last: a button of the controller (padglyph.js)
const STEM = /[きぎしじちみびぱべけげせめれえねっんお]$/, FULL = /(?:だけ|さえ|これ|それ|とき|ばん|たん|ぶん|たび|ただし|もし|しかし)$/, RI = /(?:より|[っん].り|ばかり|あまり|まわり|理やり)$/;
const onePiece = (run, before, after) => (STEM.test(run) ? !FULL.test(run) : run.endsWith('り') ? !RI.test(run)
  : /(?:のど[袋飴]|まつ毛|つや消|こう[側岸])$/.test(run + after) || (run === 'い' || run === 'ろ' ? /[\u3400-\u9fff]/.test(before) && /[\u3400-\u9fff]/.test(after) : run === 'か' && /[一二三四五六七八九十数]/.test(before) && /[所月国年]/.test(after)));
const PHRASE = new RegExp('([\u3041-ん]+)' + NEXT, 'g');
const phrases = (t) => t
  .replace(PHRASE, (run, _, i) => (onePiece(run, t[i - 1] || '', t[i + run.length]) ? run.replace(/([はがをにでともへや])([おご])$/, '$1\u0001$2') : run + '\u0001'))
  .replace(/([\u3041-ん](?:を|から|ので|のに|けど|ても|ては|まで|だけ))(?=[\u3041-ん]{3})(?![のもにはがをとでへやかだなしば])/g, '$1\u0001')
  .replace(/([」）])(?=[\u3400-\u9fffァ-\u30f6「（])/g, '$1\u0001')
  .replace(/「[^「」。、！？]+」/g, (q) => { const whole = q.replace(/\u0001/g, ''); return whole.length <= 10 ? whole : q; });   // a short name in quotes stays in one piece: 「岬の灯」
/** Running text: wraps between phrases, but not inside 二つ, its last word (or its last four characters) or "1,200 CR". */
export const tx = (s) => {
  const t = String(s ?? ''), w = /[おご]?[\u3400-\u9fffァ-\u30f6ー]+[\u3041-ん]*[。？！」]*$/.exec(t);
  let at = Math.max(0, t.length - (w && w[0].length > 4 && w[0].length < 9 ? w[0].length : 4));
  const q = /（[^（）]{1,9}）[。」]*$/.exec(t);   // a short remark in brackets stays in one piece: 「（いま84点）」
  if (q) at = Math.min(at, q.index);
  if (at && /[\udc00-\udfff]/.test(t[at])) at--;   // not between the two halves of an emoji
  while (at && t.length - at < 14 && /^[ァ-\u30f6ー]{2}/.test(t.slice(at - 1))) at--;   // nor in the middle of a katakana word: 「ヨイチの店で」
  while (at && t[at - 1] === '…') at--;
  const m = phrases(t);   // the same text with a mark at the end of every phrase
  let i = 0;
  for (let k = 0; k < at; i++) if (m[i] !== '\u0001') k++;
  if (m[i] === '\u0001') i++;
  return '<bdi class="tx">' + brk(esc(m.slice(0, i)).replace(/\d[\d,]* CR|[ァ-\u30f6ー]{3,10}(?: [A-Z][A-Z\d]*)?|[一二三]つ/g, nb) + nb(esc(m.slice(i).replace(/\u0001/g, '')))).replace(/\u0001/g, '<wbr>') + '</bdi>';
};

let toastRoot = null, modalRoot = null;

export function initDialogs() {
  toastRoot = document.getElementById('toasts');
  modalRoot = document.getElementById('modal');
}

/** Show a short toast; a long one stays long enough to be read (as HUD.toast does). kind: info | good | warn | bad */
export function toast(msg, kind = 'info', ms = Math.min(6000, Math.max(2600, 1200 + String(msg).length * 85))) {
  if (!toastRoot) return;
  const el = document.createElement('div');
  el.className = 'toast ' + kind;
  el.innerHTML = tx(msg);
  el._msg = [String(msg), kind, performance.now() + ms * 0.4];
  toastRoot.appendChild(el);
  while (toastRoot.children.length > 4) toastRoot.firstChild.remove();
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 400); }, ms);
}

/**
 * Take every message off the screen: those of the hub would lie on the head-up display of a raid.
 * @returns {[string, string][]} [text, kind] of the good, warning and bad ones that have not been up long enough to be read
 */
export function clearToasts() {
  if (!toastRoot) return [];
  const now = performance.now(), left = [...toastRoot.children].filter((e) => e._msg && e._msg[1] !== 'info' && now < e._msg[2]).map((e) => e._msg.slice(0, 2));
  toastRoot.textContent = '';
  return left;
}

const TWIN = 400, SPOT = 48;                                     // ms and px: so near to the tap before it, and so soon after it, a tap is its second half
/**
 * A tap has taken a dialog away. The second half of a double tap must not hit what lay under it: 「出撃する」 lies where many a dialog has its 「閉じる」.
 * Whatever lies elsewhere takes a tap at once, so whoever works quickly through the stash is not held up.
 * @param {MouseEvent} e that tap
 */
export function noTwin(e) {
  if (!e.detail) return;                                         // a key or a script; the ring has a pause of its own (padnav.js)
  // A busy browser can spend the whole interval before the first tap reaches us. Count from dismissal,
  // and use the time of the next tap even if its own delivery is also late. Keep epoch-based stamps intact.
  const closed = Math.max(performance.now(), e.timeStamp);
  const off = () => removeEventListener('click', eat, true), eat = (b) => {
    if (!b.detail) return;
    if (b.timeStamp - closed > TWIN || Math.hypot(b.clientX - e.clientX, b.clientY - e.clientY) > SPOT) { off(); return; }      // he has gone on to something else
    b.preventDefault(); b.stopImmediatePropagation();
  };
  addEventListener('click', eat, true);
  setTimeout(off, 3000);                                         // long enough for a slow device: the time that counts is that of the taps
}

/** The dialog itself: resolves with the value of the button pressed. Escape gives `out`; without one a button has to be chosen. */
function ask(body, buttons, out, first) {
  return new Promise((resolve) => {
    if (!modalRoot) { resolve(out ?? null); return; }
    modalRoot.innerHTML = '<div class="dlg" role="dialog" aria-modal="true">' + body + '<div class="dlg-row">' +
      buttons.map((b, i) => '<button class="btn ' + (b.primary ? 'primary' : 'ghost') + '" data-r="' + i + '">' + esc(b.label) + '</button>').join('') + '</div></div>';
    modalRoot.classList.add('on');
    const dlg = modalRoot.firstChild, all = [...dlg.querySelectorAll('.dlg-row button')];
    const done = (v) => { removeEventListener('keydown', keys, true); modalRoot.classList.remove('on'); modalRoot.innerHTML = ''; resolve(v); };
    const keys = (e) => {
      if (!dlg.isConnected) { removeEventListener('keydown', keys, true); return; }   // another dialog took its place
      if (e.defaultPrevented) return;                                                // the ring has used it (padnav.js)
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (out !== undefined) done(out); }
      else if (e.key === 'Tab') { e.preventDefault(); const to = [...dlg.querySelectorAll('.ca-hush button'), ...all]; to[(to.indexOf(document.activeElement) + (e.shiftKey ? to.length - 1 : 1)) % to.length].focus(); }      // (the switches of the calls: callui.js)
      else if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault();   // the key that opened the dialog, still held down
    };
    addEventListener('keydown', keys, true);
    all.forEach((b, i) => b.addEventListener('click', (e) => { noTwin(e); done(buttons[i].value); }));
    if (first) all[first === 'cancel' ? 0 : all.length - 1].focus();
  });
}

/**
 * Modal confirm. Resolves true when confirmed; Escape cancels.
 * @param {string} msg plain text
 * @param {string} [ok] confirm label
 * @param {string} [cancel] cancel label
 * @param {boolean} [grave] nothing brings it back: the focus starts on cancel
 */
export const confirmDialog = (msg, ok = 'OK', cancel = 'やめる', grave = false) =>
  ask('<p class="dlg-msg">' + String(msg).split('\n').map(tx).join('\n') + '</p>', [{ label: cancel, value: false }, { label: ok, value: true, primary: true }], false, grave ? 'cancel' : 'ok');

/** Modal with arbitrary (trusted, escaped by caller) HTML and buttons [{label, value, primary}]. */
export const modal = (html, buttons = [{ label: '閉じる', value: true, primary: true }], out) => ask('<div class="dlg-body">' + html + '</div>', buttons, out);

export const modalOpen = () => !!(modalRoot && modalRoot.classList.contains('on'));
