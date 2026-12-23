// How large the parts of the page are drawn. The layouts are made for windows 320 to 1,280 px wide. In a larger window everything that is DOM
// (title, hub, HUD, bags, panels) is laid out in a page of UI.w × UI.h px and drawn UI.z times as large; the world (#game) is not touched.
// On a phone, and in a window that is not larger than the layouts, z is 1 and nothing is set at all.
//   fit(w, h, touch, own)   the scale for a window of w × h; own = the player's setting (settings.uiScale)
//   UI.z, UI.w, UI.h        what holds now
//   lay(v)                  px of the window (clientX, getBoundingClientRect) → px of the page the parts are laid out in
import { clamp } from './util.js';

export const UI = { z: 1, w: 0, h: 0 };
export const lay = (v) => v / UI.z;

export const OWN_MIN = 0.85, OWN_MAX = 1.3;
const soft = (raw) => 1 + 0.75 * Math.max(0, raw - 1);   // a window twice as large does not need letters twice as large

/** touch = a finger is the main pointer. A touch window with a short side below 700 px is a phone (or a narrow part of a shared iPad screen). */
export function fit(w, h, touch, own = 1) {
  if (!(w > 0 && h > 0) || (touch && Math.min(w, h) < 700)) return 1;
  const z = touch ? Math.min(1.25, soft(w > h ? Math.min(w / 1100, h / 760) : Math.min(w / 700, h / 1000))) : Math.min(2, soft(Math.min(w / 1280, h / 720)));
  return Math.round(z * clamp(Number(own) || 1, OWN_MIN, OWN_MAX) * 20) / 20;
}
