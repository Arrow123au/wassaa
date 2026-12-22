// Title, hub and result screens (screens agent). API (docs/SPEC.md §9):
//   Screens = { init(), show(name, arg), refresh(), tick(dt), openSettings() }
// main.js calls show() on every screen change, refresh() after the profile was replaced (cloud/reset),
// tick(dt) every frame outside raids and openSettings() from the in-raid pause menu (Promise, resolves on close).
import { App } from '../core/app.js';
import { G } from '../core/state.js';
import { esc, fmt, fmtTime } from '../core/util.js';
import { XP } from '../config.js';
import { levelFor, nextLevelXp, taskDef, packedLoot } from '../game/profile.js';
import { def } from '../game/itemutil.js';
import { askClaude, speak, useCap } from '../core/platform.js';
import { modalOpen, ph, tx } from './dialog.js';
import { InvUI } from './invui.js';
import { factionName, exitParticle } from '../data/tasks.js';
import { mapById } from '../data/maps.js';
import { Panes, resetHubState } from './hubparts.js';
import { svg, itemImg, itemName, miniGrid, post, safe, isTouch, reducedMotion, reveal } from './kitui.js';
import { settingsHTML, bindSettings, flushSettingsSave, updateSettingsCloud } from './settingsui.js';
import { claimableCount } from './jobsui.js';
import { levelNotice } from './mapui.js';
import { MINATO } from './faceui.js';
import { hideoutBadge } from './hideoutui.js';
import { signalResult, signalTitle } from './signals.js';
import { moduleLevel, netEligible, trayCap } from '../game/hideout.js';

const VERSION = 'ALPHA 0.7';
const TABS = [['deploy', '出撃'], ['stash', '倉庫'], ['hideout', '隠れ家'], ['trade', '取引'], ['tasks', '依頼'], ['records', '記録'], ['settings', '設定']];
const TAB_IDS = TABS.map((t) => t[0]);
const TAB_TITLE = { deploy: '出撃準備', stash: '倉庫と装備', hideout: '隠れ家', trade: '取引', tasks: '依頼', records: '記録', settings: '設定' };
const TAB_KEY = 'fogline.hubTab';
const CLOUD = { off: ['この端末に保存', 'off'], connecting: ['クラウド接続中', 'wait'], ok: ['クラウド同期済み', 'ok'], error: ['同期エラー', 'err'] };

const R = { title: null, hub: null, result: null };
let hub = null;                 // cached hub elements
let built = false;
let curTab = loadTab();
let unseen = new Set();         // tabs not opened since the hub was entered: they start at the top
let stashOn = false, stashProfile = null, hubProfile = null;
let lastCloud = '';
const hdr = { lv: '', xp: '', cr: '', p: -1, badge: -1, hbadge: -1, title: '' };
let resultToken = 0;
const count = { list: [], t: 0, dur: 1.1 };
let fogURL = null;

function loadTab() {
  try { const t = localStorage.getItem(TAB_KEY); if (TAB_IDS.includes(t)) return t; } catch (e) { /* storage blocked */ }
  return 'deploy';
}
function saveTab(t) { try { localStorage.setItem(TAB_KEY, t); } catch (e) { /* storage blocked */ } }
function setText(el, s) { if (el && el.textContent !== s) el.textContent = s; }

// ------------------------------------------------------------------ cloud status (title, hub header, settings)
function updateCloud() {
  const st = (G.cloud && G.cloud.status) || 'off';
  lastCloud = st;
  const [label, cls] = CLOUD[st] || CLOUD.off;
  document.querySelectorAll('[data-cloud]').forEach((el) => {
    el.dataset.st = cls;
    el.title = label;
    const tx = el.querySelector('.cloud-tx');
    if (tx) setText(tx, label);
  });
  if (hub) updateSettingsCloud(hub.main, st);
  updateSettingsCloud(document.getElementById('modal'), st);
}

// ------------------------------------------------------------------ title
function fogTexture() {
  if (fogURL !== null) return fogURL;
  fogURL = '';
  try {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 128;
    const g = c.getContext('2d');
    let s = 977;
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < 30; i++) {
      const x = rnd() * 512, y = 26 + rnd() * 76, r = 22 + rnd() * 40, a = 0.08 + rnd() * 0.2;
      g.save();
      g.translate(x, y);
      g.scale(2.6 + rnd() * 1.6, 0.55 + rnd() * 0.3);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, r);
      gr.addColorStop(0, 'rgba(226,234,230,' + a.toFixed(3) + ')');
      gr.addColorStop(0.55, 'rgba(226,234,230,' + (a * 0.45).toFixed(3) + ')');
      gr.addColorStop(1, 'rgba(226,234,230,0)');
      g.fillStyle = gr;
      g.fillRect(-r, -r, r * 2, r * 2);
      g.restore();
    }
    fogURL = c.toDataURL('image/png');
    c.width = c.height = 1;
  } catch (e) { fogURL = ''; }
  return fogURL;
}

function buildTitle(root) {
  const fog = fogTexture();
  root.innerHTML = '<div class="ti">' +
    '<img class="ti-art" src="assets/signal.webp" fetchpriority="high" alt="" decoding="async" draggable="false">' +
    '<div class="ti-shade"></div>' +
    (fog ? '<div class="ti-fog" aria-hidden="true"><img class="f1" src="' + fog + '" alt=""><img class="f2" src="' + fog + '" alt=""><img class="f3" src="' + fog + '" alt=""></div>' : '') +
    '<div class="ti-ui">' +
      '<div class="ti-logo">' + signalTitle(G.profile) +
        '<h1 class="ti-name">FOGLINE</h1><div class="ti-kana">フォグライン</div>' +
        '<p class="ti-tag">霧の港から、生きて持ち帰れ。</p></div>' +
      '<button class="ti-start" type="button"><span class="ti-start-tx">' + (isTouch() ? 'タップで開始' : 'クリックで開始') + '</span></button>' +
      '<div class="ti-foot"><span class="cloud ti-cloud" data-cloud>' + svg('cloud') + '<span class="cloud-tx"></span></span>' +
      '<span class="ti-rot">' + svg('rotate') + '横画面でのプレイを推奨</span></div>' +
    '</div>' +
    '<span class="ti-alpha num">' + VERSION + '</span>' +
  '</div>';
  root.addEventListener('click', startFromTitle);
}

function startFromTitle() {
  if (G.screen !== 'title') return;
  App.sfx('ui_click');
  App.show('hub');
}

// ------------------------------------------------------------------ hub shell
function buildHub(root) {
  root.innerHTML = '<div class="hub">' +
    '<img class="hub-bg" src="assets/keyart-960.jpg" alt="" decoding="async" draggable="false"><div class="hub-shade"></div>' +
    '<div class="hub-brand"><span class="hub-logo num">FOGLINE</span></div>' +
    '<header class="hub-head">' +
      '<span class="hub-logo hub-logo-in num">FOGLINE</span>' +
      '<h2 class="hub-title"></h2>' +
      '<div class="hub-lv"><b class="hub-lvn num"></b><span class="hub-xpbar"><i></i></span><span class="hub-xp num"></span></div>' +
      '<div class="hub-cr"><b class="num"></b><small>CR</small></div>' +
      '<span class="cloud hub-cloud" data-cloud>' + svg('cloud') + '<span class="cloud-tx"></span></span>' +
    '</header>' +
    '<nav class="hub-tabs" role="tablist" aria-label="拠点メニュー">' +
      TABS.map(([id, label]) => '<button class="hub-tab" type="button" role="tab" data-tab="' + id + '" aria-selected="false">' + svg(id) + '<span>' + label + '</span><b class="hub-badge num" hidden></b></button>').join('') +
    '</nav>' +
    '<main class="hub-main">' +
      TABS.map(([id]) => '<section class="hub-pane ' + (id === 'stash' ? 'hub-stash' : 'scroll') + '" data-pane="' + id + '" role="tabpanel" hidden></section>').join('') +
    '</main>' +
  '</div>';
  const q = (s) => root.querySelector(s);
  hub = {
    root, main: q('.hub-main'), title: q('.hub-title'), lvn: q('.hub-lvn'), xp: q('.hub-xp'), bar: q('.hub-xpbar'),
    cr: q('.hub-cr b'), tabs: Array.from(root.querySelectorAll('.hub-tab')), panes: Array.from(root.querySelectorAll('.hub-pane')),
    badge: q('.hub-tab[data-tab="tasks"] .hub-badge'), hbadge: q('.hub-tab[data-tab="hideout"] .hub-badge'),
  };
  root.querySelector('.hub-tabs').addEventListener('click', (e) => {
    const b = e.target.closest('.hub-tab');
    if (!b) return;
    if (b.dataset.tab !== curTab) App.sfx('ui.tab');
    setTab(b.dataset.tab);
  });
  hub.main.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b || b.disabled || !hub.main.contains(b)) return;
    const pane = b.closest('.hub-pane');
    const P = pane && Panes[pane.dataset.pane];
    if (P && P.click) safe(() => P.click(b.dataset.act, b, ctx, e));
  });
}

const ctx = {
  rerender: () => renderPane(curTab),
  header: () => updateHeader(),
  /** Another tab; `o`: what to show there ({ trader, view, item … } of 取引, { task } of 依頼 …), see open() of the pane. */
  goTab: (id, o) => { App.sfx('ui.tab'); openAt(id, o); setTab(id); },
};

/** The pane goes to its place itself: it does not start at the top then. */
function openAt(id, o) { if (o && Panes[id] && Panes[id].open) { unseen.delete(id); safe(() => Panes[id].open(o)); } }
function paneEl(id) { return hub && hub.panes.find((p) => p.dataset.pane === id); }

function setTab(id) {
  if (!hub) return;
  if (!TAB_IDS.includes(id)) id = 'deploy';
  if (curTab === 'stash' && id !== 'stash') unmountStash();
  curTab = id;
  saveTab(id);
  for (const b of hub.tabs) {
    const on = b.dataset.tab === id;
    b.classList.toggle('on', on);
    b.setAttribute('aria-selected', on ? 'true' : 'false');
  }
  for (const p of hub.panes) p.hidden = p.dataset.pane !== id;
  hub.root.dataset.tab = id;
  if (hdr.title !== id) { hdr.title = id; setText(hub.title, TAB_TITLE[id] || ''); }
  renderPane(id);
  if (unseen.delete(id)) for (const s of [paneEl(id), ...paneEl(id).querySelectorAll('.scroll')]) s.scrollTop = 0;
}

function renderPane(id) {
  const el = paneEl(id);
  if (!el || !G.profile) return;
  if (id === 'stash') { mountStash(el); return; }
  const P = Panes[id];
  if (P) safe(() => P.render(el, ctx));
  updateHeader();
}

function mountStash(el) {
  if (stashOn) unmountStash();
  stashOn = true;
  stashProfile = G.profile;
  try {
    InvUI.mountHub(el, { onChange: () => { updateHeader(); } });
  } catch (e) {
    console.error('[screens] InvUI.mountHub', e);
    el.innerHTML = '<p class="empty">倉庫を表示できない。</p>';
  }
}

function unmountStash() {
  if (!stashOn) return;
  stashOn = false;
  stashProfile = null;
  try { InvUI.unmountHub(); } catch (e) { console.error('[screens] InvUI.unmountHub', e); }
}

function updateHeader() {
  const p = G.profile;
  if (!hub || !p) return;
  if (p !== hubProfile) { hubProfile = p; resetHubState(); }   // reset or cloud copy: opened groups and quantities belong to the old save
  const lv = p.level || levelFor(p.xp || 0);
  const xp = p.xp || 0;
  const next = nextLevelXp(lv);
  const base = XP.levels[lv - 1] || 0;
  const frac = next ? Math.max(0, Math.min(1, (xp - base) / Math.max(1, next - base))) : 1;
  const lvs = 'Lv ' + lv;
  if (lvs !== hdr.lv) { hdr.lv = lvs; hub.lvn.textContent = lvs; }
  const xps = next ? fmt(xp) + ' / ' + fmt(next) + ' XP' : fmt(xp) + ' XP';
  if (xps !== hdr.xp) { hdr.xp = xps; hub.xp.textContent = xps; }
  const crs = fmt(p.credits || 0);
  if (crs !== hdr.cr) { hdr.cr = crs; hub.cr.textContent = crs; }
  const fp = Math.round(frac * 1000) / 1000;
  if (fp !== hdr.p) { hdr.p = fp; hub.bar.style.setProperty('--p', String(fp)); }
  const n = claimableCount(p);
  if (n !== hdr.badge) { hdr.badge = n; hub.badge.hidden = n <= 0; hub.badge.textContent = n > 0 ? String(n) : ''; }
  const h = safe(() => hideoutBadge(p), 0) || 0;   // tray items + modules ready to build
  if (h !== hdr.hbadge && hub.hbadge) { hdr.hbadge = h; hub.hbadge.hidden = h <= 0; hub.hbadge.textContent = h > 0 ? String(h) : ''; }
}

function showHub(arg) {
  const want = typeof arg === 'string' ? arg : arg && typeof arg.tab === 'string' ? arg.tab : null;
  unseen = new Set(TAB_IDS);   // a new visit: what changed since the last one (rewards, records) stands at the top
  hdr.title = '';
  for (const P of Object.values(Panes)) if (P.visit) P.visit();
  updateHeader();              // another save: the panes forget theirs before one of them is told where to go
  if (want && TAB_IDS.includes(want)) { curTab = want; if (typeof arg !== 'string') openAt(want, arg); }
  setTab(curTab);
  if (curTab === 'records' && arg?.recording) {
    const line = [...paneEl('records').querySelectorAll('.sg-entry.found')].find((el) => el.dataset.recording === arg.recording);
    if (line) {
      line.classList.add('latest');
      line.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
  }
}

// ------------------------------------------------------------------ result
const RS = {
  ok: ['脱出成功', 'EXTRACTED'],
  kia: ['死亡', 'KILLED IN ACTION'],
  mia: ['行方不明', 'MISSING IN ACTION'],
};

function causeText(r, kind) {
  if (kind === 'ok') return (r.exName || '脱出地点') + exitParticle(r.map, r.exId) + '脱出';
  if (r.killer === 'tide') return '白潮に呑まれた';
  if (kind === 'kia') {
    const killer = factionName(r.killer, r.map);
    return killer ? killer + 'に倒された' : '霧の中で倒れた';
  }
  return '霧の中に消えた';
}

function renderResult(arg) {
  resultToken++;
  const token = resultToken;
  const root = R.result;
  const a = arg && arg.result ? arg : G.lastResult;
  count.list.length = 0;
  if (!a || !a.result) {
    root.innerHTML = '<div class="rs rs-ok"><div class="rs-foot"><button class="btn primary rs-home" type="button" data-act="hub">拠点へ' + svg('chevron') + '</button></div></div>';
    return;
  }
  const r = a.result, ap = a.applied || {};
  if (root._res !== a) { root._mnText = ''; root._mnBusy = false; }   // a new result: forget the last comment
  const kind = r.state === 'extracted' ? 'ok' : r.state === 'dead' ? 'kia' : 'mia';
  const tide = r.killer === 'tide';
  const prot = kind !== 'ok' && !!ap.protected;      // first-raid protection gave the kit back
  const [title, en] = RS[kind];
  const kills = r.kills || {};
  let kt = 0;
  const kparts = [];
  for (const f of ['stray', 'warden', 'rival', 'boss']) if (kills[f]) { kt += kills[f]; kparts.push(factionName(f, r.map) + ' ' + kills[f]); }
  const shots = r.shots || 0, hits = r.hits || 0;
  const xp = ap.xp ?? r.xp ?? 0;
  const cnt = (v, suf = '', pre = '') => '<b class="num' + ((pre + fmt(v || 0) + suf).length > 6 ? ' long' : '') + '" data-count="' + Math.max(0, Math.round(v || 0)) + '"' + (suf ? ' data-suf="' + esc(suf) + '"' : '') + (pre ? ' data-pre="' + esc(pre) + '"' : '') + '>' + esc(pre) + '0' + esc(suf) + '</b>';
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

  let extras = '';
  if ((ap.levelUps || 0) > 0) {
    const lv = (G.profile && G.profile.level) || 0;
    const note = lv ? safe(() => levelNotice(lv - ap.levelUps, lv)) || '' : '';
    extras += '<div class="rs-lv">' + svg('star') + '<div><b>レベルアップ<span class="num">Lv ' + (lv || '') + '</span></b>' + (note ? '<span class="rs-lv-s">' + ph(note) + '</span>' : '') + '</div></div>';
  }
  // task completion sits at the top of the right column so it is visible without scrolling in landscape
  let taskCard = '';
  const done = (ap.tasksDone || []).map((id) => safe(() => taskDef(id))).filter(Boolean);
  if (done.length) {
    taskCard = '<div class="rs-tasks">' + svg('tasks') + '<div><b>依頼達成</b><span>' + ph(done.map((t) => '「' + t.name + '」').join('|')) + '</span><small>' + ph('拠点の「依頼」で|報酬を受け取れる') + '</small></div></div>';
  }
  // 隠れ家 drift net: what applyRaidResult put into the tray this time (or why nothing came)
  const caught = (ap.caught || []).filter((it) => it && it.id);
  if (caught.length) {
    taskCard += '<div class="rs-tasks rs-net">' + svg('net') + '<div><b>漂着網の収穫</b><span>' + ph(caught.map((it) => def(it).name).join('・')) +
      '</span><small>' + ph('拠点の「隠れ家」で|回収できる') + '</small></div></div>';
  } else if (G.profile && safe(() => moduleLevel(G.profile, 'net'), 0) > 0) {
    const tray = (G.profile.hideout && G.profile.hideout.tray) || [];
    const why = !safe(() => netEligible(r), true) ? '2分未満の出撃では|何もかからない'
      : tray.length >= (safe(() => trayCap(G.profile), 0) || 0) ? 'トレイが満杯。「隠れ家」で|回収するまで|何もかからない' : '';
    if (why) taskCard += '<div class="rs-tasks rs-net off">' + svg('net') + '<div><b>漂着網</b><span>' + ph(why) + '</span></div></div>';
  }

  let side = '';
  if (kind === 'ok') {
    const agg = new Map();
    for (const f of r.found || []) agg.set(f.id, (agg.get(f.id) || 0) + (f.n || 1));
    const list = Array.from(agg, ([id, n]) => ({ d: def(id), n })).sort((x, y) => (y.d.value || 0) * y.n - (x.d.value || 0) * x.n);
    const shown = list.slice(0, 16);
    side = '<section class="rs-loot"><header class="card-h"><h3>持ち帰った品</h3><span class="num">' + list.length + ' 種</span></header>' +
      (shown.length ? '<div class="rs-items">' + shown.map(({ d, n }) => '<div class="rs-it r' + (d.rarity || 1) + '" title="' + esc(d.name) + '"><span class="rs-it-ic">' + itemImg(d) + '</span><span class="rs-it-n">' + itemName(d) + '</span>' + (n > 1 ? '<b class="num">×' + fmt(n) + '</b>' : '') + '</div>').join('') + '</div>' +
        (list.length > shown.length ? '<p class="rs-more">ほか ' + (list.length - shown.length) + ' 種</p>' : '')
        : '<p class="empty">' + ph('今回は手ぶらで帰ってきた。生きているだけで上出来だ。') + '</p>') +
      '</section>';
  } else {
    const pouch = G.profile && G.profile.loadout && G.profile.loadout.pouch;
    side = '<section class="rs-loot rs-lost"><header class="card-h"><h3>' + (prot ? '初回の保護' : tide ? '白潮の中で' : '霧の中に置いてきた') + '</h3></header>' +
      '<p class="rs-lost-tx">' + tx(prot ? '持ち込んだ装備は戻った。次の出撃からは、倒れるとセーフポーチの中身だけが残る。'
        : '持ち込んだ装備と拾った物はすべて失った。セーフポーチの中身だけは残っている。') + '</p>' +
      (prot && r.foundLost > 0 ? '<p class="rs-lost-found">拾った物（' + fmt(r.foundLost) + ' CR）は失った</p>' : '') +
      (pouch ? '<div class="rs-pouch"><span class="lo-slot">セーフポーチ</span>' + miniGrid(pouch, 'pouch') + '</div>' : '') +
      '</section>';
  }

  const sub = [r.mapName || mapById(r.map).name, fmtTime(r.time || 0), r.cond || ''].filter(Boolean);
  root.innerHTML = '<div class="rs rs-' + kind + (tide ? ' rs-tide' : '') + '">' +
    '<img class="rs-bg" src="assets/keyart-960.jpg" alt="" decoding="async" draggable="false"><div class="rs-shade"></div>' +
    '<div class="rs-body scroll">' +
      '<header class="rs-head"><span class="rs-en num">' + en + '</span><h1 class="rs-title">' + title + '</h1>' +
        '<p class="rs-cause">' + esc(causeText(r, kind)) + '</p><p class="rs-sub">' + sub.map((s) => '<span class="nb">' + esc(s) + '</span>').join('<i></i>') + '</p></header>' +
      '<div class="rs-grid"><div class="rs-main"><div class="rs-tiles">' + tiles + '</div>' + extras +
        '<div class="rs-mn" hidden><div class="tr-emb small">' + MINATO + '</div><div class="rs-mn-b"><span class="rs-mn-who">ミナト</span><p class="rs-mn-tx"></p>' +
        '<button class="btn small ghost rs-say" type="button" data-act="say" hidden>' + svg('speaker') + '読み上げ</button></div></div>' +
        '</div><div class="rs-side">' + signalResult(G.profile, r, ap) + taskCard + side + '</div></div>' +
    '</div>' +
    '<footer class="rs-foot"><button class="btn rs-ask" type="button" data-act="minato" hidden>' + svg('tasks') + 'ミナトの寸評</button>' +
      '<button class="btn primary rs-home" type="button" data-act="hub">拠点へ' + svg('chevron') + '</button></footer>' +
  '</div>';
  post(root);
  root.querySelectorAll('[data-count]').forEach((el) => count.list.push({ el, to: Number(el.dataset.count) || 0, last: -1, suf: el.dataset.suf || '', pre: el.dataset.pre || '' }));
  count.t = reducedMotion() ? count.dur : -0.35;   // less motion: the final numbers at once
  if ((ap.levelUps || 0) > 0) setTimeout(() => { if (token === resultToken && G.screen === 'result') App.sfx('levelup'); }, 900);
  R.result._res = a;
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
    '- 霧: ' + (r.cond || '不明'),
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

/** 「拠点へ」: with loot on the player the hub opens on 倉庫, where one tap puts it away; otherwise on 出撃. */
function goHome() {
  App.sfx('ui_click');
  App.show('hub', G.profile && packedLoot(G.profile).length ? 'stash' : 'deploy');
}

function bindResult(root) {
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b || b.disabled || !root.contains(b)) return;
    const act = b.dataset.act;
    if (act === 'hub') goHome();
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

// ------------------------------------------------------------------ keyboard (desktop)
function onKey(e) {
  if (e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if (modalOpen()) return;
  const t = e.target;
  const tag = t && t.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  if (G.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); startFromTitle(); }
  else if (G.screen === 'result' && e.key === 'Enter' && !(t && t.closest && t.closest('button'))) { e.preventDefault(); goHome(); }
  else if (G.screen === 'hub' && e.key >= '1' && e.key <= String(TAB_IDS.length)) {
    const id = TAB_IDS[Number(e.key) - 1];
    if (id && id !== curTab) { App.sfx('ui.tab'); setTab(id); }
  }
}

// ------------------------------------------------------------------ settings dialog (in-raid pause menu and App.openSettings)
let settingsOpen = null;

function openSettingsDialog() {
  if (settingsOpen) return settingsOpen;
  settingsOpen = new Promise((resolve) => {
    const m = document.getElementById('modal');
    if (!m) { resolve(); return; }
    const inRaid = G.screen === 'raid' || !!G.raid;
    m.innerHTML = '<div class="dlg st-dlg" role="dialog" aria-modal="true" aria-label="設定">' +
      '<header class="st-dlg-h"><h2 class="dlg-title">設定</h2><button class="st-x" type="button" data-close aria-label="閉じる">' + svg('x') + '</button></header>' +
      '<div class="st-dlg-body scroll">' + settingsHTML({ inRaid }) + '</div>' +
      '<div class="dlg-row"><button class="btn primary" type="button" data-close>閉じる</button></div></div>';
    post(m);
    m.classList.add('on');
    const root = m.firstElementChild;
    bindSettings(root);
    let done = false;
    const obs = new MutationObserver(() => { if (!root.isConnected) finish(); });
    const key = (e) => { if (e.key === 'Escape' && G.screen !== 'raid') { e.preventDefault(); finish(); } };
    function finish() {
      if (done) return;
      done = true;
      obs.disconnect();
      window.removeEventListener('keydown', key);
      flushSettingsSave();
      if (root.isConnected) { m.classList.remove('on'); m.innerHTML = ''; }
      settingsOpen = null;
      if (G.screen === 'hub' && curTab === 'settings') renderPane('settings');
      resolve();
    }
    root.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) { App.sfx('ui_click'); finish(); } });
    obs.observe(m, { childList: true });
    window.addEventListener('keydown', key);
  });
  return settingsOpen;
}

// ------------------------------------------------------------------ API
export const Screens = {
  /** Build the title / hub / result DOM once. */
  init() {
    if (built) return;
    built = true;
    R.title = document.getElementById('scr-title');
    R.hub = document.getElementById('scr-hub');
    R.result = document.getElementById('scr-result');
    if (R.title) safe(() => buildTitle(R.title));
    if (R.hub) safe(() => buildHub(R.hub));
    if (R.result) bindResult(R.result);
    document.body.classList.toggle('touch', isTouch());
    window.addEventListener('keydown', onKey);
    updateCloud();
  },

  /** Called by main for every screen change ('title' | 'hub' | 'raid' | 'result'). */
  show(name, arg) {
    if (!built) this.init();
    if (name !== 'hub') unmountStash();
    if (name !== 'result') { count.list.length = 0; resultToken++; }
    if (name === 'title') updateCloud();
    else if (name === 'hub') { updateCloud(); safe(() => showHub(arg)); }
    else if (name === 'result') safe(() => renderResult(arg));
  },

  /** The profile was replaced (cloud copy adopted, reset) or the cloud status settled: redraw what is visible. */
  refresh() {
    if (!built) return;
    updateCloud();
    if (G.screen !== 'hub' || !hub) return;
    updateHeader();
    if (curTab === 'stash') { if (stashProfile !== G.profile) { unmountStash(); renderPane('stash'); } }
    else renderPane(curTab);
  },

  /** Per frame outside raids: cloud status and result count-ups (no allocations when idle). */
  tick(dt) {
    const st = G.cloud ? G.cloud.status : 'off';
    if (st !== lastCloud) updateCloud();
    if (count.list.length) tickCount(dt);
  },

  /** Settings panel in #modal. Resolves when it is closed. */
  openSettings() {
    return openSettingsDialog();
  },
};
