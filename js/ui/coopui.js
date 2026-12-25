// 仲間と歩く: the row on the 出撃 tab, and the sheet in which people meet before a walk together. What is true and what may be done is decided in
// js/net/lobby.js; here it is asked four times a second, drawn, and handed the presses. The meeting outlives the sheet: a walk, or another dialog in
// its place, takes the sheet away and it comes back. Only closing it by hand, or 「部屋を出る」, leaves the room.
import { App } from '../core/app.js';
import { converting } from '../core/keys.js';
import { G } from '../core/state.js';
import { esc, fmtTime } from '../core/util.js';
import { VERSION } from '../config.js';
import { MAPS, DESTINATIONS } from '../data/maps.js';
import { ATOLL, passage, passCount } from '../game/atoll.js';
import { exitParticle } from '../data/tasks.js';
import { listPrint } from '../net/catalog.js';
import { cleanName, fingerprint } from '../net/codec.js';
import { GOOD, deviceKind } from '../net/linetest.js';
import { CALM, RATE } from '../net/link.js';
import { Lobby, MOST, NAMELESS } from '../net/lobby.js';
import { joinNamed, lineThere, openLobby } from '../net/room.js';
import { confirmDialog, modalOpen, noTwin, ph, tx } from './dialog.js';
import { inviteLine, pressInvite } from './inviteui.js';
import { isTouch, memo, setHTML, sheet, svg } from './kitui.js';

const BEAT = 250, TWICE = 400, SLOW = 8000;                      // ms: a look at the others; the second half of a double tap is no change of mind; the platform takes its time over the line
const ASIDE = 'aside';
const icon = (paths) => '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + paths + '</svg>';
const PEOPLE = icon('<circle cx="8.6" cy="8" r="3.4"/><path d="M2.6 19.6c0-3.7 2.6-6.1 6-6.1s6 2.4 6 6.1"/><path d="M15.4 4.9a3.4 3.4 0 0 1 0 6.2M17.6 13.9c2.4.8 3.8 2.9 3.8 5.7"/>');
const COPY = icon('<rect x="8.6" y="8.6" width="11.4" height="11.4" rx="1.8"/><path d="M15.4 8.4V5.8A1.8 1.8 0 0 0 13.6 4H5.8A1.8 1.8 0 0 0 4 5.8v7.8a1.8 1.8 0 0 0 1.8 1.8h2.6"/>');
const MORE = icon('<path d="M6 12h.1M12 12h.1M18 12h.1"/>');

/** The row on the 出撃 tab; '' where there can be no line to anybody. off: a raid is about to begin. */
export function coopRow(p, off = false) {
  if (!lineThere() && !G.dev) return '';
  const early = !p.stats.raids;
  return '<button type="button" class="nw dp-coop' + (early ? ' early' : '') + '" data-act="coop"' + (early || off ? ' disabled' : '') + '><span class="nw-ic">' + PEOPLE + '</span><span class="nw-tx"><b>' + ph('仲間と歩く') + '</b><small>' +
    (early ? ph('最初のレイドを終えると|使える') : ph('最大4人。|遠凪環礁のみ実戦')) + '</small></span>' + svg(early ? 'lock' : 'chevron') + '</button>';
}

let lobby = null, timer = 0, turn = 0;                           // the meeting; its beat; which opening of the line is still wanted
let s = null, shown = '', barred = false, late = false, leaving = false;     // the sheet, what is on it, whether there is no line, or it takes long, whether he is being asked if he means to leave
let walked = '', pressed = -Infinity, before = '', last = null;  // the map of the last walk; when he pressed something last, and what; what the last look showed
let copied = { at: -Infinity, ok: true, code: '' };              // when the invitation was copied last, whether that worked, and to which room. Said in the sheet: a toast lies under its dark

/** Milliseconds that never run backwards and go on while the device sleeps, which performance.now() does not do everywhere. */
const clock = (() => {
  let at = performance.now(), wall = Date.now(), t = 0;
  return () => { const a = performance.now(), w = Date.now(), d = a - at; t += w - wall > d + 2000 ? w - wall : d; at = a; wall = w; return t; };
})();

// ------------------------------------------------------------------ the sheet comes and goes
/** Opens the sheet, and only then asks for the line: the platform may want the player's word for it. */
export async function showCoop() {
  if (s) return;
  raise();
  if (lobby) return;
  const mine = ++turn, long = setTimeout(() => { if (mine === turn) { late = true; draw(); } }, SLOW), room = await openLobby();
  clearTimeout(long);
  if (mine !== turn) return;                                     // closed meanwhile
  if (!room) { barred = true; draw(); return; }
  const p = G.profile, maps = Object.keys(DESTINATIONS);
  try { lobby = new Lobby({
    lobby: room, join: (name) => joinNamed(room, name), now: clock, v: VERSION, h: listPrint(), d: [1, 3].includes(deviceKind()), name: callSign(),
    maps, live: ATOLL, open: maps.filter(id => p.level >= (DESTINATIONS[id].minLevel ?? 1)),
    tag: seed => fingerprint([String(seed), String(G.profile.flags.shop)]),
    hash: g => permits(g, g.seat) ? App.partyHash(g) : null, start: depart,
  }); } catch (e) { console.error('[coop]', e); barred = true; draw(); return; }
  timer = setInterval(beat, BEAT);
  document.addEventListener('visibilitychange', beat);
  beat();
}
function stop() {
  turn++; clearInterval(timer); document.removeEventListener('visibilitychange', beat);
  if (lobby) lobby.end();
  lobby = last = approval = null; leaving = false;
}

function raise() {
  const m = document.getElementById('modal');
  // In a room a tap on the dark is a slip, and Escape one step back: before the sheet hears of either
  const slip = (e) => { if (e.target === m && inRoom()) e.stopImmediatePropagation(); }, back = (e) => escape(e);
  m.addEventListener('click', slip, true); window.addEventListener('keydown', back, true);
  shown = ''; barred = late = false;
  const mine = s = sheet('<div class="co"></div>', { cls: 'coop', label: '仲間と歩く', click: press });
  s.root.addEventListener('keydown', (e) => {
    const f = e.target;
    if (e.key !== 'Enter' || f.tagName !== 'INPUT' || converting(e)) return;
    e.preventDefault(); f.blur();
    if (f.dataset.f === 'code') press({ dataset: { act: 'code' } });
  });
  s.root.addEventListener('change', (e) => { if (e.target.dataset.f === 'name') rename(e.target); });
  s.done.then((v) => {
    if (s === mine) s = null;
    m.removeEventListener('click', slip, true); window.removeEventListener('keydown', back, true);
    if (v !== ASIDE && !(lobby && modalOpen())) stop();          // another dialog has taken its place: it comes back (beat)
  });
  draw();
}
/** In a room with others, or waiting for them (js/main.js keeps the screen on). */
export const inRoom = () => !!lobby && lobby.state === 'room';
/** Out of the way for a while. */
function aside() { const it = s; s = null; if (it) it.close(ASIDE); }

function escape(e) {
  if (e.key !== 'Escape' || e.defaultPrevented || converting(e) || !s) return;
  const f = document.activeElement;
  if (!e.cancelable) { e.stopImmediatePropagation(); aside(); return; }                      // main.js makeWay(): another copy of the save wants in, nobody has pressed anything
  if (f && f.tagName === 'INPUT' && s.root.contains(f)) f.blur();                            // out of the field first
  else if (lobby && ['make', 'enter'].includes(lobby.state)) press({ dataset: { act: 'stop' } });
  else if (inRoom()) press({ dataset: { act: leaving ? 'stay' : 'leave', slip: '1' } });
  else return;
  e.preventDefault(); e.stopImmediatePropagation();
}

function beat() {
  if (!lobby) return;
  lobby.tick();
  if (lobby.state !== 'raid') {
    if (G.screen !== 'hub') { aside(); stop(); return; }         // he is somewhere else, in a raid of his own perhaps: nothing may lie over that
    if (!s && !modalOpen()) raise();
  }
  draw();
}

// Consent stays on this page. It is specific to this room, maker, save and loadout. A trial never carries it over.
let approval = null;
const kitStamp = p => JSON.stringify([p.flags.outs, p.loadout, p.body]);
function permits(g, seat) {
  if (g.map !== ATOLL) return g.trial === true;
  const a = approval;
  return !!a && !g.trial && a.room === lobby.room && a.boss === lobby.boss && a.lead === (seat === 0) &&
    a.profile === G.profile && a.kit === kitStamp(G.profile) && (!a.lead || !!passage(G.profile));
}

async function agree(v) {
  const meet = lobby, profile = G.profile, lead = v.lead;
  const grant = { room: meet.room, boss: meet.boss, lead, profile, kit: kitStamp(profile) };
  const cost = lead ? 'まとめ役のカードキーを1枚使います。出撃後に中断しても戻りません。'
    : 'まとめ役がカードキーを1枚使います。自分のカードキーは使いません。';
  aside();
  const ok = await confirmDialog('遠凪環礁で実戦に参加しますか？\n' + cost +
    '\n倒れると装備を失います。4人の頭目を倒し、各自で中央潜水艇から脱出してください。', lead ? '1枚使って出撃' : '実戦の準備よし', 'やめる', true);
  if (!lobby || lobby !== meet) return;
  const now = meet.view();
  if (ok && now.state === 'room' && now.map === ATOLL && now.lead === lead && grant.boss === meet.boss &&
      grant.room === meet.room && profile === G.profile && grant.kit === kitStamp(profile) && !leaving) {
    approval = grant;
    if (lead) { if (!passage(profile) || !meet.go()) approval = null; }
    else if (!now.ready) meet.ready(true);
  }
  beat();
}

/** Off (js/net/lobby.js begin): the sheet makes way, the meeting goes on. Refused, the next beat brings the sheet back and says so. */
function depart(go, over) {
  if (!permits(go, go.me)) return false;
  leaving = false; walked = go.map; last = approval = null;
  aside();
  return App.startParty(go, walk => {
    if (walk.paid) stop();  // the save and result belong to this person
    else { over(walk); beat(); }
  }) === true;
}

// ------------------------------------------------------------------ presses
/** What gets the ring when the button before it has been pressed. A key or a × pressed twice in a hurry would take the first one back, or make a room nobody wants (a finger: noTwin in dialog.js). */
const AFTER = { stop: ['make', 'enter', 'code'], make: ['stop', 'out', 'leave'], stay: ['leave'], leave: ['stay'], ready: ['ready'] };
/** b: the button, or what stands for it; e: the click, if there was one */
function press(b, sheet, e) {
  const act = b.dataset.act, field = (f) => s.root.querySelector('[data-f="' + f + '"]'), t = clock();
  if (!lobby) return;
  if (act === 'copy') { App.sfx('ui_click'); invite(lobby.code); return; }
  if (act === 'invite') { pressInvite(); return; }
  if (t - pressed < TWICE && !b.dataset.slip && AFTER[act]?.includes(before)) return;
  pressed = t; before = act;
  const was = lobby.state + leaving;
  if (inRoom() && (act === 'go' || (act === 'ready' && !lobby.self.r))) {
    const v = lobby.view();
    if (v.map === ATOLL) { if (e) noTwin(e); agree(v); return; }
  }
  if (['ready', 'out', 'map', 'stop'].includes(act)) approval = null;
  if (act === 'ready') lobby.ready(!lobby.self.r); else if (act === 'go') lobby.go();
  else if (act === 'map') lobby.pick(b.dataset.map);
  else if (act === 'leave') { if (lobby.view().places.length > 1 || copied.code === lobby.code || b.dataset.slip) leaving = true; else lobby.leave(); } else if (act === 'stay') leaving = false;      // with him goes a room to which somebody may be on his way
  else if (act === 'out') { leaving = false; lobby.leave(); } else if (act === 'stop') lobby.leave();
  else {
    if (field('name')) rename(field('name'));                    // typed, and then straight on to the button
    if (act === 'make') lobby.create(G.profile.flags.map === ATOLL && !passage(G.profile) ? 'port' : G.profile.flags.map);
    else lobby.enter(act === 'enter' ? b.dataset.v : codeIn(field('code').value));
  }
  if (e && lobby.state + leaving !== was) noTwin(e);             // another foot under the sheet, and another button under the finger
  App.sfx(lobby.note && lobby.note.what === 'code' ? 'ui_error' : 'ui_click');
  draw();
  if (leaving) s.root.querySelector('[data-act="stay"]').focus({ preventScroll: true });     // as in every question that cannot be taken back (dialog.js): the ring would lie on the red one
}

/** What was typed, in wide letters or small ones; or the whole invitation, as a phone pastes it. */
function codeIn(text) { const t = text.normalize('NFKC').toUpperCase(), l = t.match(/[A-Z]\d[A-Z]{2}/g); return l ? l.at(-1) : t.replace(/[\s-]/g, ''); }
/**
 * The call sign is what the player types here and nothing else: never the name of an account. It belongs to this device; where nothing is kept, the one
 * that came with the save counts. It makes no save of its own but goes along with the next one: with a name on each of his two devices, both open at
 * this sheet, a player would else have two saves to choose from (js/core/save.js reconcile).
 */
const callSign = () => cleanName(memo.get('callsign') ?? G.profile.flags.callsign);
function rename(f) {
  const n = cleanName(f.value);
  f.value = n;
  if (n === callSign()) return;
  G.profile.flags.callsign = n; memo.set('callsign', n);
  if (lobby) lobby.rename(n);
}

/** What a friend has to do, for he may never have seen the game; the code last (codeIn). */
async function invite(code) {
  const text = 'FOGLINEの部屋で待っている。招待のリンクからゲームを開き、claude.ai にログインする。初めてなら、先に1回出撃する。出撃の画面の「仲間と歩く」で、コード ' + code;
  let ok = true;
  try { await navigator.clipboard.writeText(text); } catch (e) { ok = byHand(text); }
  copied = { at: clock(), ok, code };
  draw();
}
/** Where a page in a frame may not use the clipboard: out of a field, as people do it. */
function byHand(text) {
  const f = document.createElement('textarea'), had = document.activeElement;
  f.value = text; f.readOnly = true; f.className = 'co-out'; document.body.append(f); f.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch (e) { /* not there either */ }
  f.remove(); if (had) had.focus({ preventScroll: true });
  return ok;
}

// ------------------------------------------------------------------ words
// A | is where a line may end (ph() in dialog.js); a name brings none of its own
const folk = (who) => { const l = who.map((n) => n.replace(/\|/g, '/')); return l.length > 2 ? l[0] + 'ほか' + (l.length - 1) + '人' : l.join('と|'); };
/** What this page is waiting for (lobby.js step): the sign, and the words. */
const STEP = {
  line: ['clock', () => 'つなぎ直している…'], maker: ['clock', () => 'まとめ役を|決めている…'], asking: ['clock', () => '全員の地図を|合わせている…'],
  alone: ['clock', () => '仲間を待っている。|コードを伝えて、|入ってもらう'], back: ['clock', (w) => w + 'が|戻るのを|待っている'], quiet: ['clock', (w) => w + 'の|返事を|待っている'],
  busy: ['clock', (w) => w + 'の|準備を|待っている'], signal: ['clock', (w) => w + 'の|合図を|待っている'], ready: ['deploy', () => '用意ができたら|「準備よし」を押す'],
  go: ['check', () => '全員の準備ができた。|出撃できる'], rest: ['clock', (w) => w + 'を|待っている。|待たずに出撃もできる'], shut: ['warn', (w) => 'この行き先には、|' + w + 'が|まだ行けない。|行き先を変える'], closed: ['warn', (w) => 'この行き先には|まだ行けない。|' + w + 'に|変えてもらう'],
};
/** What has gone wrong last. lead: only the maker can give the signal once more, all the others wait for it */
const NOTE = {
  code: () => 'コードは4文字。|0・1・I・L・O は|使わない', none: () => '部屋が見つからない。|コードを確かめる。|相手もこの画面を|開いておく', full: (n, lead, code) => '部屋 ' + code + ' は|満員', out: (n, lead, code) => '部屋 ' + code + ' は|もう出撃した。|戻るまで待つ',
  version: () => '版が違う。|どちらもページを|開き直す', line: () => 'つながらない。|少し待って、|もう一度試す', busy: (n) => (n.who && n.who.length ? folk(n.who) + 'の端末は、|いま出撃できない。|別のタブで遊んでいないか|確かめてもらう' : 'いまは出撃できない。|別のタブで遊んでいないか|確かめる'), role: (n) => 'まとめ役は|' + folk(n.who) + 'に|替わった', off: () => '出撃は取り消された',
  twice: () => '同じセーブでは|出撃できない。|別のセーブを使う',
  deaf: (n, lead) => (n.mine ? 'この端末の|返事が|届かなかった。|' : folk(n.who) + 'と|つながらない。|') + (lead ? 'もう一度出撃する' : '次の合図を待つ'), world: (n) => whom(n) + 'の|地図が|合わない。|全員がページを|開き直す',
};
const whom = (n) => (n.mine ? 'この端末' : folk(n.who));
const lineHTML = (sign, text, cls = '') => '<p' + (cls && ' class="' + cls + '"') + '>' + svg(sign) + ph(text) + '</p>';
/** Above everything else: the line itself, or what has gone wrong last. */
const topHTML = (v) => (v.line === 'dead' ? lineHTML('warn', '回線が切れた。|ページを開き直す') : v.state !== 'room' && v.line === 'never' ? lineHTML('warn', NOTE.line()) : v.state !== 'room' && (v.line === 'cut' || v.line === 'wait') ? lineHTML('clock', v.line === 'cut' ? 'つなぎ直している…' : 'つないでいる…')
  : v.state === 'room' && !copied.ok && justNow(6000) ? lineHTML('warn', '写せなかった。|コードを仲間に伝える') : v.state === 'make' ? lineHTML('clock', '部屋を作っている…', 'soft') : v.state === 'enter' ? lineHTML('clock', '部屋 ' + v.code + ' を|探している…', 'soft') : v.note ? (v.note.what === 'role' ? lineHTML('star', NOTE.role(v.note), 'soft') : lineHTML('warn', NOTE[v.note.what](v.note, v.lead, v.about))) : '');
const mapName = id => id === ATOLL ? '実戦・遠凪環礁' : MAPS[id]?.name || '';

/** The line after a walk, as the line test judges it (js/net/linetest.js); only that a raid says less where nobody is near. What counts is the time
 *  together: whoever goes on alone has no line that could be judged. And if my own has not come back, that says it all. */
function verdict({ line }) {
  const { rtt, rate, often, gone, secs } = line;
  if (gone === 'mine') return ['bad', '回線が切れた。|一緒に遊ぶのは|難しい'];
  if (!rtt || secs < GOOD.after) return ['', '短すぎて、|回線の良し悪しは|わからない'];
  if (rtt > GOOD.slow) return ['bad', '回線が遅すぎる。|一緒に遊ぶには|向かない'];
  if (often >= GOOD.gaps || rate < GOOD.rate * CALM / RATE) return ['bad', '回線が途切れる。|一緒に遊ぶのは|難しい'];
  if (gone) return ['slow', '仲間の通信が|途中で切れた。|回線が悪いか、|ページを閉じたか'];
  return rtt > GOOD.rtt ? ['slow', '回線が遅い。|遊べるが、|敵が遅れて動く'] : ['good', '回線は良い。|これなら|一緒に遊べる'];
}
function walkHTML(w) {
  const by = MAPS[walked] && MAPS[walked].extracts.find((e) => e.name === w.exit), [mark, say] = verdict(w);
  const how = { out: by ? by.name + exitParticle(walked, by.id) + '脱出' : '脱出', time: '時間切れ', quit: '途中で抜けた', dead: '力尽きた' }[w.how] || '';
  return '<h4>' + ph('試し歩きの結果') + '</h4><p class="co-how"><b>' + ph(how) + '</b><span>' + ph('歩いた時間') + ' <b class="num">' + fmtTime(w.t) + '</b></span>' + (w.alone ? '<span>' + ph('途中から一人') + '</span>' : '') + '</p>' +
    '<dl><div><dt>往復</dt><dd><b class="num">' + (w.line.rtt || '–') + '</b> ミリ秒</dd></div><div><dt>届いた数</dt><dd>毎秒 <b class="num">' + w.line.rate.toFixed(1) + '</b> 回</dd></div><div><dt>途切れ</dt><dd><b class="num">' + w.line.gaps + '</b> 回</dd></div></dl>' +
    '<p class="co-say ' + mark + '">' + ph(say) + '</p>';
}

// ------------------------------------------------------------------ the pictures
/** Three pictures, each a frame that stays and the parts in it that change. */
function draw() {
  if (!s || !s.root) return;
  const box = s.root.firstElementChild, v = lobby && lobby.view();
  if (v && v.line === 'barred') barred = true;                   // the platform had a line, but not for this person
  const kind = !lobby || barred ? 'wait' : v.state === 'room' ? 'room' : 'list', fresh = kind !== shown, on = document.activeElement;
  if (fresh) { shown = kind; box.className = 'co co-' + kind; box.innerHTML = FRAME[kind](); box._parts = {}; }
  if (kind === 'room') tell(v); else last = null;
  for (const [sel, html] of Object.entries(PARTS[kind])) part(box, sel, html(v));
  if (kind === 'list') box.querySelectorAll('.co-in .btn').forEach((b) => { b.disabled = v.state !== 'list'; });
  if (fresh && (!on || !on.isConnected || on === document.body || on === s.root)) (box.querySelector('.primary:not(:disabled)') || s.root).focus({ preventScroll: true });
}
/** Only what has changed: the ring, a scrolled list, what is being typed and the button under a finger stay where they are. */
function part(box, sel, html) {
  if (box._parts[sel] === html) return;
  box._parts[sel] = html;
  setHTML(box.querySelector(sel), html);
}
/** Who comes and goes can be heard: the phone lies on the table while one waits. */
function tell(v) {
  const now = v.places.length + ',' + v.places.filter((p) => p.state === 'ready').length, go = v.step.what === 'go';
  if (last && go && !last.go) { App.sfx('signal'); App.haptic('pickup'); } else if (last && last.now !== now && clock() - pressed > TWICE) App.sfx('ui.tab');
  last = { now, go };
}

const TITLE = '<h3 class="dlg-title">' + ph('仲間と歩く') + '</h3>';
const FRAME = {
  wait: () => TITLE + '<div class="co-bar" role="status"></div><div class="dlg-row"><button class="btn" type="button" data-close>閉じる</button></div>',
  list: () => TITLE + '<p class="dlg-sub">' + tx('通常の4地区は試し歩き。敵は襲わず、装備は減らない。遠凪環礁だけは最大4人で実戦。倒れると装備を失う。') + '</p><div class="co-top" role="status"></div>' +
    '<div class="co-b scroll" data-sk="co"><section class="co-open"><div class="iv-line" role="status"></div><h4>' + ph('開いている部屋') + '</h4><div class="co-rooms"></div></section><section class="co-in">' +
    '<label for="co-code">' + ph('部屋のコード') + '</label><div><input id="co-code" data-f="code" type="text" maxlength="200" placeholder="4文字" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go"><button class="btn" type="button" data-act="code">入る</button></div>' +
    '<label for="co-name">' + ph('呼び名') + '</label><div><input id="co-name" data-f="name" type="text" maxlength="16" value="' + esc(callSign()) + '" placeholder="' + NAMELESS + '" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done"></div><small>' + ph('仲間に見える名前。|8文字まで') + '</small>' +
    '</section></div><div class="dlg-row"></div>',
  room: () => '<header class="co-h"></header><div class="co-top" role="status"></div><div class="co-b scroll" data-sk="co"><section class="co-walk"></section><ol class="co-places"></ol><section class="co-to"></section><p class="co-foot"></p></div><footer><div class="co-step" role="status"></div><div class="dlg-row"></div></footer>',
};
const PARTS = {
  wait: { '.co-bar': () => (barred ? tx('この開き方では使えない。このゲームの持ち主に、Commenter（コメント可）で招待してもらい、claude.ai にログインして開く。') : ph('つないでいる…') + (late ? '<br>' + tx('時間がかかっている。claude.ai にログインしているか、招待されて開いたかを確かめる。') : '')) },
  list: { '.co-top': topHTML, '.iv-line': inviteLine, '.co-rooms': roomsHTML, '.dlg-row': listFoot },
  room: { '.co-h': headHTML, '.co-top': topHTML, '.co-walk': (v) => (v.walk ? walkHTML(v.walk) : ''), '.co-places': (v) => Array.from({ length: MOST }, (_, i) => placeHTML(v.places[i])).join(''), '.co-to': targetHTML, '.co-foot': footHTML, '.co-step': stepHTML, '.dlg-row': roomFoot },
};
const button = (act, text, cls = '', off = false, more = '') => '<button class="btn' + (cls && ' ' + cls) + '" type="button" data-act="' + act + '"' + (off ? ' disabled' : '') + more + '>' + text + '</button>';
const FIRST = ' data-padfirst';                                  // where the ring of the controller starts

const SHUT = { full: '満員', out: '出撃中', version: '版が違う' };
function roomsHTML(v) {
  if (!v.rooms.length) return v.line === 'wait' ? '' : '<p class="co-none">' + ph('いまは開いている部屋がない') + '</p>';
  return v.rooms.map((r) => '<button type="button" class="co-entry' + (r.state === 'open' ? '' : ' off') + '" data-act="enter" data-v="' + r.code + '"' + (r.state === 'open' && v.state === 'list' ? '' : ' disabled') + '><span><b><bdi>' + esc(r.name || NAMELESS) + '</bdi> <span class="nb">の部屋</span></b><small>' +
    (r.state === 'version' ? ph('どちらもページを|開き直す') : ph(mapName(r.map)) + '<i class="num">' + r.code + '</i>') + '</small></span>' + (SHUT[r.state] ? '<em>' + SHUT[r.state] + '</em>' : '<em><b class="num">' + r.people + '</b>/' + MOST + '人</em>' + svg('chevron')) + '</button>').join('');
}
function listFoot(v) {
  if (v.state !== 'list') return button('stop', 'やめる', 'ghost') + button('make', '部屋を作る', '', true);      // where it was: making a room takes a second, and who taps once more in it wants the room
  const open = v.rooms.some((r) => r.state === 'open');          // then the rooms are what one looks at
  return '<button class="btn ghost" type="button" data-close>閉じる</button>' + button('make', '部屋を作る', open ? '' : 'primary', v.line !== 'ok');
}

const justNow = (ms) => clock() - copied.at < ms, copies = () => (copied.ok && justNow(2500) ? svg('check') + '写した' : COPY + '招待の文を写す'), waits = (v) => v.lead && v.step.what === 'alone';                                       // alone: then this is the thing to do
function headHTML(v) { return '<h3 class="dlg-title">部屋 <b class="num">' + v.code + '</b></h3>' + (v.places.length < MOST && !waits(v) ? button('copy', copies(), 'small') : ''); }
const STATE = { raid: ['deploy', '出撃中'], quiet: ['clock', '通信待ち'], lead: ['star', 'まとめ役'], ready: ['check', '準備よし'], busy: ['', '準備中'] };
function placeHTML(p) {
  if (!p) return '<li class="none"><i></i><span>空き</span></li>';
  const [sign, word] = STATE[p.state];
  return '<li class="' + p.state + '"><i>' + (sign ? svg(sign) : MORE) + '</i><span><b><bdi>' + esc(p.name) + '</bdi></b>' + (p.me ? '<small>自分</small>' : '') + (p.lead && p.state !== 'lead' ? '<small>まとめ役</small>' : '') + '</span>' +
    (p.shut ? '<em class="shut">' + ph('まだ行けない') : '<em>' + ph(word)) + '</em></li>';
}
function targetHTML(v) {
  if (!v.lead) return '<h4>行き先</h4><p><b>' + ph(mapName(v.map) || '–') + '</b><small>' + (v.maker ? '<bdi>' + esc(v.maker) + '</bdi>が決める' : '') + '</small></p>';
  const n = passCount(G.profile);
  const gate = '<button class="co-crossing" type="button" data-act="map" data-map="atoll" aria-pressed="' + (v.map === ATOLL) + '"' +
    (!n || v.step.what === 'asking' ? ' disabled' : '') + '>' + svg(n ? 'key' : 'lock') + '<b>' + ph('遠凪環礁・実戦') +
    '</b><small>' + ph(n ? 'カードキー ' + n + '枚' : 'カードキーが必要') + '</small></button>';
  return '<h4>行き先・試し歩き</h4><div class="co-maps" role="group" aria-label="行き先">' + Object.values(MAPS).map((m) => {
    const no = !lobby.opens(lobby.self, m.id);
    return '<button type="button" class="co-map" data-act="map" data-map="' + m.id + '" aria-pressed="' + (v.map === m.id) + '"' + (no || v.step.what === 'asking' ? ' disabled' : '') + '>' + ph(m.name) + (no ? '<small>' + svg('lock') + 'Lv ' + m.minLevel + '</small>' : '') + '</button>';
  }).join('') + '</div>' + gate;
}
function stepHTML(v) {
  if (leaving) return lineHTML('warn', v.places.length > 1 ? '部屋を出ますか？ |同じコードで|また入れます。' : '部屋を閉じますか？ |伝えたコードは|使えなくなります。', 'warn');
  const { what, who } = v.step, [sign, say] = STEP[what];
  if (v.map === ATOLL) {
    if (v.lead && !passage(G.profile)) return lineHTML('warn', 'まとめ役に|カードキーが必要', 'warn');
    if (what === 'go' || what === 'ready') return lineHTML('warn', '遠凪環礁・実戦。|倒れると装備を失う', 'warn');
  }
  return lineHTML(sign, say(folk(who)), what === 'go' ? 'good' : sign === 'warn' || what === 'line' ? 'warn' : '');
}
/** While he waits for the first one: who can come at all. Then: what is different out there. And what becomes of a phone that he puts away: he has to, to send the code. */
function footHTML(v) {
  if (v.map === ATOLL) return tx('まとめ役がカードキーを1枚使う。敵のHPと攻撃は全員で共有。戦利品と脱出は1人ずつ。出撃中は止まらない。');
  return tx(waits(v) ? '入れるのは、claude.ai でこのゲームに招待され、最初のレイドを終えた人。' : '仲間と出撃中は止まらない。メニューを開いても時間と敵は動く。') + '<br>' +
    tx(isTouch() ? 'ほかのアプリを開くか画面が消えると、部屋から外れる。この画面に戻ると、また入る。' : 'スマホの仲間は、ほかのアプリを開くと外れ、戻るとまた入る。');
}
function roomFoot(v) {
  if (leaving) return button('stay', '戻る', 'ghost') + button('out', v.places.length > 1 ? '部屋を出る' : '部屋を閉じる', 'danger');
  const { what } = v.step, asking = what === 'asking', live = v.map === ATOLL;            // closed: where he cannot go, there is nothing to be ready for
  return button('leave', '部屋を出る', 'ghost') + (!v.lead ? button('ready', v.ready ? '準備を取り消す' : live ? '実戦を確認' : '準備よし', v.ready ? '' : 'primary', asking || (what === 'closed' && !v.ready), FIRST)
    : waits(v) ? button('copy', copies(), 'primary', false, FIRST) : button('go', live ? '実戦を確認' : '出撃する', 'primary', (live && !passage(G.profile)) || (what !== 'go' && what !== 'rest'), FIRST));
}
