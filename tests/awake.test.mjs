// Tests for the screen that stays on under the controller (js/core/awake.js) — node --test tests/awake.test.mjs
// Headless, with a made-up browser of either kind. What WebKit and Chrome ask for is in SYSTEMS.md §17.
import { test } from 'node:test';
import assert from 'node:assert/strict';

let n = 0;
/** A browser: vendor, what it says to a wake lock, whether a film with sound needs a touch, and the time that runs. */
async function browser({ vendor = 'Google Inc.', lock = 'given', touch = false, stuck = false, hidden = false } = {}) {
  const w = { t: 0, locks: [], asked: 0, films: [], touching: false, lock, stuck };
  const refuse = (name) => Promise.reject(Object.assign(new Error(name), { name }));
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { vendor } });
  if (lock !== 'none') navigator.wakeLock = { request: () => {
    w.asked++;
    if (w.lock === 'frame' || (w.lock === 'touch' && !w.touching && !w.locks.length)) return refuse('NotAllowedError');
    const l = { on: true, addEventListener: (e, f) => { l.end = f; }, release: () => { l.on = false; l.end(); return Promise.resolve(); } };
    w.locks.push(l); return Promise.resolve(l);
  } };
  Object.defineProperty(globalThis, 'performance', { configurable: true, value: { now: () => w.t } });
  globalThis.document = { hidden, createElement: (k) => (k === 'canvas'
    ? { getContext: () => ({ fillRect() { w.dots = (w.dots || 0) + 1; } }), captureStream: () => ({ tracks: ['video'], addTrack(x) { this.tracks.push(x); } }) }
    : film()) };
  function film() {
    const v = { paused: true, muted: false, readyState: 0, at: {}, setAttribute(k, x) { v.at[k] = x; }, pause() { v.paused = true; },
      play() {
        w.plays = (w.plays || 0) + 1;
        if (touch && !v.muted && !w.touching && !v.free) return refuse('NotAllowedError');
        v.free = true; v.paused = false; if (!w.stuck) v.readyState = 4;
        return Promise.resolve();
      } };
    w.films.push(v); return v;
  }
  w.ctx = { state: 'running', createMediaStreamDestination: () => ({ stream: { getAudioTracks: () => ['sound'] } }) };
  const A = await import('../js/core/awake.js?' + (++n));
  const settle = async () => { for (let i = 0; i < 12; i++) await null; };
  w.sec = async (on = true, k = 1) => { for (let i = 0; i < k; i++) { w.t += 1000; A.stayAwake(on, w.ctx); await settle(); } return A.awakeBy(); };
  w.touch = async () => { w.touching = true; for (const e of ['pointerup', 'touchend', 'click']) { void e; A.awakeTouch(w.ctx); await null; } await settle(); w.touching = false; return A.awakeBy(); };
  return Object.assign(w, { A, last: () => w.films[w.films.length - 1] });
}

test('where the browser gives its lock, that holds the screen, for as long as it is asked for', async () => {
  const w = await browser();
  assert.equal(await w.sec(false), '');
  assert.equal(w.asked, 0, 'without a controller nobody is asked');
  assert.equal(await w.sec(true, 3), 'lock');
  assert.deepEqual([w.locks.length, w.films.length], [1, 0]);
  w.locks[0].release();                                  // the browser takes it back when the page is hidden
  assert.equal(await w.sec(), 'lock'); assert.equal(w.locks.length, 2);
  assert.equal(await w.sec(false), ''); assert.equal(w.locks[1].on, false);
});

test('Chrome in a frame that may not ask: a silent film, and the lock is not asked for every second', async () => {
  const w = await browser({ lock: 'frame' });
  assert.equal(await w.sec(true, 5), 'film');
  assert.deepEqual([w.asked, w.films.length, w.last().muted, w.last().srcObject.tracks], [1, 1, true, ['video']]);
  assert.ok(w.dots >= 4, 'the picture lives');
  assert.equal(w.A.awakeSounds(), false);
  assert.equal(await w.sec(false), ''); assert.equal(w.last().paused, true);
  assert.equal(await w.sec(), 'film'); assert.equal(w.films.length, 1, 'the same film goes on');
});

test('WebKit outside of a frame gives its lock to a touch, and after it without one', async () => {
  const w = await browser({ vendor: 'Apple Computer, Inc.', lock: 'touch', touch: true });
  assert.equal(await w.touch(), '', 'the first touch of the page: nobody plays with a controller yet');
  assert.deepEqual([w.locks.length, w.locks[0].on, w.films.length], [1, false, 0]);
  assert.equal(await w.sec(), 'lock'); assert.equal(w.A.awakeSounds(), false);
  const k = await browser({ vendor: 'Apple Computer, Inc.', lock: 'touch', touch: true });   // the controller came before the first touch
  assert.equal(await k.sec(true, 3), ''); assert.equal(k.A.awakeWaits(), true);
  assert.equal(await k.touch(), 'lock'); assert.equal(k.A.awakeWaits(), false);
  assert.ok(k.films.every((f) => f.paused));
});

test('WebKit in a frame: only a film with sound holds the screen; it starts by itself while the game is heard, else with a touch', async () => {
  const w = await browser({ vendor: 'Apple Computer, Inc.', lock: 'frame' });
  await w.touch();
  assert.equal(await w.sec(true, 2), 'film');
  assert.deepEqual([w.last().muted, w.last().srcObject.tracks, w.last().at.playsinline, w.A.awakeSounds()], [false, ['video', 'sound'], '', true]);
  assert.ok(w.asked <= 3, 'asked ' + w.asked + ' times');
  const k = await browser({ vendor: 'Apple Computer, Inc.', lock: 'frame', touch: true });
  await k.touch();
  assert.equal(await k.sec(true, 3), ''); assert.equal(k.A.awakeWaits(), true);
  assert.equal(await k.touch(), 'film'); assert.equal(k.A.awakeWaits(), false);
  k.last().pause();                                      // the phone was locked, or a call came in
  assert.equal(await k.sec(), 'film', 'goes on without a touch');
});

test('WebKit without the sound of the game waits; a film that shows nothing, or whose sound is another one, is made anew', async () => {
  const w = await browser({ vendor: 'Apple Computer, Inc.', lock: 'none' });
  const ctx = w.ctx;
  w.ctx = null; assert.equal(await w.sec(true, 2), '');
  w.ctx = { ...ctx, state: 'suspended' }; assert.equal(await w.sec(true, 2), '');
  assert.deepEqual([w.films.length, w.A.awakeWaits()], [0, false]);
  w.ctx = ctx; w.stuck = true;
  assert.equal(await w.sec(true, 4), ''); assert.equal(w.films.length, 1);
  w.stuck = false;
  assert.equal(await w.sec(true, 2), 'film'); assert.equal(w.films.length, 2);
  w.ctx = { ...ctx };
  assert.equal(await w.sec(), 'film'); assert.equal(w.films.length, 3); assert.equal(w.films[1].paused, true);
});
