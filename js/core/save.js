// Persistence (core): localStorage for speed, claude.ai `db` (per-person private doc) for cross-device saves.
//
// Every save() stamps the profile with a new version {rev, wid}: rev counts up, wid names the page session
// that wrote it. The cloud doc is only overwritten while it still holds the version this profile descends
// from (cloudBase, kept in profile.sync so it survives reloads). When another device or tab saved in the
// meantime, its copy is adopted if this session has nothing unsaved; when both sides changed, the player
// chooses which copy to keep. A copy without progress (an untouched starter) never replaces one with progress,
// and a running raid is never swapped out: such copies wait in `pending` until the player is back in the hub.
import { G } from './state.js';
import { useCap } from './platform.js';

const KEY = 'fogline.profile.v1';
const SID = 'w' + Math.random().toString(36).slice(2, 8) + (Date.now() % 1679616).toString(36);

const hooks = {
  hasProgress: () => true,  // (profile) => boolean: worth keeping (raids, xp, credits changed, deliberate reset)
  canAdopt: () => true,     // () => boolean: the profile may be swapped right now (no raid running)
  makeWay: null,            // () => boolean: another tab went on: close a dialog that can be cancelled; may the profile be swapped now?
  saw: null,                // (profile, other): another device or tab holds another copy of this save (it need not be adopted)
  adopt: null,              // (profile, from: 'cloud' | 'tab') => boolean: install it; true when it changed and must be saved
  conflict: null,           // async (local, remote) => 'local' | 'remote' | null (null: ask again later)
};
let docRef = null;
let ready = false;          // the server answered at least once: cloud writes allowed
let cloudBase = null;       // {rev, wid}: the cloud version this profile descends from (null: unknown)
let pending = null;         // cloud copy not reconciled yet (raid running, or the player has to choose)
let pendingKind = '';       // 'wait' (swap deferred) | 'raid' (another device is mid-raid) | 'conflict' (both changed)
let asking = false;
let bootLegacy = false;     // the local copy came from an older version without version stamps
let writing = false, again = false, timer = null, retry = null;

const ver = (p) => {
  if (!p || typeof p !== 'object') return null;
  return p.wid ? { rev: p.rev | 0, wid: String(p.wid) } : { rev: p.rev | 0, wid: 'legacy:' + (p.savedAt || 0) };
};
const same = (a, b) => !!a && !!b && a.rev === b.rev && a.wid === b.wid;
const baseOf = (p) => { const c = p && p.sync && p.sync.cloud; return c && c.wid ? { rev: c.rev | 0, wid: String(c.wid) } : null; };
const status = (st, msg) => { G.cloud = msg ? { status: st, at: Date.now(), msg } : { status: st, at: Date.now() }; };
// a copy saved at raid start by a device that may still be playing it (raids end well within 20 minutes)
const raidLive = (p) => !!(p && p.inRaid) && Date.now() - ((p.inRaid && p.inRaid.at) || 0) < 20 * 60e3;
const summary = (p) => JSON.stringify([p.credits, p.xp, p.stats && p.stats.raids, p.stash && p.stash.items && p.stash.items.length]);

function readRaw() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
function readLocal() { try { const s = readRaw(); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
function writeLocal(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); G.kept = true; } catch (e) { G.kept = false; } return G.kept; }

export function loadLocal() { return readLocal(); }

/** Call once at boot with the profile in use: restores which cloud version it descends from, watches other tabs. */
export function attach(p) {
  cloudBase = baseOf(p);
  bootLegacy = !!p && !p.wid;
  if (typeof window === 'undefined') return;
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY || !e.newValue) return;
    try { adoptLocal(JSON.parse(e.newValue), e.newValue, false); } catch (err) { /* ignore */ }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    const raw = readRaw();
    if (raw) try { adoptLocal(JSON.parse(raw), raw, true); } catch (err) { /* ignore */ }
  });
}

/** Save the current profile now (local) and soon (cloud). Every call makes a new version. */
export function save(p = G.profile) {
  if (!p) return;
  p.rev = (p.rev | 0) + 1;
  p.wid = SID;
  p.savedAt = Date.now();
  p.sync = { cloud: cloudBase };
  writeLocal(p);
  schedule();
}

/** Page hiding: refresh our own local copy (never another tab's newer one) and push a pending cloud write. */
export function flush() {
  const p = G.profile;
  if (p) { const s = readLocal(); if (!s || same(ver(s), ver(p))) writeLocal(p); }
  if (timer) { clearTimeout(timer); timer = null; writeCloud(); }
}

function schedule(ms = 1200) {
  if (!ready || !docRef || pending) return;
  clearTimeout(timer);
  timer = setTimeout(writeCloud, ms);
}

function setBase(v) {
  cloudBase = v ? { rev: v.rev, wid: v.wid } : null;
  const p = G.profile;
  if (!p) return;
  p.sync = { cloud: cloudBase };
  const s = readLocal();
  if (!s || same(ver(s), ver(p))) writeLocal(p); // persist the base with our own copy only
}

function docOf(snap) {
  if (!snap || !snap.exists) return null;
  const d = snap.data() || {};
  if (typeof d.json !== 'string') return null;
  let prof = null;
  try { prof = JSON.parse(d.json); } catch (e) { return null; }
  if (!prof || typeof prof !== 'object') return null;
  return { ver: ver(prof), prof, savedAt: prof.savedAt || d.savedAt || 0 };
}

function cloudCopy(p) { const { sync, ...rest } = p; return rest; }

async function writeCloud() {
  timer = null;
  const p = G.profile;
  if (!docRef || !ready || pending || !p) return;
  if (writing) { again = true; return; }
  const V = ver(p);
  if (same(V, cloudBase) || !hooks.hasProgress(p)) return; // nothing new, or an untouched starter (never uploaded)
  writing = true;
  try {
    // Read the server copy right before writing: never overwrite a version this profile does not descend from.
    const snap = await docRef.get();
    if (snap && snap.metadata && snap.metadata.fromCache) throw new Error('offline');
    const cur = docOf(snap);
    if (G.profile !== p || !same(ver(p), V)) { again = true; return; } // changed while reading: start over
    if (pending) return;
    if (cur && same(cur.ver, V)) { setBase(V); status('ok'); return; }
    if (cur && cur.ver.wid !== SID && !same(cur.ver, cloudBase)) { writing = false; reconcile(cur); return; }
    await docRef.set({ v: 2, rev: V.rev, wid: V.wid, savedAt: p.savedAt || Date.now(), json: JSON.stringify(cloudCopy(p)) });
    setBase(V);
    status('ok');
  } catch (e) {
    status('error', String((e && (e.message || e.code)) || e));
    clearTimeout(retry);
    retry = setTimeout(() => schedule(0), 15000);
  } finally {
    writing = false;
    if (again) { again = false; schedule(300); }
  }
}

/** Decide what to do with a server copy of the save (cur: null when the cloud is empty). */
function reconcile(cur) {
  pending = null; pendingKind = '';
  const p = G.profile;
  if (!p) return;
  if (!cur) { if (hooks.hasProgress(p)) schedule(); return; }               // empty cloud: upload real progress
  const V = ver(p);
  if (same(cur.ver, V)) { if (!same(cloudBase, V)) setBase(V); return; }
  if (cur.ver.wid === SID || same(cur.ver, cloudBase)) { if (!same(V, cloudBase)) schedule(); return; } // ours / unchanged
  // The cloud holds a version this profile does not descend from.
  if (hooks.saw) hooks.saw(p, cur.prof);
  const mine = hooks.hasProgress(p), theirs = hooks.hasProgress(cur.prof);
  if (!theirs) { setBase(cur.ver); if (mine) schedule(); return; }         // an untouched starter never wins
  if (!mine || (cloudBase && same(V, cloudBase))) {                         // nothing unsaved here: take the newer copy,
    if (raidLive(cur.prof)) { pending = cur; pendingKind = 'raid'; return; } // but not a raid still running elsewhere:
    take(cur); return;                                                      // its result follows (re-checked from the hub)
  }
  if (!cloudBase && summary(p) === summary(cur.prof)) { setBase(cur.ver); schedule(); return; } // same progress (older client)
  if (!cloudBase && bootLegacy && !cur.prof.wid) {                         // both from older versions: newer copy wins as before
    if ((cur.savedAt || 0) > (p.savedAt || 0) + 1000) take(cur); else { setBase(cur.ver); schedule(); }
    return;
  }
  pending = cur; pendingKind = 'conflict';                                  // both changed: the player chooses
  status('error', 'conflict');
  ask();
}

/** Install a cloud copy as the profile (deferred while a raid is running). */
function take(cur) {
  if (!hooks.adopt || !hooks.canAdopt()) { pending = cur; pendingKind = 'wait'; return; }
  pending = null; pendingKind = '';
  cloudBase = cur.ver;
  cur.prof.sync = { cloud: cloudBase };
  const changed = hooks.adopt(cur.prof, 'cloud');
  const np = G.profile;
  if (np) { np.sync = { cloud: cloudBase }; if (changed) save(np); else writeLocal(np); }
  status('ok');
}

async function ask() {
  if (asking || !pending || !hooks.conflict || !hooks.canAdopt()) return;
  asking = true;
  let choice = null;
  try { choice = await hooks.conflict(G.profile, pending.prof); } catch (e) { choice = null; }
  asking = false;
  const cur = pending;
  if (!cur || !choice) return; // unanswered: asked again later (resolvePending)
  if (choice === 'remote') take(cur);
  else keepLocal(); // keep this device's copy: overwrite the cloud
}

/** Keep this device's profile over the waiting cloud copy (the cloud is overwritten on the next write). */
export function keepLocal() {
  const cur = pending;
  if (!cur) return;
  pending = null; pendingKind = '';
  setBase(cur.ver);
  status('ok');
  schedule(0);
}

/** Another tab wrote localStorage (or we became visible): follow it unless this tab is mid-raid. */
function adoptLocal(other, raw, onShow) {
  const p = G.profile;
  const ov = ver(other), V = ver(p);
  if (!p || !ov || same(ov, V) || ov.wid === SID) return;
  if (onShow && ov.rev <= V.rev) return;                 // only a newer copy when we merely became visible
  if (readRaw() !== raw) return;                         // already replaced by a newer write
  if (hooks.saw) hooks.saw(p, other);
  if (other.inRaid) return;                              // that tab is in a raid: wait for its result
  if (!hooks.adopt || !(hooks.canAdopt() || (hooks.makeWay && hooks.makeWay()))) return;   // our own raid's result will be written later
  cloudBase = baseOf(other);
  const changed = hooks.adopt(other, 'tab');
  const np = G.profile;
  if (np) { np.sync = { cloud: cloudBase }; if (changed) save(np); else schedule(); }
}

/** Reconcile a cloud copy that had to wait (call when back in the hub; cheap when there is none). */
export function resolvePending() {
  if (!pending || asking || !hooks.canAdopt()) return;
  reconcile(pending); // re-evaluate against the current profile: a raid may have changed it meanwhile
}
export const hasPending = () => !!pending;
/** '' | 'wait' | 'raid' | 'conflict' (see pendingKind). */
export const pendingState = () => (pending ? pendingKind : '');

/**
 * Connect the per-person cloud save. Keeps listening for saves from other devices. Never throws.
 * h: { hasProgress(p), canAdopt(), saw(profile, other), adopt(profile, from), conflict(local, remote) } (see `hooks`).
 */
export async function initCloud(h = {}) {
  Object.assign(hooks, h);
  status('connecting');
  const [db, user] = await Promise.all([useCap('db'), useCap('user')]);
  if (!db || !user || typeof user.id !== 'function') { status('off'); return; }
  let id = null;
  try { id = await user.id(); } catch (e) { id = null; }
  if (!id) { status('off'); return; }
  try { docRef = db.doc('data/users/' + id + '/save'); } catch (e) { status('error'); return; }
  await new Promise((resolve) => {
    let settled = false;
    const settle = () => { if (!settled) { settled = true; clearTimeout(to); resolve(); } };
    const to = setTimeout(() => { if (!ready) status('error', 'timeout'); settle(); }, 10000);
    const onSnap = (snap) => {
      if (!snap || (snap.metadata && snap.metadata.fromCache)) return; // wait for the server, not the cache
      let cur = null;
      try { cur = docOf(snap); } catch (e) { cur = null; }
      if (!ready) { ready = true; status('ok'); }
      try { reconcile(cur); } catch (e) { status('error', String((e && e.message) || e)); }
      settle();
    };
    const fallback = () => { docRef.get().then(onSnap, () => { status('error'); settle(); }); };
    try {
      if (typeof docRef.onSnapshot === 'function') docRef.onSnapshot(onSnap, () => { if (!ready) fallback(); else status('error', 'listen'); });
      else fallback();
    } catch (e) { status('error'); settle(); }
  });
}

export function resetLocal() { try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ } }
export const isCloudReady = () => ready;
