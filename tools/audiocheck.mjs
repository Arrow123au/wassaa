// Automated check of the procedural sound engine (js/core/audio.js).
// Usage: node tools/audiocheck.mjs [--base=http://localhost:PORT] [--shot=.shots/audio.png] [--json=out.json] [--quiet]
// - Node part: imports audio.js without Web Audio and verifies every API call is a silent no-op.
// - Browser part (pre-installed Playwright Chromium; never `playwright install`): opens
//   tools/audiotest.html?auto=1, which renders every sound / variant through OfflineAudioContext
//   (same synthesis code as the game), runs scene checks (distance, occlusion, pan, muffle, voice
//   limiter, heartbeat, ambient) and exercises the live engine (bake, play all, bad input).
// Fails (exit 1) if any sound is silent, clips (peak > 1), is > 4 s (except siren/ambient), is
// truncated, if any scene check fails, or on page errors. Starts its own static server on a free
// port unless --base is given.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const opt = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => {
  const i = a.indexOf('=');
  return i < 0 ? [a.slice(2), true] : [a.slice(2, i), a.slice(i + 1)];
}));
let failed = 0;
const log = (...a) => console.log(...a);

// ---- 1) node: no Web Audio → silent no-ops -------------------------------------------------
{
  const m = await import(pathToFileURL(path.join(root, 'js/core/audio.js')).href);
  const A = m.Audio;
  let threw = 0, truthy = 0;
  const calls = [() => A.init(), () => A.unlock(), () => A.setVolumes({ master: 0.5 }), () => A.setVolumes(null),
    () => A.setListener(1, 2), () => A.play('shot', { wclass: 'rifle', x: 1, y: 2 }), () => A.play('nope'), () => A.play(),
    () => A.startAmbient('port'), () => A.stopAmbient(), () => A.setTune('lowtide'), () => A.setTune('nope'), () => A.startMusic('hub'),
    () => A.startMusic('result'), () => A.startMusic('nope'), () => A.prepareMusic(), () => A.stopMusic(), () => A.setHeartbeat(0.5), () => A.setMuffle(1), () => A.stopAll(), () => A.info(),
    () => A.play('constructor'), () => A.play('__proto__', { x: 0, y: 0 }), () => A.ready];
  for (const f of calls) { try { const r = f(); if (r === true) truthy++; } catch (e) { threw++; } }
  // Tool helpers must reject Object.prototype keys too.
  const ghosts = ['constructor', '__proto__', 'toString'].filter((g) => m.soundInfo(g) !== null || m.soundVariants(g).length !== 0).length;
  const added = ['signal', 'signal_lock', 'supply'];
  const original = m.SOUND_NAMES.filter((n) => !added.includes(n));
  const ok = threw === 0 && truthy === 0 && ghosts === 0 && new Set(original).size === 37 &&
    m.SOUND_NAMES.length === 40 && added.every((n) => m.SOUND_NAMES.includes(n) && m.soundInfo(n));
  log((ok ? 'PASS' : 'FAIL') + ' node: API is a silent no-op without Web Audio (threw ' + threw + ', names ' + m.SOUND_NAMES.length + ')');
  if (!ok) failed++;
}

// ---- 2) browser ------------------------------------------------------------------------------
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { log('FAIL playwright not available: ' + e.message); process.exit(1); }

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg' };
let server = null, base = opt.base;
if (!base) {
  server = http.createServer((req, res) => {
    try {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (p.endsWith('/')) p += 'index.html';
      const fp = path.join(root, p);
      if (!fp.startsWith(root)) { res.writeHead(403); return res.end(); }
      fs.readFile(fp, (err, buf) => {
        if (err) { res.writeHead(404); return res.end('not found'); }
        res.writeHead(200, { 'content-type': TYPES[path.extname(fp)] || 'application/octet-stream', 'cache-control': 'no-store' });
        res.end(buf);
      });
    } catch (e) { res.writeHead(500); res.end(String(e)); }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  base = 'http://127.0.0.1:' + server.address().port;
}

const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + (e.stack || e.message)));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console.error: ' + m.text()); });
const withCanvas = !!opt.shot;
await page.goto(base + '/tools/audiotest.html?auto=1' + (withCanvas ? '' : '&canvas=0'), { waitUntil: 'load' });
try {
  await page.waitForFunction(() => window.__audioDone === true, null, { timeout: 240000, polling: 250 });
} catch (e) {
  log('FAIL analysis did not finish: ' + e.message);
  for (const er of errors) log('  ' + er);
  await browser.close();
  if (server) server.close();
  process.exit(1);
}
const rep = await page.evaluate(() => window.__audioReport);
if (opt.shot) {
  fs.mkdirSync(path.dirname(path.resolve(opt.shot)), { recursive: true });
  await page.screenshot({ path: opt.shot, fullPage: true });
  log('screenshot ' + opt.shot);
}
await browser.close();
if (server) server.close();

// ---- report ---------------------------------------------------------------------------------
const pad = (s, n, right) => { s = String(s); return right ? s.padStart(n) : s.padEnd(n); };
const n2 = (v, d) => (typeof v === 'number' ? v.toFixed(d) : String(v));
if (!opt.quiet) {
  log('\n' + pad('sound', 13) + pad('variant', 16) + pad('dur s', 7, 1) + pad('peak', 7, 1) + pad('RMS dB', 8, 1) + pad('atk ms', 8, 1) +
    pad('-20dB ms', 9, 1) + pad('cent Hz', 8, 1) + pad('low%', 6, 1) + pad('end dB', 8, 1) + '  result');
  for (const r of rep.rows) {
    log(pad(r.name, 13) + pad(r.variant, 16) + pad(n2(r.dur, 2), 7, 1) + pad(n2(r.peak, 3), 7, 1) + pad(n2(r.rmsDb, 1), 8, 1) +
      pad(n2(r.attackMs, 1), 8, 1) + pad(r.t20Ms, 9, 1) + pad(Math.round(r.centroid), 8, 1) + pad(Math.round(r.low * 100), 6, 1) +
      pad(r.endLvl > -900 ? r.endLvl.toFixed(0) : '-', 8, 1) + '  ' + (r.issues.length ? 'FAIL ' + r.issues.join(',') : r.warns.length ? 'warn ' + r.warns.join(',') : 'ok'));
  }
}
if (!opt.quiet) {
  log('\n' + pad('cue', 30) + pad('bank', 14) + pad('var', 5, 1) + pad('sec', 7, 1) + pad('peak', 7, 1) + pad('level', 7, 1) + '  result');
  for (const r of rep.cues) log(pad(r.name, 30) + pad(r.bank, 14) + pad(r.variants, 5, 1) + pad(n2(r.dur, 1), 7, 1) + pad(n2(r.peak, 2), 7, 1) + pad(n2(r.lvl, 1), 7, 1) + '  ' + (r.issues.length ? 'FAIL ' + r.issues.join(', ') : 'ok'));
}
const bad = rep.rows.filter((r) => r.issues.length);
log('\nsounds: ' + rep.rows.length + ' renders, ' + bad.length + ' failing' + (bad.length ? ': ' + bad.map((r) => r.name + '[' + r.variant + '] ' + r.issues.join(',')).join('; ') : ''));
if (bad.length) failed++;
for (const c of rep.chain.checks) {
  log((c.ok ? 'PASS ' : 'FAIL ') + c.label + '  ' + c.detail);
  if (!c.ok) failed++;
}
const L = rep.live;
if (!L.ran) { log('FAIL live engine did not run (state ' + L.state + ')'); failed++; }
else {
  log((L.ok ? 'PASS ' : 'FAIL ') + 'live engine: bake ' + L.bake.count + ' buffers / ' + (L.bake.bytes / 1048576).toFixed(1) + ' MB in ' + L.bake.ms +
    ' ms (failed ' + L.bake.failed + '), bad-input throws ' + L.threw + ' / unknown names played ' + L.ghostPlayed + ' / internal warnings ' + L.warned + ', banks: ' + JSON.stringify(L.banks) + ', after: ' + JSON.stringify(L.after) + (L.error ? ' ERROR ' + L.error : ''));
  if (!L.ok) failed++;
}
if (errors.length) { failed++; log('FAIL page errors:\n  ' + errors.join('\n  ')); }
if (opt.json) fs.writeFileSync(opt.json, JSON.stringify(rep, null, 1));
log('\n' + (failed ? 'AUDIOCHECK FAILED (' + failed + ')' : 'AUDIOCHECK PASSED') + ' — analysis ' + rep.ms + ' ms');
process.exit(failed ? 1 : 0);
