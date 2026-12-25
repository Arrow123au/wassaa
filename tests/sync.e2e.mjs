// Save sync end-to-end: a fake claude.ai `db` shared by several browser contexts ("devices").
// Usage: node tests/sync.e2e.mjs [--port=8781]   (PASS/FAIL per check; exit 1 on failure)
// Covers: empty cloud upload, starter never uploaded, settings-only changes never beat cloud progress,
// a late cloud answer before deploy, live follow between devices, no swap under a running raid,
// the conflict dialog (both choices), two devices that save in the same moment, two tabs sharing localStorage, interrupted raids, and an update of the game while it is played.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { inBrowser } from './fakeroom.mjs';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number((process.argv.find((a) => a.startsWith('--port=')) || '--port=8781').split('=')[1]);
const ORIGIN = `http://localhost:${PORT}`;
const DOC = 'data/users/u1/save';
let fails = 0;
const check = (ok, name, info = '') => { if (!ok) fails++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  ' + info : '')); };

const server = spawn(process.execPath, [path.join(root, 'tools/serve.mjs'), String(PORT)], { cwd: root, stdio: 'ignore' });
process.on('exit', () => { try { server.kill(); } catch (e) { /* gone */ } });
process.on('uncaughtException', (e) => { console.log('FAIL crashed: ' + (e && e.message ? e.message.split('\n')[0] : e)); process.exit(1); });
process.on('unhandledRejection', (e) => { console.log('FAIL crashed: ' + (e && e.message ? e.message.split('\n')[0] : e)); process.exit(1); });
const up = async () => { try { return (await fetch(ORIGIN + '/index.html')).ok; } catch (e) { return false; } };
for (let i = 0; i < 50 && !(await up()); i++) await new Promise((r) => setTimeout(r, 100));

const INIT = `(() => {
  const snap = (r, fromCache) => ({ exists: r != null, data: () => (r == null ? undefined : JSON.parse(r)), metadata: { fromCache: !!fromCache } });
  const subs = [];
  window.__fakePush = async (path) => { const r = await window.__fakeDb('get', path); for (const s of subs) if (s.live && s.path === path) s.cb(snap(r, false)); };
  const db = { doc(path) { return {
    async get() { const r = await window.__fakeDb('get', path); return snap(r, false); },
    async set(data) { await window.__fakeDb('set', path, JSON.stringify(data)); },
    onSnapshot(cb) { const s = { cb, path, live: true }; subs.push(s);
      (async () => { const cfg = await window.__fakeDb('cfg'); const r0 = await window.__fakeDb('get', path); cb(snap(r0, true));
        await new Promise((r) => setTimeout(r, cfg.delay)); const r = await window.__fakeDb('get', path); if (s.live) cb(snap(r, false)); })();
      return () => { s.live = false; }; },
  }; } };
  // what the runtime hands over when a new version replaces the page: put there by update() below, gone after one load
  let kept = null; try { kept = JSON.parse(sessionStorage.getItem('__hot')); sessionStorage.removeItem('__hot'); } catch (e) { /* no storage yet */ }
  const hot = { data: kept || {}, ready: (start) => start(kept || {}), snapshot: (fn) => { window.__snapshot = fn; } };
  const room = window.claude && window.claude.use;                   // only in section 10
  window.claude = { hot, use: async (n) => (n === 'db' ? db : n === 'user' ? { id: async () => 'u1' } : n === 'room' && room ? room(n) : null) };
})();`;

const browser = await chromium.launch();
const pages = [];
const store = { docs: new Map(), sets: [], cfg: { delay: 300 }, lag: {} };   // lag: how long a write of that device takes to arrive (ms)
const resetStore = (delay = 300) => { store.docs.clear(); store.sets.length = 0; store.cfg.delay = delay; store.lag = {}; };

async function device(label, prof, { live = true, ctx = null, friends = false } = {}) {
  const opts = { ...devices['iPhone 13 landscape'], deviceScaleFactor: 1 };
  if (!ctx) {
    const state = prof ? { cookies: [], origins: [{ origin: ORIGIN, localStorage: [{ name: 'fogline.profile.v1', value: JSON.stringify(prof) }] }] } : undefined;
    ctx = await browser.newContext(state ? { ...opts, storageState: state } : opts);
    await ctx.exposeBinding('__fakeDb', (src, op, p, data) => {
      if (op === 'cfg') return store.cfg;
      if (op === 'get') return store.docs.has(p) ? store.docs.get(p) : null;
      if (op === 'set') {
        if (store.lag[label]) return new Promise((r) => setTimeout(r, store.lag[label])).then(put);
        return put();
      }
      return null;
      function put() {
        store.docs.set(p, data); store.sets.push(label);
        for (const pg of pages) if (pg._label !== label && pg._live && !pg.isClosed()) setTimeout(() => pg.evaluate((q) => window.__fakePush && window.__fakePush(q), p).catch(() => {}), 60);
        return true;
      }
    });
    if (friends) await ctx.addInitScript({ content: inBrowser({ latency: 40 }) });
    await ctx.addInitScript(INIT);
  }
  const page = await ctx.newPage();
  page._label = label; page._live = live; page._errors = [];
  page.on('pageerror', (e) => page._errors.push(e.message));
  await page.goto(ORIGIN + '/index.html?dev=1&scene=hub', { waitUntil: 'load' });
  await page.waitForFunction(() => window.__fogBooted === true, null, { timeout: 10000 });
  pages.push(page);
  return page;
}
const settle = (page) => page.waitForFunction(() => window.__fog.G.cloud.status !== 'connecting', null, { timeout: 15000 }).then(() => page.waitForTimeout(1600));
const prof = (page) => page.evaluate(() => { const p = window.__fog.G.profile; return { credits: p.credits, raids: p.stats.raids, xp: p.xp, cloud: window.__fog.G.cloud.status }; });
const cloud = () => { const d = store.docs.get(DOC); if (!d) return null; const p = JSON.parse(JSON.parse(d).json); return { credits: p.credits, raids: p.stats.raids, xp: p.xp }; };
const modalText = (page) => page.evaluate(() => { const m = document.getElementById('modal'); return m.classList.contains('on') ? m.textContent : ''; });
const closeAll = async () => { for (const p of pages.splice(0)) await p.context().close().catch(() => {}); };
const tapText = async (page, sel, text) => { const l = page.locator(sel, { hasText: text }).first(); await l.waitFor({ state: 'visible', timeout: 5000 }); await l.click(); };
async function deployAndExtract(page) {
  await page.evaluate(() => { window.__fog.App.startRaid(); }); // do not await: it waits for dialogs
  for (let i = 0; i < 6; i++) { // confirm dialogs (another device mid-raid, kit warnings)
    await page.waitForTimeout(400);
    if (await page.evaluate(() => window.__fog.G.screen === 'raid')) break;
    if (await page.evaluate(() => document.getElementById('modal').classList.contains('on'))) await page.locator('#modal .btn.primary').first().click();
  }
  await page.waitForFunction(() => window.__fog.G.screen === 'raid', null, { timeout: 12000 });
  await page.evaluate(() => { const f = window.__fog; f.god(true); f.give('v_goldbar', 1); f.step(60 * 130, 1 / 60); f.extract(); });
  await page.waitForFunction(() => window.__fog.G.screen === 'result', null, { timeout: 10000 });
  await page.waitForTimeout(1500);
}

// A progressed profile, saved by an older client (no version stamps)
const maker = await device('maker', null);
const PROG = await maker.evaluate(() => { const p = JSON.parse(JSON.stringify(window.__fog.G.profile)); p.credits = 60109; p.xp = 5559; p.level = 4; p.stats.raids = 8; p.flags.tutorial = false; delete p.rev; delete p.wid; delete p.sync; p.savedAt = Date.now() - 60e3; return p; });
await closeAll();
const legacyDoc = (p) => JSON.stringify({ v: 1, savedAt: p.savedAt, json: JSON.stringify(p) });
const variant = (over) => { const p = JSON.parse(JSON.stringify(PROG)); Object.assign(p, over); return p; };

// 1. empty cloud: local progress is uploaded; an untouched starter device uploads nothing
resetStore();
let a = await device('A', PROG); await settle(a);
check(cloud() && cloud().raids === 8, 'empty cloud receives local progress', JSON.stringify(cloud()));
await closeAll(); resetStore();
let b = await device('B', null); await settle(b);
check(cloud() === null, 'starter profile is never uploaded', 'writes ' + JSON.stringify(store.sets));
await closeAll();

// 2. new device touches settings before the cloud answers: the cloud progress still wins
resetStore(3000); store.docs.set(DOC, legacyDoc(PROG));
b = await device('B', null);
await b.evaluate(() => { window.__fog.G.profile.settings.vol = 0.3; window.__fog.App.save(); });
await settle(b);
check((await prof(b)).raids === 8 && cloud().raids === 8, 'settings-only change does not beat cloud progress', JSON.stringify(await prof(b)));
await closeAll();

// 3. the cloud answers late: deploy waits for it, the newer cloud copy is used and never overwritten
resetStore(5000); store.docs.set(DOC, legacyDoc(variant({ credits: 999999, savedAt: Date.now() })));
a = await device('A', PROG);
await deployAndExtract(a);
check(cloud().credits >= 999999 && (await prof(a)).credits >= 999999, 'late cloud answer is adopted before the raid', JSON.stringify(cloud()));
await closeAll();
// what comes in at the press of the button makes it another raid than the screen said: the game asks first
{
  const asks = async (local, copy, questions) => {
    resetStore(3000); store.docs.set(DOC, legacyDoc(copy));
    const d = await device('A', local), first = await d.evaluate(() => document.querySelector('.dp-facts').textContent);
    await d.evaluate(() => { window.__fog.App.startRaid(); });
    const said = [];
    for (const [q, button] of questions) {
      await d.waitForFunction((t) => (document.querySelector('#modal.on')?.textContent || '').includes(t), q, { timeout: 12000 }).then(() => said.push(q), () => {});
      if (said.includes(q)) await tapText(d, '#modal .dlg-row button', button);
    }
    await d.waitForTimeout(600);
    const now = await d.evaluate(() => { const { G } = window.__fog; return [G.screen, G.raid === null, G.profile.stats.raids, G.profile.flags.map, G.profile.flags.outs | 0]; });
    const text = await d.evaluate(() => document.querySelector('.dp-facts')?.textContent || '');
    await closeAll();
    return JSON.stringify([said.length, ...now, text !== first]);
  };
  const other = '別の端末で進めたデータを確認しました。', at = { rev: 3, wid: 'here', sync: { cloud: { rev: 3, wid: 'here' } } }, room = { hideout: { ...PROG.hideout, comms: 3 } };
  const away = await asks(variant({ flags: { ...PROG.flags, map: 'port' } }), variant({ credits: 61000, savedAt: Date.now(), flags: { ...PROG.flags, map: 'refinery' } }), [[other, '確かめる']]);
  check(away === '[1,"hub",true,8,"refinery",0,true]', 'the cloud copy goes somewhere else: asked first, and the screen shows it', away);
  const live = variant({ ...room, rev: 4, wid: 'there', savedAt: Date.now(), inRaid: { at: Date.now() - 22 * 60e3, backup: PROG.loadout }, stats: { ...PROG.stats, raids: 9 }, flags: { ...PROG.flags, outs: 1 } });
  const used = await asks(variant({ ...room, ...at }), live, [['別の端末でレイドが進行中です。', '出撃する'], [other, '確かめる']]);
  check(used === '[2,"hub",true,8,"port",1,true]', 'the raid that was forecast is being played on another device, begun 22 minutes ago and paused in between: asked first, and the screen shows the next one', used);
  const crossing = { ...live, inRaid: { ...live.inRaid, map: 'atoll', at: Date.now() - 27 * 60e3 } };
  const ongoing = await asks(variant({ ...room, ...at }), crossing, [['別の端末でレイドが進行中です。', '出撃する'], [other, '確かめる']]);
  check(ongoing === '[2,"hub",true,8,"port",1,true]', 'the other device is still fighting after a 25-minute atoll raid with two minutes paused', ongoing);
}

// 4. two devices with live listeners follow each other without dialogs
resetStore(); store.docs.set(DOC, legacyDoc(PROG));
a = await device('A', PROG); b = await device('B', PROG); await settle(a); await settle(b);
await deployAndExtract(a);
await b.waitForTimeout(1200);
check((await prof(b)).raids === 9 && !(await modalText(b)), 'idle device follows the other device\'s raid', JSON.stringify(await prof(b)));
await b.evaluate(() => { window.__fog.G.profile.credits += 220; window.__fog.App.save(); });
await a.evaluate(() => window.__fog.App.show('hub'));
await a.waitForTimeout(2500);
check((await prof(a)).credits === (await prof(b)).credits && cloud().credits === (await prof(b)).credits, 'and back', JSON.stringify([await prof(a), cloud()]));
await closeAll();

// 5. a save arriving during a raid never swaps the running profile; afterwards the player chooses
resetStore(); store.docs.set(DOC, legacyDoc(PROG));
a = await device('A', PROG); b = await device('B', PROG); await settle(a); await settle(b);
await b.evaluate(() => { window.__fog.App.startRaid(); });
await b.waitForFunction(() => window.__fog.G.screen === 'raid', null, { timeout: 12000 });
for (let i = 0; i < 60 && !store.sets.includes('B'); i++) await new Promise((r) => setTimeout(r, 100)); // B's raid-start save is up
await a.waitForTimeout(300);
await deployAndExtract(a); // asks "another device is mid-raid", then plays on
await b.waitForTimeout(1200);
const both = [await a.evaluate(() => window.__fog.G.lastResult.result.seed), await b.evaluate(() => window.__fog.G.raid.seed)];
check(both[0] !== both[1], 'the raid that is being played on one device is not handed out on the other', both.join(' / '));
check(await b.evaluate(() => !!window.__fog.G.raid && window.__fog.G.profile.stats.raids === 9 && window.__fog.G.profile.xp === 5559), 'running raid keeps its own profile');
await b.evaluate(() => { const f = window.__fog; f.god(true); f.step(60 * 20, 1 / 60); f.extract(); });
await b.waitForFunction(() => window.__fog.G.screen === 'result', null, { timeout: 10000 });
await b.waitForTimeout(1500);
await b.evaluate(() => window.__fog.App.show('hub'));
await b.waitForTimeout(2600);
check(/セーブデータが2つあります/.test(await modalText(b)), 'conflict dialog after the raid', (await modalText(b)).slice(0, 60));
const before = cloud();
await tapText(b, '#modal .dlg-row button', 'この端末のデータ');
await b.waitForTimeout(2500);
check(cloud().xp === (await prof(b)).xp && cloud().xp !== before.xp && (await prof(a)).xp === cloud().xp, 'choosing this device overwrites the cloud; the other device follows', JSON.stringify([before, cloud(), await prof(a)]));
await closeAll();

// 6. a stale device (listener asleep) asks instead of overwriting; choosing the cloud adopts it
resetStore(); store.docs.set(DOC, legacyDoc(PROG));
a = await device('A', PROG); b = await device('B', PROG, { live: false }); await settle(a); await settle(b);
await deployAndExtract(a);
const aCloud = cloud();
await b.evaluate(() => { window.__fog.G.profile.credits += 220; window.__fog.App.save(); });
await b.waitForTimeout(3000);
check(/セーブデータが2つあります/.test(await modalText(b)) && JSON.stringify(cloud()) === JSON.stringify(aCloud), 'stale device asks before overwriting', JSON.stringify(cloud()));
await tapText(b, '#modal .dlg-row button', 'クラウドのデータ');
await b.waitForTimeout(1500);
check(JSON.stringify(await prof(b)).includes('"raids":9') && JSON.stringify(cloud()) === JSON.stringify(aCloud), 'choosing the cloud adopts it', JSON.stringify(await prof(b)));
await closeAll();

// 6b. two devices save in the same moment: each finds the cloud as it was, the slower one writes over the other without having
// seen it (there are no transactions). The one that was written over must ask instead of just taking over the other copy
{
  const cross = async (then) => {
    resetStore(); store.docs.set(DOC, legacyDoc(PROG));
    a = await device('A', PROG); b = await device('B', PROG); await settle(a); await settle(b);
    for (const [d, by] of [[a, 1000], [b, 20]]) { await d.evaluate((n) => { window.__fog.G.profile.credits += n; window.__fog.App.save(); }, by); await a.waitForTimeout(1900); }
    const start = cloud().credits;                                  // both have saved once and stand at the same copy
    store.sets.length = 0; store.lag = { B: 2500 };
    await b.evaluate(() => { window.__fog.G.profile.credits += 300; window.__fog.App.save(); });
    await a.waitForTimeout(700);
    await a.evaluate(() => { window.__fog.G.profile.credits += 5000; window.__fog.App.save(); });
    await a.waitForTimeout(4500);
    const said = [await modalText(a), await modalText(b)].map((t) => /セーブデータが2つあります/.test(t)), sets = store.sets.join('');
    store.lag = {};
    const out = await then(start, said, sets);
    await closeAll();
    return out;
  };
  await cross(async (start, said, sets) => {
    check(sets === 'AB' && said[0] && !said[1], 'two devices save in the same moment: the one that was written over asks', JSON.stringify([sets, said, start, (await prof(a)).credits, cloud().credits]));
    await tapText(a, '#modal .dlg-row button', 'この端末のデータ').catch(() => {});
    await a.waitForTimeout(2200);
    check(cloud().credits === start + 5000 && (await prof(a)).credits === start + 5000 && (await prof(b)).credits === start + 5000, 'its copy goes on, also on the other device', JSON.stringify([start, cloud().credits, (await prof(a)).credits, (await prof(b)).credits]));
  });
  await cross(async (start) => {
    await tapText(a, '#modal .dlg-row button', 'クラウドのデータ').catch(() => {});
    await a.waitForTimeout(2200);
    check(cloud().credits === start + 300 && (await prof(a)).credits === start + 300 && !(await modalText(a)) && !(await modalText(b)), 'or the other one, and nobody asks again', JSON.stringify([start, cloud().credits, (await prof(a)).credits, await modalText(b)]));
    for (const [d, by] of [[b, 7], [a, 9], [b, 11]]) { await d.evaluate((n) => { window.__fog.G.profile.credits += n; window.__fog.App.save(); }, by); await a.waitForTimeout(1900); }
    check(cloud().credits === start + 327 && (await prof(a)).credits === start + 327 && (await prof(b)).credits === start + 327 && !(await modalText(a)) && !(await modalText(b)), 'then both follow each other as before', JSON.stringify([cloud().credits, start]));
  });
}

// 6c. if only what he has set is different on the two devices, there is nothing to choose between: no question, and what he has set last counts
resetStore(); store.docs.set(DOC, legacyDoc(PROG));
a = await device('A', PROG); b = await device('B', PROG, { live: false }); await settle(a); await settle(b);
const set = () => JSON.parse(JSON.parse(store.docs.get(DOC)).json).settings;
await a.evaluate(() => { window.__fog.G.profile.settings.music = 0.1; window.__fog.App.save(); }); await a.waitForTimeout(2200);
check(set().music === 0.1, 'one device has changed a setting');
await b.evaluate(() => { window.__fog.G.profile.settings.vol = 0.3; window.__fog.App.save(); }); await b.waitForTimeout(3500);
check(!(await modalText(a)) && !(await modalText(b)) && set().vol === 0.3 && cloud().credits === PROG.credits && (await a.evaluate(() => window.__fog.G.profile.settings.vol)) === 0.3, 'the other one, which has not heard of it, another: nobody is asked, and both go on from there',
  JSON.stringify([await modalText(b), set().vol, await a.evaluate(() => window.__fog.G.profile.settings.vol)]));
await closeAll();

// 7. two tabs (shared localStorage, no cloud): a background tab never clobbers the other tab's raid
{
  const opts = { ...devices['iPhone 13 landscape'], deviceScaleFactor: 1 };
  const ctx = await browser.newContext({ ...opts, storageState: { cookies: [], origins: [{ origin: ORIGIN, localStorage: [{ name: 'fogline.profile.v1', value: JSON.stringify(PROG) }] }] } });
  const open = async () => { const p = await ctx.newPage(); await p.goto(ORIGIN + '/index.html?dev=1&scene=hub', { waitUntil: 'load' }); await p.waitForFunction(() => window.__fogBooted === true); return p; };
  const t1 = await open(), t2 = await open();
  await deployAndExtract(t1);
  await t2.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await t2.waitForTimeout(300);
  const t3 = await open();
  check((await t3.evaluate(() => window.__fog.G.profile.stats.raids)) === 9, 'a hidden stale tab does not overwrite the newer save');
  // a dialog left open in one tab while the other goes on: the next thing done there must not write the old state back
  await t2.evaluate(() => { window.__fog.App.openSettings(); });
  await t2.waitForTimeout(200);
  const rich = await t3.evaluate(() => { const f = window.__fog; f.G.profile.credits += 5000; f.App.save(); return f.G.profile.credits; });
  await t2.waitForTimeout(400);
  await t2.evaluate(() => window.__fog.App.save());
  const both = [await t2.evaluate(() => window.__fog.G.profile.credits), await t3.evaluate(() => JSON.parse(localStorage.getItem('fogline.profile.v1')).credits)];
  check(both.every((c) => c === rich), 'a tab with an open dialog takes the newer save as well', JSON.stringify([rich, ...both]));
  await ctx.close();
}

// 8. interrupted raids: a quiet reload gives the kit back; a reload while in danger is an MIA
{
  resetStore();
  const r = await device('R', PROG);
  await settle(r);
  const deploy = async () => {
    await r.evaluate(() => { window.__fog.App.startRaid(); });
    for (let i = 0; i < 6; i++) {
      await r.waitForTimeout(400);
      if (await r.evaluate(() => window.__fog.G.screen === 'raid')) break;
      if (await r.evaluate(() => document.getElementById('modal').classList.contains('on'))) await r.locator('#modal .btn.primary').first().click();
    }
    await r.waitForFunction(() => window.__fog.G.screen === 'raid' && window.__fog.G.raid && window.__fog.G.raid.state === 'play', null, { timeout: 12000 });
  };
  const reload = async () => {
    await r.reload({ waitUntil: 'load' });
    await r.waitForFunction(() => window.__fogBooted === true, null, { timeout: 10000 });
    await r.waitForTimeout(900);
    return r.evaluate(() => {
      const p = window.__fog.G.profile;
      return { raids: p.stats.raids, mia: p.stats.mia, inRaid: !!p.inRaid, kit: !!(p.loadout.primary || p.loadout.secondary),
        toast: Array.from(document.querySelectorAll('.toast')).map((t) => t.textContent).join(' / ') };
    });
  };
  const mia0 = PROG.stats.mia | 0;
  await deploy();
  await r.waitForTimeout(800);
  const quiet = await reload();
  check(quiet.raids === 8 && quiet.mia === mia0 && quiet.kit && !quiet.inRaid && /出撃前の装備に戻した/.test(quiet.toast), 'quiet reload mid-raid gives the kit back', JSON.stringify(quiet));
  await deploy();
  await r.evaluate(() => { window.__fog.G.raid.player.hurtT = 0; });
  await r.waitForTimeout(900);
  await r.keyboard.press('Escape');
  await r.waitForTimeout(400);
  check(/戦闘中です/.test(await modalText(r)), 'pause menu warns while in danger', (await modalText(r)).slice(0, 80));
  const lost = await reload();
  check(lost.raids === 9 && lost.mia === mia0 + 1 && !lost.kit && !lost.inRaid && /MIA/.test(lost.toast), 'reload while in danger is an MIA', JSON.stringify(lost));
  await closeAll();
}

// 9. a new version of the game replaces the page while it is played: never the player's doing, so it costs nothing
{
  resetStore();
  const r = await device('U', PROG);
  await settle(r);
  /** Reload the way the runtime does after an update; `edit` changes what it hands over; `then`: what happens between that and the reload. */
  const update = async (edit = '', then = null) => {
    await r.evaluate((e) => { const s = JSON.parse(JSON.stringify(window.__snapshot())); new Function('s', e)(s); sessionStorage.setItem('__hot', JSON.stringify(s)); }, edit);
    if (then) await then();
    await r.reload({ waitUntil: 'load' });
    await r.waitForFunction(() => window.__fogBooted === true, null, { timeout: 10000 });
    await r.waitForTimeout(900);
    return r.evaluate(() => {
      const p = window.__fog.G.profile;
      return { raids: p.stats.raids, mia: p.stats.mia, credits: p.credits, inRaid: !!p.inRaid, kit: !!(p.loadout.primary || p.loadout.secondary),
        toast: Array.from(document.querySelectorAll('.toast')).map((t) => t.textContent).join(' / ') };
    });
  };
  const fight = async () => {
    await r.evaluate(() => { window.__fog.App.startRaid(); });
    for (let i = 0; i < 6; i++) {
      await r.waitForTimeout(400);
      if (await r.evaluate(() => window.__fog.G.screen === 'raid')) break;
      if (await r.evaluate(() => document.getElementById('modal').classList.contains('on'))) await r.locator('#modal .btn.primary').first().click();
    }
    await r.waitForFunction(() => window.__fog.G.screen === 'raid' && window.__fog.G.raid && window.__fog.G.raid.state === 'play', null, { timeout: 12000 });
    await r.evaluate(() => { window.__fog.G.raid.player.hurtT = 0; });
    await r.waitForTimeout(900);
  };
  const before = await prof(r), mia0 = PROG.stats.mia | 0;
  await fight();
  const kept = await update();
  check(kept.raids === before.raids && kept.mia === mia0 && kept.credits === before.credits && kept.kit && !kept.inRaid && /新しい版/.test(kept.toast), 'an update in the middle of a fight gives the kit back', JSON.stringify(kept));
  const older = await update('s.profile.credits = 1; s.profile.savedAt -= 60e3;');
  check(older.credits === before.credits && !/中断/.test(older.toast), 'a snapshot older than the local save never replaces it', JSON.stringify(older));
  await fight();
  // the page has played on since then: the fight is noted anew
  const stale = await update('s.at -= 600e3;', () => r.waitForFunction(() => { window.__fog.G.raid.player.hurtT = 0; return JSON.parse(localStorage.getItem('fogline.raidmark.v1')).d === 1; }, null, { timeout: 9000, polling: 100 }));
  check(stale.mia === mia0 + 1 && !stale.kit, 'a snapshot from an update long ago saves nobody from a fight', JSON.stringify(stale));
  await closeAll();
}

// 10. a raid with others: for the save, and for the other devices of whoever is out, it is a raid like any other. (His friend needs no page here: he is in the room when they set out,
// and nothing is heard of him afterwards. What two real pages do: coraidend.e2e.mjs)
{
  const setOut = async (d) => {
    const ok = await d.evaluate(async () => {
      const { App, G } = window.__fog, room = await window.claude.use('room'), me = room.peers()[0].peer; window.__over = [];
      return App.startParty({ map: 'port', ...App.partySeed('port'), trial: false, room, seats: [me, 'friend'], me: 0, names: ['A', 'B'], raid: 1 }, (i) => window.__over.push(i)) && !!G.raid.co;
    });
    await d.waitForFunction(() => window.__fog.G.screen === 'raid' && window.__fog.G.raid.state === 'play', null, { timeout: 12000 }); return ok;
  };
  const comeHome = async (d) => {
    await d.evaluate(() => { const f = window.__fog; f.god(true); f.give('v_goldbar', 1); f.step(60 * 20, 1 / 60); f.extract(); });
    await d.waitForFunction(() => window.__fog.G.screen === 'result', null, { timeout: 10000 }); await d.waitForTimeout(1500);
  };
  const may = async (d, then) => { await d.evaluate(() => { window.__may = null; window.__fog.App.readyForRaid('port').then((ok) => { window.__may = ok; }); }); await then(); await d.waitForFunction(() => window.__may !== null, null, { timeout: 15000 }).catch(() => {}); return d.evaluate(() => window.__may); };
  resetStore(); store.docs.set(DOC, legacyDoc(PROG));
  a = await device('A', PROG, { friends: true }); b = await device('B', PROG); await settle(a); await settle(b);
  check(await setOut(a), 'a raid with a friend begins');
  for (let i = 0; i < 60 && !store.sets.includes('A'); i++) await new Promise((r) => setTimeout(r, 100));
  await b.waitForTimeout(400); const seen = JSON.parse(JSON.parse(store.docs.get(DOC)).json);
  const no = await may(b, async () => { await b.waitForFunction(() => /別の端末でレイドが進行中です/.test(document.querySelector('#modal.on')?.textContent || ''), null, { timeout: 8000 }); await tapText(b, '#modal .dlg-row button', 'やめる'); });
  check(!!seen.inRaid && no === false && !(await b.evaluate(() => window.__fog.G.raid || window.__fog.G.profile.inRaid)), 'his other device knows of it, asks before 準備よし as before a raid alone, and begins nothing', JSON.stringify([!!seen.inRaid, no]));
  await comeHome(a); await b.waitForTimeout(1200);
  check((await prof(b)).raids === 9 && (await prof(b)).xp === (await prof(a)).xp && !(await modalText(b)) && !(await modalText(a)), 'the result is there on the other device as well, without a question', JSON.stringify([await prof(a), await prof(b)]));
  await a.evaluate(() => window.__fog.App.show('hub', { tab: 'deploy', room: true })); await a.waitForFunction(() => window.__over.length === 1, null, { timeout: 6000 }).catch(() => {});
  check(await a.evaluate(() => window.__over.length === 1 && window.__over[0].how === 'raid' && window.__over[0].back === true), 'and he is back in the room', JSON.stringify(await a.evaluate(() => window.__over)));

  // the other device goes on while he is out there: his raid keeps its own save, and at home he chooses, as alone
  const asked = (d) => d.waitForFunction(() => /セーブデータが2つあります/.test(document.querySelector('#modal.on')?.textContent || ''), null, { timeout: 8000 }).then(() => true, () => false);      // (the hub looks every two seconds)
  const written = async (who) => { for (let i = 0; i < 80 && !store.sets.includes(who); i++) await new Promise((r) => setTimeout(r, 100)); return store.sets.includes(who); };
  await a.evaluate(() => window.__fog.App.show('hub')); store.sets.length = 0; await setOut(a); await written('A'); await b.waitForTimeout(400);
  await b.evaluate(() => { window.__fog.G.profile.credits += 5000; window.__fog.App.save(); });
  const two = await asked(b); await tapText(b, '#modal .dlg-row button', 'この端末のデータ'); check(two && await written('B') && cloud().credits === 65109, 'the other device goes on meanwhile: it is asked, and its own copy goes to the cloud', JSON.stringify(cloud())); await a.waitForTimeout(600);
  const mine = await prof(a); check(await a.evaluate(() => window.__fog.G.raid?.state === 'play' && !!window.__fog.G.profile.inRaid) && mine.raids === 10 && !(await modalText(a)), 'another device saves during the raid: nothing changes under it, and nobody is asked out there', JSON.stringify(mine));
  await comeHome(a); const home = await prof(a); await a.evaluate(() => window.__fog.App.show('hub', { tab: 'deploy', room: true })); await a.waitForTimeout(2600);
  const kept = await a.evaluate(() => { const p = JSON.parse(localStorage.getItem('fogline.profile.v1')); return [p.stats.raids, p.xp, !!p.inRaid]; });
  check(home.xp > mine.xp && kept.join() === [10, home.xp, false].join(), 'what he has brought home is saved at once', JSON.stringify([home, kept]));
  check(await asked(a), 'two copies: he is asked at home', JSON.stringify([cloud(), await prof(a), await prof(b), store.sets])); await tapText(a, '#modal .dlg-row button', 'この端末のデータ'); await a.waitForTimeout(2500);
  check(cloud().xp === home.xp && (await prof(b)).xp === home.xp && !(await modalText(a)) && !(await modalText(b)), 'and what he chooses counts everywhere', JSON.stringify([cloud(), await prof(a), await prof(b)]));
  await closeAll();
}

// 9) no cloud and a browser that stores nothing (cookies blocked, storage full): the game says so instead of 「この端末に保存」
for (const full of [false, true]) {
  const ctx = await browser.newContext({ ...devices['iPhone 13 landscape'], deviceScaleFactor: 1 }), p = await ctx.newPage();
  if (full) await p.addInitScript(() => { Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }; });
  await p.goto(ORIGIN + '/?dev=1');
  await p.waitForFunction(() => window.__fogBooted && !/接続中/.test(document.querySelector('.ti-cloud .cloud-tx').textContent), null, { timeout: 15000 });
  await p.waitForTimeout(300);
  const says = await p.evaluate(() => [document.querySelector('.ti-cloud .cloud-tx').textContent, /保存できない/.test(document.body.innerText.replace(document.querySelector('.ti-cloud').innerText, ''))]);
  check(full ? says[0] === '保存できない' && says[1] : says[0] === 'この端末に保存' && !says[1], full ? 'a browser that stores nothing: the player is told' : 'without a cloud the device keeps the save', JSON.stringify(says));
  await ctx.close();
}

const errs = pages.flatMap((p) => p._errors);
check(!errs.length, 'no page errors', errs.join(' | '));
await browser.close();
server.kill();
console.log(fails ? `\nSYNC FAILED (${fails})` : '\nSYNC PASSED');
process.exit(fails ? 1 : 0);
