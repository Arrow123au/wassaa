// FOGLINE raid destinations. Map ids, not the definitions, are stored in the profile.
import port from './map_port.js';
import refinery from './map_refinery.js';

export const MAPS = { port, refinery };

/** Look up a destination, optionally restricting it to a runner's level. Old or invalid ids mean port. */
export function mapById(id, level = Infinity) {
  const map = typeof id === 'string' && Object.hasOwn(MAPS, id) ? MAPS[id] : port;
  return level >= (map.minLevel ?? 1) ? map : port;
}
