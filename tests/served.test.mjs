// What is served has to be of a kind that claude.ai can look through. It checks every file before it lets anybody from outside in; if it cannot read a single one,
// nobody who was invited and nobody with the link can open the game (docs/HANDOFF.md §0.5).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const ROOT = new URL('..', import.meta.url).pathname;
const files = (dir) => fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(dir, e.name)) : [path.join(dir, e.name)]));
const served = ['index.html', ...['assets', 'css', 'js'].flatMap(files)];

test('only kinds of files that can be looked through: no other picture than PNG, JPEG and WebP, no other sound than MP3', () => {
  const KINDS = ['.html', '.css', '.js', '.txt', '.png', '.jpg', '.webp', '.mp3', '.woff2'], odd = served.filter((f) => !KINDS.includes(path.extname(f)));
  assert.deepEqual(odd, []);
  assert.ok(served.length > 200, 'the list is that of the game: ' + served.length);
});

test('no file is what its name does not say, none is empty, and none carries a crowd of pictures inside', () => {
  const HEAD = { '.png': '89504e47', '.jpg': 'ffd8ff', '.webp': '52494646', '.woff2': '774f4632' };
  for (const f of served) {
    const b = fs.readFileSync(path.join(ROOT, f)), ext = path.extname(f), hex = b.subarray(0, 12).toString('hex');
    assert.ok(b.length > 0, f);
    if (HEAD[ext]) assert.ok(hex.startsWith(HEAD[ext]), f + ' begins with ' + hex);
    if (ext === '.webp') assert.equal(b.subarray(8, 12).toString(), 'WEBP', f);
    if (ext === '.mp3') assert.ok(hex.startsWith('494433') || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0), f + ' begins with ' + hex);
    if (['.html', '.css', '.js', '.txt'].includes(ext)) { const s = b.toString('utf8'); assert.ok(!s.includes('\ufffd') && !s.includes('\0'), f + ' is text'); assert.ok(s.split(/data:[a-z]+\//).length < 100, f + ' has its pictures in files of their own'); }
  }
});
