// Inventory in the browser: stash with filters, search, list, order and bulk sale; workbench; tools and rounds dropped on a gun;
// the closed slot; loot pane; with a full stash of 10×80 cells. After every step nothing may have been lost or copied.
// node tests/inv.e2e.mjs [--port=9002] [--size=640x360] [--shots]   (PASS/FAIL per check; exit 1 on failure)
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const arg = (k) => (process.argv.find((a) => a.startsWith('--' + k + '=')) || '').split('=')[1];
const port = Number(arg('port') || 9002), shots = process.argv.includes('--shots');
const ALL = [[640, 360], [844, 390], [390, 844], [360, 640], [320, 568], [568, 320]], SIZES = ALL.filter((s) => !arg('size') || s.join('x') === arg('size'));
let pass = 0, fail = 0;
const check = (name, ok, more = '') => { if (ok) pass++; else fail++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok ? '' : '  ' + JSON.stringify(more).slice(0, 400))); return !!ok; };

/** In the page: a profile with a full stash, and helpers. */
async function setup() {
  const imp = (f) => import('/js/' + f + '.js');
  const [{ ITEMS }, U, I, Gu, H, P, L] = await Promise.all(['data/items', 'game/itemutil', 'game/inventory', 'game/gun', 'game/hideout', 'game/profile', 'ui/invui'].map(imp));
  const F = window.__fog, p = P.newProfile(), lo = p.loadout, by = (t, f = () => true) => Object.values(ITEMS).filter((d) => d.type === t && !d.issue && f(d));
  F.G.profile = p; p.level = 14; p.credits = 50000; p.hideout.store = 3; H.growStash(p);
  p.stash.items = []; lo.pockets.items = [];
  const gun = lo.primary = U.newItem('ar_kestrel'); gun.d = 40; gun.ld = { a: null, n: 0 };
  const brl = by('part', (d) => d.slot === 'brl' && Gu.partFits(gun, d))[0], mz = by('part', (d) => d.slot === 'mz' && Gu.partFits(gun, d))[0], no = by('part', (d) => !Gu.partFits(gun, d))[0];
  lo.helmet = U.newItem(by('helmet', (d) => d.noaux)[0].id); lo.aux = null;
  const T = window.__inv = { ITEMS, U, I, Gu, P, L, p, gun, brl, mz, no, aux: by('aux')[0], ammo: by('ammo', (d) => d.caliber === U.def(gun).caliber)[0], tool: by('tool', (d) => d.fix === 'gun')[0] };
  for (const d of [brl, mz, no, T.aux, T.tool]) I.autoPlace(p.stash, U.newItem(d.id));
  I.autoPlace(p.stash, U.newItem(T.ammo.id, { n: 40 }));
  for (const id of ['surgkit', 'med_alusplint']) I.autoPlace(p.stash, U.newItem(id));   // what the body needs below: with 3,279 items every third one alone need not bring them
  let n = 0;
  for (const d of Object.values(ITEMS)) { if (d.issue || d.missing || d.type === 'weapon' || n++ % 3) continue; I.autoPlace(p.stash, U.newItem(d.id, d.stack ? { n: 1 + n % d.stack } : {})); }
  /** Every unit of the profile: loose, worn, in bags, in magazines and on guns. */
  T.units = () => { const m = {}, add = (id, k) => { m[id] = (m[id] || 0) + k; }; for (const it of I.allItems([p.stash, lo.pockets, lo.pouch, { items: P.SLOTS.filter((k) => lo[k]).map((k) => ({ it: lo[k] })) }])) { add(it.id, it.n || 1); if (it.ld && it.ld.n) add(it.ld.a, it.ld.n); for (const k in it.p || {}) add(it.p[k], 1); } return JSON.stringify(Object.entries(m).sort()); };
  T.shown = (sel) => { const e = [...document.querySelectorAll(sel)].find((x) => x.checkVisibility()); return e || null; };
  T.at = (sel) => { const e = typeof sel === 'string' ? T.shown(sel) : sel; if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  T.item = (id) => { const e = [...document.querySelectorAll('.inv-root .ii, .inv-root .lr')].find((x) => x._it && x._it.id === id && x.checkVisibility()); if (e) e.scrollIntoView({ block: 'center' }); return e ? T.at(e) : null; };
  T.small = () => [...document.querySelectorAll('.inv-root button')].filter((b) => b.checkVisibility() && !b.disabled).filter((b) => { const r = b.getBoundingClientRect(); return (r.height < 34 || r.width < 38) && !b.matches('.chip'); }).map((b) => b.className + ' ' + b.textContent.slice(0, 12));
  T.wide = () => { const r = document.querySelector('.inv-hub, .inv-raid'); return [...r.querySelectorAll('button, .mr, .icard, .ipane')].filter((e) => e.checkVisibility() && !e.closest('.ist-chips')).filter((e) => { const q = e.getBoundingClientRect(); return q.right > innerWidth + 1 || q.left < -1; }).map((e) => e.className); };
  /** Words that end in "…" or at the edge of their box, and words that lie under a button or another word. Rows of a list and pictures in the grid may shorten a name: the card says it in full. */
  T.cut = () => {
    const out = [], box = [...document.querySelectorAll('.inv-root, .inv-root *')].filter((e) => !e.closest('.ii, .inv-ghost, .ist-chips') && [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }));
    for (const e of box) if (!e.matches('.lr *, .mr *') && getComputedStyle(e).overflowX !== 'visible' && (e.scrollWidth > e.clientWidth + 1 || (e.matches('.sr-t') && e.scrollHeight > e.clientHeight + 2))) out.push('cut "' + e.textContent.slice(0, 24) + '" ' + e.className);
    const head = document.querySelector('.inv-raid .inv-head');
    if (head && head.checkVisibility()) {
      const x = head.querySelector('.inv-x').getBoundingClientRect(), v = head.querySelector('.inv-vit').getBoundingClientRect(), w = head.querySelector('.inv-worth').getBoundingClientRect(), h = head.getBoundingClientRect();
      if (w.top < h.bottom && (w.right > x.left + 6 || w.left < v.right)) out.push('the worth lies under the ×: ' + [v.right, w.left, w.right, x.left].map(Math.round));
    }
    return out;
  };
  F.App.show('hub', 'stash');
  return { fits: !!(brl && mz && no), used: I.usedCells(p.stash), n: p.stash.items.length };
}

/** In the page: the cards of every sixth item (from the k-th) beside a full set of worn gear. Words that end in "…", that leave the screen or lie under the ×. */
async function everyCard([k, of]) {
  const [{ ITEMS }, U] = await Promise.all(['data/items', 'game/itemutil'].map((f) => import('/js/' + f + '.js'))), F = window.__fog, p = F.G.profile, bad = [];
  let s = null, n = 0;   // s: the session of the tab, which nobody hands out: it is caught when it is built
  Object.defineProperty(Object.prototype, 'cardEl', { configurable: true, get: () => undefined, set(v) { s = this; Object.defineProperty(this, 'cardEl', { value: v, writable: true, configurable: true, enumerable: true }); } });
  Object.assign(p.loadout, Object.fromEntries(Object.entries({ primary: 'ar_kestrel', armor: 'vest_plate', helmet: 'helm_brigade', aux: 'aux_neckband', rig: 'rig_medic', backpack: 'bp_ambulance' }).map(([q, id]) => [q, U.newItem(id)])));
  F.App.show('hub', 'deploy'); F.App.show('hub', 'stash'); await new Promise((r) => setTimeout(r, 400)); delete Object.prototype.cardEl;
  s.locate = () => ({ kind: 'grid', grid: p.stash, x: 0, y: 0, r: 0, index: 0 }); s.elOf = () => null;
  const T = window.__inv = {};   // the page was loaded anew
  T.card = (id) => s.openCard(U.newItem(id, ITEMS[id].stack ? { n: Math.min(3, ITEMS[id].stack) } : {}), null);
  /** What is wrong with the card on the screen, or ''. */
  T.fault = () => {
    const c = document.querySelector('.icard'), r = c.getBoundingClientRect(), x = c.querySelector('.icard-x').getBoundingClientRect(), q = document.createRange();
    const cut = [...c.querySelectorAll('dd, dt, b, p, h3, small, button')].find((e) => getComputedStyle(e).overflowX !== 'visible' && e.scrollWidth > e.clientWidth + 1);
    const under = [...c.querySelectorAll('.icard-n, .icard-t > *')].some((e) => { q.selectNodeContents(e); return [...q.getClientRects()].some((t) => t.right > x.left + 8 && t.bottom > x.top + 6 && t.top < x.bottom - 6); });
    return cut ? 'cut ' + (cut.previousSibling?.textContent || '') + ' ' + cut.textContent : under ? '×' : r.left < -0.5 || r.top < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5 ? 'out' : '';
  };
  for (const d of Object.values(ITEMS).filter((e, i) => !e.issue && !e.missing && i % of === k)) { T.card(d.id); n++; const f = T.fault(); if (f) bad.push(d.id + ' ' + f); }
  return { n, bad };
}

async function run(browser, W, H) {
  const D = '[' + W + 'x' + H + '] ', ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ja-JP' }), page = await ctx.newPage(), errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(() => { const C = window.CloseWatcher; window.__back = []; if (C) window.CloseWatcher = class extends C { constructor(o) { super(o); window.__back.push(this); } destroy() { window.__back = window.__back.filter((w) => w !== this); super.destroy(); } }; });
  await page.goto('http://127.0.0.1:' + port + '/?dev=1&scene=hub&seed=7');
  await page.waitForFunction(() => window.__fog && window.__fog.G.profile);
  const look = (f, a) => page.evaluate(f, a), wait = (ms = 120) => page.waitForTimeout(ms);
  const shot = async (n) => {   // every state of the test: nothing cut off
    const c = await look(() => window.__inv.cut()); check(D + n + ': no word is cut off or covered', !c.length, c);
    if (shots) { mkdirSync(path.join(root, '.shots'), { recursive: true }); await page.screenshot({ path: path.join(root, '.shots', 'inv-' + W + 'x' + H + '-' + n + '.png') }); }
  };
  const tap = async (sel) => { const at = await look((s) => { const e = window.__inv.shown(s); if (e) e.scrollIntoView({ block: 'nearest', inline: 'center' }); return window.__inv.at(s); }, sel); if (!at) return check(D + 'there is ' + sel, false); await page.touchscreen.tap(...at); await wait(); return true; };
  const cdp = await ctx.newCDPSession(page), touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  /** Long press, move, let go. The ghost floats above the finger, so the finger goes below the target. */
  const drag = async (from, to) => {
    await touch('touchStart', ...from); await wait(380);
    const lift = await look(() => { const g = document.querySelector('.inv-ghost.on'); return g ? g.getBoundingClientRect().height : 0; });
    if (!lift) { await touch('touchEnd'); return false; }
    const cell = await look(() => parseFloat(getComputedStyle(document.querySelector('.inv-hub, .inv-raid')).getPropertyValue('--cell')));
    const y = to[1] + Math.min(lift, cell * 1.5) + 22 - lift / 2;
    for (let i = 1; i <= 6; i++) { await touch('touchMove', from[0] + (to[0] - from[0]) * i / 6, from[1] + (y - from[1]) * i / 6); await wait(20); }
    await touch('touchEnd'); await wait();
    return true;
  };
  const set = await look(setup);
  await wait(500);
  check(D + 'set up: a full stash of 800 cells', set.fits && set.used > 760, set);
  let was = await look(() => window.__inv.units());
  const same = async (name) => { const now = await look(() => window.__inv.units()); check(D + name + ': nothing lost, nothing copied', now === was); };
  // ---- rows in sight
  const rows = await look(async () => { const el = document.querySelector('.ist-scroll'), n = () => el.querySelectorAll('.ii').length, a = n(); el.scrollTop = el.scrollHeight; await new Promise((r) => setTimeout(r, 150)); const last = [...el.querySelectorAll('.ii')].some((e) => e._it && e.getBoundingClientRect().bottom > el.getBoundingClientRect().bottom - 60); const b = n(); el.scrollTop = 0; await new Promise((r) => setTimeout(r, 100)); return { a, b, last, all: window.__inv.p.stash.items.length }; });
  check(D + 'only the rows in sight are built, also after scrolling', rows.a < rows.all * 0.6 && rows.b < rows.all * 0.75 && rows.last, rows);
  await shot('stash');
  check(D + 'stash: nothing beside the screen, no tiny buttons', await look(() => !window.__inv.wide().length && !window.__inv.small().length), await look(() => [window.__inv.wide(), window.__inv.small()]));
  // ---- filter, list, search
  await tap('[data-a="filters"]');
  await shot('filters');
  await tap('.fp-b[data-f="t:part"]');
  const parts = await look(() => { const T = window.__inv; return { cells: [...document.querySelectorAll('.ist-scroll .ii')].filter((e) => e._it && e.checkVisibility()).every((e) => T.U.def(e._it).type === 'part'), line: document.querySelector('.ist-line').textContent, n: T.p.stash.items.filter((e) => T.U.def(e.it).type === 'part').length }; });
  check(D + 'filter: only parts, with their number', parts.cells && parts.line.includes('改造部品 ' + parts.n + '点'), parts);
  await tap('[data-a="view"]');
  const list = await look(() => ({ rows: document.querySelectorAll('.lr:not([hidden])').length, grid: !!window.__inv.shown('.igw-stash') }));
  check(D + 'list: one line per kind instead of the grid', list.rows > 3 && list.rows < 40 && !list.grid, list);
  await shot('list');
  await tap('[data-a="find"]');
  await page.fill('.ist-find input', 'ばんそうこう'); await page.waitForTimeout(500);
  const none = await look(() => document.querySelector('.ist-none').checkVisibility());
  await page.fill('.ist-find input', await look(() => window.__inv.brl.name)); await wait(300);
  const found = await look(() => { const T = window.__inv, r = T.shown('.lr'); return r && r._it.id === T.brl.id; });
  check(D + 'search inside the filter: nothing for a bandage, the barrel by its name', none && found, { none, found });
  await tap('[data-a="findoff"]'); await wait(200);
  await tap('[data-a="view"]'); await tap('[data-a="filters"]'); await tap('.fp-b[data-f="all"]');
  await same('filter, list and search');
  // ---- order
  await tap('[data-a="order"]'); await tap('.op-b[data-k="value"]'); await wait(300);
  was = await look((u) => (JSON.stringify(JSON.parse(u)) === window.__inv.units() ? window.__inv.units() : 'changed'), was);
  check(D + 'the stash is packed anew by value', await look(() => { const s = window.__inv.p.stash.items, v = (e) => window.__inv.U.itemValue(e.it); return v(s[0]) >= v(s[5]) && v(s[5]) >= v(s.at(-1)); }));
  await same('order');
  // ---- closed slot
  await look((id) => { const T = window.__inv; T.auxIt = T.p.stash.items.find((e) => e.it.id === T.aux.id).it; }, 0);
  check(D + 'a helmet without room closes 補助装備', await look(() => { const e = document.querySelector('.inv-hub .is-aux'); return e.classList.contains('shut') && window.__inv.shown('.inv-hub .is-aux .is-no') !== null; }));
  // ---- workbench: a part from the stash
  await tap('[data-a="bench"]'); await wait(300);
  await shot('bench');
  check(D + 'workbench: nothing beside the screen, no tiny buttons', await look(() => !window.__inv.wide().length && !window.__inv.small().length), await look(() => [window.__inv.wide(), window.__inv.small()]));
  await tap('.ms[data-k="brl"]');
  await tap('.mr .mr-t'); await shot('part');
  check(D + 'a tap on a part shows what it would change, the gun stays as it is', await look(() => !!document.querySelector('.ms.try') && !(window.__inv.gun.p || {}).brl));
  await tap('.mr [data-a="m-fit"]'); await wait(200);
  check(D + 'the part is on the gun', await look(() => !!(window.__inv.gun.p || {}).brl && !!document.querySelector('.mr.fit')));
  await same('fitting a part');
  await tap('[data-a="m-strip"]'); await wait(200);
  check(D + 'and off again', await look(() => !(window.__inv.gun.p || {}).brl));
  await same('taking it off');
  await tap('.ip-mod [data-a="p-close"]');
  // ---- things dropped on a gun
  const onto = async (id) => { await look((x) => { const T = window.__inv, s = T.L.__invTest.look; s.query = T.ITEMS[x].name; s.list = false; T.L.InvUI.refresh(); document.querySelector('.inv-hub .is-primary').scrollIntoView({ block: 'nearest' }); }, id); await wait(250); return drag(await look((x) => window.__inv.item(x), id), await look(() => window.__inv.at('.inv-hub .is-primary'))); };
  await onto(await look(() => window.__inv.ammo.id));
  check(D + 'rounds dropped on the gun go into its magazine', await look(() => window.__inv.gun.ld.n > 0), await look(() => window.__inv.gun.ld));
  await onto(await look(() => window.__inv.mz.id)); await wait(250);
  check(D + 'a part dropped on the gun opens the workbench with it', await look(() => { const s = document.querySelector('.mr.sel'); return !!s && s._opt.id === window.__inv.mz.id; }));
  if (await look(() => !!document.querySelector('.ip-mod'))) await tap('.ip-mod [data-a="p-close"]');
  await onto(await look(() => window.__inv.no.id));
  check(D + 'a part that does not fit is refused and stays', await look(() => !document.querySelector('.ip-mod')));
  await same('things dropped on the gun');
  await onto(await look(() => window.__inv.tool.id));
  check(D + 'a tool dropped on the gun mends it', await look(() => window.__inv.gun.d > 40), await look(() => window.__inv.gun.d));
  await look(() => { const T = window.__inv, s = T.L.__invTest.look; s.query = ''; s.list = true; const e = T.p.stash.items.find(({ it }) => { const d = T.U.def(it); return d.type === 'valuable' && d.w * d.h === 1; }); T.loot = e.it; T.I.removeItem(T.p.stash, e.it); T.I.autoPlace(T.p.loadout.pockets, e.it); T.L.InvUI.refresh(); });
  await tap('.inv-hub .is-primary .ii'); await wait(350); await tap('[data-a="c-unload"]'); await wait(200);
  check(D + 'an emptied gun shows 0 in its slot at once', await look(() => /^0\//.test(document.querySelector('.inv-hub .is-primary .ii-b').textContent) && !window.__inv.gun.ld.n), await look(() => document.querySelector('.inv-hub .is-primary .ii-b').textContent));
  await look(() => document.querySelector('.icard')?.remove()); await tap('[data-a="stow"]'); await wait(200);
  check(D + 'loot put away while the stash is a list is there at once', await look(() => { const T = window.__inv, line = document.querySelector('.inv-hub').textContent; return !T.p.loadout.pockets.items.some((e) => e.it === T.loot) && line.includes('使用 ' + T.I.usedCells(T.p.stash) + ' /'); }));
  await same('the gun emptied, the loot put away');
  await look(() => { const T = window.__inv; T.L.__invTest.look.list = false; T.L.InvUI.refresh(); });
  // ---- card and sale of many things
  await look(() => { document.querySelector('.inv-hub .is-primary').scrollIntoView({ block: 'nearest' }); });
  await tap('.inv-hub .is-primary .ii'); await wait(350); await shot('card');
  check(D + 'card of a gun: 改造 comes first, everything on the screen', await look(() => { const c = document.querySelector('.icard'), b = c && c.querySelector('.icard-act button'); return b && b.dataset.a === 'c-mod' && !window.__inv.wide().length && window.__inv.at(b)[1] < innerHeight; }));
  await tap('.icard [data-a="c-close"]');
  await tap('[data-a="load"]'); await shot('weight'); check(D + 'the weight explains itself', await look(() => /kg から走れない/.test(document.querySelector('.ip-load').textContent))); await tap('.ip-load [data-a="p-close"]');
  // ---- body panel at home: the best first, one tap uses it, the pane follows
  await look(() => { const T = window.__inv, p = T.p; p.body = { hp: { head: 1, chest: 0.5, belly: 1, armL: 0, armR: 1, legL: 0.4, legR: 1 }, frac: ['legL'], w: 30, e: 44, fr: 0, at: Date.now() }; p.loadout.pockets.items = []; for (const d of Object.values(T.ITEMS).filter((d) => d.type === 'food' && d.use.w >= 20 && d.w * d.h === 1 && d.rarity < 5).slice(0, 4)) T.I.autoPlace(p.loadout.pockets, T.U.newItem(d.id)); T.L.InvUI.refresh(); });
  const word = await look(() => document.querySelector('.inv-me').textContent);
  await tap('.inv-me'); await wait(250); await shot('body');
  const b0 = await look(() => { const f = document.querySelector('.ip-body'), T = window.__inv; return { bad: f.querySelectorAll('.bd-p.gone, .bd-p.bad, .bd-p.worn').length, fig: f.querySelectorAll('.bodyfig .gone').length, rows: f.querySelectorAll('.bh').length, wide: T.wide(), small: T.small(), in: f.contains(document.activeElement), arm: T.p.body.hp.armL }; });
  check(D + 'body at home: named on the button, wounds in figure and list, proposals, focus inside', /重傷/.test(word) && b0.bad === 3 && b0.fig === 1 && b0.rows > 2 && !b0.wide.length && !b0.small.length && b0.in, { word, b0 });
  const wares = await look(() => window.__inv.p.loadout.pockets.items.length);
  for (let i = 0; i < 12 && await look(() => !!document.querySelector('.bh')); i++) { await tap('.bh'); await wait(60); }
  check(D + 'treatment after treatment leaves one message, not a pile on the list', await look(() => { const t = [...document.querySelectorAll('#toasts .toast')]; return t.length === 1 && /使った|食べた|飲んだ|戻した|固定|した$/.test(t[0].textContent); }), await look(() => [...document.querySelectorAll('#toasts .toast')].map((e) => e.textContent)));
  check(D + 'a picture still being drawn leaves no white frame', await look(() => { const r = document.createElement('div'), i = document.createElement('img'); r.className = 'sr'; i.alt = ''; r.append(i); document.querySelector('.inv-hub').append(r); const a = getComputedStyle(i).visibility; r.remove(); return a === 'hidden'; }));
  const b1 = await look(() => { const p = window.__inv.p, b = p.body; return { open: !!document.querySelector('.ip-body'), left: document.querySelectorAll('.bh').length, w: b ? b.w : 100, arm: b ? b.hp.armL : 1, frac: b ? b.frac.length : 0, used: p.loadout.pockets.items.length }; });
  check(D + 'tapping the first proposal again and again makes the runner well, and uses things up', b1.open && !b1.left && b1.w > 60 && b1.arm > 0 && !b1.frac && b1.used < wares, b1);
  await page.keyboard.press('Escape');
  check(D + 'Escape closes the pane and nothing else', await look(() => !document.querySelector('.ipane') && !!document.querySelector('.inv-hub')));
  // ---- keyboard: into a grid, from item to item, card, back
  await look(() => document.querySelector('.inv-hub .inv-slots').focus());
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowDown');
  const kb = await look(() => { const e = document.activeElement; return { it: e._it && e._it.id, lab: e.getAttribute('aria-label'), role: e.getAttribute('role') }; });
  await page.keyboard.press('Enter'); await wait(60);
  const kc = await look(() => ({ card: !!document.querySelector('.icard'), in: !!document.activeElement.closest('.icard') }));
  await page.keyboard.press('Escape');
  check(D + 'keyboard: arrows reach the items, Enter opens the card, Escape leads back to the item', kb.it && kb.lab && kb.role === 'button' && kc.card && kc.in && await look((id) => document.activeElement._it?.id === id && !document.querySelector('.icard'), kb.it), { kb, kc });
  await tap('[data-a="bulk"]'); await wait(300); await shot('sale');
  const offer = await look(() => { const b = document.querySelector('[data-a="p-go"]'), T = window.__inv; return { text: b.textContent, n: parseInt(b.textContent), cr: Number(b.querySelector('.num').textContent.replace(/[^\d]/g, '')), had: T.p.credits, items: T.p.stash.items.length }; });
  await tap('.sr'); const less = await look(() => parseInt(document.querySelector('[data-a="p-go"]').textContent)); await tap('.sr');
  await tap('[data-a="p-go"]'); await wait(300);
  const sold = await look(() => { const T = window.__inv, p = T.p; return { cr: p.credits, items: p.stash.items.length, rare: p.stash.items.filter((e) => T.U.def(e.it).rarity >= 3).length }; });
  check(D + 'bulk sale: the sum on the button is what comes in, the things are gone, a tick takes a kind out', offer.n > 0 && less < offer.n && sold.cr === offer.had + offer.cr && sold.items === offer.items - offer.n && sold.rare > 0, { offer, less, sold });
  // ---- a handbook: 「読む」 comes first, teaches its skill and uses the book up; a dear one asks before it is gone
  const books = await look(() => {
    const T = window.__inv, all = Object.values(T.ITEMS).filter((d) => d.teach), put = (d) => { const it = T.U.newItem(d.id); return T.I.autoPlace(T.p.stash, it) ? { id: d.id, sk: d.teach.id, v: T.U.itemValue(it) } : null; };
    T.p.stash.items = T.p.stash.items.filter((e) => e.y > 5);   // room at the top, where the rows are built at once
    const l = [all.find((d) => d.value < 5000), all.find((d) => d.value > 5000)].map(put), A = window.__fog.App; A.show('hub', 'deploy'); A.show('hub', 'stash'); return l;
  });
  await wait(400);
  const read = async (k) => {   // k: the word of the button to press when it asks
    const at = await look((id) => window.__inv.item(id), books[k ? 1 : 0].id); await wait(120); await page.touchscreen.tap(...(await look((id) => window.__inv.item(id), books[k ? 1 : 0].id) || at)); await wait(500);
    const first = await look(() => window.__inv.shown('.icard .icard-act button')?.dataset.a); if (!k) await shot('book');
    await tap('.icard [data-a="c-read"]'); await wait(300);
    const asks = await look((w) => { const b = [...document.querySelectorAll('#modal.on button')].find((e) => e.textContent.trim() === w); return b ? window.__inv.at(b) : null; }, k || '読む');
    if (asks) { await page.touchscreen.tap(...asks); await wait(350); }
    return { first, asks: !!asks, ...await look((b) => { const T = window.__inv; return { left: T.p.stash.items.filter((e) => e.it.id === b.id).length, pts: T.p.skills?.[b.sk] || 0, open: !!document.querySelector('#modal.on') }; }, books[k ? 1 : 0]) };
  };
  const r1 = await read(''), r2 = await read('やめる'), r3 = await read('読む');
  check(D + '手引き書: read at one tap, the skill has grown, the book is gone', books[0] && r1.first === 'c-read' && !r1.asks && r1.left === 0 && r1.pts > 0 && !r1.open, { books, r1 });
  check(D + '手引き書: a dear one asks first; やめる keeps it, 読む uses it up', books[1] && r2.asks && r2.left === 1 && r2.pts === (books[0].sk === books[1].sk ? r1.pts : 0) && r3.asks && r3.left === 0 && r3.pts > r2.pts && !r3.open, { r2, r3 });
  // A single finger turns a large item from the card. The first turn needs no drag or second touch.
  const point = await look(() => {
    const T = window.__inv, a = window.__fog.App, gun = T.turnGun = T.U.newItem('ar_kestrel');
    T.I.place(T.p.stash, gun, 0, 0);
    a.show('hub', 'deploy'); a.show('hub', 'stash');
    return T.p.stash.items.length;
  });
  await wait(550);
  for (const r of [1, 0]) {
    const cell = await look(() => {
      const T = window.__inv;
      const el = [...document.querySelectorAll('.inv-hub .ii')].find((e) => e._it === T.turnGun);
      el?.scrollIntoView({ block: 'center' });
      return T.at(el);
    });
    await page.touchscreen.tap(...cell); await wait(450);
    await page.locator('[data-a="c-rotate"]:visible').first().waitFor({ timeout: 5000 });
    const fit = await look(async () => {
      const b = window.__inv.shown('[data-a="c-rotate"]');
      await Promise.allSettled(b.closest('.icard').getAnimations().map(a => a.finished));
      const { top, bottom, width, height } = b.getBoundingClientRect();
      return { top, bottom, width, height, viewport: innerHeight };
    });
    check(D + '回転 has a full touch target on the card', fit.width >= 44 && fit.height >= 44 && fit.top >= 0 && fit.bottom <= fit.viewport + 1, fit);
    await shot(r ? 'rotate' : 'rotated');
    await tap('[data-a="c-rotate"]'); await wait(350);
    const info = await look(() => {
      const T = window.__inv, g = T.p.stash, e = g.items.find((e) => e.it === T.turnGun);
      return [g.items.length, e.it.r || 0, e.x, e.y, T.I.canPlace(g, e.it, e.x, e.y)];
    });
    check(D + '回転 ' + r + ': same gun and cell, fits in the turned direction', info.join() === [point, r, 0, 0, true].join(), info);
  }
  // ---- raid: a corpse of 8 columns, in tiles
  await look(() => window.__fog.App.startRaid({ skipChecks: true }));
  await page.waitForFunction(() => window.__fog.G.screen === 'raid' && window.__fog.G.raid, null, { timeout: 15000 });
  await look(() => {
    const T = window.__inv, R = window.__fog.G.raid, pl = R.player, g = T.I.makeGrid(8, 8, 'loot'); window.__fog.god(true); window.__fog.G.profile.settings.lootList = true;
    pl.inv.backpack = T.U.newItem('bp_day'); T.P.fixBagKind('backpack', pl.inv.backpack);
    for (const id of ['bandage', 'v_watch', 'v_ring', T.mz.id, T.ammo.id]) T.I.autoPlace(g, T.U.newItem(id, T.ITEMS[id].stack ? { n: 3 } : {}));
    R.onInventoryChanged(); T.grid = g; R.openLoot({ type: 'corpse', obj: { grid: g, x: pl.x, y: pl.y }, grid: g, name: '遺体' });
  });
  await wait(500); await shot('loot');
  const loot = await look(() => { const v = document.querySelector('.il-scroll').getBoundingClientRect(), t = [...document.querySelectorAll('.il-list .ii:not([hidden])')].map((e) => e.getBoundingClientRect()); return { n: t.length, fits: t.every((r) => r.left >= v.left - 1 && r.right <= v.right + 1 && r.width >= 130 && r.height >= 50), rows: new Set(t.map((r) => Math.round(r.top))).size, best: document.querySelectorAll('.il-list .ii.best:not([hidden])').length, wide: window.__inv.wide(), small: window.__inv.small() }; });
  check(D + 'loot of a corpse stands in tiles of two or more to a row, the best thing stands out', loot.n === 5 && loot.fits && loot.rows <= 3 && loot.best === 1 && !loot.wide.length && !loot.small.length, loot);
  await tap('.il-list .ii.best'); const one = await look(() => window.__inv.grid.items.length);
  await tap('[data-a="takeall"]'); await wait(200);
  check(D + 'one tap takes a thing, one the rest', one === 4 && await look(() => window.__inv.grid.items.length) === 0, one);
  // In a raid, turning a found object must leave it in the box, even when it has to move.
  await look(() => {
    const T = window.__inv, R = window.__fog.G.raid, pl = R.player, g = T.I.makeGrid(6, 3, 'loot');
    T.found = T.U.newItem('v_docs');
    T.I.place(g, T.found, 0, 2);
    T.I.place(g, T.U.newItem('bandage'), 0, 0);
    T.grid = g; R.openLoot({ type: 'corpse', obj: { grid: g, x: pl.x, y: pl.y }, grid: g, name: '遺体' });
  });
  await wait(500);
  const foundCell = await look(() => {
    const T = window.__inv, el = [...document.querySelectorAll('.il-scroll .ii')].find((e) => e._it === T.found);
    el?.scrollIntoView({ block: 'nearest' }); return T.at(el.querySelector('.il-i'));
  });
  await page.touchscreen.tap(...foundCell); await wait(450);   // the sign on the tile shows the card
  await tap('[data-a="c-rotate"]'); await wait(300);
  check(D + '回転 in a raid keeps both items in the box and moves the document up one row', await look(() => {
    const T = window.__inv, [doc, bandage] = T.grid.items;
    return T.grid.items.length === 2 && doc?.it === T.found && doc.it.r === 1 && doc.x === 0 && doc.y === 1 &&
      bandage.it.id === 'bandage' && bandage.x === 0 && bandage.y === 0 && T.I.canPlace(T.grid, doc.it, 0, 1);
  }));
  await look(() => {   // room for one thing only
    const T = window.__inv, R = window.__fog.G.raid, pl = R.player, g = T.I.makeGrid(6, 6, 'loot'), nuts = Object.values(T.ITEMS).filter((d) => d.type === 'junk' && d.w * d.h === 1 && !d.missing && !d.stack);
    T.kept = [pl.inv.pockets.items, pl.inv.backpack.g.items]; pl.inv.pockets.items = []; pl.inv.backpack.g.items = [];
    for (let i = 0; T.I.autoPlace(pl.inv.backpack.g, T.U.newItem(nuts[i % nuts.length].id)) || T.I.autoPlace(pl.inv.pockets, T.U.newItem(nuts[i % nuts.length].id)); i++);
    pl.inv.pockets.items.pop(); for (const id of [nuts[0].id, nuts[1].id, 'v_ring']) T.I.autoPlace(g, T.U.newItem(id));
    R.onInventoryChanged(); T.grid = g; R.openLoot({ type: 'corpse', obj: { grid: g, x: pl.x, y: pl.y }, grid: g, name: '遺体' });
  });
  await wait(300); await tap('[data-a="takeall"]'); await wait(150);
  check(D + 'with room for one, すべて取る takes the dearest', await look(() => { const T = window.__inv; return T.grid.items.length === 2 && !T.grid.items.some((e) => e.it.id === 'v_ring'); }), await look(() => window.__inv.grid.items.map((e) => e.it.id)));
  await look(() => { const T = window.__inv, R = window.__fog.G.raid; [R.player.inv.pockets.items, R.player.inv.backpack.g.items] = T.kept; R.onInventoryChanged(); }); await wait(250);
  // the head with everything at once: bleeding, thirsty, and a bag worth millions
  const head = await look(async () => {
    const T = window.__inv, R = window.__fog.G.raid, pl = R.player, had = pl.inv.pockets.items, b = pl.body, full = [b.water, b.energy], dear = Object.values(T.ITEMS).filter((d) => d.type === 'valuable' && d.w * d.h === 1 && !d.stack).sort((a, b) => b.value - a.value)[0];
    pl.inv.pockets.items = [0, 1, 2, 3].map((x) => ({ it: T.U.newItem(dear.id), x, y: 0, r: 0 })); Object.defineProperty(pl, 'bleed', { configurable: true, enumerable: true, get: () => 3, set() {} });
    b.water = 18; b.energy = 64; R.onInventoryChanged(); await new Promise((q) => setTimeout(q, 250));
    const w = document.querySelector('.inv-worth').getBoundingClientRect(), h = document.querySelector('.inv-head').getBoundingClientRect(), r = { cut: T.cut(), worth: document.querySelector('.inv-worth b').textContent, seen: w.bottom <= h.bottom + 1 && !document.querySelector('.inv-bleed').hidden };
    Object.defineProperty(pl, 'bleed', { configurable: true, enumerable: true, writable: true, value: 0 }); [b.water, b.energy] = full; pl.inv.pockets.items = had; R.onInventoryChanged(); return r;
  });
  check(D + 'raid: the worth of the bags has its place beside the wounds', head.seen && !head.cut.length && head.worth.length > 8, head);
  // The six original sizes also get a deterministic upper bound. Proportional digits in
  // the real sum vary with the kit. Measure the same header at its actual safe width.
  const sumFits = await look(() => {
    const live = document.querySelector('.inv-raid .inv-head'), head = live.cloneNode(true);
    live.replaceWith(head);
    try {
      const vit = head.querySelector('.inv-vit'), bleed = head.querySelector('.inv-bleed'), value = head.querySelector('.inv-worth');
      bleed.hidden = false; bleed.querySelector('b').textContent = '×7'; bleed.querySelector('small').textContent = '大出血';
      vit.classList.add('bled'); head.querySelector('.inv-hp b').textContent = '388';
      for (const b of head.querySelectorAll('.inv-need b')) b.textContent = '100';
      const bad = [];
      for (const v of ['4,820,504', '8,888,888', '88,888,888', '888,888,888']) {
        value.querySelector('b').textContent = v;
        const h = head.getBoundingClientRect(), w = value.getBoundingClientRect(), s = vit.getBoundingClientRect(), x = head.querySelector('.inv-x').getBoundingClientRect();
        if (w.bottom > h.bottom + 1 || w.top < h.top - 1 || w.left < s.right - 1 || w.right > x.left + 1 || w.width <= 0 ||
          s.height < 39 || vit.scrollWidth > vit.clientWidth + 1 || value.scrollWidth > value.clientWidth + 1) bad.push(v);
      }
      return bad;
    } finally { head.replaceWith(live); }
  });
  check(D + 'even a nine-digit value and every status fit beside the close button', sumFits.length === 0, sumFits);
  // in a raid only what is changed by hand
  await look(() => document.querySelector('.inv-raid .is-primary').scrollIntoView({ block: 'nearest' }));
  await tap('.inv-raid .is-primary .ii'); await wait(350); await tap('[data-a="c-mod"]'); await wait(200); await tap('.inv-raid .ms[data-k="brl"]');
  const field = await look(() => /拠点/.test(document.querySelector('.mod-no')?.textContent || '')); await tap('.inv-raid .ms[data-k="mz"]'); await tap('.inv-raid .mr [data-a="m-fit"]'); await shot('field');
  check(D + 'raid: barrels wait for the hub, a muzzle goes on', field && await look(() => { const g = window.__fog.G.raid.player.inv.primary; return !!(g.p && g.p.mz); }));
  await tap('.ip-mod [data-a="p-close"]');
  // ---- body panel in the raid, opened as the HUD does: what the quick button would take comes first, it takes its time, it can be stopped
  await look(() => {
    const T = window.__inv, R = window.__fog.G.raid, pl = R.player, b = pl.body; T.L.InvUI.close();
    pl.inv.pockets.items = []; for (const id of ['bandage', 'medkit', 'food_can'].concat(Object.keys(T.ITEMS).filter((k) => T.ITEMS[k].use?.bl === 2).slice(0, 1))) if (T.ITEMS[id]) T.I.autoPlace(pl.inv.pockets, T.U.newItem(id));
    b.heavy.legL = 1; b.hp.legL = 12; b.hp.chest = 30; b.water = 20; R.onInventoryChanged(); T.L.InvUI.showBody(R);
  });
  await wait(400); await shot('raidbody');
  const rb = await look(async () => { const { healPick } = await import('/js/raid/player.js'), T = window.__inv, pl = window.__fog.G.raid.player, f = document.querySelector('.inv-raid .ip-body'); return { open: !!f, same: f && f.querySelector('.bh')._it === healPick(pl).it, need: f && f.querySelector('.bd-need').textContent, wide: T.wide(), small: T.small() }; });
  check(D + 'body in the raid: the first proposal is that of the quick button', rb.open && rb.same && /大出血/.test(rb.need) && !rb.wide.length && !rb.small.length, rb);
  await tap('.bh'); await wait(200);
  const going = await look(() => ({ heal: !!window.__fog.G.raid.player.heal, foot: !document.querySelector('.bd-use').hidden }));
  await tap('[data-a="p-stop"]'); await wait(60); const stopped = await look(() => !window.__fog.G.raid.player.heal && window.__fog.G.raid.player.body.heavy.legL === 1);
  await tap('.bh'); await page.waitForFunction(() => !window.__fog.G.raid.player.heal, null, { timeout: 9000 }); await wait(300);
  check(D + 'using it takes its time, can be stopped, and stops the bleeding when it is done', going.heal && going.foot && stopped && await look(() => !window.__fog.G.raid.player.body.heavy.legL && !document.querySelector('.bd-p.heavy')), { going, stopped });
  await look(() => { const T = window.__inv, R = window.__fog.G.raid, pl = R.player, b = pl.body; Object.assign(b.hp, b.max); b.light = {}; b.heavy = {}; b.frac = {}; b.water = b.energy = 100; pl.stamina = 100; T.I.autoPlace(pl.inv.backpack.g, T.U.newItem('medkit')); R.onInventoryChanged(); }); await wait(400);
  await look(() => { const p = window.__fog.G.raid.player.body; Object.assign(p.hp, p.max); p.water = p.energy = 100; }); await tap('.bh'); await wait(100); await shot('well');
  check(D + 'a healthy runner uses nothing up, and is told why', await look(() => !window.__fog.G.raid.player.heal && /必要ない/.test(document.querySelector('.inv-msg').textContent) && (() => { const m = document.querySelector('.inv-msg').getBoundingClientRect(), e = document.elementFromPoint(m.left + m.width / 2, m.top + m.height / 2); return !!e && !!document.querySelector('.inv-msg.on') && m.top >= 0 && m.bottom <= innerHeight; })()), await look(() => [!!window.__fog.G.raid.player.heal, document.querySelector('.inv-msg').textContent, document.querySelectorAll('.bh').length]));
  await tap('.ip-body [data-a="p-close"]'); await wait(100);
  check(D + 'opened from the HUD, the × leads back into the raid', await look(() => !window.__inv.L.InvUI.isOpen()));
  // ---- the back gesture of a phone does what Escape does, and never leaves a raid (a CloseWatcher takes it)
  if (await look(() => typeof CloseWatcher !== 'undefined')) {
    const back = async () => { await look(() => { const w = window.__back.pop(); if (w) w.requestClose(); }); await wait(250); return look(() => [!!document.querySelector('.icard'), window.__inv.L.InvUI.isOpen(), !!document.querySelector('#modal.on'), document.querySelector('.tc-layer').classList.contains('is-touch')].map(Number).join('')); };
    await look(() => window.__inv.L.InvUI.openRaid(window.__fog.G.raid)); await wait(200); await tap('.inv-raid .is-primary .ii'); await wait(350);
    const steps = [await look(() => Number(!!document.querySelector('.icard')))]; for (let i = 0; i < 4; i++) steps.push(await back());
    check(D + 'the back gesture closes the card, the bags, opens the pause menu and closes it; the touch controls stay', steps.join() === '1,0101,0001,0011,0001', steps);
  }
  await page.goto('http://127.0.0.1:' + port + '/?dev=1&scene=hub&seed=7'); await page.waitForFunction(() => window.__fog && window.__fog.G.profile);
  const cards = await look(everyCard, [ALL.findIndex((s) => s[0] === W && s[1] === H), ALL.length]);
  check(D + 'the cards of ' + cards.n + ' items: every value in full, nothing under the ×', cards.n > 500 && !cards.bad.length, [cards.bad.length, ...cards.bad.slice(0, 6)]);
  // the screen is turned while a card is open, and turned back
  const turned = [];
  for (const id of ['aux_neckband', 'vest_plate', 'ar_kestrel', 'st_t_dawn']) {
    await look((i) => window.__inv.card(i), id);
    for (const [w, h] of [[H, W], [W, H]]) { await page.setViewportSize({ width: w, height: h }); await wait(200); let f = await look(() => window.__inv.fault()); if (f) { await wait(800); f = await look(() => window.__inv.fault()); } if (f) turned.push(w + 'x' + h + ' ' + id + ' ' + f); }
  }
  check(D + 'a card that is open when the screen is turned shows every value in full', !turned.length, turned);
  // A tall, narrow phone stacks the two panes. Wait in the gap on the way up from the stash,
  // then at each edge of the equipment pane. Only the pauses at the edges should scroll that pane.
  if (W === 320 && H === 568) {
    await page.reload(); await page.waitForFunction(() => window.__fog?.G.profile);
    await look(setup);
    await look(() => {
      const T = window.__inv, s = T.L.__invTest.look;
      s.query = T.ammo.name; s.list = false; T.L.InvUI.refresh();
    });
    await wait(350);
    const from = await look(() => window.__inv.item(window.__inv.ammo.id));
    const col = '.inv-hub .inv-self', r = await page.locator(col).boundingBox(), x = r.x + r.width / 2;
    const before = await look(() => window.__inv.units());
    await touch('touchStart', ...from); await page.waitForSelector('.inv-ghost.on');
    await touch('touchMove', x, r.y + r.height + 60); await wait(500);
    const gap = await look((sel) => {
      const sc = document.querySelector(sel), g = document.querySelector('.inv-ghost.on').getBoundingClientRect();
      return { outside: g.top > sc.getBoundingClientRect().bottom, moved: sc.scrollTop };
    }, col);
    check(D + 'holding an item between panes leaves the gun in place', gap.outside && !gap.moved, gap);
    await touch('touchMove', x, r.y + r.height - 8);
    await page.waitForFunction((sel) => document.querySelector(sel).scrollTop > 25, col, { timeout: 5000 });
    await touch('touchMove', x, r.y + 4);
    await page.waitForFunction((sel) => document.querySelector(sel).scrollTop === 0, col, { timeout: 5000 });
    check(D + 'holding at the bottom and then the top scrolls both ways', await look(() => !!document.querySelector('.inv-ghost.on')));
    // The preview now reaches the lowest row but the finger is still below the pane.
    await touch('touchMove', x, r.y + r.height + 24); await wait(500);
    const hover = await look((sel) => {
      const sc = document.querySelector(sel), g = document.querySelector('.inv-ghost.on').getBoundingClientRect();
      return { inside: g.top + g.height / 2 < sc.getBoundingClientRect().bottom, moved: sc.scrollTop };
    }, col);
    check(D + 'the lifted item alone cannot start a scroll', hover.inside && !hover.moved, hover);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] }); await wait(250);
    check(D + 'cancelling after scrolling keeps every item', await look(() => window.__inv.units()) === before && !await look(() => !!document.querySelector('.inv-ghost.on')));
  }
  check(D + 'no errors', !errors.length, errors.slice(0, 3));
  await ctx.close();
}

const server = spawn(process.execPath, [path.join(root, 'tools/serve.mjs'), String(port)], { stdio: ['ignore', 'pipe', 'inherit'] });
let browser;
try {
  await Promise.race([once(server.stdout, 'data'), once(server, 'exit').then(() => { throw new Error('server stopped'); })]);
  browser = await chromium.launch();
  const one = (s) => run(browser, ...s).catch((e) => check('[' + s.join('x') + '] runs to the end', false, e.message.split('\n').slice(0, 2)));
  for (let i = 0; i < SIZES.length; i += 2) await Promise.all(SIZES.slice(i, i + 2).map(one));   // two at a time
} finally { if (browser) await browser.close(); server.kill(); }
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
