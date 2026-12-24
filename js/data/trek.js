// 渡りの支度 (docs/CODEX_ITEMS.md): one list per module, in the order in which they came. The order of the earlier catalogue is unchanged. Saves identify items by id.
import BOOK from './cat/trekbook.js';
import FIELD from './cat/trekfield.js';
import WEAR from './cat/trekwear.js';
import GUNS from './cat/trekguns.js';
import PARTS from './cat/trekparts.js';

export const TREK = Object.freeze([...BOOK, ...FIELD, ...WEAR, ...GUNS, ...PARTS]);
