import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { versionLine } from '../js/ui/titleui.js';
import { OPENING, openingDue, shotMs } from '../js/ui/cinema.js';
import { migrate, newProfile } from '../js/game/profile.js';
import { readCopy, writeCopy } from '../js/core/copy.js';
import { G } from '../js/core/state.js';

const root = new URL('../', import.meta.url);

test('the version is said once: a bare number is the finished game', () => {
  assert.equal(versionLine('2.0'), '製品版 2.0');
  assert.equal(versionLine('BETA 1.8'), 'BETA 1.8');
  assert.equal(versionLine('製品版 2.0'), '製品版 2.0');
});

test('the opening: four to five pictures that are there, one or two lines each, and not much longer than half a minute', () => {
  assert.ok(OPENING.length >= 4 && OPENING.length <= 5);
  for (const s of OPENING) {
    assert.ok(existsSync(new URL(s.img, root)), s.img);
    if (s.tall?.img) assert.ok(existsSync(new URL(s.tall.img, root)), s.tall.img);
    assert.ok(s.text.length >= 1 && s.text.length <= 2);
    for (const l of s.text) assert.ok(l.replace(/\|/g, '').length <= 26, l);
  }
  const all = OPENING.reduce((n, s) => n + shotMs(s), 0);
  assert.ok(all > 20e3 && all < 40e3, String(all));
});

test('the pictures of the title are the ones that the page asks for at its start', () => {
  const guard = readFileSync(new URL('js/boot-guard.js', root), 'utf8');
  assert.match(guard, /assets\/title\/key-/);
  for (const f of ['key-wide', 'key-tall', 'scene-dawn']) assert.ok(existsSync(new URL('assets/title/' + f + '.webp', root)), f);
});

test('the opening is due once: for a new player and for an old save, and the code for another device carries that it was seen', async () => {
  const was = G.params; G.params = {};
  try {
    const p = newProfile();
    assert.equal(openingDue(p), true);
    const old = newProfile(); delete old.settings.opening; old.credits = 4321; old.fresh = false;
    assert.equal(openingDue(migrate(JSON.parse(JSON.stringify(old)))), true, 'who knows an earlier version sees it once, too');
    old.settings.opening = true;
    const r = await readCopy(await writeCopy(migrate(JSON.parse(JSON.stringify(old)))));
    assert.equal(r.ok, true); assert.equal(r.p.settings.opening, true); assert.equal(openingDue(r.p), false);
    G.params = { dev: '1' }; assert.equal(openingDue(p), false);
    G.params = { dev: '1', opening: '' }; assert.equal(openingDue(p), true);
  } finally { G.params = was; }
});
