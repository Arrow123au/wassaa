// In-page dialogs and toasts (core). alert/confirm/prompt are blocked in the artifact sandbox.
import { esc } from '../core/util.js';

// Japanese may wrap after any character, which strands single ones on the last line. Two escaped wrappers (css/game.css).
// Range ends that no text uses are escapes: tests/fonts.test.mjs takes every literal character for one on screen.
const nb = (h) => '<span class="nb">' + h + '</span>';
// explicit marks, because some engines let keep-all text break at spaces only; an ellipsis that opens a sentence keeps its first word
const brk = (h) => h.replace(/([。！？]　?)(…+[\u3400-\u9fffァ-\u30f6ー]{0,4}[\u3041-ん]{0,3})/g, (m, end, open) => end + nb(open))
  .replace(/([。、・：！？]　?)(?=[^。、・：！？」）　<|]|<span)/g, '$1<wbr>');
/** A label: a line ends only after punctuation, a dot or a | mark; "Lv 3 以上", "1,200 CR", "ケストレル AR" and 「隠れ家」で stay in one piece. */
export const ph = (s) => '<span class="ph">' + brk(esc(s).replace(/[^\s·;|。、・「」]{1,6} \d[\d,.×]*(?: 以上)?|\d[\d,]* CR|[ァ-\u30f6ー]{2,10} [A-Z][A-Z\d]*|「[^」]*」[\u3041-ん]/g, nb))
  .replace(/ ·/g, '\u00a0·').replace(/\|/g, '<wbr>') + '</span>';
/** Running text: wraps freely, but not inside a katakana word, 二つ, its last word (or its last four characters) or "1,200 CR". */
export const tx = (s) => {
  const t = String(s ?? ''), w = /[おご]?[\u3400-\u9fffァ-\u30f6ー]+[\u3041-ん]*[。？！」]*$/.exec(t);
  let at = Math.max(0, t.length - (w && w[0].length > 4 && w[0].length < 9 ? w[0].length : 4));
  if (at && /[\udc00-\udfff]/.test(t[at])) at--;   // not between the two halves of an emoji
  while (at && t[at - 1] === '…') at--;
  return brk(esc(t.slice(0, at)).replace(/\d[\d,]* CR|[ァ-\u30f6ー]{3,10}(?: [A-Z][A-Z\d]*)?|[一二三]つ/g, nb) + nb(esc(t.slice(at))));
};

let toastRoot = null, modalRoot = null;

export function initDialogs() {
  toastRoot = document.getElementById('toasts');
  modalRoot = document.getElementById('modal');
}

/** Show a short toast. kind: info | good | warn | bad */
export function toast(msg, kind = 'info', ms = 2600) {
  if (!toastRoot) return;
  const el = document.createElement('div');
  el.className = 'toast ' + kind;
  el.innerHTML = tx(msg);
  toastRoot.appendChild(el);
  while (toastRoot.children.length > 4) toastRoot.firstChild.remove();
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 400); }, ms);
}

/**
 * Modal confirm. Resolves true when confirmed.
 * @param {string} msg plain text
 * @param {string} [ok] confirm label
 * @param {string} [cancel] cancel label
 */
export function confirmDialog(msg, ok = 'OK', cancel = 'やめる') {
  return new Promise((resolve) => {
    if (!modalRoot) { resolve(false); return; }
    modalRoot.innerHTML = '<div class="dlg" role="dialog" aria-modal="true"><p class="dlg-msg">' + String(msg).split('\n').map(tx).join('\n') + '</p><div class="dlg-row">' +
      '<button class="btn ghost" data-r="0">' + esc(cancel) + '</button><button class="btn primary" data-r="1">' + esc(ok) + '</button></div></div>';
    modalRoot.classList.add('on');
    const done = (r) => { modalRoot.classList.remove('on'); modalRoot.innerHTML = ''; resolve(r); };
    modalRoot.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => done(b.dataset.r === '1')));
    const first = modalRoot.querySelector('.primary');
    if (first) first.focus();
  });
}

/** Modal with arbitrary (trusted, escaped by caller) HTML and buttons [{label, value, primary}]. */
export function modal(html, buttons = [{ label: '閉じる', value: true, primary: true }]) {
  return new Promise((resolve) => {
    if (!modalRoot) { resolve(null); return; }
    modalRoot.innerHTML = '<div class="dlg" role="dialog" aria-modal="true"><div class="dlg-body">' + html + '</div><div class="dlg-row">' +
      buttons.map((b, i) => '<button class="btn ' + (b.primary ? 'primary' : 'ghost') + '" data-i="' + i + '">' + esc(b.label) + '</button>').join('') + '</div></div>';
    modalRoot.classList.add('on');
    modalRoot.querySelectorAll('.dlg-row button').forEach((b) => b.addEventListener('click', () => {
      modalRoot.classList.remove('on'); modalRoot.innerHTML = ''; resolve(buttons[Number(b.dataset.i)].value);
    }));
  });
}

export const modalOpen = () => !!(modalRoot && modalRoot.classList.contains('on'));
