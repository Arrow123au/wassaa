// The sealed crossing. Always show what is on the other shore and how to get there.
import { fmtTime } from '../core/util.js';
import { PASS, RELICS } from '../data/cat/atoll.js';
import { topOdds } from '../data/finds.js';
import { ATOLL, PASS_HINT, passCount, passage, RELIC_RATE, ward } from '../game/atoll.js';
import { commsIntel } from '../game/intel.js';
import { def } from '../game/itemutil.js';
import { WATCH } from '../raid/atoll.js';
import { itemImg, svg } from './kitui.js';
import { exitsHTML, minimapURL } from './mapui.js';
import { ph, tx } from './dialog.js';

/** How likely a 幻 is for somebody whose way leads through the red district: reckoned from what the boxes draw by. */
export function topRow(map) {
  const o = topOdds(map);
  return o ? '<div><dt>幻級以上</dt><dd>' + ph('赤い地区で|約' + o.red + '回に1回') + '</dd></div>' : '';
}

export function crossing(p, selected) {
  const have = passage(p);
  return '<button class="dp-gate' + (have ? ' pass' : '') + '" type="button" data-act="map" data-map="atoll" aria-pressed="' +
    (selected.id === ATOLL) + '" aria-label="遠凪環礁、最高難度、' + (have ? 'カードキーあり' : 'カードキーが必要') + '">' +
    '<span>遠凪<wbr>環礁</span><small>' + svg(have ? 'key' : 'lock') + (have ? '所持' : '要鍵') + '</small></button>';
}

export function atollBrief(p, m, tabs, wider) {
  const ci = commsIntel(p, m.id), l = p.loadout, n = passCount(p);
  const cover = ward(l), pass = def(PASS);
  const prizes = m.sectors.map((s, i) => {
    const gear = RELICS.find(d => d.id === 'relic_' + s.id), w = WATCH[s.id];
    return '<button class="at-reward" type="button" data-act="atollitem" data-id="' + gear.id + '" aria-label="' + s.boss + 'の秘宝級装備を見る">' +
      '<span class="at-pic r7">' + itemImg(gear, false, '', 64) + '</span><span class="at-enemy"><small>' +
      ph(['北西', '北東', '南東', '南西'][i] + '・|' + s.name) + '</small><b>' + ph(s.boss) + '</b><small>' +
      ph(w.skill + '・|' + w.hint) + '</small></span></button>';
  }).join('');
  return '<section class="panel dp-map at-brief" aria-label="出撃先">' + tabs +
    '<div class="at-pass' + (n ? ' ready' : '') + '">' + itemImg(pass, false, '', 62) + '<div><b>' +
    ph(n ? 'カードキー所持　' + n + '枚' : 'カードキーが必要') + '</b><p>' +
    tx(n ? '出撃で1枚使う。渡ったあとは中断しても戻らない。' : PASS_HINT) + '</p></div></div>' +
    '<div class="at-survey"><button type="button" class="dp-mapimg" data-act="bigmap" aria-label="地図を広げる"><img src="' +
      minimapURL(m) + '" alt="" draggable="false"><i class="dp-wider at-tr" aria-hidden="true">' + wider + '</i></button>' +
    '<dl class="dp-facts">' +
      '<div><dt>危険</dt><dd class="at-risk">最高難度</dd></div>' +
      '<div><dt>制限</dt><dd><b class="num">' + fmtTime(m.timeLimit) + '</b></dd></div>' +
      '<div><dt>天候</dt><dd>' + ph(ci.forecast.replace(/か(?=.+の見込み$)|の(?=見込み$)/g, '$&|')) + '</dd></div>' + topRow(m.id) +
      '<div><dt>秘宝級</dt><dd>' + ph('頭目1人につき|約' + Math.round(1 / RELIC_RATE) + '回に1回') + '</dd></div>' +
      (ci.commsLv ? '<div><dt>通信室</dt><dd>' + ph(ci.commsLv >= 2 ? '信号なし・|投下なし' : '信号なし') + '</dd></div>' : '') +
    '</dl></div>' +
    '<div class="dp-ex-wrap"><div class="dp-sub">脱出地点</div>' + exitsHTML(m) + '</div>' +
    '<div class="at-goal">' + tx('4人の頭目を好きな順で倒し、中央の潜水艇へ。床の予告から離れて攻撃をかわす。') + '</div>' +
    '<div class="at-label"><b>頭目と秘宝級装備</b><span>' + ph(cover ? '被ダメージ −' + cover + '%' : 'ここでのみ入手') + '</span></div>' +
    '<div class="at-list">' + prizes + '</div></section>';
}
