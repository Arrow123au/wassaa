// The hub and result screens at every window size we promise to fit: four phones on their side, one of them with the
// insets of a notch, three upright, one unfolded, two iPads and three windows on a computer. What must be visible without scrolling, where a tap leads, and the rules
// all screens share (text >= 11.5 px, touch targets >= 44 px, nothing cut off, overlapping or sticking out of its row).
// It looks at every map, module of the 隠れ家, radio station and hub tune there is: the lists come from the data, their number stands in the check.
// node tests/hub.e2e.mjs [--port=8998] [--size=844x390] [--part=deploy] [--shots]   (PASS/FAIL per check; exit 1 on failure)      --part=deploy: only 出撃 and its large map, --part=code: only the 引き継ぎコード
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { DAYBREAK } from '../js/data/dawn.js';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
const opt = (k) => process.argv.find((v) => v.startsWith('--' + k + '='))?.split('=')[1];
const port = Number(opt('port') || 8998);
const shots = process.argv.includes('--shots');
const dir = path.join(root, '.shots', 'hub');
if (shots) mkdirSync(dir, { recursive: true });
const ALL = [[844, 390], [844, 390, 'notch'], [667, 375], [640, 360], [568, 320], [390, 844], [360, 640], [320, 568], [841, 701], [1124, 781, 'touch'], [713, 1026, 'touch'], [1280, 800], [1371, 771], [1600, 812]];   // from 1000 px on with a mouse, unless it says touch
const only = opt('size') && ALL.filter(([w, h]) => opt('size') === w + 'x' + h);
const SIZES = !only ? ALL : only.length ? only : [opt('size').split('x').map(Number)];   // a size that is not in the list runs all the same

let passes = 0, fails = 0;
function check(name, ok, detail) {
  if (ok) passes++; else fails++;
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (!ok && detail !== undefined ? '  [' + (typeof detail === 'string' ? detail : JSON.stringify(detail)) + ']' : ''));
}

/** Runs in the page: builds profiles and measures the screen. */
async function inPage() {
  const F = window.__fog, seam = new RegExp('(' + (await import('./js/ui/dialog.js')).SEAMS + ')$'), M = Object.assign({}, ...await Promise.all(['config', 'data/tasks', 'data/items', 'data/maps', 'data/signals',
    'game/profile', 'game/itemutil', 'game/inventory', 'game/shop', 'game/care', 'game/dex', 'game/intel', 'game/campaign', 'game/board', 'data/traders', 'data/barter', 'data/hideout', 'data/locks', 'ui/news'].map((f) => import('./js/' + f + '.js'))));
  const vis = (el) => !!el && el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const name = (el) => el.tagName.toLowerCase() + '.' + String(el.className?.baseVal ?? el.className).trim().replace(/\s+/g, '.');
  window.__T = {
    M,
    fresh(level, credits = 20000) {
      F.reset();
      const p = F.G.profile;
      p.xp = M.XP.levels[level - 1]; p.level = level; p.credits = credits; p.stats.raids = 7;
      p.flags.tutorial = false; p.settings.tips = false; p.settings.vol = 0;
      M.renewBoard(p); p.board.slots.forEach((s, i) => { s.id = 'nt.' + ['anyone', 'steps', 'hush'][i] + '.port.3.a'; });      // notices that want no goods: what is sold or kept is the same on every day
      return p;
    },
    put: (id, grid = F.G.profile.stash) => M.autoPlace(grid, M.newItem(id)),
    /** Completely on screen: no ancestor cuts it off and nothing lies on top of it. */
    shown(el) {
      if (typeof el === 'string') el = document.querySelector(el);
      if (!vis(el)) return false;
      const r = el.getBoundingClientRect();
      const inside = (q) => r.left >= q.left - 1 && r.top >= q.top - 1 && r.right <= q.right + 1 && r.bottom <= q.bottom + 1;
      if (!inside({ left: 0, top: 0, right: innerWidth, bottom: innerHeight })) return false;
      for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
        const s = getComputedStyle(a);
        if (s.display !== 'contents' && s.overflow !== 'visible' && !inside(a.getBoundingClientRect())) return false;
      }
      document.body.classList.remove('scr-fresh');   // the pause for taps after a change of screen (main.js) hides everything from elementFromPoint
      const lines = [...el.getClientRects()].filter((q, i, all) => all.length === 1 || q.width > 1);   // running text may stand beside and below a picture: the middle of each line, not that of them all
      return lines.length > 0 && lines.every((q) => { const hit = document.elementFromPoint((q.left + q.right) / 2, (q.top + q.bottom) / 2); return !!hit && (el.contains(hit) || hit.contains(el)); });
    },
    /** Lines that end in the wrong place: a single character left on the last one, a katakana word or a number cut in two. */
    breaks(box) {
      const out = [], range = document.createRange(), blocks = new Map(), w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
      while (w.nextNode()) {
        const n = w.currentNode;
        if (!n.data.trim() || !vis(n.parentElement)) continue;
        let block = n.parentElement;   // a badge or an arrow is a block of its own
        while (block !== box && getComputedStyle(block).display === 'inline') block = block.parentElement;
        if (!blocks.has(block)) blocks.set(block, []);
        const whole = getComputedStyle(n.parentElement).wordBreak === 'keep-all';   // ph() and tx(): a line ends only where dialog.js allows it
        const column = getComputedStyle(n.parentElement).writingMode === 'vertical-rl';   // there a line runs down, and the next one is to its left
        for (let i = 0, was = null, rows = blocks.get(block); i < n.length; i++) {
          range.setStart(n, i); range.setEnd(n, i + 1);
          let q = range.getClientRects()[0];
          if (q && column) q = { left: q.top, top: -q.right, bottom: -q.left, width: q.height, height: q.width };
          if (!q || q.width < 0.5) continue;
          const y = (q.top + q.bottom) / 2, row = rows.at(-1);
          if (whole && was !== null && y - was > q.height * 0.6 && !/[\s、。・：！？」）…\-/]/.test(n.data[i - 1]) && !/[（「]/.test(n.data[i])) out.push('a phrase in two: "' + n.data.slice(0, i).trim() + '/' + n.data.slice(i).trim() + '"');
          was = y;
          if (row && Math.abs(row.y - y) < q.height * 0.6 && q.left >= row.x - 1) { row.t += n.data[i]; row.x = q.left; } else rows.push({ y, x: q.left, t: n.data[i] });
        }
      }
      for (const rows of blocks.values()) {
        const l = rows.map((r) => r.t.trim()).filter(Boolean);
        if (l.length < 2) continue;
        if ([...l.at(-1)].length < 2) out.push('single character on the last line of "' + l.join('/') + '"');
        l.slice(1).forEach((b, i) => {
          if (/^[。、・：）」！？ーぁぃぅぇぉっゃゅょァィゥェォッャュョ]/.test(b)) out.push('a line starts with "' + b.slice(0, 8) + '"');
          const word = (/[ァ-ヶー]+$/.exec(l[i])?.[0] ?? '') + '/' + (/^[ァ-ヶー]+/.exec(b)?.[0] ?? '');
          const two = seam.test(l[i]);   // between two words, where nm() (dialog.js) lets a long name break
          if ((!/^\/|\/$/.test(word) && word.length <= 11 && !two) || (/\d$/.test(l[i]) && /^[\d,.]/.test(b))) out.push('cut in two: "' + l[i].slice(-10) + '/' + b.slice(0, 10) + '"');
        });
      }
      return out;
    },
    /** What breaks the shared rules on the visible part of a screen. */
    rules(sel) {
      // lengths of the style as px of the window, where the boxes are measured: a large window draws the page larger (js/core/scale.js)
      const z = Number(document.documentElement.style.getPropertyValue('--z')) || 1;
      const box = document.querySelector(sel), out = [], lines = [], range = document.createRange(), px = (v) => (parseFloat(v) || 0) * z;
      const framed = (c) => px(c.borderTopWidth) >= 1 && px(c.borderBottomWidth) >= 1 && !/, 0\)$/.test(c.borderTopColor);
      /** The frame (a row, a button, a card with a border) that something between the heights t and b hangs out of; a badge on a corner is placed there on purpose. */
      const hangs = (from, t, b) => {
        for (let a = from; a && a !== box; a = a.parentElement) {
          const c = getComputedStyle(a);
          if (c.display !== 'contents' && c.overflow !== 'visible') return '';
          if (framed(c)) { const q = a.getBoundingClientRect(); return t < q.top + px(c.borderTopWidth) - 0.6 || b > q.bottom - px(c.borderBottomWidth) + 0.6 ? name(a) : ''; }
          if (/absolute|fixed/.test(c.position)) return '';
        }
        return '';
      };
      if (document.scrollingElement.scrollWidth > innerWidth + 1) out.push('page wider than the screen');
      const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) {
        const n = walk.currentNode, el = n.parentElement, s = n.data.trim();
        if (!s || !vis(el)) continue;
        const fs = parseFloat(getComputedStyle(el).fontSize);
        if (fs < 11.45) out.push(fs + ' px text "' + s.slice(0, 12) + '"');
        let block = el;
        while (block !== box && getComputedStyle(block).display === 'inline') block = block.parentElement;
        range.selectNodeContents(n);
        for (const r of range.getClientRects()) {
          if (r.width < 1) continue;
          const mid = (r.top + r.bottom) / 2, L = { s, block, l: r.left, r: r.right, t: mid - fs * .4, b: mid + fs * .4 }, row = hangs(el, L.t, L.b);
          if (row) out.push('"' + s.slice(0, 16) + '" hangs out of ' + row);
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
      }
      out.push(...this.breaks(box));
      for (const el of box.querySelectorAll('*')) {
        const s = getComputedStyle(el);
        if (!(el instanceof HTMLElement) || !vis(el)) continue;
        if (framed(s) && !/absolute|fixed/.test(s.position)) { const r = el.getBoundingClientRect(), of = hangs(el.parentElement, r.top, r.bottom); if (of) out.push(name(el) + ' hangs out of ' + of); }
        if (/auto|scroll/.test(s.overflowX) && el.scrollWidth > el.clientWidth + 1) out.push('scrolls sideways: ' + name(el));
        if (s.overflow !== 'visible' || !/flex|grid/.test(s.display)) continue;
        const q = el.getBoundingClientRect();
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
    async result(r, ap, mates) {
      const result = { state: 'extracted', map: 'shipyard', mapName: '黒崎造船所', exName: '起重機船', killer: null, time: 588, cond: '夜霧（濃い）', kills: { stray: 11, warden: 6, rival: 2, boss: 1 },
        shots: 412, hits: 188, xp: 5480, lootValue: 386420, lostValue: 0, foundLost: 0, dmgDealt: 4120, dmgTaken: 386, found: [], ...r };
      const applied = { levelUps: 0, tasksDone: [], xp: result.xp, protected: false, caught: [], recording: null, ...ap };
      F.App.show('result', { result, applied, ...(mates && { mates }) });
      await new Promise((res) => { const t = setInterval(() => { if ([...document.querySelectorAll('.rs-t [data-count]')].every((el) => el.textContent.replace(/\D/g, '') === el.dataset.count)) { clearInterval(t); res(); } }, 60); });
    },
  };
  F.G.dev = false;
  F.App.applySettings();
}

const server = spawn(process.execPath, ['tools/serve.mjs', String(port)], { cwd: root, stdio: ['ignore', 'pipe', 'inherit'] });
let browser;

async function run(width, height, how) {
  const notch = how === 'notch', phone = width < 1000 || how === 'touch', land = width > height, D = '[' + width + 'x' + height + (notch ? ' notch' : '') + '] ';
  const page = await browser.newPage({ ...(phone ? devices['iPhone 13'] : {}), viewport: { width, height }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.setDefaultTimeout(8000);
  /** A finger, or the mouse. After something in a dialog it comes back no faster than people do: where one has just closed, the second half of a double tap is eaten (js/ui/dialog.js noTwin). */
  const press = async (sel, o) => { await (phone ? page.locator(sel).tap(o) : page.locator(sel).click(o)); if (sel.startsWith('#modal')) await page.waitForTimeout(420); };
  const look = (fn, arg) => page.evaluate(fn, arg);
  // entry animations; on a machine with a lot to do the fade of the tab has not even begun after 260 ms
  const settle = () => page.waitForTimeout(260).then(() => page.waitForFunction(() => !document.querySelector('.hub-pane')?.getAnimations().some((a) => a.playState === 'running')));
  const carded = () => page.waitForFunction(() => window.__fog.G.raid.t > 0.5);   // the card of the beginning takes no press in its first third of a second, and on a busy machine that is long
  const rules = async (what, sel = '#scr-hub') => {
    await settle();
    if (shots) await page.screenshot({ path: path.join(dir, width + 'x' + height + (notch ? '-notch' : '') + '-' + what.replace(/[^\wぁ-鿿ァ-ー]+/g, '_') + '.png') });
    const bad = await look((q) => window.__T.rules(q), sel);
    check(D + what + ': shared layout rules', !bad.length, bad.slice(0, 6));
  };
  const clean = () => look(() => { document.getElementById('toasts').innerHTML = ''; });
  /** What the large map shows, what lies on top of something there and which names it has not (yet). */
  const chart = () => look(async () => {
    const { BigMap } = await import('./js/ui/bigmap.js'), { VAULTS, vaultLabel } = await import('./js/data/vaults.js'), T = window.__T, m = T.M.MAPS[window.__fog.G.profile.flags.map], frame = () => new Promise((r) => requestAnimationFrame(r));
    for (let i = 0; i < 200 && document.querySelector('.bigmap') && !BigMap.now(); i++) await frame();
    await frame(); await frame();
    const n = BigMap.now();
    if (!n) return null;
    const box = (q) => [q.x - q.w / 2, q.y - q.h / 2, q.x + q.w / 2, q.y + q.h / 2], round = (q, r) => [q.x - r, q.y - r, q.x + r, q.y + r], hit = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 0.1 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 0.1;
    const w = m.rows[0].length * n.s, h = m.rows.length * n.s, over = [], KIND = { always: '常時', chance: '不定期', paid: '有料', switch: '要起動' };
    n.names.forEach((a, i) => {
      const q = box(a), on = [...n.names.slice(i + 1).map((b) => [b.text, box(b)]), ...n.exits.map((e) => ['exit ' + e.n, round(e, n.r)]), ...n.panels.map((p) => [p.name + '’s mark', round(p, n.d)]), ...n.vaults.map((v) => [v.v.name + '’s mark', round(v, 7)]), ...(n.whole ? [['the scale', n.bar]] : [])].filter(([, b]) => hit(q, b)).map(([t]) => t);
      if (q[0] < 0 || q[1] < 0 || q[2] > w || q[3] > h) on.push('the edge');
      if (on.length) over.push(a.text + ' on ' + on.join());
    });
    // the marks stand where the things are, all of them on the chart
    m.extracts.forEach((e, i) => { const q = n.exits.find((x) => x.n === i + 1), [x, y, ew, eh] = e.rect; if (!q || Math.abs(q.x - (x + ew / 2) * n.s) > n.r + 2 || Math.abs(q.y - (y + eh / 2) * n.s) > n.r + 2 || q.x < n.r || q.y < n.r || q.x > w - n.r || q.y > h - n.r) over.push('the mark of ' + e.name); });
    m.switches.forEach((p) => { const q = n.panels.find((x) => x.name === p.name); if (!q || Math.hypot(q.x - (p.x + 0.5) * n.s, q.y - (p.y + 0.5) * n.s) > 1 || m.extracts[q.n - 1]?.switchId !== p.id) over.push('the mark of ' + p.name); });
    // nearer, the scale covers no exit and no plate as long as there is a corner of the window without one
    const things = [...n.exits.map((e) => ['exit ' + e.n, round(e, n.r)]), ...n.names.filter((a) => a.of !== 'zone').map((a) => [a.text, box(a)])], [bx, by] = [n.bar[2] - n.bar[0], n.bar[3] - n.bar[1]], beneath = (b) => things.filter(([, t]) => hit(b, t)).map(([t]) => t);
    const free = [[0, 0], [n.bw - bx, 0], [0, n.bh - by], [n.bw - bx, n.bh - by]].some(([x, y]) => !beneath([x - n.ox, y - n.oy, x - n.ox + bx, y - n.oy + by]).length);
    if (!n.whole && free) beneath(n.bar).forEach((t) => over.push('the scale on ' + t));
    const has = (of, text, word) => n.names.some((q) => q.of === of && q.text === text && (word === undefined || q.word === word)), c = document.querySelector('.bm-view canvas'), g = c.getContext('2d'), colours = new Set();
    for (let y = 0.5; y < 24; y++) for (let x = 0.5; x < 24; x++) colours.add(g.getImageData(c.width * x / 24, c.height * y / 24, 1, 1).data.join());
    const v = document.querySelector('.bm-view').getBoundingClientRect();
    return { s: n.s, whole: n.whole, most: n.most, x: n.ox, y: n.oy, w, h, bw: n.bw, bh: n.bh, over, colours: colours.size, px: Math.min(...n.names.map((q) => q.px)), left: v.left, top: v.top, z: v.width / n.bw, share: Math.max(v.width / innerWidth, v.height / innerHeight),
      noExit: m.extracts.filter((e) => !has('exit', e.name)).map((e) => e.name), noKind: m.extracts.filter((e) => !has('exit', e.name, KIND[e.kind])).map((e) => e.name),
      none: [...m.switches.filter((e) => !has('panel', e.name)), ...m.zones.filter((e) => !has('zone', e.name))].map((e) => e.name), noVault: (VAULTS[m.id] || []).map(vaultLabel).filter((t) => !has('vault', t)), scale: document.querySelector('.bm-bar').textContent, bar: document.querySelector('.bm-bar i').getBoundingClientRect().width / n.s / (v.width / n.bw),
      ends: ['out', 'in'].map((a) => document.querySelector('.bm-zoom [data-act="' + a + '"]').getAttribute('aria-disabled')).join() };
  });
  /** A press whose click has arrived: on a busy machine a finger's comes later than the tap is reported. One that the browser swallows changes nothing, and that is found. */
  const hit = async (sel) => { await look(() => { window.__hit = false; addEventListener('click', () => { window.__hit = true; }, { capture: true, once: true }); }); await press(sel); await page.waitForFunction(() => window.__hit, null, { timeout: 3000 }).catch(() => {}); };
  /** The large map of one destination, from the picture and back; `hands`: with everything the hands can do on it. */
  const bigMap = async (map, hands) => {
    await look((map) => { window.__T.fresh(8).flags.map = map; window.__fog.App.show('hub', 'deploy'); }, map);
    await settle();
    const N = D + '出撃: the large map of ' + map + ': ', open = () => look(() => document.getElementById('modal').classList.contains('on')), smallest = Math.min(width, height) < 600 ? 11.5 : 12;
    await hit('.dp-mapimg');
    const c = await chart(), steps = [c];
    check(N + 'the picture opens it: all of the chart, as large as the screen lets it, with the scale', !!c && c.whole && c.x >= 0 && c.y >= 0 && c.x + c.w <= c.bw + 1 && c.y + c.h <= c.bh + 1 && Math.max(c.w / c.bw, c.h / c.bh) > 0.99 && c.share > 0.88 && c.colours > 12 && c.scale === '30m' && Math.abs(c.bar - 30) < 0.6 && c.ends === 'true,false', c);
    if (!c) return;
    await rules('出撃 地図 ' + map, '#modal');
    while (!steps.at(-1).most && steps.length < 8) { await hit('.bm-zoom [data-act="in"]'); steps.push(await chart()); }
    const z = steps.at(-1), over = steps.flatMap((q) => q.over);
    check(N + 'every exit has its name at once, with its kind from the first step on; nothing lies on top of anything, at any step', !over.length && steps.every((q) => !q.noExit.length && q.px >= smallest) && steps.slice(1).every((q) => !q.noKind.length), { over: over.slice(0, 6), names: steps.map((q) => [q.px, q.noExit, q.noKind]) });
    check(N + 'one step with + brings every name that had no room, and at the end + says that it is the end', steps.length > 2 && steps.every((q, i) => !i || (q.s > steps[i - 1].s && !q.whole && !q.none.length)) && z.ends === 'false,true', steps.map((q) => [+q.s.toFixed(2), q.none.length, q.ends]).concat([z.none]));
    check(N + 'nearer, every padlock on the water says which vault it is', !z.noVault.length, steps.map((q) => q.noVault));
    await rules('出撃 地図 ' + map + ' near', '#modal');
    if (hands) {
      await hit('.bm-zoom [data-act="whole"]');
      const all = await chart(); await hit('.bm-zoom [data-act="in"]'); await hit('.bm-zoom [data-act="in"]'); const near = await chart(); await hit('.bm-zoom [data-act="out"]'); const back = await chart(); await hit('.bm-zoom [data-act="in"]');
      check(N + '全体 shows all of it again, − goes one step back', all.whole && Math.abs(all.s - c.s) < 0.01 && !near.whole && back.s < near.s && back.s > all.s, [all.s, near.s, back.s]);
      // a finger or two, or the mouse and its wheel
      const on = (q, [x, y]) => [q.left + q.bw * x * q.z, q.top + q.bh * y * q.z], b = await chart(), [mx, my] = on(b, [0.5, 0.5]);
      const cdp = phone ? await page.context().newCDPSession(page) : null, touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
      if (phone) { await touch('touchStart', [[mx, my]]); for (let i = 1; i <= 5; i++) await touch('touchMove', [[mx - 14 * i, my - 8 * i]]); await touch('touchEnd', []); } else { await page.mouse.move(mx, my); await page.mouse.down(); await page.mouse.move(mx - 70, my - 40, { steps: 5 }); await page.mouse.up(); }
      const d = await chart();
      check(N + 'the scale stands on no exit wherever one has pushed it', !b.over.length && !d.over.length, [b.over, d.over]);
      check(N + 'a drag moves it along with the ' + (phone ? 'finger' : 'mouse'), Math.abs((d.x - b.x) * b.z + 70) < 4 && Math.abs((d.y - b.y) * b.z + 40) < 4 && d.s === b.s && (await open()), [b.x, b.y, d.x, d.y, b.z]);
      if (phone) {
        await hit('.bm-zoom [data-act="whole"]');
        const e = await chart();
        check(N + 'the buttons hear a tap at once after a flick', e.whole, [d.s, e.s]);
        await touch('touchStart', [[mx - 40, my], [mx + 40, my]]); for (let i = 1; i <= 6; i++) await touch('touchMove', [[mx - 40 - 10 * i, my], [mx + 40 + 10 * i, my]]); await touch('touchEnd', []); const f = await chart();
        check(N + 'two fingers drawn apart make it larger, as far as they go', Math.abs(f.s / e.s - 2.5) < 0.2 && (await open()), [e.s, f.s]);
      } else {
        const spot = [0.6, 0.4], tile = (q) => [(q.bw * spot[0] - q.x) / q.s, (q.bh * spot[1] - q.y) / q.s];
        await page.mouse.move(...on(d, spot)); await page.mouse.wheel(0, 120); const v = await chart(); await page.mouse.wheel(0, -120); const w = await chart(), [t0, t1, t2] = [d, v, w].map(tile);
        check(N + 'the wheel makes it smaller and larger around the pointer', v.s < d.s / 1.1 && w.s > v.s * 1.1 && Math.hypot(t0[0] - t1[0], t0[1] - t1[1]) < 0.6 && Math.hypot(t2[0] - t1[0], t2[1] - t1[1]) < 0.6, { s: [d.s, v.s, w.s], t0, t1, t2 });
      }
    }
    if (map === 'refinery') { await page.keyboard.press('Escape'); await page.waitForTimeout(420); } else await press('#modal .bm-x');
    const shut = [!(await open()), await look(() => document.querySelector('.hub-tab.on').dataset.tab === 'deploy' && document.activeElement?.closest('.dp-mapimg') !== null)];
    check(N + (map === 'refinery' ? 'Esc' : '×') + ' closes it, and one is at the picture again', shut.every(Boolean), shut);
  };
  const load = async () => {
    await page.goto('http://localhost:' + port + '/index.html?dev=1&seed=73&god');
    await page.waitForFunction(() => window.__fogBooted && window.__fog?.G.screen === 'title');
    await look(inPage);
    await look(() => document.fonts.ready);
    if (!notch) return;
    // the screens read --safe-*, the controls of the raid (input.js) the insets themselves
    await look(() => {
      for (const [k, v] of [['l', 47], ['r', 47], ['b', 21]]) document.documentElement.style.setProperty('--safe-' + k, v + 'px');
      document.head.appendChild(document.createElement('style')).textContent = '.tc-probe { padding: 0 47px 21px !important; }';
      dispatchEvent(new Event('resize'));
    });
    await settle();
    check(D + 'the controls know the notch', await look(() => { const s = window.__fog.Input.getLayout().safe; return s.l === 47 && s.r === 47 && s.b === 21; }));
  };
  await load();

  /** 引き継ぎコード (js/ui/copyui.js): the rows that lead there and its sheets, with the longest words there are; what it does: friend.e2e.mjs. */
  const carry = async () => {
    const word = (t) => page.waitForFunction((t) => document.querySelector('.cy-say')?.textContent.includes(t), t), whole = () => look(() => [...document.querySelectorAll('#modal :is(button, input, p, dt, dd, h3)')].filter((e) => e.textContent || e.value || e.placeholder).filter((e) => !window.__T.shown(e)).map((e) => e.className + ' ' + e.textContent));
    const sheet = async (sel) => { await press(sel); await page.waitForSelector('#modal.on .cy'); await page.waitForTimeout(400); }, fits = async (what) => { await rules(what, '#modal'); const off = await whole(); check(D + what + ': everything in sight', !off.length, off); };
    const rich = () => look(async () => { const T = window.__T, p = T.fresh(T.M.XP.levels.length, 123456789); p.xp = 12345678; p.stats.raids = 1234; window.__fog.App.save(); window.__fog.App.show('hub', 'settings'); return (await import('/js/core/copy.js')).writeCopy(p); });
    const code = await rich();
    await look(() => document.querySelector('[data-st="paste"]').scrollIntoView({ block: 'center' }));
    await rules('設定 引き継ぎコード');
    await sheet('[data-st="copy"]');
    check(D + '引き継ぎコード: the web site has a file as well', await look(() => [...document.querySelectorAll('#modal .btn')].map((b) => b.textContent).join()) === '閉じる,ファイルに残す,写す');
    await fits('引き継ぎコード');
    await press('#modal [data-act="file"]'); await word('ファイルに残した');
    await fits('引き継ぎコード ファイル');
    const h = () => look(() => document.querySelector('#modal .dlg-row').offsetHeight), low = await h();
    await press('#modal [data-act="copy"]'); await word('写した');
    check(D + '引き継ぎコード: 「写した」 stays in its row', await h() === low, [low, await h()]);
    await look(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('no')); document.execCommand = () => false; });
    await press('#modal [data-act="copy"]'); await word('写せなかった');
    check(D + '引き継ぎコード: nor does it say so when it is not', await look(() => document.querySelector('#modal [data-act="copy"]').textContent) === '写す');
    await fits('引き継ぎコード 写せなかった');
    await press('#modal [data-close]');
    await sheet('[data-st="paste"]');
    await fits('続きから遊ぶ');
    for (const [t, w] of [['', '引き継ぎコードがない'], [code.slice(0, 200), 'コードが途中で切れている'], ['FOGLINE9.' + code.slice(9), '新しい版で作ったコード']]) { await page.locator('.cy-f').fill(t); await press('#modal [data-act="look"]'); await word(w); await fits('続きから遊ぶ ' + w); }
    await page.locator('.cy-f').fill(code);
    await page.waitForSelector('.cy-two'); await page.waitForTimeout(400);
    await fits('この進行で続けますか');
    await press('#modal [data-close]');
    // in the frame of another site Safari keeps nothing after it is quit
    await page.addInitScript(() => { window.GestureEvent = function GestureEvent() {}; window.parent = { get location() { throw new DOMException('no', 'SecurityError'); } }; });
    await load();
    for (const [what, act, raids] of [['出撃 続きから遊ぶ', 'paste', 0], ['出撃 引き継ぎコードを作る', 'copy', 7]]) {
      await look((raids) => { window.__fog.G.dev = true /* 仲間と出撃 is there too */; const p = window.__T.fresh(raids ? window.__T.M.XP.levels.length : 1, 25000); p.stats.raids = raids; p.flags.tutorial = !raids; if (raids) { p.credits = 123456789; p.returns = [{ round: 0, items: [window.__T.M.newItem('helm_combat')] }]; } window.__fog.App.show('hub', 'deploy'); }, raids);
      await rules(what);
      const seen = await look(() => ({ acts: [...document.querySelectorAll('.dp-copy [data-act]')].map((b) => b.dataset.act).join(), row: window.__T.shown('.dp-copy .nw'), go: window.__T.shown('.dp-go'), coop: window.__T.shown('.dp-coop'), chip: document.querySelector('#scr-hub [data-cloud]').textContent }));
      check(D + what + ': the row is there, and nothing that starts a raid has gone out of sight', seen.acts === act && seen.row && seen.go && seen.coop && seen.chip === '一時保存', seen);
    }
    await look(() => { window.__fog.G.dev = false; });
    await sheet('.dp-copy .nw');
    await fits('引き継ぎコード in a frame');
    await press('#modal [data-close]');
    await look(() => { window.__fog.App.show('hub', 'settings'); document.querySelector('[data-cloudtext]').scrollIntoView({ block: 'center' }); });
    await rules('設定 一時保存');
  };
  if (opt('part') === 'code') { await carry(); check(D + 'no page errors', !errors.length, errors.slice(0, 3)); return; }

  // ------------------------------------------------------------------ 出撃
  await look(() => { window.__T.fresh(1); window.__fog.App.show('hub', 'deploy'); });
  await settle();
  const dep = await look(() => {
    const T = window.__T, $ = (s) => document.querySelector('#scr-hub ' + s);
    return { choices: [...document.querySelectorAll('.dp-choice')].map((b) => [b.textContent, b.disabled, T.shown(b)]), go: T.shown($('.dp-go')), track: T.shown($('[data-act="track"]')),
      resup: [$('.dp-resup').textContent, $('.dp-resup').disabled] };
  });
  check(D + '出撃: four areas on screen, three locked with their level', dep.choices.length === 4 && dep.choices.every((c) => c[2]) &&
    !dep.choices[0][1] && dep.choices[1][1] && /Lv 3/.test(dep.choices[1][0]) && dep.choices[2][1] && /Lv 5/.test(dep.choices[2][0]) && dep.choices[3][1] && /Lv 7/.test(dep.choices[3][0]), dep.choices);
  check(D + '出撃: radio banner and deploy button on screen', dep.go && dep.track, dep);
  check(D + '出撃: nothing to restock is said quietly', dep.resup[0] === '補充済み' && dep.resup[1], dep.resup);
  await rules('出撃 Lv 1');

  // which map, every way out of it with what it asks for, go: one view on every map, with and without the row 仲間と出撃, also when the 支給品 box takes its share, and on
  // the phones between the sizes above. The buttons carry all they ever have to: danger, running jobs, a rumour
  const near = notch ? [[812, 375], [852, 393], [844, 340]] : width === 640 ? [[740, 360], [800, 360], [750, 342], [693, 360]] : width === 360 ? [[375, 667], [360, 780]] : width === 667 ? [[667, 331], [812, 325], [640, 340], [692, 320]] : [];
  for (const [w, h] of [...near, [width, height]]) {
    await page.setViewportSize({ width: w, height: h });
    const S = await look(async () => {
      const T = window.__T, M = T.M, ids = Object.keys(M.MAPS), out = { maps: ids.length, hidden: [], bad: [], high: 0, says: [], exits: [], soft: 0 };
      const small = Math.min(innerWidth, innerHeight) <= 340;
      for (const map of [...ids, ...ids.map((id) => id + '+仲間'), '支給品']) {
        const kit = map === '支給品', crew = map.endsWith('+仲間'), id = map.replace('+仲間', ''), p = T.fresh(kit ? 1 : 8, kit ? 200 : 184000);
        window.__fog.G.dev = crew;
        p.flags.map = id;
        if (kit) { Object.assign(p.loadout, { primary: null, secondary: null }); p.loadout.pockets.items = []; p.stash.items = []; }
        else {
          for (const t of M.ALL_TASKS) if (t.goal.map) p.tasks[t.id] = { state: 'active', progress: 0 };
          p.rumor = { id: 'x_bell', map: id, lock: M.LOCKS[id][0][0], until: M.shopRound(p) + 2 };
          p.hideout.comms = crew ? 3 : 1 + ids.indexOf(id) % 3;
        }
        window.__fog.App.show('hub', 'deploy');
        await new Promise((r) => setTimeout(r, 260));
        if (!kit) {   // which raid comes next decides what the radio has to say: here the longest it ever has, its receiver lies on the outskirts of the district with the longest name
          const news = document.querySelector('.dp-facts > div:nth-child(5) .ph'), far = M.mapById(id, 8).zones.map((z) => z.name).sort((a, b) => b.length - a.length)[0] + 'の外れ';
          news.innerHTML = news.innerHTML.replace(/^(受信機は(?:<wbr>)?)[^、]*/, '$1' + far);
          if (!news.textContent.startsWith('受信機は' + far)) out.hidden.push(map + ' not the longest news: ' + news.textContent);
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));   // the end of the list looks at its lines anew
        }
        for (const sel of ['.dp-choice', '.dp-state.warn', '.dp-go', ...(kit ? ['[data-act="freekit"]'] : []), ...(crew ? ['[data-act="coop"]'] : []), ...(!kit && innerHeight >= 700 ? ['.dp-facts dd'] : [])]) {
          const els = [...document.querySelectorAll('#scr-hub ' + sel)];
          if ((!els.length && sel !== '.dp-state.warn') || !els.every((el) => T.shown(el))) out.hidden.push(map + ' ' + sel);
        }
        // every exit. On the lowest phones and the narrowest, and beside the box of the 支給品, at least the sure ones and the beginning of the next kind, and the list ends softly where it goes on
        const next = document.querySelector('.dp-down');
        next.style.pointerEvents = 'none';   // one sees through it
        const ways = [...document.querySelectorAll('.dp-ex > div')].map((g) => [...g.querySelectorAll('li')].map((li) => T.shown(li))), all9 = ways.flat().every(Boolean);
        next.style.pointerEvents = '';
        const lines = (els) => els.flatMap((e) => { const r = document.createRange(); r.selectNodeContents(e); return [...r.getClientRects()]; });
        const soft = ['.dp-right', '.dp-scroll'].some((s) => { const c = getComputedStyle(document.querySelector(s)); return c.display !== 'contents' && c.maskImage.includes('gradient'); });
        const some = kit && small ? ways[0][0] : ways[0].every(Boolean) && ways[1][0];
        const end = ['.dp-right', '.dp-scroll'].map((s) => document.querySelector(s)).find((b) => getComputedStyle(b).display !== 'contents').getBoundingClientRect().bottom;
        // where not even the first line of the facts is whole, an arrow says that something follows, and no sliver of a line stands above it; a later line that is cut ends softly
        const first = document.querySelector('.dp-facts dt').getBoundingClientRect(), line = first.bottom <= end + 1, down = next.getBoundingClientRect(), tip = down.bottom - 4.5 - end, arrow = down.height > 0;
        const half = line && lines([...document.querySelectorAll('.dp-facts > div > *, .dp-zones li')]).some((r) => r.top < end - 3 && r.bottom > end + 2);
        if (!ways.length || soft !== (!all9 || half) || !(all9 || ((small || kit) && some))) out.hidden.push(map + ' .dp-ex li ' + JSON.stringify(ways) + (soft ? ' soft' : '') + (half ? ' half a line' : ''));
        if (arrow !== (all9 && !line) || (arrow && (tip < 0 || tip > 8)) || (line || !all9) !== (getComputedStyle(document.querySelector('.dp-facts')).opacity === '1')) out.hidden.push(map + ' arrow ' + [arrow, Math.round(tip)]);   // it stands in the gap right below the list
        // the picture, the only way to the large map: in sight lying down and where the facts are, on no word of the list, a finger wide; elsewhere never a sliver of it, and gone only while the arrow stands for it
        const pic = document.querySelector('.dp-mapimg'), q = pic.getBoundingClientRect(), look = getComputedStyle(pic.parentElement);
        if (!kit && (innerWidth > innerHeight || innerHeight >= 700) && !(q.width >= 44 && q.height >= 43.5 && q.bottom <= end + 1 && pic.contains(document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2)))) out.hidden.push(map + ' the way to the large map ' + [q.x, q.y, q.width, q.height].map(Math.round));
        if (look.display === 'contents' || look.opacity === '1' ? q.top > end - 8 && q.top < end : !arrow) out.hidden.push(map + ' picture');
        const under = [...document.querySelectorAll('.dp-ex dt, .ex-name, .ex-k')].filter((e) => [...e.getClientRects()].some((r) => r.width && Math.min(r.right, q.right) - Math.max(r.left, q.left) > 0 && Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top) > 0));
        if (under.length) out.hidden.push(map + ' the picture lies on ' + under.map((e) => e.textContent));
        if (arrow) {   // a finger on the arrow, or a little beside it, scrolls on; it must not find 出撃する
          const at = [-12, 0, 4].map((dy) => document.elementFromPoint(down.x + down.width / 2, end + tip + dy)?.closest('button')?.dataset.act);
          if (at.join() !== 'down,down,down' || down.width < 44 || down.height < 44) out.hidden.push(map + ' the arrow is ' + at + ' ' + [down.width, down.height]);
          if (!out.arrow) out.arrow = map;
        }
        // what they say: the kinds from the surest on, each with its exits, their numbers (as on the picture) and what differs between them
        const m = M.mapById(kit ? 'port' : id, 8), KIND = { always: '常時', chance: '不定期', paid: '有料', switch: '要起動' }, panel = (e) => m.switches.find((s) => s.id === e.switchId).name;
        const want = Object.keys(KIND).map((k) => [KIND[k], m.extracts.map((e, i) => [e, i]).filter(([e]) => e.kind === k).map(([e, i]) => (i + 1) + e.name + (k === 'chance' ? Math.round(e.p * 100) + '%' : k === 'paid' ? e.cost.toLocaleString('en-US') + ' CR' : k === 'switch' ? panel(e) + 'を起動後' + e.delay + '秒' : ''))]).filter(([, l]) => l.length);
        // what one reads of it: of the panel and its seconds one of two forms, the short one in the narrowest lists and on the lowest screens
        const read = (li) => { const t = [], w = document.createTreeWalker(li, NodeFilter.SHOW_TEXT); while (w.nextNode()) if (w.currentNode.parentElement.checkVisibility()) t.push(w.currentNode.data); return t.join('').replace(/で(\d+)秒後$/, 'を起動後$1秒'); };
        const says = [...document.querySelectorAll('dl.dp-ex > div')].map((g) => [g.querySelector(':scope > dt').textContent, [...g.querySelectorAll(':scope > dd > ul > li')].map(read)]);
        const brief = getComputedStyle(document.querySelector('.ex-k .brief')).display !== 'none', small12 = parseFloat(getComputedStyle(document.querySelector('.ex-name')).fontSize) < 13;
        if (brief !== small12) out.exits.push(map + ' the ' + (brief ? 'short' : 'long') + ' form');   // the short one goes with the small letters of a narrow list
        if (JSON.stringify(says) !== JSON.stringify(want)) out.exits.push(map + ' ' + JSON.stringify(says));
        // a name and its number on one line, whole
        for (const n of document.querySelectorAll('.dp-ex .ex-name')) { const a = n.querySelector('.ex-n').getBoundingClientRect(), r = document.createRange(); r.selectNode(n.lastChild); const b = r.getClientRects(); if (b.length !== 1 || Math.abs((a.top + a.bottom) - (b[0].top + b[0].bottom)) > 6 || b[0].left < a.right) out.exits.push(map + ' broken: ' + n.textContent); }
        out.high = Math.max(out.high, ...[...document.querySelectorAll('.dp-choice')].map((e) => e.offsetHeight));
        if (kit) continue;
        out.bad.push(...T.rules('#scr-hub').map((b) => map + ' ' + b));
        // the danger as it is drawn: how many of the cells differ from an empty one
        const cells = (el) => [...el.querySelectorAll('.dg b')].map((b) => getComputedStyle(b).backgroundColor), all = [...document.querySelectorAll('.dp-choice')].map(cells), none = all[0].at(-1);
        const facts = document.querySelector('.dp-facts'), sky = M.commsIntel(p, id).forecast;
        out.says.push([id, all.map((c) => c.filter((x) => x !== none).length).join(''), cells(facts).filter((x) => x !== none).length, T.shown('.dp-go small') && document.querySelector('.dp-go small').textContent === sky && facts.textContent.includes('天候' + sky), /〜|｜/.test(facts.textContent), [...facts.querySelectorAll('dt')].slice(-2).map((t) => t.textContent).join()]);
      }
      window.__fog.G.dev = false;
      return out;
    });
    check(D + '出撃: map buttons, every exit, what to put right and the deploy button in one view at ' + w + 'x' + h + (h < 700 ? '' : ', the facts too'), S.maps === 4 && !S.hidden.length, S.hidden);
    if (S.arrow) {   // … for real, on the first map that has one: the facts come into sight, and nothing else happens
      await look((map) => { const p = window.__T.fresh(8); window.__fog.G.dev = map.endsWith('+仲間'); p.flags.map = map.replace('+仲間', ''); window.__fog.App.show('hub', 'deploy'); }, S.arrow);
      await settle();
      const there = await look(() => document.querySelector('.dp-down').offsetHeight > 0);
      if (there) await hit('.dp-down');
      await page.waitForTimeout(700);
      const after = await look(() => { window.__fog.G.dev = false; const end = ['.dp-right', '.dp-scroll'].map((s) => document.querySelector(s)).find((b) => getComputedStyle(b).display !== 'contents'), r = document.querySelector('.dp-facts dt').getBoundingClientRect(); return { screen: window.__fog.G.screen, sheet: document.getElementById('modal').classList.contains('on'), top: Math.round(end.scrollTop), facts: r.bottom <= end.getBoundingClientRect().bottom + 1, arrow: document.querySelector('.dp-down').offsetHeight > 0 }; });
      check(D + '出撃: the arrow under the list scrolls on to the facts at ' + w + 'x' + h, !there || (after.screen === 'hub' && !after.sheet && after.top > 20 && after.facts && !after.arrow), after);
      if (phone) {   // a finger that swipes from the arrow upwards moves the list like anywhere else on it
        await look(() => { for (const s of ['.dp-right', '.dp-scroll']) document.querySelector(s).scrollTop = 0; });
        await settle();
        const [x, y] = await look(() => { const r = document.querySelector('.dp-down').getBoundingClientRect(); return [r.x + r.width / 2, r.bottom - 6]; }), cdp = await page.context().newCDPSession(page), touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y]) => ({ x, y })) });
        await touch('touchStart', [[x, y]]); for (let i = 1; i <= 6; i++) await touch('touchMove', [[x, y - 10 * i]]); await touch('touchEnd', []); await page.waitForTimeout(500);
        const swept = await look(() => [window.__fog.G.screen, document.getElementById('modal').classList.contains('on'), Math.max(...['.dp-right', '.dp-scroll'].map((s) => document.querySelector(s).scrollTop))]);
        check(D + '出撃: a finger that swipes from the arrow moves the list along at ' + w + 'x' + h, !there || (swept[0] === 'hub' && !swept[1] && Math.abs(swept[2] - 60) < 4), swept);
      }
    }
    check(D + '出撃: each exit stands under its kind with its number and its chance, price or panel with the seconds at ' + w + 'x' + h, !S.exits.length, S.exits);
    check(D + '出撃: with jobs and a rumour on every map the buttons stay one row of 44 to 47 px, nothing breaks a rule at ' + w + 'x' + h, S.high >= 44 && S.high <= 47 && !S.bad.length, [S.high, ...S.bad.slice(0, 6)]);
    check(D + '出撃: each map shows a danger of its own, the weather stands on the deploy button, the 通信室 reports and the odds of the finest things stand last at ' + w + 'x' + h, S.says.length === 2 * S.maps && S.says.every(([, all, own, sky, odd, last], i) => all === '1234' && own === i % S.maps + 1 && sky && !odd && last === '通信室,幻級以上'), S.says);
  }
  // the facts below the map, with everything the 通信室 can tell
  for (const map of await look(() => Object.keys(window.__T.M.MAPS))) {
    await look((map) => { const p = window.__T.fresh(8); p.flags.map = map; p.hideout.comms = 3; window.__fog.App.show('hub', 'deploy'); }, map);
    await settle();
    await look(() => document.querySelector('.dp-facts').scrollIntoView({ block: 'end' }));
    const bad = await look(() => window.__T.rules('#scr-hub'));
    if (shots) await page.screenshot({ path: path.join(dir, width + 'x' + height + (notch ? '-notch' : '') + '-出撃_' + map + '.png') });
    check(D + '出撃: the facts of ' + map + ' with the report of the 通信室: shared layout rules', !bad.length, bad.slice(0, 6));
  }
  // the large map: all of the chart at first, with every exit; each step nearer brings the names there was no room for, and never one on top of another
  for (const map of await look(() => Object.keys(window.__T.M.MAPS))) await bigMap(map, map === 'port');
  if (opt('part') === 'deploy') return;

  // the longest names there are, in every slot and in the rumour
  await look(() => {
    const T = window.__T, M = T.M, p = T.fresh(20, 2486400), all = Object.values(M.ITEMS), long = (f) => M.newItem(all.filter(f).sort((a, b) => b.name.length - a.name.length)[0].id), lo = p.loadout;
    for (const k of ['armor', 'helmet', 'aux', 'rig', 'backpack']) lo[k] = long((d) => d.type === k);
    lo.primary = long((d) => d.type === 'weapon' && d.wclass !== 'pistol'); lo.secondary = long((d) => d.type === 'weapon' && d.wclass === 'pistol');
    const lock = Object.values(M.LOCK_BY_ID).sort((a, b) => (M.MAPS[b.map].name + b.zone + b.box).length - (M.MAPS[a.map].name + a.zone + a.box).length)[0];
    p.rumor = { id: all.filter((d) => d.rarity === 6).sort((a, b) => b.name.length - a.name.length)[0].id, map: lock.map, lock: lock.id, until: M.shopRound(p) + 2 };
    window.__fog.App.show('hub', 'deploy');
  });
  await rules('出撃 longest names');
  await look(() => { for (const e of document.querySelectorAll('.lo-list, .dp-news')) e.scrollIntoView({ block: 'end' }); });
  await rules('出撃 longest names, further down');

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
    for (const id of ['medkit', 'hemostat', 'bandage', 'bandage']) T.put(id);
    T.M.giveItems(p.stash, 'a9_fmj', 120);
    window.__fog.App.show('hub', 'deploy');
  });
  await settle();
  const free = await look(() => document.querySelector('.dp-resup').textContent);
  await press('.dp-resup');
  check(D + '出撃: 補充 from the stash costs nothing', free === '補充0 CR' && await look(() => window.__fog.G.profile.credits === 40 && document.querySelector('.dp-resup').textContent === '補充済み'), free);
  await clean();
  // badly hurt, without a gun or money: every way out is on the screen, and works
  await look(() => {
    const T = window.__T, p = T.fresh(3, 300);
    p.loadout.primary = p.loadout.secondary = null; p.stash.items = [];
    p.body = { hp: { head: 0.3, chest: 0.35, belly: 0.35, armL: 0.35, armR: 0.35, legL: 0.35, legR: 0 }, frac: ['armL'], w: 30, e: 30, fr: 0, at: Date.now() };
    p.flags.ins = true;
    window.__fog.App.show('hub', 'deploy');
  });
  await rules('出撃 重傷');
  check(D + '出撃: badly hurt without a gun: free treatment and free kit in sight', await look(() => window.__T.shown('.dp-body [data-act="treatfree"]') && window.__T.shown('.dp-kit [data-act="freekit"]')));
  await press('.dp-body [data-act="treatfree"]');
  await press('.dp-kit [data-act="freekit"]');
  check(D + '出撃: both given, no charge', await look(() => { const p = window.__fog.G.profile; return p.credits === 300 && !p.body.frac.length && p.body.hp.legR >= 0.55 && p.loadout.secondary?.id === 'pistol_hound'; }));
  // what is not in order: one line, a sheet with a button for each point
  await look(() => {
    const T = window.__T, p = T.fresh(5, 90000);
    p.loadout.pockets.items = []; p.loadout.backpack.g.items = []; T.put('v_watch', p.loadout.backpack.g);
    p.returns = [{ round: 0, items: [T.M.newItem('helm_combat')] }];
    window.__fog.App.show('hub', 'deploy');
  });
  await rules('出撃 with news');
  await press('.dp-state');
  await page.waitForTimeout(400);
  await rules('出撃の前に', '#modal');
  await press('.dp-check [data-act="resupply"]');
  await press('.dp-check [data-act="stow"]');
  // the insurance is told once, with the other points: it goes with the switch or when the sheet is closed
  check(D + '出撃の前に: the insurance is offered with its price', await look(() => { const b = document.querySelector('.dp-check [data-act="ins"]'); return !!b && document.querySelectorAll('.dp-check li').length === 1 && b.textContent.includes(window.__T.M.insuranceCost(window.__fog.G.profile).toLocaleString('en-US')); }));
  await press('.dp-check [data-act="ins"]');
  check(D + '出撃の前に: all points put right in the sheet', await look(() => !!document.querySelector('.dp-allset') && window.__fog.G.profile.flags.ins && window.__fog.G.profile.stash.items.some((e) => e.it.id === 'v_watch')));
  await press('#modal [data-close]');
  check(D + '出撃: without the insurance it is not told again', await look(() => { const p = window.__fog.G.profile; p.flags.ins = false; window.__fog.App.show('hub', 'deploy'); return p.flags.insTold && !document.querySelector('.dp-state.warn'); }));
  await press('.dp-back .nw');
  check(D + '出撃: insured gear is fetched with one tap', await look(() => !document.querySelector('.dp-back') && window.__fog.G.profile.stash.items.some((e) => e.it.id === 'helm_combat')));
  await clean();

  // ------------------------------------------------------------------ 隠れ家
  const modules = await look(() => window.__T.M.MODULE_IDS);
  check(D + '隠れ家: six modules, the 通信室 last', modules.length === 6 && modules.at(-1) === 'comms', modules);
  for (const lv of [0, 1, 2, 3]) {
    await look((lv) => {
      const T = window.__T, p = T.fresh(lv ? 5 + lv : 1, 60000);
      for (const m of T.M.MODULE_IDS) p.hideout[m] = lv;
      if (lv) { T.put('j_bolts'); T.put('j_wires'); p.hideout.tray = [T.M.newItem('v_battery')]; }
      window.__fog.App.show('hub', 'hideout');
    }, lv);
    for (const m of lv === 2 ? ['bench', 'comms'] : modules) {
      await look((m) => { const b = document.querySelector('.ho-mod[data-id="' + m + '"]'); if (b.getAttribute('aria-selected') !== 'true') b.click(); }, m);
      await rules('隠れ家 ' + m + ' Lv ' + lv);
    }
  }
  // the list of the modules: all six at once, on the smallest screen the chosen one; building does not send it back to the top
  await look(() => {
    const T = window.__T, p = T.fresh(20, 900000);
    p.stash.items = [];
    for (const m of T.M.MODULE_IDS) p.hideout[m] = m === 'comms' ? 0 : 1;
    for (const [id, n] of T.M.MODULES.comms.levels[0].items) for (let i = 0; i < n; i++) T.put(id);
    window.__fog.App.show('hub', { tab: 'hideout', id: 'comms' });
  });
  await settle();
  const mods = () => look(() => { const l = document.querySelector('.ho-mods'), on = l.querySelector('.ho-mod.on'); return { all: [...l.querySelectorAll('.ho-mod')].map((e) => window.__T.shown(e)), on: window.__T.shown(on) && on.dataset.id, top: Math.round(l.scrollTop), lv: window.__fog.G.profile.hideout.comms }; });
  const m1 = await mods();
  await look(() => { const l = document.querySelector('.ho-mods'); window.__tops = []; new MutationObserver(() => window.__tops.push(Math.round(document.querySelector('.ho-mods').scrollTop))).observe(l.closest('.hub-pane'), { childList: true, subtree: true }); });
  await look(() => document.querySelector('.ho-up[data-id="comms"]').click());
  await page.waitForSelector('#modal.on .btn.primary');
  await page.waitForTimeout(320);
  await press('#modal .btn.primary');
  await page.waitForFunction(() => window.__fog.G.profile.hideout.comms === 1);
  const m2 = await mods(), tops = await look(() => window.__tops);   // right after the redraw, before a list could glide back
  check(D + '隠れ家: the sixth module in sight when it is opened, and at once after building it', m1.on === 'comms' && m2.on === 'comms' && m2.lv === 1 && tops.length > 0 && tops.every((t) => Math.abs(t - m1.top) < 2) && (height < 345 || (m1.all.length === 6 && m1.all.every(Boolean))), { m1, m2, tops });
  await clean();
  await look(() => { const T = window.__T, p = T.fresh(4, 60000); p.hideout.bench = 1; window.__fog.App.show('hub', { tab: 'hideout', id: 'r_a9' }); });
  await look(() => document.querySelector('.ho-rc[data-rc="r_a9"] .ho-chip.short').setAttribute('data-first', ''));
  await press('.ho-rc[data-rc="r_a9"] .ho-chip[data-first]');
  await page.waitForTimeout(400);
  check(D + '隠れ家: a missing material tells where to find it', await look(() => !!document.querySelector('#modal .card-l')));
  await look(() => document.querySelector('#modal [data-close]').click());
  await clean();

  // ------------------------------------------------------------------ 取引
  // BETA 0.8: 買う belongs to six traders, 今回の特需 stands beside 売る (a wanted item is something to sell), so it is opened there.
  await look(() => { const T = window.__T, p = T.fresh(1, 25000); p.stats.raids = 0; for (const k of Object.keys(localStorage)) if (/hint\.|met\./.test(k)) localStorage.removeItem(k); window.__fog.App.show('hub', { tab: 'trade' }); });
  await rules('取引 はじめて');
  check(D + '取引: a new player sees six faces and goods, no trust, no other views', await look(() => {
    const T = window.__T, f = [...document.querySelectorAll('.tr-f')];
    return f.length === 6 && f.every(T.shown) && !document.querySelector('.tr-main .sub, .tr-who .tr-pips, .tr-gain') && T.shown('.of-buy');
  }));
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
    F.App.show('hub', { tab: 'trade', mode: 'sell' });
    return ids;
  });
  await settle();
  const box = await look(() => ({ whole: window.__T.shown('.tr-hot'), items: [...document.querySelectorAll('.tr-hot-it')].map((e) => [e.textContent, e.classList.contains('have'), window.__T.shown(e)]), head: document.querySelector('.tr-hot-h').textContent }));
  check(D + '取引: the whole 今回の特需 box without scrolling', box.whole && box.items.length === 3 && box.items.every((i) => i[2]) && /^今回の特需あと3回\+35%$/.test(box.head), box);
  check(D + '取引: 所持 marks what the player owns, packed items too', box.items.map((i) => i[1]).join() === 'true,true,false' && box.items.every((i) => i[1] === /所持/.test(i[0])), box.items);
  await press('[data-act="hot"][data-id="' + hot[0] + '"]');
  await settle();
  check(D + '取引: a hot item in the stash leads to its row in 売る', await look((id) => {
    const row = document.querySelector('.of.found');
    return document.querySelector('[data-act="mode"][data-v="sell"]').getAttribute('aria-selected') === 'true' && row?.dataset.item === id && window.__T.shown(row.querySelector('.of-sell'));
  }, hot[0]));
  await rules('取引 売る');
  // a row with every mark it can get: wanted at the moment, for a job, for a collection, for the 隠れ家
  await look(() => {
    const T = window.__T, M = T.M, p = window.__fog.G.profile, was = [p.flags.demand, p.stash.items, p.tasks];
    window.__undo = () => { [p.flags.demand, p.stash.items, p.tasks] = was; window.__fog.App.show('hub', { tab: 'trade', mode: 'sell' }); };
    p.stash.items = []; p.tasks = { ...p.tasks, na_shelf: { state: 'active', progress: 0 } };
    for (let r = 5; r < 900 && M.hotCat(p) !== 'medsup'; r++) p.flags.demand = r * 3;
    const sup = Object.values(M.ITEMS).filter((d) => d.cat === 'medsup').sort((a, b) => b.name.length - a.name.length);
    for (const id of ['g_steth', 'g_petri', ...sup.slice(0, 4).map((d) => d.id)]) T.put(id);
    window.__fog.App.show('hub', { tab: 'trade', mode: 'sell' });
    document.querySelector('.tr-win').scrollIntoView({ block: 'start' });
  });
  await settle();
  const marks = await look(() => [Math.max(...[...document.querySelectorAll('.of.sell')].map((e) => e.querySelectorAll('.tag').length)), ...window.__T.rules('#scr-hub')]);
  if (shots) await page.screenshot({ path: path.join(dir, width + 'x' + height + (notch ? '-notch' : '') + '-取引_印.png') });
  check(D + '取引: a row of 売る with several marks and a long name keeps them inside', marks[0] >= 2 && marks.length === 1, marks.slice(0, 7));
  await look(() => window.__undo());
  await settle();
  await press('[data-act="hot"][data-id="' + hot[1] + '"]');
  check(D + '取引: a packed one leads to 倉庫', await look(() => document.querySelector('.hub-tab[data-tab="stash"]').getAttribute('aria-selected') === 'true' && /倉庫の画面から売れる/.test(document.querySelector('.toast')?.textContent)));
  if (phone && land && height <= 480) {
    await settle();
    const fit = await look(() => { const r = document.querySelector('.inv-hub').getBoundingClientRect(); return [r.top - document.querySelector('.hub-head').getBoundingClientRect().bottom, innerHeight - r.bottom, document.querySelector('.hub-pane:not([hidden])').dataset.pane]; });
    check(D + '倉庫: fills the space below the header', fit[2] === 'stash' && Math.abs(fit[0]) < 1.5 && Math.abs(fit[1] - (notch ? 21 : 0)) < 1.5, fit);
  }
  await clean();

  // a player in the middle of it: worn gear, wounds, insurance, tools, keys, a rumour
  const middle = (credits = 90000) => look((credits) => {
    const T = window.__T, M = T.M, p = T.fresh(7, credits), lo = p.loadout, now = M.shopRound(p);
    for (const id of ['minato', 'yoichi', 'nagi', 'kanna', 'toji', 'yura']) p.trust[id] = 50000;
    lo.primary = M.newItem('ar_kestrel', { d: 52 }); lo.secondary = M.newItem('pistol_hound', { d: 80 });
    lo.armor = M.newItem('vest_plate', { d: 20 }); lo.helmet = M.newItem('helm_combat', { d: 12 });
    p.stash.items = [];
    for (const id of ['tool_gun_parts', 'tool_arm_rivet', 'key_vault', 'key_port_01', 'v_docs', 'g_dc_unsent', 'j_tape']) T.put(id);
    p.body = { hp: { head: 1, chest: 0.7, belly: 0.9, armL: 0.4, armR: 1, legL: 0.2, legR: 0.8 }, frac: ['legL'], w: 45, e: 30, fr: 0, at: Date.now() };
    p.rumor = { id: 'x_bell', map: 'port', lock: 'port_09', until: now + 2 };
    p.returns = [{ round: now, items: [M.newItem('helm_combat', { d: 9 }), M.newItem('smg_wasp', { d: 60 })] }, { round: now + 1, items: [M.newItem('bp_day')] }];
    p.flags.ins = false;
  }, credits);
  const visit = async (o) => { await look((o) => window.__fog.App.show('hub', { tab: 'trade', ...o }), o); await settle(); };
  await middle();
  for (const id of ['minato', 'yoichi', 'nagi', 'kanna', 'toji', 'yura']) for (const view of ['goods', 'barter', 'service']) {
    if (id === 'minato' && view === 'barter') continue;
    await visit({ trader: id, view });
    const bad = await look(() => window.__T.rules('#scr-hub')), at = await look(() => [document.querySelector('.tr-f.on')?.dataset.id, document.querySelector('.sub [aria-selected="true"]')?.dataset.v]);
    if (shots) await page.screenshot({ path: path.join(dir, width + 'x' + height + (notch ? '-notch' : '') + '-取引_' + id + '_' + view + '.png') });
    check(D + '取引 ' + id + ' ' + view + ': shared layout rules', !bad.length && at.join() === id + ',' + view, [at, ...bad.slice(0, 5)]);
  }
  await clean();

  // the shelves change from day to day, so every item of the catalogue stands in the same row once, alone and with the number that is left
  await visit({ trader: 'minato', view: 'goods' });
  const every = await look(async () => {
    const [{ ph }, { factLine }, { itemName }, { ITEMS }] = await Promise.all(['ui/dialog', 'ui/itemfacts', 'ui/kitui', 'data/items'].map((f) => import('/js/' + f + '.js')));
    const tx = [...document.querySelectorAll('.of')].find((e) => e.offsetWidth && e.querySelector('.of-buy')).querySelector('.of-tx');
    const list = Object.values(ITEMS).filter((d) => !d.missing), bad = [];
    for (const d of list) for (const left of ['', '<span class="of-left">残り3</span>']) {
      tx.querySelector('.of-name').innerHTML = itemName(d); tx.querySelector('.of-meta').innerHTML = ph(factLine(d)) + left;
      const l = window.__T.breaks(tx);
      if (tx.scrollWidth > tx.clientWidth + 1) l.push('wider than its row');
      if (l.length) bad.push([d.id, ...l]);
    }
    return { n: list.length, bad: bad.length, first: bad.slice(0, 6) };
  });
  check(D + '取引: the row of every item ends its lines in the right places', every.n > 3000 && !every.bad, every);

  // buy: the price leaves, the thing arrives, the shelf has one less
  await visit({ trader: 'yoichi', view: 'goods' });
  const fits = await look(async () => {
    const [{ partFits }, { ITEMS }] = await Promise.all([import('/js/game/gun.js'), import('/js/data/items.js')]);
    const guns = window.__T.M.ownedItems(window.__fog.G.profile).filter((i) => ITEMS[i.id].type === 'weapon'), out = { yes: 0, no: 0, bad: [] };
    for (const e of document.querySelectorAll('.of')) {
      const d = ITEMS[e.dataset.item], fit = guns.some((g) => (d.type === 'part' ? partFits(g, d) : d.type === 'ammo' && ITEMS[g.id].caliber === d.caliber));
      if (e.innerText.includes('手持ちの銃用') !== fit) out.bad.push(d.id); else out[fit ? 'yes' : 'no']++;
    }
    return out;
  });
  check(D + '取引: a row says what goes with a gun one has', fits.yes > 0 && fits.no > 0 && !fits.bad.length, fits);
  const offer = await look(() => {
    const T = window.__T, p = window.__fog.G.profile, o = T.M.shopOffers(p, 'yoichi').filter((x) => !x.locked && x.left !== Infinity && x.price < 15000).sort((a, b) => a.price - b.price)[0];
    return { key: o.key, id: o.def.id, price: o.price, left: o.left, cr: p.credits, trust: p.trust.yoichi, n: T.M.ownedItems(p).filter((i) => i.id === o.def.id).length };
  });
  await press('[data-act="buy"][data-k="' + offer.key + '"]');
  const got = await look(({ key, id }) => { const T = window.__T, p = window.__fog.G.profile; return { cr: p.credits, left: T.M.shopOffers(p, 'yoichi').find((x) => x.key === key).left, n: T.M.ownedItems(p).filter((i) => i.id === id).length, trust: p.trust.yoichi }; }, offer);
  check(D + '取引: 買う takes the price, brings the item, empties the shelf, raises the trust', got.cr === offer.cr - offer.price && got.left === offer.left - 1 && got.n > offer.n && got.trust > offer.trust, { offer, got });
  await clean();

  // swap: what can be swapped stands first; its pieces go, the item comes, and it can be done only so often in a round
  const deal = await look(() => {
    const T = window.__T, M = T.M, p = T.fresh(7), row = M.BARTER.find((b) => b.by === 'toji' && b.lv === 1);
    p.stash.items = [];
    for (const [id, n] of row.give) M.giveItems(p.stash, id, n);
    window.__fog.App.show('hub', { tab: 'trade', trader: 'toji', view: 'barter' });
    return { id: row.id, get: row.get, first: document.querySelector('.bt').dataset.row, ok: document.querySelector('.bt').classList.contains('ok'), have: [...document.querySelector('.bt').querySelectorAll('.bt-p')].every((e) => e.classList.contains('has')), n: document.querySelectorAll('.bt.ok').length };
  });
  await settle();
  if (deal.first === deal.id) await press('.bt[data-row="' + deal.id + '"] [data-act="swap"]');
  if (await page.locator('#modal.on .btn.primary').count()) { await page.waitForTimeout(320); await press('#modal .btn.primary'); }   // a piece of a collection: it asks first
  await settle();
  const after = await look((d) => { const p = window.__fog.G.profile; return { ids: p.stash.items.map((e) => e.it.id), ok: !!document.querySelector('.bt[data-row="' + d.id + '"].ok') }; }, deal);
  check(D + '取引: 交換 – possible ones first, pieces for the item', deal.first === deal.id && deal.ok && deal.have && after.ids.length > 0 && after.ids.every((x) => x === deal.get[0]) && !after.ok, { deal, after });
  await clean();

  // repair: full condition under a lower maximum
  await middle();
  await visit({ trader: 'yoichi', view: 'service' });
  await press('.of.sv[data-item="ar_kestrel"] [data-act="mend"]');
  const fixed = await look(() => { const p = window.__fog.G.profile, g = p.loadout.primary; return [g.d, g.m, p.credits]; });
  check(D + '取引: ヨイチ mends the gun, its maximum sinks', fixed[0] > 90 && fixed[0] === fixed[1] && fixed[1] < 100 && fixed[2] < 90000, fixed);
  await visit({ trader: 'kanna', view: 'service' });
  await press('[data-act="mendall"]');
  check(D + '取引: カンナ mends all that is worn', await look(() => { const { armor, helmet } = window.__fog.G.profile.loadout, M = window.__T.M; return !M.repairOffer(armor) && !M.repairOffer(helmet) && !document.querySelector('.of.sv'); }));
  // the player's own tools
  await middle();
  await visit({ trader: 'toji', view: 'service' });
  await press('[data-act="tool"]:has-text("交換部品の小箱")');
  await press('.of.sv[data-item="ar_kestrel"] [data-act="usetool"]');
  const tooled = await look(() => { const p = window.__fog.G.profile; return [p.loadout.primary.d, p.credits, p.stash.items.find((e) => e.it.id === 'tool_gun_parts')?.it.q]; });
  check(D + '取引: a tool of the player mends for free and wears off', tooled[0] > 90 && tooled[1] === 90000 && tooled[2] === 1, tooled);
  check(D + '取引: … and the hand learns from it, once per use, not from the preview', await look(async () => { const { DEED } = await import('/js/game/skills.js'); return window.__fog.G.profile.skillRound[2] === DEED.mend; }));
  check(D + '取引: a new level in a skill of the port is said below the rest', await look(async () => { const { train } = await import('/js/game/skills.js'), p = window.__fog.G.profile; train(p, 'craft', 3); train(p, 'craft', 5); await new Promise((r) => setTimeout(r, 50)); return [...document.querySelectorAll('#toasts > *')].filter((e) => e.textContent === '手仕事が Lv 1 になった').length === 1 && document.querySelector('#toasts').lastChild.textContent.startsWith('手仕事'); }));

  // the clinic: paid, and free for those who have nothing
  await visit({ trader: 'nagi', view: 'service' });
  const seen = await look(() => [window.__T.shown('[data-act="treat"]'), innerHeight]);
  check(D + '取引: the price of ナギ in sight without scrolling', seen[0] || seen[1] < 360, seen);
  await press('[data-act="treat"]');
  const paid = await look(() => [window.__fog.G.profile.body, window.__fog.G.profile.credits, !!document.querySelector('.clinic.ok')]);
  check(D + '取引: ナギ heals for the price', paid[0] === null && paid[1] < 90000 && paid[2], paid);
  await middle(300);
  await visit({ trader: 'nagi', view: 'service' });
  const poor = await look(() => document.querySelector('[data-act="treat"]').getAttribute('aria-disabled') + (window.__T.shown('[data-act="treatfree"]') || innerHeight < 360 ? '' : ' below the edge'));
  await press('[data-act="treatfree"]');
  const kind = await look(() => { const p = window.__fog.G.profile; return [p.credits, p.body.frac.length, Math.min(...Object.values(p.body.hp))]; });
  check(D + '取引: ナギ treats the poor for nothing', poor === 'true' && kind[0] === 300 && kind[1] === 0 && kind[2] >= 0.55, { poor, kind });
  await middle();
  await visit({ trader: 'yoichi', view: 'goods' });
  const shelf = await look(() => [innerHeight, window.__T.shown('.tr-main .hint'), window.__T.shown('.of-buy')]);
  check(D + '取引: the first good and its price in sight together with the hint', shelf[0] < 375 || (shelf[1] && shelf[2]), shelf);

  // insurance: the switch, the price, and what came back
  await middle();
  await visit({ trader: 'minato', view: 'service' });
  await press('[data-act="ins"]');
  check(D + '取引: insurance is a switch with its price', await look(() => {
    const p = window.__fog.G.profile, b = document.querySelector('[data-act="ins"]');
    return p.flags.ins === true && b.getAttribute('aria-checked') === 'true' && b.textContent.replace(/\u00a0/g, ' ').includes(window.__T.M.insuranceCost(p).toLocaleString('en-US') + ' CR');
  }));
  await press('[data-act="fetch"]');
  check(D + '取引: insured gear that came back goes into the stash, the rest is still on its way', await look(() => {
    const p = window.__fog.G.profile, ids = p.stash.items.map((e) => e.it.id);
    return ids.includes('helm_combat') && ids.includes('smg_wasp') && !ids.includes('bp_day') && p.returns.length === 1 && !document.querySelector('.sv-back') && !!document.querySelector('.sv-note.wait');
  }));

  // selling what a collection still wants asks first; the best payer gets it and trusts more
  await clean();
  await look(() => { const T = window.__T, p = T.fresh(5); p.stash.items = []; T.put('g_dc_unsent'); T.put('smg_wasp'); p.trust.yoichi = 44500; window.__fog.App.show('hub', { tab: 'trade', mode: 'sell' }); });
  await settle();
  await press('.of.sell[data-item="g_dc_unsent"] .of-sell');
  await page.waitForSelector('#modal.on');
  check(D + '取引: a piece of a collection is not sold without a question', await look(() => /収集/.test(document.querySelector('#modal').textContent) && window.__fog.G.profile.stash.items.length === 2));
  await page.waitForTimeout(320);
  await look(() => [...document.querySelectorAll('#modal .btn')].find((b) => b.textContent === 'やめる').click());
  await press('.of.sell[data-item="smg_wasp"] .of-sell');
  await page.waitForTimeout(320);
  if (await page.locator('#modal.on .btn.primary').count()) await press('#modal .btn.primary');
  await settle();
  check(D + '取引: a sale to ヨイチ raises his trust, and it is said', await look(() => { const p = window.__fog.G.profile; return p.stash.items.length === 1 && window.__T.M.trustLevel(p, 'yoichi') === 2 && [...document.querySelectorAll('.toast')].some((t) => /ヨイチの信頼が 2/.test(t.textContent.replace(/\u00a0/g, ' '))); }), await look(() => [window.__fog.G.profile.trust.yoichi, document.querySelector('#toasts').textContent]));
  await clean();

  // what the bulk sale keeps for the 隠れ家 is marked
  await look(() => { const T = window.__T, p = T.fresh(2); p.stash.items = []; for (let i = 0; i < 9; i++) T.put('j_bolts'); window.__fog.App.show('hub', { tab: 'trade', mode: 'sell' }); });
  const bulk = await look(() => { const t = [...document.querySelectorAll('.of.sell')].map((r) => /隠れ家用/.test(r.textContent)); return [t.length, t.filter(Boolean).length]; });
  await press('[data-act="selljunk"]');
  const left = await look(() => window.__fog.G.profile.stash.items.length);
  check(D + '取引: 隠れ家用 marks exactly what the bulk sale keeps', bulk[0] === 9 && bulk[1] > 0 && bulk[1] < 9 && left === bulk[1], { bulk, left });
  await clean();

  await page.waitForTimeout(340);   // the bulk sale has just moved the list: it takes no tap either
  // a second tap on 売る within a moment belongs to the row that is gone
  const sold = await look(async () => {
    const T = window.__T, p = T.fresh(2), tap = () => document.querySelector('.of-sell').click();
    p.stash.items = [];
    for (let i = 0; i < 4; i++) T.put('j_tape');
    window.__fog.App.show('hub', { tab: 'trade', mode: 'sell' });
    tap(); tap();
    const two = p.stash.items.length;
    await new Promise((r) => setTimeout(r, 340));
    tap();
    return [two, p.stash.items.length];
  });
  check(D + '取引: a double tap sells one item', sold.join() === '3,2', sold);
  await clean();

  // ------------------------------------------------------------------ 倉庫
  await look(() => {
    const T = window.__T, p = T.fresh(6), gun = T.M.newItem('ar_kestrel', { ld: { a: 'a556_fmj', n: 30 } });
    p.stash.items = [];
    T.M.autoPlace(p.stash, gun);
    for (const id of ['bp_day', 'v_relay', 'v_battery', 'v_tools']) T.put(id);
    T.M.giveItems(p.stash, 'a12_buck', 24);
    T.M.autoPlace(p.stash, T.M.newItem('pistol_amagaeru', { ld: { a: 'a22_fmj', n: 6 } }));
    window.__fog.App.show('hub', 'stash');
  });
  await settle();
  // the small names in the cells and slots are 11 px, and a long one ends in dots; the row of filters of a wide screen is looked at below
  const odd = await look(() => window.__T.rules('#scr-hub').filter((x) => !/px text|by span\.ii-s$|div\.ist-chips$| button\.chip/.test(x)));
  check(D + '倉庫: buttons of 44 px, no text over another, ten columns', !odd.length, odd);
  const row = await look(() => {
    const box = document.querySelector('.ist-chips');
    if (!box?.checkVisibility()) return null;
    const c = [...box.querySelectorAll('.chip')].slice(0, 2), r = box.getBoundingClientRect();
    return { x: r.left + 60, y: r.top + r.height / 2, over: box.scrollWidth - box.clientWidth, high: c.map((e) => { const q = e.getBoundingClientRect(), x = q.left + q.width / 2; let n = 0; for (let y = q.top - 8; y < q.bottom + 8; y++) n += document.elementFromPoint(x, y) === e ? 1 : 0; return n; }) };
  });
  if (row) {
    await page.mouse.move(row.x, row.y);
    await page.mouse.wheel(0, 300);
    await page.waitForTimeout(120);
    const at = await look(() => { const b = document.querySelector('.ist-chips'), x = b.scrollLeft; b.scrollLeft = 0; return x; });
    check(D + '倉庫: the filters take a tap 44 px high, and the wheel moves their row', row.high.every((n) => n >= 43) && (row.over < 2 || at > row.over / 2), { row, at });
  }
  const room = await look(() => { const v = document.querySelector('.ist-scroll').getBoundingClientRect(), g = document.querySelector('.ist-scroll .ig').getBoundingClientRect(); return [(Math.min(v.bottom, innerHeight) - g.top) / (g.width / 10), g.right <= v.right + 1]; });
  check(D + '倉庫: at least five rows of the stash in sight', room[0] >= 5 && room[1], room);
  // Keep all the original actions as well as the new ones. Check each by name, even in the wide inspector.
  for (const [n, count, expected] of [
    ['ケストレル AR', 8, 'equip mod bags unload reserve rotate pin sell'],
    ['デイパック', 5, 'equip bags rotate pin sell'],
    ['12ga バックショット', 4, 'bags split pin sell', 'bags split sell'],
  ]) {
    await press('.ist-scroll .ii[aria-label="' + n + '"]');
    await page.waitForSelector('.icard');   // it waits for the second half of a double tap
    await settle();
    const card = await look(() => {
      const c = document.querySelector('.icard'), b = [...c.querySelectorAll('.icard-act button')].filter((e) => e.checkVisibility());
      return { buttons: b.length, actions: b.map((e) => e.dataset.a).join(' '),
        hidden: b.filter((e) => !window.__T.shown(e)).map((e) => e.textContent), breaks: window.__T.breaks(c) };
    });
    check(D + '倉庫: card of ' + n + ': every button on screen, no broken line', card.buttons === count && !card.hidden.length && !card.breaks.length &&
      card.actions === expected.split(' ').map((a) => 'c-' + a).join(' '), card);
    // the hub sells cheap things without a question: the price has to be read before the tap, however little of the card fits
    const price = await look((label) => {
      const T = window.__T, c = document.querySelector('.icard'), it = document.querySelector('.ist-scroll .ii[aria-label="' + label + '"]')._it;
      return { button: c.querySelector('[data-a="c-sell"]').textContent, is: '売る' + T.M.sellPrice(it, window.__fog.G.profile).toLocaleString('en-US') + ' CR', worth: T.shown('.icard-val') && c.querySelector('.icard-val').textContent, more: [c.classList.contains('more'), c.scrollHeight - c.clientHeight > 6] };
    }, n);
    check(D + '倉庫: card of ' + n + ': the price on 売る, the value in sight, a fade while there is more below', price.button === price.is && /^価値 [\d,]+ CR/.test(price.worth) && price.more[0] === price.more[1], price);
    if (await look(() => !document.querySelector('.has-ins'))) await press('.icard [data-a="c-close"]');
  }
  if (!phone && width >= 1300) {
    // the inspector: one item in sight all the time, under the mouse or chosen last; its buttons are for the chosen one
    const cell = (n) => page.locator('.ist-scroll .ii[aria-label="' + n + '"]'), beside = () => page.mouse.move(60, 200).then(() => page.waitForTimeout(260));
    const ins = () => look(() => { const c = document.querySelector('.inv-ins .icard'); return [document.querySelectorAll('.icard').length, c?.querySelector('.icard-n').textContent ?? '', !!c?.classList.contains('look'), [...document.querySelectorAll('.ii.sel:not([hidden])')].map((e) => e.getAttribute('aria-label')).join()].join('|'); });
    await cell('デイパック').click();
    await page.waitForTimeout(400);
    const seen = [await ins()];
    await cell('ケストレル AR').hover(); await page.waitForTimeout(260); seen.push(await ins());
    await beside(); seen.push(await ins());
    check(D + '倉庫: the inspector shows what is under the mouse and goes back to the chosen item', seen.join(' ') === '1|デイパック|false|デイパック 1|ケストレル AR|true|デイパック 1|デイパック|false|デイパック', seen);
    // on the way to the buttons the mouse passes other items: they act on the chosen one all the same
    await cell('12ga バックショット').click(); await page.waitForTimeout(400);
    await cell('ケストレル AR').hover(); await page.waitForTimeout(120);
    await page.locator('.inv-ins [data-a="c-sell"]').hover(); await page.waitForTimeout(80);
    const ready = await ins();
    await page.locator('.inv-ins [data-a="c-sell"]').click(); await settle();
    const left = await look(() => window.__fog.G.profile.stash.items.map((e) => e.it.id));
    check(D + '倉庫: 売る in the inspector sells the chosen item', ready === '1|12ga バックショット|false|12ga バックショット' && !left.includes('a12_buck') && left.includes('ar_kestrel'), { ready, left });
    await beside();
    check(D + '倉庫: an item that is gone leaves the inspector', !/バックショット/.test(await ins()), await ins());
    await clean();
    // keyboard: the focus chooses, Enter goes to the buttons, Escape back to the item
    await cell('ケストレル AR').focus(); await page.waitForTimeout(80);
    const keys = [await ins()], at = () => look(() => { const e = document.activeElement; return e.closest('.inv-ins') ? 'inspector' : e.getAttribute('aria-label'); });
    await page.keyboard.press('Enter'); await page.waitForTimeout(400); keys.push(await at());
    await page.keyboard.press('Escape'); await page.waitForTimeout(120); keys.push(await at());
    check(D + '倉庫: with the keys the focus chooses, Enter leads to the buttons, Escape back', keys.join(' ') === '1|ケストレル AR|false|ケストレル AR inspector ケストレル AR', keys);
  }

  // A spare, a half-full magazine and a repair kit make every rifle action available at once.
  await look(() => {
    const T = window.__T, p = T.fresh(6);
    p.stash.items = [];
    T.M.autoPlace(p.stash, T.M.newItem('ar_kestrel', { ld: { a: 'a556_fmj', n: 15 }, d: 47 }));
    T.put('tool_gun_oil'); T.M.giveItems(p.stash, 'a556_fmj', 40); T.put('ar_kestrel');
    window.__fog.App.show('hub', 'stash');
  });
  await settle();
  const spare = page.locator('.ist-scroll .ii[aria-label="ケストレル AR"]').first();
  await (phone ? spare.tap() : spare.click());
  await page.waitForSelector('.icard-act [data-a="c-mend"]');
  await settle();
  const fullCard = await look(() => {
    const c = document.querySelector('.icard'), actions = [...c.querySelectorAll('.icard-act button')];
    const bad = actions.filter((e) => {
      const r = e.getBoundingClientRect();
      return !window.__T.shown(e) || Math.min(r.width, r.height) < 43.9 || e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1;
    });
    return { names: actions.map((e) => e.dataset.a.slice(2)).join(' '), bad: bad.map((e) => e.dataset.a),
      worth: window.__T.shown('.icard-val'), breaks: window.__T.breaks(c) };
  });
  check(D + '倉庫: a worn, loaded spare rifle keeps its value and every action in sight',
    fullCard.names === 'equip mod load mend bags unload reserve rotate pin sell sellkind' && fullCard.worth && !fullCard.bad.length && !fullCard.breaks.length, fullCard);
  if (await look(() => !document.querySelector('.has-ins'))) await press('.icard [data-a="c-close"]');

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
  // three taps within 0.2 s, as a finger does it: none waits for the page to answer the one before (on a busy machine that took 1.5 s, longer than the pause of the menu)
  await Promise.all([0, 90, 180].map((ms) => new Promise((r) => setTimeout(r, ms)).then(() => (phone ? page.touchscreen.tap(...spot) : page.mouse.click(...spot)))));
  await page.waitForTimeout(700);
  check(D + 'リザルト: a double tap on 拠点へ goes to 出撃 and no further', await look(() => window.__fog.G.screen === 'hub' && !window.__fog.G.raid && document.querySelector('.hub-tab[data-tab="deploy"]').getAttribute('aria-selected') === 'true'), await look(() => [window.__fog.G.screen, !!window.__fog.G.raid, document.querySelector('.hub-tab[aria-selected="true"]')?.dataset.tab]));
  await look(() => [...document.querySelectorAll('#modal.on button')].find((b) => b.matches('[data-close]') || b.textContent === '閉じる')?.click());   // on a slow machine the third tap comes after the pause and opens what lies there

  // ------------------------------------------------------------------ 依頼
  await look(() => { window.__T.fresh(1); window.__fog.App.show('hub', 'tasks'); });
  await settle();
  const start = await look(() => {
    const T = window.__T, all = T.M.ALL_TASKS.filter((t) => !t.ch);      // the 80 of the traders; the main story has a view of its own (below)
    return { jobs: all.length === 80 && document.querySelector('[data-act="view"][aria-selected="true"]').dataset.v === 'givers' && [...document.querySelectorAll('[data-task]')].map((e) => e.dataset.task).sort().join() === all.map((t) => t.id).sort().join(), folds: [...document.querySelectorAll('.tk-fold')].map((d) => [d.open, d.querySelector('summary').textContent, d.querySelectorAll('.tk').length]),
      names: T.M.TRADER_IDS.map((id) => T.M.TRADERS[id].name), first: T.shown('.tk-name') };
  });
  check(D + '依頼: every one of the 80 jobs once, the locked ones folded by the trader who gives them', start.jobs && start.first && start.folds.length === 6 && start.folds.every(([open, t, n], i) => !open && t.startsWith(start.names[i] + n + '件')), start);
  check(D + '依頼: a locked group names the level that opens its next job', /Lv 2/.test(start.folds[1]?.[1]) && /Lv 3/.test(start.folds[4]?.[1]), start.folds);
  await rules('依頼 new');
  await press('summary[data-k="yoichi"]');
  await page.waitForFunction(() => document.querySelector('summary[data-k="yoichi"]').parentElement.open && window.__T.shown('.tk-fold[open] .tk-name'), null, { timeout: 2000 }).then(() => check(D + '依頼: a group opens and its first job is on screen', true), () => check(D + '依頼: a group opens and its first job is on screen', false));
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
  await look(() => {   // more running jobs than fit: chips for the maps stand above them
    const T = window.__T, p = T.fresh(9); window.__was = window.__fog.G.profile.tasks;
    for (const t of T.M.ALL_TASKS) if (t.goal.map) p.tasks[t.id] = { state: 'active', progress: 0 };
    window.__fog.App.show('hub', 'tasks');
    document.querySelector('[data-act="view"][data-v="givers"]').click();
  });
  await rules('依頼 every map');
  const chips = await look(() => { const c = [...document.querySelectorAll('[data-act="place"]')], r = c.map((e) => e.getBoundingClientRect()); return { names: c.map((e) => e.textContent), rows: new Set(r.map((q) => Math.round(q.top))).size, high: document.querySelector('[data-act="place"]').parentElement.offsetHeight }; });
  check(D + '依頼: a chip for each map, all in one row', chips.names.length === 6 && new Set(chips.names).size === 6 && chips.rows === 1 && chips.high < 50, chips);
  // The 16 jobs of the new districts. A regional handover also appears under 納品.
  for (const where of ['port', 'refinery', 'shipyard', 'cape', 'home', 'all']) {
    await press('[data-act="place"][data-v="' + where + '"]');
    const group = await look((id) => {
      const { ALL_TASKS, goalText, goalPlace } = window.__T.M;
      const jobs = ALL_TASKS.slice(64, 80), cards = [...document.querySelectorAll('.tk.st-active')];
      const shown = cards.filter((c) => jobs.some((t) => t.id === c.dataset.task));
      const want = jobs.filter((t) => id === 'all' || (id === 'home' ? t.goal.type === 'handover' : t.goal.map === id));
      const correct = want.every((t) => {
        const card = shown.find((c) => c.dataset.task === t.id);
        const line = card?.querySelector('.tk-goal')?.textContent.replace(/\s/g, '');
        return card?.querySelector('.tk-name')?.textContent === t.name && line?.startsWith(goalPlace(t.goal) + goalText(t.goal));
      });
      return { n: shown.length, correct, on: document.querySelector('[data-act="place"][aria-pressed="true"]')?.dataset.v };
    }, where);
    check(D + '依頼: new routes and handovers under ' + where, group.on === where && group.correct && group.n === (where === 'all' ? 16 : where === 'home' ? 2 : 4), group);
  }
  await look(() => {
    const p = window.__T.fresh(3, 60000), set = (id, state, progress) => { p.tasks[id] = { state, progress }; };
    set('first_run', 'claimed', 1); set('port_call', 'claimed', 1); set('stray_cull', 'done', 5); set('port_spool', 'done', 1); set('lost_data', 'active', 1); set('power_on', 'active', 0);
    window.__T.put('v_drive');
    window.__fog.App.show('hub', 'tasks');
  });
  await settle();
  check(D + '依頼: only an open job counts', await look(() => !document.querySelector('.st-locked .tk-goal > .num') && document.querySelector('[data-task="lost_data"] .tk-goal > .num').textContent === '1/2'));
  check(D + '依頼: the first reward can be taken without scrolling', await look(() => window.__T.shown('[data-act="claim"]')) || height < 330);
  await press('summary[data-k="claimed"]');
  await press('[data-act="claim"][data-id="stray_cull"]');
  const o2 = await order();
  check(D + '依頼: a claimed job moves to 完了, the group stays open', o2.includes('報酬あり1') && o2.some((t) => t.startsWith('完了3件')) && await look(() => document.querySelector('summary[data-k="claimed"]').parentElement.open && window.__fog.G.profile.tasks.stray_cull.state === 'claimed'), o2);
  await press('[data-act="hand"][data-id="lost_data"]');
  if (await look(() => !!document.querySelector('#modal .dlg-msg'))) await press('#modal .btn.primary');   // a module of the hideout wants one, too
  check(D + '依頼: handing in finishes the job', await look(() => window.__fog.G.profile.tasks.lost_data.state === 'done' && !!document.querySelector('[data-act="claim"][data-id="lost_data"]')));
  await clean();
  // a kind of goods: the player chooses, and what somebody else wants is not chosen for him
  await look(() => {
    const T = window.__T, p = T.fresh(3), set = (id, state, progress = 0) => { p.tasks[id] = { state, progress }; };
    for (const id of ['g_steth', 'g_petri', ...Object.values(T.M.ITEMS).filter((d) => d.cat === 'medsup' && !T.M.setsWanting(p, d.id).length).slice(0, 3).map((d) => d.id)]) T.put(id);
    set('first_run', 'claimed', 1); set('na_shelf', 'active');
    window.__fog.App.show('hub', { tab: 'tasks', task: 'na_shelf' });
  });
  await settle();
  check(D + '依頼: a link leads to the job', await look(() => { const c = document.querySelector('[data-task="na_shelf"]'), r = c.getBoundingClientRect(); return c.classList.contains('found') && r.top < innerHeight && r.bottom > 60; }));
  await press('[data-act="hand"][data-id="na_shelf"]');
  await page.waitForTimeout(320);
  await rules('依頼 納品', '#modal');
  const pickedNow = () => look(() => [...document.querySelectorAll('.hd')].map((e) => e.getAttribute('aria-pressed') + (/にも必要/.test(e.textContent) ? '!' : '')).join());
  const before = await pickedNow();
  check(D + '依頼: the goods nobody else wants are chosen already', before === 'true,true,true,false!,false!', before);
  await press('.hd:last-child');
  await press('[data-act="give"]');
  check(D + '依頼: what was chosen is handed in, the rest stays', await look(() => window.__fog.G.profile.tasks.na_shelf.progress === 4 && window.__fog.G.profile.stash.items.filter((e) => ['g_steth', 'g_petri'].includes(e.it.id)).length === 1));
  await clean();
  await look(() => { const T = window.__T, p = T.fresh(9); p.trust.yoichi = 1e6; p.trust.yoichi = T.M.TRUST[1].cr - 5; p.tasks.yo_pistol = { state: 'done', progress: 6 }; window.__fog.App.show('hub', 'tasks'); document.querySelector('[data-act="claim"][data-id="yo_pistol"]').click(); });
  check(D + '依頼: more trust is told', await look(() => [...document.querySelectorAll('.toast')].some((e) => /ヨイチの信頼が 2 に上がった/.test(e.textContent))));
  check(D + '依頼: a job that has just opened is marked', await look(() => /新しい/.test(document.querySelector('[data-task="yo_head"].st-active .tag')?.textContent)));
  await clean();
  // the reward that opens a map also opens many jobs: the news of the map must not be pushed out
  const news = await look(() => {
    const T = window.__T, p = T.fresh(2, 30000), set = (id, state) => { p.tasks[id] = { state, progress: 9 }; };
    p.xp = T.M.XP.levels[2] - 10;
    set('first_run', 'claimed'); set('port_call', 'claimed'); set('stray_cull', 'claimed'); set('lost_data', 'done');
    window.__fog.App.show('hub', 'tasks');
    document.querySelector('[data-act="claim"][data-id="lost_data"]').click();
    return [p.level, ...[...document.querySelectorAll('.toast')].map((e) => e.textContent)];
  });
  check(D + '依頼: a reward that opens a map says so, the new jobs share one line', news[0] === 3 && news.some((t) => /^レベル 3 に上がった。.*潮見製油所/.test(t)) && news.filter((t) => /^新しい依頼/.test(t)).length <= 1, news);
  await clean();
  const again = await look(async () => {
    const F = window.__fog, real = F.App.startRaid;
    let answer;
    F.App.startRaid = () => new Promise((r) => { answer = r; });
    window.__T.fresh(1); F.App.show('hub', 'deploy');
    document.querySelector('.dp-go').click();
    await new Promise((r) => setTimeout(r, 30));
    F.App.show('hub', 'stash'); F.App.show('hub', 'deploy');   // the pane is drawn anew while the question is open
    answer(false);
    await new Promise((r) => setTimeout(r, 30));
    F.App.startRaid = real;
    return !document.querySelector('.dp-go').disabled;
  });
  check(D + '出撃: the button works again after やめる', again);
  await look(() => { const T = window.__T, p = T.fresh(9); for (const t of T.M.ALL_TASKS) p.tasks[t.id] = { state: 'claimed', progress: t.goal.n }; window.__fog.App.show('hub', 'tasks'); });
  check(D + '依頼: with everything done the six chapters are folded under the burning lens, and the two requests after them, too', await look(() => document.querySelectorAll('.st-over').length === 7 && ![...document.querySelectorAll('.st-over')].some((e) => e.open) && !!document.querySelector('.st-head .lens.lit') && !!document.querySelector('.hub.lit')));
  await press('[data-act="view"][data-v="givers"]');
  check(D + '依頼: all done is one folded group and a word of thanks', await look(() => document.querySelectorAll('.tk-fold').length === 1 && !document.querySelector('.tk-fold').open && /片付いた/.test(document.querySelector('.tk-none')?.textContent)));

  // the main story, the board and what he has for good (js/data/campaign.js)
  const storyAt = (id, more = '') => look(([to, run]) => {
    const T = window.__T, p = T.fresh(9), l = T.M.ALL_TASKS.filter((t) => t.ch).map((t) => t.id);
    for (const k of ['first_run', 'stray_cull', ...l.slice(0, l.indexOf(to))]) p.tasks[k] = { state: 'claimed', progress: 9 };
    p.tasks[to] = { state: 'active', progress: 0 };
    T.M.refreshTasks(p);
    if (run) new Function('p', 'T', run)(p, T);
    window.__fog.App.show('hub', 'tasks');
  }, [id, more]);
  await storyAt('dw_silent');
  const tale = await look(() => {
    const T = window.__T, on = [...document.querySelectorAll('.v-story > .st-ch .tk-grid:not(.tk-fold *) > .tk')];
    return { view: document.querySelector('[data-act="view"][aria-selected="true"]').dataset.v, tabs: [...document.querySelectorAll('[data-act="view"]')].map((e) => e.textContent), cards: on.length, next: document.querySelector('.tk-next').textContent.startsWith('次の目標'),
      seen: T.shown('.tk-next') && T.shown('.tk-tabs [aria-selected="true"]'), over: document.querySelectorAll('.st-over').length, shut: document.querySelectorAll('.st-shut').length, rows: new Set([...document.querySelectorAll('[data-act="view"]')].map((e) => Math.round(e.getBoundingClientRect().top))).size };
  });
  check(D + '本筋: 次の目標 and four views on top, the open chapter with its requests, the others folded or shut', tale.view === 'story' && tale.tabs.join() === '本筋,張り紙,依頼主,特典' && tale.cards >= 2 && tale.next && tale.seen && tale.over === 2 && tale.shut >= 1 && tale.rows === 1, tale);
  await rules('本筋');
  await press('[data-k="ch1"]');
  await rules('本筋 a chapter that is done');
  await press('.tk-next');
  check(D + '本筋: 次の目標 leads to its card', await look(() => window.__T.shown(document.querySelector('.tk.found .tk-name'))));
  const other = await look(() => document.querySelector('[data-act="track"][aria-pressed="false"]').dataset.id);
  await press('[data-act="track"][data-id="' + other + '"]');
  check(D + '本筋: another request can be made the goal', await look((id) => window.__fog.G.profile.flags.track === id && document.querySelector('.tk-next').dataset.id === id, other));
  await look(() => window.__fog.App.show('hub', 'deploy'));
  check(D + '出撃: 次の目標 stands under the map', await look((id) => { const e = document.querySelector('.dp-next .nw'); return !!e && e.textContent.includes('次の目標') && e.textContent.replace(/\s/g, '').includes(window.__T.M.TASK_BY_ID[id].name); }, other));
  await rules('出撃 with 次の目標');
  await press('.dp-next .nw');
  check(D + '出撃: and leads to its card', await look((id) => document.querySelector('.tk.found')?.dataset.task === id, other));
  for (const [id, glass] of [['dw_glass3', true], ['dw_pouch', false]]) {
    await storyAt(id, "p.tasks['" + id + "'] = { state: 'done', progress: 9 };");
    check(D + '本筋: what can be collected is the goal and the badge', await look((k) => document.querySelector('.tk-next.done')?.dataset.id === k && document.querySelector('[data-act="view"][data-v="story"] .n').textContent === '1', id));
    await press('[data-act="claim"][data-id="' + id + '"]');
    await page.waitForTimeout(320);
    await rules('本筋 told ' + id, '#modal');
    check(D + '本筋: what the step has changed is told', await look((g) => { const e = document.querySelector('#modal .st-tell'); return !!e && !!e.querySelector('.st-words').textContent && !!e.querySelector('.lens.new') === g && !!e.querySelector('.st-perk') === !g; }, glass));
    await press('#modal .btn');
    await clean();
  }
  await press('[data-act="view"][data-v="perks"]');
  const perks = await look(() => ({ got: document.querySelectorAll('.st-perks .got').length, all: document.querySelectorAll('.st-perks li').length, pouch: document.querySelector('.st-pouch h3').textContent, size: [window.__fog.G.profile.loadout.pouch.w, window.__fog.G.profile.loadout.pouch.h].join('×') }));
  check(D + '特典: those he has, those to come, and the pouch as it is now', perks.got === 6 && perks.all === 14 && perks.pouch.endsWith(perks.size) && perks.size === '3×2', perks);
  await rules('特典');
  // the ending: pictures with words (js/ui/cinema.js), then what it leaves behind
  await storyAt('dw_dawn', "p.level = 14; p.xp = T.M.XP.levels[13]; p.tasks.dw_dawn = { state: 'done', progress: 1 };");
  await press('[data-act="claim"][data-id="dw_dawn"]');
  const film = await look(async () => {
    const lines = [], wait = (ms) => new Promise((r) => setTimeout(r, ms)), film = () => document.querySelector('.cinema:not(.out)'), words = () => document.querySelector('.ci-t:not(.gone)'), over = [];
    for (let i = 1; i < 12 && film(); i++) {
      for (let t = 0; t < 80 && !(words() && document.querySelectorAll('.ci-steps i.on').length === i); t++) await wait(50);
      lines.push(words()?.textContent || ''); over.push(...document.querySelectorAll('.toast, #modal.on'));
      await wait(460); film()?.click(); await wait(30);      // (the second half of a double tap does nothing: TWICE in cinema.js)
    }
    return { n: lines.length, told: new Set(lines).size, quiet: !over.length, names: lines.some((l) => /ミナト.*あなた/.test(l)), lamp: window.__fog.G.profile.stash.items.filter((e) => e.it.id === 'dawn_lamp').length };
  });
  await page.waitForTimeout(420);
  check(D + '結末: five to seven pictures with words, nothing over them, and the 暁の羅針 lies in the stash', film.n >= 5 && film.n <= 7 && film.told === film.n && film.quiet && film.names && film.lamp === 1, film);
  await rules('結末 afterwards', '#modal');
  await press('#modal .btn');
  check(D + '結末: the lighthouse burns at the base, and two requests are open', await look(() => !!document.querySelector('.hub.lit .hub-beam') && document.querySelectorAll('.v-story > .st-ch .tk').length === 2));
  await rules('本筋 after the ending');
  await look(() => window.__fog.App.show('hub', { tab: 'records', view: 'stats' }));
  check(D + '戦績: the title', await look(() => /灯をともした人/.test(document.querySelector('.rc-name')?.textContent)));
  await rules('戦績 with the title');
  await storyAt('dw_silent', "for (const id of ['bw_shiro', 'bt_lp']) T.put(id);");
  await press('[data-act="view"][data-v="board"]');
  const wall = () => look(() => ({ notes: document.querySelectorAll('.tk.paper').length, letters: document.querySelectorAll('.tk-letter').length, special: window.__fog.G.profile.board.special.length, left: window.__fog.G.profile.stash.items.filter((e) => /^b[wtd]_/.test(e.it.id)).length }));
  const w0 = await wall();
  check(D + '張り紙: three hang there, and the letters he has can be read', w0.notes === 3 && w0.letters === 2, w0);
  await rules('張り紙');
  await press('.tk-letter >> nth=0');
  await page.waitForTimeout(320);
  await rules('懸賞状', '#modal');
  await press('#modal .btn:not(.primary)');
  const w1 = await wall();
  await press('.tk-letter >> nth=0');
  await press('#modal .btn.primary');
  const w2 = await wall();
  check(D + '張り紙: a letter is put away again, or hung up and gone', w1.letters === 2 && w1.special === 0 && w2.letters === 1 && w2.left === 1 && w2.special === 1 && w2.notes === 4, [w1, w2]);
  await rules('張り紙 with a 懸賞');
  await press('.tk.paper [data-act="tear"][data-id^="nt."] >> nth=0');
  await press('#modal .btn.primary');
  check(D + '張り紙: one is torn off', (await wall()).notes === 3);
  await clean();

  // ------------------------------------------------------------------ 記録
  const journal = (n) => look((k) => { const T = window.__T, p = T.fresh(6); p.flags.recordings = T.M.RECORDINGS.slice(0, k).map((r) => r.id); window.__fog.App.show('hub', 'records'); }, n);
  await journal(0);
  await settle();
  const cols = await look(() => {
    const s = [...document.querySelectorAll('.sg-station')].map((e) => e.getBoundingClientRect()), n = (k) => new Set(s.map((r) => Math.round(r[k]))).size, rows = Map.groupBy ? [...Map.groupBy(s, (r) => Math.round(r.top)).values()] : [s];
    return { names: [...document.querySelectorAll('.sg-station h4')].map((e) => e.textContent).join(), want: Object.values(window.__T.M.STATIONS).map((x) => x.name).join(), n: s.length, x: n('left'), y: n('top'), w: n('width'), even: rows.every((l) => l.length === rows[0].length && l.every((r) => Math.abs(r.height - l[0].height) < 1)) };
  });
  const across = width >= 1172 ? 4 : width - (notch ? 94 : 0) >= 740 || (phone && width >= 700 && height > 900) ? 2 : 1;
  check(D + '記録: four stations below each other, two by two or in one row, none left over', cols.names === cols.want && cols.n === 4 && cols.x === across && cols.y === 4 / across && cols.w === 1 && cols.even, cols);
  await rules('記録 empty');
  const lines = (n) => page.waitForFunction((k) => { const l = [...document.querySelectorAll('.sg-finale p')]; return l.length === k && l.every((e) => getComputedStyle(e).opacity === '1'); }, n, { timeout: 5000 }).then(() => true, () => false);
  await journal(6);
  check(D + '記録: ミナト speaks after the port and the refinery', await lines(1) && await look(() => !!document.querySelector('.sg-how')));
  await journal(9);
  check(D + '記録: … a second time after the shipyard, the search goes on', await lines(2) && await look(() => /真鍮の面/.test(document.querySelectorAll('.sg-finale p')[1].textContent) && !!document.querySelector('.sg-how')));
  await journal(12);
  // one after the other: at no moment is a line easier to read than the one before it
  const told = await look(async () => {
    const l = [...document.querySelectorAll('.sg-finale p')], seen = [], t0 = performance.now();
    for (let ok = true; ok && performance.now() - t0 < 5000;) {
      const o = l.map((e) => +getComputedStyle(e).opacity);
      if (o.some((v, i) => i && v > o[i - 1] + 0.02)) { seen.push(o.map((v) => v.toFixed(2)).join(' ') + ' after ' + Math.round(performance.now() - t0) + ' ms'); ok = false; }
      if (o.every((v) => v === 1)) break;
      await new Promise((r) => requestAnimationFrame(r));
    }
    return { n: l.length, early: seen, gap: l.slice(1).map((e, i) => Math.round(e.getBoundingClientRect().top - l[i].getBoundingClientRect().bottom)) };
  });
  check(D + '記録: … and the whole when all twelve are there: three lines in their order, with a gap between them', told.n === 3 && !told.early.length && told.gap.every((g) => g >= 6) && await lines(3) && await look(() => /岬の灯/.test(document.querySelectorAll('.sg-finale p')[2].textContent) && !document.querySelector('.sg-how')), told);
  await rules('記録 complete');
  await press('.rc-tabs [data-act="stats"]');
  await rules('記録 戦績 new');

  // ------------------------------------------------------------------ 戦績, 図鑑, 収集 of a player with a past
  const past = (view, o = {}) => look(([view, o]) => {
    const T = window.__T, M = T.M, p = T.fresh(12, 900000), ids = Object.keys(M.ITEMS);
    Object.assign(p.stats, { raids: 164, survived: 98, kia: 52, mia: 14, bestHaul: 412600, totalEarned: 12412000, streak: 3, bestStreak: 11, unlocked: 163, heads: 214, far: 61, time: 251400, guns: { rifle: 312, smg: 120, throw: 14, pistol: 55, shotgun: 81, sniper: 9 }, kills: { stray: 812, warden: 344, rival: 201, boss: 23 } });
    M.dexAdd(p, ids.filter((id, i) => i % 3 === 0 && M.ITEMS[id].rarity < 6).concat('x_bell', 'x_med_shell'));
    p.sets = { souvenir: true, games: true, letters: ['g_dc_unsent'], yard: M.SETS.find((s) => s.id === 'yard').items.slice(1) };
    for (const id of ['g_dc_bundle', 'g_dc_torn', 'g_prop', 'g_steth']) T.put(id);
    M.noteOwned(p);
    window.__fog.App.show('hub', { tab: 'records', view, ...o });
  }, [view, o]);
  await past('stats');
  await rules('記録 戦績');
  check(D + '記録: the numbers of a career', await look(() => { const t = document.querySelector('.rc').textContent; return ['164回', '最長 11回', '163か所', '69時間50分', '1,380', '214', '61', '2/58'].every((x) => t.includes(x)); }));
  // ------------------------------------------------------------------ 腕前: nobody, an old save and the top
  const skilled = (who) => look(async (who) => {
    const T = window.__T, S = await import('/js/game/skills.js'), prof = await import('/js/game/profile.js'), { memo } = await import('/js/ui/kitui.js'), p = T.fresh(9);
    memo.set('hint.skills', '');
    if (who === 'old') { Object.assign(p.stats, { raids: 60, time: 60 * 410, unlocked: 31, totalEarned: 1870000, guns: { rifle: 118, smg: 9, pistol: 24, dmr: 26, throw: 8 } }); delete p.skills; prof.migrate(p); }
    if (who === 'top') S.SKILL_IDS.forEach((id, i) => { p.skills[id] = S.pointsAt(i % 4 === 3 ? 29 : 30) + (i % 4 === 3 ? 31.4 : 0); });
    window.__fog.App.show('hub', { tab: 'records', view: 'skills' });
    return { ids: S.SKILL_IDS, sum: S.SKILL_IDS.reduce((n, id) => n + S.levelOf(p.skills[id]), 0) };
  }, who);
  for (const who of ['new', 'old', 'top']) {
    const want = await skilled(who);
    await rules('記録 腕前 ' + who);
    const got = await look(() => ({ rows: [...document.querySelectorAll('.sk-r')].map((e) => [e.dataset.id, +e.querySelector('.sk-lv').textContent.slice(3), e.querySelector('.sk-fx').textContent, e.tagName]), sum: document.querySelector('.sk-sum').textContent, wide: document.querySelector('.hub-pane:not([hidden])').scrollWidth <= document.querySelector('.hub-pane:not([hidden])').clientWidth + 1, tab: document.querySelector('.rc-tabs [aria-selected="true"]').textContent }));
    check(D + '腕前 ' + who + ': all 18, each says what it does or what trains it', got.rows.length === 18 && want.ids.every((id) => got.rows.some((r) => r[0] === id)) && got.rows.every((r) => r[3] === 'BUTTON' && (r[1] ? /[+−][\d.]+(%| kg)/ : /[うくすつる]$/).test(r[2])) && got.sum === '合計 Lv ' + want.sum + '/540' && got.wide && got.tab === '腕前', got);
    await press('.sk-r[data-id="' + (who === 'old' ? 'load' : 'carry') + '"]');
    await page.waitForTimeout(320);
    await rules('腕前 card ' + who, '#modal');
    const card = await look(() => ({ t: document.querySelector('.sk-dlg')?.textContent || '', cols: document.querySelectorAll('.sk-t thead th').length }));
    check(D + '腕前 ' + who + ': the card has what is, what comes and how', !/NaN|undefined/.test(card.t) && /育て方/.test(card.t) && (who === 'new' ? /Lv 1 まで あと 8/ : who === 'old' ? /Lv 16 から/ : /もう教わることはない/).test(card.t) && card.cols === (who === 'top' ? 2 : 3), card);
    await press('#modal [data-close] >> nth=0');
  }
  await look(async () => { const S = await import('/js/game/skills.js'); window.__fog.G.profile.skills.load = S.pointsAt(15); window.__fog.App.show('hub', { tab: 'records', view: 'skills' }); });
  await press('.sk-r[data-id="load"]');
  await page.waitForTimeout(320);
  const at15 = await look(() => document.querySelector('.sk-dlg')?.textContent || '');
  check(D + '腕前 at Lv 15: what begins at Lv 16 says so, and not +0%', /Lv 16 から/.test(at15) && !/[+−]0%/.test(at15), at15);
  await press('#modal [data-close] >> nth=0');
  await press('.sk-page .hint');
  check(D + '腕前: the hint goes for good', await look(() => { window.__fog.Screens.refresh(); return !document.querySelector('.sk-page .hint'); }));
  await past('dex');
  await rules('記録 図鑑');
  const dex = await look(() => { const M = window.__T.M, p = window.__fog.G.profile; const n = M.dexCount(p); return { sum: document.querySelector('.dx-sum').textContent.replace(/[^\d/]/g, ''), want: n.have + '/' + n.of, all: Object.keys(M.ITEMS).length, cells: document.querySelectorAll('.dx-c').length, leak: [...document.querySelectorAll('.dx-c.dark')].filter((e) => !/？/.test(e.textContent) || e.textContent.trim().length > 1).length, shown: window.__T.shown('.dx-c') }; });
  check(D + '図鑑: counts every item there is, builds only what is near, keeps the unknown dark', dex.sum === dex.want && dex.all >= 7940 && dex.want.endsWith('/' + dex.all) && dex.cells > 5 && dex.cells < 140 && !dex.leak && dex.shown, dex);
  const rar8 = await look(() => { const box = document.querySelector('.dx-rar'), r = [...box.children].map((e) => e.getBoundingClientRect()); return { w: box.clientWidth, n: r.length, low: Math.min(...r.map((q) => Math.min(q.width, q.height))), rows: Object.values(Object.groupBy(r, (q) => Math.round(q.top))).map((l) => l.length).join() }; });
  check(D + '図鑑: the eight rarities stand in one row, or four above four, never one alone', rar8.n === 8 && rar8.low >= 43.9 && rar8.rows === (rar8.w >= 366 ? '8' : '4,4'), rar8);
  await look(() => { document.querySelector('.dx-wall').scrollTop = 6000; });
  await settle();
  // points that miss the gaps whatever the number of columns: ten of them have a gap at .2, .5 and .8
  check(D + '図鑑: the wall goes on', await look(() => { const r = document.querySelector('.dx-wall').getBoundingClientRect(); document.body.classList.remove('scr-fresh'); return [.42, .5, .58].some((y) => [.2, .47, .53, .8].some((k) => document.elementFromPoint(r.left + r.width * k, r.top + r.height * y)?.closest('.dx-c'))); }));   // one height alone can lie between two rows
  await press('.dx-r.r6');
  check(D + '図鑑: a rarity alone', await look(() => document.querySelector('.dx-say').textContent.includes('2 / ' + Object.values(window.__T.M.ITEMS).filter((d) => d.rarity === 6).length) && [...document.querySelectorAll('.dx-c')].every((e) => e.classList.contains('r6')) && document.querySelector('.dx-wall').scrollTop === 0));
  await press('.dx-c.dark >> nth=0');
  await page.waitForTimeout(320);
  await rules('図鑑 未入手の品', '#modal');
  check(D + '図鑑: an unknown thing gives a clue, not its name', await look(() => /未入手の品/.test(document.querySelector('.dlg.card').textContent) && document.querySelectorAll('.card-l').length > 0));
  await press('#modal [data-close] >> nth=0');
  await page.waitForTimeout(450);                                // on the smallest phone the two lie 32 px apart: at once it would be a double tap (noTwin in js/ui/dialog.js)
  await press('.dx-r.r6');
  await page.fill('.dx-q input', 'てがみ');
  await page.waitForTimeout(700);
  const hits = await look(() => ({ all: document.querySelectorAll('.dx-c').length, dark: document.querySelectorAll('.dx-c.dark').length, focus: document.activeElement?.matches('.dx-q input') }));
  check(D + '図鑑: the search finds known things and keeps the field', hits.all > 0 && !hits.dark && hits.focus, hits);
  await page.fill('.dx-q input', '');
  await page.waitForTimeout(300);
  if (await look(() => !!document.querySelector('.dx-open')?.checkVisibility())) {
    await press('.dx-open'); await page.waitForTimeout(320);
    await rules('図鑑 分類', '#modal');
    await press('#modal .dx-k[data-k="weapon"]'); await press('#modal .dx-k[data-k="weapon"][data-v="smg"]');
  } else { await press('.dx-k[data-k="weapon"]'); await press('.dx-k[data-k="weapon"][data-v="smg"]'); }
  // a chapter has the rarities it has: with 暁級 chosen, one without any shows its things and not 0/0
  const chapter = async (ch) => {
    if (await look(() => !!document.querySelector('.dx-open')?.checkVisibility())) { await press('.dx-open'); await page.waitForTimeout(320); const row = '#modal .dx-k[data-k="' + ch + '"] >> nth=0'; await press(row); if (await look(() => !!document.querySelector('#modal.on .dx-dlg'))) await press(row); } else await press('.dx-k[data-k="' + ch + '"] >> nth=0');
    await settle();
    return look(() => [document.querySelector('.dx-rar .r8')?.textContent ?? '-', document.querySelectorAll('.dx-c').length > 5, document.querySelector('.dx-say').textContent.replace(/^.*?([\d,]+ \/ [\d,]+)$/, '$1')]);
  };
  await press('.dx-r.r8');
  const inDawn = [await chapter('dawn'), await press('.dx-r.r8'), await chapter('dawn')].filter(Boolean), inCoast = [await press('.dx-r.r8'), await chapter('market')].filter(Boolean);
  check(D + '図鑑: 霧が晴れる日 counts its 3,060 things and its three of the 暁級; 沿岸市 has none and drops the filter', inDawn[0][2].endsWith(' / 3') && inDawn[1][2].endsWith(' / 3,060') && inDawn[1][0].endsWith('/3') && inCoast[0][0] === '-' && inCoast[0][1], { inDawn, inCoast });
  if (await look(() => !!document.querySelector('.dx-open')?.checkVisibility())) { await press('.dx-open'); await page.waitForTimeout(320); await press('#modal .dx-k[data-k="weapon"] >> nth=0'); await press('#modal .dx-k[data-k="weapon"][data-v="smg"]'); } else { await press('.dx-k[data-k="weapon"] >> nth=0'); await press('.dx-k[data-k="weapon"][data-v="smg"]'); }
  await settle();
  check(D + '図鑑: a class of guns', await look(() => { const M = window.__T.M; return /短機関銃/.test(document.querySelector('.dx-say').textContent) && [...document.querySelectorAll('.dx-c')].every((e) => M.ITEMS[e.dataset.id].wclass === 'smg'); }));
  await rules('図鑑 武器');
  await past('sets', { set: 'yard' });
  await settle();
  check(D + '収集: a link leads to the collection', await look(() => { const r = document.querySelector('[data-set="yard"].found').getBoundingClientRect(); return r.top < innerHeight && r.bottom > 60; }));
  await rules('記録 収集');
  const order2 = await look(() => [...document.querySelectorAll('[data-pane="records"] :is(.tk-sec, .tk-fold > summary)')].map((e) => e.textContent.replace(/納めた.*/, '')));
  check(D + '収集: what can be given, what is open, what is complete', order2.join('|') === '納められる3|集めている53|そろった2組', order2);
  check(D + '収集: the bonuses in force', await look(() => /経験値 \+3%/.test(document.querySelector('.cs-on').textContent) && /錠を外す時間 -8%/.test(document.querySelector('.cs-on').textContent)));
  await press('[data-act="give"][data-id="yard"]');
  await page.waitForTimeout(320);
  await press('#modal .btn.primary');
  await page.waitForTimeout(700);
  await rules('収集 そろった', '#modal');
  check(D + '収集: the last piece completes it, with reward and bonus', await look(() => { const p = window.__fog.G.profile; return p.sets.yard === true && p.credits === 948000 && /楽に持てる重さ \+2 kg/.test(document.querySelector('.cs-done').textContent); }));
  await press('#modal [data-close] >> nth=0');
  await clean();
  await past('sets', { set: 'games' });
  await settle();
  check(D + '収集: a link opens the group of the complete ones', await look(() => document.querySelector('[data-pane="records"] .tk-fold').open));
  await rules('収集 完了');

  // ------------------------------------------------------------------ the safe pouch in every size it can have (金庫 and 本筋, up to 5×4)
  const pouches = await look(async () => {
    const { POUCHES } = await import('/js/game/hideout.js'), F = window.__fog, bad = [], frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    for (const [w, h] of POUCHES) for (const [tab, q] of [['stash', '.hub-stash .igw-pouch .ig'], ['deploy', '[data-pane="deploy"] .mg.pouch']]) {
      const p = window.__T.fresh(12); Object.assign(p.loadout.pouch, { w, h });
      F.App.show('hub', { tab }); await frame(); await new Promise((r) => setTimeout(r, 120));
      const g = document.querySelector(q); g?.scrollIntoView({ block: 'center' }); await frame();
      const r = g?.getBoundingClientRect(), cell = r && r.width / w, lab = tab === 'stash' && document.querySelector('.hub-stash .igw-pouch .igw-l');
      let cut = '';
      for (let a = g?.parentElement; a && a !== document.body; a = a.parentElement) { const s = getComputedStyle(a), o = a.getBoundingClientRect(); if (s.overflowX !== 'visible' && s.display !== 'contents' && (r.left < o.left - 1 || r.right > o.right + 1)) cut = a.className; }
      if (!r || cut || cell < 26 || Math.abs(r.height / h - cell) > 2 || (lab && getComputedStyle(lab).overflowX !== 'visible' && lab.scrollWidth > lab.clientWidth + 1)) bad.push([tab, w + '×' + h, Math.round(cell), cut]);
    }
    return { n: POUCHES.length, last: POUCHES.at(-1).join(), bad };
  });
  check(D + '倉庫, 出撃: a safe pouch of every size, 2×2 to 5×4, lies whole in its place', pouches.n === 6 && pouches.last === '5,4' && !pouches.bad.length, pouches);

  // ------------------------------------------------------------------ 設定
  await look(() => { window.__fog.App.show('hub', 'settings'); });
  await rules('設定');
  await press('[data-k="tune"]:last-child');
  const tune = await look(() => { const b = [...document.querySelectorAll('[data-k="tune"]')], r = b.map((e) => e.getBoundingClientRect()), row = b[0].closest('.st-row').getBoundingClientRect(); return { names: b.map((e) => e.textContent).join(), line: new Set(r.map((q) => Math.round(q.top))).size, inside: r.every((q) => q.left >= row.left && q.right <= row.right), on: b.map((e) => e.getAttribute('aria-checked')).join(), set: window.__fog.G.profile.settings.tune === b.at(-1).dataset.v }; });
  check(D + '設定: three tunes in one row, the last can be chosen', tune.names === '十三番船の灯,引き潮,岬の灯' && tune.line === 1 && tune.inside && tune.on === 'false,false,true' && tune.set, tune);
  await look(() => document.querySelector('[data-k="tune"]').closest('.st-row').scrollIntoView({ block: 'center' }));
  await rules('設定 音');
  await look(() => document.querySelector('.st-credit').scrollIntoView({ block: 'end' }));
  await rules('設定 end');
  // the news of the version: read without scrolling, except on the two smallest phones
  await press('[data-st="news"]');
  await page.waitForTimeout(320);
  await rules('設定 新しくなったこと', '#modal');
  const card = await look(() => { const n = document.querySelector('.news'); return { over: n.scrollHeight - n.clientHeight, fades: n.classList.contains('more'), close: window.__T.shown('.news-dlg [data-close]'), text: n.textContent }; });
  check(D + 'news: the whole card without scrolling, its button in sight', (card.over <= 1 || width === 320 || height === 320) && card.close, card);
  check(D + 'news: where it goes on below its edge it fades out there, and nowhere else', card.fades === card.over > 6, card);
  await press('.news-dlg [data-close]');
  await page.waitForTimeout(260);

  if (!phone) {
    // a held key must not answer the question it has just opened
    const credits = await look(() => window.__fog.G.profile.credits);
    await page.locator('[data-st="reset"]').focus();
    await page.keyboard.down('Enter');
    for (let i = 0; i < 4; i++) { await page.waitForTimeout(40); await page.keyboard.down('Enter'); }
    await page.keyboard.up('Enter');
    const asked = await look(() => [document.querySelectorAll('.dlg').length, document.activeElement.textContent, window.__fog.G.profile.credits]);
    await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab');
    const inside = await look(() => !!document.activeElement.closest('.dlg'));
    await page.keyboard.press('Escape');
    check(D + 'dialogs: a held Enter does not reset the save, Tab stays inside, Escape cancels', asked.join() === '1,やめる,' + credits && inside && await look((c) => !document.querySelector('.dlg') && window.__fog.G.profile.credits === c, credits), { asked, inside });
  }

  // ------------------------------------------------------------------ リザルト
  const LOOT = ['v_watch', 'v_drive', 'vest_plate', 'adrenaline', 'v_lighter', 'v_flarebox', 'v_manifest', 'br_vulture', 'v_axe', 'v_chart'].map((id) => ({ id, n: 2 }));
  const RESULTS = [
    ['リザルト 脱出', (loot) => { const T = window.__T, p = T.fresh(5); p.hideout.net = 2; p.flags.recordings = ['dock'];
      return T.result({ found: loot }, { levelUps: 3, tasksDone: ['flood_gate', 'barge_out', 'keel_breaker', 'yard_call'], caught: [{ id: 'j_bolts' }, { id: 'v_battery' }], recording: T.M.RECORDINGS.find((r) => r.id === 'dock') }); }, /「数に入れるな」/],
    ['リザルト 死亡 first raid', () => { const T = window.__T; T.fresh(1); return T.result({ state: 'dead', exName: null, killer: 'boss', recordingId: 'gate', foundLost: 128420 }, { protected: true, tasksDone: ['stray_cull', 'iron_mask'], levelUps: 0 }); }, /初回の保護で装備が戻った[^]*無線記録を失った/],
    ['リザルト 行方不明', () => { const T = window.__T, p = T.fresh(3); p.hideout.net = 1; p.hideout.tray = [1, 2, 3].map((u) => ({ id: 'j_bolts', u: 't' + u })); return T.result({ state: 'mia', exName: null, killer: 'tide', lostValue: 214800, recordingId: 'match' }, { levelUps: 2, tasksDone: ['pipe_sweep', 'power_on'], covered: true, fee: 1510 }); }, /保険料 1,510 CR[^]*無線記録を失った[^]*トレイが満杯/],
  ];
  // after a raid with others: a line for each of them, the longest call signs there are, and two ways out beside the comment of ミナト
  const NAMES = ['なぎさ', '霧浜港の見張り番', 'WWWWWWWW'], ask = () => { document.querySelector('.rs-ask').hidden = false; };
  RESULTS.push(
    ['リザルト 仲間と脱出', async ([, N]) => { const T = window.__T; T.fresh(5); await T.result({ found: [], party: 4, assists: { stray: 3, warden: 1 }, helps: 2, home: 2 }, {}, N.map((name, i) => ({ seat: i + 1, name, how: ['out', 'out', 'in'][i], exit: ['crane_barge', 'freight_gate', null][i] }))); },
      /仲間の結果助け起こした 2 回2なぎさ[^]*脱出3霧浜港の見張り番[^]*脱出4WWWWWWWWまだレイド中一緒に脱出　XP \+20%[^]*拠点へ部屋へ戻る/],
    ['リザルト 仲間と死亡', async ([, N]) => { const T = window.__T; T.fresh(1); await T.result({ state: 'dead', exName: null, killer: 'stray', how: 'head', party: 3, assists: {}, helps: 0, home: 0, kills: {}, lostValue: 9620 }, {}, [2, 0].map((seat, i) => ({ seat, name: i ? '' : N[2], how: ['quit', 'down'][i], exit: null }))); },
      /仲間の結果3WWWWWWWW途中で抜けた1同業者1倒れている[^]*拠点へ部屋へ戻る/]);
  for (const [what, make, expected] of RESULTS) {
    await look(make, /仲間/.test(what) ? [LOOT, NAMES] : LOOT); if (/仲間/.test(what)) await look(ask);
    await settle();
    const text = await look(() => document.querySelector('#scr-result').textContent);
    check(D + what + ': says what happened, 拠点へ on screen', expected.test(text) && await look(() => window.__T.shown('.rs-home') && window.__T.shown('.rs-t.big')), text.slice(0, 160));
    await rules(what, '#scr-result');
  }
  // what a raid taught: levels first, four rows and the rest in a word; the way to the page; nothing when there is nothing
  const taught = (state, raw, killer = null) => look(async ([state, raw, killer]) => { const T = window.__T, S = await import('/js/game/skills.js'), p = T.fresh(5); p.skills = { search: 168, rifle: 300, heal: 60 }; return T.result({ state, killer }, { skills: S.settle(p, raw, state === 'extracted') }); }, [state, raw, killer]);
  const panel = () => look(() => { const e = document.querySelector('.rs-sk'); return e && { rows: [...e.querySelectorAll('.rs-sk-r')].map((r) => [...r.children].filter((c) => !c.matches('.bar')).map((c) => c.textContent).join(' ')), head: e.querySelector('.rs-sk-h').textContent, rest: e.querySelector('.rs-sk-m')?.textContent, tag: e.tagName }; });
  await taught('extracted', { search: 14, rifle: 9, heal: 4, lock: 7, ear: 5, run: 3, food: 2 });
  const home = await panel();
  check(D + 'リザルト 腕前: four rows, the levels first', home && home.tag === 'BUTTON' && home.head === '腕前' && home.rows.join('|') === '探し物 Lv 9 → 10 +11|小銃 Lv 14 +8.5|錠前 Lv 0 +7|聞き耳 Lv 0 +5' && home.rest === 'ほか3つも伸びた', home);
  await rules('リザルト 腕前', '#scr-result');
  await taught('dead', { search: 14, rifle: 9 }, 'stray');
  check(D + 'リザルト 腕前: the dead learn half', /^腕前倒れたので、伸びは半分$/.test((await panel()).head) && /\+5\.5/.test((await panel()).rows[0]), await panel());
  await rules('リザルト 腕前 死亡', '#scr-result');
  await taught('extracted', {});
  check(D + 'リザルト 腕前: no panel without a gain', await panel() === null);
  await taught('mia', { search: 14 }, 'tide');
  await look(() => document.querySelector('.rs-sk').scrollIntoView({ block: 'center' }));
  await press('.rs-sk');
  await settle();
  check(D + 'リザルト 腕前: a press leads to the page', await look(() => window.__fog.G.screen === 'hub' && document.querySelectorAll('.sk-r').length === 18));
  await taught('extracted', {});
  if (land) check(D + 'リザルト: the six numbers fill two rows', await look(() => new Set([...document.querySelectorAll('.rs-t')].map((e) => Math.round(e.getBoundingClientRect().top))).size === 2));

  // ------------------------------------------------------------------ 所持品 in a raid: what a fallen enemy had
  await look(async () => {
    const T = window.__T, F = window.__fog, p = T.fresh(6), l = p.loadout;
    Object.assign(l, { primary: T.M.newItem('br_vulture', { ld: { a: 'a762_fmj', n: 20 } }), secondary: T.M.newItem('pistol_hound'), rig: T.M.newItem('rig_assault'), backpack: T.M.newItem('bp_raid'), armor: T.M.newItem('vest_heavy'), helmet: T.M.newItem('helm_heavy') });
    F.App.toast('倉庫から弾薬・医薬品を補充した', 'good');
    await F.App.startRaid({ skipChecks: true });
    const r = F.G.raid, grid = T.M.makeGrid(8, 10, 'loot'); p.settings.lootList = true;      // the list; the figure with the bags has a test of its own (fallen.e2e.mjs)
    for (let i = 0; i < 6; i++) for (const id of ['ar_kestrel', 'vest_soft', 'medkit', 'v_watch']) T.put(id, grid);
    r.openLoot({ type: 'corpse', obj: { loot: grid, x: r.player.x, y: r.player.y, id: 'x' }, grid, name: 'ウォーデンの遺体' });
    window.__things = grid.items.length;
  });
  await settle();
  check(D + 'raid: no message of the hub is left on the screen', await look(() => !document.querySelector('#toasts > *')));
  if (shots) await page.screenshot({ path: path.join(dir, width + 'x' + height + (notch ? '-notch' : '') + '-遺体.png') });
  const loot = await look(() => {
    const pane = document.querySelector('.il-scroll'), v = pane.getBoundingClientRect(), g = [...pane.querySelectorAll('.il-list .ii:not([hidden])')].map((e) => e.getBoundingClientRect().right);
    return { things: window.__things, tiles: g.length, grid: Math.round(Math.max(...g)), pane: Math.round(v.right), cut: [...document.querySelectorAll('.inv-raid .is-l, .inv-raid .igw-l')].filter((e) => e.checkVisibility() && (e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > e.parentElement.getBoundingClientRect().right + 1)).map((e) => e.textContent) };
  });
  check(D + '遺体: a tile for each thing, as wide as the pane at most, no label cut', loot.things > 15 && loot.tiles === loot.things && loot.grid <= loot.pane && !loot.cut.length, loot);
  // hints, toasts and tips during the raid wrap like the rest
  const said = await look(async () => {
    const { TIPS } = await import('/js/ui/coach.js'), { InvUI } = await import('/js/ui/invui.js'), { HUD } = await import('/js/ui/hud.js'), frame = () => new Promise((r) => requestAnimationFrame(r)), bad = [];
    document.head.appendChild(document.createElement('style')).textContent = '#hud .ln, .inv-msg { animation: none !important; transition: none !important; }';
    for (const t of Object.values(TIPS)) { InvUI.hint(t); await frame(); bad.push(...window.__T.breaks(document.querySelector('.inv-msg'))); }
    InvUI.close();
    for (const t of Object.values(TIPS)) { HUD.toast(t, 'info'); await frame(); bad.push(...[...document.querySelectorAll('#hud .ln-t')].flatMap((e) => window.__T.breaks(e))); }
    return bad;
  });
  check(D + 'hints and toasts of the raid: no broken line', !said.length, said);
  await page.waitForFunction(() => document.querySelector('.hud-intro').hidden);      // good news waits until the card of the beginning is gone
  check(D + 'raid: a quiet word when a safe return would bring a level', await look(async () => {
    const S = await import('/js/game/skills.js'), F = window.__fog, r = F.G.raid, d = r.deeds; r.player.hurtT = 99; r.player.god = true; r.actors.forEach((a) => { if (a.kind === 'ai') a.brain.state = 'patrol'; });
    d.t = 60; d.saidAt = 0; d.count('search', 8.5); d.step(r, 0);
    await new Promise((res) => requestAnimationFrame(res));
    return [...document.querySelectorAll('#hud .ln-t')].some((e) => e.textContent === '探し物に手応え。帰れば Lv ' + (S.levelOf((F.G.profile.skills.search || 0) + 8) || 1));
  }));

  // ------------------------------------------------------------------ in the raid, for both hands: what grows or comes up keeps clear of the buttons, the clock and the player
  for (const left of phone ? [false, true] : []) {
    const H = D + 'raid' + (left ? ', left-handed' : '') + ': ';
    const panel = await look(async (hand) => {
      const T = window.__T, F = window.__fog, r = F.G.raid, me = r.player, frames = (n) => new Promise((res) => { const f = () => (n-- ? requestAnimationFrame(f) : res()); f(); }), out = [];
      F.G.profile.settings.leftHanded = hand; F.App.applySettings();
      const state = async (what, set) => {
        set(); await frames(4); await new Promise((res) => setTimeout(res, 300));   // the bags are looked into four times a second
        const s = document.querySelector('.hud-st').getBoundingClientRect(), c = document.querySelector('.hs-chips'), q = c.getBoundingClientRect(), on = [...c.children].filter((e) => !e.hidden), chips = on.filter((e) => e.checkVisibility()), t = document.querySelector('.ht-time').getBoundingClientRect(), B = F.Input.getLayout().buttons;
        const under = Object.keys(B).filter((k) => B[k] && !document.querySelector('.tc-btn-' + k)?.classList.contains('is-hide') && Math.hypot(Math.max(s.left - B[k].x, 0, B[k].x - s.right), Math.max(s.top - B[k].y, 0, B[k].y - s.bottom)) < B[k].r - 1);
        const rows = new Set(chips.map((e) => Math.round(e.getBoundingClientRect().top))).size, cut = chips.some((e) => e.getBoundingClientRect().right > q.right + 0.6);
        if (under.length || rows > 1 || cut || (t.top < s.bottom - 4 && t.left < s.right && t.right > s.left)) out.push([what, chips.length, rows, cut, under, Math.round(s.bottom), Math.round(t.top)]);
        return on.length;
      };
      const n = [];
      n.push(await state('armour and helmet', () => { Object.assign(me.body, { light: {}, heavy: {}, frac: {}, fx: [], pk: 0 }); me.armor.d = me.helmet.d = 999; me.heal = null; me.hp = me.maxHp; }));
      n.push(await state('bleeding, heavy', () => { me.god = true; me.hp = 40; me.body.light.belly = 90; me.body.heavy.legL = 1; me.body.frac.legL = 1; me.body.hp.armR = 0; T.put('j_fuel', me.inv.backpack.g); T.put('j_fuel', me.inv.backpack.g); r.onInventoryChanged(); }));
      n.push(await state('healing too', () => { const kit = T.M.newItem('medkit'); T.M.autoPlace(me.inv.pockets, kit) || T.M.autoPlace(me.inv.rig.g, kit) || T.M.autoPlace(me.inv.backpack.g, kit); r.onInventoryChanged(); me.startHeal(r, kit); me.body.pk = 170; me.body.fx.push({ id: 'aim', v: 10, s: 80, wait: 0 }, { id: 'search', v: -10, s: 50, wait: 0 }); me.armor.d = 1; me.helmet.d = 0; }));
      return { out, n };
    }, left);
    check(H + 'the status panel stays one row of chips high, off the buttons and the clock', !panel.out.length && panel.n[0] === 1 && panel.n[2] === 11, panel);   // 0.8: what the figure shows is no chip any more; new are wounds, painkiller and effects
  }
  // the very first raid: the card with the basics names the right hand and leaves the player in sight
  // (on the smallest phone from several entries of the map: a tip lies nearest to him there)
  for (const [left, seed] of phone ? [[true, 73], [false, 73], ...(width === 568 ? [[false, 1], [false, 5], [true, 45]] : [])] : []) {
    await look(() => window.__fog.G.raid.end('mia'));
    await page.waitForFunction(() => window.__fog.G.screen === 'result');
    await look(async ([hand, seed]) => {
      const F = window.__fog, p = window.__T.fresh(1); p.flags.tutorial = true; p.settings.leftHanded = hand; F.G.params.seed = seed; F.App.applySettings();
      await F.App.startRaid({ skipChecks: true });
      document.body.classList.remove('scr-fresh');   // of the result screen that was up for a moment
    }, [left, seed]);
    await settle();
    if (left) check(D + 'raid: nothing of the last one, which ended during a treatment, is left in the status panel', await look(() => ![...document.querySelectorAll('.hs-chip:not(.hs-load)')].some((e) => e.checkVisibility())));
    await carded(); await page.touchscreen.tap(width / 2, height / 2);   // puts the intro card away
    const seen = [], bad = [];
    for (let i = 0; i < 4; i++) {
      await page.waitForFunction((n) => { const e = document.querySelector('.hud-tip'); return !e.hidden && e.textContent.startsWith(n + '/4'); }, i + 1);
      const tip = await look(async (n) => {
        await new Promise((r) => setTimeout(r, 280));   // it slides in
        const T = window.__T, F = window.__fog, r = F.G.raid, c = r.cam, e = document.querySelector('.hud-tip'), q = e.getBoundingClientRect(), v = document.getElementById('game').getBoundingClientRect(), B = F.Input.getLayout().buttons;
        const off = (x, y) => Math.hypot(Math.max(q.left - x, 0, x - q.right), Math.max(q.top - y, 0, y - q.bottom)), x = v.left + (r.player.x - c.x) * c.zoom + c.vw / 2, y = v.top + (r.player.y - c.y) * c.zoom + c.vh / 2;
        if (n === 3) {   // he comes in at the upper edge of the map, where the camera stops: the card may lie on him, but then he shines through
          r.player.x = 22.5 * 32; r.player.y = 1.5 * 32;
          for (let f = 0; f < 12; f++) await new Promise((k) => requestAnimationFrame(k));   // the camera crosses the wide map in 4 pictures, however long a busy machine takes for one
          await new Promise((k) => setTimeout(k, 900));
          const y2 = v.top + (r.player.y - c.y) * c.zoom + c.vh / 2, x2 = v.left + (r.player.x - c.x) * c.zoom + c.vw / 2, under = off(x2, y2) < 3, a = getComputedStyle(e).backgroundColor.match(/[\d.]+/g).map(Number);
          if (under !== e.classList.contains('thru') || (under && a[3] > 0.6)) return { edge: [x2, y2].map(Math.round), box: [q.left, q.top, q.right, q.bottom].map(Math.round), cls: e.className, a, on: [], clear: false, breaks: [] };
        }
        return { text: document.querySelector('.tp-t').textContent, box: [q.left, q.top, q.right, q.bottom].map(Math.round), player: [x, y].map(Math.round), on: Object.keys(B).filter((k) => B[k] && (B[k].visible || !k.startsWith('throw')) && off(B[k].x, B[k].y) < B[k].r), clear: off(x, y) > 6 && q.left >= 0 && q.right <= innerWidth, breaks: T.breaks(e).concat([...document.querySelector('.tp-t').firstChild.childNodes].flatMap((n) => { const g = document.createRange(); g.selectNodeContents(n); const rows = new Set([...g.getClientRects()].map((q) => Math.round(q.top))).size; return rows > 1 ? ['a line ends inside "' + n.textContent + '"'] : []; })) };
      }, i);
      seen.push(tip.text);
      if (tip.on.length || !tip.clear || tip.breaks.length) bad.push(tip);
      if (i === 0 && shots) await page.screenshot({ path: path.join(dir, width + 'x' + height + (notch ? '-notch' : '') + '-ヒント' + (left ? '-left' : '') + '.png') });
      await press('.tp-t');
    }
    check(D + 'first raid' + (left ? ', left-handed' : '') + (seed === 73 ? '' : ', entry ' + seed) + ': four tips, the player in sight, no button covered', !bad.length && seen[0].startsWith(left ? '右スティックで移動、左で照準' : '左スティックで移動、右で照準') && await look(() => document.querySelector('.hud-tip').hidden), { bad, seen });
  }
  if (phone) {   // the × puts one card away, the next one comes a little later; every other part of the card shows it at once
    await look(async () => { const F = window.__fog; F.G.raid.end('mia'); await new Promise((r) => setTimeout(r, 1300)); const p = window.__T.fresh(1); p.flags.tutorial = true; await F.App.startRaid({ skipChecks: true }); document.body.classList.remove('scr-fresh'); });
    await settle(); await carded();
    await page.touchscreen.tap(width / 2, height / 2);
    await page.waitForFunction(() => !document.querySelector('.hud-tip').hidden);
    await settle();
    await press('.tp-x');
    check(D + 'first raid: × closes the tips', await look(() => document.querySelector('.hud-tip').hidden));
    const after = await look(async () => {
      const { HUD } = await import('/js/ui/hud.js'), F = window.__fog, r = F.G.raid, e = document.querySelector('.hud-tip'), out = [HUD.tipsOpen()];
      r.paused = false; r.update = () => {};   // only the clock of the HUD goes on
      for (let k = 2; k < 6; k++) {
        let t = 0;
        while (e.hidden && t < 9) { HUD.update(r, 0.1); t += 0.1; }
        out.push(e.hidden ? 'none' : e.textContent.slice(0, 3) + (t > 4.8 && t < 7.2 ? '' : ' after ' + t.toFixed(1)));
        const x = e.querySelector('.tp-x'), q = x.getBoundingClientRect(), o = { bubbles: true, cancelable: true, pointerId: 9, pointerType: 'touch', isPrimary: true, button: 0, clientX: q.left + 22, clientY: q.top + 22 };
        for (const type of ['pointerdown', 'pointerup']) x.dispatchEvent(new PointerEvent(type, o));
        x.click();
      }
      return out;
    });
    check(D + 'first raid: after a × the next tip still comes, in a few seconds, and the last × is the end', after.join() === 'false,2/4,3/4,4/4,none', after);
  }
  await carry();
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
  check('reduced motion: ending and numbers without animation', seen.ending === '1,1,1' && seen.loot === '4,321 CR', seen);
}

/** The card of the news: once for who knows an earlier version, never for a newcomer, again from 設定. And the way back from a link. */
async function newsAndBack() {
  const page = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 667, height: 375 }, deviceScaleFactor: 1 });
  await page.goto('http://localhost:' + port + '/index.html?dev=1&seed=73&news');
  await page.waitForFunction(() => window.__fogBooted && window.__fog?.G.screen === 'title');
  await page.evaluate(inPage);
  const open = async (raids) => {
    await page.evaluate((n) => { const p = window.__T.fresh(4); p.stats.raids = n; delete p.flags.news; window.__fog.App.show('hub', 'deploy'); }, raids);
    await page.waitForTimeout(900);
    return page.evaluate(() => !!document.querySelector('.news-dlg'));
  };
  check('news: not for a new player', !(await open(0)));
  const first = await open(3), whole = await page.evaluate(() => window.__T.shown('.news-dlg [data-close]'));
  await page.locator('.news-dlg [data-close]').tap();
  await page.evaluate(() => window.__fog.App.show('hub', 'settings'));
  await page.waitForTimeout(900);
  check('news: once for a returning player, its button in sight', first && whole && await page.evaluate(() => !document.querySelector('.news-dlg') && window.__fog.G.profile.flags.news === window.__T.M.NEWS.id && window.__T.M.NEWS.title.startsWith('製品版 ' + window.__T.M.NEWS.id + '　')));
  await page.locator('[data-st="news"]').tap();
  check('news: again from 設定', await page.evaluate(() => !!document.querySelector('.news-dlg')));
  await page.waitForTimeout(400);
  await page.locator('.news-dlg [data-close]').tap();
  // 出撃 → 診療所 → back: where it was left
  await page.evaluate(() => { const p = window.__fog.G.profile; p.body = { hp: { head: 1, chest: 0.5, belly: 1, armL: 1, armR: 1, legL: 1, legR: 1 }, frac: [], w: 90, e: 90, fr: 0, at: Date.now() }; window.__fog.App.show('hub', 'deploy'); const l = document.querySelector('.dp-left'); l.scrollTop = 60; document.addEventListener('click', () => { window.__left = l.scrollTop; }, { capture: true, once: true }); });
  await page.locator('.dp-body-a [data-act="clinic"]').tap({ force: true });
  const there = await page.evaluate(() => [document.querySelector('.hub-tab.on').dataset.tab, !!document.querySelector('.clinic'), window.__T.shown('.hub-back')]);
  await page.locator('.hub-back').tap();
  const back = await page.evaluate(() => [document.querySelector('.hub-tab.on').dataset.tab, document.querySelector('.dp-left').scrollTop - window.__left, window.__left > 20, document.querySelector('.hub-back').hidden]);
  check('a link leads there and the header back, at the same place', there.join() === 'trade,true,true' && back[0] === 'deploy' && back[1] === 0 && back[2] && back[3], [there, back]);
  check('iPhone: no step in the history that a swipe from the edge would take', await page.evaluate(() => history.state === null));
}

/** The back button of an Android phone: one step back in the game, and out of it only from 出撃. */
async function phoneBack() {
  const { defaultBrowserType, ...pixel } = devices['Pixel 5 landscape'];
  const page = await browser.newPage(pixel), at = () => page.evaluate(() => [window.__fog.G.screen, document.querySelector('.hub-tab.on').dataset.tab, document.getElementById('modal').classList.contains('on')].join());
  const enter = async () => {
    await page.goto('http://localhost:' + port + '/index.html?dev=1&seed=73');
    await page.waitForFunction(() => window.__fogBooted && window.__fog?.G.screen === 'title');
    await page.locator('#scr-title').tap();
    await page.waitForFunction(() => window.__fog.G.screen === 'hub');
    await page.waitForTimeout(400);
  };
  const back = async () => { await page.goBack({ waitUntil: 'commit' }); await page.waitForTimeout(300); };
  await enter(); await back();
  const home = await at(); await back();
  check('Android: back leaves the game from 出撃, at the second press', home === 'hub,deploy,false' && !page.url().includes('index.html'), [home, page.url()]);
  await enter();
  await page.locator('.dp-mapimg').tap(); await page.waitForSelector('.bigmap'); await page.waitForTimeout(400);
  const large = await at(); await back();
  check('Android: back closes the large map of 出撃', large === 'hub,deploy,true' && (await at()) === 'hub,deploy,false', [large, await at()]);
  await page.locator('.hub-tab[data-tab="trade"]').tap();
  await page.locator('.of-open').first().tap();
  await page.waitForTimeout(400);
  const steps = [await at()]; for (let i = 0; i < 2; i++) { await back(); steps.push(await at()); }
  check('Android: back closes the card, then goes to 出撃', steps.join(' ') === 'hub,trade,true hub,trade,false hub,deploy,false', steps);
  // 沿岸市: the list of kinds and the search field keep the focus. The step back must be seen, and must not be the last one before the game is gone
  const market = [];
  for (const [field, use] of [['select', (f) => f.focus().then(() => f.selectOption('winter'))], ['input', (f) => f.tap().then(() => page.keyboard.type('5.56'))]]) {
    await page.locator('.hub-tab[data-tab="trade"]').tap(); await page.waitForTimeout(400);
    await page.locator('.tr-mode [data-v="coast"]').tap(); await page.waitForTimeout(300);
    await use(page.locator('.cm-search ' + field)); await page.waitForTimeout(200);
    for (let i = 0; i < 2; i++) { await back(); market.push(page.url().includes('index.html') ? (await at()).split(',')[1] : 'out of the game'); }
  }
  check('Android: back leads from the list of kinds and the search field of 沿岸市 to 出撃', market.join() === 'deploy,deploy,trade,deploy', market);
  await page.evaluate(() => { window.__fog.App.startRaid(); });
  await page.waitForFunction(() => window.__fog.G.raid?.state === 'play' && window.__fog.G.screen === 'raid');
  const raid = []; for (let i = 0; i < 3; i++) { await back(); raid.push(await page.evaluate(() => !!window.__fog.G.raid?.paused)); }
  check('Android: back pauses the raid and goes on with it, never out of it', raid.join() === 'true,false,true', raid);
  const menu = [];
  for (let i = 0; i < 2; i++) {        // twice: it has to work again and again
    await page.locator('#modal .btn', { hasText: '設定' }).tap();
    await page.waitForTimeout(300);
    menu.push(await page.evaluate(() => !!document.querySelector('.st-dlg'))); await back();
    menu.push(await page.evaluate(() => !document.querySelector('.st-dlg') && window.__fog.G.raid.paused && document.getElementById('modal').textContent.includes('一時停止')));
  }
  check('Android: back leads from the settings to the pause menu', menu.every(Boolean), menu);
}

try {
  await Promise.race([once(server.stdout, 'data'), once(server, 'exit').then(() => { throw new Error('server stopped'); })]);
  browser = await chromium.launch();
  for (const s of [...SIZES, ...(opt('part') ? [] : [null])]) {
    await (s ? run(...s) : still().then(newsAndBack).then(phoneBack)).catch((e) => check((s ? '[' + s[0] + 'x' + s[1] + '] ' : 'reduced motion: ') + 'runs to the end', false, e.message.split('\n')[0]));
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
