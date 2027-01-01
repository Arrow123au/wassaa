// The place of a 宝の地図 (js/raid/chart.js) on the ground: loose earth with a few stones round it and a stake with a scrap of cloth; while he digs, a
// hole that grows; and the chest that comes out of it. Dull colours: one has to come near to notice the place without the chart.
import { TAU } from '../core/util.js';
import { calm, hashInt, rr } from './soft.js';

const OUT = '#0e0c09';
const blob = (g, r, sd, k = 1) => {
  g.beginPath();
  for (let i = 0; i < 11; i++) {
    const a = i / 11 * TAU, q = r * (.82 + .3 * ((hashInt(sd, i, 31) >>> 5) % 100) / 100);
    g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q * .72 * k);
  }
  g.closePath();
};

/** d: one of raid.digs; hi: he stands at it; now: how much of it is dug, 0–1 */
export function drawDig(g, d, t, hi, now) {
  const sd = d.tx * 131 + d.ty * 17;
  g.save();
  g.translate(d.x, d.y);
  g.fillStyle = 'rgba(24,18,12,0.5)'; blob(g, 21, sd); g.fill();
  g.fillStyle = '#4b3d2b'; blob(g, 17.5, sd + 5); g.fill();
  g.fillStyle = '#5d4c36'; blob(g, 12, sd + 9); g.fill();
  if (now > 0) {      // the hole, and what has been thrown out of it
    const r = 6 + 9 * now;
    g.fillStyle = '#6b583e'; for (let i = 0; i < 7; i++) { const a = i * .9 + (sd % 7); g.beginPath(); g.ellipse(Math.cos(a) * (r + 5), Math.sin(a) * (r + 3) * .75, 3.4, 2.3, a, 0, TAU); g.fill(); }
    g.fillStyle = OUT; blob(g, r, sd + 3); g.fill();
    g.fillStyle = '#211a12'; g.save(); g.translate(0, 1.6); blob(g, r * .8, sd + 3); g.fill(); g.restore();
  }
  // stones
  for (let i = 0; i < 6; i++) {
    const h = hashInt(sd, i, 77) >>> 3, a = i / 6 * TAU + (h % 40) / 100, x = Math.cos(a) * 18, y = Math.sin(a) * 13, s = 2 + (h % 13) / 10;
    g.fillStyle = OUT; g.beginPath(); g.ellipse(x, y + .6, s + .8, s * .8 + .8, 0, 0, TAU); g.fill();
    g.fillStyle = i % 2 ? '#84837a' : '#6e6f68'; g.beginPath(); g.ellipse(x, y, s, s * .8, 0, 0, TAU); g.fill();
  }
  if (!d.box && !(now > .5)) {      // the stake and its scrap of cloth in the wind
    const w = calm() ? 0 : Math.sin(t * 2.1 + sd) * 1.3;
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(-1, -4, 12, 2.4);
    g.fillStyle = OUT; g.fillRect(-2, -17, 4, 15);
    g.fillStyle = '#8f7850'; g.fillRect(-1.1, -16.2, 2.2, 13.6);
    g.beginPath(); g.moveTo(.8, -16); g.lineTo(11, -14.6 + w); g.lineTo(8.2, -11.6 + w * .6); g.lineTo(10.4, -9 + w); g.lineTo(.8, -9.4); g.closePath();
    g.fillStyle = '#cfc6ab'; g.fill(); g.strokeStyle = OUT; g.lineWidth = .9; g.stroke();
    g.strokeStyle = '#26344a'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(3, -14.3); g.lineTo(6.8, -10.9 + w * .4); g.moveTo(6.8, -14 + w * .4); g.lineTo(3, -11); g.stroke();
  }
  if (hi) {
    const p = .5 + .5 * Math.sin(t * 4.4);
    g.strokeStyle = '#e8e4d8'; g.globalAlpha = .35 + .35 * p; g.lineWidth = 1.5;
    g.beginPath(); g.ellipse(0, 0, 25, 19, 0, 0, TAU); g.stroke();
  }
  g.restore();
}

/** The chest itself, one tile, for drawContainer (sprites.js). st: its lid is up; loot: something is in it */
export function paintChest(g, st, loot) {
  g.fillStyle = 'rgba(0,0,0,0.38)'; g.fillRect(-13.5, -7, 31, 21);
  const body = (y, h, top, side) => {
    g.fillStyle = OUT; g.beginPath(); rr(g, -16, y - 1, 32, h + 2, 2.5); g.fill();
    g.fillStyle = side; g.fillRect(-15, y, 30, h); g.fillStyle = top; g.fillRect(-15, y, 30, h - 5);
  };
  const iron = (y, h) => { g.fillStyle = '#9a8a5c'; for (const x of [-15, -6.2, 3.8, 12.6]) g.fillRect(x, y, 2.4, h); };
  if (!st) {
    body(-11, 22, '#7a5734', '#4d3620');
    g.fillStyle = 'rgba(255,230,180,0.12)'; g.fillRect(-15, -11, 30, 4);
    g.fillStyle = 'rgba(0,0,0,0.26)'; g.fillRect(-15, -4.4, 30, 1);
    iron(-11, 22);
    g.fillStyle = OUT; g.fillRect(-3.6, 1.6, 7.2, 8.4); g.fillStyle = '#d2bd7e'; g.fillRect(-2.8, 2.4, 5.6, 6.8);
    g.fillStyle = OUT; g.beginPath(); g.arc(0, 5, 1.2, 0, TAU); g.fill(); g.fillRect(-.5, 5, 1, 2.8);
  } else {
    body(-15, 11, '#694a2b', '#3b2917'); iron(-15, 11);      // the lid stands behind it
    body(-4, 15, '#5b3f25', '#4d3620'); iron(5.6, 5.4);
    g.fillStyle = '#17110a'; g.fillRect(-13, -2.4, 26, 7.6);
    if (loot) {
      g.fillStyle = '#b89a4e'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(-10 + i * 4, 3.4 - (i % 2) * 2, 3, 2.2, 0, 0, TAU); g.fill(); }
      g.fillStyle = '#e6cf8a'; g.fillRect(-7, .2, 2, 1.4); g.fillRect(4.4, .8, 2, 1.4);
      g.fillStyle = '#7fa8a0'; g.beginPath(); g.moveTo(-1, 3.4); g.lineTo(2, -1); g.lineTo(5, 3.4); g.closePath(); g.fill();
    }
  }
}
