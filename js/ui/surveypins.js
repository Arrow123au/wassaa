// On the full chart three lockers can share four pixels. Keep the true positions
// for the short leader lines and place the letters around the group.
const HALF = 10;
const fit = (n, end) => Math.max(HALF, Math.min(n, end - HALF));
const offsets = [[0, 0, 0]];
for (let y = -96; y <= 96; y += 4) for (let x = -96; x <= 96; x += 4) {
  if (x || y) offsets.push([x, y, x * x + y * y]);
}
offsets.sort((a, b) => a[2] - b[2]);

export function surveyPins(marks, scale, width, height, occupied) {
  if (!marks.length) return [];
  const anchors = marks.map(q => [q.x * scale, q.y * scale]);
  const boxes = occupied.slice(), pins = [];
  for (const [i, q] of marks.entries()) {
    const [ax, ay] = anchors[i], cx = fit(ax, width), cy = fit(ay, height);
    let best = Infinity, x = cx, y = cy;
    for (const [dx, dy, d] of offsets) {
      if (d >= best) break;
      const u = cx + dx, v = cy + dy;
      if (u < HALF || v < HALF || u > width - HALF || v > height - HALF) continue;
      if (boxes.some(([l, t, r, b]) => l < u + HALF && u - HALF < r && t < v + HALF && v - HALF < b)) continue;
      // Leave room to see the actual position even when several marks are close.
      let cost = d;
      for (let j = 0; j < anchors.length; j++) {
        if (i === j && d === 0) continue;
        const [a, b] = anchors[j], dist = Math.max(Math.abs(a - u), Math.abs(b - v));
        if (dist < 12) cost += (13 - dist) * 240;
      }
      if (cost < best) { best = cost; x = u; y = v; }
    }
    boxes.push([x - HALF, y - HALF, x + HALF, y + HALF]);
    pins.push({ q, x, y, ax, ay });
  }
  return pins;
}

export function drawPins(c, pins) {
  if (!pins.length) return;
  c.save();
  c.font = 'bold 11px "Zen Kaku Gothic New", sans-serif';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const { ax, ay, x, y } of pins) {
    if (Math.abs(x - ax) < 10 && Math.abs(y - ay) < 10) continue;
    c.beginPath(); c.moveTo(ax, ay); c.lineTo(x, y);
    c.strokeStyle = '#0a1412'; c.lineWidth = 3; c.stroke();
    c.strokeStyle = '#9ce6cc'; c.lineWidth = 1; c.stroke();
    c.beginPath(); c.arc(ax, ay, 2, 0, 2 * Math.PI);
    c.fillStyle = '#bfffe8'; c.fill();
  }
  for (const { q, x, y } of pins) {
    c.fillStyle = '#152824'; c.fillRect(x - 9, y - 9, 18, 18);
    c.strokeStyle = '#9ce6cc'; c.lineWidth = 1.5;
    c.strokeRect(x - 8.5, y - 8.5, 17, 17);
    c.fillStyle = '#bfffe8'; c.fillText(q.n, x, y + .5);
  }
  c.restore();
}
