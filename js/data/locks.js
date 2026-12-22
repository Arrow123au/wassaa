// FOGLINE — locked containers. 36 sites per map: [key slot, tile x, tile y] with the kind and the place as a comment.
// Each site has one key of its own in js/data/cat/keys.js (lock=port_01 ...). Without it the lock has to be forced, which
// takes time and is heard far away. Whatever stands behind a vault door is not on the list. Made by a script from the maps;
// tests/locks.test.mjs checks that every site is a container.
export const LOCKS = {
  port: [
    ['port_01', 9, 1],           // 霧浜団地 t1 ロッカー
    ['port_02', 19, 1],          // 霧浜団地 t1 木箱
    ['port_03', 29, 11],         // 霧浜団地 t1 書類棚
    ['port_04', 16, 16],         // 霧浜団地 t1 工具箱
    ['port_05', 78, 1],          // 旧検疫本部 t3 ロッカー
    ['port_06', 42, 4],          // 旧検疫本部 t3 武器ケース
    ['port_07', 47, 17],         // 旧検疫本部 t3 書類棚
    ['port_08', 65, 17],         // 旧検疫本部 t3 医療棚
    ['port_09', 54, 24],         // 旧検疫本部 t3 金庫
    ['port_10', 72, 24],         // 旧検疫本部 t3 医療棚
    ['port_11', 79, 25],         // 旧検疫本部 t3 木箱
    ['port_12', 40, 28],         // 旧検疫本部 t3 工具箱
    ['port_13', 69, 28],         // 旧検疫本部 t3 武器ケース
    ['port_14', 106, 3],         // 貨物ヤード t2 工具箱
    ['port_15', 97, 10],         // 貨物ヤード t2 木箱
    ['port_16', 117, 22],        // 貨物ヤード t2 ロッカー
    ['port_17', 13, 27],         // 霧浜診療所 t2 医療棚
    ['port_18', 26, 30],         // 霧浜診療所 t2 木箱
    ['port_19', 16, 31],         // 霧浜診療所 t2 金庫
    ['port_20', 2, 33],          // 霧浜診療所 t2 書類棚
    ['port_21', 30, 38],         // 臨海公園 t1 木箱
    ['port_22', 89, 46],         // コンテナヤード t2 書類棚
    ['port_23', 100, 65],        // コンテナヤード t2 工具箱
    ['port_24', 47, 48],         // 港湾管理事務所 t2 書類棚
    ['port_25', 72, 48],         // 港湾管理事務所 t2 書類棚
    ['port_26', 58, 57],         // 港湾管理事務所 t2 金庫
    ['port_27', 65, 57],         // 港湾管理事務所 t2 木箱
    ['port_28', 72, 60],         // 港湾管理事務所 t2 ロッカー
    ['port_29', 3, 59],          // 旧魚市場 t1 木箱
    ['port_30', 25, 66],         // 旧魚市場 t1 書類棚
    ['port_31', 32, 66],         // 旧魚市場 t1 金庫
    ['port_32', 3, 68],          // 旧魚市場 t1 工具箱
    ['port_33', 10, 68],         // 旧魚市場 t1 ロッカー
    ['port_34', 48, 64],         // 中央埠頭 t1 ロッカー
    ['port_35', 95, 82],         // 東岸壁 t2 書類棚
    ['port_36', 92, 84],         // 東岸壁 t2 ロッカー
  ],
  refinery: [
    ['refinery_01', 20, 5],      // 貯蔵タンク群 t1 木箱
    ['refinery_02', 6, 15],      // 貯蔵タンク群 t1 工具箱
    ['refinery_03', 24, 17],     // 貯蔵タンク群 t1 工具箱
    ['refinery_04', 84, 6],      // フレア塔 t2 医療棚
    ['refinery_05', 68, 9],      // フレア塔 t2 工具箱
    ['refinery_06', 84, 12],     // フレア塔 t2 ロッカー
    ['refinery_07', 51, 7],      // 出荷場 t1 書類棚
    ['refinery_08', 57, 7],      // 出荷場 t1 ロッカー
    ['refinery_09', 39, 10],     // 出荷場 t1 医療棚
    ['refinery_10', 46, 18],     // 出荷場 t1 木箱
    ['refinery_11', 58, 26],     // 中央制御棟 t3 ロッカー
    ['refinery_12', 36, 30],     // 中央制御棟 t3 医療棚
    ['refinery_13', 52, 33],     // 中央制御棟 t3 武器ケース
    ['refinery_14', 53, 41],     // 中央制御棟 t3 医療棚
    ['refinery_15', 36, 45],     // 中央制御棟 t3 書類棚
    ['refinery_16', 48, 45],     // 中央制御棟 t3 ロッカー
    ['refinery_17', 80, 27],     // 冷却槽 t2 武器ケース
    ['refinery_18', 68, 29],     // 冷却槽 t2 工具箱
    ['refinery_19', 83, 43],     // 冷却槽 t2 医療棚
    ['refinery_20', 23, 32],     // 送油ポンプ室 t1 ロッカー
    ['refinery_21', 10, 35],     // 送油ポンプ室 t1 木箱
    ['refinery_22', 22, 36],     // 送油ポンプ室 t1 武器ケース
    ['refinery_23', 5, 47],      // 送油ポンプ室 t1 工具箱
    ['refinery_24', 90, 50],     // タンカー桟橋 t2 武器ケース
    ['refinery_25', 77, 55],     // タンカー桟橋 t2 金庫
    ['refinery_26', 71, 62],     // タンカー桟橋 t2 ロッカー
    ['refinery_27', 76, 62],     // タンカー桟橋 t2 書類棚
    ['refinery_28', 93, 62],     // タンカー桟橋 t2 木箱
    ['refinery_29', 9, 55],      // 整備工場 t2 工具箱
    ['refinery_30', 25, 55],     // 整備工場 t2 金庫
    ['refinery_31', 25, 61],     // 整備工場 t2 医療棚
    ['refinery_32', 9, 64],      // 整備工場 t2 ロッカー
    ['refinery_33', 23, 64],     // 整備工場 t2 書類棚
    ['refinery_34', 57, 57],     // 配管回廊 t1 木箱
    ['refinery_35', 36, 58],     // 配管回廊 t1 工具箱
    ['refinery_36', 37, 70],     // 配管回廊 t1 武器ケース
  ],
  shipyard: [
    ['shipyard_01', 17, 4],      // 鋼材置場 t1 木箱
    ['shipyard_02', 28, 15],     // 鋼材置場 t1 ロッカー
    ['shipyard_03', 28, 19],     // 鋼材置場 t1 書類棚
    ['shipyard_04', 41, 5],      // 資材搬入区 t1 ロッカー
    ['shipyard_05', 56, 5],      // 資材搬入区 t1 書類棚
    ['shipyard_06', 41, 11],     // 資材搬入区 t1 医療棚
    ['shipyard_07', 70, 5],      // 艤装工場 t2 医療棚
    ['shipyard_08', 79, 5],      // 艤装工場 t2 金庫
    ['shipyard_09', 85, 5],      // 艤装工場 t2 武器ケース
    ['shipyard_10', 79, 15],     // 艤装工場 t2 ロッカー
    ['shipyard_11', 36, 26],     // 船体組立棟 t3 医療棚
    ['shipyard_12', 60, 26],     // 船体組立棟 t3 武器ケース
    ['shipyard_13', 36, 41],     // 船体組立棟 t3 ロッカー
    ['shipyard_14', 40, 46],     // 船体組立棟 t3 医療棚
    ['shipyard_15', 55, 46],     // 船体組立棟 t3 書類棚
    ['shipyard_16', 16, 29],     // クレーン軌道 t2 武器ケース
    ['shipyard_17', 3, 31],      // クレーン軌道 t2 木箱
    ['shipyard_18', 28, 34],     // クレーン軌道 t2 ロッカー
    ['shipyard_19', 91, 31],     // 第一乾ドック t2 工具箱
    ['shipyard_20', 77, 35],     // 第一乾ドック t2 医療棚
    ['shipyard_21', 91, 44],     // 第一乾ドック t2 武器ケース
    ['shipyard_22', 99, 55],     // 艤装岸壁 t2 武器ケース
    ['shipyard_23', 76, 56],     // 艤装岸壁 t2 武器ケース
    ['shipyard_24', 83, 57],     // 艤装岸壁 t2 金庫
    ['shipyard_25', 71, 65],     // 艤装岸壁 t2 ロッカー
    ['shipyard_26', 80, 65],     // 艤装岸壁 t2 医療棚
    ['shipyard_27', 102, 65],    // 艤装岸壁 t2 工具箱
    ['shipyard_28', 47, 56],     // 塗装・溶接棟 t2 ロッカー
    ['shipyard_29', 51, 56],     // 塗装・溶接棟 t2 書類棚
    ['shipyard_30', 57, 56],     // 塗装・溶接棟 t2 金庫
    ['shipyard_31', 37, 65],     // 塗装・溶接棟 t2 医療棚
    ['shipyard_32', 52, 71],     // 塗装・溶接棟 t2 木箱
    ['shipyard_33', 32, 58],     // 南船台 t1 医療棚
    ['shipyard_34', 9, 61],      // 南船台 t1 工具箱
    ['shipyard_35', 28, 62],     // 南船台 t1 書類棚
    ['shipyard_36', 3, 69],      // 南船台 t1 ロッカー
  ],
};

/** lock id → { id, map, x, y } */
export const LOCK_BY_ID = Object.fromEntries(Object.entries(LOCKS).flatMap(([map, list]) => list.map(([id, x, y]) => [id, { id, map, x, y }])));
