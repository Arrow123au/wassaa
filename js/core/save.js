// Persistence (core): localStorage for speed, claude.ai `db` (per-person private doc) for cross-device saves.
//
// Every save() stamps the profile with a new version {rev, wid}: rev counts up, wid names the page session
// that wrote it. The cloud doc is only overwritten while it still holds the version this profile descends
// from (cloudBase, kept in profile.sync so it survives reloads). When another device or tab saved in the
// meantime, its copy is adopted if this session has nothing unsaved; when both sides changed, the player
// chooses which copy to keep. A copy without progress (an untouched starter) never replaces one with progress,
// and a running raid is never swapped out: such copies wait in `pending` until the player is back in the hub.
//
// The copy on this device is shared by all tabs. A page writes it only while it still is what this page wrote or took over
// last (`held`). When another tab has gone on in the meantime and this page could not follow it (a raid was running, a
// dialog open), the two have parted: nothing of this page is written until the player has chosen (`rival`).
//
// Two can still write in the same moment, both here and in the cloud: each finds the place as it was, and the second wipes
// out the first without having seen it. So every copy tells which versions lay in its place before it (`past`); the page
// that was wiped out finds its own missing there, and asks.
import { G } from './state.js';
import { useCap } from './platform.js';

const KEY = 'fogline.profile.v1', LEFT = 'fogline.unsaved.v1';   // LEFT: of this tab alone (sessionStorage), see leftOpen()
const SID = 'w' + Math.random().toString(36).slice(2, 8) + (Date.now() % 1679616).toString(36);

const hooks = {
  hasProgress: () => true,  // (profile) => boolean: worth keeping (raids, xp, credits changed, deliberate reset)
  canAdopt: () => true,     // () => boolean: the profile may be swapped right now (no raid running)
  makeWay: null,            // () => boolean: another tab went on: close a dialog that can be cancelled; may the profile be swapped now?
  raid: null,               // (profile) => void: another tab has saved while a raid runs here (the raid is over when that tab has cut it off)
  away: null,               // (profile) => void: another tab has begun a raid with this save
  saw: null,                // (profile, other): another device or tab holds another copy of this save (it need not be adopted)
  adopt: null,              // (profile, from: 'cloud' | 'tab') => boolean: install it; true when it changed and must be saved
  // async (local, other: () => the other copy as it is now, null: nothing to choose any more; tab: is that one of this device?; again: it has changed
  // since the player chose) => { choice: 'local' | 'remote', of: the other copy as it was shown } | null (null: ask again later)
  conflict: null,
};
let held = null, heldVer = null;   // the save on this device that this page wrote or took over last: its text, its version
let past = [];              // the versions that lay there before that one (see `line`)
let top = 0;                // the highest version seen: the next one counts on from there, also after a reset
let rival = null;           // {raw, ver, prof}: what another tab has saved since, when this page could not follow it
let docRef = null;
let ready = false;          // the server answered at least once: cloud writes allowed
let cloudBase = null;       // {rev, wid, past}: the cloud version this profile descends from (null: unknown)
let pending = null;         // cloud copy not reconciled yet (raid running, or the player has to choose)
let pendingKind = '';       // 'wait' (swap deferred) | 'raid' (another device is mid-raid) | 'conflict' (both changed)
let asking = false;
let bootLegacy = false;     // the local copy came from an older version without version stamps
let writing = false, again = false, missed = false, timer = null, retry = null;
let guest = false, may = false;   // the platform has said: this is neither the owner nor an editor; he may write all the same (see `meet`)
let proven = true;          // false: a guest, and nothing has shown yet that the cloud keeps a save of his
let unwatch = null;         // ends the listening

const ver = (p) => {
  if (!p || typeof p !== 'object') return null;
  return p.wid ? { rev: p.rev | 0, wid: String(p.wid) } : { rev: p.rev | 0, wid: 'legacy:' + (p.savedAt || 0) };
};
const same = (a, b) => !!a && !!b && a.rev === b.rev && a.wid === b.wid;
// `past`: for each page that wrote, the last version of it that lay in the same place before, as 'rev/wid', the newest first. The versions of one
// page follow each other, so its last one stands for those before; the list grows with the pages opened, not with the saves.
// null: BETA 0.9 and before kept no such list; there the numbers of one page could also go down again.
const PAST = 24;
const split = (k) => { const i = k.indexOf('/'); return { rev: +k.slice(0, i), wid: k.slice(i + 1) }; };
const pastOf = (o) => (o && Array.isArray(o.past) ? o.past.filter((k) => typeof k === 'string' && /^\d+\/./.test(k)).slice(0, PAST) : null);
/** The list for what replaces version v: that one, then what lay there before it. */
function line(v, ...before) {
  const last = new Map(v ? [[v.wid, v.rev]] : []);
  for (const k of before.flat()) if (k) { const o = split(k); if (!(last.get(o.wid) >= o.rev)) last.set(o.wid, o.rev); }
  return [...last].map(([wid, rev]) => rev + '/' + wid).slice(0, PAST);
}
/** Is version v (with its own list) among them, or a later one of the same page? */
const holds = (list, v, own) => !!list && list.some((k) => { const o = split(k); return o.wid === v.wid && (own ? o.rev >= v.rev : o.rev === v.rev); });
/**
 * How does copy a stand to copy b of the same place? 'same' | 'on': it goes on from b | 'back': b goes on from it | 'apart': both go on
 * from the same one, and neither has seen the other | '': the lists do not tell (there is none, or it is too long ago).
 */
function relate(a, aPast, b, bPast) {
  if (same(a, b)) return 'same';
  if (holds(aPast, b, bPast)) return 'on';
  if (holds(bPast, a, aPast)) return 'back';
  if (!aPast || !bPast) return '';
  const who = new Set([a.wid, ...aPast.map((k) => split(k).wid)]);
  return [b.wid, ...bPast.map((k) => split(k).wid)].some((w) => who.has(w)) ? 'apart' : '';
}
const baseOf = (p) => { const c = p && p.sync && p.sync.cloud; return c && c.wid ? { rev: c.rev | 0, wid: String(c.wid), past: pastOf(c) } : null; };
// Until the cloud has shown that it keeps a guest's save there is none for him: it is neither in sync nor broken.
const status = (st, msg) => { if (!proven && st !== 'connecting') st = 'off'; G.cloud = msg ? { status: st, at: Date.now(), msg } : { status: st, at: Date.now() }; };
// A copy saved at the start of a raid by a device that may still be playing it: a raid lasts 15 minutes, the crossing to the atoll 25, and the tide half a one; the rest is for pauses.
const raidLive = (p) => !!(p && p.inRaid) && Date.now() - (p.inRaid.at || 0) < (p.inRaid.map === 'atoll' ? 35 : 25) * 60e3;
const summary = (p) => JSON.stringify([p.credits, p.xp, p.stats && p.stats.raids, p.stash && p.stash.items && p.stash.items.length]);

function readRaw() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
function readLocal() { try { const s = readRaw(); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
/** This page goes on from the save on this device as it is now (p); both: and from its own as well. */
function hold(raw, p, both) {
  past = line(null, pastOf(p && p.sync), both ? line(heldVer, past) : []);
  held = raw; heldVer = ver(p); top = Math.max(top, (p && p.rev) | 0); rival = null;
}
function writeLocal(p) {
  const v = ver(p), was = same(v, heldVer) ? past : line(heldVer, past);   // the same version, noted once more with another cloud base, still replaces what it replaced
  p.sync = { ...p.sync, past: was };
  const s = JSON.stringify(p);
  top = Math.max(top, v.rev);
  try { localStorage.setItem(KEY, s); held = s; heldVer = v; past = was; G.kept = true; } catch (e) { G.kept = false; }
  return G.kept;
}

export function loadLocal() { const p = readLocal(); hold(readRaw(), p); return p; }
/**
 * This page goes on from p, which a newer version of the game has taken over from the page before it, not from the save on this device.
 * apart: that one holds something p has not seen, the player has to choose.
 */
export function goOnFrom(p, apart) {
  const raw = readRaw(), o = apart && readLocal();
  heldVer = ver(p); past = line(null, pastOf(p.sync));
  if (o) { held = null; rival = { raw, ver: ver(o), prof: o }; }
}
/** How does one copy of the save on this device stand to another? See relate(). */
export const standing = (a, b) => (ver(a) && ver(b) ? relate(ver(a), pastOf(a.sync), ver(b), pastOf(b.sync)) : '');

let seenRaw = null, seenRaid = 0;
/** When did the raid begin that the save on this device is in? 0: it is in none. */
export function storedRaid() {
  const raw = readRaw();
  if (raw !== seenRaw) { seenRaw = raw; const p = readLocal(); seenRaid = (p && p.inRaid && p.inRaid.at) || 0; }
  return seenRaid;
}

/** The same progress in both, whoever saved it and when? */
const bare = (p) => JSON.stringify({ ...p, rev: 0, wid: 0, savedAt: 0, sync: 0, body: p.body && { ...p.body, at: 0 } });
/** … and whatever he has set? (The copy in the cloud has no `sync`: with it the keys would stand in another order.) */
const played = ({ sync, settings, ...p }) => bare({ ...p, flags: { ...p.flags, callsign: 0 } });
/** Has another tab saved since this page last wrote or took over the copy on this device? Then neither may wipe out the other. */
function parted(p) {
  const raw = readRaw();
  if (!raw || raw === held) { rival = null; return false; }
  if (rival && rival.raw === raw) return true;
  let o = null;
  try { o = JSON.parse(raw); } catch (e) { /* not a save */ }
  const v = ver(o);
  if (v && standing(o, p) === 'back') { rival = null; return false; }     // this page goes on from it: a tab has written it once more in the same moment
  if (!v || same(v, ver(p)) || !hooks.hasProgress(o) || bare(o) === bare(p)) { hold(raw, v ? o : null, true); return false; }   // nothing is lost with it
  rival = { raw, ver: v, prof: o };
  top = Math.max(top, v.rev);
  return true;
}

/** Call once at boot with the profile in use: restores which cloud version it descends from, watches other tabs. */
export function attach(p) {
  cloudBase = baseOf(p);
  bootLegacy = !!p && !p.wid;
  if (typeof window === 'undefined') return;
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY || !e.newValue) return;
    try { adoptLocal(JSON.parse(e.newValue), e.newValue); } catch (err) { /* ignore */ }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    const raw = readRaw();
    if (raw && raw !== held) try { adoptLocal(JSON.parse(raw), raw); } catch (err) { /* ignore */ }
  });
}

/** Save the current profile now (local) and soon (cloud). Every call makes a new version. */
export function save(p = G.profile) {
  if (!p) return;
  const apart = parted(p);
  stamp(p);
  if (apart) { askTab(); return; }   // it stays in memory until the player has chosen
  writeLocal(p);
  schedule();
}

function stamp(p) {
  p.rev = Math.max(p.rev | 0, top) + 1;
  p.wid = SID;
  p.savedAt = Date.now();
  p.sync = { cloud: cloudBase, past: line(heldVer, past) };
}

/**
 * What he has set while nothing may be saved (a walk with others) goes into the copy on this device all the same, as the version that it is: it is
 * there if the page ends before the next save, and it is no second copy to choose from.
 */
export function keepHere(p = G.profile) { if (p && readRaw() === held) writeLocal(p); }

/** Page hiding: what has changed since goes into our own copy (what another page wrote is left alone), and a waiting cloud write goes out. */
export function flush() {
  const p = G.profile, raw = readRaw();
  if (p && !raw) writeLocal(p);
  else if (p && raw === held && p.wid === SID && JSON.stringify(p) !== raw) writeLocal(p);
  else if (G.kept == null) try { localStorage.setItem(KEY + '.try', '1'); localStorage.removeItem(KEY + '.try'); G.kept = true; } catch (e) { G.kept = false; }
  try { if (p && rival) sessionStorage.setItem(LEFT, JSON.stringify(p)); else sessionStorage.removeItem(LEFT); } catch (e) { /* storage blocked */ }
  if (timer) { clearTimeout(timer); timer = null; writeCloud(); }
}
/** What this tab had when it was loaded anew before the player had chosen between it and another tab. → the profile, once */
export function leftOpen() {
  try { const s = sessionStorage.getItem(LEFT); sessionStorage.removeItem(LEFT); return s ? JSON.parse(s) : null; } catch (e) { return null; }
}

function schedule(ms = 1200) {
  if (!ready || !docRef || pending || rival) return;
  clearTimeout(timer);
  timer = setTimeout(writeCloud, ms);
}

function setBase(v) {
  cloudBase = v ? { rev: v.rev, wid: v.wid, past: pastOf(v) } : null;
  const p = G.profile;
  if (!p) return;
  p.sync = { ...p.sync, cloud: cloudBase };
  if (readRaw() === held && p.wid === SID) writeLocal(p); // persist the base with our own copy only
}

function docOf(snap) {
  if (!snap || !snap.exists) return null;
  const d = snap.data() || {};
  if (typeof d.json !== 'string') return null;
  let prof = null;
  try { prof = JSON.parse(d.json); } catch (e) { return null; }
  if (!prof || typeof prof !== 'object') return null;
  return { ver: { ...ver(prof), past: pastOf(d) }, prof, savedAt: prof.savedAt || d.savedAt || 0 };
}

function cloudCopy(p) { const { sync, ...rest } = p; return rest; }

// What the platform answers a friend who may only look on: 'invalid_argument' to every write. The others say that the cloud is closed to him.
const FINAL = ['invalid_argument', 'not_granted', 'capability_disabled', 'capability_removed', 'revoked'];
/** Has the cloud ended for a guest with this error? No fault, and asking again changes nothing: for this visit it is left alone, the save lies on this device. */
function over(e) {
  if (!guest || !FINAL.includes(e && e.code)) return false;
  clearTimeout(timer); clearTimeout(retry);
  docRef = pending = timer = retry = null; pendingKind = '';
  ready = again = missed = false;
  try { if (unwatch) unwatch(); } catch (err) { /* it is closed anyway */ }
  unwatch = null;
  status('off');
  return true;
}

async function writeCloud() {
  timer = null;
  const p = G.profile, ref = docRef;
  if (!docRef || !ready || pending || rival || !p) return;
  if (writing) { again = true; return; }
  const V = ver(p);
  if (same(V, cloudBase) || !hooks.hasProgress(p)) return; // nothing new, or an untouched starter (never uploaded)
  writing = true;
  try {
    // Read the server copy right before writing: never overwrite a version this profile does not descend from.
    const snap = await ref.get();
    if (snap && snap.metadata && snap.metadata.fromCache) throw new Error('offline');
    const cur = docOf(snap);
    if (cur) proven = true;
    if (G.profile !== p || !same(ver(p), V)) { again = true; return; } // changed while reading: start over
    if (pending || !docRef) return;
    if (cur && same(cur.ver, V)) { setBase(cur.ver); status('ok'); return; }
    if (cur && cur.ver.wid !== SID && !same(cur.ver, cloudBase)) { writing = false; reconcile(cur); return; }
    const on = cur && (same(cur.ver, cloudBase) ? cloudBase : cur.ver), was = on ? line(on, on.past) : [];
    await ref.set({ v: 2, rev: V.rev, wid: V.wid, past: was, savedAt: p.savedAt || Date.now(), json: JSON.stringify(cloudCopy(p)) });
    setBase({ ...V, past: was });
    proven = true;
    if (docRef) status('ok');
  } catch (e) {
    if (!docRef || over(e)) return;
    status('error', String((e && (e.message || e.code)) || e));
    clearTimeout(retry);
    retry = setTimeout(() => schedule(0), 15000);
  } finally {
    writing = false;
    if (again) { again = false; schedule(300); }
    if (missed) { missed = false; docRef.get().then(heard, () => {}); }
  }
}

/** The cloud has answered, or holds something else than before. → did it tell anything? */
function heard(snap) {
  if (!docRef) return true;                                              // it has ended meanwhile (see `over`)
  if (!snap || (snap.metadata && snap.metadata.fromCache)) return false; // wait for the server, not the cache
  let cur = null;
  try { cur = docOf(snap); } catch (e) { cur = null; }
  if (writing) { if (cur && cur.ver.wid !== SID) missed = true; return true; } // our own copy is on its way: look again when it has arrived
  if (!ready || (cur && !proven)) { ready = true; proven = !guest || may || !!cur; status('ok'); }
  try { reconcile(cur); } catch (e) { status('error', String((e && e.message) || e)); }
  return true;
}

/** Decide what to do with a server copy of the save (cur: null when the cloud is empty). */
function reconcile(cur) {
  if (pendingKind === 'conflict') status('ok');
  pending = null; pendingKind = '';
  const p = G.profile;
  if (!p) return;
  const raw = cur && readRaw();
  if (raw && raw !== held) { pending = cur; pendingKind = 'wait'; return; } // first this device: another tab has gone on (resolvePending)
  if (!cur) { if (hooks.hasProgress(p)) schedule(); return; }               // empty cloud: upload real progress
  const V = ver(p);
  if (same(cur.ver, V)) { if (!same(cloudBase, V)) setBase(cur.ver); status('ok'); return; }      // whoever has brought it there: a write of this page that failed before is no fault any more
  if (cur.ver.wid === SID || same(cur.ver, cloudBase)) { if (!same(V, cloudBase)) schedule(); return; } // ours / unchanged
  if (holds(past, cur.ver, cur.ver.past) || (cloudBase && holds(cloudBase.past, cur.ver, cur.ver.past))) { onFrom(cur); return; }    // another tab of this device put it there: this profile goes on from it
  // The cloud holds a version this profile does not descend from.
  if (hooks.saw) hooks.saw(p, cur.prof);
  const mine = hooks.hasProgress(p), theirs = hooks.hasProgress(cur.prof);
  if (!theirs) { setBase(cur.ver); if (mine) schedule(); return; }         // an untouched starter never wins
  const crossed = !!cloudBase && relate(cur.ver, cur.ver.past, cloudBase, cloudBase.past) === 'apart';   // ours was there, and is wiped out
  if (!mine || (cloudBase && same(V, cloudBase) && !crossed)) {             // nothing unsaved here: take the newer copy,
    if (raidLive(cur.prof)) { pending = cur; pendingKind = 'raid'; return; } // but not a raid still running elsewhere:
    take(cur); return;                                                      // its result follows (re-checked from the hub)
  }
  if (!cloudBase && summary(p) === summary(cur.prof)) { setBase(cur.ver); schedule(); return; } // same progress (older client)
  if (!cloudBase && bootLegacy && !cur.prof.wid) {                         // both from older versions: newer copy wins as before
    if ((cur.savedAt || 0) > (p.savedAt || 0) + 1000) take(cur); else { setBase(cur.ver); schedule(); }
    return;
  }
  if (played(p) === played(cur.prof)) { onFrom(cur); return; }              // only what he has set is different (on two devices, after the same walk): nothing is lost with either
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
  if (np) {
    np.sync = { cloud: cloudBase };
    if (changed) { past = line(heldVer, past); heldVer = cur.ver; save(np); } else writeLocal(np);   // what is saved goes on from both, the one that lay here and the one from the cloud
  }
  status('ok');
}

let changed = false;                     // the player has chosen, but the other copy was not the one he saw any more
async function ask() {
  if (asking || !pending || !hooks.conflict || !hooks.canAdopt()) return;
  asking = true;
  let said = null;
  try { said = await hooks.conflict(G.profile, () => pending && pending.prof, false, changed); } catch (e) { said = null; }
  asking = changed = false;
  const cur = pending, raw = readRaw();
  if (!cur || !said) return; // unanswered: asked again later (resolvePending)
  if (raw && raw !== held) return; // another tab has gone on while the question was open: that one first, then the cloud is looked at anew (resolvePending)
  if (!same(ver(said.of), cur.ver)) { changed = true; ask(); return; }
  if (said.choice === 'remote') take(cur);
  else keepLocal(); // keep this device's copy: overwrite the cloud
}

/** Keep this device's profile over the waiting cloud copy (the cloud is overwritten on the next write). */
export function keepLocal() { if (pending) onFrom(pending); }
/** The profile goes on from this cloud copy, and from what it went on from before. */
function onFrom(cur) {
  pending = null; pendingKind = '';
  setBase({ ...cur.ver, past: cloudBase ? line(null, cur.ver.past, line(cloudBase, cloudBase.past)) : cur.ver.past });
  status('ok');
  schedule(0);
}

/** Another tab wrote localStorage (or we became visible): follow it unless this tab is mid-raid. */
function adoptLocal(other, raw) {
  const p = G.profile;
  const ov = ver(other), V = ver(p);
  if (!p || !ov || readRaw() !== raw) return;            // not a save, or already replaced by a newer write
  if (same(ov, V)) {                                     // the same copy, noted once more: the cloud has it now
    const base = baseOf(other);
    hold(raw, other);
    if (base && (!cloudBase || base.rev > cloudBase.rev)) cloudBase = base;
    return;
  }
  if (hooks.saw) hooks.saw(p, other);
  const how = standing(other, p), goesOn = how === 'on' || (!how && !rival && ov.rev > V.rev);
  if (goesOn) rival = null;                              // it holds all that this page has: an open question goes away
  if (G.raid) {                                                         // the result of our own raid meets that copy in save()
    if (hooks.raid) hooks.raid(other);
    if (G.raid && !p.inRaid && !goesOn) parted(p);                      // the result is saved already: ask as soon as its screen is left
    return;
  }
  if (!goesOn) {                                                        // it does not descend from what this page has: the player chooses
    const had = !!rival;
    if (parted(p)) askTab();
    else if (had || readRaw() !== held || !hooks.hasProgress(other)) { writeLocal(p); schedule(); }   // or it is an old or an empty one, and this one takes its place again
    return;
  }
  if (!hooks.canAdopt() && !(hooks.makeWay && hooks.makeWay())) return; // a dialog has to be answered first: resolvePending() comes back to it
  if (other.inRaid && hooks.away) { hooks.away(other); return; }       // that tab is in a raid: wait for its result
  follow(other, raw);
}

/** Go on from another tab's copy. */
function follow(other, raw) {
  if (!hooks.adopt) return;
  hold(raw, other);
  cloudBase = baseOf(other);
  const changed = hooks.adopt(other, 'tab');
  const np = G.profile;
  if (np) { np.sync = { cloud: cloudBase, past }; if (changed) save(np); else schedule(); }
}

/** Take over what is saved on this device now, whatever this page has. → the profile, or null when there is none */
export function takeLocal() {
  const raw = readRaw(), p = readLocal();
  if (p) follow(p, raw);
  return p && G.profile;
}

/** The save on this device has parted from the one of this page: the player keeps one of them. */
async function askTab() {
  if (asking || !rival || !hooks.conflict || !hooks.canAdopt()) return;
  asking = true;
  let said = null;
  try { said = await hooks.conflict(G.profile, () => rival && rival.prof, true, changed); } catch (e) { said = null; }
  asking = changed = false;
  const p = G.profile;
  if (!said || !rival) return;           // unanswered, or there is nothing to choose any more: see resolvePending
  if (!parted(p)) { writeLocal(p); schedule(); return; }
  const r = rival;
  if (!same(ver(said.of), r.ver)) { changed = true; askTab(); return; }
  if (said.choice === 'remote') {
    if (!hooks.canAdopt()) return;       // never under a running raid
    follow(r.prof, r.raw);
    if (G.profile.inRaid && hooks.away) hooks.away(G.profile);
    return;
  }
  // this one goes on in the place of the other, also in the cloud where the other has been already; a raid that runs there is over
  hold(r.raw, r.prof, true);
  if (r.prof.inRaid) p.cut = Math.max(p.cut || 0, r.prof.inRaid.at || 0);
  const base = baseOf(r.prof);
  if (base && (!cloudBase || base.rev > cloudBase.rev)) cloudBase = base;
  stamp(p);
  writeLocal(p);
  if (pending) reconcile(pending); else schedule(0);
}

/** Take up what had to wait: another tab's save first, then the cloud (call when back in the hub; cheap when there is nothing). */
export function resolvePending() {
  if (asking || !hooks.canAdopt()) return;
  const raw = readRaw();
  if (raw && raw !== held) {
    try { adoptLocal(JSON.parse(raw), raw); } catch (e) { hold(raw, null); /* not a save */ }
  } else if (rival) { rival = null; writeLocal(G.profile); schedule(); }   // there is nothing to choose any more: what had to wait is saved
  if (pending && !rival && hooks.canAdopt()) reconcile(pending); // re-evaluate against the current profile: a raid may have changed it meanwhile
}
/** Must the player still choose between this page and another tab? (Nothing of this page is saved until then.) */
export const isParted = () => !!rival;
export const hasPending = () => !!pending;
/** '' | 'wait' | 'raid' | 'conflict' (see pendingKind). */
export const pendingState = () => (pending ? pendingKind : '');

/** Who is this? The platform always answers. Where it does not (a stand-in without these questions, a failure, a silence) all is as for the owner. */
async function meet(user) {
  const ask = (f, a) => new Promise((done) => {
    const t = setTimeout(done, 4000, null);
    new Promise((r) => r(user[f](a))).catch(() => null).then((v) => { clearTimeout(t); done(v); });
  });
  if (await ask('isOwner') !== false || await ask('canEdit') !== false) return;
  may = await ask('can', 'data.write') === true;                          // null: not told, as every guest is
  guest = true; proven = may || !!cloudBase;                              // what he has comes from a cloud: only its answer can say that it is empty
}

/**
 * Connect the per-person cloud save. Keeps listening for saves from other devices. Never throws.
 * h: { hasProgress(p), canAdopt(), saw(profile, other), adopt(profile, from), conflict(local, remote) } (see `hooks`).
 */
export async function initCloud(h = {}) {
  Object.assign(hooks, h);
  status('connecting');
  const [db, user] = await Promise.all([useCap('db'), useCap('user')]);
  if (!db || !user || typeof user.id !== 'function') { status('off'); return; }
  const met = meet(user);                                                 // alongside: it keeps nobody waiting
  let id = null;
  try { id = await user.id(); } catch (e) { id = null; }
  await met;
  if (!id) { status('off'); return; }
  try { docRef = db.doc('data/users/' + id + '/save'); } catch (e) { status('error'); return; }
  await new Promise((resolve) => {
    let settled = false;
    const settle = () => { if (!settled) { settled = true; clearTimeout(to); resolve(); } };
    const to = setTimeout(() => { if (!ready) status('error', 'timeout'); settle(); }, 10000);
    const onSnap = (snap) => { if (heard(snap)) settle(); };
    const fallback = () => { docRef.get().then(onSnap, (e) => { if (!over(e)) status('error'); settle(); }); };
    try {
      if (typeof docRef.onSnapshot === 'function') unwatch = docRef.onSnapshot(onSnap, (e) => { if (over(e)) settle(); else if (!ready) fallback(); else status('error', 'listen'); });
      else fallback();
    } catch (e) { status('error'); settle(); }
  });
}

export function resetLocal() { try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ } }
export const isCloudReady = () => ready;
