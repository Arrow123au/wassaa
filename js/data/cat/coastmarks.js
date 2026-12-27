// 沿岸市 — 72 items. See docs/CATALOG.md for columns and coast-specific fields.
import { coastTable } from '../coastrow.js';

export default [
  ...coastTable('valuable', `
    cs_chart_001 | 霧浜の西区図 | 霧西区図 | cs_chart.1 #927053 #82d3d5 *ship | 5840 | 3 | 北向きの工房で一つずつ仕上げる。霧浜の鍵付きの箱を9か所、地図に写す。 | kg=0.11 cat=doc map=port points=port_20,port_29,port_32,port_01,port_33,port_17,port_04,port_19,port_02
    cs_chart_002 | 潮見の西区図 | 潮西区図 | cs_chart.3 #6d7b92 #eb886b *wave | 5840 | 3 | 夜明けの船荷に紛れていた。潮見の鍵付きの箱を9か所、地図に写す。 | kg=0.11 cat=doc map=refinery points=refinery_23,refinery_02,refinery_29,refinery_32,refinery_21,refinery_01,refinery_22,refinery_20,refinery_33
    cs_chart_003 | 黒崎の西区図 | 黒西区図 | cs_chart.3 #6a7180 #c1e4be *anchor | 5840 | 3 | 油染みの荷札が古さを語る。黒崎の鍵付きの箱を9か所、地図に写す。 | kg=0.11 cat=doc map=shipyard points=shipyard_17,shipyard_36,shipyard_34,shipyard_16,shipyard_01,shipyard_02,shipyard_03,shipyard_18,shipyard_35
    cs_chart_004 | 鴎崎の西区図 | 鴎西区図 | cs_chart.7 #596985 #eae5ba *sun | 5480 | 3 | 油紙に包んで船で送る。鴎崎の鍵付きの箱を9か所、地図に写す。 | kg=0.11 cat=doc map=cape points=cape_01,cape_14,cape_27,cape_16,cape_29,cape_02,cape_28,cape_15,cape_17
    cs_chart_005 | 霧浜の西中区図 | 霧西中図 | cs_chart.14 #784b43 #d4e9f7 *key | 6440 | 3 | 時化で遅れていた荷の一つ。霧浜の鍵付きの箱を9か所、地図に写す。 | kg=0.11 cat=doc map=port points=port_30,port_18,port_03,port_21,port_31,port_12,port_06,port_07,port_24
    cs_chart_006 | 潮見の西中区図 | 潮西中図 | cs_chart.9 #657348 #a5d4ad *hex | 6200 | 3 | 出港前の船へ運ぶはずの品。潮見の鍵付きの箱を9か所、地図に写す。 | kg=0.11 cat=doc map=refinery points=refinery_03,refinery_30,refinery_31,refinery_12,refinery_15,refinery_35,refinery_36,refinery_09,refinery_10
    cs_chart_007 | 黒崎の西中区図 | 黒西中図 | cs_chart.10 #406498 #fae59f *star4 | 6560 | 3 | その昔、灯台行きの船に積まれた。黒崎の鍵付きの箱を9か所、地図に写す。 | kg=0.11 cat=doc map=shipyard points=shipyard_33,shipyard_11,shipyard_13,shipyard_31,shipyard_14,shipyard_04,shipyard_06,shipyard_28,shipyard_29
    cs_chart_008 | 鴎崎の西中区図 | 鴎西中図 | cs_chart.14 #465c67 #94cbc3 *sun | 6320 | 3 | 川を下って浜へ届く。鴎崎の鍵付きの箱を9か所、地図に写す。 | kg=0.11 cat=doc map=cape points=cape_03,cape_04,cape_18,cape_20,cape_05,cape_30,cape_32,cape_06,cape_19
    cs_chart_009 | 霧浜の東中区図 | 霧東中図 | cs_chart.22 #6d7b92 #94cbc3 *crane | 6920 | 3 | 倉の床板の下から出てきた。霧浜の鍵付きの箱を9か所、地図に写す。 | kg=0.11 cat=doc map=port points=port_34,port_09,port_26,port_08,port_27,port_13,port_10,port_25,port_28
    cs_chart_00a | 潮見の東中区図 | 潮東中図 | cs_chart.17 #835245 #79bdf1 *crane | 6680 | 3 | 倉の床板の下から出てきた。潮見の鍵付きの箱を9か所、地図に写す。 | kg=0.11 cat=doc map=refinery points=refinery_16,refinery_07,refinery_13,refinery_14,refinery_08,refinery_34,refinery_11,refinery_05,refinery_18
    cs_chart_00b | 黒崎の東中区図 | 黒東中図 | cs_chart.17 #784b43 #f59465 *flame | 6680 | 3 | 船の道具部屋で手入れされていた。黒崎の鍵付きの箱を9か所、地図に写す。 | kg=0.11 cat=doc map=shipyard points=shipyard_32,shipyard_15,shipyard_05,shipyard_30,shipyard_12,shipyard_07,shipyard_25,shipyard_23,shipyard_20
    cs_chart_00c | 鴎崎の東中区図 | 鴎東中図 | cs_chart.22 #6e627d #a5d4ad *fish | 6560 | 3 | 潮が引いた時だけ開く工房から来た。鴎崎の鍵付きの箱を9か所、地図に写す。 | kg=0.11 cat=doc map=cape points=cape_07,cape_33,cape_22,cape_08,cape_31,cape_21,cape_12,cape_24,cape_34
    cs_chart_00d | 霧浜の東区図 | 霧東区図 | cs_chart.24 #6a7180 #deadaf *crab | 6800 | 3 | 桟橋で拾った品書きにも載っていた。霧浜の鍵付きの箱を9か所、地図に写す。 | kg=0.11 cat=doc map=port points=port_05,port_11,port_22,port_36,port_35,port_15,port_23,port_14,port_16
    cs_chart_00e | 潮見の東区図 | 潮東区図 | cs_chart.26 #497264 #a5d4ad *eye | 6560 | 3 | 港の決める検査を通った品。潮見の鍵付きの箱を9か所、地図に写す。 | kg=0.11 cat=doc map=refinery points=refinery_26,refinery_27,refinery_25,refinery_17,refinery_19,refinery_04,refinery_06,refinery_24,refinery_28
    cs_chart_00f | 黒崎の東区図 | 黒東区図 | cs_chart.24 #835245 #a5d4ad *star | 6560 | 3 | 一年越しに注文主へ届いた。黒崎の鍵付きの箱を9か所、地図に写す。 | kg=0.11 cat=doc map=shipyard points=shipyard_08,shipyard_10,shipyard_26,shipyard_24,shipyard_09,shipyard_19,shipyard_21,shipyard_22,shipyard_27
    cs_chart_00g | 鴎崎の東区図 | 鴎東区図 | cs_chart.26 #546567 #96d0d4 *tri | 6800 | 3 | 船から船へと渡り歩いた。鴎崎の鍵付きの箱を9か所、地図に写す。 | kg=0.11 cat=doc map=cape points=cape_23,cape_36,cape_09,cape_10,cape_11,cape_25,cape_13,cape_35,cape_26
    cs_chart_00h | 霧浜の危険区図 | 霧危険図 | cs_chart.34 #6a7180 #d9d5fe *anchor | 7640 | 3 | 油染みの荷札が古さを語る。霧浜の鍵付きの箱を9か所、地図に写す。 | kg=0.11 cat=doc map=port points=port_12,port_06,port_07,port_09,port_08,port_13,port_10,port_05,port_11
    cs_chart_00i | 潮見の危険区図 | 潮危険図 | cs_chart.37 #596985 #f59465 *flower | 6560 | 3 | 箱に出荷の日だけを打った。潮見の鍵付きの箱を6か所、地図に写す。 | kg=0.11 cat=doc map=refinery points=refinery_12,refinery_15,refinery_16,refinery_13,refinery_14,refinery_11
    cs_chart_00j | 黒崎の危険区図 | 黒危険図 | cs_chart.38 #835245 #eb886b *drop | 6200 | 3 | 旧い型を直して作った。黒崎の鍵付きの箱を5か所、地図に写す。 | kg=0.11 cat=doc map=shipyard points=shipyard_11,shipyard_13,shipyard_14,shipyard_15,shipyard_12
    cs_chart_00k | 鴎崎の危険区図 | 鴎危険図 | cs_chart.38 #835245 #e9ce88 *star4 | 6200 | 3 | 月に一便の小船で届く。鴎崎の鍵付きの箱を5か所、地図に写す。 | kg=0.11 cat=doc map=cape points=cape_12,cape_09,cape_10,cape_11,cape_13
    cs_chart_00l | 沿岸の渡り図 | 沿渡り図 | cs_chart.42 #935632 #a5d4ad *helm | 13400 | 4 | どの海岸でも向きが合う仕掛け。近くの鍵付きの箱を三つ、地図に写す。 | kg=0.22 cat=doc survey=near

    cs_scope_001 | 港外の手のひら文書針 | 小文書針 | cs_scope.5 #465c67 #d4e9f7 *sun | 1800 | 2 | 川を下って浜へ届く。持つと38m以内の書類棚が近い順に三つまで地図で分かる。 | kg=0.18 cat=elec 1x1 survey=file radius=38
    cs_scope_002 | 岩戸の手のひら工具針 | 小工具針 | cs_scope.15 #667776 #f59465 *mount | 1920 | 2 | 海霧の切れ間を縫って運び込んだ。持つと38m以内の工具箱が近い順に三つまで地図で分かる。 | kg=0.18 cat=elec 1x1 survey=tool radius=38
    cs_scope_003 | 鯨骨の手のひら銃庫針 | 小銃庫針 | cs_scope.17 #546567 #79bdf1 *flower | 2040 | 2 | 大橋の下の売店が取り寄せた。持つと38m以内の武器ケースが近い順に三つまで地図で分かる。 | kg=0.18 cat=elec 1x1 survey=weapon radius=38
    cs_scope_004 | 沖針の手のひら箱の目 | 小箱の目 | cs_scope.25 #655446 #f59465 *star | 2160 | 2 | 見本市でひときわ目を引いた。持つと38m以内の木箱が近い順に三つまで地図で分かる。 | kg=0.18 cat=elec 1x1 survey=crate radius=38
    cs_scope_005 | 南岸の手のひら救護針 | 小救護針 | cs_scope.36 #997050 #e5ae59 *cat | 2280 | 2 | 荷札には入港の印が二つ。持つと38m以内の医療棚が近い順に三つまで地図で分かる。 | kg=0.18 cat=elec 1x1 survey=med radius=38
    cs_scope_006 | 造船台の手のひら金庫針 | 小金庫針 | cs_scope.46 #997050 #82d3d5 *band | 2400 | 2 | 埠頭の仲買が押さえた品。持つと38m以内の金庫が近い順に三つまで地図で分かる。 | kg=0.18 cat=elec 1x1 survey=safe radius=38
    cs_scope_007 | 夕映の手のひら戸棚針 | 小戸棚針 | cs_scope.53 #88764a #c1e4be *note | 2520 | 2 | 引き揚げ船の整備班に好まれた。持つと38m以内のロッカーが近い順に三つまで地図で分かる。 | kg=0.18 cat=elec 1x1 survey=locker radius=38
    cs_scope_008 | 水鏡の手のひら鍵探し | 小鍵探し | cs_scope.62 #887158 #eae5ba *ship | 2640 | 2 | 北向きの工房で一つずつ仕上げる。持つと38m以内の鍵付きの箱が近い順に三つまで地図で分かる。 | kg=0.18 cat=elec 1x1 survey=lock radius=38
    cs_scope_009 | 雲間の手のひら盤探し | 小盤探し | cs_scope.70 #7c5853 #fca34e *star4 | 2760 | 2 | その昔、灯台行きの船に積まれた。持つと38m以内の制御盤が近い順に三つまで地図で分かる。 | kg=0.18 cat=elec 1x1 survey=panel radius=38
    cs_scope_00a | 灰波の手のひら帰路盤 | 小帰路盤 | cs_scope.78 #546551 #eb886b *paw | 2880 | 2 | 浜の組合が数をそろえた。持つと38m以内の脱出地点が近い順に三つまで地図で分かる。 | kg=0.18 cat=elec 1x1 survey=out radius=38
    cs_scope_00b | 南岸の手のひら木箱針 | 小木箱針 | cs_scope.82 #717667 #f59465 *cat | 3000 | 2 | 荷札には入港の印が二つ。持つと38m以内の木箱とロッカーが近い順に三つまで地図で分かる。 | kg=0.18 cat=elec 1x1 survey=food radius=38
    cs_scope_00c | 千鳥の手のひら救出針 | 小救出針 | cs_scope.95 #497264 #deadaf *key | 3120 | 2 | 時化で遅れていた荷の一つ。持つと38m以内の遺体が近い順に三つまで地図で分かる。 | kg=0.18 cat=elec 1x1 survey=body radius=38
    cs_scope_00d | 灰島の手のひら支援針 | 小支援針 | cs_scope.96 #5a704e #d9d5fe *snow | 3240 | 2 | 木箱の内側に届け先の地図がある。持つと38m以内の医療棚と工具箱が近い順に三つまで地図で分かる。 | kg=0.18 cat=elec 1x1 survey=aid radius=38
    cs_scope_00e | 水脈の手のひら装備針 | 小装備針 | cs_scope.107 #353b45 #fae59f *crane | 3360 | 3 | 新しい包み紙の端に潮の跡。持つと38m以内の武器ケースとロッカーが近い順に三つまで地図で分かる。 | kg=0.18 cat=elec 1x1 survey=gear radius=38
    cs_scope_00f | 岩戸の手のひら財貨針 | 小財貨針 | cs_scope.113 #6d7b92 #e5ae59 *mount | 3480 | 3 | 海霧の切れ間を縫って運び込んだ。持つと38m以内の金庫と書類棚が近い順に三つまで地図で分かる。 | kg=0.18 cat=elec 1x1 survey=case radius=38
    cs_scope_00g | 検潮の手のひら補給針 | 小補給針 | cs_scope.127 #935632 #eae5ba *sun | 3600 | 3 | 油紙に包んで船で送る。持つと38m以内の封鎖物資箱が地図で分かる。 | kg=0.18 cat=elec 1x1 survey=supply radius=38
    cs_scope_00h | 東浜の手のひら荷探し | 小荷探し | cs_scope.133 #655446 #c1e4be *ring | 3720 | 3 | 沖合の船団から届いた。持つと38m以内の残った箱が近い順に三つまで地図で分かる。 | kg=0.18 cat=elec 1x1 survey=any radius=38
    cs_scope_00i | 雨宿りの携帯文書針 | 中文書針 | cs_scope.1 #7e7261 #deadaf *bolt | 5250 | 3 | 入江の奥の工場で作られる。持つと68m以内の書類棚が近い順に三つまで地図で分かる。 | kg=0.48 cat=elec 1x1 survey=file radius=68
    cs_scope_00j | 潮待ちの携帯工具針 | 中工具針 | cs_scope.13 #5b7374 #c1e4be *crab | 5370 | 3 | 桟橋で拾った品書きにも載っていた。持つと68m以内の工具箱が近い順に三つまで地図で分かる。 | kg=0.48 cat=elec 1x1 survey=tool radius=68
    cs_scope_00k | 明け浜の携帯銃庫針 | 中銃庫針 | cs_scope.19 #6e627d #d9d5fe *tri | 5490 | 3 | 船から船へと渡り歩いた。持つと68m以内の武器ケースが近い順に三つまで地図で分かる。 | kg=0.48 cat=elec 1x1 survey=weapon radius=68
    cs_scope_00l | 水車の携帯箱の目 | 中箱の目 | cs_scope.31 #425262 #94cbc3 *quarter | 5610 | 3 | 届け先の名だけ塩で消えた。持つと68m以内の木箱が近い順に三つまで地図で分かる。 | kg=0.48 cat=elec 1x1 survey=crate radius=68
    cs_scope_00m | 残月の携帯救護針 | 中救護針 | cs_scope.39 #546551 #79bdf1 *hex | 5730 | 3 | 出港前の船へ運ぶはずの品。持つと68m以内の医療棚が近い順に三つまで地図で分かる。 | kg=0.48 cat=elec 1x1 survey=med radius=68
    cs_scope_00n | 小潮の携帯金庫針 | 中金庫針 | cs_scope.45 #6e627d #96d0d4 *shield | 5850 | 3 | 運び手は渡し賃をこれで払った。持つと68m以内の金庫が近い順に三つまで地図で分かる。 | kg=0.48 cat=elec 1x1 survey=safe radius=68
    cs_scope_00o | 藍島の携帯戸棚針 | 中戸棚針 | cs_scope.54 #346b77 #eae5ba *fish | 5970 | 3 | 代金は港を出た時に払う約束だった。持つと68m以内のロッカーが近い順に三つまで地図で分かる。 | kg=0.48 cat=elec 1x1 survey=locker radius=68
    cs_scope_00p | 渡り瀬の携帯鍵探し | 中鍵探し | cs_scope.62 #967f64 #79bdf1 *flower | 6090 | 3 | 箱に出荷の日だけを打った。持つと68m以内の鍵付きの箱が近い順に三つまで地図で分かる。 | kg=0.48 cat=elec 1x1 survey=lock radius=68
    cs_scope_00q | 水脈の携帯盤探し | 中盤探し | cs_scope.66 #667776 #94cbc3 *crane | 6210 | 3 | 新しい包み紙の端に潮の跡。持つと68m以内の制御盤が近い順に三つまで地図で分かる。 | kg=0.48 cat=elec 1x1 survey=panel radius=68
    cs_scope_00r | 鯨骨の携帯帰路盤 | 中帰路盤 | cs_scope.76 #465c67 #a5d4ad *flower | 6330 | 3 | 大橋の下の売店が取り寄せた。持つと68m以内の脱出地点が近い順に三つまで地図で分かる。 | kg=0.48 cat=elec 1x1 survey=out radius=68
    cs_scope_00s | 橋守の携帯木箱針 | 中木箱針 | cs_scope.82 #353b45 #e5ae59 *flame | 6450 | 3 | 波をかぶる職場からの注文品。持つと68m以内の木箱とロッカーが近い順に三つまで地図で分かる。 | kg=0.48 cat=elec 1x1 survey=food radius=68
    cs_scope_00t | 東浜の携帯救出針 | 中救出針 | cs_scope.94 #685b65 #fca34e *ring | 6570 | 3 | 沖合の船団から届いた。持つと68m以内の遺体が近い順に三つまで地図で分かる。 | kg=0.48 cat=elec 1x1 survey=body radius=68
    cs_scope_00u | 網倉の携帯支援針 | 中支援針 | cs_scope.96 #935632 #e9ce88 *helm | 6690 | 3 | 港の倉で整備した。持つと68m以内の医療棚と工具箱が近い順に三つまで地図で分かる。 | kg=0.48 cat=elec 1x1 survey=aid radius=68
    cs_scope_00v | 長浜の携帯装備針 | 中装備針 | cs_scope.109 #9c5549 #d4e9f7 *maple | 6810 | 3 | 係留索の切れ端で包んであった。持つと68m以内の武器ケースとロッカーが近い順に三つまで地図で分かる。 | kg=0.48 cat=elec 1x1 survey=gear radius=68
    cs_scope_00w | 岬風の携帯財貨針 | 中財貨針 | cs_scope.112 #596985 #d9d5fe *leaf | 6930 | 3 | 船の整備帳に受領の印がある。持つと68m以内の金庫と書類棚が近い順に三つまで地図で分かる。 | kg=0.48 cat=elec 1x1 survey=case radius=68
    cs_scope_00x | 潮待ちの携帯補給針 | 中補給針 | cs_scope.125 #655446 #c1e4be *crab | 7050 | 3 | 桟橋で拾った品書きにも載っていた。持つと68m以内の封鎖物資箱が地図で分かる。 | kg=0.48 cat=elec 1x1 survey=supply radius=68
    cs_scope_00y | 渡り瀬の携帯荷探し | 中荷探し | cs_scope.128 #5a704e #eae5ba *flower | 7170 | 3 | 箱に出荷の日だけを打った。持つと68m以内の残った箱が近い順に三つまで地図で分かる。 | kg=0.48 cat=elec 1x1 survey=any radius=68
    cs_scope_00z | 灰島の船載文書針 | 大文書針 | cs_scope.7 #596985 #82d3d5 *snow | 12400 | 4 | 木箱の内側に届け先の地図がある。持つと105m以内の書類棚が近い順に三つまで地図で分かる。 | kg=0.76 cat=elec 2x1 survey=file radius=105
    cs_scope_010 | 検潮の船載工具針 | 大工具針 | cs_scope.12 #967f64 #79bdf1 *sun | 12520 | 4 | 油紙に包んで船で送る。持つと105m以内の工具箱が近い順に三つまで地図で分かる。 | kg=0.76 cat=elec 2x1 survey=tool radius=105
    cs_scope_011 | 明け浜の船載銃庫針 | 大銃庫針 | cs_scope.23 #596985 #96d0d4 *tri | 12640 | 4 | 船から船へと渡り歩いた。持つと105m以内の武器ケースが近い順に三つまで地図で分かる。 | kg=0.76 cat=elec 2x1 survey=weapon radius=105
    cs_scope_012 | 浮き橋の船載箱の目 | 大箱の目 | cs_scope.30 #7c5853 #deadaf *drop | 12760 | 4 | 小島の工場の最後の出荷品。持つと105m以内の木箱が近い順に三つまで地図で分かる。 | kg=0.76 cat=elec 2x1 survey=crate radius=105
    cs_scope_013 | 水車の船載救護針 | 大救護針 | cs_scope.33 #425262 #94cbc3 *quarter | 12880 | 4 | 届け先の名だけ塩で消えた。持つと105m以内の医療棚が近い順に三つまで地図で分かる。 | kg=0.76 cat=elec 2x1 survey=med radius=105
    cs_scope_014 | 貝殻の船載金庫針 | 大金庫針 | cs_scope.41 #655446 #d4e9f7 *tower | 13000 | 4 | 積み荷には目印の白い糸が結ばれる。持つと105m以内の金庫が近い順に三つまで地図で分かる。 | kg=0.76 cat=elec 2x1 survey=safe radius=105
    cs_scope_015 | 水車の船載戸棚針 | 大戸棚針 | cs_scope.55 #657348 #d4e9f7 *quarter | 13120 | 4 | 届け先の名だけ塩で消えた。持つと105m以内のロッカーが近い順に三つまで地図で分かる。 | kg=0.76 cat=elec 2x1 survey=locker radius=105
    cs_scope_016 | 岬風の船載鍵探し | 大鍵探し | cs_scope.57 #967f64 #c1e4be *leaf | 13240 | 4 | 船の整備帳に受領の印がある。持つと105m以内の鍵付きの箱が近い順に三つまで地図で分かる。 | kg=0.76 cat=elec 2x1 survey=lock radius=105
    cs_scope_017 | 渡り瀬の船載盤探し | 大盤探し | cs_scope.70 #5a704e #eae5ba *flower | 13360 | 4 | 箱に出荷の日だけを打った。持つと105m以内の制御盤が近い順に三つまで地図で分かる。 | kg=0.76 cat=elec 2x1 survey=panel radius=105
    cs_scope_018 | 銀笛の船載帰路盤 | 大帰路盤 | cs_scope.74 #887158 #f59465 *wave | 13480 | 4 | あの夜、波止場に残された一品。持つと105m以内の脱出地点が近い順に三つまで地図で分かる。 | kg=0.76 cat=elec 2x1 survey=out radius=105
    cs_scope_019 | 沖針の船載木箱針 | 大木箱針 | cs_scope.84 #927053 #82d3d5 *star | 13600 | 4 | 見本市でひときわ目を引いた。持つと105m以内の木箱とロッカーが近い順に三つまで地図で分かる。 | kg=0.76 cat=elec 2x1 survey=food radius=105
    cs_scope_01a | 沖針の船載救出針 | 大救出針 | cs_scope.90 #346b77 #eae5ba *star | 13720 | 4 | 見本市でひときわ目を引いた。持つと105m以内の遺体が近い順に三つまで地図で分かる。 | kg=0.76 cat=elec 2x1 survey=body radius=105
    cs_scope_01b | 砂舟の船載支援針 | 大支援針 | cs_scope.100 #6d7b92 #eb886b *crane | 13840 | 4 | 倉の床板の下から出てきた。持つと105m以内の医療棚と工具箱が近い順に三つまで地図で分かる。 | kg=0.76 cat=elec 2x1 survey=aid radius=105
    cs_scope_01c | 小潮の船載装備針 | 大装備針 | cs_scope.106 #967f64 #96d0d4 *shield | 13960 | 4 | 運び手は渡し賃をこれで払った。持つと105m以内の武器ケースとロッカーが近い順に三つまで地図で分かる。 | kg=0.76 cat=elec 2x1 survey=gear radius=105
    cs_scope_01d | 朝凪の船載財貨針 | 大財貨針 | cs_scope.117 #6e627d #eae5ba *fish | 14080 | 4 | 潮が引いた時だけ開く工房から来た。持つと105m以内の金庫と書類棚が近い順に三つまで地図で分かる。 | kg=0.76 cat=elec 2x1 survey=case radius=105
    cs_scope_01e | 塩樽の船載補給針 | 大補給針 | cs_scope.125 #5b7374 #fae59f *maple | 14200 | 4 | 長旅の末に浜へ届いた。持つと105m以内の封鎖物資箱が地図で分かる。 | kg=0.76 cat=elec 2x1 survey=supply radius=105
    cs_scope_01f | 検潮の船載荷探し | 大荷探し | cs_scope.135 #967f64 #a5d4ad *sun | 14320 | 4 | 油紙に包んで船で送る。持つと105m以内の残った箱が近い順に三つまで地図で分かる。 | kg=0.76 cat=elec 2x1 survey=any radius=105
  `),
];
