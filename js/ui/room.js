// How much room a screen has. The media queries of css see the window; the page of a large window is drawn bigger (core/scale.js),
// so what a layout for a large window goes by is the size of its box in px of the page. It gets one or more classes:
//   rm-lg  as wide as a tablet lying down, or wider      rm-xl  a window on a computer      rm-xx  a very wide one
//   rm-up  a tablet upright: neither a large phone nor a narrow desktop
// A phone gets none of them, whichever way it is held.

/** The classes for a box of w × h px. */
export function roomOf(w, h) {
  const out = [];
  if (w >= 1000 && h >= 540) { out.push('rm-lg'); if (w >= 1150) out.push('rm-xl'); if (w >= 1480) out.push('rm-xx'); }
  else if (w >= 600 && h >= 700 && h > w * 0.95) out.push('rm-up');
  return out;
}
const ALL = ['rm-lg', 'rm-xl', 'rm-xx', 'rm-up'];

/** Keep the classes of an element in step with its size; fn() runs when they change later on. Returns a function that looks at once. */
export function watchRoom(el, fn) {
  let was = '';
  const look = () => {
    if (!el.clientWidth) return false;                    // not on the screen
    const now = roomOf(el.clientWidth, el.clientHeight), key = now.join(' ');
    if (key === was) return false;
    was = key;
    for (const c of ALL) el.classList.toggle(c, now.includes(c));
    return true;
  };
  // in the next frame: a change of the layout inside the observer would make the browser report a loop
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => requestAnimationFrame(() => { if (look() && fn) fn(); })).observe(el);
  return look;
}
