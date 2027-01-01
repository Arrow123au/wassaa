// Pictures with words, one after the other, over everything else: the opening and the last request end with one of these.
//   cinema({ shots, onEnd, kind, label })   → { close() }
//   shots: [{ img,                      the picture (the one before stays until it is there)
//             text: [line, …],          a line: 'words' (| is where it may break) or ['役', '名前'], a line of the credits
//             ms,                       how long it stays; else as long as its words take to read
//             pos, to,                  what the camera looks at, '30% 60%' or [0.3, 0.6, zoom], and where it goes; tall: { img, pos, to } for a phone held upright
//             logo,                     the name of the game under the words
//             roll,                     the words run up the screen like credits; more than six lines do so by themselves
//             sound }]                  a name of js/core/audio.js
//   kind: 'dawn' (light instead of night, slower; what scene-dawn is in takes it by itself) or ''.
// A tap, a key or a button of the pad goes on; 「とばす」 ends it. onEnd is called once, however it ends, and what it shows comes out from behind the last picture.
import { App } from '../core/app.js';
import { G } from '../core/state.js';
import { Pad } from '../core/pad.js';
import { loadBanks } from '../core/samples.js';
import { ph, modalOpen } from './dialog.js';
import { nameHTML } from './titleui.js';

const TWICE = 420;           // ms in which the second half of a double tap does nothing
const FADE = 1100;           // from one picture to the next
const quiet = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

// Where the camera goes when a shot does not say it, one after the other: most pictures have something at the top (a lamp, a crane) and people at the foot.
const WAYS = [{ pos: [0.5, 0.26, 1.02], to: [0.5, 0.4, 1.12] }, { pos: [0.34, 0.66, 1.3], to: [0.52, 0.56, 1.12] }, { pos: [0.6, 0.44, 1.14], to: [0.44, 0.34, 1.02] }];
const WAYS_UP = [{ pos: [0.3, 0.5, 1.02], to: [0.46, 0.42, 1.06] }, { pos: [0.3, 0.6, 1.16], to: [0.5, 0.5, 1.04] }, { pos: [0.72, 0.44, 1.08], to: [0.46, 0.44, 1.02] }];

const pictures = new Map();
/** A picture that is ready to be shown; it is loaded once. Resolves without one when it does not come. */
export function picture(src) {
  if (!pictures.has(src)) {
    const img = new Image(); img.decoding = 'async'; img.src = src;
    pictures.set(src, Promise.race([img.decode().then(() => img, () => null), new Promise((r) => setTimeout(r, 9000, null))]).then((i) => { if (!i) pictures.delete(src); return i; }));
  }
  return pictures.get(src);
}

const wordsOf = (s) => (s.text || []).map((l) => (Array.isArray(l) ? l.join('') : l).replace(/\|/g, ''));
const rolls = (s) => s.roll || (s.text || []).length > 6;
export const shotMs = (s, slow = 1) => s.ms || Math.round((rolls(s) ? 5000 + (s.text || []).length * 1100 : 3200 + wordsOf(s).join('').length * 105 + (s.logo ? 1500 : 0)) * slow);
const spot = (p, z) => { const v = Array.isArray(p) ? p : String(p || '50% 50%').split(/\s+/).map((x) => parseFloat(x) / 100); return [v[0], v[1] ?? 0.5, v[2] || z]; };

let open = null;             // the one that runs: { el, next, close }

export function cinema({ shots, onEnd, kind, label = '物語' }) {
  if (open) open.close();
  const dawn = (kind ?? (shots.some((s) => /scene-dawn/.test(s.img)) ? 'dawn' : '')) === 'dawn', slow = dawn ? 1.3 : 1, calm = quiet();
  const el = document.createElement('div');
  let i = -1, over = false, went = 0, since = performance.now(), last = since, coming = false, frame = null;
  el.className = 'cinema' + (dawn ? ' dawn' : '') + (calm ? ' calm' : '');
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', label); el.tabIndex = -1;
  el.innerHTML = '<div class="ci-pic" aria-hidden="true"></div><div class="ci-dim" aria-hidden="true"></div><i class="ci-bar top" aria-hidden="true"></i><i class="ci-bar low" aria-hidden="true"></i>' +
    '<div class="ci-words" aria-live="polite"></div>' +
    '<div class="ci-steps" aria-hidden="true">' + shots.map(() => '<i></i>').join('') + '</div>' +
    '<button class="ci-skip" type="button" data-skip>とばす</button><button class="ci-next" type="button" data-next><span>次へ</span><i aria-hidden="true"></i></button>';
  const stage = el.querySelector('.ci-pic'), words = el.querySelector('.ci-words'), steps = el.querySelectorAll('.ci-steps i');
  const screens = [...document.querySelectorAll('.screen')].filter((s) => !s.inert);

  /** What a shot is on this screen: a phone that is held upright may have another picture, or another way over the same one. */
  const own = (s) => {
    const up = stage.offsetWidth < stage.offsetHeight * 1.05, o = up && s.tall ? { ...s, ...s.tall } : s;
    return o.pos ? o : { ...o, ...(up ? WAYS_UP : WAYS)[shots.indexOf(s) % WAYS.length] };
  };

  /** The camera goes over the picture from one place to another, and no edge of it ever shows. */
  function pan(f, k = 0) {
    const { img, s, ms } = f, W = stage.offsetWidth, H = stage.offsetHeight, iw = img.naturalWidth, ih = img.naturalHeight;
    if (!W || !iw) return;
    const o = own(s), from = spot(o.pos, 1.03), to = spot(o.to ?? o.pos, 1.13);
    const pose = ([x, y, z]) => { const c = Math.max(W / iw, H / ih) * z, w = iw * c, h = ih * c; return 'translate3d(' + clamp(W / 2 - x * w, W - w, 0).toFixed(1) + 'px,' + clamp(H / 2 - y * h, H - h, 0).toFixed(1) + 'px,0) scale(' + c.toFixed(5) + ')'; };
    if (f.run) { k = f.run.currentTime || 0; f.run.cancel(); f.run = null; }
    img.style.transform = pose(calm ? to : from);
    if (!calm && img.animate) { f.run = img.animate([{ transform: pose(from) }, { transform: pose(to) }], { duration: ms + FADE + 600, easing: 'cubic-bezier(.3,.2,.5,.95)', fill: 'both' }); f.run.currentTime = k; }
  }
  const turned = () => { if (frame) pan(frame); };

  function say(s) {
    const roll = rolls(s), list = (s.text || []).map((l, n) => (Array.isArray(l) ? '<span class="ci-c" style="--i:' + n + '"><small>' + ph(l[0]) + '</small>' + ph(l[1]) + '</span>' : '<span class="ci-l" style="--i:' + n + '">' + (l ? ph(l) : '&nbsp;') + '</span>')).join('');
    el.classList.toggle('rolling', !!roll);
    words.innerHTML = '<div class="ci-t' + (roll ? ' roll' : '') + '" style="--ms:' + shotMs(s, slow) + 'ms">' + list + (s.logo ? '<div class="ci-logo">' + nameHTML('b', 0.5 + (s.text || []).length * 1.05) + '</div>' : '') + '</div>';
  }

  async function next() {
    if (over || coming) return;
    const s = shots[++i];
    if (!s) return close();
    coming = true;
    words.firstElementChild?.classList.add('gone');
    steps.forEach((d, n) => d.classList.toggle('on', n <= i));
    const was = i, src = await picture(own(s).img), ms = shotMs(s, slow);
    if (over || i !== was) return;
    coming = false; went = 0; since = last = performance.now();
    if (src) {
      const box = document.createElement('div'), img = src.isConnected ? src.cloneNode() : src, old = frame;
      box.className = 'ci-f'; img.alt = ''; img.draggable = false; img.style.width = src.naturalWidth + 'px'; img.style.height = src.naturalHeight + 'px';
      box.append(img); stage.append(box);
      frame = { box, img, s, ms, run: null };
      pan(frame);
      void box.offsetWidth; box.classList.add('on');
      if (old) setTimeout(() => { old.run?.cancel(); old.box.remove(); }, calm ? 0 : FADE + 80);
    }
    say(s);
    el.classList.toggle('end', i === shots.length - 1);
    if (s.sound) App.sfx(s.sound, s.vol ? { vol: s.vol } : undefined);
    if (shots[i + 1]) picture(own(shots[i + 1]).img);                // the one after this is on its way, no other
  }

  function close() {
    if (over) return;
    over = true; open = null;
    clearInterval(clock);
    removeEventListener('resize', turned); removeEventListener('keydown', tabs, true);
    for (const s of screens) s.inert = false;
    el.classList.add('out');
    setTimeout(() => { for (const a of el.getAnimations?.({ subtree: true }) || []) a.cancel(); el.remove(); }, calm ? 0 : 620);
    if (onEnd) onEnd();
  }

  /** It goes on by itself, by a clock that stands still while nobody can look: the page is hidden, or a question lies over it. */
  const clock = setInterval(() => {
    const t = performance.now(), d = t - last; last = t;
    const held = document.hidden || modalOpen();
    if (frame?.run && !over) { if (held && frame.run.playState === 'running') frame.run.pause(); else if (!held && frame.run.playState === 'paused') frame.run.play(); }
    if (held || coming || i < 0) return;
    went += Math.min(d, 400);
    if (went >= shotMs(shots[i], slow)) next();
  }, 120);
  const step = () => { if (performance.now() - since > TWICE) next(); };
  const tabs = (e) => {          // Tab stays with the two buttons
    if (e.key !== 'Tab' || modalOpen()) return;
    const [a, b] = el.querySelectorAll('button');
    e.preventDefault(); (document.activeElement === a ? b : a).focus();
  };
  el.addEventListener('click', (e) => { e.stopPropagation(); if (e.target.closest('[data-skip]')) { App.sfx('ui_click'); close(); } else step(); });
  addEventListener('resize', turned); addEventListener('keydown', tabs, true);
  for (const s of screens) s.inert = true;
  (document.getElementById('app') || document.body).append(el);
  el.focus({ preventScroll: true });
  open = { el, next: step, close };
  next();
  return { close };
}

/** The place for the controller and the keyboard (padnav.js): any of the buttons that mean yes goes on, ○ and Esc leave. */
export const cinemaPlace = {
  on: () => (open ? open.el : null),
  key: () => 'cinema',
  first: () => open.el.querySelector('[data-next]'),
  press(el, b) {
    if (!open) return false;
    if (b === 'back') { App.sfx('ui_click'); open.close(); return true; }
    if (b === 'ok' && el && el.matches('[data-skip]')) { open.close(); return true; }
    if (b === 'ok' || b === 'square' || b === 'triangle') { open.next(); return true; }
    return false;
  },
  keys(code) {
    if (!open) return false;
    if (code === 'Escape') { open.close(); return true; }
    if (code === 'Enter' || code === 'Space') { if (document.activeElement?.matches?.('.cinema [data-skip]')) open.close(); else open.next(); return true; }
    return false;
  },
  legend: () => [[Pad.ok, '次へ'], [Pad.back, 'とばす']],
};

// ------------------------------------------------------------------ the opening
const ART = 'assets/title/';
export const OPENING = [
  { img: ART + 'scene-fog.webp', pos: [0.6, 0.32, 1.02], to: [0.58, 0.3, 1.2], tall: { pos: [0.3, 0.4, 1.02], to: [0.6, 0.36, 1.1] }, sound: 'amb_foghorn',
    text: ['あの夜、|灯台の灯が消えた。', '白い潮が、|ひと晩で港をのみこんだ。'] },
  { img: ART + 'scene-guards.webp', pos: [0.5, 0.5, 1.16], to: [0.5, 0.44, 1.02], tall: { pos: [0.36, 0.5, 1.08], to: [0.62, 0.46, 1.02] }, sound: 'amb_clank',
    text: ['人の去った霧浜を、|いまも銃を持つ者が|歩いている。', '明かりを見せれば、|先に撃たれる。'] },
  { img: ART + 'scene-fog.webp', pos: [0.44, 0.72, 1.5], to: [0.5, 0.64, 1.32], tall: { pos: [0.4, 0.9, 1.5], to: [0.52, 0.8, 1.3] }, sound: 'amb_bell',
    text: ['それでも、|霧の中へ漕ぎだす者がいる。', '帰る者も、|帰らない者もいる。'] },
  { img: ART + 'scene-pack.webp', pos: [0.3, 0.56, 1.14], to: [0.56, 0.5, 1.04], tall: { pos: [0.18, 0.5, 1.06], to: [0.5, 0.46, 1.02] },
    text: ['薬。食べもの。|だれかの思い出。', '持って帰れた分だけが、|あしたになる。'] },
  { img: ART + 'key-wide.webp', pos: [0.45, 0.5, 1.2], to: [0.72, 0.4, 1.02], tall: { img: ART + 'key-tall.webp', pos: [0.62, 0.3, 1.3], to: [0.42, 0.5, 1.02] }, sound: 'logo', logo: true,
    text: ['いつか、|この霧が晴れる日まで。'] },
];
/** Has he not seen it yet? Tests and tools (?dev) start in the middle of things, as with the news. */
export const openingDue = (p = G.profile) => !!p && !!p.settings && !p.settings.opening && !('dev' in (G.params || {}) && !('opening' in G.params));
/** The first picture and its foghorn (the recordings of the harbour would come last of all), before anybody asks for them. */
export const readyOpening = () => { if (openingDue()) { picture(OPENING[0].img); loadBanks(['amb']); } };
/** Show it. It counts as seen as soon as it has begun: who leaves the page in the middle of it is not shown it again. */
export function playOpening(onEnd) {
  const p = G.profile;
  if (p && p.settings && !p.settings.opening) { p.settings.opening = true; App.save(); }
  return cinema({ shots: OPENING, onEnd, label: 'オープニング' });
}
