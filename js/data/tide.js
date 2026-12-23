// 潮の記憶. The order of the earlier catalogue is unchanged. Saves identify items by id.
import GUNS from './cat/tideguns.js';
import PARTS from './cat/tideparts.js';
import GEAR from './cat/tidegear.js';
import FIELD from './cat/tidefield.js';
import WORKS from './cat/tideworks.js';
import TOWN from './cat/tidetown.js';
import RARE from './cat/tiderare.js';

export const TIDE = Object.freeze([
  ...GUNS,
  ...PARTS,
  ...GEAR,
  ...FIELD,
  ...WORKS,
  ...TOWN,
  ...RARE,
]);
