// basic: intro card, plain HUD, damage/hit/toast/feed, map
module.exports = async ({ shot, ev, wait }) => {
  await wait(1800);
  await ev(() => {
    const f = window.__fog; const r = f && f.G.raid;
    return { screen: f && f.G.screen, raid: !!r, state: r && r.state, hud: !!document.querySelector('#hud .hud-top'), tut: f && f.G.profile.flags };
  });
  await shot('intro');
  await ev(() => { document.querySelector('#scr-raid').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); });
  await wait(700);
  await shot('plain');
  await ev(() => {
    const f = window.__fog; const H = f.HUD; const r = f.G.raid;
    H.damage(-Math.PI / 2 + 0.3, 30); H.damage(Math.PI * 0.8, 20);
    H.hitMarker('hit');
    H.toast('9mm 弾 ×20 を拾った', 'good'); H.toast('予備弾薬がない', 'warn');
    H.toast('左下をドラッグで移動。右下をドラッグで照準し、大きく倒すと射撃', 'info');
    H.feed('ストレイを倒した', 'good');
    r.player.hp = 30; r.player.bleed = 2;
    r.noises.push({ x: r.player.x + 300, y: r.player.y - 100, r: 600, t: 0, kind: 'shot', src: null });
    r.noises.push({ x: r.player.x - 200, y: r.player.y + 160, r: 120, t: 0, kind: 'step', src: null });
    r.noises.push({ x: r.player.x - 260, y: r.player.y - 260, r: 300, t: 0, kind: 'door', src: null });
  });
  await wait(250);
  await shot('events');
  await ev(() => { const f = window.__fog; f.HUD.toggleMap(f.G.raid); return f.HUD.mapOpen(); });
  await wait(400);
  await shot('map');
};
