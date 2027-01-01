// End-to-end test for the 隠れ家 (hideout) hub tab on emulated phones (portrait 390×844, landscape 844×390 and
// 667×375): the 7-tab bar fits, modules are built through the real buttons and confirm dialog with a dev-given budget,
// the 通信室 reports on the 出撃 tab, one bench craft, a drift-net catch after a raid is collected, the med-bay max HP reaches the raid HUD, and the 4×3
// safe pouch lays out in the in-raid inventory and the hub stash; 取引 → ガラクタ一括売却 keeps what the next
// module levels need and asks only when nothing else is left. On a desktop viewport a mouse drag of the equipped
// rifle and vest onto the 4×3 pouch is refused (raid overlay and hub), and with 医務室 Lv2 the bandage card shows the
// shortened use time. Pre-installed Playwright Chromium; never runs `playwright install`. Needs ?dev (window.__fog).
// Usage: node tests/hideout.e2e.mjs [--port=8994] [--shots] [--keep]   (PASS/FAIL per check; exit 1 on failure)
//   --shots  writes .shots/hideout-<device>-<step>.png
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const { chromium } = createRequire(import.meta.url)('playwright'); // global install: ESM import ignores NODE_PATH

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const opt = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => {
  const i = a.indexOf('=');
  return i < 0 ? [a.slice(2), true] : [a.slice(2, i), a.slice(i + 1)];
}));
const PORT = Number(opt.port || 8994);
const BASE = `http://localhost:${PORT}/index.html?dev=1`;
const SHOTS = path.join(ROOT, '.shots');
if (opt.shots) fs.mkdirSync(SHOTS, { recursive: true });
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const DEVICES = [
  ['portrait', { width: 390, height: 844 }],
  ['landscape', { width: 844, height: 390 }],
  ['se-landscape', { width: 667, height: 375 }],
];

let fails = 0, passes = 0;
function check(name, ok, detail) {
  if (ok) passes++; else fails++;
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail !== undefined && detail !== '' ? '  [' + detail + ']' : ''));
  return !!ok;
}

async function up(url) { try { const r = await fetch(url); return r.ok; } catch (e) { return false; } }
let server = null;
if (!(await up(BASE))) {
  server = spawn(process.execPath, [path.join(ROOT, 'tools/serve.mjs'), String(PORT)], { cwd: ROOT, stdio: 'ignore' });
  for (let i = 0; i < 50 && !(await up(BASE)); i++) await new Promise((r) => setTimeout(r, 100));
}
const browser = await chromium.launch();

const frames = (page, n = 3) => page.evaluate((k) => new Promise((res) => { let i = 0; const f = () => (++i >= k ? res() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
const waitFor = async (page, fn, arg, ms = 8000) => { try { await page.waitForFunction(fn, arg, { timeout: ms }); return true; } catch (e) { return false; } };
const prof = (page, fn) => page.evaluate(`(${fn})(window.__fog.G.profile)`);
const stashCount = (page, id) => page.evaluate((i) => {
  let c = 0;
  const walk = (g) => { for (const e of g.items) { if (e.it.id === i && !e.it.issued) c += e.it.n || 1; if (e.it.g) walk(e.it.g); } };
  walk(window.__fog.G.profile.stash);
  return c;
}, id);

/** The pane shows one module at a time: choose it in the list beside it. */
const showModule = (page, mod) => page.evaluate((m) => { const b = document.querySelector('.ho-mod[data-id="' + m + '"]'); if (b.getAttribute('aria-selected') !== 'true') b.click(); }, mod);

/** Tap a module's build/upgrade button and accept the confirm dialog. Returns the module level afterwards. */
async function build(page, mod) {
  await showModule(page, mod);
  const before = await prof(page, `(p) => p.hideout.${mod}`);
  await page.tap(`.ho-card[data-mod="${mod}"] [data-act="up"]`);
  if (!(await waitFor(page, () => !!document.querySelector('#modal.on .btn.primary'), null, 3000))) return -1;
  await page.tap('#modal.on .btn.primary');
  await waitFor(page, (a) => window.__fog.G.profile.hideout[a[0]] > a[1], [mod, before], 3000);
  await page.waitForTimeout(420);        // the second half of a double tap is eaten where a dialog has just closed (js/ui/dialog.js): press again no faster than people do
  return prof(page, `(p) => p.hideout.${mod}`);
}

try {
  for (const [tag, viewport] of DEVICES) {
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, isMobile: true, hasTouch: true, userAgent: UA });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push('pageerror: ' + (e.stack || e.message).split('\n').slice(0, 3).join(' | ')));
    page.on('console', (m) => { if (m.type() === 'error') errors.push('console.error: ' + m.text().slice(0, 300)); });
    const shot = async (name) => {   // toasts from the quick test taps are hidden so the layout is visible
      if (!opt.shots) return;
      await page.evaluate(() => { const t = document.getElementById('toasts'); if (t) t.style.visibility = 'hidden'; });
      await page.screenshot({ path: path.join(SHOTS, `hideout-${tag}-${name}.png`) });
      await page.evaluate(() => { const t = document.getElementById('toasts'); if (t) t.style.visibility = ''; });
    };
    const D = `[${tag}]`;

    await page.goto(BASE, { waitUntil: 'load' });
    if (!check(D + ' boots', await waitFor(page, () => window.__fogBooted === true && !!window.__fog))) { await ctx.close(); continue; }
    // dev-given budget: a fresh profile at Lv 10 with 2M CR and the cost items in the stash
    await page.evaluate(() => {
      const F = window.__fog;
      F.reset();
      const p = F.G.profile;
      p.flags.tutorial = false;
      p.credits = 2000000; p.xp = 32000; p.level = 10;
      for (const [id, n] of [['j_bolts', 6], ['j_wires', 7], ['j_tape', 2], ['bandage', 3], ['v_radio', 1], ['v_docs', 1], ['v_board', 1],
        ['v_ring', 2], ['v_drive', 1], ['v_goldbar', 1], ['v_fogvial', 1]]) F.give(id, n);
      try { localStorage.setItem('fogline.hubTab', 'deploy'); } catch (e) { /* ignore */ }
      F.App.show('hub', 'deploy');
    });
    await waitFor(page, () => window.__fog.G.screen === 'hub');
    await page.waitForTimeout(300);

    // ---- tab bar: 7 tabs, all inside the bar, no scrolling, ~44 px tap targets, labels not clipped
    const tb = await page.evaluate(() => {
      const nav = document.querySelector('.hub-tabs');
      const r = nav.getBoundingClientRect();
      const tabs = [...nav.querySelectorAll('.hub-tab')].map((b) => {
        const q = b.getBoundingClientRect(), lab = b.querySelector('span');
        return { id: b.dataset.tab, x: q.x, y: q.y, w: q.width, h: q.height, lw: lab.scrollWidth, lh: lab.getBoundingClientRect().bottom };
      });
      return {
        ids: tabs.map((t) => t.id).join(','), over: nav.scrollHeight > nav.clientHeight + 1 || nav.scrollWidth > nav.clientWidth + 1,
        inside: tabs.every((t) => t.x >= r.x - 1 && t.y >= r.y - 1 && t.x + t.w <= r.right + 1 && t.y + t.h <= r.bottom + 1),
        minH: Math.round(Math.min(...tabs.map((t) => t.h))), minW: Math.round(Math.min(...tabs.map((t) => t.w))),
        clipped: tabs.filter((t) => t.lw > t.w).map((t) => t.id).join(','),
        old: ['deploy', 'stash', 'trade', 'tasks', 'records', 'settings'].every((id) => !!document.querySelector('.hub-tab[data-tab="' + id + '"]')),
      };
    });
    check(D + ' tab bar has 7 tabs incl. 隠れ家, old selectors intact', tb.ids === 'deploy,stash,hideout,trade,tasks,records,settings' && tb.old, tb.ids);
    check(D + ' tab bar: no overflow, every tab inside the bar', !tb.over && tb.inside, JSON.stringify({ over: tb.over, inside: tb.inside }));
    check(D + ' tab bar: tap targets >= 44 px, labels not clipped', tb.minH >= 44 && tb.minW >= 44 && !tb.clipped, `min ${tb.minW}x${tb.minH}` + (tb.clipped ? ' clipped ' + tb.clipped : ''));
    const badge = await page.evaluate(() => { const b = document.querySelector('.hub-tab[data-tab="hideout"] .hub-badge'); return b && !b.hidden ? b.textContent : ''; });
    check(D + ' 隠れ家 badge counts the six modules ready to build', Number(badge) === 6, badge);

    // ---- open the tab
    await page.tap('.hub-tab[data-tab="hideout"]');
    check(D + ' 隠れ家 tab opens with the six modules and the card of one', await waitFor(page, () => document.querySelectorAll('.hub-pane[data-pane="hideout"]:not([hidden]) .ho-mod').length === 6 && document.querySelectorAll('.ho-card').length === 1, null, 3000));
    const title = await page.evaluate(() => document.querySelector('.hub-title').textContent);
    check(D + ' header title', title === '隠れ家', title);
    const ov = await page.evaluate(() => { const el = document.querySelector('.hub-pane[data-pane="hideout"]'); return { sw: el.scrollWidth, cw: el.clientWidth }; });
    check(D + ' pane has no horizontal overflow', ov.sw <= ov.cw + 1, JSON.stringify(ov));
    await shot('1-tab');

    // ---- build 作業台 (exact cost), craft once
    const cr0 = await prof(page, '(p) => p.credits');
    const bolts0 = await stashCount(page, 'j_bolts');
    check(D + ' 作業台 built through 設置する + confirm', (await build(page, 'bench')) === 1);
    check(D + ' 作業台 cost 15,000 CR + ボルト×2', cr0 - (await prof(page, '(p) => p.credits')) === 15000 && bolts0 - (await stashCount(page, 'j_bolts')) === 2);
    const a9 = await stashCount(page, 'a9_fmj');
    const cr1 = await prof(page, '(p) => p.credits');
    await showModule(page, 'bench');
    const fee = await page.evaluate(() => Number(document.querySelector('[data-act="craft"][data-id="r_a9"] .num').textContent.replace(/[^\d]/g, '')));
    await page.tap('[data-act="craft"][data-id="r_a9"]');
    await frames(page, 2);
    const paid = cr1 - (await prof(page, '(p) => p.credits'));
    check(D + ' craft: 9mm FMJ ×30 into the stash for ボルト + 銅線 + the fee on the button (200 CR, 0.5 % less for what building the bench has taught)',
      (await stashCount(page, 'a9_fmj')) - a9 === 30 && paid === fee && paid === 199, JSON.stringify({ paid, fee }));
    // ---- 漂着網, 医務室, 金庫 ×3
    check(D + ' 漂着網 built', (await build(page, 'net')) === 1);
    check(D + ' 医務室 built', (await build(page, 'med')) === 1);
    // ---- 通信室: its card and the 出撃 tab say the same about the next raid, and with every level a little more
    check(D + ' 通信室 built', (await build(page, 'comms')) === 1);
    const intel = await page.evaluate(async () => {
      const { commsIntel } = await import('./js/game/intel.js'), { G, App } = window.__fog, p = G.profile, bad = [];
      const say = (sel) => document.querySelector(sel).textContent.replace(/\u00a0/g, ' ');
      for (const lv of [1, 2, 3]) {
        p.hideout.comms = lv;
        App.show('hub', { tab: 'hideout', id: 'comms' });
        const card = say('.ho-card[data-mod="comms"] .dp-facts');
        App.show('hub', 'deploy');
        const facts = say('.hub-pane[data-pane="deploy"] .dp-facts'), go = say('.dp-go'), c = commsIntel(p, p.flags.map);
        const want = (from, where, text, words) => { if (where.includes(words) !== lv >= from) bad.push(`Lv ${lv} ${text}: 「${words}」 ${lv >= from ? 'is missing' : 'comes too early'}`); };
        want(1, card, 'card', c.radioZone + '付近で電波');
        want(1, facts, '出撃', '受信機は' + c.radioZone);
        want(1, facts, '出撃', c.forecast);
        want(1, go, 'button', c.forecast);
        want(2, card, 'card', c.cond.label + 'で確定');
        want(2, facts, '出撃', c.cond.label + '（確定）');
        if (c.dropAt != null) { want(2, card, 'card', '残り' + c.dropLeftText); want(2, facts, '出撃', '物資箱は残り' + c.dropLeftText); }
        if (!c.chanceExtracts.length) bad.push('no exit to report on');
        for (const e of c.chanceExtracts) { want(3, card, 'card', e.name + (e.open ? '開放' : '閉鎖')); want(3, facts, '出撃', e.name + (e.open ? 'は開放' : 'は閉鎖')); }
      }
      p.hideout.comms = 1;
      App.show('hub', 'hideout');
      return bad;
    });
    check(D + ' 通信室: at every level its card and the 出撃 tab give the same report', !intel.length, intel.join(' | '));
    // 漂着網 Lv 2 → 3 asks for the tallest goods (大容量バッテリー, 携帯無線機)
    const tall = await page.evaluate(async () => {
      const { G, App } = window.__fog, lv = G.profile.hideout.net;
      G.profile.hideout.net = 2; App.show('hub', { tab: 'hideout', id: 'net' });
      const imgs = [...document.querySelectorAll('.ho-card[data-mod="net"] .ho-ci-ic > *')];
      await Promise.all(imgs.map((e) => e.decode?.().catch(() => {})));
      const out = imgs.filter((e) => { const r = e.getBoundingClientRect(), q = e.closest('.ho-ci').getBoundingClientRect(); return r.top < q.top - 1 || r.bottom > q.bottom + 1; }).length;
      G.profile.hideout.net = lv; App.show('hub', 'hideout');
      return [imgs.length, out];
    });
    check(D + ' 漂着網: the pictures of the materials stay in their rows', tall[0] >= 2 && !tall[1], JSON.stringify(tall));
    let safeLv = 0;
    for (let i = 0; i < 3; i++) safeLv = await build(page, 'safe');
    const pouch = await prof(page, '(p) => [p.loadout.pouch.w, p.loadout.pouch.h, p.hideout.safe].join()');
    check(D + ' 金庫 Lv3 → safe pouch 4×3', safeLv === 3 && pouch === '4,3,3', pouch);
    await page.evaluate(() => { const el = document.querySelector('.hub-pane[data-pane="hideout"]'); el.scrollTop = 0; });
    await frames(page, 2);
    await shot('2-built');
    // a refused upgrade explains itself (no materials for 作業台 Lv2)
    await showModule(page, 'bench');
    await page.tap('.ho-card[data-mod="bench"] [data-act="up"]', { force: true }); // aria-disabled: still tappable, explains why
    const toast = await waitFor(page, () => [...document.querySelectorAll('#toasts *')].some((t) => /足りない物/.test(t.textContent)), null, 2000);
    check(D + ' refused upgrade shows 足りない物 and opens no dialog', toast && !(await page.evaluate(() => !!document.querySelector('#modal.on'))));
    await page.evaluate(() => { const el = document.querySelector('.ho-card[data-mod="bench"] .ho-sub'); if (el) el.scrollIntoView({ block: 'start' }); });
    await frames(page, 2);
    await shot('3-bench');

    // ---- raid: med-bay HP in the HUD, the 4×3 pouch in the raid inventory, then extract → a drift-net catch
    await page.evaluate(() => window.__fog.App.startRaid({ skipChecks: true }));
    if (check(D + ' raid starts', await waitFor(page, () => window.__fog.G.screen === 'raid' && !!window.__fog.G.raid))) {
      await page.evaluate(() => window.__fog.god(true));
      await page.waitForTimeout(700);
      const hp = await page.evaluate(() => ({ max: window.__fog.G.raid.player.maxHp, hp: window.__fog.G.raid.player.hp, hud: (document.querySelector('.hs-hp') || {}).textContent }));
      check(D + ' 医務室 Lv1: raid player 331 HP (seven parts +10%), HUD shows it', hp.max === 331 && hp.hp === 331 && String(hp.hud).trim() === '331', JSON.stringify(hp));
      await page.evaluate(() => window.__fog.InvUI.openRaid(window.__fog.G.raid));
      await page.waitForTimeout(400);
      const inv = await page.evaluate(() => {
        const g = document.querySelector('#inv-overlay .igw-pouch .ig');
        const col = document.querySelector('#inv-overlay .inv-carried');
        const body = document.querySelector('#inv-overlay .inv-body');
        if (!g || !col || !body) return null;
        const a = g.getBoundingClientRect(), c = col.getBoundingClientRect();
        return { w: Math.round(a.width), h: Math.round(a.height), inCol: a.left >= c.left - 1 && a.right <= c.right + 1, bodyOver: body.scrollWidth > body.clientWidth + 1, vw: innerWidth, right: Math.round(a.right) };
      });
      check(D + ' raid inventory: 4×3 pouch inside the carried column, no sideways overflow',
        !!inv && inv.inCol && !inv.bodyOver && inv.right <= inv.vw && Math.abs(inv.w / inv.h - 4 / 3) < 0.08, JSON.stringify(inv));
      await shot('4-raid-inv');
      await page.evaluate(() => window.__fog.InvUI.close());
      // the net only catches after 2+ minutes in a raid: skip the clock forward, then extract
      await page.evaluate(() => { window.__fog.G.raid.t = 150; window.__fog.extract(); });
      if (check(D + ' extract → result', await waitFor(page, () => window.__fog.G.screen === 'result', null, 8000))) {
        await page.waitForTimeout(900);
        const net = await page.evaluate(() => { const el = document.querySelector('#scr-result .rs-net'); return el ? el.textContent : ''; });
        check(D + ' result screen lists the drift-net catch', /漂着網/.test(net), net.slice(0, 60));
        await shot('5-result');
      }
      await page.evaluate(() => window.__fog.App.show('hub'));
      await waitFor(page, () => window.__fog.G.screen === 'hub');
      await page.waitForTimeout(300);
    }
    const tray = await prof(page, '(p) => p.hideout.tray.map((it) => it.id)');
    check(D + ' tray holds one catch, hub reopens on 隠れ家', tray.length === 1 && await page.evaluate(() => !document.querySelector('.hub-pane[data-pane="hideout"]').hidden), tray.join());
    await page.evaluate(() => { const el = document.querySelector('.ho-trayw'); if (el) el.scrollIntoView({ block: 'center' }); });
    await frames(page, 2);
    await shot('6-tray');
    if (tray.length) {
      const before = await stashCount(page, tray[0]);
      await page.tap('.ho-trayw [data-act="take"]');
      await frames(page, 2);
      check(D + ' 回収 moves the catch into the stash', (await prof(page, '(p) => p.hideout.tray.length')) === 0 && (await stashCount(page, tray[0])) === before + 1);
    }

    // ---- hub stash: the 4×3 pouch lays out
    await page.tap('.hub-tab[data-tab="stash"]');
    await page.waitForTimeout(500);
    const st = await page.evaluate(() => {
      const g = document.querySelector('.hub-stash .igw-pouch .ig');
      const pane = document.querySelector('.hub-stash');
      if (!g) return null;
      const a = g.getBoundingClientRect(), r = pane.getBoundingClientRect();
      return { w: Math.round(a.width), h: Math.round(a.height), inside: a.left >= r.left - 1 && a.right <= r.right + 1, over: pane.scrollWidth > pane.clientWidth + 1 };
    });
    check(D + ' hub stash: 4×3 pouch inside the pane', !!st && st.inside && !st.over && Math.abs(st.w / st.h - 4 / 3) < 0.08, JSON.stringify(st));
    await page.evaluate(() => { const el = document.querySelector('.hub-stash .igw-pouch'); if (el) el.scrollIntoView({ block: 'center' }); });
    await frames(page, 2);
    await shot('7-stash');

    // ---- deploy tab: the loadout card's mini pouch grid is 4×3 and fits
    await page.tap('.hub-tab[data-tab="deploy"]');
    await page.waitForTimeout(400);
    const dp = await page.evaluate(() => {
      const g = document.querySelector('.hub-pane[data-pane="deploy"] .mg.pouch');
      const card = document.querySelector('.hub-pane[data-pane="deploy"] .dp-lo');
      if (!g || !card) return null;
      const a = g.getBoundingClientRect(), c = card.getBoundingClientRect();
      return { cols: g.dataset.cols, rows: g.dataset.rows, inside: a.left >= c.left - 1 && a.right <= c.right + 1 };
    });
    check(D + ' deploy tab: 4×3 safe pouch inside the loadout card', !!dp && dp.cols === '4' && dp.rows === '3' && dp.inside, JSON.stringify(dp));
    await page.evaluate(() => { const el = document.querySelector('.hub-pane[data-pane="deploy"] .mg.pouch'); if (el) el.scrollIntoView({ block: 'center' }); });
    await frames(page, 2);
    await shot('8-deploy');

    // ---- 取引 → 売る → ガラクタ一括売却: with 作業台/漂着網/医務室 at Lv1 the next levels need 銅線×3 and
    // テープ×4. A tap sells the surplus with no dialog and keeps those (the toast says so); once only that reserve is
    // left, a tap asks first, cancel keeps it, 売る sells it. Start from a known junk set (the net catch may add some).
    await page.evaluate(() => {
      const F = window.__fog, J = ['j_bolts', 'j_wires', 'j_tape'];
      const strip = (g) => { g.items = g.items.filter((e) => !J.includes(e.it.id)); for (const e of g.items) if (e.it.g) strip(e.it.g); };
      strip(F.G.profile.stash);
      F.G.profile.hideout.store = 1;   // the first 倉庫の棚 would want all of the bolts and wires for itself
      F.G.profile.board.slots.forEach((e, i) => { e.id = 'nt.' + ['anyone', 'steps', 'hush'][i] + '.port.3.a'; });   // no notice wants the wires
      for (const [id, n] of [['j_bolts', 3], ['j_wires', 4], ['j_tape', 2]]) F.give(id, n);
    });
    await page.tap('.hub-tab[data-tab="trade"]');
    await page.waitForTimeout(300);
    await page.tap('.hub-pane[data-pane="trade"] [data-act="mode"][data-v="sell"]');
    await page.waitForTimeout(200);
    const junkN = async () => [await stashCount(page, 'j_bolts'), await stashCount(page, 'j_wires'), await stashCount(page, 'j_tape')].join();
    const credits = () => page.evaluate(() => window.__fog.G.profile.credits);
    const junkBtn = () => page.evaluate(() => {
      const b = document.querySelector('.hub-pane[data-pane="trade"] [data-act="selljunk"]');
      const r = b && b.getBoundingClientRect(), pane = document.querySelector('.hub-pane[data-pane="trade"]').getBoundingClientRect();
      return b ? { t: b.textContent, v: Number(((b.querySelector('.num') || {}).textContent || '').replace(/\D/g, '')), dis: b.disabled,
        inside: r.left >= pane.left - 1 && r.right <= pane.right + 1, h: Math.round(r.height) } : null;
    });
    const jb0 = await junkBtn();
    check(D + ' 売る: ガラクタ一括売却 inside the pane, ≥ 44 px, value of the surplus', !!jb0 && /^ガラクタ一括売却/.test(jb0.t) && !jb0.dis && jb0.inside && jb0.h >= 44 && jb0.v > 0, JSON.stringify(jb0));
    await shot('10-trade-sell');
    const crA = await credits();
    await page.tap('.hub-pane[data-pane="trade"] [data-act="selljunk"]');
    const kept = await waitFor(page, () => [...document.querySelectorAll('#toasts .toast')].some((t) => /銅線の束 ×3/.test(t.textContent) && /ダクトテープ ×2/.test(t.textContent) && /隠れ家用に残した/.test(t.textContent)), null, 3000);
    const modal1 = await page.evaluate(() => !!document.querySelector('#modal.on'));
    if (opt.shots) { await page.waitForTimeout(300); await page.screenshot({ path: path.join(SHOTS, `hideout-${tag}-10-selljunk-toast.png`) }); }   // toast faded in
    const crB = await credits(), j1 = await junkN();
    check(D + ' まとめて売る: no dialog, sells the surplus, keeps 銅線×3 + テープ×2 and the toast names them',
      kept && !modal1 && j1 === '0,3,2' && crB - crA === jb0.v, JSON.stringify({ kept, modal1, junk: j1, gain: crB - crA, shown: jb0.v }));
    const jb1 = await junkBtn();
    await page.tap('.hub-pane[data-pane="trade"] [data-act="selljunk"]');
    const ask = await waitFor(page, () => /銅線の束 ×3/.test((document.querySelector('#modal.on') || {}).textContent || '') && /隠れ家の強化に必要です。/.test(document.querySelector('#modal.on').textContent), null, 3000);
    if (ask) { await page.waitForTimeout(300); await shot('11-selljunk-ask'); await page.tap('#modal.on .btn.ghost'); }
    await page.waitForTimeout(420);
    check(D + ' only the reserve left: the tap asks (隠れ家の強化に必要です。) and cancel keeps it', ask && (await junkN()) === '0,3,2' && (await credits()) === crB, JSON.stringify(jb1));
    await page.tap('.hub-pane[data-pane="trade"] [data-act="selljunk"]');
    const ask2 = await waitFor(page, () => !!document.querySelector('#modal.on .btn.primary'), null, 3000);
    if (ask2) await page.tap('#modal.on .btn.primary');
    await page.waitForTimeout(250);
    const crK = await credits();
    const jb2 = await junkBtn();
    check(D + ' …and 売る sells it; the button is disabled with no junk left', ask2 && (await junkN()) === '0,0,0' && crK - crB === jb1.v && jb2 && jb2.dis, '+' + (crK - crB) + ' CR');

    // ---- a quick deploy-and-extract (< 2 min) brings nothing and the result screen says why
    await page.evaluate(() => window.__fog.App.startRaid({ skipChecks: true }));
    if (await waitFor(page, () => window.__fog.G.screen === 'raid' && !!window.__fog.G.raid)) {
      await page.waitForTimeout(400);
      await page.evaluate(() => window.__fog.extract());
      if (await waitFor(page, () => window.__fog.G.screen === 'result', null, 8000)) {
        await page.waitForTimeout(700);
        const off = await page.evaluate(() => { const el = document.querySelector('#scr-result .rs-net.off'); return el ? el.textContent : ''; });
        check(D + ' short raid: no catch, result explains (2分未満)', /2分未満/.test(off) && (await prof(page, '(p) => p.hideout.tray.length')) === 0, off);
        await shot('9-result-short');
      } else check(D + ' short raid reaches the result', false);
      await page.evaluate(() => window.__fog.App.show('hub'));
      await waitFor(page, () => window.__fog.G.screen === 'hub');
    } else check(D + ' short raid starts', false);

    const err = await page.evaluate(() => { const e = document.getElementById('err'); return e && !e.hidden ? e.textContent : ''; });
    check(D + ' no page/console errors, no error banner', !errors.length && !err, errors.slice(0, 3).join(' | ') + err);
    await ctx.close();
  }

  // ---- desktop mouse drag: the equipped rifle and vest never go into the 4×3 safe pouch (raid overlay and hub),
  // so a death still takes them
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push('pageerror: ' + (e.stack || e.message).split('\n').slice(0, 3).join(' | ')));
    page.on('console', (m) => { if (m.type() === 'error') errors.push('console.error: ' + m.text().slice(0, 300)); });
    const D = '[desktop]';
    /** Mouse drag from the first match of `from` onto the top-left cell of the first match of `to`. */
    const drag = async (from, to) => {
      const a = await page.locator(from).first().boundingBox(), b = await page.locator(to).first().boundingBox();
      if (!a || !b) return false;
      await page.mouse.move(a.x + 12, a.y + 12);
      await page.mouse.down();
      for (let i = 1; i <= 10; i++) { await page.mouse.move(a.x + 12 + (b.x + 8 - a.x - 12) * i / 10, a.y + 12 + (b.y + 8 - a.y - 12) * i / 10); await page.waitForTimeout(16); }
      await page.waitForTimeout(100);
      await page.mouse.up();
      await page.waitForTimeout(250);
      return true;
    };
    /** Click the first item `id` under `root` (one click opens its card) and read the card's 使用時間 row ('…[cut]' when the value does not fit). */
    const cardTime = async (root, id) => {
      const at = await page.evaluate(([r, i]) => {
        const el = [...document.querySelectorAll(r + ' .ii')].find((e) => e._it && e._it.id === i && e.offsetParent !== null);
        if (!el) return null;
        el.scrollIntoView({ block: 'center' });
        const q = el.getBoundingClientRect();
        return { x: q.x + q.width / 2, y: q.y + q.height / 2 };
      }, [root, id]);
      if (!at) return 'no ' + id;
      await page.mouse.click(at.x, at.y);
      await waitFor(page, ([r, i]) => { const c = document.querySelector(r + ' .icard'); return !!c && (!c._it || c._it.id === i); }, [root, id], 2000);   // the inspector shows the last item until this one is chosen
      const t = await page.evaluate((r) => {
        const row = [...document.querySelectorAll(r + ' .icard .icard-st > div')].find((d) => (d.querySelector('dt') || {}).textContent === '使用時間');
        const dd = row && row.querySelector('dd');
        return dd ? dd.textContent + (dd.scrollWidth > dd.clientWidth + 1 ? '[cut]' : '') : 'no row';
      }, root);
      await page.evaluate((r) => { const x = document.querySelector(r + ' .icard .icard-x'); if (x) x.click(); }, root);
      await page.waitForTimeout(150);
      return t;
    };
    await page.goto(BASE, { waitUntil: 'load' });
    if (check(D + ' boots', await waitFor(page, () => window.__fogBooted === true && !!window.__fog))) {
      await page.evaluate(async () => {
        const F = window.__fog;
        F.reset();
        const H = await import('./js/game/hideout.js'), U = await import('./js/game/itemutil.js');
        const p = F.G.profile;
        p.flags.tutorial = false; p.xp = 32000; p.level = 10;
        p.hideout.safe = 3; H.growPouch(p);
        p.hideout.med = 2;   // 医務室 Lv2: med use time ×0.75
        p.loadout.primary = U.newItem('ar_kestrel', { ld: { a: 'a556_fmj', n: 30 } });
        p.loadout.armor = U.newItem('vest_heavy');
        F.App.show('hub', 'deploy');
      });
      await page.waitForTimeout(300);
      await page.evaluate(() => window.__fog.App.startRaid({ skipChecks: true }));
      if (check(D + ' raid starts', await waitFor(page, () => window.__fog.G.screen === 'raid' && !!window.__fog.G.raid))) {
        await page.evaluate(() => { window.__fog.god(true); window.__fog.InvUI.openRaid(window.__fog.G.raid); });
        await page.waitForTimeout(500);
        const inv = () => page.evaluate(() => {
          const v = window.__fog.G.raid.player.inv;
          return { primary: v.primary && v.primary.id, armor: v.armor && v.armor.id, pouch: v.pouch.w + 'x' + v.pouch.h + ':' + v.pouch.items.map((e) => e.it.id).join(),
            msg: (document.querySelector('#inv-overlay .inv-msg') || {}).textContent || '' };
        });
        const dr = await drag('#inv-overlay .is-primary .ii', '#inv-overlay .igw-pouch .ig');
        let s = await inv();
        check(D + ' raid: rifle dragged onto the 4×3 pouch stays equipped, the overlay says why',
          dr && s.primary === 'ar_kestrel' && s.pouch === '4x3:' && /セーフポーチに入らない/.test(s.msg), JSON.stringify(s));
        const dv = await drag('#inv-overlay .is-armor .ii', '#inv-overlay .igw-pouch .ig');
        s = await inv();
        check(D + ' raid: vest dragged onto the pouch stays equipped', dv && s.armor === 'vest_heavy' && s.pouch === '4x3:', JSON.stringify(s));
        // 医務室 Lv2: the bandage card shows the time the heal really takes
        const real = await page.evaluate(() => {
          const R = window.__fog.G.raid, pl = R.player, e = pl.inv.pockets.items.find((x) => x.it.id === 'bandage');
          if (!e || !pl.startHeal(R, e.it)) return null;
          const t = pl.heal.total;
          pl.cancelHeal();
          return t;
        });
        const rt = await cardTime('#inv-overlay', 'bandage');
        check(D + ' raid: bandage card use time matches the 医務室 heal (1.5秒)', real === 1.5 && rt === '1.5秒（医務室 -25%）', rt + ' / heal ' + real);
        const quick = await page.evaluate(async () => {   // and what the gear adds to it
          const U = await import('./js/game/itemutil.js'), R = window.__fog.G.raid, pl = R.player, e = pl.inv.pockets.items.find((x) => x.it.id === 'bandage');
          pl.inv.rig = U.newItem('rig_medic'); pl.syncFromInv();
          await new Promise((r) => setTimeout(r, 300));
          if (!e || !pl.startHeal(R, e.it)) return null;
          const t = pl.heal.total;
          pl.cancelHeal();
          return Math.round(t * 100) / 100;
        });
        const qt = await cardTime('#inv-overlay', 'bandage');
        check(D + ' raid: with the medic rig the card and the heal are quicker alike', quick < 1.5 && qt.startsWith(quick + '秒（医務室と装備 -'), qt + ' / heal ' + quick);
        await page.evaluate(() => { window.__fog.InvUI.close(); window.__fog.die(); });
        if (check(D + ' death → result', await waitFor(page, () => window.__fog.G.screen === 'result', null, 8000))) {
          const lost = await prof(page, '(p) => [!!p.loadout.primary, !!p.loadout.armor, p.loadout.pouch.items.length].join()');
          check(D + ' the death took the rifle and the vest (pouch empty)', lost === 'false,false,0', lost);
        }
      }
      // hub 倉庫 tab: the same drag is refused with a toast
      await page.evaluate(async () => {
        const F = window.__fog, U = await import('./js/game/itemutil.js');
        F.G.profile.loadout.primary = U.newItem('ar_kestrel');
        F.App.show('hub', 'stash');
      });
      await page.waitForTimeout(700);
      const dh = await drag('.hub-stash .is-primary .ii', '.hub-stash .igw-pouch .ig');
      const hub = await page.evaluate(() => {
        const p = window.__fog.G.profile;
        return { primary: p.loadout.primary && p.loadout.primary.id, pouch: p.loadout.pouch.items.length, toast: [...document.querySelectorAll('#toasts .toast')].map((t) => t.textContent).join('|') };
      });
      check(D + ' hub: rifle dragged onto the pouch stays equipped, a toast says why', dh && hub.primary === 'ar_kestrel' && hub.pouch === 0 && /セーフポーチに入らない/.test(hub.toast), JSON.stringify(hub));
      const ht = await cardTime('.hub-stash', 'bandage');
      check(D + ' hub: bandage card shows the next raid\'s use time', ht === '1.5秒（医務室 -25%）', ht);
      if (opt.shots) {   // the card open again, for the picture
        const at = await page.evaluate(() => {
          const el = [...document.querySelectorAll('.hub-stash .ii')].find((e) => e._it && e._it.id === 'bandage');
          if (!el) return null;
          const q = el.getBoundingClientRect();
          return { x: q.x + q.width / 2, y: q.y + q.height / 2 };
        });
        if (at) { await page.mouse.click(at.x, at.y); await page.waitForTimeout(450); await page.screenshot({ path: path.join(SHOTS, 'hideout-desktop-card.png') }); }
      }
      // Two equally small objects, only one of which went out with the player.
      await page.evaluate(async () => {
        const F = window.__fog, { autoPlace } = await import('./js/game/inventory.js'), { newItem } = await import('./js/game/itemutil.js');
        F.reset();
        const p = F.G.profile;
        p.level = 10; p.xp = 32000; p.stats.raids = 10; p.flags.tutorial = false; p.flags.map = 'cape';
        p.loadout.pockets.items = []; p.loadout.backpack.g.items = [];
        autoPlace(p.loadout.pockets, newItem('key_vault'));
        F.App.show('hub', 'deploy');
      });
      check(D + ' the selected map explains the pouch rule', await waitFor(page, () =>
        document.querySelector('.dp-pouch')?.textContent.includes('持ち込み専用')));
      await page.evaluate(() => window.__fog.App.startRaid({ skipChecks: true }));
      if (check(D + ' the cape raid starts', await waitFor(page, () => window.__fog.G.raid?.map.id === 'cape'))) {
        await page.evaluate(async () => {
          const F = window.__fog, r = F.G.raid, { autoPlace } = await import('./js/game/inventory.js'), { newItem } = await import('./js/game/itemutil.js');
          F.god(true);
          autoPlace(r.player.inv.backpack.g, newItem('v_drive'));
          r.onInventoryChanged(); F.InvUI.openRaid(r);
        });
        // The grid keeps old, hidden item cells for reuse between raids.
        const find = '#inv-overlay .igw-bp .ii:not([hidden])', key = '#inv-overlay .igw-pockets .ii:not([hidden])';
        check(D + ' the drive and the key are in view', await waitFor(page, ([from, carried]) => {
          const a = document.querySelector(from), b = document.querySelector(carried);
          return a?._it?.id === 'v_drive' && b?._it?.id === 'key_vault' && a.offsetWidth > 0 && b.offsetWidth > 0;
        }, [find, key]));
        const blocked = await drag(find, '#inv-overlay .igw-pouch .ig');
        const msg = await page.evaluate(() => document.querySelector('#inv-overlay .inv-msg.on')?.textContent);
        check(D + ' the find stays in the bag, with an extraction hint', blocked && /脱出して持ち帰る/.test(msg) &&
          await prof(page, p => !p.loadout.pouch.items.length && p.loadout.backpack.g.items[0]?.it.id === 'v_drive'), msg);
        const owned = await drag(key, '#inv-overlay .igw-pouch .ig');
        check(D + ' the brought key can be secured', owned && await prof(page, p =>
          !p.loadout.pockets.items.length && p.loadout.pouch.items[0]?.it.id === 'key_vault'));
        await page.evaluate(() => { window.__fog.InvUI.close(); window.__fog.G.raid.end('mia'); });
        check(D + ' giving up keeps just the key', await waitFor(page, () => window.__fog.G.screen === 'result') &&
          await prof(page, p => !p.loadout.backpack && p.loadout.pouch.items.length === 1 && p.loadout.pouch.items[0].it.id === 'key_vault'));
      }
      const err = await page.evaluate(() => { const e = document.getElementById('err'); return e && !e.hidden ? e.textContent : ''; });
      check(D + ' no page/console errors, no error banner', !errors.length && !err, errors.slice(0, 3).join(' | ') + err);
    }
    await ctx.close();
  }
} catch (e) {
  check('test harness', false, e.stack || e.message);
} finally {
  await browser.close();
  if (server && !opt.keep) server.kill();
}

console.log(`\n${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
