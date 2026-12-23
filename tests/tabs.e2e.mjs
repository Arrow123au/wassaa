// Two tabs of one browser share the save of the device: one save, one raid, and nobody's progress is wiped out without a question.
// Usage: node tests/tabs.e2e.mjs [--port=8782] [--only=<letters>]   (PASS/FAIL per check; exit 1 on failure; about 40 s)
// Other devices and the cloud: sync.e2e.mjs. The code: js/core/oneraid.js, js/core/save.js, js/main.js (raidElsewhere, otherSaved, askConflict).
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright'), root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const opt = (k) => (process.argv.find((a) => a.startsWith('--' + k + '=')) || '').split('=')[1], PORT = Number(opt('port') || 8782), ORIGIN = 'http://localhost:' + PORT, KEY = 'fogline.profile.v1';
let fails = 0;
const check = (ok, name, info = '') => { if (!ok) fails++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok || info === '' ? '' : '  ' + (typeof info === 'string' ? info : JSON.stringify(info)))); };
const server = spawn(process.execPath, [path.join(root, 'tools/serve.mjs'), String(PORT)], { cwd: root, stdio: 'ignore' });
process.on('exit', () => { try { server.kill(); } catch (e) { /* gone */ } });
for (let i = 0; i < 50; i++) { try { if ((await fetch(ORIGIN + '/index.html')).ok) break; } catch (e) { /* not yet */ } await new Promise((r) => setTimeout(r, 100)); }
const browser = await chromium.launch(), errors = [];

/** One person's browser. cloud: a stand-in for the database of claude.ai (one copy, no listener); locks: false: a browser without Web Locks. */
async function person(prof, { cloud = null, locks = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, reducedMotion: 'reduce', storageState: { cookies: [], origins: [{ origin: ORIGIN, localStorage: [{ name: KEY, value: JSON.stringify(prof) }] }] } });
  if (!locks) await ctx.addInitScript(() => Object.defineProperty(Object.getPrototypeOf(navigator), 'locks', { value: undefined }));
  if (cloud) await ctx.exposeBinding('__cloud', (src, data) => { if (data) { cloud.doc = data; cloud.sets++; } return cloud.doc; });
  await ctx.addInitScript((cloud) => {
    const snap = (r) => ({ exists: r != null, data: () => (r == null ? undefined : JSON.parse(r)), metadata: {} }), db = { doc: () => ({ get: async () => snap(await window.__cloud()), set: async (d) => { await window.__cloud(JSON.stringify(d)); } }) };
    let kept = null; try { kept = JSON.parse(sessionStorage.getItem('__hot')); sessionStorage.removeItem('__hot'); } catch (e) { /* no storage yet */ }
    window.claude = { hot: { ready: (start) => start(kept || {}), snapshot: (fn) => { window.__snapshot = fn; } }, use: async (n) => (!cloud ? null : n === 'db' ? db : n === 'user' ? { id: async () => 'u1' } : null) };
  }, !!cloud);
  return ctx;
}
const booted = (p) => p.waitForFunction(() => window.__fogBooted === true, null, { timeout: 15000 });
async function open(ctx, scene = 'hub') {
  const p = await ctx.newPage(); p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(ORIGIN + '/index.html?dev=1&seed=74' + (scene ? '&scene=' + scene : ''), { waitUntil: 'load' }); await booted(p); return p;
}
const until = (p, f, a, ms = 9000) => p.waitForFunction(f, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
const text = (p) => p.evaluate(() => { const m = document.getElementById('modal'); return m.classList.contains('on') ? m.textContent : ''; });
const says = (p, t) => until(p, (t) => document.getElementById('modal').classList.contains('on') && document.getElementById('modal').textContent.includes(t), t);
const quiet = (p) => until(p, () => !document.getElementById('modal').classList.contains('on'));
const press = (p, t) => p.locator('#modal .dlg-row button', { hasText: t }).first().click({ timeout: 5000 });
const toasts = (p) => p.evaluate(() => [...document.querySelectorAll('.toast, #toasts > *')].map((t) => t.textContent).join(' / '));
const now = (p) => p.evaluate(() => { const { G } = window.__fog, q = G.profile; return { screen: G.screen, raids: q.stats.raids, mia: q.stats.mia | 0, xp: q.xp, credits: q.credits, kit: !!(q.loadout.primary || q.loadout.secondary), inRaid: !!q.inRaid, raid: !!G.raid }; });
const kept = (p) => p.evaluate((k) => { const q = JSON.parse(localStorage.getItem(k)); return { raids: q.stats.raids, mia: q.stats.mia | 0, xp: q.xp, credits: q.credits, inRaid: !!q.inRaid }; }, KEY);
const deploy = async (p) => { await p.evaluate(() => { window.__fog.App.startRaid({ skipChecks: true }); }); await until(p, () => window.__fog.G.raid?.state === 'play' && window.__fog.G.screen === 'raid'); await p.evaluate(() => { const r = window.__fog.G.raid; r.quiet = 1e9; r.player.god = true; for (const a of r.actors) if (a !== r.player) { a.x = 40; a.y = 40; } }); await p.waitForTimeout(700); };
const fight = async (p) => { await p.evaluate(() => { const r = window.__fog.G.raid; window.__hurt = setInterval(() => { r.player.hurtT = 0; }, 50); }); await p.waitForTimeout(900); };
const home = async (p) => { await p.evaluate(() => { window.__fog.give('v_goldbar', 1); window.__fog.extract(); }); await until(p, () => window.__fog.G.screen === 'result'); };
const sameAs = (a, b, keys = ['raids', 'mia', 'xp', 'credits', 'inRaid']) => keys.every((k) => a[k] === b[k]);

// a player who has been out eight times
const maker = await browser.newContext(), mp = await open(maker);
const PROG = await mp.evaluate(() => { const p = JSON.parse(JSON.stringify(window.__fog.G.profile)); p.credits = 60109; p.xp = 5559; p.level = 4; p.stats.raids = 8; p.flags.tutorial = false; p.flags.news = '1.0'; p.rev = 40; p.wid = 'before'; p.savedAt = Date.now() - 60e3; return p; });
await maker.close();
const AWAY = '別のタブでレイド中', TWO = 'セーブデータが2つあります';

const parts = {
  /** The second tab waits while the first one plays, and goes on from its result. */
  async A() {
    const ctx = await person(PROG), a = await open(ctx); await deploy(a);
    const b = await open(ctx, '');
    check(await says(b, AWAY), 'a second tab opened during a raid says so', await text(b));
    const s = await kept(b), mark = await b.evaluate(() => localStorage.getItem('fogline.raidmark.v1'));
    check(s.inRaid && s.raids === 9 && !!mark && !(await text(a)) && (await now(a)).raid, 'the raid goes on, and nothing of it is taken back', { s, mark });
    await home(a);
    check(await quiet(b) && sameAs(await now(b), await now(a)) && (await now(b)).xp > PROG.xp, 'when it is over the second tab goes on from its result', [await now(a), await now(b)]);
    await b.evaluate(() => { const f = window.__fog; f.App.show('hub'); f.G.profile.credits += 100; f.App.save(); });
    check(await until(a, (c) => window.__fog.G.profile.credits === c, (await now(b)).credits), 'and the first one follows', [await now(a), await now(b)]);
    await ctx.close();
  },
  /** Going on in the second tab cuts the raid off, as if the page had been closed. */
  async B() {
    for (const hot of [false, true]) {
      const word = hot ? 'in a fight' : 'in a quiet moment', ctx = await person(PROG), a = await open(ctx); await deploy(a); if (hot) await fight(a);
      const b = await open(ctx); await says(b, AWAY); await press(b, 'ここで続ける'); await quiet(b); await until(b, () => !window.__fog.G.profile.inRaid);
      const nb = await now(b), t = await toasts(b);
      check(hot ? nb.raids === 9 && nb.mia === 1 && !nb.kit && /MIA/.test(t) : nb.raids === 8 && nb.mia === 0 && nb.kit && /出撃前の装備に戻した/.test(t), '「ここで続ける」 ' + word + ': ' + (hot ? 'MIA' : 'the kit comes back'), { nb, t });
      check(await until(a, () => window.__fog.G.screen === 'hub' && !window.__fog.G.raid) && sameAs(await now(a), nb) && /レイドは終わった/.test(await toasts(a)), 'the raid is over in the first tab as well, ' + word, [await now(a), await toasts(a)]);
      await deploy(a); check(await says(b, AWAY), 'and it can start the next one, ' + word); await home(a); check(await quiet(b) && sameAs(await now(b), await now(a)), 'whose result counts, ' + word, [await now(a), await now(b)]);
      await ctx.close();
    }
  },
  /** The tab with the raid is closed while the other one waits: what a closed page always meant. */
  async C() {
    for (const hot of [false, true]) {
      const ctx = await person(PROG), b = await open(ctx), a = await open(ctx); await deploy(a);
      check(await says(b, AWAY), 'an open tab hears of a raid that begins' + (hot ? ' (2)' : '')); if (hot) await fight(a);
      await a.close();
      check(await quiet(b) && await until(b, () => !window.__fog.G.profile.inRaid), 'the tab with the raid is closed: the other one goes on');
      const nb = await now(b);
      check(hot ? nb.raids === 9 && nb.mia === 1 && !nb.kit : nb.raids === 8 && nb.mia === 0 && nb.kit, hot ? 'closed in a fight: MIA, whatever other tab is open' : 'closed in a quiet moment: the kit comes back', nb);
      await ctx.close();
    }
  },
  /** A browser that cannot tell whether the other tab still plays: the tab opened last has the save, the raid of the other is over. */
  async D() {
    const ctx = await person(PROG, { locks: false }), a = await open(ctx); await deploy(a);
    const b = await open(ctx), nb = await now(b);
    check(nb.raids === 8 && !nb.inRaid && nb.kit && await until(a, () => window.__fog.G.screen === 'hub' && !window.__fog.G.raid) && sameAs(await now(a), nb), 'without Web Locks: the raid is cut off in both tabs, not played twice', [nb, await now(a)]);
    await deploy(b); check(await says(a, AWAY), 'without Web Locks an open tab waits, too'); await a.waitForTimeout(2600); check((await text(a)).includes(AWAY) && (await now(b)).raid, 'and does not take the raid for a dead one', await text(a));
    await home(b); check(await quiet(a) && sameAs(await now(a), await now(b)), 'until it is over', [await now(a), await now(b)]);
    await ctx.close();
  },
  /** Another tab (an older version of the game, or one that was asleep) has saved something else: the player chooses, nothing is overwritten. */
  async E() {
    for (const mine of [true, false]) {
      const cloud = { doc: null, sets: 0 }, ctx = await person(PROG, { cloud }), a = await open(ctx); await until(a, () => window.__fog.G.cloud.status === 'ok'); await a.waitForTimeout(1700); await deploy(a);
      const c = await ctx.newPage(); await c.goto(ORIGIN + '/css/game.css');
      await c.evaluate(([k, p]) => localStorage.setItem(k, JSON.stringify(Object.assign(p, { credits: 70000, rev: 60, wid: 'other', savedAt: Date.now() }))), [KEY, PROG]);
      await a.waitForTimeout(400); check((await now(a)).raid && !(await text(a)), 'a raid goes on whatever another tab saves');
      await home(a); const s = await kept(a);
      check(s.credits === 70000 && await says(a, TWO) && /この画面/.test(await text(a)), 'its result does not overwrite what the other tab has saved: the player is asked, before leaving the result', [s, await text(a)]);
      const na = await now(a); await press(a, mine ? 'この画面のデータ' : '別のタブのデータ'); await quiet(a); await a.waitForTimeout(400);
      const s2 = await kept(a), n2 = await now(a);
      check(mine ? sameAs(s2, na) && sameAs(n2, na) : s2.credits === 70000 && s2.raids === 8 && sameAs(n2, s2), mine ? 'this page: its result is saved' : 'the other tab: its progress stays', [na, n2, s2]);
      await a.evaluate(() => window.__fog.App.show('hub')); await a.waitForTimeout(3200); const up = cloud.doc && JSON.parse(JSON.parse(cloud.doc).json);
      check(!(await text(a)) && up && up.credits === s2.credits && up.stats.raids === s2.raids, 'one question is enough: the cloud follows', [await text(a), up && [up.credits, up.stats.raids], s2]);
      await ctx.close();
    }
  },
  /** An update of the game replaces the page: of the tab that waits, and of the one with an open question. */
  async F() {
    const update = async (p) => { await p.evaluate(() => sessionStorage.setItem('__hot', JSON.stringify(window.__snapshot()))); await p.reload({ waitUntil: 'load' }); await booted(p); };
    const ctx = await person(PROG), a = await open(ctx); await deploy(a);
    const b = await open(ctx); await says(b, AWAY); await update(b);
    check(await says(b, AWAY) && (await now(a)).raid, 'an update of the waiting tab leaves the raid alone', [await now(a), await text(b)]);
    await b.close();
    await a.evaluate(([k, p]) => { localStorage.setItem(k, JSON.stringify(Object.assign(p, { credits: 70000, rev: 60, wid: 'other', savedAt: Date.now() }))); }, [KEY, PROG]);
    await home(a); await says(a, TWO); await update(a);
    check(await says(a, TWO) && (await kept(a)).credits === 70000 && (await now(a)).raids === 9, 'an update while the question is open asks it again', [await text(a), await kept(a), await now(a)]);
    await ctx.close();
    // two tabs have saved in the same moment, the other one last: both replaced the same copy. The update comes after or before this page has noticed
    for (const seen of [true, false]) {
      const ctx = await person(PROG), a = await open(ctx);
      const mine = await a.evaluate(([k, seen]) => {
        const f = window.__fog; f.G.profile.credits += 50; f.App.save();
        const q = JSON.parse(localStorage.getItem(k)); q.credits += 1000; q.wid = 'beside'; q.savedAt += 40;
        const raw = JSON.stringify(q); localStorage.setItem(k, raw);
        if (seen) window.dispatchEvent(new window.StorageEvent('storage', { key: k, newValue: raw })); else sessionStorage.setItem('__hot', JSON.stringify(window.__snapshot()));
        return f.G.profile.credits;
      }, [KEY, seen]);
      if (seen) { check(await says(a, TWO), 'two tabs save in the same moment: the one that was written over asks', await text(a)); await update(a); } else { await a.reload({ waitUntil: 'load' }); await booted(a); }
      check(await says(a, TWO) && (await now(a)).credits === mine && (await kept(a)).credits === mine + 1000, 'and an update ' + (seen ? 'does not answer for the player' : 'before it has noticed does not hide it'), [mine, await now(a), await kept(a), await text(a)]);
      await press(a, 'この画面のデータ'); await quiet(a); await a.waitForTimeout(300);
      check((await kept(a)).credits === mine && (await now(a)).credits === mine && !(await text(a)), 'its own copy goes on when chosen', [mine, await kept(a), await now(a), await text(a)]);
      await ctx.close();
    }
  },
  /** The storage of the browser is full (or blocked) from some moment on: said once, and in the header at any size. */
  async H() {
    for (const [width, height] of [[320, 568], [667, 375]]) {
      const ctx = await person(PROG), a = await open(ctx); await a.setViewportSize({ width, height }); await a.waitForTimeout(300);
      const word = () => a.evaluate(() => { const e = document.querySelector('.hub-cloud .cloud-tx'); return e.checkVisibility() ? e.textContent : ''; }), w0 = await word();
      await a.evaluate(() => { Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }; window.__fog.App.save(); }); await a.waitForTimeout(300);
      const said = await toasts(a); await a.evaluate(() => { document.querySelectorAll('#toasts > *').forEach((e) => e.remove()); window.__fog.App.save(); }); await a.waitForTimeout(300);
      check(w0 === '' && (await word()) === '保存できない' && /保存できない/.test(said) && !(await toasts(a)), width + '×' + height + ': saving stops working in the middle of play: the player is told, once', [w0, await word(), said, await toasts(a)]);
      await ctx.close();
    }
  },
  /** Two open tabs without a raid: each follows the other, also with versions that come in the wrong order. */
  async G() {
    const ctx = await person(PROG), a = await open(ctx), b = await open(ctx), add = (p, n) => p.evaluate((n) => { const f = window.__fog; f.G.profile.credits += n; f.App.save(); return f.G.profile.credits; }, n);
    for (const [x, y] of [[a, b], [b, a], [a, b]]) { const c = await add(x, 50); if (!(await until(y, (c) => window.__fog.G.profile.credits === c, c, 3000))) check(false, 'two open tabs follow each other', [await now(a), await now(b)]); }
    // another tab has just saved, and this page has not heard of it when it saves itself; whatever the number of that version, and
    // whether it tells what it goes on from (`past`) or is of an older version of the game, which does not.
    // One with an old number does not go on from what the first tab has: there the question comes as well, although nothing was done in it.
    for (const [rev, choice, more, past] of [[1, 'この画面のデータ', 7, true], [1, 'この画面のデータ', 7, false], [-30, '別のタブのデータ', 1000, false]]) {
      const c0 = (await now(b)).credits;
      const c1 = await b.evaluate(([k, rev, past]) => { const f = window.__fog, q = JSON.parse(localStorage.getItem(k)); q.sync = past ? { ...q.sync, past: [q.rev + '/' + q.wid, ...q.sync.past] } : { cloud: q.sync.cloud }; q.credits += 1000; q.rev += rev; q.wid = 'elsewhere' + past; localStorage.setItem(k, JSON.stringify(q)); f.G.profile.credits += 7; f.App.save(); return JSON.parse(localStorage.getItem(k)).credits; }, [KEY, rev, past]);
      check(c1 === c0 + 1000 && await says(b, TWO), 'a save that has not been seen is not overwritten: ' + choice, [c0, c1, await text(b)]);
      await press(b, choice); await quiet(b); await b.waitForTimeout(200);
      if (rev < 0) { check(await says(a, TWO), 'a version that is older than what this page shows is not taken over silently', await text(a)); await press(a, choice); await quiet(a); }
      check((await kept(b)).credits === c0 + more && (await now(b)).credits === c0 + more && await until(a, (c) => window.__fog.G.profile.credits === c, c0 + more, 4000) && !(await text(a)), 'and the choice counts in both tabs: ' + choice, [c0, await kept(b), await now(b), await now(a), await text(a)]);
    }
    await ctx.close();
  },
};
const names = Object.keys(parts).filter((k) => !opt('only') || opt('only').includes(k)), queue = names.slice();
const run = async () => { for (let k; (k = queue.shift());) try { await parts[k](); } catch (e) { check(false, 'part ' + k + ' crashed', String(e && e.message).split('\n')[0] + ' ' + String(e && e.stack).split('\n').find((l) => l.includes('tabs.e2e'))); } };
await Promise.all([run(), run()]);
check(!errors.length, 'no page errors', errors.join(' | '));
await browser.close(); server.kill();
console.log(fails ? '\nTABS FAILED (' + fails + ')' : '\nTABS PASSED');
process.exit(fails ? 1 : 0);
