// The focus in the inventory, for the keyboard and for a screen reader. Tab goes from grid to grid (each is one stop) and to the buttons.
// While a card or a pane is open it stays inside, and closing it gives the focus back. All the other keys are those of the ring that the
// controller has too (padnav.js, padplaces.js).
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
