// Real controls and save/reload on every map. Only positions, the simulation clock and profile
// level are advanced via ?dev so the same checks run on phones and a keyboard/mouse desktop.
// node tests/signal.e2e.mjs [--shots] [--charts] [--port=8996]      --charts: only the raid's chart, not the whole trips
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { STATIONS, RECORDINGS, recordingsFor } from '../js/data/signals.js';
import { MAPS } from '../js/data/maps.js';
import { XP } from '../js/config.js';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
const port = Number(process.argv.find((v) => v.startsWith('--port='))?.split('=')[1] || 8996);
const shots = process.argv.includes('--shots');
const dir = path.join(root, '.shots', 'signal');
if (shots) mkdirSync(dir, { recursive: true });
// The first radio job of each map and the delivery that follows it.
const JOBS = {
  port: { call: 'port_call', next: 'port_spool', title: '巻き戻す夜' },
  refinery: { call: 'tide_call', next: 'tide_relay', title: '燃え残り' },
  shipyard: { call: 'yard_call', next: 'yard_mallet', title: '三つと二つ' },
  cape: { call: 'cape_call', next: 'cape_lens', title: '暗礁の硝子' },
};
const base = 'http://localhost:' + port + '/index.html?dev=1&scene=hub&seed=73&god&fog=light';
const server = spawn(process.execPath, ['tools/serve.mjs', String(port)], { cwd: root, stdio: ['ignore', 'pipe', 'inherit'] });
let browser;

async function exercise(width, height, map) {
  const mobile = width < 1000, viewport = { width, height };
  const id = width + 'x' + height + '-' + map;
  const page = await browser.newPage({ ...(mobile ? devices['iPhone 13'] : {}), viewport, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('requestfailed', (req) => { if (!req.failure()?.errorText.includes('ABORTED')) errors.push(req.url()); });
  page.setDefaultTimeout(8200);
  const shot = async (name) => {
    if (!shots) return;
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ animations: 'disabled', path: path.join(dir, id + '-' + name + '.png') });
  };
  const has = (fn, arg) => page.waitForFunction(fn, arg);
  const press = (sel) => mobile ? page.locator(sel).tap() : page.locator(sel).click();
  const action = async (name, key) => {
    if (!mobile) return page.keyboard.press(key);
    // The touch layer owns hit testing. Its painted buttons deliberately ignore DOM events.
    await page.waitForSelector('.tc-layer.is-show:not(.is-off) .tc-btn-' + name + ':not(.is-hide)');
    const { x, y } = await page.evaluate((n) => window.__fog.Input.getLayout().buttons[n], name);
    return page.touchscreen.tap(x, y);
  };
  const go = (key) => page.evaluate((k) => {
    const r = window.__fog.G.raid, p = r.player, obj = r.signal[k];
    const sides = [[-1, 0], [1, 0], [0, 1], [0, -1]].filter(([x, y]) => r.map.walkable(obj.tx + x, obj.ty + y));
    const stand = ([x, y]) => {
      p.x = obj.x + x * 32; p.y = obj.y + y * 32;
      p.face = p.aim = Math.atan2(obj.y - p.y, obj.x - p.x);
      r.updateInteract();
      return r.interactTarget?.obj === obj;
    };
    if (!sides.some(stand)) stand(sides[0]);   // halfway to another box the nearer one has the prompt: step round, as a person does
  }, key);
  try {
    await page.goto(base);
    await has(() => window.__fogBooted && window.__fog?.G.screen === 'hub');
    await page.evaluate(({ level, xp }) => {
      const f = window.__fog, p = f.G.profile;
      p.level = level; p.xp = xp; p.stats.raids = 5; p.flags.tutorial = false;
      p.settings.fullscreen = false; p.settings.tips = false;
      f.G.dev = false; f.App.applySettings(); f.App.show('hub', 'deploy');
    }, { level: Math.max(3, MAPS[map].minLevel), xp: XP.levels[Math.max(3, MAPS[map].minLevel) - 1] });
    await press('[data-map="' + map + '"]');
    await has((freq) => document.querySelector('.sg-kicker').textContent.includes(freq), STATIONS[map].frequency);
    assert.equal(await page.getAttribute('[data-act="track"]', 'aria-pressed'), 'false');
    await shot('hub');
    if (width > height) {
      assert.equal(await page.evaluate(() => {
        const col = document.querySelector('.dp-left').getBoundingClientRect();
        const gun = document.querySelector('.lo-row:not(.is-empty)').getBoundingClientRect();
        const go = document.querySelector('.dp-go').getBoundingClientRect();
        return gun.top >= col.top && gun.bottom <= col.bottom + 1 && go.bottom <= innerHeight;
      }), true, 'carried gun and deploy button visible together without scrolling');
    }
    await press('[data-act="journal"]');
    assert.equal(await page.locator('.sg-entry').count(), RECORDINGS.length);
    assert.equal(await page.locator('.sg-entry.found').count(), 0);
    assert.equal(await page.locator('.rc').isVisible(), false);
    await shot('briefing');
    await press('[data-act="stats"]');
    assert.equal(await page.locator('.rc').isVisible(), true);
    assert.equal(await page.locator('.sg-journal').isVisible(), false);
    await press('.hub-tab[data-tab="deploy"]');
    await press('[data-act="track"]');
    await has(() => window.__fog.G.profile.flags.trackSignal);
    await page.reload();
    await has(() => window.__fogBooted && window.__fog?.G.profile.flags.trackSignal);
    assert.equal(await page.getAttribute('[data-act="track"]', 'aria-pressed'), 'true');
    await press('.dp-go');
    await has((m) => window.__fog.G.raid?.map.id === m && window.__fog.G.raid.signal?.tracking, map);
    await page.evaluate(() => {
      const f = window.__fog;
      f.G.dev = false; f.App.applySettings(); f.god();
      // Exclude random firefights while testing the tap target and the loot UI. AI has its own unit test.
      const r = f.G.raid;
      r.actors = [r.player];
      r.nextReinforce = Infinity;
    });
    await page.waitForTimeout(500);
    if (mobile) await page.touchscreen.tap(width / 2, height / 2);
    else await page.keyboard.press('Enter');
    await has(() => document.querySelector('.hud-intro').hidden);
    await has(() => document.querySelector('.ht-name').textContent === '受信機');
    await action('map', 'm');
    await page.waitForSelector('.hm-signal[aria-pressed="true"]');
    await shot('map');
    assert.equal(await page.evaluate(() => {
      const e = document.querySelector('.hm-side');
      return e.scrollHeight <= e.clientHeight + 1;
    }), true, 'map sidebar fits');
    await press('.hm-signal');
    await has(() => !window.__fog.HUD.mapOpen() && !window.__fog.G.raid.signal.tracking);
    await action('map', 'm');
    await press('.hm-signal');
    await has(() => window.__fog.G.raid.signal.tracking && !window.__fog.HUD.mapOpen());
    if (mobile) await press('.ht-guide'); else await page.keyboard.press('KeyN');   // with a mouse a click on the HUD is a shot
    await has(() => !window.__fog.G.raid.signal.tracking);
    await go('radio');
    await has(() => window.__fog.G.raid.interactTarget?.type === 'receive');
    await page.waitForTimeout(270);
    await shot('radio');
    await action('interact', 'f');
    await has(() => document.querySelector('.ht-name').textContent === '受信中');
    await page.evaluate(() => window.__fog.step(240));
    await page.waitForTimeout(250);
    await shot('receiving');
    const pausedAt = await page.evaluate(() => {
      const r = window.__fog.G.raid;
      r.player.x = r.signal.cache.x; r.player.y = r.signal.cache.y;
      return r.signal.elapsed;
    });
    await has(() => document.querySelector('.ht-name').textContent === '受信中断');
    await page.evaluate(() => window.__fog.step(90));
    assert.equal(await page.evaluate(() => window.__fog.G.raid.signal.elapsed), pausedAt);
    await go('radio');
    await page.evaluate(() => window.__fog.step(500));
    await has(() => document.querySelector('.ht-name').textContent === '通信箱');
    await go('cache');
    await has(() => window.__fog.G.raid.interactTarget?.type === 'cache');
    await has(() => document.querySelector('.tc-btn-interact .tc-cap').textContent === '開ける');
    await page.waitForTimeout(330);
    await shot('cache');
    await action('interact', 'f');
    await has(() => window.__fog.G.raid.looting?.name === '通信箱' && window.__fog.InvUI.isOpen());
    await page.evaluate(() => window.__fog.step(250));
    await has(() => window.__fog.G.raid.signal.cache.searched);
    await shot('loot');
    await press('#inv-overlay [data-a="takeall"]');
    await has(() => window.__fog.G.raid.signal.cache.grid.items.length === 0);
    await press('#inv-overlay .inv-x');
    await has(() => !window.__fog.InvUI.isOpen());
    await has(() => window.__fog.G.raid.interactTarget?.label === '通信箱（空）');
    await has(() => document.querySelector('.tc-btn-interact .tc-cap').textContent === '空');
    assert.equal(await page.evaluate(() => window.__fog.G.profile.flags.recordings.length), 0);
    assert.equal(await page.evaluate(() => window.__fog.G.raid.stats.shots), 0, 'no tap shots from the map or the guide');
    await page.evaluate(() => {
      const f = window.__fog, r = f.G.raid;
      const e = r.extracts.find((e) => e.kind === 'always');
      r.player.x = e.x + e.w / 2; r.player.y = e.y + e.h / 2;
      f.step(480);
    });
    await has(() => window.__fog.G.screen === 'result');
    const entry = recordingsFor(map)[0];
    assert.ok((await page.textContent('.sg-result')).includes(entry.title));
    await page.waitForTimeout(600);
    await shot('result');
    await press('.sg-result');
    assert.equal(await page.locator('.sg-entry.found').count(), 1);
    assert.equal(await page.locator('.sg-entry.latest').evaluate((el) => {
      const r = el.getBoundingClientRect(), pane = el.closest('.hub-pane').getBoundingClientRect();
      return r.top >= pane.top && r.bottom <= pane.bottom;
    }), true, 'debrief links directly to a readable entry');
    await shot('journal');
    await page.reload();
    await has(() => window.__fogBooted && window.__fog.G.screen === 'hub');
    await press('.hub-tab[data-tab="records"]');
    assert.ok((await page.textContent('.sg-entry.found')).includes(entry.text));
    // Right after a first safe return the delivery still looks locked. Both ways of selling
    // must warn before spending the very item required by the next job.
    await press('.hub-tab[data-tab="stash"]');
    const cargo = STATIONS[map].cargo;
    await has((id) => [...document.querySelectorAll('.hub-stash .ii')].some((el) => el._it?.id === id), cargo);
    const cells = page.locator('.hub-stash .ii');
    const cell = cells.nth(await cells.evaluateAll((els, id) => els.findIndex((el) => el._it?.id === id), cargo));
    if (mobile) await cell.tap(); else await cell.click();
    await press('.hub-stash [data-a="c-sell"]');
    const msg = await page.textContent('#modal .dlg-msg');
    assert.ok(msg.includes('次の依頼') && msg.includes('必要な品') && msg.includes(JOBS[map].title));
    await press('#modal [data-r="0"]');
    await press('.hub-stash [data-a="c-quick"]');
    await has((id) => window.__fog.G.profile.stash.items.some((e) => e.it.id === id), cargo);
    const uid = await page.evaluate((id) => window.__fog.G.profile.stash.items.find((e) => e.it.id === id).it.u, cargo);
    await press('.hub-tab[data-tab="trade"]');
    await press('[data-act="mode"][data-v="sell"]');
    await press('[data-act="sell"][data-u="' + uid + '"]');
    assert.ok((await page.textContent('#modal .dlg-msg')).includes('次の依頼'));
    await page.evaluate(() => { window.__fog.G.dev = false; window.__fog.App.applySettings(); });
    await shot('cargo');
    await press('#modal [data-r="0"]');
    await press('.hub-tab[data-tab="tasks"]');
    const { call, next } = JOBS[map];
    await press('[data-act="claim"][data-id="' + call + '"]');
    await press('[data-act="hand"][data-id="' + next + '"]');
    // a collection wants some of these, too: the game asks before the only piece goes
    if (await page.locator('#modal .dlg-msg').count()) {
      assert.match(await page.textContent('#modal .dlg-msg'), /収集「.+」にも必要です。/);
      await press('#modal .btn.primary');
    }
    await has((t) => window.__fog.G.profile.tasks[t].state === 'done', next);
    assert.deepEqual(errors, []);
    console.log('PASS ' + id + ' • tracking, map, receiver, interruption, cache, exit, archive reload, claim and delivery');
  } catch (err) {
    await shot('failure');
    console.error('FAIL ' + id, errors, await page.evaluate(() => document.body.innerText.slice(-350)));
    throw err;
  } finally { await page.close(); }
}

/** A level at which the map is open. */
const levelFor = (map) => Math.max(6, MAPS[map].minLevel || 1);

/** The raid's chart, wherever the radio and the crate lie: every area has its name, and no label or mark lies on one. */
async function charts(width, height, map) {
  const page = await browser.newPage({ ...devices['iPhone 13'], viewport: { width, height }, deviceScaleFactor: 1 });
  try {
    await page.goto(base);
    await page.waitForFunction(() => window.__fogBooted && window.__fog?.G.screen === 'hub');
    const names = await page.evaluate(async ([id, level, xp]) => {
      const { G, App, Input } = window.__fog, { HUD } = await import('/js/ui/hud.js'), out = [];
      Object.assign(G.profile, { level, xp }); Object.assign(G.profile.flags, { map: id, tutorial: false }); G.profile.settings.tips = false;
      for (let i = 0; i < 6; i++) {
        G.raid = null; G.params.seed = 100 + i * 37;
        await App.startRaid({ skipChecks: true });
        const raid = G.raid; raid.supplyDropAt = 0;
        for (let k = 0; k < 300 && !raid.supplyDrop; k++) raid.update(1 / 60, Input);
        HUD.toggleMap(raid); await new Promise((r) => setTimeout(r, 200));
        out.push(HUD._dbg().mapNames); HUD.toggleMap(raid);
      }
      return [G.raid.map.id, out.join(' ')];
    }, [map, levelFor(map), XP.levels[levelFor(map) - 1]]);
    assert.deepEqual(names, [map, Array(6).fill(MAPS[map].zones.length).join(' ')], 'areas named on the chart');
    console.log('PASS ' + width + 'x' + height + '-' + map + ' • chart: every area can be read in 6 raids');
  } finally { await page.close(); }
}

// Where the list beside the chart is narrow: iPhone SE 2/3, iPhone 12 to 14 and their mini (the cut-outs take from the width, too), the smallest phones, and upright.
const NARROW = [[667, 375, 0], [812, 375, 44], [844, 390, 47], [640, 360, 0], [568, 320, 0], [390, 844, 0], [360, 640, 0], [320, 568, 0]];

/** The card at the start of a raid and the list beside the chart name the exits in full: the card the nearest ones, as many as fit; the list every one, in every state it can have, and the keys in the pockets and their boxes. */
async function exits(map) {
  const page = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  try {
    await page.goto(base);
    await page.waitForFunction(() => window.__fogBooted && window.__fog?.G.screen === 'hub');
    await page.evaluate(async ([id, level, xp]) => {
      const { G, App } = window.__fog, p = G.profile;
      const [{ ITEMS }, { LOCK_BY_ID }, { newItem }, { autoPlace }] = await Promise.all(['/js/data/items.js', '/js/data/locks.js', '/js/game/itemutil.js', '/js/game/inventory.js'].map((m) => import(m)));
      Object.assign(p, { level, xp }); Object.assign(p.flags, { map: id, tutorial: false }); p.settings.tips = false;
      // the longest names of keys that fit a box of this map
      const row = (d) => ((d.short || d.name) + LOCK_BY_ID[d.lock].box).length;
      const keys = Object.values(ITEMS).filter((d) => d.type === 'key' && LOCK_BY_ID[d.lock]?.map === id).sort((a, b) => row(b) - row(a)).slice(0, 3);
      p.loadout.pockets.items = []; for (const d of keys) autoPlace(p.loadout.pockets, newItem(d.id));
      await App.startRaid({ skipChecks: true });
      G.raid.actors = [G.raid.player]; G.raid.nextReinforce = Infinity;
      await document.fonts.ready;
    }, [map, levelFor(map), XP.levels[levelFor(map) - 1]]);
    const cut = [];
    for (const [w, h, notch] of NARROW) {
      await page.setViewportSize({ width: w, height: h });
      cut.push(...await page.evaluate(async ([name, notch]) => {
        const { G } = window.__fog, r = G.raid, { HUD } = await import('/js/ui/hud.js'), bad = [], wait = (ms) => new Promise((q) => setTimeout(q, ms));
        const root = document.documentElement.style; root.setProperty('--safe-l', notch + 'px'); root.setProperty('--safe-r', notch + 'px');
        dispatchEvent(new Event('resize'));
        const whole = (list, where) => {
          for (const e of list) {
            const range = document.createRange(); range.selectNodeContents(e);
            const t = range.getBoundingClientRect(), q = e.getBoundingClientRect();
            if (q.width && e.textContent && (e.scrollWidth > e.clientWidth + 1 || t.right > q.right + 0.6)) bad.push(name + ' ' + where + ': ' + e.textContent + ' ' + Math.round(t.width) + ' in ' + Math.round(q.width) + ' px');
          }
        };
        await wait(60);
        // from three ways in: whole rows, the nearest exits first, the nearest one that is always open among them, a line that counts the others, and none left out that would have fitted
        const card = document.querySelector('.hud-intro'), way = r.map.spawnTiles, was = [r.player.x, r.player.y], kinds = r.extracts.map((e) => e.kind), near = () => r.extractInfo().sort((a, b) => a.dist - b.dist);
        for (const k of [0, way.length >> 1, way.length - 1, 'far']) {   // far: only the farthest exit is open for sure
          if (k === 'far') near().forEach((e, i, l) => { e.ex.kind = i < l.length - 1 ? 'chance' : 'always'; });
          else [r.player.x, r.player.y] = way[k].map((v) => v * 32 + 16);
          HUD.begin(r); await wait(60);
          const all = near(), sure = all.find((e) => e.kind === 'always'), more = card.querySelector('.hi-more'), box = card.getBoundingClientRect(), at = name + ', way in ' + (way[k] || k);
          const [li, off] = [true, false].map((on) => [...card.querySelectorAll('.hi-list li')].filter((e) => e.offsetHeight > 0 === on)), want = all.slice(0, li.length);
          if (li.length && !want.includes(sure)) want[li.length - 1] = sure;
          if (card.hidden || !li.length || li.length + off.length !== all.length) bad.push(at + ': no opening card');
          if (card.scrollHeight > card.clientHeight + 1 || li.some((e) => e.getBoundingClientRect().bottom > box.bottom)) bad.push(at + ': the opening card is cut by ' + (card.scrollHeight - card.clientHeight) + ' px');
          const got = li.map((e) => e.querySelector('.hi-nm').textContent + ' ' + e.querySelector('.hi-d').textContent), due = want.map((e) => e.name + ' ' + Math.max(1, Math.round(e.dist / 32)) + 'm');
          if (got.join() !== due.join()) bad.push(at + ': the card names ' + got + ', the nearest are ' + due);
          if ((more.offsetHeight ? more.textContent : '') !== (off.length ? 'ほか' + off.length + 'か所は地図に' : '')) bad.push(at + ': ' + off.length + ' exits are not on the card, it says ' + more.textContent);
          whole([...card.querySelectorAll('.hi-map, .hi-en, .hi-nm, .hi-kd, .hi-more')].filter((e) => e.offsetHeight), 'opening card');
          if (off.length) {
            off[0].hidden = false; more.hidden = off.length === 1;
            if (card.scrollHeight <= parseFloat(getComputedStyle(card).maxHeight)) bad.push(at + ': one more exit would fit on the card');
          }
        }
        [r.player.x, r.player.y] = was; r.extracts.forEach((e, i) => { e.kind = kinds[i]; });
        for (const state of ['unknown', 'closed', 'open', 'pending']) {
          for (const e of r.extracts) {
            if (e.kind === 'chance') { e.known = state !== 'unknown'; e.open = state === 'open'; }
            if (e.kind === 'paid') e.paid = state === 'open';
            if (e.kind === 'switch') e.openAt = state === 'open' ? r.t - 1 : state === 'pending' ? r.t + e.delay : null;
          }
          HUD.update(r, 1);   // it asks for the exits only now and then
          HUD.toggleMap(r); await wait(60);
          if (document.querySelector('.hm-en').getClientRects()[0].height > 20) bad.push(name + ': the hint needs a second line');
          const n = [document.querySelectorAll('.hm-list li').length, document.querySelectorAll('.hm-row.k').length];
          if (n[0] !== r.extracts.length || n[1] !== 3) bad.push(name + ' ' + state + ': ' + n + ' exits and keys');
          whole(document.querySelectorAll('.hm-list .ml-n, .hm-list .ml-l, .hm-row .ml-n, .hm-row .ml-l'), state);
          HUD.toggleMap(r);
        }
        return bad;
      }, [w + 'x' + h, notch]));
    }
    assert.deepEqual(cut, [], 'names of the exits and keys in full on the chart of ' + map);
    console.log('PASS ' + map + ' • card and chart: the exits and keys by their full names on ' + NARROW.length + ' narrow screens');
  } finally { await page.close(); }
}

try {
  await Promise.race([once(server.stdout, 'data'), once(server, 'exit').then(() => { throw new Error('server stopped'); })]);
  browser = await chromium.launch();
  if (!process.argv.includes('--charts')) for (const [w, h, map] of [[844, 390, 'port'], [390, 844, 'refinery'], [640, 360, 'shipyard'], [844, 390, 'cape'], [1280, 800, 'refinery'], [390, 844, 'shipyard']]) {
    await exercise(w, h, map);
  }
  for (const map of Object.keys(MAPS)) { await charts(390, 844, map); await charts(667, 375, map); await exits(map); }
} finally {
  await browser?.close();
  server.kill();
}
