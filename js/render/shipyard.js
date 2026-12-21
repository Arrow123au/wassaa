// Static & dynamic site details for 黒崎造船所 (Kurosaki Shipyard):
// gantry crane rails, stepped graving drydock with keel blocks, fitting-out quay, and arriving crane barge.
import { TAU } from '../core/util.js';

function disc(g, x, y, r, color) {
  g.fillStyle = color;
  g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
}

function paintRail(g, r, tile) {
  const w = r.w * tile, h = r.h * tile;
  g.save();
  g.translate(r.x * tile, r.y * tile);
  if (r.vertical) {
    g.fillStyle = 'rgba(8,14,13,0.45)';
    g.fillRect(4, 0, w - 8, h);
    g.fillStyle = '#333d3b';
    for (let y = 6; y < h - 4; y += 20) g.fillRect(6, y, w - 12, 5);
    for (const rx of [12, w - 16]) {
      g.fillStyle = '#18201f'; g.fillRect(rx - 1, 0, 6, h);
      g.fillStyle = '#8b9994'; g.fillRect(rx, 0, 4, h);
      g.fillStyle = '#cdd6cf'; g.fillRect(rx + 1, 0, 1.5, h);
    }
    // End buffers
    for (const by of [2, h - 10]) {
      g.fillStyle = '#c49645'; g.fillRect(8, by, w - 16, 8);
      g.fillStyle = '#1a2220'; g.fillRect(14, by, 6, 8); g.fillRect(w - 22, by, 6, 8);
    }
  } else {
    g.fillStyle = 'rgba(8,14,13,0.45)';
    g.fillRect(0, 4, w, h - 8);
    g.fillStyle = '#333d3b';
    for (let x = 6; x < w - 4; x += 20) g.fillRect(x, 6, 5, h - 12);
    for (const ry of [12, h - 16]) {
      g.fillStyle = '#18201f'; g.fillRect(0, ry - 1, w, 6);
      g.fillStyle = '#8b9994'; g.fillRect(0, ry, w, 4);
      g.fillStyle = '#cdd6cf'; g.fillRect(0, ry + 1, w, 1.5);
    }
    for (const bx of [2, w - 10]) {
      g.fillStyle = '#c49645'; g.fillRect(bx, 8, 8, h - 16);
      g.fillStyle = '#1a2220'; g.fillRect(bx, 14, 8, 6); g.fillRect(bx, h - 22, 8, 6);
    }
  }
  g.restore();
}

function paintDrydockFloor(g, dd, tile) {
  const x = (dd.x + 1) * tile, y = (dd.y + 1) * tile;
  const w = (dd.w - 2) * tile, h = (dd.h - 2) * tile;
  g.save();
  // Stepped concrete coping shadow inside the drained basin
  g.strokeStyle = 'rgba(6,10,10,0.55)';
  g.lineWidth = 8;
  g.strokeRect(x + 4, y + 4, w - 8, h - 8);
  g.strokeStyle = 'rgba(155,172,166,0.16)';
  g.lineWidth = 2;
  g.strokeRect(x + 10, y + 10, w - 20, h - 20);
  // Centerline drainage trench
  const cy = y + h * 0.5;
  g.fillStyle = '#141c1b';
  g.fillRect(x + 14, cy - 5, w - 28, 10);
  g.fillStyle = '#3b4845';
  for (let gx = x + 20; gx < x + w - 24; gx += 16) g.fillRect(gx, cy - 4, 8, 8);
  // Caisson floodgate caution markings on the east sill
  const cx = x + w - 14;
  for (let sy = y + 24; sy < y + h - 32; sy += 22) {
    g.fillStyle = '#b98b42';
    g.fillRect(cx, sy, 10, 12);
  }
  g.restore();
}

function paintKeelBlock(g, kb, tile) {
  const x = kb.x * tile, y = kb.y * tile, w = kb.w * tile, h = kb.h * tile;
  g.save();
  g.translate(x, y);
  g.fillStyle = 'rgba(5,9,9,0.55)';
  g.fillRect(3, 5, w - 2, h - 2);
  // Concrete pedestal + heavy timber crib + rusted steel hull rib cradle
  g.fillStyle = '#485451';
  g.fillRect(2, 4, w - 4, h - 8);
  g.fillStyle = '#6c5338';
  g.fillRect(5, 8, w - 10, h - 16);
  g.fillStyle = '#8b6d4b';
  g.fillRect(5, 8, w - 10, 4);
  // Curved rusted steel hull rib plates resting on the block
  g.fillStyle = '#7e4330';
  g.fillRect(10, 2, 8, h - 4);
  g.fillRect(w - 18, 2, 8, h - 4);
  g.fillStyle = '#b36a4e';
  g.fillRect(11, 2, 2, h - 4);
  g.fillRect(w - 17, 2, 2, h - 4);
  g.restore();
}

function paintQuay(g, quay, tile) {
  g.save();
  g.translate((quay.x + quay.w) * tile, quay.y * tile);
  const h = quay.h * tile;
  g.fillStyle = '#111c19'; g.fillRect(-10, 0, 10, h);
  for (let y = 0; y < h - 10; y += 24) {
    g.fillStyle = '#c3984e';
    g.beginPath();
    g.moveTo(-10, y); g.lineTo(-1, y + 5); g.lineTo(-1, y + 16); g.lineTo(-10, y + 11);
    g.fill();
  }
  for (let y = tile; y < h; y += 3 * tile) {
    disc(g, 1, y, 10, '#111816'); disc(g, 1, y, 5, '#24403c');
    disc(g, -18, y, 7, '#151c19'); disc(g, -19, y - 2, 5, '#96927d');
  }
  for (const ty of quay.gangways || []) {
    const y = (ty + 1.5 - quay.y) * tile;
    g.strokeStyle = 'rgba(227,214,173,0.44)'; g.lineWidth = 3.5;
    for (let i = 1; i <= 3; i++) {
      const x = -(quay.w + i * 0.8) * tile;
      g.beginPath(); g.moveTo(x - 4, y - 9); g.lineTo(x + 5, y); g.lineTo(x - 4, y + 9); g.stroke();
    }
  }
  g.restore();
}

/** Paint static shipyard details intersecting tile rect [x0..x1, y0..y1]. */
export function paintShipyard(g, def, tile, x0, y0, x1, y1) {
  const visible = (x, y, w, h) => x < x1 && x + w > x0 && y < y1 && y + h > y0;
  if (def.drydock && visible(def.drydock.x, def.drydock.y, def.drydock.w, def.drydock.h)) {
    paintDrydockFloor(g, def.drydock, tile);
  }
  for (const r of def.rails || []) {
    if (visible(r.x, r.y, r.w, r.h)) paintRail(g, r, tile);
  }
  for (const kb of def.keelBlocks || []) {
    if (visible(kb.x, kb.y, kb.w, kb.h)) paintKeelBlock(g, kb, tile);
  }
  if (def.quay && visible(def.quay.x - 4, def.quay.y, def.quay.w + 5, def.quay.h)) {
    paintQuay(g, def.quay, tile);
  }
}

/** Draw the arriving crane barge (起重機船) alongside the eastern fitting-out quay. */
export function drawBarge(g, quay, ex, t, tile, inView) {
  if (ex.openAt == null) return;
  const left = Math.max(0, ex.openAt - t);
  const x = (quay.x + quay.w + 2.0) * tile;
  const y = ex.y + ex.h / 2 - tile * 0.85 * left;
  if (!inView(x, y, 185)) return;
  g.save();
  g.translate(x + 1.0 * Math.sin(t * 1.3), y + 1.4 * Math.sin(t * 1.8));
  g.rotate(0.009 * Math.sin(t * 1.0));
  if (left > 0) {
    g.strokeStyle = 'rgba(151,191,177,0.28)'; g.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      const d = (i * 18 + t * 28) % 72;
      g.beginPath(); g.ellipse(0, -96 - d, 44 + d * 0.22, 8, 0, 0, Math.PI); g.stroke();
    }
  }
  // Heavy rectangular steel pontoon hull
  g.fillStyle = '#101818';
  g.fillRect(-48, -96, 96, 192);
  g.fillStyle = '#2d3b3c';
  g.fillRect(-44, -92, 88, 184);
  g.strokeStyle = '#754430'; g.lineWidth = 4;
  g.strokeRect(-44, -92, 88, 184);
  // Hazard stripes on bow & stern
  g.fillStyle = '#c49848';
  g.fillRect(-42, -90, 84, 8);
  g.fillRect(-42, 82, 84, 8);
  // Fender tyres along port side
  for (let jy = -70; jy <= 70; jy += 35) {
    disc(g, -48, jy, 8, '#0c1313');
    disc(g, -48, jy, 4, '#2b3635');
  }
  // Aft deckhouse & winch drums
  g.fillStyle = '#1b2625'; g.fillRect(-32, -72, 64, 44);
  g.fillStyle = '#8b9991'; g.fillRect(-28, -68, 56, 36);
  disc(g, -14, -14, 11, '#1d2726'); disc(g, -14, -14, 7, '#7c674c');
  disc(g, 14, -14, 11, '#1d2726'); disc(g, 14, -14, 7, '#7c674c');
  // A-frame derrick crane base & lattice boom angled over the quay
  disc(g, 0, 24, 22, '#1c2524');
  disc(g, 0, 24, 16, '#4c5b58');
  g.save();
  g.translate(0, 24);
  g.rotate(-0.42);
  g.strokeStyle = '#111817'; g.lineWidth = 11;
  g.beginPath(); g.moveTo(-10, 0); g.lineTo(-4, -92); g.lineTo(4, -92); g.lineTo(10, 0); g.stroke();
  g.strokeStyle = '#c57b3c'; g.lineWidth = 6;
  g.beginPath(); g.moveTo(-9, 0); g.lineTo(-3, -92); g.moveTo(9, 0); g.lineTo(3, -92); g.stroke();
  g.strokeStyle = '#d6b06a'; g.lineWidth = 2;
  for (let by = -14; by >= -84; by -= 14) {
    g.beginPath(); g.moveTo(-7, by); g.lineTo(7, by - 8); g.moveTo(7, by); g.lineTo(-7, by - 8); g.stroke();
  }
  disc(g, 0, -94, 7, '#222b2a');
  disc(g, 0, -94, 3.5, '#ff6d42');
  g.restore();
  // Pulsing beacon
  disc(g, 0, 24, 5, '#ff7746');
  disc(g, 0, 24, 10 + 3 * Math.sin(t * 4.8), 'rgba(255,105,62,0.32)');
  g.restore();
}
