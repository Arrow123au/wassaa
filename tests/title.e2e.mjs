// The title, the opening and the ending in a real page: the right picture for the window and no other, lamp and flare in sight, what a frame costs, no work
// where nobody looks, reduced motion; what a slow line shows; the way into the game; the opening once, by finger, keys and by itself, and again from 設定; credits at the end.
// node tests/title.e2e.mjs [--port=9135] [--shots=<dir>]
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync } from 'node:fs';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../', import.meta.url)), opt = (k) => process.argv.find((v) => v.startsWith('--' + k + '='))?.split('=')[1];
const port = Number(opt('port') || 9135), dir = opt('shots'), base = 'http://localhost:' + port + '/index.html?dev=1&seed=73';
const server = spawn(process.execPath, ['tools/serve.mjs', String(port)], { cwd: root, stdio: ['ignore', 'pipe', 'inherit'] });
if (dir) mkdirSync(dir, { recursive: true });
let browser, failed = 0;
const check = (name, ok, detail) => { if (!ok) failed++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok || detail === undefined ? '' : '  ' + JSON.stringify(detail))); };

/** A page on the title. `asked`: the pictures of the title folder that it has loaded, in their order. */
async function open([width, height], { query = '', wait = 2600, ...more } = {}) {
  const page = await browser.newPage({ ...(width < 1000 ? devices['iPhone 13'] : {}), viewport: { width, height }, screen: { width, height }, deviceScaleFactor: 1, ...more });   // (a phone on its side has its screen on its side: the picture is chosen before the page is laid out)
  page.asked = []; page.errors = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' || /preload/.test(m.text())) page.errors.push(m.text()); });
  page.on('request', (r) => { const f = /assets\/title\/([\w-]+)\.webp/.exec(r.url()); if (f && !page.asked.includes(f[1])) page.asked.push(f[1]); });
  await page.goto(base + query);
  await page.waitForFunction(() => window.__fogBooted && window.__fog?.G.screen === 'title');
  await page.waitForTimeout(wait);
  page.shot = (k) => (dir ? page.screenshot({ path: dir + '/' + width + 'x' + height + '-' + k + '.png' }) : null);
  return page;
}
const stats = (page) => page.evaluate(async () => (await import('/js/ui/titleui.js')).Title.stats);
const screen = (page) => page.evaluate(() => window.__fog.G.screen);

async function title(size) {
  const [w, h] = size, tag = w + 'x' + h + ' ', page = await open(size);
  const s = await page.evaluate(async () => {
    const { Title, versionLine } = await import('/js/ui/titleui.js'), m = Title.marks, box = (q) => { const r = document.querySelector(q).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); };
    const see = ([x, y]) => x > 4 && y > 4 && x < m.box[0] - 4 && y < m.box[1] - 4, sc = document.querySelector('.ti-scene').getBoundingClientRect();
    return { art: document.querySelector('.ti-art').currentSrc.split('/').pop(), lamp: see(m.lamp), flare: see(m.flare), covers: sc.left <= 0.5 && sc.top <= 0.5 && sc.right >= innerWidth - 0.5 && sc.bottom >= innerHeight - 0.5,
      start: box('.ti-start'), logo: box('.ti-logo'), name: box('.ti-name'), foot: box('.ti-foot'), ver: box('.ti-ver'), said: document.querySelector('.ti-ver').textContent === versionLine(), wide: document.documentElement.scrollWidth, tag: document.querySelector('.ti-start').tagName };
  });
  const wide = w / h > 0.8, inside = ([l, t, r, b]) => l >= 0 && t >= 0 && r <= w && b <= h;
  check(tag + 'its own picture, and no other one is loaded', s.art === (wide ? 'key-wide.webp' : 'key-tall.webp') && page.asked.join() === (wide ? 'key-wide' : 'key-tall'), [s.art, page.asked]);
  check(tag + 'the lighthouse and the flare are in sight, and the picture covers the window', s.lamp && s.flare && s.covers, s);
  check(tag + 'name, button, status and version inside the window and apart', [s.start, s.logo, s.name, s.foot, s.ver].every(inside) && s.logo[3] <= s.start[1] && s.start[3] <= s.foot[1] + 1 && s.said && s.wide <= w, s);
  check(tag + 'the button is one, and large enough', s.tag === 'BUTTON' && s.start[3] - s.start[1] >= 48 && s.start[2] - s.start[0] >= 200, s.start);
  const b = await page.evaluate(async () => {   // the middle one of 24 frames: another program on the same computer may stop any single one
    const { Title } = await import('/js/ui/titleui.js'), cost = [];
    for (let n = Title.stats.n; cost.length < 24;) { await new Promise((r) => requestAnimationFrame(r)); const now = Title.stats; if (now.n > n) { cost.push(now.last); n = now.n; } }
    return { ...Title.stats, typical: cost.sort((x, y) => x - y)[12] };
  });
  check(tag + 'it lives, on a small canvas, for less than 3 ms a frame', b.typical < 3 && Math.max(b.w, b.h) <= 900, b);
  await page.shot('title');
  await page.evaluate(() => window.__fog.App.show('hub')); const c = await stats(page); await page.waitForTimeout(400);
  check(tag + 'no work when another screen is up', (await stats(page)).n === c.n);
  check(tag + 'no errors', !page.errors.length, page.errors);
  await page.close();
}

async function start() {
  const page = await open([844, 390]);
  await page.evaluate(() => addEventListener('click', () => setTimeout(() => { window.__gone ??= [window.__fog.G.screen, document.querySelector('.ti').classList.contains('go')]; }, 0), { once: true, capture: true }));   // (read in the page: the way back to this process may take longer than the flash)
  await page.locator('.ti-start').tap();
  const gone = await page.evaluate(() => window.__gone);
  await page.locator('#scr-title').tap({ position: { x: 300, y: 200 } }).catch(() => {});
  check('a tap: the flare flashes first, then the hub comes; a second tap does nothing of its own', gone.join() === 'title,true' && await page.waitForFunction(() => window.__fog.G.screen === 'hub', null, { timeout: 3000 }).then(() => true, () => false), gone);
  check('in tests and tools (?dev) no opening comes in between', !(await page.evaluate(() => !!document.querySelector('.cinema'))) && !page.asked.some((f) => f.startsWith('scene')), page.asked);
  await page.waitForTimeout(700);
  await page.evaluate(() => window.__fog.App.show('title')); await page.waitForTimeout(700);
  check('back on the title it is as it was', await page.evaluate(() => !document.querySelector('.ti').classList.contains('go') && getComputedStyle(document.querySelector('.ti-ui')).opacity === '1'));
  // turned in the hand: the other picture, and everything stands on it
  await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(900);
  const turned = await page.evaluate(async () => { const { Title } = await import('/js/ui/titleui.js'), m = Title.marks; return [document.querySelector('.ti-art').currentSrc.split('/').pop(), m.box.join(), m.flare[0] > 0 && m.flare[0] < 390 && m.scene[3] >= 843]; });
  check('turned upright it takes the other picture', turned.join() === 'key-tall.webp,390,844,true', turned);
  check('start: no errors', !page.errors.length, page.errors);
  await page.close();
}

async function calm() {
  const page = await open([844, 390], { reducedMotion: 'reduce', wait: 900, query: '&opening' });
  const a = await stats(page); await page.waitForTimeout(400); const b = await stats(page);
  check('reduced motion: one picture that stands still, with fog and lamp in it', a.n === b.n && await page.evaluate(() => { const c = document.querySelector('.ti-fx'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) n += d[i] > 8; return n > d.length / 80 && getComputedStyle(document.querySelector('.ti-scene')).opacity === '1'; }), [a.n, b.n]);
  await page.locator('.ti-start').tap();
  await page.waitForSelector('.cinema .ci-t');
  check('reduced motion: the words of the opening are there at once, and no picture moves', await page.evaluate(() => document.querySelector('.cinema .ci-l:last-child').getAnimations().every((x) => x.playState !== 'running') && [...document.querySelectorAll('.ci-f, .ci-f *')].every((e) => !e.getAnimations().length) && !!document.querySelector('.ci-f img')));
  await page.close();
}

async function opening() {
  const page = await open([844, 390], { query: '&opening' }), on = () => page.evaluate(() => !!document.querySelector('.cinema:not(.out)')), step = () => page.evaluate(() => document.querySelectorAll('.ci-steps i.on').length);
  const saved = () => page.evaluate(() => window.__fog.G.profile.settings.opening);
  check('the opening waits: its first picture is on its way, no other', page.asked.join() === 'key-wide,scene-fog' && !(await saved()), page.asked);
  await page.evaluate(async () => { for (const s of (await import('/js/ui/cinema.js')).OPENING) s.ms = 90000; });   // on a busy computer a picture would go on by itself between two of these steps
  await page.locator('.ti-start').tap(); await page.waitForSelector('.cinema .ci-t', { timeout: 4000 });
  const first = await page.evaluate(() => ({ img: document.querySelector('.ci-f img').naturalWidth, words: document.querySelectorAll('.ci-l').length, screen: window.__fog.G.screen, skip: document.querySelector('[data-skip]').getBoundingClientRect().height, title: document.querySelector('.ti').classList.contains('hold'), inert: document.getElementById('scr-title').inert }));
  check('the first time it comes after the button: a picture that is there, its words, and 「とばす」', first.img > 0 && first.words === 2 && first.screen === 'title' && first.skip >= 44 && first.title && first.inert && await saved(), first);
  const n0 = (await stats(page)).n; await page.waitForTimeout(300);
  check('the title under it rests', (await stats(page)).n === n0);
  check('only the next picture is loaded ahead', !page.asked.includes('scene-pack'), page.asked);
  await page.waitForTimeout(300); await page.shot('opening');
  // a finger anywhere; the second half of a double tap does nothing; the button; Enter; Space
  await page.evaluate(() => { const at = document.elementFromPoint(300, 200); at.click(); at.click(); }); await page.waitForTimeout(600);   // (both in the page: between two touches from here a busy computer may take longer than a double tap)
  const tapped = await step();
  await page.locator('.ci-next').tap(); await page.waitForTimeout(600); const pressed = await step();
  await page.keyboard.press('Enter'); await page.waitForTimeout(600); const entered = await step();
  check('a tap, 次へ and Enter each go one on', [tapped, pressed, entered].join() === '2,3,4', [tapped, pressed, entered]);
  await page.evaluate(() => { const m = document.getElementById('modal'); m.innerHTML = '<div><button>?</button></div>'; m.classList.add('on'); }); await page.keyboard.press('ArrowDown'); await page.waitForTimeout(100); await page.touchscreen.tap(420, 380); await page.waitForTimeout(500);
  const held = await step(); await page.evaluate(() => { const m = document.getElementById('modal'); m.classList.remove('on'); m.innerHTML = ''; });
  check('under a question it waits', held === 4, held);
  await page.keyboard.press('Space'); await page.waitForTimeout(600);
  check('the last one carries the name', await step() === 5 && await page.evaluate(() => !!document.querySelector('.ci-logo .ti-name')));
  await page.touchscreen.tap(300, 200); await page.waitForFunction(() => window.__fog.G.screen === 'hub' && !document.querySelector('.cinema'), null, { timeout: 4000 });
  check('then the hub, and nothing of it stays behind', await page.evaluate(() => [...document.querySelectorAll('.screen')].every((s) => !s.inert)));
  // seen: not again by itself, but from 設定, and Esc leaves it
  await page.evaluate(() => window.__fog.App.show('title')); await page.waitForTimeout(600);
  await page.locator('.ti-start').tap(); await page.waitForFunction(() => window.__fog.G.screen === 'hub');
  check('once is enough', !(await on()));
  await page.waitForTimeout(700); await page.locator('.hub-tab[data-tab="settings"]').tap();
  const again = page.locator('[data-st="opening"]'); await again.scrollIntoViewIfNeeded(); await again.tap(); await page.waitForSelector('.cinema .ci-t');
  const replay = await on(); await page.keyboard.press('Escape'); await page.waitForTimeout(200); const left = await on();
  check('again from 設定; Esc leaves it, and 設定 is still there', replay && !left && await page.evaluate(() => window.__fog.Screens.tab === 'settings'), [replay, left]);
  await page.waitForTimeout(600); await again.tap(); await page.waitForSelector('.cinema .ci-t'); await page.locator('[data-skip]').tap(); await page.waitForTimeout(200);
  check('「とばす」 ends it at once', !(await on()));
  check('opening: no errors', !page.errors.length, page.errors);
  await page.close();
}

/** A slow line: the picture of the title while the modules come, and the opening with its words when its picture does not come yet. */
async function slow() {
  for (const size of [[390, 844], [844, 390]]) {
    const page = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: size[0], height: size[1] }, screen: { width: size[0], height: size[1] }, deviceScaleFactor: 1 }), tag = size.join('x') + ' ';
    let go, sea; const later = new Promise((r) => { go = r; }), pic = new Promise((r) => { sea = r; });
    await page.route('**/js/main.js*', async (r) => { await later; await r.continue(); });
    await page.route('**/scene-fog.webp', async (r) => { await pic; await r.continue(); });
    page.goto(base + '&opening').catch(() => {});
    const seen = await page.waitForFunction(() => { const a = document.querySelector('#boot > .boot-art'); return a && a.naturalWidth && getComputedStyle(a).opacity > 0.4 && { file: a.src.split('/').pop(), box: [a.offsetWidth >= innerWidth, a.offsetHeight >= innerHeight], logo: document.querySelector('.boot-logo').getBoundingClientRect().top > 0, title: !!window.__fogBooted }; }, null, { timeout: 15000 }).then((h) => h.jsonValue(), () => null);
    check(tag + 'while the game loads, the picture of the title is there already, under its name', seen && seen.file === (size[0] < size[1] ? 'key-tall.webp' : 'key-wide.webp') && seen.box.every(Boolean) && seen.logo && !seen.title, seen);
    go(); await page.waitForFunction(() => window.__fogBooted && window.__fog?.G.screen === 'title' && document.querySelector('.ti.on'));
    check(tag + 'then the title takes its place', await page.waitForFunction(() => !document.querySelector('.boot-art') && !document.getElementById('boot') && getComputedStyle(document.querySelector('.ti-scene')).opacity === '1', null, { timeout: 5000 }).then(() => true, () => false));
    await page.evaluate(async () => { (await import('/js/ui/cinema.js')).OPENING[0].ms = 90000; });
    await page.evaluate(() => document.querySelector('.ti-start').click()); await page.waitForSelector('.cinema .ci-t');
    const bare = await page.evaluate(() => [document.querySelectorAll('.ci-l').length, document.querySelectorAll('.ci-f').length]);
    sea(); const came = await page.waitForFunction(() => document.querySelector('.ci-f.on img')?.naturalWidth > 0 && document.querySelectorAll('.ci-f').length === 1 && !!document.querySelector('.ci-lamp.out'), null, { timeout: 5000 }).then(() => true, () => false);
    check(tag + 'the words of the opening do not wait for their picture; it follows, with the lamp that goes out', bare.join() === '2,0' && came, [bare, came]);
    await page.close();
  }
}

/** Seen once, the ending is in 設定: all of it, with its own tune, and back to where he was. */
async function again() {
  const page = await open([844, 390]);
  await page.evaluate(async () => { const { STORY_TASKS } = await import('/js/data/campaign.js'), p = window.__fog.G.profile; for (const t of STORY_TASKS) p.tasks[t.id] = { state: 'claimed', progress: 9 }; window.__fog.App.show('hub', 'settings'); });
  await page.waitForTimeout(300); const row = page.locator('[data-st="ending"]'), tune = () => page.evaluate(() => window.__fog.Audio.info().tune);
  await row.scrollIntoViewIfNeeded(); await row.tap(); await page.waitForSelector('.cinema .ci-t');
  const r = await page.evaluate(() => ({ steps: document.querySelectorAll('.ci-steps i').length, dawn: !!document.querySelector('.cinema.dawn'), name: document.querySelector('.cinema').getAttribute('aria-label') })), during = await tune();
  await page.waitForTimeout(500); await page.keyboard.press('Enter');
  const lit = await page.waitForSelector('.ci-lamp:not(.out)', { state: 'attached', timeout: 4000 }).then(() => true, () => false);
  await page.waitForTimeout(500); await page.locator('[data-skip]').tap(); await page.waitForFunction(() => !document.querySelector('.cinema'));
  const now = await page.evaluate(() => [window.__fog.Screens.tab, document.activeElement?.dataset?.st, document.querySelector('#modal.on') ? 1 : 0].join());
  check('the ending again from 設定: every picture, the lamp is lit, its own tune, and back in 設定', r.steps === 7 && r.dawn && r.name === '結末' && lit && during === 'capehorn' && await tune() !== 'capehorn' && now === 'settings,ending,0', [r, lit, during, await tune(), now]);
  check('the ending again: no errors', !page.errors.length, page.errors);
  await page.close();
}

async function ending() {
  const page = await open([390, 844]);
  const r = await page.evaluate(async () => {
    const { cinema } = await import('/js/ui/cinema.js'), q = (ms) => new Promise((f) => setTimeout(f, ms)), img = 'assets/title/scene-dawn.webp', out = { ends: 0 };
    window.__fog.App.show('hub');
    const c = cinema({ shots: [{ img, text: ['灯台に、灯がもどった。'], ms: 900 }, { img, ms: 1500, text: ['一', ['灯台守', '三つと二つの男'], '二', '三', '四', '五', '六', '七'] }, { img: 'assets/title/missing.webp', text: ['霧が晴れた。'], logo: true, ms: 60000 }], onEnd: () => { out.ends++; } });
    for (let i = 0; i < 40 && !document.querySelector('.ci-t'); i++) await q(50);
    out.dawn = !!document.querySelector('.cinema.dawn'); out.place = document.querySelector('.ci-t').textContent;
    for (let i = 0; i < 60 && !document.querySelector('.ci-t.roll'); i++) await q(50);
    out.roll = !!document.querySelector('.ci-t.roll'); out.pair = document.querySelector('.ci-c small')?.textContent;
    for (let i = 0; i < 90 && !document.querySelector('.ci-logo'); i++) await q(50);
    out.last = document.querySelectorAll('.ci-steps i.on').length; out.words = document.querySelector('.ci-l')?.textContent;
    c.close(); c.close(); await q(900); out.gone = !document.querySelector('.cinema');
    return out;
  });
  check('the ending: morning by itself, it goes on by itself, many lines run like credits, a role has its name', r.dawn && r.roll && r.pair === '灯台守' && r.last === 3, r);
  check('a picture that does not come leaves the words; onEnd is called once', r.words.includes('霧が晴れた') && r.ends === 1 && r.gone, r);
  await page.close();
}

try {
  await once(server.stdout, 'data');
  browser = await chromium.launch();
  for (const size of [[320, 568], [390, 844], [844, 390], [568, 320], [768, 1024], [1024, 768], [1920, 1080]]) await title(size);
  await start(); await calm(); await opening(); await slow(); await ending(); await again();
} catch (e) { failed++; console.error(e); } finally { await browser?.close(); server.kill(); }
console.log(failed ? failed + ' failed' : 'all passed');
process.exitCode = failed ? 1 : 0;
