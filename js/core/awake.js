// Keeps the screen on while the controller is played with: a phone does not take its buttons for touches, and would go dark in the
// middle of a raid. First the browser's wake lock. Where that is refused (a frame that may not ask for one, an old iPhone) a film of
// one dot plays unseen, for a browser keeps the screen on under a film: Chrome under any live picture, WebKit (Safari and every other
// browser of the iPhone) only under one with sound. So there the film has a silent track, and while it plays the iPhone takes the
// page for a film player: the game is heard with the phone on silent too, and another app's music stops. The switch in the settings
// says so (padAwake). WebKit gives either only to a touch: awakeTouch() belongs into the handler of one.
const STUCK = 4000;   // ms after which a film that shows nothing is made anew
let want = false, audio = null, hush = false;
let lock = null, asking = false, noLock = false, given = false, tries = 0;
let film = null, refused = false;

const webkit = () => /Apple/.test(navigator.vendor || '');
const canLock = () => !!(navigator.wakeLock && navigator.wakeLock.request);

async function ask() {
  if (asking || lock || document.hidden) return;
  asking = true;
  try {
    const l = await navigator.wakeLock.request('screen');
    lock = l; given = true; noLock = refused = false;
    l.addEventListener('release', () => { if (lock === l) lock = null; });
    if (want) stop(); else drop();
  } catch (e) { noLock = !!e && e.name === 'NotAllowedError'; }   // refused here: do not ask every second
  asking = false;
  if (want && !lock) play();
}

function make() {
  const sound = webkit();
  if (sound && !(audio && audio.state === 'running' && audio.createMediaStreamDestination)) return null;   // comes with the first touch
  const c = document.createElement('canvas');
  c.width = c.height = 16;
  const g = c.getContext('2d');
  if (!c.captureStream) return null;
  const s = c.captureStream(2), v = document.createElement('video');
  v._audio = sound ? audio : null;
  if (sound) { v._out = audio.createMediaStreamDestination(); s.addTrack(v._out.stream.getAudioTracks()[0]); } else v.muted = true;
  v.playsInline = true; v.setAttribute('playsinline', '');
  v.disableRemotePlayback = true;
  v.srcObject = s;
  v._dot = () => { g.fillStyle = (v._n = !v._n) ? '#000' : '#010101'; g.fillRect(0, 0, 16, 16); };
  return v;
}

function play() {
  if (hush && webkit()) { stop(); return; }
  try {
    const now = performance.now();
    if (film && (film._audio !== (webkit() ? audio : null) || (!film.paused && film.readyState < 2 && now - film._at > STUCK))) { stop(); film.srcObject = null; film = null; }
    if (!film) film = make();
    if (!film) return;
    film._dot();
    if (!film.paused) return;
    film._at = now;
    const v = film, r = v.play();
    if (r && r.then) r.then(() => { refused = false; if (!want || lock) v.pause(); }, (e) => { if (e && e.name === 'NotAllowedError') refused = true; });
  } catch (e) { film = null; }
}

function stop() { if (film && !film.paused) film.pause(); }
function drop() {
  const l = lock;
  lock = null;
  if (l) { try { const r = l.release(); if (r && r.catch) r.catch(() => {}); } catch (e) { /* released already */ } }
  stop();
}

/** Say once a second whether the screen has to stay on. @param {boolean} on @param {AudioContext|null} ctx the game's, for the silent track
 *  @param {boolean} quiet not at the price of a film with sound: a phone on silent would begin to be heard */
export function stayAwake(on, ctx, quiet = false) {
  want = !!on; audio = ctx || null; hush = quiet;
  if (typeof document === 'undefined') return;
  if (!want) { refused = false; drop(); return; }
  if (asking || lock || document.hidden) return;
  if (canLock() && !noLock) ask(); else play();
}
/** In the handler of a touch or a click: what WebKit gives only there. One lock taken in a touch and it gives them without. */
export function awakeTouch(ctx) {
  if (typeof document === 'undefined' || !webkit()) return;
  if (ctx) audio = ctx;
  if (!given && tries < 3 && !asking && canLock()) { tries++; ask(); }
  if (want && !lock && refused) play();
}
/** How it is held just now: 'lock', 'film', '' (not at all). */
export const awakeBy = () => (lock ? 'lock' : film && !film.paused && film.readyState > 1 ? 'film' : '');
/** It takes a touch before the screen can be kept on. */
export const awakeWaits = () => want && !lock && refused;
/** It is kept on by a film with sound: the note in the settings. */
export const awakeSounds = () => typeof document !== 'undefined' && webkit() && !given && (noLock || !canLock());
