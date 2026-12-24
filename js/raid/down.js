// Down instead of dead (倒れる・助け起こす), in a real raid of several people (raid.co; docs/SYSTEMS.md §18). Alone nothing of this file ever runs. No DOM access.
//   Whoever has no hit points left lies on the ground as long as one of the others is up, and one of them can help him. What becomes of him is decided on his own
// page, as everything that is done to him; the others know from his state (ME.life 'down', ME.rest) that he lies there and for how long.
import { COOP } from '../config.js';

/** My own player has no hit points left (Raid.kill asks first). True: he goes down and lives; false: he is dead. */
export function goDown(raid, killer) { return false; }

/** Once a step, after the people have moved: the time of whoever lies there, and the work of whoever helps. */
export function updateDown(raid, dt) {}

/** Whom can I help up from here? As Raid.updateInteract has it: { type: 'help', obj: mate, d, label }, or null. */
export function helpTarget(raid) { return null; }
/** I begin to help him, or stop. */
export function startHelp(raid, mate) { return false; }

/** One of the others says that he has helped me up (event 'help' of js/net/codec.js). NOTHING that comes in is trusted: is he there, and can he have done it? */
export function helped(raid, by) { return false; }

/** s that I can still lie there, 0 if I do not. */
export const downLeft = (raid) => 0;
/** Of the time of one of the others, as it is shown: 0 … 1 */
export const downShare = (a) => (a.down ? Math.min(1, (a.rest || 0) / COOP.down.s) : 0);
