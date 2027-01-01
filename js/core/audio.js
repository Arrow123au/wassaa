/**
 * FOGLINE sound engine — js/core/audio.js (owner: audio agent, SPEC §8).
 *
 * Web Audio only. The sound effects are recordings (banks and cue table: samples.js, docs/SOUNDS.md). The synthesis
 * below stands in while a bank is loading or when it cannot be loaded. Design:
 * - play(name): recorded cue when its bank is there, else the synth sound of the same meaning. A gunshot is layered: near,
 *   mid and far recordings cross-fade with the distance, the action and the brass follow, reflections come once per burst.
 * - Every synth sound is a synth function `(k, out, t, p)` that builds a small node graph on ANY
 *   BaseAudioContext (live AudioContext or OfflineAudioContext) and schedules it at time `t` into
 *   `out`. `k` is a per-context kit (shared noise buffers, curves, rng). Lengths are declared up front.
 * - The live engine pre-renders ("bakes") the frequent sounds into AudioBuffers through
 *   OfflineAudioContext right after init() (2-3 variants each) so in-raid playback costs ~5 nodes per
 *   voice. A sound that is not baked yet is synthesised live with the same code.
 * - Voice: source → [lowpass: distance/occlusion] → gain → [stereo pan] → bus, plus a reverb send.
 *   Buses: guns (→ compressor) and sfx (→ muffle lowpass), ui (never muffled), amb and music (→ duck: they step back under
 *   close gunfire). All → master → limiter → soft clipper → output.
 *   A shared ConvolverNode with a procedural harbour slap-back IR provides the outdoor space.
 * - Rain (setRain) is computed too: a loop of noise and drops that joins the bed of the map.
 * - Never throws; everything silently no-ops without Web Audio (e.g. in node tests).
 */
import { clamp, makeRng } from './util.js';
import {
  CORE_BANKS, CUE_NAMES, SHOT_SETS, bankInfo, bankReady, clip, cueFor, cueOf, cueReady, dropBank, familyOf, loadBank, loadBanks, loadCue, pickVariant, setOf,
  gunSound, healSoundOf, itemSoundOf, soundSetOf, isVoiced, standIn, voiced, voicedCount, voiceFor,
} from './samples.js';
import { TUNES, HUB_TUNES, loadTape, openTape, createPlayer } from './music.js';

const GL = typeof globalThis !== 'undefined' ? globalThis : {};
const ACtor = () => GL.AudioContext || GL.webkitAudioContext || null;
const OACtor = () => GL.OfflineAudioContext || GL.webkitOfflineAudioContext || null;
/** Own-key lookup guard: bad input such as 'constructor' / '__proto__' never reaches a table. */
const hasOwn = (o, key) => typeof key === 'string' && Object.prototype.hasOwnProperty.call(o, key);

/** Max concurrent sfx/ui voices (ambient beds and heartbeat are not counted). */
export const MAX_VOICES = 32;
export { CUE_NAMES, SHOT_SETS, gunSound, healSoundOf, itemSoundOf, loadBanks, loadCue, soundSetOf, voiceFor };
export const WCLASSES = ['pistol', 'smg', 'shotgun', 'rifle', 'dmr'];
export const SURFACES = ['grass', 'asphalt', 'concrete', 'gravel', 'indoor', 'metal', 'water'];
export const STEP_MODES = ['sneak', 'walk', 'sprint'];
/** Public sound names (SPEC §8). */
export const SOUND_NAMES = ['shot', 'dry', 'reload', 'reload_done', 'swap', 'step', 'hit_flesh', 'hit_armor',
  'hit_helmet', 'hit_wall', 'ricochet', 'whiz', 'hurt', 'death', 'heal', 'bandage', 'search', 'open', 'pickup',
  'drop', 'zip', 'extract_tick', 'extract_done', 'extract_open', 'siren', 'switch', 'door_unlock', 'voice_alert', 'signal', 'signal_lock',
  'supply', 'ui_click', 'ui_buy', 'ui_sell', 'ui_error', 'ui_task', 'levelup', 'kia', 'mia', 'survive'];
/** Internal sounds (heartbeat beat, ambient one-shots). They can be played by name too. */
export const EXTRA_SOUNDS = ['heartbeat', 'ear_ring', 'amb_foghorn', 'amb_gull', 'amb_creak', 'amb_clank', 'amb_bell', 'amb_drip'];

// Map floor legend chars / loose names to step surfaces (SPEC §3.7 legend).
const SURF_ALIAS = {
  '"': 'grass', ',': 'asphalt', '.': 'concrete', ':': 'gravel', _: 'indoor', '+': 'indoor', '=': 'metal', '~': 'water',
  B: 'concrete', P: 'concrete', road: 'asphalt', dirt: 'gravel', wood: 'indoor', tile: 'indoor', floor: 'indoor',
  steel: 'metal', industrial: 'metal', sand: 'gravel', mud: 'gravel', puddle: 'water',
};

// ---------------------------------------------------------------------------------------------
// Noise tables (generated once per sample rate, seeded → deterministic renders)
// ---------------------------------------------------------------------------------------------
const NOISE_SEC = 2.5;
const SEAM_SEC = 0.05;
const _noise = new Map();

function seamless(x, f) {
  // Remove DC, cross-fade the tail into the head so the table loops click-free, normalise to peak 1.
  const n = x.length - f, y = new Float32Array(n);
  let mean = 0;
  for (let i = 0; i < x.length; i++) mean += x[i];
  mean /= x.length;
  for (let i = 0; i < n; i++) {
    let v = x[i] - mean;
    if (i < f) { const a = i / f; v = v * Math.sqrt(a) + (x[n + i] - mean) * Math.sqrt(1 - a); }
    y[i] = v;
  }
  let pk = 0;
  for (let i = 0; i < n; i++) { const a = Math.abs(y[i]); if (a > pk) pk = a; }
  const g = pk > 0 ? 1 / pk : 1;
  for (let i = 0; i < n; i++) y[i] *= g;
  return y;
}

function nwaveData(sr) {
  // Supersonic "N-wave": instant rise, linear fall through zero, quick return. ~2.3 ms.
  const a = Math.max(3, Math.round(sr * 0.0016)), b = Math.max(2, Math.round(sr * 0.0007));
  const y = new Float32Array(a + b + 2);
  for (let i = 0; i < a; i++) y[i + 1] = 1 - 2 * (i / (a - 1));
  for (let i = 0; i < b; i++) y[a + 1 + i] = -1 + (i + 1) / b;
  return y;
}

function noiseData(sr) {
  let c = _noise.get(sr);
  if (c) return c;
  const n = Math.round(sr * NOISE_SEC), f = Math.round(sr * SEAM_SEC);
  const w = new Float32Array(n), p = new Float32Array(n), b = new Float32Array(n);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, br = 0, st = (0x9e3779b9 ^ sr) | 0;
  for (let i = 0; i < n; i++) {
    st ^= st << 13; st ^= st >>> 17; st ^= st << 5; // xorshift32 (deterministic, fast)
    const x = (st >>> 0) / 2147483648 - 1;
    w[i] = x;
    b0 = 0.99886 * b0 + x * 0.0555179; b1 = 0.99332 * b1 + x * 0.0750759; b2 = 0.969 * b2 + x * 0.153852;
    b3 = 0.8665 * b3 + x * 0.3104856; b4 = 0.55 * b4 + x * 0.5329522; b5 = -0.7616 * b5 - x * 0.016898;
    p[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + x * 0.5362; b6 = x * 0.115926;
    br = (br + 0.02 * x) / 1.02; b[i] = br;
  }
  c = { white: seamless(w, f), pink: seamless(p, f), brown: seamless(b, f), nwave: nwaveData(sr) };
  _noise.set(sr, c);
  return c;
}

// ---------------------------------------------------------------------------------------------
// Rain. Nobody recorded it for us, so it is computed once: a stereo loop without beginning or end. Its noise is exactly as long
// as the loop, every filter has run in on the end of it before its output counts, and a drop that falls at the end goes on at the
// start: the last sample joins the first.
// ---------------------------------------------------------------------------------------------
export const RAIN_SR = 24000;
const RAIN_SEC = 11, TWO_PI = Math.PI * 2;
/** In steps of a millisecond or a few (rainLoop). Returns [left, right], loudest sample 0.9. */
function* rainSteps(sr, sec, seed) {
  const N = Math.round(sr * sec), run = Math.round(sr * 0.12), CUT = 8000, pcm = [];
  let st = (seed * 0x9e3779b1) | 1;
  const rnd = () => { st ^= st << 13; st ^= st >>> 17; st ^= st << 5; return (st >>> 0) / 4294967296; };
  const pole = (f) => 1 - Math.exp(-2 * Math.PI * f / sr);
  const aLow = pole(1600), aCut = pole(600), aHigh = pole(3000), aHiss = pole(1500);
  // it rains now harder, now softer: whole waves per loop, so that this joins too
  const WAVES = 512, swell = [];
  for (let c = 0; c < 2; c++) {
    const w = new Float32Array(WAVES + 1), ph = [rnd(), rnd(), rnd()];
    for (let i = 0; i <= WAVES; i++) { const u = i / WAVES; w[i] = 1 + 0.09 * Math.sin(TWO_PI * (u + ph[0])) + 0.07 * Math.sin(TWO_PI * (3 * u + ph[1])) + 0.05 * Math.sin(TWO_PI * (7 * u + ph[2])); }
    swell.push(w);
  }
  for (let c = 0; c < 2; c++) {
    const x = new Float32Array(N), y = new Float32Array(N), w = swell[c], v = swell[1 - c];
    for (let i = 0; i < N;) { for (const e = Math.min(N, i + CUT * 4); i < e; i++) { st ^= st << 13; st ^= st >>> 17; st ^= st << 5; x[i] = (st >>> 0) / 2147483648 - 1; } yield; }
    let a = 0, b = 0, d = 0, e1 = 0, o = 0, p = 0, q = 0, r = 0;
    for (let i = -run; i < N;) {
      for (const e = Math.min(N, i + CUT); i < e; i++) {
        const s = x[i < 0 ? i + N : i];
        a += aLow * (s - a); b += aLow * (a - b); d += aCut * (b - d); e1 += aCut * (b - d - e1);         // the body of it: ground, water, walls
        o += aHigh * (s - o); p += aHigh * (o - p); q += aHiss * (p - q); r += aHiss * (p - q - r);      // the hiss above it
        if (i >= 0) { const u = i * WAVES / N, j = u | 0, g = u - j; y[i] = (b - d - e1) * (w[j] + (w[j + 1] - w[j]) * g) + (p - q - r) * (v[j] + (v[j + 1] - v[j]) * g); }
      }
      yield;
    }
    pcm.push(y);
  }
  // single drops: short soft puffs of noise, most of them hardly to be told apart, a few close by
  let sum = 0;
  for (let i = 0; i < N; i++) sum += pcm[0][i] * pcm[0][i];
  const rms = Math.sqrt(sum / N);
  for (let k = 0, n = Math.round(sec * 240); k < n; k++) {
    const near = k % 17 === 0, at = (rnd() * N) | 0, tau = sr * (near ? 0.0028 + 0.0035 * rnd() : 0.0007 + 0.0016 * rnd()), len = Math.min(N, Math.ceil(tau * 6)), pan = rnd();
    const lvl = rms * (near ? 26 : 12) * (0.2 + 0.8 * rnd() * rnd()), f = pole(near ? 1300 + 1900 * rnd() : 2400 + 4200 * rnd()), l = lvl * Math.sqrt(1 - pan), m = lvl * Math.sqrt(pan), rise = sr * 0.0004;
    let g = 0, h = 0, z = 0;
    for (let i = 0; i < len; i++) {
      g += f * (rnd() * 2 - 1 - g); h += f * (g - h); z += aCut * (h - z);
      const o = (h - z) * Math.exp(-i / tau) * Math.min(1, i / rise) * Math.min(1, (len - i) / rise), j = (at + i) % N;
      pcm[0][j] += o * l; pcm[1][j] += o * m;
    }
    if (k % 100 === 99) yield;
  }
  let pk = 0;
  for (const y of pcm) { for (let i = 0; i < N; i++) { const s = y[i] < 0 ? -y[i] : y[i]; if (s > pk) pk = s; } yield; }
  for (const y of pcm) { for (let i = 0; i < N; i++) y[i] *= 0.9 / pk; yield; }
  return pcm;
}
/** The whole loop at once (tools and tests; the game computes it in small steps: rainLoop). @returns {[Float32Array, Float32Array]} */
export function rainData(sr = RAIN_SR, sec = RAIN_SEC, seed = 5) {
  const g = rainSteps(sr, sec, seed);
  for (;;) { const r = g.next(); if (r.done) return r.value; }
}
let _rain = null;   // { pcm, job }: there while it rains on the raid
/** Compute the loop in the background, once: about 6 ms at a time, then the picture has its turn. */
function rainLoop() {
  if (_rain) return _rain.job;
  const me = _rain = { pcm: null, job: null }, now = () => (GL.performance && GL.performance.now ? GL.performance.now() : Date.now());
  return me.job = (async () => {
    const g = rainSteps(RAIN_SR, RAIN_SEC, 5);
    for (let t = now(); ;) {
      const r = g.next();
      if (r.done) { me.pcm = r.value; return; }
      if (now() - t > 6) { await new Promise((f) => setTimeout(f, 0)); t = now(); }
    }
  })();
}

function fillBuffer(buf, arr, ch = 0) {
  if (buf.copyToChannel) buf.copyToChannel(arr, ch);
  else buf.getChannelData(ch).set(arr);
}

/**
 * Per-context kit: shared noise buffers, curve cache and the rng used for synthesis jitter.
 * With lazy=true only the cheap fields are set; call fillKit() before synthesising.
 */
function makeKit(ctx, rng, lazy = false) {
  const k = { ctx, sr: ctx.sampleRate, nyq: ctx.sampleRate / 2, rng, ready: false, curves: Object.create(null),
    white: null, pink: null, brown: null, nwave: null, silent: null, noiseDur: 0 };
  return lazy ? k : fillKit(k);
}

function fillKit(k) {
  if (k.ready) return k;
  const ctx = k.ctx, sr = k.sr, d = noiseData(sr);
  const buf = (arr) => { const b = ctx.createBuffer(1, arr.length, sr); fillBuffer(b, arr); return b; };
  k.white = buf(d.white); k.pink = buf(d.pink); k.brown = buf(d.brown); k.nwave = buf(d.nwave);
  k.silent = ctx.createBuffer(1, 1, sr);
  k.noiseDur = d.white.length / sr;
  k.ready = true;
  return k;
}

// ---------------------------------------------------------------------------------------------
// Synthesis helpers. All take the kit first and schedule at absolute context time t.
// NOTE: Web Audio lowpass/highpass Q is in dB (-3 ≈ Butterworth, no resonance); bandpass Q is linear.
// ---------------------------------------------------------------------------------------------
const jit = (k) => (x, a = 0.06) => x * (1 + (k.rng() * 2 - 1) * a);
const fcl = (k, f) => (f < 20 ? 20 : f > k.nyq * 0.92 ? k.nyq * 0.92 : f);
/** Time after the attack at which an exponential decay (time constant d) is ~-56 dB. */
const tailOf = (a, d, hold = 0) => a + hold + d * 6.5 + 0.005;

function gn(k, v, dest) {
  const g = k.ctx.createGain();
  g.gain.value = v;
  if (dest) g.connect(dest);
  return g;
}

function filt(k, type, f, q, dest) {
  const b = k.ctx.createBiquadFilter();
  b.type = type;
  b.frequency.value = fcl(k, f);
  if (q !== undefined) b.Q.value = q;
  if (dest) b.connect(dest);
  return b;
}

/** Gain with AR envelope: 0 → pk (linear, a s) → hold → exponential decay with time constant d. */
function env(k, dest, t, a, pk, d, hold = 0) {
  const g = k.ctx.createGain(), p = g.gain;
  p.setValueAtTime(0, t);
  p.linearRampToValueAtTime(pk, t + a);
  if (hold > 0) p.setValueAtTime(pk, t + a + hold);
  p.setTargetAtTime(0, t + a + hold, d);
  g.connect(dest);
  return g;
}

/** Looping noise source started at a random offset of the table. */
function noise(k, kind, t, dur, dest, rate) {
  const s = k.ctx.createBufferSource();
  s.buffer = k[kind];
  s.loop = true;
  if (rate && rate !== 1) s.playbackRate.value = rate;
  s.connect(dest);
  s.start(t, k.rng() * (k.noiseDur - 0.6));
  s.stop(t + dur);
  return s;
}

/** Filtered noise burst with AR envelope. Returns the filter node (for extra automation). */
function nz(k, kind, type, f, q, t, a, pk, d, dest, hold = 0) {
  const g = env(k, dest, t, a, pk, d, hold);
  const fl = filt(k, type, f, q, g);
  noise(k, kind, t, tailOf(a, d, hold), fl);
  return fl;
}

/** Oscillator with optional exponential pitch sweep f0→f1 over sw seconds and AR envelope. */
function tone(k, type, f0, f1, sw, t, a, pk, d, dest, hold = 0) {
  const g = env(k, dest, t, a, pk, d, hold);
  const o = k.ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  if (f1 > 0 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + Math.max(0.001, sw));
  o.connect(g);
  o.start(t);
  o.stop(t + tailOf(a, d, hold));
  return o;
}

/** Granular crackle: one noise source → filter → gain made of n short bumps spread over span. */
function grains(k, kind, type, f, q, t, n, span, pk, gd, dest, accel = 0) {
  const g = k.ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.connect(dest);
  const fl = filt(k, type, f, q, g);
  const times = [];
  for (let i = 0; i < n; i++) {
    times.push(accel > 0 ? span * Math.pow((i + 0.5 * k.rng()) / n, accel) : k.rng() * span);
  }
  times.sort((x, y) => x - y);
  for (const dt of times) {
    const ti = t + dt;
    g.gain.setTargetAtTime(pk * (0.35 + 0.65 * k.rng()), ti, 0.0005);
    g.gain.setTargetAtTime(0, ti + 0.0022, gd);
  }
  noise(k, kind, t, span + gd * 6.5 + 0.01, fl);
  return fl;
}

/** Inharmonic partial bank (metal rings, bells). */
function ring(k, f0, ratios, decays, levels, t, pk, dest, a = 0.0008) {
  for (let i = 0; i < ratios.length; i++) {
    tone(k, 'sine', f0 * ratios[i], 0, 0, t, a, pk * levels[i], decays[i], dest);
  }
}

/** Train of dull slap-back echoes (noise bumps) — reflections off sheds and containers. */
function echoTrain(k, t, list, f, dest) {
  if (!list || !list.length) return;
  const g = k.ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.connect(dest);
  const fl = filt(k, 'bandpass', f, 0.8, g);
  let end = t;
  for (let i = 0; i < list.length; i += 2) {
    const ti = t + list[i] * (1 + (k.rng() * 2 - 1) * 0.08);
    const dk = 0.035 + i * 0.012;
    g.gain.setTargetAtTime(list[i + 1] * (0.85 + 0.3 * k.rng()), ti, 0.003);
    g.gain.setTargetAtTime(0, ti + 0.012, dk);
    end = ti + 0.012 + dk * 6.5;
  }
  noise(k, 'pink', t, end - t + 0.01, fl);
}

/** Low-frequency oscillator added onto an AudioParam. */
function lfo(k, f, depth, param, t, type = 'sine') {
  const o = k.ctx.createOscillator();
  o.type = type;
  o.frequency.value = f;
  const g = gn(k, depth, null);
  o.connect(g);
  g.connect(param);
  o.start(t);
  return o;
}

function tanhCurve(k, drive) {
  const key = 't' + drive;
  let c = k.curves[key];
  if (c) return c;
  c = new Float32Array(2048);
  const n = Math.tanh(drive);
  for (let i = 0; i < 2048; i++) { const x = i / 1023.5 - 1; c[i] = Math.tanh(drive * x) / n; }
  k.curves[key] = c;
  return c;
}

function shaper(k, drive, dest) {
  const s = k.ctx.createWaveShaper();
  s.curve = tanhCurve(k, drive);
  s.oversample = 'none'; // 'none': no resampling-filter overshoot → output strictly within ±1
  s.connect(dest);
  return s;
}

/**
 * Formant "voice" (grunts, shouts): sawtooth glottal source with a pitch contour and vibrato plus breath
 * noise, through a bank of band-pass formants. contour = [dt, mul, dt, mul, ...]; formants = [f, q, gain, ...].
 * Returns the formant filters (for vowel glides).
 */
function vox(k, t, hold, f0, contour, formants, pk, dest, breath = 0.06, vib = 0.015) {
  const out = env(k, dest, t, 0.02, pk, 0.05, hold);
  const end = t + tailOf(0.02, 0.05, hold);
  const mix = gn(k, 1, null);
  const fs = [];
  for (let i = 0; i < formants.length; i += 3) {
    const b = filt(k, 'bandpass', formants[i], formants[i + 1], gn(k, formants[i + 2], out));
    mix.connect(b);
    fs.push(b);
  }
  const o = k.ctx.createOscillator();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(f0 * contour[1], t);
  for (let i = 2; i < contour.length; i += 2) o.frequency.linearRampToValueAtTime(f0 * contour[i + 1], t + contour[i]);
  o.connect(mix);
  o.start(t);
  o.stop(end);
  const v = lfo(k, 5 + k.rng() * 2, f0 * vib, o.frequency, t);
  v.stop(end);
  if (breath > 0) noise(k, 'white', t, end - t, gn(k, breath, mix));
  return fs;
}

// ---------------------------------------------------------------------------------------------
// Gunshots. Layers: supersonic N-wave (rifle/dmr), crack, falling-band blast, body, sub thump,
// mechanism clicks, rumble tail and slap-back echo train — summed into a tanh soft clipper.
// ---------------------------------------------------------------------------------------------
const GUN = {
  // cr*: crack (white HP), bh*: high blast band (white BP sweep), bl*: low blast band (pink BP sweep),
  // th*: sub thump, mk: mechanism clicks [dt, level, ...], ta*: rumble tail (pink 110 Hz..taF), ec: echoes.
  pistol: { lvl: 0.74, drive: 2.4, pre: 0.4, nw: 0, crF: 2500, crA: 1.6, crD: 0.004,
    bhF0: 2600, bhF1: 900, bhA: 3.2, bhD: 0.028, blF0: 900, blF1: 320, blA: 2.8, blD: 0.04, blT: 0.08,
    thF0: 150, thF1: 55, thT: 0.09, thA: 0.45, thD: 0.03, mkF: 3300, mk: [0.042, 0.5, 0.07, 0.35],
    taF: 900, taA: 0.9, taH: 0.015, taD: 0.15, ecF: 700, ec: [0.085, 0.6, 0.19, 0.36, 0.33, 0.2], range: 1250 },
  smg: { lvl: 0.62, drive: 2.2, pre: 0.4, nw: 0, crF: 3000, crA: 1.5, crD: 0.003,
    bhF0: 3000, bhF1: 1200, bhA: 3, bhD: 0.018, blF0: 1100, blF1: 450, blA: 2, blD: 0.025, blT: 0.05,
    thF0: 170, thF1: 75, thT: 0.06, thA: 0.3, thD: 0.02, mkF: 3800, mk: [0.026, 0.5],
    taF: 1000, taA: 0.6, taH: 0.005, taD: 0.1, ecF: 750, ec: [0.08, 0.4, 0.18, 0.2], range: 1250 },
  shotgun: { lvl: 0.9, drive: 3, pre: 0.4, nw: 0, crF: 1800, crA: 1.4, crD: 0.006,
    bhF0: 1800, bhF1: 500, bhA: 4.2, bhD: 0.06, blF0: 700, blF1: 180, blA: 3.4, blD: 0.09, blT: 0.16,
    thF0: 105, thF1: 36, thT: 0.2, thA: 0.8, thD: 0.08, mkF: 2600, mk: [],
    taF: 650, taA: 1.4, taH: 0.04, taD: 0.28, ecF: 520, ec: [0.12, 1.1, 0.27, 0.75, 0.48, 0.45, 0.8, 0.24], range: 1400 },
  rifle: { lvl: 0.86, drive: 2.6, pre: 0.4, nw: 1.2, crF: 4000, crA: 2, crD: 0.0035,
    bhF0: 3200, bhF1: 800, bhA: 3.6, bhD: 0.035, blF0: 1000, blF1: 260, blA: 3.2, blD: 0.06, blT: 0.1,
    thF0: 125, thF1: 44, thT: 0.14, thA: 0.55, thD: 0.05, mkF: 2700, mk: [0.05, 0.45, 0.074, 0.35],
    taF: 800, taA: 1.2, taH: 0.03, taD: 0.2, ecF: 620, ec: [0.11, 0.9, 0.24, 0.6, 0.43, 0.36, 0.7, 0.18], range: 1500 },
  dmr: { lvl: 0.92, drive: 2.8, pre: 0.4, nw: 1.8, crF: 4500, crA: 3.2, crD: 0.005,
    bhF0: 3000, bhF1: 700, bhA: 3.8, bhD: 0.045, blF0: 900, blF1: 230, blA: 3.4, blD: 0.075, blT: 0.12,
    thF0: 110, thF1: 38, thT: 0.17, thA: 0.65, thD: 0.065, mkF: 2500, mk: [0.06, 0.4],
    taF: 750, taA: 1.35, taH: 0.04, taD: 0.26, ecF: 580, ec: [0.13, 1, 0.29, 0.7, 0.5, 0.45, 0.82, 0.24], range: 1600 },
};

function shotLen(p) {
  const g = GUN[p.wclass] || GUN.rifle;
  const tail = 0.004 + 0.012 + g.taH + 6.5 * g.taD * 1.1;
  let echo = 0;
  for (let i = 0; i < g.ec.length; i += 2) echo = g.ec[i] * 1.08 + 0.012 + (0.035 + i * 0.012) * 6.5;
  return Math.max(tail, echo, 0.3) + 0.03;
}

function shotSynth(k, out, t, p) {
  const g = GUN[p.wclass] || GUN.rifle, j = jit(k);
  const mix = gn(k, g.lvl, out);
  const pre = gn(k, g.pre, shaper(k, g.drive, mix));
  if (g.nw > 0) { // supersonic snap
    const s = k.ctx.createBufferSource();
    s.buffer = k.nwave;
    s.playbackRate.value = j(1, 0.12);
    s.connect(gn(k, g.nw, filt(k, 'highpass', 900, -3, pre)));
    s.start(t);
  }
  nz(k, 'white', 'highpass', j(g.crF), -3, t, 0.0002, g.crA, j(g.crD), pre);
  const bh = nz(k, 'white', 'bandpass', g.bhF0, 0.6, t, 0.0006, g.bhA, j(g.bhD), pre);
  bh.frequency.setValueAtTime(j(g.bhF0), t);
  bh.frequency.exponentialRampToValueAtTime(j(g.bhF1), t + g.blT);
  const bl = nz(k, 'pink', 'bandpass', g.blF0, 0.7, t, 0.001, g.blA, j(g.blD), pre);
  bl.frequency.setValueAtTime(j(g.blF0), t);
  bl.frequency.exponentialRampToValueAtTime(j(g.blF1), t + g.blT * 1.5);
  tone(k, 'sine', j(g.thF0, 0.04), j(g.thF1, 0.04), g.thT, t, 0.0015, g.thA, j(g.thD), pre);
  for (let i = 0; i < g.mk.length; i += 2) {
    nz(k, 'white', 'bandpass', j(g.mkF, 0.1), 4, t + j(g.mk[i], 0.08), 0.0003, g.mk[i + 1], 0.005, pre);
  }
  const ta = t + 0.004, taD = j(g.taD, 0.1);
  const tg = env(k, pre, ta, 0.012, g.taA, taD, g.taH);
  noise(k, 'pink', ta, tailOf(0.012, taD, g.taH), filt(k, 'lowpass', j(g.taF), -3, filt(k, 'highpass', 110, -3, tg)));
  echoTrain(k, t, g.ec, g.ecF, pre);
}

// ---------------------------------------------------------------------------------------------
// Footsteps: heel + toe events per surface, mode scales level / brightness / attack.
// ---------------------------------------------------------------------------------------------
const STEP_MODE = {
  sneak: { lvl: 0.7, heel: 0.45, br: 0.7, att: 2.2, gr: 0.6, lp: 3400 },
  walk: { lvl: 1, heel: 0.8, br: 0.85, att: 1, gr: 1, lp: 0 },
  sprint: { lvl: 1.55, heel: 1, br: 1.15, att: 0.6, gr: 1.4, lp: 0 },
};
const STEP_LEN = { grass: 0.3, asphalt: 0.26, concrete: 0.24, gravel: 0.3, indoor: 0.3, metal: 0.62, water: 0.5 };

function stepSynth(k, out, t, p) {
  const m = STEP_MODE[p.mode] || STEP_MODE.walk, j = jit(k), r = k.rng;
  const o = gn(k, 0.42 * m.lvl, out);
  const d = m.lp ? filt(k, 'lowpass', m.lp, -3, o) : o;
  const A = m.att, H = m.heel, B = m.br, gr = m.gr;
  const toe = 0.06 + r() * 0.02 * (p.mode === 'sprint' ? 0.5 : 1.4);
  switch (p.surface) {
    case 'grass':
      nz(k, 'brown', 'lowpass', 180, -3, t, 0.004 * A, 0.3 * H, 0.02, d);
      nz(k, 'white', 'bandpass', j(3200, 0.12), 0.7, t + 0.004, 0.012 * A, 0.75 * B, j(0.028), d, 0.012);
      grains(k, 'white', 'bandpass', j(4200, 0.1), 1.2, t, Math.round(6 * gr), 0.09, 0.45 * B, 0.004, d);
      nz(k, 'white', 'bandpass', j(2600, 0.12), 0.8, t + toe, 0.01 * A, 0.4 * B, 0.025, d);
      break;
    case 'asphalt':
      nz(k, 'brown', 'lowpass', j(260), -3, t, 0.002 * A, 0.9 * H, 0.018, d);
      nz(k, 'white', 'bandpass', j(2300, 0.1), 1.1, t + 0.003, 0.003 * A, 0.55 * B, j(0.022), d);
      grains(k, 'white', 'highpass', 4500, -3, t + 0.004, Math.round(4 * gr), 0.03, 0.2 * B, 0.003, d);
      nz(k, 'white', 'bandpass', j(1900, 0.1), 1.4, t + toe, 0.002 * A, 0.32 * B, 0.014, d);
      nz(k, 'brown', 'lowpass', 240, -3, t + toe, 0.002 * A, 0.35 * H, 0.012, d);
      break;
    case 'concrete':
      nz(k, 'brown', 'lowpass', j(330), -3, t, 0.0015 * A, 0.95 * H, 0.016, d);
      nz(k, 'white', 'bandpass', j(2900, 0.1), 2.2, t + 0.001, 0.0008 * A, 0.75 * B, 0.01, d);
      grains(k, 'white', 'highpass', 5000, -3, t + 0.002, Math.round(3 * gr), 0.02, 0.14 * B, 0.003, d);
      nz(k, 'white', 'bandpass', j(3200, 0.1), 2, t + toe, 0.0008 * A, 0.4 * B, 0.009, d);
      nz(k, 'brown', 'lowpass', 300, -3, t + toe, 0.0015 * A, 0.3 * H, 0.012, d);
      break;
    case 'gravel':
      nz(k, 'brown', 'lowpass', 230, -3, t, 0.003 * A, 0.6 * H, 0.02, d);
      grains(k, 'white', 'bandpass', j(3600, 0.1), 0.9, t, Math.round(11 * gr), 0.085, 0.9 * B, 0.0045, d);
      grains(k, 'pink', 'bandpass', j(900, 0.1), 1.2, t, Math.round(6 * gr), 0.07, 0.7, 0.006, d);
      grains(k, 'white', 'bandpass', j(3000, 0.1), 1, t + toe, Math.round(5 * gr), 0.04, 0.55 * B, 0.004, d);
      break;
    case 'indoor':
      nz(k, 'white', 'bandpass', j(480, 0.08), 4.5, t, 0.0008 * A, 1.6 * H, 0.03, d);
      nz(k, 'brown', 'lowpass', 250, -3, t, 0.002 * A, 0.5 * H, 0.02, d);
      nz(k, 'white', 'bandpass', j(2500, 0.1), 1.6, t + 0.001, 0.0006 * A, 0.4 * B, 0.008, d);
      nz(k, 'white', 'bandpass', j(560, 0.08), 4.5, t + toe, 0.0008 * A, 0.7 * H, 0.022, d);
      nz(k, 'white', 'bandpass', 520, 3, t + 0.027, 0.002, 0.3 * H, 0.025, d);
      break;
    case 'metal': {
      const f0 = j(380, 0.1);
      nz(k, 'brown', 'lowpass', 300, -3, t, 0.0015 * A, 0.6 * H, 0.02, d);
      ring(k, f0, [1, 2.32, 4.1, 5.9], [0.09, 0.06, 0.04, 0.025], [0.35, 0.25, 0.16, 0.1], t, 0.75 * B, d);
      nz(k, 'pink', 'bandpass', j(220), 6, t, 0.002 * A, 1.1 * H, 0.05, d);
      nz(k, 'white', 'bandpass', 3600, 3, t, 0.0005 * A, 0.35 * B, 0.006, d);
      ring(k, f0 * 1.07, [1, 2.32, 4.1], [0.07, 0.05, 0.03], [0.35, 0.25, 0.16], t + toe, 0.35 * B, d);
      break;
    }
    case 'water':
    default: {
      if (p.surface !== 'water') { // unknown surface → concrete-like tap
        nz(k, 'brown', 'lowpass', 300, -3, t, 0.0015 * A, 0.9 * H, 0.016, d);
        nz(k, 'white', 'bandpass', 2700, 2, t + 0.001, 0.0008 * A, 0.6 * B, 0.01, d);
        break;
      }
      nz(k, 'white', 'bandpass', j(1500, 0.1), 0.7, t, 0.006 * A, 0.75, 0.06, d);
      nz(k, 'brown', 'lowpass', 520, -3, t, 0.02 * A, 0.6 * H, 0.07, d, 0.02);
      for (let i = 0; i < 3; i++) {
        const f = 900 + r() * 1300;
        tone(k, 'sine', f, f * 1.6, 0.02, t + 0.03 + r() * 0.15, 0.002, (0.12 + r() * 0.13) * B, 0.012, d);
      }
      nz(k, 'white', 'bandpass', j(1900, 0.1), 0.9, t + 0.09, 0.01 * A, 0.35, 0.04, d);
      break;
    }
  }
  if (p.mode === 'sprint') {
    grains(k, 'white', 'bandpass', 5200, 6, t + 0.02, 3, 0.08, 0.35, 0.006, d);
    nz(k, 'pink', 'bandpass', 1500, 0.9, t + 0.01, 0.02, 0.18, 0.03, d);
  }
}

// ---------------------------------------------------------------------------------------------
// Impacts / bullets
// ---------------------------------------------------------------------------------------------
function hitFlesh(k, o, t) {
  const j = jit(k);
  tone(k, 'sine', j(140), j(70), 0.05, t, 0.001, 0.3, 0.025, o);
  nz(k, 'pink', 'bandpass', j(950), 1.1, t, 0.0012, 2.6, j(0.024), o);
  nz(k, 'pink', 'lowpass', j(700), -3, t + 0.002, 0.003, 0.9, j(0.04), o);
  nz(k, 'white', 'bandpass', 3200, 1.2, t, 0.0002, 0.7, 0.004, o);
  const f = nz(k, 'pink', 'bandpass', 1400, 2.5, t + 0.012, 0.006, 1, 0.03, o);
  f.frequency.setValueAtTime(j(1400), t + 0.012);
  f.frequency.exponentialRampToValueAtTime(700, t + 0.08);
}

function hitArmor(k, o, t) {
  const j = jit(k);
  tone(k, 'sine', j(170), j(85), 0.05, t, 0.001, 0.25, 0.03, o);
  nz(k, 'pink', 'bandpass', j(720), 2, t, 0.001, 3, j(0.028), o);
  nz(k, 'white', 'bandpass', j(2300, 0.1), 3, t, 0.0005, 1, 0.011, o);
  grains(k, 'white', 'highpass', 3600, -3, t + 0.004, 5, 0.04, 0.3, 0.004, o);
  nz(k, 'pink', 'lowpass', 400, -3, t, 0.002, 0.5, 0.035, o);
}

function hitHelmet(k, o, t) {
  const j = jit(k);
  tone(k, 'sine', j(190), j(95), 0.04, t, 0.001, 0.45, 0.03, o);
  nz(k, 'white', 'bandpass', j(1900, 0.1), 4, t, 0.0005, 0.9, 0.014, o);
  ring(k, j(2280, 0.08), [1, 1.58, 2.27, 3.05], [0.16, 0.11, 0.075, 0.05], [0.34, 0.22, 0.16, 0.1], t, 1, o);
}

function hitWall(k, o, t) {
  const j = jit(k);
  nz(k, 'white', 'bandpass', j(3100, 0.1), 1.1, t, 0.0003, 1, 0.006, o);
  nz(k, 'brown', 'lowpass', j(520), -3, t, 0.001, 0.65, 0.02, o);
  nz(k, 'pink', 'bandpass', j(1700), 0.8, t, 0.004, 0.4, j(0.06), o);
  grains(k, 'white', 'bandpass', j(4600, 0.1), 2, t + 0.03, 6, 0.22, 0.3, 0.005, o);
}

function ricochet(k, o, t) {
  const j = jit(k), r = k.rng;
  nz(k, 'white', 'highpass', 2600, -3, t, 0.0002, 0.8, 0.003, o);
  const f0 = j(3000, 0.15), f1 = f0 * (0.36 + 0.12 * r()), end = t + tailOf(0.004, 0.1, 0.06);
  const set = (pr) => {
    pr.setValueAtTime(f0 * 0.92, t);
    pr.linearRampToValueAtTime(f0, t + 0.015);
    pr.exponentialRampToValueAtTime(f1, t + 0.32);
  };
  const o1 = k.ctx.createOscillator();
  o1.type = 'triangle';
  set(o1.frequency);
  o1.connect(env(k, o, t, 0.004, 0.42, 0.1, 0.06));
  o1.start(t);
  o1.stop(end);
  lfo(k, 31 + r() * 12, f0 * 0.025, o1.frequency, t).stop(end);
  const bf = nz(k, 'white', 'bandpass', f0, 10, t, 0.004, 0.6, 0.09, o, 0.05);
  set(bf.frequency);
}

function whiz(k, o, t) {
  const j = jit(k);
  const s = k.ctx.createBufferSource();
  s.buffer = k.nwave;
  s.playbackRate.value = j(1, 0.15);
  s.connect(gn(k, 0.9, filt(k, 'highpass', 1500, -3, o)));
  s.start(t);
  const f = nz(k, 'white', 'bandpass', 4800, 1.6, t, 0.018, 0.7, 0.035, o);
  f.frequency.setValueAtTime(j(4800, 0.1), t);
  f.frequency.exponentialRampToValueAtTime(j(1400, 0.1), t + 0.14);
  nz(k, 'pink', 'lowpass', 700, -3, t + 0.004, 0.01, 0.3, 0.03, o);
}

// ---------------------------------------------------------------------------------------------
// Weapon handling
// ---------------------------------------------------------------------------------------------
function dry(k, o, t) {
  const j = jit(k);
  nz(k, 'white', 'bandpass', j(3800, 0.08), 5, t, 0.0003, 1, 0.004, o);
  tone(k, 'sine', j(2600, 0.05), 0, 0, t, 0.0005, 0.12, 0.012, o);
  nz(k, 'white', 'bandpass', j(3000, 0.08), 5, t + j(0.035, 0.1), 0.0003, 0.4, 0.003, o);
}

function reload(k, o, t) {
  const j = jit(k);
  nz(k, 'white', 'bandpass', j(3000), 4, t, 0.0004, 0.7, 0.006, o);
  tone(k, 'sine', j(2900), 0, 0, t, 0.0005, 0.1, 0.02, o);
  nz(k, 'pink', 'bandpass', j(1500), 1.6, t + 0.05, 0.03, 0.35, 0.03, o, 0.06);
  nz(k, 'brown', 'lowpass', 500, -3, t + j(0.2), 0.002, 0.25, 0.02, o);
  const ti = t + j(0.48, 0.04);
  nz(k, 'pink', 'bandpass', j(1100), 2, ti, 0.0008, 0.9, 0.02, o);
  nz(k, 'white', 'bandpass', j(3300), 3, ti, 0.0004, 0.7, 0.006, o);
  tone(k, 'sine', j(210), j(120), 0.03, ti, 0.001, 0.3, 0.02, o);
  nz(k, 'white', 'bandpass', j(3600), 4, ti + 0.055, 0.0003, 0.45, 0.005, o);
}

function reloadDone(k, o, t) {
  const j = jit(k);
  nz(k, 'white', 'bandpass', j(2600), 3, t, 0.0005, 0.7, 0.008, o);
  nz(k, 'pink', 'bandpass', j(1700), 1.2, t, 0.01, 0.35, 0.025, o);
  const ti = t + j(0.1, 0.1);
  nz(k, 'white', 'bandpass', j(1900), 2, ti, 0.0005, 0.9, 0.012, o);
  tone(k, 'sine', j(240), j(150), 0.03, ti, 0.001, 0.35, 0.02, o);
  ring(k, j(3100, 0.05), [1, 1.52], [0.05, 0.035], [0.5, 0.3], ti, 0.15, o);
}

function swap(k, o, t) {
  const j = jit(k);
  nz(k, 'pink', 'bandpass', j(2100), 0.8, t, 0.03, 0.45, 0.04, o, 0.05);
  const ti = t + j(0.16, 0.1);
  nz(k, 'white', 'bandpass', j(2200), 2.2, ti, 0.0005, 0.7, 0.01, o);
  nz(k, 'brown', 'lowpass', 420, -3, ti, 0.002, 0.45, 0.02, o);
  nz(k, 'white', 'bandpass', j(3200), 4, ti + 0.08, 0.0003, 0.4, 0.004, o);
}

// ---------------------------------------------------------------------------------------------
// Characters
// ---------------------------------------------------------------------------------------------
function hurt(k, o, t) {
  const j = jit(k);
  tone(k, 'sine', j(95), j(52), 0.08, t, 0.001, 0.6, 0.05, o);
  nz(k, 'brown', 'lowpass', 320, -3, t, 0.002, 0.5, 0.05, o);
  vox(k, t + 0.01, j(0.12, 0.2), j(125, 0.12), [0, 1.08, 0.05, 1, 0.2, 0.82],
    [650, 6, 1.6, 1080, 8, 1, 2450, 10, 0.45], 0.9, o, 0.3);
}

function death(k, o, t) {
  const j = jit(k), r = k.rng;
  vox(k, t, 0.32, j(108, 0.1), [0, 1.05, 0.08, 1, 0.45, 0.7], [520, 5, 1.6, 860, 7, 0.9, 2300, 10, 0.3], 0.75, o, 0.4);
  const tb = t + j(0.28, 0.1);
  tone(k, 'sine', j(72), j(40), 0.12, tb, 0.002, 0.75, 0.07, o);
  nz(k, 'brown', 'lowpass', 260, -3, tb, 0.003, 0.65, 0.07, o);
  nz(k, 'pink', 'bandpass', 1300, 0.8, tb - 0.06, 0.03, 0.3, 0.06, o);
  grains(k, 'white', 'bandpass', j(3300, 0.1), 3.5, tb + 0.03, 6, 0.3, 0.45, 0.01, o);
  const tc = tb + 0.06 + r() * 0.06;
  ring(k, j(870, 0.1), [1, 1.71, 2.63], [0.12, 0.08, 0.05], [0.4, 0.25, 0.15], tc, 0.5, o);
  nz(k, 'white', 'bandpass', 2000, 3, tc, 0.0005, 0.45, 0.01, o);
}

function heal(k, o, t) {
  const j = jit(k);
  grains(k, 'white', 'bandpass', j(3200), 0.8, t, 12, 0.28, 0.6, 0.006, o);
  const tp = t + j(0.33, 0.05);
  nz(k, 'white', 'bandpass', j(1700), 3, tp, 0.0005, 0.8, 0.008, o);
  tone(k, 'sine', j(650), j(1150), 0.02, tp, 0.001, 0.25, 0.015, o);
  nz(k, 'white', 'bandpass', 3800, 0.8, tp + 0.11, 0.02, 0.35, 0.06, o, 0.12);
  nz(k, 'white', 'bandpass', j(3000), 4, tp + 0.3, 0.0003, 0.45, 0.005, o);
}

function bandage(k, o, t) {
  const j = jit(k);
  grains(k, 'white', 'bandpass', j(2700), 0.9, t, 28, 0.24, 0.7, 0.003, o, 0.75);
  nz(k, 'pink', 'bandpass', j(2000), 0.7, t, 0.02, 0.3, 0.03, o, 0.18);
  nz(k, 'pink', 'bandpass', j(1300), 0.9, t + j(0.32, 0.05), 0.05, 0.4, 0.06, o, 0.12);
}

function voiceAlert(k, o, t) {
  const j = jit(k), r = k.rng;
  const fs = vox(k, t, j(0.2, 0.15), 165 + r() * 70, [0, 0.92, 0.06, 1.12, 0.2, 0.98, 0.3, 0.82],
    [600, 5, 1.6, 1850, 9, 1.1, 2700, 12, 0.6], 0.95, o, 0.12, 0.02);
  fs[0].frequency.setValueAtTime(j(620), t);
  fs[0].frequency.linearRampToValueAtTime(j(420), t + 0.25);
  fs[1].frequency.setValueAtTime(j(1800), t);
  fs[1].frequency.linearRampToValueAtTime(j(2250), t + 0.25);
}

// ---------------------------------------------------------------------------------------------
// Containers / items
// ---------------------------------------------------------------------------------------------
function search(k, o, t) {
  const j = jit(k), r = k.rng;
  const n = 4 + ((r() * 2) | 0);
  for (let i = 0; i < n; i++) {
    nz(k, 'pink', 'bandpass', j(1800, 0.3), 0.9, t + (i / n) * 0.55 + r() * 0.05, 0.015, 0.55, 0.035, o, 0.02);
  }
  for (let i = 0; i < 2; i++) {
    ring(k, j(2400, 0.25), [1, 1.6, 2.4], [0.04, 0.03, 0.02], [0.5, 0.3, 0.2], t + 0.1 + r() * 0.5, 0.3, o);
  }
  nz(k, 'brown', 'lowpass', 400, -3, t + 0.2 + r() * 0.3, 0.002, 0.4, 0.02, o);
}

function openSnd(k, o, t) {
  const j = jit(k);
  nz(k, 'white', 'bandpass', j(2800), 3, t, 0.0004, 0.7, 0.006, o);
  const c = k.ctx.createOscillator();
  c.type = 'sawtooth';
  c.frequency.setValueAtTime(j(48), t + 0.03);
  c.frequency.linearRampToValueAtTime(j(72), t + 0.15);
  c.frequency.linearRampToValueAtTime(j(55), t + 0.3);
  const e = env(k, o, t + 0.03, 0.04, 1, 0.06, 0.14);
  c.connect(filt(k, 'bandpass', j(900), 9, e));
  c.connect(filt(k, 'bandpass', j(1750), 11, gn(k, 0.6, e)));
  c.start(t + 0.03);
  c.stop(t + 0.03 + tailOf(0.04, 0.06, 0.14));
  const tl = t + j(0.24, 0.1);
  nz(k, 'brown', 'lowpass', 380, -3, tl, 0.002, 0.6, 0.03, o);
  nz(k, 'pink', 'bandpass', 900, 2, tl, 0.001, 0.4, 0.02, o);
}

function pickup(k, o, t) {
  const j = jit(k);
  nz(k, 'pink', 'bandpass', j(1700), 0.8, t, 0.008, 0.6, 0.03, o);
  nz(k, 'brown', 'lowpass', 450, -3, t + j(0.05), 0.002, 0.6, 0.02, o);
  grains(k, 'white', 'bandpass', j(3400), 3, t + 0.06, 2, 0.03, 0.3, 0.008, o);
}

function drop(k, o, t) {
  const j = jit(k);
  tone(k, 'sine', j(150), j(70), 0.05, t, 0.001, 0.15, 0.025, o);
  nz(k, 'pink', 'bandpass', j(420), 1, t, 0.001, 1.4, 0.025, o);
  nz(k, 'pink', 'bandpass', j(700), 2, t, 0.001, 1.6, 0.02, o);
  nz(k, 'pink', 'bandpass', j(1500), 1, t, 0.001, 1, 0.015, o);
  const tb = t + j(0.09, 0.15);
  tone(k, 'sine', j(140), j(80), 0.04, tb, 0.001, 0.15, 0.02, o);
  nz(k, 'pink', 'bandpass', j(800), 2, tb, 0.001, 0.5, 0.015, o);
}

function zip(k, o, t) {
  const j = jit(k);
  grains(k, 'white', 'bandpass', j(3300), 1.3, t, 18, 0.3, 0.85, 0.004, o, 0.7);
  nz(k, 'pink', 'bandpass', 2500, 0.7, t, 0.03, 0.15, 0.04, o, 0.22);
}

// ---------------------------------------------------------------------------------------------
// World / extraction
// ---------------------------------------------------------------------------------------------
function extractOpen(k, o, t) {
  const j = jit(k);
  tone(k, 'sine', 92, 52, 0.1, t, 0.002, 0.6, 0.06, o);
  nz(k, 'brown', 'lowpass', 320, -3, t, 0.002, 0.6, 0.06, o);
  nz(k, 'white', 'bandpass', j(1500), 2, t, 0.0005, 0.5, 0.012, o);
  ring(k, j(220, 0.05), [1, 1.58, 2.33], [0.35, 0.25, 0.15], [0.3, 0.2, 0.12], t, 0.6, o);
  const be = filt(k, 'lowpass', 2400, -3, o);
  tone(k, 'square', 880, 0, 0, t + 0.35, 0.004, 0.22, 0.02, be, 0.1);
  tone(k, 'square', 1175, 0, 0, t + 0.58, 0.004, 0.22, 0.03, be, 0.14);
}

function siren(k, o, t) {
  const sh = shaper(k, 1.6, o);
  const lp = filt(k, 'lowpass', 1700, -3, sh);
  const e = env(k, lp, t, 0.35, 0.55, 0.3, 4.6);
  const end = t + tailOf(0.35, 0.3, 4.6);
  const pts = [0, 260, 1.3, 720, 1.8, 720, 2.9, 340, 3.9, 720, 4.3, 720, 5.3, 300];
  for (let v = 0; v < 2; v++) {
    const c = k.ctx.createOscillator();
    c.type = v ? 'square' : 'sawtooth';
    const m = v ? 1.006 : 1;
    c.frequency.setValueAtTime(pts[1] * m, t);
    for (let i = 2; i < pts.length; i += 2) c.frequency.exponentialRampToValueAtTime(pts[i + 1] * m, t + pts[i]);
    c.connect(gn(k, v ? 0.35 : 0.6, e));
    c.start(t);
    c.stop(end);
    lfo(k, 5.2, 6, c.frequency, t).stop(end);
  }
}

function switchSnd(k, o, t) {
  const j = jit(k);
  nz(k, 'white', 'bandpass', j(1400), 2, t, 0.0005, 2, 0.014, o);
  tone(k, 'sine', j(125), j(62), 0.06, t, 0.001, 0.3, 0.045, o);
  nz(k, 'pink', 'lowpass', 500, -3, t, 0.002, 0.5, 0.04, o);
  ring(k, j(610, 0.05), [1, 1.62, 2.4], [0.18, 0.12, 0.08], [0.3, 0.2, 0.12], t, 0.6, o);
  const h = env(k, filt(k, 'lowpass', 600, -3, o), t + 0.08, 0.25, 0.18, 0.12, 0.25);
  const end = t + 0.08 + tailOf(0.25, 0.12, 0.25);
  for (const f of [50, 100]) {
    const c = k.ctx.createOscillator();
    c.type = 'sawtooth';
    c.frequency.value = f;
    c.connect(f === 50 ? h : gn(k, 0.5, h));
    c.start(t + 0.08);
    c.stop(end);
  }
  nz(k, 'white', 'bandpass', 3200, 4, t + 0.42, 0.0003, 0.35, 0.004, o);
}

function doorUnlock(k, o, t) {
  const j = jit(k);
  nz(k, 'white', 'bandpass', j(3500), 2, t, 0.03, 0.25, 0.03, o);
  nz(k, 'white', 'bandpass', j(2800), 4, t + 0.15, 0.0004, 0.6, 0.006, o);
  nz(k, 'white', 'bandpass', j(2900), 4, t + 0.23, 0.0004, 0.5, 0.006, o);
  nz(k, 'pink', 'bandpass', j(950), 2, t + 0.32, 0.04, 0.45, 0.04, o, 0.07);
  const tc = t + 0.47;
  nz(k, 'pink', 'bandpass', j(1500), 3, tc, 0.0008, 0.9, 0.02, o);
  tone(k, 'sine', j(115), j(62), 0.06, tc, 0.001, 0.5, 0.05, o);
  ring(k, j(330, 0.05), [1, 1.7, 2.6], [0.16, 0.11, 0.07], [0.3, 0.2, 0.1], tc, 0.3, o);
}

// The supply case hits the ground, its chain settles, and the hand flare on it catches and burns down to a hiss.
function supply(k, o, t) {
  const j = jit(k);
  tone(k, 'sine', 74, 36, 0.16, t, 0.004, 0.85, 0.12, o);
  nz(k, 'brown', 'lowpass', 240, -3, t, 0.003, 0.9, 0.1, o);
  nz(k, 'pink', 'bandpass', j(620), 1.2, t, 0.001, 0.7, 0.035, o);
  ring(k, j(186, 0.05), [1, 1.53, 2.27, 3.1], [0.4, 0.28, 0.18, 0.1], [0.3, 0.2, 0.14, 0.08], t + 0.01, 0.5, o);
  grains(k, 'white', 'bandpass', j(2300), 5, t + 0.1, 7, 0.42, 0.4, 0.012, o, 1.5);
  const tf = t + 0.62;
  nz(k, 'white', 'bandpass', j(1900), 0.8, tf, 0.012, 0.85, 0.07, o);
  const burn = nz(k, 'pink', 'bandpass', 5200, 0.7, tf + 0.03, 0.16, 0.62, 0.42, o, 0.75);
  burn.frequency.setValueAtTime(5200, tf + 0.03);
  burn.frequency.exponentialRampToValueAtTime(2700, tf + 1.5);
  grains(k, 'white', 'highpass', 3400, -3, tf + 0.12, 16, 1.7, 0.34, 0.006, o);
}

// ---------------------------------------------------------------------------------------------
// UI, extraction feedback and stingers (dry, never muffled)
// ---------------------------------------------------------------------------------------------
// A broken squelch and two short call tones. The answering phrase completes the interval.
function signalCall(k, o, t) {
  nz(k, 'white', 'bandpass', 1860, 1.4, t, 0.008, 0.19, 0.09, o);
  tone(k, 'triangle', 659, 0, 0, t + 0.035, 0.005, 0.34, 0.04, o, 0.035);
  tone(k, 'triangle', 587, 0, 0, t + 0.16, 0.006, 0.3, 0.05, o, 0.08);
}

function signalLock(k, o, t) {
  signalCall(k, o, t);
  tone(k, 'triangle', 880, 0, 0, t + 0.36, 0.006, 0.38, 0.12, o, 0.08);
  tone(k, 'sine', 1320, 0, 0, t + 0.4, 0.01, 0.15, 0.14, o);
}

function extractTick(k, o, t) {
  tone(k, 'sine', 1320, 0, 0, t, 0.002, 0.6, 0.035, o);
  tone(k, 'sine', 2640, 0, 0, t, 0.001, 0.18, 0.015, o);
  nz(k, 'white', 'highpass', 6000, -3, t, 0.0002, 0.08, 0.002, o);
}

function extractDone(k, o, t) {
  tone(k, 'triangle', 784, 0, 0, t, 0.004, 0.5, 0.12, o);
  tone(k, 'sine', 1568, 0, 0, t, 0.004, 0.12, 0.08, o);
  tone(k, 'triangle', 1175, 0, 0, t + 0.11, 0.004, 0.55, 0.22, o);
  tone(k, 'sine', 2350, 0, 0, t + 0.11, 0.004, 0.12, 0.12, o);
  const f = nz(k, 'pink', 'bandpass', 600, 1.2, t, 0.18, 0.25, 0.15, o);
  f.frequency.setValueAtTime(600, t);
  f.frequency.exponentialRampToValueAtTime(2400, t + 0.3);
}

function uiClick(k, o, t) {
  tone(k, 'sine', 1900, 0, 0, t, 0.001, 0.6, 0.01, o);
  nz(k, 'white', 'highpass', 5000, -3, t, 0.0002, 0.25, 0.0015, o);
}

function uiBuy(k, o, t) {
  tone(k, 'triangle', 880, 0, 0, t, 0.002, 0.5, 0.05, o);
  tone(k, 'triangle', 1320, 0, 0, t + 0.065, 0.002, 0.5, 0.08, o);
  tone(k, 'sine', 2640, 0, 0, t + 0.065, 0.002, 0.12, 0.06, o);
}

function uiSell(k, o, t) {
  tone(k, 'sine', 1568, 0, 0, t, 0.002, 0.5, 0.05, o);
  tone(k, 'sine', 2349, 0, 0, t + 0.055, 0.002, 0.5, 0.1, o);
  nz(k, 'white', 'highpass', 6000, -3, t + 0.055, 0.002, 0.1, 0.02, o);
}

function uiError(k, o, t) {
  const lp = filt(k, 'lowpass', 1000, -3, o);
  tone(k, 'square', 196, 0, 0, t, 0.003, 0.5, 0.015, lp, 0.06);
  tone(k, 'square', 185, 0, 0, t + 0.11, 0.003, 0.5, 0.02, lp, 0.07);
}

function bell(k, f, t, pk, d, o) {
  tone(k, 'sine', f, 0, 0, t, 0.002, pk, d, o);
  tone(k, 'sine', f * 2.76, 0, 0, t, 0.001, pk * 0.25, d * 0.3, o);
  tone(k, 'sine', f * 2, 0, 0, t, 0.002, pk * 0.2, d * 0.5, o);
}

function uiTask(k, o, t) {
  bell(k, 587.3, t, 0.45, 0.2, o);
  bell(k, 740, t + 0.09, 0.45, 0.2, o);
  bell(k, 880, t + 0.18, 0.5, 0.2, o);
}

function levelup(k, o, t) {
  const notes = [440, 554.4, 659.3, 880];
  for (let i = 0; i < 4; i++) {
    tone(k, 'triangle', notes[i], 0, 0, t + i * 0.07, 0.003, 0.4, 0.18, o);
    tone(k, 'sine', notes[i] * 2, 0, 0, t + i * 0.07, 0.002, 0.12, 0.1, o);
  }
  for (const f of [880, 1108.7, 1318.5]) tone(k, 'sine', f, 0, 0, t + 0.3, 0.06, 0.2, 0.22, o, 0.18);
  nz(k, 'white', 'highpass', 7000, -3, t + 0.28, 0.25, 0.06, 0.2, o);
}

function kia(k, o, t) {
  tone(k, 'sine', 62, 34, 0.3, t, 0.002, 0.45, 0.2, o);
  nz(k, 'brown', 'lowpass', 220, -3, t, 0.003, 0.3, 0.2, o);
  nz(k, 'pink', 'bandpass', 500, 1, t, 0.002, 1.5, 0.12, o);
  const lp = filt(k, 'lowpass', 1400, -3, null);
  lp.frequency.setValueAtTime(1400, t);
  lp.frequency.exponentialRampToValueAtTime(260, t + 1.6);
  lp.connect(env(k, o, t, 0.04, 0.35, 0.28, 0.25));
  const end = t + tailOf(0.04, 0.28, 0.25);
  for (const f of [73.4, 87.3, 110, 73.9]) {
    const c = k.ctx.createOscillator();
    c.type = 'sawtooth';
    c.frequency.value = f;
    c.connect(lp);
    c.start(t);
    c.stop(end);
  }
  tone(k, 'triangle', 293.7, 220, 0.8, t + 0.25, 0.05, 0.3, 0.22, o, 0.15);
}

function mia(k, o, t) {
  tone(k, 'sine', 293.7, 0, 0, t, 0.3, 0.3, 0.2, o, 0.45);
  tone(k, 'sine', 311.1, 0, 0, t, 0.3, 0.26, 0.2, o, 0.45);
  tone(k, 'sine', 146.8, 0, 0, t, 0.3, 0.2, 0.2, o, 0.45);
  tone(k, 'sawtooth', 146.8, 0, 0, t + 0.05, 0.3, 0.3, 0.2, filt(k, 'lowpass', 600, -3, o), 0.4);
  const f = nz(k, 'pink', 'bandpass', 500, 1.2, t, 0.35, 0.35, 0.2, o, 0.3);
  f.frequency.setValueAtTime(500, t);
  f.frequency.exponentialRampToValueAtTime(1100, t + 0.7);
  f.frequency.exponentialRampToValueAtTime(600, t + 1.5);
}

function survive(k, o, t) {
  const lp = filt(k, 'lowpass', 3200, -3, o);
  const ch = [293.7, 370, 440, 659.3];
  for (let i = 0; i < ch.length; i++) tone(k, 'triangle', ch[i], 0, 0, t + i * 0.05, 0.08, 0.28, 0.22, lp, 0.45);
  tone(k, 'sine', 146.8, 0, 0, t, 0.1, 0.3, 0.22, o, 0.45);
  const f = nz(k, 'pink', 'bandpass', 400, 1.3, t, 0.45, 0.22, 0.2, o);
  f.frequency.setValueAtTime(400, t);
  f.frequency.exponentialRampToValueAtTime(2600, t + 0.6);
}

/** One heartbeat ("lub-dub"). p.i = intensity 0..1 (shortens the gap, adds weight). */
function heartbeat(k, o, t, p) {
  const i = clamp(p.i ?? 0.5, 0, 1), dub = 0.27 - 0.08 * i;
  for (let b = 0; b < 2; b++) {
    const tb = t + b * dub, a = b ? 0.7 : 1;
    tone(k, 'sine', 78, 52, 0.09, tb, 0.008, 0.6 * a, 0.045, o);
    tone(k, 'triangle', 156, 104, 0.09, tb, 0.008, 0.5 * a, 0.035, o);
    tone(k, 'sine', 234, 150, 0.08, tb, 0.006, 0.3 * a, 0.03, o);
    nz(k, 'pink', 'bandpass', 300, 1.6, tb, 0.004, 1.6 * a, 0.028, o);
  }
}

// ---------------------------------------------------------------------------------------------
// Ambient one-shots (distant, sparse)
// ---------------------------------------------------------------------------------------------
function foghorn(k, o, t) {
  const lp = filt(k, 'lowpass', 380, 2, o);
  const e = env(k, lp, t, 0.45, 0.7, 0.25, 1.9);
  const end = t + tailOf(0.45, 0.25, 1.9);
  const f0 = 86 + k.rng() * 10;
  for (const [m, g, type] of [[1, 0.6, 'sawtooth'], [1.007, 0.5, 'sawtooth'], [2.003, 0.18, 'square']]) {
    const c = k.ctx.createOscillator();
    c.type = type;
    c.frequency.setValueAtTime(f0 * m * 0.95, t);
    c.frequency.linearRampToValueAtTime(f0 * m, t + 0.25);
    c.frequency.setValueAtTime(f0 * m, t + 2.1);
    c.frequency.exponentialRampToValueAtTime(f0 * m * 0.78, t + 2.55);
    c.connect(gn(k, g, e));
    c.start(t);
    c.stop(end);
  }
  nz(k, 'pink', 'bandpass', 180, 2, t, 0.45, 0.4, 0.25, lp, 1.9);
}

function gull(k, o, t) {
  const r = k.rng, n = 2 + ((r() * 3) | 0), lp = filt(k, 'lowpass', 2600, -3, o);
  for (let i = 0; i < n; i++) {
    const ti = t + i * (0.3 + r() * 0.12), f = 1000 + r() * 250, end = ti + tailOf(0.02, 0.06, 0.08);
    const c = k.ctx.createOscillator();
    c.type = 'sawtooth';
    c.frequency.setValueAtTime(f, ti);
    c.frequency.linearRampToValueAtTime(f * 1.7, ti + 0.04);
    c.frequency.exponentialRampToValueAtTime(f * 1.2, ti + 0.22);
    const e = env(k, lp, ti, 0.02, 0.5 - i * 0.08, 0.06, 0.08);
    c.connect(filt(k, 'bandpass', 1500, 2.5, e));
    c.connect(filt(k, 'bandpass', 3000, 3, gn(k, 0.5, e)));
    c.start(ti);
    c.stop(end);
  }
}

function creak(k, o, t) {
  const r = k.rng, c = k.ctx.createOscillator(), end = t + tailOf(0.2, 0.25, 0.7);
  c.type = 'sawtooth';
  const f = 24 + r() * 8;
  c.frequency.setValueAtTime(f, t);
  c.frequency.linearRampToValueAtTime(f * 1.7, t + 0.35);
  c.frequency.linearRampToValueAtTime(f * 1.2, t + 0.7);
  c.frequency.linearRampToValueAtTime(f * 2, t + 1.0);
  c.frequency.linearRampToValueAtTime(f * 0.9, t + 1.3);
  const e = env(k, o, t, 0.2, 1, 0.25, 0.7);
  c.connect(filt(k, 'bandpass', 640 + r() * 120, 14, e));
  c.connect(filt(k, 'bandpass', 1430 + r() * 200, 16, gn(k, 0.6, e)));
  c.connect(filt(k, 'bandpass', 2900, 18, gn(k, 0.25, e)));
  c.start(t);
  c.stop(end);
}

function clank(k, o, t) {
  const j = jit(k), lp = filt(k, 'lowpass', 1000, -3, o);
  ring(k, j(131, 0.1), [1, 1.61, 2.64, 4.03], [0.5, 0.38, 0.28, 0.2], [0.45, 0.3, 0.2, 0.12], t, 1, lp, 0.002);
  nz(k, 'brown', 'lowpass', 260, -3, t, 0.003, 0.5, 0.08, lp);
}

function buoyBell(k, o, t) {
  const j = jit(k), lp = filt(k, 'lowpass', 1800, -3, o), f = j(523, 0.04);
  for (const dt of [0, 1.1 + k.rng() * 0.5]) {
    ring(k, f, [1, 2, 2.4, 2.98, 4.2], [0.55, 0.4, 0.3, 0.25, 0.15], [0.35, 0.18, 0.22, 0.15, 0.08], t + dt, 1, lp, 0.002);
  }
}

function drip(k, o, t) {
  const j = jit(k), f = j(1700, 0.15);
  tone(k, 'sine', f, f * 0.55, 0.03, t, 0.001, 0.5, 0.02, o);
  tone(k, 'sine', f * 0.9, f * 0.5, 0.03, t + 0.21, 0.001, 0.12, 0.02, o);
}

/** Ears that ring after a blast: high partials that beat against each other and fade for seconds. */
function earRing(k, o, t) {
  for (const [f, a] of [[3480, 1], [3493, 0.8], [5230, 0.3], [2215, 0.25]]) tone(k, 'sine', f, f * 0.996, 3.3, t, 0.03, a, 0.85, o, 0.35);
}

// ---------------------------------------------------------------------------------------------
// Registry.
// cat: 'sfx' (world: positional, muffle-able, reverb send) | 'ui' (dry, never muffled) | 'amb'.
// lvl: output gain. len: max length (s; number or fn(p)). peak: nominal peak (voice limiter).
// tau: loudness decay constant (limiter). range/r0/ff: distance model (audible range px,
// -6 dB-ish distance, far cutoff Hz). send: reverb send at d=0. pj/vj: pitch/volume jitter.
// bake: variants pre-rendered by the live engine (0 = always live).
// ---------------------------------------------------------------------------------------------
const SFX = { cat: 'sfx', lvl: 1, peak: 0.4, tau: 0.12, range: 600, r0: 200, ff: 500, send: 0.15, pj: 0.04, vj: 0.1, bake: 0 };
const UI = { cat: 'ui', lvl: 1, peak: 0.2, tau: 0.1, pj: 0.01, vj: 0.04, bake: 0, send: 0 };
const def = (base, o) => Object.assign({}, base, o);

const SOUNDS = {
  shot: def(SFX, { synth: shotSynth, len: shotLen, peak: 0.8, tau: 0.25, range: 1400, r0: 380, ff: 230, send: 0.32, pj: 0.035, bake: 3 }),
  step: def(SFX, { synth: stepSynth, len: (p) => STEP_LEN[p.surface] || 0.3, lvl: 0.75, peak: 0.2, tau: 0.06, range: 300, r0: 110, ff: 900, send: 0.04, pj: 0.06, vj: 0.15, bake: 2 }),
  hit_flesh: def(SFX, { synth: hitFlesh, len: 0.32, lvl: 0.55, peak: 0.45, bake: 3 }),
  hit_armor: def(SFX, { synth: hitArmor, len: 0.32, lvl: 0.5, peak: 0.45, bake: 3 }),
  hit_helmet: def(SFX, { synth: hitHelmet, len: 1.15, lvl: 0.5, peak: 0.4, tau: 0.15, bake: 2 }),
  hit_wall: def(SFX, { synth: hitWall, len: 0.7, lvl: 0.45, peak: 0.35, bake: 3 }),
  ricochet: def(SFX, { synth: ricochet, len: 0.8, lvl: 0.42, peak: 0.3, tau: 0.2, pj: 0.08, bake: 2 }),
  whiz: def(SFX, { synth: whiz, len: 0.4, lvl: 0.5, peak: 0.4, range: 380, r0: 150, ff: 1500, send: 0.04, pj: 0.07, bake: 3 }),
  dry: def(SFX, { synth: dry, len: 0.12, lvl: 0.4, peak: 0.3, range: 400, r0: 120, send: 0.05, bake: 2 }),
  reload: def(SFX, { synth: reload, len: 0.75, lvl: 0.45, peak: 0.3, tau: 0.25, range: 450, r0: 140, send: 0.06, bake: 2 }),
  reload_done: def(SFX, { synth: reloadDone, len: 0.5, lvl: 0.45, peak: 0.3, range: 450, r0: 140, send: 0.06, bake: 2 }),
  swap: def(SFX, { synth: swap, len: 0.5, lvl: 0.4, peak: 0.25, range: 400, r0: 120, send: 0.05, bake: 2 }),
  hurt: def(SFX, { synth: hurt, len: 0.55, lvl: 0.5, peak: 0.45, tau: 0.2, range: 700, r0: 220, bake: 2 }),
  death: def(SFX, { synth: death, len: 1.3, lvl: 0.55, peak: 0.45, tau: 0.4, range: 800, r0: 240, bake: 2 }),
  heal: def(SFX, { synth: heal, len: 1.05, lvl: 0.4, peak: 0.25, tau: 0.3, range: 400, r0: 120, send: 0.05, bake: 1 }),
  bandage: def(SFX, { synth: bandage, len: 0.85, lvl: 0.4, peak: 0.25, tau: 0.3, range: 400, r0: 120, send: 0.05, bake: 2 }),
  search: def(SFX, { synth: search, len: 0.95, lvl: 0.4, peak: 0.25, tau: 0.3, range: 450, r0: 150, send: 0.06, bake: 2 }),
  open: def(SFX, { synth: openSnd, len: 0.62, lvl: 0.45, peak: 0.3, range: 450, r0: 150, send: 0.06, bake: 2 }),
  pickup: def(SFX, { synth: pickup, len: 0.32, lvl: 0.4, peak: 0.25, range: 350, r0: 120, send: 0.04, bake: 3 }),
  drop: def(SFX, { synth: drop, len: 0.4, lvl: 0.45, peak: 0.3, range: 400, r0: 130, send: 0.05, bake: 3 }),
  zip: def(SFX, { synth: zip, len: 0.6, lvl: 0.35, peak: 0.22, range: 300, r0: 100, send: 0.03, bake: 2 }),
  extract_tick: def(UI, { synth: extractTick, len: 0.3, lvl: 0.35, peak: 0.2 }),
  signal: def(UI, { synth: signalCall, len: 0.65, lvl: 0.36, peak: 0.19 }),
  signal_lock: def(UI, { synth: signalLock, len: 1.35, lvl: 0.4, peak: 0.22 }),
  extract_done: def(UI, { synth: extractDone, len: 1.75, lvl: 0.35, peak: 0.25, tau: 0.4 }),
  extract_open: def(SFX, { synth: extractOpen, len: 2.5, lvl: 0.5, peak: 0.4, tau: 0.5, range: 1800, r0: 500, ff: 350, send: 0.35, pj: 0.01, bake: 1 }),
  siren: def(SFX, { synth: siren, len: 7.2, lvl: 0.3, peak: 0.3, tau: 3, range: 3200, r0: 900, ff: 350, send: 0.45, pj: 0.01, vj: 0.02 }),
  supply: def(SFX, { synth: supply, len: 3.6, lvl: 0.4, peak: 0.5, tau: 0.9, range: 2600, r0: 700, ff: 300, send: 0.4, pj: 0.01, vj: 0.02 }),
  switch: def(SFX, { synth: switchSnd, len: 1.4, lvl: 0.5, peak: 0.4, tau: 0.3, range: 900, r0: 280, send: 0.25, bake: 1 }),
  door_unlock: def(SFX, { synth: doorUnlock, len: 1.55, lvl: 0.5, peak: 0.4, tau: 0.3, range: 900, r0: 280, send: 0.25, bake: 1 }),
  voice_alert: def(SFX, { synth: voiceAlert, len: 0.6, lvl: 0.55, peak: 0.45, tau: 0.25, range: 1000, r0: 300, ff: 400, send: 0.25, pj: 0.05, bake: 3 }),
  ui_click: def(UI, { synth: uiClick, len: 0.08, lvl: 0.22, peak: 0.13, tau: 0.03 }),
  ui_buy: def(UI, { synth: uiBuy, len: 0.65, lvl: 0.25, peak: 0.18 }),
  ui_sell: def(UI, { synth: uiSell, len: 0.75, lvl: 0.25, peak: 0.18 }),
  ui_error: def(UI, { synth: uiError, len: 0.35, lvl: 0.18, peak: 0.13 }),
  ui_task: def(UI, { synth: uiTask, len: 1.55, lvl: 0.25, peak: 0.18, tau: 0.3 }),
  levelup: def(UI, { synth: levelup, len: 2, lvl: 0.32, peak: 0.35, tau: 0.8, pj: 0, vj: 0 }),
  kia: def(UI, { synth: kia, len: 2.15, lvl: 0.5, peak: 0.5, tau: 1, pj: 0, vj: 0 }),
  mia: def(UI, { synth: mia, len: 2.1, lvl: 0.45, peak: 0.35, tau: 1, pj: 0, vj: 0 }),
  survive: def(UI, { synth: survive, len: 2.15, lvl: 0.38, peak: 0.4, tau: 1, pj: 0, vj: 0 }),
  ear_ring: def(UI, { synth: earRing, len: 3.9, lvl: 0.05, peak: 0.05, tau: 1.2, pj: 0.02 }),
  heartbeat: def(UI, { synth: heartbeat, len: 0.65, lvl: 0.32, peak: 0.2, tau: 0.15, pj: 0.02 }),
  amb_foghorn: def(SFX, { cat: 'amb', synth: foghorn, len: 4.05, lvl: 0.3, peak: 0.2 }),
  amb_gull: def(SFX, { cat: 'amb', synth: gull, len: 1.8, lvl: 0.12, peak: 0.1 }),
  amb_creak: def(SFX, { cat: 'amb', synth: creak, len: 2.6, lvl: 0.2, peak: 0.1 }),
  amb_clank: def(SFX, { cat: 'amb', synth: clank, len: 3.5, lvl: 0.16, peak: 0.12 }),
  amb_bell: def(SFX, { cat: 'amb', synth: buoyBell, len: 5.4, lvl: 0.07, peak: 0.06 }),
  amb_drip: def(SFX, { cat: 'amb', synth: drip, len: 0.4, lvl: 0.1, peak: 0.06 }),
};

const lenOf = (S, p) => (typeof S.len === 'function' ? S.len(p) : S.len);

// Pre-built variant keys (no string building in the hot path).
const STEP_KEY = {};
for (const s of SURFACES) { STEP_KEY[s] = {}; for (const m of STEP_MODES) STEP_KEY[s][m] = s + '/' + m; }

/** Normalise play opts into synth params (writes into `out`, allocation-free). Returns the bake key. */
function normParams(name, o, out) {
  out.wclass = 'rifle'; out.surface = 'concrete'; out.mode = 'walk'; out.i = 0.5;
  if (name === 'shot') {
    const w = o && o.wclass;
    out.wclass = hasOwn(GUN, w) ? w : 'rifle';
    return out.wclass;
  }
  if (name === 'step') {
    let s = o && o.surface;
    if (!hasOwn(STEP_KEY, s)) s = hasOwn(SURF_ALIAS, s) ? SURF_ALIAS[s] : 'concrete';
    const m = o && hasOwn(STEP_MODE, o.mode) ? o.mode : 'walk';
    out.surface = s; out.mode = m;
    return STEP_KEY[s][m];
  }
  if (name === 'heartbeat' && o && Number.isFinite(o.i)) out.i = clamp(o.i, 0, 1);
  return '';
}

/** Every param variant worth rendering for a sound (for tests and baking). */
export function soundVariants(name) {
  if (name === 'shot') return WCLASSES.map((w) => ({ wclass: w }));
  if (name === 'step') {
    const r = [];
    for (const s of SURFACES) for (const m of STEP_MODES) r.push({ surface: s, mode: m });
    return r;
  }
  if (name === 'heartbeat') return [{ i: 0.2 }, { i: 1 }];
  return hasOwn(SOUNDS, name) ? [{}] : [];
}

/** Read-only sound metadata for tools: { cat, len, range, bake, peak }. */
export function soundInfo(name, params) {
  const S = hasOwn(SOUNDS, name) ? SOUNDS[name] : null;
  if (!S) return null;
  const p = {};
  normParams(name, params || {}, p);
  const range = name === 'shot' ? GUN[p.wclass].range : S.range;
  return { cat: S.cat, len: lenOf(S, p), range: range || 0, bake: S.bake, peak: S.peak };
}

/** Build a sound into `dest` at time t (applies the sound's output level). Shared by bake/live/tests. */
function synthInto(k, name, dest, t, p) {
  const S = SOUNDS[name];
  S.synth(k, S.lvl !== 1 ? gn(k, S.lvl, dest) : dest, t, p);
}

/** Promise wrapper for OfflineAudioContext.startRendering (also handles the old callback-only API). */
function renderOffline(octx) {
  return new Promise((resolve, reject) => {
    let done = false;
    const fin = (b) => { if (!done) { done = true; resolve(b); } };
    octx.oncomplete = (e) => fin(e.renderedBuffer);
    try {
      const pr = octx.startRendering();
      if (pr && pr.then) pr.then(fin, (e) => { if (!done) { done = true; reject(e); } });
    } catch (e) { reject(e); }
  });
}

// ---------------------------------------------------------------------------------------------
// Harbour slap-back impulse response: discrete early reflections + short, dull diffuse tail.
// ---------------------------------------------------------------------------------------------
function makeIR(ctx, rng) {
  const sr = ctx.sampleRate, len = Math.round(sr * 1.3), buf = ctx.createBuffer(2, len, sr);
  const taps = [0.019, 0.5, 0.047, 0.38, 0.083, 0.44, 0.121, 0.3, 0.176, 0.26, 0.239, 0.2, 0.318, 0.16, 0.412, 0.1, 0.53, 0.06];
  for (let ch = 0; ch < 2; ch++) {
    const y = new Float32Array(len);
    let lp = 0, a = 0;
    const s0 = Math.round(sr * 0.025), dec = Math.exp(-1 / (0.32 * sr)), ramp = 1 / (0.04 * sr);
    let e = 0.5 * Math.exp(-0.025 / 0.32);
    for (let i = s0; i < len; i++) {
      if (((i - s0) & 31) === 0) a = 1 - Math.exp(-2 * Math.PI * (3200 * Math.exp(-i / sr * 1.6) + 500) / sr);
      lp += a * ((rng() * 2 - 1) - lp);
      y[i] = lp * e * Math.min(1, (i - s0) * ramp);
      e *= dec;
    }
    for (let q = 0; q < taps.length; q += 2) {
      const i0 = Math.round(taps[q] * (1 + (ch ? 0.11 : -0.07) + (rng() - 0.5) * 0.06) * sr);
      const n = Math.round(sr * 0.004), sg = rng() < 0.5 ? -1 : 1, dull = 0.25 + 0.6 * (1 - q / taps.length);
      let s = 0;
      for (let i = 0; i < n && i0 + i < len; i++) {
        s += dull * ((rng() * 2 - 1) - s);
        y[i0 + i] += sg * taps[q + 1] * s * Math.exp(-i / (n * 0.35)) * 1.6;
      }
    }
    let en = 0;
    for (let i = 0; i < len; i++) en += y[i] * y[i];
    const g = en > 0 ? 1 / Math.sqrt(en) : 1;
    for (let i = 0; i < len; i++) y[i] *= g;
    fillBuffer(buf, y, ch);
  }
  return buf;
}

// ---------------------------------------------------------------------------------------------
// Engine (one per context: the live AudioContext, or an OfflineAudioContext in tests)
// ---------------------------------------------------------------------------------------------
const FNEAR = 18000;
/** Bake sample rate cap: 16 kHz bandwidth is plenty for game sfx and saves a third of the memory. */
const BAKE_SR = 32000;
const LOOKAHEAD = 0.3;
const TICK_MS = 100;
const EMPTY = Object.freeze({});
const AMB_CFG = {
  // loop: recorded bed · ev: [name, min interval, max interval, first min, first max] (s)
  port: { loop: 'amb.port', ev: [['amb_foghorn', 40, 90, 14, 30], ['amb_gull', 22, 55, 6, 18], ['amb_creak', 14, 38, 4, 12],
    ['amb_clank', 25, 60, 9, 25], ['amb_bell', 35, 80, 18, 40], ['amb.gust', 30, 75, 20, 45], ['amb.distant_shots', 50, 150, 35, 90]], evLp: 0, evGain: 1 },
  refinery: { loop: 'amb.refinery', ev: [['amb.pipe', 16, 42, 5, 14], ['amb_clank', 22, 55, 9, 22], ['amb_drip', 12, 34, 4, 12],
    ['amb.gust', 30, 80, 18, 40], ['amb_creak', 35, 80, 20, 45], ['amb.distant_shots', 50, 150, 35, 90]], evLp: 0, evGain: 1 },
  shipyard: { loop: 'amb.shipyard', ev: [['amb_creak', 12, 34, 4, 12], ['amb_clank', 20, 50, 8, 20], ['amb_drip', 12, 30, 5, 12],
    ['amb_foghorn', 55, 120, 25, 50], ['amb.thunder', 80, 200, 45, 110], ['amb.gust', 35, 80, 18, 40], ['amb.distant_shots', 60, 160, 40, 100]], evLp: 0, evGain: 1 },
  cape: { loop: 'amb.port', ev: [['amb_foghorn', 28, 65, 8, 20], ['amb.gust', 18, 45, 6, 16], ['amb_gull', 26, 60, 10, 24],
    ['amb_bell', 38, 85, 18, 40], ['amb.thunder', 70, 180, 35, 90], ['amb_drip', 14, 34, 6, 15], ['amb.distant_shots', 55, 150, 35, 90]], evLp: 0, evGain: 1 },
  hub: { loop: 'amb.indoor', ev: [['amb_drip', 5, 14, 2, 6], ['amb_creak', 30, 70, 12, 30], ['amb_foghorn', 70, 140, 25, 60]], evLp: 450, evGain: 0.6 },
};
/** A new shot of the same gun within this time belongs to the burst (s): its reflections are already sounding. */
const BURST = 0.25;
/** Level of the rain in the open: as loud as the bed of the harbour (tools/audiotest.html measures both). */
const RAIN_GAIN = 0.13;
/** What the hands do with a gun: it sounds as heavy as the gun is. */
const HAND_WORK = new Set(['dry', 'swap', 'jam', 'unjam', 'reload']);
const sstep = (x, a, b) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const GROUND = { grass: 'soft', gravel: 'soft', water: '', metal: 'metal' };
/** Final ceiling: straight up to 0.8, then rounded, never above 0.98. Catches what the limiter lets through. */
const CEILING = (() => {
  const n = 4097, y = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1, a = Math.abs(x);
    y[i] = Math.sign(x) * (a <= 0.8 ? a : 0.8 + 0.18 * Math.tanh((a - 0.8) / 0.18));
  }
  return y;
})();

let _warned = 0;
function warn(e) {
  if (_warned++ < 5) { try { console.warn('[audio] ' + (e && e.message ? e.message : e)); } catch (_) { /* ignore */ } }
}
const num = (x) => (typeof x === 'number' ? x : typeof x === 'string' && x.trim() !== '' ? Number(x) : NaN);
/** The weather: a sound with reach 0.7 (rain) is as faint at 7 m as it would be at 10 in light fog. */
const reachOf = (o) => (o.reach > 0 ? clamp(o.reach, 0.1, 2) : 1);

function onVoiceEnded() {
  // `this` is the source node that carried the voice; tear down its per-voice nodes.
  const s = this;
  try {
    s.disconnect();
    if (s.__vg) s.__vg.disconnect();
    if (s.__lp) s.__lp.disconnect();
    if (s.__pn) s.__pn.disconnect();
    if (s.__sg) s.__sg.disconnect();
  } catch (_) { /* ignore */ }
  s.__vg = s.__lp = s.__pn = s.__sg = null;
  s.onended = null;
}

function setP(param, v, t, tc) {
  if (tc > 0) { param.cancelScheduledValues(t); param.setTargetAtTime(v, t, tc); } else param.value = v;
}

/** Bake jobs in priority order (shots, steps, impacts, rest), split into chunks of <= ~10 segments. */
function bakeGroups() {
  const groups = [[], [], [], []];
  for (const name of Object.keys(SOUNDS)) {
    const S = SOUNDS[name];
    if (!S.bake) continue;
    const g = name === 'shot' ? 0 : name === 'step' ? 1 : name.startsWith('hit_') || name === 'whiz' || name === 'ricochet' ? 2 : 3;
    for (const v of soundVariants(name)) {
      const p = {}, key = normParams(name, v, p);
      const n = name === 'shot' && (p.wclass === 'shotgun' || p.wclass === 'dmr') ? 2 : S.bake;
      groups[g].push({ name, key, p, n });
    }
  }
  const out = [];
  for (const g of groups) {
    let cur = [], segs = 0;
    for (const j of g) {
      if (segs + j.n > 10 && cur.length) { out.push(cur); cur = []; segs = 0; }
      cur.push(j);
      segs += j.n;
    }
    if (cur.length) out.push(cur);
  }
  return out;
}

class Engine {
  /**
   * @param {BaseAudioContext} ctx
   * @param {{seed?:number, offline?:boolean, horizon?:number, samples?:boolean}} [opt] horizon = offline render length (s) · samples: false = synthesis only
   */
  constructor(ctx, opt = {}) {
    this.ctx = ctx;
    this.offline = !!opt.offline;
    this.horizon = opt.horizon || 0;
    this.rng = makeRng(opt.seed ?? 1);
    this.lastVar = new Map(); // the variant each cue played last
    const k = this.kit = makeKit(ctx, this.rng, true); // buffers filled by _ready() (deferred for the live engine)
    this.hasPan = typeof ctx.createStereoPanner === 'function';
    this.lx = 0; this.ly = 0;
    this.baked = Object.create(null);
    this.bk = { running: false, done: false, count: 0, failed: 0, ms: 0, bytes: 0 };
    this.samples = opt.samples !== false; // use the recorded banks as far as they are loaded
    this.indoor = false;        // listener under a roof: other reflections
    this.tide = 0;              // the deadly fog, 0..1
    this.rain = 0;              // how hard it rains, 0..1
    this.ground = 'concrete';   // what the player last stepped on: brass falls on it
    this.tails = new Map();     // reflections per gun: { t, slot, id }
    this.bodies = new Map();    // last round of each gun: { t, v: [[slot, id], …] }
    this.warm = '';             // the voice that was made ready for the player
    this.heard = new Set();     // voices (and layers) that are ready or on the list
    this.todo = [];             // buffers of voices still to be made: [voice, layer, variant]
    this.loops = new Map();     // key → running loop
    this.Q = { gain: 0, fc: 0, pan: 0, u: 0, d: 0, own: true };
    this.stats = { played: 0, dropped: 0, stolen: 0, culled: 0, maxVoices: 0, beats: 0 };
    this.vol = { master: 0.9, sfx: 1, amb: 0.8, music: 0.6 };
    this.muffle = 0;
    this.hb = 0; this.hbNext = 0;
    this.amb = null;
    this.mus = null;            // { kind, id, player, at }
    this.tune = HUB_TUNES[0];
    this.stinger = 0;           // end of the last survive / kia / mia sound: the debrief music waits for it
    this.timer = 0;
    this.P = { wclass: 'rifle', surface: 'concrete', mode: 'walk', i: 0.5 };
    // Master: peak limiter → destination.
    const L = this.limiter = ctx.createDynamicsCompressor();
    L.threshold.value = -6; L.knee.value = 6; L.ratio.value = 10; L.attack.value = 0.002; L.release.value = 0.2;
    const ceil = ctx.createWaveShaper();
    ceil.curve = CEILING;
    ceil.connect(ctx.destination);
    L.connect(ceil);
    this.master = gn(k, 1, L);
    this.sfxOut = gn(k, 1, this.master);
    this.muf = filt(k, 'lowpass', k.nyq * 0.92, -3, this.sfxOut);
    this.sfxIn = gn(k, 1, this.muf);
    this.uiBus = gn(k, 1, this.master);
    // Guns share a compressor: automatic fire stays dense and does not push everything else into the limiter.
    const C = ctx.createDynamicsCompressor();
    C.threshold.value = -17; C.knee.value = 10; C.ratio.value = 3.5; C.attack.value = 0.006; C.release.value = 0.14;
    C.connect(gn(k, 0.87, this.sfxIn)); // takes back the make-up gain the node adds by itself
    this.gunIn = gn(k, 1, C);
    this.duck = gn(k, 1, this.master);
    this.ambBus = gn(k, 1, this.duck);
    this.musicBus = gn(k, 1, this.duck);
    this.revIn = null;
    this.conv = null;
    try {
      const cv = this.conv = ctx.createConvolver();
      cv.normalize = false;
      cv.connect(gn(k, 0.6, this.sfxIn));
      this.revIn = gn(k, 1, cv);
    } catch (e) { warn(e); }
    this.slots = [];
    for (let i = 0; i < MAX_VOICES; i++) this.slots.push({ busy: false, id: 0, group: '', t0: 0, end: 0, base: 0, tau: 0.1, vg: null, src: null, own: true });
    this._applyVolumes(0);
    if (this.offline) this._ready();
  }

  /** Build noise buffers and the reverb IR (once). Deferred after init(); forced by the first use. */
  _ready() {
    if (this.kit.ready) return;
    fillKit(this.kit);
    if (this.conv) { try { this.conv.buffer = makeIR(this.ctx, makeRng(0x51ab)); } catch (e) { warn(e); } }
  }

  _applyVolumes(tc = 0.03) {
    const t = this.ctx.currentTime, v = this.vol, sq = (x) => x * x;
    setP(this.master.gain, sq(v.master), t, tc);
    setP(this.sfxOut.gain, sq(v.sfx) * (1 - 0.3 * this.muffle), t, tc);
    setP(this.uiBus.gain, sq(v.sfx), t, tc);
    setP(this.ambBus.gain, sq(v.amb), t, tc);
    setP(this.musicBus.gain, sq(v.music), t, tc);
  }

  setVolumes(o) {
    if (!o || typeof o !== 'object') return;
    const m = num(o.master !== undefined ? o.master : o.vol), s = num(o.sfx), a = num(o.amb), mu = num(o.music);
    if (Number.isFinite(m)) this.vol.master = clamp(m, 0, 1);
    if (Number.isFinite(s)) this.vol.sfx = clamp(s, 0, 1);
    if (Number.isFinite(a)) this.vol.amb = clamp(a, 0, 1);
    if (Number.isFinite(mu)) this.vol.music = clamp(mu, 0, 1);
    this._applyVolumes(this.offline ? 0 : 0.03);
  }

  setListener(x, y) {
    x = num(x); y = num(y);
    if (Number.isFinite(x) && Number.isFinite(y)) { this.lx = x; this.ly = y; }
  }

  setMuffle(m) {
    m = num(m);
    this.muffle = Number.isFinite(m) ? clamp(m, 0, 1) : 0;
    const top = this.kit.nyq * 0.92;
    setP(this.muf.frequency, top * Math.pow(650 / top, this.muffle), this.ctx.currentTime, 0.06);
    this._applyVolumes(0.06);
  }

  /** Find a voice slot at time t for a voice of loudness `loud` (steals the quietest, or refuses). */
  _slot(t, loud, group = 'misc', cap = MAX_VOICES) {
    let free = null, quiet = null, qv = Infinity, active = 0, own = 0, first = null, fv = Infinity;
    for (let i = 0; i < this.slots.length; i++) {
      const s = this.slots[i];
      if (s.busy && s.end <= t) { s.busy = false; s.vg = s.src = null; }
      if (!s.busy) { if (!free) free = s; continue; }
      active++;
      const v = s.base * Math.exp(-Math.max(0, t - s.t0) / s.tau);
      if (v < qv) { qv = v; quiet = s; }
      if (s.group === group) { own++; if (v < fv) { fv = v; first = s; } }
    }
    if (own >= cap) { // the family is full: its quietest voice makes room
      if (loud <= fv) return null;
      this._kill(first, t);
      this.stats.stolen++;
      first.group = group;
      return first;
    }
    if (free) {
      free.group = group;
      if (active + 1 > this.stats.maxVoices) this.stats.maxVoices = active + 1;
      return free;
    }
    if (loud <= qv) return null;
    this._kill(quiet, t);
    this.stats.stolen++;
    quiet.group = group;
    return quiet;
  }

  _kill(s, t, fade = 0.02) {
    try {
      const g = s.vg.gain;
      g.cancelScheduledValues(t);
      g.setValueAtTime(g.value, t);
      g.linearRampToValueAtTime(0, t + fade);
      s.src.stop(t + fade + 0.01);
    } catch (_) { /* already stopped */ }
    s.busy = false; s.vg = s.src = null;
  }

  /** Fade out every active voice (scene changes). Ambient and heartbeat are untouched. */
  stopAll() {
    const t = this.ctx.currentTime;
    for (const s of this.slots) if (s.busy) this._kill(s, t);
    for (const L of this.loops.values()) this._endLoop(L, 0.03);
    this.loops.clear();
  }

  activeVoices() {
    const t = this.ctx.currentTime;
    let n = 0;
    for (const s of this.slots) if (s.busy && s.end > t) n++;
    return n;
  }

  play(name, o) {
    if (!hasOwn(SOUNDS, name) && !cueOf(name) && name !== 'explode') return false;
    const ctx = this.ctx;
    if (!this.offline && ctx.state !== 'running') return false;
    if (!this.kit.ready) this._ready();
    if (!o || typeof o !== 'object') o = EMPTY;
    if (o.delay > 0) o = Object.assign({}, o, { when: ctx.currentTime + Math.min(o.delay, 10) });
    if (this.samples) {
      const r = this._playSample(name, o);
      if (r !== null) return r;
    }
    if (!hasOwn(SOUNDS, name)) { // no recording: the synth sound that means the same, or silence
      const q = standIn(name);
      if (!q) return false;
      name = q[0];
      if (q[1]) o = Object.assign({}, o, q[1]);
    }
    if (name === 'shot') { // one of the five guns of the synthesis, tuned to the caliber and the silencer of this one
      const q = voiceFor(o).syn;
      o = Object.assign({}, o, { wclass: q.wclass, rate: (o.rate > 0 ? o.rate : 1) * q.rate, vol: (Number.isFinite(o.vol) ? clamp(o.vol, 0, 4) : 1) * q.vol });
    }
    const S = SOUNDS[name];
    const now = ctx.currentTime, P = this.P;
    const t = Number.isFinite(o.when) && o.when > now ? o.when : now;
    const key = normParams(name, o, P);
    if (name === 'survive' || name === 'kia' || name === 'mia') this.stinger = t + lenOf(S, P);
    const ui = S.cat === 'ui', amb = S.cat === 'amb';
    let gain = Number.isFinite(o.vol) ? clamp(o.vol, 0, 4) : 1, fc = 0, pan = 0, u = 0;
    if (!ui && !amb && Number.isFinite(o.x) && Number.isFinite(o.y)) {
      const dx = o.x - this.lx, dy = o.y - this.ly, d = Math.sqrt(dx * dx + dy * dy) / reachOf(o);
      let range = name === 'shot' ? GUN[P.wclass].range : S.range;
      if (name === 'step') range *= P.mode === 'sprint' ? 1.15 : P.mode === 'sneak' ? 0.6 : 1;
      if (d >= range) { this.stats.culled++; return false; }
      u = d / range;
      const u4 = u * u * u * u;
      gain *= (1 - u4) / (1 + Math.pow(d / S.r0, 1.3));
      fc = FNEAR * Math.pow(S.ff / FNEAR, Math.pow(u, 1.15));
      pan = clamp(dx / 420, -1, 1) * 0.85;
    }
    let send = S.send * (0.35 + 0.9 * u);
    if (o.occluded && !ui) { gain *= 0.5; fc = Math.max(120, (fc || FNEAR) * 0.28); send *= 1.25; }
    gain *= 1 + (this.rng() * 2 - 1) * S.vj;
    if (gain < 0.0015) { this.stats.culled++; return false; }
    const rate = (o.rate > 0 ? clamp(o.rate, 0.25, 4) : 1) * (1 + (this.rng() * 2 - 1) * S.pj);
    const loud = gain * S.peak * (ui ? 4 : 1);
    const slot = this._slot(t, loud);
    if (!slot) { this.stats.dropped++; return false; }
    const k = this.kit, vg = ctx.createGain();
    vg.gain.value = gain;
    let head = vg, lp = null, pn = null, sg = null;
    if (fc > 0 && fc < FNEAR * 0.95) { lp = filt(k, 'lowpass', fc, -3, vg); head = lp; }
    const bus = ui ? this.uiBus : amb ? this.ambBus : this.sfxIn;
    if (pan !== 0 && this.hasPan) {
      pn = ctx.createStereoPanner();
      pn.pan.value = pan;
      vg.connect(pn);
      pn.connect(bus);
    } else vg.connect(bus);
    if (!ui && !amb && this.revIn && send > 0.01) { sg = gn(k, Math.min(send, 1.2), this.revIn); vg.connect(sg); }
    let src, dur;
    const bset = S.bake ? this.baked[name] : null, vars = bset ? bset[key] : null;
    if (vars && vars.length) {
      let vi = (this.rng() * vars.length) | 0;
      if (vars.length > 1 && vi === vars.last) vi = (vi + 1) % vars.length;
      vars.last = vi;
      src = ctx.createBufferSource();
      src.buffer = vars[vi];
      src.playbackRate.value = rate;
      src.connect(head);
      src.start(t);
      dur = vars[vi].duration / rate;
    } else {
      dur = lenOf(S, P);
      synthInto(k, name, head, t, P);
      src = ctx.createBufferSource(); // lifetime marker for cleanup
      src.buffer = k.silent;
      src.loop = true;
      src.connect(head);
      src.start(t);
      src.stop(t + dur);
    }
    src.__vg = vg; src.__lp = lp; src.__pn = pn; src.__sg = sg;
    src.onended = onVoiceEnded;
    slot.busy = true; slot.id++; slot.t0 = t; slot.end = t + dur; slot.base = loud; slot.tau = S.tau; slot.vg = vg; slot.src = src; slot.own = !Number.isFinite(o.x);
    this.stats.played++;
    return true;
  }

  // ---- recorded cues --------------------------------------------------------------------------
  /** Distance, direction and occlusion of a sound into this.Q. @returns {boolean} false = too far away to be heard */
  _place(o, F, range = F.range) {
    const Q = this.Q;
    Q.gain = Number.isFinite(o.vol) ? clamp(o.vol, 0, 4) : 1; Q.fc = 0; Q.pan = 0; Q.u = 0; Q.d = 0; Q.own = true;
    if (Number.isFinite(o.x) && Number.isFinite(o.y)) {
      Q.own = false;
      const dx = o.x - this.lx, dy = o.y - this.ly, d = Math.sqrt(dx * dx + dy * dy) / reachOf(o);
      if (d >= range) { this.stats.culled++; return false; }
      const u = d / range, u2 = u * u;
      Q.d = d; Q.u = u;
      Q.gain *= (1 - u2 * u2) / (1 + Math.pow(d / F.r0, 1.3));
      Q.fc = FNEAR * Math.pow(F.ff / FNEAR, Math.pow(u, 1.15));
      Q.pan = clamp(dx / 420, -1, 1) * 0.85;
    }
    if (o.occluded) { Q.gain *= 0.5; Q.fc = Math.max(150, (Q.fc || FNEAR) * 0.15); }
    return true;
  }

  /**
   * Start one variant of a cue. Place and level come from this.Q; mul: extra gain. V, layer: the voice of a gun and which of its
   * buffers, in place of the plain recording (gunvoice.js; they are made at their level). @returns the voice slot, or null
   */
  _cue(name, t, mul, F, bus, rate = 1, V = null, layer = '') {
    const cue = cueOf(name), Q = this.Q, ctx = this.ctx;
    if (!cue || !bankReady(cue.bank)) return null;
    const g = Q.gain * mul * (V ? 1 : cue.gain) * F.mix * (1 + (this.rng() * 2 - 1) * F.vj);
    if (!(g >= 0.0008)) { this.stats.culled++; return null; }
    const loud = g * (F.group === 'ui' || F.group === 'sting' || F.group === 'wonder' ? 4 : 1);
    const slot = this._slot(t, loud, F.group, F.cap);
    if (!slot) { this.stats.dropped++; return null; }
    const buf = V ? voiced(ctx, V, layer, this._variant(V, layer)) : clip(ctx, cue, pickVariant(cue, this.rng, this.lastVar));
    if (!buf) return null;
    const k = this.kit, vg = ctx.createGain(), src = ctx.createBufferSource();
    vg.gain.value = g;
    let lp = null, pn = null, sg = null;
    if (Q.fc > 0 && Q.fc < FNEAR * 0.95) lp = filt(k, 'lowpass', Q.fc, -3, vg);
    if (Q.pan !== 0 && this.hasPan) {
      pn = ctx.createStereoPanner();
      pn.pan.value = Q.pan;
      vg.connect(pn);
      pn.connect(bus);
    } else vg.connect(bus);
    const send = F.send * (0.35 + 0.9 * Q.u) * (this.indoor ? 1.6 : 1);
    if (this.revIn && send > 0.01 && (bus === this.sfxIn || bus === this.gunIn)) { sg = gn(k, Math.min(send, 1.2), this.revIn); vg.connect(sg); }
    const r = rate * (1 + (this.rng() * 2 - 1) * cue.jitter), dur = buf.duration / r;
    src.buffer = buf;
    src.playbackRate.value = r;
    src.connect(lp || vg);
    src.start(t);
    src.__vg = vg; src.__lp = lp; src.__pn = pn; src.__sg = sg;
    src.onended = onVoiceEnded;
    slot.busy = true; slot.id++; slot.t0 = t; slot.end = t + dur; slot.base = loud; slot.tau = F.tau; slot.vg = vg; slot.src = src; slot.own = Q.own;
    this.stats.played++;
    return slot;
  }

  /** Play a sound from the banks. @returns {boolean|null} null = no recording there (yet): use the synth */
  _playSample(name, o) {
    const now = this.ctx.currentTime, t = Number.isFinite(o.when) && o.when > now ? o.when : now;
    if (name === 'shot') return bankReady('guns') ? this._shot(o, t) : null;
    if (name === 'explode') return bankReady('guns') ? this._explode(o, t) : null;
    normParams(name, o, this.P);
    let c = cueFor(name, o, this.P);
    if (!c || !cueReady(c)) return null;
    const own = !Number.isFinite(o.x), F = familyOf(c), cue = cueOf(c);
    const rate = (o.rate > 0 ? clamp(o.rate, 0.25, 4) : 1) * (o.gun && HAND_WORK.has(c.split('.')[0]) ? voiceFor(o).hand : 1); // a heavy gun is worked with a lower sound
    if (name === 'step' && own) this.ground = this.P.surface;
    if (name === 'whiz' && !o.heavy && this.rng() < 0.35 && cueReady('crack')) c = 'crack'; // some rounds snap, some hiss
    if (cue.bus !== 'sfx') { this.Q.gain = Number.isFinite(o.vol) ? clamp(o.vol, 0, 4) : 1; this.Q.fc = this.Q.pan = this.Q.u = this.Q.d = 0; this.Q.own = true; } else if (!this._place(o, F)) return false;
    if (own && (name === 'swap' || name === 'reload' || F.group === 'heal')) this._cancel('reload', t);
    const bus = cue.bus === 'ui' ? this.uiBus : cue.bus === 'amb' ? this.ambBus : c.startsWith('shot.') ? this.gunIn : this.sfxIn;
    if (name === 'reload_done' && o.time > 0) c = c.replace(/in$/, 'bolt'); // the magazine went in on the way
    const v = this._cue(c, t, 1, F, bus, rate);
    if (!v) return false;
    if (name === 'swap' && own && o.gun) { const V = voiceFor(o); this._warm(V, V.sup ? 'sup' : 'near', true); }   // the gun that is being drawn
    if (name === 'survive' || name === 'kia' || name === 'mia') this.stinger = v.end;
    if (F.group === 'heal' && o.time > 0) this._heal(c, v.end, t + clamp(o.time, 0.5, 20), F, bus, rate);
    if (name === 'reload' && o.time > 0) this._reload(c.slice(0, -4), t, clamp(o.time, 0.6, 10), F, rate);
    if (name === 'reload_done' && !(o.time > 0)) this._cue(c.replace(/in$/, 'bolt'), t + 0.2, 0.9, F, bus, rate);
    if (name === 'step' && own && this.P.mode === 'sprint' && this.rng() < 0.5) this._cue('cloth', t + 0.05, 1, familyOf('cloth'), bus);
    if (F.group === 'wonder' && c !== 'charm') this._duck(t, 0.5, Math.max(0.12, v.end - t - 1.2));   // the music makes room
    if (c.startsWith('explode.') || c === 'flashbang') this._duck(t, 1 - 0.7 * Math.min(1, this.Q.gain));
    return true;
  }

  /** What the hands do between the start and the end of a reload of T seconds: shells, a belt, a magazine. */
  _reload(base, t, T, F, rate) {
    const Q = this.Q, g = Q.gain, go = (c, at) => { Q.gain = g; this._cue(base + c, t + at, 1, F, this.sfxIn, rate); };
    if (base === 'reload.shotgun' || base === 'reload.revolver') {
      const n = clamp(Math.floor((T - 0.7) / 0.5), 1, 4); // one voice stays free for the end of the reload
      for (let i = 0; i < n; i++) go('.shell', 0.45 + i * (T - 0.75) / n);
    } else if (base === 'reload.lmg') { go('.in', T * 0.4); go('.belt', T * 0.64); } else go('.in', T * 0.62);
  }

  /** A long treatment: the hands go on until shortly before its end. */
  _heal(c, t, end, F, bus, rate) {
    const g = this.Q.gain;
    for (let i = 0; i < 2 && end - t > 1.2; i++) {
      this.Q.gain = g * 0.85;
      const v = this._cue(c, t + 0.1, 1, F, bus, rate);
      if (!v) return;
      if (v.end > end) { try { v.vg.gain.setValueAtTime(v.vg.gain.value, end - 0.25); v.vg.gain.linearRampToValueAtTime(0, end); v.src.stop(end + 0.02); v.end = end; } catch (e) { warn(e); } }
      t = v.end;
    }
  }

  /** Break off what the player's own hands make of a group (a treatment that was interrupted, a box that was closed). */
  stopGroup(group) {
    const t = this.ctx.currentTime;
    for (const s of this.slots) if (s.busy && s.own && s.group === group && s.end > t) this._kill(s, t, 0.09);
  }

  /** Take back the player's scheduled sounds of a group that have not started yet. */
  _cancel(group, t) {
    for (const s of this.slots) if (s.busy && s.own && s.group === group && s.t0 > t + 0.01) this._kill(s, t);
  }

  _shot(o, t) {
    const V = voiceFor(o), S = SHOT_SETS[V.set], F = familyOf('shot'), Q = this.Q, r = this.rng;
    const own = !Number.isFinite(o.x) || !Number.isFinite(o.y), sup = V.sup, n = 'shot.' + V.a;
    if (!this._place(o, F, V.range)) return false;
    const rate = o.rate > 0 ? clamp(o.rate, 0.25, 4) : 1, d = Q.d, bus = this.gunIn, level = Q.gain;
    let v = null;
    const key = own ? 'me' : Math.round(o.x / 160) + ',' + Math.round(o.y / 160), B0 = this.bodies.get(key), now = [];
    if (B0 && t >= B0.t && t - B0.t < BURST) for (const [s, id] of B0.v) if (s.id === id && s.busy && s.end > t) this._kill(s, t + 0.004, V.fade); // rounds of a burst stay apart
    const layer = (c, w) => { const s = this._cue(n + '.' + c, t, w, F, bus, rate, V, c); if (s) { v = s; now.push([s, s.id]); this._warm(V, c, own); } };
    if (sup) layer('sup', 1);
    else {
      // Equal power between the recordings made next to the gun, down the range and far away.
      const far = bankReady('far'), a = far ? sstep(d, 220, 560) * Math.PI / 2 : 0, b = far ? sstep(d, 720, 1250) * Math.PI / 2 : 0;
      const wn = Math.cos(a), wm = Math.sin(a) * Math.cos(b), wf = Math.sin(b);
      if (wn > 0.12) layer('near', wn);
      if (wm > 0.12) layer('mid', wm);
      if (wf > 0.12) layer('far', wf);
    }
    if (!v) return false;
    this.bodies.delete(key);
    this.bodies.set(key, { t, v: now });
    if (this.bodies.size > 12) this.bodies.delete(this.bodies.keys().next().value);
    if (!sup && level > 0.3) this._duck(t, 1 - 0.55 * Math.min(1, level));
    const indoor = o.indoor === undefined ? this.indoor : !!o.indoor;
    if (d < 1000) this._tail(key, V, o, t, sup, indoor, rate);
    if (d < 240) {
      const M = familyOf('mech'), c = 'mech.' + S.cls, mr = rate * V.mech[0];
      if (cueOf(c) && this._place(o, M)) {
        if (S.mech) this._cue(c, t + S.mech, 1.3 * V.mech[1], M, this.sfxIn, mr);
        else if (sup || r() < 0.5) this._cue(c, t + 0.03, (sup ? 1.8 : 1) * V.mech[1], M, this.sfxIn, mr);
      }
      const G = hasOwn(GROUND, this.ground) ? GROUND[this.ground] : 'concrete', B = familyOf('case');
      if (S.cls !== 'revolver' && G && r() < 0.7 && this._place(o, B)) {
        this._cue(S.cls === 'shotgun' && G !== 'soft' ? 'casehull' : 'case.' + G, t + (S.mech ? S.mech + 0.3 : 0.36) + r() * 0.16, 1, B, this.sfxIn, V.brass);
      }
    }
    return true;
  }

  /** The variants of a gun's voice are made one at a time between two frames, those of the player's gun first: at most the first shot of a gun waits for one. */
  _warm(V, layer, own) {
    if (this.offline) return;
    if (own ? this.warm === V.key : this.heard.has(V.key + layer)) return;
    if (own) this.warm = V.key;
    if (this.heard.size > 160) this.heard.clear();
    this.heard.add(V.key + layer);
    for (let i = 0, n = voicedCount(V, layer); i < n; i++) if (!isVoiced(V, layer, i)) this._later(V, layer, i, own);
  }

  _later(V, layer, i, first) {
    const q = this.todo;
    if (first) q.unshift([V, layer, i]); else if (q.length < 60) q.push([V, layer, i]); else return;
    if (q.length > 1) return;    // the timer runs
    const next = () => {
      const w = q[0];
      try { voiced(this.ctx, w[0], w[1], w[2]); } catch (e) { warn(e); }
      q.splice(q.indexOf(w), 1);
      if (q.length) setTimeout(next, 30);
    };
    setTimeout(next, 30);
  }

  /** Somebody with this gun is near (d: px; below 0 it is the player's own): one variant of what will be heard of him is made in time. */
  expect(o, d) {
    if (this.offline || !this.samples || !bankReady('guns')) return;
    const V = voiceFor(o);
    if (d < 0) { this._warm(V, V.sup ? 'sup' : 'near', true); return; }
    for (const layer of V.sup ? ['sup'] : d < 220 ? ['near'] : d < 560 ? ['near', 'mid'] : ['mid']) {
      if (layer === 'mid' && !bankReady('far')) continue;
      let any = false;
      for (let i = voicedCount(V, layer) - 1; i >= 0 && !any; i--) any = isVoiced(V, layer, i);
      if (!any && !this.todo.some((w) => w[0].key === V.key && w[1] === layer)) this._later(V, layer, 0);
    }
  }

  /** Variant of a voice for this shot: one that is ready, if there is one. */
  _variant(V, layer) {
    const c = { name: V.key + layer, n: voicedCount(V, layer) }, i = pickVariant(c, this.rng, this.lastVar);
    if (this.offline || isVoiced(V, layer, i)) return i;
    for (let j = 1; j < c.n; j++) if (isVoiced(V, layer, (i + j) % c.n)) return (i + j) % c.n;
    return i;
  }

  /** Reflections of the surroundings: once per burst and gun; a longer burst renews them softly. */
  _tail(key, V, o, t, sup, indoor, rate) {
    const e = this.tails.get(key);
    if (e && t >= e.t && t - e.t < BURST) return;
    const F = familyOf('tail');
    if (!this._place(o, F, sup ? V.range * 2.5 : V.range)) return;
    if (e && e.slot.id === e.id && e.slot.busy && e.slot.end > t) this._kill(e.slot, t + 0.07, 0.09);
    const g = V.tail[1] * (sup ? 0.22 : 1) * (indoor ? 1.15 : 1);
    const v = this._cue(indoor ? 'tail.indoor' : 'tail.open', t + (indoor ? 0.012 : 0.07), g, F, this.gunIn, rate * V.tail[0]);
    if (!v) return;
    this.tails.delete(key);
    this.tails.set(key, { t, slot: v, id: v.id });
    if (this.tails.size > 12) this.tails.delete(this.tails.keys().next().value);
  }

  _explode(o, t) {
    const F = familyOf('explode');
    if (!this._place(o, F)) return false;
    const d = this.Q.d, far = bankReady('far'), a = far ? sstep(d, 300, 800) * Math.PI / 2 : 0, b = far ? sstep(d, 1100, 2000) * Math.PI / 2 : 0;
    const rate = o.rate > 0 ? clamp(o.rate, 0.25, 4) : 1, w = [Math.cos(a), Math.sin(a) * Math.cos(b), Math.sin(b)];
    let v = null;
    ['near', 'mid', 'far'].forEach((n, i) => { if (w[i] > 0.12) v = this._cue('explode.' + n, t, w[i], F, this.sfxIn, rate) || v; });
    if (v) this._duck(t, 1 - 0.75 * Math.min(1, this.Q.gain));
    return !!v;
  }

  /** Ambience and music step back for a moment (g: how far) and return. */
  _duck(t, g, hold = 0.12) {
    const p = this.duck.gain;
    p.cancelScheduledValues(t);
    p.setTargetAtTime(g, t, 0.015);
    p.setTargetAtTime(1, t + hold, 0.4);
  }

  /**
   * A sound that goes on until it is stopped (fire, gas, prying a lock). The same key again moves it; name null ends it.
   * @returns {boolean} true while it sounds
   */
  loop(key, name, o) {
    let L = this.loops.get(key);
    if (L && (!name || L.name !== name)) { this._endLoop(L, 0.12); this.loops.delete(key); L = null; }
    if (!name || !this.samples) return false;
    if (!this.offline && this.ctx.state !== 'running') return false;
    this._ready();
    const cue = cueOf(name);
    if (!cue || !cue.loop || !bankReady(cue.bank)) return false;
    if (!o || typeof o !== 'object') o = EMPTY;
    if (!L) {
      const ctx = this.ctx, k = this.kit, buf = clip(ctx, cue, pickVariant(cue, this.rng, this.lastVar));
      if (!buf) return false;
      const t = ctx.currentTime, src = ctx.createBufferSource(), vg = gn(k, 0, null), lp = filt(k, 'lowpass', FNEAR, -3, vg);
      const pn = this.hasPan ? ctx.createStereoPanner() : null, bus = cue.bus === 'amb' ? this.ambBus : this.sfxIn;
      if (pn) { vg.connect(pn); pn.connect(bus); } else vg.connect(bus);
      src.buffer = buf; src.loop = true;
      src.connect(lp);
      src.start(t, this.offline || familyOf(name).beat ? 0 : this.rng() * buf.duration * 0.9);
      src.__vg = vg; src.__lp = lp; src.__pn = pn;
      src.onended = onVoiceEnded;
      L = { name, cue, src, vg, lp, pn, o, F: familyOf(name) };
      this.loops.set(key, L);
    }
    L.o = o;
    this._moveLoop(L, 0.05);
    this._ensureTimer();
    return true;
  }

  _moveLoop(L, tc) {
    const t = this.ctx.currentTime, Q = this.Q, on = this._place(L.o, L.F);
    L.vg.gain.setTargetAtTime(on ? Q.gain * L.cue.gain * L.F.mix : 0, t, tc);
    if (!on) return;
    L.lp.frequency.setTargetAtTime(Math.min(Q.fc || FNEAR, this.kit.nyq * 0.92), t, tc);
    if (L.pn) L.pn.pan.setTargetAtTime(Q.pan, t, tc);
  }

  _endLoop(L, tc) {
    const t = this.ctx.currentTime;
    try { L.vg.gain.cancelScheduledValues(t); L.vg.gain.setTargetAtTime(0, t, tc); L.src.stop(t + tc * 6); } catch (e) { warn(e); }
  }

  /** Listener under a roof or in the open: reflections of shots and the bed of the ambience. */
  setIndoor(on) {
    on = !!on;
    if (on === this.indoor) return;
    this.indoor = on;
    this._ambMix(0.5);
  }

  /** The deadly fog closes in: 0 = none, 1 = around the listener. */
  setTide(v) {
    v = num(v);
    this.tide = Number.isFinite(v) ? clamp(v, 0, 1) : 0;
    this._ambMix(1.2);
  }

  /** How hard it rains on this raid, 0..1. */
  setRain(v) {
    v = num(v);
    this.rain = Number.isFinite(v) ? clamp(v, 0, 1) : 0;
    if (this.rain > 0 && !this.offline) rainLoop().catch(warn); else if (!(this.rain > 0)) _rain = null;
    this._ambMix(1.2);
  }

  /** Something was loaded: use it. Synth renders that a recording replaces are dropped. */
  _banksChanged() {
    const P = {};
    for (const name of Object.keys(this.baked)) {
      const c = name === 'shot' ? 'shot.rifle_mid.near' : (normParams(name, EMPTY, P), cueFor(name, null, P));
      if (!c || !cueReady(c)) continue;
      for (const key of Object.keys(this.baked[name])) for (const b of this.baked[name][key]) this.bk.bytes -= b.length * 4;
      delete this.baked[name];
    }
    const a = this.amb;
    if (a && !a.rec && cueReady(AMB_CFG[a.kind].loop)) { this.stopAmbient(); this.startAmbient(a.kind); } else this._ambMix(0.8);
  }

  /** Load the banks in the background, the most needed first. A bank that fails is tried again later. */
  async loadSamples() {
    if (this.loading || !this.samples || this.offline || typeof fetch !== 'function') return;
    this.loading = true;
    for (let round = 0; round < 3; round++) {
      let ok = true;
      for (const b of CORE_BANKS) {
        if (bankReady(b)) continue;
        if (await loadBank(b)) this._banksChanged(); else ok = false;
      }
      if (ok) { this.loading = false; return; }
      await new Promise((r) => setTimeout(r, 4000 * (round + 1)));
    }
    this.loading = false;   // the next raid, or the next visit to the hub, asks again
    warn('some sounds could not be loaded: ' + bankInfo().errors.join('; '));
  }

  // ---- baking ---------------------------------------------------------------------------------
  async startBake() {
    if (this.bk.running || this.bk.done || this.offline) return;
    const OAC = OACtor();
    if (!OAC) { this.bk.done = true; return; }
    this.bk.running = true;
    const now = () => (GL.performance && GL.performance.now ? GL.performance.now() : Date.now());
    const t0 = now();
    for (const grp of bakeGroups()) {
      if (this.samples && bankReady('guns') && bankReady('foley') && bankReady('ui')) break; // recordings are there: no need
      try { await this._bakeGroup(OAC, grp); } catch (e) { this.bk.failed += grp.length; warn(e); }
      await new Promise((r) => setTimeout(r, 0)); // keep main-thread slices short
    }
    this.bk.ms = Math.round(now() - t0);
    this.bk.running = false;
    this.bk.done = true;
  }

  async _bakeGroup(OAC, jobs) {
    const sr = Math.min(this.ctx.sampleRate, BAKE_SR), GAP = 0.05, segs = [];
    let total = 0;
    for (const j of jobs) {
      const len = lenOf(SOUNDS[j.name], j.p);
      for (let v = 0; v < j.n; v++) { segs.push({ j, off: total, len }); total += len + GAP; }
    }
    const octx = new OAC(1, Math.ceil(total * sr) + 32, sr);
    const kit = makeKit(octx, this.rng);
    for (const s of segs) synthInto(kit, s.j.name, octx.destination, s.off + 0.002, s.j.p);
    const data = (await renderOffline(octx)).getChannelData(0);
    for (const s of segs) {
      const i0 = Math.round(s.off * sr), n = Math.min(Math.round((s.len + 0.004) * sr), data.length - i0);
      let last = n - 1, pk = 0;
      while (last > 0 && Math.abs(data[i0 + last]) < 3e-4) last--;
      const m = Math.min(n, last + 1 + Math.round(sr * 0.003));
      for (let i = 0; i < m; i++) { const a = Math.abs(data[i0 + i]); if (a > pk) pk = a; }
      if (m < 8 || pk < 1e-4) { this.bk.failed++; continue; }
      const b = this.ctx.createBuffer(1, m, sr), y = new Float32Array(m), sc = pk > 0.98 ? 0.98 / pk : 1;
      const fade = Math.min(m, Math.round(sr * 0.003));
      for (let i = 0; i < m; i++) y[i] = data[i0 + i] * sc * (i >= m - fade ? (m - i) / fade : 1);
      fillBuffer(b, y);
      const set = this.baked[s.j.name] || (this.baked[s.j.name] = Object.create(null));
      (set[s.j.key] || (set[s.j.key] = [])).push(b);
      this.bk.count++;
      this.bk.bytes += m * 4;
    }
  }

  // ---- heartbeat ------------------------------------------------------------------------------
  setHeartbeat(i) {
    i = num(i);
    const was = this.hb;
    this.hb = Number.isFinite(i) && i >= 0.01 ? clamp(i, 0, 1) : 0;
    if (this.hb <= 0) return;
    this._ready();
    const now = this.ctx.currentTime;
    if (!(was > 0) || this.hbNext < now) this.hbNext = now + 0.05;
    if (this.offline) this._hbSchedule(0, this.horizon);
    else this._ensureTimer();
  }

  _hbSchedule(now, until) {
    if (this.hbNext < now - 0.5) this.hbNext = now + 0.05;
    while (this.hbNext < until) {
      this._oneShot('heartbeat', this.hbNext, this.uiBus, 0.25 + 0.75 * this.hb, 0, 0, this.hb);
      this.stats.beats++;
      this.hbNext += 60 / (62 + 78 * this.hb);
    }
  }

  /** Unlimited one-shot (heartbeat, ambient events) with its own gain/pan/lowpass, self-cleaning. */
  _oneShot(name, t, dest, gain, pan, lpf, i) {
    const k = this.kit, ctx = this.ctx, g = gn(k, gain, null);
    let pn = null;
    if (pan && this.hasPan) { pn = ctx.createStereoPanner(); pn.pan.value = pan; g.connect(pn); pn.connect(dest); } else g.connect(dest);
    const lp = lpf ? filt(k, 'lowpass', lpf, -3, g) : null;
    const P = this.P, cn = this.samples ? cueFor(name, null, P) : null, cue = cn && cueReady(cn) ? cueOf(cn) : null;
    if (cue) {
      const s = ctx.createBufferSource();
      s.buffer = clip(ctx, cue, pickVariant(cue, this.rng, this.lastVar));
      s.playbackRate.value = 1 + (this.rng() * 2 - 1) * cue.jitter;
      g.gain.value = gain * cue.gain * familyOf(cn).mix;
      s.connect(lp || g);
      s.__vg = g; s.__lp = lp; s.__pn = pn; s.__sg = null;
      s.onended = onVoiceEnded;
      s.start(t);
      return;
    }
    if (!hasOwn(SOUNDS, name)) return; // recorded only
    normParams(name, EMPTY, P);
    P.i = i;
    synthInto(k, name, lp || g, t, P);
    const m = ctx.createBufferSource();
    m.buffer = k.silent;
    m.loop = true;
    m.connect(g);
    m.__vg = g; m.__lp = lp; m.__pn = pn; m.__sg = null;
    m.onended = onVoiceEnded;
    m.start(t);
    m.stop(t + lenOf(SOUNDS[name], P));
  }

  // ---- ambient --------------------------------------------------------------------------------
  /** @param {'port'|'refinery'|'shipyard'|'hub'|null} kind  @param {{forceEvents?:boolean}} [opt] (tests: fire each event early) */
  startAmbient(kind, opt) {
    const K = kind === 'none' || kind === null || kind === false ? null : hasOwn(AMB_CFG, kind) ? kind : 'port';
    if (K && K !== 'hub') this.stopMusic(); // never in a raid, whatever the screens ask for
    if (this.amb && this.amb.kind === K) return;
    this.stopAmbient();
    if (!K) return;
    this._ready();
    const k = this.kit, ctx = this.ctx, t = ctx.currentTime, r = this.rng, cfg = AMB_CFG[K];
    const a = { kind: K, rec: false, srcs: [], out: gn(k, 0, this.ambBus), ev: [], evIn: null, dl: null, beds: Object.create(null), rain: null };
    a.out.gain.setValueAtTime(0, t);
    a.out.gain.linearRampToValueAtTime(1, t + 2.5);
    a.evIn = gn(k, 1, a.out);
    const dl = a.dl = ctx.createDelay(1);
    dl.delayTime.value = 0.43;
    const fb = gn(k, 0.3, dl); // feedback: delay → lowpass → gain → delay (cycle contains the DelayNode)
    dl.connect(filt(k, 'lowpass', 1400, -3, fb));
    dl.connect(gn(k, 0.5, a.out));
    a.evIn.connect(dl);
    if (this.samples && cueReady(cfg.loop)) a.rec = true;
    else if (K === 'hub') this._hubLayers(a, t); else this._portLayers(a, t);
    if (this.samples && !this.offline) this._loadAmbience(K);
    const force = opt && opt.forceEvents;
    for (let i = 0; i < cfg.ev.length; i++) {
      const [name, mn, mx, f0, f1] = cfg.ev[i];
      a.ev.push({ name, mn, mx, next: t + (force ? 1 + i * 2.5 : f0 + r() * (f1 - f0)) });
    }
    this.amb = a;
    this._ambMix(0);
    if (this.offline) this._ambSchedule(0, this.horizon);
    else this._ensureTimer();
  }

  /** The beds of this place; those of the other maps leave the memory. */
  _loadAmbience(K) {
    const loopCue = AMB_CFG[K] && cueOf(AMB_CFG[K].loop);
    const want = K === 'hub' ? ['amb_indoor'] : [loopCue ? loopCue.bank : 'amb_' + K, 'amb_indoor', 'amb_tide'];
    for (const b of ['amb_port', 'amb_refinery', 'amb_shipyard', 'amb_tide']) if (!want.includes(b)) dropBank(b);
    loadBanks(want).then(() => { if (this.amb && this.amb.kind === K) this._banksChanged(); }).catch(warn);
    this.loadSamples().catch(warn);
  }

  /** Levels of the recorded beds: the map, muffled and with room tone under a roof, and the fog. Starts a bed when it is needed. */
  _ambMix(tc) {
    const a = this.amb;
    if (!a) return;
    this._rainMix(a, tc);
    if (!this.samples) return;
    const map = AMB_CFG[a.kind].loop, inside = a.kind === 'hub' ? 1 : this.indoor ? 1 : 0;
    if (a.rec && a.kind !== 'hub') this._bed(a, map, inside ? 0.4 : 1, inside ? 900 : 0, tc);
    if (inside) this._bed(a, 'amb.indoor', a.kind === 'hub' ? 1.6 : 1, 0, tc); else if (a.beds['amb.indoor']) this._bed(a, 'amb.indoor', 0, 0, tc);
    if (a.kind !== 'hub' && (this.tide > 0 || a.beds['amb.tide'])) this._bed(a, 'amb.tide', this.tide, inside ? 700 : 0, tc);
  }

  /** Rain over the bed of the map: a hiss in the open, dull and softer under a roof. It never rains in the safehouse. */
  _rainMix(a, tc) {
    const on = a.kind === 'hub' ? 0 : this.rain, k = this.kit, ctx = this.ctx;
    if (!a.rain) {
      if (!(on > 0)) return;
      if (this.offline && !(_rain && _rain.pcm)) _rain = { pcm: rainData(), job: Promise.resolve() };
      if (!_rain || !_rain.pcm) { rainLoop().then(() => { if (this.amb === a && !a.rain) this._rainMix(a, 1.2); }).catch(warn); return; }
      const [l, r] = _rain.pcm, buf = ctx.createBuffer(2, l.length, RAIN_SR), src = ctx.createBufferSource(), g = gn(k, 0, a.out), lp = filt(k, 'lowpass', FNEAR, -3, g);
      fillBuffer(buf, l, 0); fillBuffer(buf, r, 1);
      src.buffer = buf;
      src.loop = true;
      src.connect(lp);
      src.start(ctx.currentTime, this.rng() * buf.duration * 0.98);
      a.srcs.push(src);
      a.rain = { g, lp };
    }
    const level = on * RAIN_GAIN * (this.indoor ? 0.75 : 1), fc = fcl(k, this.indoor ? 1200 : FNEAR), t = ctx.currentTime;   // the roof takes the hiss
    if (tc > 0) { a.rain.g.gain.setTargetAtTime(level, t, tc); a.rain.lp.frequency.setTargetAtTime(fc, t, tc); } else { a.rain.g.gain.value = level; a.rain.lp.frequency.value = fc; }
  }

  _bed(a, name, level, fc, tc) {
    const k = this.kit, ctx = this.ctx, t = ctx.currentTime, top = Math.min(FNEAR, k.nyq * 0.92);
    let b = a.beds[name];
    if (!b) {
      if (!cueReady(name)) return;
      const cue = cueOf(name), src = ctx.createBufferSource();
      b = a.beds[name] = { g: gn(k, 0, a.out), lp: null, gain: cue.gain * familyOf(name).mix };
      b.lp = filt(k, 'lowpass', fc || top, -3, b.g);
      src.buffer = clip(ctx, cue, 0);
      src.loop = true;
      src.connect(b.lp);
      src.start(t, this.rng() * src.buffer.duration * 0.98);
      a.srcs.push(src);
    }
    if (tc > 0) { b.g.gain.setTargetAtTime(level * b.gain, t, tc); b.lp.frequency.setTargetAtTime(fc || top, t, tc); } else { b.g.gain.value = level * b.gain; b.lp.frequency.value = fc || top; }
  }

  _loop(a, kind, t, dest) {
    const s = this.kit.ctx.createBufferSource();
    s.buffer = this.kit[kind];
    s.loop = true;
    s.connect(dest);
    s.start(t, this.rng() * (this.kit.noiseDur - 0.6));
    a.srcs.push(s);
    return s;
  }

  _osc(a, type, f, t, dest) {
    const o = this.ctx.createOscillator();
    o.type = type;
    o.frequency.value = f;
    o.connect(dest);
    o.start(t);
    a.srcs.push(o);
    return o;
  }

  _portLayers(a, t) {
    const k = this.kit, r = this.rng;
    for (const side of [-1, 1]) { // stereo wind body, slow independent gusts per side
      const g = gn(k, 0.15, null), lp = filt(k, 'lowpass', 600 + side * 60, 1, g);
      if (this.hasPan) { const p = this.ctx.createStereoPanner(); p.pan.value = side * 0.6; g.connect(p); p.connect(a.out); } else g.connect(a.out);
      this._loop(a, 'pink', t, lp);
      a.srcs.push(lfo(k, 0.047 + r() * 0.02, 260, lp.frequency, t), lfo(k, 0.017 + r() * 0.01, 160, lp.frequency, t),
        lfo(k, 0.031 + r() * 0.015, 0.07, g.gain, t), lfo(k, 0.11 + r() * 0.05, 0.025, g.gain, t));
    }
    const wg = gn(k, 0.025, a.out), bp = filt(k, 'bandpass', 1050, 7, wg); // whistle through fences
    this._loop(a, 'white', t, bp);
    a.srcs.push(lfo(k, 0.071, 320, bp.frequency, t), lfo(k, 0.043, 0.02, wg.gain, t));
    const lg = gn(k, 0.07, a.out), wb = filt(k, 'bandpass', 420, 1.2, lg); // water lapping the quay
    this._loop(a, 'brown', t, wb);
    a.srcs.push(lfo(k, 0.23, 0.04, lg.gain, t), lfo(k, 0.37, 0.02, lg.gain, t));
    const dlp = filt(k, 'lowpass', 190, -3, gn(k, 0.035, a.out)); // harbour drone
    this._osc(a, 'sine', 47, t, dlp);
    this._osc(a, 'sine', 47.6, t, gn(k, 0.8, dlp));
    this._osc(a, 'triangle', 94.3, t, gn(k, 0.35, dlp));
  }

  _hubLayers(a, t) {
    const k = this.kit;
    const g = gn(k, 0.15, a.out), lp = filt(k, 'lowpass', 300, -3, g); // wind outside, through walls
    this._loop(a, 'pink', t, lp);
    a.srcs.push(lfo(k, 0.04, 90, lp.frequency, t), lfo(k, 0.03, 0.08, g.gain, t));
    this._loop(a, 'brown', t, filt(k, 'lowpass', 140, -3, gn(k, 0.05, a.out))); // room tone
    const hg = gn(k, 0.012, a.out); // mains hum of the safehouse lights
    this._osc(a, 'sine', 50, t, hg);
    this._osc(a, 'sine', 100, t, gn(k, 0.6, hg));
    this._osc(a, 'sine', 150, t, gn(k, 0.3, hg));
  }

  _ambSchedule(now, until) {
    const a = this.amb;
    if (!a) return;
    const cfg = AMB_CFG[a.kind], r = this.rng;
    for (const e of a.ev) {
      if (e.next < now - 1) e.next = now + (e.mn + r() * (e.mx - e.mn)) * 0.5; // skip events missed while hidden
      while (e.next < until) {
        this._oneShot(e.name, Math.max(e.next, now), a.evIn, (0.7 + 0.3 * r()) * cfg.evGain, (r() * 2 - 1) * 0.75, cfg.evLp, 0);
        e.next += e.mn + r() * (e.mx - e.mn);
      }
    }
  }

  stopAmbient() {
    const a = this.amb;
    if (!a) return;
    this.amb = null;
    const t = this.ctx.currentTime, g = a.out.gain;
    try {
      g.cancelScheduledValues(t);
      g.setValueAtTime(g.value, t);
      g.linearRampToValueAtTime(0, t + 1.2);
    } catch (e) { warn(e); }
    for (const s of a.srcs) { try { s.stop(t + 1.3); } catch (_) { /* ignore */ } }
    // Disconnect after the fade; dropping the delay's outputs also breaks the echo feedback cycle.
    if (!this.offline) setTimeout(() => { try { a.out.disconnect(); a.evIn.disconnect(); a.dl.disconnect(); } catch (_) { /* ignore */ } }, 1600);
  }

  // ---- music ----------------------------------------------------------------------------------
  /** 'hub' = the tune chosen in 設定, 'result' = the debrief. The same piece again keeps playing; anything else stops it. */
  startMusic(kind) {
    const id = kind === 'hub' ? this.tune : kind === 'result' ? 'debrief' : null;
    if (id && this.mus && this.mus.id === id) return;
    this.stopMusic();
    if (!id) return;
    const m = this.mus = { kind, id, player: null, at: Infinity };
    const begin = (buffer) => {
      if (this.mus !== m) return; // the screen changed while the file was loading
      const t = this.ctx.currentTime;
      m.at = kind === 'result' ? Math.max(t, this.stinger - 0.3) : t;
      m.player = createPlayer(this.ctx, this.musicBus, id, buffer, m.at, kind === 'result' ? 1.6 : 0);
      if (this.offline) this._musSchedule(0, this.horizon);
    };
    if (!TUNES[id].file) begin(null);
    else m.ready = openTape(this.ctx, id).then(begin, (e) => { warn(e); if (kind === 'hub') begin(null); });
    this._ensureTimer();
  }

  stopMusic() {
    const m = this.mus;
    this.mus = null;
    if (m && m.player) m.player.stop();
  }

  setTune(id) {
    if (!HUB_TUNES.includes(id) || id === this.tune) return;
    this.tune = id;
    if (this.mus && this.mus.kind === 'hub') this.startMusic('hub');
  }

  _musSchedule(now, until) {
    if (this.mus && this.mus.player) this.mus.player.schedule(now, until, !this.vol.music || !this.vol.master);
  }

  // ---- scheduler (live only) ------------------------------------------------------------------
  _ensureTimer() {
    if (this.timer || this.offline || !(this.hb > 0 || this.amb || this.mus || this.loops.size)) return;
    this.timer = setInterval(() => this._tick(), TICK_MS);
  }

  _tick() {
    try {
      if (!(this.hb > 0 || this.amb || this.mus || this.loops.size)) { clearInterval(this.timer); this.timer = 0; return; }
      if (this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime, until = now + LOOKAHEAD;
      if (this.hb > 0) this._hbSchedule(now, until);
      if (this.amb) this._ambSchedule(now, until);
      this._musSchedule(now, until);
      for (const L of this.loops.values()) this._moveLoop(L, 0.08);
    } catch (e) { warn(e); }
  }

  info() {
    return {
      state: this.ctx.state, sampleRate: this.ctx.sampleRate, voices: this.activeVoices(), muffle: this.muffle,
      heartbeat: this.hb, ambient: this.amb ? this.amb.kind : null, volumes: { ...this.vol },
      music: !!(this.mus && this.mus.player && this.ctx.currentTime >= this.mus.at), tune: this.mus ? this.mus.id : null,
      bake: { ...this.bk }, banks: bankInfo(), indoor: this.indoor, tide: this.tide, rain: this.amb && this.amb.rain ? this.rain : 0, loops: this.loops.size, ...this.stats,
    };
  }
}

// ---------------------------------------------------------------------------------------------
// Public facade (live engine, created lazily in init())
// ---------------------------------------------------------------------------------------------
let _eng = null, _tried = false, _unlocked = false, _autoSusp = false;
const _pend = { cue: null, vol: null, lx: 0, ly: 0, muffle: 0, amb: null, music: null, tune: null, indoor: false, tide: 0, rain: 0 };

/** The sounds of the title come with the very tap that wakes the audio up: they are kept until it runs and their bank is there, if that is soon. */
const OPENING = new Set(['title.start', 'logo']), OPENING_WAIT = 1500;
function opening(c) {
  const late = () => Date.now() - c.at > OPENING_WAIT;
  loadBank('dawn').then((ok) => { if (ok && !late() && _eng) _eng.play(c.name, c.o); }).catch(warn);
}

/** Start the ambient bed and the music requested while the context could not run (no user gesture yet, or hidden). */
function startPending() {
  try {
    if (!_eng || _eng.ctx.state !== 'running') return;
    _eng.loadSamples().catch(warn);
    const { amb, music, cue } = _pend;
    _pend.amb = _pend.music = _pend.cue = null;
    if (cue) opening(cue);
    if (amb) _eng.startAmbient(amb);
    if (music) _eng.startMusic(music);
  } catch (e) { warn(e); }
}

function installGestureHooks() {
  if (typeof window === 'undefined' || !window.addEventListener) return;
  const kick = () => {
    if (_eng && _eng.ctx.state !== 'running' && !(typeof document !== 'undefined' && document.hidden)) Audio.unlock();
  };
  // Only activation-granting events (brief §5): a touch pointerdown is not one, and resuming there just
  // fails with a console warning on every first tap. mousedown already covers mouse presses.
  for (const ev of ['pointerup', 'touchend', 'mousedown', 'keydown', 'click']) {
    window.addEventListener(ev, kick, { capture: true, passive: true });
  }
  if (typeof document === 'undefined') return;
  document.addEventListener('visibilitychange', () => {
    try {
      if (!_eng) return;
      const c = _eng.ctx;
      if (document.hidden) {
        if (c.state === 'running') { _autoSusp = true; const p = c.suspend(); if (p && p.catch) p.catch(() => {}); }
      } else if (_autoSusp) {
        _autoSusp = false;
        const p = c.resume();
        if (p && p.catch) p.catch(() => {});
      }
    } catch (e) { warn(e); }
  });
}

const live = () => { if (!_tried) Audio.init(); return _eng; };

/**
 * FOGLINE audio API (SPEC §8). All methods are safe to call at any time, never throw, and no-op
 * without Web Audio. Volumes are 0..1 slider values mapped to gain = v².
 */
export const Audio = {
  /** Lazily create the AudioContext and start pre-rendering sounds. @returns {boolean} Web Audio available */
  init() {
    if (_tried) return !!_eng;
    _tried = true;
    try {
      const AC = ACtor();
      if (!AC) return false;
      let ctx;
      try { ctx = new AC({ latencyHint: 'interactive' }); } catch (_) { ctx = new AC(); }
      _eng = new Engine(ctx, { seed: (Date.now() ^ 0x5eed1) >>> 0 });
      if (_pend.vol) _eng.setVolumes(_pend.vol);
      _eng.setListener(_pend.lx, _pend.ly);
      if (_pend.muffle) _eng.setMuffle(_pend.muffle);
      if (_pend.tune) _eng.setTune(_pend.tune);
      _eng.indoor = _pend.indoor; _eng.tide = _pend.tide; _eng.rain = _pend.rain;
      const eng = _eng;
      try { ctx.addEventListener('statechange', startPending); } catch (e) { /* old Safari: covered by unlock() */ }
      setTimeout(() => { try { eng._ready(); } catch (e) { warn(e); } }, 250);   // the title is painted first; a sound that comes earlier does it itself
      setTimeout(() => { loadBank('dawn').catch(warn); }, 300);   // small, and wanted with the first tap
      setTimeout(() => { eng.startBake().catch(warn); }, 400);
      installGestureHooks();
      return true;
    } catch (e) { warn(e); _eng = null; return false; }
  },

  /** Call from any user gesture: resumes the context and plays a 1-sample silent buffer (iOS unlock). */
  unlock() {
    try {
      const e = live();
      if (!e) return;
      const c = e.ctx;
      if (c.state !== 'running') { const p = c.resume(); if (p && p.then) p.then(startPending, () => {}); } else e.loadSamples().catch(warn);
      if (!_unlocked || c.state !== 'running') {
        const s = c.createBufferSource();
        s.buffer = c.createBuffer(1, 1, 22050);
        s.connect(c.destination);
        s.start(0);
        _unlocked = true;
      }
    } catch (e) { warn(e); }
  },

  /** @param {{master?:number, vol?:number, sfx?:number, amb?:number, music?:number}} v 0..1 each; missing keys unchanged */
  setVolumes(v) {
    try {
      if (!v || typeof v !== 'object') return;
      _pend.vol = Object.assign(_pend.vol || {}, v);
      if (_eng) _eng.setVolumes(v);
    } catch (e) { warn(e); }
  },

  /** World position of the listener (normally the player), for distance and pan. */
  setListener(x, y) {
    try {
      if (Number.isFinite(x) && Number.isFinite(y)) { _pend.lx = x; _pend.ly = y; }
      if (_eng) _eng.setListener(x, y);
    } catch (e) { warn(e); }
  },

  /**
   * Play a sound. opts: { x, y (world px; omit = non-positional), vol (0..4, default 1), rate (pitch/speed),
   * wclass (shot, reload), surface + mode (step), surface (hit_wall), occluded (bool), set (sound set of a shot, see
   * soundSetOf), sup (suppressed), reach (how far it carries in this weather, 1 = as usual), indoor (reflections of a room; default: setIndoor), kind (heal, search, open, pickup,
   * drop: which sort, e.g. 'paper'), cls + time (reload: weapon class and duration in s; heal: duration), heavy (whiz),
   * delay (s) }.
   * A name of the cue table works too ('hit.glass', 'explode' for the layered explosion). While its recordings are loading, the synth plays.
   * @returns {boolean} true if a voice was started
   */
  play(name, opts) {
    try {
      const e = live();
      if (!e) return false;
      if (OPENING.has(name) && (e.ctx.state !== 'running' || !cueReady(name)) && !(typeof document !== 'undefined' && document.hidden)) {
        const c = { name, o: opts, at: Date.now() };
        if (e.ctx.state === 'running') opening(c); else _pend.cue = c;
        return false;
      }
      return e.play(name, opts);
    } catch (e) { warn(e); return false; }
  },

  /** A gun that may be heard soon (o: gunSound(def), d: distance in px, below 0 = in the player's hands): its voice is made ahead, off the frame it fires in. */
  expect(o, d) {
    try { if (_eng && _eng.ctx.state === 'running') _eng.expect(o, d); } catch (e) { warn(e); }
  },

  /** Break off a treatment, a search or a reload that was interrupted: 'heal', 'search', 'reload', 'breath'. */
  stop(group) {
    try { if (_eng) _eng.stopGroup(group); } catch (e) { warn(e); }
  },

  /** Sound that lasts (fire_loop, gas_hiss, flare, lock_force): starts, moves or, with name null, ends the loop `key`. */
  loop(key, name, opts) {
    try { const e = name ? live() : _eng; return e ? e.loop(key, name, opts) : false; } catch (e) { warn(e); return false; }
  },

  /** Listener under a roof (true) or in the open: reflections and ambience follow. Cheap to call every frame. */
  setIndoor(on) {
    try { _pend.indoor = !!on; if (_eng) _eng.setIndoor(on); } catch (e) { warn(e); }
  },

  /** The deadly fog: 0 = far away, 1 = the listener stands in it. */
  setTide(v) {
    try { const n = num(v); _pend.tide = Number.isFinite(n) ? clamp(n, 0, 1) : 0; if (_eng) _eng.setTide(v); } catch (e) { warn(e); }
  },

  /** Rain on this raid: 0 = none, 1 = the weather 雨. It sounds together with the ambient bed of a map, duller under a roof. */
  setRain(v) {
    try { const n = num(v); _pend.rain = Number.isFinite(n) ? clamp(n, 0, 1) : 0; if (_eng) _eng.setRain(_pend.rain); } catch (e) { warn(e); }
  },

  /** Start the ambient bed: a map ('port', 'refinery', 'shipyard', 'cape') or 'hub' (safehouse). Same kind again is a no-op. */
  startAmbient(kind) {
    try {
      const e = live();
      if (!e) return;
      // Sources started on a context that is not running yet only log autoplay warnings: start the bed once it runs.
      if (e.ctx.state !== 'running') { _pend.amb = kind; return; }
      _pend.amb = null;
      e.startAmbient(kind);
    } catch (e) { warn(e); }
  },

  /** Fade the ambient bed out. */
  stopAmbient() {
    try { _pend.amb = null; if (_eng) _eng.stopAmbient(); } catch (e) { warn(e); }
  },

  /** Music of the safehouse ('hub') or the debrief ('result'). Waits for the first gesture like the ambient bed. */
  startMusic(kind) {
    try {
      const e = live();
      if (!e) return;
      if (e.ctx.state !== 'running') { _pend.music = kind; return; }
      _pend.music = null;
      e.startMusic(kind);
    } catch (e) { warn(e); }
  },

  stopMusic() {
    try { _pend.music = null; if (_eng) _eng.stopMusic(); } catch (e) { warn(e); }
  },

  /** Download the debrief music during the raid, so the result screen does not wait for it. */
  prepareMusic() {
    try { if (_eng) loadTape('debrief').catch(() => {}); } catch (e) { warn(e); }
  },

  /** Choose the safehouse tune (HUB_TUNES in music.js). Switches at once while it is playing. */
  setTune(id) {
    try { _pend.tune = id; if (_eng) _eng.setTune(id); } catch (e) { warn(e); }
  },

  /** Heartbeat loop: 0 = off, 1 = fast and loud (rate 62→140 bpm, volume scales with i). */
  setHeartbeat(i) {
    try { const e = (num(i) > 0 ? live() : _eng); if (e) e.setHeartbeat(i); } catch (e) { warn(e); }
  },

  /** Global low-pass on world sfx (inventory open): 0 = clear, 1 = heavily muffled. UI sounds unaffected. */
  setMuffle(m) {
    try {
      const v = num(m);
      _pend.muffle = Number.isFinite(v) ? clamp(v, 0, 1) : 0;
      if (_eng) _eng.setMuffle(m);
    } catch (e) { warn(e); }
  },

  // ---- extras (not in SPEC; safe to ignore) ----
  /** Fade out all active sfx/ui voices (e.g. leaving the raid). */
  stopAll() { try { if (_eng) _eng.stopAll(); } catch (e) { warn(e); } },
  /** True once the context exists and is running. */
  get ready() { return !!(_eng && _eng.ctx.state === 'running'); },
  /** The context itself, or null: core/awake.js takes a silent track from it. */
  get ctx() { return _eng ? _eng.ctx : null; },
  /** Debug snapshot: state, voices, banks, bake progress, counters. */
  info() { try { return _eng ? _eng.info() : { state: 'unavailable' }; } catch (e) { return { state: 'error' }; } },
};

// ---------------------------------------------------------------------------------------------
// Offline rendering (tools/audiotest.html, tools/audiocheck.mjs). Same synthesis code as the game.
// ---------------------------------------------------------------------------------------------

/**
 * Render one sound's raw synthesis (unity gain, non-positional, no buses/reverb) through an
 * OfflineAudioContext. @returns {Promise<AudioBuffer|null>}
 */
export async function renderSound(name, params = {}, cfg = {}) {
  const OAC = OACtor(), S = hasOwn(SOUNDS, name) ? SOUNDS[name] : null;
  if (!OAC || !S) return null;
  const sr = cfg.sampleRate || 48000, p = {};
  normParams(name, params || {}, p);
  if (name === 'heartbeat' && params && Number.isFinite(params.i)) p.i = params.i;
  const len = lenOf(S, p) + 0.02;
  const octx = new OAC(1, Math.ceil(len * sr), sr);
  synthInto(makeKit(octx, makeRng(cfg.seed ?? 1)), name, octx.destination, 0.002, p);
  return renderOffline(octx);
}

/**
 * Render a scene through a full offline Engine (buses, distance model, reverb, limiter, ambient).
 * `setup(engine)` schedules things: engine.play(name, {...opts, when: seconds}), engine.setListener,
 * engine.startAmbient(kind, {forceEvents}), engine.startMusic(kind), engine.setHeartbeat(i), engine.setMuffle(m),
 * engine.setVolumes, engine.setRain(v), engine.setIndoor(on). It may return a promise (a recording has to be decoded first: engine.mus.ready).
 * Recordings are used as far as loadBanks() has loaded them; cfg.samples = false renders the synthesis alone.
 * @returns {Promise<{buffer: AudioBuffer, stats: object}|null>}
 */
export async function renderScene(seconds, setup, cfg = {}) {
  const OAC = OACtor();
  if (!OAC) return null;
  const sr = cfg.sampleRate || 48000;
  const octx = new OAC(2, Math.ceil(seconds * sr), sr);
  const eng = new Engine(octx, { seed: cfg.seed ?? 1, offline: true, horizon: seconds, samples: cfg.samples });
  if (typeof setup === 'function') await setup(eng);
  const buffer = await renderOffline(octx);
  return { buffer, stats: { ...eng.stats } };
}

/** One variant of a recorded cue as it leaves the bank, without gain (tools). Null while its bank is not loaded. */
export function renderCue(name, i = 0) {
  const OAC = OACtor(), cue = cueOf(name);
  return OAC && cue && i < cue.n ? clip(new OAC(1, 1, 44100), cue, i) : null;
}
/** Read-only cue metadata for tools: { bank, gain, bus, loop, variants, mix }. */
export function cueInfo(name) {
  const c = cueOf(name);
  return c ? { bank: c.bank, gain: c.gain, bus: c.bus, loop: c.loop, variants: c.n, mix: familyOf(name).mix } : null;
}
