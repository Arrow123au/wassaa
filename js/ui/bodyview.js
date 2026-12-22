// The figure with its seven parts, as an SVG string: raid HUD, body panel of the inventory, clinic of the hub.
//   bodyFigure(partsOfBody(actor.body), { cls, gear })   in a raid
//   bodyFigure(partsOfReport(bodyReport(p)))             between raids (game/care.js)
//   liveFigure(host)                                     one that stays in the page and follows a body (raid HUD)
// Every part is one <path data-part="chest" class="bp ok|worn|bad|gone [bleed] [heavy] [frac]">; css/hud.css colours it. Behind it
// in the same group lie its marks, shown by the class of the part: a drop where it bleeds (.bm-d), a crack where a bone is broken
// (.bm-f), a cross where it no longer works (.bm-x). gear { armor, helmet }: what is left of the protection, 0..1.
import { BODY, PARTS } from '../raid/body.js';

const SHAPES = {
  head: 'M24 1.8c4.4 0 7.2 3.2 7.2 7.7 0 4.2-2.7 8.3-7.2 8.3s-7.2-4.1-7.2-8.3c0-4.5 2.8-7.7 7.2-7.7z',
  chest: 'M14.7 19.8h18.6c2.3 0 3.6 1.4 3.6 3.6v14.7H11.1V23.4c0-2.2 1.3-3.6 3.6-3.6z',
  belly: 'M11.4 40h25.2l-1.2 11.6H12.6z',
  armL: 'M9.1 21.4v16.8L7.6 52.7c-.2 1.8-1.5 2.9-3.2 2.8-1.6-.1-2.8-1.5-2.7-3.4L3.5 34.4c.2-6.2 1.2-11.3 5.6-13z',
  armR: 'M38.9 21.4v16.8l1.5 14.5c.2 1.8 1.5 2.9 3.2 2.8 1.6-.1 2.8-1.5 2.7-3.4l-1.8-17.7c-.2-6.2-1.2-11.3-5.6-13z',
  legL: 'M12.5 53.5h10.6l-.8 20.6-.9 18.3c-.1 1.9-1.2 3-3 3h-1.9c-1.8 0-2.8-1.1-2.9-3l-.8-18.5z',
  legR: 'M35.5 53.5H24.9l.8 20.6.9 18.3c.1 1.9 1.2 3 3 3h1.9c1.8 0 2.8-1.1 2.9-3l.8-18.5z',
};
/** Where the marks of a part sit: [x, y] of the drop, [x, y] of crack and cross. */
const SPOTS = {
  head: [24, 9.4, 24, 9.8], chest: [24, 29, 24, 29], belly: [24, 45.6, 24, 45.8],
  armL: [5.6, 31.5, 5, 46.5], armR: [42.4, 31.5, 43, 46.5], legL: [17.8, 65, 17.5, 82], legR: [30.2, 65, 30.5, 82],
};
const at = (x, y, rel) => 'M' + x + ' ' + y + rel;
const DROP = 'm0-8.2c2.9 4 5.2 6.6 5.2 9.7a5.2 5.2 0 0 1-10.4 0c0-3.1 2.3-5.7 5.2-9.7z';
const CRACK = 'm-7.4-.2 3.9-4 3.3 4 3-4.4 4.6 4.6v3.7l-4.4-3.7-3 4.4-3.5-4.2-3.9 3.6z';
const CROSS = 'm-5.4-3.4 2-2 3.4 3.4 3.4-3.4 2 2-3.4 3.4 3.4 3.4-2 2-3.4-3.4-3.4 3.4-2-2 3.4-3.4z';
const HELMET = 'M14.4 11.6C13.6 3.6 17.8-1 24-1s10.4 4.6 9.6 12.6';
const PLATE = 'M17.2 23.2h13.6v8.4c0 2.5-2.4 4-6.8 4s-6.8-1.5-6.8-4z';

/** Limits of the colours: below WORN a part shows that it is hurt, below BAD that it is in a bad way. */
const WORN = 0.85, BAD = 0.4;
const GEAR_WORN = 0.6, GEAR_BAD = 0.25;

/** { part: { share 0..1, gone, frac, light, heavy } } of a body in a raid (js/raid/body.js). */
export function partsOfBody(b) {
  const out = {};
  for (const k of PARTS) out[k] = { share: b.max[k] > 0 ? b.hp[k] / b.max[k] : 0, gone: b.hp[k] <= 0.01, frac: !!b.frac[k], light: !!b.light[k], heavy: !!b.heavy[k] };
  return out;
}
/** The same from bodyReport(p) between raids. */
export function partsOfReport(r) {
  const out = {};
  for (const q of r.parts) out[q.id] = { share: q.share, gone: q.gone, frac: q.frac, light: false, heavy: false };
  return out;
}
export const partClass = (q) => 'bp ' + (q.gone ? 'gone' : q.share < BAD ? 'bad' : q.share < WORN ? 'worn' : 'ok') + (q.heavy ? ' heavy' : q.light ? ' bleed' : '') + (q.frac ? ' frac' : '');
const words = (q) => (q.gone ? '動かない' : Math.round(q.share * 100) + '%') + (q.heavy ? '・大出血' : q.light ? '・出血' : '') + (q.frac ? '・骨折' : '');
/** One sentence for a screen reader: 「頭 100%、胸 40%・出血 …」 */
export const bodyWords = (parts) => PARTS.map((k) => BODY[k].name + ' ' + words(parts[k])).join('、');

/** Class of the outline of helmet or vest: '' = none worn. */
const gearClass = (v) => (v == null || v < 0 ? 'bg' : v <= 0 ? 'bg gone' : v < GEAR_BAD ? 'bg bad' : v < GEAR_WORN ? 'bg worn' : 'bg ok');
const mark = (cls, x, y, d) => '<path class="bm ' + cls + '" d="' + at(x, y, d) + '"/>';

export function bodyFigure(parts, { cls = '', gear = null } = {}) {
  const g = gear || {};
  return '<svg class="bodyfig ' + cls + '" viewBox="0 0 48 97" role="img" aria-label="' + bodyWords(parts) + '">' +
    (gear ? '<path class="' + gearClass(g.helmet) + '" data-gear="helmet" d="' + HELMET + '"/>' : '') +
    PARTS.map((k) => {
      const [dx, dy, x, y] = SPOTS[k];
      return '<g><path data-part="' + k + '" class="' + partClass(parts[k]) + '" d="' + SHAPES[k] + '"/>' +
        (k === 'chest' && gear ? '<path class="' + gearClass(g.armor) + '" data-gear="armor" d="' + PLATE + '"/>' : '') +
        (BODY[k].limb ? mark('bm-f', x, y, CRACK) : '') + mark('bm-x', x, y, CROSS) + mark('bm-d', dx, dy, DROP) + '</g>';
    }).join('') + '</svg>';
}

const LOOK = ['ok', 'worn', 'bad', 'gone'], FLASH = ['', ' hit1', ' hit2'];

/**
 * A figure that stays in the page and follows a body. update() may run every frame: it reads numbers, writes only what changed and
 * allocates nothing as long as nothing does. hit(part) lets a part light up for a moment.
 */
export function liveFigure(host, { cls = '' } = {}) {
  const well = {};
  for (const k of PARTS) well[k] = { share: 1 };
  host.innerHTML = bodyFigure(well, { cls, gear: {} });
  const svg = host.firstElementChild, el = PARTS.map((k) => svg.querySelector('[data-part="' + k + '"]'));
  const gearEl = [svg.querySelector('[data-gear="armor"]'), svg.querySelector('[data-gear="helmet"]')];
  const was = new Int16Array(PARTS.length).fill(-1), flash = new Uint8Array(PARTS.length), gearWas = [null, null];
  const setGear = (i, v) => { const c = gearClass(v); if (c !== gearWas[i]) { gearWas[i] = c; gearEl[i].setAttribute('class', c); } };
  return {
    el: svg,
    /** b: actor.body · armor, helmet: what is left of them (0..1), below 0 = none worn */
    update(b, armor, helmet) {
      let changed = false;
      for (let i = 0; i < PARTS.length; i++) {
        const k = PARTS[i], v = b.max[k] > 0 ? b.hp[k] / b.max[k] : 0;
        const look = b.hp[k] <= 0.01 ? 3 : v < BAD ? 2 : v < WORN ? 1 : 0, blood = b.heavy[k] ? 2 : b.light[k] ? 1 : 0, frac = b.frac[k] ? 1 : 0;
        const code = look | (blood << 2) | (frac << 4) | (flash[i] << 5);
        if (code === was[i]) continue;
        was[i] = code; changed = true;
        el[i].setAttribute('class', 'bp ' + LOOK[look] + (blood === 2 ? ' heavy' : blood ? ' bleed' : '') + (frac ? ' frac' : '') + FLASH[flash[i]]);
      }
      setGear(0, armor); setGear(1, helmet);
      if (changed) svg.setAttribute('aria-label', bodyWords(partsOfBody(b)));
      return changed;
    },
    /** The part was hit: two names of one animation take turns, so that every hit starts it anew. */
    hit(part) { const i = PARTS.indexOf(part); if (i >= 0) flash[i] = flash[i] === 1 ? 2 : 1; },
    reset() { was.fill(-1); flash.fill(0); },
  };
}
