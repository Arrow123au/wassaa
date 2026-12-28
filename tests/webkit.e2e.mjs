// The game in WebKit, the engine family of Safari: title, sound, every tab, a drag in the stash, the touch controls and a
// raid on each map, the 引き継ぎコード. Driven through WebDriver, so no package is needed, only WebKitGTK with its driver and a virtual screen:
//   apt-get install -y --no-install-recommends webkit2gtk-driver xvfb        (Ubuntu 24.04 brings version 2.52)
//   node tests/webkit.e2e.mjs [--port=8990] [--size=844x390,450x844,1180x820] [--shots=<dir>]
// Where these are missing it says so and ends without an error. A desktop WebKit is not an iPhone: it has no touch screen
// and no safe areas, so the fingers here are pointer events made by the page.
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';

const arg = (k, d) => process.argv.find((v) => v.startsWith('--' + k + '='))?.split('=')[1] || d;
const root = fileURLToPath(new URL('../', import.meta.url)), port = Number(arg('port', 8990)), shots = arg('shots', '');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
for (const cmd of ['WebKitWebDriver', 'Xvfb']) {
  if (spawnSync('which', [cmd]).status) { console.log('SKIPPED: ' + cmd + ' is not installed'); process.exit(0); }
}
if (shots) mkdirSync(shots, { recursive: true });

/** One browser window of the given size: { js, call, click, drag, until, shot, close }. */
async function open(width, height, driverPort) {
  const screen = spawn('Xvfb', ['-displayfd', '3', '-screen', '0', '1600x1200x24', '-nolisten', 'tcp'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe'] });
  const display = String((await once(screen.stdio[3], 'data'))[0]).trim();
  const env = { ...process.env, DISPLAY: ':' + display, GDK_BACKEND: 'x11', LIBGL_ALWAYS_SOFTWARE: '1', NO_AT_BRIDGE: '1' };
  for (const k of ['http_proxy', 'https_proxy', 'HTTP_PROXY', 'HTTPS_PROXY', 'ALL_PROXY', 'all_proxy']) delete env[k];
  const driver = spawn('WebKitWebDriver', ['--port=' + driverPort], { env, stdio: 'ignore' });
  const rq = async (method, url, body) => {
    const r = await (await fetch('http://127.0.0.1:' + driverPort + url, { method, body: body && JSON.stringify(body) })).json();
    if (r.value && r.value.error) throw new Error(r.value.error + ': ' + String(r.value.message).slice(0, 500));
    return r.value;
  };
  let s;
  for (let i = 0; !s; i++) {
    try { s = await rq('POST', '/session', { capabilities: { alwaysMatch: {} } }); } catch (e) { if (i > 20) throw e; await sleep(200); }
  }
  const S = '/session/' + s.sessionId;
  await rq('POST', S + '/timeouts', { script: 60000, pageLoad: 30000, implicit: 0 });
  const w = {
    version: s.capabilities.browserVersion,
    js: (src, ...args) => rq('POST', S + '/execute/sync', { script: src, args }),
    /** Runs the body of an async function in the page. */
    call: async (src) => {
      const r = await rq('POST', S + '/execute/async', { script: 'const done = arguments[0]; (async () => {' + src + '})().then((v) => done({ v }), (e) => done({ e: String(e) }));', args: [] });
      if (r.e) throw new Error(r.e);
      return r.v;
    },
    until: async (src) => {
      for (let i = 0; i < 120; i++) { if (await w.js('return !!(' + src + ')')) return; await sleep(100); }
      throw new Error('waited in vain for ' + src);
    },
    go: (url) => rq('POST', S + '/url', { url }),
    /** The first half second of a new screen takes no taps (TAP_GUARD in main.js). */
    click: async (sel) => { await w.until('!document.body.classList.contains("scr-fresh")'); const e = await rq('POST', S + '/element', { using: 'css selector', value: sel }); await rq('POST', S + '/element/' + Object.values(e)[0] + '/click', {}); },
    drag: (from, to) => {
      const at = ([x, y], duration) => ({ type: 'pointerMove', x: Math.round(x), y: Math.round(y), duration });
      const mid = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
      return rq('POST', S + '/actions', { actions: [{ type: 'pointer', id: 'm', parameters: { pointerType: 'mouse' }, actions: [at(from, 0), { type: 'pointerDown', button: 0 }, at(mid, 120), at(to, 180), { type: 'pointerUp', button: 0 }] }] });
    },
    shot: async (name) => { if (shots) writeFileSync(path.join(shots, width + 'x' + height + '-' + name + '.png'), Buffer.from(await rq('GET', S + '/screenshot'), 'base64')); },
    close: async () => { try { await rq('DELETE', S); } catch (e) { /* already gone */ } driver.kill(); screen.kill(); },
  };
  for (let i = 0; i < 5; i++) {                                // the page, not the window, gets the size
    const [iw, ih] = await w.js('return [innerWidth, innerHeight]');
    if (iw === width && ih === height) break;
    const r = await rq('GET', S + '/window/rect');
    await rq('POST', S + '/window/rect', { x: 0, y: 0, width: r.width + width - iw, height: r.height + height - ih });
    await sleep(300);
  }
  return w;
}

// Fingers: pointer events of type touch, sent to what lies under them when they come down.
const FINGERS = `if (!window.__finger) { const under = new Map(); window.__finger = (type, id, x, y) => {
  if (type === 'pointerdown') under.set(id, document.elementFromPoint(x, y));
  under.get(id).dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, composed: true, pointerId: id, pointerType: 'touch',
    clientX: x, clientY: y, button: type === 'pointermove' ? -1 : 0, buttons: type === 'pointerup' ? 0 : 1, width: 20, height: 20 })); }; }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms)), f = window.__fog, raid = f.G.raid, p = raid.player, S = f.Input.state;
  const y = innerHeight * (innerHeight > innerWidth ? .82 : .7), L = innerWidth * .22, R = innerWidth * .78;   // no button there
  const far = 58 * (Math.min(innerWidth, innerHeight) >= 700 ? 1.15 * (+document.documentElement.style.getPropertyValue('--z') || 1) : 1);   // the sticks of an iPad are drawn larger
`;

// Under white-space: nowrap Chromium still breaks a line at <wbr>, and Safari does not: a label that fits there can stick out of its button here.
const CUT = `return [...document.querySelectorAll('#scr-hub button, #scr-hub select, #scr-hub summary')].filter((e) => e.clientWidth && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 3))
  .map((e) => e.className + ' ' + e.textContent.trim().slice(0, 30));`;

async function play(width, height, driverPort) {
  const w = await open(width, height, driverPort), t0 = Date.now(), base = 'http://localhost:' + port + '/index.html?dev=1&seed=73&god';
  const booted = async (screen) => {
    await w.until('window.__fogBooted && window.__fog && window.__fog.G.screen === "' + screen + '"');
    await w.js(`window.__errs = window.__errs || []; const say = console.error; console.error = (...a) => { __errs.push(a.map(String).join(' ')); say(...a); };
      addEventListener('error', (e) => __errs.push(String(e.message))); addEventListener('unhandledrejection', (e) => __errs.push(String(e.reason)));`);
  };
  try {
    await w.go(base);
    await booted('title');
    await w.until('document.querySelector(".ti-art").naturalWidth > 0');
    await w.shot('title');
    const large = Math.min(width, height) >= 700;              // an iPad: this WebKit has a mouse, so the setting makes the parts larger than 1
    if (large) await w.js('window.__fog.G.profile.settings.uiScale = 1.3; window.__fog.App.applySettings();');
    const z = await w.js('return +document.documentElement.style.getPropertyValue("--z") || 1');
    assert.equal(z > 1, large, 'the parts are drawn larger in a large window only: ' + z);
    await w.click('.ti-start');
    await w.until('window.__fog.G.screen === "hub"');
    await w.until('(() => { const i = window.__fog.Audio.info(); return i.state === "running" && i.music; })()');
    for (const tab of ['deploy', 'hideout', 'trade', 'tasks', 'records', 'settings', 'stash']) {
      await w.click('.hub-tab[data-tab="' + tab + '"]');
      await sleep(350);
      await w.shot(tab);
      const out = await w.js(`return [...document.querySelectorAll('#scr-hub button, #scr-hub h2, #scr-hub p')].filter((e) => {
        const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || (r.left >= -1 && r.right <= innerWidth + 1)) return false;
        for (let q = e.parentElement; q; q = q.parentElement) if (/auto|scroll|hidden/.test(getComputedStyle(q).overflowX)) return false;
        return true; }).map((e) => e.className + ' ' + e.textContent.trim().slice(0, 30));`);
      assert.deepEqual(out, [], tab + ': inside the window');
      assert.deepEqual(await w.js(CUT), [], tab + ': every label fits into its button');
      if (tab !== 'trade') continue;
      await w.click('.tr-mode [data-v="coast"]');
      await w.until('document.querySelector(".cm-row")');
      await sleep(350);
      await w.shot('coast');
      assert.deepEqual(await w.js(CUT), [], '沿岸市: every label fits into its button');
    }
    const place = () => w.js('return JSON.stringify(window.__fog.G.profile.stash.items.map((e) => [e.it.u, e.x, e.y]).sort())');
    const from = await w.js('const r = document.querySelector(".ist-scroll .ii").getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2];');
    const before = await place();
    await w.drag(from, [from[0] + 60 * z, from[1] + 90 * z]);
    await sleep(300);
    assert.notEqual(await place(), before, 'an item can be dragged in the stash');
    for (const map of ['port', 'refinery', 'shipyard', 'cape']) {
      await w.js('const f = window.__fog; f.G.profile.level = 8; f.G.profile.xp = 21580; f.G.profile.flags.map = arguments[0]; f.App.startRaid({ skipChecks: true });', map);
      await w.until('window.__fog.G.screen === "raid" && window.__fog.G.raid && window.__fog.G.raid.t > 0.2');
      await w.js('for (const e of document.querySelectorAll(".hud-intro")) e.click();');
      await sleep(400);
      const held = await w.call(FINGERS + `
        const x0 = p.x, y0 = p.y, best = { move: 0, dist: 0 };
        for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {   // at least one side of a start is free
          __finger('pointerdown', 11, L, y); __finger('pointermove', 11, L + dx * far, y + dy * far);
          for (let i = 0; i < 14 && best.dist <= 12; i++) { await wait(100); best.move = Math.max(best.move, S.moveMag); best.dist = Math.max(best.dist, Math.hypot(p.x - x0, p.y - y0)); }
          if (best.dist > 12) break;
          __finger('pointerup', 11, L, y); await wait(60);
        }
        __finger('pointerdown', 12, R, y); __finger('pointermove', 12, R - 60, y - 60); await wait(600);
        return { ...best, map: raid.map.id, touch: S.touch, aim: S.aimActive, shots: raid.stats.shots, buttons: document.querySelectorAll('.tc-btn:not(.is-hide)').length };`);
      assert.equal(held.map, map);
      assert.ok(held.touch && held.move > .9 && held.dist > 12 && held.aim && held.shots > 0 && held.buttons >= 7, map + ': the sticks move, aim and fire ' + JSON.stringify(held));
      await w.shot('raid-' + map);
      const freed = await w.call(FINGERS + ` const later = async (s) => { const t = raid.t; for (let i = 0; i < 160 && raid.t < t + s; i++) await wait(50); };   // by the clock of the raid: on a busy machine this browser draws two or three frames a second, and the aim stays for 0.2 s
        __finger('pointerup', 12, R, y); __finger('pointerup', 11, L, y); await later(0.3); const n = raid.stats.shots; await later(0.4); return [S.moveMag, S.aimActive, S.fire, raid.stats.shots - n];`);
      assert.deepEqual(freed, [0, false, false, 0], map + ': all stops when the fingers are gone');
      await w.js('const r = window.__fog.G.raid; r.end("extracted", r.extracts.find((e) => e.open));');
      await w.until('window.__fog.G.screen === "result"');
      await sleep(700);
      await w.shot('result-' + map);
      await w.click('.rs-home');
      await w.until('window.__fog.G.screen === "hub"');
    }
    const errs = await w.js('return window.__errs');
    const saved = await w.js('window.__fog.App.save(); return window.__fog.G.profile.stats.raids;');
    await sleep(700);
    await w.go(base + '&scene=hub');
    await booted('hub');
    assert.equal(await w.js('return window.__fog.G.profile.stats.raids'), saved, 'the save survives a reload');
    // 引き継ぎコード: this engine packs it, copies it, reads it again as a chat has cut it into lines, and goes on from it
    const sheet = async (act, part) => {
      await w.js('document.querySelector(\'.hub-pane [data-st="' + act + '"]\').scrollIntoView({ block: "center" });');
      await w.click('.hub-pane [data-st="' + act + '"]');
      await w.until('document.querySelector("#modal.on ' + part + '")');
      await sleep(450);                                       // a sheet takes no press that was meant for what lay there before
    };
    await w.click('.hub-tab[data-tab="settings"]');
    await sheet('copy', '.cy-f[readonly]');
    const code = await w.js('return document.querySelector("#modal .cy-f").value;');
    await w.click('#modal [data-act="copy"]');
    await w.until('document.querySelector("#modal .cy-say").textContent');
    assert.match(await w.js('return document.querySelector("#modal .cy-say").textContent;'), /^写した/, 'the code is in the clipboard');
    await w.shot('code');
    await w.click('#modal [data-close]');
    await w.until('!document.querySelector("#modal.on")');
    const held = await w.js('const p = window.__fog.G.profile, s = [p.xp, p.stats.raids, p.stash.items.length]; p.xp += 5; p.stats.raids += 1; window.__fog.App.save(); return s;');
    await sheet('paste', '.cy-f');
    await w.js('const f = document.querySelector("#modal .cy-f"); f.value = arguments[0]; f.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertFromPaste" }));', '「' + code.replace(/.{60}/g, '$&\u200b ') + '」');
    await w.until('document.querySelector("#modal.on .cy-two")');
    await sleep(450);
    await w.shot('code-sure');
    await w.click('#modal [data-act="go"]');
    await w.until('window.__fog.G.profile.stats.raids === ' + held[1]);
    assert.deepEqual(await w.js('const p = window.__fog.G.profile; return [p.xp, p.stats.raids, p.stash.items.length];'), held, 'the progress of the code is there again');
    assert.deepEqual([...errs, ...await w.js('return window.__errs')], []);
    console.log('PASS WebKit ' + w.version, width + '×' + height, 'title → sound → seven tabs → drag → four raids by touch → reload → 引き継ぎコード (' + Math.round((Date.now() - t0) / 1000) + ' s)');
  } finally { await w.close(); }
}

const server = spawn(process.execPath, ['tools/serve.mjs', String(port)], { cwd: root, stdio: ['ignore', 'pipe', 'inherit'] });
try {
  await Promise.race([once(server.stdout, 'data'), once(server, 'exit').then(() => { throw new Error('server stopped'); })]);
  const sizes = arg('size', '844x390,450x844,1180x820').split(',').map((s) => s.split('x').map(Number));
  for (let i = 0; i < sizes.length; i += 2) {                  // two at a time; both windows close before an error ends the run
    const ends = await Promise.allSettled(sizes.slice(i, i + 2).map(([a, b], k) => play(a, b, port + 1 + i + k)));
    for (const e of ends) if (e.status === 'rejected') throw e.reason;
  }
} finally { server.kill(); }
