// How large the parts of the page are drawn. The layouts are made for windows 320 to 1,280 px wide. In a larger window everything that is DOM
// (title, hub, HUD, bags, panels) is laid out in a page of UI.w × UI.h px and drawn UI.z times as large; the world (#game) is not touched.
// On a phone, and in a window that is not larger than the layouts, z is 1 and nothing is set at all.
//   fit(w, h, touch, own)   the scale for a window of w × h; own = the player's setting (settings.uiScale)
//   watchScale(own)         once at boot: takes the scale in force, and again whenever the window or the main pointer changes; own() = the setting
//   applyScale()            … and now (the setting has changed). A change is told with the event 'ui_scale'
//   UI.z, UI.w, UI.h        what holds now
//   lay(v)                  px of the window (clientX, getBoundingClientRect) → px of the page the parts are laid out in
//   rectOf(el)              its getBoundingClientRect() in px of the page
//   onScreen(v)             px of the page → px of the window
//   sideOf(w, h)            px left and right of an ultrawide window that hold nothing but fog: every screen and the view keep to the
//                           middle, 16:9 at most. For the screens the sides are part of --safe-l and --safe-r, as a notch is
// ResizeObserver, clientWidth, offsetWidth, scrollTop and CSS lengths are px of the page already. In CSS: --z, --vw and --vh (1/100 of the
// page), and --safe-t … --safe-l in px of the page (css/game.css).
import { clamp } from './util.js';
import { emit } from './events.js';

export const UI = { z: 1, w: 0, h: 0 };
export const lay = (v) => v / UI.z;
export const onScreen = (v) => v * UI.z;

export const OWN_MIN = 0.85, OWN_MAX = 1.3;
const PHONE = 700, BARS = 560;                           // a touch window with a shorter side is a phone, or a narrow part of a shared iPad screen; a tablet lying in a browser with its bars has at least this height
const LEAST = [[1060, 600], [980, 600], [680, 940]];     // the smallest page the own setting may lead to: with a mouse; a tablet lying, upright
const soft = (raw) => 1 + 0.75 * Math.max(0, raw - 1);   // a window twice as large does not need letters twice as large
export const isPhone = (w, h, touch) => !!touch && Math.min(w, h) < PHONE && !(w >= 1000 && h >= BARS);

/** touch = a finger is the main pointer. */
export function fit(w, h, touch, own = 1) {
  if (!(w > 0 && h > 0) || isPhone(w, h, touch)) return 1;
  const z = touch ? Math.min(1.25, soft(w > h ? Math.min(w / 1100, h / 760) : Math.min(w / 700, h / 1000))) : Math.min(2, soft(Math.min(w / 1280, h / 720)));
  const [lw, lh] = LEAST[!touch ? 0 : w > h ? 1 : 2], most = Math.max(z, Math.min(w / lw, h / lh));
  return Math.min(Math.round(z * clamp(Number(own) || 1, OWN_MIN, OWN_MAX) * 20), Math.floor(most * 20 + 0.501)) / 20;
}

export function rectOf(el) {
  const r = el.getBoundingClientRect();
  return UI.z === 1 ? r : new window.DOMRect(r.left / UI.z, r.top / UI.z, r.width / UI.z, r.height / UI.z);
}

const WIDE = 2.3;                                        // wider than a phone lying on its side, or a low browser window on a 16:9 screen: ultrawide
export const sideOf = (w, h) => (h >= 600 && w > h * WIDE ? (w - h * 16 / 9) / 2 : 0);

let own = () => 1, side = 0, finger = null;
/** Is a finger the main pointer (an iPad with a trackpad has a mouse)? */
export function coarse() { try { return finger ? finger.matches : matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } }

export function applyScale() {
  const w = window.innerWidth, h = window.innerHeight, z = fit(w, h, coarse(), own()), was = UI.z;
  UI.z = z; UI.w = w / z; UI.h = h / z;
  const root = document.documentElement, s = Math.round(sideOf(w, h) / z);
  if (s !== side) {
    side = s; root.classList.toggle('sides', s > 0);
    if (s) root.style.setProperty('--side', s + 'px'); else root.style.removeProperty('--side');
  }
  if (z === was) return;
  root.classList.toggle('scaled', z !== 1);
  if (z === 1) root.style.removeProperty('--z'); else root.style.setProperty('--z', String(z));
  emit('ui_scale', { z });
}

export function watchScale(get) {
  own = get;
  try { finger = matchMedia('(pointer: coarse)'); finger.addEventListener('change', applyScale); } catch (e) { finger = null; }
  // before every other listener for these: who measures after a resize finds the new scale
  window.addEventListener('resize', applyScale, true);
  window.addEventListener('orientationchange', applyScale, true);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', applyScale, true);
  applyScale();
}
