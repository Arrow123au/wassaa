// The others of a raid on the screen (js/ui/matesui.js): the list, number and name at the figure, the pins at the edge, the dots on the chart, a line for
// everything that happens to them and to the line, on a phone upright and on its side, a tablet and a computer. The places of the boxes among everything
// else are measured by tests/hudlayout.mjs. Nothing of js/net is needed: the test moves the others itself (?dev=1&party=4).
// node tests/mates.e2e.mjs [--port=8985] [--shots=<dir>]
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { intoRaid } from './hudlayout.mjs';
import { SEATS } from '../js/render/folk.js';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../', import.meta.url)), opt = (k) => process.argv.find((v) => v.startsWith('--' + k + '='))?.split('=')[1];
const port = Number(opt('port') || 8985), dir = opt('shots');
let bad = 0;
const ok = (n, v, x) => { if (!v) bad++; console.log(v ? 'PASS' : 'FAIL', n, v || x === undefined ? '' : JSON.stringify(x)); };

/* ---------------------------------------------------------------- the colours, for normal eyes and three kinds of colour blindness (Machado 2009, CIEDE2000) */
{
  const lin = (h) => [1, 3, 5].map((i) => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  const EYES = { normal: [1, 0, 0, 0, 1, 0, 0, 0, 1], protan: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
    deutan: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881], tritan: [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.3039] };
  const lab = (v, m) => {
    const [r, g, b] = [0, 1, 2].map((i) => Math.min(1, Math.max(0, m[3 * i] * v[0] + m[3 * i + 1] * v[1] + m[3 * i + 2] * v[2]))), f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
    const x = f((0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047), y = f(0.2126729 * r + 0.7151522 * g + 0.072175 * b), z = f((0.0193339 * r + 0.119192 * g + 0.9503041 * b) / 1.08883);
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
  };
  const apart = ([L1, a1, b1], [L2, a2, b2]) => {
    const rad = Math.PI / 180, Cm = (Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2, G = 0.5 * (1 - Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7))), A1 = a1 * (1 + G), A2 = a2 * (1 + G), c1 = Math.hypot(A1, b1), c2 = Math.hypot(A2, b2);
    const h1 = (Math.atan2(b1, A1) / rad + 360) % 360, h2 = (Math.atan2(b2, A2) / rad + 360) % 360, dh = ((h2 - h1 + 540) % 360) - 180, hm = (h1 + dh / 2 + 360) % 360, dH = 2 * Math.sqrt(c1 * c2) * Math.sin(dh / 2 * rad), Lm = (L1 + L2) / 2, cm = (c1 + c2) / 2;
    const T = 1 - 0.17 * Math.cos((hm - 30) * rad) + 0.24 * Math.cos(2 * hm * rad) + 0.32 * Math.cos((3 * hm + 6) * rad) - 0.2 * Math.cos((4 * hm - 63) * rad);
    const Sl = 1 + 0.015 * (Lm - 50) ** 2 / Math.sqrt(20 + (Lm - 50) ** 2), Sc = 1 + 0.045 * cm, Sh = 1 + 0.015 * cm * T, Rt = -2 * Math.sqrt(cm ** 7 / (cm ** 7 + 25 ** 7)) * Math.sin(60 * rad * Math.exp(-(((hm - 275) / 25) ** 2)));
    return Math.sqrt(((L2 - L1) / Sl) ** 2 + ((c2 - c1) / Sc) ** 2 + (dH / Sh) ** 2 + Rt * (c2 - c1) / Sc * dH / Sh);
  };
  const ALARM = ['#ff4d3a', '#ff8a5c', '#ffa03c', '#ffb44a', '#f4c752'], near = [];   // the reds, oranges and yellows of enemies and warnings
  for (const [eye, m] of Object.entries(EYES)) SEATS.forEach((c, i) => {
    for (const o of ALARM) { const d = apart(lab(lin(c), m), lab(lin(o), m)); if (d < 11) near.push([eye, i + 1, o, Math.round(d)]); }
    SEATS.forEach((o, j) => { if (j > i) { const d = apart(lab(lin(c), m), lab(lin(o), m)); if (d < 11) near.push([eye, i + 1, j + 1, Math.round(d)]); } });
  });
  ok('the four colours differ from each other and from every alarm, for the colour-blind too', SEATS.length === 4 && !near.length, near);
}

const server = spawn(process.execPath, ['tools/serve.mjs', String(port)], { cwd: root, stdio: ['ignore', 'pipe', 'inherit'] });
await once(server.stdout, 'data');
const browser = await chromium.launch({ args: ['--enable-precise-memory-info', '--js-flags=--expose-gc'] });
const open = async (touch, query) => {
  const page = await browser.newPage({ ...(touch ? devices['iPhone 13'] : {}), viewport: touch ? { width: 390, height: 844 } : { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => { bad++; console.log('[pageerror]', e.stack); }); page.on('console', (m) => { if (m.type() === 'error') { bad++; console.log('[console]', m.text()); } });
  await intoRaid(page, 'http://localhost:' + port + '/index.html?dev=1&seed=73&god' + query);
  await page.addStyleTag({ content: '#hud *, .hud-under * { animation: none !important; transition: none !important; }' });
  return page;
};

/** Runs in the page: the raid stands still, and the test says where everybody is and what becomes of him. */
async function stage() {
  const F = window.__fog, r = F.G.raid, p = r.player, H = F.HUD, [{ Mates }, ev] = await Promise.all(['/js/ui/matesui.js', '/js/core/events.js'].map((m) => import(m)));
  const party = [...r.party], M = party.slice(1), $ = (s) => [...document.querySelectorAll(s)], tile = 32;
  // an open yard far from the edges of the map, where the camera is free; the enemies are elsewhere
  const free = (x, y) => { for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (r.map.blocksMove(x + i, y + j)) return false; return true; };
  let at = null; for (let d = 0; !at && d < 60; d++) for (let k = 0; !at && k < 64; k++) { const x = Math.round(r.map.w / 2 + d * Math.cos(k / 10)), y = Math.round(r.map.h / 2 + d * Math.sin(k / 10)); if (free(x, y)) at = [x, y]; }
  p.x = (at[0] + 0.5) * tile; p.y = (at[1] + 0.5) * tile; p.god = true; r.quiet = 1e9; r.noises.length = 0;
  F.Render.begin(r);                                                                  // the view is there at once: it would glide, on a busy machine for longer than the first cases take
  for (const a of r.actors) if (a.kind !== 'player') { a.x = 40; a.y = 40; a.seenByPlayer = false; }
  const live = r.update; r.update = () => {};
  const shown = (e) => (e && getComputedStyle(e).display !== 'none' ? e.textContent : ''), num = (s, k) => +(new RegExp(k + '\\((-?[\\d.]+)').exec(s)?.[1] ?? NaN);
  const T = window.__t = {
    M, p, r, H, Mates, live,
    /** The card of the beginning is read to its end (a map with many exits needs longer), and it is gone. */
    card() { for (let k = 0; k < 200 && H._dbg().introOn; k++) H.update(r, 0.1); T.run(0.4); },
    /** A raid with so many others begins; its card is over. */
    begin(n = 3, set = {}) {
      r.party = party.slice(0, n + 1); r.line = undefined; r.trial = false; Object.assign(r, set);
      M.forEach((a, i) => { Object.assign(a, { name: ['ナギサ', 'しろくまの友だち', 'WWWWWWWW'][i], hp: 300, dead: false, down: false, left: false, away: false, silent: 0, doing: '', seenByPlayer: false }); T.put(i, 2000, 300 * i); });
      H.begin(r); T.card();
    },
    /** The i-th of them stands dx, dy px of the world from the runner. */
    put(i, dx, dy) { M[i].x = p.x + dx; M[i].y = p.y + dy; },
    /** The HUD's clock goes on for s seconds, and a frame is drawn. */
    run(s) { for (let t = 0; t < s - 1e-6; t += 0.1) H.update(r, 0.1); F.Render.draw(r, 0.016); },
    emit: (phase, i, more) => ev.emit('mate', { phase, ...(i >= 0 ? { a: M[i] } : {}), ...more }),
    /** What the list says, row by row. */
    list: () => $('#hud .mt-list .mt-row').map((e) => ({ no: +e.querySelector('.mt-n').textContent, name: e.querySelector('.mt-name').textContent, says: shown(e.querySelector('.mt-say')), bar: e.querySelector('.mt-hp').getClientRects().length ? num(e.querySelector('.mt-hp i').style.transform, 'scaleX') : null,
      low: e.querySelector('.mt-hp i').classList.contains('low'), way: shown(e.querySelector('.mt-way b')), turn: num(e.querySelector('.mt-way i').style.transform, 'rotate'), cls: e.className })),
    lines: () => $('#hud .ln-t').map((e) => e.textContent.replace(/[\u2060\u200b]/g, '')),
    /** Where somebody of the world is on the page. */
    at(a) { const c = r.cam, z = +getComputedStyle(document.documentElement).getPropertyValue('--z') || 1; return [((a.x - c.x) * c.zoom + c.vw / 2) / z, ((a.y - c.y) * c.zoom + c.vh / 2) / z]; },
    dbg: () => H._dbg().mates,
  };
}

/** Everything that is the same on every screen, at the size the page has now. */
async function all(page, size) {
  const n = (s) => size + ': ' + s, run = (f, a) => page.evaluate(f, a);
  await run(() => { const T = window.__t; T.begin(); T.put(0, 320, 0); T.put(1, 0, -640); T.put(2, -453, 453); T.M[0].hp = 150; T.M[1].hp = 60; T.run(0.3); });
  let q = await run(() => window.__t.list());
  ok(n('the list: number, name, hit points, way'), q.length === 3 && q.every((e, i) => e.no === i + 2) && q[0].name === 'ナギサ' && q[1].name === 'しろくまの友だち' && q.map((e) => e.way).join() === '10m,20m,20m' && q.map((e) => e.turn).join() === '0,270,136'
    && Math.abs(q[0].bar - 0.5) < 0.01 && !q[0].low && Math.abs(q[1].bar - 0.2) < 0.01 && q[1].low && q.every((e) => !e.says), q);
  // every state, for every seat; the gravest counts, and a word nobody knows says nothing
  const STATES = [[{ doing: 'heal' }, '手当て中'], [{ doing: 'search' }, '漁り中'], [{ doing: 'unlock' }, '解錠中'], [{ doing: 'help' }, '救助中'], [{ doing: 'radio' }, '受信中'], [{ doing: 'exit' }, '脱出中'], [{ doing: 'away' }, '離席中'], [{ away: true }, '離席中'], [{ silent: 3 }, '通信待ち'],
    [{ down: true, hp: 0, rest: 26 }, '倒れた 26秒'], [{ down: true, away: true, hp: 0, rest: 44 }, '離席中 44秒'], [{ doing: 'reload' }, ''], [{ doing: 'throw' }, ''], [{ doing: 'constructor' }, ''], [{ doing: 7 }, ''], [{ away: true, silent: 5, doing: 'heal' }, '通信待ち'], [{ down: true, silent: 5, away: true, doing: 'heal', rest: 6.2 }, '倒れた 7秒'], [{ left: true, down: true }, '脱出した'], [{ dead: true, left: true, silent: 9 }, '力尽きた']];
  const wrong = await run((STATES) => {
    const T = window.__t, out = [];
    for (let i = 0; i < 3; i++) for (const [set, word] of STATES) {
      T.begin(); Object.assign(T.M[i], set); T.run(0.3);
      const l = T.list(); if (l[i].says !== word || l.some((q, j) => j !== i && q.says) || /undefined|function/.test(l[i].cls)) out.push([i + 2, set, l.map((q) => q.says)]);
      const e = document.querySelectorAll('#hud .mt-row')[i], say = e.querySelector('.mt-say');
      if (word && (say.scrollWidth > say.clientWidth + 1 || say.getBoundingClientRect().right > document.querySelector('.mt-list').getBoundingClientRect().right)) out.push('cut: ' + word);
    }
    T.begin(); T.M[1].left = true; T.emit('quit', 1); T.run(0.3); if (T.list()[1].says !== '抜けた') out.push(T.list()[1]);
    T.begin(); T.M.forEach((a) => { a.name = ''; }); T.run(0.3); if (T.list().map((q) => q.name).join() !== '同業者2,同業者3,同業者4') out.push(T.list());
    return out;
  }, STATES);
  ok(n('every state has its word, for every seat; without a name he is 同業者2 to 4'), !wrong.length, wrong);

  // pins: from every side, at the edge of what is free, with the metres, and the tip points at him; none for whoever is in the picture
  const pins = await run(() => {
    const T = window.__t, out = [], W = innerWidth, H = innerHeight; let bare = 0;
    T.begin();
    for (let k = 0; k < 16; k++) {
      const c = Math.cos(k * Math.PI / 8 + 0.1), s = Math.sin(k * Math.PI / 8 + 0.1);
      T.put(0, c * 1600, s * 1600); T.put(1, c * 1700 + 200 * s, s * 1700 - 200 * c); T.put(2, 50 * s, -50 * c); T.run(1);
      const d = T.dbg().mates;
      for (const i of [0, 1]) {
        const e = document.querySelectorAll('#hud .mt-pin')[i], pin = d[i].pin, [x, y] = T.at(T.M[i]), m = Math.round(Math.hypot(T.M[i].x - T.p.x, T.M[i].y - T.p.y) / 32);
        if (!pin) { out.push([k, i + 2, 'no pin']); continue; }
        const r = e.firstChild.getBoundingClientRect(), tip = +/rotate\((-?[\d.]+)/.exec(e.querySelector('i').style.transform)[1], want = (Math.atan2(y - pin[1], x - pin[0]) * 180 / Math.PI + 360) % 360, off = Math.abs(((tip - want + 540) % 360) - 180);
        if (r.left < 0 || r.top < 0 || r.right > W || r.bottom > H || off > 2 || pin[2] !== m || +getComputedStyle(e).opacity < 0.5) out.push([k, i + 2, pin, 'tip ' + tip + ' for ' + Math.round(want), m]);
        const me = T.at(T.p); if (Math.hypot(pin[0] - me[0], pin[1] - me[1]) < 85) out.push([k, i + 2, 'beside the runner']);
        if (e.classList.contains('bare')) bare++; else if (e.querySelector('span').textContent !== m + 'm') out.push([k, i + 2, e.querySelector('span').textContent]);
      }
      if (d[2].pin) out.push([k, 'a pin for somebody in the picture']);
    }
    return [out, bare];
  });
  ok(n('a pin for each who is not in the picture, from sixteen sides (' + pins[1] + ' of 32 without room for the metres)'), !pins[0].length && pins[1] <= 4, pins);
  const look = await run(() => {
    const T = window.__t, cls = (i) => document.querySelectorAll('#hud .mt-pin')[i].className, on = () => T.dbg().mates.map((m) => !!m.pin).join();
    T.begin(); T.put(0, 1600, 100); T.put(1, -1600, 100); T.put(2, 100, -1600); T.M[0].silent = 4; T.M[1].down = true; T.M[1].hp = 0; T.run(1);
    const out = [cls(0), cls(1), cls(2)], a = on(); T.M[2].left = true; T.run(0.5); const b = on(); T.p.dead = true; T.run(0.5); const c = on(); T.p.dead = false;
    return [out, a, b, c];
  });
  ok(n('silent: a pale pin; on the ground: a red one; out or when he is dead himself: none'), /pale/.test(look[0][0]) && !/pale|down/.test(look[0][2]) && /down/.test(look[0][1]) && look[1] === 'true,true,true' && look[2] === 'true,true,false' && look[3] === 'false,false,false', look);
  // whoever lies there: his seconds are the same in the list, at the edge and at the figure, and red when they are the last ten; his pin is the largest, and stays where it is when the others come to his side
  const lies = await run(() => {
    const T = window.__t, { M } = T, a = M[2], $ = (s) => document.querySelectorAll(s)[2], parts = () => [$('#hud .mt-row'), $('#hud .mt-pin'), $('.hud-under .mt-tag')], out = { says: [], place: [] }, pin = () => T.dbg().mates[2].pin;
    const says = () => [T.list()[2].says, $('#hud .mt-pin em').textContent, $('.hud-under .mt-tag em').textContent, Math.round(T.list()[2].bar * 45), parts().map((e) => +e.classList.contains('late')).join('')].join();
    T.begin(); T.put(2, 1600, 0); Object.assign(a, { down: true, hp: 0, rest: 26 });
    for (const side of [-1, 1]) { T.put(0, side * 1600, 40); T.put(1, side * 1600, -40); T.run(1); out.place.push(pin(), Math.max(...[...document.querySelectorAll('#hud .mt-pin > div')].map((e, i) => (i === 2 ? 0 : e.offsetWidth))) < $('#hud .mt-pin > div').offsetWidth); }
    out.says.push(says()); a.rest = 9.3; T.run(0.3); out.says.push(says());
    T.put(2, 60, -50); a.seenByPlayer = true; T.run(1.2); out.near = [pin(), T.dbg().mates[2].tag, getComputedStyle($('.hud-under .mt-tag em')).display]; a.seenByPlayer = false; T.run(0.6); out.dark = T.dbg().mates[2].tag;
    Object.assign(a, { down: false, hp: 100, seenByPlayer: true }); T.run(1.2); out.up = [T.list()[2].says, getComputedStyle($('.hud-under .mt-tag em')).display]; a.seenByPlayer = false;
    return out;
  });
  ok(n('whoever lies there: the same seconds everywhere, his pin the largest and never pushed aside by the others; and he is marked where he lies, seen or not'), lies.says.join('|') === '倒れた 26秒,26秒,26秒,26,000|倒れた 10秒,10秒,10秒,9,111'
    && !!lies.place[0] && Math.hypot(lies.place[0][0] - lies.place[2][0], lies.place[0][1] - lies.place[2][1]) <= 3 && lies.place[1] && lies.place[3] && !lies.near[0] && lies.near[1] === 'name' && lies.near[2] === 'block' && lies.dark === 'name' && lies.up.join() === ',none', lies);
  // whom I can help: no line lies over him, and where there is no room for the last one it waits until I walk away, or until the next raid
  const care = await run(() => {
    const T = window.__t, { r, M, H, p } = T, a = M[1], box = () => { const e = document.querySelector('#hud .hud-toasts'); return e.getClientRects().length ? e.getBoundingClientRect() : null; }, z = +getComputedStyle(document.documentElement).getPropertyValue('--z') || 1;
    const beside = (v) => { r.interactTarget = v ? { type: 'help', obj: a, d: 10, label: a.name + 'を助け起こす' } : null; T.run(0.3); }, say = () => { for (const t of ['一つ目の知らせ', '二つ目の知らせ', '三つ目の知らせ']) H.toast(t, 'info'); }, out = [];
    T.begin(2); T.put(1, 34, -22); Object.assign(a, { down: true, hp: 0, rest: 26, seenByPlayer: true }); T.run(0.3);
    say(); beside(true); const b = box(); out.push(!b || b.bottom / z < Math.min(T.at(a)[1], T.at(p)[1]) - 12);
    if (!b) T.run(5);                                      // (longer than a line lives)
    beside(false); out.push(!!box() && T.lines().at(-1) === '三つ目の知らせ');
    beside(true); T.begin(2); H.toast('次のレイドの知らせ', 'info'); T.run(0.1); out.push(!!box());
    r.interactTarget = null; a.down = false; return [...out, !b];
  });
  ok(n('beside whoever can be helped no line lies over him; the last one is back when one walks away, and nothing of it stays for the next raid'), care.slice(0, 3).join() === 'true,true,true', care);
  const room = await run(() => {
    const T = window.__t, { r, M } = T, z = +getComputedStyle(document.documentElement).getPropertyValue('--z') || 1, pin = () => T.dbg().mates[0].pin, out = [];
    for (const who of [r.actors.find((a) => a.kind !== 'player' && !a.dead), M[1]]) for (const [dx, dy] of [[1600, 60], [-1600, 40], [60, -1600], [60, 1600]]) {
      T.begin(2); T.put(0, dx, dy); T.run(0.6);
      const a = pin(), c = r.cam; if (!a) { out.push('no pin'); continue; }
      Object.assign(who, { x: c.x + (a[0] * z - c.vw / 2) / c.zoom, y: c.y + (a[1] * z - c.vh / 2) / c.zoom, seenByPlayer: true }); T.run(0.3);
      const b = pin(), [x, y] = T.at(who);
      if (!b || (Math.abs(b[0] - x) < 28 && Math.abs(b[1] - y) < 34)) out.push([who.kind, dx, dy, a, b, [x, y].map(Math.round)]);
      Object.assign(who, { x: 40, y: 40, seenByPlayer: false });
    }
    return out;
  });
  ok(n('a pin makes room for an enemy who comes into the picture under it, and for another of the others'), !room.length, room);
  // as they stand when a raid begins, close beside each other: no number on a name, no name on a name; and no pin for whoever stands beside him, be it under the clock
  const row = await run(() => {
    const T = window.__t, out = [], over = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 3 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 3; let names = 0;      // (on a phone two who touch are 14 px apart, and a number takes 17: a corner of it may touch)
    for (const at of [[[30, 0], [60, 0], [90, 0]], [[-34, 4], [34, -4], [68, 0]], [[26, 0], [-26, 0], [0, 26]], [[45, -45], [-45, -45], [0, -90]], [[0, -118], [-64, -100], [64, -100]]]) {
      T.begin(); at.forEach(([x, y], i) => { T.put(i, x, y); T.M[i].seenByPlayer = true; }); T.run(2);
      const tags = [...document.querySelectorAll('.mt-tag')].map((e) => [...e.querySelectorAll('.mt-n, span')].filter((q) => q.getClientRects().length).map((q) => q.getBoundingClientRect()));
      tags.forEach((a, i) => tags.forEach((b, j) => { if (j < i && a.some((p) => b.some((q) => over(p, q)))) out.push([at.join(' '), i + 2, 'on', j + 2]); }));
      names += tags.filter((t) => t.length === 2).length;
      T.dbg().mates.forEach((m, i) => { if (m.pin) out.push([at.join(' '), i + 2, 'pin']); });
    }
    T.begin(); T.M[0].seenByPlayer = true; T.put(0, 0, -1600); T.run(0.6); if (!T.dbg().mates[0].pin) out.push('no pin for one who can be seen, but far away');
    return [out, names];
  });
  ok(n('side by side no sign lies on another (' + row[1] + ' of 15 names shown), and nobody beside him has a pin'), !row[0].length && row[1] >= 5, row);
  // on the move, in every frame as it is drawn: they walk round him, each at his own pace, while an enemy runs along the edge of the picture
  const walking = (low) => run((low) => {
    const T = window.__t, { r, p, M, H } = T, z = +getComputedStyle(document.documentElement).getPropertyValue('--z') || 1, foe = r.actors.find((a) => a.kind !== 'player' && !a.dead), out = new Set(); let drawn = 0;
    T.begin(); if (low) { M[2].down = true; M[2].rest = 20; } T.run(1);
    const box = (e) => { const q = e.getBoundingClientRect(); return [q.left / z, q.top / z, q.right / z, q.bottom / z]; }, over = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 1 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 1;
    const pins = [...document.querySelectorAll('#hud .mt-pin')], list = box(document.querySelector('#hud .mt-list')), W = innerWidth / z - 80, L = innerHeight / z - 80, c = r.cam;
    const buttons = matchMedia('(pointer: coarse)').matches ? Object.entries(window.__fog.Input.getLayout().buttons).filter(([, b]) => b.visible) : [];
    foe.seenByPlayer = true;
    for (let f = 0; f < 600; f++) {
      M.forEach((a, i) => { const t = (i === 1 ? -1 : 1) * f * (0.009 + 0.003 * i) + 2 * i; a.x = p.x + Math.cos(t) * 1500; a.y = p.y + Math.sin(t) * 1500; });
      const d = (f * 5) % (2 * (W + L)), x = 40 + (d < W ? d : d < W + L ? W : d < 2 * W + L ? 2 * W + L - d : 0), y = 40 + (d < W ? 0 : d < W + L ? d - W : d < 2 * W + L ? L : 2 * (W + L) - d);
      foe.x = c.x + (x * z - c.vw / 2) / c.zoom; foe.y = c.y + (y * z - c.vh / 2) / c.zoom;
      H.update(r, 1 / 60);
      const at = pins.map((e) => (e.classList.contains('on') ? box(e.firstChild) : null));
      at.forEach((q, i) => {
        if (!q) { if (M[i].down) out.add('no pin for him who lies there at frame ' + f); return; }
        drawn++;
        if (at.some((o, j) => o && j < i && over(o, q))) out.add('pin over pin at frame ' + f);
        if (over(q, list)) out.add('pin over the list at frame ' + f);
        if (over(q, [x - 11, y - 11, x + 11, y + 11])) out.add('pin over an enemy at frame ' + f);
        for (const [k, b] of buttons) if (Math.hypot(b.x - Math.max(q[0], Math.min(b.x, q[2])), b.y - Math.max(q[1], Math.min(b.y, q[3]))) < b.r - 1) out.add('pin over ' + k + ' at frame ' + f);
      });
    }
    Object.assign(foe, { x: 40, y: 40, seenByPlayer: false });
    return [[...out].slice(0, 12), out.size, drawn, buttons.length];
  }, low), walk = await walking(false), crept = await walking(true);
  ok(n('while they walk no frame shows a pin over another, over the list, a button or an enemy (' + walk[2] + ' of 1800 pins drawn, ' + walk[3] + ' buttons)'), !walk[1] && walk[2] > 1500, walk);
  ok(n('nor with one of them on the ground, and he has his in every one of them'), !crept[1] && crept[2] > 1400, crept);

  // tags: at the figure while he is seen, without the name beside an enemy, and beyond the sight only where he was heard
  const tags = await run(() => {
    const T = window.__t, { r, p, M } = T, foes = r.actors.filter((a) => a.kind !== 'player' && !a.dead), said = () => T.dbg().mates.map((m) => m.tag).join(), out = {};
    const box = (i) => { const b = document.querySelectorAll('.hud-under .mt-tag')[i].firstChild.getBoundingClientRect(), z = +getComputedStyle(document.documentElement).getPropertyValue('--z') || 1; return [(b.left + b.right) / 2 / z, (b.top + b.bottom) / 2 / z]; };
    T.begin(); T.put(0, -70, -40); T.put(1, 60, 50); T.put(2, 1600, 0); M[0].seenByPlayer = M[1].seenByPlayer = true; T.run(1.2);
    out.seen = said(); out.off = [0, 1].map((i) => { const a = T.at(M[i]), b = box(i); return [Math.round(b[0] - a[0]), Math.round(Math.abs(b[1] - a[1]))]; });
    const foe = (f, dx, dy) => Object.assign(f, dx ? { x: M[0].x + dx, y: M[0].y + dy, seenByPlayer: true } : { x: 40, y: 40, seenByPlayer: false }), up = () => box(0)[1] < T.at(M[0])[1];
    out.up = [up()]; foe(foes[0], 20, -36); T.run(1); out.up.push(up()); out.aside = said(); foe(foes[1], -20, 40); T.run(0.3); out.foe = said(); foe(foes[0]); foe(foes[1]); T.run(1.2); out.after = said();
    M[0].seenByPlayer = M[1].seenByPlayer = false; T.run(0.3); out.hidden = said();
    r.noises.push({ x: M[0].x, y: M[0].y, r: 400, kind: 'step', src: M[0], t: 0 }); T.run(0.2); out.heard = said(); M[0].x -= 40; T.run(0.2); out.moved = box(0)[0] - T.at(M[0])[0]; T.run(1.5); out.gone = said();
    M[1].seenByPlayer = true; M[1].dead = true; T.run(0.3); out.dead = said();
    return out;
  });
  ok(n('number and name at the figure while he is seen; they step aside for an enemy, and between two only the number stays'), tags.seen === 'name,name,' && tags.off.every(([x, y]) => Math.abs(x) <= 60 && y >= 22 && y <= 62) && tags.up.join() === 'true,false' && tags.aside === 'name,name,' && tags.foe === 'number,name,' && tags.after === 'name,name,', tags);
  ok(n('beyond the sight nothing, but for a moment the place where he was heard'), tags.hidden === ',,' && tags.heard === 'number,,' && tags.moved > 15 && tags.gone === ',,' && tags.dead === ',,', tags);

  // the chart: a dot each, apart from each other and from the runner's own mark, inside the window; whoever is out has none
  const chart = await run(() => {
    const T = window.__t, { M, r, H } = T, out = {}, dots = () => T.dbg().mates.map((m) => m.dot), gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    const me = () => /translate\((-?[\d.]+)px, ?(-?[\d.]+)px/.exec(document.querySelector('.hm-me').style.transform)?.slice(1).map(Number), least = () => { const d = dots(), a = me(); let m = 1e9; for (let i = 0; i < 3; i++) { if (a) m = Math.min(m, gap(d[i], a)); for (let j = 0; j < i; j++) m = Math.min(m, gap(d[i], d[j])); } return Math.round(m); };
    T.begin(); T.put(0, 900, 0); T.put(1, 0, 640); T.put(2, -900, -640); H.toggleMap(r); T.run(0.5);
    const d = dots(), v = document.querySelector('.hm-view'), k = (d[0][0] - d[2][0]) / 1800;
    out.scale = [Math.round(k * 1280), d[1][1] - d[2][1]]; out.pins = T.dbg().mates.some((m) => m.pin && getComputedStyle(document.querySelector('.hud-map')).display === 'none');
    out.rows = [...document.querySelectorAll('.hm-row.mt-r')].map((e) => e.textContent.replace(/\s/g, '')); out.own = document.querySelector('.mt-h')?.textContent;
    T.put(0, 0, 0); T.put(1, 0, 0); T.put(2, 0, 0); T.run(0.3); out.crowd = least();
    H.mapZoom(8); T.put(0, 3000, 0); T.put(1, 3000, 10); T.put(2, 0, -3000); T.run(1);
    out.inside = dots().every((q) => q[0] >= 9 && q[1] >= 9 && q[0] <= v.clientWidth - 9 && q[1] <= v.clientHeight - 9); out.edge = [...document.querySelectorAll('.mt-dot')].map((e) => e.classList.contains('edge')).join(); out.apart = least();
    M[0].left = true; M[1].dead = true; M[2].away = true; T.run(0.3); out.after = [...document.querySelectorAll('.mt-dot')].map((e) => (getComputedStyle(e).display === 'none' ? 'none' : e.className.replace(/mt-dot|edge/g, '').trim())).join();
    out.said = [...document.querySelectorAll('.hm-row.mt-r .ml-l')].map((e) => e.textContent).join(); H.toggleMap(r);
    // he lies there himself: the chart closes, and says it when he opens it again
    T.begin(); Object.assign(M[1], { down: true, rest: 12 }); H.toggleMap(r); T.run(0.2); T.p.down = true; r.lying = { left: 27.4, lain: 3, by: null, near: null, work: [0, 0, 0, 0], mine: [], seen: 0, none: 0, lost: 0 }; T.run(0.2); out.fell = [H.mapOpen()];
    // that he can move is said at the stick only when he can: not while somebody is at work beside him, nor while nothing is heard of whoever was
    const word = (o, s) => { Object.assign(r.lying, o); r.lying.work[0] = s; T.run(0.1); return H._dbg().down.word; };
    out.word = [word({}, 0), word({ by: M[0], near: M[0] }, 2), word({ by: null }, 3), word({ near: null }, 3), word({}, 0)];
    const head = () => document.querySelector('.mt-h').textContent.replace(/\s+/g, ' '); H.toggleMap(r); T.run(0.2); out.fell.push(H.mapOpen(), head(), document.querySelectorAll('.hm-row.mt-r .ml-l')[1].textContent); H.toggleMap(r);
    r.lying.by = M[0]; H.toggleMap(r); T.run(0.2); out.fell.push(head()); H.toggleMap(r); r.lying = null; T.p.down = false; T.run(0.2); out.fell.push(document.querySelector('.hud-down').hidden);
    return out;
  });
  ok(n('the chart: dots to scale, never on top of each other, those beyond its window at the edge'), Math.abs(chart.scale[0] - chart.scale[1]) <= 3 && chart.crowd >= 16 && chart.inside && chart.edge === 'true,true,true' && chart.apart >= 16, chart);
  ok(n('beside it everybody with his state, and which number he has himself'), chart.rows.join() === '2ナギサ28m,3しろくまの友だち20m,4WWWWWWWW35m' && chart.own === '仲間自分は1番' && chart.after === 'none,dead,pale' && chart.said === '脱出した,力尽きた,離席中', chart);
  ok(n('the word that he can move stands there only while he can'), chart.word.join() === 'true,false,false,false,true', chart.word);
  ok(n('when he lies there himself the chart closes, and has his own time in it if he opens it'), chart.fell.join('|') === 'false|true|仲間自分は倒れた 残り28秒|倒れた 12秒|仲間自分は助けられている…|true', chart.fell);

  // on a guest's page the first seat is somebody else's: everybody keeps his number and his colour, wherever one looks
  const seats = await run(async () => {
    const T = window.__t, { r, p, M, H } = T, { SEATS } = await import('/js/render/folk.js'), out = [], $ = (s) => [...document.querySelectorAll(s)];
    for (const me of [1, 2, 3]) {
      const left = [0, 1, 2, 3].filter((k) => k !== me), want = left.map((k) => k + 1 + SEATS[k]).join();
      T.begin(); p.seat = me; M.forEach((a, i) => { a.seat = left[i]; a.name = ''; }); r.party = [...M.slice(0, me), p, ...M.slice(me)];
      H.begin(r); T.card(); T.emit('down', 0); H.toggleMap(r); T.run(0.3);
      for (const where of ['#hud .mt-row .mt-n', '#hud .mt-pin .mt-n', '.hud-under .mt-tag .mt-n', '.mt-dot .mt-n', '.mt-r .mt-n']) { const got = $(where).map((e) => e.textContent + e.style.getPropertyValue('--seat')).join(); if (got !== want) out.push([me + 1, where, got]); }
      if (!$('.mt-h')[0].textContent.endsWith('自分は' + (me + 1) + '番')) out.push([me + 1, $('.mt-h')[0].textContent]);
      if (T.list().map((q) => q.name).join() !== left.map((k) => '同業者' + (k + 1)).join() || T.lines().join() !== '同業者1が倒れた') out.push([me + 1, T.list().map((q) => q.name), T.lines()]);
      H.toggleMap(r);
    }
    p.seat = 0; M.forEach((a, i) => { a.seat = i + 1; }); T.begin();
    return out;
  });
  ok(n('from the second to the fourth seat: number and colour of everybody are the same in the list, at the edge, at the figure and on the chart'), !seats.length, seats);
}

/** Every line there is. The words and their order do not depend on the size, only whether they fit. */
async function lines(page, size) {
  const n = (s) => size + ': ' + s, run = (f, a) => page.evaluate(f, a);
  const WORDS = [['down', {}, 'が倒れた'], ['up', {}, 'が起き上がった'], ['away', {}, 'が離席した'], ['back', {}, 'が戻った'], ['lost', {}, 'との通信が切れた'], ['found', {}, 'との通信が戻った'], ['switch', { s: '' }, 'が信号所の制御盤を起動した'], ['switch', {}, 'が制御盤を起動した'], ['pay', {}, 'が通過料を支払った'],
    ['vault', {}, 'が保管庫を開けた'], ['vault', { d: 0 }, 'が保管庫を開けた'], ['vault', { d: 1 }, 'が青・網元保管庫を開けた'], ['vault', { d: 3 }, 'が金・一等船室保管庫を開けた'], ['lock', {}, 'が鍵を開けた'], ['out', { exit: '' }, 'が脱出した'], ['out', { exit: 'ex' }, 'が脱出した（給水塔）'], ['out', { exit: '<i>ここ</i>' }, 'が脱出した'], ['dead', {}, 'が力尽きた'], ['quit', {}, 'が途中で抜けた']];
  const got = await run((WORDS) => {
    const T = window.__t, out = [], z = +getComputedStyle(document.documentElement).getPropertyValue('--z') || 1;
    WORDS.forEach(([phase, more, text], k) => {
      for (const name of ['しろくまの友だち', '<b>{ok}|', '']) {
        const i = k % 3; T.begin(); T.M[i].name = name; T.run(0.1);
        const e = { ...more }; if (e.s === '') e.s = T.r.switches[0]; if (e.d >= 0) e.d = T.r.map.doors[e.d]; if (e.exit === 'ex') e.exit = T.r.extracts[0].name;
        T.emit(phase, i, e); T.emit(phase, i, e); T.run(0.1);
        const want = (name || '同業者' + (i + 2)) + (phase === 'out' && e.exit === T.r.extracts[0].name ? 'が脱出した（' + e.exit + '）' : phase === 'switch' && e.s ? 'が' + e.s.name + 'を起動した' : text), l = T.lines(), box = document.querySelector('#hud .ln.mt-ln'), b = box?.getBoundingClientRect();
        if (l.length !== 1 || l[0] !== want || !box || +box.querySelector('.mt-n').textContent !== i + 2 || box.querySelector('.ln-t :is(b, svg, i)')) out.push([phase, l, want]);
        else if (b.left < 0 || b.right > innerWidth || b.height / z > 64) out.push([phase, 'does not fit', Math.round(b.width), Math.round(b.height)]);
      }
    });
    return out;
  }, WORDS);
  ok(n('a line for everything that happens to them, told once, the name as it was typed'), !got.length, got);
  const doors = await run(() => {
    const T = window.__t; T.begin(1);
    return T.r.map.doors.map((d) => { T.emit('vault', 0, { d }); T.emit('vault', 0, { d }); T.run(0.1); return T.lines().filter((s) => s === 'ナギサが' + (d.vault ? d.vault.mark + '・' + d.vault.name : '保管庫') + 'を開けた').length; });
  });
  ok(n('each vault that he opens is told, and which one it is'), doors.join() === '1,1,1,1', doors);
  const line = await run(() => {
    const T = window.__t, { r } = T, net = () => { const e = document.querySelector('#hud .mt-net'); return e.hidden ? '' : e.className.replace('mt-net ', ''); }, cut = () => !document.querySelector('#hud .mt-cut').hidden, out = {};
    T.begin(); T.run(0.1); out.none = [net(), cut()];
    for (const rtt of [0, 90, 450, 700, 1200]) { r.line = { state: 'ok', rtt }; T.run(0.1); (out.bars ||= []).push(net()); }
    r.line = { state: 'cut', rtt: 0 }; T.emit('cut'); T.emit('cut'); T.run(0.1); out.cut = [net(), cut(), document.querySelector('#hud .mt-cut').textContent, T.lines().length]; T.run(9); out.still = cut();
    r.line = { state: 'ok', rtt: 90 }; T.emit('joined'); T.emit('joined'); T.run(0.1); out.back = [net(), cut(), T.lines().join()];
    T.run(6); r.line.state = 'cut'; T.emit('cut'); T.run(0.1); r.line.state = 'alone'; T.emit('solo'); T.emit('alone'); T.emit('joined'); T.run(0.1); out.solo = [net(), cut(), T.lines().join(), T.list().map((q) => q.says).join(), T.dbg().mates.some((m) => m.pin || m.tag)];
    T.run(9); out.after = T.dbg().list;
    T.begin(2, { line: { state: 'ok', rtt: 40 } }); T.emit('out', 0, { exit: '' }); T.M[0].left = true; T.emit('quit', 1); T.M[1].left = true; r.line.state = 'alone'; T.emit('alone'); T.emit('solo'); T.run(0.1); out.alone = [T.lines().filter((s) => s.startsWith('仲間')).join(), T.list().map((q) => q.says).join()];
    T.begin(1); T.emit('cut'); T.run(0.1); out.word = cut(); T.run(5); out.word += ',' + cut();   // the event alone, without raid.line
    // of whom the sign speaks: of those who are heard. set: what becomes of the two others
    const of = (...set) => { T.begin(2, { line: { state: 'ok', rtt: 90 } }); set.forEach((q, i) => Object.assign(T.M[i], q)); T.run(0.1); return net(); };
    out.of = [of(), of({ silent: 4 }), of({ silent: 4 }, { silent: 3 }), of({ silent: 4 }, { away: true }), of({ away: true }, { away: true }), of({ dead: true }, { silent: 4 }), of({ dead: true }, { left: true }), of({ left: true }), of({ down: true }, { dead: true })];
    T.begin(2, { line: { state: 'ok', rtt: 90 } }); T.emit('alone'); T.run(0.1); out.of.push(net());
    r.line = undefined;
    return out;
  });
  ok(n('it speaks of those who are heard: crossed out when nobody is any more, gone when nobody is there'), line.of.join() === 'n3,n3,cut,cut,,cut,,n3,n3,', line.of);
  ok(n('the state of the line: three bars, a cross, and the word for it until it is back'), line.none.join() === ',false' && line.bars.join() === 'n3,n3,n3,n2,n1' && line.cut.join() === 'cut,true,つなぎ直している…,0' && line.still && line.back.join() === 'n3,false,通信が戻った' && line.word === 'true,false', line);
  // about to go home while somebody lies there: the last one who could help him is told what that means, once for each time he falls
  const last = await run(() => {
    const T = window.__t, { M, r } = T, out = {}, says = () => T.lines().filter((s) => s.includes('を残して')).join(), go = (yes) => { r.extracting = yes ? { ex: r.extracts[0], t: 1, last: 6 } : null; T.run(0.3); return says(); };
    T.begin(2); M[0].down = true; M[0].rest = 30; T.run(0.2); out.stays = says(); out.another = go(true); go(false);
    M[1].down = true; out.both = go(true); T.run(12); out.once = go(true); go(false); T.emit('up', 0); M[0].down = false; T.run(0.2); out.up = go(true); go(false); M[0].down = true; T.emit('down', 0); out.again = go(true);
    T.begin(2); M[1].left = true; M[0].down = true; M[0].rest = 30; r.helping = { to: M[0], t: 1, total: 5 }; out.helps = go(true); r.helping = null; out.one = go(true); out.fits = [...document.querySelectorAll('#hud .ln.mt-ln')].every((e) => { const b = e.getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth; });
    T.begin(2); M[1].dead = true; M[0].down = M[0].left = true; out.gone = go(true); T.begin(2); M[1].silent = 4; M[0].down = true; out.silent = go(true); go(false);
    // his seconds stand still while he is being helped: no alarm then
    const late = () => [...document.querySelectorAll('#hud .mt-row')][0].className.includes('late') || document.querySelector('#hud .mt-pin').className.includes('late'); T.begin(1); M[0].down = true; M[0].rest = 8; T.run(0.3); out.late = [late()]; r.helping = { to: M[0], t: 1, total: 5 }; T.run(0.3); out.late.push(late()); r.helping = null; T.run(0.3); out.late.push(late());
    T.begin(1);
    return out;
  });
  ok(n('about to go home: whoever alone could help somebody up is told, once each time'), last.stays === '' && last.another === '' && last.both === 'ナギサを残して脱出すると、助からない,しろくまの友だちを残して脱出すると、助からない' && last.once === '' && last.up === '' && last.again === 'ナギサを残して脱出すると、助からない' && last.helps === '' && last.one === 'ナギサを残して脱出すると、助からない' && last.fits && last.gone === '' && last.silent === last.one, last);
  ok(n('the last seconds of somebody are an alarm, but not while he is being helped'), last.late.join() === 'true,false,true', last.late);
  ok(n('he goes on alone: told once; what was known of the others is no longer shown, and their list goes'), line.solo[0] === '' && line.solo[1] === false && line.solo[2] === '通信が切れた。ここからは一人で続ける' && line.solo[3] === '通信切れ,通信切れ,通信切れ' && line.solo[4] === false && line.after === null && line.alone.join('|') === '仲間がいなくなった。ここからは一人だ|脱出した,抜けた', line);
}

try {
  const phone = await open(true, '&party=4');
  await phone.evaluate(stage);
  for (const [w, h] of [[390, 844], [844, 390], [1180, 820]]) {
    await phone.setViewportSize({ width: w, height: h }); await phone.waitForTimeout(250);
    await all(phone, w + '×' + h); await lines(phone, w + '×' + h);
    if (dir) await pictures(phone, w + 'x' + h);
  }
  // any order, any number of times: nothing breaks, and there are never more lines than there is room for
  const wild = await phone.evaluate(() => {
    const T = window.__t, PH = ['out', 'dead', 'quit', 'down', 'up', 'away', 'back', 'lost', 'found', 'switch', 'pay', 'vault', 'lock', 'alone', 'cut', 'joined', 'solo', 'constructor', undefined]; let s = 7, most = 0; const rnd = (n) => (s = (s * 16807) % 2147483647) % n;
    for (let g = 0; g < 12; g++) {
      T.begin(1 + (g % 3));
      for (let k = 0; k < 60; k++) { T.emit(PH[rnd(PH.length)], rnd(4) - 1, [{}, { s: null, ex: 5, c: 'x', exit: {} }, { s: { name: '<u>' } }][rnd(3)]); if (k % 5 === 0) T.run(0.2); most = Math.max(most, T.lines().length); }
      T.r.line = [undefined, null, {}, { state: 'ok' }, { state: 'cut' }, { state: 'alone' }][g % 6]; T.run(0.3);
    }
    T.emit('down', 0); window.__fog.HUD.end(); T.emit('down', 0); T.emit('cut'); T.emit('alone');
    return [most, document.querySelectorAll('#hud .ln :is(u, i)').length, document.querySelectorAll('.mt-list, .mt-tag, .mt-pin, .mt-dot, .mt-net, .mt-cut').length];
  });
  ok('any event in any order, also after the raid', wild[0] <= 6 && !wild[1] && !wild[2], wild);

  // a trial says once what it is, when the card of the beginning is gone; no other raid does
  const trial = await phone.evaluate(() => {
    const T = window.__t, W = '試し歩き。敵は襲わず、撃っても効かない。装備は減らず、品も持ち帰れない', seen = () => T.lines().filter((s) => s === W).length;
    T.r.trial = true; T.r.party = [T.p, ...T.M]; T.H.begin(T.r); T.H.update(T.r, 0.1); const early = seen(); T.card(); const now = seen(); T.run(9); const later = seen(); T.begin(); return [early, now, later, seen()];
  });
  ok('a trial says once what it is', trial.join() === '0,1,0,0', trial);

  // nothing happens: nothing is written into the page, and nothing is left for the garbage collector
  const quiet = await phone.evaluate(async () => {
    const T = window.__t; T.begin(3, { line: { state: 'ok', rtt: 90 } }); T.put(0, 60, -90); T.M[0].seenByPlayer = true; T.run(2);
    let n = 0; const o = new MutationObserver((l) => { n += l.length; }); for (const e of document.querySelectorAll('.mt-list, .mt-tag, .mt-pin, .mt-net, .mt-cut')) o.observe(e, { subtree: true, childList: true, attributes: true, characterData: true });
    for (let i = 0; i < 30; i++) await new Promise((q) => requestAnimationFrame(q)); o.disconnect();
    const N = 300, use = () => { const m = performance.memory.usedJSHeapSize; for (let i = 0; i < N; i++) T.Mates.update(0.016); return (performance.memory.usedJSHeapSize - m) / N; };
    for (let i = 0, low = 0; i < 12 || (low < 3 && i < 80); i++) { low = use() < 600 ? low + 1 : 0; await new Promise((q) => setTimeout(q, 15)); } window.gc();   // the browser first makes the code fast, on a thread of its own, which a busy computer keeps waiting: until then every number with a fraction is a thing of its own
    const t0 = performance.now(), each = Array.from({ length: 15 }, use).sort((a, b) => a - b);   // (the middle one: the collector may come by during another)
    return [n, Math.round((performance.now() - t0) / 15 / N * 1000) / 1000, Math.round(each[7])];
  });
  ok('a frame in which nothing changes writes nothing (' + quiet[1] + ' ms, ' + quiet[2] + ' bytes)', quiet[0] === 0 && quiet[1] < 1 && quiet[2] < 600, quiet);
  // the list never hides the runner or an enemy, and takes no touch
  const under = await phone.evaluate(() => {
    const T = window.__t, { r, p } = T, foe = r.actors.find((a) => a.kind !== 'player' && !a.dead), e = document.querySelector('#hud .mt-list'), b = e.getBoundingClientRect(), thru = () => { T.H.update(r, 0.1); T.H.update(r, 0.1); return e.classList.contains('thru'); }, cam = { ...r.cam }, out = [];
    const to = (a) => { r.cam.x = a.x - ((b.left + b.right) / 2 - cam.vw / 2) / cam.zoom; r.cam.y = a.y - ((b.top + b.bottom) / 2 - cam.vh / 2) / cam.zoom; };
    out.push(thru()); to(p); out.push(thru()); Object.assign(foe, { x: p.x + 3000, y: p.y, seenByPlayer: true }); to(foe); out.push(thru()); foe.seenByPlayer = false; out.push(thru()); Object.assign(r.cam, cam); Object.assign(foe, { x: 40, y: 40 });
    const hit = document.elementFromPoint((b.left + b.right) / 2, (b.top + b.bottom) / 2); out.push(!hit.closest('#hud')); return out;
  });
  ok('the list lets the runner and enemies through, and every touch', under.join() === 'false,true,true,false,true', under);
  await phone.close();

  const desk = await open(false, '&party=4');
  await desk.evaluate(stage);
  await all(desk, '1440×900'); await lines(desk, '1440×900');
  const cross = await desk.evaluate(() => {
    const T = window.__t, m = window.__fog.Input.state.mouse, z = +getComputedStyle(document.documentElement).getPropertyValue('--z') || 1, tag = () => T.dbg().mates[0].tag; T.begin(); T.put(0, 90, -60); T.M[0].seenByPlayer = true; T.run(1.2);
    const [x, y] = T.at(T.M[0]), out = [tag()], was = { ...m }; Object.assign(m, { active: true, x: x * z, y: (y - 40) * z }); T.run(0.2); out.push(tag()); Object.assign(m, was, { active: false }); T.run(1.2); out.push(tag()); return out;
  });
  ok('1440×900: the name makes room for the cross of the mouse, the number stays', cross.join() === 'name,number,name', cross);
  if (dir) await pictures(desk, '1440x900');
  await desk.close();

  // alone there is nothing of it: no element, no hook in the frame, no word
  const solo = await open(true, '');
  const none = await solo.evaluate(async () => {
    const F = window.__fog, r = F.G.raid, { Render } = await import('/js/render/render.js'), ev = await import('/js/core/events.js'); let hooks = 0, calls = 0;
    const { Mates } = await import('/js/ui/matesui.js'), { Down } = await import('/js/ui/downui.js'), on = Render.onDrawn; Render.onDrawn = (f) => { hooks++; on(f); };
    for (const M of [Mates, Down]) for (const k of Object.keys(M)) if (typeof Object.getOwnPropertyDescriptor(M, k).value === 'function') { const f = M[k]; M[k] = function (...a) { calls++; return f.apply(this, a); }; }
    F.HUD.begin(r); for (let i = 0; i < 60; i++) F.HUD.update(r, 0.1);
    F.HUD.toggleMap(r); for (let i = 0; i < 5; i++) F.HUD.update(r, 0.1); F.HUD.toggleMap(r);
    for (const phase of ['down', 'cut', 'joined', 'alone', 'solo']) ev.emit('mate', { phase, a: r.player }); F.HUD.update(r, 0.1);
    return [r.party.length, hooks, calls, document.querySelectorAll('[class^="mt-"], [class*=" mt-"], [class^="hd-"], [class*=" hd-"], .hud-down, .hv-down').length, F.HUD._dbg().mates || F.HUD._dbg().down, document.querySelector('#hud').classList.contains('tc-slim'), [...document.querySelectorAll('#hud .ln')].length];
  });
  ok('alone: no element, no call, no word', none.join() === '1,0,0,0,,false,0', none);
  await solo.close();
} finally { await browser.close(); server.kill(); }

/** For the eye: how it looks in a fight, on the chart, and with the line gone. */
async function pictures(page, name) {
  const shot = async (what) => { await page.waitForTimeout(250); await page.screenshot({ path: dir + '/mates-' + name + '-' + what + '.png' }); };
  await page.evaluate(() => { const T = window.__t; T.begin(3, { line: { state: 'ok', rtt: 90 } }); T.put(0, -90, -60); T.put(1, 1200, -500); T.put(2, 70, 90); T.M[0].seenByPlayer = T.M[2].seenByPlayer = true; T.M[0].doing = 'heal'; T.M[0].hp = 170; T.M[1].down = true; T.emit('down', 1); T.emit('switch', 2, { s: T.r.switches[0] }); T.run(0.3); });
  await shot('play');
  await page.evaluate(() => { const T = window.__t; T.H.toggleMap(T.r); T.run(0.3); }); await shot('chart');
  await page.evaluate(() => { const T = window.__t; T.H.toggleMap(T.r); T.r.line = { state: 'cut', rtt: 0 }; T.M[1].down = false; T.M[1].silent = 5; T.M[2].away = true; T.emit('cut'); T.emit('lost', 1); T.run(0.3); }); await shot('cut');
}
console.log(bad ? bad + ' failed' : 'all passed');
process.exitCode = bad ? 1 : 0;
