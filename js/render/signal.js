// Ground hardware is painted under the existing fog/visibility pass, never on top of actors.
import { SIGNAL } from '../config.js';
import { TAU } from '../core/util.js';
import { inSignalRange, listening } from '../raid/signal.js';

const amber = '#ffce76', dark = '#101918', steel = '#667c75';

function circle(g, r, color, width, fraction = 1) {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.beginPath();
  g.arc(0, 0, r, -TAU / 4, TAU * (fraction - 0.25));
  g.stroke();
}

function radio(g, on, t) {
  g.fillStyle = '#0b100fa8';
  g.fillRect(-11, -6, 28, 20);
  g.fillStyle = dark;
  g.fillRect(-13, -10, 26, 21);
  g.fillStyle = steel;
  g.fillRect(-12, -10, 24, 17);
  g.fillStyle = '#3d5148';
  g.fillRect(-11, -8, 22, 15);
  g.fillStyle = dark;
  for (let y = -6; y <= 4; y += 2.5) g.fillRect(-10, y, 9, 1.8);
  g.fillRect(1, -6, 9, 5);
  g.fillRect(2, 1, 3, 4);
  g.fillRect(7, 1, 3, 4);
  g.fillRect(-9, -24, 2, 15);
  g.fillStyle = '#b7c1ad';
  g.fillRect(-9, -24, 0.8, 12);
  g.fillStyle = on ? amber : steel;
  g.fillRect(2, -5, 7, 3);
  g.fillStyle = on && t % 1 < 0.6 ? '#ff573b' : '#813d2c';
  g.fillRect(-10, -25, 4, 4);
  if (on) {
    g.lineWidth = 1.6;
    g.strokeStyle = amber;
    for (const sign of [-1, 1]) {
      const a = sign === 1 ? 0 : Math.PI;
      for (const r of [6, 10]) {
        g.globalAlpha = 0.7 + Math.sin(5 * t - r / 2) * 0.3;
        g.beginPath();
        g.arc(-8, -23, r, a - 0.8, a + 0.8);
        g.stroke();
      }
    }
    g.globalAlpha = 1;
  }
}

function box(g, open) {
  g.fillStyle = '#0b100fa8';
  g.fillRect(-12, -6, 31, 22);
  g.fillStyle = dark;
  g.fillRect(-15, -10, 30, 23);
  g.fillStyle = '#764435';
  g.fillRect(-14, -9, 28, 20);
  g.fillStyle = open ? '#34413c' : '#bf5b3e';
  g.fillRect(-14, -9, 28, 17);
  g.fillStyle = open ? steel : '#f39764';
  g.fillRect(-14, -9, 28, 2);
  for (const x of [-10, 7]) {
    g.fillStyle = dark; g.fillRect(x, -9, 3, 21);
    g.fillStyle = '#c2ab7f'; g.fillRect(x, 6, 3, 4);
  }
  if (open) {
    g.fillStyle = '#222a27'; g.fillRect(-12, -6, 24, 12);
    g.fillStyle = steel; g.fillRect(-14, -15, 28, 5);
  } else {
    g.fillStyle = '#fff1c7';
    for (let i = -2; i <= 2; i++) {
      const h = [5, 3, 1][Math.abs(i)];
      g.fillRect(2.4 * i - 0.7, -h, 1.5, h * 2);
    }
  }
}

export function drawSignal(g, raid, t, hi, inView, inPoly) {
  const s = raid.signal;
  if (!s) return;
  const active = s.phase === 'receiving';
  const located = s.phase === 'located' || s.phase === 'secured';
  const r = s.radio, c = s.cache;
  if (inView(r.x, r.y, SIGNAL.radius)) {
    g.save();
    g.translate(r.x, r.y);
    if (active) {
      const inside = inSignalRange(raid) || listening(raid);
      const color = inside ? amber : '#ff8168';
      g.beginPath();
      g.arc(0, 0, SIGNAL.radius, 0, TAU);
      g.fillStyle = inside ? '#eabe5e16' : '#ff624416'; g.fill();
      g.setLineDash([8, 6]);
      circle(g, SIGNAL.radius, color, 1.5);
      g.setLineDash([]);
      const wave = s.elapsed % SIGNAL.pulse;
      if (inside && wave < 1) {
        g.globalAlpha = 1 - wave;
        circle(g, 22 + wave * (SIGNAL.radius - 22), color, 1.5);
        g.globalAlpha = 1;
      }
      circle(g, 21, '#121e1aaf', 4);
      circle(g, 21, color, 3, s.elapsed / s.need);
    }
    if (inPoly(r.x, r.y)) {
      if (s.phase === 'idle') circle(g, 19 + Math.sin(t * 3), hi === r ? '#fff' : amber, hi === r ? 2.5 : 1.4);
      radio(g, !located, t);
    }
    g.restore();
  }
  if (located && inView(c.x, c.y, 36) && inPoly(c.x, c.y)) {
    g.save();
    g.translate(c.x, c.y);
    if (hi === c || !c.opened) circle(g, 22 + Math.sin(t * 3), hi === c ? '#fff' : amber, hi === c ? 2.5 : 1.6);
    box(g, c.opened);
    g.restore();
  }
}
