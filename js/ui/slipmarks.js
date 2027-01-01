// What the raid screen shows of the 霧札 (its two sides, in the intro and beside the map) and of the 宝の地図 (crosses of ink on the map).
import { cardOf, sides as both } from '../data/fogcards.js';
import { nm, ph, tx } from './dialog.js';

const num = (s) => tx(s.replace(/ (?=[−+×\d])/g, '\u00a0'));      // a number stays with its word
const sides = (c) => '<span class="sl-up">' + num(c.up) + '</span><span class="sl-dn">' + num(c.down) + '</span>';
/** What a card (its definition) does, for good and for bad */
export const sidesHTML = (d) => { const { c, lv } = cardOf(d); return sides(both(c, lv)); };
/** Under the weather in the intro: what was laid, for good and for bad. '' without a card */
export const cardBrief = (c) => (c ? '<div class="hi-card"><b>' + nm('霧札「' + c.name + '」') + '</b>' + sides(c) + '</div>' : '');
/** The same beside the map */
export const cardRows = (c) => (c ? '<h4 class="hm-h sl">霧札・' + nm(c.name) + '</h4><p class="hm-p sl">' + sides(c) + '</p>' : '');

const KAN = ['甲', '乙', '丙', '丁'];
/** The places that have not been dug yet: a row each with how far it is. metres: (px) → markup */
export function digRows(raid, metres) {
  const l = raid.digs.filter((d) => !d.box), p = raid.player;
  if (!l.length) return '';
  return '<h4 class="hm-h ink">宝の地図</h4>' + l.map((d) => '<div class="hm-row ink"><i>' + (raid.digs.length > 1 ? KAN[raid.digs.indexOf(d)] : '×') + '</i><span class="ml-n">' + nm(d.name) + '</span><span class="ml-l">' +
    (d.share > 0 ? '掘りかけ' : '') + '</span>' + metres(Math.hypot(d.x - p.x, d.y - p.y)) + '</div>').join('') + '<p class="hm-p">' + ph('×の場所に立って|掘る。|音は遠くまで|届く') + '</p>';
}
/** Where their crosses stand on the chart, not cut off at its edge. k: world px → chart px */
export const crossSpots = (raid, k, w, h) => raid.digs.filter((d) => !d.box).map((d) => ({
  x: Math.max(11, Math.min(w - 11, d.x * k)), y: Math.max(11, Math.min(h - 11, d.y * k)), n: raid.digs.length > 1 ? KAN[raid.digs.indexOf(d)] : '',
}));
/** A scrap of the chart with the cross on it: ink, for red is danger and the cross of a medic is teal */
export function inkCross(c, { x, y, n }) {
  c.save(); c.translate(x, y);
  c.beginPath(); c.moveTo(-10, -8); c.lineTo(-3, -9.6); c.lineTo(5, -8.6); c.lineTo(10, -9); c.lineTo(9, 1); c.lineTo(10, 8.4); c.lineTo(2, 9.6); c.lineTo(-9, 8.8); c.lineTo(-8.8, 1); c.closePath();
  c.fillStyle = '#e6dcc0'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(5,8,7,0.9)'; c.stroke();
  c.strokeStyle = '#22314d'; c.lineWidth = 3; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-4.6, -4.4); c.quadraticCurveTo(-.4, -.8, 4.8, 4.8); c.moveTo(4.6, -4.8); c.quadraticCurveTo(.6, .6, -4.4, 4.6); c.stroke();
  if (n) {
    c.font = 'bold 11px "Zen Kaku Gothic New", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineWidth = 3; c.strokeStyle = '#0a1412'; c.strokeText(n, 14, -7); c.fillStyle = '#e6dcc0'; c.fillText(n, 14, -7);
  }
  c.restore();
}
