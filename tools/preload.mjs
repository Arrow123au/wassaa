// Lists every module the game loads at the start in index.html (<link rel="modulepreload">), so that a phone asks for all of them
// at once instead of one round after the other (each round costs the delay of the mobile network).
//   node tools/preload.mjs           rewrites the list
//   node tools/preload.mjs --check   fails when the list is out of date (also part of tests/hub.test.mjs)
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const START = '<!-- modules: node tools/preload.mjs -->', END = '<!-- /modules -->';

/** All modules that js/main.js needs, nearest first (static imports only: the others are loaded already or not needed at the start). */
export function modules(root = ROOT) {
  const seen = new Set([join(root, 'js/main.js')]);
  for (const f of seen) {
    const src = readFileSync(f, 'utf8');
    for (const m of src.matchAll(/^(?:import\b[^'";(]*?|export\b[^'";(=]*?\bfrom\s*)['"](\.[^'"]+)['"]/gm)) seen.add(resolve(dirname(f), m[1]));
  }
  return [...seen].map((f) => relative(root, f).replaceAll('\\', '/'));
}
export function block(root = ROOT) {
  return START + '\n' + modules(root).filter((f) => f !== 'js/main.js').map((f) => `<link rel="modulepreload" href="${f}">`).join('\n') + '\n' + END;
}
export function upToDate(root = ROOT) { return readFileSync(join(root, 'index.html'), 'utf8').includes(block(root)); }

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const file = join(ROOT, 'index.html'), html = readFileSync(file, 'utf8'), n = modules().length;
  if (process.argv.includes('--check')) {
    if (!upToDate()) { console.error('index.html: the list of modules is out of date. Run node tools/preload.mjs'); process.exit(1); }
    console.log(`index.html lists all ${n} modules`);
  } else {
    const a = html.indexOf(START), b = html.indexOf(END);
    const out = a >= 0 && b > a ? html.slice(0, a) + block() + html.slice(b + END.length) : html.replace('<script src="js/boot-guard.js"></script>', block() + '\n<script src="js/boot-guard.js"></script>');
    if (!out.includes(START)) throw new Error('index.html: no place for the list');
    writeFileSync(file, out);
    console.log(`index.html: ${n} modules listed`);
  }
}
