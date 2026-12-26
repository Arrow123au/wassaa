// Two tabs of one browser share the save of the device: one save, one raid, and nobody's progress is wiped out without a question.
// Usage: node tests/tabs.e2e.mjs [--port=8782] [--only=<letters>]   (PASS/FAIL per check; exit 1 on failure; about 40 s)
// Other devices and the cloud: sync.e2e.mjs. The code: js/core/oneraid.js, js/core/save.js, js/main.js (raidElsewhere, otherSaved, askConflict).
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { inBrowser } from './fakeroom.mjs';

const { chromium } = createRequire(import.meta.url)('playwright'), root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const opt = (k) => (process.argv.find((a) => a.startsWith('--' + k + '=')) || '').split('=')[1], PORT = Number(opt('port') || 8782), ORIGIN = 'http://localhost:' + PORT, KEY = 'fogline.profile.v1';
let fails = 0;
const check = (ok, name, info = '') => { if (!ok) fails++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok || info === '' ? '' : '  ' + (typeof info === 'string' ? info : JSON.stringify(info)))); };
const server = spawn(process.execPath, [path.join(root, 'tools/serve.mjs'), String(PORT)], { cwd: root, stdio: 'ignore' });
process.on('exit', () => { try { server.kill(); } catch (e) { /* gone */ } });
for (let i = 0; i < 50; i++) { try { if ((await fetch(ORIGIN + '/index.html')).ok) break; } catch (e) { /* not yet */ } await new Promise((r) => setTimeout(r, 100)); }
const browser = await chromium.launch(), errors = [];

/** One person's browser. cloud: a stand-in for the database of claude.ai (one copy, no listener); locks: false: a browser without Web Locks. friends: those who can meet
 *  in a room, as a list of their browsers (tests/fakeroom.mjs): the tabs of one hear each other anyway, what they say goes to the others through the first of them. */
async function person(prof, { cloud = null, locks = true, friends = null } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, reducedMotion: 'reduce', storageState: { cookies: [], origins: [{ origin: ORIGIN, localStorage: [{ name: KEY, value: JSON.stringify(prof) }] }] } });
  if (!locks) await ctx.addInitScript(() => Object.defineProperty(Object.getPrototypeOf(navigator), 'locks', { value: undefined }));
  if (cloud) await ctx.exposeBinding('__cloud', (src, data) => { if (data) { cloud.doc = data; cloud.sets++; } return cloud.doc; });
  if (friends) {
    friends.push(ctx);
    await ctx.exposeBinding('__wire', ({ page }, m) => { if (page === ctx.pages()[0]) for (const c of friends) if (c !== ctx) c.pages()[0]?.evaluate((s) => window.__hear(s), m).catch(() => {}); });
    await ctx.addInitScript({ content: inBrowser({ latency: 60 }) + `(() => { const c = new BroadcastChannel('fakeroom'); c.onmessage = (e) => window.__wire(JSON.stringify(e.data)); window.__hear = (s) => c.postMessage(JSON.parse(s)); })();` });
  }
  await ctx.addInitScript((cloud) => {
    const room = window.claude && window.claude.use;
    const snap = (r) => ({ exists: r != null, data: () => (r == null ? undefined : JSON.parse(r)), metadata: {} }), db = { doc: () => ({ get: async () => snap(await window.__cloud()), set: async (d) => { await window.__cloud(JSON.stringify(d)); } }) };
    let kept = null; try { kept = JSON.parse(sessionStorage.getItem('__hot')); sessionStorage.removeItem('__hot'); } catch (e) { /* no storage yet */ }
    window.claude = { hot: { ready: (start) => start(kept || {}), snapshot: (fn) => { window.__snapshot = fn; } }, use: async (n) => (n === 'room' && room ? room(n) : !cloud ? null : n === 'db' ? db : n === 'user' ? { id: async () => 'u1' } : null) };
  }, !!cloud);
  return ctx;
}
const booted = (p) => p.waitForFunction(() => window.__fogBooted === true, null, { timeout: 45000 });      // a cold browser on a busy machine
async function open(ctx, scene = 'hub') {
  const p = await ctx.newPage(); p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(ORIGIN + '/index.html?dev=1&seed=74' + (scene ? '&scene=' + scene : ''), { waitUntil: 'load' }); await booted(p); return p;
}
const until = (p, f, a, ms = 9000) => p.waitForFunction(f, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
const text = (p) => p.evaluate(() => { const m = document.getElementById('modal'); return m.classList.contains('on') ? m.textContent : ''; });
const says = (p, t) => until(p, (t) => document.getElementById('modal').classList.contains('on') && document.getElementById('modal').textContent.includes(t), t);
const quiet = (p) => until(p, () => !document.getElementById('modal').classList.contains('on'));
/** (the second of two presses at the same place within 0.4 s counts for nothing: js/ui/dialog.js noTwin) */
const pressed = new WeakMap(), press = async (p, t) => {
  await p.waitForTimeout(Math.max(0, 450 - Date.now() + (pressed.get(p) ?? 0)));
  await p.locator('#modal .dlg-row button', { hasText: t }).first().click({ timeout: 5000 }); pressed.set(p, Date.now());
};
const toasts = (p) => p.evaluate(() => [...document.querySelectorAll('.toast, #toasts > *')].map((t) => t.textContent).join(' / '));
const now = (p) => p.evaluate(() => { const { G } = window.__fog, q = G.profile; return { screen: G.screen, raids: q.stats.raids, mia: q.stats.mia | 0, xp: q.xp, credits: q.credits, kit: !!(q.loadout.primary || q.loadout.secondary), inRaid: !!q.inRaid, raid: !!G.raid }; });
const kept = (p) => p.evaluate((k) => { const q = JSON.parse(localStorage.getItem(k)); return { raids: q.stats.raids, mia: q.stats.mia | 0, xp: q.xp, credits: q.credits, inRaid: !!q.inRaid }; }, KEY);
const deploy = async (p) => { await p.evaluate(() => { window.__fog.App.startRaid({ skipChecks: true }); }); await until(p, () => window.__fog.G.raid?.state === 'play' && window.__fog.G.screen === 'raid'); await p.evaluate(() => { const r = window.__fog.G.raid; r.quiet = 1e9; r.player.god = true; for (const a of r.actors) if (a !== r.player) { a.x = 40; a.y = 40; } }); await p.waitForTimeout(700); };
const fight = async (p) => { await p.evaluate(() => { const r = window.__fog.G.raid; window.__hurt = setInterval(() => { r.player.hurtT = 0; }, 50); }); await until(p, () => { const m = JSON.parse(localStorage.getItem('fogline.raidmark.v1') || 'null'); return m?.d === 1 && m.at === window.__fog.G.profile.inRaid?.at; }); };   // noted as a fight: on a busy machine that can take a second
/** All of them on one real raid, at the same moment (App.startParty, js/main.js). → who has begun */
const together = async (pages, raid) => {
  for (const p of pages) await p.evaluate(async () => { const { on } = await import('/js/core/events.js'); window.__room = await window.claude.use('room'); if (!window.__over) { window.__over = []; window.__mates = []; on('mate', (e) => window.__mates.push(e.phase)); } });
  await Promise.all(pages.map((p) => until(p, (n) => window.__room.peers().length >= n, pages.length))); const seats = await Promise.all(pages.map((p) => p.evaluate(() => window.__room.peers()[0].peer)));
  const go = { map: 'port', seed: 4711 + raid, near: false, trial: false, seats, names: pages.map((p, i) => 'P' + i), raid };
  return Promise.all(pages.map((p, me) => p.evaluate(([go, me]) => { const ok = window.__fog.App.startParty({ ...go, me, room: window.__room }, (i) => window.__over.push(i)); if (ok) { const r = window.__fog.G.raid; r.quiet = 1e9; r.player.god = true; } return ok; }, [go, me])));
};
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
      await until(a, (k) => JSON.parse(localStorage.getItem(k)).wid === 'other', KEY); await a.waitForTimeout(400);      // what one page writes reaches the other a moment later, on a busy machine half a second and more
      check((await now(a)).raid && !(await text(a)), 'a raid goes on whatever another tab saves');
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
    await a.reload({ waitUntil: 'load' }); await booted(a); const again = await says(a, TWO) && (await kept(a)).credits === 70000 && (await now(a)).raids === 9;
    await press(a, 'この画面のデータ'); await quiet(a); await a.waitForTimeout(200); const mine = await now(a); await a.reload({ waitUntil: 'load' }); await booted(a); await a.waitForTimeout(2600);
    check(again && mine.raids === 9 && sameAs(await now(a), mine) && !(await text(a)), 'so does loading the page anew, until it is answered', [again, mine, await now(a), await text(a)]);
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
  /** Whose raid is it, when a newer version of the game replaces the page? And a result that arrives while a page starts. */
  async I() {
    const hot = (p, old) => p.evaluate((old) => { const s = window.__snapshot(); if (old) { delete s.raid; delete s.parted; delete s.profile.sync.past; } return JSON.stringify(s); }, old), start = async (p, s) => { await p.goto(ORIGIN + '/css/game.css'); await p.evaluate((s) => sessionStorage.setItem('__hot', s), s); await p.goto(ORIGIN + '/index.html?dev=1&seed=74&scene=hub', { waitUntil: 'load' }); await booted(p); };
    // an open tab of BETA 0.9, whose snapshot does not tell whether it was in a raid
    const ctx = await person(PROG), a = await open(ctx), b = await open(ctx), s0 = await hot(b, true); await deploy(a); await b.waitForTimeout(300); await start(b, s0);
    check(await says(b, AWAY) && (await now(a)).raid && (await kept(a)).inRaid, 'the update of an open tab of BETA 0.9 leaves the raid of another tab alone', [await now(a), await text(b), await toasts(b)]);
    // the update of the tab with the raid, in a fight; its new page takes a while, and the other tab has settled the raid before
    await fight(a); const s1 = await hot(a); await a.goto(ORIGIN + '/css/game.css');
    check(await quiet(b) && await until(b, () => !window.__fog.G.profile.inRaid), 'another tab that waits settles a raid cut off by an update'); const nb = await now(b);
    await start(a, s1); await a.waitForTimeout(900);
    check(nb.raids === 8 && nb.mia === 0 && nb.kit && sameAs(await now(a), nb) && /新しい版に更新/.test(await toasts(a)) && !(await text(a)) && !(await text(b)), 'which costs nothing even in a fight, and the new page says so', [nb, await now(a), await toasts(a), await text(a)]);
    // ... and of a raid of BETA 0.9 itself, which held no lock
    await deploy(a); await fight(a); const s2 = await hot(a, true); await b.close(); await start(a, s2); await a.waitForTimeout(900);
    check((await now(a)).raids === 8 && (await now(a)).kit && /新しい版に更新/.test(await toasts(a)), 'and a raid of BETA 0.9 cut off by the update to this version costs nothing', [await now(a), await toasts(a)]);
    // the raid comes home while another page starts and looks who plays it
    await deploy(a); const c = await ctx.newPage(); c.on('pageerror', (e) => errors.push(e.message)); await fight(a);
    await c.addInitScript(() => { const L = navigator.locks, f = L.request.bind(L); L.request = (n, ...x) => { if (/raid/.test(n)) window.__asks = true; return f(n, ...x); }; });
    const load = c.goto(ORIGIN + '/index.html?dev=1&seed=74&scene=hub', { waitUntil: 'load' }); await until(c, () => window.__asks); await a.evaluate(() => { window.__fog.give('v_goldbar', 1); window.__fog.extract(); }); await load; await booted(c); await c.waitForTimeout(900);
    check((await now(c)).raids === 9 && (await now(c)).mia === 0 && sameAs(await now(c), await kept(a)) && !(await text(c)) && !(await text(a)), 'a result that is saved while another page starts is what it starts with', [await now(c), await kept(a), await toasts(c), await text(c), await text(a)]);
    // an older copy that a tab writes once more in the same moment
    await a.evaluate(() => window.__fog.App.show('hub')); await until(a, () => !window.__fog.G.raid); const old = await c.evaluate((k) => localStorage.getItem(k), KEY);
    const c1 = await a.evaluate(() => { const f = window.__fog; f.G.profile.credits += 50; f.App.save(); return f.G.profile.credits; }); await until(c, (c1) => window.__fog.G.profile.credits === c1, c1);
    await c.evaluate(([k, old]) => localStorage.setItem(k, old), [KEY, old]); await until(a, ([k, c1]) => JSON.parse(localStorage.getItem(k)).credits === c1, [KEY, c1], 4000);
    check((await kept(a)).credits === c1 && (await now(a)).credits === c1 && (await now(c)).credits === c1 && !(await text(a)) && !(await text(c)), 'an older copy written once more is replaced again, and nobody is asked', [c1, await kept(a), await now(a), await now(c), await text(a), await text(c)]);
    await ctx.close();
  },
  /** Two windows side by side: small things that must not go wrong either. */
  async J() {
    const ctx = await person(PROG), a = await open(ctx), b = await open(ctx);
    // what has just been put into the pouch stays, also when the other window cuts the raid off in a fight
    // (who plays is in front: a page at the back draws no frames in a whole Chromium, so nothing would happen in its raid)
    await a.bringToFront(); await deploy(a); await says(b, AWAY);
    const put = await a.evaluate(() => {
      const f = window.__fog, p = f.G.profile, pouch = p.loadout.pouch, grids = () => f.G.raid.player.carriedGrids().filter((g) => g !== pouch); for (const g of grids()) g.items.length = 0; pouch.items.length = 0;
      f.give('v_goldbar', 1); const e = pouch.items[0] || grids().flatMap((g) => g.items.splice(0))[0]; pouch.items = [Object.assign(e, { x: 0, y: 0 })]; return pouch.items.map((e) => e.it.id);
    });
    await fight(a); await b.bringToFront(); await press(b, 'ここで続ける'); const guarded = await b.evaluate(() => document.body.classList.contains('scr-fresh')); await until(b, () => window.__fog.G.profile.stats.raids === 9); const pouch = await b.evaluate(() => window.__fog.G.profile.loadout.pouch.items.map((e) => e.it.id));
    check(put.length === 1 && String(pouch) === String(put) && (await now(b)).mia === 1, 'what has just been put into the pouch stays, whoever cuts the raid off', [put, pouch, await now(b)]);
    // the button is pressed twice: the second tap must not reach what lies behind the question
    check(guarded && await until(b, () => !document.body.classList.contains('scr-fresh'), null, 3000), 'the second of two quick taps on the answer does nothing');
    // another window saves in the very moment in which this one deploys: no question comes up over the raid
    await until(a, () => window.__fog.G.screen === 'hub'); await b.waitForTimeout(400);
    await b.evaluate(() => { const f = window.__fog; f.App.startRaid(); }); const warned = await says(b, 'このまま出撃しますか');
    await b.evaluate((k) => { const q = JSON.parse(localStorage.getItem(k)); q.sync = { ...q.sync, past: [q.rev + '/' + q.wid, ...(q.sync.past || [])] }; q.credits += 500; q.rev += 1; q.wid = 'beside'; localStorage.setItem(k, JSON.stringify(q)); [...document.querySelectorAll('#modal .dlg-row button')].find((e) => /出撃する/.test(e.textContent)).click(); }, KEY);
    await b.waitForTimeout(900); const nb = await now(b);
    check(warned && !nb.raid && !nb.inRaid && !(await text(b)) && nb.credits === (await kept(b)).credits, 'a save that comes in the moment of the deployment is taken over first', [warned, nb, await kept(b), await text(b)]);
    // a question that is not needed any more goes away by itself: the other one has gone on from what this page has
    const own = await b.evaluate((k) => {
      const f = window.__fog; f.G.profile.credits += 7; f.App.save(); const mine = JSON.parse(localStorage.getItem(k)), q = JSON.parse(JSON.stringify(mine)); q.credits += 1000; q.wid = 'late'; q.sync.past = mine.sync.past; const raw = JSON.stringify(q);
      localStorage.setItem(k, raw); window.dispatchEvent(new window.StorageEvent('storage', { key: k, newValue: raw })); return [mine.credits, mine.rev, mine.wid];
    }, KEY); const asked = await says(b, TWO);
    await b.evaluate(([k, rev, wid]) => { const q = JSON.parse(localStorage.getItem(k)); q.sync = { ...q.sync, past: [q.rev + '/' + q.wid, rev + '/' + wid, ...q.sync.past] }; q.credits += 20; q.rev += 1; const raw = JSON.stringify(q); localStorage.setItem(k, raw); window.dispatchEvent(new window.StorageEvent('storage', { key: k, newValue: raw })); }, [KEY, own[1], own[2]]);
    check(asked && await quiet(b) && await until(b, (c) => window.__fog.G.profile.credits === c, own[0] + 1020, 5000) && !(await text(b)), 'a question that has nothing left to choose goes away by itself', [asked, own, await now(b), await text(b)]);
    await ctx.close();
  },
  /** A real raid with others in it: for a second tab it is a raid like any other. */
  async K() {
    const friends = [], ctx = await person(PROG, { friends }), fc = await person({ ...PROG, wid: 'friend' }, { friends }), a = await open(ctx), f = await open(fc);
    check((await together([a, f], 1)).join() === 'true,true' && (await kept(a)).inRaid, 'two people set out together'); await a.waitForTimeout(700);
    const b = await open(ctx, ''); check(await says(b, AWAY) && (await now(a)).raid && !(await text(a)), 'a second tab says that a raid is going on in the first one', await text(b));
    // cut off by the second tab: for the others he has left, for his save it is a raid cut off
    await press(b, 'ここで続ける'); await quiet(b); await until(b, () => !window.__fog.G.profile.inRaid); const nb = await now(b);
    check(nb.raids === 8 && nb.mia === 0 && nb.kit && await until(a, () => window.__fog.G.screen === 'hub' && !window.__fog.G.raid) && sameAs(await now(a), nb) && /レイドは終わった/.test(await toasts(a)), '「ここで続ける」 ends it in the first tab, and the kit comes back', [nb, await now(a)]);
    check(await until(f, () => window.__mates.includes('quit')) && (await now(f)).raid && await until(a, () => window.__over.length === 1) && await a.evaluate(() => window.__over[0].how === 'raid' && !window.__over[0].back && !window.__fog.co),
      'his friend hears that he has left, and goes on; the room is free again', [await f.evaluate(() => window.__mates), await a.evaluate(() => window.__over)]);
    await home(f);
    // two tabs of one browser in one room: it is one save, and the raid would begin in both at the same moment. Only the one goes in which he has said yes last, and the
    // other one says so when the room asks for the number of its world
    await f.evaluate(() => window.__fog.App.show('hub')); await until(f, () => window.__over.length === 1); await b.evaluate(() => window.__fog.App.show('hub'));
    const yes = (p) => p.evaluate(() => { return window.__fog.App.readyForRaid('port'); }), asked = (p, trial = false) => p.evaluate((trial) => window.__fog.App.partyHash({ map: 'port', seed: 5, near: false, trial, party: 3 }), trial);
    const said = [await yes(a), await asked(a) > 0, await yes(b), await asked(a), await asked(b) > 0, await asked(a, true) > 0, await yes(a), await asked(a) > 0, await asked(b)];
    check(said.join() === 'true,true,true,,true,true,true,true,', 'two tabs of one browser in one room: a yes for real in one of them takes back that of the other, a walk is open to both', said);
    const begun = await together([a, b, f], 2), [who, idle] = [a, b];
    check(begun.join() === 'true,false,true' && await says(idle, AWAY) && !(await now(idle)).raid && (await kept(a)).raids === 9, 'and only that one sets out', [begun, await now(a), await now(b), await kept(a)]);
    // its result, and what the other tab does while he looks at it and his friend is still out there
    await home(who); check(await quiet(idle) && sameAs(await now(idle), await now(who)) && (await now(who)).xp > PROG.xp, 'the other one goes on from the result', [await now(idle), await now(who)]);
    await idle.evaluate(() => { const f = window.__fog; f.G.profile.credits += 100; f.App.save(); });
    check(await until(who, (c) => window.__fog.G.profile.credits === c, (await now(idle)).credits) && await who.evaluate(() => window.__fog.G.screen === 'result' && !!window.__fog.co), 'and is followed as long as the page of the result is open, with the line still up', [await now(who), await now(idle)]);
    await home(f); await who.evaluate(() => window.__fog.App.show('hub', { tab: 'deploy', room: true }));
    check(await until(who, (n) => window.__over.length === n && window.__over.at(-1).back === true, who === a ? 2 : 1) && sameAs(await now(who), await kept(who)) && !(await text(who)) && !(await text(idle)), 'back into the room, and nothing is asked', [await who.evaluate(() => window.__over), await text(who)]);
    await ctx.close(); await fc.close();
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
      await b.waitForTimeout(450);   // the answer before was given at the same place: within 0.4 s the game takes this one for the second half of a double tap (noTwin in js/ui/dialog.js)
      await press(b, choice); await quiet(b); await b.waitForTimeout(200);
      if (rev < 0) { check(await says(a, TWO), 'a version that is older than what this page shows is not taken over silently', await text(a)); await press(a, choice); await quiet(a); }
      check((await kept(b)).credits === c0 + more && (await now(b)).credits === c0 + more && await until(a, (c) => window.__fog.G.profile.credits === c, c0 + more, 4000) && !(await text(a)), 'and the choice counts in both tabs: ' + choice, [c0, await kept(b), await now(b), await now(a), await text(a)]);
    }
    // the other tab goes on while the question is open: its line does, too, and an answer to what it was before is asked anew
    const other = (p, credits, how) => p.evaluate(([k, credits, how]) => {
      const f = window.__fog, q = JSON.parse(localStorage.getItem(k)); q.sync = { ...q.sync, past: [q.rev + '/' + q.wid, ...(q.sync.past || [])] };
      q.credits = credits; q.rev += 1; q.wid = 'late'; q.savedAt += 10; const raw = JSON.stringify(q);
      if (how === 'kept back') window.__late = raw; else localStorage.setItem(k, raw);
      if (how === 'with a save of this page') { f.G.profile.credits += 7; f.App.save(); }
      if (how === 'with a card here') f.give('key_atoll');
    }, [KEY, credits, how]), says2 = (n) => says(a, n.toLocaleString('en-US') + ' CR'), own = (await now(a)).credits + 7;
    await other(a, 71000, 'with a save of this page'); const q1 = await says2(71000); await other(b, 72000);
    check(q1 && await says2(72000) && !(await text(a)).includes('71,000'), 'the question tells how the other tab stands now', [q1, await text(a)]);
    await other(b, 73000, 'kept back'); await a.evaluate(() => { window.__press = [...document.querySelectorAll('#modal .dlg-row button')].find((e) => /別のタブ/.test(e.textContent)); });
    await b.evaluate((k) => localStorage.setItem(k, window.__late), KEY); await a.evaluate(() => window.__press.click());
    check(await says2(73000) && /もう一度選んで/.test(await text(a)) && (await now(a)).credits === own, 'an answer to what it was a moment ago is not taken: it is asked again', [own, await text(a), await now(a)]);
    await press(a, '別のタブのデータ'); await quiet(a); check((await now(a)).credits === 73000 && (await kept(a)).credits === 73000, 'and then the choice counts', [await now(a), await kept(a)]);
    // With a one-use item at stake: let even the text refresh before pressing. The first answer must not discard it.
    const cards = (p, disk) => p.evaluate(([k, saved]) => (saved ? JSON.parse(localStorage.getItem(k)) : window.__fog.G.profile)
      .stash.items.filter(e => e.it.id === 'key_atoll').length, [KEY, disk]);
    await other(a, 74000, 'with a card here');
    check(await says2(74000) && await cards(a) === 1 && await cards(a, true) === 0, 'one save has a card and the other does not');
    await other(b, 75000);
    check(await says2(75000), 'the second update has reached the question, including the displayed amount');
    await press(a, '別のタブのデータ');
    check(await says(a, 'もう一度選んで') && await cards(a) === 1 && await cards(a, true) === 0, 'an update during the choice does not silently discard the card');
    await press(a, 'この画面のデータ'); await quiet(a);
    check(await cards(a, true) === 1 && await cards(a) === 1, 'the confirmed save keeps one card');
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
