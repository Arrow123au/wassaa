module.exports = async ({ shot, ev, wait }) => {
  await wait(1800);
  await ev(() => { document.querySelector('#scr-raid').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); });
  await wait(500);
  await ev(() => {
    const f = window.__fog; const r = f.G.raid; const p = r.player;
    const before = f.HUD._dbg();
    r.noises.push({ x: p.x + 300, y: p.y - 100, r: 600, t: 0, kind: 'shot', src: null });
    r.noises.push({ x: p.x - 200, y: p.y + 160, r: 120, t: 0, kind: 'step', src: null });
    r.noises.push({ x: p.x - 260, y: p.y - 260, r: 300, t: 0, kind: 'door', src: null });
    return { before, face: p.face, paused: r.paused, state: r.state, n: r.noises.length, cam: r.cam, vis: r.cond };
  });
  await wait(100);
  await ev(() => window.__fog.HUD._dbg());
  await shot('ping');
};
