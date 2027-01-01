// A small Web Audio for node: enough of an OfflineAudioContext to run the sound engine of js/core/audio.js with its recordings
// and to measure what comes out, without a browser (tools/guncheck.mjs, tests/gunvoice.test.mjs). Import it before the engine.
// - MP3 banks are decoded by ffmpeg, like the stages of tools/sfx/. hasDecoder() tells whether there is one.
// - Gains, filters, panner, buffers and the shaper are exact; the compressor is a model of what Chromium does; the convolver is
//   left out (the room is 20 dB below the shot). Oscillators are silent: the synthesis is checked by tools/audiocheck.mjs.
// - Every node that is made is counted (made): what a shot costs on a phone.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const made = { n: 0, by: {} };
const TAU = Math.PI * 2;

class Param {
  constructor(v) { this._v = v; this.ev = []; }
  get value() { return this._v; }
  set value(v) { this._v = v; }
  add(e) { let i = this.ev.length; while (i && this.ev[i - 1].t > e.t) i--; this.ev.splice(i, 0, e); return this; }
  setValueAtTime(v, t) { return this.add({ k: 'set', v, t }); }
  linearRampToValueAtTime(v, t) { return this.add({ k: 'lin', v, t }); }
  exponentialRampToValueAtTime(v, t) { return this.add({ k: 'exp', v, t }); }
  setTargetAtTime(v, t, tc) { return this.add({ k: 'tgt', v, t, tc: Math.max(1e-5, tc) }); }
  cancelScheduledValues(t) { this.ev = this.ev.filter((e) => e.t < t); return this; }
  /** Value at every sample of [i0, i1); null while it never changes. */
  curve(i0, i1, sr) {
    if (!this.ev.length) return null;
    const y = new Float32Array(i1 - i0);
    let v = this._v, t0 = 0, j = 0, tgt = null;
    for (let i = i0; i < i1; i++) {
      const t = i / sr;
      while (j < this.ev.length && this.ev[j].t <= t) {
        const e = this.ev[j++];
        if (tgt) { v = tgt.v + (v - tgt.v) * Math.exp(-(e.t - t0) / tgt.tc); tgt = null; }
        if (e.k === 'tgt') tgt = e; else v = e.v;
        t0 = e.t;
      }
      const nx = this.ev[j];
      if (tgt) y[i - i0] = tgt.v + (v - tgt.v) * Math.exp(-(t - t0) / tgt.tc);
      else if (nx && nx.k === 'lin') y[i - i0] = v + (nx.v - v) * (t - t0) / (nx.t - t0);
      else if (nx && nx.k === 'exp') y[i - i0] = v * Math.pow(nx.v / v, (t - t0) / (nx.t - t0));
      else y[i - i0] = v;
    }
    return y;
  }
}

class Node_ {
  constructor(ctx, kind) { this.ctx = ctx; this.kind = kind; this.in = []; this.out = null; made.n++; made.by[kind] = (made.by[kind] || 0) + 1; }
  connect(to) { if (to && to.in) to.in.push(this); return to; }
  disconnect() {}
  /** @returns {{i0:number, ch:Float32Array[]}|null} what leaves the node, only where there is something */
  pull() { if (this.out === null) { const x = this.sum(); this.out = x ? this.run(x) || false : false; } return this.out || null; }
  sum() {
    const parts = this.in.map((n) => n.pull()).filter(Boolean);
    if (parts.length < 2) return parts[0] || null;
    const i0 = Math.min(...parts.map((p) => p.i0)), i1 = Math.max(...parts.map((p) => p.i0 + p.ch[0].length)), chn = Math.max(...parts.map((p) => p.ch.length));
    const ch = Array.from({ length: chn }, () => new Float32Array(i1 - i0));
    for (const p of parts) for (let c = 0; c < chn; c++) { const x = p.ch[Math.min(c, p.ch.length - 1)], y = ch[c], o = p.i0 - i0; for (let i = 0; i < x.length; i++) y[o + i] += x[i]; }
    return { i0, ch };
  }
  run(x) { return x; }
}

class Gain extends Node_ {
  constructor(ctx) { super(ctx, 'gain'); this.gain = new Param(1); }
  run(x) {
    const n = x.ch[0].length, cv = this.gain.curve(x.i0, x.i0 + n, this.ctx.sampleRate), g = this.gain.value;
    return { i0: x.i0, ch: x.ch.map((a) => { const y = new Float32Array(n); if (cv) for (let i = 0; i < n; i++) y[i] = a[i] * cv[i]; else for (let i = 0; i < n; i++) y[i] = a[i] * g; return y; }) };
  }
}

class Biquad extends Node_ {
  constructor(ctx) { super(ctx, 'biquad'); this.type = 'lowpass'; this.frequency = new Param(350); this.Q = new Param(1); this.gain = new Param(0); this.detune = new Param(0); }
  run(x) {
    const sr = this.ctx.sampleRate, w = TAU * Math.min(0.499, this.frequency.value / sr), c = Math.cos(w), s = Math.sin(w), A = Math.pow(10, this.gain.value / 40);
    const lh = this.type === 'lowpass' || this.type === 'highpass', al = s / (2 * (lh ? Math.pow(10, this.Q.value / 20) : this.Q.value)), sh = s / 2 * Math.SQRT2, r = 2 * Math.sqrt(A) * sh;
    const [b0, b1, b2, a0, a1, a2] = this.type === 'highpass' ? [(1 + c) / 2, -(1 + c), (1 + c) / 2, 1 + al, -2 * c, 1 - al] : this.type === 'bandpass' ? [al, 0, -al, 1 + al, -2 * c, 1 - al]
      : this.type === 'peaking' ? [1 + al * A, -2 * c, 1 - al * A, 1 + al / A, -2 * c, 1 - al / A]
        : this.type === 'lowshelf' ? [A * ((A + 1) - (A - 1) * c + r), 2 * A * ((A - 1) - (A + 1) * c), A * ((A + 1) - (A - 1) * c - r), (A + 1) + (A - 1) * c + r, -2 * ((A - 1) + (A + 1) * c), (A + 1) + (A - 1) * c - r]
          : this.type === 'highshelf' ? [A * ((A + 1) + (A - 1) * c + r), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - r), (A + 1) - (A - 1) * c + r, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - r]
            : [(1 - c) / 2, 1 - c, (1 - c) / 2, 1 + al, -2 * c, 1 - al];
    return { i0: x.i0, ch: x.ch.map((a) => {
      const n = a.length, y = new Float32Array(n);
      let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
      for (let i = 0; i < n; i++) { const v = (b0 * a[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = a[i]; y2 = y1; y1 = v; y[i] = v; }
      return y;
    }) };
  }
}

class Panner extends Node_ {
  constructor(ctx) { super(ctx, 'panner'); this.pan = new Param(0); }
  run(x) {
    const a = (this.pan.value + 1) * Math.PI / 4, l = Math.cos(a), r = Math.sin(a), m = x.ch[0];
    return { i0: x.i0, ch: [m.map((v) => v * l), m.map((v) => v * r)] };
  }
}

class Source extends Node_ {
  constructor(ctx) { super(ctx, 'source'); this.buffer = null; this.loop = false; this.playbackRate = new Param(1); this.t0 = -1; this.t1 = Infinity; this.off = 0; this.onended = null; }
  start(t = 0, off = 0) { this.t0 = t; this.off = off; }
  stop(t) { this.t1 = t; }
  pull() {
    if (this.out === null) {
      this.out = false;
      const b = this.buffer, sr = this.ctx.sampleRate, r = b ? this.playbackRate.value * b.sampleRate / sr : 1;
      if (b && this.t0 >= 0 && !b.silent) {
        const i0 = Math.ceil(this.t0 * sr), dur = this.loop ? Infinity : Math.floor(b.length / r), n = Math.min(dur, this.ctx.length - i0, Math.max(0, Math.floor((this.t1 - this.t0) * sr)));
        if (n > 0) this.out = { i0, ch: b.ch.map((x) => {
          const y = new Float32Array(n), N = x.length;
          for (let i = 0; i < n; i++) { let p = i * r + this.off * b.sampleRate; if (this.loop) p %= N; const k = p | 0, f = p - k; y[i] = (x[k] || 0) * (1 - f) + (x[k + 1] || 0) * f; }
          return y;
        }) };
      }
    }
    return this.out || null;
  }
}

/** Feed-forward compressor with a soft knee, an attack, a release and the make-up gain browsers add by themselves. */
class Comp extends Node_ {
  constructor(ctx) { super(ctx, 'compressor'); for (const [k, v] of Object.entries({ threshold: -24, knee: 30, ratio: 12, attack: 0.003, release: 0.25 })) this[k] = new Param(v); this.reduction = 0; }
  run(x) {
    const sr = this.ctx.sampleRate, T = this.threshold.value, K = this.knee.value, R = this.ratio.value, n = x.ch[0].length, look = Math.round(sr * 0.006);
    const stat = (d) => (d <= T ? d : d < T + K ? d + (1 / R - 1) * (d - T) ** 2 / (2 * K) : T + K + (1 / R - 1) * K / 2 + (d - T - K) / R);
    const makeup = Math.pow(1 / Math.pow(10, stat(0) / 20), 0.6), ka = Math.exp(-1 / (sr * this.attack.value)), kr = Math.exp(-1 / (sr * this.release.value));
    const ch = x.ch.map(() => new Float32Array(n + look));
    let g = 0, low = 0;
    for (let i = 0; i < n + look; i++) {
      let a = 0;
      if (i < n) for (const c of x.ch) a = Math.max(a, Math.abs(c[i]));
      const d = a > 1e-6 ? 20 * Math.log10(a) : -120, want = stat(d) - d;
      g = want < g ? want + (g - want) * ka : want + (g - want) * kr;
      if (g < low) low = g;
      if (i >= look) for (let c = 0; c < ch.length; c++) ch[c][i] = x.ch[c][i - look] * Math.pow(10, g / 20) * makeup;
    }
    this.reduction = low;
    return { i0: x.i0, ch };
  }
}

class Shaper extends Node_ {
  constructor(ctx) { super(ctx, 'shaper'); this.curve = null; this.oversample = 'none'; }
  run(x) {
    const c = this.curve;
    if (!c) return x;
    return { i0: x.i0, ch: x.ch.map((a) => a.map((v) => { const p = (Math.max(-1, Math.min(1, v)) + 1) / 2 * (c.length - 1), k = Math.min(c.length - 2, p | 0); return c[k] + (c[k + 1] - c[k]) * (p - k); })) };
  }
}
class Mute extends Node_ { constructor(ctx, kind) { super(ctx, kind); this.frequency = new Param(440); this.detune = new Param(0); this.Q = new Param(1); } pull() { return null; } start() {} stop() {} setPeriodicWave() {} }

class Buffer_ {
  constructor(ch, n, sr) { this.numberOfChannels = ch; this.length = n; this.sampleRate = sr; this.duration = n / sr; this.ch = Array.from({ length: ch }, () => new Float32Array(n)); }
  getChannelData(c) { return this.ch[c]; }
  copyToChannel(x, c, at = 0) { this.ch[c].set(x, at); }
}

function decode(bytes, ch, sr) {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-i', 'pipe:0', '-f', 'f32le', '-ac', String(ch), '-ar', String(sr), '-'], { input: Buffer.from(bytes), maxBuffer: 1 << 29 });
  if (r.status !== 0 || !r.stdout || !r.stdout.length) throw new Error('ffmpeg: ' + String(r.stderr || r.error).slice(0, 200));
  const x = new Float32Array(r.stdout.buffer, r.stdout.byteOffset, r.stdout.length >> 2), b = new Buffer_(ch, x.length / ch | 0, sr);
  for (let c = 0; c < ch; c++) for (let i = 0; i < b.length; i++) b.ch[c][i] = x[i * ch + c];
  return b;
}

export class FakeOffline {
  constructor(ch, length, sampleRate) {
    Object.assign(this, { length, sampleRate, currentTime: 0, state: 'suspended', channels: ch, listener: {} });
    this.destination = new Node_(this, 'destination');
  }
  createBuffer(ch, n, sr) { return new Buffer_(ch, n, sr); }
  createGain() { return new Gain(this); }
  createBiquadFilter() { return new Biquad(this); }
  createStereoPanner() { return new Panner(this); }
  createBufferSource() { return new Source(this); }
  createDynamicsCompressor() { return new Comp(this); }
  createWaveShaper() { return new Shaper(this); }
  createConvolver() { const n = new Mute(this, 'convolver'); return n; }
  createOscillator() { return new Mute(this, 'oscillator'); }
  createPeriodicWave() { return {}; }
  decodeAudioData(bytes, ok, fail) { try { const b = decode(bytes, this.channels, this.sampleRate); ok && ok(b); return Promise.resolve(b); } catch (e) { fail && fail(e); return Promise.reject(e); } }
  async startRendering() {
    const x = this.destination.sum(), b = new Buffer_(this.channels, this.length, this.sampleRate);
    if (x) for (let c = 0; c < this.channels; c++) { const s = x.ch[Math.min(c, x.ch.length - 1)]; for (let i = Math.max(0, -x.i0); i < s.length && x.i0 + i < this.length; i++) b.ch[c][x.i0 + i] = s[i]; }
    return b;
  }
}

export const hasDecoder = () => { const r = spawnSync('ffmpeg', ['-version']); return r.status === 0; };

/** Put it in place of the browser's. Returns a function that takes it out again. */
export function install() {
  const keep = { O: globalThis.OfflineAudioContext, f: globalThis.fetch };
  globalThis.OfflineAudioContext = FakeOffline;
  globalThis.fetch = async (u, ...a) => {
    if (!String(u).startsWith('file:')) return keep.f(u, ...a);
    const b = readFileSync(fileURLToPath(u));
    return { ok: true, status: 200, arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.length) };
  };
  return () => { globalThis.OfflineAudioContext = keep.O; globalThis.fetch = keep.f; };
}

// ---- measuring ------------------------------------------------------------------------------
export const db = (x) => 20 * Math.log10(Math.max(1e-9, x));
/** One channel (the sum of both halves) of a buffer. */
export function mono(b) { if (b.numberOfChannels < 2) return b.ch[0]; const y = new Float32Array(b.length); for (let i = 0; i < y.length; i++) y[i] = (b.ch[0][i] + b.ch[1][i]) / 2; return y; }

/** As the ear weighs it (ITU-R BS.1770): less bass, more presence. */
export function weigh(x, sr) {
  const bq = (a, B, A) => { const y = new Float32Array(a.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < a.length; i++) { const v = B[0] * a[i] + B[1] * x1 + B[2] * x2 - A[0] * y1 - A[1] * y2; x2 = x1; x1 = a[i]; y2 = y1; y1 = v; y[i] = v; } return y; };
  let K = Math.tan(Math.PI * 1681.97 / sr), Q = 0.7071752, V = Math.pow(10, 3.99984 / 20), Vb = Math.pow(V, 0.499667), a0 = 1 + K / Q + K * K;
  const y = bq(x, [(V + Vb * K / Q + K * K) / a0, 2 * (K * K - V) / a0, (V - Vb * K / Q + K * K) / a0], [2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0]);
  K = Math.tan(Math.PI * 38.1355 / sr); Q = 0.5003271; a0 = 1 + K / Q + K * K;
  return bq(y, [1, -2, 1], [2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0]);
}

function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let len = 2; len <= n; len <<= 1) {
    const w = -TAU / len, h = len >> 1;
    for (let k = 0; k < h; k++) { const c = Math.cos(w * k), s = Math.sin(w * k); for (let i = k; i < n; i += len) { const j = i + h, a = re[j] * c - im[j] * s, b = re[j] * s + im[j] * c; re[j] = re[i] - a; im[j] = im[i] - b; re[i] += a; im[i] += b; } }
  }
}
/** Third-octave bands from 50 Hz to 10 kHz. */
export const BANDS = Array.from({ length: 24 }, (_, i) => 50 * Math.pow(2, i / 3));
/**
 * loud: loudest 100 ms as the ear weighs it (LUFS) · peak · cent: centre of the spectrum (Hz) · low: what is below 200 Hz in its
 * loudest 100 ms (dB) · t20: ms until it has lost 20 dB · bands: shape of the spectrum, dB per third octave, mean 0
 */
export function measure(x, sr) {
  const W = Math.round(sr * 0.1), best = (y, w = W) => { let s = 0, m = 0; for (let i = 0; i < y.length; i++) { s += y[i] * y[i]; if (i >= w) s -= y[i - w] * y[i - w]; if (s > m) m = s; } return 10 * Math.log10(Math.max(1e-12, m / w)); };
  let peak = 0, pi = 0;
  for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); if (a > peak) { peak = a; pi = i; } }
  const k = weigh(x, sr), N = 8192, re = new Float64Array(N), im = new Float64Array(N);
  for (let i = 0; i < N && i < x.length; i++) re[i] = x[i];
  fft(re, im);
  let sp = 0, sf = 0;
  const e = new Float64Array(BANDS.length);
  for (let q = 1; q < N / 2; q++) { const f = q * sr / N, p = re[q] * re[q] + im[q] * im[q]; if (f > 30) { sp += p; sf += p * f; } const b = Math.round(Math.log2(f / 50) * 3); if (b >= 0 && b < e.length) e[b] += p; }
  const lp = Float32Array.from(x); { const c = 1 - Math.exp(-TAU * 200 / sr); for (let n = 0; n < 2; n++) { let s = 0; for (let i = 0; i < lp.length; i++) { s += c * (lp[i] - s); lp[i] = s; } } }
  const raw = [...e].map((v) => 10 * Math.log10(v + 1e-12)), mean = raw.reduce((a, b) => a + b, 0) / raw.length;
  const hop = Math.round(sr * 0.005); let top = -200, t20 = 0;
  for (let i = 0; i + hop <= k.length; i += hop) { let s = 0; for (let j = i; j < i + hop; j++) s += k[j] * k[j]; const v = 10 * Math.log10(s / hop + 1e-12); if (v > top) top = v; if (v > top - 20) t20 = i; }
  return { loud: best(k) - 0.691, peak, at: pi / sr, cent: sf / Math.max(1e-12, sp), low: best(lp), t20: t20 / sr * 1000, bands: raw.map((v) => v - mean) };
}
/** How differently two sounds are coloured: mean difference of the bands (dB). */
export const apart = (a, b) => { let s = 0; for (let i = 0; i < a.bands.length; i++) s += Math.abs(a.bands[i] - b.bands[i]); return s / a.bands.length; };
