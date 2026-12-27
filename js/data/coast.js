// 沿岸市. This order is shared by the field guide and the network catalogue.
import MOUNTS from './cat/coastmounts.js';
import KIT from './cat/coastkit.js';
import CASES from './cat/coastcases.js';
import MARKS from './cat/coastmarks.js';
import WINTER from './cat/coastwinter.js';

export const COAST = Object.freeze([...MOUNTS, ...KIT, ...CASES, ...MARKS, ...WINTER]);
