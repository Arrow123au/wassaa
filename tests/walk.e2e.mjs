// Two real pages walk one map together (App.startParty, js/net/coraid.js), over a stand-in for claude.use('room') that takes 90 ms one way: they build
// the same world, see each other, hear each other's shots, the menu stops nothing, a page in the background is shown as such, one leaves through an
// exit and the other goes on, and when both are back in the hub nothing of it is left in the save. What belongs to the world (js/net/coworld.js) is
// tested elsewhere; as long as that file does not exist a stand-in is served in its place.
// Usage: node tests/walk.e2e.mjs [--port=9021] [--shots=dir]   (PASS/FAIL per check; exit 1 on failure)
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import { inBrowser } from './fakeroom.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => (process.argv.find((a) => a.startsWith('--' + k + '=')) || '--' + k + '=' + d).split('=')[1];
const PORT = Number(arg('port', 9021)), SHOTS = arg('shots', ''), ORIGIN = `http://localhost:${PORT}`, TILE = 32;
let fails = 0;
const check = (ok, name, info = '') => { if (!ok) fails++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  ' + info : '')); };

const server = spawn(process.execPath, [path.join(root, 'tools/serve.mjs'), String(PORT)], { cwd: root, stdio: 'ignore' });
process.on('exit', () => { try { server.kill(); } catch (e) { /* gone */ } });
for (const ev of ['uncaughtException', 'unhandledRejection']) process.on(ev, (e) => { console.log('FAIL crashed: ' + (e && e.message ? e.message.split('\n').slice(0, 3).join(' ') : e)); process.exit(1); });
const up = async () => { try { return (await fetch(ORIGIN + '/index.html')).ok; } catch (e) { return false; } };
for (let i = 0; i < 50 && !(await up()); i++) await new Promise((r) => setTimeout(r, 100));

const browser = await chromium.launch(), errors = [];
const ctx = await browser.newContext({ viewport: { width: 844, height: 390 } });
await ctx.addInitScript({ content: inBrowser({ latency: 90 }) });
if (!fs.existsSync(path.join(root, 'js/net/coworld.js'))) await ctx.route('**/js/net/coworld.js', (r) => r.fulfill({ contentType: 'text/javascript', body: `
  export const packWorld = (raid) => ({ t: raid.t, foes: [], later: [] });
  export class World { constructor(raid) { this.raid = raid; } show() {} hear() { return false; } lead() { this.raid.world = 'own'; } follow() { this.raid.world = 'shown'; } end() {} }` }));

async function open(name, w, h) {
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errors.push(name + ': ' + e.message));
  p.on('console', (m) => { if (m.type() === 'error') errors.push(name + ': ' + m.text()); });
  p.setDefaultTimeout(15000);
  await p.setViewportSize({ width: w, height: h });
  await p.goto(ORIGIN + '/index.html?dev=1&scene=hub', { waitUntil: 'load' });
  await p.waitForFunction(() => window.__fogBooted === true && window.__fog);
  return p;
}
const shot = async (p, name) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: path.join(SHOTS, 'walk-' + name + '.png') }); } };
/** Everything this browser keeps, and what the page has in hand. */
const kept = (p) => p.evaluate(() => JSON.stringify([Object.keys(localStorage).sort().map((k) => [k, localStorage.getItem(k)]), window.__fog.G.profile]));
/** Where he is, and where this page shows the other one. */
const places = (p) => p.evaluate(() => { const r = window.__fog.G.raid, o = r.party.find((a) => a.remote), at = (a) => ({ x: a.x, y: a.y, doing: a.doing, silent: a.silent, away: a.away, left: a.left, there: r.actors.includes(a) }); return { me: at(r.player), other: at(o), t: r.t, state: r.state, line: r.line }; });

const a = await open('A', 844, 390);
await a.evaluate(() => { const { G, save, give } = window.__fog; G.profile.flags.tutorial = false; G.profile.stats.raids = 4; give('medkit', 1); save(G.profile); });
const b = await open('B', 1180, 820), pages = [a, b];
for (const p of pages) await p.evaluate(async () => {
  const room = window.__room = await window.claude.use('room'), { on } = await import('/js/core/events.js');
  window.__heard = []; window.__over = [];
  for (const k of ['mate', 'shot', 'toss']) on(k, (e) => window.__heard.push([k, e.phase || '', e.a ? !!e.a.remote : null, e.exit || '']));
  return room.peers().length;
});
await a.waitForFunction(() => window.__room.peers().length === 2);
const seats = await a.evaluate(() => window.__room.peers().map((p) => p.peer)), go = { map: 'port', seed: 20261224, trial: true };       // A comes first in his own list
const hash = (p, o = {}) => p.evaluate((g) => window.__fog.App.partyHash(g), { ...go, party: 2, ...o });
const before = await Promise.all(pages.map(kept)), h = [await hash(a), await hash(b), await hash(b, { seed: 5 }), await hash(b, { map: 'nowhere' })];
check(h[0] > 0 && h[0] === h[1] && h[2] !== h[0] && h[3] === 0, 'both pages would build the same world, another seed another one, and nowhere is no place', h.join(' '));
check(await a.evaluate(() => !window.__fog.G.raid) && (await kept(a)) === before[0], 'working that out changes nothing');

// ------------------------------------------------------------------ together
const start = (p, me, raid = 7) => p.evaluate(([g, me]) => window.__fog.App.startParty({ ...g, me, room: window.__room }, (info) => window.__over.push({ ...info, screen: window.__fog.G.screen, raid: !!window.__fog.G.raid })),
  [{ ...go, seats, names: ['ミナト', 'シオ'], raid }, me]);
const begun = await Promise.all([start(a, 0), start(b, 1)]);
check(begun.every((x) => x === true) && !(await start(a, 0)), 'both begin at once, and nobody begins a second one meanwhile');
for (const p of pages) await p.waitForFunction(() => window.__fog.G.screen === 'raid' && window.__fog.G.raid.party.find((q) => q.remote).name && window.__fog.co.others[0].m.state);
await a.waitForTimeout(700);
let [pa, pb] = await Promise.all([places(a), places(b)]);
const off = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
check(off(pa.me, pb.other) < 8 && off(pb.me, pa.other) < 8, 'each stands where the other page shows him', off(pa.me, pb.other).toFixed(1) + ' and ' + off(pb.me, pa.other).toFixed(1) + ' px');
check(await b.evaluate(() => window.__fog.G.raid.party[0].name) === 'ミナト' && await a.evaluate(() => window.__fog.G.raid.party[1].name) === 'シオ', 'by the names of the room');
check(await a.evaluate(() => window.__fog.G.raid.trial && !document.querySelector('.coach.on, #coach.on')), 'a trial, and nobody explains the first raid');
await shot(a, 'a-start'); await shot(b, 'b-start');

/** A walks with the keys: where he can go is asked from the map. Both pages write down where he is, by the one clock of this computer. */
const way = await a.evaluate(() => {
  const r = window.__fog.G.raid, { player: p, map } = r, T = 32, tx = Math.floor(p.x / T), ty = Math.floor(p.y / T);
  const run = ([dx, dy]) => { let n = 0; while (n < 14 && map.walkable(tx + dx * (n + 1), ty + dy * (n + 1))) n++; return n; };
  return [['KeyD', 1, 0], ['KeyA', -1, 0], ['KeyS', 0, 1], ['KeyW', 0, -1]].map(([k, x, y]) => ({ k, x, y, n: run([x, y]) })).sort((q, w) => w.n - q.n)[0];
});
const note = (p, seat) => p.evaluate((s) => {
  const q = window.__fog.G.raid.party[s], l = window.__way = []; window.__noting = true;
  const step = () => { if (!window.__noting) return; l.push([performance.timeOrigin + performance.now(), q.x, q.y, q.moving ? 1 : 0]); requestAnimationFrame(step); }; step();
}, seat), noted = (p) => p.evaluate(() => { window.__noting = false; return window.__way; });
await Promise.all([note(a, 0), note(b, 0)]);
await a.keyboard.down(way.k); await a.waitForTimeout(700); await shot(b, 'b-walking'); await a.waitForTimeout(500); await a.keyboard.up(way.k); await a.waitForTimeout(900);
const late = 1000 * await b.evaluate(() => window.__fog.co.others[0].m.delay), [real, seen] = await Promise.all([noted(a), noted(b)]);
const at = (t) => { let i = real.length - 1; while (i > 0 && real[i][0] > t) i--; const [t0, x, y] = real[i], n = real[i + 1] || real[i], k = n[0] > t0 ? Math.min(1, Math.max(0, (t - t0) / (n[0] - t0))) : 0; return { x: x + (n[1] - x) * k, y: y + (n[2] - y) * k }; };
const middle = (l, q = 0.5) => l.sort((x, y) => x - y)[Math.floor(l.length * q)], walks = seen.filter((f) => f[3]), here = ([, x, y]) => ({ x, y });
const behind = walks.map((f) => off(here(f), at(f[0]))), aside = walks.map((f) => off(here(f), at(f[0] - late)));
// (a slow computer draws fewer frames, and in each of them he goes farther: 338 px a second are the most that coraid.js lets him go then)
const hops = seen.slice(1).filter((f, i) => off(here(f), here(seen[i])) > Math.max(12, 0.36 * (f[0] - seen[i][0]))).length;
[pa, pb] = await Promise.all([places(a), places(b)]);
check(way.n > 3 && off(pa.me, { x: real[0][1], y: real[0][2] }) > TILE && middle(behind) < 2 * TILE && off(pa.me, pb.other) < 3, 'he walks, and the other page sees him within two tiles',
  `${way.k} over ${way.n} tiles, ${middle(behind).toFixed(0)} px behind (95 of 100: ${middle(behind, 0.95).toFixed(0)}), at rest ${off(pa.me, pb.other).toFixed(1)} px`);
check(walks.length > 15 && hops === 0 && middle(aside, 0.95) < 24, 'on the way that he has gone, on his feet and without a jump', `${late.toFixed(0)} ms later, ${middle(aside, 0.95).toFixed(1)} px off it, ${walks.length} of ${seen.length} frames in motion, ${hops} jumps`);

// ------------------------------------------------------------------ shots
await a.evaluate(() => { window.__heard.length = 0; }); await b.evaluate(() => { window.__heard.length = 0; });
await a.mouse.move(700, 120); await a.mouse.down(); await a.waitForTimeout(400); await a.mouse.up(); await a.waitForTimeout(600);
const shots = (p, remote) => p.evaluate((r) => window.__heard.filter((e) => e[0] === 'shot' && e[2] === r).length, remote), fired = await shots(a, false), heard = await shots(b, true);
check(fired > 0 && fired === heard, 'every shot is heard once', fired + ' and ' + heard);

// ------------------------------------------------------------------ the menu stops nothing
const t0 = (await places(a)).t;
await a.keyboard.press('Escape'); await a.waitForSelector('#modal.on .dlg-title');
const menu = await a.evaluate(() => document.getElementById('modal').innerText.replace(/\s+/g, ' '));
await a.waitForTimeout(700); await shot(a, 'a-menu');
check(/メニュー/.test(menu) && /止まりません/.test(menu) && !/一時停止|残り/.test(menu) && (await places(a)).t > t0 + 0.6, 'the menu says that nothing stops, and nothing does', menu.slice(0, 90));
await a.locator('#modal button', { hasText: '戻る' }).click();
// ------------------------------------------------------------------ a page in the background (as far as a page can be told so from outside)
const hide = (p, on) => p.evaluate((v) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')); }, on);
await hide(b, true);
await a.waitForFunction(() => window.__fog.G.raid.party[1].away);
check(await b.evaluate(() => !document.querySelector('#modal.on')), 'in the background: the others see it, and no menu comes up');
await shot(a, 'a-away');
await hide(b, false);
await a.waitForFunction(() => !window.__fog.G.raid.party[1].away);
check((await a.evaluate(() => window.__heard.filter((e) => e[0] === 'mate').map((e) => e[1]).join())) === 'away,back', 'and that he is back');

[pa, pb] = await Promise.all([places(a), places(b)]);
check(Math.abs(pa.t - pb.t) < 1, 'one clock', (pa.t - pb.t).toFixed(2) + ' s');
// ------------------------------------------------------------------ one leaves through an exit, the other goes on
await a.evaluate(() => { const r = window.__fog.G.raid, e = r.extracts.find((x) => x.open); r.player.x = e.x + e.w / 2; r.player.y = e.y + e.h / 2; });
await b.waitForFunction(() => window.__fog.G.raid.party[0].left, null, { timeout: 20000 });
check(await b.evaluate(() => { const r = window.__fog.G.raid, m = window.__heard.filter((e) => e[0] === 'mate'); return r.state === 'play' && !r.actors.includes(r.party[0]) && m.length === 2 && m[0][1] === 'out' && m[0][3] !== '' && m[1][1] === 'alone'; }),
  'he is out: the other hears where and that nobody else is left, and goes on', await b.evaluate(() => JSON.stringify(window.__heard.filter((e) => e[0] === 'mate'))));
await shot(b, 'b-alone');
await a.waitForFunction(() => window.__over.length === 1);
const overA = await a.evaluate(() => window.__over[0]);
check(overA.how === 'out' && overA.exit !== '' && overA.t > 5 && !overA.alone && overA.screen === 'hub' && !overA.raid && overA.line.rtt > 150 && overA.line.rtt < 700 && overA.line.rate > 5, 'over: how, where, how long, and how good the line was', JSON.stringify(overA));
await a.waitForTimeout(300); await shot(a, 'a-back');
const t1 = (await places(b)).t; await b.waitForTimeout(1200);
check((await places(b)).t > t1 + 1, 'the raid of the other goes on');
await b.keyboard.press('Escape'); await b.waitForSelector('#modal.on .dlg-title'); await b.waitForTimeout(200); await shot(b, 'b-menu-alone');
check(/一人になっても、?止まりません/.test(await b.evaluate(() => document.getElementById('modal').textContent)), 'alone it does not stop either, and the menu says so');
await b.locator('#modal button', { hasText: 'レイドを抜ける' }).click(); await b.waitForFunction(() => /試し歩きをやめて/.test(document.getElementById('modal').textContent));
await b.waitForTimeout(200); await shot(b, 'b-leave');
await b.locator('#modal button', { hasText: '抜ける' }).click();
await b.waitForFunction(() => window.__over.length === 1);
const overB = await b.evaluate(() => window.__over[0]);
check(overB.how === 'quit' && overB.screen === 'hub' && !overB.raid, 'he leaves through the menu', JSON.stringify(overB));

// ------------------------------------------------------------------ nothing is left of it
await b.waitForTimeout(1500);
const after = await Promise.all(pages.map(kept));
check(after[0] === before[0] && after[1] === before[1] && JSON.parse(before[0])[0].some(([, v]) => v.length > 1000), 'the save is the same to the letter, on the device and in both pages');
check(await a.evaluate(() => window.__over.length === 1 && window.__room.peers().length === 2) && await b.evaluate(() => window.__over.length === 1), 'over came once, and the room is still there');

// ------------------------------------------------------------------ once more in the same room, and meanwhile the other tab plays with the save in earnest
const again = await Promise.all([start(a, 0, 8), start(b, 1, 8)]);
await b.waitForFunction(() => window.__fog.co?.others[0].m.state && window.__fog.G.raid.party[0].hp > 0);
await a.evaluate(() => window.__fog.G.raid.end('mia')); await a.waitForFunction(() => window.__fog.G.screen === 'hub' && window.__over.length === 2);
await a.evaluate(() => { window.__fog.G.profile.credits += 500; window.__fog.App.startRaid(); });
await a.waitForFunction(() => window.__fog.G.screen === 'raid' && !window.__fog.G.raid.trial && window.__fog.G.profile.inRaid); await b.waitForTimeout(500);
check(again.every((x) => x === true) && await b.evaluate(() => window.__fog.G.raid?.trial && window.__fog.G.raid.state === 'play' && !document.querySelector('#modal.on')), 'a second walk; that the other tab begins a real raid meanwhile does not disturb it');
await b.evaluate(() => window.__fog.G.raid.end('mia')); await b.waitForFunction(() => window.__over.length === 2 && document.querySelector('#modal.on .dlg-away'));
check(await start(b, 1, 9) === false, 'its end says so, and as long as the other tab plays no walk begins here');
await a.evaluate(() => window.__fog.G.raid.end('mia')); await b.waitForFunction(() => !document.querySelector('#modal.on'));
const [ca, cb] = await Promise.all(pages.map((p) => p.evaluate(() => [window.__fog.G.profile.credits, window.__fog.G.profile.stats.raids, !!window.__fog.G.profile.inRaid].join())));
check(ca === cb && JSON.parse(before[1])[1].stats.raids === 4 && cb.split(',')[1] === '5', 'and when it is home the save is that of the other tab', ca + ' and ' + cb);
check(errors.length === 0, 'no error on the console', errors.slice(0, 4).join(' | '));
await browser.close();
console.log(fails ? fails + ' failed' : 'all passed');
process.exit(fails ? 1 : 0);
