// FOGLINE — 持ち味: what makes a gun a gun of its own. A weapon row names one (tr=…); the rules are in js/raid/traits.js and hold
// only in the hands of the runner: enemies carry the same guns without them. The item card, the lists and the search read
// the words here, the rules read the numbers, so that a card never promises something else than the gun does.
//
//   name   on the card and in lists, at most 6 characters
//   say    what it does, one line of at most 26 characters
//   auto   1: only for guns that fire on while the trigger is held
export const TRAITS = {
  first:  { name: '初弾必中', say: '1秒待てば、次の1発は散らない', wait: 1, k: 0.12 },
  rest:   { name: '据え撃ち', say: '立ち止まって撃つと、反動が半分になる', wait: 0.5, k: 0.5 },
  stride: { name: '走り撃ち', say: '歩きながら撃っても、狙いが散らない', k: 0.2 },
  ambush: { name: '不意打ち', say: '気づいていない敵には、威力が1.6倍', k: 1.6 },
  spin:   { name: '加速',     say: '撃ち続けるほど、連射が速くなる', step: 0.03, max: 0.36, auto: 1 },
  groove: { name: '尻上がり', say: '続けて撃つと、5発目から狙いが締まる', from: 4, k: 0.75, bloom: 0.35, auto: 1 },
  last:   { name: '残り火',   say: '弾倉の最後の2割は、威力が1.5倍', part: 0.2, k: 1.5 },
  thrift: { name: '弾惜しみ', say: '4発に1発は、弾が減らない', every: 4 },
  shove:  { name: '押し返し', say: '当てた敵がよろめき、狙いを乱す', s: 0.45, every: 1.2 },
  slow:   { name: '足止め',   say: '当てた敵の足が、2.5秒鈍る（頭目は半分）', s: 2.5, k: 0.55 },
  shred:  { name: '防具崩し', say: '敵の防具が、2倍早く傷む', k: 2 },
  gash:   { name: '深い傷',   say: '当てた敵が、出血しやすい', frag: 30 },
  trace:  { name: '曳き火',   say: '当てた敵が4秒間、霧や煙ごしに見える', s: 4 },
  bore:   { name: '撃ち抜き', say: '低い遮蔽と、1人目の敵を貫く', k: 0.65 },
  rico:   { name: '跳ね弾',   say: '弾が壁で1度だけ跳ね返る', k: 0.75 },
  near:   { name: '懐の一撃', say: '5 m 以内の敵には、威力が1.35倍', m: 5, k: 1.35 },
  far:    { name: '遠当て',   say: '14 m より遠い敵には、威力が1.3倍', m: 14, k: 1.3 },
  snap:   { name: '早抜き',   say: '半分の時間で構え、初弾が散らない', k: 0.45, s: 1, spread: 0.4 },
  topup:  { name: '継ぎ足し', say: '弾が残っているうちは、装填が速い', k: 0.55 },
  shell:  { name: '一発込め', say: '1発ずつ込め、途中でもすぐ撃てる', open: 0.35 },
  light:  { name: '身軽',     say: '手にしている間、足が速く息も続く', k: 1.07, drain: 0.8 },
  hush:   { name: '忍び足',   say: '装填の音が響かず、足音も小さくなる', k: 0.7 },
  sure:   { name: '不発知らず', say: '弾詰まりを起こさず、傷みも遅い', wear: 0.5 },
  steady: { name: '傷に強い', say: '腕の傷や息切れで、狙いが乱れない' },
  dawn:   { name: '夜明け',   say: '弾が低い遮蔽を越え、当てた敵は4秒間霧ごしに見える', s: 4 },   // the gun of the lighthouse, and only that one. It never jams, too: the card says so among the notes
  pin:    { name: '頭押さえ', say: '弾が近くをかすめた敵は、撃ち返せない', m: 1.5, s: 0.8, every: 1, auto: 1 },
  // the guns of 霧が晴れる日 (js/data/cat/dawnguns.js)
  chain:  { name: '重ね当て', say: '同じ敵に当て続けるほど、威力が上がる', step: 0.07, max: 0.42 },
  whole:  { name: '出ばな',   say: '無傷の敵への最初の1発は、威力が1.5倍', k: 1.5 },
  finish: { name: 'とどめ',   say: 'HPが3割を切った敵には、威力が1.6倍（頭目は1.3倍）', part: 0.3, k: 1.6 },
  beat:   { name: '拍子打ち', say: '4発に1発は、威力が1.7倍', every: 4, k: 1.7 },
  grudge: { name: '仕返し',   say: '撃たれてから4秒間、威力が1.35倍', s: 4, k: 1.35 },
  gloom:  { name: '霧慣れ',   say: '濃い霧と雨と夜は、散りも反動も6割', k: 0.6 },
  crouch: { name: '低い構え', say: '忍び足で撃つと、散りも反動も半分', k: 0.5 },
  spoil:  { name: '分捕り',   say: '敵を倒すと、撃った弾が弾倉の3割まで戻る', part: 0.3 },
};
/** The trait of a weapon definition, or null. */
export const traitOf = (d) => (d && d.tr && TRAITS[d.tr]) || null;
