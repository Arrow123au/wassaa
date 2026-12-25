// The pass is a key, but has no cut for a door or safe. Only the stations of the atoll keep the four instruments.
import { table } from './row.js';

export const PASS = 'key_atoll';
const [pass] = table('key', `
  key_atoll | 遠凪のカードキー | 遠凪の鍵 | oa_pass #3f777e | 98000 | 6 | 四隅に船着き場の印。遠凪環礁へ渡るときに一度だけ使える。倉庫に置いたままでいい。 | kg=0.02 n=1
`);
pass.story = true;
pass.entry = 'atoll';

export const RELICS = [
  ...table('armor', `
    relic_chain | 錨打の環鎖胴 | 環鎖胴 | oa_chain #646e70 | 860000 | 7 | 沈んだ鎖を編み直した胸当て。肩で鳴る輪の一つに、かつての母港の名が残る。 | 3x3 map=atoll kg=14.8 tier=6 dur=156 spd=-13 mat=comp cov=belly,arms,legs,neck fx=aim:5,blast:22
  `),
  ...table('helmet', `
    relic_glass | 塩鏡の薄明兜 | 薄明兜 | oa_glass #839f99 | 810000 | 7 | 製塩炉で焼いた暗視用の曲面鏡。外からは、かぶった者の目に映る朝焼けしか見えない。 | 2x2 map=atoll kg=3.4 tier=6 dur=82 spd=-3 mat=titan face=1 hear=-8 sight=-5 nv=16 fx=clot:35,med:20
  `),
  ...table('rig', `
    relic_wire | 鳴線の織波帯 | 織波帯 | oa_wire #6d717d | 750000 | 7 | 拾った海鳴りを織り込んだ弾帯。指を掛けると次の弾倉が手のひらに滑り出す。 | 3x2 map=atoll kg=1.4 grid=6x4 spd=-1 rld=28 fx=quiet:16,swap:22
  `),
  ...table('backpack', `
    relic_well | 底鐘の帰潮嚢 | 帰潮嚢 | oa_well #576e77 | 780000 | 7 | 潜水鐘の浮き袋を仕立てた背負い袋。深い所から引き上げるほど、荷が軽くなる。 | 4x3 map=atoll kg=2.1 grid=6x8 spd=-1 load=-28 fx=stam:18,carry:3
  `),
];
export default [pass, ...RELICS];
