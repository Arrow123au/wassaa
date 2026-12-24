// One player, two devices, one account: a phone and a computer that share the save (a stand-in for the artifact's database, as in sync.e2e.mjs) and
// meet in a room (tests/fakeroom.mjs) for a walk together. This is how somebody tries it who has nobody at hand. Neither the meeting nor the walk may
// make a save, or the two would have to be reconciled; and what a third device does to the save meanwhile comes in afterwards, without a question. So
// does a setting that he changes on the way: it is saved when he is back, in the copy of the save that counts then. Until then it lies on the device, if
// the page should end before that; and where he has changed something on both devices there is nothing to choose between.
// Last of all a raid for real (本番) with himself: that is one save played on two devices at once. The room cannot see it, so it goes on as it does alone: each device books its own
// raid, and at home he is asked which of the two copies counts.
// node tests/devices.e2e.mjs [--port=9061] [--shots=dir]    (PASS/FAIL per check; exit 1 on a failure)
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import { inBrowser } from './fakeroom.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => (process.argv.find((a) => a.startsWith('--' + k + '=')) || '--' + k + '=' + d).split('=')[1];
const PORT = Number(arg('port', 9061)), SHOTS = arg('shots', ''), ORIGIN = 'http://localhost:' + PORT, DOC = 'data/users/u1/save';
let fails = 0;
const check = (ok, name, info) => { if (!ok) fails++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (info === undefined ? '' : '  ' + (typeof info === 'string' ? info : JSON.stringify(info)))); };

const server = spawn(process.execPath, [path.join(root, 'tools/serve.mjs'), String(PORT)], { cwd: root, stdio: 'ignore' });
process.on('exit', () => { try { server.kill(); } catch (e) { /* gone */ } });
for (const ev of ['uncaughtException', 'unhandledRejection']) process.on(ev, (e) => { console.log('FAIL crashed: ' + (e && e.message ? e.message.split('\n').slice(0, 3).join(' ') : e)); process.exit(1); });
const up = async () => { try { return (await fetch(ORIGIN + '/index.html')).ok; } catch (e) { return false; } };
for (let i = 0; i < 50 && !(await up()); i++) await new Promise((r) => setTimeout(r, 100));

/** The database, and a wire over which the rooms of the two browsers hear each other. */
const INIT = inBrowser({ latency: 90, jitter: 30 }) + `(() => {
  const subs = [], snap = (r, fromCache) => ({ exists: r != null, data: () => (r == null ? undefined : JSON.parse(r)), metadata: { fromCache: !!fromCache } }), room = window.claude.use;
  window.__push = async (path) => { const r = await window.__db('get', path); for (const s of subs) if (s.live && s.path === path) s.cb(snap(r, false)); };
  const db = { doc: (path) => ({
    get: async () => snap(await window.__db('get', path), false), set: async (data) => { await window.__db('set', path, JSON.stringify(data)); },
    onSnapshot(cb) { const s = { cb, path, live: true }; subs.push(s); (async () => { cb(snap(await window.__db('get', path), true)); await new Promise((r) => setTimeout(r, 200)); const r = await window.__db('get', path); if (s.live) cb(snap(r, false)); })(); return () => { s.live = false; }; },
  }) };
  window.claude = { use: async (n) => (n === 'db' ? db : n === 'user' ? { id: async () => 'u1' } : room(n)) };
  const c = new BroadcastChannel('fakeroom'); c.onmessage = (e) => window.__wire(JSON.stringify(e.data)); window.__hear = (s) => c.postMessage(JSON.parse(s));
})();`;
const browser = await chromium.launch(), errors = [], store = new Map(), sets = [], pages = {};
const others = (label, f) => { for (const [k, p] of Object.entries(pages)) if (k !== label && !p.isClosed()) f(p); };
const push = (from) => others(from, (p) => p.evaluate((d) => window.__push(d), DOC).catch(() => {}));
async function device(label, w, h, save) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: label === 'phone', storageState: { cookies: [], origins: [{ origin: ORIGIN, localStorage: [{ name: 'fogline.profile.v1', value: save }] }] } });
  await ctx.exposeBinding('__db', (src, op, p, data) => { if (op === 'get') return store.get(p) ?? null; store.set(p, data); sets.push(label); setTimeout(push, 60, label); return true; });
  await ctx.exposeBinding('__wire', (src, m) => others(label, (p) => p.evaluate((s) => window.__hear(s), m).catch(() => {})));
  await ctx.addInitScript({ content: INIT });
  const p = await ctx.newPage(); p.setDefaultTimeout(20000);
  p.on('pageerror', (e) => errors.push(label + ': ' + e.message)); p.on('console', (m) => { if (m.type() === 'error') errors.push(label + ': ' + m.text()); });
  await p.goto(ORIGIN + '/index.html?dev=1&scene=hub', { waitUntil: 'load' });
  await p.waitForFunction(() => window.__fogBooted === true && window.__fog.G.screen === 'hub' && window.__fog.G.cloud.status === 'ok' && !document.body.classList.contains('scr-fresh'));
  return p;
}
// somebody who has played before; the same save lies on both devices and in the cloud
const maker = await browser.newPage();
await maker.goto(ORIGIN + '/index.html?dev=1&scene=hub', { waitUntil: 'load' }); await maker.waitForFunction(() => window.__fogBooted === true);
const save = await maker.evaluate(() => { const p = window.__fog.G.profile; Object.assign(p, { credits: 60109, xp: 5559, level: 9 }); p.stats.raids = 7; p.flags.tutorial = false; p.settings.vol = 0; window.__fog.App.save(); const s = JSON.parse(localStorage.getItem('fogline.profile.v1')); s.sync = { cloud: { rev: s.rev, wid: s.wid } }; return JSON.stringify(s); });
await maker.close();
const cloudOf = (p, past = []) => JSON.stringify({ v: 2, rev: p.rev, wid: p.wid, past, savedAt: p.savedAt, json: JSON.stringify(p) });   // past: what lay there before it (save.js)
store.set(DOC, cloudOf(JSON.parse(save)));
const [a, b] = await Promise.all([device('phone', 844, 390, save), device('pc', 1280, 800, save)]); pages.phone = a; pages.pc = b;
const both = [a, b], kept = (p) => p.evaluate(() => JSON.stringify([localStorage.getItem('fogline.profile.v1'), { ...window.__fog.G.profile, flags: { ...window.__fog.G.profile.flags, callsign: '' } }]));
const asked = async () => (await Promise.all(both.map((p) => p.evaluate(() => (document.querySelector('.dlg-sync') ? 1 : 0))))).reduce((x, y) => x + y), shot = async (n) => { if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true }); await a.screenshot({ path: path.join(SHOTS, n + '-phone.png') }); await b.screenshot({ path: path.join(SHOTS, n + '-pc.png') }); };
const act = (x) => '.coop [data-act="' + x + '"]', names = (p) => p.evaluate(() => [...document.querySelectorAll('.co-places li:not(.none) bdi')].map((e) => e.textContent).join()), settled = (p) => p.waitForTimeout(350);
await a.waitForTimeout(1500);
const before = await Promise.all(both.map(kept)), written = sets.length;

// ------------------------------------------------------------------ the meeting
await a.tap('.dp-coop'); await a.waitForSelector('#co-name'); await settled(a); await a.fill('#co-name', 'スマホ'); await a.tap(act('make')); await a.waitForSelector('.co-places');
await b.click('.dp-coop'); await b.waitForSelector('.co-entry'); await settled(b); await b.fill('#co-name', 'パソコン'); await b.click('.co-entry');
await Promise.all(both.map((p) => p.waitForFunction(() => document.querySelectorAll('.co-places li:not(.none)').length === 2)));
check((await names(a)) === 'スマホ,パソコン' && (await names(b)) === 'スマホ,パソコン', 'one account on two devices is two people, each with a name of his own', [await names(a), await names(b)]);
await b.click(act('ready')); await a.waitForSelector(act('go') + ':not(:disabled)'); await a.waitForTimeout(1600); await shot('room');      // (a save goes to the cloud after 1.2 s)
check(sets.length === written && !(await asked()) && (await Promise.all(both.map(kept))).every((s, i) => s === before[i]), 'the names have made no save', sets.slice(written));
await a.tap(act('go'));
await Promise.all(both.map((p) => p.waitForFunction(() => window.__fog.G.raid?.trial && window.__fog.co?.others.every((o) => o.m.state))));

// ------------------------------------------------------------------ the save goes on elsewhere while they walk
const third = JSON.parse(save); Object.assign(third, { credits: 71234, rev: third.rev + 1, wid: 'third', savedAt: Date.now() }); third.stats.raids = 8; third.flags.callsign = 'タブレット';
const past = [JSON.parse(save).rev + '/' + JSON.parse(save).wid];
store.set(DOC, cloudOf(third, past)); push('');
await a.waitForTimeout(1500);
check((await Promise.all(both.map((p) => p.evaluate(() => window.__fog.G.raid?.state === 'play' && window.__fog.G.profile.credits)))).every((c) => c === 60109), 'another device has saved: nothing changes under a walk');
await Promise.all(both.map((p) => p.evaluate(() => { const r = window.__fog.G.raid; r.t = r.timeLimit - 4; })));                  // (on both: nobody follows a clock that cannot be, js/net/coraid.js)
await Promise.all(both.map((p) => p.waitForSelector('.co-how', { timeout: 30000 }))); await a.waitForTimeout(2400); await shot('back');
const credits = () => Promise.all(both.map((p) => p.evaluate(() => window.__fog.G.profile.credits)));
check(!(await asked()) && sets.length === written && (await credits()).every((c) => c === 71234), 'back at home, and in the room at once: what the other device did has come in without a question', [await credits(), sets.slice(written)]);
past.unshift(third.rev + '/third'); third.credits = 72345; third.rev++; store.set(DOC, cloudOf(third, past)); push(''); await a.waitForTimeout(2600);
check((await credits()).every((c) => c === 71234) && await a.locator('.co-places').count() === 1 && await b.locator('.co-places').count() === 1, 'it saves once more: that waits as long as they are in the room', await credits());
for (const p of [b, a]) { await settled(p); await p.locator(act('leave')).click(); if (await p.locator(act('out')).count()) await p.locator(act('out')).click(); await p.waitForSelector('#co-name'); await p.locator('.coop [data-close]').click(); }
const came = await Promise.all(both.map((p) => p.waitForFunction(() => window.__fog.G.profile.credits === 72345, null, { timeout: 8000 }).then(() => true, () => false)));
check(came.every(Boolean) && !(await asked()), 'and is there when the sheet is closed', came);
await a.tap('.dp-coop'); await b.click('.dp-coop'); await Promise.all(both.map((p) => p.waitForSelector('#co-name')));
check((await a.inputValue('#co-name')) === 'スマホ' && (await b.inputValue('#co-name')) === 'パソコン', 'and each device keeps its own name');
for (const p of both) { await settled(p); await p.locator('.coop [data-close]').click(); await p.waitForFunction(() => !document.querySelector('.coop')); }

// ------------------------------------------------------------------ the next real save takes the name along
await a.evaluate(() => { window.__fog.G.profile.credits += 100; window.__fog.App.save(); });
await b.waitForFunction(() => window.__fog.G.profile.credits === 72445, null, { timeout: 9000 }); await a.waitForTimeout(500);
check(JSON.parse(JSON.parse(store.get(DOC)).json).credits === 72445 && !(await asked()), 'and the save goes its way as ever');

// ------------------------------------------------------------------ a setting changed on the way, while another device saves
await a.tap('.dp-coop'); await a.waitForSelector('#co-name'); await settled(a); await a.tap(act('make')); await a.waitForSelector('.co-places');
await b.click('.dp-coop'); await b.waitForSelector('.co-entry'); await settled(b); await b.click('.co-entry'); await b.waitForSelector(act('ready')); await b.click(act('ready'));
await a.waitForSelector(act('go') + ':not(:disabled)'); await a.tap(act('go'));
await Promise.all(both.map((p) => p.waitForFunction(() => window.__fog.G.raid?.trial && window.__fog.co?.others.every((o) => o.m.state))));
const quiet = sets.length, was = await a.evaluate(() => window.__fog.G.profile.settings.shake);
await a.bringToFront(); await a.keyboard.press('Escape'); await a.waitForSelector('#modal.on .dlg-title'); await settled(a); await a.locator('#modal button', { hasText: '設定' }).tap();
await a.waitForSelector('.st-dlg [data-k="shake"]'); await settled(a); await a.locator('.st-dlg [data-k="shake"]').tap(); await a.waitForTimeout(200);
await a.locator('.st-dlg .btn[data-close]').tap(); await a.waitForSelector('#modal .btn:text-is("戻る")'); await settled(a); await a.locator('#modal .btn', { hasText: '戻る' }).tap();
const now = JSON.parse(store.get(DOC)), fourth = JSON.parse(now.json); Object.assign(fourth, { credits: 80000, rev: now.rev + 1, wid: 'fourth', savedAt: Date.now() }); fourth.settings.music = 0.25;
store.set(DOC, cloudOf(fourth, [now.rev + '/' + now.wid, ...now.past])); push(''); await a.waitForTimeout(1500);
check(sets.length === quiet && (await a.evaluate(() => window.__fog.G.profile.settings.shake)) === !was, 'a setting changed on the way counts at once, and makes no save out there', sets.slice(quiet));
await Promise.all(both.map((p) => p.evaluate(() => { const r = window.__fog.G.raid; r.t = r.timeLimit - 3; })));
await Promise.all(both.map((p) => p.waitForSelector('.co-how', { timeout: 30000 }))); await a.waitForTimeout(3000);
const has = (p) => p.evaluate(() => { const { credits, settings: s } = window.__fog.G.profile; return [credits, s.shake, s.music].join(); }), want = [80000, !was, 0.25].join(), lies = JSON.parse(JSON.parse(store.get(DOC)).json);
check((await has(a)) === want && sets.slice(quiet).join() === 'phone' && lies.credits === 80000 && lies.settings.shake === !was && !(await asked()), 'back at home: what the other device did, and his own setting put into it, with one save and no question', [await has(a), sets.slice(quiet)]);
for (const p of [b, a]) { await settled(p); await p.locator(act('leave')).click(); if (await p.locator(act('out')).count()) await p.locator(act('out')).click(); await p.waitForSelector('#co-name'); await p.locator('.coop [data-close]').click(); }
await b.waitForFunction((w) => { const { credits, settings: s } = window.__fog.G.profile; return [credits, s.shake, s.music].join() === w; }, want, { timeout: 9000 });
check(!(await asked()) && errors.length === 0, 'and the other device has it too, once its sheet is closed', errors.slice(0, 3).join(' | ') || undefined);
// ------------------------------------------------------------------ settings changed on both devices in the same walk, and a page that ends on the way
async function off() {
  await a.tap('.dp-coop'); await a.waitForSelector(act('make') + ':not(:disabled)'); await settled(a); await a.tap(act('make')); await a.waitForSelector('.co-places');
  await b.click('.dp-coop'); await b.waitForSelector('.co-entry'); await settled(b); await b.click('.co-entry'); await b.waitForSelector(act('ready')); await b.click(act('ready'));
  await a.waitForSelector(act('go') + ':not(:disabled)'); await a.tap(act('go'));
  await Promise.all(both.map((p) => p.waitForFunction(() => window.__fog.G.raid?.trial && window.__fog.co?.others.every((o) => o.m.state))));
}
/** As the menu does it. */
const set = (p, k, v) => p.evaluate(([k, v]) => { window.__fog.G.profile.settings[k] = v; window.__fog.App.save(); }, [k, v]), disk = (p) => p.evaluate(() => { const o = JSON.parse(localStorage.getItem('fogline.profile.v1')); return { at: o.rev + '/' + o.wid, ...o.settings }; });
const all = (p) => p.evaluate(() => JSON.stringify(window.__fog.G.profile.settings));
await settled(a); await off();
const at = (await disk(b)).at; await set(a, 'music', 0.5); await set(b, 'amb', 0.35); const mark = sets.length; await b.waitForTimeout(150);
check((await disk(b)).amb === 0.35 && (await disk(b)).at === at && sets.length === mark, 'a setting changed on the way lies on the device at once, in the same version of the save', await disk(b).then((o) => [o.at, at, o.amb]));
await Promise.all(both.map((p) => p.evaluate(() => { const r = window.__fog.G.raid; r.t = r.timeLimit - 3; })));
await Promise.all(both.map((p) => p.waitForSelector('.co-how', { timeout: 30000 }))); await a.waitForTimeout(4500);
for (const p of [b, a]) { await settled(p); await p.locator(act('leave')).click(); if (await p.locator(act('out')).count()) await p.locator(act('out')).click(); await p.waitForSelector('#co-name'); await p.locator('.coop [data-close]').click(); }
await a.waitForTimeout(3000);
const same = [await all(a), await all(b), JSON.stringify(JSON.parse(JSON.parse(store.get(DOC)).json).settings)];
check(!(await asked()) && same[0] === same[1] && same[1] === same[2], 'both have changed something in the same walk: no question, and both devices and the cloud agree', same.map((s) => [JSON.parse(s).music, JSON.parse(s).amb]));
await settled(a); await off(); const haptic = await b.evaluate(() => window.__fog.G.profile.settings.shake); await set(b, 'shake', !haptic); await b.waitForTimeout(100); await b.reload({ waitUntil: 'load' });
await b.waitForFunction(() => window.__fogBooted === true && window.__fog.G.cloud.status === 'ok'); await b.waitForTimeout(600);
check((await b.evaluate(() => window.__fog.G.profile.settings.shake)) === !haptic && !(await asked()) && (await b.evaluate(() => window.__fog.G.profile.credits)) === 80000, 'his page is loaded anew in the middle of the walk: the setting is still there, and nothing else has changed');

// ------------------------------------------------------------------ for real: one save, two devices
const at2 = (p) => p.evaluate(() => { const { stats: s, inRaid, xp } = window.__fog.G.profile; return { raids: s.raids, together: s.party.raids, xp, inRaid: !!inRaid }; }), lying = () => JSON.parse(JSON.parse(store.get(DOC)).json);
await a.evaluate(() => { const r = window.__fog.G.raid; r.t = r.timeLimit - 3; }); await a.waitForSelector('.co-how', { timeout: 30000 }); await a.waitForTimeout(3000); await settled(a);
await a.locator(act('leave')).click(); if (await a.locator(act('out')).count()) await a.locator(act('out')).click(); await a.waitForSelector('#co-name'); await a.locator('.coop [data-close]').click(); await a.waitForTimeout(2500);
const start = [await at2(a), await at2(b)];
await a.tap('.dp-coop'); await a.waitForSelector(act('make') + ':not(:disabled)'); await settled(a); await a.tap(act('make')); await a.waitForSelector('.co-places'); await settled(a); await a.tap('.co-kind.real'); await a.tap('.co-map[data-map="port"]');
await b.click('.dp-coop'); await b.waitForSelector('.co-entry'); await settled(b); await b.click('.co-entry'); await b.waitForSelector(act('ready') + ':not(:disabled)'); await settled(b);
// a third one has set out meanwhile: he hears of it before he says yes, in the place of the sheet, and is back in the room with his answer
const cur = JSON.parse(store.get(DOC)), out3 = JSON.parse(cur.json); Object.assign(out3, { rev: cur.rev + 1, wid: 'fifth', savedAt: Date.now(), inRaid: { at: Date.now(), backup: out3.loadout } }); out3.stats.raids++;
store.set(DOC, cloudOf(out3, [cur.rev + '/' + cur.wid, ...cur.past])); push(''); await a.waitForTimeout(900); await b.click(act('ready'));
const q3 = await b.waitForFunction(() => /別の端末でレイドが進行中です/.test(document.querySelector('.dlg-msg')?.textContent || ''), null, { timeout: 8000 }).then(() => true, () => false); await settled(b);
if (q3) await b.locator('#modal .btn', { hasText: '出撃する' }).click();
const yes3 = await a.waitForSelector(act('go') + ':not(:disabled)').then(() => true, () => false); await b.waitForSelector('.co-places'); await a.waitForTimeout(1600);
check(q3 && yes3 && !(await asked()) && await b.locator('.co-places').count() === 1, 'for real with himself, while a third device is out: he is asked before his 準備よし, and with his answer he is back in the room', [q3, yes3]); await settled(a);
await a.tap(act('go'));
await Promise.all(both.map((p) => p.waitForFunction(() => window.__fog.G.raid?.state === 'play' && !window.__fog.G.raid.trial && window.__fog.co?.others.every((o) => o.m.state))));
await a.waitForTimeout(3500); const under = [await at2(a), await at2(b)];
check(under.every((u, i) => u.inRaid && u.raids === start[i].raids + 1) && !(await asked()), 'both devices set out with the same save, and nobody is asked out there', under);
await Promise.all(both.map((p) => p.evaluate(() => { const f = window.__fog; f.give('medkit', 1); f.extract(); }))); await Promise.all(both.map((p) => p.waitForFunction(() => window.__fog.G.screen === 'result')));
await a.waitForTimeout(3000); await shot('own');
for (const p of [a, b]) { await p.evaluate(() => window.__fog.App.show('hub')); await p.waitForTimeout(3000); }
const two = await Promise.all(both.map((p) => p.evaluate(() => (document.querySelector('.dlg-sync') ? 1 : 0)))); await shot('two');
check(two.reduce((x, y) => x + y) === 1, 'at home one of the two asks which copy counts, as after two raids alone', [two, await at2(a), await at2(b), sets.slice(mark)]);
const chooser = both[two.indexOf(1)] || a; if (two.includes(1)) { await chooser.locator('#modal .dlg-row button', { hasText: 'この端末のデータ' }).click(); await a.waitForTimeout(4000); }
const ends = [await at2(a), await at2(b)], last = lying();
check(!(await asked()) && ends.every((e) => !e.inRaid && e.raids === start[0].raids + 1 && e.together === 1 && e.xp === last.xp) && last.stats.party.raids === 1, 'he chooses, and from there both go on with one raid more', [start, ends, last.xp]);
check(errors.length === 0, 'no error on either page', errors.slice(0, 3).join(' | ') || undefined);
await browser.close();
console.log(fails ? fails + ' failed' : 'all passed');
process.exit(fails ? 1 : 0);
