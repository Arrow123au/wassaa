// FOGLINE — pictures of catalogue items as they look in the stash: small (38 px a cell, a phone) and larger (64 px).
//   node tools/catsheet.mjs <module> <out.png> [--from=0] [--n=60] [--only=<form or its prefix|id prefix|type>] [--width=1500] [--port=9401]
// The module `items` shows the hand-written items of js/data/items.js. Give every run that may overlap its own port.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [mod, out, ...rest] = process.argv.slice(2);
const opt = Object.fromEntries(rest.map((a) => a.replace(/^--/, '').split('=')));
const port = +opt.port || 9401;
const { chromium } = createRequire('/usr/')('playwright');
const srv = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' });
try {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +opt.width || 1500, height: 900 }, deviceScaleFactor: 1 });
  p.on('pageerror', (e) => console.log('page error:', e.message));
  p.on('console', (m) => m.type() === 'error' && console.log('console:', m.text()));
  const url = `http://127.0.0.1:${port}/tools/catsheet.html?m=${mod}&from=${opt.from || 0}&n=${opt.n || 60}${opt.only ? '&only=' + opt.only : ''}`;
  for (let i = 0; ; i++) { try { await p.goto(url); break; } catch (e) { if (i > 20) throw e; await new Promise((r) => setTimeout(r, 200)); } }
  await p.waitForFunction(() => document.title.startsWith('ready'), null, { timeout: 30000 });
  console.log(await p.title());
  await p.screenshot({ path: out, fullPage: true });
  await b.close();
} finally { srv.kill(); }
