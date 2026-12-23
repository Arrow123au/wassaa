// Lv 30 of 聞き耳: which side made a sound. Beside the mark on the sound ring (hud.js) stands a small sign of the faction, in a colour
// and a shape of its own, so that it can be told apart without the colour too. Drawn, not written: no font is needed.
const SHADE = 'rgba(4,7,6,0.9)', R = 6.5;

/** Each sign: name, colour, and its outline around (0, 0) as points in units of R. hole: open in the middle. */
export const SIGNS = {
  stray: { name: 'ストレイ', color: '#f4c752', pts: [[0, -1.1], [1.05, 0.8], [-1.05, 0.8]] },
  warden: { name: 'ウォーデン', color: '#62b8ea', pts: [[-0.85, -0.85], [0.85, -0.85], [0.85, 0.85], [-0.85, 0.85]] },
  rival: { name: 'ライバル', color: '#f39ac7', pts: [[-1, -0.6], [-0.6, -1], [0, -0.4], [0.6, -1], [1, -0.6], [0.4, 0], [1, 0.6], [0.6, 1], [0, 0.4], [-0.6, 1], [-1, 0.6], [-0.4, 0]] },
  boss: { name: 'ボス', color: '#ff8a5c', hole: true, pts: Array.from({ length: 12 }, (_, i) => [Math.sin(i * Math.PI / 6) * 1.1, -Math.cos(i * Math.PI / 6) * 1.1]) },
};
const IDS = Object.keys(SIGNS);
/** Number of a faction for a typed array: 0 = no sign. */
export const signNo = (faction) => IDS.indexOf(faction) + 1;

/** The same sign as a picture in a text ({mark:stray}, padglyph.js). */
export function signSVG(id) {
  const s = SIGNS[id], f = (n) => Math.round((12 + n * 7.4) * 100) / 100;
  return '<svg class="pg pg-mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="' + s.color + '" fill-rule="evenodd" d="' +
    s.pts.map(([a, b], i) => (i ? 'L' : 'M') + f(a) + ' ' + f(b)).join('') + 'z' + (s.hole ? 'M12 8.7a3.3 3.3 0 1 0 0 6.6 3.3 3.3 0 1 0 0-6.6z' : '') + '"/></svg>';
}

/** Draws sign number no at (x, y). */
export function drawSign(ctx, no, x, y, alpha) {
  const s = SIGNS[IDS[no - 1]];
  if (!s) return;
  ctx.beginPath();
  s.pts.forEach(([a, b], i) => (i ? ctx.lineTo(x + a * R, y + b * R) : ctx.moveTo(x + a * R, y + b * R)));
  ctx.closePath();
  ctx.globalAlpha = alpha * 0.9; ctx.strokeStyle = SHADE; ctx.lineWidth = 4; ctx.stroke();
  ctx.globalAlpha = alpha; ctx.fillStyle = s.color; ctx.fill();
  if (s.hole) { ctx.fillStyle = SHADE; ctx.beginPath(); ctx.arc(x, y, R * 0.45, 0, Math.PI * 2); ctx.fill(); }
}
