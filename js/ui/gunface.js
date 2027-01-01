// The verdict on a gun as the player sees it, the same on every card and in the workbench: a large letter with its points, one sentence,
// three distances side by side, what its round does to plates, two or three things to know – and behind two small buttons the finer
// figures and how to read all this. The numbers come from js/game/gunscore.js. HTML strings; dress(root) gives the bars their length.
//   verdictHTML(it, { than (gun to compare with), word (「装備中の」), plain (no sentence and no notes: the workbench) })
//   briefHTML(it, than)   three bars and a word about plates, for the panel beside the mouse
import { App } from '../core/app.js';
import { esc } from '../core/util.js';
import { WCLASS } from '../data/gunsys.js';
import { def } from '../game/itemutil.js';
import { DISTANCES, FIGHT, gunScore, usualRound } from '../game/gunscore.js';
import { gradeBadge, gunBars } from './itemfacts.js';
import { ph, tx } from './dialog.js';

const M = Object.fromEntries(DISTANCES.map((D) => [D.id, Math.round(D.px / 32)]));
/** What a tap on a part of the verdict says. */
const TIPS = {
  grade: '敵を倒すまでの速さを1〜100の点にしたもの。部品と弾で変わる。',
  near: '約' + M.near + ' m。部屋の中や曲がり角で、歩きながら撃ち合うとき。',
  mid: '約' + M.mid + ' m。通路や広場の、いちばん多い撃ち合い。',
  far: '約' + M.far + ' m。霧のふちに見える敵を、立ち止まって撃つとき。',
  dmg: '1発が当たったときの重さ。散弾はすべての粒の合計。弾の種類でも変わる。',
  acc: '止まって撃った弾が、どれだけまとまるか。部品の「精度」で上がる。',
  kick: '撃ち続けても、狙いが散らばりにくい。部品の「反動」と「安定」で変わる。',
  hand: '構える、装填する、歩きながら撃つ。その速さと楽さ。',
  range: '弾が弱らずに届く距離。越えると威力が落ちていく。',
  quiet: '銃声が遠くの敵に聞こえにくい。消音器で大きく上がる。',
};
const HELP = [
  'S・A・B・C・D は、敵を倒すまでの速さでつけた総合の強さ。',
  '距離の数字は、ほかの銃と比べた点数（1〜100）。秒は1人を倒すまでの平均。',
  '「防具に」は、いまの弾が撃ち抜けるクラス。',
  '部品、弾、傷みで変わる。弾が空なら、ふつうの弾で計算する。',
  '▲は装備中の銃より上、▼は下。足止めなどの持ち味は点数の外。',
];
/** What the player has opened stays open on the next card. */
const open = { more: false, help: false, bench: false };

/** 「▲20」 「▼5」: better or worse without a colour; '' where nothing changes. */
export function stepHTML(d, cls = '') {
  d = Math.round(d);
  return d ? '<i class="gv-x ' + (d > 0 ? 'good' : 'bad') + (cls ? ' ' + cls : '') + '">' + (d > 0 ? '▲' : '▼') + '<span class="num">' + Math.abs(d) + '</span></i>' : '';
}
const secs = (q) => (q.s >= FIGHT.cap - 0.5 ? '届かない' : '1人' + q.s.toFixed(1) + '秒');
const bar = (p, was) => '<span class="gv-b' + (was === undefined || Math.round(p) === Math.round(was) ? '' : p > was ? ' up' : ' dn') + '" data-p="' + (p / 100).toFixed(3) + '" data-c="' + ((was ?? p) / 100).toFixed(3) + '"><i></i></span>';
const pips = (n) => '<span class="gv-p" aria-hidden="true">' + [1, 2, 3, 4, 5, 6].map((c) => '<i' + (c <= n ? ' class="on"' : '') + '>' + c + '</i>').join('') + '</span>';
/** 「3まで抜ける」, beside the numbered pips. */
const pierceText = (c) => (c ? c + 'まで抜ける' : '抜けない');

/** The six finer figures, two in a row. */
function moreHTML(it, than, shut = false) {
  const a = gunBars(it), b = than ? gunBars(than) : null;
  return '<div class="gv-six"' + (shut ? ' hidden' : '') + '>' + a.map((r, i) => {
    const p = r.p * 100, was = (b ? b[i].p : r.base) * 100;
    return '<button type="button" class="gv-m" data-gv="' + r.id + '" aria-expanded="false"><span class="gv-k">' + esc(r.k) + '</span>' + bar(p, was) + (stepHTML(p - was) || '<i class="gv-x"></i>') + '</button>';
  }).join('') + '</div>';
}

export function verdictHTML(it, o = {}) {
  const s = gunScore(it), was = o.than ? gunScore(o.than) : null, d = def(it), D = was ? s.n - was.n : 0, arm = s.armour;
  const badge = '<button type="button" class="gv-g gr-' + s.g + '" data-gv="' + (o.plain ? 'grade' : 'help') + '" aria-expanded="' + (!o.plain && open.help) + '" aria-label="総合 ' + s.g + '、' + s.n + '点。強さの見方"><b>' + s.g + '</b><span>' + (o.plain ? '' : '総合') + '<i class="num">' + s.n + '</i>' + (o.plain ? stepHTML(D) : '') + '</span></button>';
  const dist = '<div class="gv-c"' + (o.plain && open.bench ? ' hidden' : '') + '>' + s.dist.map((q, i) => '<button type="button" class="gv-d' + (q.id === s.best ? ' best' : '') + '" data-gv="' + q.id + '" aria-expanded="false"><span class="gv-k">' + q.name + '</span><span class="gv-v"><b class="num">' + q.n + '</b>' + (was ? stepHTML(q.n - was.dist[i].n) : '') + '</span>' +
    bar(q.n, was ? was.dist[i].n : undefined) + '<small>' + secs(q) + '</small></button>').join('') + '</div>';
  const plates = '<button type="button" class="gv-a ' + arm.id + '" data-gv="armour" data-c="' + arm.cls + '" aria-expanded="false"><span class="gv-k">防具に</span><b>' + arm.word + '</b>' + pips(arm.cls) +
    (was && was.armour.cls !== arm.cls ? '<i class="gv-x ' + (arm.cls > was.armour.cls ? 'good">▲' : 'bad">▼') + '</i>' : '') + '<small>' + pierceText(arm.cls) + '</small></button>';
  const tip = '<p class="gv-t" hidden></p>', plain = usualRound(d), usual = gunScore(it, plain), peer = WCLASS[d.wclass].name + 'の中では|' + usual.peer;   // among its class it stands with the round that all of them are judged with
  if (o.plain) return '<div class="gv plain"><div class="gv-h">' + badge + dist + moreHTML(it, o.than, !open.bench) + '</div><div class="gv-l">' + plates + '<button type="button" class="gv-o" data-gv="bench" aria-pressed="' + open.bench + '">' + (open.bench ? '距離' : '細かく') + '</button></div>' + tip + '</div>';
  const vs = was ? '<p class="gv-vs"><span>' + ph((o.word || '') + def(o.than).name) + '</span> <span class="nb">' + gradeBadge(o.than, { n: 1 }) + (D ? ' より ' + stepHTML(D, 'big') : ' と同じ') + '</span></p>' : '<p class="gv-sub">' + ph(peer) + '</p>';
  // The letter goes by the round in the magazine: where another one would make a difference, say so.
  const odd = s.ammo !== plain && (usual.g !== s.g || Math.abs(usual.n - s.n) > 4);
  const load = odd ? '<li><i aria-hidden="true">・</i><span>' + ph(def(s.ammo).name + 'が入っている。|ふつうの弾なら ') + gradeBadge(it, { n: 1, ammo: plain }) + '</span></li>' : '';
  const notes = load + s.notes.slice().sort((a, b) => a.good - b.good).slice(0, 3).map((n) => '<li class="' + (n.good ? 'good' : 'bad') + '"><i aria-hidden="true">' + (n.good ? '+' : '！') + '</i>' + ph(n.t) + '</li>').join('') + (was ? '<li><i aria-hidden="true">・</i>' + ph(peer) + '</li>' : '');
  return '<div class="gv"><div class="gv-h">' + badge + '<div class="gv-w"><p class="gv-say">' + tx(s.say) + '</p>' + vs + '</div></div>' + dist + plates + tip + (notes ? '<ul class="gv-n">' + notes + '</ul>' : '') +
    '<div class="gv-f"><button type="button" class="gv-o" data-gv="more" aria-expanded="' + open.more + '">細かい性能</button><button type="button" class="gv-o" data-gv="help" aria-expanded="' + open.help + '">強さの見方</button></div>' +
    '<div class="gv-more"' + (open.more ? '' : ' hidden') + '>' + moreHTML(it, o.than) + tip + '</div>' +
    '<ul class="gv-help"' + (open.help ? '' : ' hidden') + '>' + HELP.map((t) => '<li>' + tx(t) + '</li>').join('') + '</ul></div>';
}
/** The short form, without anything to press. */
export function briefHTML(it, than) {
  const s = gunScore(it), was = than ? gunScore(than) : null, D = was ? s.n - was.n : 0;
  return '<div class="gv-q"><p>' + gradeBadge(it, { n: 1 }) + stepHTML(D) + '<span>防具に' + s.armour.word + '</span></p>' + s.dist.map((q, i) => '<p class="' + (q.id === s.best ? 'best' : '') + '"><span class="gv-k">' + q.name + '</span>' + bar(q.n, was ? was.dist[i].n : undefined) + '<b class="num">' + q.n + '</b></p>').join('') + '</div>';
}
/** The bars of freshly written HTML get their length (no style attributes: the page forbids them). */
export function dress(root) {
  for (const e of root.querySelectorAll('.gv-b')) { e.style.setProperty('--p', e.dataset.p); e.style.setProperty('--c', e.dataset.c); }
  return root;
}
/** The same as an element. */
export function verdictEl(it, o) { const e = document.createElement('div'); e.innerHTML = verdictHTML(it, o); return dress(e).firstElementChild; }

/** A tap on one of its buttons. Nothing around the card hears of it. */
function press(e) {
  const b = e.target.closest && e.target.closest('[data-gv]'), box = b && b.closest('.gv');
  if (!box) return;
  e.stopPropagation(); e.preventDefault();
  const k = b.dataset.gv;
  App.sfx('ui_click');
  if (k === 'more' || k === 'help') {
    open[k] = !open[k];
    const panel = box.querySelector(k === 'more' ? '.gv-more' : '.gv-help');
    panel.hidden = !open[k];
    for (const x of box.querySelectorAll('[data-gv="' + k + '"]')) x.setAttribute('aria-expanded', String(open[k]));
    if (open[k]) panel.scrollIntoView({ block: 'nearest' });
    return;
  }
  if (k === 'bench') {
    open.bench = !open.bench;
    box.querySelector('.gv-c').hidden = open.bench; box.querySelector('.gv-six').hidden = !open.bench;
    b.textContent = open.bench ? '距離' : '細かく'; b.setAttribute('aria-pressed', String(open.bench));
    return;
  }
  const six = b.closest('.gv-more'), tip = (six || box).querySelector(':scope > .gv-t'), on = b.getAttribute('aria-expanded') !== 'true';
  for (const x of box.querySelectorAll('.gv-d, .gv-a, .gv-m, [data-gv="grade"]')) x.setAttribute('aria-expanded', String(x === b && on));
  for (const t of box.querySelectorAll('.gv-t')) t.hidden = true;
  if (!on) return;
  tip.innerHTML = tx(k === 'armour' ? armourTip(Number(b.dataset.c)) : TIPS[k]);
  tip.hidden = false;
  tip.scrollIntoView({ block: 'nearest' });
}
const armourTip = (c) => (c >= 6 ? 'いちばん重い防具も撃ち抜く。' : c ? 'クラス' + c + 'までは半分以上が抜ける。その上は、ほとんど止められる。' : 'どの防具にも止められる。') + '弾を替えると変わる。';
if (typeof document !== 'undefined') document.addEventListener('click', press, true);
