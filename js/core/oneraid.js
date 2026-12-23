// One raid at a time in all tabs of this browser: the page that plays one holds a lock with the name of the raid (Web Locks) for as
// long as it lives. A page that is closed, reloaded or has crashed lets go of it by itself, so the others know whether it still plays.
const name = (at) => 'fogline.raid.' + at;
const locks = () => { try { return navigator.locks || null; } catch (e) { return null; } };
let mine = null;

/** This page plays the raid that began at `at`. */
export function holdRaid(at) {
  freeRaid();
  const l = locks(), me = mine = { over: false, free: null };
  try { if (l) l.request(name(at), () => (me.over ? null : new Promise((r) => { me.free = r; }))).catch(() => {}); } catch (e) { /* not allowed here */ }
}
/** ... and does not any more. */
export function freeRaid() {
  if (!mine) return;
  mine.over = true;
  if (mine.free) mine.free();
  mine = null;
}
/**
 * Does another page play it? null: this browser cannot tell. A page that is just being reloaded lets go within moments: so long is waited for it.
 * @param {number} at @param {number} [ms]
 */
export async function raidRuns(at, ms = 800) {
  const l = locks();
  if (!l) return null;
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), ms);
  try { await l.request(name(at), { signal: stop.signal }, () => {}); return false; } catch (e) { return stop.signal.aborted ? true : null; } finally { clearTimeout(t); }
}
