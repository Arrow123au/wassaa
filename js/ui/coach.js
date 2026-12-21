// First-raid coaching (core): short contextual hints, each shown once per profile at the moment it matters.
// Hints go through HUD.toast(msg, 'info'), at most one every few seconds (queued). Seen ids live in
// profile.flags.tips so a hint never repeats, even across raids or devices. Pure presentation: never touches the sim.
import { on } from '../core/events.js';
import { G } from '../core/state.js';
import { HUD } from './hud.js';
import { Input } from '../core/input.js';

const GAP = 5.5;          // seconds between two hints
const MAX_TIPS_RAIDS = 3; // hints only during the first raids of a profile

const TIPS = {
  move_touch: '左下をドラッグで移動。右下をドラッグで照準し、大きく倒すと射撃',
  move_kbm: 'WASDで移動、マウスで照準、クリックで射撃。Shiftで走る、Cでしのび足',
  tap: '右側をタップすると、見えている敵に自動で照準して1発撃つ',
  loot: '箱の近くで「調べる」を押すと中身を探せる。持ち帰った物はミナトに売れる',
  inv: 'アイテムはドラッグで移動。セーフポーチの中身は死んでも失わない',
  bleed: '出血している！「回復」で包帯を使え',
  lowhp: '体力が少ない。物陰に隠れて「回復」しよう',
  hurt: '被弾した。画面の縁の赤い印が撃ってきた方向だ',
  extract: '脱出地点は上のコンパスに出る。「地図」で場所を確認しよう',
  inex: '脱出地点に留まれ。外に出るとカウントがやり直しになる',
  tide: '残り2分。0:00になると白潮が来て体力を削られる。急げ',
  sound: '音は輪の上に表示される。見えない敵の足音や銃声に注意',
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
    raid = r; queue = []; since = GAP - 3.2; tRaid = 0;
    const p = G.profile;
    active = !!(p && p.stats && (p.stats.raids || 0) <= MAX_TIPS_RAIDS && !(p.settings && p.settings.tips === false));
    for (const f of offs) { try { f(); } catch (e) { /* ignore */ } }
    offs = [];
    if (!active) return;
    want(isTouch() ? 'move_touch' : 'move_kbm');
    const sub = (name, fn) => { const off = on(name, fn); if (typeof off === 'function') offs.push(off); };
    sub('bleed', (e) => { if (!e || !e.a || e.a === (raid && raid.player)) want('bleed'); });
    sub('loot_open', () => want('inv'));
    sub('extract_tick', () => want('inex'));
    sub('hit', (e) => { if (raid && e && e.target === raid.player) want('hurt'); });
  },
  /** Per frame (after HUD.update). */
  update(r, dt) {
    if (!active || !r || r !== raid || r.state !== 'play') return;
    tRaid += dt; since += dt;
    const p = r.player;
    if (p) {
      if (tRaid > 9 && isTouch()) want('tap');
      const it = r.interactTarget;
      if (it && it.type === 'container') want('loot');
      if (p.hp > 0 && p.hp < (p.maxHp || 100) * 0.5) want('lowhp');
      if (tRaid > 70) want('extract');
      if (tRaid > 40) want('sound');
      if (r.timeLeft <= 120 && r.timeLeft > 0) want('tide');
    }
    if (since >= GAP && queue.length) {
      // urgent hints jump the queue
      const urgent = ['bleed', 'lowhp', 'inex', 'tide', 'hurt'];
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
