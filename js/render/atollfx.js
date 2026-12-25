// The markings belong to the machinery under the floor, independent of enemy visibility.
// Paint the simulation's actual footprint, including the safe annulus at the intake.
import { TAU } from '../core/util.js';

const ARC = -Math.PI / 2;

function footprint(g, m) {
  g.beginPath();
  if (m.r) {
    g.arc(0, 0, m.r, 0, TAU);
    if (m.inner) { g.moveTo(m.inner, 0); g.arc(0, 0, m.inner, 0, TAU, true); }
  } else g.rect(-m.w, -m.h, 2 * m.w, 2 * m.h);
}

function plate(g, q, t, impact) {
  const progress = Math.min(1, Math.max(0, (t - q.start) / (q.at - q.start)));
  const fade = impact ? 1 - (t - q.at) / .36 : 1;
  g.save(); g.translate(q.x, q.y);
  for (const m of q.marks) {
    g.save();
    footprint(g, m);
    g.globalAlpha = fade * (impact ? .64 : .12 + .12 * progress);
    g.fillStyle = impact ? '#ffe4bd' : '#ff4b36'; g.fill();
    g.globalAlpha = .92 * fade;
    g.strokeStyle = '#381318'; g.lineWidth = 5; g.stroke();
    g.strokeStyle = q.rage ? '#ff8b53' : '#ffc474'; g.lineWidth = 2; g.stroke();
    g.clip();
    const w = m.r || m.w, h = m.r || m.h;
    g.globalAlpha = fade * (.23 + .17 * progress);
    g.beginPath();
    for (let x = -w - h; x < w + h; x += 22) { g.moveTo(x - h, h); g.lineTo(x + h, -h); }
    g.strokeStyle = '#ff7555'; g.lineWidth = 4; g.stroke();
    g.restore();
  }
  if (!impact) {
    // A filling ring with a single tick, visible against water, metal and fire alike.
    g.globalAlpha = .94; g.lineWidth = 6; g.strokeStyle = '#321518';
    g.beginPath(); g.arc(0, 0, 29, 0, TAU); g.stroke();
    g.lineWidth = 3; g.strokeStyle = '#ffbc77';
    g.beginPath(); g.arc(0, 0, 29, ARC, ARC + progress * TAU); g.stroke();
    g.fillStyle = '#ffdfac'; g.fillRect(-1, -35, 2, 10);
  }
  g.restore();
}

export function drawWarnings(g, raid, inView) {
  for (const s of raid.stations) {
    if (s.chief.dead) continue;
    const q = s.pulse || s.spent;
    if (q && raid.t - q.at < .36 && inView(q.x, q.y, 272)) plate(g, q, raid.t, !s.pulse);
  }
}

export function drawLamps(g, raid, ex) {
  g.save();
  g.translate(ex.x + ex.w / 2, ex.y + ex.h / 2);
  g.rotate(-Math.PI * .75);
  for (const s of raid.stations) {
    g.fillStyle = '#101918'; g.fillRect(72, -16, 16, 32);
    g.fillStyle = s.chief.dead ? '#73ffe1' : '#f07356';
    if (s.chief.dead) g.fillRect(77, -12, 6, 24);
    else { g.fillRect(76, -3, 8, 6); g.fillRect(76, -9, 8, 2); g.fillRect(76, 7, 8, 2); }
    g.rotate(Math.PI / 2);
  }
  g.restore();
}

/** Only on the same visible frame as the person. Ten equal divisions and a fixed mark where the second phase begins. */
export function chiefMark(g, a, x, y) {
  g.save(); g.translate(Math.round(x), Math.round(y));
  const fraction = Math.min(1, Math.max(0, a.hp / a.maxHp)), second = fraction <= .5;
  const color = second ? '#ff7151' : '#ffc382';
  g.fillStyle = 'rgba(8,17,19,.93)'; g.fillRect(-36, -16, 72, 25);
  g.strokeStyle = color; g.lineWidth = 1; g.strokeRect(-35.5, -15.5, 71, 24);
  g.fillStyle = '#633736'; g.fillRect(-31, 0, 62, 5);
  g.fillStyle = color; g.fillRect(-31, 0, Math.max(1, Math.round(62 * fraction)), 5);
  g.fillStyle = '#231719';
  for (let i = 1; i < 10; i++) g.fillRect(-31 + Math.round(6.2 * i), 0, i === 5 ? 2 : 1, 5);
  g.fillStyle = color; g.font = '700 12px "Zen Kaku Gothic New",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(a.name, 0, -8);
  for (const d of [-1, 1]) {
    const count = second ? 2 : 1;
    for (let i = 0; i < count; i++) g.fillRect(d * (23 + 4 * i) - 1, -11, 2, 7);
  }
  g.restore();
}
