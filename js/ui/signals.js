// Shared radio journal, deploy banner and debrief. All saved IDs are resolved against local data.
import { esc } from '../core/util.js';
import { SIGNAL, TILE } from '../config.js';
import { STATIONS, RECORDINGS, archived, recordingsFor } from '../data/signals.js';
import { MAPS } from '../data/maps.js';
import { ITEMS } from '../data/items.js';
import { ATOLL } from '../game/atoll.js';
import { skillOf } from '../game/skills.js';
import { ph, tx } from './dialog.js';

const wave = '<svg class="sg-wave" viewBox="0 0 38 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">' +
  '<path d="M1 8v4m4-7v10m4-7v4m4-11v18m4-15v12m4-10v8m4-5v2m4-8v14m4-11v8m4-6v4"/></svg>';
const art = '<img src="assets/signal.webp" class="sg-art" alt="" draggable="false" decoding="async">';

export function signalTitle(profile) {
  if (profile?.flags?.map === ATOLL) return '<div class="ti-band">' + wave + '<span>遠凪環礁</span><b>信号なし</b><i aria-hidden="true"></i></div>';
  const st = STATIONS[profile?.flags?.map] || STATIONS.port;
  return '<div class="ti-band">' + wave + '<span>霧中通信</span>' +
    '<b class="num">' + st.frequency + ' MHz</b><i aria-hidden="true"></i></div>';
}

export function signalBanner(p, map) {
  const st = STATIONS[map.id];
  if (!st) return '';
  const n = archived(p, map.id).length, total = recordingsFor(map.id).length;
  const tracking = p.flags.trackSignal;
  return '<section class="sg-banner" aria-label="霧中通信">' + art +
    '<div class="sg-kicker">' + wave + '<b class="num">' + st.frequency + ' MHz</b><span>任意<span class="opt">目標</span></span></div>' +
    '<h3>霧中通信</h3><p>' + ph(n < total ? '受信中は敵に注意。通信箱を開けて脱出。' : '全記録を回収済み。通信箱に物資あり。') + '</p>' +
    '<div class="sg-actions"><button type="button" data-act="track" aria-pressed="' + tracking + '">' +
      (tracking ? '追跡中・解除' : '受信機を追う') + '</button>' +
      '<button type="button" data-act="journal">記録 ' + n + '/' + total + ' 〉</button></div>' +
  '</section>';
}

function stationLog(p, map, all) {
  const st = STATIONS[map], missing = MAPS[map].minLevel > p.level;
  const entries = recordingsFor(map);
  const collected = entries.filter((e) => all.includes(e));
  const cards = entries.map((e, i) => {
    const got = all.includes(e);
    const title = got ? esc(e.title) : '未回収';
    return '<li class="sg-entry' + (got ? ' found' : '') + '" data-recording="' + esc(e.id) + '">' +
      '<span class="num">' + (got ? e.time : '0' + (i + 1)) + '</span><b>' + title + '</b>' + (got ? '<p>' + tx(e.text) + '</p>' : wave) + '</li>';
  }).join('');
  return '<section class="sg-station">' +
    '<header><div><span class="num">' + st.frequency + ' MHz</span><h4>' + esc(st.name) + '</h4></div>' +
    '<b class="num">' + collected.length + ' / ' + entries.length + '</b></header>' +
    '<ol>' + cards + '</ol>' +
    '<footer>' + ph(missing ? 'Lv ' + MAPS[map].minLevel + ' で出撃先を解放' : '通信箱に|' + ITEMS[st.cargo].name + '|あり') +
      ph('連続依頼の報酬　|' + ITEMS[st.weapon].name) + '</footer>' +
  '</section>';
}

/**
 * ミナト answers in three steps: once the port and the refinery are complete (the ship came back), once the shipyard is too
 * (the man who stayed), and once the cape is as well (the man of the foghorn). Between the first two lines stands the
 * shipwright's knock from the recordings, three and two.
 */
function finale(all, full, portrait) {
  const hasMap = (m) => RECORDINGS.filter((r) => r.map === m).every((r) => all.includes(r));
  if (!(hasMap('port') && hasMap('refinery'))) return '';
  const yardDone = hasMap('shipyard');
  return '<section class="sg-finale" aria-label="ミナトの話"><div class="tr-emb">' + portrait + '</div><div><b>ミナト</b>' +
    '<p>' + tx('「あの船が戻った朝、俺は名簿を受け取った。最後の一行は、まだ名前の欄が空白だったよ。」') + '</p>' +
    (yardDone ? '<div class="sg-knock" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>' +
      '<p>' + tx('「名簿に載らなかった男が、もう一人いる。水門を押さえて残った棟梁だ。……今は真鍮の面をかぶって、誰も通さない。」') + '</p>' : '') +
    (full ? '<p>' + tx('「そして岬の灯を伏せ、産声を聞いてから、三つと二つの霧笛で水路を教えた男がいた。……あいつもまだ、あの灯台から降りてこない。」') + '</p>' : '') +
  '</div></section>';
}

export function signalJournal(p, portrait) {
  const all = archived(p), full = all.length === RECORDINGS.length;
  return '<section class="sg-journal" aria-label="無線記録">' +
    '<header class="sg-cover">' + art +
      '<div class="sg-kicker">' + wave + '霧中通信　無線記録 ' + all.length + ' / ' + RECORDINGS.length + '</div>' +
      '<h3>十三番船</h3><p>' + ph(full ? '封鎖の夜、四つの局が聞いた声。' : '封鎖の夜、名簿から消えた一隻の|行方を追う。') + '</p>' +
    '</header>' + finale(all, full, portrait) +
    (full ? '' : '<ol class="sg-how"><li><b>受信機を追う</b>' + ph('出撃前かレイド中の地図で|追跡を選ぶ。') + '</li>' +
      '<li><b>円内で' + Math.round(SIGNAL.duration * (1 + skillOf(p, 'ear', 'tune')) * 10) / 10 + '秒受信</b>' + ph('音が敵を呼ぶ。半径' + SIGNAL.radius / TILE + 'mを離れると中断。戻れば再開。') + '</li>' +
      '<li><b>通信箱を開けて脱出</b>' + ph('記録は自動で持ち帰る。物資は自分で拾う。') + '</li></ol>') +
    '<div class="sg-channels">' + Object.keys(STATIONS).map((map) => stationLog(p, map, all)).join('') + '</div>' +
  '</section>';
}

export function signalResult(p, result, applied) {
  const r = applied.recording;
  if (r) {
    const n = archived(p).length;
    return '<button type="button" class="sg-result" data-act="journal">' + wave +
      '<span><b>無線記録　' + n + '/' + RECORDINGS.length + '</b>' + ph('「' + r.title + '」を|読む') + '</span><span class="sg-go" aria-hidden="true">〉</span></button>';
  }
  if (result.recordingId && result.state !== 'extracted') {
    return '<p class="sg-result lost">' + wave + '<span><b>無線記録を失った</b>' + ph('次の出撃で|再び回収できる') + '</span></p>';
  }
  return '';
}
