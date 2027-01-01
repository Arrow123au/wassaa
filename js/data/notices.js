// 張り紙: the small requests the people of the town pin to the board. js/game/board.js draws three at a time from these and fills in
// the map, the district and the number; what they pay rises with the level. Nothing here asks for luck: every goal can be done in any raid
// on that map, and goods are always a whole kind of things.
//   g      the goal as in js/data/tasks.js; n: [at level 1, at level 20]; `zones: k`: k districts of the map are drawn
//   maps   where it can hang for (default: all four shores); lv: from which level; cr: [at level 1, at level 20]
//   {map} {zone} {n} stand for what was drawn
export const NOTICES = [
  // ---- somebody has to go
  { id: 'steps', by: '荷揚げ場の婆さん', name: '夜の足音', text: '毎晩、{map}のほうから足音がして眠れないんだよ。ストレイを{n}人、追い払っておくれ。', g: { type: 'kill', faction: 'stray', n: [3, 6] }, cr: [2200, 4200], items: [['bandage', 2]] },
  { id: 'scrap', by: '屑鉄屋の三男', name: '銅線どろぼう', text: '{map}に張ってた銅線を、また剥がされた。犯人はストレイだ。{n}人、懲らしめてくれ。', g: { type: 'kill', faction: 'stray', n: [4, 7] }, cr: [2400, 4400], items: [['j_wires', 2]] },
  { id: 'band', by: '名前のない紙', name: '白い腕章お断り', text: '{map}で腕章の連中に店を取られた。ウォーデンを{n}人。名は書けない。分かってくれ。', g: { type: 'kill', faction: 'warden', n: [1, 3] }, cr: [2800, 5200], items: [['a9_ap', 20]] },
  { id: 'rival', by: '運び屋組合', name: '割り込みの始末', text: '同業者に荷を横取りされた。場所は{map}。ライバルを{n}人、順番というものを教えてやってほしい。', g: { type: 'kill', faction: 'rival', n: [1, 2] }, cr: [2800, 5200], items: [['a556_fmj', 30]], lv: 2 },
  { id: 'pistolet', by: '射的屋の親父', name: '片手の的あて', text: 'うちの射的に文句があるなら、本物で見せてみな。{map}で、拳銃で{n}人だ。', g: { type: 'kill', wclass: 'pistol', n: [1, 3] }, cr: [2600, 4800], items: [['a9_ap', 20]], lv: 2 },
  { id: 'heads', by: '鉄兜を直す男', name: 'へこみの調べ', text: '割れ方の違う鉄兜を見て、次の一枚を打ちたい。{map}で頭を撃って{n}人。拾ってこなくていい、話だけ聞かせてくれ。', g: { type: 'kill', head: true, n: [1, 3] }, cr: [3000, 5400], items: [['a556_fmj', 30]], lv: 4 },
  { id: 'cans', by: '花火師の娘', name: '缶の音くらべ', text: '投げ物の音がどこまで響くか、屋根の上で聞いていたいの。{map}で、投げ物で{n}人。', g: { type: 'kill', wclass: 'throw', n: [1, 2] }, cr: [3000, 5400], items: [['th_frag_egg', 1]], lv: 4 },
  { id: 'anyone', by: '網元の倅', name: '浜の順番', text: '{map}が混みすぎて網も干せない。誰でもいい、{n}人ほど減らしてくれ。', g: { type: 'kill', n: [4, 7] }, cr: [2400, 4600], items: [['hemostat', 1]] },
  { id: 'fogkill', by: '夜番の若い衆', name: '白い晩の見回り', text: '霧の濃い日か夜になると、{map}で誰かが笛を吹く。気味が悪い。その日に{n}人、片付けてくれ。', g: { type: 'kill', when: ['heavy', 'night'], n: [2, 4] }, cr: [3000, 5600], items: [['medkit', 1]], lv: 3 },

  // ---- things somebody needs
  { id: 'kettle', by: '長屋の世話役', name: '足りない鍋釜', text: '家を出てきた人が三軒ぶん増えた。日用品を{n}点、どんな物でもありがたい。', g: { type: 'handover', cat: 'house', n: [2, 4] }, cr: [2200, 3600], items: [['v_canned', 2]] },
  { id: 'rags', by: '洗い張り屋', name: '雑巾にもなる', text: '穴のあいた布でも、洗って張れば包帯になる。衣類か布を{n}点。', g: { type: 'handover', cat: 'cloth', n: [2, 4] }, cr: [2200, 3800], items: [['bandage', 3]] },
  { id: 'nails', by: '屋根屋', name: '雨漏りの季節', text: '今夜も降るらしい。金物を{n}点。曲がった釘でも、叩けばまっすぐになる。', g: { type: 'handover', cat: 'hard', n: [2, 4] }, cr: [2200, 3800], items: [['j_bolts', 3]] },
  { id: 'boards', by: '大工の見習い', name: '踏み抜いた床', text: '親方の家の床を踏み抜いた。ばれる前に直したい。建材を{n}点、こっそり頼む。', g: { type: 'handover', cat: 'build', n: [2, 4] }, cr: [2300, 3900], items: [['j_tape', 1]] },
  { id: 'inked', by: '代筆屋', name: '手紙の代わり書き', text: '字の書けない人のぶんまで、毎日手紙を書いてる。事務用品を{n}点。短い鉛筆でもいい。', g: { type: 'handover', cat: 'office', n: [2, 4] }, cr: [2200, 3800], items: [['hemostat', 1]] },
  { id: 'toys', by: '子守りの姉さん', name: '泣きやまない', text: '雷が鳴るたびに、五人いっぺんに泣くの。玩具を{n}点。壊れていても、直して使うから。', g: { type: 'handover', cat: 'toy', n: [1, 3] }, cr: [2400, 4200], items: [['medkit', 1]] },
  { id: 'papers', by: '閉じた新聞社', name: '白い一面', text: '載せる記事がなくて、もう三日も白紙だ。文書を{n}点。古い紙ほど、話が詰まってる。', g: { type: 'handover', cat: 'doc', n: [2, 3] }, cr: [2600, 4600], items: [['hemostat', 1]] },
  { id: 'tackle', by: '岸壁の釣り人', name: '竿はあるんだ', text: '竿はある。時間もある。ないのは仕掛けだ。船具か漁具を{n}点、頼めるか。', g: { type: 'handover', cat: 'sea', n: [1, 3] }, cr: [2400, 4200], items: [['v_canned', 3]] },
  { id: 'spanner', by: '自転車屋', name: '貸した工具', text: '貸した工具は帰ってこない。人も、時々帰ってこない。工具を{n}点ほしい。', g: { type: 'handover', cat: 'tool', n: [1, 3] }, cr: [2600, 4800], items: [['j_bolts', 4]] },
  { id: 'wires', by: '電気屋の跡取り', name: '鳴らないラジオ', text: '直してくれと預かったラジオが十台。電子部品を{n}点あれば、半分は歌い出す。', g: { type: 'handover', cat: 'elec', n: [2, 3] }, cr: [2600, 4800], items: [['j_wires', 2]] },
  { id: 'clinic', by: 'ナギの助手', name: '棚の三段目', text: '先生は言わないけど、三段目がもう空なんです。医療器材を{n}点。ないしょで。', g: { type: 'handover', cat: 'medsup', n: [1, 3] }, cr: [2600, 4600], items: [['medkit', 1]] },
  { id: 'paint', by: '船の塗り師', name: '舟の名前', text: '塗り直す舟が二艘。どっちも名前が薄れて読めない。薬品か燃料を{n}点。うすめ液なら言うことなし。', g: { type: 'handover', cat: 'chem', n: [1, 3] }, cr: [2400, 4400], items: [['j_tape', 1]] },
  { id: 'gears', by: '時計塔の番人', name: '止まったままの二時', text: '時計塔が二時四十四分で止まったきりだ。産業部品を{n}点。動けば、腹の減る時間が分かる。', g: { type: 'handover', cat: 'ind', n: [1, 3] }, cr: [2600, 4800], items: [['j_valve', 1]], lv: 2 },
  { id: 'souvenir', by: '閉めた土産物屋', name: '棚がさみしい', text: '客は来ない。分かってる。でも棚が空だと、もっと来ない。土産を{n}点、並べさせてくれ。', g: { type: 'handover', cat: 'souv', n: [1, 3] }, cr: [2400, 4200], items: [['v_canned', 2]] },
  { id: 'hobby', by: '切手の先生', name: '授業の見本', text: '週に一度、子供に切手と貨幣の話をしている。収集品を{n}点貸して……いや、譲ってほしい。', g: { type: 'handover', cat: 'coll', n: [1, 3] }, cr: [2600, 4600], items: [['hemostat', 1]] },
  { id: 'ball', by: '草野球の捕手', name: 'あと一点', text: '球がない。正確に言うと、球も、棒も、板もない。運動用品を{n}点。', g: { type: 'handover', cat: 'sport', n: [1, 2] }, cr: [2600, 4600], items: [['bandage', 2]] },
  { id: 'bolts', by: '桟橋の修繕係', name: '抜けた板', text: '桟橋の板が抜けて、誰かが落ちるたびに笑い声がする。笑いごとじゃない。ボルトとナットを{n}点。', g: { type: 'handover', item: 'j_bolts', n: [4, 8] }, cr: [2600, 4200], items: [['j_tape', 1]] },
  { id: 'soup', by: '炊き出しの班長', name: '汁の具', text: '大鍋はある。湯も沸いた。具がない。サバ缶を{n}点、頼む。', g: { type: 'handover', item: 'v_canned', n: [3, 6] }, cr: [2600, 4600], items: [['medkit', 1]] },

  // ---- somebody cannot go himself
  { id: 'window', by: '二階の窓の人', name: '灯りが見えた', text: '{zone}に灯りが見えた気がする。誰かいるなら、いるって言ってほしい。見て、帰ってきてくれ。', g: { type: 'visit', zones: 1, home: true }, cr: [2200, 4000], items: [['bandage', 2]] },
  { id: 'flowers', by: '花屋だった人', name: '花の代わりに', text: '妻と最後に歩いたのが{zone}でね。もう花はない。行って、一分だけ立っていてくれないか。', g: { type: 'visit', zones: 1, stay: 60, home: true }, cr: [2800, 4800], items: [['hemostat', 2]] },
  { id: 'route', by: '郵便局の最後の一人', name: '配達区の確かめ', text: '{zone}を一度に回れるか知りたい。回れるなら、明日からまた配る。', g: { type: 'visit', zones: 2, home: true }, cr: [2800, 4800], items: [['medkit', 1]] },
  { id: 'survey', by: '測量の学生', name: '歩いて測る', text: '{zone}を続けて歩いて、帰ってきてください。時間は測っておきます。', g: { type: 'visit', zones: 2, home: true }, cr: [2800, 4800], items: [['medkit', 1]], lv: 2 },
  { id: 'rounds', by: '自警団の団長', name: '三つの角', text: '{zone}。この三つを一晩で回れた奴はまだいない。回れたら、団の飯を食わせてやる。', g: { type: 'visit', zones: 3, home: true }, cr: [3400, 6000], items: [['v_canned', 4]], lv: 5 },
  { id: 'rainwalk', by: '傘張りの男', name: '雨の日の試し', text: '新しい油紙を試したい。雨か夜の{zone}まで行って、濡れて帰ってきてくれ。', g: { type: 'visit', zones: 1, when: ['rain', 'night'], home: true }, cr: [2800, 5000], items: [['hemostat', 1]], lv: 2 },
  { id: 'sleeper', by: '眠れない人', name: '静かな道', text: '{zone}まで、誰も倒さずに行って帰れる道がありますか。あるなら、私も行けます。', g: { type: 'visit', zones: 1, peace: true, home: true }, cr: [3000, 5400], items: [['medkit', 1]], lv: 2 },

  // ---- how somebody comes home
  { id: 'hush', by: '赤ん坊の母', name: 'やっと寝た', text: 'やっと寝たところなんです。お願いだから{map}では、一発も撃たずに帰ってきて。', g: { type: 'extract', hush: true }, cr: [2800, 5000], items: [['bandage', 3]], lv: 2 },
  { id: 'gentle', by: '寺の小僧', name: '殺生の休み', text: '今日は和尚の命日です。{map}から、誰も倒さずに帰ってきてくれたら、鐘をひとつ突きます。', g: { type: 'extract', peace: true }, cr: [2800, 5000], items: [['hemostat', 1]], lv: 2 },
  { id: 'sprint', by: '賭けに負けた男', name: '八分の賭け', text: '{map}から八分で帰れる奴がいるって、大きく賭けちまった。頼む、いてくれ。', g: { type: 'extract', under: 8 }, cr: [2600, 4800], items: [['medkit', 1]] },
  { id: 'unhurt', by: '仕立て直しの婆さま', name: '穴のない上着', text: '穴のあいてない上着が一着、見たいんだよ。傷を六十までで{map}から帰っておいで。', g: { type: 'extract', whole: 60 }, cr: [2800, 5000], items: [['medkit', 1]], lv: 2 },
  { id: 'twice', by: '渡し場の帳面係', name: '往復の印', text: '帳面に往復の印がほしい。{map}から二度、無事に帰ってきてくれればいい。', g: { type: 'extract', n: [2, 2] }, cr: [3000, 5400], items: [['medkit', 1]] },
  { id: 'nightout', by: '星を数える子', name: '星のかわり', text: '夜か、霧の濃い日に{map}から帰ってきて。どれくらい暗かったか、教えてほしいの。', g: { type: 'extract', when: ['night', 'heavy'] }, cr: [2600, 4800], items: [['hemostat', 2]], lv: 2 },

  // ---- locks
  { id: 'lockers', by: '鍵をなくした人', name: 'どれかの錠', text: 'どこの錠だったか、もう思い出せない。{map}で{n}つ開けてみてくれ。その中にあると思うんだ。', g: { type: 'unlock', n: [1, 2] }, cr: [2800, 5400], items: [['tool_lock_crow', 1]], lv: 3 },
  { id: 'museum', by: '郷土資料館の館長', name: '閉じた展示室', text: '{map}に預けたままの展示品がある。錠を{n}つ。中身は見つけた人にあげますから、無事だったかだけ教えてください。', g: { type: 'unlock', n: [1, 2] }, cr: [2800, 5400], items: [['hemostat', 2]], lv: 3 },
];
