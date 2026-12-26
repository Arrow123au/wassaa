// The colour and the number of cuts on a key agree with those on the lock. Each belongs to a single room.
import { VAULTS } from '../vaults.js';
import { table } from './row.js';

const bits = [
  ['網元の鍵', '網元', '網干し場の南。干した網の数を毎朝数えた親方の鍵。', '#617888'],
  ['灯油番の鍵', '灯油', '赤灯台の南西。古い灯油のにおいが紫のひもに残る。', '#935076'],
  ['一等船室のカード', '一等船室', '新客船ターミナルの北側。最後の乗客が預けた荷物の引換証。', '#3e6d78'],
  ['配車台の鍵', '配車', '油送車庫の東岸。運転手が点呼を受けるたび、当番の手に渡った。', '#974832'],
  ['採水係の鍵', '採水', '排水処理池の北東。採った水の濁りを調べた小屋の印がある。', '#698479'],
  ['標準品のカード', '標準品', '品質試験所の北岸。試験の基準を決める見本を納めていた。', '#85503e'],
  ['検量所の鍵', '検量', '古鉄置場の東岸。金属を量る分銅の形をした重い鍵。', '#69768e'],
  ['試作船の鍵', '試作船', '試験水槽の西端。整備を終えた模型船をつないでいた鍵。', '#71644c'],
  ['原図庫のカード', '原図', '現図場の南西。船の形を板に写す前の、最初の図を保管した。', '#3e6576'],
  ['潮位係の鍵', '潮位', '検潮所の東端。青の塗料で、満潮時にも見えるようにしてある。', '#2c7b80'],
  ['船荷番の鍵', '船荷', '座礁した検疫船の東側。荷主に戻す品をより分けた場所に通じる。', '#796489'],
  ['診療録のカード', '診療録', '離れ病棟の西岸。退院した人の記録は、この先で封をした。', '#664355'],
];

export default Object.values(VAULTS).flat().map((v, i) => {
  const [name, short, line, tint] = bits[i];
  const icon = ['qv_pin', 'qv_fork', 'qv_chip'][v.grade - 1];
  const price = [8300, 14100, 20900][v.grade - 1] + Math.floor(i / 3) * 550;
  const [d] = table('key', [
    v.key, name, short, icon + '.' + Math.floor(i / 3) + ' ' + v.color + ' ' + tint,
    price, v.grade + 2, line, 'kg=' + (v.card ? 0.022 : (52 + i * 3) / 1000) + ' n=' + v.uses,
  ].join(' | '));
  d.vault = v.id;
  d.story = true;
  return d;
});
