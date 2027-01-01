// 設定 (hub): the form, also used by the in-raid settings dialog.
import { App } from '../core/app.js';
import { G, saveState } from '../core/state.js';
import { isPhone, coarse, OWN_MIN, OWN_MAX } from '../core/scale.js';
import { Pad, PAD_MAP } from '../core/pad.js';
import { awakeSounds } from '../core/awake.js';
import { on } from '../core/events.js';
import { esc } from '../core/util.js';
import { TUNES, HUB_TUNES } from '../core/music.js';
import { ph, tx } from './dialog.js';
import { setHTML, isTouch, isIOS, svg } from './kitui.js';
import { showNews, NEWS } from './news.js';
import { playOpening } from './cinema.js';
import { endTune, showEnding } from './storyui.js';
import { storyDone } from '../game/campaign.js';
import { signed, sign } from './padglyph.js';
import { Keys, KEY_MAP } from '../core/keys.js';
import { PadNav } from './padnav.js';
import { showLine } from './lineui.js';
import { copyRows, showCopy, showPaste } from './copyui.js';
import { inviteHTML, invitable, plainWeb, pressInvite } from './inviteui.js';
import { fades } from './homeui.js';
import { lineThere } from '../net/room.js';
import { versionLine } from './titleui.js';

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
    { sec: 'コントローラー' },
    { type: 'pad' },
    { k: 'padRumble', type: 'toggle', label: 'コントローラーの振動', note: 'iPhoneなど、|振動しない端末もある' },
    { k: 'padAwake', type: 'toggle', label: '画面を暗くしない', note: awakeSounds() ? 'コントローラーで遊ぶ間。|マナーモード中も鳴り、|他アプリの音は止まる' : 'コントローラーで遊ぶ間、|触れなくても|消えない' },
    { k: 'padDead', type: 'range', label: 'スティックの遊び', note: '触れないのに動くときは|大きくする', min: 0.05, max: 0.35, step: 0.05, fmt: pct },
    { k: 'padSwap', type: 'toggle', label: '決定と戻るを入れ替える', note: 'いまは{ok}で決定、|{back}で戻る' },
    { k: 'padSticks', type: 'toggle', label: '左右のスティックを|入れ替える', note: '押し込みも|入れ替わる' },
    { k: 'padSigns', type: 'seg', label: 'ボタンの絵', opts: [['auto', '自動'], ['ps', 'PS'], ['xbox', 'Xbox'], ['nin', 'Switch']] },
    { type: 'bind' },
    ...(Keys.state.there ? [{ sec: 'キーボードとマウス' }, { k: 'keySigns', type: 'toggle', label: 'キーの表示', note: 'レイド中の画面に|キーを出す' }, { type: 'keybind' }] : []),
    { sec: '画面' },
    ...(isPhone(innerWidth, innerHeight, coarse()) ? [] : [
      { k: 'uiScale', type: 'range', label: '文字と部品の大きさ', note: '画面に収まる大きさまで', min: OWN_MIN, max: OWN_MAX, step: 0.05, fmt: pct, late: true },
      ...(canFill() ? [{ type: 'full' }] : [])]),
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

const SET_DEFAULT = { vol: 0.8, sfx: 1, amb: 0.7, music: 0.6, tune: 'lantern', haptics: true, aimAssist: true, leftHanded: false, controlScale: 1, controlOpacity: 1, quality: 'med', shake: true, showFps: false, silentAudio: false, fullscreen: true, uiScale: 1, padRumble: true, padAwake: true, padDead: 0.15, padSwap: false, padSticks: false, padSigns: 'auto', keySigns: true };
function getSetting(k) {
  const s = (G.profile && G.profile.settings) || {};
  return s[k] === undefined ? SET_DEFAULT[k] : s[k];
}

function rowHTML(d) {
  const v = getSetting(d.k);
  const id = 'st-' + d.k;
  const note = d.note ? '<span class="st-note">' + signed(d.note, ph, 'pad:') + '</span>' : '';
  if (d.type === 'pad') return '<div class="st-row"><span class="st-lab">接続<span class="st-note ph" data-padtext>' + ph(padText()) + '</span></span></div>';
  if (d.type === 'bind') return bindHTML();
  if (d.type === 'keybind') return keybindHTML();
  if (d.type === 'full') return '<div class="st-row"><span class="st-lab" id="st-full">全画面で表示<span class="st-note" data-fullnote>' + signed(fullNote(), ph) + '</span></span>' +
    '<button class="btn small" type="button" data-st="full" aria-describedby="st-full">' + fullWord() + '</button></div>';
  if (d.type === 'range') {
    const n = Number(v) || 0;
    const frac = (n - d.min) / (d.max - d.min);
    return '<div class="st-row st-range"><label class="st-lab" for="' + id + '">' + esc(d.label) + note + '</label>' +
      '<div class="st-ctl"><input id="' + id + '" type="range" min="' + d.min + '" max="' + d.max + '" step="' + d.step + '" value="' + n + '" data-k="' + d.k + '" data-p="' + frac.toFixed(3) + '">' +
      '<output class="num" data-out="' + d.k + '">' + esc(d.fmt ? d.fmt(n) : String(n)) + '</output></div></div>';
  }
  if (d.type === 'toggle') {
    const on = v !== false && v !== 0 && v != null;
    return '<div class="st-row"><span class="st-lab" id="' + id + '">' + ph(d.label) + note + '</span>' +
      '<button class="st-tog" type="button" role="switch" aria-checked="' + on + '" aria-labelledby="' + id + '" data-st="tog" data-k="' + d.k + '"><i></i></button></div>';
  }
  if (d.type === 'seg') {
    return '<div class="st-row"><span class="st-lab" id="' + id + '">' + esc(d.label) + note + '</span><div class="seg st-seg" role="radiogroup" aria-labelledby="' + id + '">' +
      d.opts.map(([val, l]) => '<button class="seg-b' + (v === val ? ' on' : '') + '" type="button" role="radio" aria-checked="' + (v === val) + '" data-st="seg" data-k="' + d.k + '" data-v="' + val + '">' + l + '</button>').join('') + '</div></div>';
  }
  return '';
}

// ------------------------------------------------------------------ the whole screen, on a computer and an iPad
const filled = () => document.fullscreenElement || document.webkitFullscreenElement;
function canFill() { try { return !!(document.fullscreenEnabled || document.webkitFullscreenEnabled); } catch (e) { return false; } }   // not inside a frame that forbids it
const fullWord = () => (filled() ? '元に戻す' : '全画面にする');
// an iPad keeps the shoulder buttons of a controller for itself while a page fills the screen
const fullNote = () => (isIOS() && Pad.state.on ? '全画面では、コントローラーの|{l1}{r1}{l2}{r2}が|効かないことがある' : isTouch() ? 'もう一度押すと戻る' : 'Escで戻る');
function fill() {
  const d = document, el = d.documentElement;
  try {
    const p = filled() ? (d.exitFullscreen || d.webkitExitFullscreen).call(d) : (el.requestFullscreen || el.webkitRequestFullscreen).call(el);
    if (p && p.catch) p.catch(() => App.toast('全画面にできなかった', 'warn'));
  } catch (e) { App.toast('全画面にできなかった', 'warn'); }
}
if (typeof document !== 'undefined') for (const ev of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(ev, () => { for (const b of document.querySelectorAll('[data-st="full"]')) b.textContent = fullWord(); });

// ------------------------------------------------------------------ how to play: the bindings of js/core/input.js in words
const HOW = {
  touch: ['画面のボタン', [
    ['左スティック', '移動。軽く倒すと忍び足、|倒しきると走る'], ['右スティック', '狙う。外の輪まで倒すと射撃'], ['照準側をタップ', '見えている敵を|自動で狙って1発'],
    ['投げる', '長押しで狙いを決め、|離すと投げる。|ボタンの上へ戻すと取り消し。|タップなら近い敵か前へ投げる'], ['投げるの隣', '次の投げ物に替える'],
    ['持替', '武器を持ち替える'],
    ['回復', 'いちばん急ぐ傷から|手当てする。|もう一度押すと中止'], ['リロード', '弾を込める。|弾詰まりもこれで直す'], ['調べる', '箱、扉、鍵、制御盤。|近づくと出る'], ['地図', '指2本で広げると|大きくなる。|なぞると動く'],
    ['合図', '仲間に知らせる。|押したまま言葉へ動かし、|離すと送る。|押して開いてから|選んでもよい']]],
  keys: ['キーボードとマウス', [
    ['{move}', '移動。{do:sprint}を押している間は走る'], ['{do:sneak}', '忍び足。長く押すと、|押している間だけ'], ['{mouse}', '狙う。{mouse1}で射撃。|ホイールで持ち替え'], ['{mouse2}', '押している間、|その向きに構える'],
    ['{do:weapon1}{do:weapon2}', 'メイン武器とサブ武器。|{do:swap}で持ち替え'], ['{do:reload}', '弾を込める。|弾詰まりもこれで直す'], ['{do:heal}', 'いちばん急ぐ傷から|手当てする。|もう一度押すと中止'], ['{do:eat}', '水分と栄養の、|少ないほうを補う'],
    ['{do:throw}', '押して狙い、|離すと投げる。|{Escape}か{mouse2}で取り消し'], ['{do:throwNext}', '次の投げ物に替える'], ['{do:interact}', '調べる。箱、扉、鍵、制御盤'],
    ['{do:inventory}', '所持品'], ['{do:body}', '体の状態'], ['{do:map}', '地図。ホイールか|{KeyQ}{KeyE}で|大きさを変え、|ドラッグで動かす'], ['{do:guide}', '案内する脱出地点を|替える'],
    ['{do:call}', '仲間への合図。|見ている物に合う言葉を|すぐに送る。|長く押すと、|マウスか数字で選ぶ'], ['{Escape}', '一時停止。|メニューでは戻る'],
    ['{arrows}', 'メニューで選ぶ。|{Enter}で決定'], ['{KeyQ}{KeyE}', '拠点で、タブを替える'], ['{Space}', '矢印キーで選んだ品物を、|手に持つ。もう一度で置き、|{KeyR}で回す'], ['{KeyM}', '矢印キーで選んだ品物を、|手早く移す'],
    ['{mouse1}', '品物の詳細。|{ShiftLeft}と一緒か、|2回押しで手早く移す。|{AltLeft}と一緒なら着け外し'], ['{mouse2}', '品物の詳細を、|その場ですぐ開く。|ドラッグ中は回す'], ['{KeyX}', 'レイド中、|品物に合わせて捨てる']]],
  pad: ['コントローラー', [
    ['{ls}', '移動。軽く倒すと忍び足'], ['{rs}', '狙う'], ['{do:fire}', '射撃'], ['{do:aim}', '押している間、|その向きに構える'],
    ['{do:throw}', '押して{rs}で狙い、|離すと投げる。|{off}で取り消し'], ['{do:throwNext}', '次の投げ物に替える'],
    ['{do:heal}', 'いちばん急ぐ傷から|手当てする。|もう一度押すと中止'], ['{do:reload}', '弾を込める。|弾詰まりもこれで直す'], ['{do:swap}', '武器を持ち替える'],
    ['{do:interact}', '調べる。箱、扉、鍵、制御盤'], ['{do:sneak}', '忍び足'], ['{do:sprint}', '走る'], ['{do:inventory}', '所持品'], ['{do:body}', '体の状態'], ['{do:map}', '地図。{l2}{r2}で|大きさを変え、|{rs}で動かす'],
    ['{do:guide}', '案内する脱出地点を|替える'], ['{do:call}', '仲間への合図。|見ている物に合う言葉を|すぐに送る。|長く押すと、|{rs}で選ぶ'], ['{do:pause}', '一時停止'],
    ['{l1}{r1}', '拠点で、タブを替える'], ['{l2}{r2}', '欄や種類を替える'], ['{square}', '品物に合わせて、|手早く移す'], ['{triangle}', '品物に合わせて、|手に持つ。{ok}で置き、|{square}で回す']]],
};
function howHTML() {
  const row = (of) => ([k, t]) => '<div><dt>' + signed(k, ph, of) + '</dt><dd>' + signed(t, ph, of) + '</dd></div>', order = isTouch() ? ['touch', 'pad', 'keys'] : ['keys', 'pad', 'touch'];
  if (Pad.state.on) order.sort((a, b) => (b === 'pad') - (a === 'pad'));
  const has = ([k]) => k !== '{do:call}' || !!Pad.buttonOf('call');           // (whoever has put something else on that button calls with none)
  return '<section class="st-sec st-how"><h3 class="st-h">操作のしかた</h3>' + order.map((k, i) =>
    '<details' + (i ? '' : ' data-first') + '><summary>' + HOW[k][0] + svg('chevron') + '</summary><dl>' + (k === 'pad' ? HOW[k][1].filter(has) : HOW[k][1]).map(row(k === 'keys' ? 'key:' : 'pad:')).join('') + '</dl></details>').join('') + '</section>';
}

// ------------------------------------------------------------------ the controller
const BINDS = { fire: '射撃', aim: '構える', throw: '投げる', throwNext: '次の投げ物', heal: '回復', reload: 'リロード', swap: '武器の持ち替え', interact: '調べる', sneak: '忍び足', sprint: '走る',
  inventory: '所持品', body: '体の状態', map: '地図', guide: '脱出地点の案内', pause: '一時停止' };
const padText = () => (!Pad.state.on ? 'なし。BluetoothかUSBで|つなぎ、|ボタンを一つ押す' : (Pad.state.name || 'コントローラー') + (Pad.state.rumbles ? '' : '。|この端末では|振動しない'));
function bindHTML() {
  return '<details class="st-bind"><summary>レイド中の|ボタンの割り当て'.replace('|', '<wbr>') + svg('chevron') + '</summary><div class="st-binds">' + Object.keys(PAD_MAP).map((a) =>
    '<div class="st-row"><span class="st-lab" id="st-b-' + a + '">' + ph(BINDS[a]) + '</span><button class="btn small" type="button" data-st="bind" data-k="' + a + '" aria-labelledby="st-b-' + a + '">' + sign('pad:do:' + a) + '</button></div>').join('') +
    '</div><button class="btn small st-unbind" type="button" data-st="unbind">標準に戻す</button></details>';
}
/** Ask for the button that is to do `action`: the next one pressed. What did it before gets the one that is free now. */
function bind(btn, action) {
  if (!Pad.state.on) { App.sfx('ui_error'); App.toast('先にコントローラーをつなぐ', 'warn'); return; }
  App.sfx('ui_click');
  btn.classList.add('wait'); btn.textContent = '押して選ぶ';
  PadNav.capture((name) => {
    btn.classList.remove('wait');
    if (name && name !== 'ps') { App.sfx('ui.equip'); setSetting('padMap', Pad.assign(action, name)); }
    btn.innerHTML = sign('pad:do:' + action);
  }, { el: btn, line: '割り当てるボタンを押す。6秒待つと取り消し' });
}

// ------------------------------------------------------------------ the keyboard
const KEY_BINDS = { up: '上へ', left: '左へ', down: '下へ', right: '右へ', sprint: '走る', sneak: '忍び足', interact: '調べる', reload: 'リロード', weapon1: 'メイン武器', weapon2: 'サブ武器', swap: '武器の持ち替え', heal: '回復', eat: '食べる・飲む',
  throw: '投げる', throwNext: '次の投げ物', inventory: '所持品', body: '体の状態', map: '地図', guide: '脱出地点の案内', call: '合図' };
const keybindHTML = () => '<details class="st-bind st-keys"><summary>キーの<wbr>割り当て' + svg('chevron') + '</summary><div class="st-binds">' + Object.keys(KEY_MAP).map((a) =>
  '<div class="st-row"><span class="st-lab" id="st-k-' + a + '">' + ph(KEY_BINDS[a]) + '</span><button class="btn small" type="button" data-st="keybind" data-k="' + a + '" aria-labelledby="st-k-' + a + '">' + sign('key:do:' + a) + '</button></div>').join('') +
  '</div><button class="btn small st-unbind" type="button" data-st="keyunbind">標準に戻す</button></details>';
/** Ask for the key that is to do `action`: the next one pressed; Esc calls it off. What did it before gets the one that is free now. */
function keybind(btn, action) {
  App.sfx('ui_click');
  btn.classList.add('wait'); btn.textContent = 'キーを押す';
  PadNav.capture((code) => {
    btn.classList.remove('wait');
    const m = code && Keys.assign(action, code);
    if (m) { App.sfx('ui.equip'); setSetting('keyMap', m); } else if (code) { App.sfx('ui_error'); App.toast(/^Shift/.test(code) ? 'Shiftは「走る」だけに使える' : 'そのキーは割り当てられない', 'warn'); }
    btn.innerHTML = sign('key:do:' + action);
  }, { el: btn, keys: true, line: '割り当てるキーを押す。Escで取り消し' });
}
on('pad', () => {
  if (typeof document === 'undefined') return;
  for (const el of document.querySelectorAll('[data-padtext]')) el.innerHTML = ph(padText());
  for (const el of document.querySelectorAll('[data-fullnote]')) el.innerHTML = signed(fullNote(), ph);
});

const CLOUD_TEXT = { off: 'この端末に保存（クラウド保存は使えない）', connecting: 'クラウドに接続中…', ok: 'クラウドに同期済み', error: 'クラウド同期に失敗。この端末には保存済み', none: 'このブラウザには保存できない。ページを閉じると進行は消える',
  brief: 'この端末に一時保存。ブラウザを終了すると進行が消える。下の引き継ぎコードで残せる' };
const cloudText = (st) => (st !== 'off' || !plainWeb() ? CLOUD_TEXT[st] || '' : fades() ? 'この端末に保存。このブラウザでは、7日間開かないと進行が消える。下の引き継ぎコードで残せる' : 'この端末に保存');      // a plain web site has no cloud: nobody there has heard of one

/** 仲間と遊ぶ stands at the top: whoever wants to share the game looks for that one row and nothing else. Without a line to others, and nothing to invite with, it is not there. */
function matesHTML() {
  const line = lineThere() || G.dev ? '<div class="st-row"><span class="st-lab">' + ph('回線を|確かめる') + '<span class="st-note">' + ph('もう1台の端末や|仲間の端末との、|遅れと途切れを測る') +
    '</span></span><button class="btn small" type="button" data-st="line">試す</button></div>' : '';
  return '<section class="st-sec"' + (line || invitable() ? '' : ' hidden') + '><h3 class="st-h">仲間と遊ぶ</h3>' + inviteHTML() + line + '</section>';
}

/** Settings form markup. opts.inRaid hides save management. */
export function settingsHTML(opts = {}) {
  let h = '<div class="st">' + (opts.inRaid ? '' : matesHTML());
  let open = false;
  for (const d of settingDefs(opts)) {
    if (d.sec) { if (open) h += '</section>'; if (d.sec === '画面') h += howHTML(); h += '<section class="st-sec"><h3 class="st-h">' + esc(d.sec) + '</h3>'; open = true; continue; }
    h += rowHTML(d);
  }
  if (open) h += '</section>';
  if (!opts.inRaid) {
    const st = saveState();
    h += '<section class="st-sec"><h3 class="st-h">セーブデータ</h3><div class="st-row"><span class="st-lab">保存先<span class="st-note ph" data-cloudtext>' + esc(cloudText(st)) + '</span></span></div>' + copyRows() +
      '<div class="st-row"><span class="st-lab">' + ph('最初から|やり直す') + '<span class="st-note">' + ph('所持品・クレジット・進行状況が|すべて消える') + '</span></span>' +
      '<button class="btn danger small" type="button" data-st="reset">セーブデータを初期化</button></div></section>';
  }
  if (!opts.inRaid) h += '<section class="st-sec"><h3 class="st-h">このゲーム</h3><div class="st-row"><span class="st-lab">' + ph('製品版 ' + NEWS.id + ' で|変わったこと') + '</span><button class="btn small" type="button" data-st="news">見る</button></div>' +
    '<div class="st-row"><span class="st-lab" id="st-open">' + ph('オープニングを|もう一度見る') + '</span><button class="btn small" type="button" data-st="opening" aria-describedby="st-open">見る</button></div>' +
    (storyDone(G.profile) ? '<div class="st-row"><span class="st-lab" id="st-end">' + ph('結末を|もう一度見る') + '</span><button class="btn small" type="button" data-st="ending" aria-describedby="st-end">見る</button></div>' : '') + '</section>';
  h += '<p class="st-credit">' + tx('FOGLINE　' + versionLine() + '　「十三番船の灯」はブラウザで合成。「岬の灯」は録音。効果音は CC0 の録音から制作。「引き潮」と結果画面の曲、アプリのアイコンは Gemini、無線機の絵は OpenAI、タイトルと映像の絵、商人6人の肖像、港の背景は Canva で制作。') + '</p>';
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

/** The page is laid out anew in another size: keep the slider that did it in sight, so that sizes can be compared. */
function stay(root, k) {
  const back = () => { const el = root.querySelector('input[type="range"][data-k="' + k + '"]'), row = el && (el.closest('.st-row') || el); if (row) row.scrollIntoView({ block: 'center' }); };
  let n = 5;                                                                       // the new size is seen after a frame, and room.js may build the whole form anew one or two later
  const again = () => { back(); if (--n) requestAnimationFrame(again); };
  requestAnimationFrame(again);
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
    if (d && d.late) return;                           // the slider itself would move away under the finger: it counts when he lets go
    if (now - lastApply > 90) { lastApply = now; setSetting(t.dataset.k, v); }
  });
  root.addEventListener('change', (e) => {
    const t = e.target;
    if (!t || t.type !== 'range' || !t.dataset.k) return;
    const k = t.dataset.k, late = (settingDefs({}).find((x) => x.k === k) || {}).late;
    setSetting(k, Math.round(Number(t.value) * 100) / 100);
    if (late) stay(root, k);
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
    } else if (b.dataset.st === 'full') { App.sfx('ui_click'); fill(); }
    else if (b.dataset.st === 'bind') bind(b, k);
    else if (b.dataset.st === 'keybind') keybind(b, k);
    else if (b.dataset.st === 'unbind' || b.dataset.st === 'keyunbind') {
      setSetting(b.dataset.st === 'unbind' ? 'padMap' : 'keyMap', null);
      App.sfx('ui_click'); App.toast('標準の割り当てに戻した', 'info');
    } else if (b.dataset.st === 'news') {
      App.sfx('ui_click');
      showNews(G.profile).then(() => { App.save(); if (b.isConnected) b.focus({ preventScroll: true }); });
    } else if (b.dataset.st === 'opening') {
      App.sfx('ui_click');
      playOpening(() => { if (b.isConnected) b.focus({ preventScroll: true }); });
    } else if (b.dataset.st === 'ending') {
      App.sfx('ui_click');
      showEnding(G.profile, () => { endTune(G.profile); if (b.isConnected) b.focus({ preventScroll: true }); });
    } else if (b.dataset.st === 'invite') pressInvite();                          // at once: only then it is the person's own click
    else if (b.dataset.st === 'line') {
      App.sfx('ui_click');
      showLine().then(() => { if (b.isConnected) b.focus({ preventScroll: true }); });
    } else if (b.dataset.st === 'copy' || b.dataset.st === 'paste') {
      App.sfx('ui_click');
      flushSettingsSave();
      (b.dataset.st === 'copy' ? showCopy : showPaste)();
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
  if (el) el.textContent = cloudText(status);
}

/** A wide pane: the sections in two columns of about the same height, in their order (first the left one, down, then the right). */
function twoColumns(st) {
  const secs = [...st.querySelectorAll(':scope > .st-sec')], high = secs.map((x) => x.offsetHeight), all = high.reduce((a, b) => a + b, 0);
  const box = document.createElement('div'), cols = [0, 1].map(() => { const c = document.createElement('div'); c.className = 'st-col'; box.append(c); return c; });
  box.className = 'st-two';
  let y = 0;
  secs.forEach((x, i) => { cols[y + high[i] / 2 < all / 2 ? 0 : 1].append(x); y += high[i]; });
  st.prepend(box);
}

export const Settings = {
  render(el) {
    setHTML(el, '<div class="st-wrap">' + settingsHTML({}) + '</div>');
    if (el.closest('.rm-lg')) twoColumns(el.querySelector('.st'));
    bindSettings(el);
  },
};
