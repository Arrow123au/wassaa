// The faces of the six traders: assets/<id>.webp (200×200, bust, light from the left).
import { TRADERS } from '../data/traders.js';

/** The face of a trader, as large as the box it is put into. The name stands beside it, so it says nothing to a screen reader. */
export function face(id, cls = '') {
  const who = TRADERS[id] ? id : 'minato';
  return '<img class="face ' + (cls ? cls + ' ' : '') + who + '" src="assets/' + who + '.webp" width="72" height="72" alt="" decoding="async" draggable="false">';
}
/** 港の仲介人。人物名は各画面の見出しで示す。 */
export const MINATO = face('minato');
