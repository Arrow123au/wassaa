// The screen after a raid: what came home, what was lost and what comes back, the wounds, the jobs, the 図鑑, XP. Everything is
// worked out by applyRaidResult (js/game/profile.js) before; this only shows it. After a raid with others 仲間の結果 too, which goes on
// for as long as one looks at it (js/main.js, seeThemHome). js/ui/screens.js calls Result.
import { watchRoom } from './room.js';
import { App } from '../core/app.js';
import { G } from '../core/state.js';
import { esc, fmt, fmtTime } from '../core/util.js';
import { XP, COOP } from '../config.js';
import { nextLevelXp, taskDef, packedLoot } from '../game/profile.js';
import { def } from '../game/itemutil.js';
import { LOW, bodyReport } from '../game/care.js';
import { moduleLevel, netEligible, trayCap } from '../game/hideout.js';
import { askClaude, speak, useCap } from '../core/platform.js';
import { factionName, deathText, exitParticle } from '../data/tasks.js';
import { DIVE_BY_ID } from '../data/dives.js';
import { recoveredAt } from '../game/dive.js';
import { mapById } from '../data/maps.js';
import { nm, nms, ph, tx } from './dialog.js';
import { svg, itemImg, itemName, miniGrid, post, safe, reducedMotion, reveal } from './kitui.js';
import { bodyFigure, partsOfReport } from './bodyview.js';
import { hours, woundText } from './careui.js';
import { levelNotice } from './mapui.js';
import { MINATO, face } from './faceui.js';
import { seatNo, seatCol, callName, NOBODY } from './matesui.js';
import { signalResult } from './signals.js';
import { skillsResult } from './skillsui.js';
import { ITEMS } from '../data/items.js';
import { PAGES } from '../data/pages.js';
import { pagesRead } from '../game/pages.js';
import { unreadPages } from './slipui.js';

let resultToken = 0;
const count = { list: [], t: 0, dur: 1.1 };

const RS = {
  ok: ['脱出成功', 'EXTRACTED'],
  kia: ['死亡', 'KILLED IN ACTION'],
  mia: ['行方不明', 'MISSING IN ACTION'],
};

function causeText(r, kind) {
  if (kind === 'ok') return (r.exName || '脱出地点') + exitParticle(r.map, r.exId) + '脱出';
  if (r.killer === 'tide') return '白潮に呑まれた';
  if (kind === 'kia') {
    return deathText(r.killer, r.map, r.how);
  }
  return '霧の中に消えた';
}

function agg(r) {
  const m = new Map();
  for (const f of r.found || []) m.set(f.id, (m.get(f.id) || 0) + (f.n || 1));
  return Array.from(m, ([id, n]) => ({ d: def(id), n })).sort((x, y) => y.d.rarity - x.d.rarity || (y.d.value || 0) * y.n - (x.d.value || 0) * x.n);
}

/** One line of news beside the numbers: a picture or a face, what happened, and where it leads (a button then). */
const note = (cls, pic, title, text, go = null) => {
  const inner = pic + '<div><b>' + title + '</b><span>' + text + '</span></div>';
  return go ? '<button type="button" class="rs-tasks ' + cls + '" data-act="go" data-tab="' + go[0] + '" data-v="' + esc(JSON.stringify(go[1] || {})) + '">' + inner + svg('chevron', 'go') + '</button>' : '<div class="rs-tasks ' + cls + '">' + inner + '</div>';
};
/** The 霧札 that was spent and what it paid, the chests he dug up, and sheets of the 日誌 that wait to be read. */
function slipNews(r, ap, p, kind) {
  let h = '';
  const card = r.card && ITEMS['fc_' + r.card.id + r.card.lv], sheets = kind === 'ok' && p ? unreadPages(p) : 0;
  if (card) h += note('rs-net', svg('fog'), ph('霧札　') + nm(card.name), ap.cardPay ? ph('持ち帰った品の|割り増し') + ' <b class="num">+' + fmt(ap.cardPay) + '</b> CR' : ph('この出撃で|使い切った'));
  if (r.dug) h += note('rs-done', svg('pin'), ph('宝箱を|掘り出した'), ph(r.dug > 1 ? r.dug + 'つの地図の|宝' : '宝の地図は|使い終えた'));
  if (sheets) h += note('rs-net', svg('book'), ph('日誌の頁が|' + sheets + '枚ある'), ph('綴じて読む。|いま ' + pagesRead(p) + '/' + PAGES.length + '頁'), ['records', { view: 'pages' }]);
  return h;
}
/** What has become of one of the others, as far as anybody knows by now (fates() of js/net/coraid.js). */
const FATE = { in: 'まだレイド中', down: '倒れている', dead: '力尽きた', quit: '途中で抜けた', lost: '通信が切れた' };
const fateText = (map, { how, exit }) => { const by = mapById(map).extracts.find((e) => e.id === exit); return FATE[how] || (by ? by.name + exitParticle(map, exit) : '') + '脱出'; };
const matesHTML = (map, mates) => mates.map((m) => '<li class="' + m.how + '"><b class="num" style="--seat:' + seatCol(m) + '">' + seatNo(m) + '</b><p><span>' + esc(callName(m)) + '</span><em>' + ph(fateText(map, m)) + '</em></p></li>').join('');
let others = null;       // { a: the result on the page, el: the list in it, shown: its mates as they stand there }; null alone

const pics = (ids, n = 6) => '<span class="rs-pics">' + ids.slice(0, n).map((id) => '<i class="r' + def(id).rarity + '" title="' + esc(def(id).name) + '">' + itemImg(def(id), false, '', 36) + '</i>').join('') + (ids.length > n ? '<em class="num">+' + (ids.length - n) + '</em>' : '') + '</span>';

/** XP: the bar of the level the player stands in now, with what this raid added; a new level says what it opened. */
function xpHTML(p, xp, ups) {
  const lv = p.level || 1, base = XP.levels[lv - 1] || 0, next = nextLevelXp(lv), span = next ? next - base : 1;
  const now = next ? Math.min(1, (p.xp - base) / span) : 1, was = ups > 0 || !next ? 0 : Math.max(0, (p.xp - xp - base) / span);
  const what = ups > 0 ? safe(() => levelNotice(lv - ups, lv)) || '' : '';
  return '<div class="rs-xp' + (ups > 0 ? ' up' : '') + '"><b class="num">Lv ' + lv + '<small>/' + XP.levels.length + '</small></b><div class="rs-xp-m">' + (ups > 0 ? '<strong>レベルアップ' + (ups > 1 ? '<span class="num">+' + ups + '</span>' : '') + '</strong>' : '') +
    '<span class="rs-xp-bar" data-p="' + now.toFixed(4) + '" data-was="' + was.toFixed(4) + '"><i></i></span><span class="rs-xp-t">' + (next ? 'Lv ' + (lv + 1) + ' まで <b class="num">' + fmt(next - p.xp) + '</b> XP' : '最高レベル') + '</span>' + (what ? '<span class="rs-xp-w">' + ph(what) + '</span>' : '') + '</div></div>';
}

/** The wounds taken home and what they mean; leads to the clinic. */
function woundsHTML(p, kind) {
  const b = safe(() => bodyReport(p));
  if (!b || (b.worst === 'ok' && b.w >= LOW && b.e >= LOW)) return '';
  const what = woundText(b);
  return '<button type="button" class="rs-hurt ' + b.worst + '" data-act="go" data-tab="trade" data-v="' + esc(JSON.stringify({ trader: 'nagi', view: 'service' })) + '"><span class="rs-fig">' + bodyFigure(partsOfReport(b)) + '</span><span class="rs-hurt-tx">' +
    '<b>' + (b.worst === 'ok' ? (b.w <= b.e ? '渇き' : '空腹') : b.label) + '<span class="num">HP ' + b.hp + '/' + b.max + '</span></b>' + (kind === 'ok' ? '' : '<span>' + ph('運ばれて港へ戻った') + '</span>') + (what ? '<span>' + ph(what) + '</span>' : '') +
    '<small>' + ph((b.minutes ? '休めば' + hours(b.minutes) + 'で治る。|' : '') + '急ぐならナギの診療所へ') + '</small></span>' + svg('chevron', 'go') + '</button>';
}

function render(root, arg) {
  const token = ++resultToken;
  root._room?.();
  const a = arg && arg.result ? arg : G.lastResult;
  count.list.length = 0;
  others = null;
  if (!a || !a.result) {
    root.innerHTML = '<div class="rs rs-ok"><div class="rs-foot"><button class="btn primary rs-home" type="button" data-act="hub">拠点へ' + svg('chevron') + '</button></div></div>';
    return;
  }
  const r = a.result, ap = a.applied || {}, p = G.profile;
  if (root._res !== a) { root._mnText = ''; root._mnBusy = false; }   // a new result: forget the last comment
  const kind = r.state === 'extracted' ? 'ok' : r.state === 'dead' ? 'kia' : 'mia';
  const tide = r.killer === 'tide';
  const prot = kind !== 'ok' && !!ap.protected;      // first-raid protection gave the kit back
  const [title, en] = RS[kind];
  const kills = r.kills || {};
  let kt = 0;
  const kparts = [];
  for (const f of ['stray', 'warden', 'rival', 'boss']) if (kills[f]) { kt += kills[f]; kparts.push(factionName(f, r.map) + ' ' + kills[f]); }
  const hands = Object.values(r.assists || {}).reduce((n, v) => n + v, 0);
  if (hands) kparts.push('手伝い ' + hands);
  const shots = r.shots || 0, hits = r.hits || 0;
  const xp = ap.xp ?? r.xp ?? 0;
  const cnt = (v, suf = '', pre = '') => '<b class="num' + ((pre + fmt(v || 0) + suf).length > 6 ? ' long' : '') + '" data-count="' + Math.max(0, Math.round(v || 0)) + '"' + (suf ? ' data-suf="' + esc(suf) + '"' : '') + (pre ? ' data-pre="' + esc(pre) + '"' : '') + '>' + pre + '0' + suf + '</b>';
  const tile = (label, valueHTML, sub = '', cls = '') => '<div class="rs-t' + (cls ? ' ' + cls : '') + '"><span class="rs-l">' + label + '</span>' + valueHTML + (sub ? '<span class="rs-s">' + sub + '</span>' : '') + '</div>';
  const tiles = [
    kind === 'ok'
      ? tile('持ち帰った戦利品', cnt(r.lootValue, ' CR'), ph('品物の価値。売値は約半分'), 'big good')
      : prot ? tile('失った装備', cnt(0, ' CR'), ph('初回の保護で|装備が戻った'), 'big good')
        : tile('失った装備', cnt(r.lostValue, ' CR'), ph('セーフポーチの|中身は無事'), 'big bad'),
    tile('獲得XP', cnt(xp, '', '+')),
    tile('命中率', '<b class="num">' + (shots ? Math.round(hits / shots * 100) + '%' : '—') + '</b>', '<span class="nb">' + fmt(hits) + '/' + fmt(shots) + ' 発</span>'),
    tile('撃破', cnt(kt), kparts.map((s, i) => '<span class="nb">' + esc(s) + (i < kparts.length - 1 ? ' ·' : '') + '</span>').join(' ') || 'なし', 'kills'),
    tile('与ダメージ', cnt(r.dmgDealt)),
    tile('被ダメージ', cnt(r.dmgTaken)),
  ].join('');

  const list = agg(r), fresh = new Set(ap.fresh || []), rares = (r.rares || []).map(def);
  let news = '';
  if (ap.relay) {
    const { item, stamped, step, letter } = ap.relay;
    const hint = stamped ? letter || '受取票を持ち帰った。同じ宛先の荷を3点届けると、手紙が届く。' :
      step === 2 ? '受取票を失った。次の出撃で、もう一度集荷できる。' : '次の出撃で、' + item.from + 'からやり直せる。';
    news += note(stamped ? 'rs-done' : 'rs-net off', svg('book'), ph((stamped ? '配達完了' : '中継便の続き') + '|「' + item.name + '」'),
      tx(hint), ['tasks', { relay: item.id }]);
  }
  if (r.chiefs) news += note('rs-done', svg('eye'), ph('環礁の頭目　' + r.chiefs.length + '/4'), ph(r.chiefs.length ? r.chiefs.join('・') + 'を撃破' : '撃破なし'));
  // A find from a normal search or a rumour also unlocks the story, even with another file pinned.
  const reports = [...fresh].filter((id) => DIVE_BY_ID[id] && id !== ap.dive?.id).map((id) => ({ id, phase: 'found' }));
  if (ap.dive && DIVE_BY_ID[ap.dive.id]) reports.unshift(ap.dive);
  for (const { phase, id, n } of reports) {
    const f = DIVE_BY_ID[id];
    const title = phase === 'found' ? '調査完了' : phase === 'lost' ? '記録を失った' : '調査記録 ' + n + '/' + f.notes.length;
    const total = phase === 'found' && p && recoveredAt(p, f.map);
    const next = [1, 4, 12, 16].includes(total) ? '新しい後日談を読む' : '記録を読み返す';
    const hint = phase === 'found' ? next : phase === 'lost' ? '同じ箱でもう一度調べられる' : f.notes[n - 1];
    news += note('rs-rare' + (phase === 'lost' ? ' off' : ''), svg('book'), ph(title + '|「' + f.title + '」'), tx(hint), ['records', { view: 'dive', file: id }]);
  }
  news += slipNews(r, ap, p, kind);
  if (rares.length) {
    const kept = new Set(r.rareKept || (r.found || []).map((i) => i.id));
    if (ap.homeBag) kept.add(ap.homeBag.id);
    for (const rar of [8, 7, 6]) for (const got of [true, false]) {
      const group = rares.filter((d) => d.rarity === rar && kept.has(d.id) === got);
      if (!group.length) continue;
      const label = rar === 8 ? '暁級の品' : rar === 7 ? (group.some(d => d.shore) ? '秘宝級の品' : '秘宝級の装備') : '幻の品';
      const title = got ? (kind === 'ok' ? label + 'を持ち帰った' : 'ポーチに残った' + label) : '持ち帰れなかった' + label;
      news += note('rs-rare' + (rar >= 7 ? ' r' + rar : '') + (got ? '' : ' off'), svg('eye'), ph(title), ph(group.map((d) => '「' + d.name + '」').join('|')), got ? ['records', { view: 'dex', rar }] : null);
    }
  }
  const done = (ap.tasksDone || []).map((id) => safe(() => taskDef(id))).filter(Boolean);
  if (done.length) news += note('rs-done', '<span class="rs-face">' + face(done[0].giver || 'minato') + '</span>', '依頼達成', ph(done.map((t) => '「' + t.name + '」').join('|')) + '<small>' + ph('報酬を受け取ると|信頼も上がる') + '</small>', ['tasks', { task: done[0].id }]);
  if (ap.homeBag) news += note('rs-rare r8 rs-home', svg('box'), ph('ひとりで|帰ってきた'), pics([ap.homeBag.id]) + '<small>' + ph('中身は空。|' + (ap.homeBag.desk ? '倉庫に空きがなく、|ミナトが預かっている' : '倉庫に入っている')) + '</small>', ap.homeBag.desk ? ['deploy'] : ['stash']);
  if ((ap.insured || []).length) news += note('rs-ins', svg('shield'), ph('保険の装備が見つかった'), pics(ap.insured.map((it) => it.id)) + '<small>' + ph('次の出撃のあとに|ミナトから届く') + '</small>');
  else if (kind !== 'ok' && ap.covered) news += note('rs-ins off', svg('shield'), '保険', ph('今回は何も|見つからなかった'));
  // what was put into the 図鑑: known only once it is home
  const known = (ap.fresh || []).filter((id) => def(id) && !def(id).missing);
  if (known.length) news += note('rs-dex', svg('book'), '図鑑に新しい品 ' + known.length + '点', pics(known.sort((x, y) => def(y).rarity - def(x).rarity)), ['records', { view: 'dex' }]);
  // 隠れ家 drift net: what applyRaidResult put into the tray this time (or why nothing came)
  const caught = (ap.caught || []).filter((it) => it && it.id);
  if (caught.length) news += note('rs-net', svg('net'), '漂着網の収穫', nms(caught.map((it) => def(it).name)), ['hideout', { id: 'net' }]);
  else if (p && safe(() => moduleLevel(p, 'net'), 0) > 0) {
    const tray = (p.hideout && p.hideout.tray) || [];
    const why = !safe(() => netEligible(r), true) ? '2分未満の出撃では|何もかからない'
      : tray.length >= (safe(() => trayCap(p), 0) || 0) ? 'トレイが満杯。「隠れ家」で|回収するまで|何もかからない' : '';
    if (why) news += note('rs-net off', svg('net'), '漂着網', ph(why));
  }

  let side = '';
  if (kind === 'ok') {
    const shown = list.slice(0, 16);
    side = '<section class="rs-loot"><header class="card-h"><h3>持ち帰った品</h3><span class="num">' + list.length + ' 種</span></header>' +
      (shown.length ? '<div class="rs-items">' + shown.map(({ d, n }) => '<div class="rs-it r' + (d.rarity || 1) + '" title="' + esc(d.name) + '"><span class="rs-it-ic">' + itemImg(d, false, '', 38) + '</span><span class="rs-it-n">' + (fresh.has(d.id) ? '<em>初</em>' : '') + itemName(d) + '</span>' + (n > 1 ? '<b class="num">×' + n + '</b>' : '') + '</div>').join('') + '</div>' +
        (list.length > shown.length ? '<p class="rs-more">ほか ' + (list.length - shown.length) + ' 種</p>' : '')
        : '<p class="empty">' + ph('今回は手ぶらで帰ってきた。生きているだけで上出来だ。') + '</p>') +
      '</section>';
  } else {
    const pouch = p && p.loadout && p.loadout.pouch, gone = ap.gone || [];
    side = '<section class="rs-loot rs-lost"><header class="card-h"><h3>' + (prot ? '初回の保護' : tide ? '白潮の中で' : '霧の中に置いてきた') + '</h3></header>' +
      '<p class="rs-lost-tx">' + tx(prot ? '持ち込んだ装備は戻った。次の出撃からは、倒れるとセーフポーチの中身だけが残る。'
        : (ap.homeBag ? '持ち込んだ装備と拾った物は失った。残ったのはセーフポーチの中身と、ひとりで帰ってきた大袋だけだ。' : '持ち込んだ装備と拾った物はすべて失った。セーフポーチの中身だけは残っている。')) +
        (p && !ap.covered && !p.flags.ins && !p.flags.insTold ? tx('保険をかけておけば、装備は戻ることが多い。') : '') + '</p>' +
      (!prot && gone.length ? pics(gone, 7) : '') +
      (r.foundLost > 0 ? '<p class="rs-lost-found">拾った物（' + fmt(r.foundLost) + ' CR）は失った</p>' : '') +
      (pouch ? '<div class="rs-pouch"><span class="lo-slot">セーフポーチ</span>' + miniGrid(pouch, 'pouch') + '</div>' : '') +
      '</section>';
  }

  const mates = a.mates ? '<section class="rs-mates"><header class="card-h"><h3>仲間の結果</h3>' + (r.helps > 0 ? '<span>助け起こした <b class="num">' + r.helps + '</b> 回</span>' : '') + '</header><ol aria-live="polite">' + matesHTML(r.map, a.mates) + '</ol>' +
    (r.home > 0 ? '<p class="rs-home-xp">一緒に脱出　XP <b class="num">+' + Math.round(r.home * COOP.home * 100) + '%</b></p>' : '') + '</section>' : '';

  const sub = [r.mapName || mapById(r.map).name, fmtTime(r.time || 0), r.cond || '', ap.fee > 0 ? '保険料 ' + fmt(ap.fee) + ' CR' : ''].filter(Boolean);
  root.innerHTML = '<div class="rs rs-' + kind + (tide ? ' rs-tide' : '') + '">' +
    '<img class="rs-bg" src="assets/keyart-960.jpg" alt="" decoding="async" draggable="false"><div class="rs-shade"></div>' +
    '<div class="rs-body scroll">' +
      '<header class="rs-head"><span class="rs-en num">' + en + '</span><h1 class="rs-title">' + title + '</h1>' +
        '<p class="rs-cause">' + esc(causeText(r, kind)) + (kind === 'kia' && r.left ? '<br>' + NOBODY : '') + '</p><p class="rs-sub"><span class="rs-parts">' + sub.map((s) => '<span>' + esc(s) + '</span>').join('') + '</span>' +
        // the bar was half full and he died: the first raids say why
        (kind === 'kia' && !mates && /head|chest/.test(r.how) && p && p.stats.raids <= 3 ? ph('頭か胸のHPが尽きると、|ほかが無事でも死ぬ') : '') + '</p></header>' +
      '<div class="rs-grid' + (mates && ' rs-with') + '"><div class="rs-main"><div class="rs-tiles">' + tiles + '</div>' + (p ? safe(() => xpHTML(p, xp, ap.levelUps || 0), '') + safe(() => skillsResult(ap.skills, kind), '') + woundsHTML(p, kind) : '') +
        '<div class="rs-mn" hidden><div class="tr-emb small">' + MINATO + '</div><div class="rs-mn-b"><span class="rs-mn-who">ミナト</span><p class="rs-mn-tx"></p>' +
        '<button class="btn small ghost rs-say" type="button" data-act="say" hidden>' + svg('speaker') + '読み上げ</button></div></div>' +
        '</div>' + mates + '<div class="rs-side">' + signalResult(p, r, ap) + news + side + '</div></div>' +
    '</div>' +
    '<footer class="rs-foot"><button class="btn rs-ask" type="button" data-act="minato" hidden>' + svg('tasks') + 'ミナトの寸評</button>' +
      (mates ? '<button class="btn rs-base" type="button" data-act="hub">拠点へ</button>' : '') +
      '<button class="btn primary rs-home" type="button" data-act="' + (mates ? 'room" data-padfirst>部屋へ戻る' : 'hub">拠点へ') + svg('chevron') + '</button></footer>' +
  '</div>';
  const bar = root.querySelector('.rs-xp-bar');
  if (bar) bar.style.setProperty('--was', bar.dataset.was);
  post(root);
  root.querySelectorAll('[data-count]').forEach((el) => count.list.push({ el, to: Number(el.dataset.count) || 0, last: -1, suf: el.dataset.suf || '', pre: el.dataset.pre || '' }));
  count.t = reducedMotion() ? count.dur : -0.35;   // less motion: the final numbers at once
  if ((ap.levelUps || 0) > 0) setTimeout(() => { if (token === resultToken && G.screen === 'result') App.sfx('levelup'); }, 900);
  root._res = a;
  if (mates) others = { a, el: root.querySelector('.rs-mates ol'), shown: a.mates };
  // Minato's comment: only offered when the host can sample text (never blocks the screen)
  if (minatoOff) return;
  useCap('sample', 8000).then((cap) => {
    if (!cap || minatoOff || token !== resultToken) return;
    const b = root.querySelector('.rs-ask');
    if (b) b.hidden = false;
    if (root._mnText) showMinato(root);          // re-render of the same result: keep the answer on screen
    else if (root._mnBusy) minatoBusy(root);
  }).catch(() => {});
}

function tickCount(dt) {
  count.t += dt;
  if (count.t < 0) return;
  const k = Math.min(1, count.t / count.dur);
  const e = 1 - (1 - k) * (1 - k) * (1 - k);
  const L = count.list;
  for (let i = 0; i < L.length; i++) {
    const c = L[i];
    const v = Math.round(c.to * e);
    if (v !== c.last) { c.last = v; c.el.textContent = c.pre + fmt(v) + c.suf; }
  }
  if (k >= 1) L.length = 0;
}

function minatoPrompt(a) {
  const r = a.result, ap = a.applied || {};
  const kills = r.kills || {};
  const kl = ['stray', 'warden', 'rival', 'boss'].filter((f) => kills[f]).map((f) => factionName(f, r.map) + ' ' + kills[f] + '人').join('、') || 'なし';
  const t = Math.max(0, Math.round(r.time || 0));
  let state;
  if (r.state === 'extracted') state = '脱出成功（' + (r.exName || '脱出地点') + exitParticle(r.map, r.exId) + '）';
  else if (r.killer === 'tide') state = '行方不明（時間切れで白潮に呑まれた）';
  else if (r.state === 'dead') state = '死亡（' + (factionName(r.killer, r.map) || '何者か') + 'にやられた）';
  else state = '行方不明（途中で放棄して逃げ帰った）';
  const agg = new Map();
  for (const f of r.found || []) agg.set(f.id, (agg.get(f.id) || 0) + (f.n || 1));
  const top = Array.from(agg, ([id, n]) => ({ d: def(id), n })).sort((x, y) => (y.d.value || 0) * y.n - (x.d.value || 0) * x.n).slice(0, 3).map((x) => x.d.name).join('、');
  return [
    'あなたは架空の港町・霧浜で、白い化学霧に封鎖された区域から物資を買い取るブローカー「ミナト」です。乾いた皮肉屋で口数は少ないが、客のことは気にかけています。',
    '次の出撃結果について、ミナトとしてその客に向けた2〜3文の短い寸評を日本語で述べてください。',
    '条件: セリフの本文だけを書く。前置き、括弧書き、引用符、絵文字は使わない。実在の人物名・企業名・ゲーム名は出さない。全体で120字以内。',
    '',
    '出撃結果:',
    '- 出撃先: ' + (r.mapName || mapById(r.map).name),
    '- 結果: ' + state,
    '- 経過時間: ' + Math.floor(t / 60) + '分' + (t % 60) + '秒',
    '- 天候: ' + (r.cond || '不明'),
    r.party > 1 ? '- 仲間と' + r.party + '人で出撃' + (r.home ? '。仲間も脱出した' : '') + (r.helps ? '。倒れた仲間を' + r.helps + '回助け起こした' : '') : '',       // (never a name: others have typed it)
    '- 撃破: ' + kl,
    '- 命中率: ' + (r.shots ? Math.round((r.hits || 0) / r.shots * 100) + '%' : '撃っていない'),
    '- 受けたダメージ: ' + Math.round(r.dmgTaken || 0),
    r.state === 'extracted' ? '- 持ち帰った戦利品: ' + fmt(r.lootValue || 0) + ' CR 相当' + (top ? '（主な品: ' + top + '）' : '') : '- 失った装備: ' + fmt(r.lostValue || 0) + ' CR 相当',
    ap.recording ? '- 十三番船の無線記録「' + ap.recording.title + '」を持ち帰った' : r.recordingId && r.state !== 'extracted' ? '- 無線記録を手に入れたが、持ち帰れなかった' : '',
    r.supplyOpened ? '- 赤い発炎筒の下に落ちた封鎖物資箱を開けた' : '',
    (ap.tasksDone || []).length ? '- 果たした依頼: ' + ap.tasksDone.map((id) => taskDef(id)?.name).filter(Boolean).join('、') : '',
    (ap.levelUps || 0) > 0 ? '- この出撃で客のレベルが上がった' : '',
  ].filter(Boolean).join('\n');
}

function cleanSpeech(s) {
  let t = String(s || '').replace(/\r/g, '').trim();
  for (let i = 0; i < 2; i++) {   // 「ミナト：…」 and ミナト：「…」 both reduce to the words
    t = t.replace(/^ミナト\s*[：:]\s*/, '').replace(/^[「『"'“]+/, '').replace(/[」』"'”]+$/, '').trim();
  }
  t = t.replace(/\s*\n+\s*/g, '').trim();
  if (t.length > 240) t = t.slice(0, 238) + '…';
  return t;
}

// 「ミナトの寸評」: askClaude / speak run only from a click. A refusal ({code:'not_granted'}) or any failure hides the
// control for the rest of the session (askClaude / speak resolve null / false instead of throwing).
let minatoOff = false, ttsOff = false;

function minatoBusy(root, scroll = false) {
  const box = root.querySelector('.rs-mn'), el = root.querySelector('.rs-mn-tx'), ask = root.querySelector('.rs-ask');
  if (!box || !el) return;
  box.hidden = false;
  box.classList.add('busy');
  el.textContent = 'ミナトが帳簿をめくっている…';
  if (ask) ask.disabled = true;
  if (scroll) reveal(box);   // the comment sits below the stat tiles
}

function hideMinato(root) {
  const box = root.querySelector('.rs-mn'), ask = root.querySelector('.rs-ask');
  if (box) box.hidden = true;
  if (ask) ask.hidden = true;
}

function showMinato(root, scroll = false) {
  const box = root.querySelector('.rs-mn'), el = root.querySelector('.rs-mn-tx'), ask = root.querySelector('.rs-ask');
  if (!box || !el || !root._mnText) return;
  box.hidden = false;
  box.classList.remove('busy');
  el.innerHTML = tx(root._mnText);
  if (ask) ask.disabled = false;
  if (scroll) reveal(box);
  if (ttsOff) return;
  const token = resultToken;
  useCap('tts', 8000).then((t) => {
    if (!t || ttsOff || token !== resultToken) return;
    const sb = root.querySelector('.rs-say');
    if (sb) sb.hidden = false;
    if (scroll && sb) reveal(box);
  }).catch(() => {});
}

async function runMinato(root) {
  const a = root._res;
  if (!a || minatoOff) return;
  if (root._mnText) { showMinato(root, true); return; }   // already answered: the button just re-shows it
  if (root._mnBusy) { minatoBusy(root, true); return; }
  root._mnBusy = true;
  minatoBusy(root, true);
  let text = null;
  try { text = await askClaude(minatoPrompt(a)); } catch (e) { text = null; }
  const clean = text ? cleanSpeech(text) : '';
  if (!clean) minatoOff = true;
  if (root._res !== a) return;                      // another result is on screen now (it reset the state)
  root._mnBusy = false;
  if (!clean) { hideMinato(root); return; }
  root._mnText = clean;
  if (G.screen === 'result') showMinato(root, true);
}

/** 「拠点へ」: with loot on the player the hub opens on 倉庫, where one tap puts it away; otherwise on 出撃. room: 「部屋へ戻る」, if there is one: over the same tab. */
function goHome(room = false) {
  const tab = G.profile && packedLoot(G.profile).length ? 'stash' : 'deploy';
  App.sfx('ui_click');
  App.show('hub', room && others ? { tab, room } : tab);
}

function bindResult(root) {
  root._room = watchRoom(root);
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b || b.disabled || !root.contains(b)) return;
    const act = b.dataset.act;
    if (act === 'hub' || act === 'room') goHome(act === 'room');
    else if (act === 'go') {
      let v = {};
      try { v = JSON.parse(b.dataset.v); } catch (err) { /* the tab alone */ }
      App.sfx('ui.tab');
      App.show('hub', { tab: b.dataset.tab, ...v });
    }
    else if (act === 'journal') {
      App.sfx('signal');
      App.show('hub', { tab: 'records', recording: root._res?.applied?.recording?.id });
    }
    else if (act === 'minato') { App.sfx('ui_click'); runMinato(root); }
    else if (act === 'say') {
      if (!root._mnText || ttsOff) return;
      b.disabled = true;
      Promise.resolve(speak(root._mnText)).catch(() => false).then((ok) => {
        if (!ok) { ttsOff = true; b.hidden = true; return; }   // not granted / failed: stop offering it
        if (b.isConnected) b.disabled = false;
      });
    }
  });
}

export const Result = {
  render,
  bind: bindResult,
  home: goHome,
  /** Another screen comes: running numbers and answers still on their way are dropped. */
  leave() { count.list.length = 0; resultToken++; others = null; },
  tick(dt) {
    if (count.list.length) tickCount(dt);
    if (others && others.shown !== others.a.mates) others.el.innerHTML = matesHTML(others.a.result.map, others.shown = others.a.mates);
  },
};
