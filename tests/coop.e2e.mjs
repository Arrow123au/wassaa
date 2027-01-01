// 「仲間と出撃」 on two pages of one browser, with a stand-in for claude.use('room') (tests/fakeroom.mjs) and one for the raid itself
// (App.startParty, partyHash, partySeed and readyForRaid are replaced: only the meeting is on trial here).
//   touch  from the row on the 出撃 tab to the start on both pages and back into the room, twice; the call sign, the code, the invitation,
//          what closes the sheet and what only puts it aside
//   real   the same for real (本番): who chooses it and how all the others see it, what each page asks first (yes, no, after a while, never), what takes a
//          yes back, whose raid it is, and the way back
//   bar    the room without its sheet: the button in the header of the hub at every size of tests/hub.e2e.mjs and on every tab, with a finger, the keyboard and
//          the controller; what makes its dot; a raid of his own
//   line   where there is no line, or none for him, or one that takes long or never comes; the row before the first raid, and while his own raid is being made
//   keys   the same as touch with nothing but the keyboard
//   pad    the same with nothing but the controller, on a line that refuses rooms of their own; the ring gets to everything
//   looks  every state of the sheet at six sizes, as the maker of a room has it: nothing sticks out, is cut off, too small to read or to hit, and what one
//          waits for is in sight; guest   the same as a beginner has it who comes into somebody else's
//   gate   the crossing to the atoll: only for real, on the card of the one who leads; without it, and when it or he is gone
// node tests/coop.e2e.mjs [--port=9011] [--part=touch,real,bar,line,keys,pad,looks,guest,gate] [--shots=dir]    (PASS/FAIL per check; exit 1 on a failure)
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import { inBrowser } from './fakeroom.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => (process.argv.find((a) => a.startsWith('--' + k + '=')) || '--' + k + '=' + d).split('=')[1];
const PORT = Number(arg('port', 9011)), SHOTS = arg('shots', ''), PARTS = arg('part', 'touch,real,bar,line,keys,pad,looks,guest,gate').split(','), ORIGIN = 'http://localhost:' + PORT;
let passed = 0, fails = 0;
const checker = (part) => (ok, name, info) => { if (ok) passed++; else fails++; console.log((ok ? 'PASS ' : 'FAIL ') + part + ': ' + name + (ok || info === undefined ? '' : '  ' + (typeof info === 'string' ? info : JSON.stringify(info)))); };

const server = spawn(process.execPath, [path.join(root, 'tools/serve.mjs'), String(PORT)], { cwd: root, stdio: 'ignore' });
process.on('exit', () => { try { server.kill(); } catch (e) { /* gone */ } });
for (const ev of ['uncaughtException', 'unhandledRejection']) process.on(ev, (e) => { console.log('FAIL crashed: ' + (e && e.message ? e.message.split('\n').slice(0, 3).join(' ') : e)); process.exit(1); });
const up = async () => { try { return (await fetch(ORIGIN + '/index.html')).ok; } catch (e) { return false; } };
for (let i = 0; i < 50 && !(await up()); i++) await new Promise((r) => setTimeout(r, 100));
const browser = await chromium.launch(), errors = [];

// ------------------------------------------------------------------ in the page
/** How often the platform is asked for the line; a controller; where the ring can go. */
const HELP = `for (const f of ['getItem', 'setItem']) { const was = Storage.prototype[f]; Storage.prototype[f] = function (k, v) { return was.call(k === 'fogline.callsign' ? sessionStorage : this, k, v); }; }   // the pages of a test share one device: each keeps its own name
  window.__taps = []; addEventListener('click', (e) => { if (e.detail) window.__taps.push(e.timeStamp); }, true);
  window.__asked = 0; { const c = window.claude, use = c && c.use; if (use) c.use = (n) => { if (n === 'room') window.__asked++; return use(n); }; }
  window.__pad = { id: 'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })) };
  Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => [window.__padOn ? window.__pad : null, null, null, null] });
  // the directions to press to get the ring to a thing (null: there is no way, or the ring's thing has just been drawn anew); without one: what it cannot get to.
  // A thing it goes to is scrolled into sight (padnav.js bring), and from there the ways are others: so it is here, and all is put back at the end
  window.__ways = (sel) => {
    const N = window.__fog.PadNav; if (!N.root || !N.cur?.isConnected) return null;
    const all = N.things(), goal = sel && [...document.querySelectorAll(sel)].find((e) => all.includes(e)), q = [[N.cur, N.lane, []]], been = new Set([N.cur]);
    if (sel && !goal) return null;
    const was = [...N.root.querySelectorAll('.scroll')].map((e) => [e, e.scrollTop]), back = (r) => { for (const [e, y] of was) e.scrollTop = y; return r; };
    for (const [e, l, d] of q) { if (e === goal) return back(d); if (e !== N.cur) e.scrollIntoView({ block: 'nearest' }); for (const k of ['up', 'down', 'left', 'right']) { const to = N.way(e, k, l); if (to && !been.has(to[0])) { been.add(to[0]); q.push([to[0], to[1], [...d, k]]); } } }
    return back(sel ? null : all.filter((e) => !been.has(e)).map((e) => e.textContent.trim() || e.id));
  };`;
/** The raid, as far as the lobby knows it: another screen, the real line of a raid (js/net/link.js) in the same room, and over() when it is done. And what a page is asked before it. */
async function standIn([name, level]) {
  const { Link } = await import('./js/net/link.js'), { G, App, Screens } = window.__fog, p = G.profile;
  Object.assign(p.flags, { tutorial: false, callsign: name }); Object.assign(p.stats, { raids: 7 }); p.level = level; p.settings.vol = 0;
  window.__saves = 0; App.save = () => { window.__saves++; return true; };
  window.__walks = [];
  window.__asks = []; window.__may = async () => true; window.__next = 70000 + (name.charCodeAt(0) || 0);
  App.partyHash = (g) => { window.__asks.push('hash'); return (Math.imul(g.seed, 31) + g.map.length * 7 + g.party + (g.near ? 101 : 0) + (g.trial ? 0 : 1009)) >>> 0; };
  App.partySeed = (map) => { window.__asks.push('seed ' + map); return { seed: window.__next, near: true }; };
  App.readyForRaid = (map, lead) => { window.__asks.push('may ' + map + (map === 'atoll' ? (lead ? ' with' : ' without') + ' a card' : '')); return window.__may(map); };
  App.startParty = (go, over) => {
    window.__walks.push({ raid: go.raid, map: go.map, seed: go.seed, near: go.near, trial: go.trial, me: go.me, seats: go.seats, names: go.names, payer: go.payer }); App.show('title');
    const me = { x: 100 + go.me * 60, y: 100, face: 0, aim: 0, gait: 'stand', hp: 1, life: 'up', act: '', gun: 0, lamp: 0, laser: false, bleed: false, exit: null }, clock = () => performance.now() / 1000, at = clock();
    const link = new Link({ room: go.room, clock, seats: go.seats, me: go.me, raid: go.raid, size: [8000, 8000], say: (lead) => ({ me, look: {}, name: go.names[go.me], world: lead ? { t: clock() - at, foes: [], later: [] } : null }) }), beat = setInterval(() => link.frame(), 50);
    window.__back = (walk) => { clearInterval(beat); link.stop(); if (walk.page) G.screen = walk.page; if (walk.late) setTimeout(() => App.show('hub', 'deploy'), walk.late); else App.show('hub', 'deploy'); over(walk); };
    return true;
  };
  Screens.refresh();
}
/** What is wrong with the sheet (or the row) as it stands. */
function faults(sel) {
  const box = document.querySelector(sel), out = [], range = document.createRange(), lines = [], q = box.getBoundingClientRect(), name = (e) => e.tagName.toLowerCase() + '.' + e.className;
  if (q.left < -0.5 || q.top < -0.5 || q.right > innerWidth + 0.5 || q.bottom > innerHeight + 0.5) out.push('sticks out: ' + [q.left, q.top, q.right, q.bottom].map(Math.round));
  if (document.scrollingElement.scrollWidth > innerWidth + 1) out.push('the page is wider than the window');
  for (const e of box.querySelectorAll('.scroll')) if (e.scrollWidth > e.clientWidth + 1) out.push('scrolls sideways: ' + name(e));
  for (const e of box.querySelectorAll('.co-b')) if (e.classList.contains('more') !== e.scrollHeight - e.clientHeight - e.scrollTop > 6) out.push((e.classList.contains('more') ? 'fades out, though that is the end: ' : 'goes on below, and does not look like it: ') + name(e));
  for (const e of box.matches('button') ? [box] : box.querySelectorAll('button, input')) { const r = e.getBoundingClientRect(); if (r.width && (r.width < 43.5 || r.height < 43.5)) out.push('target ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' ' + name(e)); }
  const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), rows = new Map();
  while (walk.nextNode()) {
    const n = walk.currentNode, el = n.parentElement, s = n.data.trim(), size = parseFloat(getComputedStyle(el).fontSize);
    if (!s || !el.checkVisibility()) continue;
    if (size < 11.45) out.push(size + ' px "' + s.slice(0, 12) + '"');
    let block = el; while (block !== box && getComputedStyle(block).display === 'inline') block = block.parentElement;
    const scroll = el.closest('.co-b'), v = (scroll || box).getBoundingClientRect(), frame = el.closest('button, li, .co-top p, .co-walk, .co-none'), f = frame && frame.getBoundingClientRect();
    for (let i = 0; i < n.length; i++) {
      range.setStart(n, i); range.setEnd(n, i + 1);
      const r = range.getClientRects()[0]; if (!r || r.width < 0.5) continue;
      const mid = (r.top + r.bottom) / 2, l = rows.get(block) || []; if (!l.length) rows.set(block, l);
      if (l.length && Math.abs(l.at(-1).y - mid) < r.height * 0.6) l.at(-1).t += n.data[i]; else l.push({ y: mid, t: n.data[i] });
      if (r.left < v.left - 1 || r.right > v.right + 1 || (!scroll && (mid - size * 0.4 < v.top || mid + size * 0.4 > v.bottom))) { out.push('cut off "' + s.slice(0, 16) + '"'); break; }
      if (f && (r.left < f.left || r.right > f.right || mid - size * 0.4 < f.top || mid + size * 0.4 > f.bottom)) { out.push('"' + s.slice(0, 16) + '" hangs out of ' + name(frame)); break; }
      if (mid > v.top && mid < v.bottom) lines.push({ block, l: r.left, r: r.right, t: mid - size * 0.4, b: mid + size * 0.4, s });
    }
  }
  for (const l of rows.values()) if (l.length > 1 && ([...l.at(-1).t.trim()].length < 2 || l.slice(1).some((r) => /^[。、・）」！？ーッャュョ]/.test(r.t)))) out.push('ends badly: ' + l.map((r) => r.t).join('/'));
  lines.forEach((a, i) => { for (const b of lines.slice(i + 1)) if (a.block !== b.block && Math.min(a.r, b.r) - Math.max(a.l, b.l) > 2 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 2.5) out.push('"' + a.s.slice(0, 12) + '" over "' + b.s.slice(0, 12) + '"'); });
  return [...new Set(out)];
}
/** In sight without scrolling. */
const seen = (sel) => [...document.querySelectorAll(sel)].map((e) => { const r = e.getBoundingClientRect(), c = e.closest('.scroll, .dp-scroll'), v = c && getComputedStyle(c).display !== 'contents' ? c.getBoundingClientRect() : { top: 0, bottom: innerHeight }; return r.height > 0 && r.top >= v.top - 1 && r.bottom <= v.bottom + 1; });

// ------------------------------------------------------------------ the pages
/** People of a test share a context, and so a BroadcastChannel. */
async function town(net = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, permissions: ['clipboard-read', 'clipboard-write'] });
  ctx.setDefaultTimeout(12000); ctx.setDefaultNavigationTimeout(60000);
  await ctx.addInitScript({ content: inBrowser({ latency: 60, jitter: 25, ...net }) + HELP });
  return ctx;
}
async function open(ctx, w, h, name = '', level = 8) {
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errors.push(name + ': ' + e.message)); p.on('console', (m) => { if (m.type() === 'error') errors.push(name + ': ' + m.text()); });
  await p.setViewportSize({ width: w, height: h });
  await p.goto(ORIGIN + '/index.html?dev=1&scene=hub', { waitUntil: 'load' });
  await p.waitForFunction(() => window.__fogBooted === true && window.__fog.G.screen === 'hub', null, { timeout: 60000 });
  await p.evaluate(standIn, [name, level]);
  await p.waitForFunction(() => !document.body.classList.contains('scr-fresh'));
  return p;
}
const act = (a) => '.coop [data-act="' + a + '"]', mode = (t) => '.co-kind[data-v="' + t + '"]', text = (p) => p.evaluate(() => (document.querySelector('.coop')?.innerText || '').replace(/\s+/g, ' '));
const pouchRule = (p) => p.locator('.co-mode').evaluate((el) => el.innerText.replace(/\s/g, '').includes('セーフポーチは持ち込み専用'));
const says = (p, re, ms = 9000) => p.waitForFunction((r) => new RegExp(r).test((document.querySelector('.coop')?.innerText || '').replace(/\s+/g, ' ')), re.source, { timeout: ms }).then(() => true, () => false);
const places = (p) => p.evaluate(() => [...document.querySelectorAll('.co-places li:not(.none)')].map((e) => e.querySelector('bdi').textContent + ' ' + e.querySelector('em').textContent));
const people = (p, n, state = '') => p.waitForFunction(([n, s]) => { const l = [...document.querySelectorAll('.co-places li:not(.none)')]; return l.length === n && (!s || l.some((e) => e.className === s)); }, [n, state], { timeout: 12000 });
const step = (p) => p.evaluate(() => document.querySelector('.co-step').innerText.replace(/\s+/g, ' ')), walks = (p) => p.evaluate(() => window.__walks);
const shot = async (p, name) => { if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: path.join(SHOTS, name + '.png') }); };
const WALK = { how: 'out', exit: '渡し舟', t: 760, alone: false, line: { rtt: 182, rate: 11.2, gaps: 0, often: 0, gone: '', secs: 700 } };
const back = (p, w = {}) => p.evaluate((o) => window.__back(o), { ...WALK, ...w });
/** What is not in order with him. body: as the save has it; bare: nothing in his bags; dry: nothing in the gun either; loot: something from the last raid. {}: all is well */
const ills = (p, o) => p.evaluate(async (o) => {
  const P = window.__fog.G.profile, { newItem } = await import('./js/game/itemutil.js'), { autoPlace } = await import('./js/game/inventory.js'); window.__lo ??= structuredClone(P.loadout); P.loadout = structuredClone(window.__lo);
  const l = P.loadout, bags = [l.pockets, l.rig?.g, l.backpack?.g].filter(Boolean); P.body = o.body ? { hp: {}, frac: [], fr: 0, w: 100, e: 100, at: Date.now(), ...o.body } : null;
  if (o.bare) for (const g of bags) g.items = []; if (o.dry) for (const w of [l.primary, l.secondary]) if (w?.ld) w.ld.n = 0; if (o.loot) autoPlace(bags[0], newItem(o.loot));
}, o);
const ill = (p) => p.evaluate(() => document.querySelector('.own small')?.innerText || '');
/** So many cards for the atoll in his stash, and none anywhere else. */
const cards = (p, n) => p.evaluate(async (n) => {
  const P = window.__fog.G.profile, { takePass } = await import('./js/game/atoll.js'), { newItem } = await import('./js/game/itemutil.js'), { autoPlace } = await import('./js/game/inventory.js');
  while (takePass(P)); for (let i = 0; i < n; i++) if (!autoPlace(P.stash, newItem('key_atoll'))) throw new Error('no room for the card');
}, n);
const settled = (p) => p.waitForTimeout(330);                    // a sheet that has just come up takes no taps (kitui.js)
const calm = (p) => p.waitForTimeout(430);                       // the button that comes up under the finger takes no second half of a double tap (coopui.js AFTER)
/** 準備よし, from somebody who has read what the room is for now: whoever presses sooner after a change means what stood there before (coopui.js LOOK). */
const ready = async (p) => { await p.waitForTimeout(760); await p.tap(act('ready')); };
/** Two taps in the same place, as they come from a finger in a hurry. */
const twice = async (p, sel, gap) => { const r = await p.locator(sel).boundingBox(), x = r.x + r.width / 2, y = r.y + r.height / 2; await p.touchscreen.tap(x, y); await p.waitForTimeout(gap); await p.touchscreen.tap(x, y); return [x, y]; };
/** On a busy machine the second one comes later than it was sent: then it was no double tap for the page either, and the test has to make another one. */
const late = (p) => p.evaluate(() => window.__taps.at(-1) - window.__taps.at(-2) > 390);

/** Both have set off into the same raid, each at his own place. real: 本番 */
async function both(check, a, b, n, name, real = false) {
  await Promise.all([a, b].map((p) => p.waitForFunction((n) => window.__walks.length === n, n)));
  const [x, y] = [(await walks(a))[n - 1], (await walks(b))[n - 1]], { me, ...rest } = x, { me: other, ...same } = y;
  check(JSON.stringify(rest) === JSON.stringify(same) && me === 0 && other === 1 && x.seats.length === 2 && x.trial === !real && x.near === real && x.seed >= 1 && x.seed < 2 ** 31, name + ': both set off into the same raid, each at his own place', [x, y]);
  check(await a.evaluate(() => !document.querySelector('.coop')) && await b.evaluate(() => !document.querySelector('.coop')), name + ': the sheet makes way');
  return x;
}

// ------------------------------------------------------------------ touch
async function touch(check) {
  const ctx = await town(), a = await open(ctx, 390, 844), b = await open(ctx, 844, 390, 'ハヤテ');
  check(await a.evaluate(() => window.__asked === 0 && !document.querySelector('.dp-coop').disabled), 'the row is there, and the platform has not been asked for anything');
  await a.tap('.dp-coop'); await a.waitForSelector(act('make')); await settled(a);
  check(await a.evaluate(() => window.__asked) === 1, 'the line is asked for when the sheet is opened');
  // a hurried tap too many: under 「閉じる」 lies the button that begins a raid of his own, with all that he carries
  await a.evaluate(() => { window.__began = 0; const { App } = window.__fog; window.__own = App.startRaid; App.startRaid = () => { window.__began++; return Promise.resolve(false); }; });
  await a.setViewportSize({ width: 320, height: 568 }); await a.waitForTimeout(150);
  const reopen = async () => { await a.waitForTimeout(450); await a.waitForSelector('.dp-coop:not(:disabled)'); await a.tap('.dp-coop'); await a.waitForSelector(act('make') + ':not(:disabled)'); await settled(a); };
  for (const gap of [40, 150, 300]) {
    let at = await twice(a, '.coop [data-close]', gap); await a.waitForTimeout(120);
    for (let i = 0; i < 9 && await late(a); i++) { await a.evaluate(() => { window.__began = 0; }); await reopen(); at = await twice(a, '.coop [data-close]', gap); await a.waitForTimeout(120); }
    const under = await a.evaluate(([x, y]) => [!document.querySelector('.coop'), !!document.elementFromPoint(x, y).closest('.dp-go'), window.__began], at);
    check(under[0] && under[1] && under[2] === 0, 'closed by two taps ' + gap + ' ms apart: the second one begins no raid', under);
    if (gap === 300) { await a.waitForTimeout(450); await a.touchscreen.tap(...at); await a.waitForTimeout(60); check(await a.evaluate(() => window.__began) === 1, 'and half a second later the button does what it says'); await a.waitForSelector('.dp-go:not(:disabled)'); }
    await reopen();
  }
  await a.evaluate(() => { window.__fog.App.startRaid = window.__own; }); await a.setViewportSize({ width: 390, height: 844 }); await a.waitForTimeout(150);
  for (const gap of [60, 250, 600]) {                             // (making it takes a second: whoever taps once more in it is impatient, and has not changed his mind)
    await twice(a, act('make'), gap); const made = await a.waitForSelector('.co-places', { timeout: 6000 }).then(() => true, () => false);
    check(made, '「部屋を作る」 tapped twice, ' + gap + ' ms apart: there is a room, and 「やめる」 has not been pressed');
    if (!made) continue;
    await calm(a); await (gap < 400 ? twice(a, act('leave'), gap) : a.tap(act('leave'))); await a.waitForSelector('#co-code'); await calm(a); await calm(a);
    check(await a.locator('#co-code').count() === 1 && await a.locator('.co-places').count() === 0, 'and out of it, twice as well: no new one is made, and the sheet stays');
  }
  await a.evaluate(() => { window.__asked = 1; });
  check(/いまは開いている部屋がない/.test(await text(a)) && await a.locator('#co-name').inputValue() === '' && await a.locator('#co-name').getAttribute('placeholder') === '同業者', 'nobody there; the call sign is empty, and no name is suggested');
  // the call sign
  await a.fill('#co-name', '  ナギサ\u200b\u202e  <b>長い名前'); await a.locator('#co-name').blur();
  check(await a.evaluate(() => window.__fog.G.profile.flags.callsign) === 'ナギサ <b>長' && await a.evaluate(() => window.__saves === 0 && localStorage.getItem('fogline.callsign')) === 'ナギサ <b>長', 'a call sign is cleaned, cut at eight and kept, without a save of its own', await a.evaluate(() => window.__fog.G.profile.flags.callsign));
  await a.fill('#co-name', 'ナギサ'); await a.tap(act('make'));
  await a.waitForSelector('.co-places');
  const code = await a.locator('.co-h .num').innerText();
  check(/^[A-Z]\d[A-Z]{2}$/.test(code) && await a.evaluate(() => window.__fog.G.profile.flags.callsign) === 'ナギサ', 'typed and straight on to 「部屋を作る」: a room with a code, and the name counts', code);
  check(/仲間を待っている/.test(await step(a)) && await a.locator(act('go')).count() === 0, 'alone: he is told what he waits for, and the button is the invitation');
  // the invitation
  for (const [how, spoil] of [['through the clipboard', false], ['by hand where the clipboard is refused', true]]) {
    await a.evaluate((no) => { navigator.clipboard.writeText('').then(() => { if (no) navigator.clipboard.writeText = () => Promise.reject(new Error('no')); }); }, spoil); await a.waitForTimeout(60);
    await a.bringToFront(); await a.tap(act('copy'));
    // what the button says is gone after 2.5 s, which is not long on a busy machine: it is looked at first
    const said = await a.waitForFunction((s) => document.querySelector(s).innerText === '写した', act('copy'), { timeout: 2500 }).then(() => true, () => false), got = await a.evaluate(() => navigator.clipboard.readText()).catch((e) => String(e));
    check(got.endsWith('コード ' + code) && ['招待のリンク', 'claude.ai にログイン', '初めてなら、先に1回出撃する', '「仲間と出撃」'].every((s) => got.includes(s)) && !/ナギサ/.test(got) && got.length <= 200 && said, 'the invitation is copied ' + how + ', and the button says so', got);
  }
  await a.evaluate(() => { window.__copy = document.execCommand; document.execCommand = () => false; }); await a.tap(act('copy'));
  check(await says(a, /写せなかった。コードを仲間に伝える/) && await a.locator(act('copy')).innerText() === '招待の文を写す', 'refused altogether: it says what to do instead');
  check(/入れるのは、claude\.ai でこのゲームに招待され、最初のレイドを終えた人。 ?ほかのアプリを開くか画面が消えると、部屋から外れる。この画面に戻ると、また入る。/.test(await text(a)), 'alone he reads who can come at all, and what becomes of a phone that is put away', await text(a));
  await calm(a); await twice(a, act('leave'), 150);
  check(await says(a, /部屋を閉じますか？ 伝えたコードは使えなくなります。 戻る 部屋を閉じる/), 'somebody may have the code by now: closing the room is asked for', await text(a));
  await calm(a);
  await a.tap(act('stay')); check(await a.locator('.co-places').count() === 1 && await a.locator('.co-h .num').innerText() === code, 'and he may stay');
  // the other one finds the room
  await b.tap('.dp-coop'); await b.waitForSelector('.co-entry'); await settled(b);
  check(/ナギサ の部屋/.test(await text(b)) && (await text(b)).includes(code) && /1\/4人/.test(await text(b)), 'the room stands in the list of the other');
  await b.tap('.co-entry'); await people(b, 2); await people(a, 2);
  check((await places(a)).join() === 'ナギサ まとめ役,ハヤテ 準備中' && (await places(b)).join() === (await places(a)).join(), 'both see both', [await places(a), await places(b)]);
  check(await a.locator(act('go')).isDisabled() && /ハヤテの準備を待っている/.test(await step(a)) && /「準備よし」を押す/.test(await step(b)), 'he waits for the other, and says so; the other is told what to do');
  await a.tap('.co-map[data-map="refinery"]');
  check(await says(b, /潮見製油所 ナギサが決める/), 'where to: the maker decides, the other sees it');
  check(!await pouchRule(a) && !await pouchRule(b), 'no pouch restriction announced on a practice walk through the refinery');
  await ready(b); await people(a, 2, 'ready');
  await a.waitForSelector(act('go') + ':not(:disabled)');
  check(/ナギサの合図を待っている/.test(await step(b)) && /出撃できる/.test(await step(a)), 'ready: the one may set off, the other waits for his sign');
  await b.waitForTimeout(450); await b.tap(act('ready')); await a.waitForSelector(act('go') + ':disabled'); await b.waitForTimeout(450); await b.tap(act('ready')); await a.waitForSelector(act('go') + ':not(:disabled)');
  await a.tap(act('go'));
  const one = await both(check, a, b, 1, 'the first walk');
  check(one.map === 'refinery' && one.names.join() === 'ナギサ,ハヤテ', 'the map and the names arrive', one);
  // back, one after the other
  await b.waitForTimeout(600); await back(b, { exit: '北搬出門' }); await b.waitForSelector('.co-how');
  check(await says(b, /北搬出門から脱出 歩いた時間 12:40.*182 ミリ秒.*毎秒 11\.2 回.*0 回 回線は良い/), 'back: the sheet is there again, and says how the walk was', await text(b));
  check((await places(b)).join() === 'ナギサ 出撃中,ハヤテ 準備中' && /ナギサが戻るのを待っている|「準備よし」を押す/.test(await step(b)), 'the other is still out there', [await places(b), await step(b)]);
  await back(a, { how: 'quit', exit: '', t: 12, line: { rtt: 0, rate: 0, gaps: 0, often: 0, gone: '', secs: 0 } }); await people(a, 2); await people(b, 2, 'lead');
  check(/途中で抜けた 歩いた時間 0:12.*– ミリ秒.*短すぎて/.test(await text(a)), 'left at once: nothing is made up about the line', await text(a));
  check((await places(b)).join() === 'ナギサ まとめ役,ハヤテ 準備中' && await b.locator('.co-places .ready').count() === 0, 'nobody is ready any more, the maker is the same', await places(b));
  await settled(b); await b.tap(act('ready')); await a.waitForSelector(act('go') + ':not(:disabled)'); await a.tap(act('go'));
  const two = await both(check, a, b, 2, 'the second walk');
  check(two.raid === one.raid + 1 && two.seed !== one.seed, 'the second walk: another number, another world', [one, two]);
  await back(b, { line: { rtt: 190, rate: 11.8, gaps: 1, often: 0, gone: 'mine', secs: 400 } }); await people(b, 2, 'raid');
  check(await says(b, /190 ミリ秒.*1 回 回線が切れた。一緒に遊ぶのは難しい/), 'a line that has not come back is no good one, however fast it was', await text(b));
  await back(a, { line: { rtt: 190, rate: 11.8, gaps: 5, often: 1.2, gone: '', secs: 250 } }); await people(a, 2); await people(b, 2, 'lead'); await settled(a);
  check(await says(a, /5 回 回線が途切れる。一緒に遊ぶのは難しい/), 'more than one silence a minute', await text(a));
  await a.tap(mode(0)); await says(a, /装備も戦利品も本物/); check(await a.locator('.co-walk dl').count() === 0 && await a.evaluate(() => { const m = document.querySelector('.co-map').getBoundingClientRect(), b = document.querySelector('.co-b').getBoundingClientRect(); return m.top < b.bottom; }), 'for real the words about the walk are gone: they stood above the maps, and pushed them out of sight'); await calm(a); await a.tap(mode(1)); check(await says(a, /5 回 回線が途切れる/), 'and there again with the next 試し歩き'); await a.waitForTimeout(760);
  // the walk cannot begin on one of the two pages (App.startParty says no: this save plays in another tab)
  await b.evaluate(() => { const { App } = window.__fog; window.__start = App.startParty; App.startParty = () => false; });
  await settled(b); await b.tap(act('ready')); await a.waitForSelector(act('go') + ':not(:disabled)'); await a.tap(act('go')); await a.waitForFunction(() => window.__walks.length === 3);
  check(await says(b, /いまは出撃できない。別のタブで遊んでいないか確かめる .*ナギサ .*出撃中 ハヤテ 自分 準備中/), 'one who cannot begin just now stays, and is told why', await text(b));
  await b.evaluate(() => { window.__fog.App.startParty = window.__start; });
  await back(a, { alone: true, line: { rtt: 190, rate: 11.8, gaps: 0, often: 0, gone: 'his', secs: 250 } }); await people(a, 2); await people(b, 2, 'lead'); await settled(a);
  check(await says(a, /0 回 仲間の通信が途中で切れた。回線が悪いか、ページを閉じたか/) && await a.locator('.co-say.slow').count() === 1, 'the other one has gone without a word: that may mean two things', await text(a));
  // what takes the sheet away for a moment, and what closes it
  await a.touchscreen.tap(195, 20); await a.waitForTimeout(100);
  check(await a.locator('.co-places').count() === 1, 'in a room a tap on the dark closes nothing');
  const gone = await a.evaluate(() => { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); return document.querySelectorAll('.coop').length; });
  await a.waitForSelector('.co-places');
  check(gone === 0 && await a.locator('.co-h .num').innerText() === code, 'the game itself wants the dialogs away (another copy of the save): out of the way, and back in the same room');
  await a.evaluate(() => { window.__fog.App.confirm('別の話です。', 'はい', 'いいえ').then((v) => { window.__other = v; }); }); await a.waitForTimeout(700);
  check(await a.locator('.coop').count() === 0 && (await places(b)).length === 2, 'another dialog takes its place: the room goes on');
  await a.locator('#modal .btn').first().click(); await a.waitForSelector('.co-places');
  check(await a.locator('.co-h .num').innerText() === code && await a.evaluate(() => window.__other !== undefined), 'and the sheet comes back when it is answered');
  // out, and in again by the code
  await settled(b); await b.tap(act('leave'));
  check(await says(b, /部屋を出ますか？ 同じコードでまた入れます。/), 'leaving is asked for once');
  await calm(b); await b.tap(act('stay')); await calm(b); await b.tap(act('leave')); await b.tap(act('out')); await b.waitForSelector('#co-code'); await people(a, 1);
  await b.fill('#co-code', 'QQ'); await b.tap(act('code'));
  check(/コードは4文字。0・1・I・L・O は使わない/.test(await text(b)), 'half a code');
  await b.fill('#co-code', code[0] + '9ZZ'); await b.tap(act('code'));
  check(await says(b, /を探している/), 'a code that nobody has: it says that it looks');
  check(await says(b, /部屋が見つからない/), 'and that there is nothing');
  const wide = [...code.toLowerCase()].map((c) => String.fromCharCode(c.charCodeAt(0) + 0xfee0)).join('');                  // as a Japanese keyboard types it
  await b.fill('#co-code', ' ' + wide); await b.tap(act('code')); await people(b, 2);
  check(await b.locator('.co-h .num').innerText() === code, 'the code in wide small letters is the same code');
  await b.tap(act('leave')); await b.tap(act('out')); await b.waitForSelector('#co-code'); await people(a, 1);
  await b.fill('#co-code', code.slice(0, 2) + ' - ' + code.slice(2)); await b.tap(act('code')); await people(b, 2); check(true, 'and in two halves with a hyphen');
  await b.tap(act('leave')); await b.tap(act('out')); await b.waitForSelector('#co-code'); await people(a, 1);
  await b.fill('#co-code', 'FOGLINEの部屋で待っている。出撃の画面の「仲間と出撃」で、コード ' + code); await b.tap(act('code')); await people(b, 2);
  check(await b.locator('.co-h .num').innerText() === code, 'and the whole invitation pasted into the field does as well');
  // copied together with the link of the game: its address is full of what looks like a code
  const link = 'https://claude.ai/artifact/2WwbtreCuGxsjiBQ4qWpBh', words = await a.evaluate(() => navigator.clipboard.readText()), found = [];
  for (const s of [link + '\n' + words, words + '\n' + link, code.toLowerCase() + ' ' + link, link + ' ' + code]) {
    await b.tap(act('leave')); await b.tap(act('out')); await b.waitForSelector('#co-code'); await people(a, 1); await b.fill('#co-code', s); await calm(b); await b.tap(act('code')); await people(b, 2); found.push(await b.locator('.co-h .num').innerText());
  }
  check(words.endsWith('コード ' + code) && found.every((c) => c === code) && found.length === 4, 'the link beside it, before or after, does not get in the way', [words, found]);
  await b.tap(act('leave')); await b.tap(act('out')); await b.waitForSelector('#co-code'); await people(a, 1); await b.touchscreen.tap(420, 6); await b.waitForTimeout(200);
  check(await b.locator('.coop').count() === 0 && await b.evaluate(() => !document.getElementById('modal').classList.contains('on')), 'in the list a tap on the dark closes the sheet');
  // a raid of his own begins all the same, with the sheet open: the room is given up, and nothing lies over the raid
  await b.tap('.dp-coop'); await b.waitForSelector('.co-entry'); await settled(b); await b.tap('.co-entry'); await people(b, 2); await people(a, 2);
  await b.evaluate(() => window.__fog.App.show('title')); await b.waitForFunction(() => !document.querySelector('.coop')); await people(a, 1);
  await b.evaluate(() => window.__fog.App.show('hub', 'deploy')); await b.waitForTimeout(600);
  check(await b.locator('.coop').count() === 0, 'he is somewhere else: the sheet goes, the others see him go, and it does not come back by itself');
  await a.tap(act('leave')); await a.tap(act('out')); await a.waitForSelector('#co-code'); await a.locator('.coop [data-close]').tap(); await a.waitForTimeout(250);
  const rest = await a.evaluate(async () => (await window.claude.use('room')).peers().map((p) => Object.keys(p.presence).length));
  check(rest.every((n) => n === 0), 'closed: nothing of either is left in the lobby', rest);
  // the room that was not there yet: the note goes when it stands in the list
  await b.tap('.dp-coop'); await b.waitForSelector('#co-code'); await settled(b); await b.fill('#co-code', 'K7QM'); await b.tap(act('code')); await says(b, /部屋が見つからない/);
  await a.evaluate(async () => { const { Lobby } = await import('./js/net/lobby.js'), was = Lobby.prototype.newCode; Lobby.prototype.newCode = function () { Lobby.prototype.newCode = was; return 'K7QM'; }; });
  await a.tap('.dp-coop'); await a.waitForSelector(act('make') + ':not(:disabled)'); await settled(a); await a.tap(act('make')); await a.waitForSelector('.co-places');
  await b.waitForSelector('.co-entry');
  check(await b.waitForFunction(() => !/見つからない/.test(document.querySelector('.coop').textContent), null, { timeout: 7000 }).then(() => true, () => false), '「見つからない」 goes when the room stands in the list');
  await ctx.close();
}

// ------------------------------------------------------------------ for real
async function real(check) {
  const ctx = await town(), a = await open(ctx, 390, 844, 'ナギサ'), b = await open(ctx, 390, 844, 'ハヤテ');
  const asks = (p) => p.evaluate(() => window.__asks.splice(0).join()), goes = act('go') + ':not(:disabled)', chosen = (p) => p.evaluate(() => [...document.querySelectorAll('.co-kind')].map((e) => e.getAttribute('aria-pressed')).join());
  /** What his page answers from now on when he wants to set off for real: at once, when the test says so (__say), never, or what he presses himself. */
  const may = (p, how) => p.evaluate((h) => { window.__may = { yes: async () => true, no: async () => false, later: () => new Promise((r) => { window.__say = r; }), ask: () => window.__fog.App.confirm('弾がありません。\nこのまま出撃しますか？', '出撃する', 'やめる') }[h]; }, how);
  const none = async () => (await places(a)).join() === 'ナギサ まとめ役,ハヤテ 準備中' && await b.locator('.co-places .ready').count() === 0;
  // the first room ever made on this device is for nothing, and then it is what he chose last
  await a.tap('.dp-coop'); await a.waitForSelector(act('make') + ':not(:disabled)'); await settled(a); await a.tap(act('make')); await a.waitForSelector('.co-places');
  check(await chosen(a) === 'false,true' && await says(a, /本番 試し歩き 装備は減らず、何も持ち帰れない。回線を確かめられる/) && await a.locator('.co-sky').count() === 0, 'the first room of all is a 試し歩き, and it says what that is', await text(a));
  await a.tap(mode(0)); check(await says(a, /装備も戦利品も本物。倒れて助けが間に合わなければ、持ち込んだ装備を失う/) && await chosen(a) === 'true,false', '本番: one line says what is at stake');
  await calm(a); await a.tap(act('leave')); await a.waitForSelector('#co-code'); await calm(a); await calm(a); await a.tap(act('make')); await a.waitForSelector('.co-places');
  check(await chosen(a) === 'true,false', 'the next room is what he chose last', await text(a));
  // how the other one sees it
  await b.tap('.dp-coop'); await b.waitForSelector('.co-entry'); await settled(b);
  check(/ナギサ の部屋 本番 ?霧浜港湾地区/.test(await text(b)), 'the list says that it is for real', await text(b));
  await b.tap('.co-entry'); await people(b, 2); await people(a, 2);
  const hub = await a.evaluate(async () => (await import('./js/game/intel.js')).commsIntel(window.__fog.G.profile, 'port').forecast), sky = (p) => p.evaluate(() => document.querySelector('.co-sky')?.innerText.replace(/\s+/g, ''));
  check(await says(b, /本番 装備も戦利品も本物/) && await b.locator('.co-kind').count() === 0 && await b.waitForSelector('.co-sky').then(() => true) && await sky(b) === '天候' + hub && await sky(a) === '天候' + hub, 'he reads that it is for real, and what the hub of the maker says about the weather, in the same words', [hub, await sky(a), await sky(b)]);
  await a.evaluate(() => { window.__fog.G.profile.hideout.comms = 3; }); const sure = await a.evaluate(async () => (await import('./js/game/intel.js')).commsIntel(window.__fog.G.profile, 'port').forecast);
  check(/（確定）$/.test(sure) && await b.waitForFunction((t) => document.querySelector('.co-sky').innerText.replace(/\s+/g, '') === '天候' + t, sure).then(() => true, () => false), 'and that it is certain, when his radio is good enough', [sure, await sky(b)]);
  check(await asks(a) === '' && await asks(b) === '', 'nobody has been asked anything yet, and no raid has been looked up');
  // what is not in order with him: alone the 出撃 tab says it beside its own button, and that lies under the sheet. Here it stands on the way there: the two that weigh most
  const LOOT = await a.evaluate(async () => { const { ITEMS } = await import('./js/data/items.js'), { deployNotes } = await import('./js/game/profile.js'); return Object.values(ITEMS).find((d) => d.type === 'valuable' && d.w === 1 && d.h === 1).id; });
  for (const p of [a, b]) {
    const got = [];
    for (const o of [{}, { body: { frac: ['legL'], w: 20 } }, { body: { hp: { legL: 0.01 } }, bare: true }, { loot: LOOT }, { bare: true, dry: true, loot: LOOT }, { body: { e: 10 } }, {}]) { await ills(p, o); await p.waitForTimeout(330); got.push(await ill(p)); }
    check(got.join() === ',骨折・渇き,重傷・医薬品なし,戦利品あり,弾切れ,空腹,', 'what is not in order stands on the button that leads to it, and goes when it is put right', got);
  }
  await ills(b, { body: { frac: ['legL'] } }); await b.waitForSelector('.own'); await calm(b); await b.tap('.own'); await b.waitForSelector('.hub-room:not([hidden])'); await b.evaluate(() => window.__fog.Screens.refresh()); check(/骨折したまま/.test(await b.locator('.dp-state.warn').innerText()), 'there he is where he can see to it', await b.locator('.dp-state').innerText()); await b.waitForTimeout(500); await b.tap('.hub-room'); await b.waitForSelector('.co-places'); await settled(b);
  await a.tap(mode(1)); check(await b.waitForFunction(() => !document.querySelector('.own') && document.querySelector('.co-is.trial'), null, { timeout: 4000 }).then(() => true, () => false), 'for a 試し歩き nothing of it matters'); await calm(a); await a.tap(mode(0)); await b.waitForSelector('.own'); await ills(b, {}); await b.waitForFunction(() => !document.querySelector('.own')); await b.waitForTimeout(760); await asks(a); await asks(b);
  // 準備よし: his own page is asked first
  await may(b, 'later'); await b.tap(act('ready'));
  check(await says(b, /出撃できるか確かめている… 拠点に戻る 確かめている… 本番・霧浜港湾地区/), 'it takes a while, and the button says so', await text(b));
  for (let i = 0; i < 2; i++) { await b.waitForTimeout(600); await b.tap(act('ready'), { force: true }); }
  check(await asks(b) === 'may port' && await none(), 'it takes no second press, and nobody counts him as ready');
  await b.evaluate(() => window.__say(false)); check(await says(b, /いまは出撃できない。別のタブで遊んでいないか確かめる/) && await none(), 'no, without a word: then the sheet says something');
  await may(b, 'ask'); await ready(b); await b.waitForSelector('.dlg-msg'); await b.waitForTimeout(700);
  check(await b.locator('.coop').count() === 0 && await none() && await a.locator('.co-places .home').count() === 0 && await b.locator('.hub-room:not([hidden])').count() === 0, 'what he is asked stands where the sheet was; the room goes on, and he is not at his gear', await places(a));
  await b.locator('#modal .btn').first().tap(); await b.waitForSelector('.co-places'); await b.waitForTimeout(300); check(await none() && await b.locator('.co-top p').count() === 0, 'he thinks better of it: not ready, and he need not be told');
  await ready(b); await b.waitForSelector('.dlg-msg'); await b.locator('#modal .btn').last().tap(); await people(a, 2, 'ready'); check(await says(b, /ナギサの合図を待っている 拠点に戻る 準備を取り消す 本番・霧浜港湾地区/), 'yes: ready, and the button still says for what', await text(b));
  // what he has said yes to is not what the maker wants now
  await a.tap('.co-map[data-map="refinery"]'); check(await says(b, /行き先が変わった。もう一度準備よしを押す/) && await none(), 'another map: his 準備 is taken back, and he is told');
  check(await pouchRule(a) && await pouchRule(b), 'both see that the refinery safe is only for what they bring');
  await may(b, 'later'); await ready(b); await says(b, /確かめている/); await a.tap('.co-map[data-map="port"]'); check(await says(b, /行き先が変わった/) && await b.locator(act('ready')).getAttribute('aria-disabled') === null, 'the map changes while he is being asked');
  await b.evaluate(() => window.__say(true)); await b.waitForTimeout(700); check(await none(), 'and the yes that comes afterwards is for nothing');
  check(!await pouchRule(a) && !await pouchRule(b), 'both see the restriction lifted back at the port');
  await may(b, 'yes'); await ready(b); await people(a, 2, 'ready'); await asks(b);
  await a.tap(mode(1)); check(await says(b, /試し歩きに変わった。もう一度準備よしを押す/) && await none() && await b.locator('.co-sky').count() === 0, 'another mode: the same');
  await ready(b); await people(a, 2, 'ready'); check(await asks(b) === '', 'for a 試し歩き nobody is asked');
  await a.tap(mode(0)); check(await says(b, /本番に変わった。もう一度準備よしを押す/) && await none(), 'nobody slips from a 試し歩き into a 本番');
  await a.waitForTimeout(450); await a.tap(mode(1)); await b.waitForSelector('.co-is.trial'); await b.waitForTimeout(760); await asks(b);
  // (from inside the page: on a busy machine a tap from here comes when he has long read it)
  const quick = b.evaluate(() => new Promise((done) => { const eye = setInterval(() => { if (!document.querySelector('.co-is.real')) return; clearInterval(eye); document.querySelector('.coop [data-act="ready"]').click(); done(); }, 20); }));
  await a.tap(mode(0)); await quick; await b.waitForTimeout(600); check(await asks(b) === '' && await none() && await says(b, /本番に変わった/), 'a finger that was already on its way when it became real has not said yes to that', await text(b));
  // another copy of the save
  await ready(b); await people(a, 2, 'ready'); await b.evaluate(() => { const { G } = window.__fog; G.profile = structuredClone(G.profile); });
  check(await says(b, /セーブが変わった。もう一度準備よしを押す/) && await people(a, 2, 'busy').then(none, () => false), 'another copy of the save: the yes was one of the old one'); await ready(b); await people(a, 2, 'ready');
  // another tab of his browser, in the same room, has said yes after him: only one of them can go (oneraid.js; what takes the turn is App.readyForRaid, which is a stand-in here)
  const turn = (own) => b.evaluate(async (own) => { const { takeTurn } = await import('/js/core/oneraid.js'); if (own) await takeTurn(); else navigator.locks.request('fogline.turn', { steal: true }, () => new Promise(() => {})).catch(() => {}); }, own);
  await turn(true); await b.waitForTimeout(300); check(await b.locator('.co-places li.ready').count() > 0 && !/別のタブ/.test(await text(b)), 'his own turn: nothing is said of it');
  await turn(false); check(await says(b, /別のタブで準備した。ここで遊ぶなら、もう一度準備よしを押す/) && await people(a, 2, 'busy').then(none, () => false), 'another tab has said yes: this one is not ready any more, and it says why'); await turn(true); await ready(b); await people(a, 2, 'ready'); check(!/別のタブ/.test(await text(b)), 'and pressing once more takes the turn back');
  // the maker: his own page first, and nobody else hears of it before
  await asks(a); await asks(b); await may(a, 'later'); await a.waitForSelector(goes); await a.tap(act('go')); check(await says(a, /出撃できるか確かめている… 拠点に戻る 確かめている…/), 'the maker is asked as well'); await a.waitForTimeout(600); await a.tap(act('go'), { force: true }); await a.waitForTimeout(700);
  check(await asks(a) === 'may port' && await asks(b) === '' && /ナギサの合図を待っている/.test(await step(b)), 'once, and before anybody else is; no raid has been looked up yet');
  await a.evaluate(() => window.__say(false)); check(await says(a, /いまは出撃できない/), 'no: nobody sets off'); await may(a, 'yes'); await a.waitForSelector(goes); await a.waitForTimeout(450); await a.tap(act('go'));
  const one = await both(check, a, b, 1, 'for real', true), [x, y] = [await asks(a), await asks(b)];
  check(one.seed === await a.evaluate(() => window.__next) && one.map === 'port' && x === 'may port,seed port,hash' && y === 'hash', 'it is the next raid of the maker, looked up only now', [one, x, y]);
  // back from it: the room is there, the sheet only where he has asked for it on the page of the result
  await b.waitForTimeout(600); await b.evaluate(() => window.__back({ how: 'raid', back: false, page: 'result', late: 4000 })); await b.waitForSelector('.hub-room:not([hidden])'); await b.waitForTimeout(700);
  check(await b.locator('.coop').count() === 0 && (await b.locator('.hub-room').innerText()).includes(await a.evaluate(() => window.__walks.length && '人')), 'back in the hub after the page of the result, and only the bar says that there is a room', await b.locator('.hub-room').innerText());
  await b.bringToFront(); await byPad(b)('down'); check(await b.waitForFunction(() => window.__fog.PadNav.cur?.matches('.hub-room'), null, { timeout: 3000 }).then(() => true, () => false), 'and there the ring starts, not on what takes him out alone', await b.evaluate(() => window.__fog.PadNav.cur?.outerHTML.slice(0, 90))); await b.evaluate(() => { window.__padOn = false; });
  await a.evaluate(() => window.__back({ how: 'raid', back: true, late: 1200, note: 'shore' })); await a.waitForSelector('.co-places'); await people(a, 2, 'home');
  check(/環礁へは渡れなかった。装備もカードキーも元のまま/.test(await a.evaluate(() => document.querySelector('.co-top').textContent)), 'a crossing that was called off: the room says why he is back, for it covers the line at the edge of the hub', await a.evaluate(() => document.querySelector('.co-top').textContent));
  check((await places(a)).join() === 'ナギサ まとめ役,ハヤテ 準備中' && await a.locator('.co-how').count() === 0 && /拠点/.test(await a.locator('.co-places .home').innerText()) && await chosen(a) === 'true,false', 'the one who wanted the room sees it, with the other one at his gear, and no word about a walk', await text(a));
  // a question that another dialog has pushed away is never answered
  await b.tap('.hub-room'); await b.waitForSelector('.co-places'); await settled(b); await may(b, 'ask'); await b.tap(act('ready')); await b.waitForSelector('.dlg-msg'); await b.evaluate(() => { window.__fog.App.confirm('別の話です。', 'はい', 'いいえ'); }); await b.waitForTimeout(400);
  await b.locator('#modal .btn').first().tap(); await b.waitForSelector('.co-places'); check(await says(b, /確かめている…/), 'a question pushed away by another dialog');
  check(await says(b, /いまは出撃できない/, 20000) && await none(), 'is a no after a while, and he can press again'); await may(b, 'yes'); await ready(b); await people(a, 2, 'ready');
  await ctx.close();
}

// ------------------------------------------------------------------ the crossing
/** To the atoll (js/game/atoll.js): only for real, and on the card of the one who leads. How it looks at every size, who is asked what, and what happens when the card or the leader is gone. */
async function gate(check) {
  const { ctx, a, every } = await stage(check, 'ナギサ', 8), b = await open(ctx, 390, 844, 'ハヤテ'), GATE = '.co-map.gate', goes = act('go') + ':not(:disabled)';
  const asks = (p) => p.evaluate(() => window.__asks.splice(0).join()), small = () => a.locator(GATE + ' small').innerText(), sizes = SIZES.slice(0, 5);
  await cards(a, 0); await a.tap('.dp-coop'); await a.waitForSelector(act('make') + ':not(:disabled)'); await settled(a); await a.tap(act('make')); await a.waitForSelector('.co-places');
  check(await a.locator(GATE).isDisabled() && await small() === 'カードキーが必要', 'without a card nobody chooses the atoll, and it says why', await small()); await every(a, 'no card for the crossing', FOOT);
  await cards(a, 2); await a.waitForFunction((s) => /本番のみ/.test(document.querySelector(s).innerText), GATE); check(await a.locator(GATE).isDisabled(), 'nor for a 試し歩き');
  await a.tap(mode(0)); await a.waitForSelector(GATE + ':not(:disabled)'); check(await small() === 'カードキー 2枚', 'for real, and with a card: there it is', await small());
  await b.tap('.dp-coop'); await b.waitForSelector('.co-entry'); await settled(b); await b.tap('.co-entry'); await people(b, 2); await people(a, 2);
  await cards(b, 1); await a.tap(GATE); check(await says(b, /遠凪環礁 ナギサが決める カードキー まとめ役の1枚で全員が渡れる/), 'the others see where it goes, and whose card pays for it', await text(b));
  check(await a.locator(GATE).getAttribute('aria-pressed') === 'true' && await a.locator(mode(1)).isDisabled() && /遠凪環礁は本番のみ。倒れて助けが間に合わなければ、装備を失う/.test(await text(a)) && /カードキー 1枚で全員が渡れる/.test(await text(a)), 'he sees that one card takes them all, and that nobody can try it out', await text(a));
  check(/ポーチは持込専用/.test(await text(a)) && /ポーチは持込専用/.test(await text(b)), 'the crossing: both see that the pouch is for what they bring');
  await every(a, 'the crossing, as its leader has it', ALL); await every(b, 'the crossing, as a guest has it', ALL); await b.setViewportSize({ width: 390, height: 844 }); await a.setViewportSize({ width: 390, height: 844 });
  await asks(a); await asks(b); await ready(b); await a.waitForSelector(goes); check(await asks(b) === 'may atoll without a card' && await asks(a) === '', 'the guest is asked whether he comes along, and that costs him no card');
  // the card is gone while all wait for the sign: sold, or used on another device
  await cards(a, 0); check(await says(a, /カードキーがない。行き先を変える/) && await a.waitForFunction((s) => document.querySelector(s).disabled, act('go'), { timeout: 4000 }).then(() => true, () => false), 'the card is gone: he is told, and nobody sets off', await step(a));
  await every(a, 'the leader has no card any more', FOOT, '.coop', sizes); await a.setViewportSize({ width: 390, height: 844 });
  await cards(a, 1); await a.waitForSelector(goes); check(await small() === 'カードキー 1枚', 'and with one again it goes on');
  await a.evaluate(() => { window.__may = () => new Promise((r) => { window.__say = r; }); }); await calm(a); await a.tap(act('go')); await a.waitForFunction(() => window.__say); await a.evaluate(() => window.__say(false));
  check(await says(a, /いまは出撃できない。カードキーがあるか、別のタブで遊んでいないか確かめる/), 'his page cannot begin: it may be for the card', await text(a)); await every(a, 'he cannot begin, for whatever reason', FOOT, '.coop', sizes); await a.setViewportSize({ width: 390, height: 844 });
  await a.evaluate(() => { window.__may = async () => true; }); await asks(a); await calm(a); await a.waitForSelector(goes);
  await a.tap(act('go')); const one = await both(check, a, b, 1, 'the crossing', true), said = [await asks(a), await asks(b)];
  check(one.map === 'atoll' && one.payer === 0 && /^may atoll with a card,/.test(said[0]) && /seed atoll/.test(said[0]) && !/may/.test(said[1]), 'the leader is asked about his card at the last moment, and both know who pays', [one, said]);
  // back, and the leader goes away: whoever leads now has to have a card himself
  await Promise.all([back(a, { how: 'mia', exit: '' }), back(b, { how: 'mia', exit: '' })]); await people(a, 2); await people(b, 2); await calm(a); await a.waitForTimeout(400);
  await cards(b, 0); await a.tap(act('leave')); await a.tap(act('out')); await a.waitForSelector('#co-code'); await b.waitForSelector(GATE);
  check(await says(b, /カードキーがない。行き先を変える/) || await b.locator('.co-map[aria-pressed="true"]').getAttribute('data-map') !== 'atoll', 'the room is his now, and he has no card', await text(b));
  await b.waitForTimeout(760); await b.tap('.co-map[data-map="port"]'); check(await says(b, /仲間を待っている/) && await b.locator(GATE).isDisabled(), 'he chooses another place', await text(b));
  await b.tap(act('leave')); await b.waitForSelector(act('out') + ', #co-code'); if (await b.locator(act('out')).count()) await b.tap(act('out')); await b.waitForSelector('#co-code');
  // from the hub: whoever stands before the crossing with a card gets a room for it, for real, whatever he has chosen last; without one the first map
  await cards(a, 0); await a.evaluate(() => { window.__fog.G.profile.flags.map = 'atoll'; }); await calm(a); await calm(a); await a.tap(act('make')); await a.waitForSelector('.co-places');
  check(await a.locator(GATE).getAttribute('aria-pressed') === 'false' && await a.locator('.co-map[data-map="port"]').getAttribute('aria-pressed') === 'true', 'his card is used: a room for the first map', await text(a));
  await a.tap(act('leave')); await a.waitForSelector('#co-code'); await calm(a); await calm(a); await cards(a, 1); await a.tap(act('make')); await a.waitForSelector('.co-places');
  check(await a.locator(GATE).getAttribute('aria-pressed') === 'true' && await a.locator(mode(0)).getAttribute('aria-pressed') === 'true', 'with a card the room is for the atoll at once', await text(a));
  await ctx.close();
}

// ------------------------------------------------------------------ the room without its sheet
const HUB = [[844, 390], [844, 390, 'notch'], [667, 375], [640, 360], [568, 320], [390, 844], [360, 640], [320, 568], [841, 701], [1124, 781], [713, 1026], [1280, 800], [1371, 771], [1600, 812]], TABS = ['deploy', 'stash', 'hideout', 'trade', 'tasks', 'records', 'settings'];
/** What the bar does to the header, which has none of these faults without it: it can be hit, lies over nothing, and pushes nothing out or together. */
function crowd() {
  const bar = document.querySelector('.hub-room'), hub = bar.closest('.hub'), head = hub.querySelector('.hub-head'), r = bar.getBoundingClientRect(), name = (e) => '.' + e.className.toString().split(' ')[0];
  const look = () => {
    const out = [], all = [...head.children, ...hub.querySelectorAll('.hub-main, .hub-tabs, .hub-brand')].filter((e) => e.checkVisibility() && e.getBoundingClientRect().width).map((e) => [name(e), e.getBoundingClientRect()]);
    all.forEach(([n, a], i) => { for (const [m, b] of all.slice(i + 1)) if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1.5) out.push(n + ' over ' + m); });
    for (const e of head.children) if (e.checkVisibility() && e.scrollWidth > e.clientWidth + 1 && e.clientWidth) out.push('cut off: ' + name(e));
    if (head.scrollWidth > head.clientWidth + 1) out.push('the header runs over');
    return out;
  };
  const out = bar.contains(document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2)) ? look() : ['something lies over it', ...look()];
  bar.style.display = 'none'; hub.classList.remove('in-room'); const was = look(); bar.style.display = ''; hub.classList.add('in-room');
  return out.filter((x) => !was.includes(x));
}
async function bar(check) {
  const { ctx, a, g, enter, every } = await stage(check, 'ナギサ', 45), there = '.hub-room:not([hidden])', dot = there + ' > i', line = async () => (await a.locator(there).innerText()).replace(/\s+/g, '');
  await a.evaluate(() => { const { App } = window.__fog, was = App.sfx; window.__heard = []; App.sfx = (n) => { window.__heard.push(n); return was(n); }; Object.assign(window.__fog.G.profile, { credits: 12345678 }); window.__fog.Screens.refresh(); });
  const heard = () => a.evaluate(() => window.__heard.splice(0));
  check(await a.locator('.hub-room').count() === 0 && await a.locator('.in-room').count() === 0, 'without a room there is no bar');
  await a.evaluate(async () => { const { Lobby } = await import('./js/net/lobby.js'), was = Lobby.prototype.newCode; Lobby.prototype.newCode = function () { Lobby.prototype.newCode = was; return 'M8WW'; }; });      // as wide as a code can be
  await a.tap('.dp-coop'); await a.waitForSelector(act('make') + ':not(:disabled)'); await settled(a); await a.tap(act('make')); await a.waitForSelector('.co-places'); const code = await a.locator('.co-h .num').innerText();
  check(await a.locator(there).count() === 0, 'nor under the sheet');
  await enter('b', code, { n: '霧の中の案内人八', d: 0, q: 15 }); await enter('c', code, { n: 'ハヤテ', d: 1, q: 15 }); await people(a, 3); await a.waitForTimeout(500);
  // a hurried second tap: under 「拠点に戻る」 lies what begins a raid of his own
  await a.evaluate(() => { window.__began = 0; const { App } = window.__fog; window.__own = App.startRaid; App.startRaid = () => { window.__began++; return new Promise((r) => { window.__done = r; }); }; });
  await a.setViewportSize({ width: 320, height: 568 }); await a.waitForTimeout(150); await twice(a, act('base'), 150); await a.waitForSelector(there); await a.waitForTimeout(200);
  check(await line() === '部屋' + code + '3人' && await a.locator('.coop').count() === 0 && await a.evaluate(() => window.__began === 0 && !document.querySelector('.dlg-msg')), '「拠点に戻る」, tapped twice: the bar says which room and how many are in it, and nothing else has been pressed', await line());
  // his card and his charts do nothing with others: they stand aside and say so, and the button that starts a raid names no card
  const slips = () => a.evaluate(() => [[...document.querySelectorAll('.dp-slip .sl-row')].map((e) => e.classList.contains('off') + e.querySelector('small').textContent.replace(/\s+/g, '')).join(), !!document.querySelector('.dp-go-pouch')].join('|'));
  await a.evaluate(async () => { const P = window.__fog.G.profile, { newItem } = await import('./js/game/itemutil.js'), { autoPlace } = await import('./js/game/inventory.js'), { layCard } = await import('./js/game/slips.js'), card = newItem('fc_wall2'); for (const it of [card, newItem('tc_p03')]) autoPlace(P.stash, it); layCard(P, card); P.flags.map = 'port'; window.__fog.Screens.refresh(); });
  check(await slips() === 'true1人のときだけ,true1人のときだけ|false', 'a card on the table and a chart: in a room it says that they are for somebody alone', await slips());
  await a.evaluate(() => { const P = window.__fog.G.profile; P.stash.items = P.stash.items.filter((e) => !/^(fc|tc)_/.test(e.it.id)); P.slips.laid = ''; window.__fog.Screens.refresh(); });
  // every size, every tab
  for (const [w, h, how] of HUB) {
    await a.setViewportSize({ width: w, height: h }); await a.evaluate((n) => { for (const [k, v] of [['l', 47], ['r', 47], ['b', 21]]) document.documentElement.style.setProperty('--safe-' + k, n ? v + 'px' : ''); dispatchEvent(new Event('resize')); }, how === 'notch');
    const bad = [];
    for (const tab of TABS) {
      await a.evaluate((t) => { document.querySelector('.hub-tab[data-tab="' + t + '"]').click(); }, tab); await a.waitForTimeout(70);
      bad.push(...(await a.evaluate(crowd)).map((x) => tab + ': ' + x), ...(await a.evaluate(faults, '.hub-room')).map((x) => tab + ': ' + x));
      if (['deploy', 'stash', 'trade'].includes(tab)) await shot(a, 'bar-' + tab + '-' + w + 'x' + h + (how || ''));
    }
    await a.evaluate(() => { document.querySelector('.hub-tab[data-tab="deploy"]').click(); }); await a.waitForTimeout(60); await a.evaluate(() => { document.querySelector('.dp-edit').click(); }); await a.waitForSelector('.has-back'); await a.waitForTimeout(80);
    // with a way back in the header; and where nothing can be saved, which it says in words
    for (const lost of ['', '保存できない']) { await a.evaluate((t) => { const c = document.querySelector('.hub-cloud'); c.classList.toggle('lost', !!t); c.querySelector('.cloud-tx').textContent = t; }, lost); bad.push(...(await a.evaluate(crowd)).map((x) => 'with a way back' + (lost && ', ' + lost) + ': ' + x)); }
    await shot(a, 'bar-back-' + w + 'x' + h + (how || ''));
    check(!bad.length, 'the bar at ' + w + 'x' + h + (how ? ' with a notch' : '') + ', on every tab', bad.slice(0, 6));
  }
  // with the controller, from wherever the ring is
  await byPad(a)('down');
  for (const [w, h] of [[844, 390], [390, 844], [1280, 800]]) {
    await a.setViewportSize({ width: w, height: h }); const lost = [];
    for (const tab of TABS) {
      await a.evaluate((t) => { window.__padOn = true; Object.assign(window.__pad.buttons[13], { value: 1, pressed: true }); document.querySelector('.hub-tab[data-tab="' + t + '"]').click(); }, tab); await frames(a); await a.evaluate(() => Object.assign(window.__pad.buttons[13], { value: 0, pressed: false })); await a.waitForTimeout(200);
      if (!await a.waitForFunction(() => window.__ways('.hub-room'), null, { timeout: 2500 }).then((x) => x.jsonValue(), () => null)) lost.push(tab);
    }
    check(!lost.length, 'the ring gets to the bar at ' + w + 'x' + h + ' from every tab', lost);
  }
  await a.evaluate(() => { window.__padOn = false; document.querySelector('.hub-tab[data-tab="stash"]').click(); }); await a.setViewportSize({ width: 390, height: 844 }); await a.waitForTimeout(300);
  // the dot, and what one hears of it
  check(await a.locator(dot).count() === 0, 'nobody waits for him: no dot'); await heard();
  await enter('b', code, { r: 1, m: 'port' }); await a.waitForSelector(dot); await a.waitForTimeout(600); check(!(await heard()).includes('signal'), 'one waits for him, and the other has not been ready for so long that he may go without him: a dot, and nothing to hear');
  await enter('c', code, { r: 1, m: 'port' }); await a.waitForFunction(() => window.__heard.includes('signal')); await a.waitForTimeout(600); const told = await heard();
  check(told.filter((x) => x === 'signal').length === 1 && /仲間が待っている/.test(await a.locator(there).getAttribute('aria-label')), 'all the others are ready: a dot, and one signal to hear', told);
  await every(a, 'the bar with its dot', [there], '.hub-room', SIZES);
  await enter('b', code, { r: null, m: null }); await a.waitForFunction((s) => !document.querySelector(s), dot); check(true, 'and none any more when one of them has thought better of it');
  // back to the sheet: the same room, wherever he was
  await a.setViewportSize({ width: 390, height: 844 }); await a.tap(there); await a.waitForSelector('.co-places'); check(await a.locator('.co-h .num').innerText() === code && await a.locator(there).count() === 0 && await a.evaluate(() => document.querySelector('#scr-hub').dataset.tab) === 'stash', 'the bar brings the sheet back, over the tab he is on');
  await settled(a); await a.tap(act('base')); await a.waitForSelector(there);
  // a raid of his own
  await a.evaluate(() => { document.querySelector('.hub-tab[data-tab="deploy"]').click(); }); await a.waitForTimeout(450); await a.tap('.dp-go'); await a.waitForSelector('.dlg-msg');
  check(/^部屋を出て、一人で出撃しますか？$/.test((await a.locator('.dlg-msg').innerText()).trim()) && await a.evaluate(() => window.__began) === 0, 'a raid of his own: he is asked first'); await shot(a, 'bar-alone'); check(await a.evaluate(() => document.activeElement?.innerText) === 'やめる', 'and a hasty second press does not take him out of the room');
  await a.locator('#modal .btn').first().tap(); await a.waitForTimeout(500); check(await a.evaluate(() => window.__began) === 0 && await line() === '部屋' + code + '3人' && !(await a.locator('.dp-go').isDisabled()), 'he thinks better of it: he is still in the room');
  await a.tap('.dp-go'); await a.waitForSelector('.dlg-msg'); await a.locator('#modal .btn').last().tap(); await a.waitForFunction(() => window.__began === 1);
  check(await a.locator('.hub-room').isDisabled() && await a.locator('.dp-coop').isDisabled() && await a.evaluate(() => { const b = document.querySelector('.hub-room'); b.disabled = false; b.click(); b.disabled = true; return !document.querySelector('.coop'); }), 'while it is being made neither the bar nor the row opens anything');
  await a.evaluate(() => window.__done(false)); await a.waitForSelector('.dp-go:not(:disabled)'); await a.waitForTimeout(300); check(!(await a.locator('.hub-room').isDisabled()) && await line() === '部屋' + code + '3人', 'nothing came of it: the room is still his');
  await a.tap('.dp-go'); await a.waitForSelector('.dlg-msg'); await a.locator('#modal .btn').last().tap(); await a.waitForFunction(() => window.__began === 2); await a.evaluate(() => { window.__fog.App.show('title'); window.__done(true); });
  await a.waitForFunction(() => !document.querySelector('.in-room')); await a.evaluate(() => window.__fog.App.show('hub', 'deploy')); await a.waitForTimeout(500); check(await a.locator(there).count() === 0 && await a.locator('.coop').count() === 0 && await a.locator('.dp-go').isEnabled(), 'it has begun: he is out of the room, and nothing of it is left in the header');
  // out of the room without having asked for it
  await a.evaluate(async () => { const r = await window.claude.use('room'), was = r.join; r.join = async (n) => (window.__room = await was.call(r, n)); });
  await a.tap('.dp-coop'); await a.waitForSelector(act('make') + ':not(:disabled)'); await settled(a); await a.tap(act('make')); await a.waitForSelector('.co-places'); await calm(a); await a.tap(act('base')); await a.waitForSelector(there);
  await a.evaluate(() => { window.__room.presence = () => Promise.reject(new Error('no')); }); const out = await a.waitForFunction((s) => /部屋から外れた/.test(document.querySelector(s)?.textContent), there, { timeout: 25000 }).then(() => true, () => false);
  check(out && await a.locator(dot).count() === 1, 'nobody hears him any more: the bar says that he is out of the room', await line()); await every(a, 'out of the room', [there], '.hub-room', SIZES);
  await a.setViewportSize({ width: 390, height: 844 }); await a.tap(there); check(await says(a, /つながらない。少し待って、もう一度試す/) && await a.locator('#co-code').count() === 1, 'and the sheet why'); await settled(a); await a.locator('.coop [data-close]').tap(); await a.waitForTimeout(300); check(await a.locator(there).count() === 0, 'closed: no bar any more');
  // his save begins anew (初期化), with the bar or with the sheet: the first raid of a save is one of his own, so he is out of the room, the others see him go, and the row is shut
  for (const how of ['bar', 'sheet']) {
    await a.evaluate(() => { const p = window.__fog.G.profile; p.stats.raids = 7; p.flags.tutorial = false; window.__fog.Screens.refresh(); }); await a.waitForTimeout(450); await a.tap('.dp-coop'); await a.waitForSelector(act('make') + ':not(:disabled)'); await settled(a); await a.tap(act('make')); await a.waitForSelector('.co-places');
    const id = 'new-' + how; await enter(id, await a.locator('.co-h .num').innerText(), { n: 'ハヤテ', d: 1, q: 15 }); await people(a, 2); const sees = (n) => g.waitForFunction(([id, n]) => window.who[id].in.peers().filter((p) => !p.sameTab && p.presence.c).length === n, [id, n], { timeout: 6000 }).then(() => true, () => false), before = await sees(1);
    if (how === 'bar') { await calm(a); await a.tap(act('base')); await a.waitForSelector(there); }
    const done = a.evaluate(() => window.__fog.App.resetSave()); await a.waitForSelector('.dlg-msg'); await a.waitForTimeout(500); await a.locator('#modal .btn', { hasText: '初期化する' }).tap(); await done;
    const gone = await a.waitForFunction(() => !document.querySelector('.in-room, .hub-room:not([hidden]), .coop'), null, { timeout: 6000 }).then(() => true, () => false); const left = await sees(0);
    check(gone && before && left && await a.locator('.dp-coop').isDisabled() && /最初のレイドを終えると使える/.test(await a.locator('.dp-coop').innerText()), '初期化, with the ' + how + ': he is out of the room, and the others see him go', [gone, before, left]);
  }
  await ctx.close();
}

// ------------------------------------------------------------------ the line
async function line(check) {
  // where there is no line, before the first raid, and a line that never opens
  const none = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  await none.goto(ORIGIN + '/index.html?scene=hub', { waitUntil: 'load' }); await none.waitForFunction(() => window.__fogBooted === true && document.querySelector('.dp-go'));
  check(await none.locator('.dp-coop').count() === 0 && await none.locator('.dp.crew').count() === 0, 'outside claude.ai there is no such row, and nothing has moved for it');
  await none.context().close();
  const shy = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }); await shy.addInitScript({ content: 'window.claude = { use: async () => null };' + HELP });
  const c = await open(shy, 390, 844);
  await c.evaluate(() => { window.__fog.G.profile.stats.raids = 0; window.__fog.Screens.refresh(); });
  check(await c.locator('.dp-coop').isDisabled() && /最初のレイドを終えると使える/.test(await c.locator('.dp-coop').innerText()), 'before the first raid it is closed, and says when it opens');
  await c.evaluate(() => { window.__fog.G.profile.stats.raids = 1; window.__fog.Screens.refresh(); }); await c.tap('.dp-coop');
  check(await says(c, /この開き方では使えない/) && await c.locator('.coop button').count() === 1, 'no line: it says why, and offers nothing else');
  await shot(c, 'looks-barred'); await shy.close();
  // a line there is, but not for this person: signed out, or not invited. And one that is still on its way, as in every page that has just opened
  await Promise.all([{ deny: true }, { late: 8000 }, { late: 6e4 }, { mute: true }].map(async (net) => {
    const cx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }); await cx.addInitScript({ content: (net.mute ? 'window.claude = { use: (n) => (n === "room" ? new Promise(() => {}) : Promise.resolve(null)) };' : inBrowser(net)) + HELP });
    const e = await open(cx, 390, 844);
    await e.tap('.dp-coop'); await e.waitForSelector('.coop');
    if (net.deny) check(await says(e, /この開き方では使えない.*招待してもらい/) && await e.locator('.coop button').count() === 1, 'a line, but not for him: the same words, and not that he should reload');
    else if (net.late > 3e4) check(await says(e, /つないでいる/) && await says(e, /つながらない。少し待って、もう一度試す/, 24000) && await e.locator('.coop [data-act="make"]').isDisabled(), 'a line that is there and never opens: after a while it says so', await text(e));
    else if (net.mute) check(await says(e, /^仲間と出撃 つないでいる… 時間がかかっている。claude\.ai にログインしているか、招待されて開いたかを確かめる。 閉じる$/, 12000) && await e.evaluate(faults, '.coop').then((l) => !l.length), 'the platform says nothing at all: what may be the reason', await text(e));
    else check(await says(e, /つないでいる/) && await e.locator('.coop [data-act="make"]').isDisabled() && await says(e, /いまは開いている部屋がない/, 24000) && !(await e.locator('.coop').innerText()).includes('つな') && !(await e.locator('.coop [data-act="make"]').isDisabled()), 'the line is on its way: it says so, and then there is one');
    if (net.deny || net.mute) for (const [w, h] of [[320, 568], [568, 320], [844, 390]]) { await e.setViewportSize({ width: w, height: h }); await e.waitForTimeout(120); const bad = await e.evaluate(faults, '.coop'); check(!bad.length, 'without a line, at ' + w + 'x' + h, bad); await shot(e, 'line-' + (net.deny ? 'barred' : 'late') + '-' + w + 'x' + h); }
    await cx.close();
  }));
  // while his raid is being made the row does nothing: the raid would begin under the sheet
  const own = await town(), d = await open(own, 390, 844);
  await d.evaluate(() => { window.__fog.App.startRaid = () => new Promise((done) => { window.__done = done; }); });
  await d.tap('.dp-go'); await d.waitForSelector('.dp-go:disabled');
  const off = [await d.locator('.dp-coop').isDisabled(), await d.evaluate(() => { document.querySelector('.dp-coop').disabled = false; document.querySelector('.dp-coop').click(); return !document.querySelector('.coop'); })];
  await d.evaluate(() => { window.__fog.Screens.refresh(); }); off.push(await d.locator('.dp-coop').isDisabled());
  await d.evaluate(() => window.__done(false)); await d.waitForSelector('.dp-go:not(:disabled)'); await d.waitForTimeout(60); off.push(!(await d.locator('.dp-coop').isDisabled()));
  check(off.every(Boolean), 'while his own raid is being made the row is shut, and open again when nothing came of it', off);
  await own.close();
}

// ------------------------------------------------------------------ keys and pad
const IX = { cross: 0, circle: 1, up: 12, down: 13, left: 14, right: 15 }, KEY = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', cross: 'Enter', circle: 'Escape' };
const pause = (ms) => new Promise((r) => setTimeout(r, ms)), HASTE = 120;      // ms between two presses in a hurry
const frames = (p) => p.evaluate(() => new Promise((r) => { let k = 2; const f = () => (k-- > 0 ? requestAnimationFrame(f) : r()); f(); }));
/** One press; and two in a hurry (twice), of which the second does not wait until the page has done with the first: on a busy machine it would come far too late. */
const byKey = (p) => Object.assign(async (b) => { await p.keyboard.press(KEY[b]); await p.waitForTimeout(40); }, {
  async twice() {
    const line = await p.context().newCDPSession(p), enter = () => ['keyDown', 'keyUp'].map((type) => line.send('Input.dispatchKeyEvent', { type, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, ...(type === 'keyDown' && { text: '\r', unmodifiedText: '\r' }) }));
    const first = enter(); await pause(HASTE); await Promise.all([...first, ...enter()]); await line.detach(); await p.waitForTimeout(40);
  },
});
const byPad = (p) => Object.assign(async (b) => { for (const v of [1, 0]) { await p.evaluate(([i, v]) => { window.__padOn = true; Object.assign(window.__pad.buttons[i], { value: v, pressed: v > 0 }); }, [IX[b], v]); await p.waitForFunction(() => window.__fog.Pad.state.used); await frames(p); } }, {
  twice: () => p.evaluate(async ([i, ms]) => {
    const looked = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r)));                                 // the game looks at the pad once a frame
    const hit = async () => { for (const v of [1, 0]) { Object.assign(window.__pad.buttons[i], { value: v, pressed: v > 0 }); await looked(); } }, at = performance.now();
    await hit(); await new Promise((r) => setTimeout(r, at + ms - performance.now())); await hit();
  }, [IX.cross, HASTE]),
});
/** The ring to a thing, and press. */
async function press(check, p, hit, sel, go = () => hit('cross')) {
  await p.waitForSelector(sel + ':not(:disabled)');
  for (let i = 0; i < 12; i++) {                                 // what comes and goes in the sheet may push it off the way
    const way = await p.evaluate((s) => window.__ways(s), sel);
    if (way && !way.length) { await go(); return true; }
    if (!way) await p.waitForTimeout(80); else await hit(way[0]);
  }
  check(false, 'the ring gets to ' + sel, await p.evaluate(() => window.__fog.PadNav.cur?.outerHTML.slice(0, 120)));
  return false;
}
async function hands(check, ctx, hit, size, name) {
  const a = await open(ctx, ...size, 'ナギサ'), b = await open(ctx, 390, 844, 'ハヤテ'), do_ = hit(a);
  const lost = async (where) => { const r = await a.waitForFunction(() => window.__ways(), null, { timeout: 3000 }).then((h) => h.jsonValue(), () => null); check(r && !r.length, where + ': the ring gets to everything', r || 'no ring'); };
  await a.bringToFront();
  // the card of the news comes by itself, and where it is closed 「出撃する」 gets the ring: a hasty second press begins no raid
  await a.evaluate(() => { const { App } = window.__fog; window.__own = App.startRaid; App.startRaid = () => { window.__began++; return Promise.resolve(false); }; });
  await a.evaluate(async () => { window.__began = 0; (await import('./js/ui/news.js')).showNews(window.__fog.G.profile); });
  await a.waitForSelector('.news-dlg'); await do_('down'); await a.waitForTimeout(760); await press(check, a, do_, '.news-dlg [data-close]', do_.twice);
  const shut = () => a.evaluate(() => [!document.querySelector('.news-dlg'), !!window.__fog.PadNav.cur?.matches('.dp-go'), window.__began]), first = await shut();
  await a.waitForTimeout(760); await do_('cross'); await a.waitForTimeout(60); const then = await shut();
  check(first.join() === 'true,true,0' && then[2] === 1, 'the news closed by two presses: the second one begins no raid, a third one a second later does', [first, then]);
  await a.waitForSelector('.dp-go:not(:disabled)'); await a.evaluate(async () => { (await import('./js/ui/news.js')).showNews(window.__fog.G.profile); });
  await a.waitForSelector('.news-dlg'); await a.waitForTimeout(760); await press(check, a, do_, '.news-dlg [data-close]'); await do_('up'); await press(check, a, do_, '.dp-go'); await a.waitForTimeout(60);
  check((await shut())[2] === 2, 'but whoever has moved the ring there himself is not kept waiting', await shut());
  await a.waitForSelector('.dp-go:not(:disabled)'); await a.evaluate(() => { window.__fog.App.startRaid = window.__own; });
  await press(check, a, do_, '.dp-coop'); await a.waitForSelector(act('make')); await settled(a);
  await a.waitForFunction(() => window.__fog.PadNav.cur?.dataset.act === 'make'); check(true, 'the ring starts at 「部屋を作る」');
  await lost('the list'); await do_.twice(); check(await a.waitForSelector('.co-places', { timeout: 6000 }).then(() => true, () => false), '「部屋を作る」 pressed twice: there is a room, 「やめる」 has not been pressed');
  await a.waitForFunction(() => window.__fog.PadNav.cur?.dataset.act === 'copy'); check(true, 'alone in the room it stands at the invitation');
  await do_('cross'); await press(check, a, do_, act('leave')); check(await says(a, /部屋を閉じますか？/), 'whoever has given the code to somebody is asked before the room is closed'); check(await a.waitForFunction(() => window.__fog.PadNav.cur?.dataset.act === 'stay', null, { timeout: 2000 }).then(() => true, () => false), 'and the ring is on 「戻る」, not on the red one'); await do_('circle'); await a.waitForSelector(act('copy') + '.primary');
  await lost('the room');
  await press(check, a, do_, mode(0)); check(await says(a, /装備も戦利品も本物/) && await a.locator(mode(0)).getAttribute('aria-pressed') === 'true', 'for real, chosen without a finger'); await press(check, a, do_, mode(1)); check(await says(a, /装備は減らず、何も持ち帰れない/), 'and back');
  // one step back: the hub, and the room goes on. The ring is at what brings the sheet back
  const his = await a.locator('.co-h .num').innerText();
  await a.waitForTimeout(500); await do_('circle'); await a.waitForSelector('.hub-room:not([hidden])'); await a.waitForTimeout(760);
  check(await a.evaluate(() => !document.querySelector('.coop') && window.__fog.G.screen === 'hub') && await a.waitForFunction(() => window.__fog.PadNav.cur?.matches('.dp-coop, .hub-room'), null, { timeout: 2000 }).then(() => true, () => false), 'one step back puts the sheet aside, and the ring stands at what brings it back', await a.evaluate(() => window.__fog.PadNav.cur?.outerHTML.slice(0, 90)));
  await press(check, a, do_, '.hub-room'); await a.waitForSelector('.co-places'); await a.waitForTimeout(300);
  check(await a.locator('.co-h .num').innerText() === his, 'the bar is reached as well, and it is the same room');
  await b.tap('.dp-coop'); await b.waitForSelector('.co-entry'); await settled(b); await b.tap('.co-entry'); await people(a, 2);
  await press(check, a, do_, '.co-map[data-map="cape"]'); check(await says(b, /鴎崎検疫岬/), 'he chooses where to go');
  await press(check, a, do_, mode(0)); await cards(a, 1); await a.evaluate(() => window.__fog.Screens.refresh()); await press(check, a, do_, '.co-map.gate'); check(await says(b, /遠凪環礁.*まとめ役の1枚で/), 'the crossing as well'); await lost('at the crossing');
  await press(check, a, do_, '.co-map[data-map="cape"]'); await says(b, /鴎崎検疫岬/); await press(check, a, do_, mode(1)); await says(b, /何も持ち帰れない/); await press(check, a, do_, '.co-map[data-map="cape"]');
  await ready(b); await a.waitForSelector(act('go') + ':not(:disabled)'); await a.waitForTimeout(60);
  check(await a.evaluate(() => window.__fog.PadNav.cur?.dataset.map) === 'cape', 'the ring stays where it was while the others come and go');
  await press(check, a, do_, act('leave')); check(await says(a, /部屋を出ますか？/), 'out: asked first'); await a.waitForTimeout(430); await do_('circle'); await a.waitForSelector(act('go'));
  await press(check, a, do_, act('go')); await both(check, a, b, 1, 'the walk');
  await a.waitForTimeout(300); await back(a, { how: 'dead', exit: '' }); await back(b); await people(a, 2); await a.waitForTimeout(760);     // what comes by itself takes no press for longer (padnav.js SURPRISE)
  check(/力尽きた/.test(await text(a)), 'and back again');
  await lost('after the walk'); await press(check, a, do_, act('base')); await a.waitForSelector('.hub-room:not([hidden])'); await a.waitForTimeout(760); await press(check, a, do_, '.hub-room'); await a.waitForSelector('.co-how'); await a.waitForTimeout(300);
  check(await a.locator('.co-h .num').innerText() === his, 'to 「拠点に戻る」 under what scrolls, and back: the same room, and the result of the walk is still there');
  await press(check, a, do_, act('leave')); await a.waitForSelector(act('out')); await press(check, a, do_, act('out')); await a.waitForSelector('#co-code'); await a.waitForTimeout(200);
  if (name === 'keys') {                                         // the code by hand; in the field the keys are letters, Escape leads out of it
    await press(check, a, do_, '#co-code'); await a.keyboard.type((await b.locator('.co-h .num').innerText()).toLowerCase()); await a.keyboard.press('Escape');
    check(await a.evaluate(() => document.activeElement.id !== 'co-code' && !!document.querySelector('#co-code')), 'Escape leads out of the field and closes nothing');
    await a.focus('#co-code'); await a.keyboard.press('Enter'); await people(a, 2); check(true, 'Enter in the field goes in');
    await press(check, a, do_, act('leave')); await press(check, a, do_, act('out')); await a.waitForSelector('#co-code'); await a.waitForTimeout(200);
  }
  await do_('circle'); await a.waitForTimeout(200);
  check(await a.evaluate(() => !document.querySelector('.coop') && !document.querySelector('.hub-room:not([hidden])') && !!window.__fog.PadNav.cur?.checkVisibility()), 'back once more: closed; the bar through which he came is gone, and the ring stands on something that is there', await a.evaluate(() => window.__fog.PadNav.cur?.outerHTML.slice(0, 90)));
  await press(check, a, do_, '.dp-coop'); await a.waitForSelector(act('make') + ':not(:disabled)'); await a.waitForTimeout(760); await do_('circle'); await a.waitForTimeout(200);
  check(await a.evaluate(() => !document.querySelector('.coop') && window.__fog.G.screen === 'hub' && window.__fog.PadNav.cur?.dataset.act === 'coop'), 'and through the row and back: the ring is on the row again', await a.evaluate(() => window.__fog.PadNav.cur?.outerHTML.slice(0, 90)));
  await ctx.close();
}

// ------------------------------------------------------------------ looks
// Chromium can report the new CSS viewport before it sends the resize event. Observe
// a complete layout and ResizeObserver delivery before reading the scroll fade. Keep
// every original time allowance and assertion, including the six pixel rule.
async function viewAt(p, width, height, ms) {
  await p.setViewportSize({ width, height });
  await Promise.all([
    p.waitForTimeout(ms),
    p.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done())))),
  ]);
}
const SIZES = [[320, 568], [390, 844], [568, 320], [844, 390], [1180, 820], [1440, 900]];
/** What both runs of pictures need: a page to look at, one that talks, and the look at every size. */
async function stage(check, who, level) {
  const ctx = await town({ latency: 20, jitter: 0 }), a = await open(ctx, 390, 844, who, level), g = await ctx.newPage();
  // people made up: a page that only talks, in as many voices as needed, once a second
  await g.goto(ORIGIN + '/css/coop.css');
  const print = await a.evaluate(async () => ({ v: (await import('./js/config.js')).VERSION + '/' + (await import('./js/net/codec.js')).PROTOCOL, h: (await import('./js/net/catalog.js')).listPrint(), door: (await import('./js/net/codec.js')).roomName('') }));
  await g.evaluate(([src, print]) => {
    const who = window.who = {}, voice = () => { (0, eval)(src); return window.claude.use('room'); };
    const age = (w) => Math.round((performance.now() - w.at) / 100) / 10;                            // j: how long he has been in the room
    setInterval(() => { for (const w of Object.values(who)) if (w.in && !w.mute) w.in.presence({ j: age(w) }); }, 1000);
    window.lobby = async (id, said) => { const w = who[id] ||= { room: await voice() }; w.room.presence({ v: print.v, h: print.h, ...said }); };
    window.enter = async (id, code, said) => { const w = who[id] ||= { room: await voice() }; w.in ||= await w.room.join(print.door + code.toLowerCase()); w.at ??= performance.now() - (said.j || 0) * 1000; w.in.presence({ v: print.v, h: print.h, c: code, ...said, j: age(w) }); };
    window.walker = async (code) => { const room = await voice(); (await room.join(print.door + code.toLowerCase())).presence({ p: 'x' }); };      // of a raid that is out: his words are those of codec.js
  }, [inBrowser({ latency: 20 }), print]);
  const lobby = (id, said) => g.evaluate(([id, s]) => window.lobby(id, s), [id, said]), enter = (id, code, said) => g.evaluate(([id, c, s]) => window.enter(id, c, s), [id, code, said]);
  /** One state at every size. all: what must be in sight without scrolling */
  const every = async (p, name, all = [], sel = '.coop', sizes = SIZES) => {
    for (const [w, h] of sizes) {
      await viewAt(p, w, h, 110);
      const [bad, ...views] = await Promise.all([p.evaluate(faults, sel), ...all.map((s) => p.evaluate(seen, s))]);
      const hid = all.filter((s, i) => !views[i].length || views[i].includes(false));
      check(!bad.length && !hid.length, name + ' at ' + w + 'x' + h, [...bad.slice(0, 6), ...hid.map((s) => 'out of sight: ' + s)]);
      await shot(p, 'looks-' + name.replace(/[^a-z0-9]+/gi, '-') + '-' + w + 'x' + h);
    }
  };
  return { ctx, a, g, lobby, enter, every };
}
const DOORS = ['[data-act="make"]', '.coop [data-close]', '.dlg-title'], FOOT = ['.co-step', '.co-h .num', '.co-kind, .co-is > b', '.co-mode > p:not(.co-is), .co-is > span', '.coop .dlg-row .btn'], ALL = [...FOOT, '.co-places li'];
async function looks(check) {
  const { ctx, a, g, lobby, enter, every } = await stage(check, 'ナギサ', 8);
  await every(a, 'the row', ['.dp-coop', '.dp-go', '.dp-choice'], '.dp-coop');
  for (const [w, h] of SIZES) { await viewAt(a, w, h, 60); check(await a.evaluate(() => { const s = document.querySelector('.dp-coop small'); return s.getBoundingClientRect().height / parseFloat(getComputedStyle(s).lineHeight) < 2.2; }), 'the row at ' + w + 'x' + h + ': its small text takes two lines at most'); }
  // the row takes height from the column above it: what the map card is for stays in sight all the same, and not in the soft edge at the end of the column
  await a.evaluate(() => { window.__fog.G.profile.hideout.comms = 3; window.__fog.Screens.refresh(); });
  for (const [w, h] of [[1024, 768], [1133, 664], [1133, 744], [1180, 820], [1194, 834], [1280, 800], [1366, 768]]) {
    await viewAt(a, w, h, 150);
    const low = await a.evaluate(() => { const c = document.querySelector('.dp-right').getBoundingClientRect(); return [...document.querySelectorAll('.dp-facts dd')].filter((e) => e.getBoundingClientRect().bottom > c.bottom - 12).map((e) => e.previousElementSibling.textContent); });
    check(!low.length, 'the row at ' + w + 'x' + h + ': time, weather and what the radio knows stay in sight above it', low);
  }
  await a.evaluate(() => { window.__fog.G.profile.hideout.comms = 0; window.__fog.G.profile.stats.raids = 0; window.__fog.Screens.refresh(); }); await every(a, 'the closed row', ['.dp-coop', '.dp-go'], '.dp-coop', SIZES.slice(0, 3));
  await a.evaluate(() => { window.__fog.G.profile.stats.raids = 7; window.__fog.Screens.refresh(); });
  await a.click('.dp-coop'); await a.waitForSelector(act('make'));
  await every(a, 'the list, nobody there', [...DOORS, '#co-code', '#co-name']);
  await lobby('w1', { n: '霧の中の案内人八', c: 'K7QM', m: 'port', t: 0, s: 1, o: 1 }); await lobby('w2', { n: 'WWWWWWWW', c: 'M4WW', m: 'refinery', t: 1, s: 4, o: 1 });
  await lobby('w3', { n: '', c: 'B2CD', m: 'shipyard', t: 0, s: 3, o: 0 }); await lobby('w4', { n: '古い人', c: 'C3DE', m: 'cape', s: 2, o: 1, h: 'other' }); await a.waitForFunction(() => document.querySelectorAll('.co-entry').length === 4);
  check(await a.evaluate(() => ['K7QM', 'M4WW', 'B2CD', 'C3DE'].map((c) => document.querySelector('[data-v="' + c + '"] .co-tag')?.textContent || '').join()) === '本番,試し歩き,本番,', 'the list says of every room that one could enter whether it is for real');
  check(/開き直しても同じなら、このゲームの持ち主が、共有の画面で新しい版に切り替える/.test(await a.locator('.co-rooms .co-none').innerText()), 'and where one of them plays another version, what helps if loading the page anew does not');
  // Each search has a four-second lifetime. Start a real search at each size
  // and observe both states, even on a machine where resizing takes seconds.
  for (const [w, h] of SIZES.slice(0, 3)) {
    await viewAt(a, w, h, 110);
    await a.fill('#co-code', 'zz9z'); await a.click(act('code'));
    await every(a, 'looking for a room', ['.co-top p', act('stop')], '.coop', [[w, h]]);
    await a.waitForFunction(() => /見つからない/.test(document.querySelector('.co-top').textContent));
  }
  await every(a, 'the list with four rooms and a note', [...DOORS, '.co-top p']);
  // a room of his own
  await a.click(act('make')); await a.waitForSelector('.co-places'); const code = await a.locator('.co-h .num').innerText();
  await every(a, 'alone in the room', ALL);
  await a.click(act('copy')); await a.click(act('leave')); await a.waitForSelector(act('out')); await every(a, 'does he mean to close it', ALL); await a.click(act('stay'));
  for (const [w, h, n] of [[320, 568, 2], [414, 896, 2], [430, 932, 2], [844, 390, 2], [744, 1133, 4], [1180, 820, 4]]) {
    await viewAt(a, w, h, 60);
    const [rows, gate] = await a.evaluate(() => { const l = [...document.querySelectorAll('.co-map:not(.gate)')].map((e) => Math.round(e.getBoundingClientRect().top)), g = document.querySelector('.co-map.gate').getBoundingClientRect(), all = document.querySelector('.co-maps').getBoundingClientRect(); return [[...new Set(l)].map((t) => l.filter((x) => x === t).length), [g.width - all.width, g.top > Math.max(...l) + 40]]; });
    check(rows.every((x) => x === n) && Math.abs(gate[0]) < 1 && gate[1], 'the destinations at ' + w + 'x' + h + ': no line is shorter than the others, and the crossing has the last one to itself', [rows, gate]);
  }
  await enter('b', code, { n: '霧の中の案内人八', d: 0, q: 15, r: 1, m: 'port' }); await enter('c', code, { n: 'WWWWWWWW', d: 1, q: 15 }); await enter('d', code, { n: '', d: 0, q: 1 }); await people(a, 4);
  // The first frame after shrinking a tablet window: the new media queries, with the last scale still on the root.
  await a.setViewportSize({ width: 568, height: 320 });
  const visible = await a.evaluate(() => {
    const root = document.documentElement, was = root.classList.contains('scaled'), z = root.style.getPropertyValue('--z');
    try {
      root.classList.add('scaled');
      root.style.setProperty('--z', '1.15');
      const view = document.querySelector('.co-b').getBoundingClientRect();
      return [...document.querySelectorAll('.co-places li')].map((li) => {
        const r = li.getBoundingClientRect();
        return r.height > 0 && r.top >= view.top - 1 && r.bottom <= view.bottom + 1;
      });
    } finally {
      root.classList.toggle('scaled', was);
      if (z) root.style.setProperty('--z', z); else root.style.removeProperty('--z');
    }
  });
  check(visible.length === 4 && visible.every(Boolean), 'all four places fit immediately on a phone, even before the tablet scale is reset', visible);
  await every(a, 'four in the room', ALL);
  await a.click(mode(0)); await a.waitForSelector('.co-sky'); await enter('b', code, { r: 2 }); await enter('c', code, { b: 1 }); await people(a, 4, 'home'); await every(a, 'four in the room, for real', ALL);
  await ills(a, { body: { hp: { legL: 0.01 } }, bare: true }); await a.waitForSelector('.own'); await every(a, 'for real, and he is hurt', [...ALL, '.own small']); await ills(a, {}); await a.waitForFunction(() => !document.querySelector('.own'));
  await a.click(mode(1)); await enter('b', code, { r: 1 }); await enter('c', code, { b: null });
  await a.click('.co-map[data-map="shipyard"]'); await enter('b', code, { m: 'shipyard' }); await a.waitForSelector('.co-places .shut'); await every(a, 'one of them cannot go there', ALL);
  await a.click(act('leave')); await every(a, 'does he mean to leave', ALL); await a.click(act('stay')); await a.click('.co-map[data-map="port"]'); await enter('b', code, { m: 'port' });
  await enter('d', code, { r: 1, m: 'port' });
  // Start the silence here. The preceding layout checks can take longer than
  // the 45 seconds after which a silent player is removed from the room.
  await g.evaluate(() => { window.who.c.mute = true; });
  await people(a, 4, 'quiet'); await every(a, 'somebody has gone quiet', ALL, '.coop', SIZES.slice(0, 3));
  await a.waitForFunction(() => /待たずに出撃もできる/.test(document.querySelector('.co-step').textContent), null, { timeout: 24000 }); await every(a, 'one who is not ready holds up nobody', ALL); check(!(await a.locator(act('go')).isDisabled()), 'and the others may set off without him');
  await g.evaluate(() => { window.who.c.mute = false; }); await enter('c', code, { r: 1, m: 'port' }); await a.waitForSelector(act('go') + ':not(:disabled)'); await every(a, 'all ready', ALL);
  await enter('c', code, { p: 'x' }); await people(a, 4, 'raid'); const out = await a.waitForFunction(() => /^WWWWWWWWはまだレイド中。待たずに出撃もできる$/.test(document.querySelector('.co-step').textContent), null, { timeout: 6000 }).then(() => true, () => false);
  check(out && !(await a.locator(act('go')).isDisabled()), 'one of them is still in the last raid, and all the others are ready: who it is, and that he need not be waited for', await step(a)); await every(a, 'one of them is still in the raid', ALL); await enter('c', code, { p: null }); await a.waitForFunction(() => /全員の準備ができた/.test(document.querySelector('.co-step').textContent));
  await a.click(act('go')); await a.waitForFunction(() => /地図を合わせている/.test(document.querySelector('.co-step').textContent)); await every(a, 'the maps are compared', ALL, '.coop', SIZES.slice(0, 3)); check(!(await a.locator(act('leave')).isDisabled()), 'nobody is kept in the room by that');
  await a.waitForFunction(() => /とつながらない。もう一度出撃する/.test(document.querySelector('.co-top').textContent), null, { timeout: 12000 }); await every(a, 'nobody has answered', FOOT);
  const answer = (id, k) => g.evaluate(async ([id, k]) => { const w = window.who[id]; for (let n = 0; n < 200; n++) { const q = w.in.peers().map((p) => p.presence.g).find((x) => x && x.i !== w.had); if (q) { w.had = q.i; w.in.presence({ k: { i: q.i, h: 0, ...k } }); return true; } await new Promise((r) => setTimeout(r, 50)); } return false; }, [id, k]);
  await g.evaluate(() => { for (const w of Object.values(window.who)) if (w.in) w.had = (w.in.peers().map((p) => p.presence.y).find(Boolean) || {}).i; });
  await a.waitForSelector(act('go') + ':not(:disabled)'); await a.click(act('go')); await answer('c', { b: 1 });
  await a.waitForFunction(() => /WWWWWWWWの端末は、いま出撃できない。別のタブで遊んでいないか確かめてもらう/.test(document.querySelector('.co-top').textContent)); await every(a, 'one of them cannot begin just now', FOOT);
  await a.waitForSelector(act('go') + ':not(:disabled)'); await a.click(act('go')); await a.waitForFunction(() => /地図を合わせている/.test(document.querySelector('.co-step').textContent)); await a.click(act('leave')); await a.click(act('out')); await a.waitForSelector('#co-code');
  check(true, 'and he can go while he is still waiting for their answers');
  await ctx.close();
}
/** The other side: a beginner in his own room, where three maps are still closed, and in somebody else's, who wants to go to one of them. */
async function guest(check) {
  const { ctx, a: low, g, lobby, enter, every } = await stage(check, 'ハヤテ', 1);
  await low.click('.dp-coop'); await low.waitForSelector(act('make')); await settled(low); await low.click(act('make')); await low.waitForSelector('.co-places');
  check(await low.locator('.co-map:not(.gate):disabled').count() === 3 && /Lv 7/.test(await text(low)) && await low.locator('.co-map.gate').isDisabled(), 'a beginner sees which maps are closed to him, and from which level'); await every(low, 'a beginner in his own room', ALL);
  const his = await low.locator('.co-h .num').innerText();
  await enter('r', his, { n: '霧の中の案内人八', d: 0, q: 15, m: 'port', mk: 5 }); await people(low, 2); await low.waitForTimeout(1900); check(await low.locator(act('go')).count() === 1, 'his room, and he keeps the say in it');
  await enter('r', his, { mk: 30 }); await low.waitForFunction(() => /まとめ役は霧の中の案内人八に替わった/.test(document.querySelector('.co-top').textContent)); await every(low, 'somebody else has the say now', FOOT);
  await low.click(act('leave')); await low.click(act('out')); await low.waitForSelector('#co-code');
  await g.evaluate(() => window.walker('E5FG')); await low.fill('#co-code', 'e5fg'); await low.click(act('code')); await low.waitForFunction(() => /部屋 E5FG は\s*もう出撃した。戻るまで待つ/.test(document.querySelector('.co-top').textContent)); await every(low, 'they are out there already', [...DOORS, '.co-top p']);
  await lobby('w1', { n: '霧の中の案内人八', c: 'K7QM', m: 'port', s: 1, o: 1 }); await enter('m', 'K7QM', { n: '霧の中の案内人八', d: 0, q: 15, m: 'cape', mk: 1, j: 9 }); await low.waitForSelector('[data-v="K7QM"]'); await low.click('[data-v="K7QM"]'); await people(low, 2);
  await low.waitForFunction(() => /まだ行けない/.test(document.querySelector('.co-step').textContent)); await every(low, 'he cannot go there himself', ALL);
  check(await low.locator(act('ready')).isDisabled(), 'and there is nothing to be ready for');
  await enter('m', 'K7QM', { m: 'port' }); await low.waitForFunction(() => /準備よし/.test(document.querySelector('.co-step').textContent)); await every(low, 'he is asked to be ready', ALL);
  await enter('m', 'K7QM', { t: 0, u: [0, 1, 0] }); await low.waitForSelector('.co-sky'); await every(low, 'he is asked to be ready, for real', [...ALL, '.co-sky']); check(await low.evaluate(() => document.querySelector('.co-sky').innerText.replace(/\s+/g, '')) === '天候薄霧か濃霧の見込み', 'the numbers of the maker, in words');
  await ills(low, { body: { frac: ['legL'], w: 20 } }); await low.waitForSelector('.own'); await every(low, 'he is asked to be ready, for real, and is hurt', [...ALL, '.co-sky', '.own small']); await ills(low, {}); await low.waitForFunction(() => !document.querySelector('.own'));
  for (const u of [[9, 9, 1], [0, 9, 0], null]) { await enter('m', 'K7QM', { u: [0, 1, 0] }); await low.waitForSelector('.co-sky'); await enter('m', 'K7QM', { u }); check(await low.waitForFunction(() => !document.querySelector('.co-sky'), null, { timeout: 5000 }).then(() => true, () => false), 'numbers that mean nothing say nothing: ' + JSON.stringify(u)); }
  await low.evaluate(() => { window.__may = () => new Promise((r) => { window.__say = r; }); }); await low.waitForTimeout(700); await low.click(act('ready')); await low.waitForFunction(() => /確かめている/.test(document.querySelector('.co-step').textContent)); await every(low, 'his page asks him', ALL);
  await enter('m', 'K7QM', { t: 1, u: null }); await low.waitForFunction(() => /試し歩きに変わった/.test(document.querySelector('.co-top').textContent)); await every(low, 'it is something else now', [...FOOT, '.co-top p', '.co-places li:not(.none)'], '.coop', SIZES.slice(1)); await low.evaluate(() => window.__say(true)); await low.waitForTimeout(700);
  await low.click(act('ready')); await every(low, 'he waits for the sign', ALL, '.coop', SIZES.slice(0, 3));
  // a start that comes to nothing, because this page's answer has not reached the maker
  const seat = await low.evaluate(async () => (await window.claude.use('room')).peers().find((p) => p.sameTab).peer), h = await low.evaluate(() => window.__fog.App.partyHash({ seed: 5, map: 'port', party: 2 }));
  const ask = (i) => g.evaluate(([seat, i]) => { const w = window.who.m, me = w.in.peers().find((p) => p.sameTab).peer; w.in.presence({ g: { i, m: 'port', s: 5, p: [me, seat], t: 1 }, k: { i, h: 0 }, y: null }); }, [seat, i]);
  await ask(1); await low.waitForFunction(() => /地図を合わせている/.test(document.querySelector('.co-step').textContent)); await g.evaluate(() => window.who.m.in.presence({ g: null, k: null, y: { i: 1, w: 'deaf', p: [1] } }));
  await low.waitForFunction(() => /この端末の返事が届かなかった。次の合図を待つ/.test(document.querySelector('.co-top').textContent)); await every(low, 'his answer has not arrived', FOOT);
  // back from a walk: the longest words there are
  await ask(2); await low.waitForTimeout(400); await g.evaluate((h) => window.who.m.in.presence({ k: { i: 2, h }, x: 2 }), h); await low.waitForFunction(() => window.__walks.length === 1);
  const exit = await low.evaluate(async () => Object.values((await import('./js/data/maps.js')).MAPS.port.extracts).map((e) => e.name).sort((x, y) => y.length - x.length)[0]);
  await back(low, { exit, t: 1500, alone: true, line: { rtt: 960, rate: 11.9, gaps: 12, often: 0.8, gone: 'his', secs: 900 } }); await low.waitForSelector('.co-how'); await every(low, 'back from the walk', [...FOOT, '.co-how', '.co-walk dl']);
  await ctx.close();
}

const t0 = Date.now(), RUN = {
  touch, real, bar, line, looks, guest, gate, keys: async (check) => hands(check, await town(), byKey, [1280, 800], 'keys'), pad: async (check) => hands(check, await town({ named: false }), byPad, [844, 390], 'pad'),
};
const run = async (l) => { for (const k of l.filter((k) => PARTS.includes(k))) { const t = Date.now(); await RUN[k](checker(k)); console.log('      ' + k + ': ' + Math.round((Date.now() - t) / 1000) + ' s'); } };
await Promise.all([run(['touch', 'keys', 'pad']), run(['looks', 'real']), run(['guest', 'gate', 'line', 'bar'])]);
checker('all')(!errors.length, 'no error on any page', errors.slice(0, 5));
await browser.close();
console.log(`\n${passed} passed, ${fails} failed, ${Math.round((Date.now() - t0) / 1000)} s`);
process.exit(fails ? 1 : 0);
