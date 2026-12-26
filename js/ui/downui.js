// FOGLINE: on the ground, as whoever lies there has it before his eyes (docs/SYSTEMS.md §18; what decides is js/raid/down.js).
//   card    how long somebody can still come: a bar that runs out and the seconds; who is nearest and how far; or who is at work and how long it takes. And the way out, あきらめる
//   words   in the middle when he falls and when he gets up; at the stick, that he can still move, until he has tried it
//   tint    the edges of the picture go dark: enemies, the clock, the way home and the others stay in sight
// What whoever helps him sees is a ring in hud.js, what all the others see is matesui.js, and the rings at the figures are render.js.
// hud.js begins this for a real raid of several people (raid.co) and asks nothing of it in any other: who plays alone has not one element of it and no work.
// Names are what other people typed: text, never markup, and no button signs.
import { COOP, TILE } from '../config.js';
import { on } from '../core/events.js';
import { Input } from '../core/input.js';
import { G } from '../core/state.js';
import { clamp, dist2, esc } from '../core/util.js';
import { canCome, giveUp, held, LAST } from '../raid/down.js';
import { confirmDialog, modalOpen, ph as phrase } from './dialog.js';
import { badge, callName } from './matesui.js';
import { sign } from './padglyph.js';

const D = COOP.down;
const OUT_AT = 1.5;                                       // s he lies there until the way out, which is there from the beginning, takes a press: those before it were meant for the fight
const AGAIN = 0.6;                                        // s after the question in which the same press does not ask it again
const MOVED = 1;                                          // s he has crawled: he knows now that he can
const GAP = 0.4;                                          // s: a silence of the line that is shorter is not spoken of
const SLOW = 0.1;                                         // s between two looks at who is nearest
const ROW_LEAST = 290, ROW_MOST = [440, 520];             // px: the narrowest card with its button beside the words; the widest, on a phone and on a large screen
const STACK_MOST = 210;                                   // … and of one with the button under them
const WORDS = 222;                                        // px that 「倒れた 仲間を待つ 残り28秒」 takes in one line: where it has less, the seconds stand beside the first word and the rest below
const LOW = 330;                                          // px: a window lower than this has no room for words between the clock and whoever lies there; the card says it too
const STALE = ['interact', 'reload', 'swap', 'weapon1', 'weapon2', 'heal', 'eat', 'throw', 'throwNext', 'tapshot'];   // pressed on the ground: nothing of it is to happen when he stands again
const ARROW = '<path d="M21.2 12 8.8 4.2v5.1H2.8v5.4h6v5.1z"/>';

let raid = null, env = null, el = null, bound = false;
let down = false, helper = null;                          // I lie there; who has helped me up
let said = '', still = false, bar = -1, secs = -1, late = null, near, metres = -1, rot = -1, outOn = null, moved = 0, wordOn = null;
let slowT = 0, askT = 0, dlg = null;                      // dlg: the question whether to give up, while it is open
const box = { x0: 0, y0: 0, x1: 0, y1: 0 }, wordBox = { x0: 0, y0: 0, x1: 0, y1: 0 };      // of the card and of the word at the stick, in px of the page

const div = (cls, html = '') => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; return e; };
const show = (e, v) => { if (e.hidden === v) e.hidden = !v; };

function build() {
  const card = div('hud-down', '<i class="hd-bar"><i></i></i><div class="hd-in"><b class="hd-t"></b><span class="hd-say"><span class="hd-w"></span><span class="hd-left"><span class="hd-u"></span><b class="num"></b>秒</span></span>' +
    '<span class="hd-who"><span></span><i>' + env.svg(ARROW, 'f') + '</i><b class="num"></b></span></div>' +
    '<button class="hd-out" type="button" tabindex="-1">' + sign('do:interact') + '<span>あきらめる</span></button>');
  const word = div('hd-word', sign('ls') + '<span><b>ゆっくり</b><b>動ける</b></span>'), tint = div('hud-vig hv-down'), q = (s) => card.querySelector(s);
  el = { card, word, tint, bar: q('.hd-bar > i'), t: q('.hd-t'), w: q('.hd-w'), u: q('.hd-u'), n: q('.hd-left > b'), left: q('.hd-left'),
    who: q('.hd-who'), name: q('.hd-who > span'), arr: q('.hd-who > i'), m: q('.hd-who > b'), out: q('.hd-out') };
  card.hidden = word.hidden = true;
  env.under.append(tint); env.root.append(card, word);
  env.tap(el.out, askOut);
  el.out.addEventListener('click', (e) => { if (e.detail === 0) askOut(); });      // a screen reader
}

/* ------------------------------------------------------------------------------------------------ down, and up again */
function fall() {
  down = true; helper = null;
  said = ''; still = false; bar = secs = metres = rot = -1; late = outOn = wordOn = null; near = undefined; moved = slowT = askT = 0;
  show(el.card, true);
  el.tint.classList.add('on');
  env.fell(true);
  if (Input.getLayout().h >= LOW) env.say(raid.party.some(canCome) ? '倒れた。仲間が助け起こせる' : '倒れた', 'warn', 2.6);
}

function rise() {
  const p = raid.player;
  down = false;
  show(el.card, false); show(el.word, false);
  el.tint.classList.remove('on');
  closeAsk();
  for (const a of STALE) Input.pressed(a);
  env.fell(false);
  if (p.dead || raid.state !== 'play') return;
  env.say(helper ? callName(helper) + 'に助け起こされた' : 'ひとりで起き上がった', 'good', 2.4);
  if (raid.stats.downs >= D.times) env.toast('次に倒れたら、もう助からない', 'warn');
}

/* ------------------------------------------------------------------------------------------------ giving up */
/** Nothing brings it back: he is asked, with the finger on 待つ. The raid goes on meanwhile. */
async function askOut() {
  const r = raid, l = r?.lying;
  if (!down || !l || !outOn || askT > 0 || modalOpen()) return;
  const early = r.landing, lost = early ? 'まだ渡りきっていません。装備もカードキーも元のまま戻ります。' : G.profile?.flags?.tutorial ? '拾った物は失われます（セーフポーチの中身を除く）。初回の保護で、持ち込んだ装備は戻ります。' : '持ち込んだ装備と拾った物はすべて失われます（セーフポーチの中身を除く）。';
  const answer = confirmDialog('あきらめますか？\n' + lost, 'あきらめる', '待つ', true);
  const mine = dlg = document.querySelector('#modal > .dlg');
  const yes = await answer;
  if (dlg === mine) { dlg = null; askT = AGAIN; }
  if (yes && early && !r.landing) { askT = 0; return askOut(); }        // the crossing has come to stand while he was reading: now it would cost him his kit
  if (yes && raid === r && r.lying === l) giveUp(r);
}
/** The question is out of date: he stands again, or it is over. Only if it is still ours: another dialog may have taken its place. */
function closeAsk() {
  if (dlg?.isConnected) { const m = dlg.parentElement; m.classList.remove('on'); m.innerHTML = ''; }
  dlg = null;
}

/* ------------------------------------------------------------------------------------------------ the card */
/** What there is to say, and whether his time runs: somebody helps him; all of them lie there; nobody can come because of my line, or of theirs; or it runs. */
function words(l) {
  const st = l.by ? 'help' + l.by.seat : l.lost > GAP ? 'lost' : !(l.none > GAP) ? 'time' : raid.line?.state === 'cut' ? 'cut' : 'wait';
  if (st === said) return;
  said = st; still = st === 'wait' || st === 'cut';
  el.card.classList.toggle('help', !!l.by); el.card.classList.toggle('still', still);
  el.t.innerHTML = l.by ? '<span><bdi>' + esc(callName(l.by)) + '</bdi>が</span><span>助けている…</span>' : '倒れた';
  el.w.innerHTML = l.by ? 'そのまま待つ' : phrase({ lost: '起きている|仲間がいない', cut: 'つなぎ|直している…', wait: '仲間が戻るのを|待つ' }[st] || '仲間を待つ');
  el.u.textContent = l.by ? 'あと' : '残り';
  show(el.left, st !== 'lost');
  el.card.setAttribute('aria-label', el.t.textContent + '。' + el.w.textContent);
  near = undefined; slowT = 0;
  env.again();                                            // it may be higher or lower now
}

/** The bar and the seconds: of the time that is left, or of the work on him. */
function time(l) {
  const work = l.by ? l.work[l.by.seat] : 0;
  const q = Math.round(clamp(l.by ? work / D.help : l.left / D.s, 0, 1) * 200), n = Math.max(l.by ? 1 : 0, Math.ceil(l.by ? D.help - work : l.left)), hot = said === 'lost' || (said === 'time' && l.left <= LAST);
  if (q !== bar) { bar = q; el.bar.style.transform = env.SX[q]; }
  if (n !== secs) { secs = n; el.n.textContent = n; }
  if (hot !== late) { late = hot; el.card.classList.toggle('late', hot); }
}

/** Who can come, the nearest of them, how far he is and where. */
function nearest(l) {
  const p = raid.player;
  let a = null, d = Infinity;
  if (!l.by) for (const o of raid.party) if (canCome(o)) { const q = dist2(o.x, o.y, p.x, p.y); if (q < d) { d = q; a = o; } }
  const who = a || (still ? 'still' : '');
  if (who !== near) {
    near = who; metres = rot = -1;
    el.who.className = 'hd-who' + (a ? '' : who ? ' word' : ' none');
    if (who) el.name.innerHTML = a ? badge(a) + '<bdi>' + esc(callName(a)) + '</bdi>' : '時間は止まっている';
  }
  if (!a) return;
  const m = Math.min(999, Math.round(Math.sqrt(d) / TILE)), r = (Math.round(Math.atan2(a.y - p.y, a.x - p.x) * 90 / Math.PI) + 180) % 180;
  if (m !== metres) { metres = m; el.m.textContent = m + 'm'; }
  if (r !== rot) { rot = r; el.arr.style.transform = env.ROT[r]; }
}

const within = (b, x, y, m, hw, hh) => x + hw > b.x0 - m && x - hw < b.x1 + m && y + hh > b.y0 - m && y - hh < b.y1 + m;

export const Down = {
  /** A new raid; lent: what hud.js lends (its tables, the root, words in the middle, and what goes and comes back with a fall). */
  begin(r, lent) {
    env = lent; raid = r; down = false; helper = null;
    build();
    if (!bound) { bound = true; on('up', (e) => { if (raid?.isMe(e.a)) helper = e.by; }); }
  },

  end() {
    if (!raid) return;
    if (down) { down = false; env.fell(false); }
    closeAsk();
    el.card.remove(); el.word.remove(); el.tint.remove();
    raid = env = el = helper = null;
  },

  /** Once a frame, before anything else of the HUD is written. */
  update(dt) {
    const l = raid.state === 'play' ? raid.lying : null;
    if (!l !== !down) { if (l) fall(); else rise(); }
    if (!l) return;
    if (askT > 0) askT -= dt;
    words(l); time(l);
    if ((slowT -= dt) <= 0) { slowT = SLOW; nearest(l); }
    const out = l.lain >= OUT_AT && !l.by;
    if (out !== outOn) { outOn = out; el.out.classList.toggle('on', out); }
    if (Input.pressed('interact')) askOut();
    if (raid.player.moving) moved += dt;
    const word = moved < MOVED && !held(raid);
    if (word !== wordOn) { wordOn = word; show(el.word, word); }
  },

  /** Do I lie there? */
  get on() { return down; },

  /**
   * Where the card stands: at the lower edge, in the place of the weapon card; beside the stick of a thumb where it would lie over that.
   * touch: the controls are on the screen; big: a large window. Returns its upper edge.
   */
  layout({ w, h, safe, hints, portrait }, touch, big) {
    const foot = h - safe.b - 8, m = touch ? hints.move : null, right = m && m.x > w / 2;
    let x0 = safe.l + 12, x1 = w - safe.r - 12;
    if (m && m.y + m.r + 8 > foot - 84) { if (right) x1 = m.x - m.r - 10; else x0 = m.x + m.r + 10; }
    const row = x1 - x0 >= ROW_LEAST;
    if (!row && touch) { if (right) x1 = Math.min(x1, w / 2 - 2); else x0 = Math.max(x0, w / 2 + 2); }      // the half of the other thumb is free
    const wide = Math.min(x1 - x0, row ? ROW_MOST[big ? 1 : 0] : STACK_MOST), mid = clamp(w / 2, x0 + wide / 2, x1 - wide / 2);
    const s = el.card.style;
    for (const [k, on] of [['stack', !row], ['slim', wide < 178], ['flip', row && !!right], ['fold', wide - (row ? el.out.offsetWidth + 36 : 22) < WORDS]]) el.card.classList.toggle(k, on);
    box.x0 = Math.round(row ? mid - wide / 2 : right ? x0 : x1 - wide); box.x1 = box.x0 + Math.round(wide);
    s.left = box.x0 + 'px'; s.width = Math.round(wide) + 'px';
    box.y1 = foot; box.y0 = foot - el.card.offsetHeight;                                 // (not its rectangle on the screen: it may just be on its way in)
    // the word: in the ring of the stick, which nobody has touched yet; without one over the card, on a low window beside it
    el.word.classList.toggle('touch', !!m);
    const hw = el.word.offsetWidth / 2, hh = el.word.offsetHeight / 2, side = !m && h < LOW && box.x0 - 2 * hw - 10 > safe.l;
    const x = Math.round(m ? m.x : side ? box.x0 - hw - 10 : (box.x0 + box.x1) / 2), y = Math.round(m ? m.y : side ? (box.y0 + box.y1) / 2 : box.y0 - hh - 7);
    el.word.style.left = x + 'px'; el.word.style.top = y + 'px';
    wordBox.x0 = x - hw; wordBox.x1 = x + hw; wordBox.y0 = y - hh; wordBox.y1 = y + hh;
    return portrait && touch && !row ? Math.min(box.y0, m.y - m.r) : box.y0;
  },

  /** Would a box of half size hw × hh at (x, y) come within m px of the card, or of the word at the stick? */
  hit: (x, y, m, hw, hh) => down && (within(box, x, y, m, hw, hh) || (!!wordOn && within(wordBox, x, y, m, hw, hh))),

  /** dev / tests */
  dbg: () => raid && { on: down, st: said, secs, late, near: near && near.name || near || '', metres, out: outOn, word: wordOn, asked: !!dlg?.isConnected, box: { ...box } },
};
