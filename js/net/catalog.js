// Items on the line (docs/SYSTEMS.md §18). In a message an item is a number of 13 bits: its place in the catalogue (js/data/items.js), counted
// from 1, and 0 is nothing. Two pages mean the same by it as long as they have the same list, so the lobby compares listPrint() first.
import { ITEMS } from '../data/items.js';
import { fingerprint } from './codec.js';

const ids = Object.keys(ITEMS), places = new Map(ids.map((id, i) => [id, i + 1])), throws = ids.filter((id) => ITEMS[id].type === 'throw');
let print = '';
const idIn = (it) => (typeof it === 'string' ? it : it?.id);

/** The number of an item (or of its id); 0 for nothing and for what is not in the catalogue. */
export const numberOf = (it) => places.get(idIn(it)) || 0;
/** The id behind a number that has come over the line, or ''. Whether it is the right sort of thing is for the caller to look at. */
export const idOf = (n) => ids[n - 1] || '';
/** The same for what can be thrown, 8 bits, counted from 0; −1 for anything else. */
export const throwNumber = (it) => throws.indexOf(idIn(it));
export const throwOf = (n) => throws[n] || '';
/** A short sum over the whole catalogue: equal on both pages, or they do not play together. */
export const listPrint = () => print || (print = fingerprint(ids));
