// A consignment hangs on the outside of a lid. Personal, like an investigation
// record. Neither lifting it nor leaving it opens the box or draws from the RNG.
import { RAID, TILE } from '../config.js';
import { emit } from '../core/events.js';
import { activeRelay } from '../game/relay.js';
import { diveTarget } from './dive.js';

function site(raid, [tx, ty]) {
  const box = raid.containers.find((c) => c.tx === tx && c.ty === ty && !c.lock);
  if (!box) return null;
  const to = [[1, 0], [-1, 0], [0, 1], [0, -1]]
    .filter(([x, y]) => raid.map.reachable(tx + x, ty + y))
    .map(([x, y]) => ({ x: box.x + x * TILE, y: box.y + y * TILE }))
    .sort((a, b) => Math.hypot(a.x - raid.player.x, a.y - raid.player.y) - Math.hypot(b.x - raid.player.x, b.y - raid.player.y))[0];
  return to && { box, to };
}

export function createRelay(raid) {
  const item = !raid.trial && activeRelay(raid.profile);
  if (!item || item.map !== raid.map.id) return null;
  const start = site(raid, item.pick), end = site(raid, item.drop);
  if (!start || !end || start.box === end.box) return null;
  if (raid.dive) raid.dive.tracking = false;
  return { item, step: 0, tracking: !raid.signal?.tracking, ...start, end };
}

// The route shares the investigation button until handoff. The investigation itself
// stays live and its own box, discoveries, clue and reporting continue as before.
export const guidePin = (raid) => raid?.relay?.box ? raid.relay : raid?.dive;
/** What has a pin on the chart and can be followed: the parcel, and beside it the investigation. */
export const guidePins = (raid) => [raid?.relay?.box && raid.relay, raid?.dive].filter((d) => diveTarget(d));

/** As far as the box itself can be reached (updateInteract): the first prompt at the lid is the one for the parcel. */
function atLid(raid, c) {
  const p = raid.player, x = Math.max(0, Math.abs(c.x - p.x) - TILE / 2), y = Math.max(0, Math.abs(c.y - p.y) - TILE / 2);
  return !p.dead && !p.down && Math.hypot(x, y) < RAID.interactRange - 8 && raid.los(p.x, p.y, c.x, c.y);
}

/** The same lid is still under the player's hand for one search. A ground roll
 * or a second rack must not silently take its place between the two taps. */
export function afterHandoff(raid) {
  const r = raid.relay, c = r.lid, p = raid.player;
  if (!c) return null;
  if (!atLid(raid, c)) { r.lid = null; return null; }
  return { type: 'container', obj: c, d: Math.hypot(c.x - p.x, c.y - p.y), label: c.name + 'を調べる' };
}

export function relayTarget(raid) {
  const r = raid.relay, p = raid.player;
  if (!r?.box || raid.state !== 'play' || !atLid(raid, r.box)) return null;
  const c = r.box;
  return { type: r.step ? 'deliver' : 'collect', obj: c, d: Math.hypot(c.x - p.x, c.y - p.y), label: !r.step ? '荷を受け取る' : r.item.disposal ? '処分箱に入れる' : '荷を届ける' };
}

export function handleRelay(raid, it) {
  const r = raid.relay, current = relayTarget(raid);
  if (!current || current.obj !== it.obj || current.type !== it.type || raid.looting || raid.helping || raid.unlocking) return false;
  r.lid = current.obj;
  raid.interactTarget = null;
  if (r.step === 0) {
    Object.assign(r, r.end, { step: 1 });
    emit('toast', { msg: r.item.name + 'を受け取った。' + r.item.to + 'へ', kind: 'good' });
  } else {
    if (raid.dive && r.tracking && !raid.dive.copied && !raid.dive.held && !raid.dive.left) raid.dive.tracking = true;
    Object.assign(r, { step: 2, box: null, to: null, tracking: false });
    emit('toast', { msg: (r.item.disposal ? '処分箱に入れた。' : '荷を届けた。') + '脱出して受取票を持ち帰ろう', kind: 'good' });
  }
  return true;
}
