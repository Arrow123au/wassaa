// 霧が晴れる日: the last chapter of the catalogue, one list per module. The order of the earlier catalogue is unchanged.
import DAWN from './cat/dawn.js';
import CHARMS from './cat/dawncharm.js';
import GEAR from './cat/dawngear.js';
import SLIPS from './cat/dawnslip.js';
import BOUNTY from './cat/dawnbounty.js';
import CASES from './cat/dawncase.js';
import PAGES from './cat/dawnpage.js';
import GUNS from './cat/dawnguns.js';
import PARTS from './cat/dawnparts.js';
import FIELD from './cat/dawnfield.js';
import GOODS from './cat/dawngoods.js';

export const DAYBREAK = Object.freeze([...DAWN, ...CHARMS, ...GEAR, ...SLIPS, ...BOUNTY, ...CASES, ...PAGES, ...GUNS, ...PARTS, ...FIELD, ...GOODS]);
