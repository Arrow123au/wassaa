// FOGLINE raid destinations. Map ids, not the definitions, are stored in the profile.
import port from './map_port.js';
import refinery from './map_refinery.js';
import shipyard from './map_shipyard.js';
import cape from './map_cape.js';

import atoll from './map_atoll.js';

// Only the four open shores have level unlocks, jobs, a radio, locked boxes and trial walks.
export const MAPS = { port, refinery, shipyard, cape };
export const DESTINATIONS = { ...MAPS, atoll };

/** Look up a destination, optionally restricting it to a runner's level. Old or invalid ids mean port. */
export function mapById(id, level = Infinity) {
  const map = typeof id === 'string' && Object.hasOwn(DESTINATIONS, id) ? DESTINATIONS[id] : port;
  return level >= (map.minLevel ?? 1) ? map : port;
}
