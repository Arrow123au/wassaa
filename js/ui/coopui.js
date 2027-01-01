// 仲間と出撃: the row on the 出撃 tab, the sheet in which people meet before they set out together, and the small bar in the header of the hub that stands
// for the sheet while he looks after his gear. What is true and what may be done is decided in js/net/lobby.js; here it is asked four times a second,
// drawn, and handed the presses. The room outlives the sheet: a raid, or another dialog in its place, takes the sheet away and it comes back; put aside
// by hand it waits until he wants it. He is out of the room with 「部屋を出る」, with a raid of his own, or when the page is closed.
import { App } from '../core/app.js';
import { converting } from '../core/keys.js';
import { hasTurn } from '../core/oneraid.js';
import { hasPending, isParted } from '../core/save.js';
import { G } from '../core/state.js';
import { esc, fmtTime } from '../core/util.js';
import { VERSION, WEATHER } from '../config.js';
import { DESTINATIONS, MAPS } from '../data/maps.js';
import { exitParticle } from '../data/tasks.js';
import { ATOLL, passCount } from '../game/atoll.js';
import { storyPerk } from '../game/campaign.js';
import { kitOnly } from '../game/pouch.js';
import { commsIntel } from '../game/intel.js';
import { deployNotes } from '../game/profile.js';
import { listPrint } from '../net/catalog.js';
import { cleanName } from '../net/codec.js';
import { GOOD, deviceKind } from '../net/linetest.js';
import { CALM, RATE } from '../net/link.js';
import { Lobby, MOST, NAMELESS, codeIn } from '../net/lobby.js';
import { joinNamed, lineThere, openLobby } from '../net/room.js';
import { modalOpen, noTwin, ph, tx } from './dialog.js';
import { inviteLine, pressInvite } from './inviteui.js';
import { fadeOut, isTouch, memo, safe, setHTML, sheet, svg } from './kitui.js';

const BEAT = 250, TWICE = 400, SLOW = 8000;                      // ms: a look at the others; the second half of a double tap is no change of mind; the platform takes its time over the line
const LOOK = 700, LOST = 15000, LAND = 3000;                     // ms: whoever presses so soon after a change still means what stood there before; a question that will not be answered any more; from the picture of a raid back to the hub
const ASIDE = 'aside';
const icon = (paths) => '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + paths + '</svg>';
const PEOPLE = icon('<circle cx="8.6" cy="8" r="3.4"/><path d="M2.6 19.6c0-3.7 2.6-6.1 6-6.1s6 2.4 6 6.1"/><path d="M15.4 4.9a3.4 3.4 0 0 1 0 6.2M17.6 13.9c2.4.8 3.8 2.9 3.8 5.7"/>');
const COPY = icon('<rect x="8.6" y="8.6" width="11.4" height="11.4" rx="1.8"/><path d="M15.4 8.4V5.8A1.8 1.8 0 0 0 13.6 4H5.8A1.8 1.8 0 0 0 4 5.8v7.8a1.8 1.8 0 0 0 1.8 1.8h2.6"/>');
const MORE = icon('<path d="M6 12h.1M12 12h.1M18 12h.1"/>');

/** The row on the 出撃 tab; '' where there can be no line to anybody. off: a raid is about to begin. */
export function coopRow(p, off = false) {
  if (!lineThere() && !G.dev) return '';
  const early = !p.stats.raids;
  return '<button type="button" class="nw dp-coop' + (early ? ' early' : '') + '" data-act="coop"' + (early || off ? ' disabled' : '') + '><span class="nw-ic">' + PEOPLE + '</span><span class="nw-tx"><b>' + ph('仲間と出撃') + '</b><small>' +
    ph(early ? '最初のレイドを終えると|使える' : '最大4人で|同じレイドへ') + '</small></span>' + svg(early ? 'lock' : 'chevron') + '</button>';
}

let lobby = null, timer = 0, turn = 0;                           // the meeting; its beat; which opening of the line is still wanted
let s = null, shown = '', barred = false, late = false, leaving = false;     // the sheet, what is on it, whether there is no line, or it takes long, whether he is being asked if he means to leave
let walked = '', pressed = -Infinity, before = '', last = null;  // the map of the last walk; when he pressed something last, and what; what the last look showed
let copied = { at: -Infinity, ok: true, code: '' };              // when the invitation was copied last, whether that worked, and to which room. Said in the sheet: a toast lies under its dark
let put = false, held = false, landed = -Infinity;               // he has put the sheet aside himself; a raid of his own is about to begin; when he came back from the last one with the others
let sight = { map: '', trial: true, at: -Infinity, old: null };  // what the room is for, as it stands on the screen: since when, and what stood there before

/** Milliseconds that never run backwards and go on while the device sleeps, which performance.now() does not do everywhere. */
const clock = (() => {
  let at = performance.now(), wall = Date.now(), t = 0;
  return () => { const a = performance.now(), w = Date.now(), d = a - at; t += w - wall > d + 2000 ? w - wall : d; at = a; wall = w; return t; };
})();

// ------------------------------------------------------------------ the sheet comes and goes
/** Opens the sheet, and only then asks for the line: the platform may want the player's word for it. Or brings back the one that he has put aside. */
export async function showCoop() {
  if (s || held) return;
  put = false;
  if (lobby) lobby.aside(false);
  raise();
  if (lobby) return;
  const mine = ++turn, long = setTimeout(() => { if (mine === turn) { late = true; draw(); } }, SLOW), room = await openLobby();
  clearTimeout(long);
  if (mine !== turn) return;                                     // closed meanwhile
  if (!room) { barred = true; draw(); return; }
  try { lobby = new Lobby({
    lobby: room, join: (name) => joinNamed(room, name), now: clock, v: VERSION, h: listPrint(), d: [1, 3].includes(deviceKind()), name: callSign(),
    maps: Object.keys(DESTINATIONS), real: [ATOLL], open: openMaps(), hash: (g) => App.partyHash(g), start: depart, seed: (map) => App.partySeed(map), sky, may, mark,
  }); } catch (e) { console.error('[coop]', e); barred = true; draw(); return; }
  timer = setInterval(beat, BEAT);
  document.addEventListener('visibilitychange', beat);
  beat();
}
function stop() {
  turn++; clearInterval(timer); document.removeEventListener('visibilitychange', beat);
  if (lobby) lobby.end();
  lobby = last = null; leaving = put = false;
  draw();
}

function raise() {
  const m = document.getElementById('modal');
  // In a room a tap on the dark is a slip, and Escape one step back: before the sheet hears of either
  const slip = (e) => { if (e.target === m && inRoom()) e.stopImmediatePropagation(); }, back = (e) => escape(e);
  m.addEventListener('click', slip, true); window.addEventListener('keydown', back, true);
  shown = ''; barred = late = false; last = null;
  const mine = s = sheet('<div class="co"></div>', { cls: 'coop', label: '仲間と出撃', click: press });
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
    if (v === ASIDE) return;
    if (check) check.asked = true;
    if (!inRoom() && !(lobby && modalOpen())) stop();            // another dialog has taken its place: it comes back (beat). And no room is left because the sheet has gone
  });
  draw();
}
/** In a room with others, or waiting for them (js/main.js keeps the screen on). */
export const inRoom = () => !!lobby && lobby.state === 'room';
/** Out of the way for a while. */
function aside() { const it = s; s = last = null; draw(); if (it) it.close(ASIDE); }          // the bar first: the ring and the keys go back to it
/** 「拠点に戻る」. Not in the moment after his own signal: the others have heard it, and the raid is about to begin. */
function putAside() { if (lobby.aside(true)) { put = true; leaving = false; aside(); } }
/** A raid of his own is about to begin (deployui.js), and it would begin under the sheet. off: it has begun, and with that he is out of the room. */
export function holdCoop(yes, off = false) { held = yes; if (off) stop(); else draw(); }

function escape(e) {
  if (e.key !== 'Escape' || e.defaultPrevented || converting(e) || !s) return;
  const f = document.activeElement;
  if (!e.cancelable) { e.stopImmediatePropagation(); aside(); return; }                      // main.js makeWay(): another copy of the save wants in, nobody has pressed anything
  if (f && f.tagName === 'INPUT' && s.root.contains(f)) f.blur();                            // out of the field first
  else if (lobby && ['make', 'enter'].includes(lobby.state)) press({ dataset: { act: 'stop' } });
  else if (inRoom()) press({ dataset: { act: leaving ? 'stay' : 'base', slip: '1' } });
  else return;
  e.preventDefault(); e.stopImmediatePropagation();
}

function beat() {
  if (!lobby) return;
  const t = clock(), hub = G.screen === 'hub';
  if (check && !s && modalOpen()) { check.asked = true; check.at = t; } else if (check && t - check.at > LOST) check.end(null);
  lobby.allow(openMaps());
  lobby.tick();
  if (lobby.state !== 'raid') {
    if (!G.profile.stats.raids) { aside(); stop(); return; }    // the save begins anew (初期化): his first raid is one of his own (coopRow)
    // While he reads the page of the result the room waits for him. Anywhere else but in the hub he is in a raid of his own, and nothing may lie over that
    if (!hub && G.screen !== 'result' && t - landed > LAND) { aside(); stop(); return; }
    if (hub && !s && !put && !held && !modalOpen()) raise();
    // Without the sheet nobody is ready, and no signal counts; what his own page asks him for that (may) stands only in its place
    const out = !s && (put || !check);
    if (lobby.state === 'room' && out !== lobby.self.b) lobby.aside(out);
  }
  draw();
}

/** Off (js/net/lobby.js begin): the sheet makes way, the meeting goes on. Refused, the next beat brings the sheet back and says so. After a raid he is asked on the page of the result whether he wants it back. */
function depart(go, over) {
  leaving = false; walked = go.map;
  aside();
  return App.startParty(go, (end) => { const raid = end.how === 'raid'; put = raid && !end.back; landed = clock(); over(raid ? null : end); if (end.note) lobby.note = { what: end.note }; beat(); }) === true;
}

// ------------------------------------------------------------------ what a raid for real needs of his own page
/** The maps that he may enter: after a raid, or with another save, there may be more of them. */
const openMaps = () => Object.keys(DESTINATIONS).filter((id) => G.profile.level >= (DESTINATIONS[id].minLevel ?? 1));
/** The one who leads pays the crossing to the atoll, for all of them: has he a card? */
const card = () => passCount(G.profile);
/** The save that counts; none, while he has to choose one, or once another tab of this browser has said yes. */
const mark = () => (hasPending() || isParted() || !hasTurn() ? null : G.profile);
/** What his hub says about his next raid there, for the others: two places in the list of the weathers, and whether it is certain. Never words. Asked on every beat, so it is kept for a second. */
let known = { at: -Infinity };
function sky(map) {
  const p = G.profile, t = clock();
  if (known.map !== map || known.p !== p || t - known.at > 1000) {
    const { weathers, confirmed } = commsIntel(p, map), l = weathers.map((k) => SKY.indexOf(WEATHER[k]));
    known = { at: t, map, p, u: l.length ? [l[0], l[1] ?? l[0], confirmed ? 1 : 0] : null };
  }
  return known.u;
}
/**
 * Can he set out (App.readyForRaid)? What it asks him stands where the sheet was. One after the other: an answer for a map that is not wanted any more
 * is still waited for. And a question that another dialog has pushed away is never answered: when nothing has stood before the sheet for longer than
 * the save in the cloud may take, that is a no. null: nobody has told him why not (lobby.js check).
 */
let check = null, queue = Promise.resolve();                     // { at: since when nothing stands before the sheet, asked: has he been asked anything, end }
function may(map, lead) {
  return queue = queue.then(() => new Promise((say) => {
    const mine = check = { at: clock(), asked: false, end(v) { if (check === mine) check = null; say(v); setTimeout(beat); } };      // and the sheet is back at once
    Promise.resolve().then(() => App.readyForRaid(map, lead)).then((ok) => mine.end(ok === true || (mine.asked ? false : null)), (e) => { console.error('[coop]', e); mine.end(null); });
  }));
}

// ------------------------------------------------------------------ presses
/** What gets the ring when the button before it has been pressed. A key or a × pressed twice in a hurry would take the first one back, or make a room nobody wants (a finger: noTwin in dialog.js). */
const AFTER = { stop: ['make', 'enter', 'code'], make: ['stop', 'out', 'leave'], stay: ['leave'], leave: ['stay'], base: ['stay'], ready: ['ready'] };
/** The mode of a room that he makes: what he chose last on this device, and the first time nothing is at stake. */
const TRIAL = 'cooptrial', wanted = () => memo.get(TRIAL) !== '0';
/** b: the button, or what stands for it; e: the click, if there was one */
function press(b, sheet, e) {
  const act = b.dataset.act, field = (f) => s.root.querySelector('[data-f="' + f + '"]'), t = clock();
  if (!lobby || b.ariaDisabled === 'true') return;
  if (act === 'copy') { App.sfx('ui_click'); invite(lobby.code); return; }
  if (act === 'invite') { pressInvite(); return; }
  if (t - pressed < TWICE && !b.dataset.slip && AFTER[act]?.includes(before)) return;
  pressed = t; before = act;
  if (act === 'base') { App.sfx('ui_click'); putAside(); return; }
  const was = lobby.state + leaving, { note } = lobby;
  // He means what he has seen, and what the button said. A yes for real is never the finger that was already on its way to a 試し歩き
  if (act === 'ready') { const { map, trial } = t - sight.at < LOOK && sight.old || sight; lobby.ready(b.dataset.v === '1', map, trial); } else if (act === 'go') lobby.go();
  else if (act === 'map') lobby.pick(b.dataset.map);
  else if (act === 'mode') { memo.set(TRIAL, b.dataset.v); lobby.pick(lobby.map, b.dataset.v === '1'); }
  else if (act === 'leave') { if (lobby.view().places.length > 1 || copied.code === lobby.code) leaving = true; else lobby.leave(); } else if (act === 'stay') leaving = false;      // with him goes a room to which somebody may be on his way
  else if (act === 'out') { leaving = false; lobby.leave(); } else if (act === 'stop') lobby.leave();
  else {
    if (field('name')) rename(field('name'));                    // typed, and then straight on to the button
    const to = G.profile.flags.map, far = to === ATOLL && card() > 0;       // whoever stands before the crossing with a card means that, and it is only for real
    if (act === 'make') lobby.create(to === ATOLL && !far ? 'port' : to, !far && wanted());
    else lobby.enter(act === 'enter' ? b.dataset.v : codeIn(field('code').value));
  }
  if (e && lobby.state + leaving !== was) noTwin(e);             // another foot under the sheet, and another button under the finger
  App.sfx(lobby.note !== note && ['code', 'turn'].includes(lobby.note?.what) ? 'ui_error' : 'ui_click');
  draw();
  if (leaving) s.root.querySelector('[data-act="stay"]').focus({ preventScroll: true });     // as in every question that cannot be taken back (dialog.js): the ring would lie on the red one
}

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
  const text = 'FOGLINEの部屋で待っている。招待のリンクからゲームを開き、claude.ai にログインする。初めてなら、先に1回出撃する。出撃の画面の「仲間と出撃」で、コード ' + code;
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
/** For real [0], or only to look around [1] (t in lobby.js): the word for it, and what it means for him. */
const MODE = [['本番', '装備も戦利品も本物。倒れて助けが間に合わなければ、持ち込んだ装備を失う'], ['試し歩き', '装備は減らず、何も持ち帰れない。回線を確かめられる']];
/** The weathers in the order in which their numbers travel. The maker's forecast comes as numbers, and the words of the hub (intel.js) are made of them here: a number that means nothing says nothing. */
const SKY = Object.values(WEATHER);
function skyText([a, b, sure]) { const x = SKY[a], y = SKY[b]; return !x || !y ? '' : sure ? x.label + '（確定）' : x.label + (x === y ? '' : 'か|' + y.label) + 'の|見込み'; }
/** What this page is waiting for (lobby.js step): the sign, and the words. */
const STEP = {
  line: ['clock', () => 'つなぎ直している…'], maker: ['clock', () => 'まとめ役を|決めている…'], asking: ['clock', () => '全員の地図を|合わせている…'], check: ['clock', () => '出撃できるか|確かめている…'],
  alone: ['clock', () => '仲間を待っている。|コードを伝えて、|入ってもらう'], back: ['clock', (w) => w + 'が|戻るのを|待っている'], quiet: ['clock', (w) => w + 'の|返事を|待っている'],
  busy: ['clock', (w) => w + 'の|準備を|待っている'], signal: ['clock', (w) => w + 'の|合図を|待っている'], ready: ['deploy', () => '用意ができたら|「準備よし」を押す'],
  go: ['check', (w) => (w ? w + 'は|まだレイド中。|待たずに出撃もできる' : '全員の準備ができた。|出撃できる')], rest: ['clock', (w) => w + 'を|待っている。|待たずに出撃もできる'], shut: ['warn', (w) => 'この行き先には、|' + w + 'が|まだ行けない。|行き先を変える'], closed: ['warn', (w) => 'この行き先には|まだ行けない。|' + w + 'に|変えてもらう'],
};
/** What has gone wrong last. lead: only the maker can give the signal once more, all the others wait for it; v: what the room is for now */
const NOTE = {
  turn: (n, lead, code, v) => (n.trial !== v.trial ? MODE[+v.trial][0] + 'に|変わった。|' : n.map !== v.map ? '行き先が|変わった。|' : 'まとめ役が|選び直した。|') + 'もう一度|準備よしを押す',
  save: (n, lead) => (hasTurn() ? 'セーブが|変わった。|もう一度|' : '別のタブで|準備した。|ここで遊ぶなら、|もう一度|') + (lead ? '出撃する' : '準備よしを押す'),
  code: () => 'コードは4文字。|0・1・I・L・O は|使わない', none: () => '部屋が見つからない。|コードを確かめる。|相手もこの画面を|開いておく', full: (n, lead, code) => '部屋 ' + code + ' は|満員', out: (n, lead, code) => '部屋 ' + code + ' は|もう出撃した。|戻るまで待つ',
  version: () => '版が違う。|どちらもページを|開き直す', line: () => 'つながらない。|少し待って、|もう一度試す', busy: (n, lead, code, v) => (n.who && n.who.length ? folk(n.who) + 'の端末は、|いま出撃できない。|別のタブで遊んでいないか|確かめてもらう' : 'いまは出撃できない。|' + (lead && v.map === ATOLL ? 'カードキーがあるか、|' : '') + '別のタブで遊んでいないか|確かめる'), role: (n) => 'まとめ役は|' + folk(n.who) + 'に|替わった', off: () => '出撃は取り消された', shore: () => '環礁へは|渡れなかった。|装備もカードキーも|元のまま',
  deaf: (n, lead) => (n.mine ? 'この端末の|返事が|届かなかった。|' : folk(n.who) + 'と|つながらない。|') + (lead ? 'もう一度出撃する' : '次の合図を待つ'), world: (n) => whom(n) + 'の|地図が|合わない。|全員がページを|開き直す',
};
const whom = (n) => (n.mine ? 'この端末' : folk(n.who));
const lineHTML = (sign, text, cls = '') => '<p' + (cls && ' class="' + cls + '"') + '>' + svg(sign) + ph(text) + '</p>';
/** Above everything else: the line itself, or what has gone wrong last. */
const topHTML = (v) => (v.line === 'dead' ? lineHTML('warn', '回線が切れた。|ページを開き直す') : v.state !== 'room' && v.line === 'never' ? lineHTML('warn', NOTE.line()) : v.state !== 'room' && (v.line === 'cut' || v.line === 'wait') ? lineHTML('clock', v.line === 'cut' ? 'つなぎ直している…' : 'つないでいる…')
  : v.state === 'room' && !copied.ok && justNow(6000) ? lineHTML('warn', '写せなかった。|コードを仲間に伝える') : v.state === 'make' ? lineHTML('clock', '部屋を作っている…', 'soft') : v.state === 'enter' ? lineHTML('clock', '部屋 ' + v.code + ' を|探している…', 'soft') : v.note ? (v.note.what === 'role' ? lineHTML('star', NOTE.role(v.note), 'soft') : lineHTML('warn', NOTE[v.note.what](v.note, v.lead, v.about, v))) : '');
const mapName = (id) => (DESTINATIONS[id] ? DESTINATIONS[id].name : '');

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
/** Three pictures, each a frame that stays and the parts in it that change; and the bar that stands for them. */
function draw() {
  const v = lobby && lobby.view();
  if (v && v.state === 'room') tell(v); else last = null;
  bar(v);
  if (!s || !s.root) return;
  const box = s.root.firstElementChild;
  if (v && v.line === 'barred') barred = true;                   // the platform had a line, but not for this person
  const kind = !lobby || barred ? 'wait' : v.state === 'room' ? 'room' : 'list', fresh = kind !== shown, on = document.activeElement;
  if (fresh) { shown = kind; box.className = 'co co-' + kind; box.innerHTML = FRAME[kind](); box._parts = {}; sight.map = ''; }
  if (kind === 'room' && (v.map !== sight.map || v.trial !== sight.trial)) sight = { map: v.map, trial: v.trial, at: clock(), old: sight.map && { map: sight.map, trial: sight.trial } };
  for (const [sel, html] of Object.entries(PARTS[kind])) part(box, sel, html(v));
  if (kind === 'list') box.querySelectorAll('.co-in .btn').forEach((b) => { b.disabled = v.state !== 'list'; });
  fadeOut(box.querySelector('.co-b'));
  if (fresh && (!on || !on.isConnected || on === document.body || on === s.root)) (box.querySelector('.primary:not(:disabled)') || s.root).focus({ preventScroll: true });
}
/** Only what has changed: the ring, a scrolled list, what is being typed and the button under a finger stay where they are. */
function part(box, sel, html) {
  if (box._parts[sel] === html) return;
  box._parts[sel] = html;
  setHTML(box.querySelector(sel), html);
}
/** What changes can be heard, and that all the others are ready: the phone lies on the table while one waits, or he is at his gear. There the ready ones make no sound one by one. */
function tell(v) {
  const now = [v.places.length, v.map, v.trial, s && v.places.filter((p) => p.state === 'ready').length].join(), go = v.due && v.step.what !== 'rest', own = clock() - pressed < TWICE;
  if (last && go && !last.go && !(own && !v.lead)) { App.sfx('signal'); App.haptic('pickup'); } else if (last && last.now !== now && !own) App.sfx('ui.tab');
  last = { now, go };
}

let tab = null, tabText = '';                                    // the bar, and what it says
/** The room without its sheet: a button in the header of the hub, whatever tab is open. A dot: the others wait for him, or something has gone wrong. */
function bar(v) {
  const head = document.querySelector('.hub-head'), on = !!head && !!v && put && !s && v.state !== 'raid' && G.screen === 'hub';
  const out = on && v.state === 'list', people = on && v.places ? v.places.length : 0, dot = on && (out || v.due || !!v.note);
  const text = !on ? '' : PEOPLE + '<span>' + (out ? ph('部屋から外れた') : '部屋 <b class="num">' + v.code + '</b>') + '</span>' + (people ? '<em><b class="num">' + people + '</b>人</em>' : '') + (dot ? '<i></i>' : '') + svg('chevron');
  if (text + held === tabText || (!on && !tab)) return;
  tabText = text + held;
  if (!tab) { tab = document.createElement('button'); tab.type = 'button'; tab.className = 'hub-room'; tab.addEventListener('click', () => { App.sfx('ui_click'); showCoop(); }); }
  if (on && tab.parentElement !== head) head.insertBefore(tab, head.querySelector('.hub-lv'));
  tab.hidden = !on; tab.disabled = held;
  if (head) head.parentElement.classList.toggle('in-room', on);
  if (!on) return;
  tab.innerHTML = text;
  tab.setAttribute('aria-label', out ? '部屋から外れた。開いて確かめる' : '部屋 ' + v.code + (people ? '、' + people + '人' : '') + (v.due ? '。仲間が待っている' : ''));
}

const TITLE = '<h3 class="dlg-title">' + ph('仲間と出撃') + '</h3>';
const FRAME = {
  wait: () => TITLE + '<div class="co-bar" role="status"></div><div class="dlg-row"><button class="btn" type="button" data-close>閉じる</button></div>',
  list: () => TITLE + '<p class="dlg-sub">' + tx('最大4人で同じレイドへ。本番は、装備も戦利品も本物。試し歩きは、敵が襲わず、何も失わず、何も持ち帰れない。') + '</p><div class="co-top" role="status"></div>' +
    '<div class="co-b scroll" data-sk="co"><section class="co-open"><div class="iv-line" role="status"></div><h4>' + ph('開いている部屋') + '</h4><div class="co-rooms"></div></section><section class="co-in">' +
    '<label for="co-code">' + ph('部屋のコード') + '</label><div><input id="co-code" data-f="code" type="text" maxlength="200" placeholder="4文字" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go"><button class="btn" type="button" data-act="code">入る</button></div>' +
    '<label for="co-name">' + ph('呼び名') + '</label><div><input id="co-name" data-f="name" type="text" maxlength="16" value="' + esc(callSign()) + '" placeholder="' + NAMELESS + '" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done"></div><small>' + ph('仲間に見える名前。|8文字まで') + '</small>' +
    '</section></div><div class="dlg-row"></div>',
  room: () => '<header class="co-h"></header><div class="co-top" role="status"></div><section class="co-mode"></section><div class="co-b scroll" data-sk="co"><section class="co-walk"></section><ol class="co-places"></ol><section class="co-to"></section><p class="co-foot"></p></div><footer><div class="co-step" role="status"></div><div class="dlg-row"></div></footer>',
};
const PARTS = {
  wait: { '.co-bar': () => (barred ? tx('この開き方では使えない。このゲームの持ち主に、Commenter（コメント可）で招待してもらい、claude.ai にログインして開く。') : ph('つないでいる…') + (late ? '<br>' + tx('時間がかかっている。claude.ai にログインしているか、招待されて開いたかを確かめる。') : '')) },
  list: { '.co-top': topHTML, '.iv-line': inviteLine, '.co-rooms': roomsHTML, '.dlg-row': listFoot },
  room: { '.co-h': headHTML, '.co-top': topHTML, '.co-mode': modeHTML, '.co-walk': (v) => (v.walk && v.trial ? walkHTML(v.walk) : ''), '.co-places': (v) => Array.from({ length: MOST }, (_, i) => placeHTML(v.places[i], i === v.places.length && !waits(v))).join(''), '.co-to': targetHTML, '.co-foot': footHTML, '.co-step': stepHTML, '.dlg-row': roomFoot },
};
const button = (act, text, cls = '', off = false, more = '') => '<button class="btn' + (cls && ' ' + cls) + '" type="button" data-act="' + act + '"' + (off ? ' disabled' : '') + more + '>' + text + '</button>';
const FIRST = ' data-padfirst';                                  // where the ring of the controller starts
const tag = (trial) => '<i class="co-tag ' + (trial ? 'trial' : 'real') + '">' + MODE[+trial][0] + '</i>';

const SHUT = { full: '満員', out: '出撃中', version: '版が違う' };
function roomsHTML(v) {
  if (!v.rooms.length) return v.line === 'wait' ? '' : '<p class="co-none">' + ph('いまは開いている部屋がない') + '</p>';
  // Whoever has been invited stays on the version that was shared until the owner moves that on: loading the page anew does not bring him the next one
  const old = v.rooms.some((r) => r.state === 'version') ? '<p class="co-none">' + tx('版が違う部屋には入れない。開き直しても同じなら、このゲームの持ち主が、共有の画面で新しい版に切り替える。') + '</p>' : '';
  return v.rooms.map((r) => '<button type="button" class="co-entry' + (r.state === 'open' ? '' : ' off') + '" data-act="enter" data-v="' + r.code + '"' + (r.state === 'open' && v.state === 'list' ? '' : ' disabled') + '><span><b><bdi>' + esc(r.name || NAMELESS) + '</bdi> <span class="nb">の部屋</span></b><small>' +
    (r.state === 'version' ? ph('どちらもページを|開き直す') : tag(r.trial) + ph(mapName(r.map)) + '<i class="num">' + r.code + '</i>') + '</small></span>' + (SHUT[r.state] ? '<em>' + SHUT[r.state] + '</em>' : '<em><b class="num">' + r.people + '</b>/' + MOST + '人</em>' + svg('chevron')) + '</button>').join('') + old;
}
function listFoot(v) {
  if (v.state !== 'list') return button('stop', 'やめる', 'ghost') + button('make', '部屋を作る', '', true);      // where it was: making a room takes a second, and who taps once more in it wants the room
  const open = v.rooms.some((r) => r.state === 'open');          // then the rooms are what one looks at
  return '<button class="btn ghost" type="button" data-close>閉じる</button>' + button('make', '部屋を作る', open ? '' : 'primary', v.line !== 'ok');
}

const justNow = (ms) => clock() - copied.at < ms, copies = () => (copied.ok && justNow(2500) ? svg('check') + '写した' : COPY + '招待の文を写す'), waits = (v) => v.lead && v.step.what === 'alone';                                       // alone: then this is the thing to do
function headHTML(v) { return '<h3 class="dlg-title">部屋 <b class="num">' + v.code + '</b></h3>' + (leaving ? '' : button('leave', '部屋を出る', 'small ghost')); }
/** Above everything that scrolls: whoever sets off for real can lose what he takes along. The maker chooses, all the others read what he has chosen. */
function modeHTML(v) {
  if (!v.map) return '';
  const say = MODE[+v.trial], off = v.step.what === 'asking', only = v.map === ATOLL;       // nobody can try out the atoll
  const lined = storyPerk(G.profile, 'keep');
  const hint = only ? '遠凪環礁は本番のみ。倒れて助けが間に合わなければ、装備を失う。' + (lined ? 'ポーチに入る戦利品は1点だけ' : 'ポーチは持込専用')
    : !v.trial && kitOnly(v.map) ? '装備も戦利品も本物。倒れて救助が遅れると装備を失う。' + (lined ? 'セーフポーチに入る戦利品は1点だけ' : 'セーフポーチは持ち込み専用') : say[1];
  if (!v.lead) return '<p class="co-is ' + (v.trial ? 'trial' : 'real') + '"><b>' + say[0] + '</b><span>' + tx(hint) + '</span></p>';
  return '<div class="co-modes" role="group" aria-label="本番か試し歩きか">' + [0, 1].map((t) => '<button type="button" class="co-kind ' + (t ? 'trial' : 'real') + '" data-act="mode" data-v="' + t + '" aria-pressed="' + (+v.trial === t) + '"' + (off || (t && only) ? ' disabled' : '') + '>' + MODE[t][0] + '</button>').join('') + '</div><p>' + tx(hint) + '</p>';
}
const STATE = { raid: ['deploy', '出撃中'], quiet: ['clock', '通信待ち'], home: ['', '準備中'], lead: ['star', 'まとめ役'], ready: ['check', '準備よし'], busy: ['', '準備中'] };
/** ask: the first of the free places, for the one he wants to have here */
function placeHTML(p, ask) {
  if (!p) return ask ? '<li class="none ask">' + button('copy', copies(), 'small ghost') + '</li>' : '<li class="none"><i></i><span>空き</span></li>';
  const [sign, word] = STATE[p.state];
  return '<li class="' + p.state + '"><i>' + (sign ? svg(sign) : MORE) + '</i><span><b><bdi>' + esc(p.name) + '</bdi></b>' + (p.me ? '<small>自分</small>' : '') + (p.lead && p.state !== 'lead' ? '<small>まとめ役</small>' : '') + (p.state === 'home' ? '<small>拠点</small>' : '') + '</span>' +
    (p.shut ? '<em class="shut">' + ph('まだ行けない') : '<em>' + ph(word)) + '</em></li>';
}
function targetHTML(v) {
  const say = v.sky ? skyText(v.sky) : '', sky = say && '<p class="co-sky">' + svg('fog') + '<span>天候</span>' + ph(say) + '</p>';
  const pass = v.map === ATOLL ? '<p class="co-sky">' + svg('key') + '<span>カードキー</span>' + ph(v.lead ? '1枚で|全員が渡れる' : 'まとめ役の1枚で|全員が渡れる') + '</p>' : '';
  if (!v.lead) return '<h4>行き先</h4><p><b>' + ph(mapName(v.map) || '–') + '</b><small>' + (v.maker ? '<bdi>' + esc(v.maker) + '</bdi>が決める' : '') + '</small></p>' + pass + sky;
  return '<h4>行き先</h4><div class="co-maps" role="group" aria-label="行き先">' + Object.values(MAPS).map((m) => {
    const no = !lobby.opens(lobby.self, m.id);
    return '<button type="button" class="co-map" data-act="map" data-map="' + m.id + '" aria-pressed="' + (v.map === m.id) + '"' + (no || v.step.what === 'asking' ? ' disabled' : '') + '>' + ph(m.name) + (no ? '<small>' + svg('lock') + 'Lv ' + m.minLevel + '</small>' : '') + '</button>';
  }).join('') + gateHTML(v) + '</div>' + pass + sky;
}
/** The atoll: only for real, and only with a card of the one who leads. */
function gateHTML(v) {
  const n = card(), no = !n || v.trial;
  return '<button type="button" class="co-map gate" data-act="map" data-map="' + ATOLL + '" aria-pressed="' + (v.map === ATOLL) + '"' + (no || v.step.what === 'asking' ? ' disabled' : '') + '>' + ph(mapName(ATOLL)) + '<small>' + svg(no ? 'lock' : 'key') + (n ? (v.trial ? '本番のみ' : 'カードキー ' + n + '枚') : 'カードキーが必要') + '</small></button>';
}
/** The room is for the atoll, and I lead it without a card: sold, or the one who had it has left the room to me. */
const poor = (v) => v.lead && v.map === ATOLL && !card();
function stepHTML(v) {
  if (leaving) return lineHTML('warn', v.places.length > 1 ? '部屋を出ますか？ |同じコードで|また入れます。' : '部屋を閉じますか？ |伝えたコードは|使えなくなります。', 'warn');
  if (poor(v)) return lineHTML('key', 'カードキーがない。|行き先を変える', 'warn');
  const { what, who } = v.step, [sign, say] = STEP[what];
  return lineHTML(sign, say(folk(who)), what === 'go' ? 'good' : sign === 'warn' || what === 'line' ? 'warn' : '');
}
/** While he waits for the first one: who can come at all. Then: what is different out there. And what becomes of a phone that he puts away: he has to, to send the code. */
function footHTML(v) {
  return tx(waits(v) ? '入れるのは、claude.ai でこのゲームに招待され、最初のレイドを終えた人。' : '仲間と出撃中は止まらない。メニューを開いても時間と敵は動く。') + '<br>' +
    tx(isTouch() ? 'ほかのアプリを開くか画面が消えると、部屋から外れる。この画面に戻ると、また入る。' : 'スマホの仲間は、ほかのアプリを開くと外れ、戻るとまた入る。');
}
/** What is not in order before a raid for real, in a word that finds room on a button: what can cost him most comes first. Alone the 出撃 tab says all of it beside its own button,
 *  and that lies under the sheet. The two that weigh most; of anything else only that there is something. */
const LACKS = [[/^重傷/, '重傷'], [/^骨折/, '骨折'], [/の弾がない$/, '弾切れ'], [/^戦利品/, '戦利品あり'], [/^医薬品/, '医薬品なし'], [/予備弾がない$/, '予備弾なし'], [/^喉/, '渇き'], [/^腹/, '空腹']], WIDE = 8;      // letters
function lacks() {
  const notes = safe(() => deployNotes(G.profile), []), [a, b] = LACKS.filter(([is]) => notes.some((n) => is.test(n))).map(([, say]) => say);
  return !a ? (notes.length ? '装備を確かめる' : '') : b && (a + b).length < WIDE ? a + '・' + b : a;
}
function roomFoot(v) {
  if (leaving) return button('stay', '戻る', 'ghost') + button('out', v.places.length > 1 ? '部屋を出る' : '部屋を閉じる', 'danger');
  // The button says itself what he agrees to. While his own page asks him it keeps the ring, but takes no press; where he cannot go (closed) there is nothing to be ready for
  const { what } = v.step, wait = what === 'check', look = ' two ' + (v.trial ? 'trial' : 'real'), more = FIRST + (wait ? ' aria-disabled="true"' : ''), to = v.map ? '<small>' + MODE[+v.trial][0] + '・' + mapName(v.map) + '</small>' : '';
  const say = (text) => '<span>' + (wait ? '確かめている…' : text) + '</span>' + to;
  const own = v.trial || !v.map ? '' : lacks();
  return (own ? button('base', '<span>拠点に戻る</span><small>' + own + '</small>', 'ghost two own') : button('base', '拠点に戻る', 'ghost')) + (!v.lead ? button('ready', say(v.ready ? '準備を取り消す' : '準備よし'), (v.ready ? '' : 'primary') + look, what === 'asking' || (!v.ready && (what === 'closed' || !v.map)), ' data-v="' + (v.ready ? 0 : 1) + '"' + more)
    : waits(v) ? button('copy', copies(), 'primary', false, FIRST) : button('go', say('出撃する'), 'primary' + look, poor(v) || !['go', 'rest', 'check'].includes(what), more));
}
