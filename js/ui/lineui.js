// 回線を確かめる: the sheet of the line test (js/net/linetest.js). It runs while the sheet is open.
import { openLobby, joinNamed } from '../net/room.js';
import { LineTest, RATE, GOOD, deviceKind } from '../net/linetest.js';
import { esc } from '../core/util.js';
import { ph, tx } from './dialog.js';
import { sheet } from './kitui.js';

const VERDICT = { good: ['良い', 'これなら一緒に遊べる'], slow: ['遅い', '遊べるが、敵が遅れて動く'], shaky: ['不安定', '途切れるので、一緒に遊ぶのは難しい'], bad: ['遅すぎる', '一緒に遊ぶには向かない'] };
const clock = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

function row(o) {
  const v = VERDICT[o.verdict], state = o.gone ? 'いなくなった' : o.away ? '離席中' : v ? v[0] : '確かめている…';
  return '<div class="lnt-row' + (o.verdict ? ' ' + o.verdict : '') + '"><p class="lnt-who"><b>' + ph(o.device) + '</b>' + (o.guest ? '<span>招待した人</span>' : '') + '<i>' + ph(state) + '</i></p>' +
    '<dl><div><dt>往復</dt><dd><b class="num">' + (o.rtt ? o.rtt : '–') + '</b> ミリ秒</dd></div><div><dt>遅いとき</dt><dd><b class="num">' + (o.late ? o.late : '–') + '</b> ミリ秒</dd></div>' +
    '<div><dt>届いた数</dt><dd>毎秒 <b class="num">' + o.rate.toFixed(1) + '</b> 回</dd></div><div><dt>途切れ</dt><dd><b class="num">' + o.gaps + '</b> 回' + (o.gaps ? '（最長 ' + (o.worst / 1000).toFixed(1) + ' 秒）' : '') + '</dd></div></dl></div>';
}

/** Opens the sheet; resolves when it is closed. */
export async function showLine() {
  const s = sheet('<h3 class="dlg-title">' + ph('回線を確かめる') + '</h3><p class="dlg-sub">' + tx('一緒に遊べる回線かどうかを測る。もう1台の端末や、招待した人の端末でも、この画面を開く。') + '</p>' +
    '<div class="lnt scroll" aria-live="off"><p class="lnt-say" role="status">' + ph('つないでいる…') + '</p></div><div class="dlg-row"><button class="btn primary" type="button" data-close>閉じる</button></div>', { cls: 'line-dlg', label: '回線を確かめる' });
  if (!s.root) return;
  const box = s.root.querySelector('.lnt');
  let test = null, room = null, named = false, beat = 0, draw = 0, over = false;
  const show = (html) => { if (box.innerHTML !== html) box.innerHTML = html; };
  const barred = () => show('<p class="lnt-say" role="status">' + tx('この開き方では使えない。このゲームの持ち主に、Commenter（コメント可）で招待してもらい、claude.ai にログインして開く。') + '</p>');
  const paint = () => {
    if (test.dead === 'barred') { barred(); return; }
    const r = test.report(), all = r.others, most = Math.min(...all.map((o) => o.secs)), left = Math.ceil(GOOD.after - most);
    const say = r.dead ? '回線が切れた。ページを開き直す' : !all.length ? '相手を待っている…' : left > 0 ? '確かめている… 残り ' + left + ' 秒' : '開いているあいだ、確かめ続ける';
    show('<p class="lnt-say" role="status">' + ph(say) + '</p>' + all.map(row).join('') + all.filter((o) => VERDICT[o.verdict]).slice(0, 1).map((o) => '<p class="lnt-end ' + o.verdict + '">' + tx(VERDICT[o.verdict][1] + '。') + '</p>').join('') +
      '<p class="lnt-foot">' + esc(clock(r.secs)) + '　' + ph(named ? '専用の部屋' : '共用の部屋') + '</p>');
  };
  const away = () => { if (test) test.hide(document.hidden); };
  const end = () => { over = true; clearInterval(beat); clearInterval(draw); document.removeEventListener('visibilitychange', away); if (test) { test.stop(); Promise.resolve(named ? room.leave() : room.presence({ lt: null, n: null, d: null, b: null, e: null, x: null })).catch(() => {}); } };
  s.done.then(end);
  const slow = setTimeout(() => show('<p class="lnt-say" role="status">' + ph('つないでいる…') + '</p><p class="lnt-foot">' + tx('時間がかかっている。claude.ai にログインしているか、招待されて開いたかを確かめる。') + '</p>'), 8000);
  const lobby = await openLobby();
  clearTimeout(slow);
  if (over) return;
  if (!lobby) { barred(); await s.done; return; }
  ({ room, named } = await joinNamed(lobby, 'fogline-line'));
  test = new LineTest(room, () => performance.now(), deviceKind());
  if (over) { end(); return; }
  document.addEventListener('visibilitychange', away);
  beat = setInterval(() => test.send(), 1000 / RATE);
  draw = setInterval(paint, 500);
  paint();
  await s.done;
}
