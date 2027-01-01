// FOGLINE — boot, main loop, screen switching, raid lifecycle and pause menu (core).
import { G } from './core/state.js';
import { App } from './core/app.js';
import { on, emit } from './core/events.js';
import { Hot } from './core/platform.js';
import { applyScale, watchScale } from './core/scale.js';
import { loadLocal, save, keepHere, flush, initCloud, resetLocal, attach, resolvePending, hasPending, pendingState, keepLocal, isCloudReady, isParted, goOnFrom, leftOpen, standing, storedRaid, takeLocal } from './core/save.js';
import { holdRaid, freeRaid, raidRuns, takeTurn, hasTurn } from './core/oneraid.js';
import { newProfile, migrate, recoverInterruptedRaid, joinOuts, applyRaidResult, deployWarning, giveItems, refreshTasks, hasProgress, saveLine } from './game/profile.js';
import { ATOLL, passHint, passage } from './game/atoll.js';
import { depart, nextRaid, spendPass } from './game/intel.js';
import { SKILLS } from './game/skills.js';
import { autoPlace } from './game/inventory.js';
import { newItem, def } from './game/itemutil.js';
import { rollLoadout } from './data/loot.js';
import { Raid } from './raid/raid.js';
import { worldHash } from './raid/party.js';
import { CoRaid, canBegin, partyRaid } from './net/coraid.js';
import { Input } from './core/input.js';
import { Pad } from './core/pad.js';
import { Keys } from './core/keys.js';
import { stayAwake, awakeTouch, awakeWaits } from './core/awake.js';
import { Audio } from './core/audio.js';
import { FX } from './render/fx.js';
import { Render } from './render/render.js';
import { HUD } from './ui/hud.js';
import { InvUI, Bags } from './ui/invui.js';
import { Screens } from './ui/screens.js';
import { initDialogs, toast, clearToasts, confirmDialog, modal, modalOpen, ph, tx } from './ui/dialog.js';
import { initPresent, present, presentBegin } from './raid/present.js';
import { Coach } from './ui/coach.js';
import { PadNav } from './ui/padnav.js';
import { addPlaces } from './ui/padplaces.js';
import { clamp, esc, fmtTime, makeRng } from './core/util.js';
import { inRoom } from './ui/coopui.js';
import { VERSION } from './config.js';

const SCREENS = ['title', 'hub', 'raid', 'result'];
const $ = (id) => document.getElementById(id);

let last = 0;
let paused = false;        // pause menu open during a raid
let hudHidden = false;
let hidden = false;        // page hidden (tab switch, phone locked)
let inputOn = false;       // last value passed to Input.enable
let audioUnlocked = false;
let ending = false;        // raid_end received, waiting to show the result screen
let errCount = 0;
let syncCheck = 0;         // last time a waiting cloud copy was re-checked (outside raids)
const fps = { el: null, acc: 0, n: 0, t: 0 };

/** Run fn, report (not rethrow) errors so one broken module cannot stop the game loop. */
function safe(fn, label) {
  try { return fn(); } catch (e) { reportError(e, label); return undefined; }
}

function reportError(e, label) {
  console.error(label || 'error', e);
  errCount++;
  if (errCount > 6) return; // do not spam the banner
  const el = $('err');
  if (!el) return;
  const msg = (label ? label + ': ' : '') + String((e && (e.message || e.reason)) || e);
  el.querySelector('.err-msg').textContent = msg.slice(0, 240);
  el.hidden = false;
}

function parseParams() {
  const params = {};
  try { for (const [k, v] of new URLSearchParams(location.search)) params[k] = v; } catch (e) { /* sandboxed */ }
  G.params = params;
  G.dev = 'dev' in params;
}

// ------------------------------------------------------------------ screens
const TAP_GUARD = 500;   // ms in which a menu that has just come up takes no taps: the button of the last one lay in the same place
let guardT = 0, guardN = 0;

function guardTaps() {
  document.body.classList.add('scr-fresh');
  const from = (ms) => { clearTimeout(guardT); guardT = setTimeout(() => document.body.classList.remove('scr-fresh'), ms); };
  from(TAP_GUARD * 3);
  // the time counts from when it can be seen: a slow device takes a while to draw it the first time
  const shown = ++guardN;
  requestAnimationFrame(() => requestAnimationFrame(() => { if (shown === guardN) from(TAP_GUARD); }));
}

function show(name, arg) {
  if (!SCREENS.includes(name)) return;
  if (name !== G.screen && name !== 'raid') guardTaps();
  if (party) party.back = !!(arg && arg.room);      // 「部屋へ戻る」 (js/ui/resultui.js)
  G.screen = name;
  for (const s of SCREENS) { const el = $('scr-' + s); if (el) el.classList.toggle('on', s === name); }
  document.body.dataset.screen = name;
  if (name !== 'raid') { safe(() => HUD.show(false), 'hud.show'); setInput(false); }
  if (name === 'title' || name === 'hub') {
    safe(() => Audio.startAmbient('hub'), 'audio.ambient');
    safe(() => Audio.startMusic('hub'), 'audio.music');
  } else if (name === 'raid') {
    safe(() => { Audio.stopMusic(); Audio.prepareMusic(); }, 'audio.music');
  } else if (name === 'result') {
    safe(() => Audio.startMusic('result'), 'audio.music');
  }
  safe(() => Screens.show(name, arg), 'screens.show');
  if (name === 'raid') {
    const unread = clearToasts();   // e.g. that another save was loaded while the raid waited for the cloud
    safe(() => Render.resize(), 'render.resize');
    safe(() => HUD.show(true), 'hud.show');
    for (const [text, kind] of unread) safe(() => HUD.toast(text, kind), 'hud.toast');
  }
}

function setInput(want) {
  if (want === inputOn) return;
  inputOn = want;
  safe(() => Input.enable(want), 'input.enable');
}

// ------------------------------------------------------------------ settings
function applySettings() {
  const s = (G.profile && G.profile.settings) || {};
  safe(() => applyScale(), 'scale');
  safe(() => Audio.setVolumes({ master: s.vol ?? 0.8, sfx: s.sfx ?? 1, amb: s.amb ?? 0.7, music: s.music ?? 0.6 }), 'audio.volumes');
  safe(() => Audio.setTune(s.tune), 'audio.tune');
  safe(() => Input.setLayout({ leftHanded: !!s.leftHanded, haptics: s.haptics !== false, scale: s.controlScale || 1, opacity: s.controlOpacity || 1 }), 'input.layout');
  safe(() => Pad.setOptions({ dead: s.padDead ?? 0.15, swap: !!s.padSwap, swapSticks: !!s.padSticks, rumble: s.padRumble !== false, signs: s.padSigns || 'auto', map: s.padMap }), 'pad.options');
  safe(() => Keys.setOptions({ map: s.keyMap }), 'keys.options');
  document.body.classList.toggle('keysoff', s.keySigns === false);
  awakeOn = s.padAwake !== false;
  safe(() => Render.setQuality(s.quality || 'med'), 'render.quality');
  // FX follows the renderer's effective level (it may have stepped down by itself on a slow phone)
  safe(() => { const rq = Render.quality ? Render.quality() : (s.quality || 'med'); FX.setQuality(rq === 'min' ? 'low' : rq); }, 'fx.quality');
  FX.shakeScale = s.shake === false ? 0 : 1;
  if (fps.el) fps.el.hidden = !s.showFps && !G.dev;
  try { if (navigator.audioSession) navigator.audioSession.type = s.silentAudio ? 'playback' : 'auto'; } catch (e) { /* unsupported */ }
}

// ------------------------------------------------------------------ audio unlock (needs a user gesture)
function unlockAudio() {
  if (audioUnlocked) return;
  try {
    const r = Audio.unlock();
    audioUnlocked = r !== false;
  } catch (e) { /* retry on the next gesture */ }
}

/** Try fullscreen + landscape lock on Android-like touch devices (no-op where unsupported, e.g. iOS). */
function tryFullscreen() {
  try {
    const coarse = matchMedia('(pointer:coarse)').matches;
    const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (!coarse || ios || document.fullscreenElement || !document.documentElement.requestFullscreen) return;
    if (G.profile && G.profile.settings && G.profile.settings.fullscreen === false) return;
    document.documentElement.requestFullscreen({ navigationUI: 'hide' })
      .then(() => { try { return screen.orientation && screen.orientation.lock ? screen.orientation.lock('landscape') : null; } catch (e) { return null; } })
      .catch(() => {});
  } catch (e) { /* ignore */ }
}

// ------------------------------------------------------------------ raid lifecycle
async function waitCloudSettled(ms) {
  const t0 = performance.now();
  while (G.cloud.status === 'connecting' && performance.now() - t0 < ms) await new Promise((r) => setTimeout(r, 100));
}

// s of peace at the start of a raid, as long as the HUD explains things: the intro card (hud.js INTRO_TIME), in the first raid the four tips too
const QUIET = 5, FIRST_QUIET = 35;

/** What the deploy screen has told the player about the raid he starts: where it goes and the forecast of it, and his gear. */
const plan = (p, map) => [nextRaid(p, map), p.loadout].map((x) => JSON.stringify(x));
/** Does the save stand in the way of a raid? There is none, it is in one already, here or in another tab, or there are two copies and he has to choose. */
const barred = () => !G.profile || !!G.raid || ending || !!away || hasPending() || isParted();

/**
 * All that is settled and asked before a raid, alone or with others: on `map`, else where the deploy screen goes. Then `go`, in the same moment as the last look
 * at the save. → what that says; false: something is in the way, or he does not want to. lead: others come along, and it is he who leads them out (true) or not (false)
 */
async function mayGo(go, map, lead) {
  const p = G.profile, [raid0, gear0] = plan(p, map);
  // settle the cloud save first: a newer copy from another device must not be overwritten by this raid
  if (G.cloud.status === 'connecting') { toast('クラウドと同期中…', 'info', 2000); await waitCloudSettled(10000); }
  if (hasPending() && modalOpen()) makeWay();             // the sheet of the room (coopui.js): nothing is taken over as long as it is open
  safe(() => resolvePending(), 'sync');                   // swaps in a newer copy, or asks when both changed
  if (pendingState() === 'raid') {
    if (!(await confirmDialog('別の端末でレイドが進行中です。\nこの端末で出撃すると、あちらのレイド結果とは別の進行になります（あとでどちらかを選びます）。', '出撃する', 'やめる'))) return false;
    keepLocal();
  }
  if (hasPending() || isParted() || away) return false;
  // that copy may go somewhere else or wear other gear than the screen said when he pressed the button, or the raid that was forecast is used up
  const [raid1, gear1] = plan(G.profile, map);
  if ((raid1 !== raid0 || (G.profile !== p && gear1 !== gear0)) &&
    !(await confirmDialog('別の端末で進めたデータを確認しました。\n出撃先・予報・装備のどれかが、先ほどの画面とは違います。このまま出撃しますか？', '出撃する', '確かめる'))) return false;
  if (G.cloud.status !== 'off' && !isCloudReady() &&
    !(await confirmDialog('クラウドに接続できません。\nこのまま出撃すると進行はこの端末に保存され、つながったときに同期します。', 'このまま出撃', 'やめる'))) return false;
  if (G.raid || ending) return false;
  const warn = safe(() => deployWarning(G.profile), 'deployWarning');
  if (warn && !(await confirmDialog(warn.replace(/いない$/, 'いません') + '。\nこのまま出撃しますか？', '出撃する', 'やめる'))) return false;
  const seen = G.profile;
  if (nextRaid(seen, map).mapDef === ATOLL && !(await mayCross(seen, lead))) return false;
  safe(() => resolvePending(), 'sync');                   // another tab may have gone on in this very moment: no question comes up over the raid
  if (!barred() && G.profile === seen) return go();
  if (G.profile !== seen && !barred() && !modalOpen()) toast('データが替わった。もう一度出撃する', 'warn', 5000);      // he has said yes, and nothing would happen
  return false;
}
/** The crossing takes a card, his own or that of the one who leads him out, and nobody leaves the atoll before its four chiefs are dead: he has to say that he wants that. */
function mayCross(p, lead) {
  if (lead !== false && !passage(p)) { toast(passHint(p), 'warn', 5600); return false; }
  const card = lead === false ? 'まとめ役がカードキーを1枚使います。自分のカードキーは使いません。' : 'カードキーを1枚使います。' + (lead ? '仲間の分もこれで足ります。' : '') + '\n渡ったあとに中断しても戻りません。';
  return confirmDialog('遠凪環礁へ渡りますか？\n' + card + '\n4人の頭目を倒すまで脱出できません。', lead === false ? '準備よし' : '1枚使って出撃', 'やめる', true);
}

async function startRaid(opts = {}) {
  if (!G.profile || G.raid || ending || away) return false;
  if (party) { await party.done; if (G.raid || ending || away) return false; }      // the last words of the raid before, with others
  return opts.skipChecks ? setOff() : mayGo(setOff);
}

/** Alone, and at once. */
function setOff() {
  unlockAudio();
  const prof = G.profile; // may have been replaced by a cloud copy while waiting
  const next = depart(prof);   // as forecast (intel.js)
  if (!next) return false;
  const real = next.mapDef === ATOLL && !G.dev;    // there a chosen seed must not hand out cards or treasure
  holdRaid(prof.inRaid.at);    // before other tabs hear of it
  save(prof);
  let raid;
  try {
    raid = new Raid({
      ...next, inv: prof.loadout, profile: prof,
      ...(!real && G.params.seed && { seed: Number(G.params.seed), cardSeed: G.dev ? Number(G.params.seed) : next.seed }),
      ...(!real && ['light', 'heavy', 'rain', 'night'].includes(G.params.fog) && { fog: G.params.fog }),
      timeLimit: !real && G.params.time ? Number(G.params.time) : undefined,
      dev: G.dev ? { god: 'god' in G.params } : null,
      quiet: prof.flags?.tutorial ? FIRST_QUIET : QUIET,
      party: G.dev ? clamp(G.params.party | 0, 1, 4) : 1, seat: G.dev ? clamp(G.params.seat | 0, 0, clamp(G.params.party | 0, 1, 4) - 1) : 0,
    });
    // ?dev=1&party=2 (to 4): the others stand beside me in the gear of a rival, so that the picture can be looked at; &seat=1 (to 3): as somebody else than the first sees it
    for (const a of raid.party) if (a.remote) { Object.assign(a.inv, rollLoadout('rival', makeRng(raid.seed + a.seat))); a.syncFromInv(); }
  } catch (e) { return calledOff(prof, e); }
  raid.aiSkill = gentle(prof, next.mapDef);
  return enterRaid(raid);
}
/** He has set out, and the raid could not be built: it has cost nothing. */
function calledOff(p, e) {
  reportError(e, 'raid');
  recoverInterruptedRaid(p);
  save(p);
  freeRaid();
  safe(() => Screens.refresh(), 'screens.refresh');   // the next try is another raid, with another forecast
  toast('レイドの準備に失敗した', 'bad', 5000);
  return false;
}
/** A player's first raids meet slower, less accurate enemies (ai.js reads raid.aiSkill; the boss ignores it) and may begin beside an exit. Not on the atoll. */
const gentle = (p, map) => { const nth = (p.stats && p.stats.raids) | 0; return map === ATOLL ? 1 : nth <= 2 ? 0.8 : nth <= 5 ? 0.95 : 1; };

/** The raid is built: its picture, its sound and its controls begin. */
function enterRaid(raid) {
  G.raid = raid;
  paused = false;
  ending = false;
  landing = raid.landing = !!raid.stations && !raid.trial;
  pictures = 0; patience = performance.now() + 3000;
  markT = 0; markPouch = null;
  writeMark(raid, true);
  safe(() => FX.reset(), 'fx.reset');
  safe(() => presentBegin(raid), 'present.begin');
  safe(() => Render.begin(raid), 'render.begin');
  safe(() => HUD.begin(raid), 'hud.begin');
  if (!raid.trial) safe(() => Coach.begin(raid), 'coach.begin');
  safe(() => Input.fresh(), 'input.fresh');
  unsaid = null;
  show('raid');
  safe(() => { Audio.setIndoor(false); Audio.setTide(0); Audio.startAmbient(raid.map.id); }, 'audio.ambient');
  last = performance.now();
  return true;
}

let landing = false;       // he crosses to the atoll, and it is not certain yet that he gets there: whatever ends his raid now costs him nothing (onRaidEnd, writeMark)
let pictures = 0, patience = 0;      // since he who pays for a party could do so, and when somebody who has to wait is told what for
/**
 * Asked in every frame as long as that is open. As soon as the crossing stands its card is used up. Alone it does after three seconds: a phone that gives up over the first picture of the largest
 * map has not been there. With others it stands when they have heard of one another (CoRaid.crossing) and he who pays has seen some pictures of it, or never does. false: he is back in the hub,
 * and it has cost nothing.
 */
function crossed(raid) {
  const pays = !!party && party.co.payer === party.co.me, stands = party ? party.co.crossing() : raid.t > 3 || null;
  if (stands === null || (stands && pays && ++pictures < 20)) {
    if (party && patience && performance.now() > patience && !safe(() => HUD.introOpen())) { patience = 0; safe(() => HUD.toast((pays ? '仲間' : 'まとめ役') + 'を待っている。来なければ、装備もカードキーも元のまま戻る', 'info'), 'hud.toast'); }
    return true;
  }
  landing = raid.landing = false;
  if (!stands) { turnBack(raid); return false; }
  if (spendPass(G.profile)) { save(); flush(); }
  if (party && !patience) safe(() => HUD.toast('渡りきった。ここからは、倒れると装備を失う', 'info'), 'hud.toast');      // he had been told that nothing is at stake
  if (party) party.co.paid = true;
  return true;
}
/** The crossing has not come to stand: he is in the hub again as he was, and nothing is booked. own: he has turned back himself. */
function turnBack(raid, own = false) {
  const back = party ? { room: true } : 'deploy';
  ending = true;             // (onRaidEnd)
  raid.end('mia');
  if (party) { party.ashore = own ? '' : 'shore'; seeThemHome(raid); }         // the others hear that he is not coming; his room says why he is back, where it covers the line below
  hushRaid();
  clearRaid();
  recoverInterruptedRaid(G.profile, { again: true });
  clearMark();
  save();
  freeRaid();
  show('hub', back);
  clearToasts();
  toast((own ? '引き返した' : '渡れなかった') + '。装備もカードキーも元のまま', 'warn', 6000);
}

// A raid with others in it. js/net/coraid.js plays it; here is how it begins and ends. For real (本番) the save goes the way that it goes alone: what
// startRaid() asks has been asked before (readyForRaid), and from depart() to bringHome() it is the same, whatever the others or the line do. A trial (試し歩き)
// costs nothing and brings nothing: it works on a copy of the save, and nothing of all that happens. No lock either: two tabs of one browser can walk together.
let party = null;          // { co: null as soon as the line is not needed any more, over (App.startParty), trial, done: kept when over is about to be said, free,
                           //   quit: he has left through the menu, shut: when the page has said that it is being closed, was: his settings at the beginning, back: he wants to go back to the room }

/** What he has set during a walk is saved when he is back, in whatever copy of the save counts then: saved at once it would be a second copy to choose from as soon as another device has gone on. */
let setOut = null;         // { was, now }: the settings when the walk began, and as he has them
function keepSettings() {
  if (!setOut || party || G.raid || ending || away || !G.profile || hasPending() || isParted()) return;
  const { was, now } = setOut, { settings } = G.profile;
  setOut = null;
  if (settings !== now) { for (const k of Object.keys(now)) if (JSON.stringify(now[k]) !== JSON.stringify(was[k])) settings[k] = now[k]; applySettings(); }
  App.save();
}

/** The raid that he would have next there, for everybody in the room that he has made: it is the one his forecast speaks of. */
function partySeed(map) {
  const { mapDef, seed, near, fog } = nextRaid(G.profile, map);
  if (mapDef !== map || fog) throw new Error('not open to him: ' + map);      // (fog: his first raid, which he plays alone)
  return { seed, near };
}

/** May he set out for real, and does he want to? lead: he gives the signal, so a crossing takes his card. Begins nothing. Whoever is on his first raid does that alone. */
async function readyForRaid(map, lead) {
  if (party) await party.done;
  if (!G.profile || G.raid || ending || away || firstRaid() || !(await mayGo(() => true, map, !!lead))) return false;
  await takeTurn();                                         // of two tabs in one room only one can go (oneraid.js)
  return !barred();
}

/** Which world would that be? The same number on every page that builds the same one; 0: it cannot be built. null: nothing can begin here just now (startParty). */
function partyHash(g) {
  if (party || (g.trial === false ? barred() || !hasTurn() : !G.profile || G.raid || ending || away)) return null;
  if (g.pays && g.map === ATOLL && !passage(G.profile)) return null;                     // sold in the meantime, on his other device
  const raid = safe(() => partyRaid(G.profile, g), 'party.hash');
  return raid ? worldHash(raid) : 0;
}

/** The page goes to the background, or is back: the others are told, and the next one moves the enemies meanwhile. */
const partyAway = (gone) => { if (party && party.co) safe(() => party.co.hide(gone), 'party.hide'); };
/** It is being closed. (If it stays after all, partyFrame says so.) */
const lastWords = () => { if (party) { party.shut = performance.now(); partyAway(true); } };
/** The line, once a frame: before the raid goes on, and when mine is over as long as the others are of interest. */
function partyFrame(dt) {
  if (party.co.away && !hidden && performance.now() - party.shut > 2000) partyAway(false);      // the page has not been closed after all
  safe(() => party.co.frame(dt), 'party');
}
/** The line is not needed any more. */
function hangUp() {
  removeEventListener('beforeunload', lastWords);
  safe(() => party.co.stop(), 'party.stop');
  party.co = null;
}

/**
 * Begins at once, for the others do not wait. For real only what cannot be asked any more is looked at: that this save, and no other copy of it, is free to go. Then he
 * sets out as alone, and the raid is played on the save itself. If anything but `trial: false` stands in go, nothing is at stake.
 */
function startParty(go, over) {
  if (party || !canBegin(go) || !G.profile || G.raid || ending || away) return false;
  const trial = go.trial !== false, p = G.profile;
  let raid, co;
  if (!trial) {
    if (modalOpen()) makeWay();                             // a question of the hub: under it no other copy would be noticed
    safe(() => resolvePending(), 'sync');
    if (barred() || !hasTurn() || G.profile !== p) return false;
    if (!depart(p, { map: go.map, pays: go.payer === go.me, alone: false })) return false;
    holdRaid(p.inRaid.at);     // before other tabs hear of it
    save(p);
  }
  try {
    raid = partyRaid(p, { ...go, trial, party: go.seats.length, seat: go.me }, { quiet: QUIET }, !trial);
    raid.aiSkill = gentle(p, go.map);
    co = new CoRaid({ raid, go });
  } catch (e) { if (!trial) return calledOff(p, e); reportError(e, 'party'); return false; }
  party = { co, over, trial, quit: false, shut: -1e9, was: structuredClone(p.settings), back: false };
  party.done = new Promise((r) => { party.free = r; });
  if (hidden) partyAway(true);
  addEventListener('beforeunload', lastWords);
  unlockAudio();
  if (modalOpen()) closeModal();   // a question of the hub
  return enterRaid(raid);
}

/** ms after my own end: the line stays for a moment, for everybody has to hear that I am out, and from a host who comes after him. */
const lingers = (ms, co) => ms < 1200 || (ms < 3000 && !co.settled);
/** The room is free again, and with it this page for the next raid. */
function partyOver(end) {
  const { over, free } = party;
  party = null;
  safe(() => { resolvePending(); keepSettings(); }, 'sync');         // what has happened to the save meanwhile comes first
  free();
  if (over) safe(() => over(end), 'party.over');
}

/** The end of a trial: there is no result. */
function endParty(state, { exName, time }) {
  const { co, quit } = party, t0 = performance.now(), how = quit ? 'quit' : { extracted: 'out', dead: 'dead' }[state] || 'time';
  const iv = setInterval(() => {
    if (lingers(performance.now() - t0, co)) return;
    clearInterval(iv);
    hangUp();
    clearRaid();
    show('hub', 'deploy');
    partyOver({ how, exit: exName || '', t: time, alone: co.alone, line: co.report() });
  }, 100);
}

/**
 * The end of a real raid with others: what came of it is in the save (bringHome), and nothing changes that any more. But 「仲間の結果」 on the page of the result goes on: so
 * does the line, as long as he looks at it and one of them is still out there, at most until the white tide has taken the last of them. When he has left that page the room is free.
 * last: what that page shows (G.lastResult); none, if his raid was cut off
 */
function seeThemHome({ timeLeft }, last) {
  const { co } = party, t0 = performance.now(), most = (timeLeft + 60) * 1000;
  const step = () => {
    const t = performance.now() - t0, gone = !G.raid && G.screen !== 'result';
    if (party.co) {
      if (!G.raid) partyFrame(0.1);                                  // (raidFrame does it as long as there is a picture)
      const mates = safe(() => co.fates(), 'party.fates') || [];
      if (last && JSON.stringify(mates) !== JSON.stringify(last.mates)) last.mates = mates;
      if (!lingers(t, co) && (gone || t > most || !mates.some((m) => m.how === 'in' || m.how === 'down'))) hangUp();
    }
    if (party.co || !gone) return;
    clearInterval(iv);
    partyOver({ how: 'raid', back: party.back, note: party.ashore });
  }, iv = setInterval(step, 100);
  step();
}

/** The first raid is protected: whatever happens, the kit comes back (applyRaidResult). */
const firstRaid = () => !!G.profile?.flags?.tutorial;

async function abandonRaid() {
  const raid = G.raid;
  if (!raid || raid.state !== 'play') { if (paused) closePause(); return; }
  const own = raid.trial ? '試し歩きをやめて、部屋に戻りますか？\n装備は減りません。' : '', early = landing;
  const lost = firstRaid() ? '拾った物は失われます（セーフポーチの中身を除く）。初回の保護で、持ち込んだ装備は戻ります。'
    : '持ち込んだ装備と拾った物はすべて失われます（セーフポーチの中身を除く）。' + (G.profile?.inRaid?.ins?.length ? '保険をかけた装備は、戻ることがあります。' : '');
  const ask = early ? '引き返しますか？\nまだ渡りきっていません。装備もカードキーも元のまま戻ります。'
    : (party ? 'レイドを抜けますか？\n' : 'レイドを放棄しますか？\n') + lost + '腕前も伸びません。' + (party && !party.co.solitary ? '\n仲間のレイドは続きます。' : '');
  const ok = await confirmDialog(own || ask, early ? '引き返す' : party ? '抜ける' : '放棄する', '続ける', !own && !early);
  if (G.raid !== raid || raid.state !== 'play') { if (paused) closePause(); return; }
  if (!ok) { if (paused) openPause(); return; }
  if (early && !landing) return abandonRaid();        // the crossing has come to stand while he was reading: now it would cost him his kit
  closePause(true);
  if (party) party.quit = true;
  raid.end('mia');
}

function onRaidEnd({ state, result }) {
  if (ending) return;
  ending = true;
  const { raid } = G;
  if (landing) { landing = false; setTimeout(() => turnBack(raid, state === 'mia'), 0); return; }      // he has never got there, however it has ended
  if (!raid.trial) bringHome(result);
  safe(() => {
    if (state === 'extracted') { Audio.play('extract_done'); Audio.play('survive', { delay: 1.1 }); } else if (state === 'dead') Audio.play('kia');
    else if (!raid.trial) Audio.play('mia');               // after a trial nobody is missing
  }, 'audio');
  hushRaid();
  if (raid.trial) { endParty(state, result); return; }
  if (party) seeThemHome(raid, G.lastResult);
  setTimeout(() => { clearRaid(); show('result', G.lastResult); }, state === 'extracted' ? 1100 : 400);
}
/** What the raid has brought and what it has cost goes into the save. */
function bringHome(result) {
  const p = G.profile;
  let applied = { levelUps: 0, tasksDone: [], xp: result.xp || 0 };
  try { applied = applyRaidResult(p, result) || applied; } catch (e) { reportError(e, 'applyRaidResult'); p.inRaid = null; }
  clearMark();
  p.fresh = false;
  if (p.flags) p.flags.tutorial = false;
  save(p);
  freeRaid();
  G.lastResult = { result, applied };
}

/** The raid is over: nothing of it is heard, open or to be steered any more. */
function hushRaid() {
  safe(() => Coach.end(), 'coach.end');
  safe(() => Audio.stopAmbient(), 'audio');
  safe(() => Audio.setHeartbeat(0), 'audio');
  safe(() => Audio.setMuffle(0), 'audio');
  safe(() => FX.setCollider(null), 'fx');
  safe(() => InvUI.close(), 'invui.close');
  if (HUD.mapOpen && safe(() => HUD.mapOpen())) safe(() => HUD.toggleMap(G.raid), 'hud.map');
  if (paused || modalOpen()) closePause(); // a pause menu must not survive into the result screen or the next raid
  setInput(false);
}
/** ... and nothing of it is seen. */
function clearRaid() {
  safe(() => HUD.end(), 'hud.end');
  safe(() => Render.end(), 'render.end');
  if (InvUI.end) safe(() => InvUI.end(), 'invui.end');
  if (hudHidden) { hudHidden = false; const h = document.getElementById('hud'); if (h) h.style.visibility = ''; }
  G.raid = null;
  ending = false;
  paused = false;
}

// ------------------------------------------------------------------ pause
/** Does the raid stand still? Alone the menu, any question and a hidden page stop it (a lost controller opens the menu); with others in it nothing does. */
const raidStops = () => !(G.raid && G.raid.party.length > 1) && (paused || hidden || modalOpen());

function openPause(why = '') {
  const raid = G.raid;
  if (!raid || raid.state !== 'play') return;
  paused = true;
  const stops = raid.paused = raidStops();
  setInput(false);
  if (stops) safe(() => Audio.setMuffle(0.85), 'audio');      // else he has to hear what goes on around him
  const ex = raid.extractInfo ? safe(() => raid.extractInfo()) || [] : [];
  const open = ex.filter((e) => e.status === 'open').length;
  const html = '<h2 class="dlg-title">' + (stops ? '一時停止' : 'メニュー') + '</h2>' +
    '<p class="dlg-sub">' + esc(raid.map.name || '') + (stops ? '　残り ' + esc(fmtTime(raid.timeLeft)) : '') + '　' + esc(raid.cond.label) + '</p>' +
    (why ? '<p class="dlg-note dlg-why" data-pausewhy>' + esc(why) + '</p>' : '') +
    '<p class="dlg-note">使える脱出地点：' + open + ' か所。' + (stops ? '止まっている間は時間も敵も止まります。' : '') + '</p>' +
    (stops ? '' : '<p class="dlg-note">' + tx(party && party.co.solitary ? '仲間と始めたレイドは、一人になっても止まりません。' : '仲間と出撃中は止まりません。') + '<br>' + tx('開いている間も時間と敵は動きます。') + '</p>') +
    (!raid.trial && !landing && safe(() => raid.inDanger(), 'raid.danger') ? '<p class="dlg-note dlg-danger">戦闘中です。いまアプリを閉じたり再読み込みしたりすると MIA（' + (firstRaid() ? '拾った物' : '装備') + 'を失う）になります。</p>' : '') +
    (stops ? '' : '<div data-mates></div>');                  // (what can be set for each of the others: js/ui/callui.js)
  modal(html, [
    { label: '設定', value: 'settings' },
    { label: stops ? 'レイドを放棄' : 'レイドを抜ける', value: 'abandon' },
    { label: stops ? '再開' : '戻る', value: 'resume', primary: true },
  ], 'resume').then(async (v) => {
    if (!G.raid || G.raid !== raid) return;
    if (v === 'settings') { await Promise.resolve(safe(() => Screens.openSettings(), 'settings')); applySettings(); openPause(); return; }
    if (v === 'abandon') { abandonRaid(); return; }
    closePause();
  });
}

function closePause(keepModal) {
  const raid = G.raid;
  paused = false;
  if (raid) raid.paused = false;
  safe(() => Audio.setMuffle(0), 'audio');
  last = performance.now();
  if (!keepModal && modalOpen()) closeModal();
}
const closeModal = () => { const m = $('modal'); m.classList.remove('on'); m.innerHTML = ''; };

function toggleInventory(raid) {
  if (safe(() => InvUI.isOpen())) { safe(() => InvUI.close(), 'invui.close'); raid.closeLoot(); }
  else safe(() => InvUI.openRaid(raid), 'invui.open');
}

// ------------------------------------------------------------------ main loop
function frame(now) {
  requestAnimationFrame(frame);
  let dt = (now - last) / 1000;
  last = now;
  if (!(dt > 0)) dt = 0;
  if (dt > 0.1) dt = 0.1;
  safe(() => padFrame(now, dt), 'pad');
  try {
    const raid = G.raid;
    if (G.screen === 'raid' && raid) raidFrame(raid, dt);
    else {
      Screens.tick(dt);
      if ((G.screen !== 'result' || isParted()) && now - syncCheck > 2000) { syncCheck = now; resolvePending(); keepSettings(); }
    }
  } catch (e) { reportError(e, 'frame'); }
  if (fps.el && !fps.el.hidden) {
    fps.acc += dt; fps.n++;
    if (fps.acc >= 0.5) {
      const st = Render.stats || {};
      fps.el.textContent = Math.round(fps.n / fps.acc) + ' fps' + (st.ms != null ? ' · ' + st.ms.toFixed(1) + ' ms' : '') + (st.dpr ? ' · ' + +st.dpr.toFixed(2) + 'x' : '');
      fps.acc = 0; fps.n = 0;
    }
  }
}

// ------------------------------------------------------------------ controller
const AWAKE_MS = 180e3;   // so long after the last press the screen of the phone may go dark outside a raid
let padT = -1e9, padCheck = 0, padMute = 0, padDark = 0, awakeOn = true;
/** Poll the controller, let the menus have their presses; the raid gets what is left (Input.update). */
function padFrame(now, dt) {
  Pad.poll(now);
  if (Pad.state.used && (Pad.anyHit() || Pad.state.lm > 0.3)) {
    padT = now;
    if (padMute >= 0) {
      if (Audio.ready) padMute = -1;
      else {
        Audio.unlock();   // counts as a gesture in Chrome; where it does not, one touch is needed, and that has to be said
        if (!padMute) padMute = now; else if (now - padMute > 1500) { padMute = -1; App.toast('音を出すには、画面に一度触れる', 'info'); }
      }
    }
  }
  PadNav.update(dt, now);
  if (now - padCheck > 1000) {
    padCheck = now;
    const pad = Pad.state.used && (now - padT < AWAKE_MS || (!!G.raid && !(paused && raidStops())));
    stayAwake(!hidden && awakeOn && (pad || inRoom() || !!(party && party.co)), Audio.ctx, !pad);      // who waits for his friends, or has lain down among them, does not touch the phone either
    padDark = padDark < 0 || !awakeWaits() ? Math.min(padDark, 0) : padDark + 1;   // -1: said once
    if (padDark > 3) { padDark = -1; App.toast('画面が暗くならないよう、一度触れる', 'info'); }
  }
}

/** One step back in the raid: out of the pause menu, the map or the bags, else into the pause menu. */
function raidBack() {
  const raid = G.raid;
  if (paused) closePause(); else if (safe(() => HUD.mapOpen())) safe(() => HUD.toggleMap(raid)); else if (safe(() => InvUI.isOpen())) toggleInventory(raid); else openPause();
}

function raidFrame(raid, dt) {
  if (raid.player) Input.setFace(raid.player.face);
  safe(() => Input.update(dt), 'input.update');
  const playing = raid.state === 'play' && !ending;
  // global actions (keyboard works even while touch input is disabled)
  if (Input.pressed('pause')) raidBack();
  if (playing && !paused) {
    // inventory and full map never stack (the map would open invisibly under the inventory)
    if (Input.pressed('inventory')) { if (safe(() => HUD.mapOpen())) safe(() => HUD.toggleMap(raid), 'hud.map'); toggleInventory(raid); }
    if (Input.pressed('map')) { if (safe(() => InvUI.isOpen())) toggleInventory(raid); safe(() => HUD.toggleMap(raid), 'hud.map'); }
    if (Input.pressed('body')) safe(() => InvUI.showBody(raid), 'invui.body');
    if (Input.pressed('guide')) safe(() => HUD.nextGuide(), 'hud.guide');
  } else for (const a of ['inventory', 'map', 'body', 'guide']) Input.pressed(a);   // pressed in the pause menu: not to be kept for afterwards
  const overlay = paused || modalOpen() || !!safe(() => InvUI.isOpen()) || !!safe(() => HUD.mapOpen());
  setInput(playing && !overlay && !hidden);

  if (party && party.co) partyFrame(dt);
  const stops = raidStops(), simDt = stops ? 0 : dt;
  if (simDt > 0) {
    const n = Math.max(1, Math.ceil(simDt / (1 / 30)));
    const sdt = simDt / n;
    for (let i = 0; i < n; i++) raid.update(sdt, Input);
  }
  if (landing && playing && !ending && !crossed(raid)) return;
  if (playing && (markT += dt) >= 0.5) { markT = 0; writeMark(raid); }
  safe(() => present(raid, simDt, paused && stops), 'present');
  const invOpen = !!safe(() => InvUI.isOpen());
  if (invOpen !== hudHidden) { hudHidden = invOpen; const h = document.getElementById('hud'); if (h) h.style.visibility = invOpen ? 'hidden' : ''; }
  safe(() => InvUI.update(raid, dt), 'invui.update');
  safe(() => HUD.update(raid, dt), 'hud.update');
  safe(() => Coach.update(raid, dt), 'coach.update');
  if (unsaid && !HUD.tipsOpen()) { const s = unsaid; unsaid = null; skillToast(s); }
  safe(() => Render.draw(raid, simDt), 'render.draw');
}

// ------------------------------------------------------------------ interrupted raids
// While a raid runs, this device notes whether the player is in danger (Raid.inDanger: hit or bleeding lately, badly
// hurt, an enemy fighting them, white tide). If the page dies (reload, app closed, crash), boot() reads it back: a quiet
// moment gives the pre-raid kit back, danger counts as MIA. Kept apart from the profile so it never syncs or uploads.
const MARK = 'fogline.raidmark.v1';
let markDanger = null, markNew = false, markPouch = null, markT = 0, handedOver = -1e9;   // handedOver: when a newer version of the game took over what this page has: it is replaced now
function writeMark(raid, force) {
  const p = G.profile;
  if (!raid || raid !== G.raid || raid.state !== 'play' || ending || !p || !p.inRaid) return;
  const pouch = JSON.stringify(p.loadout.pouch);           // it stays the player's, whatever happens: so it is kept as soon as it changes
  if (pouch !== markPouch) { if (markPouch !== null) flush(); markPouch = pouch; }
  const u = performance.now() - handedOver <= 3000, d = !u && !landing && !!safe(() => raid.inDanger(), 'raid.danger');   // an update costs nothing, whichever tab settles the raid
  if (!force && d === markDanger && u === markNew) return;
  markDanger = d; markNew = u;
  try { localStorage.setItem(MARK, JSON.stringify({ at: p.inRaid.at, d: d ? 1 : 0, t: Date.now(), ...(u && { u: 1 }) })); } catch (e) { /* storage blocked */ }
}
function clearMark() { markDanger = null; try { localStorage.removeItem(MARK); } catch (e) { /* storage blocked */ } }
/** What was last noted on this device of this profile's running raid, as recoverInterruptedRaid() wants to know it. */
function marked(p) {
  try { const m = JSON.parse(localStorage.getItem(MARK) || 'null'); return m && p && p.inRaid && m.at === p.inRaid.at ? { danger: !!m.d, card: !!m.u } : {}; } catch (e) { return {}; }
}
const RECOVER_MSG = {
  restored: ['前回のレイドは中断。出撃前の装備に戻した', 'warn', 4500],
  updated: ['ゲームが新しい版に更新された。レイドは中断し、出撃前の装備に戻した', 'warn', 6000],
  mia: ['前回のレイドは戦闘中に中断し、MIA（行方不明）になった。残ったのはセーフポーチの中身だけ', 'bad', 7000],
  protected: ['前回のレイドは戦闘中に中断し、MIA（行方不明）になった。初回の保護で、持ち込んだ装備は戻った', 'warn', 6000],
};
/** recoverInterruptedRaid(), and what there is to say about it: also what has become of the card of a crossing. → [how it was settled, that line for toast()] */
function recover(p, o = {}) {
  const { card, spent } = p.inRaid || {}, how = recoverInterruptedRaid(p, o), [text, ...rest] = RECOVER_MSG[how === 'restored' && o.own ? 'updated' : how] || [];
  return [how, text && [text + (card || (spent && o.card) ? '。カードキーも戻った' : spent ? '。使ったカードキーは戻らない' : '') + (o.bag ? '。ただ、大袋はひとりで帰ってきた' : ''), ...rest]];
}

// ------------------------------------------------------------------ one save, one raid
// Two tabs share the save of this device. While one of them plays a raid, nothing is done with the save in the others: they wait
// until it is over. Who goes on in another tab all the same cuts that raid off, as if its page had been closed: profile.cut says so,
// and the tab that played it follows. (Raids on another device: save.js, 'raid'.)
let away = 0;              // when the raid began that another tab plays with this save; 0: none
const awayDlg = () => document.querySelector('#modal .dlg-away');
async function raidElsewhere(at) {
  const first = !away;
  away = at;
  if (!first) return;
  const html = '<div class="dlg-away"><h2 class="dlg-title">別のタブでレイド中</h2>' +
    '<p class="dlg-note">' + tx('このセーブデータのレイドが、別のタブ（または画面）で続いています。終わると、ここでも続きから遊べます。') + '</p>' +
    '<p class="dlg-note">' + tx('ここで続けると、向こうのレイドはその場で終わります。戦闘中でなければ出撃前の装備に戻り、戦闘中なら MIA（行方不明）になります。') + '</p></div>';
  let here = false, free = 0, go = null;
  const pressed = new Promise((r) => { go = r; });
  while (!here && storedRaid()) {
    away = storedRaid();
    if (!awayDlg() && (!modalOpen() || makeWay())) modal(html, [{ label: 'ここで続ける', value: true, primary: true }]).then((v) => { if (v === true) { here = true; guardTaps(); go(); } });
    for (let i = 0; i < 7 && !here; i++) await new Promise((r) => setTimeout(r, 100));
    if (here || (await Promise.race([raidRuns(away), pressed])) !== false) free = 0; else if (++free > 1) break;    // that tab is closed (twice: it may be about to begin)
  }
  if (awayDlg()) closeModal();
  away = 0;
  if (!takeLocal() || !G.profile.inRaid) return;                                            // it has come home
  recoverHere();
}
/** The raid of this save is cut off. */
function recoverHere() {
  const p = G.profile, [, said] = recover(p, marked(p));
  clearMark();
  save(p);
  safe(() => Screens.refresh(), 'screens.refresh');
  if (said) { clearToasts(); toast(...said); }                            // this says more than 'loaded'
}
/** Another tab has saved while a raid runs here. */
function otherSaved(other) {
  const r = G.profile && G.profile.inRaid;
  if (!G.raid || ending || !r || !(other.cut >= r.at)) return;
  freeRaid();
  markDanger = null;
  if (party) { const { raid } = G; ending = true; raid.end('mia'); seeThemHome(raid); }      // for the others he has left; here nothing is booked (onRaidEnd: ending)
  hushRaid();
  clearRaid();
  show('hub');
  takeLocal();
  clearToasts();
  toast('別のタブで続けたため、ここでのレイドは終わった', 'warn', 6000);
  if (G.profile.inRaid) raidElsewhere(G.profile.inRaid.at);
}

// ------------------------------------------------------------------ cloud
/** The profile may be swapped only in the hub/title with no dialog open (never under a running raid). */
const canAdopt = () => !G.raid && !ending && G.screen !== 'raid' && !modalOpen();

/** Another tab went on with this save while a dialog is open here. Answering it later would write the old state back: cancel it. */
function makeWay() {
  if (!G.raid && !ending && G.screen !== 'raid') dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  return canAdopt();
}

/** Another device or tab holds another copy of this save: the raids it has handed out do not come here again, so the forecast moves on. */
function sawCopy(p, other) { if (joinOuts(p, other)) safe(() => Screens.refresh(), 'screens.refresh'); }

/** Install a save from the cloud or another tab. Returns true when it changed (and must be saved again). */
function adoptProfile(prof, from) {
  const p = migrate(prof), joined = joinOuts(p, G.profile);   // nor do those of this device
  const recovered = from === 'cloud' ? !!recoverInterruptedRaid(p, marked(p)) : false;
  G.profile = p;
  applySettings();
  safe(() => Screens.refresh(), 'screens.refresh');
  toast(from === 'tab' ? '別のタブで進めたデータを読み込んだ' : 'クラウドのセーブデータを読み込んだ', 'good');
  return recovered || joined;
}

/**
 * Both this device and the cloud (tab: this page and another tab) changed since they last agreed: the player keeps one. null = ask later.
 * The other one can go on while the question is open: its line does so, too.
 */
function askConflict(local, other, tab, again) {
  if (modalOpen()) return Promise.resolve(null);
  // The line can refresh mid-tap. The choice only covers the version that opened this question.
  const offered = other();
  let remote = offered;
  const line = () => tx((tab ? '別のタブ' : 'クラウド') + '：' + saveLine(remote));
  const score = (p) => ((p.xp | 0) + ((p.stats && p.stats.raids) | 0) * 50);
  const preferRemote = score(remote) > score(local);
  const html = '<div class="dlg-sync"><h2 class="dlg-title">' + ph('セーブデータが|2つあります') + '</h2>' +
    '<p class="dlg-note">' + tx('別の' + (tab ? 'タブ（または画面）' : '端末（またはタブ）') + 'でも遊んだため、進行が分かれました。使う方を選んでください。選ばなかった方は消えます。') + (again ? '<br>' + tx('選んでいる間に、もう一方のデータが変わりました。もう一度選んでください。') : '') + '</p>' +
    '<p class="dlg-sub">' + tx((tab ? 'この画面' : 'この端末') + '：' + saveLine(local)) + '</p>' +
    '<p class="dlg-sub" data-other>' + line() + '</p></div>';
  return new Promise((resolve) => {
    let done = false;
    const end = (v) => { if (done) return; done = true; clearInterval(iv); if (v) guardTaps(); resolve(v ? { choice: v, of: offered } : null); };
    const iv = setInterval(() => {
      const el = document.querySelector('#modal .dlg-sync'), o = other();
      if (!el || !o) { if (el) closeModal(); end(null); return; }
      if (o !== remote) { remote = o; el.querySelector('[data-other]').innerHTML = line(); }
    }, 250);
    modal(html, [
      { label: tab ? 'この画面のデータ' : 'この端末のデータ', value: 'local', primary: !preferRemote },
      { label: tab ? '別のタブのデータ' : 'クラウドのデータ', value: 'remote', primary: preferRemote },
    ]).then((v) => end(v === 'local' || v === 'remote' ? v : null));
  });
}

// ------------------------------------------------------------------ dev helpers (QA automation)
function devHandle() {
  return {
    G, App, Input, Pad, Keys, PadNav, Bags, Render, HUD, InvUI, Screens, Audio, FX, emit, save, VERSION,
    /** What plays the others of a raid (js/net/coraid.js); null alone. */
    get co() { return party && party.co; },
    /** Give an item to the stash (hub) or the player's carried grids (raid). */
    give(id, n = 1) {
      if (!def(id) || def(id).missing) return 'unknown item ' + id;
      if (G.raid) {
        const grids = G.raid.player.carriedGrids();
        const it = newItem(id, { n });
        for (const g of grids) if (autoPlace(g, it)) { G.raid.onInventoryChanged(); return true; }
        return false;
      }
      const left = giveItems(G.profile.stash, id, n);
      save(G.profile);
      safe(() => Screens.refresh());
      return left === 0;
    },
    god(on = true) { if (G.raid) G.raid.player.god = on; return on; },
    extract() { const r = G.raid; if (r) r.end('extracted', r.extracts.find((e) => e.open) || r.extracts[0]); },
    die() { const r = G.raid; if (r) { r.player.god = false; r.player.takeHit(r, { dmg: 9999, pen: 99, from: null, ang: 0, x: r.player.x, y: r.player.y }); } },
    /** Advance the simulation n fixed steps (works while the tab is hidden). */
    step(n = 60, dt = 1 / 60) { const r = G.raid; if (!r) return 0; for (let i = 0; i < n; i++) r.update(dt, Input); return r.t; },
    pause: () => openPause(), resume: () => closePause(),
    reset() { resetLocal(); G.profile = newProfile(); save(G.profile); safe(() => Screens.refresh()); },
  };
}

// ------------------------------------------------------------------ boot
function wireApp() {
  Object.assign(App, {
    raidBack,
    back: () => safe(() => Screens.back(), 'back'),
    startRaid: (o) => startRaid(o),
    startParty, partySeed, readyForRaid, partyHash,
    // what is done at home can finish a job too (trust, collections, finds of the catalogue): it shows at once, not after the next raid
    save: () => { const p = G.profile; if (!p) return; if (party && party.trial) { setOut ??= { was: party.was, now: p.settings }; keepHere(p); return; } if (!G.raid) refreshTasks(p); save(p); },
    show: (name, arg) => show(name, arg),
    toast: (msg, kind) => (G.screen === 'raid' && G.raid && HUD.toast ? safe(() => HUD.toast(msg, kind), 'hud.toast') : toast(msg, kind)),
    confirm: (msg, ok, cancel, grave) => confirmDialog(msg, ok, cancel, grave),
    sfx: (name, opts) => safe(() => Audio.play(name, opts), 'audio'),
    haptic: (pattern) => safe(() => Input.haptic(pattern), 'haptic'),
    resetSave: async () => {
      const ok = await confirmDialog('セーブデータを初期化しますか？\n所持品・クレジット・進行状況がすべて消え、最初からになります。', '初期化する', 'やめる', true);
      if (!ok) return false;
      const old = G.profile;
      resetLocal();
      const np = newProfile();
      // a deliberate reset is a new version of the same save: it replaces the cloud copy and other devices follow it
      np.rev = (old && old.rev) | 0;
      np.sync = old && old.sync;
      if (old && old.cut) np.cut = old.cut;      // a tab that slept in that raid is still told that it is over (otherSaved)
      np.resetAt = Date.now();
      np.fresh = false;
      G.profile = np;
      save(np);
      applySettings();
      show('hub');
      toast('セーブデータを初期化した', 'info');
      return true;
    },
    restoreSave: (np) => {
      const old = G.profile, state = pendingState();
      const no = G.raid || ending || party ? 'レイド中は使えない' : away || storedRaid() ? '別のタブでレイド中。終わってから、もう一度使う' : G.cloud.status === 'connecting' ? 'クラウドを確認中。少し待って、もう一度使う'
        : state === 'raid' ? '別の端末でレイド中。終わってから、もう一度使う' : state || isParted() ? '別の端末やタブで進めたデータがある。確かめてから、もう一度使う' : '';
      if (no) { toast(no, 'warn', 5000); return false; }
      // as with a reset, a new version of the same save. The old one is not taken off the device first: it is still there if the new one finds no room
      np.rev = (old && old.rev) | 0;
      np.sync = old && old.sync;
      if (old && old.cut) np.cut = old.cut;      // as with a reset
      np.fresh = false;
      joinOuts(np, old);
      if (old?.settings?.opening) np.settings.opening = true;      // a code of 1.8 knows nothing of it: this device has shown it
      G.profile = np;
      save(np);
      applySettings();
      show('hub', 'deploy');
      toast('引き継ぎコードの進行を読み込んだ', 'good');
      return true;
    },
    openSettings: () => Screens.openSettings(),
    applySettings: () => applySettings(),
  });
}

const learned = new Map();
let unsaid = null;               // 腕前: the line that has to wait until the cards of the first raid are gone
/** 腕前: in a raid what a safe return would bring; in the port the new level, one line after a whole sale, and below the line of the sale itself. */
function skillToast({ id, lv, port }) {
  const name = SKILLS[id].n;
  if (!port) { if (!G.raid) return; if (HUD.tipsOpen()) unsaid = { id, lv }; else App.toast(name + 'に手応え。帰れば Lv ' + lv, 'good'); return; }
  if (!learned.size) queueMicrotask(() => { for (const [n, l] of learned) App.toast(n + 'が Lv ' + l + ' になった', 'good'); learned.clear(); });
  learned.set(name, lv);
}

function wireEvents() {
  let qToast = false;
  on('render_quality', (e) => { if (e && e.auto && G.raid && !qToast) { qToast = true; safe(() => HUD.toast('動作が重いため画質を自動で下げた', 'info'), 'toast'); } });
  on('raid_end', onRaidEnd);
  on('loot_open', () => { if (G.raid) safe(() => InvUI.openRaid(G.raid), 'invui.open'); });
  on('toast', ({ msg, kind }) => App.toast(msg, kind));
  on('skill', skillToast);
  on('door', () => safe(() => Render.invalidateStatic(), 'render.invalidate'));

  // the controller comes and goes; without it nobody holds the player: the raid stops
  on('pad', ({ on: there, used, name }) => {
    const why = document.querySelector('[data-pausewhy]');
    if (there) { if (why) why.textContent = 'コントローラーを接続しました。'; else App.toast((name || 'コントローラー') + ' を接続した', 'good'); return; }
    if (why) why.textContent = 'コントローラーの接続が切れました。';
    if (!used) return;
    if (G.screen === 'raid' && G.raid && G.raid.state === 'play' && !paused) openPause('コントローラーの接続が切れました。');
    else if (!why) App.toast('コントローラーの接続が切れた', 'warn');
  });

  const gesture = () => { unlockAudio(); safe(() => awakeTouch(Audio.ctx), 'awake'); };
  for (const ev of ['pointerup', 'touchend', 'click', 'keydown']) window.addEventListener(ev, gesture, { capture: true, passive: true });
  window.addEventListener('gamepadconnected', () => safe(() => Audio.unlock(), 'audio.unlock'));   // the one moment in which Safari lets a controller start the sound
  window.addEventListener('pointerup', (e) => { if (G.screen === 'title' && e.pointerType === 'touch') tryFullscreen(); }, { capture: true, passive: true });

  document.addEventListener('visibilitychange', () => {
    hidden = document.hidden;
    if (hidden) {
      writeMark(G.raid, true);
      flush();
      partyAway(true);
      if (!party && G.screen === 'raid' && G.raid && G.raid.state === 'play' && !paused) openPause();
      // audio.js suspends/resumes its own context on visibilitychange
    } else {
      last = performance.now();
      partyAway(false);
      // iOS can purge canvas backing stores while hidden without a contextlost event
      safe(() => Render.invalidateStatic(), 'render.invalidate');
    }
  });
  window.addEventListener('pagehide', () => { writeMark(G.raid, true); flush(); freeRaid(); lastWords(); });
  window.addEventListener('pageshow', (e) => { if (e.persisted && G.raid && G.profile.inRaid) holdRaid(G.profile.inRaid.at); });
  let rz = 0;
  const onResize = () => {
    clearTimeout(rz);
    safe(() => Render.resize(), 'render.resize');
    rz = setTimeout(() => safe(() => Render.resize(), 'render.resize'), 250); // iOS reports the final size late
  };
  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', onResize);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', onResize);

  window.addEventListener('error', (e) => reportError(e.error || e.message, 'uncaught'));
  window.addEventListener('unhandledrejection', (e) => reportError(e.reason, 'promise'));
  const err = $('err');
  if (err) err.querySelector('.err-x').addEventListener('click', () => { err.hidden = true; });
}

/** again: the save on this device has changed while it was found out who plays its raid. */
function boot(hotData, again) {
  if (!again) { parseParams(); initDialogs(); fps.el = $('fps'); }

  // profile: hot-reload snapshot > local save > new. A snapshot comes along when a newer version of the game has replaced
  // the page. That is never the player's doing: a raid cut off by it costs nothing, even in the middle of a fight.
  // A local copy that goes on from it, or was saved later (another tab), is still the better one. When the two have parted, asked
  // already or not yet, the player is asked again; so he is when he has loaded the page anew himself with the question open.
  const left = again ? null : leftOpen(), hot = (hotData && hotData.profile) || left, updated = !!hot && hot !== left && !(Date.now() - hotData.at > 120e3);
  let p = null, took = false;
  try { p = loadLocal(); } catch (e) { p = null; }
  if (hot) {
    const how = standing(p, hot), apart = how === 'apart' || (!how && (hot === left || !!hotData.parted));
    if (apart || how === 'back' || (how !== 'on' && !(p && (p.savedAt || 0) > (hot.savedAt || 0)))) { p = hot; took = true; goOnFrom(p, apart); }
  }
  p = p ? migrate(p) : newProfile();
  G.profile = p;
  // A raid that was going on: did the page play it that has just been replaced, does another tab still play it, or is its page gone?
  // (`raid` in the snapshot tells the first; BETA 0.9 had none, nor the lock that tells the second.)
  const at = p.inRaid ? p.inRaid.at : 0, was = updated && hot.inRaid && hotData.raid !== false ? hot.inRaid.at : 0;
  if (!at) { begin(p, was ? 'cut' : '', 0); return; }
  if (at === was && hotData.raid) { begin(p, 'own', 0); return; }
  raidRuns(at).then((runs) => setTimeout(() => {                                          // (from a timer an error reaches boot-guard.js)
    if (!took && !again && storedRaid() !== at) { boot(hotData, true); return; }        // it has come home in the meantime
    if (at === was && !runs) begin(p, 'own', 0);
    else begin(p, '', runs || (runs === null && updated) ? at : 0);                         // no locks: a page that was replaced and did not play it knows of one that does
  }, runs === false ? 200 : 0));                                                          // let go of just now: what that page has saved may take a moment to get here
}

/**
 * The rest of it. how: 'own': the update of this very page has cut its raid off; 'cut': and another tab has settled it already;
 * elsewhere: when the raid began that another tab plays, 0: none.
 */
function begin(p, how, elsewhere) {
  let said = how === 'cut' ? RECOVER_MSG.updated : null;
  attach(p);
  if (!elsewhere) {
    const [r, line] = recover(p, how === 'own' ? { own: true, card: true } : marked(p));
    if (r) { said = line; save(p); }
    if (!storedRaid()) clearMark();                          // (with a question open the save on this device may be in the raid of another tab)
  }
  Hot.snapshot(() => { handedOver = performance.now(); writeMark(G.raid, true); lastWords(); return { profile: G.profile, at: Date.now(), raid: !!G.raid, parted: isParted() }; });

  safe(() => watchScale(() => G.profile?.settings?.uiScale), 'scale');
  safe(() => Audio.init(), 'audio.init');
  safe(() => Render.init($('game')), 'render.init');
  safe(() => Input.init($('scr-raid')), 'input.init');
  safe(() => HUD.init($('hud')), 'hud.init');
  safe(() => InvUI.init(), 'invui.init');
  safe(() => Screens.init(), 'screens.init');
  Pad.driven = true;
  safe(() => { Pad.init(); Keys.init(); PadNav.init(); addPlaces(); }, 'pad.init');
  initPresent();
  wireApp();
  wireEvents();
  applySettings();
  setInput(false);

  const b = $('boot');
  if (b) b.remove();
  window.__fogBooted = true;
  if (G.dev) window.__fog = devHandle(); // QA hooks only with ?dev

  const scene = G.params.scene;
  show(scene === 'hub' ? 'hub' : 'title');
  if (said) setTimeout(() => toast(...said), 600);
  if (elsewhere) raidElsewhere(elsewhere);
  initCloud({ hasProgress, canAdopt, makeWay, raid: otherSaved, away: (p) => raidElsewhere(p.inRaid.at), saw: sawCopy, adopt: adoptProfile, conflict: askConflict }).then(() => {
    flush();   // tells whether anything is kept here at all (screens.js says it when not)
    safe(() => Screens.refresh(), 'screens.refresh');
  });
  last = performance.now();
  requestAnimationFrame(frame);
  if (scene === 'raid') startRaid({ skipChecks: true });
}

Hot.boot(boot);
