// Persistence (core): localStorage for speed, claude.ai `db` (per-person private doc) for cross-device saves.
import { G } from './state.js';
import { useCap } from './platform.js';

const KEY = 'fogline.profile.v1';
let docRef = null;
let cloudReady = false;   // true once the cloud doc has answered from the server (writes allowed)
let writing = false, pending = false;
let timer = null;

export function loadLocal() {
  try {
    const s = localStorage.getItem(KEY);
    return s ? JSON.parse(s) : null;
  } catch (e) { return null; }
}

function saveLocal(p) {
  try { localStorage.setItem(KEY, JSON.stringify(p)); return true; } catch (e) { return false; }
}

/** Save the current profile now (local) and soon (cloud). */
export function save(p = G.profile) {
  if (!p) return;
  p.savedAt = Date.now();
  saveLocal(p);
  if (cloudReady) {
    clearTimeout(timer);
    timer = setTimeout(() => writeCloud(), 1200);
  }
}

/** Flush a pending cloud write immediately (e.g. on page hide). */
export function flush() {
  if (G.profile) saveLocal(G.profile);
  if (cloudReady && timer) { clearTimeout(timer); timer = null; writeCloud(); }
}

async function writeCloud() {
  timer = null;
  if (!docRef || !cloudReady || !G.profile) return;
  if (writing) { pending = true; return; }
  writing = true;
  try {
    const p = G.profile;
    await docRef.set({ v: 1, savedAt: p.savedAt || Date.now(), json: JSON.stringify(p) });
    G.cloud = { status: 'ok', at: Date.now() };
  } catch (e) {
    G.cloud = { status: 'error', at: Date.now(), msg: String(e && (e.message || e.code) || e) };
  } finally {
    writing = false;
    if (pending) { pending = false; writeCloud(); }
  }
}

/**
 * Connect the per-person cloud save. onNewer(profileJson) is called when the cloud copy is newer
 * than the local one. Safe to call once after boot; never throws.
 */
export async function initCloud(onNewer) {
  G.cloud = { status: 'connecting', at: Date.now() };
  const [db, user] = await Promise.all([useCap('db'), useCap('user')]);
  if (!db || !user || typeof user.id !== 'function') { G.cloud = { status: 'off', at: Date.now() }; return; }
  let id = null;
  try { id = await user.id(); } catch (e) { id = null; }
  if (!id) { G.cloud = { status: 'off', at: Date.now() }; return; }
  try { docRef = db.doc('data/users/' + id + '/save'); } catch (e) { G.cloud = { status: 'error', at: Date.now() }; return; }
  // Wait for a server answer (not a cache hit) before allowing writes.
  await new Promise((resolve) => {
    let unsub = null, settled = false;
    const finish = () => { if (settled) return; settled = true; clearTimeout(to); try { unsub && unsub(); } catch (e) { /* ignore */ } resolve(); };
    const to = setTimeout(() => { G.cloud = { status: 'error', at: Date.now(), msg: 'timeout' }; finish(); }, 10000);
    const handle = (snap) => {
      if (!snap || (snap.metadata && snap.metadata.fromCache)) return; // wait for the server
      try {
        if (snap.exists) {
          const data = snap.data() || {};
          const local = G.profile;
          if (data.json && (!local || local.fresh || (data.savedAt || 0) > (local.savedAt || 0) + 1000)) {
            const parsed = JSON.parse(data.json);
            if (onNewer) onNewer(parsed);
          }
        }
        cloudReady = true;
        G.cloud = { status: 'ok', at: Date.now() };
        save(G.profile); // push local state up (or the adopted cloud state)
      } catch (e) {
        G.cloud = { status: 'error', at: Date.now(), msg: String(e && e.message || e) };
      }
      finish();
    };
    try {
      if (typeof docRef.onSnapshot === 'function') unsub = docRef.onSnapshot(handle, () => { G.cloud = { status: 'error', at: Date.now() }; finish(); });
      else docRef.get().then(handle, () => { G.cloud = { status: 'error', at: Date.now() }; finish(); });
    } catch (e) { G.cloud = { status: 'error', at: Date.now() }; finish(); }
  });
}

export function resetLocal() { try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ } }
export const isCloudReady = () => cloudReady;
