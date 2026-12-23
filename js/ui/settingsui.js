// 設定 (hub): the form, also used by the in-raid settings dialog.
import { App } from '../core/app.js';
import { G, saveState } from '../core/state.js';
import { esc } from '../core/util.js';
import { TUNES, HUB_TUNES } from '../core/music.js';
import { ph, tx } from './dialog.js';
import { setHTML, isTouch, isIOS, svg } from './kitui.js';
import { showNews, NEWS } from './news.js';

const pct = (v) => Math.round(v * 100) + '%';
function settingDefs(opts) {
  const list = [
    { sec: '音' },
    { k: 'vol', type: 'range', label: '全体の音量', min: 0, max: 1, step: 0.05, fmt: pct },
    { k: 'sfx', type: 'range', label: '効果音', min: 0, max: 1, step: 0.05, fmt: pct },
    { k: 'amb', type: 'range', label: '環境音', min: 0, max: 1, step: 0.05, fmt: pct },
    { k: 'music', type: 'range', label: '音楽', note: '拠点と結果画面で|流れる', min: 0, max: 1, step: 0.05, fmt: pct },
    { k: 'tune', type: 'seg', label: '拠点の曲', opts: HUB_TUNES.map((id) => [id, TUNES[id].name]) },
    { k: 'silentAudio', type: 'toggle', label: 'マナーモード中も鳴らす', note: 'iPhone向け。再生中は|他アプリの音が止まる' },
    { sec: '操作' },
    { k: 'haptics', type: 'toggle', label: '振動', note: '対応している端末のみ' },
    { k: 'aimAssist', type: 'toggle', label: 'エイムアシスト', note: '見えている敵へ|照準を少しだけ寄せる' },
    { k: 'leftHanded', type: 'toggle', label: '左利き操作', note: 'スティックとボタンを|左右入れ替える' },
    { k: 'controlScale', type: 'range', label: 'ボタンの大きさ', note: '横画面では|画面に収まる大きさまで', min: 0.85, max: 1.25, step: 0.05, fmt: pct },
    { k: 'controlOpacity', type: 'range', label: 'ボタンの濃さ', min: 0.3, max: 1, step: 0.05, fmt: pct },
    { sec: '画面' },
    { k: 'quality', type: 'seg', label: '画質', opts: [['low', '低'], ['med', '中'], ['high', '高']], note: 'カクつくときは「低」に' },
    { k: 'shake', type: 'toggle', label: '画面の揺れ' },
    { k: 'showFps', type: 'toggle', label: 'FPSを表示' },
  ];
  // no vibration API (iPhone Safari): the toggle would do nothing, so it is not offered
  let vibOk = true;
  try { vibOk = typeof navigator.vibrate === 'function'; } catch (e) { vibOk = false; }
  if (!vibOk && !G.dev) list.splice(list.findIndex((d) => d.k === 'haptics'), 1);
  let fsOk = false;
  try { fsOk = !!document.documentElement.requestFullscreen && isTouch() && !isIOS(); } catch (e) { fsOk = false; }
  if (fsOk || G.dev) list.push({ k: 'fullscreen', type: 'toggle', label: '開始時にフルスクリーン', note: 'Android向け。タイトル画面を|タップしたときに切り替える' });
  return list;
}

const SET_DEFAULT = { vol: 0.8, sfx: 1, amb: 0.7, music: 0.6, tune: 'lantern', haptics: true, aimAssist: true, leftHanded: false, controlScale: 1, controlOpacity: 1, quality: 'med', shake: true, showFps: false, silentAudio: false, fullscreen: true };
function getSetting(k) {
  const s = (G.profile && G.profile.settings) || {};
  return s[k] === undefined ? SET_DEFAULT[k] : s[k];
}

function rowHTML(d) {
  const v = getSetting(d.k);
  const id = 'st-' + d.k;
  const note = d.note ? '<span class="st-note">' + ph(d.note) + '</span>' : '';
  if (d.type === 'range') {
    const n = Number(v) || 0;
    const frac = (n - d.min) / (d.max - d.min);
    return '<div class="st-row st-range"><label class="st-lab" for="' + id + '">' + esc(d.label) + note + '</label>' +
      '<div class="st-ctl"><input id="' + id + '" type="range" min="' + d.min + '" max="' + d.max + '" step="' + d.step + '" value="' + n + '" data-k="' + d.k + '" data-p="' + frac.toFixed(3) + '">' +
      '<output class="num" data-out="' + d.k + '">' + esc(d.fmt ? d.fmt(n) : String(n)) + '</output></div></div>';
  }
  if (d.type === 'toggle') {
    const on = v !== false && v !== 0 && v != null;
    return '<div class="st-row"><span class="st-lab" id="' + id + '">' + esc(d.label) + note + '</span>' +
      '<button class="st-tog" type="button" role="switch" aria-checked="' + on + '" aria-labelledby="' + id + '" data-st="tog" data-k="' + d.k + '"><i></i></button></div>';
  }
  if (d.type === 'seg') {
    return '<div class="st-row"><span class="st-lab" id="' + id + '">' + esc(d.label) + note + '</span><div class="seg st-seg" role="radiogroup" aria-labelledby="' + id + '">' +
      d.opts.map(([val, l]) => '<button class="seg-b' + (v === val ? ' on' : '') + '" type="button" role="radio" aria-checked="' + (v === val) + '" data-st="seg" data-k="' + d.k + '" data-v="' + val + '">' + l + '</button>').join('') + '</div></div>';
  }
  return '';
}

// ------------------------------------------------------------------ how to play: the bindings of js/core/input.js in words
const HOW = {
  touch: ['画面のボタン', [
    ['左スティック', '移動。軽く倒すと忍び足、|倒しきると走る'], ['右スティック', '狙う。外の輪まで倒すと射撃'], ['照準側をタップ', '見えている敵を|自動で狙って1発'],
    ['投げる', '長押しで狙いを決め、|離すと投げる。|ボタンの上へ戻すと取り消し。|タップなら近い敵か前へ投げる'], ['投げるの隣', '次の投げ物に替える'],
    ['持替', '武器を持ち替える'],
    ['回復', 'いちばん急ぐ傷から|手当てする。|もう一度押すと中止'], ['リロード', '弾を込める。|弾詰まりもこれで直す'], ['調べる', '箱、扉、鍵、制御盤。|近づくと出る']]],
  keys: ['キーボードとマウス', [
    ['W A S D', '移動。Shift で走り、C で忍び足'], ['マウス', '狙う。左クリックで射撃'], ['G', '押して狙い、離すと投げる。|Esc か右クリックで取り消し'], ['T', '次の投げ物に替える'],
    ['H', '回復'], ['R', 'リロード、弾詰まりを直す'], ['Q', '武器の持ち替え'], ['E / F', '調べる'], ['Tab / I', '所持品'], ['M', '地図'], ['Esc / P', '一時停止']]],
  pad: ['ゲームパッド', [
    ['左スティック', '移動。押し込むと走る'], ['右スティック', '狙う。押し込むと|次の投げ物に替える'], ['RT', '射撃'], ['LT', '押して右スティックで狙い、|離すと投げる。B で取り消し'],
    ['A', '調べる'], ['B', '忍び足'], ['X', 'リロード'], ['Y', '所持品'], ['LB', '回復'], ['RB', '武器の持ち替え'], ['VIEW', '地図'], ['MENU', '一時停止']]],
};
function howHTML() {
  const row = ([k, t]) => '<div><dt>' + ph(k) + '</dt><dd>' + ph(t) + '</dd></div>';
  return '<section class="st-sec st-how"><h3 class="st-h">操作のしかた</h3>' + (isTouch() ? ['touch', 'pad', 'keys'] : ['keys', 'pad', 'touch']).map((k, i) =>
    '<details' + (i ? '' : ' data-first') + '><summary>' + HOW[k][0] + svg('chevron') + '</summary><dl>' + HOW[k][1].map(row).join('') + '</dl></details>').join('') + '</section>';
}

const CLOUD_TEXT = { off: 'この端末に保存（クラウド保存は使えない）', connecting: 'クラウドに接続中…', ok: 'クラウドに同期済み', error: 'クラウド同期に失敗。この端末には保存済み', none: 'このブラウザには保存できない。ページを閉じると進行は消える' };

/** Settings form markup. opts.inRaid hides save management. */
export function settingsHTML(opts = {}) {
  let h = '<div class="st">';
  let open = false;
  for (const d of settingDefs(opts)) {
    if (d.sec) { if (open) h += '</section>'; if (d.sec === '画面') h += howHTML(); h += '<section class="st-sec"><h3 class="st-h">' + esc(d.sec) + '</h3>'; open = true; continue; }
    h += rowHTML(d);
  }
  if (open) h += '</section>';
  if (!opts.inRaid) {
    const st = saveState();
    h += '<section class="st-sec"><h3 class="st-h">セーブデータ</h3><div class="st-row"><span class="st-lab">保存先<span class="st-note ph" data-cloudtext>' + esc(CLOUD_TEXT[st] || '') + '</span></span></div>' +
      '<div class="st-row"><span class="st-lab">' + ph('最初から|やり直す') + '<span class="st-note">' + ph('所持品・クレジット・進行状況が|すべて消える') + '</span></span>' +
      '<button class="btn danger small" type="button" data-st="reset">セーブデータを初期化</button></div></section>';
  }
  if (!opts.inRaid) h += '<section class="st-sec"><h3 class="st-h">このゲーム</h3><div class="st-row"><span class="st-lab">' + ph('BETA ' + NEWS.id + ' で|変わったこと') + '</span><button class="btn small" type="button" data-st="news">見る</button></div></section>';
  h += '<p class="st-credit">' + tx('FOGLINE BETA 0.9　「十三番船の灯」はブラウザで合成。「岬の灯」は BETA 0.9 で加わった録音。効果音は CC0 の録音から制作。「引き潮」と結果画面の曲、アプリのアイコンは Gemini、無線機と星読み盤の絵は OpenAI、商人6人の肖像と港の背景は Canva で制作。') + '</p>';
  return h + '</div>';
}

let saveTimer = 0;
function saveSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(() => { saveTimer = 0; App.save(); }, 400); }
/** Write a pending settings save right away (dialog close). */
export function flushSettingsSave() { if (saveTimer) { clearTimeout(saveTimer); saveTimer = 0; App.save(); } }
// a change made just before the page is hidden or closed must not wait for the debounce
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => { if (document.hidden) flushSettingsSave(); });
  window.addEventListener('pagehide', flushSettingsSave);
}

function setSetting(k, v) {
  const p = G.profile;
  if (!p) return;
  p.settings = p.settings || {};
  if (p.settings[k] === v) return;
  p.settings[k] = v;
  try { App.applySettings(); } catch (e) { console.error(e); }
  saveSoon();
}

const bound = new WeakSet();
/** Wire a rendered settings form (idempotent per root element). */
export function bindSettings(root) {
  if (bound.has(root)) return;
  bound.add(root);
  let lastApply = 0;
  root.addEventListener('input', (e) => {
    const t = e.target;
    if (!t || t.type !== 'range' || !t.dataset.k) return;
    const d = settingDefs({}).find((x) => x.k === t.dataset.k);
    const v = Math.round(Number(t.value) * 100) / 100;
    const out = root.querySelector('[data-out="' + t.dataset.k + '"]');
    if (out) out.textContent = d && d.fmt ? d.fmt(v) : String(v);
    if (d) t.style.setProperty('--p', ((v - d.min) / (d.max - d.min)).toFixed(3));
    const now = performance.now();
    if (now - lastApply > 90) { lastApply = now; setSetting(t.dataset.k, v); }
  });
  root.addEventListener('change', (e) => {
    const t = e.target;
    if (!t || t.type !== 'range' || !t.dataset.k) return;
    setSetting(t.dataset.k, Math.round(Number(t.value) * 100) / 100);
    if (t.dataset.k === 'vol' || t.dataset.k === 'sfx') App.sfx('ui_click');
  });
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-st]');
    if (!b || !root.contains(b)) return;
    const k = b.dataset.k;
    if (b.dataset.st === 'tog') {
      const on = b.getAttribute('aria-checked') !== 'true';
      b.setAttribute('aria-checked', String(on));
      setSetting(k, on);
      App.sfx('ui_click');
      if (k === 'haptics' && on) App.haptic(18);
    } else if (b.dataset.st === 'seg') {
      const grp = b.parentElement;
      for (const x of grp.children) { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', String(on)); }
      setSetting(k, b.dataset.v);
      App.sfx('ui_click');
    } else if (b.dataset.st === 'news') {
      App.sfx('ui_click');
      showNews(G.profile).then(() => { App.save(); if (b.isConnected) b.focus({ preventScroll: true }); });
    } else if (b.dataset.st === 'reset') {
      App.sfx('ui_click');
      flushSettingsSave();
      Promise.resolve(App.resetSave()).catch(() => {});
    }
  });
}

/** Update the cloud line inside rendered settings forms. */
export function updateSettingsCloud(root, status) {
  const el = root && root.querySelector('[data-cloudtext]');
  if (el) el.textContent = CLOUD_TEXT[status] || '';
}

export const Settings = {
  render(el) {
    setHTML(el, '<div class="st-wrap">' + settingsHTML({}) + '</div>');
    bindSettings(el);
  },
};
