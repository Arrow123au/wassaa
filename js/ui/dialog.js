// In-page dialogs and toasts (core). alert/confirm/prompt are blocked in the artifact sandbox.
import { esc } from '../core/util.js';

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
  el.textContent = msg;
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
export function confirmDialog(msg, ok = 'OK', cancel = 'キャンセル') {
  return new Promise((resolve) => {
    if (!modalRoot) { resolve(false); return; }
    modalRoot.innerHTML = '<div class="dlg" role="dialog" aria-modal="true"><p class="dlg-msg">' + esc(msg) + '</p><div class="dlg-row">' +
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
