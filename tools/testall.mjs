#!/usr/bin/env node
// Runs every check of AGENTS.md, several side by side, and says at the end what has failed.
//
//   node tools/testall.mjs                    all of them, three side by side (one to two hours on four cores)
//   node tools/testall.mjs --only=coop,unit   those whose name contains one of these
//   node tools/testall.mjs --list             the names, nothing is run
//   --lanes=N  how many side by side (3)      --out=DIR  where the outputs go (.tests/)
//
// The tests of the screens watch the clock, and on a busy machine one of them fails now and then by chance. So whatever has failed is run once more at the
// end, alone: only what fails both times counts. Exit code 1 if there is any. One line for each check in DIR/summary.txt, all that it has said in DIR/<name>.log.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), arg = (k, d) => process.argv.find((a) => a.startsWith('--' + k + '='))?.slice(k.length + 3) ?? d;
const lanes = Math.max(1, Number(arg('lanes', 3)) || 3), only = arg('only', '').split(',').filter(Boolean), out = path.resolve(root, arg('out', '.tests')), LIMIT = 30 * 60;      // s for one check

const each = (file, key, values, more = []) => values.map((v) => [file.replace(/\.e2e$/, '') + '-' + v, 'tests/' + file + '.mjs', '--' + key + '=' + v, ...more]);
const e2e = (...names) => names.map((n) => [n, 'tests/' + n + '.e2e.mjs']);
const units = fs.readdirSync(path.join(root, 'tests')).filter((f) => f.endsWith('.test.mjs') && !['ai.test.mjs', 'sim.test.mjs'].includes(f)).sort().map((f) => 'tests/' + f);
const third = Math.ceil(units.length / 3), unit = [0, 1, 2].map((i) => ['unit-' + (i + 1), '--test', '--test-concurrency=2', ...units.slice(i * third, (i + 1) * third)]);
/** [name, what node is given]. The quick ones first: they show in a minute that a file is missing. A check that opens pages gets six ports of its own (PORTS). */
const CHECKS = [
  ['preload', 'tools/preload.mjs', '--check'], ['fontcheck', 'tools/fontcheck.mjs'], ['catlint', 'tools/catlint.mjs'], ['mkbarter', 'tools/mkbarter.mjs', '--check'], ['balance', 'tools/balance.mjs'],
  ['stockcheck', 'tools/stockcheck.mjs'], ['mapcheck', 'tools/mapcheck.mjs'], ...unit, ['sim', 'tests/sim.test.mjs'], ['ai', 'tests/ai.test.mjs'], ['audio', 'tools/audiocheck.mjs', '--quiet'], ['smoke', 'tools/smoke.mjs'],
  ...e2e('sync', 'tabs', 'input', 'keys', 'inv', 'tidy', 'remains', 'fallen', 'reserve', 'hideout', 'hud', 'release', 'salvage', 'repack', 'marks', 'intel', 'dive', 'tide', 'shore', 'vault', 'relay', 'signal', 'presentation', 'friend', 'invite', 'atoll', 'coast', 'soundings'),
  ...each('coop.e2e', 'part', ['touch', 'line', 'keys', 'pad', 'looks', 'guest', 'real', 'bar', 'gate']), ...each('coraidend.e2e', 'part', ['ends', 'room', 'cross', 'four']),
  ...e2e('line', 'walk', 'mates', 'down', 'calls', 'together', 'devices'), ...each('screens.e2e', 'group', ['ipad', 'split', 'pc', 'wide']),
  ['hudlayout', 'tests/hudlayout.mjs'], ['hudlayout-mates', 'tests/hudlayout.mjs', '--mates=1'], ...each('pad.e2e', 'size', ['844x390', '390x844', '1371x771']),
  ...each('hub.e2e', 'size', ['844x390', '667x375', '640x360', '568x320', '390x844', '360x640', '320x568', '841x701', '1124x781', '713x1026', '1280x800', '1371x771', '1600x812']), ...e2e('carry', 'webkit'),
];
const PORTS = 9500, todo = CHECKS.filter(([n]) => !only.length || only.some((o) => n.includes(o)));
if (process.argv.includes('--list')) { console.log(todo.map(([n, ...a]) => n.padEnd(18) + 'node ' + (a.length > 6 ? a.slice(0, 2).join(' ') + ' … (' + (a.length - 2) + ' files)' : a.join(' '))).join('\n')); process.exit(0); }
if (!todo.length) { console.error('nothing is called ' + only.join(' or ')); process.exit(2); }

fs.mkdirSync(out, { recursive: true });
const note = (line) => { console.log(line); fs.appendFileSync(path.join(out, 'summary.txt'), line + '\n'); };
/** One check. Gives whether it has passed. */
const run = ([name, ...args], again = false) => new Promise((done) => {
  const file = path.join(out, name + (again ? '.again' : '') + '.log'), log = fs.openSync(file, 'w'), t0 = Date.now(), port = PORTS + CHECKS.findIndex((c) => c[0] === name) * 6;
  const opens = args[0].endsWith('.e2e.mjs') || /hudlayout|smoke|audiocheck/.test(args[0]);
  const p = spawn(process.execPath, opens ? [...args, '--port=' + port] : args, { cwd: root, stdio: ['ignore', log, log] }), limit = setTimeout(() => p.kill('SIGKILL'), LIMIT * 1000);
  p.on('close', (code) => {
    clearTimeout(limit); fs.closeSync(log);
    const last = fs.readFileSync(file, 'utf8').trim().split('\n').filter((l) => !/^# (cancelled|skipped|todo|duration_ms|suites)/.test(l)).slice(args[0] === '--test' ? -2 : -1).join(' ').replace(/\x1b\[[\d;]*m/g, '');
    note((code === 0 ? 'ok   ' : 'FAIL ') + name.padEnd(18) + String(Math.round((Date.now() - t0) / 1000)).padStart(5) + ' s  ' + last.slice(0, 120));
    done(code === 0);
  });
});

note('--- ' + new Date().toISOString() + '  ' + todo.length + ' checks, ' + lanes + ' side by side');
const queue = [...todo], failed = [];
await Promise.all(Array.from({ length: lanes }, async () => { while (queue.length) { const c = queue.shift(); if (!(await run(c))) failed.push(c); } }));
if (failed.length) note('--- once more, one after the other: ' + failed.map((c) => c[0]).join(', '));
const bad = [];
for (const c of failed) if (!(await run(c, true))) bad.push(c[0]);
note(bad.length ? 'FAILED TWICE: ' + bad.join(', ') : 'ALL PASSED' + (failed.length ? ' (at the second go: ' + failed.map((c) => c[0]).join(', ') + ')' : ''));
process.exit(bad.length ? 1 : 0);
