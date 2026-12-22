// The faces of the six traders (hub): a painted portrait where there is one, else a small drawn bust.
import { TRADERS } from '../data/traders.js';

/**
 * Whose portrait lies in assets/<id>.webp (200×200, bust, light from the left). To give a trader a painted face, add the
 * file and his id here: every screen takes it from this list.
 */
const PORTRAITS = new Set(['minato']);

// ------------------------------------------------------------------ drawn busts, 64×64
const el = (tag, attrs) => '<' + tag + ' ' + attrs + '/>';
const shape = (d, fill, more = '') => el('path', 'd="' + d + '" fill="' + fill + '"' + (more ? ' ' + more : ''));
const line = (d, stroke, w, more = '') => el('path', 'd="' + d + '" fill="none" stroke="' + stroke + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (more ? ' ' + more : ''));
/** Window in the wall behind, as in the portrait of ミナト. */
const wall = (tint) => shape('M0 0h64v64H0z', '#121a19') + shape('M0 0h64v64H0z', tint, 'opacity=".16"') + shape('M42 5h19v27H42z', tint, 'opacity=".22"') +
  line('M42 5h19v27H42zM51.5 5v27M42 18.5h19', '#0c1211', 1.6, 'opacity=".8"');
const head = (skin, cx = 32, cy = 27, rx = 10, ry = 12.6) => el('ellipse', 'cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + skin + '"');
/** The side away from the lamp. */
const shadow = (cx = 32, cy = 27, rx = 10, ry = 12.6) => shape('M' + (cx + 1.5) + ' ' + (cy - ry) + 'A' + (rx - 1.5) + ' ' + ry + ' 0 0 1 ' + (cx + 1.5) + ' ' + (cy + ry) + 'C' + (cx + 5) + ' ' + (cy + 5) + ' ' + (cx + 5) + ' ' + (cy - 5) + ' ' + (cx + 1.5) + ' ' + (cy - ry) + 'z', '#0a0f0e', 'opacity=".3"');
const eyes = (y, l = 28, r = 36, w = 1.5) => line('M' + (l - 1.7) + ' ' + y + 'h3.4M' + (r - 1.7) + ' ' + y + 'h3.4', '#1b1614', w);
const nose = (y) => line('M32.4 ' + y + 'l1.1 4.2h-2', '#1b1614', 0.9, 'opacity=".5"');

const BUSTS = {
  // cap, ear protectors, grey moustache
  yoichi: () => shape('M5 64c.5-11.5 9-18 20.5-20h13C50 46 58.5 52.5 59 64z', '#40312a') + shape('M27 36h10v10.5l-5 4-5-4z', '#8f6a53') +
    shape('M25 44l7 7 7-7 3 1.5L35 64h-6l-7-18.5z', '#5b4438') + head('#b48a6d') + shadow() +
    shape('M21.6 27c-.6 3 .2 6 1.2 7l1.6-5zM42.4 27c.6 3-.2 6-1.2 7l-1.6-5z', '#8d8880') + eyes(26.6) + line('M25.8 23.7h4.2M34 23.7h4.2', '#8d8880', 1.6) + nose(27.5) +
    shape('M26 34.2c1.6-2.4 4.3-2.6 6-1.1 1.7-1.5 4.4-1.3 6 1.1-2 .9-4.3.8-6-.2-1.7 1-4 1.1-6 .2z', '#a8a297') +
    shape('M20.8 21.8C20.4 13 25.5 8.8 32 8.8S43.6 13 43.2 21.8c-6-2-16.4-2-22.4 0z', '#6b4432') + shape('M20.5 21.9c7-2.7 18-2.5 25.3 1.7.8.5.4 1.7-.6 1.5-7-1.5-16-1.7-24.3-.4z', '#4a2f24') +
    line('M19 27C17.4 5.5 46.6 5.5 45 27', '#c8a08a', 1.8, 'opacity=".9"') + shape('M15.8 25.6c0-2.2 1.2-3.4 3-3.4h2v12h-2c-1.8 0-3-1.2-3-3.4zM48.2 25.6c0-2.2-1.2-3.4-3-3.4h-2v12h2c1.8 0 3-1.2 3-3.4z', '#b8683f') +
    line('M17.2 25.5v5.5', '#e3a37f', 1),
  // short hair, white coat, stethoscope
  nagi: () => shape('M19 24C18 11.5 25 7.5 32 7.5S46 11.5 45 24l1 15.5c-1 2.5-4 3-6 2H24c-2 1-5 .5-6-2z', '#232a2c') +
    shape('M6 64c.5-10.5 8.5-16.5 19.5-18.8h13C49.5 47.5 57.5 53.5 58 64z', '#a9b7b1') + shape('M27.5 37h9v9.5l-4.5 5-4.5-5z', '#9b7863') + shape('M26 45l6 7 6-7 1.5.6L35.5 64h-7L24.5 45.6z', '#3f7f77') +
    head('#c79f86', 32, 27.5, 9.2, 11.6) + shadow(32, 27.5, 9.2, 11.6) + eyes(27.5, 28.2, 35.8) + nose(28) + line('M29.8 35.2c1.4.8 3 .8 4.4 0', '#7c4c42', 1.2) +
    shape('M22 28c-.8-9.5 3.5-14 10.5-14S43 18.5 42 28c-1.2-4.5-4-7.5-6.5-9.5-3.5 3.5-8.5 6-13.5 9.5z', '#2c3437') + line('M24.5 17.5c2-2.3 4.5-3 7-3', '#5b7f7c', 1.1, 'opacity=".9"') +
    line('M24.8 46.5c-.8 7 1.7 9.5 5.4 9.5s5.8-1.5 5.8-4M39.2 46.5c.6 4-.6 6.5-3.2 6.5', '#1f2a29', 1.8) + el('circle', 'cx="30.2" cy="57.2" r="2.7" fill="#4f9c92" stroke="#1f2a29" stroke-width="1.2"') +
    line('M12 52.5l7-3.5M52 52.5l-7-3.5', '#7f918b', 1, 'opacity=".7"'),
  // bun with needles, tape measure
  kanna: () => el('circle', 'cx="33" cy="9.5" r="5.8" fill="#3a2a2c"') + line('M25.5 4.5l14 8M40.5 4.2L27.5 13', '#d9cfe6', 1.2) + el('circle', 'cx="25.5" cy="4.5" r="1.5" fill="#8a7bb0"') +
    shape('M20.5 30C18 13.5 25 11 32 11s14 2.5 11.5 19z', '#33252a') + shape('M6 64c.5-10.5 9-17 20-19h12c11 2 19.5 8.5 20 19z', '#3b3550') + shape('M26.5 36.5h11V47c-3 2.5-8 2.5-11 0z', '#4d4468') +
    head('#c0967a', 32, 27, 9.6, 12) + shadow(32, 27, 9.6, 12) + eyes(27) + line('M26 23.6l4-.7M34 22.9l4 .7', '#33252a', 1.3) + nose(27.6) + line('M29.5 34.6c1.7 1 3.4.9 5.2-.4', '#7c4c42', 1.3) +
    shape('M22 27c-1-9 4-13 10.5-13S43 18 42 27c-1.5-5-4.5-8-10-8.5C27 19 23.8 22.5 22 27z', '#3a2a2c') +
    line('M25.5 44c-4.5 3-5.5 9-5 20M38.5 44c4.5 3 5.8 8 5.2 15', '#cdb56e', 4) + line('M19 52.5h2.4M18.6 56.5h2.4M18.6 60.5h2.4M43 51.5h2.4M42.8 55.5h2.4', '#4a3f22', 0.9),
  // goggles on the brow, beard, overalls
  toji: () => shape('M3 64c.5-11.5 9.5-18 21.5-20h15c12 2 21 8.5 21.5 20z', '#39422f') + shape('M26 36h12v11h-12z', '#8a6750') + shape('M22 45.5l4.5-1 3 9.5h5l3-9.5 4.5 1V64H22z', '#566346') +
    line('M17 47.5V64M47 47.5V64', '#566346', 4.5) + head('#ae8467', 32, 26.5, 11, 13) + shadow(32, 26.5, 11, 13) + eyes(27.4, 27.6, 36.4) + line('M25.2 24.7h4.6M34.2 24.7h4.6', '#4b4238', 1.8) + nose(28) +
    shape('M20.9 27c-1 13 4.6 18.5 11.1 18.5S44.1 40 43.1 27c-1 4.5-2.6 6-4.6 5.7-2-.3-4.3-.9-6.5-.9s-4.5.6-6.5.9c-2 .3-3.6-1.2-4.6-5.7z', '#6d6050') + line('M29.2 36.6h5.6', '#3b3128', 1.5) +
    line('M26 40c2 2.5 4 3.5 6 3.5', '#8b7c68', 1, 'opacity=".8"') + shape('M21 21.5C20.5 12.5 25.5 9.5 32 9.5s11.5 3 11 12z', '#4b4238') +
    shape('M20.5 15.5h23v5h-23z', '#262b22') + el('circle', 'cx="26.8" cy="17.8" r="5" fill="#8ba36a" stroke="#1d211a" stroke-width="1.6"') + el('circle', 'cx="37.2" cy="17.8" r="5" fill="#7b8f5a" stroke="#1d211a" stroke-width="1.6"') +
    line('M24.3 16.8c.6-1.3 1.6-2 2.8-2.2M34.7 16.8c.6-1.3 1.6-2 2.8-2.2', '#d7e2bf', 1.1),
  // hood, a lock of hair over one eye, a key on a string
  yura: () => shape('M12 64C9 41 13 6.5 32 6.5S55 41 52 64z', '#4b3140') + line('M15.5 44C16 24 20.5 10.5 32 10.5', '#8a5a72', 1.4, 'opacity=".9"') + shape('M18.5 40c-1.5-15 3-27 13.5-27s15 12 13.5 27c-3 6-8 8.5-13.5 8.5S21.5 46 18.5 40z', '#1c1519') +
    shape('M28 36.5h8V46l-4 3-4-3z', '#9b7863') + head('#cda58d', 32, 28.5, 8.8, 11.2) + shadow(32, 28.5, 8.8, 11.2) + eyes(28.6, 28.4, 35.8) + nose(29) + line('M29.8 35.8c1.7.9 3.2.7 4.6-.5', '#7c4c42', 1.2) +
    shape('M22.5 31c-1.5-10 3-16.5 9.5-16.5S42.5 20 41.8 30c-1.5-3-2.3-6.5-5.3-9.5-1 5.5-5 10.5-10.5 14-1.8-.6-3-1.8-3.5-3.5z', '#2b1d24') + line('M27 18.5c1.5-1.8 3.2-2.4 5-2.4', '#7d5468', 1.1) +
    shape('M12 64c1-9 7-14.5 13-17l7 5 7-5c6 2.5 12 8 13 17z', '#5e3c4f') + line('M25.5 48c1 4.5 3 7 6.5 8 3.5-1 5.5-3.5 6.5-8', '#1c1519', 1) +
    line('M32 56v6M32 60.5h2.2', '#d6b36a', 1.7) + el('circle', 'cx="32" cy="55" r="2.3" fill="none" stroke="#d6b36a" stroke-width="1.6"'),
};

/** The face of a trader, as large as the box it is put into. The name stands beside it, so it says nothing to a screen reader. */
export function face(id, cls = '') {
  const T = TRADERS[id] || TRADERS.minato, c = 'face' + (cls ? ' ' + cls : '');
  if (PORTRAITS.has(T.id) || !BUSTS[T.id]) {
    const f = PORTRAITS.has(T.id) ? T.id : 'minato';
    return '<img class="' + c + ' ' + f + '" src="assets/' + f + '.webp" width="72" height="72" alt="" decoding="async" draggable="false">';
  }
  return '<svg class="' + c + ' ' + T.id + '" viewBox="0 0 64 64" aria-hidden="true" focusable="false">' + wall(T.color) + BUSTS[T.id]() + '</svg>';
}
/** 港の仲介人。人物名は各画面の見出しで示す。 */
export const MINATO = face('minato');
