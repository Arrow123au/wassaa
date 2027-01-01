// Title, hub and result screens (screens agent). API (docs/SPEC.md §9):
//   Screens = { init(), show(name, arg), refresh(), tick(dt), openSettings() }
// main.js calls show() on every screen change, refresh() after the profile was replaced (cloud/reset),
// tick(dt) every frame outside raids and openSettings() from the in-raid pause menu (Promise, resolves on close).
import { App } from '../core/app.js';
import { G, saveState } from '../core/state.js';
import { Pad } from '../core/pad.js';
import { on } from '../core/events.js';
import { esc, fmt } from '../core/util.js';
import { VERSION, XP } from '../config.js';
import { levelFor, nextLevelXp } from '../game/profile.js';
import { modalOpen, ph, toast } from './dialog.js';
import { signed } from './padglyph.js';
import { Keys, codeOf, converting } from '../core/keys.js';
import { InvUI } from './invui.js';
import { trapTab } from './invkeys.js';
import { Panes, resetHubState } from './hubparts.js';
import { svg, post, safe, isIOS, isTouch } from './kitui.js';
import { settingsHTML, bindSettings, flushSettingsSave, updateSettingsCloud } from './settingsui.js';
import { claimableCount } from './jobsui.js';
import { storyDone } from '../game/campaign.js';
import { Result } from './resultui.js';
import { newsDue, showNews } from './news.js';
import { hideoutBadge } from './hideoutui.js';
import { signalTitle } from './signals.js';
import { watchRoom } from './room.js';
import { readyInvite } from './inviteui.js';
import { keepStore } from './homeui.js';

const TABS = [['deploy', '出撃'], ['stash', '倉庫'], ['hideout', '隠れ家'], ['trade', '取引'], ['tasks', '依頼'], ['records', '記録'], ['settings', '設定']];
const TAB_IDS = TABS.map((t) => t[0]);
const TAB_TITLE = { deploy: '出撃準備', stash: '倉庫と装備', hideout: '隠れ家', trade: '取引', tasks: '依頼', records: '記録', settings: '設定' };
const TAB_KEY = 'fogline.hubTab';
const CLOUD = { off: ['この端末に保存', 'off'], connecting: ['クラウド接続中', 'wait'], ok: ['クラウド同期済み', 'ok'], error: ['同期エラー', 'err'], none: ['保存できない', 'err'], brief: ['一時保存', 'warn'] };

const R = { title: null, hub: null, result: null };
let hub = null;                 // cached hub elements
let built = false;
let curTab = loadTab();
let unseen = new Set();         // tabs not opened since the hub was entered: they start at the top
let stashOn = false, stashProfile = null, hubProfile = null;
let lastCloud = '';
const hdr = { lv: '', xp: '', cr: '', p: -1, badge: -1, hbadge: -1, title: '' };
let fogURL = null;

function loadTab() {
  try { const t = localStorage.getItem(TAB_KEY); if (TAB_IDS.includes(t)) return t; } catch (e) { /* storage blocked */ }
  return 'deploy';
}
function saveTab(t) { try { localStorage.setItem(TAB_KEY, t); } catch (e) { /* storage blocked */ } }
function setText(el, s) { if (el && el.textContent !== s) el.textContent = s; }

// ------------------------------------------------------------------ cloud status (title, hub header, settings)
function updateCloud() {
  const st = saveState();
  if (st === 'none' && lastCloud !== st) toast('このブラウザには保存できない。ページを閉じると進行は消える', 'bad', 9000);
  lastCloud = st;
  const [label, cls] = CLOUD[st] || CLOUD.off;
  document.querySelectorAll('[data-cloud]').forEach((el) => {
    el.dataset.st = cls;
    el.classList.toggle('lost', st === 'none' || st === 'brief');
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
    '<picture><source media="(max-aspect-ratio: 4/5)" srcset="assets/stars-upright.webp">' +
      '<img class="ti-art" src="assets/stars.webp" fetchpriority="high" alt="" decoding="async" draggable="false"></picture>' +
    '<div class="ti-shade"></div>' +
    (fog ? '<div class="ti-fog" aria-hidden="true"><img class="f1" src="' + fog + '" alt=""><img class="f2" src="' + fog + '" alt=""><img class="f3" src="' + fog + '" alt=""></div>' : '') +
    '<div class="ti-ui">' +
      '<div class="ti-logo">' + signalTitle(G.profile) +
        '<h1 class="ti-name">FOGLINE</h1><div class="ti-kana">フォグライン<span class="ti-chapter">渡りの支度</span></div>' +
        '<p class="ti-tag">霧の港から、生きて持ち帰れ。</p></div>' +
      '<button class="ti-start" type="button"><span class="ti-start-tx">' + startWord() + '</span></button>' +
      '<div class="ti-foot"><span class="cloud ti-cloud" data-cloud>' + svg('cloud') + '<span class="cloud-tx"></span></span>' +
      '<span class="ti-rot">' + svg('rotate') + '横画面でのプレイを推奨</span></div>' +
    '</div>' +
    '<span class="ti-alpha num">' + VERSION + '</span>' +
  '</div>';
  root.addEventListener('click', startFromTitle);
}

/** What the button of the title says: with what it is pressed. */
const startWord = () => (Pad.state.used ? signed('{ok}で開始', ph) : Keys.state.used ? signed('クリックか{ok}で開始', ph) : isTouch() ? 'タップで開始' : 'クリックで開始');

function startFromTitle() {
  if (G.screen !== 'title') return;
  App.sfx('ui_click');
  App.show('hub');
}

// ------------------------------------------------------------------ hub shell
/** After the last request the I of the name is the lighthouse of 鴎崎, and its beam goes over the picture behind everything (.hub.lit). */
const LOGO = 'FOGL<i class="hub-light">I</i>NE';

function buildHub(root) {
  root.innerHTML = '<div class="hub">' +
    '<img class="hub-bg" src="assets/keyart-960.jpg" alt="" decoding="async" draggable="false"><div class="hub-shade"></div><i class="hub-beam"></i>' +
    '<div class="hub-brand"><span class="hub-logo num">' + LOGO + '</span></div>' +
    '<header class="hub-head">' +
      '<span class="hub-logo hub-logo-in num">' + LOGO + '</span>' +
      '<button class="hub-back" type="button" hidden>' + svg('back') + '<span></span></button>' +
      '<h2 class="hub-title"></h2>' +
      '<div class="hub-lv"><b class="hub-lvn num"></b><span class="hub-xpbar"><i></i></span><span class="hub-xp num"></span></div>' +
      '<div class="hub-cr"><b class="num"></b><small>CR</small></div>' +
      '<span class="cloud hub-cloud" data-cloud>' + svg('cloud') + '<span class="cloud-tx"></span></span>' +
    '</header>' +
    '<nav class="hub-tabs" role="tablist" aria-label="拠点メニュー">' +
      TABS.map(([id, label]) => '<button class="hub-tab" type="button" role="tab" data-tab="' + id + '" aria-selected="false">' + svg(id) + '<span>' + label + '</span><b class="hub-badge num" hidden></b></button>').join('') +
    '</nav>' +
    '<main class="hub-main">' +
      TABS.map(([id]) => '<section class="hub-pane ' + (id === 'stash' ? 'hub-stash' : 'scroll') + '" data-pane="' + id + '" role="tabpanel" aria-label="' + (TAB_TITLE[id] || '') + '" hidden></section>').join('') +
    '</main>' +
  '</div>';
  const q = (s) => root.querySelector(s);
  hub = {
    root, main: q('.hub-main'), back: q('.hub-back'), backTo: q('.hub-back span'), title: q('.hub-title'), lvn: q('.hub-lvn'), xp: q('.hub-xp'), bar: q('.hub-xpbar'),
    cr: q('.hub-cr b'), tabs: Array.from(root.querySelectorAll('.hub-tab')), panes: Array.from(root.querySelectorAll('.hub-pane')),
    badge: q('.hub-tab[data-tab="tasks"] .hub-badge'), hbadge: q('.hub-tab[data-tab="hideout"] .hub-badge'),
  };
  hub.room = watchRoom(hub.main, () => { if ((curTab === 'deploy' || curTab === 'settings') && G.screen === 'hub') renderPane(curTab); });
  root.querySelector('.hub-tabs').addEventListener('click', (e) => {
    const b = e.target.closest('.hub-tab');
    if (!b) return;
    if (b.dataset.tab !== curTab) App.sfx('ui.tab');
    trail.length = 0;
    setTab(b.dataset.tab);
  });
  hub.back.addEventListener('click', goBack);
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
  goTab: (id, o) => {
    App.sfx('ui.tab');
    if (id !== curTab) { trail.push(curTab); if (trail.length > 6) trail.shift(); }
    openAt(id, o); setTab(id);
    if (!hub.back.hidden) hub.back.focus({ preventScroll: true });   // the button that was tapped is gone; without this a screen reader starts over
  },
};

/** The way a link took (item card → the job that wants it → …): 「‹ 取引」 in the header leads back, each tab as it was left. */
const trail = [];
function goBack() {
  if (!trail.length) return;
  App.sfx('ui.tab');
  setTab(trail.pop());
  if (hub.back.hidden && (document.activeElement === hub.back || document.activeElement === document.body)) hub.tabs.find((b) => b.dataset.tab === curTab)?.focus({ preventScroll: true });
}
function showBack() {
  const to = trail[trail.length - 1];
  hub.back.hidden = !to;
  if (to) { const n = TABS.find((t) => t[0] === to)[1]; setText(hub.backTo, n); hub.back.setAttribute('aria-label', n + 'へ戻る'); }
  hub.root.classList.toggle('has-back', !!to);
}

/** The pane goes to its place itself: it does not start at the top then. */
function openAt(id, o) { if (o && Panes[id] && Panes[id].open) { unseen.delete(id); safe(() => Panes[id].open(o)); } }
function paneEl(id) { return hub && hub.panes.find((p) => p.dataset.pane === id); }

function setTab(id) {
  if (!hub) return;
  if (!TAB_IDS.includes(id)) id = 'deploy';
  hub.room();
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
  showBack();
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
  const lit = safe(() => storyDone(p), false);
  if (lit !== hdr.lit) { hdr.lit = lit; hub.root.firstElementChild.classList.toggle('lit', lit); }
  const n = claimableCount(p);
  if (n !== hdr.badge) { hdr.badge = n; hub.badge.hidden = n <= 0; hub.badge.textContent = n > 0 ? String(n) : ''; }
  const h = safe(() => hideoutBadge(p), 0) || 0;   // tray items + modules ready to build
  if (h !== hdr.hbadge && hub.hbadge) { hdr.hbadge = h; hub.hbadge.hidden = h <= 0; hub.hbadge.textContent = h > 0 ? String(h) : ''; }
}

function showHub(arg) {
  const want = typeof arg === 'string' ? arg : arg && typeof arg.tab === 'string' ? arg.tab : null;
  trail.length = 0;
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

/** 「BETA … で変わったこと」, once, when somebody who knows an earlier version comes in. Never over another dialog: then the next time. */
function offerNews() {
  if ('dev' in G.params && !('news' in G.params)) return;      // tests and tools start in the middle of things
  setTimeout(() => {
    const p = G.profile;
    if (G.screen !== 'hub' || modalOpen() || !safe(() => newsDue(p), false)) return;
    showNews(p).then(() => { if (G.profile === p) App.save(); });
  }, 450);                                                     // the second half of a double tap on the title is over
}

// ------------------------------------------------------------------ the back button of Android, the thumb button of a mouse
// It goes one step back in the game, as Escape does, instead of leaving the page: in a fight that would cost all the player
// carries. Every touch, click or key keeps one step in the browser's history for it, but not the press that is itself on its way
// back (the thumb button, Alt or Cmd with an arrow; nor the Escape that stepBack() makes up). Not on iPhone and iPad: such a step
// would wake the swipe from the edge, right under the left stick.
const armBack = (e) => { if (!(e && (!e.isTrusted || e.button > 2 || e.altKey || e.metaKey || e.ctrlKey)) && history.state !== 'fog') safe(() => history.pushState('fog', '')); };
/** Is there such a button here: on Android always, elsewhere with a mouse? */
const goesBack = () => { try { return /Android/.test(navigator.userAgent) || (!isIOS() && matchMedia('(any-pointer: fine)').matches); } catch (e) { return false; } };
function onBack(e) {
  if (e.state === 'fog') return;                                             // a step forward
  if (G.screen === 'raid' && !modalOpen()) App.raidBack();
  else if (!stepBack()) return;                                              // nowhere to go back to: the next press leaves the game
  armBack();
}

/** One step back, as Escape does it. Returns whether there was one. */
function stepBack() {
  const raid = G.screen === 'raid';
  if (raid && settingsOpen) { App.raidBack(); return true; }
  const at = document.activeElement || document.body;
  const key = (type) => at.dispatchEvent(new KeyboardEvent(type, { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }));
  const taken = !key('keydown') || document.activeElement !== at;            // out of a field is a step, too
  key('keyup');
  return taken || raid;
}

// ------------------------------------------------------------------ keyboard (desktop)
function onKey(e) {
  if (e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if (modalOpen()) return;
  const t = e.target;
  const tag = t && t.tagName;
  if (tag === 'INPUT' && e.key === 'Escape' && !converting(e)) { t.blur(); return; }     // out of the field first
  if (tag === 'INPUT' || tag === 'TEXTAREA' || (tag === 'SELECT' && e.key !== 'Escape')) return;      // a list that is open keeps its Escape itself
  if (G.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); startFromTitle(); }
  else if (G.screen === 'result' && (e.key === 'Escape' || (e.key === 'Enter' && !(t && t.closest && t.closest('button'))))) {
    e.preventDefault();
    if (!document.body.classList.contains('scr-fresh')) Result.home(e.key === 'Enter');     // not with the key that was meant for the raid. Enter: the large button
  } else if (G.screen === 'hub' && e.key === 'Escape') { if (trail.length || curTab !== 'deploy') { e.preventDefault(); if (trail.length) goBack(); else { App.sfx('ui.tab'); setTab('deploy'); } } }
  else if (G.screen === 'hub') {
    const n = /^Digit([1-9])$/.exec(codeOf(e)) || /^([1-9])$/.exec(e.key), id = n && TAB_IDS[n[1] - 1];     // the place of the key: the same with an IME and on a French keyboard
    if (id && id !== curTab) { App.sfx('ui.tab'); trail.length = 0; setTab(id); }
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
    const key = (e) => {
      if (e.defaultPrevented || !root.isConnected) return;
      if (e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); trapTab(root, e.shiftKey); }      // in a raid it would open the bags
      else if (e.key === 'Escape' && G.screen !== 'raid') { e.preventDefault(); e.stopPropagation(); finish(); }
    };
    function finish() {
      if (done) return;
      done = true;
      obs.disconnect();
      window.removeEventListener('keydown', key, true);
      flushSettingsSave();
      if (root.isConnected) { m.classList.remove('on'); m.innerHTML = ''; }
      settingsOpen = null;
      if (G.screen === 'hub' && curTab === 'settings') renderPane('settings');
      resolve();
    }
    root.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) { App.sfx('ui_click'); finish(); } });
    obs.observe(m, { childList: true });
    window.addEventListener('keydown', key, true);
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
    if (R.result) Result.bind(R.result);
    document.body.classList.toggle('touch', isTouch());
    window.addEventListener('keydown', onKey);
    for (const ev of ['pad_used', 'keys_used']) on(ev, () => { const el = R.title && R.title.querySelector('.ti-start-tx'); if (el) el.innerHTML = startWord(); });
    if (goesBack()) {
      for (const ev of ['pointerup', 'keydown']) window.addEventListener(ev, armBack, { capture: true, passive: true });
      window.addEventListener('popstate', onBack);
    }
    updateCloud();
  },

  /** Called by main for every screen change ('title' | 'hub' | 'raid' | 'result'). */
  show(name, arg) {
    if (!built) this.init();
    if (name !== 'hub') unmountStash();
    if (name !== 'result') Result.leave();
    if (name === 'title') updateCloud();
    else if (name === 'hub') { updateCloud(); readyInvite(); keepStore(G.profile); safe(() => showHub(arg)); offerNews(); }
    else if (name === 'result') safe(() => Result.render(R.result, arg));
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
    if (saveState() !== lastCloud) updateCloud();
    Result.tick(dt);
  },

  /** The open tab of the hub, whether that is the end of the way back, and one step back (○ on the controller). */
  get tab() { return curTab; },
  get atHome() { return curTab === 'deploy' && !trail.length; },
  back: stepBack,

  /** Settings panel in #modal. Resolves when it is closed. */
  openSettings() {
    return openSettingsDialog();
  },
};
