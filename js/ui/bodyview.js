// The figure with its seven parts, as an SVG string: raid HUD, body panel of the inventory, clinic of the hub.
//   bodyFigure(partsOfBody(actor.body), { cls })   in a raid
//   bodyFigure(partsOfReport(bodyReport(p)))       between raids (game/care.js)
// Every part is one <path data-part="chest" class="bp ok|worn|bad|gone [bleed] [heavy] [frac]">; css/hud.css colours it.
import { BODY, PARTS } from '../raid/body.js';

const SHAPES = {
  head: 'M24 2.5c4 0 6.6 2.9 6.6 7 0 3.8-2.4 7.6-6.6 7.6s-6.6-3.8-6.6-7.6c0-4.1 2.6-7 6.6-7z',
  chest: 'M15.4 19.4h17.2c1.9 0 3 1.2 3 3v15.2H12.4V22.4c0-1.8 1.1-3 3-3z',
  belly: 'M12.9 39.2h22.2l-1 12.2H13.9z',
  armL: 'M10.8 21.2v16.4L9.2 52.4c-.2 1.6-1.3 2.6-2.7 2.5-1.5-.1-2.5-1.3-2.4-2.9L6 34.6c.2-6 .9-11.6 4.8-13.4z',
  armR: 'M37.2 21.2v16.4l1.6 14.8c.2 1.6 1.3 2.6 2.7 2.5 1.5-.1 2.5-1.3 2.4-2.9L42 34.6c-.2-6-.9-11.6-4.8-13.4z',
  legL: 'M13.8 53h9.4l-.7 20.6-.8 18.2c-.1 1.7-1.1 2.7-2.7 2.7h-1.6c-1.6 0-2.5-1-2.6-2.7l-.7-18.4z',
  legR: 'M34.2 53h-9.4l.7 20.6.8 18.2c.1 1.7 1.1 2.7 2.7 2.7h1.6c1.6 0 2.5-1 2.6-2.7l.7-18.4z',
};

/** { part: { share 0..1, gone, frac, light, heavy } } of a body in a raid (js/raid/body.js). */
export function partsOfBody(b) {
  const out = {};
  for (const k of PARTS) out[k] = { share: b.max[k] > 0 ? b.hp[k] / b.max[k] : 0, gone: b.hp[k] <= 0, frac: !!b.frac[k], light: !!b.light[k], heavy: !!b.heavy[k] };
  return out;
}
/** The same from bodyReport(p) between raids. */
export function partsOfReport(r) {
  const out = {};
  for (const q of r.parts) out[q.id] = { share: q.share, gone: q.gone, frac: q.frac, light: false, heavy: false };
  return out;
}
export const partClass = (q) => 'bp ' + (q.gone ? 'gone' : q.share < 0.4 ? 'bad' : q.share < 0.85 ? 'worn' : 'ok') + (q.heavy ? ' heavy' : q.light ? ' bleed' : '') + (q.frac ? ' frac' : '');
const words = (q) => (q.gone ? '動かない' : Math.round(q.share * 100) + '%') + (q.heavy ? '・大出血' : q.light ? '・出血' : '') + (q.frac ? '・骨折' : '');
/** One sentence for a screen reader: 「頭 100%、胸 40%・出血 …」 */
export const bodyWords = (parts) => PARTS.map((k) => BODY[k].name + ' ' + words(parts[k])).join('、');

export function bodyFigure(parts, { cls = '' } = {}) {
  return '<svg class="bodyfig ' + cls + '" viewBox="0 0 48 97" role="img" aria-label="' + bodyWords(parts) + '">' +
    PARTS.map((k) => '<path data-part="' + k + '" class="' + partClass(parts[k]) + '" d="' + SHAPES[k] + '"/>').join('') + '</svg>';
}
