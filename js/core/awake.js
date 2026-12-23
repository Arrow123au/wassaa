// Keeps the screen on while the controller is played with: nobody touches the phone then, and it would go dark in the middle of a
// raid. The browser's wake lock where it is given; else (a frame that may not ask for one, older iPhones) a silent picture of one
// dot that plays: a screen does not go dark under a film.
let want = false, lock = null, asking = false, film = null, noLock = false;

async function take() {
  if (asking || lock || !want || document.hidden) return;
  asking = true;
  try {
    if (!noLock && navigator.wakeLock && navigator.wakeLock.request) {
      lock = await navigator.wakeLock.request('screen');
      lock.addEventListener('release', () => { lock = null; });
      if (!want) drop();
      asking = false;
      return;
    }
  } catch (e) { lock = null; noLock = !!e && e.name === 'NotAllowedError'; }   // refused here: do not ask every time
  asking = false;
  play();
}

function play() {
  try {
    if (!film) {
      const c = document.createElement('canvas');
      c.width = c.height = 2;
      const g = c.getContext('2d');
      if (!c.captureStream) return;
      film = document.createElement('video');
      film.muted = true; film.playsInline = true; film.setAttribute('playsinline', '');
      film.srcObject = c.captureStream(1);
      film._dot = () => { g.fillStyle = Date.now() % 2 ? '#000' : '#010101'; g.fillRect(0, 0, 2, 2); };
    }
    film._dot();
    if (film.paused) { const r = film.play(); if (r && r.catch) r.catch(() => {}); }
  } catch (e) { film = null; }
}

function drop() {
  const l = lock;
  lock = null;
  if (l) { try { const r = l.release(); if (r && r.catch) r.catch(() => {}); } catch (e) { /* released already */ } }
  if (film && !film.paused) film.pause();
}

/** Say once a second whether the screen has to stay on. */
export function stayAwake(on) {
  want = !!on;
  if (typeof document === 'undefined') return;
  if (!want) { if (lock || (film && !film.paused)) drop(); return; }
  if (!lock) take();
}
/** For the tests and the settings: how it is held just now. */
export const awakeBy = () => (lock ? 'lock' : film && !film.paused ? 'film' : '');
