// TEMPORARY STUB (core) — replaced by the render agent in wave 2. Draws a plain debug view.
const COL = { '#': '#3a4a45', '%': '#5a3b30', H: '#3d5a6c', T: '#24402c', w: '#7fa3b0', f: '#55605c', '~': '#0f2a33', v: '#4a3c32', c: '#6b5a3e', D: '#808080' };
export const Render = {
  canvas: null, ctx: null, dpr: 1, vw: 1, vh: 1,
  stats: { ms: 0, dpr: 1, fps: 0 },
  init(c) { this.canvas = c; this.ctx = c.getContext('2d'); this.resize(); },
  resize() {
    const c = this.canvas; if (!c) return;
    const r = c.getBoundingClientRect();
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.vw = Math.max(1, r.width); this.vh = Math.max(1, r.height);
    c.width = Math.round(this.vw * this.dpr); c.height = Math.round(this.vh * this.dpr);
    this.stats.dpr = this.dpr;
  },
  setQuality() {}, begin() { this.resize(); }, invalidateStatic() {}, end() {},
  draw(raid) {
    const ctx = this.ctx; if (!ctx) return;
    const t0 = performance.now();
    const p = raid.player, cam = raid.cam, m = raid.map, T = 32;
    cam.vw = this.vw; cam.vh = this.vh; cam.zoom = Math.max(0.5, Math.min(1.5, Math.min(this.vw, this.vh) / 520));
    cam.x = p.x; cam.y = p.y;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.fillStyle = '#111a18'; ctx.fillRect(0, 0, this.vw, this.vh);
    ctx.translate(this.vw / 2, this.vh / 2); ctx.scale(cam.zoom, cam.zoom); ctx.translate(-cam.x, -cam.y);
    const hw = this.vw / 2 / cam.zoom, hh = this.vh / 2 / cam.zoom;
    const tx0 = Math.max(0, Math.floor((cam.x - hw) / T)), tx1 = Math.min(m.w - 1, Math.ceil((cam.x + hw) / T));
    const ty0 = Math.max(0, Math.floor((cam.y - hh) / T)), ty1 = Math.min(m.h - 1, Math.ceil((cam.y + hh) / T));
    for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
      const ch = m.charAt(tx, ty);
      const col = COL[ch] || (m.isIndoor(tx, ty) ? '#2a2f2b' : '#1c2623');
      ctx.fillStyle = col; ctx.fillRect(tx * T, ty * T, T, T);
      if ('KWMFXSLB'.includes(ch)) { ctx.fillStyle = '#c9a25a'; ctx.fillRect(tx * T + 8, ty * T + 8, 16, 16); }
    }
    for (const ex of raid.extracts) { ctx.strokeStyle = ex.open ? '#8cc49a' : '#888'; ctx.strokeRect(ex.x, ex.y, ex.w, ex.h); }
    for (const g of raid.ground) { ctx.fillStyle = '#e8e4d8'; ctx.fillRect(g.x - 4, g.y - 4, 8, 8); }
    ctx.strokeStyle = '#ffd27a'; ctx.lineWidth = 2;
    for (const b of raid.bullets) { ctx.beginPath(); ctx.moveTo(b.px, b.py); ctx.lineTo(b.x, b.y); ctx.stroke(); }
    const FC = { runner: '#d8c49a', stray: '#8a7a50', warden: '#333', rival: '#4d6a78', boss: '#111' };
    for (const a of raid.actors) {
      if (a !== p && !a.seenByPlayer && !a.dead) continue;
      ctx.fillStyle = a.dead ? '#402020' : FC[a.faction] || '#fff';
      ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
      if (!a.dead) { ctx.strokeStyle = '#e8e4d8'; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(a.x + Math.cos(a.aim) * 20, a.y + Math.sin(a.aim) * 20); ctx.stroke(); }
    }
    this.stats.ms = performance.now() - t0;
  },
};
