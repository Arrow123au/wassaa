// Two people, each with a browser and a save of his own, on a real raid together (本番): how it begins and how it ends, for the save and on the screen (startParty and seeThemHome of
// js/main.js, js/ui/resultui.js). Out and dead, both out at once with somebody helped up on the way, through the menu, the page loaded anew while he lies there, a raid that cannot be
// built; the whole way from the room to the page of the result, back into the room and out again; and the crossing to the atoll on one card (part cross). What the raid itself does is tested in tests/coraid.test.mjs, tests/down.test.mjs
// and tests/together.e2e.mjs, the four ends and what the line does to them in tests/codepart.test.mjs.
// node tests/coraidend.e2e.mjs [--port=9131] [--part=ends,room,cross,four] [--shots=dir]    (PASS/FAIL per check; exit 1 on a failure)
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import { COOP } from '../js/config.js';
import { WATCH } from '../js/raid/atoll.js';
import { inBrowser } from './fakeroom.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => (process.argv.find((a) => a.startsWith('--' + k + '=')) || '--' + k + '=' + d).split('=')[1];
const PORT = Number(arg('port', 9131)), SHOTS = arg('shots', ''), PART = arg('part', 'ends,room,cross,four').split(','), ORIGIN = 'http://localhost:' + PORT, KEY = 'fogline.profile.v1', DOC = 'data/users/me/save';
let fails = 0;
const check = (ok, name, info) => { if (!ok) fails++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (info === undefined ? '' : '  ' + (typeof info === 'string' ? info : JSON.stringify(info)))); };

const server = spawn(process.execPath, [path.join(root, 'tools/serve.mjs'), String(PORT)], { cwd: root, stdio: 'ignore' });
process.on('exit', () => { try { server.kill(); } catch (e) { /* gone */ } });
for (const ev of ['uncaughtException', 'unhandledRejection']) process.on(ev, (e) => { console.log('FAIL crashed: ' + (e && e.message ? e.message.split('\n').slice(0, 14).join(' ') : e)); process.exit(1); });
const up = async () => { try { return (await fetch(ORIGIN + '/index.html')).ok; } catch (e) { return false; } };
for (let i = 0; i < 50 && !(await up()); i++) await new Promise((r) => setTimeout(r, 100));

/** Everybody's own database, and a wire over which the rooms of the two browsers hear each other (as in tests/devices.e2e.mjs). */
const INIT = inBrowser({ latency: 80, jitter: 20 }) + `(() => {
  const room = window.claude.use, snap = (r, fromCache) => ({ exists: r != null, data: () => (r == null ? undefined : JSON.parse(r)), metadata: { fromCache: !!fromCache } });
  const db = { doc: (path) => ({ get: async () => snap(await window.__db('get', path)), set: async (data) => { await window.__db('set', path, JSON.stringify(data)); },
    onSnapshot(cb) { (async () => { const r = await window.__db('get', path); cb(snap(r, true)); cb(snap(r, false)); })(); return () => {}; } }) };
  window.claude = { use: async (n) => (n === 'db' ? db : n === 'user' ? { id: async () => 'me' } : room(n)) };
  const c = new BroadcastChannel('fakeroom'); c.onmessage = (e) => window.__wire(JSON.stringify(e.data)); window.__hear = (s) => c.postMessage(JSON.parse(s));
})();`;
const browser = await chromium.launch(), errors = [], pages = {}, clouds = {};
const others = (label, f) => { for (const [k, p] of Object.entries(pages)) if (k !== label && !p.isClosed()) f(p); };
async function person(label, w, h) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true }), store = clouds[label] = new Map();
  await ctx.exposeBinding('__db', (src, op, p, data) => { if (op === 'get') return store.get(p) ?? null; store.set(p, data); return true; });
  await ctx.exposeBinding('__wire', (src, m) => others(label, (p) => p.evaluate((s) => window.__hear(s), m).catch(() => {})));
  await ctx.addInitScript({ content: INIT });
  const p = pages[label] = await ctx.newPage(); p.setDefaultTimeout(25000);
  p.on('pageerror', (e) => errors.push(label + ': ' + e.message)); p.on('console', (m) => { if (m.type() === 'error') errors.push(label + ': ' + m.text()); });
  await load(p);
  return p;
}
/**
 * The page, open in the hub, and what the test wants to know of it: what has been said (over), and how the save lay there at the very moment in which a raid ended. Loaded anew
 * it says nothing more to the others, and the room notices that the old one is gone. (Its last words would be 「離席中」, and whether they get out before it is gone is a race.)
 */
async function load(p) {
  const old = await p.evaluate(() => { const r = window.__room; if (r) r.cut(true, true); return r ? r.peers().find((q) => q.isMe).peer : null; });
  await p.goto(ORIGIN + '/index.html?dev=1&scene=hub', { waitUntil: 'load' });
  if (old) others(Object.keys(pages).find((k) => pages[k] === p), (q) => q.evaluate((s) => window.__hear(s), JSON.stringify({ room: '', peer: old, k: 'bye' })));
  await p.waitForFunction(() => window.__fogBooted === true && window.__fog.G.screen === 'hub' && window.__fog.G.cloud.status === 'ok');
  await p.evaluate(async (KEY) => {
    const { on } = await import('/js/core/events.js'), { worldHash } = await import('/js/raid/party.js'), { App, G } = window.__fog;
    window.__room = await window.claude.use('room'); window.__over = []; window.__ends = []; window.__mates = [];
    on('raid_end', ({ state }) => window.__ends.push({ state, disk: JSON.parse(localStorage.getItem(KEY)) }));        // (main.js has heard it before)
    on('mate', (e) => window.__mates.push(e.phase));
    window.__go = (go, me) => { const hash = App.partyHash({ ...go, party: go.seats.length }), ok = App.startParty({ ...go, me, room: go.room === false ? { peers: () => [], presence: async () => {}, onPeers: () => { throw new Error('no line (test)'); }, onConnection: () => { throw new Error('no line (test)'); } } : window.__room }, (i) => window.__over.push({ ...i, screen: G.screen })); return { ok, hash, world: G.raid ? worldHash(G.raid) : 0 }; };
  }, KEY);
}
const shot = async (p, name) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: path.join(SHOTS, name + '.png') }); } };
const disk = (p) => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY), text = (p, sel) => p.evaluate((s) => document.querySelector(s)?.innerText.replace(/\s+/g, ' ').trim() || '', sel);
const gear = (p) => Object.values(p.loadout).map((x) => (x && x.items ? x.items.map((e) => e.it?.id || e.id) : x?.id || null)), locks = (p) => p.evaluate(async () => (await navigator.locks.query()).held.map((l) => l.name));
const fates = (p) => p.evaluate(() => [...document.querySelectorAll('.rs-mates li')].map((l) => [l.querySelector('b').textContent, l.querySelector('span').textContent, l.querySelector('em').innerText.replace(/\s+/g, ''), l.className]));

/** Somebody who has played before; with a gun and rounds, if the last raid has cost him his. */
const outfit = (p, name) => p.evaluate(async (name) => {
  const { G, App } = window.__fog, q = G.profile, { newProfile } = await import('/js/game/profile.js'), { XP } = await import('/js/config.js');
  if (q.level < 9) { q.level = 9; q.xp = XP.levels[8] + 10; }
  q.credits = 60000; Object.assign(q.flags, { tutorial: false, callsign: name, map: 'port' }); Object.assign(q.settings, { vol: 0, tips: false }); q.stats.raids = Math.max(q.stats.raids, 7); q.body = null;
  if (!q.loadout.primary) q.loadout = { ...newProfile().loadout, pouch: q.loadout.pouch };
  App.save();
}, name);
const [a, b] = await Promise.all([person('A', 844, 390), person('B', 390, 844)]), both = [a, b], NAMES = ['なぎさ', '<i>シオ'];                     // (js/net/lobby.js cuts nothing out of a name but what cannot be seen: it is text everywhere)
await outfit(a, 'なぎさ'); await outfit(b, 'シオ');
await a.waitForFunction(() => window.__room.peers().length === 2); await b.waitForFunction(() => window.__room.peers().length === 2);
let round = 0;
/** Both set out at once, for real, on the raid that A has before him. */
async function setOut(more = {}) {
  const seats = [await a.evaluate(() => window.__room.peers()[0].peer), await b.evaluate(() => window.__room.peers()[0].peer)], next = await a.evaluate((m) => window.__fog.App.partySeed(m), more.map || 'port');
  const go = { map: 'port', ...next, trial: false, seats, names: NAMES, raid: ++round, ...more }, begun = await Promise.all(both.map((p, i) => p.evaluate(([g, i]) => window.__go(g, i), [go, i])));
  if (begun.every((x) => x.ok)) await Promise.all(both.map((p) => p.waitForFunction(() => window.__fog.G.raid?.state === 'play' && window.__fog.co?.others.every((o) => o.m.state))));
  return { begun, next };
}
const page = (p) => p.waitForFunction(() => window.__fog.G.screen === 'result' && !document.body.classList.contains('scr-fresh'));
const beside = (p, who, dx) => p.evaluate(([who, dx]) => { const r = window.__fog.G.raid, m = r.party[who], q = r.map.moveCircle(m.x, m.y, r.player.r, dx, 0); r.player.x = q.x; r.player.y = q.y; }, [who, dx]);
const hit = (p) => p.evaluate(() => { const r = window.__fog.G.raid; r.player.god = false; r.player.takeHit(r, { dmg: 9999, pen: 99, from: null, ang: 0, x: r.player.x, y: r.player.y }); });
/** B is hit until nothing is left, A goes to him and helps him up (with E: it takes five seconds). */
async function helpUp(between = async () => {}) {
  await a.evaluate(() => window.__fog.god(true)); await beside(a, 1, 28); await a.waitForTimeout(400); await hit(b);
  await a.waitForFunction(() => window.__fog.G.raid.party[1].down); await between();
  await beside(a, 1, 28); await a.waitForFunction(() => window.__fog.G.raid.interactTarget?.type === 'help'); await a.keyboard.press('KeyE', { delay: 120 });
  await b.waitForFunction(() => !window.__fog.G.raid.player.down, null, { timeout: 30000 }); await b.evaluate(() => window.__fog.god(true));
}
/** Both stand in the same exit: whoever is out first has the other on his way out. */
async function outTogether() {
  await Promise.all(both.map((p) => p.evaluate(() => { const r = window.__fog.G.raid, e = r.extracts.find((x) => x.open); r.player.x = e.x + e.w / 2; r.player.y = e.y + e.h / 2; })));
  await Promise.all(both.map(page)); await Promise.all(both.map((p) => p.waitForFunction(() => document.querySelector('.rs-mates .out')))); await a.waitForTimeout(1500);
}

const parts = {
async ends() {

// ------------------------------------------------------------------ setting out
const was = await Promise.all(both.map(disk)), { begun, next } = await setOut(), out = await Promise.all(both.map(disk));
check(begun.every((x) => x.ok === true && x.hash > 0 && x.hash === x.world) && begun[0].hash === begun[1].hash, 'both set out at once, into the world whose number they have compared', begun);
check(out.every((p, i) => p.inRaid && p.inRaid.backup && p.inRaid.at > was[i].savedAt - 1e4 && p.stats.raids === was[i].stats.raids + 1 && p.stats.party.raids === 0), 'from that moment their kit is at stake: the departure stands in the save, with what he took along');
check((await Promise.all(both.map(locks))).every((l, i) => l.includes('fogline.raid.' + out[i].inRaid.at)), 'and no other tab of theirs takes it for a raid that nobody plays any more');
check(await a.evaluate(() => { const { G } = window.__fog; return G.raid.player.inv === G.profile.loadout && !G.raid.trial && !!G.raid.co && !document.querySelector('.coach.on'); }), 'the raid is played with the kit itself');
check(!(await a.evaluate(() => window.__fog.App.partyHash({ map: 'port', seed: 5, near: false, trial: false, party: 2 }))) && !(await a.evaluate(() => window.__fog.App.startRaid({ skipChecks: true }).then((ok) => ok && 1, () => 0))), 'nothing else can begin here meanwhile');
await shot(a, '1-a-start');

// ------------------------------------------------------------------ one gets out, the other dies afterwards
await a.evaluate(() => { window.__fog.give('medkit', 1); window.__fog.extract(); });
await page(a); await a.waitForTimeout(1300);
const endA = (await a.evaluate(() => window.__ends)).at(-1), how = await a.evaluate(async () => { const { map, exId, exName } = window.__fog.G.lastResult.result, { exitParticle } = await import('/js/data/tasks.js'); return exName + exitParticle(map, exId) + '脱出'; });
check(endA.state === 'extracted' && !endA.disk.inRaid && endA.disk.stats.survived === was[0].stats.survived + 1 && endA.disk.stats.party.raids === 1 && endA.disk.xp > was[0].xp, 'what he has brought home is in the save in the moment in which he is out');
check(!(await locks(a)).some((n) => n.startsWith('fogline.raid')), 'and the save is free again');
let list = await fates(a);
check(list.length === 1 && list[0].join() === ['2', NAMES[1], 'まだレイド中', 'in'].join(), 'his friend is still out there, by his number and his name as text', list);
check((await a.evaluate(() => !!window.__fog.co)) && await b.evaluate(() => window.__fog.G.raid.state === 'play' && window.__mates.at(-2) === 'out'), 'the line goes on, and his friend has heard that he is out');
await shot(a, '2-a-out');
await b.evaluate(() => window.__fog.die()); await page(b); await a.waitForFunction(() => document.querySelector('.rs-mates .dead'));
list = [await fates(a), await fates(b)];
check(list[0][0][2] === '力尽きた' && list[1][0].join() === ['1', 'なぎさ', how, 'out'].join(), 'he dies: that comes in on the page of the first, and on his own stands how his friend got out', list);
const [resA, resB] = [await disk(a), await disk(b)];
check(resB.stats.kia === was[1].stats.kia + 1 && !resB.inRaid && gear(resB).join() !== gear(was[1]).join() && resB.stats.party.raids === 1 && resB.stats.party.out === 0 && resA.stats.party.out === 0, 'his kit is lost, as it is alone');
await a.waitForTimeout(600); check(JSON.stringify(await disk(a)) === JSON.stringify(resA) && !JSON.stringify([resA, resB]).includes('<i>') && !JSON.stringify(resA).includes('シオ'), 'what became of the other changes nothing any more, and nothing of him is in the save');
await shot(a, '3-a-heard'); await shot(b, '3-b-dead');
await a.waitForTimeout(1500);
check(await a.evaluate(() => !window.__fog.co && window.__over.length === 0), 'nobody is out there any more: the line is done, but the room waits as long as he looks at his result');

// ------------------------------------------------------------------ back
await a.locator('.rs-home').tap(); await b.keyboard.press('Escape');
for (const p of both) await p.waitForFunction(() => window.__over.length === 1);
const said = await Promise.all(both.map((p) => p.evaluate(() => window.__over[0])));
check(said[0].how === 'raid' && said[0].back === true && said[1].how === 'raid' && said[1].back === false && said.every((s) => s.screen === 'hub'), '「部屋へ戻る」 leads back into the room, Escape to the port', said);

// ------------------------------------------------------------------ again: somebody is helped up, and both get out together
const kitB = await disk(b), second = await setOut();
check(second.begun.every((x) => x.ok && x.hash === x.world) && second.next.seed !== next.seed && (await disk(b)).inRaid.at > kitB.savedAt - 1e4, 'again, at once and into another raid', second.next);
await helpUp(async () => {
  check(await b.evaluate(() => { const r = window.__fog.G.raid; return r.state === 'play' && r.player.down && r.inDanger() && !!window.__fog.G.profile.inRaid; }), 'hit until nothing is left he lies there, and has lost nothing yet');
  await shot(b, '4-b-down');
});
await outTogether();
const [okA, okB] = [await disk(a), await disk(b)], pics = [await text(a, '.rs-mates'), await text(b, '.rs-mates')];
check([okA, okB].every((p) => p.stats.party.raids === 2 && p.stats.party.out === 1) && okA.stats.party.helped === 1 && okB.stats.party.helped === 0, 'both are home together, and one has helped the other up: so it stands in the records', [okA.stats.party, okB.stats.party]);
check(pics.every((t) => t.includes('XP +10%')) && /助け起こした 1 回/.test(pics[0]) && !/助け起こした/.test(pics[1]), 'and on the page of the result', pics);
await shot(a, '5-a-together'); await shot(b, '5-b-together');
await a.keyboard.press('Enter'); await b.locator('.rs-base').tap();
for (const p of both) await p.waitForFunction(() => window.__over.length === 2);
check((await a.evaluate(() => window.__over[1].back)) && !(await b.evaluate(() => window.__over[1].back)), 'Enter is the large button, 「拠点へ」 the small one');

// ------------------------------------------------------------------ through the menu
await setOut();
await a.evaluate(() => { const { G, App } = window.__fog; G.profile.settings.sfx = 0.35; App.save(); });
const kit = await disk(a);
check(kit.settings.sfx === 0.35 && kit.inRaid?.backup && kit.inRaid.at === (await a.evaluate(() => window.__fog.G.profile.inRaid.at)), 'what he sets on the way is in the save at once, as it is alone, and the raid goes on');
await a.keyboard.press('Escape'); await a.waitForSelector('#modal.on .dlg-title'); await a.waitForTimeout(500); await a.locator('#modal .btn', { hasText: /放棄|抜ける/ }).click(); await a.waitForTimeout(500);
const ask = await text(a, '#modal');
check(/レイドを抜けますか？/.test(ask) && /持ち込んだ装備と拾った物はすべて失われます/.test(ask) && /仲間のレイドは続きます。/.test(ask) && (await disk(a)).inRaid.at === kit.inRaid.at, 'the menu asks first, and says that the others go on', ask);
await shot(a, '6-a-ask');
await a.locator('#modal .btn', { hasText: '抜ける' }).click(); await page(a); await b.waitForFunction(() => window.__mates.includes('quit'));
const gone = await disk(a);
check(gone.stats.mia === kit.stats.mia + 1 && !gone.inRaid && await b.evaluate(() => window.__fog.G.raid.state === 'play'), 'then he is missing, as alone, and the other goes on');
await b.evaluate(() => window.__fog.extract()); await page(b);
check((await fates(b))[0][2] === '途中で抜けた' && !/一緒に脱出/.test(await text(b, '.rs-mates')) && (await disk(b)).stats.party.out === 1, 'who has left is not home with him', await fates(b));
await shot(b, '7-b-quit');
for (const p of both) { await p.waitForTimeout(500); await p.locator('.rs-home').tap(); await p.waitForFunction(() => window.__over.length === 3); }

// ------------------------------------------------------------------ the page is loaded anew while he lies there
await outfit(b, 'シオ'); await setOut(); const before = await disk(b);
await a.evaluate(() => window.__fog.god(true)); await beside(a, 1, 300); await hit(b);
await b.waitForFunction(() => window.__fog.G.raid.player.down); await b.waitForTimeout(300);
await load(b); const back = await disk(b);
check(back.stats.mia === before.stats.mia + 1 && !back.inRaid && !back.loadout.primary, 'loaded anew while he lay there: he is missing, and the kit is gone', [back.stats.mia, before.stats.mia]);
await a.evaluate(() => window.__fog.extract()); await page(a); await shot(a, '8-a-waits');
// (after 10 s, CLOSED in js/net/coraid.js: the room does not know him any more)
await a.waitForFunction(() => /抜けた|切れた/.test(document.querySelector('.rs-mates em').innerText));
check((await fates(a))[0][2] === '通信が切れた', 'and gone for his friend, as soon as nothing has been heard of him for long enough', await fates(a));
await a.locator('.rs-base').tap(); await a.waitForFunction(() => window.__over.length === 4);

// ------------------------------------------------------------------ it cannot be built
await outfit(a, 'なぎさ'); const calm = await disk(a), fail = await a.evaluate((g) => window.__go(g, 0), { map: 'port', seed: 77, near: false, trial: false, seats: ['x', 'y'], names: NAMES, raid: 9, room: false }), kept = await disk(a);
const same = ['stash', 'loadout', 'stats', 'tasks', 'credits', 'xp', 'level', 'trust', 'hideout'].filter((k) => JSON.stringify(calm[k]) !== JSON.stringify(kept[k]));
check(fail.ok === false && !kept.inRaid && await a.evaluate(() => !window.__fog.G.raid && !window.__fog.co && window.__fog.G.screen === 'hub') && !(await locks(a)).some((n) => n.startsWith('fogline.raid')) && /レイドの準備に失敗した/.test(await text(a, '#toasts')), 'a raid that cannot be begun: he is told so, and is where he was', fail);
check(!same.length && kept.flags.outs === (calm.flags.outs | 0) + 1, 'and the save is the one from before, but for the count of the departures', same);
await a.locator('#err .err-x').tap();                                  // (what went wrong stands there until he closes it, over the foot of the page)
},

// ------------------------------------------------------------------ the whole way: room, raid, result, room, raid
async room() {
  const act = (x) => '.coop [data-act="' + x + '"]', settled = (p) => p.waitForTimeout(480), people = (p, n) => p.waitForFunction((n) => document.querySelectorAll('.co-places li:not(.none)').length === n, n);
  const inRaid = () => Promise.all(both.map((p) => p.waitForFunction(() => window.__fog.G.raid?.state === 'play' && !window.__fog.G.raid.trial && window.__fog.co?.others.every((o) => o.m.state))));
  await outfit(a, 'なぎさ'); await outfit(b, 'シオ'); await b.evaluate(() => { const { G, App } = window.__fog; G.profile.loadout.primary = null; G.profile.loadout.secondary = null; App.save(); });
  for (const p of both) { await p.evaluate(() => window.__fog.App.show('hub', 'deploy')); await settled(p); }
  await a.tap('.dp-coop'); await a.waitForSelector(act('make') + ':not(:disabled)'); await settled(a); await a.tap(act('make')); await a.waitForSelector('.co-places'); await settled(a);
  if (await a.locator('.co-kind.real[aria-pressed="true"]').count() === 0) await a.tap('.co-kind.real');
  await a.tap('.co-map[data-map="port"]');
  await b.tap('.dp-coop'); await b.waitForSelector('.co-entry'); await settled(b); await b.tap('.co-entry'); await Promise.all(both.map((p) => people(p, 2))); await settled(b);
  const before = await Promise.all(both.map(disk)), forecast = await a.evaluate(() => window.__fog.App.partySeed('port'));
  await b.waitForSelector(act('ready') + ':not(:disabled)'); await b.tap(act('ready')); await b.waitForSelector('.dlg-msg');
  check(/武器を装備していません/.test(await text(b, '.dlg-msg')) && await a.locator(act('go')).isDisabled(), 'whoever goes for real without a gun is asked before, and nobody can go meanwhile', await text(b, '.dlg-msg'));
  await shot(b, '9-b-asked'); await settled(b); await b.locator('#modal .btn', { hasText: '出撃する' }).tap();
  await a.waitForSelector(act('go') + ':not(:disabled)'); await shot(a, '9-a-ready');
  check((await Promise.all(both.map(disk))).every((p, i) => !p.inRaid && p.stats.raids === before[i].stats.raids && JSON.stringify(p.loadout) === JSON.stringify(before[i].loadout)), 'nobody has set out yet, and nothing is at stake');
  await settled(a); await a.tap(act('go')); await inRaid();
  const out = await Promise.all(both.map((p) => p.evaluate(() => { const { G } = window.__fog; return [G.raid.seed, G.profile.inRaid?.at > 0, G.raid.player.inv === G.profile.loadout, G.raid.party.map((q) => q.name || '-').join()]; })));
  check(out.every((o) => o[0] === forecast.seed && o[1] && o[2]), 'the word of the maker, and both are out: on the raid that his forecast spoke of, with their own kits', out);
  await a.evaluate(() => window.__fog.give('medkit', 1)); await helpUp(); await outTogether();
  const home = await Promise.all(both.map(disk));
  check(home.every((p, i) => !p.inRaid && p.stats.raids === before[i].stats.raids + 1 && p.stats.survived === before[i].stats.survived + 1 && p.stats.party.out === before[i].stats.party.out + 1), 'both are home, and it is booked');
  await a.waitForTimeout(3500);
  check((await Promise.all(both.map((p) => p.evaluate(() => window.__fog.G.screen === 'result' && !document.querySelector('.coop, .hub-room:not([hidden])'))))).every(Boolean), 'the room leaves them alone as long as they look at their results');
  await shot(a, '10-a-result'); for (const p of both) await p.locator('.rs-home').tap();
  await Promise.all(both.map((p) => people(p, 2))); await settled(b); await shot(a, '11-a-room'); await shot(b, '11-b-room');
  check(await a.locator(act('go')).isDisabled() && (await b.locator(act('ready')).innerText()).includes('準備よし'), 'back in the room both are there, and nobody has said yes to the next raid yet');

  // something is sold, and out again: this time without a question
  await b.tap(act('base')); await b.waitForSelector('.hub-room:not([hidden])'); await outfit(b, 'シオ'); await settled(b); await b.evaluate(() => { window.__fog.G.profile.credits += 120; window.__fog.App.save(); });
  await b.tap('.hub-room'); await b.waitForSelector(act('ready') + ':not(:disabled)'); await settled(b); await b.tap(act('ready')); await a.waitForSelector(act('go') + ':not(:disabled)'); await settled(a); await a.tap(act('go')); await inRaid();
  const again = await a.evaluate(() => window.__fog.G.raid.seed);
  check(again !== forecast.seed && again === await b.evaluate(() => window.__fog.G.raid.seed), 'and out again, on another raid', [forecast.seed, again]);
  await Promise.all(both.map((p) => p.evaluate(() => window.__fog.extract()))); await Promise.all(both.map(page)); await settled(a);
  await a.locator('.rs-base').tap(); await b.locator('.rs-home').tap(); await people(b, 2); await a.waitForSelector('.hub-room:not([hidden])');
  check(await a.locator('.coop').count() === 0, '「拠点へ」 leaves the room where it is: only the bar tells of it'); await shot(a, '12-a-base');
},

// ------------------------------------------------------------------ to the atoll (js/game/atoll.js): one card, of the one who leads, takes both there
async cross() {
  const act = (x) => '.coop [data-act="' + x + '"]', settled = (p) => p.waitForTimeout(480), people = (p, n) => p.waitForFunction((n) => document.querySelectorAll('.co-places li:not(.none)').length === n, n);
  /** So many cards in his stash, and none anywhere else; and how many he has. */
  const cards = (p, n) => p.evaluate(async (n) => {
    const { G, App } = window.__fog, { takePass } = await import('/js/game/atoll.js'), { newItem } = await import('/js/game/itemutil.js'), { autoPlace } = await import('/js/game/inventory.js');
    while (takePass(G.profile)); for (let i = 0; i < n; i++) if (!autoPlace(G.profile.stash, newItem('key_atoll'))) throw new Error('no room for the card'); App.save();
  }, n), held = (p) => p.evaluate(async (k) => (await import('/js/game/atoll.js')).passCount(JSON.parse(localStorage.getItem(k))), KEY);
  const kept = (p, q, but = []) => ['stash', 'loadout', 'stats', 'tasks', 'credits', 'xp', 'level', 'trust', 'hideout'].filter((k) => !but.includes(k) && JSON.stringify(p[k]) !== JSON.stringify(q[k]));
  const hears = (p, re) => p.waitForFunction((r) => new RegExp(r).test(document.querySelector('#toasts').innerText.replace(/\s+/g, '')), re.source, { timeout: 6000 }).then(() => true, () => false);
  const hub = (p) => p.waitForFunction(() => window.__fog.G.screen === 'hub' && !window.__fog.G.raid && !window.__fog.co), toasts = (p) => text(p, '#toasts'), overs = (p) => p.evaluate(() => window.__over.length);
  await outfit(a, 'なぎさ'); await outfit(b, 'シオ'); await cards(a, 2); await cards(b, 1);

  // from the room, with what each of them is asked
  await Promise.all(both.map(load));                                             // (they may still be in the room of the part before)
  for (const p of both) { await p.evaluate(() => { const { App } = window.__fog; App.show('title'); App.show('hub', 'deploy'); }); await settled(p); }
  await a.tap('.dp-coop'); await a.waitForSelector(act('make') + ':not(:disabled)'); await settled(a); await a.tap(act('make')); await a.waitForSelector('.co-places'); await settled(a);
  if (await a.locator('.co-kind.real[aria-pressed="true"]').count() === 0) await a.tap('.co-kind.real'); await a.tap('.co-map.gate');
  await b.tap('.dp-coop'); await b.waitForSelector('.co-entry'); await settled(b); await b.tap('.co-entry'); await Promise.all(both.map((p) => people(p, 2))); await settled(b);
  const before = await Promise.all(both.map(disk)), forecast = await a.evaluate(() => window.__fog.App.partySeed('atoll'));
  await b.waitForSelector(act('ready') + ':not(:disabled)'); await b.waitForTimeout(760); await b.tap(act('ready')); await b.waitForSelector('.dlg-msg'); const askB = await text(b, '#modal'); await shot(b, '30-b-asked');
  check(/遠凪環礁へ渡りますか？ まとめ役がカードキーを1枚使います。自分のカードキーは使いません。 4人の頭目を倒すまで脱出できません。 ?やめる 準備よし/.test(askB), 'the guest is asked whether he comes along, and hears whose card it costs', askB);
  await settled(b); await b.locator('#modal .btn', { hasText: '準備よし' }).tap(); await a.waitForSelector(act('go') + ':not(:disabled)'); await settled(a); await a.tap(act('go')); await a.waitForSelector('.dlg-msg'); const askA = await text(a, '#modal'); await shot(a, '30-a-asked');
  check(/カードキーを1枚使います。仲間の分もこれで足ります。 渡ったあとに中断しても戻りません。/.test(askA) && (await held(a)) === 2, 'the leader is asked at the last moment, and has both cards until he says yes', askA);
  await settled(a); await a.locator('#modal .btn', { hasText: '1枚使って出撃' }).tap();
  await Promise.all(both.map((p) => p.waitForFunction(() => window.__fog.G.raid?.state === 'play' && window.__fog.G.raid.map.id === 'atoll' && window.__fog.co?.paid)));
  const world = () => Promise.all(both.map((p) => p.evaluate(() => { const { raid: r } = window.__fog.G; return JSON.stringify([r.seed, r.enemies.map((e) => [e.home?.x | 0, e.maxHp]), r.stations.map((s) => [s.id, s.chief.maxHp]), r.containers.length, r.start.map((v) => v | 0)]); }))), [wa, wb] = await world(), one = JSON.parse(wa);
  check(wa === wb && one[0] === forecast.seed && one[1].length === 44 + 4 * COOP.watch[2] + 16 * COOP.posts[2] && one[2].every(([id, hp]) => hp === Math.round(WATCH[id].hp * COOP.chief[2])), 'both are on the atoll of the forecast: the same landing, more enemies for two, and chiefs who stand more', [one[0], one[1].length, one[2]]);
  const at = await Promise.all(both.map(disk));
  check(at[0].inRaid.spent?.id === 'key_atoll' && !at[0].inRaid.card && !at[1].inRaid.spent && !at[1].inRaid.card && await held(a) === 1 && await held(b) === 1, 'the crossing stands: one card of the leader is used up, and the guest has his', [await held(a), await held(b)]);
  await a.waitForTimeout(600); await shot(a, '31-a-landing'); await shot(b, '31-b-landing');

  // a chief gives warning, and both see the same place on the floor
  await Promise.all(both.map((p) => p.evaluate(() => { window.__fog.god(true); window.__strikes = 0; })));
  for (const p of both) await p.evaluate(async () => { (await import('/js/core/events.js')).on('atoll_strike', () => { window.__strikes++; }); });
  await Promise.all(both.map((p, i) => p.evaluate((i) => { const { raid: r } = window.__fog.G, c = r.stations[2].chief, q = r.map.moveCircle(c.x, c.y, r.player.r, (i ? 1 : -1) * 90, 120); r.player.x = q.x; r.player.y = q.y; }, i)));
  const mark = (p) => p.waitForFunction(() => { const q = window.__fog.G.raid.stations[2].pulse; return q && q.left > 0.6 && JSON.stringify([Math.round(q.x), Math.round(q.y), q.rage, q.marks.length]); }).then((h) => h.jsonValue()), marks = await Promise.all(both.map(mark));
  check(marks[0] === marks[1], 'the same warning lies on the floor on both pages', marks); await shot(a, '32-a-mark'); await shot(b, '32-b-mark');
  await Promise.all(both.map((p) => p.waitForFunction(() => window.__strikes > 0))); check(true, 'and it strikes on both');

  // each of them kills two of the chiefs, the guest with rounds of his own (what he hits the other page books, and it says who is dead): the submarine opens for both
  await a.evaluate(() => { const { raid: r } = window.__fog.G; for (const s of r.stations.slice(2)) s.chief.hp = 8; for (const s of r.stations.slice(0, 2)) r.kill(s.chief, r.player); }); await b.waitForTimeout(500);
  for (const n of [2, 3]) await b.evaluate((n) => new Promise((done, fail) => {
    const { raid: r } = window.__fog.G, me = r.player, c = r.stations[n].chief, end = performance.now() + 60000, beat = setInterval(() => {
      if (performance.now() > end) { clearInterval(beat); fail(new Error('he does not get this chief down: ' + JSON.stringify([n, c.hp, c.maxHp, me.activeWeapon().ld]))); return; }
      if (c.dead || r.state !== 'play') { clearInterval(beat); done(); return; }
      const q = r.map.moveCircle(c.x, c.y, me.r, 60, 0); me.x = q.x; me.y = q.y; me.aim = me.face = Math.atan2(c.y - me.y, c.x - me.x); me.fireCd = 0; me.activeWeapon().ld.n = 9; me.tryFire(r);      // (the other page may need a while to say it: his magazine must not run out before)
    }, 150);
  }), n);
  await Promise.all(both.map((p) => p.waitForFunction(() => window.__fog.G.raid.stations.every((s) => s.chief.dead) && window.__fog.G.raid.extracts.some((e) => e.kind === 'seals' && window.__fog.G.raid.usable(e)))));
  check((await Promise.all(both.map((p) => p.evaluate(() => { const { kills } = window.__fog.G.raid.stats; return kills.boss; })))).join() === '2,2', 'all four are dead on both pages, two by each');
  await Promise.all(both.map((p) => p.evaluate(() => { const { raid: r } = window.__fog.G, e = r.extracts.find((x) => x.kind === 'seals'); r.player.x = e.x + e.w / 2; r.player.y = e.y + e.h / 2; })));
  await a.waitForTimeout(2500); await shot(a, '33-a-out'); await Promise.all(both.map(page)); await Promise.all(both.map((p) => p.waitForFunction(() => document.querySelector('.rs-mates .out')))); await a.waitForTimeout(1500);
  const home = await Promise.all(both.map(disk)), said = await Promise.all(both.map((p) => text(p, '#scr-result')));
  check(home.every((p, i) => !p.inRaid && p.stats.survived === before[i].stats.survived + 1 && p.stats.party.out === before[i].stats.party.out + 1) && said.every((t) => /環礁の頭目 4\/4/.test(t)), 'both are home with the submarine, and on both pages stands that all four chiefs are dead', said.map((t) => t.slice(0, 160)));
  check(await held(a) === 1 && await held(b) === 1, 'one card has been used, and no more'); await shot(a, '34-a-result'); await shot(b, '34-b-result');
  for (const p of both) await p.locator('.rs-home').tap(); await Promise.all(both.map((p) => people(p, 2))); await shot(a, '35-a-room');
  check(await a.locator('.co-map.gate').getAttribute('aria-pressed') === 'true' && /カードキー 1枚/.test(await text(a, '.co-map.gate')), 'back in the room, with one card less');

  // the leader's page cannot begin: the guest waits off the shore, and nothing has happened to him
  await Promise.all(both.map(load)); await outfit(a, 'なぎさ'); await outfit(b, 'シオ'); await cards(a, 1); await cards(b, 1); await a.waitForFunction(() => window.__room.peers().length === 2); await b.waitForFunction(() => window.__room.peers().length === 2);
  const seats = [await a.evaluate(() => window.__room.peers()[0].peer), await b.evaluate(() => window.__room.peers()[0].peer)], go = async (n) => ({ map: 'atoll', ...await a.evaluate(() => window.__fog.App.partySeed('atoll')), trial: false, seats, names: NAMES, raid: n, payer: 0 });
  const start = (p, g, me) => p.evaluate(([g, i]) => window.__go(g, i), [g, me]), all = () => Promise.all(both.map(disk));
  let was = await all(), g = await go(11); const fail = await start(a, { ...g, room: false }, 0), on = await start(b, g, 1);
  await b.waitForTimeout(1500); const mid = await disk(b);
  check(fail.ok === false && on.ok === true && await b.evaluate(() => window.__fog.G.raid?.map.id === 'atoll' && !window.__fog.co.paid) && mid.inRaid && !mid.inRaid.spent && !mid.inRaid.card, 'the leader cannot begin; the guest is on his way, and it does not stand yet'); await shot(b, '36-b-waits');
  let now = await all(); check(!kept(was[0], now[0]).length && !now[0].inRaid && await held(a) === 1, 'it has cost the leader nothing', kept(was[0], now[0]));
  const t0 = Date.now(); await load(a); await hub(b); const secs = (Date.now() - t0) / 1000; now = await all();       // (as long as his page is there and only says nothing it may take 45 s: GONE in js/net/coraid.js)
  check(secs > 7 && secs < 25 && !kept(was[1], now[1]).length && !now[1].inRaid && await held(b) === 1 && await hears(b, /渡れなかった。装備もカードキーも元のまま/), 'after a while he is back in the hub, with all that he had, and is told so', [secs, kept(was[1], now[1]), await toasts(b)]);
  await shot(b, '36-b-back'); await b.waitForFunction(() => window.__over.length === 1); check(await b.evaluate(() => !window.__fog.G.raid && window.__over[0].screen === 'hub'), 'and his page is free for the next one', await b.evaluate(() => window.__over));
  await a.waitForFunction(() => window.__room.peers().length === 2); seats[0] = await a.evaluate(() => window.__room.peers()[0].peer);

  // he does not wait so long: he is told what for, the menu says that nothing is at stake yet, and so it is. And the leader, who is there only now, does not pay for an empty shore
  was = await all(); g = await go(15); await start(b, g, 1);
  await b.waitForFunction(() => /まとめ役を待っている。来なければ、装備もカードキーも元のまま戻る/.test(document.querySelector('.hud-toasts').innerText.replace(/\s/g, ''))); await shot(b, '36-b-told');
  await b.keyboard.press('Escape'); await b.waitForSelector('#modal.on .dlg-title'); await settled(b); await b.locator('#modal .btn', { hasText: 'レイドを抜ける' }).click(); await b.waitForFunction(() => /引き返しますか/.test(document.querySelector('#modal').innerText)); await settled(b);
  const early = await text(b, '#modal'); await shot(b, '36-b-early'); await b.locator('#modal .btn', { hasText: '引き返す' }).click(); await hub(b); await start(a, g, 0); now = await all();
  check(/まだ渡りきっていません。装備もカードキーも元のまま戻ります。/.test(early) && !/失われ/.test(early) && !kept(was[1], now[1]).length && !now[1].inRaid && await held(b) === 1 && await hears(b, /引き返した。装備もカードキーも元のまま/), 'whoever turns back before it stands has all that he had', [early, kept(was[1], now[1]), await toasts(b)]);
  await hub(a); now = await all(); check(!kept(was[0], now[0], ['stash']).length && await held(a) === 1 && !now[0].inRaid && await hears(a, /渡れなかった。装備もカードキーも元のまま/), 'and the leader, who comes when he has gone, has his card', [kept(was[0], now[0], ['stash']), await toasts(a)]);
  await b.waitForFunction(() => window.__over.length === 2);

  // nobody comes along: the leader is not left alone on a shore that he has to fight free with others
  was = await all(); g = await go(12); await start(a, g, 0); await a.waitForTimeout(1500);
  check((await disk(a)).inRaid.card?.id === 'key_atoll' && await held(a) === 0, 'the leader is on his way: his card is laid aside'); await load(b); await hub(a); now = await all();
  check(!kept(was[0], now[0], ['stash']).length && await held(a) === 1 && !now[0].inRaid && await hears(a, /渡れなかった。装備もカードキーも元のまま/), 'nobody has come: he is back, and so is his card', [kept(was[0], now[0], ['stash']), await toasts(a)]);

  await b.waitForFunction(() => window.__room.peers().length === 2); seats[1] = await b.evaluate(() => window.__room.peers()[0].peer);

  // he is shot while he waits for the others: then he has never got there
  was = await all(); g = await go(16); await start(a, g, 0); await a.waitForFunction(() => window.__fog.G.raid?.t > 1);
  await a.evaluate(() => { const { raid: r } = window.__fog.G; r.kill(r.player, null); }); await a.waitForSelector('.hd-out.on'); await a.locator('.hd-out').tap(); await a.waitForFunction(() => /あきらめますか/.test(document.querySelector('#modal.on')?.innerText || '')); await settled(a);
  const lying = await text(a, '#modal'); check(/まだ渡りきっていません。装備もカードキーも元のまま戻ります。/.test(lying) && !/失われ/.test(lying), 'whoever lies there before it stands is not told that he would lose something by giving up', lying); await a.locator('#modal .btn', { hasText: '待つ' }).click();
  await a.evaluate(async () => { const { raid: r } = window.__fog.G; while (r.state === 'play') { r.kill(r.player, null); await new Promise((f) => setTimeout(f, 300)); } }); await hub(a); now = await all();      // (first he goes down: the other might still come)
  check(!kept(was[0], now[0], ['stash']).length && await held(a) === 1 && !now[0].inRaid && await hears(a, /渡れなかった。装備もカードキーも元のまま/), 'whoever dies before it stands has his kit and his card, and nothing is booked', [kept(was[0], now[0], ['stash']), await toasts(a)]);

  // his page is loaded anew: before it stands that costs nothing, afterwards the card is gone
  was = await all(); g = await go(13); await start(a, g, 0); await a.waitForTimeout(700); await load(a); now = await all();
  check(await held(a) === 1 && !now[0].inRaid && !kept(was[0], now[0], ['stash', 'stats']).length && await hears(a, /カードキーも戻った/), 'loaded anew on the way: kit and card are back', await toasts(a));
  await a.waitForFunction(() => window.__room.peers().length === 2); await b.waitForFunction(() => window.__room.peers().length === 2); seats[0] = await a.evaluate(() => window.__room.peers()[0].peer);
  await a.evaluate(() => { let n = 0; const step = () => { const { co, G } = window.__fog; if (G.raid && co) { if (co.paid) { window.__seen = n; return; } n++; } requestAnimationFrame(step); }; step(); });
  g = await go(14); await start(b, g, 1); await b.waitForFunction(() => /まとめ役を待っている/.test(document.querySelector('.hud-toasts').innerText.replace(/\s/g, ''))); await start(a, g, 0);
  check(await b.waitForFunction(() => /渡りきった。ここからは、倒れると装備を失う/.test(document.querySelector('.hud-toasts').innerText.replace(/\s/g, ''))).then(() => true, () => false), 'he had been told that nothing is at stake: when it stands after all, he is told that too'); await shot(b, '37-b-stands'); await Promise.all(both.map((p) => p.waitForFunction(() => window.__fog.co?.paid))); await a.waitForFunction((k) => !!JSON.parse(localStorage.getItem(k)).inRaid?.spent, KEY);
  const seen = await a.evaluate(() => window.__seen); check(seen >= 18, 'the leader has seen some pictures of it before his card is used up', seen);
  await load(a); check(await held(a) === 0 && !(await disk(a)).inRaid && await hears(a, /使ったカードキーは戻らない/), 'loaded anew after it: the card is used up, and he is told', await toasts(a));
  await b.waitForTimeout(12000); check(await b.evaluate(() => window.__fog.G.raid?.state === 'play' && window.__fog.co.alone !== undefined), 'the guest is across, and goes on without him'); await b.evaluate(() => { window.__fog.god(true); window.__fog.die(); }); await page(b); await b.locator('.rs-base').tap(); await b.waitForFunction((n) => window.__over.length === n, await overs(b) + 0); await shot(b, '37-b');
},

// ------------------------------------------------------------------ and as many as there can be: a phone upright and lying, a tablet, a PC
async four() {
  await Promise.all(both.map(load));
  const all = [a, b, await person('C', 1280, 800), await person('D', 820, 1180)], [, , c, d] = all, names = ['なぎさ', 'シオ', 'タテジマ', 'ユウナギノミナト'], act = (x) => '.coop [data-act="' + x + '"]', settled = (p) => p.waitForTimeout(480);
  const every = (f, x) => Promise.all(all.map((p, i) => p.evaluate(f, Array.isArray(x) ? x[i] : x))), wait = (f, x) => Promise.all(all.map((p) => p.waitForFunction(f, x))), pictures = async (n) => { for (const [i, p] of all.entries()) await shot(p, n + '-' + 'abcd'[i]); };
  for (const p of all) p.setDefaultTimeout(60000);                                // (four browsers at work on one machine)
  for (const [i, p] of all.entries()) { await outfit(p, names[i]); await p.evaluate(() => window.__fog.App.show('hub', 'deploy')); await settled(p); await p.tap('.dp-coop'); if (p === a) { await a.waitForSelector(act('make') + ':not(:disabled)'); await settled(a); await a.tap(act('make')); await a.waitForSelector('.co-places'); await settled(a); await a.tap('.co-kind.real'); await a.tap('.co-map[data-map="port"]'); } else { await p.waitForSelector('.co-entry'); await settled(p); await p.tap('.co-entry'); } }
  const people = (n) => wait((n) => document.querySelectorAll('.co-places li:not(.none)').length === n, n); await people(4); await pictures('20');
  for (const p of all.slice(1)) { await p.waitForSelector(act('ready') + ':not(:disabled)'); await p.tap(act('ready')); }
  await a.waitForSelector(act('go') + ':not(:disabled)'); await settled(a); await a.tap(act('go')); await wait(() => window.__fog.G.raid?.state === 'play' && !window.__fog.G.raid.trial && window.__fog.co?.others.length === 3 && window.__fog.co.others.every((o) => o.m.state));
  const world = () => every(() => { const { raid } = window.__fog.G; return [raid.seed, raid.enemies.length, raid.enemies.map((e, i) => (e.dead ? i : -1)).filter((i) => i >= 0).join()]; });
  let now = await world(); check(new Set(now.map((x) => x.join())).size === 1, 'four in one room, and all four are out in the same raid', now); await pictures('21');

  // they go where somebody stands, and shoot at whoever is near
  await every((i) => {
    const { raid } = window.__fog.G, me = raid.player, near = (x, y) => raid.enemies.filter((e) => !e.dead && raid.actors.includes(e)).map((e) => ({ e, d: Math.hypot(e.x - x, e.y - y) })).sort((p, q) => p.d - q.d);
    window.__fog.god(true); const { e } = near(...raid.start)[0], q = raid.map.moveCircle(e.x, e.y, me.r, 60 * Math.cos(i * 1.6), 60 * Math.sin(i * 1.6)); me.x = q.x; me.y = q.y;
    window.__fight = setInterval(() => { const n = raid.state === 'play' && near(me.x, me.y).find((o) => o.d < 420 && raid.los(me.x, me.y, o.e.x, o.e.y)); if (n) { me.aim = me.face = Math.atan2(n.e.y - me.y, n.e.x - me.x); me.fireCd = 0; me.tryFire(raid); } }, 250);
  }, [0, 1, 2, 3]);
  await a.waitForFunction(() => window.__fog.G.raid.enemies.some((e) => e.dead)); await a.waitForTimeout(9000); await pictures('22'); await every(() => clearInterval(window.__fight)); await a.waitForTimeout(3000);
  now = await world(); const sums = await every(() => { const s = window.__fog.G.raid.stats, n = (o) => Object.values(o).reduce((x, y) => x + y, 0); return [n(s.kills), n(s.assists), n(s.near)]; }), dead = now[0][2].split(',').length;
  check(new Set(now.map((x) => x[2])).size === 1 && sums.reduce((n, s) => n + s[0], 0) === dead && sums.every((s) => s[0] + s[1] + s[2] === dead), 'the same enemies are dead for all four; each is the kill of one, and the others have helped or stood by', [now[0][2], sums]);

  // the third falls, the fourth helps him up; two get out, then the third; the fourth dies
  const put = (p, dx) => p.evaluate((dx) => { const { raid } = window.__fog.G, q = raid.map.moveCircle(raid.start[0], raid.start[1], raid.player.r, dx, 0); raid.player.x = q.x; raid.player.y = q.y; }, dx), out = async (p) => { await p.evaluate(() => { const { raid } = window.__fog.G, e = raid.extracts.find((x) => x.open); raid.player.x = e.x + e.w / 2; raid.player.y = e.y + e.h / 2; }); };
  await put(c, 0); await put(d, 34); await c.waitForTimeout(900); await hit(c); for (const p of [a, b, d]) await p.waitForFunction(() => window.__fog.G.raid.party[2].down); await a.waitForTimeout(500); await pictures('23');
  await d.waitForFunction(() => window.__fog.G.raid.interactTarget?.type === 'help'); await d.keyboard.press('KeyE', { delay: 120 }); await c.waitForFunction(() => !window.__fog.G.raid.player.down); await c.evaluate(() => window.__fog.god(true));
  await out(a); await out(b); await page(a); await page(b); await out(c); await page(c); await d.evaluate(() => window.__fog.die()); await page(d); await wait(() => document.querySelectorAll('.rs-mates .out, .rs-mates .dead').length === 3); await pictures('24');
  const seen = await Promise.all(all.map(fates)), ends = ['脱出', '脱出', '脱出', '力尽きた'], saves = await Promise.all(all.map(disk));
  check(seen.every((l, i) => l.map((x) => x[0] + x[1]).join() === names.map((n, k) => k + 1 + n).filter((x, k) => k !== i).join() && l.every((x) => x[2].endsWith(ends[x[0] - 1]))), 'on every page stands what became of the three others', seen);
  check(saves.every((p) => !p.inRaid && p.stats.party.raids > 0) && saves[3].stats.party.helped === 1 && saves[2].stats.party.out === 1, 'and in every save what is his', saves.map((p) => p.stats.party));
  for (const p of all) await p.locator('.rs-home').tap(); await people(4); check(await a.locator(act('go')).isDisabled(), 'all four are back in the room'); await pictures('25');
},
};
for (const k of Object.keys(parts)) if (PART.includes(k)) await parts[k]();
const expected = errors.filter((e) => /no line \(test\)/.test(e)); check(errors.length === expected.length, 'no error in either page', errors.filter((e) => !expected.includes(e)).slice(0, 3).join(' | ') || undefined);

console.log(fails ? fails + ' FAILED' : 'ALL PASS');
await browser.close(); server.kill(); process.exit(fails ? 1 : 0);
