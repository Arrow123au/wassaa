// The whole way of three people with nothing replaced but the platform's room (tests/fakeroom.mjs): from the row on the 出撃 tab into one room, off
// together, through one raid out of which the leader goes home first so that somebody else has to lead on, and back into the room, twice. A phone held
// sideways (touch), an iPad (touch) and a computer (keyboard and mouse), on a line that is slow and uneven.
// What each part does by itself is tested elsewhere: coop.e2e.mjs (meeting), walk.e2e.mjs (two pages in a raid), mates.e2e.mjs (how the others look).
// node tests/together.e2e.mjs [--port=9051] [--shots=dir]    (PASS/FAIL per check; exit 1 on a failure)
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import { inBrowser } from './fakeroom.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => (process.argv.find((a) => a.startsWith('--' + k + '=')) || '--' + k + '=' + d).split('=')[1];
const PORT = Number(arg('port', 9051)), SHOTS = arg('shots', ''), ORIGIN = 'http://localhost:' + PORT, TILE = 32;
let fails = 0;
const check = (ok, name, info) => { if (!ok) fails++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (info === undefined ? '' : '  ' + (typeof info === 'string' ? info : JSON.stringify(info)))); };

const server = spawn(process.execPath, [path.join(root, 'tools/serve.mjs'), String(PORT)], { cwd: root, stdio: 'ignore' });
process.on('exit', () => { try { server.kill(); } catch (e) { /* gone */ } });
for (const ev of ['uncaughtException', 'unhandledRejection']) process.on(ev, (e) => { console.log('FAIL crashed: ' + (e && e.message ? e.message.split('\n').slice(0, 3).join(' ') : e)); process.exit(1); });
const up = async () => { try { return (await fetch(ORIGIN + '/index.html')).ok; } catch (e) { return false; } };
for (let i = 0; i < 50 && !(await up()); i++) await new Promise((r) => setTimeout(r, 100));

const browser = await chromium.launch(), errors = [];
const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true });
await ctx.addInitScript({ content: inBrowser({ latency: 110, jitter: 40 }) });
/** A page in the hub of somebody who has played before. The call sign is only in this page's hands: the three share one device here, and so one save. */
async function open(name, w, h) {
  const p = await ctx.newPage(); p.setDefaultTimeout(20000);
  p.on('pageerror', (e) => errors.push(name + ': ' + e.message)); p.on('console', (m) => { if (m.type() === 'error') errors.push(name + ': ' + m.text()); });
  await p.setViewportSize({ width: w, height: h });
  await p.goto(ORIGIN + '/index.html?dev=1&scene=hub', { waitUntil: 'load' });
  await p.waitForFunction(() => window.__fogBooted === true && window.__fog.G.screen === 'hub');
  await p.evaluate(async (n) => {
    const { G, Screens } = window.__fog, { on } = await import('/js/core/events.js');
    G.profile.flags.tutorial = false; G.profile.flags.callsign = n; G.profile.stats.raids = 7; G.profile.level = 9; G.profile.settings.vol = 0;
    window.__heard = []; on('mate', (e) => window.__heard.push([e.phase, e.a ? e.a.seat : null, e.exit || '']));
    Screens.refresh();
  }, name);
  await p.waitForFunction(() => !document.body.classList.contains('scr-fresh'));
  return p;
}
const act = (a) => '.coop [data-act="' + a + '"]', people = (p, n) => p.waitForFunction((k) => document.querySelectorAll('.co-places li:not(.none)').length === k, n);
const says = (p, re, ms = 9000) => p.waitForFunction((r) => new RegExp(r).test((document.querySelector('.coop')?.innerText || '').replace(/\s+/g, ' ')), re.source, { timeout: ms }).then(() => true, () => false);
const places = (p) => p.evaluate(() => [...document.querySelectorAll('.co-places li:not(.none)')].map((e) => e.querySelector('bdi').textContent + ' ' + e.querySelector('em').textContent).join());
/** The list as the three pages show it, once they have heard the last of each other. */
const agree = async () => { let l = []; for (let i = 0; i < 20 && !(i && l.every((x) => x === l[0])); i++) { if (i) await a.waitForTimeout(200); l = await Promise.all(three.map(places)); } return l; };
const text = (p) => p.evaluate(() => (document.querySelector('.coop')?.innerText || '').replace(/\s+/g, ' '));
const kept = (p) => p.evaluate(() => JSON.stringify([Object.keys(localStorage).sort().map((k) => [k, localStorage.getItem(k)]), window.__fog.G.profile]));
let nr = 0;
const shots = async (name) => { if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true }); const n = String(++nr).padStart(2, '0'); for (const [k, p] of Object.entries(all)) await p.screenshot({ path: path.join(SHOTS, `${n}-${name}-${k}.png`) }); };
const settled = (p) => p.waitForTimeout(350);                    // a sheet that has just come up takes no taps (kitui.js)

const a = await open('ナギサ', 844, 390), b = await open('ハヤテ', 820, 1180), c = await open('', 1280, 800), all = { phone: a, ipad: b, pc: c }, three = [a, b, c];
const before = await Promise.all(three.map(kept));

// ------------------------------------------------------------------ meeting
await a.tap('.dp-coop'); await a.waitForSelector(act('make')); await settled(a); await a.tap(act('make')); await a.waitForSelector('.co-places');
const code = await a.locator('.co-h .num').innerText();
await b.tap('.dp-coop'); await b.waitForSelector('.co-entry'); await settled(b); await b.tap('.co-entry'); await people(b, 2);                       // out of the list
await c.click('.dp-coop'); await c.waitForSelector('#co-code'); await settled(c); await c.fill('#co-code', code); await c.keyboard.press('Enter');  // with the code
await Promise.all(three.map((p) => people(p, 3)));
const lists = await agree();
check(lists.every((l) => l === lists[0]) && /^ナギサ まとめ役,ハヤテ 準備中,同業者\d 準備中$/.test(lists[0]), 'three in one room, one out of the list and one with the code', lists);
await a.tap('.co-map[data-map="cape"]'); await Promise.all([b, c].map((p) => p.waitForFunction(() => /鴎崎検疫岬/.test(document.querySelector('.co-to').textContent))));
await b.waitForTimeout(800); await b.tap(act('ready')); await c.click(act('ready'));                                                                // a yes counts only once he can have read what for
await a.waitForSelector(act('go') + ':not(:disabled)'); await shots('room'); await a.tap(act('go'));

// ------------------------------------------------------------------ one raid
const begun = (n) => Promise.all(three.map((p) => p.waitForFunction((k) => { const { G, co } = window.__fog; return G.screen === 'raid' && G.raid?.trial && co && co.others.length === 2 && co.others.every((o) => o.m.state) && co.link.raid === k; }, n)));
const t0 = Date.now(); await begun(1);
const state = (p) => p.evaluate(() => {
  const { G, co } = window.__fog, r = G.raid;
  return { seat: r.player.seat, seed: r.seed, map: r.map.def.id, world: r.world, t: r.t, names: r.party.map((q) => q.name), at: r.party.map((q) => [q.x, q.y]), foes: r.enemies.map((e) => (e && !e.dead && !e.left ? [Math.round(e.x), Math.round(e.y)] : null)), role: co.link.role };
});
await a.waitForTimeout(2600);
let [sa, sb, sc] = await Promise.all(three.map(state));
const apart = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
check(sa.seed === sb.seed && sb.seed === sc.seed && [sa, sb, sc].every((s) => s.map === 'cape') && [sa, sb, sc].map((s) => s.seat).sort().join('') === '012', 'all three are in the same raid, each at a place of his own', { seed: sa.seed, seats: [sa.seat, sb.seat, sc.seat], ms: Date.now() - t0 });
check(sa.world === 'own' && sb.world === 'shown' && sc.world === 'shown', 'and one of them leads', [sa.world, sb.world, sc.world]);
const foes = (x, y) => { let n = 0, far = 0; x.foes.forEach((f, i) => { const g = y.foes[i]; if (f && g) { n++; far = Math.max(far, apart(f, g)); } }); return { n, far: Math.round(far) }; };
const same = [foes(sa, sb), foes(sa, sc)];
check(same.every((s) => s.n > 8 && s.far < 4 * TILE), 'the enemies stand where the leader has them', same);
await shots('start');
/** The three run off, each in the direction in which there is most room, and look at each other. */
const way = (p) => p.evaluate(() => {
  const r = window.__fog.G.raid, { player: q, map } = r, tx = Math.floor(q.x / 32), ty = Math.floor(q.y / 32), run = ([dx, dy]) => { let n = 0; while (n < 20 && map.walkable(tx + dx * (n + 1), ty + dy * (n + 1))) n++; return n; };
  return [['KeyD', 1, 0], ['KeyA', -1, 0], ['KeyS', 0, 1], ['KeyW', 0, -1]].map(([k, x, y]) => [k, run([x, y])]).sort((u, v) => v[1] - u[1])[0][0];
});
const keys = await Promise.all(three.map(way)); await Promise.all(three.map((p, i) => p.keyboard.down(keys[i]))); await a.waitForTimeout(1500); await shots('running'); await Promise.all(three.map((p, i) => p.keyboard.up(keys[i]))); await a.waitForTimeout(1300);
const moved = [sa, sb, sc]; [sa, sb, sc] = await Promise.all(three.map(state));
const went = [sa, sb, sc].map((s, i) => Math.round(apart(s.at[s.seat], moved[i].at[s.seat]))), seen = [];
for (const s of [sa, sb, sc]) for (const o of [sa, sb, sc]) if (o !== s) seen.push(Math.round(apart(s.at[o.seat], o.at[o.seat])));
check(went.every((d) => d > 24) && Math.max(...seen) < 6, 'they run, and everybody stands on all pages at the same place', { went, off: seen });
check(Math.max(sa.t, sb.t, sc.t) - Math.min(sa.t, sb.t, sc.t) < 1.6, 'one clock', [sa.t, sb.t, sc.t].map((t) => +t.toFixed(2)));

// a panel: whoever switches it on is named on the other pages, and the exit opens for everybody
await c.evaluate(() => { const r = window.__fog.G.raid, s = r.switches[0]; const at = [[0, 1], [0, -1], [1, 0], [-1, 0]].find(([x, y]) => r.map.walkable(Math.floor(s.x / 32) + x, Math.floor(s.y / 32) + y)); r.player.x = s.x + at[0] * 32; r.player.y = s.y + at[1] * 32; });
await Promise.all([a, b].map((p) => p.waitForFunction((n) => { const r = window.__fog.G.raid, q = r.party[n], s = r.switches[0]; return Math.hypot(q.x - s.x, q.y - s.y) < 40; }, sc.seat)));      // (nobody else can be that quick: they have to see him there first)
await c.bringToFront(); await c.keyboard.down('KeyF');
const on = await Promise.all(three.map((p) => p.waitForFunction(() => window.__fog.G.raid.switches[0].on, null, { timeout: 12000 }).then(() => true, () => false))); await c.keyboard.up('KeyF');
const told = await Promise.all([a, b].map((p) => p.waitForFunction((n) => window.__heard.some((h) => h[0] === 'switch' && h[1] === n), sc.seat, { timeout: 5000 }).then(() => true, () => false))); await shots('panel');
check(on.every(Boolean) && told.every(Boolean), 'a panel that one has switched on is on for all, and the others are told who it was', [on, told]);

// ------------------------------------------------------------------ one goes home, and then the leader
const home = (p) => p.evaluate(() => { const r = window.__fog.G.raid, e = r.extracts.find((x) => x.kind === 'always' && x.open); r.player.x = e.x + e.w / 2; r.player.y = e.y + e.h / 2; });
await home(b); await b.waitForSelector('.co-how', { timeout: 30000 });
check(await says(b, /から脱出 歩いた時間 0:\d\d/) && /ナギサ 出撃中/.test(await places(b)), 'out through an exit: he is back in the room, sees how the line was and who is still out there', await text(b));
check((await Promise.all([a, c].map((p) => p.waitForFunction((s) => window.__heard.some((h) => h[0] === 'out' && h[1] === s && h[2]), sb.seat, { timeout: 8000 }).then(() => true, () => false)))).every(Boolean), 'and the others are told that he is out, and where');
await shots('one-home');
const step = await state(c); await a.bringToFront(); await a.keyboard.press('Escape'); await a.waitForSelector('#modal.on .dlg-title'); await a.locator('#modal button', { hasText: 'レイドを抜ける' }).click();
await a.waitForFunction(() => /試し歩きをやめて/.test(document.getElementById('modal').textContent)); await settled(a); await a.locator('#modal button', { hasText: '抜ける' }).last().click();
await a.waitForSelector('.co-how'); const led = await c.waitForFunction(() => window.__fog.G.raid.world === 'own', null, { timeout: 9000 }).then(() => true, () => false);
await c.waitForTimeout(150); const taken = await state(c); await c.waitForTimeout(2500); const later = await state(c);
const jump = foes(step, taken), alive = later.foes.filter((f, i) => f && taken.foes[i] && apart(f, taken.foes[i]) > 3).length;
check(led && later.t > taken.t + 1.5 && alive > 2, 'the leader has left: the last one leads now, and the enemies go on', { jump, moving: alive, t: [taken.t, later.t] });
check(/途中で抜けた/.test(await text(a)), 'he who left by the menu is told so', await text(a));
await c.bringToFront(); await shots('leader-gone'); await home(c); await c.waitForSelector('.co-how', { timeout: 30000 });
await Promise.all(three.map((p) => people(p, 3)));
await a.waitForFunction(() => !/出撃中/.test(document.querySelector('.co-places').innerText)); await shots('back');
const again = await agree();
check(again.every((l) => l === again[0]) && /^ナギサ まとめ役/.test(again[0]), 'all three are in the room again, and the maker is the same', again);
const line = await Promise.all(three.map((p) => p.evaluate(() => [...document.querySelectorAll('.co-walk dd')].map((e) => e.innerText.replace(/\s+/g, ' ')))));
check(line.every((l) => l.length === 3 && +l[0].match(/\d+/)?.[0] > 200 && +l[0].match(/\d+/)[0] < 5000), 'each of them sees how good his line was', line);      // (a busy computer answers late)

// ------------------------------------------------------------------ once more, until the time is up
await settled(b); await b.tap(act('ready')); await c.click(act('ready')); await a.waitForSelector(act('go') + ':not(:disabled)'); await a.tap(act('go')); await begun(2); await a.waitForTimeout(2500);
const second = await Promise.all(three.map(state));
check(second.every((s) => s.seed === second[0].seed) && second[0].seed !== sa.seed && second[0].world === 'own', 'the second walk leads through another night', [second.map((s) => s.seed), sa.seed]);
await Promise.all(three.map((p) => p.evaluate(() => { const r = window.__fog.G.raid; r.t = r.timeLimit - 6; })));                                    // on all pages: nobody follows a leader whose clock cannot be (js/net/coraid.js)
await Promise.all(three.map((p) => p.waitForSelector('.co-how', { timeout: 30000 })));
check((await Promise.all(three.map((p) => says(p, /時間切れ 歩いた時間/)))).every(Boolean), 'the time is up for all of them', await text(c));
await Promise.all(three.map((p) => people(p, 3))); await shots('time');
for (const p of [c, b, a]) { await settled(p); await p.locator(act('leave')).click(); if (await p.locator(act('out')).count()) await p.locator(act('out')).click(); await p.waitForSelector('#co-code'); }
for (const p of three) { await p.locator('.coop [data-close]').click(); await p.waitForFunction(() => !document.querySelector('.coop')); }

// ------------------------------------------------------------------ nothing is left of it
await a.waitForTimeout(1200);
const after = await Promise.all(three.map(kept));
check(after.every((s, i) => s === before[i]), 'the save is the same to the letter, on the device and in all pages');
check(await a.evaluate(async () => (await window.claude.use('room')).peers().every((p) => !Object.keys(p.presence).length)), 'and nothing of anybody is left in the lobby');
check(errors.length === 0, 'no error on the console', errors.slice(0, 4).join(' | ') || undefined);
await browser.close();
console.log(fails ? fails + ' failed' : 'all passed');
process.exit(fails ? 1 : 0);
