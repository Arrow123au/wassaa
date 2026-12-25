// A friend plays too: the save of somebody who may only look on, who has no account, or who came through the plain web site; the places where Safari
// forgets it; and the 引き継ぎコード, the text that carries a progress from one device to another.
// Usage: node tests/friend.e2e.mjs [--port=8783] [--only=<letters>]   (PASS/FAIL per check; exit 1 on failure; about 100 s)
// The code: js/core/save.js (meet, over), js/core/platform.js (shortLived), js/core/copy.js, js/ui/copyui.js, restoreSave in js/main.js.
// What a code holds, and what one made by a stranger may not do: copy.test.mjs. Several devices and tabs of the owner: sync.e2e.mjs, tabs.e2e.mjs.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { gzipSync } from 'node:zlib';
import path from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright'), root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const opt = (k) => (process.argv.find((a) => a.startsWith('--' + k + '=')) || '').split('=')[1], PORT = Number(opt('port') || 8783), ORIGIN = 'http://localhost:' + PORT, AROUND = 'http://127.0.0.1:' + PORT + '/around.html', KEY = 'fogline.profile.v1';
let fails = 0;
const check = (ok, name, info = '') => { if (!ok) fails++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok || info === '' ? '' : '  ' + (typeof info === 'string' ? info : JSON.stringify(info)))); };
const server = spawn(process.execPath, [path.join(root, 'tools/serve.mjs'), String(PORT)], { cwd: root, stdio: 'ignore' });
process.on('exit', () => { try { server.kill(); } catch (e) { /* gone */ } });
for (let i = 0; i < 50; i++) { try { if ((await fetch(ORIGIN + '/index.html')).ok) break; } catch (e) { /* not yet */ } await new Promise((r) => setTimeout(r, 100)); }
const browser = await chromium.launch({ args: ['--disable-features=LocalNetworkAccessChecks'] }), errors = [], wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** Runs in every page before the game: who opens it, what the platform answers him, and what is written down for the checks. */
function setup({ who, brief, prof, key, origin, may, takes }) {
  if (location.origin !== origin) return;                                                // the page around the frame
  addEventListener('storage', (e) => { if (window.__asleep) e.stopImmediatePropagation(); });      // a tab that sleeps hears of nothing (part D)
  if (brief) window.GestureEvent = function GestureEvent() {};                          // Safari's own: in a frame of another site it keeps nothing after it is quit
  if (prof && !localStorage.getItem('__been')) { localStorage.setItem('__been', '1'); localStorage.setItem(key, prof); }
  const said = (window.__said = []), calls = (window.__calls = []);
  setInterval(() => {
    const c = document.querySelector('[data-cloud] .cloud-tx')?.textContent, m = document.querySelector('#modal.on');
    if (c && said.at(-1) !== c) said.push(c);
    if (m) window.__asked = m.textContent;
  }, 30);
  if (who === 'plain') return;                                                          // the web site: no `window.claude`
  const snap = (r, cache) => ({ exists: r != null, data: () => (r == null ? undefined : JSON.parse(r)), metadata: { fromCache: !!cache } }), subs = [];
  window.__push = async () => { const r = await window.__cloud('get'); for (const cb of subs) cb(snap(r)); };
  const db = { doc: () => ({
    async get() { calls.push('get'); return snap(await window.__cloud('get')); },
    async set(d) { calls.push('set'); if (!takes) throw Object.assign(new Error('Invalid request'), { code: 'invalid_argument' }); await window.__cloud('set', JSON.stringify(d)); },
    onSnapshot(cb) {
      calls.push('listen'); subs.push(cb);
      (async () => { cb(snap(await window.__cloud('get'), true)); await new Promise((r) => { window.__cloud('delay').then((ms) => setTimeout(r, ms)); }); if (subs.includes(cb)) cb(snap(await window.__cloud('get'))); })();
      return () => { calls.push('leave'); subs.splice(subs.indexOf(cb), 1); };
    },
  }) };
  const user = { id: async () => (who === 'nobody' ? null : 'u1'), isOwner: async () => who === 'owner', canEdit: async () => who === 'owner' || who === 'editor', can: async () => may };
  const caps = { signedout: {}, public: { db } }[who] || { db, user };
  window.claude = { use: async (n) => caps[n] || null };
}
/** What the platform says for `can('data.write')`, true or null (not told), and whether it takes what he writes. */
const gives = (who) => { const own = who === 'owner' || who === 'editor'; return { may: own || null, takes: own }; };
const world = (doc = null) => ({ doc, sets: 0, delay: 200, pages: [] });

/** One person's browser. who: owner | editor | viewer (invited, may only look on) | nobody (a public link, signed in, no id) | public (no `user` at all) | signedout | plain (the web site); brief: Safari, in the frame of another site */
async function person(who, { brief = false, prof = null, w = world(), size = [844, 390], init = null, ...more } = {}) {
  const ctx = await browser.newContext({ viewport: { width: size[0], height: size[1] }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  await ctx.route('**/around.html', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><style>body{margin:0}iframe{position:fixed;inset:0;width:100%;height:100%;border:0}</style><iframe src="' + ORIGIN + '/index.html?dev=1&seed=74&scene=hub"></iframe>' }));
  await ctx.exposeBinding('__cloud', (src, op, data) => {
    if (op === 'delay') return w.delay;
    if (op === 'set') { w.doc = data; w.sets++; for (const f of w.pages) if (f !== src.frame && !f.isDetached()) setTimeout(() => f.evaluate(() => window.__push && window.__push()).catch(() => {}), 60); }
    return op === 'get' ? w.doc : null;
  });
  await ctx.addInitScript(setup, { who, brief, prof: prof && JSON.stringify(prof), key: KEY, origin: ORIGIN, ...gives(who), ...more });
  if (init) await ctx.addInitScript(init);
  return Object.assign(ctx, { w, brief });
}
/** → the frame in which the game runs (`pg`: the page with the keyboard) */
async function open(ctx, settle = true) {
  const pg = await ctx.newPage(); pg.on('pageerror', (e) => errors.push(e.message)); pg.on('console', (m) => { if (m.type() === 'error' && !/Clipboard API/.test(m.text())) errors.push(m.text()); });      // Chromium says so itself when a frame may not use it
  await pg.goto(ctx.brief ? AROUND : ORIGIN + '/index.html?dev=1&seed=74&scene=hub', { waitUntil: 'load' });
  const f = ctx.brief ? await (await pg.waitForSelector('iframe')).contentFrame() : pg.mainFrame();
  f.pg = pg; ctx.w.pages.push(f);
  await booted(f, settle); return f;
}
const booted = async (f, settle = true) => { await f.waitForFunction(() => window.__fogBooted === true, null, { timeout: 30000 }); if (settle) await until(f, () => window.__fog.G.cloud.status !== 'connecting'); await until(f, () => !document.body.classList.contains('scr-fresh')); };
const until = (f, fn, a, ms = 15000) => f.waitForFunction(fn, a, { timeout: ms, polling: 60 }).then(() => true, () => false);
const modal = (f) => f.evaluate(() => { const m = document.getElementById('modal'); return m.classList.contains('on') ? m.textContent.replace(/\s/g, ' ') : ''; });
const toasts = (f) => f.evaluate(() => [...document.querySelectorAll('#toasts > *')].map((t) => t.textContent).join(' / '));
const tap = async (f, sel) => { await until(f, () => !document.body.classList.contains('scr-fresh')); await f.locator(sel).first().click({ timeout: 8000 }); };
/** … that opens a sheet: it takes no taps in its first quarter of a second. */
const sheet = async (f, sel, has = '.cy') => { await tap(f, sel); const ok = await until(f, (s) => !!document.querySelector('#modal.on ' + s), has); await wait(420); return ok; };
const close = async (f) => { await tap(f, '#modal [data-close]'); await until(f, () => !document.querySelector('#modal.on')); await wait(420); };
const save = (f, fn, a) => f.evaluate(([src, a]) => { const { G, App } = window.__fog; new Function('p', 'a', src)(G.profile, a); App.save(); }, [fn, a]);
/** What stands on the screen: the chip, the row of the 引き継ぎコード on the 出撃 tab, the line in the settings. */
const look = (f) => f.evaluate(async () => ({
  st: window.__fog.G.cloud.status, chip: document.querySelector('#scr-hub [data-cloud] .cloud-tx').textContent, row: document.querySelector('.dp-copy [data-act]')?.dataset.act || '', rows: document.querySelectorAll('.dp-copy').length,
  text: document.querySelector('.dp-copy')?.textContent || '',
}));
const line = async (f) => { await tap(f, '.hub-tab[data-tab="settings"]'); const s = await f.evaluate(() => document.querySelector('#scr-hub [data-cloudtext]').textContent); await tap(f, '.hub-tab[data-tab="deploy"]'); return s; };
const profile = (f) => f.evaluate(() => JSON.parse(JSON.stringify(window.__fog.G.profile))), stored = (f) => f.evaluate((k) => localStorage.getItem(k), KEY);
const now = async (f) => { const p = await profile(f); return [p.stats.raids, p.xp, p.credits]; };
/** The progress, without what belongs to one line of saves and to the moment. */
const bare = ({ rev, wid, savedAt, sync, fresh, ...p }) => ({ ...p, body: { ...p.body, at: 0 } });
const goes = async (f) => { await tap(f, '.dp-go'); return until(f, () => window.__fog.G.raid?.state === 'play' && window.__fog.G.screen === 'raid', null, 30000); };
const home = async (f) => { await f.evaluate(() => { const g = window.__fog; g.god(true); g.give('v_goldbar', 1); g.extract(); }); await until(f, () => window.__fog.G.screen === 'result'); await f.evaluate(() => window.__fog.App.show('hub', 'deploy')); await until(f, () => !document.body.classList.contains('scr-fresh')); await wait(300); };

const CAREER = JSON.parse(readFileSync(path.join(root, 'tests/fixtures/career40.json'), 'utf8'));     // forty raids, played by tools/autoplay.mjs
const codeOf = (f) => f.evaluate(async () => (await import('./js/core/copy.js')).writeCopy(window.__fog.G.profile));
const maker = await open(await person('plain', { prof: CAREER })), CODE = await codeOf(maker), FULL = await profile(maker);
// … and a player who has been out eight times, as he lies on the device and in the cloud
const PROG = { ...FULL, credits: 60109, xp: 5559, level: 4, stats: { ...FULL.stats, raids: 8 }, rev: 40, wid: 'before', savedAt: Date.now() - 6e4, sync: { cloud: { rev: 40, wid: 'before', past: [] }, past: [] } };
const docOf = ({ sync, ...p }, past = []) => JSON.stringify({ v: 2, rev: p.rev, wid: p.wid, past, savedAt: p.savedAt, json: JSON.stringify(p) });
await maker.pg.context().close();
/** A code made by hand. */
const pack = (o, head = 'FOGLINE1.') => head + gzipSync(typeof o === 'string' || Buffer.isBuffer(o) ? o : JSON.stringify(o)).toString('base64').replaceAll('+', '-').replace(/=+$/, '') + '.';
const paste = (f, code) => f.evaluate((t) => { const e = document.querySelector('.cy-f'); e.focus(); e.select(); document.execCommand('insertText', false, t); }, code);     // letters that are typed: nothing is said before he asks

const HERE = 'この端末に保存', LOST = '同期エラー', WAIT = 'クラウド接続中', SYNC = 'クラウド同期済み', BRIEF = '一時保存';
const parts = {
  /** Everybody plays his first raid: what is said at each moment, what is asked of the cloud, and that nothing stands before the raid. */
  async A() {
    const one = async (who, brief) => {
      const cloud = who === 'owner' || who === 'editor', label = cloud ? SYNC : brief ? BRIEF : HERE, name = who + (brief ? ', Safari in a frame: ' : ': '), ctx = await person(who, { brief }), f = await open(ctx);
      const first = await look(f);
      check(first.chip === label && first.row === (cloud ? '' : 'paste') && first.rows === (cloud ? 0 : 1), name + 'the first look: 「' + label + '」' + (cloud ? '' : ', and a way to go on from another device'), first);
      check(await goes(f) && !(await f.evaluate(() => window.__asked)), name + 'the first raid begins without a question', await modal(f));
      await home(f);
      const after = await look(f), want = cloud || !brief ? '' : 'copy';
      check(after.chip === label && after.row === want, name + 'after it: ' + (want ? 'a way to keep it as a code' : 'nothing more to say'), after);
      if (who === 'viewer') await until(f, () => window.__calls.includes('leave'));
      const said = (await f.evaluate(() => window.__said)).filter((t) => t !== WAIT), calls = await f.evaluate(() => window.__calls || []);
      check(said.length === 1 && said[0] === label, name + 'no other word about the save in between', said);
      // it looks a second time when something was saved while it looked: only one try to write counts
      check(cloud ? ctx.w.sets > 0 && !!ctx.w.doc : !ctx.w.doc && (who === 'viewer' ? /^listen,(get,)+set,leave$/ : /^$/).test(calls.join()), name + (cloud ? 'the progress lies in the cloud' : who === 'viewer' ? 'one try to write, then the cloud is left alone' : 'the cloud is not asked for anything'), calls);
      const text = await line(f);
      check(text === (cloud ? 'クラウドに同期済み' : brief ? 'この端末に一時保存。ブラウザを終了すると進行が消える。下の引き継ぎコードで残せる' : who === 'plain' ? 'この端末に保存' : 'この端末に保存（クラウド保存は使えない）'), name + 'the settings say the same', text);
      const p = await profile(f);
      await f.pg.reload(); const g = brief ? await (await f.pg.waitForSelector('iframe')).contentFrame() : f; await booted(g);
      check((await profile(g)).stats.raids === 1 && (await profile(g)).xp === p.xp && (await look(g)).chip === label, name + 'loaded again: it is still there', [await now(g), await look(g)]);
      if (who !== 'viewer') { await ctx.close(); return; }
      // the owner is asked again after 15 s when a write has failed; here it would be the same answer for ever
      const at = (await g.evaluate(() => window.__calls)).length; await save(g, 'p.credits += 5'); await wait(17000); await save(g, 'p.credits += 5'); await wait(1800);
      const more = (await g.evaluate(() => window.__calls)).slice(at);
      check(more.filter((c) => c === 'set').length <= 1 && (await look(g)).chip === label && !(await modal(g)), name + 'seventeen seconds later nobody has asked again', [more, await look(g)]);
      await ctx.close();
    };
    for (const who of ['viewer', 'editor', 'nobody', 'public', 'signedout', 'plain', 'owner']) await Promise.all([false, true].map((brief) => (who === 'plain' && brief ? null : one(who, brief))));
  },

  /** Out of the place that forgets, and on from there on another device. */
  async B() {
    const ctx = await person('viewer', { brief: true, prof: CAREER }), a = await open(ctx);
    const row = await look(a);
    check(row.row === 'copy' && row.chip === BRIEF && /ブラウザを終了すると進行が消える。/.test(row.text), 'Safari in a frame, a progress in no code: the row says so', row);
    await sheet(a, '.dp-copy .nw');
    const made = await a.evaluate(() => ({ code: document.querySelector('.cy-f').value, ro: document.querySelector('.cy-f').readOnly, line: document.querySelector('.cy-p').textContent.replace(/\s/g, ' '), file: !!document.querySelector('#modal [data-act="file"]') }));
    check(/^FOGLINE1\.[\w/-]{500,}\.$/.test(made.code) && made.ro && /^Lv 13（65,250 XP）・1,289,647 CR・出撃 40 回/.test(made.line) && !made.file, 'the sheet: what is in the code, the code, and no file where none can be stored', { ...made, code: made.code.slice(0, 40) });
    await tap(a, '#modal [data-act="copy"]'); await until(a, () => /写した/.test(document.querySelector('.cy-say').textContent));
    const copied = await a.evaluate(() => [document.querySelector('.cy-say').textContent, document.querySelector('#modal [data-act="copy"]').textContent, document.activeElement.dataset.act]);
    check(copied.join() === '写した。メモなどに貼り付けて残す,写した,copy', '「写す」 where the clipboard is closed to the frame: out of the field, and it says that it is done', copied);
    await close(a);
    check((await look(a)).row === '', 'the row is gone: this progress is in a code', await look(a));
    await a.pg.reload(); const a2 = await (await a.pg.waitForSelector('iframe')).contentFrame(); a2.pg = a.pg; await booted(a2);
    check((await look(a2)).row === '', 'also when the page is loaded again', await look(a2));
    const A = await profile(a2);

    const b = await open(await person('plain')), empty = await stored(b);
    check((await look(b)).row === 'paste', 'another device, the plain web site, nothing here: 「続きから遊ぶ」', await look(b));
    await sheet(b, '.dp-copy .nw'); await b.locator('.cy-f').click(); await b.pg.keyboard.press('Control+V');
    check(await until(b, () => /この進行で続けますか？/.test(document.getElementById('modal').textContent)), 'the code is pasted: the question comes by itself', await modal(b));
    const q = await b.evaluate(() => ({ lines: [...document.querySelectorAll('.cy-two dd')].map((e) => e.textContent.replace(/\s/g, ' ')), danger: !!document.querySelector('#modal .btn.danger'), on: document.activeElement.textContent }));
    check(q.lines[0].startsWith('Lv 13（65,250 XP）・1,289,647 CR・出撃 40 回') && q.lines[1] === 'まだ進行がない' && !q.danger && q.on === 'この進行で続ける' && (await stored(b)) === empty, 'it shows both, and nothing is lost with it', q);
    await wait(420); await tap(b, '#modal [data-act="go"]'); await until(b, () => window.__fog.G.profile.stats.raids === 40);
    const B = await profile(b);
    check(isDeepStrictEqual(bare(B), bare(A)) && B.xp === 65250, 'the same progress, to the last item', [await now(b), Object.keys(A).filter((k) => !isDeepStrictEqual(bare(A)[k], bare(B)[k]))]);
    check(isDeepStrictEqual(bare(JSON.parse(await stored(b))), bare(B)) && /引き継ぎコードの進行を読み込んだ/.test(await toasts(b)) && (await look(b)).row === '' && (await b.evaluate(() => document.querySelector('.hub-lv, [data-lv]')?.textContent || document.querySelector('#scr-hub').textContent)).includes('13'), 'it is saved, the game says so, and the 出撃 tab shows it', [await toasts(b), await look(b)]);
    await b.pg.reload(); await booted(b);
    check(isDeepStrictEqual(bare(await profile(b)), bare(B)) && (await look(b)).chip === HERE, 'loaded again: still there', await now(b));
    await tap(b, '.dp-go'); await until(b, () => /武器を装備していません/.test(document.getElementById('modal').textContent)); await wait(420); await tap(b, '#modal .btn.primary');       // forty raids have cost him his guns
    check(await until(b, () => window.__fog.G.raid?.state === 'play' && window.__fog.G.screen === 'raid', null, 30000) && (await profile(b)).stats.raids === 41, 'and his next raid begins', await modal(b)); await b.pg.context().close();

    await save(a2, 'p.stats.raids++; p.xp += 90'); await a2.evaluate(() => window.__fog.App.show('hub', 'deploy')); await until(a2, () => !document.body.classList.contains('scr-fresh'));
    check((await look(a2)).row === 'copy', 'one raid later the first device asks for a new code', await look(a2));
    // the settings, on a device that forgets: a code is used, and what came out of it is in a code already
    await tap(a2, '.hub-tab[data-tab="settings"]'); await sheet(a2, '[data-st="paste"]'); await paste(a2, made.code);
    await until(a2, () => /この進行で続けますか？/.test(document.getElementById('modal').textContent)); await wait(420);
    const hurt = await a2.evaluate(() => ({ note: document.querySelector('#modal .dlg-danger')?.textContent, danger: document.querySelector('#modal [data-act="go"]').classList.contains('danger'), on: document.activeElement.textContent }));
    check(hurt.note === 'この端末の進行は消え、元に戻せません。残すなら、先に引き継ぎコードを作ります。' && hurt.danger && hurt.on === 'やめる', 'where there is a progress already, it is a warning, and 「やめる」 lies under the finger', hurt);
    await tap(a2, '#modal [data-act="go"]'); await until(a2, () => window.__fog.G.profile.stats.raids === 40); await until(a2, () => !!document.querySelector('.dp-go'));
    check((await look(a2)).row === '' && (await now(a2)).join() === '40,65250,1289647', 'the 出撃 tab comes up with it, without asking for a code of what has just come out of one', [await look(a2), await now(a2)]);
    await ctx.close();
  },

  /** The owner uses a code: a new version of the same save, and all his devices follow it. */
  async C() {
    const w = world(docOf(PROG)), one = await person('owner', { w, prof: PROG }), two = await person('owner', { w, prof: PROG });
    const a = await open(one), tab = await open(one), b = await open(two), all = [a, tab, b];
    check((await look(a)).row === '' && (await look(a)).chip === SYNC && (await now(b))[0] === 8, 'the owner has no row on the 出撃 tab', await look(a));
    await a.pg.bringToFront(); await tap(a, '.hub-tab[data-tab="settings"]');
    const order = await a.evaluate(() => [...document.querySelectorAll('[data-st="copy"], [data-st="paste"], [data-st="reset"]')].map((e) => e.dataset.st + (e.disabled ? '-' : '')).join());
    check(order === 'copy,paste,reset', 'in the settings both lie above the reset', order);
    const before = [w.doc, await stored(a), JSON.stringify(await profile(a))];
    await sheet(a, '[data-st="paste"]'); await paste(a, CODE); await until(a, () => !!document.querySelector('.cy-two')); await wait(420);
    const q = await modal(a);
    check(q.includes('この端末とクラウドの進行は消え、元に戻せません。') && q.includes('Lv 4（5,559 XP）・60,109 CR・出撃 8 回'), 'he is told that the cloud goes with it', q);
    await close(a); await wait(1500);
    check(w.doc === before[0] && (await stored(a)) === before[1] && JSON.stringify(await profile(a)) === before[2], '「やめる」: nothing has changed', await now(a));
    await sheet(a, '[data-st="paste"]'); await paste(a, CODE); await until(a, () => !!document.querySelector('.cy-two')); await wait(420); await tap(a, '#modal [data-act="go"]');
    check(await until(a, () => window.__fog.G.profile.stats.raids === 40) && isDeepStrictEqual(bare(await profile(a)), bare(FULL)), '「この進行で続ける」: here it is', await now(a));
    const cloud = async (n) => { for (let i = 0; i < 80 && JSON.parse(JSON.parse(w.doc).json).stats.raids !== n; i++) await wait(100); return JSON.parse(JSON.parse(w.doc).json); };
    check(isDeepStrictEqual(bare(await cloud(40)), bare(FULL)) && JSON.parse(w.doc).rev > 40, 'the copy in the cloud is replaced, by a later version', JSON.parse(w.doc).rev);
    for (const [f, who] of [[tab, 'a second tab'], [b, 'a second device']]) check(await until(f, () => window.__fog.G.profile.stats.raids === 40) && isDeepStrictEqual(bare(await profile(f)), bare(FULL)) && !(await f.evaluate(() => window.__asked)), who + ' follows without a question', [await now(f), await f.evaluate(() => window.__asked)]);
    const late = await open(await person('owner', { w, prof: PROG }));
    check(await until(late, () => window.__fog.G.profile.stats.raids === 40) && !(await modal(late)), 'and one that was asleep, when it is opened', [await now(late), await modal(late)]);
    await save(b, 'p.credits += 777; p.stats.raids++'); await cloud(41);
    check(await until(a, () => window.__fog.G.profile.stats.raids === 41) && await until(tab, () => window.__fog.G.profile.stats.raids === 41) && (await now(a))[2] === FULL.credits + 777, 'they go on together from there', await Promise.all(all.map(now)));
    await wait(1500);
    const quiet = await Promise.all([...all, late].map(async (f) => [await modal(f), (await look(f)).chip]));
    check(quiet.every(([m, c]) => !m && c === SYNC), 'nobody is asked anything', quiet);
    for (const f of [one, two, late.pg.context()]) await f.close();
  },

  /** Not now: the save that lies here stays as it is, and the player reads why. */
  async D() {
    const use = async (f, name, word) => {
      const before = [await stored(f), JSON.stringify(await profile(f))];
      const r = await f.evaluate(async (code) => { document.getElementById('toasts').innerHTML = ''; const { readCopy } = await import('./js/core/copy.js'), r = readCopy(code); return [r.ok, window.__fog.App.restoreSave(r.p), document.getElementById('toasts').textContent]; }, CODE);
      const after = [await stored(f), JSON.stringify(await profile(f))];
      check(r[0] && r[1] === false && r[2] === word && after[0] === before[0] && after[1] === before[1], name + ': 「' + word + '」, and nothing has changed', [r, after[0] === before[0], after[1] === before[1]]);
    };
    const own = await person('plain', { prof: PROG }), a = await open(own), b = await open(own);
    const sets = async () => {
      await a.pg.bringToFront(); await a.evaluate(() => { window.__fog.App.startRaid({ skipChecks: true }); }); await until(a, () => window.__fog.G.raid?.state === 'play' && window.__fog.G.screen === 'raid', null, 30000); await a.evaluate(() => window.__fog.god(true));
      await until(b, () => /別のタブでレイド中/.test(document.getElementById('modal').textContent));
    };
    await sets(); await use(a, 'in a raid', 'レイド中は使えない'); await use(b, 'a raid in another tab', '別のタブでレイド中。終わってから、もう一度使う');
    // that tab falls asleep, this one goes on (「ここで続ける」) and takes the progress of a code, or begins anew: the raid over there was cut off all the same, whatever has been saved since
    const over = async (name, does, raids) => {
      await a.evaluate(() => { window.__asleep = true; });
      await tap(b, '#modal .btn.primary'); await until(b, () => window.__fog.G.screen === 'hub' && !window.__fog.G.profile.inRaid && !document.querySelector('#modal.on')); await b.waitForTimeout(400);
      const took = await does();
      const slept = await a.evaluate(() => window.__fog.G.raid?.state); await a.evaluate(() => { window.__asleep = false; document.dispatchEvent(new Event('visibilitychange')); });
      const woke = await until(a, (n) => window.__fog.G.screen === 'hub' && !window.__fog.G.raid && window.__fog.G.profile.stats.raids === n, raids, 6000); await wait(600);
      check(took && slept === 'play' && woke && !(await modal(a)) && !(await modal(b)), 'a tab that slept in a raid while another one went on and ' + name + ': its raid is over, it shows the same progress, and nobody is asked', [took, slept, woke, await now(a), await modal(a), await modal(b)]);
    };
    await over('used a code', () => b.evaluate(async (code) => { const { readCopy } = await import('./js/core/copy.js'); return window.__fog.App.restoreSave(readCopy(code).p); }, CODE), 40);
    await sets(); await over('began anew', async () => {
      b.evaluate(() => { window.__fog.App.resetSave(); }); await until(b, () => /初期化しますか/.test(document.getElementById('modal').textContent)); await wait(450);
      await tap(b, '#modal button:text-is("初期化する")'); return until(b, () => window.__fog.G.profile.stats.raids === 0);
    }, 0);
    await own.close();
    // the same with a reset
    { const two = await person('plain', { prof: PROG }), e = await open(two), g = await open(two);
      await e.pg.bringToFront(); await e.evaluate(() => { window.__fog.App.startRaid({ skipChecks: true }); }); await until(e, () => window.__fog.G.raid?.state === 'play' && window.__fog.G.screen === 'raid', null, 30000); await e.evaluate(() => { window.__fog.god(true); window.__asleep = true; });
      await until(g, () => /別のタブでレイド中/.test(document.getElementById('modal').textContent)); await tap(g, '#modal .btn.primary'); await until(g, () => window.__fog.G.screen === 'hub' && !window.__fog.G.profile.inRaid && !document.querySelector('#modal.on')); await g.waitForTimeout(400);
      g.evaluate(() => { window.__fog.App.resetSave(); }); await until(g, () => /初期化しますか/.test(document.getElementById('modal').textContent)); await wait(450); await tap(g, '#modal button:text-is("初期化する")'); await until(g, () => window.__fog.G.profile.stats.raids === 0);
      const lay = await e.evaluate(() => window.__fog.G.raid?.state); await e.evaluate(() => { window.__asleep = false; document.dispatchEvent(new Event('visibilitychange')); });
      const up = await until(e, () => window.__fog.G.screen === 'hub' && !window.__fog.G.raid && window.__fog.G.profile.stats.raids === 0, null, 6000); await wait(600);
      check(lay === 'play' && up && !(await modal(e)) && !(await modal(g)), 'and when the other tab has begun anew instead: over as well, and the new beginning stays', [lay, up, await now(e), await modal(e), await modal(g)]); await two.close(); }

    const slow = world(docOf(PROG)); slow.delay = 9000;
    const c = await open(await person('owner', { w: slow, prof: PROG }), false); await use(c, 'the cloud has not answered yet', 'クラウドを確認中。少し待って、もう一度使う'); await c.pg.context().close();

    const live = { ...PROG, rev: 41, wid: 'there', savedAt: Date.now(), inRaid: { at: Date.now() - 6e4, backup: PROG.loadout }, stats: { ...PROG.stats, raids: 9 } };
    const d = await open(await person('owner', { w: world(docOf(live, ['40/before'])), prof: PROG })); await use(d, 'a raid on another device', '別の端末でレイド中。終わってから、もう一度使う'); await d.pg.context().close();

    const mine = { ...PROG, rev: 42, wid: 'mine', credits: 61000 }, theirs = { ...PROG, rev: 41, wid: 'there', xp: 6000 };
    const e = await open(await person('owner', { w: world(docOf(theirs, ['40/before'])), prof: mine })); await until(e, () => /セーブデータが2つあります/.test(document.getElementById('modal').textContent));
    await use(e, 'two saves, and the question is open', '別の端末やタブで進めたデータがある。確かめてから、もう一度使う'); check(/セーブデータが2つあります/.test(await modal(e)), 'the question is still there', await modal(e)); await e.pg.context().close();
  },

  /** What is no good code: one line says what to do, and the sheet stays. */
  async E() {
    const NONE = '引き継ぎコードがない。「FOGLINE」から最後の「.」までを貼り付ける', CUT = 'コードが途中で切れている。最後の「.」まで写し直して貼り付ける', BAD = 'コードが壊れている。もう一度写すか、作り直す', NEW = '新しい版で作ったコード。ページを開き直してから、もう一度使う';
    const f = await open(await person('plain', { prof: PROG })), before = await stored(f), i = 700, other = CODE[i] === 'A' ? 'B' : 'A';
    await tap(f, '.hub-tab[data-tab="settings"]'); await sheet(f, '[data-st="paste"]');
    const bad = [['an empty field', '', NONE], ['something else', 'https://example.com/ 5 個 <img src=x onerror=window.__hurt=1>', NONE], ['a code that was cut off', CODE.slice(0, 900), CUT], ['… just before its end', CODE.slice(0, -1), CUT], ['one letter is another', CODE.slice(0, i) + other + CODE.slice(i + 1), BAD],
      ['letters are missing in the middle', CODE.slice(0, 500) + CODE.slice(520), BAD], ['a newer version of the game', pack({ v: 'BETA 9.9', at: Date.now(), p: FULL }), NEW], ['a newer kind of code', 'FOGLINE7.' + CODE.slice(9), NEW], ['300 MB in one code', pack(Buffer.alloc(3e8)), BAD],
      ['no save at all', pack({ v: 'BETA 1.4', at: 1, p: ['x'.repeat(200)] }), BAD], ['a save without progress', pack({ v: 'BETA 1.4', at: 1, p: { ...FULL, xp: 0, credits: 25000, stats: {} } }), BAD]];
    for (const [name, code, word] of bad) {
      await paste(f, code); if (!code) await f.evaluate(() => { document.querySelector('.cy-f').value = ''; });
      const quiet = await f.evaluate(() => document.querySelector('.cy-say').textContent), t = Date.now();
      await tap(f, '#modal [data-act="look"]'); await until(f, (w) => document.querySelector('.cy-say')?.textContent === w, word, 5000);
      const said = await f.evaluate(() => document.querySelector('.cy-say')?.textContent);
      check(said === word && quiet === '' && (await stored(f)) === before && Date.now() - t < 5000, name + ': 「' + word + '」', [said, quiet, Date.now() - t]);
    }
    // a stranger's code that is whole: nothing in it runs, and nothing gets out of its place
    const X = '"><img src=x onerror=window.__hurt=1>', evil = JSON.parse(JSON.stringify(FULL));
    evil.flags.callsign = X; evil.flags.map = X; evil.flags.news = X; evil.settings.padSigns = X; evil.settings.uiScale = 1e9; evil[X] = X; evil.tasks[X] = { state: X, progress: X }; evil.credits = 1e30; evil.stash.items.push({ it: { id: X, u: X }, x: 0, y: 0 }, { it: { id: 'constructor', u: 'c1' }, x: 0, y: 1 }); evil.stash.items[0].it.u = X;
    const json = JSON.stringify({ v: 'BETA 1.4', at: Date.now(), p: evil }).replace('"p":{', '"p":{"__proto__":{"hurt":1},"constructor":{"prototype":{"hurt":1}},');
    await paste(f, pack(json)); const opened = await until(f, () => !!document.querySelector('.cy-two')); await wait(420); await tap(f, '#modal [data-act="go"]'); await until(f, () => window.__fog.G.profile.stats.raids === 40);
    for (const t of ['stash', 'hideout', 'trade', 'tasks', 'records', 'settings', 'deploy']) { await tap(f, '.hub-tab[data-tab="' + t + '"]'); await wait(150); }
    const p = await profile(f), out = await f.evaluate(() => [window.__hurt, {}.hurt, document.querySelectorAll('img[src="x"]').length]), name = p.flags.callsign; delete p.flags.callsign;
    check(opened && !out[0] && !out[1] && !out[2] && name === X.slice(0, 8) /* as long as the game lets anybody write it */ && !JSON.stringify(p).includes('<') && p.credits === 999999999 && p.stash.items.length === FULL.stash.items.length && p.settings.uiScale <= 2, 'a code full of tricks: only what the game knows comes in, and every tab opens', [out, p.credits, p.stash.items.length, p.settings.uiScale]);
    await f.pg.context().close();
  },

  /** With the keys alone; a file; a device that lets nothing be copied and one that keeps nothing. */
  async F() {
    const f = await open(await person('plain', { size: [1280, 800] })), k = f.pg.keyboard, at = () => f.evaluate(() => document.activeElement.className + '|' + document.activeElement.textContent);
    await tap(f, '.hub-tab[data-tab="settings"]');
    check(await f.evaluate(() => document.querySelector('[data-st="copy"]').disabled && !document.querySelector('[data-st="paste"]').disabled), 'without a progress there is nothing to make a code of');
    await tap(f, '.hub-tab[data-tab="deploy"]'); await f.locator('.dp-copy .nw').focus(); await k.press('Enter'); await until(f, () => !!document.querySelector('#modal.on .cy-f')); await wait(420);
    for (let i = 0; i < 6 && !(await at()).startsWith('cy-f'); i++) await k.press('Tab');
    await k.insertText(CODE.slice(0, 60)); await k.press('Enter'); await until(f, () => /途中で切れている/.test(document.querySelector('.cy-say')?.textContent));
    check(/途中で切れている/.test(await f.evaluate(() => document.querySelector('.cy-say')?.textContent)), 'keys: Tab leads to the field, Enter asks, and the answer stands there');
    await k.insertText(CODE.slice(60)); await until(f, () => !!document.querySelector('.cy-two')); await wait(420); const on = await at(); await k.press('Enter');
    check(/この進行で続ける$/.test(on) && await until(f, () => window.__fog.G.profile.stats.raids === 40), 'keys: the rest of the code opens the question, Enter answers it', [on, await now(f)]);

    await until(f, () => !document.body.classList.contains('scr-fresh')); await tap(f, '.hub-tab[data-tab="settings"]'); await sheet(f, '[data-st="copy"]');
    const [file] = await Promise.all([f.pg.waitForEvent('download', { timeout: 8000 }).catch(() => null), tap(f, '#modal [data-act="file"]')]), text = file && readFileSync(await file.path(), 'utf8');
    check(!!file && /^FOGLINE-\d{4}-\d\d-\d\d\.txt$/.test(file.suggestedFilename()) && text === (await f.evaluate(() => document.querySelector('.cy-f').value)) + '\n' && /ファイルに残した/.test(await modal(f)), 'the plain web site: 「ファイルに残す」 stores the same code', [file && file.suggestedFilename(), text && text.length]);
    await f.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('no')); document.execCommand = () => false; }); await tap(f, '#modal [data-act="copy"]'); await until(f, () => /写せなかった/.test(document.querySelector('.cy-say').textContent));
    const sel = await f.evaluate(() => { const e = document.querySelector('.cy-f'); return [document.querySelector('.cy-say').textContent, document.activeElement === e, e.selectionEnd - e.selectionStart === e.value.length]; });
    check(sel[0] === '写せなかった。上の文字を長押しし、すべて選んで写す' && sel[1] && sel[2], 'where nothing may be copied: what to do, and the whole code is selected', sel);
    await f.pg.context().close();

    const none = await open(await person('signedout', { init: () => { const set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (String(k).startsWith('fogline.')) throw new DOMException('full', 'QuotaExceededError'); return set.call(this, k, v); }; } }));
    await save(none, 'p.stats.raids = 1; p.xp = 120'); await none.evaluate(() => window.__fog.App.show('hub', 'deploy')); await until(none, () => !!document.querySelector('.dp-copy [data-act="copy"]'));
    const s = await look(none);
    check(s.chip === '保存できない' && s.row === 'copy' && s.text.includes('ページを閉じると進行が消える。'), 'a browser that keeps nothing: the code is the only way, and the row says so', s);
    await sheet(none, '.dp-copy .nw'); await tap(none, '#modal [data-act="copy"]'); await until(none, () => /写した/.test(document.querySelector('.cy-say').textContent)); await close(none);
    check((await look(none)).row === '', 'and is gone when there is one', await look(none)); await none.pg.context().close();
  },
};

parts.G = async () => {
  const said = async (f) => (await f.evaluate(() => window.__said)).filter((t) => t !== WAIT).join(), play = async (f) => { await save(f, 'p.stats.raids++; p.xp += 150'); await f.evaluate(() => window.__fog.App.show('hub', 'deploy')); };
  // a guest who is told that he may write, and one who is not told but may
  const told = await open(await person('viewer', { may: true, takes: true })), a = await look(told); await play(told); await until(told, () => window.__calls.includes('set')); await wait(300);
  check(a.chip === SYNC && !a.row && await said(told) === SYNC && told.pg.context().w.sets === 1, 'a guest who may write is synchronised like the owner', [a, await said(told), told.pg.context().w.sets]); await told.pg.context().close();
  const ctx = await person('viewer', { takes: true }), quiet = await open(ctx), b = await look(quiet); await play(quiet);
  check(b.chip === HERE && b.row === 'paste' && await until(quiet, () => window.__fog.G.cloud.status === 'ok') && ctx.w.sets === 1, 'one who is not told: the cloud is said to keep his save when it has taken one', [b, await look(quiet)]);
  await wait(300); await quiet.pg.reload(); await booted(quiet); const c = await look(quiet);
  check(await said(quiet) === SYNC && !c.row && (await now(quiet))[0] === 1, 'and from then on at once', [await said(quiet), c]); await ctx.close();
  // one who may not write any more: his save lies in the cloud, and the next one does not get there
  const was = await person('viewer', { prof: PROG, w: world(docOf(PROG)) }), d = await open(was), first = await look(d); await play(d); await until(d, () => window.__fog.G.cloud.status === 'off'); await wait(300);
  check(first.chip === SYNC && await said(d) === SYNC + ',' + HERE && !(await d.evaluate(() => window.__asked)) && (await now(d))[0] === 9 && JSON.parse(await stored(d)).stats.raids === 9 && was.w.doc === docOf(PROG), 'one who may not write any more: no fault, no question, and his progress lies on the device', [await said(d), await now(d)]); await was.close();
  // the owner: what is no answer for a guest is a fault for him, as ever
  const own = await open(await person('owner', { prof: PROG, w: world(docOf(PROG)), takes: false })); await play(own); await until(own, () => window.__fog.G.cloud.status === 'error'); await wait(300); const e = await look(own);
  check(e.chip === LOST && !e.row && await line(own) === 'クラウド同期に失敗。この端末には保存済み', 'the owner: a refused write is a fault, and he reads it', [e, await said(own)]); await own.pg.context().close();
  // … and it is over as soon as the cloud holds what this page has, also when another tab has brought it there
  const cut = () => { const c = window.__cloud; window.__cloud = (...a) => (window.__off ? Promise.reject(new Error('offline')) : c(...a)); }, off = (f, v) => f.evaluate((v) => { window.__off = v; }, v), is = (f, s) => until(f, (s) => window.__fog.G.cloud.status === s, s, 6000);
  const two = await person('owner', { prof: PROG, w: world(docOf(PROG)), init: cut }), front = await open(two), back = await open(two);
  await off(front, true); await off(back, true); await play(front); const lost = await is(front, 'error') && await is(back, 'error');
  await off(front, false); await play(front); const again = await is(front, 'ok'); await wait(1500); await off(back, false); await back.evaluate(() => window.__push());
  check(lost && again && await is(back, 'ok') && (await now(back))[0] === 10 && !(await back.evaluate(() => window.__asked)), 'two tabs, offline for a while: when one has saved in the cloud the other is no longer at fault', [lost, again, await look(back), await now(back)]); await two.close();
};

/** With a controller: the ring leads through the sheets, and starts where nothing is lost. */
parts.H = async () => {
  const init = () => { window.__pad = { id: 'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })) }; navigator.getGamepads = () => (window.__padOn ? [window.__pad] : []); };
  for (const prof of [PROG, null]) {
    const f = await open(await person('plain', { prof, init })), ring = () => f.evaluate(() => (window.__fog.PadNav.cur?.textContent || window.__fog.PadNav.cur?.className || '')), name = prof ? 'a progress lies here: ' : 'nothing lies here: ';
    const set = (i, v) => f.evaluate(async ([i, v]) => { Object.assign(window.__pad.buttons[i], { pressed: v, value: +v }); window.__padOn = true; await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }, [i, v]), hit = async (i) => { await set(i, true); await set(i, false); };
    await f.evaluate(() => window.__fog.App.show('hub', 'settings')); await until(f, () => !document.body.classList.contains('scr-fresh'));
    await set(10, true); await until(f, () => window.__fog.Pad.state.used); await set(10, false); await wait(500); await f.evaluate(() => window.__fog.PadNav.focus(document.querySelector('[data-st="paste"]')));       // a new screen takes no press at first
    await hit(0); const field = await until(f, () => window.__fog.PadNav.cur?.classList.contains('cy-f')); await wait(420);
    await hit(0); const writes = await until(f, () => document.activeElement.classList.contains('cy-f')); await paste(f, CODE.slice(0, -1)); await hit(1);        // the last letter is missing: he has to ask
    await f.evaluate(() => { document.querySelector('.cy-f').value += '.'; window.__fog.PadNav.focus(document.querySelector('#modal [data-act="look"]')); }); await hit(0); await until(f, () => !!document.querySelector('.cy-two')); await wait(500);
    const at = await ring(); await hit(0); await wait(400); const [raids] = await now(f);
    check(field && writes && at === (prof ? 'やめる' : 'この進行で続ける') && raids === (prof ? 8 : 40), 'a controller, ' + name + 'the ring starts at 「' + (prof ? 'やめる' : 'この進行で続ける') + '」', [field, writes, at, raids]);
    await f.pg.context().close();
  }
};

const only = opt('only');
for (const [k, run] of Object.entries(parts)) if (!only || only.includes(k)) await run().catch((e) => check(false, 'part ' + k + ' runs to the end', e.stack.split('\n').slice(0, 3).join(' ')));
check(!errors.length, 'no errors in the pages', errors.slice(0, 5));
await browser.close();
console.log(fails ? fails + ' failed' : 'all passed');
process.exit(fails ? 1 : 0);
