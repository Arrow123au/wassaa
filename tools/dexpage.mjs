// tools/dexpage.mjs — the next page of js/data/dexpages.js: every item that stands on no page yet, 18 codes a line.
//   node tools/dexpage.mjs            prints the page and, for tests/trek.test.mjs, its length and sha-256
//   node tools/dexpage.mjs --write    puts it at the end of js/data/dexpages.js (once, when all items of the pull request are final)
// A published page is never changed: neither its order nor its length.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { ITEMS } from '../js/data/items.js';
import { PAGES } from '../js/data/dexpages.js';
import { dexCode } from '../js/game/dex.js';

const by = new Map();
for (const id of Object.keys(ITEMS)) {
  const c = dexCode(id);
  if (by.has(c)) { console.log(`${by.get(c)} and ${id} have the same code ${c}: give the new one another id`); process.exit(1); }
  by.set(c, id);
}
const there = new Set(Object.values(PAGES).flat()), codes = Object.keys(ITEMS).map(dexCode).filter((c) => !there.has(c));
if (!codes.length) { console.log('every item has its place'); process.exit(0); }
const tag = '!' + String(1 + Math.max(...Object.keys(PAGES).map((t) => +t.slice(1)))).padStart(3, '0'), rows = [];
for (let i = 0; i < codes.length; i += 18) rows.push('    ' + codes.slice(i, i + 18).join(' '));
const page = `  // 渡りの支度: ${codes.length} items\n  '${tag}': table(\`\n${rows.join('\n')}\n  \`),\n`;
if (process.argv.includes('--write')) {
  const file = new URL('../js/data/dexpages.js', import.meta.url), text = readFileSync(file, 'utf8'), end = text.lastIndexOf('});');
  writeFileSync(file, text.slice(0, end) + page + text.slice(end));
} else console.log(page);
const full = Object.values(PAGES).reduce((n, l) => n + 4 + 4 * Math.ceil(l.length / 18), 0) + 4 + 4 * rows.length;
console.log(`${tag}: ${codes.length} items, sha-256 ${createHash('sha256').update(codes.join('')).digest('hex')}, a full index has ${full} characters`);
