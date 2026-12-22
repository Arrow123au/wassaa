// First-raid coaching (core): short contextual hints, each shown once per profile at the moment it matters.
// Hints go through HUD.toast(msg, 'info'), at most one every few seconds (queued). Seen ids live in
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

const GAP = 5.5;          // seconds between two hints
const MAX_TIPS_RAIDS = 3; // hints only during the first raids of a profile

// The HUD already shows the four basic first-raid tips (move/aim/fire, looting, extracting, healing) as a card;
// these are the situational ones it does not cover.
export const TIPS = {
  tap: '照準側をタップすると、視界内の敵を自動で狙って1発撃つ',
  inv: '品物をドラッグ。指なら先に長押し。セーフポーチの中身は倒れても残る',
  bleed: '出血している。十字のボタンで止血しろ',
  heavy: '大出血は自然には止まらない。止血帯か圧迫包帯がいる',
  lowhp: '頭か胸のHPが尽きると死ぬ。物陰で手当てしろ',
  frac: '骨折すると脚は走れず、腕は狙いが荒れる。副木で固定する',
  body: '左上の人形は体の各部。タップすると詳しく見える',
  hurt: '画面の縁の赤い印が、撃ってきた方向だ',
  tide: '残り2分。0:00になると白潮でHPが減り始める',
  sound: '周囲のリングは、視界外の足音や銃声の方向を示す',
  throw: '「投げる」を押したまま引くと狙える。離すと投げる',
  lock: '鍵か工具があれば静かに開く。こじ開ける音は遠くまで届く',
  radio: '無線の印は、応援を呼んでいる敵の方向。輪が閉じる前に倒せば来ない',
  switch: '制御盤か非常電源を起動すると、しばらくして迎えが来る',
  pay: '有料の脱出地点はCRを払えば通れる。払った額は戻らない',
};

let raid = null, active = false, queue = [], since = GAP, tRaid = 0;
let offs = [];

function seen() {
  const p = G.profile;
  if (!p) return {};
  if (!p.flags) p.flags = {};
  if (!p.flags.tips || typeof p.flags.tips !== 'object') p.flags.tips = {};
  return p.flags.tips;
}

function want(id) {
  if (!active || !TIPS[id]) return;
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

function invOpen() { try { return !!(InvUI.isOpen && InvUI.isOpen()); } catch (e) { return false; } }

function isTouch() {
  try {
    if (Input.state && Input.state.touch) return true;
    return typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  } catch (e) { return false; }
}

export const Coach = {
  TIPS,
  /** New raid. Hints run only for a profile's first raids (stats.raids counts the current one). */
  begin(r) {
    raid = r; queue = []; since = 0; tRaid = 0;
    const p = G.profile;
    active = !!(p && p.stats && (p.stats.raids || 0) <= MAX_TIPS_RAIDS && !(p.settings && p.settings.tips === false));   // the browser tests switch them off
    for (const f of offs) { try { f(); } catch (e) { /* ignore */ } }
    offs = [];
    if (!active) return;
    const sub = (name, fn) => { const off = on(name, fn); if (typeof off === 'function') offs.push(off); };
    sub('bleed', (e) => { if (!e || !e.a || e.a === (raid && raid.player)) want(e && e.heavy ? 'heavy' : 'bleed'); });
    sub('loot_open', () => want('inv'));
    sub('hit', (e) => { if (raid && e && e.target === raid.player) { want('hurt'); want('body'); if (e.broke) want('frac'); } });
    sub('radio', (e) => { if (raid && e && e.a && e.phase === 'start' && Math.hypot(e.a.x - raid.player.x, e.a.y - raid.player.y) < 700) want('radio'); });
  },
  /** Per frame (after HUD.update). */
  update(r, dt) {
    if (!active || !r || r !== raid || r.state !== 'play') return;
    if (covered(r)) {
      // the inventory hint belongs in the inventory: show it there (not while a dialog sits on top)
      if (invOpen() && !r.paused && !modalOpen()) {
        if (!seen().inv && !queue.includes('inv')) want('inv');
        const i = queue.indexOf('inv');
        if (i >= 0 && InvUI.hint && InvUI.hint(TIPS.inv)) { queue.splice(i, 1); seen().inv = 1; }
      }
      return; // tRaid and the spacing timer stand still
    }
    tRaid += dt; since += dt;
    const p = r.player;
    if (p) {
      const tut = !!(G.profile && G.profile.flags && G.profile.flags.tutorial);
      if (tRaid > (tut ? 40 : 12) && isTouch()) want('tap');
      if (tRaid > 50) want('sound');
      const it = r.interactTarget;
      if (it && it.type === 'switch') want('switch');
      if (it && it.type === 'pay') want('pay');
      if (it && it.type === 'container' && it.obj.lock && !it.obj.lock.open) want('lock');
      if (isTouch() && tRaid > 20 && p.throwId) want('throw');
      const b = p.body;
      if (p.hp > 0 && (p.hp < p.maxHp * 0.35 || (b && Math.min(b.hp.head / b.max.head, b.hp.chest / b.max.chest) < 0.5))) want('lowhp');
      if (r.timeLeft <= 120 && r.timeLeft > 0) want('tide');
    }
    if (tRaid < 6) return; // the HUD's intro card is up
    if (since >= GAP && queue.length) {
      // urgent hints jump the queue
      const urgent = ['heavy', 'bleed', 'lowhp', 'radio', 'frac', 'tide', 'hurt'];
      let i = queue.findIndex((id) => urgent.includes(id));
      if (i < 0) i = queue.findIndex((id) => id !== 'inv');   // 'inv' waits for the overlay
      if (i >= 0) {
        const id = queue[i];
        let shown = false;
        try { HUD.toast(TIPS[id], 'info'); shown = true; } catch (e) { /* stays queued */ }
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
