// 友達を誘う, and the game on a plain web site. What the platform would do is done by stand-ins (tests/fakeshare.mjs, tests/fakeroom.mjs).
//   share    on claude.ai: the row at the top of 設定 for every state of the platform's button; a finger, the keyboard and the controller on it; a sheet that opens, takes its
//            time or does not open; a button that is off, comes late, never, or not at all; what the platform says is text and nothing else
//   meeting  仲間と出撃: the line above the rooms, only while nobody else can open the game, at six sizes
//   web      below a folder as on GitHub Pages: the link by the phone's own sheet, by the clipboard, by hand; the manifest; a frame of somebody else's; what is kept
//   home     iPhone and iPad in the browser: onto the home screen first, and what stands under 保存先
// node tests/invite.e2e.mjs [--port=9071] [--part=share,meeting,web,home] [--shots=dir]    (uses port to port + 2; PASS/FAIL per check; exit 1 on a failure)
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { inBrowser } from './fakeroom.mjs';
import { inShare } from './fakeshare.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => (process.argv.find((a) => a.startsWith('--' + k + '=')) || '--' + k + '=' + d).split('=')[1];
const PORT = Number(arg('port', 9071)), SHOTS = arg('shots', ''), PARTS = arg('part', 'share,meeting,web,home').split(','), ORIGIN = 'http://localhost:' + PORT, SITE = 'http://localhost:' + (PORT + 1) + '/wassaa/', PASSED = SITE + '?openExternalBrowser=1';      // what is passed on: LINE then opens it in the phone's own browser
let passed = 0, fails = 0;
const checker = (part) => (ok, name, info) => { if (ok) passed++; else fails++; console.log((ok ? 'PASS ' : 'FAIL ') + part + ': ' + name + (ok || info === undefined ? '' : '  ' + (typeof info === 'string' ? info : JSON.stringify(info)))); };
for (const ev of ['uncaughtException', 'unhandledRejection']) process.on(ev, (e) => { console.log('FAIL crashed: ' + (e && e.message ? e.message.split('\n').slice(0, 3).join(' ') : e)); process.exit(1); });

// ------------------------------------------------------------------ three web sites: the game by its own server, the game below a folder, and somebody else's page around it
const server = spawn(process.execPath, [path.join(root, 'tools/serve.mjs'), String(PORT)], { cwd: root, stdio: 'ignore' });
process.on('exit', () => { try { server.kill(); } catch (e) { /* gone */ } });
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const missing = [];
const site = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]), f = u.startsWith('/wassaa/') ? path.join(root, u.slice(8), u.endsWith('/') ? 'index.html' : '') : '';
  if (!f || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { missing.push(u); r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f));
}).listen(PORT + 1);
const other = http.createServer((q, r) => { r.writeHead(200, { 'content-type': 'text/html' }); r.end('<!doctype html><body style="margin:0"><iframe id="f" style="width:390px;height:800px;border:0" src="' + SITE + '?dev=1&scene=hub"></iframe>'); }).listen(PORT + 2);
const up = async () => { try { return (await fetch(ORIGIN + '/index.html')).ok; } catch (e) { return false; } };
for (let i = 0; i < 50 && !(await up()); i++) await new Promise((r) => setTimeout(r, 100));

const browser = await chromium.launch(), errors = [];
const PAD = `window.__pad = { id: 'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })) };
  Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => [window.__padOn ? window.__pad : null, null, null, null] });`;
const boot = (p) => p.waitForFunction(() => window.__fogBooted === true, null, { timeout: 20000 });
/** A page of its own on a device of its own. o: { w, h, touch, init: scripts, url, hub: straight into it, agent, grant } */
async function open({ w = 390, h = 844, touch = true, init = [], url = ORIGIN + '/index.html', hub = true, raids = 5, agent, grant } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, ...(agent && { userAgent: agent }), ...(grant && { permissions: grant }) });
  ctx.setDefaultTimeout(12000);
  for (const content of [PAD, ...init]) await ctx.addInitScript({ content });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errors.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await p.goto(url + (url.includes('?') ? '&' : '?') + (hub ? 'dev=1&scene=hub' : 'dev=1'), { waitUntil: 'load' });
  await boot(p);
  await p.evaluate((n) => { const P = window.__fog.G.profile; P.flags.tutorial = false; P.settings.vol = 0; P.stats.raids = n; if (n) P.level = 9; }, raids);
  if (hub) await p.evaluate(() => window.__fog.Screens.refresh());
  await p.waitForFunction(() => !document.body.classList.contains('scr-fresh'));
  return p;
}
const settings = async (p) => { await p.locator('.hub-tab[data-tab="settings"]').click(); await p.waitForFunction(() => document.querySelector('[data-pane="settings"] [data-invite]')); };
/** The row as somebody sees it. */
const row = (p) => p.evaluate(() => {
  const r = document.querySelector('[data-pane="settings"] [data-invite]'), b = r && r.querySelector('button'), t = (e) => (e && e.checkVisibility() ? e.innerText.replace(/\s+/g, '') : ''), pane = r && r.closest('.scroll').getBoundingClientRect(), q = r && r.getBoundingClientRect();
  if (!r || !r.checkVisibility()) return null;
  return { title: t(r.querySelector('.iv-t')), who: t(r.querySelector('.iv-who')), how: t(r.querySelector('.iv-how')), act: t(b), off: b.getAttribute('aria-disabled') === 'true', main: b.classList.contains('primary'), first: r.closest('.st-sec').previousElementSibling === null, sight: q.top >= pane.top && q.bottom <= pane.bottom };
});
const toasts = (p) => p.evaluate(() => [...document.querySelectorAll('#toasts .toast')].map((e) => e.innerText.replace(/\s+/g, '')));
const told = (p, re, ms = 4500) => p.waitForFunction((r) => [...document.querySelectorAll('#toasts .toast')].some((e) => new RegExp(r).test(e.innerText.replace(/\s+/g, ''))), re.source, { timeout: ms }).then(() => true, () => false);
const hush = (p) => p.evaluate(() => { document.getElementById('toasts').textContent = ''; });
const share = (p) => p.evaluate(() => { const { asked, claimed, sets, copies } = window.__share; return { asked, claimed, sets, copies }; });
const frames = (p, n = 3) => p.evaluate((n) => new Promise((r) => { const f = () => (n-- ? requestAnimationFrame(f) : r()); f(); }), n);
/** The controller, as the browser reports it. */
const pad = async (p, i = 0) => { for (const v of [1, 0]) { await p.evaluate(([i, v]) => { window.__padOn = true; Object.assign(window.__pad.buttons[i], { value: v, pressed: v > 0 }); }, [i, v]); await p.waitForFunction(() => window.__fog.Pad.state.used); await frames(p); } };
/** Its × on a thing. No press of it is a click to the browser; but every evaluate() is one, for five seconds: so the page itself presses, as soon as the last one counts no more. */
const padOn = async (p, sel) => {
  await pad(p, 15); await p.evaluate((sel) => window.__fog.PadNav.focus(document.querySelector(sel)), sel); await frames(p);
  await p.evaluate(() => { const b = window.__pad.buttons[0], set = (v) => Object.assign(b, { value: v, pressed: v > 0 }), go = () => { if (navigator.userActivation.isActive) { setTimeout(go, 40); return; } set(1); setTimeout(() => set(0), 60); }; go(); });
  await p.waitForTimeout(5400);
};
/** The ring gets there from where it stands: the presses it took, or -1. key: with the arrow keys instead of the controller. */
const walk = async (p, sel, dir, { key = false, most = 12 } = {}) => {
  const there = () => p.evaluate((sel) => { const c = window.__fog.PadNav.cur; return !!c && c.matches(sel) && c.checkVisibility(); }, sel);
  for (let n = 0; n <= most; n++) { if (await there()) return n; if (key) { await p.keyboard.press({ up: 'ArrowUp', down: 'ArrowDown' }[dir]); await frames(p, 2); } else await pad(p, { up: 12, down: 13 }[dir]); }
  return -1;
};
const shot = async (p, name) => { if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: path.join(SHOTS, name + '.png') }); };
const NO_SHEET = /共有の画面が開かなかった。もう一度、指かマウスで押す/, NO_COPY = /リンクを写せなかった。もう一度、指かマウスで押す/, COPIED = /リンクを写した。友達とのトークに貼り付けて送る/;
const claude = (o, net) => [inBrowser({ latency: 30, ...net }), inShare(o)];

/** What is wrong with a box as it stands: text too small, cut off or ending badly, targets too small, anything outside the window. */
function faults(sel) {
  const box = document.querySelector(sel), out = [], range = document.createRange(), rows = new Map(), q = box.getBoundingClientRect(), z = +getComputedStyle(document.documentElement).getPropertyValue('--z') || 1;
  if (q.left < -0.5 || q.top < -0.5 || q.right > innerWidth + 0.5 || q.bottom > innerHeight + 0.5) out.push('sticks out');
  if (document.scrollingElement.scrollWidth > innerWidth + 1) out.push('the page is wider than the window');
  for (const e of box.matches('button') ? [box] : box.querySelectorAll('button, input')) { const r = e.getBoundingClientRect(); if (r.width && (r.width / z < 43.5 || r.height / z < 43.5)) out.push('target ' + Math.round(r.width) + 'x' + Math.round(r.height)); }
  const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const n = walk.currentNode, el = n.parentElement, s = n.data.trim();
    if (!s || !el.checkVisibility()) continue;
    if (parseFloat(getComputedStyle(el).fontSize) < 11.45) out.push('small "' + s.slice(0, 12) + '"');
    let block = el; while (block !== box && getComputedStyle(block).display === 'inline') block = block.parentElement;
    const frame = (el.closest('button, li, .iv-line, .st-row, .scroll') || box).getBoundingClientRect(), l = rows.get(block) || rows.set(block, []).get(block);
    for (let i = 0; i < n.length; i++) {
      range.setStart(n, i); range.setEnd(n, i + 1);
      const r = range.getClientRects()[0]; if (!r || r.width < 0.5) continue;
      const mid = (r.top + r.bottom) / 2;
      if (l.length && Math.abs(l.at(-1).y - mid) < r.height * 0.6) l.at(-1).t += n.data[i]; else l.push({ y: mid, t: n.data[i] });
      if (r.left < frame.left - 1 || r.right > frame.right + 1 || mid < frame.top || mid > frame.bottom + (el.closest('.scroll') ? 9999 : 0)) { out.push('hangs out "' + s.slice(0, 16) + '"'); break; }
    }
  }
  for (const l of rows.values()) if (l.length > 1 && ([...l.at(-1).t.trim()].length < 2 || l.slice(1).some((r) => /^[。、・）」！？ーッャュョ]/.test(r.t)))) out.push('ends badly: ' + l.map((r) => r.t).join('/'));
  return [...new Set(out)];
}

// ------------------------------------------------------------------ share
async function partShare() {
  const check = checker('share');
  // ---- asked for once, when the hub is entered
  {
    const p = await open({ init: claude({}), hub: false });
    await p.waitForTimeout(300);
    const at = (await share(p)).asked;
    await p.locator('.ti-start').tap(); await p.waitForFunction(() => window.__share.claimed === 1);
    await p.evaluate(() => { const { App } = window.__fog; App.show('title'); App.show('hub'); }); await p.waitForTimeout(200);
    const s = await share(p);
    check(at === 0 && s.asked === 1 && s.claimed === 1, 'the button is asked for when the hub is entered, not at the title, and only once', [at, s]);
    const own = await p.evaluate(async () => { const N = await import('./js/ui/news.js'); N.showNews(window.__fog.G.profile); const l = [...document.querySelectorAll('.news dd')].map((d) => d.textContent); return [N.NEWS.rows.every((r) => l.includes(r[1])), l.includes(N.NEWS.web[1])]; });
    check(own[0] && !own[1], 'the news say here how friends get in, and not that it cannot be done', own);
    await p.context().close();
  }
  // ---- what stands there, for every state
  const WALK = '。一緒に出撃する友達は、Commenter（コメント可）で招待する', HOW = 'メールで招待するか、リンクを公開すると、友達も遊べる' + WALK;      // with the lowest access nobody gets into a room
  const WANT = [
    [{ access: 'owner' }, 'いまは自分だけが開ける', HOW, '共有する', true],
    [{ access: 'users' }, '招待した人が開ける', 'ほかの友達も、ここから招待する' + WALK, '共有する'],
    [{ access: 'org' }, '同じ組織の人が開ける', 'ほかの友達は、ここから招待する', '共有する'],
    [{ access: 'public' }, 'リンクがあれば誰でも開ける', '開けない友達には、Claudeにログインしてもらう。一緒に出撃する友達は、Commenter（コメント可）で招待する', '共有する'],
    [{ access: null }, '', HOW, '共有する'],
    [{ access: 'somebody', description: 'Shared with 3 people' }, 'Sharedwith3people', HOW, '共有する'],
    [{ access: 'constructor', action: 'wave' }, '', HOW, '共有する'],
    [{ action: 'copy', access: 'users' }, '招待された人だけが開ける', '友達の招待は、持ち主に頼む', 'リンクを写す'],
    [{ action: 'copy', access: 'org' }, '同じ組織の人が開ける', 'リンクを写して、友達に送る', 'リンクを写す'],
    [{ action: 'copy', access: 'public' }, 'リンクがあれば誰でも開ける', 'リンクを写して、友達に送る', 'リンクを写す'],
    [{ action: 'copy', access: 'owner' }, 'いまは自分だけが開ける', 'リンクを送っても、まだ誰も開けない', 'リンクを写す'],
    [{ action: 'copy', access: null }, '', 'リンクを写して、友達に送る。開けない友達の招待は、持ち主に頼む', 'リンクを写す'],
  ];
  const p = await open({ init: claude({ state: { access: 'owner' } }) });
  await settings(p); await p.waitForFunction(() => document.querySelector('[data-invite] .iv-who.lock'));
  for (const [s, who, how, act, main = false] of WANT) {
    await p.evaluate((s) => window.__share.say({ action: 'share', access: null, description: undefined, ...s }), s);
    const r = await row(p);
    check(r && r.title === '友達を誘う' && r.who === who && r.how === how && r.act === act && r.main === main && !r.off && r.first && r.sight, (s.action || 'share') + ' / ' + s.access + ': who can open the game now, and what to do', r);
  }
  await p.evaluate(() => window.__share.say({ action: 'export', access: null, label: 'Export', description: 'Save a copy' }));
  { const r = await row(p); check(r.title === 'Export' && r.who === 'Saveacopy' && r.how === '' && r.act === '開く', 'export: that invites nobody, so it is called what the platform calls it', r); }
  await p.evaluate(() => window.__share.say({ action: 'share', access: 'users', label: '共有', description: undefined, badge: 3 }));
  { const r = await row(p); check(r.act === '共有する3', 'what is waiting for the owner is counted on the button', r); }
  for (const none of [0, '0', '', true, null, 12345]) { await p.evaluate((b) => window.__share.say({ badge: b }), none); const r = await row(p); if (r.act !== '共有する') check(false, 'badge ' + JSON.stringify(none) + ': nothing to count', r); }
  check(true, 'nothing waiting: no number'); await p.evaluate(() => window.__share.say({ badge: undefined }));

  // ---- a finger: the sheet opens by his own click, and what he has done there changes the row in its place
  await p.evaluate(() => { window.__share.say({ access: 'owner' }); window.__share.sets.length = 0; });
  await p.evaluate(() => { const pane = document.querySelector('[data-pane="settings"]'), b = pane.querySelector('[data-st="invite"]'); pane.scrollTop = 30; b.focus({ preventScroll: true }); window.__it = [b, pane.scrollTop]; });
  await hush(p); await p.locator('[data-st="invite"]').tap(); await p.waitForTimeout(2900);
  let s = await share(p);
  check(s.sets.length === 1 && s.sets[0].open === true && s.sets[0].own && !(await toasts(p)).length, 'a tap opens the sheet of the platform, with his own click, and nothing more needs saying', [s, await toasts(p)]);
  await p.evaluate(() => window.__share.close({ access: 'public' }));
  const kept = await p.evaluate(() => { const pane = document.querySelector('[data-pane="settings"]'), b = pane.querySelector('[data-st="invite"]'); return [b === window.__it[0], document.activeElement === b, pane.scrollTop === window.__it[1]]; });
  check(kept.every(Boolean) && (await row(p)).who === 'リンクがあれば誰でも開ける', 'when he has shared it the row says so in its place: the same button, focus and scroll stay', kept);
  // ---- what one is reading further down does not move
  const still = await p.evaluate(() => { const pane = document.querySelector('[data-pane="settings"]'), at = pane.querySelector('[data-k="shake"]'); at.scrollIntoView({ block: 'center' }); const y = at.getBoundingClientRect().top; window.__share.say({ access: 'owner' }); const a = at.getBoundingClientRect().top; window.__share.say(null); const b = at.getBoundingClientRect().top; window.__share.say({ action: 'share', access: 'owner' }); return [a - y, b - y, at.getBoundingClientRect().top - y].map(Math.round); });
  check(still.every((d) => Math.abs(d) <= 1), 'a change above the window does not move what is in sight', still);

  // ---- the keyboard is his own press as well; the controller is not
  await p.evaluate(() => { const pane = document.querySelector('[data-pane="settings"]'); pane.scrollTop = 0; window.__share.sets.length = 0; pane.querySelector('[data-st="invite"]').focus(); });
  await hush(p); await p.keyboard.press('Enter'); await p.waitForTimeout(2900);
  s = await share(p); check(s.sets.length === 1 && s.sets[0].own && !(await toasts(p)).length, 'Enter opens it as well, once', [s.sets, await toasts(p)]);
  await p.evaluate(() => { window.__share.close({}); window.__share.sets.length = 0; });
  await padOn(p, '[data-st="invite"]'); s = await share(p);
  check(s.sets.length === 1 && !s.sets[0].own && await told(p, NO_SHEET), 'the controller: the platform declines, and the game says that it wants a finger or the mouse', [s.sets, await toasts(p)]);
  check(!(await p.evaluate(() => window.__share.state.open)), 'the controller: the sheet has not opened', '');
  // ---- found with nothing but the controller, and with nothing but the keyboard: 設定 is the last tab, and the row the first thing in it
  for (const key of [false, true]) {
    const d = await open({ w: 1280, h: 800, touch: false, init: claude({}) });
    if (key) { await d.keyboard.press('ArrowDown'); await frames(d); } else await pad(d, 13);
    for (let i = 0; i < 8 && await d.evaluate(() => window.__fog.Screens.tab !== 'settings'); i++) { if (key) await d.keyboard.press('e'); else await pad(d, 5); await frames(d); await d.waitForTimeout(120); }
    await d.waitForFunction(() => document.querySelector('[data-invite] .iv-who.lock'), null, { timeout: 4000 }).catch(() => {});
    const n = await walk(d, '[data-st="invite"]', 'up', { key }); let own = true;
    if (key) { await d.keyboard.press('Enter'); await d.waitForTimeout(300); own = (await share(d)).sets.some((s) => s.own) && await d.evaluate(() => window.__share.state.open); }
    check(n >= 0 && n <= 2 && own, (key ? 'the keyboard' : 'the controller') + ' finds it: the last tab, and there the first thing', [n, own]); await d.context().close();
  }

  // ---- off, with the reason; and what the platform says is text
  await hush(p); await p.evaluate(() => { window.__share.sets.length = 0; window.__share.say({ disabled: 'いまは<img src=x onerror="window.__bad=1">止められている', description: '<b>x</b>', access: null }); });
  let r = await row(p);
  check(r.off && r.how.includes('<imgsrc=xonerror=') && r.who === '<b>x</b>' && !(await p.evaluate(() => document.querySelector('[data-invite] img, [data-invite] .iv-who b') || window.__bad)), 'off: the reason stands there, as text', r);
  await p.locator('[data-st="invite"]').tap({ force: true });
  check(await told(p, /止められている/) && !(await share(p)).sets.length, 'off: pressed all the same, it says the reason once more and asks for nothing', await toasts(p));
  await p.evaluate(() => window.__share.say({ disabled: true, description: undefined, access: 'users' })); r = await row(p);
  check(r.off && r.how === 'いまは共有できない', 'off without a reason: a word all the same', r);
  // ---- taken away, and given back
  await p.evaluate(() => window.__share.say(null)); const none = await row(p);
  const line = await p.evaluate(() => { const s = document.querySelector('[data-invite]').closest('.st-sec'); return s.checkVisibility() && !!s.querySelector('[data-st="line"]').checkVisibility(); });
  await p.evaluate(() => window.__share.say({ action: 'share', access: 'users', disabled: undefined }));
  check(none === null && line && (await row(p)).who === '招待した人が開ける', 'not offered: no row, the line test stays; offered again: the row is back', [none, line]);
  await p.context().close();

  // ---- a sheet that does not open, whichever way; one that takes its time
  for (const decline of ['quiet', 'throw', 'reject']) {
    const d = await open({ init: claude({ decline }) }); await settings(d); await d.waitForFunction(() => document.querySelector('[data-invite] .iv-who.lock'));
    await d.locator('[data-st="invite"]').tap(); const first = await told(d, NO_SHEET, 3600); await d.waitForTimeout(2900);
    check(first && (await toasts(d)).length === 1, 'the platform declines (' + decline + '): said once', await toasts(d));
    await d.context().close();
  }
  { const d = await open({ init: claude({ slow: 2000 }) }); await settings(d); await d.waitForFunction(() => document.querySelector('[data-invite] .iv-who.lock')); await d.locator('[data-st="invite"]').tap(); await d.waitForTimeout(3200);
    check(await d.evaluate(() => window.__share.state.open) && !(await toasts(d)).length, 'a sheet that opens after two seconds, over a slow line: no word', await toasts(d)); await d.context().close(); }
  { const d = await open({ init: claude({ slow: 100 }) }); await settings(d); await d.waitForFunction(() => document.querySelector('[data-invite] .iv-who.lock')); await d.locator('[data-st="invite"]').tap(); await d.waitForFunction(() => window.__share.state.open); await d.locator('[data-st="invite"]').tap(); await d.waitForTimeout(2900);
    const n = (await share(d)).sets.length; check(n === 2 && !(await toasts(d)).length, 'tapped twice: the sheet is open, so nobody says that it did not open', [n, await toasts(d)]); await d.context().close(); }
  // ---- a platform that opens its sheet and does not say so: the page has lost the focus to it. And one whose button is for something else
  { const d = await open({ init: [...claude({ decline: 'quiet' }), 'document.hasFocus = () => !window.__away;'] }); await settings(d); await d.waitForFunction(() => document.querySelector('[data-invite] .iv-who.lock'));
    await d.evaluate(() => { window.__share.say({ access: 'users' }); addEventListener('click', () => { window.__away = true; }); }); await d.locator('[data-st="invite"]').tap(); await d.waitForTimeout(2900); const quiet = await toasts(d);
    await d.evaluate(() => { window.__away = false; document.hasFocus = () => true; window.__share.say({ action: 'export', label: 'Export' }); }); await d.locator('[data-st="invite"]').tap();
    check(!quiet.length && await told(d, /^画面が開かなかった。もう一度、指かマウスで押す/), 'a sheet that takes the focus is there, whether the platform says so or not; one for something else is not called 共有', [quiet, await toasts(d)]); await d.context().close(); }
  // ---- a friend's page: the link is copied, and nothing opens
  { const d = await open({ init: claude({ state: { action: 'copy', access: 'public' } }) }); await settings(d); await d.waitForFunction(() => document.querySelector('[data-invite] .iv-who.good')); await d.locator('[data-st="invite"]').tap();
    const ok = await told(d, COPIED), copies = (await share(d)).copies; await d.waitForTimeout(1200); check(ok && copies === 1 && (await toasts(d)).length === 1, 'a friend copies the link, and is told what to do with it', [copies, await toasts(d)]);
    await hush(d); await padOn(d, '[data-st="invite"]');
    check(await told(d, NO_COPY) && !(await toasts(d)).some((t) => COPIED.test(t)), 'with the controller it is not copied, and nothing claims that it was', await toasts(d)); await d.context().close(); }
  for (const [access, want] of [['users', /^リンクを写した。開けるのは、招待された人だけ$/], ['owner', /^リンクを写した。送っても、まだ誰も開けない$/]]) { const d = await open({ init: claude({ state: { action: 'copy', access } }) }); await settings(d); await d.waitForFunction(() => document.querySelector('[data-invite] .iv-who.lock')); await d.locator('[data-st="invite"]').tap();
    check(await told(d, want) && (await toasts(d)).length === 1, 'copy / ' + access + ': the word after it does not tell him to send the link to somebody who cannot open it', await toasts(d)); await d.context().close(); }
  // ---- late, never, not at all
  const never = await open({ init: claude({ never: true }) }), t0 = Date.now(); await settings(never);
  { const d = await open({ init: claude({ late: 3000 }) }); await settings(d); const w = await row(d); await d.locator('[data-st="invite"]').tap({ force: true });
    check(w && w.who === '確かめている…' && w.off && w.first && await told(d, /まだ確かめている。少し待って、もう一度押す/), 'while the platform thinks it over the row stands there already, and says that it is being asked', w);
    check(await d.waitForFunction(() => document.querySelector('[data-invite] .iv-who.lock') && document.querySelector('[data-st="invite"]').getAttribute('aria-disabled') === 'false', null, { timeout: 5000 }).then(() => true, () => false), 'a late answer: then the row says who can open the game'); await d.context().close(); }
  for (const [o, name] of [[{ none: true }, 'no such button for this visitor'], [{ barred: true }, 'the page may not have it'], [{ state: null }, 'not offered to this person']]) {
    const d = await open({ init: claude(o) }); await settings(d); await d.waitForTimeout(200);
    check((await row(d)) === null && await d.evaluate(() => document.querySelector('[data-st="line"]').checkVisibility()), name + ': no row, and the rest of the settings as ever', await row(d)); await d.context().close();
  }
  // ---- it fits everywhere: phones either way, a tablet, a computer, the enlarged interface
  for (const [w, h, scale] of [[320, 568], [568, 320], [390, 844], [844, 390], [820, 1180], [1180, 820], [1440, 900], [1440, 900, 1.3]]) {
    const d = await open({ w, h, touch: w < 1300, init: claude({}) });
    if (scale) { await d.evaluate((v) => { const F = window.__fog; F.G.profile.settings.uiScale = v; F.App.applySettings(); }, scale); await d.waitForTimeout(200); }
    await settings(d); await d.waitForFunction(() => document.querySelector('[data-invite] .iv-who.lock')); await d.waitForTimeout(150);
    const bad = [];
    for (const s of [{ access: 'owner' }, { access: 'public', badge: 12 }, { action: 'copy', access: null, badge: undefined }, { action: 'copy', access: 'users' }]) { await d.evaluate((s) => window.__share.say(s), s); const r = await row(d), f = await d.evaluate(faults, '[data-pane="settings"] .st-sec:has([data-invite])'); if (!r.sight || !r.first || f.length) bad.push([s, r.sight, r.first, f]); if (s.access === 'owner') await shot(d, 'settings_' + w + 'x' + h + (scale ? '_large' : '')); }
    check(!bad.length, w + 'x' + h + (scale ? ' enlarged' : '') + ': the row is in sight at once and fits, whatever it says', bad); await d.context().close();
  }
  await never.waitForTimeout(Math.max(0, 15600 - (Date.now() - t0)));
  check((await row(never)) === null && await never.evaluate(() => document.querySelector('[data-st="line"]').checkVisibility()), 'no answer at all: after a quarter of a minute the row goes, for it could never be pressed', await row(never)); await never.context().close();
}

// ------------------------------------------------------------------ meeting
async function partMeeting() {
  const check = checker('meeting'), into = async (p) => { await p.locator('[data-act="coop"]').click(); await p.waitForFunction(() => document.querySelector('.co-list .co-none, .co-list .co-entry')); await p.waitForTimeout(300); };
  const line = (p) => p.evaluate(() => { const e = document.querySelector('.coop .iv-line'); return e && e.checkVisibility() ? e.querySelector('p').innerText.replace(/\s+/g, '') : ''; }), waits = (p, re, ms = 4500) => p.waitForFunction((r) => { const e = document.querySelector('.coop .iv-line'); return new RegExp(r).test(e ? e.innerText.replace(/\s+/g, '') : ''); }, re.source, { timeout: ms }).then(() => true, () => false);
  for (const [w, h] of [[390, 844], [844, 390], [320, 568], [568, 320], [820, 1180], [1440, 900]]) {
    const p = await open({ w, h, touch: w < 1300, init: claude({}) }); await into(p);
    const said = await line(p), f = await p.evaluate(faults, '.dlg.coop'), sight = await p.evaluate(() => { const b = document.querySelector('.iv-line button').getBoundingClientRect(), v = document.querySelector('.co-b').getBoundingClientRect(); return b.top >= v.top && b.bottom <= v.bottom; });
    check(said === 'いまは自分しか開けない。Commenterで招待する' && sight && !f.length, w + 'x' + h + ': above the rooms it says that nobody else can come yet', [said, sight, f]);
    await shot(p, 'meeting_' + w + 'x' + h); await p.context().close();
  }
  const p = await open({ init: claude({}) }); await into(p);
  await p.locator('.iv-line button').tap(); await p.waitForTimeout(400); const s = await share(p);
  check(s.sets.length === 1 && s.sets[0].own && await p.evaluate(() => window.__share.state.open && !!document.querySelector('.co-list')), 'a tap opens the sheet of the platform; the meeting stays', s);
  await p.evaluate(() => window.__share.close({ access: 'users' }));
  check(await waits(p, /^$/) && !(await line(p)), 'invited: the line is gone', await line(p));
  for (const a of ['public', 'org', 'friends', undefined]) { await p.evaluate((a) => window.__share.say({ access: a }), a); await p.waitForTimeout(320); if (await line(p)) check(false, String(a) + ': no line', await line(p)); }
  check(true, 'public, org, unknown: no line');
  for (const action of ['copy', 'export']) { await p.evaluate((action) => window.__share.say({ action, access: 'owner' }), action); const said = await waits(p, /いまは自分しか/); check(said && !(await p.$('.iv-line button')), action + ': it still says that nobody else can come, but offers nothing that would invite nobody', await line(p)); }
  await p.evaluate(() => window.__share.say({ action: 'share', access: 'users' })); await waits(p, /^$/);
  // a toast would lie under the dark of the sheet
  await p.evaluate(() => window.__share.say({ access: 'owner' })); await waits(p, /いまは自分しか/); await padOn(p, '.iv-line button');
  check(await waits(p, NO_SHEET) && !(await toasts(p)).length && await p.evaluate(() => document.activeElement === document.querySelector('.iv-line button') || window.__fog.PadNav.cur === document.querySelector('.iv-line button')), 'the controller: that it wants a finger stands in the line itself, and the ring stays on the button', [await line(p), await toasts(p)]);
  check(await waits(p, /いまは自分しか/, 9000), '… and after a while the line says again what it is about', await line(p));
  for (const key of [false, true]) {
    const d = await open({ w: 1280, h: 800, touch: false, init: claude({}) }); await into(d); if (key) { await d.keyboard.press('ArrowDown'); await frames(d); } else await pad(d, 13);
    const n = await walk(d, '.iv-line button', 'up', { key }); check(n >= 0, (key ? 'the arrow keys' : 'the ring') + ' of its own accord gets to the button', n); await d.context().close();
  }
  { const d = await open({ w: 568, h: 320, init: claude({ decline: 'quiet' }) }); await into(d); await d.locator('.iv-line button').tap(); const said = await waits(d, NO_SHEET);
    const lines = await d.evaluate(() => { const e = document.querySelector('.iv-line p'), out = [], r = document.createRange(), t = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let y = -99; for (let n; (n = t.nextNode());) for (let i = 0; i < n.length; i++) { r.setStart(n, i); r.setEnd(n, i + 1); const q = r.getClientRects()[0]; if (!q) continue; if (Math.abs(q.top - y) > 6) { out.push(''); y = q.top; } out[out.length - 1] += n.data[i]; } return out; });
    check(said && ['開かなかった', 'もう一度', 'マウスで', '共有の'].every((s) => lines.some((l) => l.includes(s))) && !(await d.evaluate(faults, '.dlg.coop')).length, 'the word breaks between its phrases on the narrowest phone, too', lines); await shot(d, 'meeting_word_568x320'); await d.context().close(); }
  // in a room, and where the platform lends no button
  await p.locator('[data-act="make"]').tap(); await p.waitForSelector('.co-room', { timeout: 9000 });
  check(!(await p.evaluate(() => document.querySelector('.coop .iv-line'))), 'in a room there is no such line'); await p.context().close();
  const q = await open({ init: claude({ none: true }) }); await into(q); check(!(await line(q)), 'without the button of the platform there is no line'); await q.context().close();
}

// ------------------------------------------------------------------ web
const LINK = /リンクを写した。友達とのトークに貼り付けて送る/, sent = `window.__sent = []; navigator.share = (d) => { window.__sent.push([d, navigator.userActivation.isActive]); return window.__no ? Promise.reject(Object.assign(new Error('no'), { name: window.__no })) : Promise.resolve(); };`;
async function partWeb() {
  const check = checker('web'), CLIP = ['clipboard-read', 'clipboard-write'], clip = (p) => p.evaluate(() => navigator.clipboard.readText());
  // ---- as it is put on the web: below a folder, no file missing, nothing that looks for claude.ai
  missing.length = 0;
  const p = await open({ url: SITE + 'index.html', init: [sent], grant: CLIP, hub: false }); await p.locator('.ti-start').tap(); await p.waitForFunction(() => window.__fog.G.screen === 'hub' && !document.body.classList.contains('scr-fresh')); await settings(p);
  let r = await row(p);
  check(r && r.who === '誰でも遊べる' && r.how === 'アカウントは要らない。このサイトでは一人で遊ぶ' && r.act === 'リンクを送る' && r.first && r.sight, 'everybody can play, no account is needed, and nobody expects to meet the others there', r);
  await p.locator('[data-st="invite"]').tap(); await p.waitForFunction(() => window.__sent.length);
  const [d, own] = (await p.evaluate(() => window.__sent))[0];
  check(d.url === PASSED && own && d.title === 'FOGLINE' && d.text.length < 60 && !(await toasts(p)).length, 'under a finger: the sheet of the phone, with the link and nothing of this visit in it', [d, own]);
  await p.evaluate(() => { window.__no = 'AbortError'; }); await p.locator('[data-st="invite"]').tap(); await p.waitForTimeout(300);
  check(!(await toasts(p)).length && !(await p.evaluate(() => document.querySelector('#modal.on'))), 'he has thought better of it: not a word', await toasts(p));
  await p.evaluate(() => { window.__no = 'NotAllowedError'; }); await p.locator('[data-st="invite"]').tap();
  check(await told(p, LINK) && (await clip(p)) === PASSED, 'the phone refuses its sheet: the link is copied instead', await toasts(p)); await p.context().close();
  // ---- a computer
  const m = await open({ w: 1280, h: 800, touch: false, url: SITE, init: [sent], grant: CLIP }); await settings(m); r = await row(m); await m.locator('[data-st="invite"]').click();
  check(r.act === 'リンクを写す' && await told(m, LINK) && (await clip(m)) === PASSED && !(await m.evaluate(() => window.__sent.length)), 'with a mouse the link is copied', [r, await toasts(m)]);
  await hush(m); await m.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('no')); window.__copied = ''; document.addEventListener('copy', () => { window.__copied = String(document.getSelection()) || document.activeElement.value; }); }); await m.locator('[data-st="invite"]').click();
  check(await told(m, LINK) && (await m.evaluate(() => window.__copied)) === PASSED, 'the clipboard refuses: copied out of a field', await m.evaluate(() => window.__copied));
  await m.evaluate(() => { document.execCommand = () => false; }); await m.locator('[data-st="invite"]').click(); await m.waitForSelector('.iv-dlg');
  const by = await m.evaluate(() => { const f = document.querySelector('.iv-url'); return [f.value, f.value.slice(f.selectionStart, f.selectionEnd), document.activeElement === f]; });
  check(by[0] === PASSED && by[1] === PASSED && by[2] && !(await m.evaluate(faults, '.iv-dlg')).length, 'and that refuses too: the link itself, marked, to be taken by hand', by); await shot(m, 'link_1280x800');
  await m.keyboard.press('Escape'); await m.waitForFunction(() => !document.querySelector('#modal.on'));
  await pad(m, 15); await m.evaluate(() => window.__fog.PadNav.focus(document.querySelector('[data-st="invite"]'))); await frames(m); await pad(m); await m.waitForSelector('.iv-dlg'); await m.waitForTimeout(400); const foot = await m.evaluate(() => document.getElementById('padbar').innerText); await pad(m, 1);
  check(await m.waitForFunction(() => !document.querySelector('#modal.on'), null, { timeout: 1500 }).then(() => true, () => false) && !/入力/.test(foot), 'the controller: ○ shuts it at once, for there is nothing to write in it', foot); await m.context().close();
  { const e = await open({ url: PASSED, hub: false, init: [sent] }); await e.locator('.ti-start').tap(); await e.waitForFunction(() => window.__fog.G.screen === 'hub' && !document.body.classList.contains('scr-fresh')); await settings(e); await e.locator('[data-st="invite"]').tap(); await e.waitForFunction(() => window.__sent.length);
    check((await e.evaluate(() => window.__sent[0][0].url)) === PASSED, 'whoever came by that link starts as everybody does, and passes on the same one', await e.evaluate(() => window.__sent)); await e.context().close(); }
  { const e = await open({ url: SITE }); await settings(e); check((await row(e)).act === 'リンクを写す' || await e.evaluate(() => typeof navigator.share === 'function'), 'a phone without such a sheet: the link is copied', await row(e)); await e.context().close(); }
  { const e = await open({ url: SITE }), own = await e.evaluate(async () => { const N = await import('./js/ui/news.js'); N.showNews(window.__fog.G.profile); const l = [...document.querySelectorAll('.news dd')].map((d) => d.textContent); return [l.length === N.NEWS.rows.length, l.filter((x) => x === N.NEWS.web[1]).length, l.some((x) => /友達を誘う/.test(x))]; });
    check(own[0] && own[1] === 1 && !own[2], 'the news say that nobody can be met on this site', own); await e.context().close(); }
  check(!missing.length, 'below a folder no file is missing', missing.slice(0, 5));

  // ---- the manifest
  const man = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8')), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), at = (html.match(/<link rel="manifest" href="([^"]+)">/) || [])[1];
  const type = (await fetch(ORIGIN + '/' + at)).headers.get('content-type') || '';
  check(at === 'manifest.webmanifest' && /^application\/manifest\+json/.test(type), 'linked relatively, and tools/serve.mjs knows its type', [at, type]);
  // a PNG has its size in its first piece, a lossy WebP behind the sign of its first picture, a WebP of the larger kind as one less in three bytes each
  const size = (f) => { const b = fs.readFileSync(path.join(root, f)), le = (i) => 1 + b.readUIntLE(i, 3), kind = b.toString('latin1', 12, 16); return b[0] === 0x89 ? b.readUInt32BE(16) + 'x' + b.readUInt32BE(20) : kind === 'VP8 ' ? (b.readUInt16LE(26) & 0x3fff) + 'x' + (b.readUInt16LE(28) & 0x3fff) : kind === 'VP8X' ? le(24) + 'x' + le(27) : '?'; };
  check(man.short_name === 'FOGLINE' && man.start_url === './' && man.scope === './' && man.display === 'fullscreen' && man.display_override.join() === 'fullscreen,standalone' && man.background_color === '#0e1514' && man.theme_color === '#0e1514', 'name, start, scope, the whole screen, colours', man);
  check(man.icons.length && man.icons.every((i) => !/^(\/|https?:)/.test(i.src) && size(i.src) === i.sizes), 'every icon is there, in the size it is said to have', man.icons);
  check(fs.existsSync(path.join(root, '.nojekyll')) && fs.statSync(path.join(root, '.nojekyll')).size === 0, '.nojekyll is there and empty');
  { const e = await open({ url: SITE }), c = await e.context().newCDPSession(e), got = await c.send('Page.getAppManifest'), no = await c.send('Page.getInstallabilityErrors');
    check(got.url === SITE + 'manifest.webmanifest' && !got.errors.length, 'the browser reads it without a complaint', got.errors); check(!no.installabilityErrors.filter((x) => x.errorId !== 'in-incognito').length, 'and could install the game', no.installabilityErrors); await e.context().close(); }

  // ---- in the frame of somebody else, without the platform: nothing at all
  { const ctx = await browser.newContext({ viewport: { width: 390, height: 800 } }), e = await ctx.newPage(); await ctx.addInitScript({ content: `Object.defineProperty(Navigator.prototype, 'standalone', { get: () => false, configurable: true });` }); await e.goto('http://localhost:' + (PORT + 2) + '/'); const f = await (await e.waitForSelector('#f')).contentFrame();
    await f.waitForFunction(() => window.__fogBooted === true && window.__fog.G.screen === 'hub', null, { timeout: 20000 }); await f.evaluate(() => { window.__fog.G.dev = false; window.__fog.App.show('hub', 'deploy'); }); const home = await f.evaluate(() => !!document.querySelector('.dp-home')); await f.evaluate(() => window.__fog.App.show('hub', 'settings'));
    const sec = await f.evaluate(() => { const r = document.querySelector('[data-invite]'); return [r.checkVisibility(), r.closest('.st-sec').checkVisibility(), [...document.querySelectorAll('[data-pane="settings"] .st-h')].filter((h) => h.checkVisibility()).map((h) => h.textContent)[0]]; });
    check(!sec[0] && !sec[1] && sec[2] === '音' && !home, 'a foreign frame: no row, no empty section, nothing about a home screen', [sec, home]); await ctx.close(); }

  // ---- what is kept shall last: asked for once there is something, and only where nobody is asked
  const asks = `window.__asks = 0; navigator.storage.persist = async () => { window.__asks++; return false; };`, n = (p) => p.evaluate(() => window.__asks), home = (p) => p.evaluate(() => { const { App } = window.__fog; App.show('title'); App.show('hub', 'deploy'); });
  { const e = await open({ url: SITE, init: [asks], raids: 0 }); await home(e); const before = await n(e); await e.evaluate(() => { window.__fog.G.profile.stats.raids = 1; }); await home(e); const first = await n(e); await home(e);
    check(before === 0 && first === 1 && await n(e) === 1, 'the browser is asked to keep the store after the first raid, and once', [before, first, await n(e)]); await e.context().close(); }
  for (const [name, init] of [['Firefox would put a question to him', [asks, 'window.mozInnerScreenX = 0;']], ['on claude.ai', [asks, ...claude({})]]]) { const e = await open({ url: SITE, init, raids: 3 }); await home(e); check(await n(e) === 0, name + ': not asked', await n(e)); await e.context().close(); }
  { const e = await open({ url: SITE, init: [`Object.defineProperty(navigator, 'storage', { value: undefined });`], raids: 3 }); await home(e); await settings(e); check(!!(await row(e)), 'an engine without it: nothing breaks'); await e.context().close(); }
}

// ------------------------------------------------------------------ home
async function partHome() {
  const check = checker('home'), IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1', alone = (v) => `Object.defineProperty(Navigator.prototype, 'standalone', { get: () => ${v}, configurable: true });`, MAC = `window.GestureEvent = class extends UIEvent {};`;
  const come = async (o = {}) => { const p = await open({ url: SITE, agent: IOS, raids: 0, ...o, init: o.init || [alone(false)] }); await p.evaluate(() => { window.__fog.G.dev = false; window.__fog.App.show('hub', 'deploy'); }); await p.waitForFunction(() => !document.body.classList.contains('scr-fresh')); return p; };
  const there = (p) => p.evaluate(() => { const e = document.querySelector('.dp-home'); return !!e && e.checkVisibility(); }), store = async (p) => { await settings(p); return p.evaluate(() => document.querySelector('[data-cloudtext]').innerText.replace(/\s+/g, '')); };
  for (const [w, h] of [[390, 844], [390, 664], [320, 568], [844, 390], [667, 375], [568, 320], [820, 1180], [1180, 820]]) {
    const p = await come({ w, h }), f = await p.evaluate(faults, '.dp-home');
    const go = await p.evaluate(() => { const r = document.querySelector('.dp-go').getBoundingClientRect(), a = document.querySelector('.dp-home').getBoundingClientRect(); return r.bottom <= innerHeight && r.height > 40 && (a.bottom <= r.top + 1 || a.right <= r.left + 1) && a.top >= 0; });
    await shot(p, 'home_' + w + 'x' + h); await p.locator('.dp-home').tap(); await p.waitForSelector('.home-dlg'); await p.waitForTimeout(320);
    const g = await p.evaluate(faults, '.home-dlg'), sight = await p.evaluate(() => { const v = document.querySelector('.hs').getBoundingClientRect(); return [...document.querySelectorAll('.hs li, .hs p')].every((e) => e.getBoundingClientRect().bottom <= v.bottom + 1); });
    await shot(p, 'homesheet_' + w + 'x' + h); check(!f.length && go && !g.length && sight, w + 'x' + h + ': the row beside 出撃する, and its sheet with all steps and the reason in sight', [f, go, g, sight]); await p.context().close();
  }
  const p = await come(); await p.locator('.dp-home').tap(); await p.waitForSelector('.home-dlg'); await p.waitForTimeout(320);
  const says = await p.evaluate(() => document.querySelector('.home-dlg').innerText.replace(/\s+/g, ''));
  check(/ブラウザの共有ボタンを押す/.test(says) && /「ホーム画面に追加」を選ぶ/.test(says) && /できたアイコンから開いて始める/.test(says) && /ここで遊んだ進行は、アイコンから開いたほうには自動では移らない。始める前に追加する。/.test(says) && /7日間開かないと消える/.test(says), 'the three steps, and why before he begins', says);
  await p.locator('.home-dlg [data-close]').tap(); await p.waitForTimeout(200); const closed = await there(p);
  await p.locator('.dp-home').tap(); await p.waitForSelector('.home-dlg'); await p.waitForTimeout(320); await p.locator('.home-dlg [data-act="stay"]').tap(); await p.waitForTimeout(200); const away = await there(p);
  await p.reload({ waitUntil: 'load' }); await boot(p); await p.evaluate(() => { window.__fog.G.dev = false; window.__fog.App.show('hub', 'deploy'); });
  check(closed && !away && !(await there(p)), 'closing it leaves the row; 「追加しないで遊ぶ」 puts it away for good', [closed, away, await there(p)]);
  check((await store(p)) === 'この端末に保存。このブラウザでは、7日間開かないと進行が消える。下の引き継ぎコードで残せる', '保存先 says that the browser forgets, and how to keep it', await store(p)); await p.context().close();
  // ---- with the controller and the keyboard
  { const k = await come(); await k.evaluate(() => document.querySelector('.dp-home').focus()); await k.keyboard.press('Enter'); await k.waitForSelector('.home-dlg'); await k.waitForTimeout(330); await k.keyboard.press('Escape'); await k.waitForTimeout(150); const back = await k.evaluate(() => !document.querySelector('#modal.on') && document.activeElement === document.querySelector('.dp-home'));
    await pad(k, 15); await k.evaluate(() => window.__fog.PadNav.focus(document.querySelector('.dp-home'))); await frames(k); await pad(k); await k.waitForSelector('.home-dlg'); await k.waitForTimeout(400); await pad(k, 1); check(back && await k.waitForFunction(() => !document.querySelector('#modal.on'), null, { timeout: 2000 }).then(() => true, () => false), 'the keyboard and the controller get there and back', back); await k.context().close(); }
  { const k = await come(); await pad(k, 15); await k.evaluate(() => window.__fog.PadNav.focus(document.querySelector('.dp-home'))); await frames(k); await pad(k); await k.waitForSelector('.home-dlg'); await k.waitForTimeout(400); await pad(k); await k.waitForTimeout(250);
    check(!(await k.evaluate(() => document.querySelector('#modal.on'))) && await there(k), 'the controller, × twice in a row: the sheet shuts, and the row has not been put away for good', await k.evaluate(() => !!document.querySelector('#modal.on'))); await k.context().close(); }
  // ---- one thing at a time: a code goes into the place where he will play
  { const q = await come(), rows = () => q.evaluate(() => [!!document.querySelector('.dp-home'), !!document.querySelector('.dp-copy')]), first = await rows(); await q.locator('.dp-home').tap(); await q.waitForSelector('.home-dlg'); await q.waitForTimeout(320); await q.locator('.home-dlg [data-act="stay"]').tap(); await q.waitForTimeout(200);
    const then = await rows(); check(first.join() === 'true,false' && then.join() === 'false,true', 'the home screen first; 「続きから遊ぶ」 comes once he stays in the browser', [first, then]); await q.context().close(); }
  { const q = await come({ init: [alone(true)] }), r = await q.evaluate(() => [!!document.querySelector('.dp-home'), !!document.querySelector('.dp-copy')]); check(r.join() === 'false,true', 'from the home screen: 「続きから遊ぶ」 at once', r); await q.context().close(); }
  // ---- he has played on in that browser: a code, and with it the way onto the home screen; not after every raid, but again when much has been played since
  for (const [w, h] of [[390, 844], [320, 568], [568, 320]]) { const q = await come({ w, h, raids: 3 }), row = (raids) => q.evaluate((n) => { const { G, App } = window.__fog; if (n) G.profile.stats.raids = n; App.show('hub', 'deploy'); const e = document.querySelector('.dp-copy [data-act]'), g = document.querySelector('.dp-go').getBoundingClientRect(); return [e ? e.dataset.act + ' ' + e.textContent.replace(/\s+/g, '') : '', g.bottom <= innerHeight && g.top >= 0]; }, raids), first = await row(0);
    await shot(q, 'week_' + w + 'x' + h); await q.locator('.dp-copy .nw').tap(); await q.waitForSelector('.cy-f'); await q.waitForTimeout(450); const cy = await q.evaluate(() => document.querySelector('.cy').innerText.replace(/\s+/g, '')), f = await q.evaluate(faults, '#modal .cy'); await shot(q, 'weekcode_' + w + 'x' + h);
    await q.locator('#modal [data-act="copy"]').tap(); await q.waitForFunction(() => /写した/.test(document.querySelector('.cy-say').textContent)); await q.locator('#modal [data-close]').tap(); await q.waitForFunction(() => !document.querySelector('#modal.on')); await q.waitForTimeout(450);
    const rows = []; for (const n of [3, 4, 7, 8]) rows.push((await row(n))[0].split(' ')[0]);
    check(first[0] === 'copy 引き継ぎコードを作る7日間開かないと進行が消える。その前に文字にして残す' && first[1] && /ホーム画面に追加したアイコンや、別の端末で使うと、続きから遊べる。/.test(cy) && !f.length && rows.join() === ',,,copy', w + 'x' + h + ': who has begun in such a browser is told of the seven days until there is a code, and again five raids later', [first, cy, f, rows]); await q.context().close(); }
  // ---- who does not need it
  for (const [name, o, forgets] of [['somebody who has begun', { raids: 1 }, true], ['opened from the home screen', { init: [alone(true)] }, false], ['no iPhone', { init: [], agent: undefined }, false], ['a Mac, Safari', { w: 1280, h: 800, touch: false, init: [alone(false), MAC] }, true], ['a Mac, from the Dock', { w: 1280, h: 800, touch: false, init: [alone(true), MAC] }, false], ['a Mac, Chrome', { w: 1280, h: 800, touch: false, init: [], agent: undefined }, false], ['on claude.ai', { init: [alone(false), ...claude({})] }, false]]) {
    const q = await come(o), is = await there(q), st = await store(q);
    check(!is && /7日間/.test(st) === forgets, name + ': no such row' + (forgets ? ', but 保存先 says it' : ', and 保存先 as ever'), [is, st]);
    check(/^この端末に保存/.test(st) && /クラウド/.test(st) === (name === 'on claude.ai'), name + ': of a cloud that cannot be used 保存先 speaks only where others have one', st); await q.context().close();
  }
  check(await (async () => { const q = await come(); await q.evaluate(() => { window.__fog.App.startRaid = () => new Promise(() => {}); document.querySelector('.dp-go').click(); }); await q.waitForTimeout(100); const off = await q.evaluate(() => document.querySelector('.dp-home').disabled); await q.context().close(); return off; })(), 'while a raid is being made the row takes no press');
}

for (const [name, run] of Object.entries({ share: partShare, meeting: partMeeting, web: partWeb, home: partHome })) if (PARTS.includes(name)) await run();
checker('all')(!errors.length, 'no error in any page', errors.slice(0, 6));
await browser.close(); site.close(); other.close();
console.log((fails ? 'FAIL' : 'PASS') + '  ' + passed + ' checks passed, ' + fails + ' failed');
process.exit(fails ? 1 : 0);
