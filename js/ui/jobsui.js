// 依頼 (hub), four views: 本筋 (the main story in chapters, storyui.js), 張り紙 (the notice board, game/board.js), 依頼主 (the jobs of
// the six traders) and 特典 (what the story has brought for good). 次の目標 stands above all of them: what he follows on the way out and
// in the raid. In each view what pays now stands first, then what is running, then what is still shut and what is done, both folded.
// A card says who asks, where, how far it is, what is missing, what it pays and what it opens.
import { openRelay, relayBanner } from './relayui.js';
import { App } from '../core/app.js';
import { G } from '../core/state.js';
import { esc, fmt } from '../core/util.js';
import { def, itemValue } from '../game/itemutil.js';
import { allItems, countItem } from '../game/inventory.js';
import { handover, handoverGrids, handoverHave, handoverList, handoverWarning, claimTask, taskDef, taskState } from '../game/profile.js';
import { followed, notices, readLetter, renewBoard, tearOff, untilLetter } from '../game/board.js';
import { chapters, lensPieces, storySteps } from '../game/campaign.js';
import { SPARE_HINT, spareCard } from '../game/atoll.js';
import { PERKS, SPARE_CARD } from '../data/campaign.js';
import { LETTERS } from '../data/letters.js';
import { ALL_TASKS as TASKS, goalPlace, goalText } from '../data/tasks.js';
import { CAT_NAMES } from '../data/items.js';
import { TRADERS, TRADER_IDS } from '../data/traders.js';
import { DESTINATIONS, MAPS } from '../data/maps.js';
import { itemSoundOf } from '../core/samples.js';
import { confirmDialog, modal, nm, ph, tx } from './dialog.js';
import { svg, itemImg, setHTML, safe, sheet, foldHTML, toggleFold, hintHTML, hintRead, paintIcons } from './kitui.js';
import { itemCard, wantsOf } from './itemui.js';
import { levelNotice } from './mapui.js';
import { face } from './faceui.js';
import { ringLevel, trustNews } from './shopui.js';
import { chaptersHTML, isFinal, perksHTML, playEnding, storyHead, tellStep } from './storyui.js';

const folds = Object.create(null);   // folded groups the player opened (trader id or 'claimed'), for this session
const fresh = new Set();             // jobs that opened with the last rewards: marked until the hub forgets
let found = null;                    // the job another screen led to
let place = 'all';                   // which running jobs are shown: 'all' | a map id | 'home' (what is done without a raid)
let view = '';                       // 'story' | 'board' | 'givers' | 'perks'; '' until he has looked: then where there is something to collect

const GIVERS = TASKS.filter((t) => !t.ch);                         // the jobs of the traders; the others are the story
const giverOf = (t) => (TRADERS[t.giver] ? t.giver : 'minato');
const stateOf = (p, t) => taskState(p, t.id)?.state || 'locked';
const viewOf = (t) => (t.kind ? 'board' : t.ch ? 'story' : 'givers');
const next = new Map();              // job → the jobs that ask for it
for (const t of TASKS) for (const r of t.requires || []) if (!t.ch || taskDef(r).ch) next.set(r, (next.get(r) || []).concat(t));

function lockText(p, t) {
  const parts = (t.requires || []).filter((r) => p.tasks?.[r]?.state !== 'claimed').map((r) => '「' + (taskDef(r)?.name || r) + '」を完了');
  if ((t.minLevel || 1) > (p.level || 1)) parts.push('Lv ' + t.minLevel + ' 以上');
  return parts.join('・') || 'まもなく解放';
}

/** 「3 / 5」, money in short: 「60,000」 is told by the goal itself. */
export const countText = (goal, prog) => (goal.type === 'loot_value' ? '' : prog + '/' + (goal.n || 1));
/** What a goal asks for, with the places where a narrow line may break. */
export const goalWords = (g) => ph(goalText(g).replace(/(出撃で|までに|まで(?!に)|抑えて|回(?=脱出)|CR分の|分の|から敵を|撃って|銃で|拳銃で|箱を|図鑑に|収集品を|信頼を|記録を|回続けて|以内に|一度に|離れて|撃たずに|倒さずに|にある|を)(?=.)/g, '$1|'));
const goalHTML = (t) => (goalPlace(t.goal) ? '<small>' + esc(goalPlace(t.goal)) + '</small><wbr>' : '') + goalWords(t.goal);

/** What still lacks for a job, in words: [text, enough] or null. */
function lackOf(p, t, prog) {
  const g = t.goal, need = (g.n || 1) - prog;
  if (g.type !== 'handover') return null;
  const have = handoverHave(p, t);
  return have >= need ? ['渡せる品がそろっている', true] : [(have ? '手持ち ' + have + '点。' : '手持ちなし。') + 'あと ' + (need - have) + '点', false];
}

/** What he cannot know from the goal alone: that the chart shows the place, and that the weather has to be right. */
function hintOf(p, t) {
  const g = t.goal;
  if (t.ch && g.map === 'atoll' && spareCard(p)) return '<p class="tk-lack">' + svg('key') + '<span>' + tx(SPARE_HINT) + '</span></p>';
  if (!(g.place || g.type === 'wanted' || g.type === 'visit')) return '';
  const where = g.type === 'visit' ? 'レイドの地図に|場所の印が付く' : g.type === 'wanted' ? '名のある相手。|レイドの地図に|居場所の印が付く' : '箱のどれかに入っている。|レイドの地図に|印が付く';
  return '<p class="tk-lack">' + svg('pin') + '<span>' + ph(where + (g.when ? '。|天気が合わない日は現れない' : '')) + '</span></p>';
}

/** Where a tap leads that helps with the goal: [act, value, label] */
function wayOf(p, t) {
  const g = t.goal;
  if (g.type === 'dex') return ['go', 'dex', '図鑑を見る'];
  if (g.type === 'sets') return ['go', 'sets', '収集を見る'];
  if (g.type === 'trust') return ['go', 'trust', '取引へ'];
  if (g.type === 'notices') return ['view', 'board', '張り紙を見る'];
  if ((g.type === 'handover' && !g.place) || !DESTINATIONS[g.map]) return null;
  const to = g.map === 'atoll' && t.ch && spareCard(p) ? SPARE_CARD.map : g.map;              // without a card the way leads over the cape
  return (DESTINATIONS[to].minLevel || 1) <= (p.level || 1) && p.flags.map !== to ? ['go', 'map:' + to, '出撃先に選ぶ'] : null;
}

function rewardHTML(t) {
  const r = t.reward || {}, by = giverOf(t);
  return '<div class="tk-rw"><span class="tk-rw-l">報酬</span>' + (r.cr ? '<b class="num">' + fmt(r.cr) + ' CR</b>' : '') + (r.xp ? '<b class="num">' + fmt(r.xp) + ' XP</b>' : '') +
    '<span class="tk-tr">' + esc(TRADERS[by].name) + 'の信頼 <b class="num">+' + fmt(r.trust || r.cr || 0) + '</b></span>' +
    (r.perk ? '<span class="tk-perk">' + svg('star') + ph('特典「' + PERKS[r.perk].name + '」') + '</span>' : '') +
    (r.items || []).map(([id, k]) => { const d = def(id); return '<button type="button" class="tk-ri r' + d.rarity + '" data-act="item" data-id="' + esc(id) + '" aria-label="' + esc(d.name) + ' ' + k + '点">' + itemImg(d) + '<b class="num">×' + k + '</b></button>'; }).join('') + '</div>';
}

function taskCard(p, t) {
  const s = taskState(p, t.id) || { state: 'locked', progress: 0 }, st = s.state, n = t.goal.n || 1, by = giverOf(t), paper = t.kind, mine = followed(p)?.id === t.id;
  const prog = Math.min(n, s.progress || 0);
  const head = '<header class="tk-h"><span class="tk-face' + (paper ? ' paper' : '') + '">' + (t.letter ? itemImg(def(t.letter)) : paper ? svg('tasks') : face(by)) + '</span><div class="tk-id"><h4 class="tk-name">' + ph(t.name) + '</h4><span class="tk-by">' + (paper ? ph(t.by) : esc(TRADERS[by].name) + 'の依頼') + '</span></div>' +
    (t.part ? '<span class="tag glass">' + 'レンズの硝子</span>' : t.kind === 'bounty' ? '<span class="tag warn">懸賞</span>' : '') +
    (fresh.has(t.id) && st === 'active' ? '<span class="tag good">新しい</span>' : '') + '</header>';
  const count = st === 'active' || st === 'done' ? (n > 1 || t.goal.type === 'handover' ? countText(t.goal, prog) : '') : '';
  const goal = '<div class="tk-goal"><span>' + goalHTML(t) + '</span>' + (count ? '<b class="num">' + count + '</b>' : '') + '</div>';
  const open = st === 'active' || st === 'done';
  if (!open) return '<article class="panel tk st-' + esc(st) + '" data-task="' + esc(t.id) + '"><h4 class="tk-name">' + ph(t.name) + '</h4>' + goal +
    (st === 'claimed' ? '' : rewardHTML(t) + '<p class="tk-lock">' + svg('lock') + ph(lockText(p, t)) + '</p>') + '</article>';
  const lack = st === 'active' ? lackOf(p, t, prog) : null, way = st === 'active' ? wayOf(p, t) : null;
  const wanted = t.goal.item && st === 'active' ? '<button type="button" class="tk-item r' + def(t.goal.item).rarity + '" data-act="item" data-id="' + esc(t.goal.item) + '"><span class="tk-pic">' + itemImg(def(t.goal.item)) + '</span><span class="tk-it"><b>' + nm(def(t.goal.item).name) + '</b><span class="' + (lack[1] ? 'good' : '') + '">' + ph(lack[0]) + '</span></span>' + svg('chevron', 'go') + '</button>'
    : lack ? '<p class="tk-lack' + (lack[1] ? ' good' : '') + '">' + svg(lack[1] ? 'check' : 'box') + '<span>' + ph('種類は問わない。|' + lack[0]) + '</span></p>' : '';
  const keep = st === 'active' ? '<button class="btn small ghost tk-mark" type="button" data-act="track" data-id="' + esc(t.id) + '" aria-pressed="' + mine + '">' + svg(mine ? 'check' : 'pin') + (mine ? '次の目標' : '目標にする') + '</button>' : '';
  const off = paper && st === 'active' ? '<button class="btn small ghost" type="button" data-act="tear" data-id="' + esc(t.id) + '">はがす</button>' : '';
  const act = st === 'done' ? '<button class="btn primary" type="button" data-act="claim" data-id="' + esc(t.id) + '">報酬を受け取る</button>'
    : t.goal.type === 'handover' && !(way && !handoverHave(p, t)) ? '<button class="btn' + (lack[1] ? ' primary' : '') + '" type="button" data-act="hand" data-id="' + esc(t.id) + '"' + (handoverHave(p, t) ? '' : ' disabled') + '>納品する</button>'
      : way ? '<button class="btn" type="button" data-act="' + way[0] + '" data-id="' + esc(t.id) + '" data-v="' + way[1] + '">' + way[2] + '</button>' : '';
  const then = (next.get(t.id) || []).filter((x) => stateOf(p, x) === 'locked');
  return '<article class="panel tk st-' + esc(st) + (paper ? ' paper' : '') + (mine ? ' mine' : '') + '" data-task="' + esc(t.id) + '">' + head +
    '<p class="tk-desc">' + tx(t.desc) + '</p>' + goal + '<div class="bar tk-bar"><i data-p="' + (st === 'done' ? 1 : prog / n).toFixed(3) + '"></i></div>' + wanted + (st === 'active' ? hintOf(p, t) : '') + rewardHTML(t) +
    '<div class="tk-foot">' + (then.length ? '<p class="tk-then">' + ph('次に開く：' + then.slice(0, 2).map((x) => '「' + x.name + '」').join('') + (then.length > 2 ? 'ほか' + (then.length - 2) + '件' : '')) + '</p>' : '') + (keep || off ? '<div class="tk-side">' + keep + off + '</div>' : '') + (act ? '<div class="tk-act">' + act + '</div>' : '') + '</div></article>';
}

/** What to do when nothing is active: the level that opens the next job, or a word of thanks after the last one. */
function noTasksText(p, locked) {
  if (!locked.length) return '依頼はすべて片付いた。|大した腕だ。';
  const lv = levelAhead(p, locked);
  return 'いま受けられる依頼はない。' + (lv ? '|Lv ' + lv + ' で次の依頼が開く。' : '');
}
/** The lowest level that opens one of these jobs without another job before it, or 0. */
function levelAhead(p, list) {
  const l = list.filter((t) => (t.requires || []).every((id) => stateOf(p, taskDef(id)) === 'claimed')).map((t) => t.minLevel || 1);
  return l.length ? Math.min(...l) : 0;
}

/** Running jobs: what can be handed in completely first, then the nearest to its end. */
function rank(p, t) {
  const s = taskState(p, t.id), n = t.goal.n || 1, left = n - Math.min(n, s.progress || 0);
  if (t.id === found) return 3;
  if (t.goal.type === 'handover' && handoverHave(p, t) >= left) return 2;
  return 1 - left / n;
}

const MANY = 6;
/** Where a running job can be worked on: with a map chosen, its own jobs and those that count anywhere. */
const isAt = (t, id) => (id === 'home' ? !goalPlace(t.goal) || t.goal.type === 'handover' : goalPlace(t.goal) === MAPS[id].name || (goalPlace(t.goal) && (t.goal.map === 'any' || t.goal.type === 'streak')));
/** Chips over a long list of running jobs. */
function placeChips(p, list) {
  const l = [['all', 'すべて'], ...Object.values(MAPS).filter((m) => (m.minLevel || 1) <= p.level).map((m) => [m.id, m.name.slice(2).replace('地区', '')]), ['home', '納品']].filter(([k]) => k === 'all' || list.some((t) => isAt(t, k)));
  if (list.length <= MANY) { place = 'all'; return ''; }
  if (!l.some(([k]) => k === place)) place = 'all';
  return '<div class="tr-cats" role="group" aria-label="場所で絞る">' + l.map(([k, name]) => '<button class="chip-btn' + (place === k ? ' on' : '') + '" type="button" data-act="place" data-v="' + k + '" aria-pressed="' + (place === k) + '">' + esc(name) + '</button>').join('') + '</div>';
}

/** 次の目標, above every view: what it asks for, how far it is, and a tap that leads to its card. */
function goalStrip(p) {
  const t = followed(p);
  if (!t) return '';
  const s = taskState(p, t.id), n = t.goal.n || 1, done = s.state === 'done', prog = Math.min(n, s.progress || 0);
  return '<button type="button" class="panel tk-next' + (done ? ' done' : '') + '" data-act="show" data-id="' + esc(t.id) + '"><span class="tk-next-l">' + (done ? '報酬あり' : '次の目標') + '</span><span class="tk-next-t"><b>' + ph(t.name) + '</b><span>' + goalHTML(t) + '</span></span>' +
    (!done && n > 1 ? '<b class="num">' + countText(t.goal, prog) + '</b>' : '') + svg('chevron', 'go') + '</button>';
}

/** The letters with a price on something that lie in the stash or the kit. */
const lettersOf = (p) => handoverGrids(p).flatMap((g) => g.items.filter((e) => Object.hasOwn(LETTERS, e.it.id)).map((e) => ({ it: e.it, grid: g })));

function boardHTML(p, cards, head) {
  const list = notices(p), done = list.filter((e) => e.state.state === 'done').map((e) => e.def), open = list.filter((e) => e.state.state === 'active').map((e) => e.def), letters = lettersOf(p);
  const special = open.filter((t) => t.kind === 'bounty'), small = open.filter((t) => t.kind !== 'bounty');
  return (done.length ? head('報酬あり', done.length) + cards(done) : '') +
    (letters.length ? head('手持ちの懸賞状', letters.length) + '<div class="tk-letters">' + letters.map(({ it }) => { const d = def(it); return '<button type="button" class="panel tk-letter r' + d.rarity + '" data-act="letter" data-u="' + esc(it.u) + '"><span class="tk-pic">' + itemImg(d) + '</span><span class="tk-it"><b>' + nm(d.name) + '</b><span>' + esc(MAPS[d.bounty.goal.map].name) + '</span></span><i class="btn small">読む</i></button>'; }).join('') + '</div>' : '') +
    (special.length ? head('懸賞', special.length, '懸賞状で張り出した') + cards(special) : '') +
    (small.length ? head('張り紙', small.length, '出撃のたび、日が変わるたびに新しくなる') + cards(small) : '') +
    (open.length + done.length ? '' : '<p class="tk-none">' + ph('いまは何も貼られていない。|次の出撃のあとに新しい紙が出る') + '</p>') +
    '<p class="tk-note">' + ph('片付けた張り紙 ') + '<b class="num">' + fmt(p.board?.done || 0) + '</b>' + ph('件。|あと') + '<b class="num">' + untilLetter(p) + '</b>' + ph('件で|懸賞状が1通つく。|懸賞状は箱からも出て、|読むと手ごわいが|実入りのよい懸賞が|張り出される') + '</p>';
}

function giversHTML(p, cards, head) {
  const groups = { done: [], active: [], locked: [], claimed: [] };
  for (const t of GIVERS) (groups[stateOf(p, t)] || groups.locked).push(t);
  groups.active = groups.active.map((t) => [t, rank(p, t)]).sort((a, b) => b[1] - a[1]).map((e) => e[0]);
  const fold = (key, title, list, note) => foldHTML(folds, key, title + '<span class="tk-fold-n"><b class="num">' + list.length + '</b>件</span>', note, cards(list), 'tk-fold');
  const shut = TRADER_IDS.map((id) => {
    const list = groups.locked.filter((t) => giverOf(t) === id);
    if (!list.length) return '';
    const lv = levelAhead(p, list);
    return fold(id, '<span class="tk-face">' + face(id) + '</span><b>' + esc(TRADERS[id].name) + '</b>', list, lv > p.level ? '次は Lv ' + lv : '依頼を進めると開く');
  }).join('');
  const claimed = groups.claimed.length;
  return (claimed || groups.done.length ? '' : hintHTML('jobs', ph('依頼をこなすと報酬が出て、|頼んだ商人の信頼も上がる。|信頼が上がると店の品がよくなる'))) +
    (groups.done.length ? head('報酬あり', groups.done.length) + cards(groups.done) : '') +
    relayBanner(p) +
    (groups.active.length ? head('進行中', groups.active.length) + placeChips(p, groups.active) + cards(place === 'all' ? groups.active : groups.active.filter((t) => isAt(t, place))) : '') +
    (groups.done.length + groups.active.length ? '' : '<p class="tk-none">' + ph(noTasksText(p, groups.locked)) + '</p>') +
    (shut ? head('未解放', groups.locked.length, '商人ごと') + '<div class="tk-folds">' + shut + '</div>' : '') +
    (claimed ? '<div class="tk-folds">' + fold('claimed', '<b>完了</b>', groups.claimed, GIVERS.length + '件のうち') + '</div>' : '');
}

const VIEWS = [['story', '本筋'], ['board', '張り紙'], ['givers', '依頼主'], ['perks', '特典']];
/** What can be collected in each view. */
function ready(p) {
  const n = { story: 0, board: 0, givers: 0, perks: 0 };
  for (const t of TASKS) if (stateOf(p, t) === 'done') n[viewOf(t)]++;
  for (const e of notices(p)) if (e.state.state === 'done') n.board++;
  return n;
}
/** Where he begins: where there is something to collect, else with the story; before his first request is done that is the one of the trader. */
const firstView = (p, n) => VIEWS.find(([k]) => n[k])?.[0] || (storySteps(p).length || p.tasks?.first_run?.state === 'claimed' ? 'story' : 'givers');

let parcel = null;
export const Tasks = {
  /** A new visit of the base begins where something can be collected, else with the story. */
  visit() { view = ''; },
  /** Come here from another screen: { task } */
  open(o) {
    parcel = o.relay || null;
    if (parcel) view = 'givers';
    const t = taskDef(o.task);
    if (!t || !G.profile) return;
    found = t.id; place = 'all'; view = viewOf(t);
    unfold(stateOf(G.profile, t), t);
  },
  render(el, ctx) {
    const p = G.profile;
    if (!p) return;
    if (safe(() => renewBoard(p), false)) App.save();              // a new day since the game was opened
    const n = ready(p);
    view ||= firstView(p, n);
    const cards = (list) => '<div class="tk-grid">' + list.map((t) => taskCard(p, t)).join('') + '</div>';
    const head = (title, k, note = '') => '<h3 class="tk-sec">' + title + '<span class="num">' + k + '</span>' + (note ? '<small>' + note + '</small>' : '') + '</h3>';
    const tabs = '<div class="sub tk-tabs" role="tablist" aria-label="依頼">' + VIEWS.map(([k, l]) => '<button type="button" role="tab" data-act="view" data-v="' + k + '" aria-selected="' + (view === k) + '">' + l + (n[k] ? '<span class="n">' + n[k] + '</span>' : '') + '</button>').join('') + '</div>';
    const body = view === 'board' ? boardHTML(p, cards, head) : view === 'perks' ? perksHTML(p) : view === 'givers' ? giversHTML(p, cards, head)
      : storyHead(p) + chaptersHTML(p, folds, (t) => taskCard(p, t), (t) => lockText(p, t), (a, b) => rank(p, b) - rank(p, a));
    const stay = el.dataset.view === view;
    el.dataset.view = view;
    if (!stay) el.innerHTML = '';                                  // another view starts at its top
    setHTML(el, '<div class="tks v-' + view + '"><div class="tk-top">' + goalStrip(p) + tabs + '</div>' + body + '</div>');
    if (!stay) el.scrollTop = 0;
    if (parcel && ctx) { const id = parcel; parcel = null; openRelay(ctx, id); }
    if (found) {
      const card = el.querySelector('[data-task="' + CSS.escape(found) + '"]');
      found = null;
      if (card) { card.classList.add('found'); card.scrollIntoView({ block: 'center', behavior: 'instant' }); }
    }
  },
  click(act, btn, ctx, e) {
    const p = G.profile, id = btn.dataset.id;
    if (!p) return;
    switch (act) {
      case 'relay': openRelay(ctx); return;
      case 'hint': hintRead(btn); App.sfx('ui_click'); return;
      case 'fold': toggleFold(folds, btn, e, '.tk'); App.sfx('ui_click'); return;
      case 'place': place = btn.dataset.v; App.sfx('ui.tab'); ctx.rerender(); return;
      case 'view': view = btn.dataset.v; App.sfx('ui.tab'); ctx.rerender(); return;
      case 'show': { const t = taskDef(id); if (!t) return; found = id; place = 'all'; view = viewOf(t); App.sfx('ui_click'); ctx.rerender(); return; }
      case 'track': p.flags.track = followed(p)?.id === id && p.flags.track === id ? undefined : id; if (!p.flags.track) delete p.flags.track; App.save(); App.sfx('ui_click'); ctx.rerender(); return;
      case 'tear': tear(p, id, ctx); return;
      case 'letter': { const l = lettersOf(p).find((q) => q.it.u === btn.dataset.u); if (l) openLetter(ctx, l.it, l.grid); return; }
      case 'item': App.sfx('ui_click'); itemCard(id, ctx); return;
      case 'go': go(btn.dataset.v, taskDef(id), ctx); return;
      case 'hand': handIn(p, taskDef(id), ctx); return;
      case 'claim': claim(p, id, ctx); return;
      default:
    }
  },
};
/** Open the group a request stands in. */
function unfold(st, t) {
  if (st !== 'locked' && st !== 'claimed') return;
  if (!t.ch) folds[st === 'locked' ? giverOf(t) : 'claimed'] = true;
  else folds['ch' + t.ch + (st === 'locked' ? 'a' : 'p')] = folds['ch' + t.ch] = true;
}

async function tear(p, id, ctx) {
  const t = taskDef(id);
  App.sfx('ui_click');
  if (!t || !(await confirmDialog('「' + t.name + '」の張り紙をはがしますか？\n' + (t.letter ? '懸賞状は戻りません。' : '進みぐあいは消えます。'), 'はがす')) || G.profile !== p) return;
  const r = tearOff(p, id);
  if (r.ok) { App.save(); App.sfx('search', { kind: 'paper' }); App.toast(r.msg, 'info'); }
  ctx.rerender();
}

/**
 * Read a letter with a price on something (at home): its words, what it asks for and pays; then it hangs on the board or goes back
 * into the envelope. Resolves with whether it was hung up. From the board and from the card of the thing (invui.js).
 */
export async function openLetter(ctx, it, grid) {
  const p = G.profile, t = taskDef('bw.' + it.id), d = def(it);
  if (!t) return false;
  App.sfx('search', { kind: 'paper' });
  const asked = modal('<div class="tk-read"><span class="tk-read-pic">' + itemImg(d, false, '', 96) + '</span><h3>' + ph(t.name) + '</h3><p class="tk-read-t">' + tx(t.desc) + '</p><p class="tk-read-by">' + ph(t.by) + '</p>' +
    '<div class="tk-goal"><span>' + goalHTML(t) + '</span></div>' + rewardHTML(t).replace(/data-act="item"/g, 'disabled') + '</div>', [{ label: 'しまう', value: false }, { label: '張り出す', value: true, primary: true }], false);
  paintIcons(document.getElementById('modal'));
  const yes = await asked;
  if (!yes || G.profile !== p) return false;
  const r = readLetter(p, it, grid);
  App.sfx(r.ok ? 'ui_task' : 'ui_error');
  if (r.msg) App.toast(r.msg, r.ok ? 'good' : 'warn');
  if (r.ok) { App.save(); fresh.add(r.id); }
  ctx?.rerender?.();
  return r.ok;
}

function go(to, t, ctx) {
  if (to === 'trust') ctx.goTab('trade', { trader: t.goal.trader });
  else if (to.startsWith('map:')) { G.profile.flags.map = to.slice(4); App.save(); ctx.goTab('deploy'); }
  else ctx.goTab('records', { view: to });
}

function claim(p, id, ctx) {
  const t = taskDef(id), lvBefore = p.level, glass = lensPieces(p), begun = new Set(chapters(p).filter((c) => c.open).map((c) => c.id)), r = safe(() => claimTask(p, id), { ok: false, msg: '' });
  if (r.ok) {
    const dawn = !isFinal(id) && (t.reward.items || []).some(([i]) => def(i)?.rarity === 8);      // 暁級 has a sound of its own, wherever it is found
    App.sfx(dawn ? 'dawn.find' : t.ch ? 'quest.done' : 'ui_task');
    App.save();
    const news = [], ready = [];
    fresh.clear();
    for (const u of r.unlocked || []) {
      const nt = taskDef(u);
      if (!nt) continue;
      if (stateOf(p, nt) === 'done') ready.push('依頼「' + nt.name + '」はもう達成している。報酬を受け取れる');
      else { news.push('「' + nt.name + '」'); fresh.add(u); }
    }
    const tell = () => {
      if (!t?.tale) App.toast('「' + (t?.name || '') + '」の報酬を受け取った', 'good');
      const up = r.levelUps > 0 || p.level > lvBefore;
      if (up || r.trust) ringLevel(t.ch && !isFinal(id) ? 2600 : 380);        // not into the brass of a chapter
      if (up) {
        const note = safe(() => levelNotice(lvBefore, p.level), '') || '';
        App.toast('レベル ' + p.level + ' に上がった' + (note ? '。' + note : ''), 'good');
      }
      trustNews(r.trader, r.trust);
      for (const line of ready) App.toast(line, 'good');
      if (r.letter) App.toast('懸賞状「' + def(r.letter).name + '」が添えてあった', 'good');
      if (news.length) App.toast('新しい依頼' + (news.length > 2 ? ' ' + news.length + '件：' + news.slice(0, 2).join('') + 'ほか' : news.join('')), 'info');
    };
    if (isFinal(id)) playEnding(p, () => { tell(); ctx.header(); ctx.rerender(); });       // nothing lies over the ending
    else { tell(); if (t?.tale) tellStep(p, t, glass, chapters(p).find((c) => c.open && !begun.has(c.id))); }
  } else { App.sfx('ui_error'); if (r.msg) App.toast(r.msg, 'warn'); }
  ctx.header(); ctx.rerender();
}

// ------------------------------------------------------------------ handing in
/** Who else wants an item: 「収集「電気のいらない時計」」, or ''. */
function otherWish(p, W, t, id) {
  if (W.set.has(id)) return '収集「' + W.set.get(id) + '」';
  if (W.task.has(id) && W.task.get(id) !== t.name) return '依頼「' + W.task.get(id) + '」';
  if (W.up.has(id)) return '隠れ家の強化';
  const w = handoverWarning(p, { id });   // a job that opens with the next reward
  return w.startsWith('次の') ? w.slice(0, w.indexOf('」') + 1) : '';
}
/** The pieces of a kind of goods one by one, the cheapest first, those that somebody else wants last: [{ id, wish, on }] */
export function offerOf(p, t) {
  const need = (t.goal.n || 1) - (taskState(p, t.id)?.progress || 0), W = wantsOf(p), grids = handoverGrids(p), out = [];
  for (const id of handoverList(p, t)) { const wish = otherWish(p, W, t, id); for (let k = Math.min(need, countItem(grids, id)); k > 0; k--) out.push({ id, wish, on: false }); }
  out.sort((a, b) => !!a.wish - !!b.wish || def(a.id).value - def(b.id).value);
  for (const o of out.slice(0, need)) if (!o.wish) o.on = true;
  return { rows: out, need };
}

async function handIn(p, t, ctx) {
  if (!t) return;
  App.sfx('ui_click');
  if (t.goal.cat) {
    const only = await choose(p, t);
    if (only && G.profile === p) deliver(p, t, ctx, only);
    return;
  }
  const spare = handoverHave(p, t) > (t.goal.n || 1) - (taskState(p, t.id).progress || 0), wish = spare ? '' : otherWish(p, wantsOf(p), t, t.goal.item);
  if (wish && !(await confirmDialog(def(t.goal.item).name + 'は、' + wish + 'にも必要です。\n先に「' + t.name + '」へ納品しますか？', '納品する'))) return;
  if (G.profile === p) deliver(p, t, ctx, null);
}
function deliver(p, t, ctx, only) {
  const r = safe(() => handover(p, t.id, only), { ok: false, msg: '' });
  if (r.ok) {
    App.sfx('drop', { kind: itemSoundOf(def(t.goal.item || Object.keys(only)[0])) });
    App.sfx(r.done ? 'ui_task' : 'ui_sell');
    App.save();
    App.toast(r.msg + (r.done ? '。依頼達成' : ''), 'good');
  } else { App.sfx('ui_error'); if (r.msg) App.toast(r.msg, 'warn'); }
  ctx.header(); ctx.rerender();
}

/** Which pieces of a kind of goods go: a sheet of them, those nobody else wants already chosen. Resolves with { id: n } or null. */
async function choose(p, t) {
  const { rows, need } = offerOf(p, t), carried = new Set(allItems(handoverGrids(p).slice(1)).map((it) => it.id));
  const picked = () => rows.filter((o) => o.on).length;
  const foot = () => { const l = rows.filter((o) => o.on); return '<span class="card-sum"><b class="num">' + l.length + '/' + need + '</b> 点　' + (l.length ? '価値 ' + fmt(l.reduce((s, o) => s + itemValue({ id: o.id }), 0)) + ' CR' : '') + '</span>'; };
  const s = sheet('<header class="hd-top"><span class="tk-face">' + face(giverOf(t)) + '</span><div class="card-id"><h3>' + ph(t.name) + '</h3><p>' + ph(CAT_NAMES[t.goal.cat] + 'を' + need + '点。|渡す品を選ぶ') + '</p></div><button type="button" class="st-x" data-close aria-label="閉じる">' + svg('x') + '</button></header>' +
    '<div class="hd-list scroll">' + rows.map((o, i) => { const d = def(o.id); return '<button type="button" class="hd r' + d.rarity + '" data-act="pick" data-i="' + i + '" aria-pressed="' + o.on + '"><span class="tk-pic">' + itemImg(d) + '</span><span class="tk-it"><b>' + nm(d.name) + '</b><span class="' + (o.wish ? 'warn' : '') + '">' + ph(o.wish ? o.wish + 'にも必要' : fmt(d.value) + ' CR' + (carried.has(o.id) ? '・携行中の品も含む' : '')) + '</span></span><i class="hd-c">' + svg('check') + '</i></button>'; }).join('') + '</div>' +
    '<footer class="card-foot"><div class="card-do"><div class="card-n">' + foot() + '</div><button type="button" class="btn primary" data-act="give"' + (picked() ? '' : ' disabled') + '>納品する</button></div></footer>',
  { cls: 'card hd-dlg', label: '納品する品', click(b, sh) {
    if (b.dataset.act === 'give') { const only = {}; for (const o of rows) if (o.on) only[o.id] = (only[o.id] || 0) + 1; sh.close(only); return; }
    const o = rows[Number(b.dataset.i)];
    if (!o) return;
    if (!o.on && picked() >= need) { App.sfx('ui_error'); App.toast(need + '点まで。先にほかの品を外す', 'warn'); return; }
    o.on = !o.on;
    b.setAttribute('aria-pressed', o.on);
    App.sfx(o.on ? 'pickup' : 'drop', { kind: itemSoundOf(def(o.id)), vol: 0.6 });
    sh.root.querySelector('.card-n').innerHTML = foot();
    sh.root.querySelector('[data-act="give"]').disabled = !picked();
  } });
  return s.done;
}

/** Number of requests and notices whose rewards can be claimed (tab badge). */
export const claimableCount = (p) => (p && p.tasks ? Object.values(ready(p)).reduce((a, b) => a + b, 0) : 0);

/** Forget what the tab remembers for this session only (new profile). */
export function resetTasks() { parcel = null; for (const k in folds) delete folds[k]; fresh.clear(); found = null; place = 'all'; view = ''; }
