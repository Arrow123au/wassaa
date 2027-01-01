// node --test tests/copy.test.mjs — 引き継ぎコード (js/core/copy.js): an honest code comes back exactly, and a code that somebody has made up does no harm
import test from 'node:test';
import assert from 'node:assert';
import zlib from 'node:zlib';
import { readFileSync } from 'node:fs';
import { VERSION } from '../js/config.js';
import { ITEMS } from '../js/data/items.js';
import { MODULES } from '../js/data/hideout.js';
import { TRADER_IDS } from '../js/data/traders.js';
import { PART_SLOTS } from '../js/data/gunsys.js';
import { makeRng } from '../js/core/util.js';
import { cleanKeyMap } from '../js/core/keys.js';
import { cleanMap } from '../js/core/pad.js';
import { clean, crc32, gunzip, newer, readCopy, worthCopy, writeCopy } from '../js/core/copy.js';
import { allItems, autoPlace, makeGrid } from '../js/game/inventory.js';
import { def, durOf, itemSize, itemValue, itemWeight, magOf, newItem, WEAR_MAX } from '../js/game/itemutil.js';
import { gunDef, partFits } from '../js/game/gun.js';
import { applyRaidResult, beginRaid, deployNotes, deployWarning, emptyLoadout, fixBagKind, freeKitState, hotCat, hotDemand, migrate, netWorth, newProfile, saveLine, sellPrice, shopOffers, slotAccepts, SLOTS } from '../js/game/profile.js';
import { barterOf } from '../js/game/shop.js';
import { bodyReport, clinicOffer, collectReturns, insuranceCost, returnsReady } from '../js/game/care.js';
import { dexCount, hasMarked, isMarked, setMarked, setStates } from '../js/game/dex.js';
import { activeRelay, bookRelay, receipts } from '../js/game/relay.js';
import { PARCELS } from '../js/data/relay.js';
import { activeDive } from '../js/game/dive.js';
import { commsIntel, nextRaid } from '../js/game/intel.js';
import { collectAll, readyUpgrades } from '../js/game/hideout.js';
import { skillSet } from '../js/game/skills.js';
import { Raid } from '../js/raid/raid.js';
import { outfit, play, train } from '../tools/autoplay.mjs';

const again = (x) => JSON.parse(JSON.stringify(x));
const sorted = (x) => (Array.isArray(x) ? x.map(sorted) : x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, sorted(x[k])])) : x);
/** What a code carries: all but the marks of a line of saves. */
const carried = ({ sync, rev, wid, inRaid, cut, ...p }) => sorted(again(p));
/** As the game itself opens the save the next time. */
const opened = (p) => carried(migrate(again(p)));
/** Where two of them differ, a few places of it. */
function apart(a, b, at = 'p', out = []) {
  if (a === b || out.length > 9) return out;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) out.push(at + ': ' + JSON.stringify(a)?.slice(0, 80) + ' → ' + JSON.stringify(b)?.slice(0, 80));
  else for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) apart(a[k], b[k], at + '.' + k, out);
  return out;
}
const equal = (got, want, what) => assert.deepEqual(apart(want, got), [], what);
const played = (p = newProfile()) => { p.stats.raids = 1; p.xp = 120; p.fresh = false; return p; };
const seal = (o, z = zlib.gzipSync) => 'FOGLINE1.' + z(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url') + '.';
const code = (p, v = VERSION) => seal({ v, at: Date.now(), p });
const FIXTURE = JSON.parse(readFileSync(new URL('fixtures/career40.json', import.meta.url), 'utf8'));       // 40 raids with the real economy (tools/career.mjs)
const OLD = [...readFileSync(new URL('migrate.test.mjs', import.meta.url), 'utf8').matchAll(/^ {2}(v\w+): '(.*)',$/gm)].map(([, name, s]) => [name, JSON.parse(s.replaceAll("\\'", "'"))]);

async function comesBack(p, name) {
  const text = await writeCopy(p), r = readCopy(text);
  assert.ok(text.startsWith('FOGLINE1.') && text.endsWith('.'), name + ': ' + text.slice(0, 20));
  assert.equal(r.ok, true, name + ': ' + r.why);
  equal(carried(r.p), opened(p), name);
  assert.ok(!r.p.sync && !r.p.rev && !r.p.wid && !r.p.cut && r.p.inRaid === null, name + ': no marks of another line of saves');
  return text;
}

test('every field of a profile has its place in the tables', () => {
  for (const [name, p] of [['new', played()], ['career', FIXTURE]]) {
    const back = clean(again(p));
    equal(carried(back), carried(p), name);
  }
});

test('progress comes back exactly: new, one raid, forty raids, every kit, all skills', async () => {
  await comesBack(played(), 'new');
  assert.equal(JSON.stringify(carried(readCopy(await writeCopy(FIXTURE)).p)), JSON.stringify(opened(FIXTURE)), 'a career as it was saved');
  for (const id of ['port', 'refinery', 'shipyard', 'cape']) await comesBack(train(outfit(id, makeRng(7)), '30'), id);
  const p = train(outfit('port', makeRng(3)), 'heal:12,load:30');
  applyRaidResult(p, play(p, 'port', 11, { career: true }).result);
  await comesBack(p, 'after a raid');
  Object.assign(p.flags, { insTold: true, news: '1.4', callsign: '霧の<客>', tips: { tap: 1, inv: 1 }, freeKitAt: 3, dive: { id: null, pages: {} } });
  Object.assign(p.settings, { padMap: cleanMap({ fire: 'r1', throw: 'r2' }), keyMap: cleanKeyMap({ heal: 'KeyZ' }), uiScale: 1.15, tune: 'capehorn', padDead: 0.30000000000000004, quality: 'low' });
  p.shop.sold = { 'yoichi/a9_fmj': 2 }; p.sets = { letters: ['g_dc_unsent'] };
  await comesBack(p, 'after the player has set this and that');
  // his marks, singly and on whole pages, a parcel that is booked and the receipts of others
  const ids = Object.keys(ITEMS);
  for (const id of [ids[3], 'cs_carton_001', 'cs_hold_004']) setMarked(p, id, true);
  p.flags.relay.done = PARCELS.filter((x, i) => i % 3 === 1).map((x) => x.id);
  assert.ok(bookRelay(p, PARCELS[0].id));
  const back = readCopy(await comesBack(p, 'marks and parcels')).p;
  assert.deepEqual([ids.filter((id) => isMarked(back, id)).length, activeRelay(back)?.id, receipts(back).size], [3, PARCELS[0].id, 22]);
  for (const id of ids) setMarked(p, id, true);
  p.flags.relay = { id: null, done: PARCELS.map((x) => x.id) };
  const most = readCopy(await comesBack(p, 'everything marked, every parcel home')).p;
  assert.ok(ids.every((id) => ITEMS[id].issue || isMarked(most, id)) && receipts(most).size === PARCELS.length);
});

test('saves of older versions go through a code as through the game itself', async () => {
  assert.equal(OLD.length, 3);
  for (const [name, p] of OLD) {
    if (p.inRaid) p.inRaid = null;                              // a page that died: the hub settles that before anybody can make a code
    const r = readCopy(code(p, 'ALPHA 0.6')), want = opened(p), got = carried(r.p);
    assert.ok(r.ok, name);
    assert.ok(p.flags.shop === undefined && got.flags.shop >= 0);
    want.flags.shop = got.flags.shop;                           // what the traders have is drawn anew for a save without that number
    want.board.slots = got.board.slots;                         // … and the notices on the board with it
    equal(got, want, name);
  }
});

test('every item in every state: rounds, parts, uses, wear, turned, issued, packed bags', async () => {
  const R = makeRng(41), ids = R.shuffle(Object.keys(ITEMS)), guns = Object.values(ITEMS).filter((d) => d.type === 'ammo'), parts = Object.values(ITEMS).filter((d) => d.type === 'part');
  const some = (id) => {
    const d = ITEMS[id], it = newItem(id);
    if (d.stack) it.n = R.int(1, d.stack);
    if (d.uses > 1) it.q = R.int(1, d.uses);
    if (durOf(d) && R.chance(0.7)) { it.m = d.dur * R.range(0.4, 1); it.d = it.m * R(); }
    if (d.type === 'weapon') {
      if (R.chance(0.6)) { it.m = R.range(50, WEAR_MAX); it.d = it.m * R(); }
      for (const s in PART_SLOTS) if (R.chance(0.4)) { const fit = parts.filter((q) => q.slot === s && partFits(it, q.id)); if (fit.length) (it.p ??= {})[s] = R.pick(fit).id; }
      if (R.chance(0.8)) { it.ld = { a: R.pick(guns.filter((a) => a.caliber === d.caliber)).id, n: R.int(0, magOf(it)) }; if (R.chance(0.3)) it.ld.i = R.int(0, it.ld.n); }
    }
    if (R.chance(0.3)) it.r = 1;
    if (R.chance(0.1)) it.issued = true;
    if (it.g) for (let i = 0; i < 6; i++) { const x = newItem(R.pick(ids)); if (!x.g) autoPlace(it.g, x); }
    return it;
  };
  let n = 0, longest = 0;
  while (ids.length) {
    const p = played();
    p.hideout.store = 3; p.stash = makeGrid(10, 80, 'stash');
    for (let miss = 0; ids.length && miss < 5;) { const it = some(ids.at(-1)); if (autoPlace(p.stash, it)) { ids.pop(); n++; } else { miss++; ids.unshift(ids.pop()); } }
    longest = Math.max(longest, (await comesBack(p, 'stash with ' + n)).length);
  }
  assert.ok(n >= Object.keys(ITEMS).length, n + ' items');
  assert.ok(longest < 40e3, longest + ' letters for a full stash');
});

test('the fullest stash there can be: the packs that hold most for their size, each full of small things', async () => {
  const p = played(), room = (d) => (d.type === 'backpack' ? d.grid[0] * d.grid[1] / (d.w * d.h) : 0), pack = Object.values(ITEMS).reduce((a, b) => (room(b) > room(a) ? b : a));
  const full = () => { const it = newItem(pack.id); while (autoPlace(it.g, newItem('bandage'))); return it; };
  p.hideout.store = 3; p.stash = makeGrid(10, 100, 'stash'); p.loadout.backpack = full();
  while (autoPlace(p.stash, full()));
  while (autoPlace(p.stash, newItem('bandage')));
  await comesBack(p, allItems([p.stash]).length + ' things');
});

test('a code is found in whatever is pasted, and what is wrong with it is told', async () => {
  const p = played(), text = await writeCopy(p), want = opened(p);
  const ok = (s, what) => { const r = readCopy(s); assert.ok(r.ok, what + ': ' + r.why); equal(carried(r.p), want, what); };
  const folded = (n, sep) => text.match(new RegExp('.{1,' + n + '}', 'g')).join(sep);
  ok(text, 'as it is');
  ok('  ' + text + '\n\n', 'spaces around it');
  ok('引き継ぎコードはこれ：「' + text + '」です。なくさないように。', 'words around it');
  ok('Sent from my phone. ' + text + ' thanks.', 'Latin words around it');
  ok(folded(76, '\r\n'), 'line breaks'); ok(folded(70, '\n> '), 'a quoted mail'); ok(folded(75, '=\r\n'), 'quoted-printable'); ok(folded(40, '\u200b'), 'width zero'); ok(folded(1, ' '), 'a space after every letter');
  ok('```' + text + '```', 'a block of code'); ok('“' + text + '”', 'quotation marks'); ok(text.replaceAll('-', '\\-'), 'escaped');
  ok(text.replace(/[!-~]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0xfee0)), 'wide letters');
  ok(text.replaceAll('-', '\u2011').replaceAll('/', '_'), 'other hyphens, the other alphabet');
  ok(text.slice(0, -1) + '。', 'a Japanese full stop');
  ok(await writeCopy(FIXTURE) + '\n次の日\n' + text, 'two of them: the last one');
  ok(text + '\nFOGLINE1. で始まる文字', 'and the word for it afterwards');
  const other = await writeCopy(FIXTURE);
  ok(other.slice(0, 900) + '\n' + text, 'one that is cut, and a whole one right below it'); ok(other.slice(0, -1) + '\n' + text, 'one without its dot, and a whole one'); ok('FOGLINE1.\n' + text, 'the word for it right before');

  const why = (s) => readCopy(s).why;
  for (const s of ['', '   ', 'こんにちは', 'FOGLINE', 'fogline.example', 'https://example.org/FOGLINE/index.html', null, undefined, 7, {}]) assert.equal(why(s), 'none', String(s));
  for (const s of ['FOGLINE1.', text.slice(0, 30), text.slice(0, -1), text.slice(0, 900), text.slice(0, 500) + '\nつづきは次のメッセージ']) assert.equal(why(s), 'cut', s.slice(-20));
  for (const s of ['FOGLINE1..', 'FOGLINE1.abc.', 'FOGLINE0.abc.', text.replace(/.{5}\.$/, '.'), text.slice(0, 200) + text.slice(210), text.slice(0, 300) + (text[300] === 'A' ? 'B' : 'A') + text.slice(301), text.toLowerCase().replace('fogline', 'FOGLINE')]) {
    assert.equal(why(s), 'bad', s.slice(0, 40));
  }
  for (const s of ['FOGLINE2.' + text.slice(9), 'FOGLINE12.x', code(p, '2.1'), code(p, VERSION + '.9'), code(p, '99')]) assert.equal(why(s), 'newer', s.slice(0, 20));
  ok(code(p, 'BETA 0.9'), 'of an older version');
  assert.ok(newer('BETA 1.4.1', 'BETA 1.4') && newer('BETA 1.10', 'BETA 1.9') && newer('1.0', 'BETA 1.9') && !newer('BETA 1.4', 'BETA 1.4') && !newer('ALPHA 9', 'BETA 1') && !newer('BETA 1.4', 'BETA 1.4.1'));
});

test('there is a code only for progress, and never in a raid', async () => {
  assert.equal(await writeCopy(newProfile()), '');
  assert.equal(await writeCopy(null), '');
  assert.equal(await writeCopy(Object.assign(newProfile(), { resetAt: Date.now() })), '', 'a reset save');
  const p = played();
  beginRaid(p);
  assert.equal(await writeCopy(p), '');
  assert.equal(readCopy(code(newProfile())).why, 'bad', 'and nobody can hand over an empty one');
});

test('without CompressionStream the code is plain and carries a check sum', async () => {
  const CS = globalThis.CompressionStream, p = FIXTURE;
  let text;
  try { delete globalThis.CompressionStream; text = await writeCopy(p); } finally { globalThis.CompressionStream = CS; }
  assert.match(text, /^FOGLINE0\.[0-9a-f]{8}[\w/-]+\.$/);
  equal(carried(readCopy(text).p), opened(p));
  assert.equal(readCopy(text.slice(0, 700) + (text[700] === 'A' ? 'B' : 'A') + text.slice(701)).why, 'bad');
  assert.equal(readCopy(text.slice(0, 700)).why, 'cut');
});

test('gunzip: what zlib has packed, at every level and in every way', () => {
  const R = makeRng(5);
  for (let i = 0; i < 400; i++) {
    const raw = Buffer.alloc(R.int(0, i % 9 ? 3000 : 70000)), letters = R.int(1, 255), repeats = R.chance(0.5);
    for (let j = 0; j < raw.length; j++) raw[j] = repeats && j && R.chance(0.8) ? raw[j - R.int(1, Math.min(j, 32768))] : R.int(0, letters);
    const zip = zlib.gzipSync(raw, { level: R.int(0, 9), strategy: R.int(0, 4) });
    assert.equal(Buffer.compare(Buffer.from(gunzip(zip, 1e6)), raw), 0, 'n ' + i);
    if (raw.length) { const at = R.int(10, zip.length - 1), was = zip[at]; zip[at] ^= 1 << R.int(0, 7); let same = false; try { same = !Buffer.compare(Buffer.from(gunzip(zip, 1e6)), raw); } catch (e) { same = true; } zip[at] = was; assert.ok(same, 'a bit flipped: never something else'); }
  }
  assert.equal(crc32(Buffer.from('123456789')), 0xcbf43926);
});

// ------------------------------------------------------------------ a stranger's code
/** Everything the hub asks of a profile, and the way into a raid. Any of it may throw with a broken one. */
function usable(p, what, raids = true) {
  const strings = [], walk = (x, at) => {
    if (typeof x === 'string') strings.push([at, x]);
    else if (typeof x === 'number') assert.ok(Number.isFinite(x) && Math.abs(x) < 1e16, what + ': ' + at + ' = ' + x);
    else if (x && typeof x === 'object') for (const k of Object.keys(x)) { assert.ok(/^[\w/.-]{1,40}$/.test(k), what + ': a field "' + k.slice(0, 40) + '" at ' + at); walk(x[k], at + '.' + k); }
  };
  walk(p, 'p');
  for (const [at, s] of strings) assert.ok(at === 'p.flags.callsign' ? [...s].length <= 8 : at === 'p.dex' || at === 'p.flags.marks' ? /^[\w!~-]{0,40000}$/.test(s) : /^[\w.-]{0,40}$/.test(s), what + ': ' + at + ' = ' + s.slice(0, 60));
  assert.equal(Object.getPrototypeOf(p), Object.prototype); assert.equal({}.evil, undefined);
  equal(carried(migrate(again(p))), carried(p), what + ': opened once more it is the same');
  const grids = [p.stash, p.loadout.pockets, p.loadout.pouch, ...['rig', 'backpack'].map((k) => p.loadout[k]?.g).filter(Boolean)], items = allItems(grids);
  for (const k of SLOTS) assert.ok(p.loadout[k] === null || slotAccepts(k, p.loadout[k]), what + ': ' + k);
  const pile = (g) => { const at = new Set(); for (const { it, x, y } of g.items) { const [w, h] = itemSize(it); for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { assert.ok(i >= 0 && j >= 0 && i < g.w && j < g.h && !at.has(j * g.w + i), what + ': ' + it.id + ' lies on something or outside'); at.add(j * g.w + i); } if (it.g) pile(it.g); } };
  for (const g of grids) pile(g);
  for (const it of [...items, ...p.hideout.tray, ...p.returns.flatMap((r) => r.items), ...SLOTS.map((k) => p.loadout[k]).filter(Boolean)]) {
    const d = def(it);
    assert.ok(!d.missing && typeof d.name === 'string' && itemValue(it) >= 0 && itemWeight(it) >= 0 && itemSize(it)[0] > 0 && sellPrice(it, p) >= 0, what + ': ' + it.id);
    if (d.type === 'weapon') assert.ok(gunDef(it).rpm > 0 && (!it.ld.a || def(it.ld.a).caliber === d.caliber), what + ': gun ' + it.id);
  }
  saveLine(p); deployWarning(p); deployNotes(p); freeKitState(p); hotDemand(p); hotCat(p); netWorth(p); dexCount(p); setStates(p); activeDive(p); skillSet(p); readyUpgrades(p); bodyReport(p); clinicOffer(p); insuranceCost(p); returnsReady(p);
  for (const id of TRADER_IDS) { shopOffers(p, id); barterOf(p, id); }
  commsIntel(p, p.flags.map); activeRelay(p); receipts(p);
  for (const it of items) hasMarked(p, it);
  const q = again(p), next = nextRaid(q);
  collectReturns(q); collectAll(q);
  beginRaid(q);
  if (!raids) return;
  const raid = new Raid({ ...next, inv: q.loadout, profile: q });
  for (let i = 0; i < 3; i++) raid.update(1 / 60, HANDS);
}
const HANDS = { state: { move: { x: 0, y: 0 }, moveMag: 0, aim: { x: 1, y: 0 }, aimActive: false, aimMag: 0, fire: true, sprint: true, sneak: false, throwAim: { on: false, x: 0, y: 0 }, mouse: { x: 0, y: 0, active: false }, touch: true, fireEdge: true }, pressed: (k) => k === 'reload' };

test('hostile codes do nothing, or leave a save that can be played', () => {
  const XSS = '<img src=x onerror=alert(1)>', base = again(FIXTURE);
  const hit = (f) => { const p = again(base); f(p); return p; };
  const gun = Object.values(ITEMS).find((d) => d.type === 'weapon' && d.slot === 'primary').id;
  const cases = {
    'a million credits and more': (p) => { p.credits = 1e300; p.xp = 1e300; p.trust = { minato: 1e300, [XSS]: 5 }; p.stats.totalEarned = 1e300; },
    'words for numbers': (p) => { p.credits = XSS; p.xp = '9'; p.level = XSS; p.savedAt = XSS; p.stats.raids = 5; p.stats.time = {}; p.stats.kills.stray = [XSS]; },
    'script in every word': (p) => { p.flags.callsign = XSS; p.flags.map = XSS; p.flags.news = XSS; p.flags.recordings = [XSS]; p.flags.tips = { [XSS]: XSS, tap: XSS }; p.settings.tune = XSS; p.settings.quality = XSS; p.settings.padSigns = XSS; p.settings.uiScale = XSS; p.dex = XSS + XSS; p.rumor = { id: XSS, map: XSS, lock: XSS, until: 1 }; p.settings.keyMap = { heal: XSS }; p.settings.padMap = { fire: XSS }; },
    'items nobody knows': (p) => { p.stash.items = [XSS, 'constructor', '__proto__', 'toString', 'hasOwnProperty', '', null, 5].map((id, i) => ({ it: { u: 'q' + i, id }, x: i, y: 0 })); p.loadout.primary = { u: 'z', id: 'constructor' }; },
    'items as something else': (p) => { p.stash.items = [null, 5, [], {}, { it: null }, { it: [] }, { it: { id: gun }, x: XSS, y: null }, XSS]; p.loadout.backpack = XSS; p.loadout.rig = []; p.hideout.tray = [XSS, null, { id: gun }]; p.returns = [{ round: 1, items: [XSS, { id: gun, ld: XSS, p: XSS, g: XSS }] }, XSS, { round: XSS, items: [] }]; },
    'words inside an item': (p) => { p.stash.items = [{ it: { u: XSS, id: gun, d: XSS, m: XSS, n: XSS, q: XSS, r: XSS, issued: XSS, ld: { a: XSS, n: XSS, i: XSS }, p: { mz: XSS, [XSS]: 'x', __proto__: 'x' }, g: { w: 5, h: 5, items: [] }, evil: XSS }, x: 0, y: 0 }]; },
    'the wrong things in the slots': (p) => { const l = p.loadout; l.primary = newItem('bandage'); l.secondary = newItem('helm_cap'); l.armor = newItem(gun); l.helmet = newItem('bp_sling'); l.rig = newItem('a9_fmj'); l.backpack = newItem('pistol_hound'); l.aux = newItem('j_bolts'); },
    'a gun with rounds and parts of others': (p) => { p.loadout.primary = newItem(gun, { ld: { a: 'bandage', n: 1e9, i: -4 }, p: { mag: gun, st: 'bandage', brl: 'constructor' }, d: -5, m: 1e9 }); },
    'grids without end': (p) => { for (const g of [p.stash, p.loadout.pockets, p.loadout.pouch]) { g.w = 1e9; g.h = 1e9; g.k = XSS; } p.loadout.backpack = newItem('bp_sling'); p.loadout.backpack.g.w = 999; p.loadout.backpack.g.h = 999; },
    'a stash of another width': (p) => { p.stash.w = 1; p.stash.items.push({ it: newItem('helm_cap'), x: 0, y: 30 }, { it: newItem(gun), x: 0, y: 32 }); },
    'grids of nothing': (p) => { for (const g of [p.stash, p.loadout.pockets, p.loadout.pouch]) { g.w = 0; g.h = -3; } },
    'places far away and one on another': (p) => { p.stash.items = Array.from({ length: 300 }, (_, i) => ({ it: newItem(i % 2 ? gun : 'bandage'), x: i % 3 ? 1e9 : -1e9, y: i % 5 ? 0 : 1e9 })); },
    'the same name for all': (p) => { p.stash.items = Array.from({ length: 30 }, (_, i) => ({ it: { ...newItem('bandage'), u: 'same' }, x: i % 10, y: Math.floor(i / 10) })); },
    'nothing in it': (p) => { for (const k of Object.keys(p)) if (k !== 'xp') delete p[k]; },
    'everything null': (p) => { for (const k of Object.keys(p)) if (k !== 'xp') p[k] = null; },
    'everything a list': (p) => { for (const k of Object.keys(p)) if (k !== 'xp') p[k] = [XSS, 1, null, [], {}]; },
    'everything a word': (p) => { for (const k of Object.keys(p)) if (k !== 'xp') p[k] = XSS; },
    'a body of other parts': (p) => { p.body = { hp: { head: -5, chest: 1e9, evil: 1, [XSS]: 1 }, frac: [XSS, 'legL', 'legL', 'constructor'], w: -1e9, e: 1e9, fr: 1e99, at: 1e15 }; },
    'times to come': (p) => { p.savedAt = 9e15; p.resetAt = 9e15; p.cut = 9e15; p.inRaid = { at: 9e15, backup: {} }; p.sync = { cloud: { rev: 9e15, wid: XSS }, past: [XSS] }; p.rev = 9e15; p.wid = XSS; },
    'rounds without end': (p) => { p.flags.demand = 1e300; p.flags.outs = 1e300; p.shop = { round: 1e300, sold: { [XSS]: 1, 'minato/a9_fmj': 1e300, 'constructor/constructor': 1, __proto__: 1 }, lv: { minato: [99, 1e9], [XSS]: [1, 1], constructor: [1, 1], nagi: XSS } }; p.returns = [{ round: 1e300, items: [newItem(gun)] }]; },
    'marks that are none': (p) => { p.flags.marks = XSS; }, 'marks on no page': (p) => { p.flags.marks = '!999~zzz' + '----'.repeat(9000); }, 'marks as something else': (p) => { p.flags.marks = [XSS]; p.flags.relay = XSS; }, 'marks cut in a letter': (p) => { p.flags.marks = 'AAAAA'; p.flags.relay = [XSS]; },
    'parcels nobody sent': (p) => { p.flags.relay = { id: XSS, done: [XSS, 'constructor', '__proto__', null, {}, PARCELS[1].id, PARCELS[1].id], step: 2, [XSS]: 1 }; },
    'a parcel that is home and booked again': (p) => { p.flags.relay = { id: PARCELS[0].id, done: Array(1e4).fill(PARCELS[0].id) }; },
    'skills and collections': (p) => { p.skills = { [XSS]: 5, constructor: 5, heal: 1e300, load: -1, run: XSS }; p.skillRound = [1e300, XSS]; p.sets = { [XSS]: true, letters: [XSS, 'g_dc_unsent', 'constructor'], constructor: true }; p.tasks = { [XSS]: { state: 'done' }, constructor: { state: 'done' }, first_run: { state: XSS, progress: 1e300 } }; p.hideout = { bench: 99, store: -1, safe: 1e300, evil: 1, tray: XSS }; },
  };
  for (const [what, f] of Object.entries(cases)) {
    const r = readCopy(code(hit(f)));
    assert.ok(r.ok, what + ': ' + r.why);
    usable(r.p, what);
  }
  // the safe pouch is as large as the 金庫 and the story have made it, whatever the code says; what was in the rest of it is not lost
  for (const [safe, done, size] of [[0, [], [2, 2]], [1, [], [3, 2]], [3, [], [4, 3]], [0, ['dw_pouch'], [3, 2]], [3, ['dw_pouch', 'dw_dawn'], [5, 4]]]) {
    const p = hit((q) => { q.hideout.safe = safe; for (const id of done) q.tasks[id] = { state: 'claimed', progress: 1 }; Object.assign(q.loadout.pouch, { w: 5, h: 4, items: Array.from({ length: 20 }, (_, i) => ({ it: { u: 'pouch' + i, id: 'bandage' }, x: i % 5, y: Math.floor(i / 5) })) }); });
    const r = readCopy(code(p)), g = r.p.loadout.pouch;
    assert.deepEqual([g.w, g.h], size); assert.ok(g.items.length <= size[0] * size[1]);
    assert.equal(allItems([r.p.stash, r.p.loadout.pockets, g]).filter((it) => /^pouch\d/.test(it.u)).length, 20);
  }
  // __proto__ as JSON.parse makes it: a field of its own
  const text = JSON.stringify({ v: VERSION, at: 1, p: base }).replace('"flags":{', '"__proto__":{"evil":1},"constructor":{"prototype":{"evil":1}},"flags":{"__proto__":{"evil":1},');
  const r = readCopy(seal(text));
  assert.ok(r.ok); usable(r.p, '__proto__'); assert.equal(r.p.evil, undefined); assert.equal(r.p.flags.evil, undefined);
  // not a profile at all
  for (const s of ['', 'null', '5', '"x"', '[]', '{}', '{"v":1,"p":{}}', '{"v":"' + XSS + '","at":1,"p":{"xp":5}}', JSON.stringify({ v: VERSION, at: 1, p: [] }), '{"v":', '['.repeat(9e5)]) assert.equal(readCopy(seal(s)).why, 'bad', s.slice(0, 30));
});

test('no code keeps the page waiting', () => {
  const took = (what, s, most = 2500) => { const t = performance.now(), r = readCopy(s), ms = performance.now() - t; assert.ok(ms < most, what + ': ' + ms.toFixed(0) + ' ms'); return r; };
  assert.equal(took('a bomb', seal('', () => zlib.gzipSync(Buffer.alloc(200e6)))).why, 'bad');
  assert.equal(took('3 MB', code({ xp: 5, dex: 'A'.repeat(3e6) })).why, 'bad');
  assert.equal(took('a book', 'FOGLINE1.'.repeat(2e5)).why, 'bad');
  assert.equal(took('signs that become many', 'FOGLINE1.' + '\ufdfa'.repeat(1e6)).why, 'cut');
  const it = (id, x, y, o) => ({ it: { u: 'i' + x + 'q' + y, id, ...o }, x, y });
  const many = (n, id = 'bandage') => Array.from({ length: n }, (_, i) => it(id, i % 10, Math.floor(i / 10)));
  assert.equal(took('more things than there can be', code({ xp: 5, stash: { w: 10, h: 400, items: many(6000) } })).why, 'bad');
  assert.equal(took('all in one place', code({ xp: 5, stash: { w: 10, h: 40, items: many(4000).map((e) => ({ ...e, x: 0, y: 0 })) } })).why, 'bad');
  // … nor does one make a save that is written slowly for ever after, and that no cloud takes (256 KiB)
  const words = Object.fromEntries(Array.from({ length: 4e4 }, (_, i) => ['k' + i.toString(36), 1])), sold = Object.fromEntries(TRADER_IDS.slice(0, 3).flatMap((t) => Object.keys(ITEMS).map((id) => [t + '/' + id, 9])));
  const small = took('lists without end', code({ xp: 5, flags: { demand: 3, tips: { ...words, tap: 1 } }, shop: { round: 3, sold } }));
  assert.ok(small.ok, small.why); assert.ok(JSON.stringify(small.p).length < 100e3, 'a save of ' + JSON.stringify(small.p).length + ' letters');
  const bags = (n) => '{"id":"bp_sling","g":{"w":5,"h":5,"items":[{"x":0,"y":0,"it":'.repeat(n) + '{"id":"bandage"}' + '}]}}'.repeat(n);
  for (const n of [13, 3000, 25000]) assert.equal(took('bags in bags in bags', seal('{"v":"' + VERSION + '","at":1,"p":{"xp":5,"stash":{"w":10,"h":40,"items":[{"x":0,"y":0,"it":' + bags(n) + '}]}}}')).why, 'bad');
  const r = took('as much as goes', code({ xp: 5, stash: { w: 10, h: 400, items: [...many(3900), ...many(900, 'helm_cap').map((e) => ({ ...e, x: 9, y: 399 }))] } }));
  assert.ok(r.ok, r.why);
  assert.ok(allItems([r.p.stash]).length <= 5000);
});

test('three hundred real saves with small lies in them', () => {
  const R = makeRng(2026), junk = [null, true, -1, 0, 1.5, 1e9, 1e300, -1e300, '', 'x', '<b>', 'constructor', '__proto__', [], {}, [[]], [null], { length: 5 }, 'a9_fmj', { it: 5 }, 'port'];
  const spots = (o, out = []) => { for (const k of Object.keys(o)) { out.push([o, k]); if (o[k] && typeof o[k] === 'object') spots(o[k], out); } return out; };
  const rich = outfit('cape', makeRng(4)); Object.assign(rich, { rumor: FIXTURE.rumor, returns: FIXTURE.returns, body: FIXTURE.body, stats: FIXTURE.stats, tasks: FIXTURE.tasks });
  for (let i = 0; i < 300; i++) {
    const p = again(i % 2 ? rich : FIXTURE);
    p.xp = 5000;
    for (let n = R.int(1, 25); n > 0; n--) { const [o, k] = R.pick(spots(p)); if (o !== p || k !== 'xp') o[k] = again(R.pick(junk)); }
    const r = readCopy(code(p));
    assert.ok(r.ok, i + ': ' + r.why);
    usable(r.p, 'n ' + i, i % 5 === 0);
  }
});
