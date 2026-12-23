// The inventory with a keyboard or a screen reader. Tab goes from grid to grid (each is one stop) and to the buttons; the arrow keys go
// from item to item, wherever the next one lies; Enter opens the card, Shift + Enter moves the item as a double tap does (invui.js).
// While a card or a pane is open, Tab and the arrows up and down stay inside it, and closing it gives the focus back.
import { rectOf } from '../core/scale.js';

const inView = (e) => e.checkVisibility ? e.checkVisibility() : !!e.offsetParent;

/**
 * Focus the first thing to press in a card or pane, or the button that does `act`: what is drawn anew keeps the focus where it was. When that
 * button is gone, it goes to the one that took its place, else to the ×: the next press must not do something else.
 */
const TWIN = { 'c-load': 'c-unload', 'c-unload': 'c-load' };
export function focusIn(box, act = '') {
  const all = stops(box), by = (a) => all.find((e) => e.dataset.a === a), shut = all.find((e) => /close$/.test(e.dataset.a || ''));
  const b = (act && (by(act) || by(TWIN[act]) || shut)) || all.find((e) => e !== shut) || all[0];
  if (b) b.focus({ preventScroll: true });
}
const stops = (box) => [...box.querySelectorAll('button, input, [tabindex="0"]')].filter((e) => !e.disabled && inView(e));
export function trapTab(box, back) {
  const all = stops(box);
  if (!all.length) return;
  const i = all.indexOf(document.activeElement);
  all[i < 0 ? (back ? all.length - 1 : 0) : (i + (back ? all.length - 1 : 1)) % all.length].focus();
}
/** Give the focus back to where it came from; when that is gone, to nothing (so that no key goes to a removed element). */
export function leaveTo(el, root) { if (el && el.isConnected && el.focus && root && root.contains(el)) el.focus({ preventScroll: true }); }

/** The next item in the direction of an arrow key: near counts, but straight ahead counts more. Returns whether the focus moved. */
export function moveFocus(root, key) {
  const all = [...root.querySelectorAll('.ii, .lr')].filter((e) => e._it && inView(e)), at = document.activeElement;
  if (!all.length) return false;
  const go = (e) => { e.focus({ preventScroll: true }); e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); return true; };
  const box = at && root.contains(at) && at !== root ? at : null;
  if (!box) return go(all.find((e) => e.closest('.il-scroll')) || all[0]);
  if (box.matches('.ig, .inv-slots')) { const f = all.find((e) => box.contains(e)); if (f) return go(f); }
  const a = rectOf(box), hor = key === 'ArrowLeft' || key === 'ArrowRight', sign = key === 'ArrowLeft' || key === 'ArrowUp' ? -1 : 1;
  let best = null, low = Infinity;
  for (const e of all) {
    if (e === box) continue;
    const b = rectOf(e);
    const gap = hor ? (sign > 0 ? b.left - a.right : a.left - b.right) : (sign > 0 ? b.top - a.bottom : a.top - b.bottom);
    if (gap < -4) continue;
    const off = hor ? Math.max(0, b.top - a.bottom, a.top - b.bottom) + Math.abs(b.top - a.top) * 0.2 : Math.max(0, b.left - a.right, a.left - b.right) + Math.abs(b.left - a.left) * 0.2;
    const d = Math.max(0, gap) + off * 3;
    if (d < low) { low = d; best = e; }
  }
  return best ? go(best) : false;
}
