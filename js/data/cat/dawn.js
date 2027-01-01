// 暁級 (rarity 8): a gun, a charm and a bag, and nothing else, ever. And the splinters of the same lamp, which somebody can put together again.
// The splinter is given no price anybody would pay: it is worth what the last jobs make of it (js/data/story.js).
import { table } from './row.js';

export const SHARD = 'dawn_shard';
export const DAWN = [
  ...table('weapon', `
    dawn_gun | 黎明の灯台守 | 灯台守 | dw_gun #d9c9a4 #e8924f | 4800000 | 8 | 灯台の部品で組んだ一挺。薄明かりを集める照準を載せ、撃つたびに銃口から朝が漏れる。当たった者は霧の中でも隠れられない。 | 5x2 kg=3.9 cls=rifle cal=68 fam=kes mag=40 rpm=720 auto=1 acc=1.7 ctl=1.7 han=1.15 dmg=1.5 rng=1.5 rel=1.6 noi=0.9 tr=dawn nv=25
  `),
  ...table('charm', `
    dawn_lamp | 暁の羅針 | 暁羅針 | dw_lamp #e9c27c #f2876b | 4200000 | 8 | 針は北を指さない。持ち主が帰る方角だけを、沈む間際まで照らし続ける。 | 1x1 kg=0.2 once=rise fx=aim:10,hear:12,fog:18
  `),
  ...table('backpack', `
    dawn_bag | 夜明けの方舟 | 方舟 | dw_bag #c7ab7d #e7845c | 4500000 | 8 | 帆布と浮力材で縫った大袋。海に落ちても沈まず、持ち主が倒れた夜も、ひとりで家に帰ってくる。 | 4x4 kg=2.4 grid=7x8 spd=-1 load=-35 home=1 fx=carry:6,stam:22
  `, (x) => ({ home: x.home })),
];
export const SHARDS = table('valuable', `
  dawn_shard | 暁のかけら | 暁片 | dw_shard #f2c98a #e9785a | 15000 | 5 | 砕けた大灯台のレンズ。手の中だけが朝になる。買い取る者はいないが、集める者がいる。 | kg=0.04 cat=coll
`);
for (const d of SHARDS) d.story = true;   // never rolled from a tag: js/raid/dawn.js puts it into the red districts
for (const d of DAWN) d.dawn = true;
export default [...DAWN, ...SHARDS];
