// 張り紙: the board beside Minato's door (core). Small requests that never run out, and the special ones a letter brings up (懸賞状,
// js/data/cat/dawnbounty.js). Pure data logic on a profile, no DOM.
//   p.board  { stamp: round and day of the last look, n: how many notices there have been, done: how many were finished and paid,
//              slots: [{ id, at, state, progress }] the ordinary ones, special: [the same] those from letters }
// A notice is nothing but its id: nt.<template>.<map>.<level>.<seed> or bw.<letter>. What it asks for and pays is worked out from that
// (noticeDef), so a save stays small, and a copy of it can be checked. Every other rule treats it like a request of the traders.
import { NOTICES } from '../data/notices.js';
import { LETTERS, letterNotice } from '../data/letters.js';
import { MAPS } from '../data/maps.js';
import { ALL_TASKS, TASK_BY_ID } from '../data/tasks.js';
import { makeRng } from '../core/util.js';
import { raidProgress } from './goals.js';
import { nextStep, storyPerk } from './campaign.js';

export const BOARD = { slots: 3, special: 3, stay: 6, letter: 5 };      // notices up at a time, letters under way at a time, rounds an untouched notice stays, a letter with every so many
const TEMPLATE = Object.fromEntries(NOTICES.map((t) => [t.id, t]));
const hash = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193); return h >>> 0; };
const roundOf = (p) => Math.max(0, p?.flags?.demand | 0);

export const newBoard = () => ({ stamp: '', n: 0, done: 0, slots: [], special: [] });

// ------------------------------------------------------------------ what a notice says
const between = ([a, b], t) => a + (b - a) * t;
const nearTo = (z, q) => Math.hypot(z.rect[0] + z.rect[2] / 2 - q.rect[0] - q.rect[2] / 2, z.rect[1] + z.rect[3] / 2 - q.rect[1] - q.rect[3] / 2);

function build(id) {
  const [, tid, mid, l, seed] = id.split('.'), T = Object.hasOwn(TEMPLATE, tid) && TEMPLATE[tid], map = Object.hasOwn(MAPS, mid) && MAPS[mid];
  const level = Number(l);
  if (!T || !map || !(level >= 1 && level <= 99) || !/^[0-9a-z]{1,7}$/.test(seed || '') || id.split('.').length !== 5) return null;
  const rng = makeRng(hash(id)), t = Math.min(1, (level - 1) / 19), goods = T.g.type === 'handover';
  const goal = { ...(goods ? null : { map: mid }), ...T.g, n: T.g.n ? Math.round(between(T.g.n, t)) : 1 };
  let zone = '';
  if (T.g.zones) {
    // the first anywhere but in the lair of the boss, the others the nearest to it: a way one can walk
    const calm = map.zones.filter((z) => z.tier < 3), first = rng.pick(calm);
    const list = [first, ...calm.filter((z) => z !== first).sort((a, b) => nearTo(a, first) - nearTo(b, first))].slice(0, T.g.zones);
    goal.zones = list.map((z) => z.id);
    zone = list.map((z) => z.name).join('と');
  }
  const far = goods ? 1 : { port: 1, refinery: 1.08, shipyard: 1.16, cape: 1.25 }[mid];
  return {
    id, kind: 'notice', giver: 'minato', by: T.by, name: T.name, minLevel: map.minLevel || 1, requires: [],
    desc: T.text.replaceAll('{map}', map.name).replaceAll('{zone}', zone).replaceAll('{n}', goal.n),
    goal, reward: { cr: Math.round(Math.min(6000, between(T.cr, t) * far * rng.range(0.94, 1.06)) / 100) * 100, xp: Math.round(between([150, 600], t) / 10) * 10, items: T.items },
  };
}

const known = new Map();
/** The notice behind an id, like a request of the traders (js/data/tasks.js) with by: who has pinned it, kind: 'notice' | 'bounty'; undefined for anything else. */
export function noticeDef(id) {
  if (typeof id !== 'string') return undefined;
  if (known.has(id)) return known.get(id);
  const d = id.startsWith('nt.') ? build(id) : id.startsWith('bw.') ? letterNotice(id.slice(3)) : null;
  if (!d) return undefined;
  if (known.size > 400) known.clear();
  known.set(id, d);
  return d;
}

// ------------------------------------------------------------------ what hangs on the board
const all = (p) => [...(p?.board?.special || []), ...(p?.board?.slots || [])];
export const noticeState = (p, id) => all(p).find((s) => s.id === id);
/** Everything that is up and not paid yet, the letters first: [{ def, state }] */
export const notices = (p) => all(p).filter((s) => s.state !== 'claimed' && s.state !== 'torn').map((s) => ({ def: noticeDef(s.id), state: s })).filter((e) => e.def);
/** Those that are worked on. */
export const openNotices = (p) => notices(p).filter((e) => e.state.state === 'active').map((e) => e.def);

/** Everything he works on, requests and notices alike. */
export const openWork = (p) => [...ALL_TASKS.filter((t) => p?.tasks?.[t.id]?.state === 'active'), ...openNotices(p)];
/** What he follows: his own choice (p.flags.track) as long as it is open, else the next step of the story; null when nothing is open. */
export function followed(p) {
  const id = p?.flags?.track, st = id && (Object.hasOwn(TASK_BY_ID, id) ? p.tasks?.[id] : noticeState(p, id));
  return st && (st.state === 'active' || st.state === 'done') ? TASK_BY_ID[id] || noticeDef(id) : nextStep(p);
}

/** How many ordinary notices hang at a time. */
export const boardSlots = (p) => BOARD.slots + storyPerk(p, 'board');

function draw(p, taken) {
  const level = Math.max(1, p.level || 1), b = p.board;
  const rng = makeRng((Math.imul((p.flags?.shop || 0) ^ 0x3b1d, 0x9e3779b1) ^ Math.imul(++b.n, 0x85ebca6b)) >>> 0);
  const shores = Object.values(MAPS).filter((m) => (m.minLevel || 1) <= level);
  const list = NOTICES.filter((T) => (T.lv || 1) <= level && !taken.has(T.id) && (T.g.type !== 'handover' || ![...taken].some((id) => TEMPLATE[id].g.cat && TEMPLATE[id].g.cat === T.g.cat)));
  // two of three ask him to go out: goods alone could be handed over from the shelf
  const goods = [...taken].filter((id) => TEMPLATE[id].g.type === 'handover').length, pick = list.filter((T) => (T.g.type === 'handover') === (!goods && rng.chance(0.55)));
  const T = rng.pick(pick.length ? pick : list);
  const map = rng.weighted(shores.map((m, i) => [m, i === shores.length - 1 ? 3 : 2]));
  taken.add(T.id);
  return { id: ['nt', T.id, map.id, Math.min(99, level), Math.floor(rng() * 1e6).toString(36)].join('.'), at: roundOf(p), state: 'active', progress: 0 };
}

const dayOf = (now) => Math.floor((now - new Date(now).getTimezoneOffset() * 60000) / 864e5);
/**
 * Look at the board: after every raid that counts for the shops, and on a new day, new notices hang where one was paid or torn off,
 * or where nobody has touched one for BOARD.stay rounds. Returns whether anything changed.
 */
export function renewBoard(p, now = Date.now()) {
  const b = p.board || (p.board = newBoard()), stamp = roundOf(p) + '.' + dayOf(now), want = boardSlots(p);
  if (b.stamp === stamp && b.slots.length >= want) return false;
  const turn = b.stamp !== stamp, round = roundOf(p);
  if (turn) {
    b.special = b.special.filter((s) => s.state !== 'claimed' && s.state !== 'torn');
    b.slots = b.slots.filter((s) => s.state === 'done' || (s.state === 'active' && (s.progress > 0 || round - s.at < BOARD.stay)));
  }
  const taken = new Set(b.slots.map((s) => s.id.split('.')[1]).filter((id) => TEMPLATE[id]));
  while (b.slots.length < want) b.slots.push(draw(p, taken));
  b.stamp = stamp;
  return true;
}

/** Take a notice down; the next raid brings another one. */
export function tearOff(p, id) {
  const s = noticeState(p, id);
  if (!s || s.state !== 'active') return { ok: false, msg: '' };
  s.state = 'torn';
  if (id.startsWith('bw.')) p.board.special = p.board.special.filter((q) => q !== s);
  return { ok: true, msg: id.startsWith('bw.') ? '懸賞の張り紙をはがした' : '張り紙をはがした。次の出撃のあと、新しい1枚が出る' };
}

/** How many more until somebody puts a letter with a price on something (js/data/letters.js) beside the pay. */
export const untilLetter = (p) => BOARD.letter - ((p.board?.done || 0) % BOARD.letter);
/** That letter, when this notice is the one: [[id, 1]] or []. For a shore that is open to him, seldom a rare one. */
export function letterWith(p, id) {
  if (!noticeState(p, id) || untilLetter(p) > 1) return [];
  const rng = makeRng((Math.imul((p.flags?.shop || 0) ^ 0x6c77, 0x9e3779b1) ^ Math.imul(p.board.done + 1, 0x85ebca6b)) >>> 0);
  return [[rng.weighted(Object.values(LETTERS).filter((d) => d.rarity <= 4 && (MAPS[d.bounty.goal.map].minLevel || 1) <= (p.level || 1)).map((d) => [d.id, 5 - d.rarity])), 1]];
}

/** A notice has been paid. */
export function noticeClaimed(p, id) {
  const b = p.board;
  b.done = (b.done || 0) + 1;
  if (id.startsWith('bw.')) b.special = b.special.filter((s) => s.id !== id);
}

/** What a raid has done for the notices; `done` gets the ids of those that are finished now. */
export function boardAfterRaid(p, result, done = []) {
  for (const { def: t, state: s } of notices(p)) {
    if (s.state !== 'active') continue;
    const n = raidProgress(t.goal, result, t.id);
    if (!n) continue;
    s.progress = Math.min(t.goal.n, (s.progress || 0) + n);
    if (s.progress >= t.goal.n) { s.state = 'done'; done.push(t.id); }
  }
}

// ------------------------------------------------------------------ letters
/**
 * Read a letter that lies in the grid `grid` (the stash or the kit, at home only): it is used up and its notice goes up. Returns { ok, msg, id }.
 */
export function readLetter(p, it, grid) {
  const L = it && Object.hasOwn(LETTERS, it.id) && LETTERS[it.id];
  if (!L || p.inRaid) return { ok: false, msg: '' };
  const id = 'bw.' + it.id, t = noticeDef(id), b = p.board || (p.board = newBoard());
  if (b.special.some((s) => s.id === id)) return { ok: false, msg: 'この懸賞は、もう張り出してある' };
  if (b.special.filter((s) => s.state !== 'claimed').length >= BOARD.special) return { ok: false, msg: '懸賞の張り紙は' + BOARD.special + '枚まで。先にどれかを片付けるか、はがす' };
  if ((p.level || 1) < t.minLevel) return { ok: false, msg: MAPS[t.goal.map].name + 'へ行けるようになってから読む（Lv ' + t.minLevel + ' から）' };
  const i = grid ? grid.items.findIndex((e) => e.it === it) : -1;
  if (i < 0) return { ok: false, msg: '' };
  if ((it.n || 1) > 1) it.n--; else grid.items.splice(i, 1);
  b.special.push({ id, at: roundOf(p), state: 'active', progress: 0 });
  return { ok: true, id, msg: '「' + t.name + '」を張り出した' };
}

// ------------------------------------------------------------------ old and damaged saves
const STATES = ['active', 'done', 'claimed', 'torn'];
export function mendBoard(p) {
  const b = p.board && typeof p.board === 'object' && !Array.isArray(p.board) ? p.board : (p.board = newBoard());
  const num = (v) => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
  b.stamp = typeof b.stamp === 'string' ? b.stamp : ''; b.n = num(b.n); b.done = num(b.done);
  const seen = new Set();
  for (const k of ['slots', 'special']) b[k] = (Array.isArray(b[k]) ? b[k] : []).filter((s) => {
    if (!s || typeof s !== 'object' || seen.has(s.id) || (k === 'special') !== String(s.id).startsWith('bw.') || !noticeDef(s.id)) return false;
    if (!STATES.includes(s.state)) s.state = 'active';
    s.at = num(s.at); s.progress = Math.min(num(s.progress), noticeDef(s.id).goal.n);
    return !!seen.add(s.id);
  }).slice(0, k === 'special' ? BOARD.special : BOARD.slots + 1);
  return b;
}
