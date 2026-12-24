// Coaching (core): short contextual hints, each shown once per profile the first time something new happens. The basics (BASIC)
// only come up in the first raids of a profile; the rest whenever its moment comes, be it the fiftieth raid.
// Hints go through HUD.toast(msg, 'tip'), one at a time, a few seconds apart, never in a fight (CALM seconds without a shot
// close by, a hit or a throw) and never beside the tip card of the first raid. What is over by then waits for the next time. Seen ids live in
// profile.flags.tips so a hint never repeats, even across raids or devices. Pure presentation: never touches the sim.
// Nothing is shown (and the clocks stand still) while the inventory, the full map, the pause menu or any dialog
// covers the HUD; a hint counts as seen only once it was actually displayed. The 'inv' hint is about the
// inventory, so it waits for the overlay and appears in the overlay's own message line (InvUI.hint).
import { on } from '../core/events.js';
import { G } from '../core/state.js';
import { HUD } from './hud.js';
import { InvUI } from './invui.js';
import { modalOpen } from './dialog.js';
import { Input } from '../core/input.js';
import { byKeys } from './padglyph.js';
import { PLAYER } from '../config.js';
import { throwPick } from '../raid/throw.js';
import { loadEffect } from '../raid/actor.js';

const GAP = 5.5;          // seconds between two hints
const CALM = 4;           // seconds of quiet before a hint comes up
const LOUD = 620;         // px: a shot of others within this is a fight
const MAX_TIPS_RAIDS = 3; // the basics only during the first raids of a profile
const LOAD = ' kg を超えると走れない。いらない物は置いていけ';
const BASIC = new Set(['tap', 'inv', 'bleed', 'lowhp', 'body', 'hurt', 'tide', 'sound', 'switch', 'pay']);

// The HUD already shows the four basic first-raid tips (move/aim/fire, looting, extracting, healing) as a card;
// these are the situational ones it does not cover.
export const TIPS = {
  tap: '照準側をタップすると、視界内の敵を自動で狙って1発撃つ',
  inv: '品物をドラッグ。指なら先に長押し。セーフポーチの中身は倒れても残る',
  bleed: '出血している。「出血」のボタンで止血しろ',
  heavy: '大出血は自然には止まらない。止血帯か圧迫包帯がいる',
  lowhp: '頭か胸のHPが尽きると死ぬ。物陰で手当てしろ',
  frac: '骨折すると脚は走れず、腕は狙いが荒れる。副木で固定する',
  body: '左上の人形は体の各部。タップすると詳しく見える',
  hurt: '画面の縁の赤い印が、撃ってきた方向だ',
  corner: '同じ角から続けて顔を出すな。敵がそこを狙って待っている',
  tide: '残り2分。0:00になると白潮でHPが減り始める',
  sound: '周囲のリングは、視界外の足音や銃声の方向を示す',
  throw: '「投げる」を押したまま引くと狙える。離すと投げる',
  jam: '弾が詰まったら「直す」。傷んだ銃ほどよく詰まる。修理はヨイチの店で',
  load: PLAYER.weight.hard + LOAD,                   // the HUD has just said that the feet are slower; words() puts in what this runner can carry
  water: '左上の細い線は水と食べ物の残り。尽きるとHPが減る。所持品から何か飲め',
  food: '食べ物は所持品から使う。空腹が続くとHPが減る',
  scope: '倍率つきの照準器は、狙っている間だけ前が遠くまで見える。脇は見えにくい',
  lock: '鍵か工具があれば静かに開く。こじ開ける音は遠くまで届く',
  radio: '無線の印は、応援を呼んでいる敵の方向。輪が閉じる前に倒せば来ない',
  ears: '音の印の横の形で勢力が分かる。{mark:stray}ストレイ、{mark:warden}ウォーデン、{mark:rival}ライバル、{mark:boss}ボス',   // Lv 30 of 聞き耳 (pingmarks.js)
  switch: '制御盤か非常電源を起動すると、しばらくして迎えが来る',
  pay: '有料の脱出地点はCRを払えば通れる。払った額は戻らない',
};

/** The same with a controller, or with keys and mouse: there are no buttons on the screen, the signs show those of the hand. */
export const TIPS_PAD = {
  inv: '{triangle}で品を持ち、{ok}で置く。{square}ならすぐに移せる。セーフポーチの中身は倒れても残る',
  bleed: '出血している。{do:heal}で止血しろ',
  body: '左上の人形は体の各部。{do:body}で詳しく見える',
  throw: '{do:throw}を押したまま{rs}で狙える。離すと投げる',
  jam: '弾が詰まったら{do:reload}。傷んだ銃ほどよく詰まる。修理はヨイチの店で',
};
/** … where the mouse does it another way. */
export const TIPS_KEYS = {
  inv: '品物をドラッグ。{ShiftLeft}を押してクリックすれば、すぐに移せる。セーフポーチの中身は倒れても残る',
  throw: '{do:throw}を押したまま{mouse}で狙える。離すと投げる',
};
const words = (id) => {
  const p = raid && raid.player;
  if (id === 'lowhp' && raid && raid.co) return '頭か胸のHPが尽きると倒れる。物陰で手当てしろ';      // with others he can be helped up (js/raid/down.js)
  if (id === 'load' && p && p.fit && p.sk) return Math.round(loadEffect(0, p.fit.carry, p.sk.carry).hard * 10) / 10 + LOAD;
  return (byKeys() && TIPS_KEYS[id]) || ((Input.state.pad || byKeys()) && TIPS_PAD[id]) || TIPS[id];
};

let raid = null, active = false, early = false, queue = [], since = GAP, tRaid = 0, calm = 0;
let offs = [];

function seen() {
  const p = G.profile;
  if (!p) return {};
  if (!p.flags) p.flags = {};
  if (!p.flags.tips || typeof p.flags.tips !== 'object') p.flags.tips = {};
  return p.flags.tips;
}

function want(id) {
  if (!active || !TIPS[id] || (!early && BASIC.has(id))) return;
  const s = seen();
  if (s[id] || queue.includes(id)) return;
  queue.push(id);
}

/** True while something covers the HUD (hints would be shown into a hidden or covered HUD). */
function covered(r) {
  if (r.paused) return true;
  try { if (InvUI.isOpen && InvUI.isOpen()) return true; } catch (e) { /* ignore */ }
  try { if (HUD.mapOpen && HUD.mapOpen()) return true; } catch (e) { /* ignore */ }
  try {
    if (modalOpen()) return true;
    const m = typeof document !== 'undefined' ? document.getElementById('modal') : null;   // pause menu / settings
    if (m && m.classList.contains('on')) return true;
  } catch (e) { /* ignore */ }
  return false;
}

/** Is a hint still about something? Those not named here are always worth knowing. */
const STILL = {
  bleed: (p) => !p.body || some(p.body.light), heavy: (p) => some(p.body.heavy), frac: (p) => some(p.body.frac),
  lowhp: (p) => low(p), water: (p) => p.body.water < 35, food: (p) => p.body.energy < 35,
  load: (p) => p.weight > PLAYER.weight.soft + ((p.fit && p.fit.carry) || 0), throw: (p) => !!throwPick(p),
  lock: (p, r) => atLock(r), switch: (p, r) => !!r.interactTarget && r.interactTarget.type === 'switch',
  pay: (p, r) => !!r.interactTarget && r.interactTarget.type === 'pay',
};
const some = (o) => { for (const k in o) if (o[k]) return true; return false; };
const atLock = (r) => { const it = r.interactTarget; return !!it && it.type === 'container' && !!it.obj.lock && !it.obj.lock.open; };
const low = (p) => { const b = p.body; return p.hp > 0 && (p.hp < p.maxHp * 0.35 || (!!b && Math.min(b.hp.head / b.max.head, b.hp.chest / b.max.chest) < 0.5)); };

function invOpen() { try { return !!(InvUI.isOpen && InvUI.isOpen()); } catch (e) { return false; } }

function isTouch() {
  try {
    if (Input.state && Input.state.touch) return true;
    return typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  } catch (e) { return false; }
}

export const Coach = {
  TIPS,
  /** New raid (stats.raids counts the current one). */
  begin(r) {
    raid = r; queue = []; since = 0; tRaid = 0; calm = CALM;
    const p = G.profile;
    active = !!(p && p.stats && !(p.settings && p.settings.tips === false));   // the browser tests switch them off
    early = active && (p.stats.raids || 0) <= MAX_TIPS_RAIDS;
    for (const f of offs) { try { f(); } catch (e) { /* ignore */ } }
    offs = [];
    if (!active) return;
    const sub = (name, fn) => { const off = on(name, fn); if (typeof off === 'function') offs.push(off); };
    sub('bleed', (e) => { if (!e || !e.a || e.a === (raid && raid.player)) want(e && e.heavy ? 'heavy' : 'bleed'); });
    sub('jam', (e) => { if (raid && e && e.a === raid.player) want('jam'); });
    sub('shot', (e) => { if (raid && e && e.a && (e.a === raid.player || Math.hypot(e.x - raid.player.x, e.y - raid.player.y) < LOUD)) calm = 0; });
    sub('boom', (e) => { if (raid && e && Math.hypot(e.x - raid.player.x, e.y - raid.player.y) < LOUD) calm = 0; });
    sub('loot_open', () => want('inv'));
    sub('hit', (e) => { if (raid && e && e.target === raid.player) { calm = 0; want('hurt'); want('body'); if (e.broke) want('frac'); if (e.from && e.from.brain && raid.t - e.from.brain.heldT < 1.5) want('corner'); } });
    sub('radio', (e) => { if (raid && e && e.a && e.phase === 'start' && Math.hypot(e.a.x - raid.player.x, e.a.y - raid.player.y) < 700) want('radio'); });
  },
  /** Per frame (after HUD.update). */
  update(r, dt) {
    if (!active || !r || r !== raid || r.state !== 'play' || r.player.down) return;
    if (covered(r)) {
      // the inventory hint belongs in the inventory: show it there (not while a dialog sits on top)
      if (invOpen() && !r.paused && !modalOpen()) {
        if (!seen().inv && !queue.includes('inv')) want('inv');
        const i = queue.indexOf('inv');
        if (i >= 0 && InvUI.hint && InvUI.hint(words('inv'))) { queue.splice(i, 1); seen().inv = 1; }
      }
      return; // tRaid and the spacing timer stand still
    }
    tRaid += dt; since += dt; calm += dt;
    const p = r.player;
    if (p) {
      const tut = !!(G.profile && G.profile.flags && G.profile.flags.tutorial);
      if (tRaid > (tut ? 40 : 12) && isTouch() && !Input.state.pad) want('tap');
      if (tRaid > 50) want('sound');
      const it = r.interactTarget;
      if (it && it.type === 'switch') want('switch');
      if (it && it.type === 'pay') want('pay');
      if (atLock(r)) want('lock');
      if (tRaid > 20 && tRaid % 1 < dt && (isTouch() || Input.state.pad || byKeys()) && !seen().throw && throwPick(p)) want('throw');   // walks through the bags: once a second
      if (low(p)) want('lowhp');
      const b = p.body;
      if (b) { if (b.water < 35) want('water'); if (b.energy < 35) want('food'); if (some(b.frac)) want('frac'); }
      if (p.weight > PLAYER.weight.soft + ((p.fit && p.fit.carry) || 0)) want('load');
      if (r.view && r.view.zoom > 1.05) want('scope');
      if (p.sk && p.sk.ear.top) want('ears');
      if (r.timeLeft <= 120 && r.timeLeft > 0) want('tide');
    }
    if (tRaid < 6 || !(r.timeLeft > 0)) return; // the HUD's intro card is up; in the white tide only the way out counts (no cover helps)
    if (HUD.tipsOpen && HUD.tipsOpen()) { since = Math.min(since, GAP - 2); return; }   // the card of the first raid speaks first
    if (since >= GAP && calm >= CALM && queue.length && !(p && p.heal)) {   // the button a hint names would stop a treatment
      queue = queue.filter((id) => !STILL[id] || STILL[id](p, r));
      // urgent hints jump the queue
      const urgent = ['heavy', 'bleed', 'lowhp', 'jam', 'radio', 'frac', 'tide', 'lock', 'hurt'];
      let i = -1;
      for (const id of urgent) if (i < 0) i = queue.indexOf(id);
      if (i < 0) i = queue.findIndex((id) => id !== 'inv');   // 'inv' waits for the overlay
      if (i >= 0) {
        const id = queue[i];
        let shown = false;
        try { HUD.toast(words(id), 'tip'); shown = true; } catch (e) { /* stays queued */ }
        if (shown) { queue.splice(i, 1); seen()[id] = 1; since = 0; }
      }
    }
  },
  end() {
    raid = null; active = false; queue = [];
    for (const f of offs) { try { f(); } catch (e) { /* ignore */ } }
    offs = [];
  },
};
