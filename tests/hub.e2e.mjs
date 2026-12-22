// The hub and result screens at every window size we promise to fit: four phones on their side, one of them with the
// insets of a notch, two upright and a desktop. What must be visible without scrolling, where a tap leads, and the rules
// all screens share (text >= 11.5 px, touch targets >= 44 px, nothing cut off, overlapping or sticking out of its row).
// node tests/hub.e2e.mjs [--port=8998] [--size=844x390] [--shots]   (PASS/FAIL per check; exit 1 on failure)
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
const opt = (k) => process.argv.find((v) => v.startsWith('--' + k + '='))?.split('=')[1];
const port = Number(opt('port') || 8998);
const shots = process.argv.includes('--shots');
const dir = path.join(root, '.shots', 'hub');
if (shots) mkdirSync(dir, { recursive: true });
const SIZES = [[844, 390], [844, 390, 'notch'], [667, 375], [640, 360], [568, 320], [390, 844], [360, 640], [1280, 800]]
  .filter(([w, h]) => !opt('size') || opt('size') === w + 'x' + h);

let passes = 0, fails = 0;
function check(name, ok, detail) {
  if (ok) passes++; else fails++;
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (!ok && detail !== undefined ? '  [' + (typeof detail === 'string' ? detail : JSON.stringify(detail)) + ']' : ''));
}

/** Runs in the page: builds profiles and measures the screen. */
async function inPage() {
  const F = window.__fog, M = Object.assign({}, ...await Promise.all(['config', 'data/tasks', 'data/items', 'data/maps', 'data/signals',
    'game/profile', 'game/itemutil', 'game/inventory'].map((f) => import('./js/' + f + '.js'))));
  const vis = (el) => !!el && el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const name = (el) => el.tagName.toLowerCase() + '.' + String(el.className?.baseVal ?? el.className).trim().replace(/\s+/g, '.');
  window.__T = {
    M,
    fresh(level, credits = 20000) {
      F.reset();
      const p = F.G.profile;
      p.xp = M.XP.levels[level - 1]; p.level = level; p.credits = credits; p.stats.raids = 7;
      p.flags.tutorial = false; p.settings.tips = false; p.settings.vol = 0;
      return p;
    },
    put: (id, grid = F.G.profile.stash) => M.autoPlace(grid, M.newItem(id)),
    /** Completely on screen: no ancestor cuts it off and nothing lies on top of it. */
    shown(el) {
      if (typeof el === 'string') el = document.querySelector(el);
      if (!vis(el)) return false;
      const r = el.getBoundingClientRect(), cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2;
      const inside = (q) => r.left >= q.left - 1 && r.top >= q.top - 1 && r.right <= q.right + 1 && r.bottom <= q.bottom + 1;
      if (!inside({ left: 0, top: 0, right: innerWidth, bottom: innerHeight })) return false;
      for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
        const s = getComputedStyle(a);
        if (s.display !== 'contents' && s.overflow !== 'visible' && !inside(a.getBoundingClientRect())) return false;
      }
      document.body.classList.remove('scr-fresh');   // the pause for taps after a change of screen (main.js) hides everything from elementFromPoint
      const hit = document.elementFromPoint(cx, cy);
      return !!hit && (el.contains(hit) || hit.contains(el));
    },
    /** What breaks the shared rules on the visible part of a screen. */
    rules(sel) {
      const box = document.querySelector(sel), out = [], lines = [], range = document.createRange();
      if (document.scrollingElement.scrollWidth > innerWidth + 1) out.push('page wider than the screen');
      const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) {
        const n = walk.currentNode, el = n.parentElement, s = n.data.trim();
        if (!s || !vis(el)) continue;
        const fs = parseFloat(getComputedStyle(el).fontSize);
        if (fs < 11.45) out.push(fs + ' px text "' + s.slice(0, 12) + '"');
        // ミナト's line is shown only where it fits; elsewhere it wraps out of the panel as a whole
        const line = el.closest('.tr-broker .tr-line');
        if (line && line.getBoundingClientRect().left >= line.parentElement.getBoundingClientRect().right) continue;
        let block = el;
        while (block !== box && getComputedStyle(block).display === 'inline') block = block.parentElement;
        range.selectNodeContents(n);
        for (const r of range.getClientRects()) {
          if (r.width < 1) continue;
          const mid = (r.top + r.bottom) / 2, L = { s, block, l: r.left, r: r.right, t: mid - fs * .4, b: mid + fs * .4 };
          for (let a = el; a && a !== document.body; a = a.parentElement) {
            const c = getComputedStyle(a);
            if (c.display === 'contents' || c.overflow === 'visible') continue;
            const q = a.getBoundingClientRect(), scrolls = /auto|scroll/.test(c.overflowY);
            if (r.right > q.right + 1.5 || r.left < q.left - 1.5 || (!scrolls && (L.t < q.top - 1 || L.b > q.bottom + 1))) { out.push('cut off "' + s.slice(0, 16) + '" by ' + name(a)); break; }
            L.t = Math.max(L.t, q.top); L.b = Math.min(L.b, q.bottom);
            if (scrolls) break;
          }
          if (L.b - L.t > 2) lines.push(L);
        }
      }
      lines.forEach((a, i) => { for (const b of lines.slice(i + 1)) if (a.block !== b.block && Math.min(a.r, b.r) - Math.max(a.l, b.l) > 2 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 2.5) out.push('"' + a.s.slice(0, 12) + '" over "' + b.s.slice(0, 12) + '"'); });
      for (const el of box.querySelectorAll('button, input, summary')) {
        if (!vis(el)) continue;
        const r = el.getBoundingClientRect();
        if (r.width < 43.5 || r.height < 43.5) out.push('target ' + r.width.toFixed(0) + 'x' + r.height.toFixed(0) + ' ' + name(el));
        // no single character alone on the last line of a button (a badge or an arrow is a block of its own)
        const blocks = new Map(), w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        while (w.nextNode()) {
          let block = w.currentNode.parentElement;
          while (getComputedStyle(block).display === 'inline') block = block.parentElement;
          if (!blocks.has(block)) blocks.set(block, []);
          for (let i = 0, rows = blocks.get(block); i < w.currentNode.length; i++) {
            range.setStart(w.currentNode, i); range.setEnd(w.currentNode, i + 1);
            const q = range.getClientRects()[0];
            if (!q || q.width < 1 || !w.currentNode.data[i].trim()) continue;
            const y = (q.top + q.bottom) / 2, row = rows.find((o) => Math.abs(o.y - y) < q.height / 2);
            if (row) row.n++; else rows.push({ y, n: 1 });
          }
        }
        for (const [block, rows] of blocks) if (rows.length > 1 && rows.at(-1).n < 2) out.push('single character on the last line of "' + block.textContent.trim() + '"');
      }
      for (const el of box.querySelectorAll('*')) {
        const s = getComputedStyle(el);
        if (!(el instanceof HTMLElement) || !vis(el)) continue;
        if (/auto|scroll/.test(s.overflowX) && el.scrollWidth > el.clientWidth + 1) out.push('scrolls sideways: ' + name(el));
        if (s.overflow !== 'visible' || !/flex|grid/.test(s.display)) continue;
        const q = el.getBoundingClientRect(), px = (v) => parseFloat(v) || 0;
        for (const c of el.children) {
          const cs = getComputedStyle(c), r = c.getBoundingClientRect();
          if (!r.width || !vis(c) || cs.position === 'absolute' || cs.transform !== 'none') continue;
          if (r.right > q.right - px(s.paddingRight) - px(s.borderRightWidth) + 1.5 - Math.min(0, px(cs.marginRight)) ||
            r.left < q.left + px(s.paddingLeft) + px(s.borderLeftWidth) - 1.5 + Math.min(0, px(cs.marginLeft))) out.push(name(c) + ' sticks out of ' + name(el));
        }
      }
      return [...new Set(out)];
    },
    /** A result screen; the numbers have counted up when it resolves. */
    async result(r, ap) {
      const result = { state: 'extracted', map: 'shipyard', mapName: '黒崎造船所', exName: '起重機船', killer: null, time: 588, cond: '夜霧（濃い）', kills: { stray: 11, warden: 6, rival: 2, boss: 1 },
        shots: 412, hits: 188, xp: 5480, lootValue: 386420, lostValue: 0, foundLost: 0, dmgDealt: 4120, dmgTaken: 386, found: [], ...r };
      const applied = { levelUps: 0, tasksDone: [], xp: result.xp, protected: false, caught: [], recording: null, ...ap };
      F.App.show('result', { result, applied });
      await new Promise((res) => { const t = setInterval(() => { if ([...document.querySelectorAll('.rs-t [data-count]')].every((el) => el.textContent.replace(/\D/g, '') === el.dataset.count)) { clearInterval(t); res(); } }, 60); });
    },
  };
  F.G.dev = false;
  F.App.applySettings();
}

const server = spawn(process.execPath, ['tools/serve.mjs', String(port)], { cwd: root, stdio: ['ignore', 'pipe', 'inherit'] });
let browser;

async function run(width, height, notch) {
  const phone = width < 1000, land = width > height, D = '[' + width + 'x' + height + (notch ? ' notch' : '') + '] ';
  const page = await browser.newPage({ ...(phone ? devices['iPhone 13'] : {}), viewport: { width, height }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.setDefaultTimeout(8000);
  const press = (sel, o) => phone ? page.locator(sel).tap(o) : page.locator(sel).click(o);
  const look = (fn, arg) => page.evaluate(fn, arg);
  const settle = () => page.waitForTimeout(260);   // entry animations
  const rules = async (what, sel = '#scr-hub') => {
    await settle();
    if (shots) await page.screenshot({ path: path.join(dir, width + 'x' + height + (notch ? '-notch' : '') + '-' + what.replace(/[^\wぁ-鿿ァ-ー]+/g, '_') + '.png') });
    const bad = await look((q) => window.__T.rules(q), sel);
    check(D + what + ': shared layout rules', !bad.length, bad.slice(0, 6));
  };
  const clean = () => look(() => { document.getElementById('toasts').innerHTML = ''; });
  await page.goto('http://localhost:' + port + '/index.html?dev=1&seed=73&god');
  await page.waitForFunction(() => window.__fogBooted && window.__fog?.G.screen === 'title');
  await look(inPage);
  await look(() => document.fonts.ready);
  if (notch) await look(() => { for (const [k, v] of [['l', 47], ['r', 47], ['b', 21]]) document.documentElement.style.setProperty('--safe-' + k, v + 'px'); });

  // ------------------------------------------------------------------ 出撃
  await look(() => { window.__T.fresh(1); window.__fog.App.show('hub', 'deploy'); });
  await settle();
  const dep = await look(() => {
    const T = window.__T, $ = (s) => document.querySelector('#scr-hub ' + s);
    return { choices: [...document.querySelectorAll('.dp-choice')].map((b) => [b.textContent, b.disabled, T.shown(b)]), go: T.shown($('.dp-go')), track: T.shown($('[data-act="track"]')),
      resup: [$('.dp-resup').textContent, $('.dp-resup').disabled] };
  });
  check(D + '出撃: three areas on screen, two locked with their level', dep.choices.length === 3 && dep.choices.every((c) => c[2]) &&
    !dep.choices[0][1] && dep.choices[1][1] && /Lv 3/.test(dep.choices[1][0]) && dep.choices[2][1] && /Lv 5/.test(dep.choices[2][0]), dep.choices);
  check(D + '出撃: radio banner and deploy button on screen', dep.go && dep.track, dep);
  check(D + '出撃: nothing to restock is said quietly', dep.resup[0] === '補充済み' && dep.resup[1], dep.resup);
  await rules('出撃 Lv 1');

  // which map, which switch opens which exit, go: one view on every map, also when the 支給品 box takes its share, and on
  // the phones between the sizes above
  const near = notch ? [[812, 375], [852, 393]] : width === 640 ? [[740, 360], [800, 360]] : width === 360 ? [[375, 667]] : [];
  for (const [w, h] of [...near, [width, height]]) {
    await page.setViewportSize({ width: w, height: h });
    const hidden = await look(async () => {
      const T = window.__T, out = [];
      for (const map of ['port', 'refinery', 'shipyard', '支給品']) {
        const kit = map === '支給品', p = T.fresh(kit ? 1 : 6, kit ? 200 : 184000);
        p.flags.map = map;
        if (kit) { Object.assign(p.loadout, { primary: null, secondary: null }); p.loadout.pockets.items = []; p.stash.items = []; }
        window.__fog.App.show('hub', 'deploy');
        await new Promise((r) => setTimeout(r, 260));
        for (const sel of ['.dp-choice', '.dp-route', '.dp-state.warn', '.dp-go', ...(kit ? ['[data-act="freekit"]'] : ['.dp-ex li'])]) {
          const els = [...document.querySelectorAll('#scr-hub ' + sel)];
          if ((!els.length && sel !== '.dp-state.warn') || !els.every((el) => T.shown(el))) out.push(map + ' ' + sel);
        }
      }
      return out;
    });
    // 568×320 has no room for all five exits: there they scroll
    check(D + '出撃: map buttons, exits, route line and deploy button in one view at ' + w + 'x' + h, !hidden.filter((x) => w > 568 || !x.endsWith(' .dp-ex li')).length, hidden);
  }

  // empty rifles: the longest price the button has to hold
  await look(() => {
    const T = window.__T, p = T.fresh(6, 184000), it = (id, a) => T.M.newItem(id, a ? { ld: { a, n: 1 } } : {});
    Object.assign(p.loadout, { primary: it('br_vulture', 'a762_fmj'), secondary: it('ar_kestrel', 'a556_fmj'), rig: it('rig_assault'), backpack: it('bp_raid'), armor: it('vest_heavy'), helmet: it('helm_heavy') });
    p.loadout.pockets.items = []; p.stash.items = [];
    window.__fog.App.show('hub', 'deploy');
  });
  await rules('出撃 補充 long price');
  const price = await look(() => document.querySelector('.dp-resup').textContent);
  check(D + '出撃: 補充 shows its price', /^補充−\d\d,\d{3}$/.test(price), price);
  await press('.dp-resup');
  check(D + '出撃: 補充 buys', await look(() => window.__fog.G.profile.credits < 184000 && !!document.querySelector('.toast')));
  // nothing in the stash and no money: the button still answers
  await clean();
  await look(() => { const p = window.__T.fresh(3, 40); p.loadout.pockets.items = []; p.loadout.backpack.g.items = []; p.stash.items = []; window.__fog.App.show('hub', 'deploy'); });
  await settle();
  const cannot = await look(() => { const b = document.querySelector('.dp-resup'); return [b.textContent, b.disabled, b.getAttribute('aria-disabled')]; });
  await press('.dp-resup', { force: true });   // aria-disabled, yet a tap has to be answered
  check(D + '出撃: 補充 without money explains itself', cannot[0] === '補充' && !cannot[1] && cannot[2] === 'true' && await look(() => !!document.querySelector('.toast.warn')), cannot);
  await clean();
  // everything lies in the stash: free, whatever the player has left
  await look(() => {
    const T = window.__T, p = T.fresh(3, 40);
    p.loadout.pockets.items = []; p.loadout.backpack.g.items = []; p.stash.items = [];
    for (const id of ['medkit', 'bandage', 'bandage']) T.put(id);
    T.M.giveItems(p.stash, 'a9_fmj', 120);
    window.__fog.App.show('hub', 'deploy');
  });
  await settle();
  const free = await look(() => document.querySelector('.dp-resup').textContent);
  await press('.dp-resup');
  check(D + '出撃: 補充 from the stash costs nothing', free === '補充0 CR' && await look(() => window.__fog.G.profile.credits === 40 && document.querySelector('.dp-resup').textContent === '補充済み'), free);
  await clean();

  // ------------------------------------------------------------------ 取引
  const hot = await look(() => {
    const T = window.__T, F = window.__fog, p = T.fresh(6, 184000);
    // the demand with the longest names: one item lies in the stash, one in the backpack
    let best = [0, 0];
    for (let r = 5; r < 900; r++) { p.flags.demand = r * 3; const n = T.M.hotDemand(p).reduce((s, id) => s + T.M.def(id).name.length, 0); if (n > best[0]) best = [n, r]; }
    p.flags.demand = best[1] * 3;
    const ids = T.M.hotDemand(p);
    for (const id of ['v_drive', 'medkit', 'ar_kestrel', ids[0]]) T.put(id);
    p.loadout.backpack = T.M.newItem('bp_raid');
    T.put(ids[1], p.loadout.backpack.g);
    F.App.show('hub', 'trade');
    return ids;
  });
  await settle();
  const box = await look(() => ({ whole: window.__T.shown('.tr-hot'), items: [...document.querySelectorAll('.tr-hot-it')].map((e) => [e.textContent, e.classList.contains('have'), window.__T.shown(e)]), head: document.querySelector('.tr-hot-h').textContent }));
  check(D + '取引: the whole 今回の特需 box without scrolling', box.whole && box.items.length === 3 && box.items.every((i) => i[2]) && /^今回の特需あと3回\+35%$/.test(box.head), box);
  check(D + '取引: 所持 marks what the player owns, packed items too', box.items.map((i) => i[1]).join() === 'true,true,false' && box.items.every((i) => i[1] === /所持/.test(i[0])), box.items);
  await rules('取引 買う');
  await press('[data-act="hot"][data-id="' + hot[0] + '"]');
  await settle();
  check(D + '取引: a hot item in the stash leads to its row in 売る', await look((id) => {
    const row = document.querySelector('.of.found');
    return document.querySelector('[data-act="mode"][data-v="sell"]').getAttribute('aria-selected') === 'true' && row?.dataset.item === id && window.__T.shown(row.querySelector('.of-sell'));
  }, hot[0]));
  await rules('取引 売る');
  await press('[data-act="hot"][data-id="' + hot[1] + '"]');
  check(D + '取引: a packed one leads to 倉庫', await look(() => document.querySelector('.hub-tab[data-tab="stash"]').getAttribute('aria-selected') === 'true' && /倉庫の画面から売れる/.test(document.querySelector('.toast')?.textContent)));
  if (phone && land) {
    await settle();
    const fit = await look(() => { const r = document.querySelector('.inv-hub').getBoundingClientRect(); return [r.top - document.querySelector('.hub-head').getBoundingClientRect().bottom, innerHeight - r.bottom, document.querySelector('.hub-pane:not([hidden])').dataset.pane]; });
    check(D + '倉庫: fills the space below the header', fit[2] === 'stash' && Math.abs(fit[0]) < 1.5 && Math.abs(fit[1] - (notch ? 21 : 0)) < 1.5, fit);
  }
  await clean();
  // what the bulk sale keeps for the 隠れ家 is marked
  await look(() => { const T = window.__T, p = T.fresh(2); p.stash.items = []; for (let i = 0; i < 9; i++) T.put('j_bolts'); window.__fog.App.show('hub', 'trade'); });
  const bulk = await look(() => { const t = [...document.querySelectorAll('.of.sell')].map((r) => /隠れ家用/.test(r.textContent)); return [t.length, t.filter(Boolean).length]; });
  await press('[data-act="selljunk"]');
  const left = await look(() => window.__fog.G.profile.stash.items.length);
  check(D + '取引: 隠れ家用 marks exactly what the bulk sale keeps', bulk[0] === 9 && bulk[1] > 0 && bulk[1] < 9 && left === bulk[1], { bulk, left });
  await clean();

  // a second tap on 売る within a moment belongs to the row that is gone
  const sold = await look(async () => {
    const T = window.__T, p = T.fresh(2), tap = () => document.querySelector('.of-sell').click();
    p.stash.items = [];
    for (let i = 0; i < 4; i++) T.put('j_tape');
    window.__fog.App.show('hub', 'trade');
    tap(); tap();
    const two = p.stash.items.length;
    await new Promise((r) => setTimeout(r, 340));
    tap();
    return [two, p.stash.items.length];
  });
  check(D + '取引: a double tap sells one item', sold.join() === '3,2', sold);
  await clean();

  // ------------------------------------------------------------------ what a raid brought home
  const back = (ids) => look((l) => {
    const T = window.__T, p = T.fresh(4);
    p.stash.items = [];
    p.loadout.backpack = T.M.newItem('bp_day');
    for (const id of l) T.put(id, p.loadout.backpack.g);
    return T.result({ found: l.map((id) => ({ id, n: 1 })) });
  }, ids);
  await back(['v_watch', 'v_gauge']);
  await press('.rs-home');
  await settle();
  const stow = await look(() => [window.__T.shown('.ist-stow'), document.querySelector('.ist-stow')?.textContent, document.querySelector('.ist-stow')?.offsetHeight]);
  check(D + '倉庫: opens after a raid with loot in the bag and offers to put it away', stow[0] && stow[1] === '手持ちの戦利品 2点を倉庫へ移す' && stow[2] >= 44, stow);
  if (shots) await page.screenshot({ path: path.join(dir, width + 'x' + height + (notch ? '-notch' : '') + '-倉庫_戦利品.png') });
  await press('.ist-stow');
  check(D + '倉庫: one tap moves all of it', await look(() => { const p = window.__fog.G.profile; return p.stash.items.length === 2 && !p.loadout.backpack.g.items.length && document.querySelector('.ist-stow').hidden && !!document.querySelector('.toast.good'); }));
  await clean();
  await back(['v_watch', 'v_gauge']);
  await look(() => window.__fog.App.show('hub', 'trade'));
  await press('[data-act="mode"][data-v="sell"]');
  await rules('取引 売る with a full bag');
  await press('[data-act="stow"]');
  check(D + '取引: 売る fetches the loot from the bag', await look(() => document.querySelectorAll('.of.sell').length === 2 && !document.querySelector('.tr-packed')));
  await clean();
  // 拠点へ lies where 出撃する comes up: a nervous finger must not start a raid
  await back([]);
  const at = await page.locator('.rs-home').boundingBox(), spot = [at.x + at.width / 2, at.y + at.height / 2];
  for (let i = 0; i < 3; i++) { if (phone) await page.touchscreen.tap(...spot); else await page.mouse.click(...spot); await page.waitForTimeout(90); }
  await page.waitForTimeout(700);
  check(D + 'リザルト: a double tap on 拠点へ goes to 出撃 and no further', await look(() => window.__fog.G.screen === 'hub' && !window.__fog.G.raid && document.querySelector('.hub-tab[data-tab="deploy"]').getAttribute('aria-selected') === 'true'));

  // ------------------------------------------------------------------ 依頼
  await look(() => { window.__T.fresh(1); window.__fog.App.show('hub', 'tasks'); });
  await settle();
  const start = await look(() => {
    const T = window.__T, all = T.M.ALL_TASKS;
    return { jobs: [...document.querySelectorAll('[data-task]')].map((e) => e.dataset.task).sort().join() === all.map((t) => t.id).sort().join(), folds: [...document.querySelectorAll('.tk-fold')].map((d) => [d.open, d.querySelector('summary').textContent, d.querySelectorAll('.tk').length]),
      names: Object.values(T.M.MAPS).map((m) => m.name), first: T.shown('.tk-name') };
  });
  check(D + '依頼: every job once, the locked ones folded by area', start.jobs && start.first && start.folds.length === 3 && start.folds.every(([open, t, n], i) => !open && t.startsWith(start.names[i] + n + '件')), start);
  check(D + '依頼: a locked area names its level', !/Lv/.test(start.folds[0]?.[1]) && /Lv 3/.test(start.folds[1]?.[1]) && /Lv 5/.test(start.folds[2]?.[1]), start.folds);
  await rules('依頼 new');
  await press('summary[data-k="shipyard"]');
  await page.waitForFunction(() => document.querySelector('summary[data-k="shipyard"]').parentElement.open && window.__T.shown('.tk-fold[open] .tk-name'), null, { timeout: 2000 }).then(() => check(D + '依頼: a group opens and its first job is on screen', true), () => check(D + '依頼: a group opens and its first job is on screen', false));
  await rules('依頼 open group');
  await look(() => {
    const p = window.__T.fresh(3, 60000), set = (id, state, progress) => { p.tasks[id] = { state, progress }; };
    set('first_run', 'claimed', 1); set('port_call', 'claimed', 1); set('stray_cull', 'done', 5); set('port_spool', 'done', 1); set('lost_data', 'active', 1); set('power_on', 'active', 0);
    window.__T.put('v_drive');
    window.__fog.App.show('hub', 'tasks');
  });
  await rules('依頼 rewards');
  const order = () => look(() => [...document.querySelectorAll('.tk-sec, .tk-fold > summary')].sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top).map((e) => e.textContent.replace(/(Lv|依頼を).*/, '')));
  const o1 = await order();
  check(D + '依頼: rewards, then active, then locked, then finished', ['報酬あり2', '進行中2', '未解放', '完了2件'].every((t, i, l) => { const at = o1.findIndex((x) => x.startsWith(t)); return at >= 0 && (!i || at > o1.findIndex((x) => x.startsWith(l[i - 1]))); }), o1);
  const bars = await look(() => {
    const good = document.createElement('i'); good.style.color = 'var(--good)'; document.body.append(good);
    const green = getComputedStyle(good).color; good.remove();
    return [...document.querySelectorAll('.tk-bar > i')].map((i) => (getComputedStyle(i).backgroundColor === green) === !!i.closest('.st-done'));
  });
  check(D + '依頼: only a job with a reward waiting has a green bar', bars.length >= 4 && bars.every(Boolean), bars);
  check(D + '依頼: only an open job counts', await look(() => !document.querySelector('.st-locked .tk-goal > .num') && document.querySelector('[data-task="lost_data"] .tk-goal > .num').textContent === '1/2'));
  check(D + '依頼: the first reward can be taken without scrolling', await look(() => window.__T.shown('[data-act="claim"]')) || height < 330);
  await press('summary[data-k="claimed"]');
  await press('[data-act="claim"][data-id="stray_cull"]');
  const o2 = await order();
  check(D + '依頼: a claimed job moves to 完了, the group stays open', o2.includes('報酬あり1') && o2.includes('完了3件') && await look(() => document.querySelector('summary[data-k="claimed"]').parentElement.open && window.__fog.G.profile.tasks.stray_cull.state === 'claimed'), o2);
  await press('[data-act="hand"][data-id="lost_data"]');
  check(D + '依頼: handing in finishes the job', await look(() => window.__fog.G.profile.tasks.lost_data.state === 'done' && !!document.querySelector('[data-act="claim"][data-id="lost_data"]')));
  await clean();
  await look(() => { const T = window.__T, p = T.fresh(9); for (const t of T.M.ALL_TASKS) p.tasks[t.id] = { state: 'claimed', progress: t.goal.n }; window.__fog.App.show('hub', 'tasks'); });
  check(D + '依頼: all done is one folded group and a word of thanks', await look(() => document.querySelectorAll('.tk-fold').length === 1 && !document.querySelector('.tk-fold').open && /片付いた/.test(document.querySelector('.tk-none')?.textContent)));

  // ------------------------------------------------------------------ 記録
  const journal = (n) => look((k) => { const T = window.__T, p = T.fresh(6); p.flags.recordings = T.M.RECORDINGS.slice(0, k).map((r) => r.id); window.__fog.App.show('hub', 'records'); }, n);
  await journal(0);
  await settle();
  const cols = await look(() => { const s = [...document.querySelectorAll('.sg-station')].map((e) => e.getBoundingClientRect()); return { names: [...document.querySelectorAll('.sg-station h4')].map((e) => e.textContent).join(), x: new Set(s.map((r) => Math.round(r.left))).size, w: new Set(s.map((r) => Math.round(r.width))).size, h: new Set(s.map((r) => Math.round(r.height))).size }; });
  check(D + '記録: three stations side by side or below each other, none left over', cols.names === '霧浜港務局,潮見消防隊,黒崎船渠' && cols.x === (width - (notch ? 94 : 0) >= 740 ? 3 : 1) && cols.w === 1 && (cols.x === 1 || cols.h === 1), cols);
  await rules('記録 empty');
  await journal(6);
  check(D + '記録: ミナト speaks after the port and the refinery', await look(() => document.querySelectorAll('.sg-finale p').length === 1 && !!document.querySelector('.sg-how')));
  await journal(9);
  await page.waitForFunction(() => [...document.querySelectorAll('.sg-finale p')].every((e) => getComputedStyle(e).opacity === '1'), null, { timeout: 4000 }).catch(() => {});
  check(D + '記録: … and once more when all nine are there', await look(() => { const l = [...document.querySelectorAll('.sg-finale p')]; return l.length === 2 && /真鍮の面/.test(l[1].textContent) && l.every((e) => e.checkVisibility({ opacityProperty: true })) && !document.querySelector('.sg-how'); }));
  await rules('記録 complete');
  await press('.sg-tabs [data-act="stats"]');
  await rules('記録 戦績');

  // ------------------------------------------------------------------ 設定
  await look(() => { window.__fog.App.show('hub', 'settings'); });
  await rules('設定');
  await press('[data-k="tune"]:last-child');
  const tune = await look(() => { const b = [...document.querySelectorAll('[data-k="tune"]')], r = b.map((e) => e.getBoundingClientRect()), row = b[0].closest('.st-row').getBoundingClientRect(); return { n: b.length, line: new Set(r.map((q) => Math.round(q.top))).size, inside: r.every((q) => q.left >= row.left && q.right <= row.right), on: b.map((e) => e.getAttribute('aria-checked')).join(), set: window.__fog.G.profile.settings.tune === b[1].dataset.v }; });
  check(D + '設定: both tunes in one row, the second can be chosen', tune.n === 2 && tune.line === 1 && tune.inside && tune.on === 'false,true' && tune.set, tune);

  // ------------------------------------------------------------------ リザルト
  const LOOT = ['v_watch', 'v_battery', 'medkit', 'j_valve', 'v_catalyst', 'v_flarebox', 'v_manifest', 'ar_kestrel', 'v_axe', 'v_chart'].map((id) => ({ id, n: 2 }));
  const RESULTS = [
    ['リザルト 脱出', (loot) => { const T = window.__T, p = T.fresh(5); p.hideout.net = 2; p.flags.recordings = ['dock'];
      return T.result({ found: loot }, { levelUps: 3, tasksDone: ['flood_gate', 'barge_out', 'keel_breaker', 'yard_call'], caught: [{ id: 'j_bolts' }, { id: 'v_battery' }], recording: T.M.RECORDINGS.find((r) => r.id === 'dock') }); }, /「数に入れるな」/],
    ['リザルト 死亡 first raid', () => { const T = window.__T; T.fresh(1); return T.result({ state: 'dead', exName: null, killer: 'boss', recordingId: 'gate', foundLost: 128420 }, { protected: true, tasksDone: ['stray_cull', 'iron_mask'], levelUps: 0 }); }, /初回の保護で装備が戻った[^]*無線記録を失った/],
    ['リザルト 行方不明', () => { const T = window.__T, p = T.fresh(3); p.hideout.net = 1; p.hideout.tray = [1, 2, 3].map((u) => ({ id: 'j_bolts', u: 't' + u })); return T.result({ state: 'mia', exName: null, killer: 'tide', lostValue: 214800, recordingId: 'match' }, { levelUps: 2, tasksDone: ['pipe_sweep', 'power_on'] }); }, /無線記録を失った[^]*トレイが満杯/],
  ];
  for (const [what, make, expected] of RESULTS) {
    await look(make, LOOT);
    await settle();
    const text = await look(() => document.querySelector('#scr-result').textContent);
    check(D + what + ': says what happened, 拠点へ on screen', expected.test(text) && await look(() => window.__T.shown('.rs-home') && window.__T.shown('.rs-t.big')), text.slice(0, 160));
    await rules(what, '#scr-result');
  }
  if (land) check(D + 'リザルト: the six numbers fill two rows', await look(() => new Set([...document.querySelectorAll('.rs-t')].map((e) => Math.round(e.getBoundingClientRect().top))).size === 2));
  check(D + 'no page errors', !errors.length, errors.slice(0, 3));
}

/** prefers-reduced-motion: the final numbers and the whole ending stand there at once. */
async function still() {
  const page = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  await page.goto('http://localhost:' + port + '/index.html?dev=1&seed=73&god');
  await page.waitForFunction(() => window.__fogBooted && window.__fog?.G.screen === 'title');
  await page.evaluate(inPage);
  const seen = await page.evaluate(async () => {
    const T = window.__T, F = window.__fog, p = T.fresh(6), frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    p.flags.recordings = T.M.RECORDINGS.map((r) => r.id);
    F.App.show('hub', 'records');
    await frame();
    const ending = [...document.querySelectorAll('.sg-finale p')].map((e) => getComputedStyle(e).opacity).join();
    F.App.show('result', { result: { state: 'extracted', lootValue: 4321, map: 'port' }, applied: {} });
    await frame();
    return { ending, loot: document.querySelector('.rs-t.big .num').textContent };
  });
  check('reduced motion: ending and numbers without animation', seen.ending === '1,1' && seen.loot === '4,321 CR', seen);
}

try {
  await Promise.race([once(server.stdout, 'data'), once(server, 'exit').then(() => { throw new Error('server stopped'); })]);
  browser = await chromium.launch();
  for (const s of [...SIZES, null]) {
    await (s ? run(...s) : still()).catch((e) => check((s ? '[' + s[0] + 'x' + s[1] + '] ' : 'reduced motion: ') + 'runs to the end', false, e.message.split('\n')[0]));
    for (const c of browser.contexts()) await c.close();
  }
} catch (e) {
  check('server and browser start', false, e.stack);
} finally {
  await browser?.close();
  server.kill();
}
console.log('\n' + passes + ' passed, ' + fails + ' failed');
process.exit(fails ? 1 : 0);
