// First-raid coaching (core): short contextual hints, each shown once per profile at the moment it matters.
// Hints go through HUD.toast(msg, 'info'), at most one every few seconds (queued). Seen ids live in
// profile.flags.tips so a hint never repeats, even across raids or devices. Pure presentation: never touches the sim.
import { on } from '../core/events.js';
import { G } from '../core/state.js';
import { HUD } from './hud.js';
import { Input } from '../core/input.js';

const GAP = 5.5;          // seconds between two hints
const MAX_TIPS_RAIDS = 3; // hints only during the first raids of a profile

// The HUD already shows the four basic first-raid tips (move/aim/fire, looting, extracting, healing) as a card;
// these are the situational ones it does not cover.
const TIPS = {
  tap: '右側をタップすると、見えている敵に自動で照準して1発撃つ',
  inv: 'アイテムはドラッグで移動。セーフポーチの中身は死んでも失わない',
  bleed: '出血している！「回復」で包帯を使え',
  lowhp: '体力が少ない。物陰に隠れて回復しよう',
  hurt: '画面の縁の赤い印が、撃ってきた方向だ',
  tide: '残り2分。0:00を過ぎると白潮で体力が削られる。急げ',
  sound: '見えない敵の足音や銃声は、画面の輪の上に表示される',
  switch: '制御盤を入れると、しばらくして最終貨物便が来る',
  pay: '旧料金所はCRを払えば通れる。払った額は戻らない',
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
    active = !!(p && p.stats && (p.stats.raids || 0) <= MAX_TIPS_RAIDS && !(p.settings && p.settings.tips === false));
    for (const f of offs) { try { f(); } catch (e) { /* ignore */ } }
    offs = [];
    if (!active) return;
    const sub = (name, fn) => { const off = on(name, fn); if (typeof off === 'function') offs.push(off); };
    sub('bleed', (e) => { if (!e || !e.a || e.a === (raid && raid.player)) want('bleed'); });
    sub('loot_open', () => want('inv'));
    sub('hit', (e) => { if (raid && e && e.target === raid.player) want('hurt'); });
  },
  /** Per frame (after HUD.update). */
  update(r, dt) {
    if (!active || !r || r !== raid || r.state !== 'play') return;
    tRaid += dt; since += dt;
    const p = r.player;
    if (p) {
      const tut = !!(G.profile && G.profile.flags && G.profile.flags.tutorial);
      if (tRaid > (tut ? 40 : 12) && isTouch()) want('tap');
      if (tRaid > 50) want('sound');
      const it = r.interactTarget;
      if (it && it.type === 'switch') want('switch');
      if (it && it.type === 'pay') want('pay');
      if (p.hp > 0 && p.hp < (p.maxHp || 100) * 0.5) want('lowhp');
      if (r.timeLeft <= 120 && r.timeLeft > 0) want('tide');
    }
    if (tRaid < 6) return; // the HUD's intro card is up
    if (since >= GAP && queue.length) {
      // urgent hints jump the queue
      const urgent = ['bleed', 'lowhp', 'tide', 'hurt'];
      let i = queue.findIndex((id) => urgent.includes(id));
      if (i < 0) i = 0;
      const id = queue.splice(i, 1)[0];
      seen()[id] = 1;
      since = 0;
      try { HUD.toast(TIPS[id], 'info'); } catch (e) { /* ignore */ }
    }
  },
  end() {
    raid = null; active = false; queue = [];
    for (const f of offs) { try { f(); } catch (e) { /* ignore */ } }
    offs = [];
  },
};
