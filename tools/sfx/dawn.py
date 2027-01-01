#!/usr/bin/env python3
"""The sounds of the day the fog lifts: bank `dawn` (assets/sfx/dawn.mp3) and its cues in js/data/sfx.js.

Usage: python3 -I tools/sfx/dawn.py [--wav=FOLDER]
Nothing is fetched and no stage is needed: everything is computed here or cut out of the banks that are already in assets/sfx/.
Run it after tools/sfxpack.py, which writes js/data/sfx.js anew without this bank. Same input, same output. --wav keeps the WAV files to listen to.
Needs ffmpeg (libmp3lame) and numpy.
"""
import json, os, re, subprocess, sys, tempfile, wave
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from dsp import SR, conv, db, eq, fade, fit, hp, lp, mix, ms, norm, rate, sat

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TABLE = ROOT + '/js/data/sfx.js'
BANK, OUT_SR, QUALITY, ORDER = 'dawn', 24000, 5, 3
GAP, MARK, HEAD, TAU = .07, .05, .30, 2 * np.pi

# ---- what the other banks hold --------------------------------------------------------------------------------
src = open(TABLE).read()
banks = {m[1]: (m[2], int(m[3])) for m in re.finditer(r"^  (\w+): \{ file: '([^']+)', dur: [\d.]+, ch: (\d)", src, re.M)}
cues = {m[1]: json.loads('[' + m[2].replace("'", '"') + ']') for m in re.finditer(r"^  '?([\w.]+)'?: \[(.*)\],$", src, re.M)}
_pcm = {}
def bank(b):
    if b not in _pcm:
        f, ch = banks[b]; r = subprocess.run(['ffmpeg', '-v', 'error', '-i', ROOT + '/' + f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True)
        x = np.frombuffer(r.stdout, np.float32).astype(np.float64); _pcm[b] = (x, int(np.argmax(np.abs(x[:int(.25 * SR)]))) - int(MARK * SR))
    return _pcm[b]
def cut(name, i=0, t0=0.0, t1=None, r=1.0):
    """Variant i of a recording that is already in the game, from t0 to t1 (s), r times as fast."""
    b, _, _, _, _, at = cues[name]; x, off = bank(b); a = int(at[i * 2] * SR) + off; n = int(at[i * 2 + 1] * SR)
    y = x[a + int(t0 * SR):a + (min(n, int(t1 * SR)) if t1 else n)]; return rate(fade(y, 1, 12), r)

# ---- makings --------------------------------------------------------------------------------------------------
rng = np.random.default_rng(20)
T = lambda sec: np.arange(int(sec * SR)) / SR
def noise(sec, lo=None, hi=None):
    x = rng.standard_normal(int(sec * SR)) / 3
    if lo: x = hp(x, lo)
    return lp(x, hi) if hi else x
def env(sec, a, d, curve=2.0):
    """Rises for a s, then falls (time constant d)."""
    t = T(sec); return np.minimum(1, t / max(a, 1e-4)) ** curve * np.exp(-np.maximum(0, t - a) / d)
def bell(f, sec, d, parts=((1, 1, 1), (2.0, .35, .7), (2.76, .5, .55), (5.4, .22, .3), (8.93, .1, .18)), beat=.7):
    """Struck glass or metal: partials (times, level, share of the decay), each a pair that beats."""
    t = T(sec); y = np.zeros(len(t))
    for k, g, q in parts:
        if f * k < 10500: y += g * (np.sin(TAU * f * k * t) + .6 * np.sin(TAU * (f * k + beat) * t + 1)) * np.exp(-t / (d * q))
    return y * np.minimum(1, t / .0015)
def pad(f, sec, a, d, cut0=300, cut1=1400, voices=5, vib=.004):
    """Many bows on one note: detuned saws behind a filter that opens with the swell."""
    t = T(sec); y = np.zeros(len(t))
    for v in range(voices):
        de = 1 + (v - (voices - 1) / 2) * .0022; ph = TAU * np.cumsum(f * de * (1 + vib * np.sin(TAU * (4.2 + .35 * v) * t + v)) / SR) + v * 1.7
        for k in range(1, 15):
            if f * k > 9000: break
            y += np.sin(ph * k) / k ** 1.15
    e = env(sec, a, d); dark, bright = lp(y, cut0), lp(y, cut1); m = (e / e.max()) ** 1.5
    return (dark * (1 - m) + bright * m) * e / voices
def drum(f, sec, d, drop=1.6, skin=.25):
    t = T(sec); ph = TAU * np.cumsum(f * (1 + drop * np.exp(-t / .03))) / SR; y = np.sin(ph) * np.exp(-t / d)
    return sat(y * np.minimum(1, t / .002) + skin * fit(noise(min(sec, .2), 200, 1800) * env(min(sec, .2), .001, .03), len(t)), 1.6)
def hall(x, t60=1.8, wet=.3, dull=3600, seed=3):
    """A wide room around a mono sound → stereo. Both sides get noise of their own, the middle stays where it is."""
    r = np.random.default_rng(seed); n = int(t60 * SR); t = np.arange(n) / SR; L = len(x) + n; out = []
    for c in range(2):
        h = r.standard_normal(n) * np.exp(-6.9 * t / t60) * np.clip((t - .012) / .03, 0, 1); h = lp(hp(h, 140, 1), dull, 1); h /= np.sqrt((h ** 2).sum())
        out.append(fit(x, L) * (1 - wet * .3) + fit(conv(x, h), L) * wet)
    return np.stack(out, 1)
def small(x, g, top=1500):
    """The bass once more as its overtones: a phone cannot play 50 Hz, the ear hears it all the same."""
    b = lp(x, 160); m = np.abs(b).max() + 1e-9; return x + lp(hp(np.tanh(b / m * 5) * m, 190), top) * g
def pan(x, p):
    a = (p + 1) * np.pi / 4; return np.stack([x * np.cos(a), x * np.sin(a)], 1) * 1.2
def put(*parts):
    """(signal, dB, start in s) …, mono or stereo → stereo."""
    n = max(len(s) + int(t * SR) for s, _, t in parts); y = np.zeros((n, 2))
    for s, g, t in parts: a = int(t * SR); y[a:a + len(s)] += (s if s.ndim == 2 else s[:, None]) * db(g)
    return y
def done(x, sec, out=.35, peak=-2.2):
    """Cut to length, let it die, level."""
    n = int(sec * SR); x = x[:n] if len(x) >= n else np.concatenate([x, np.zeros((n - len(x), x.shape[1]))]); k = int(out * SR)
    x = x - x.mean(0); x[-k:] *= (.5 + .5 * np.cos(np.pi * np.arange(1, k + 1) / k))[:, None]; x[:44] *= np.linspace(0, 1, 44)[:, None]
    x = x / np.abs(x).max(); x = np.tanh(x * 1.25) / np.tanh(1.25); return x * db(peak)

# ---- the cues ---------------------------------------------------------------------------------------------------
D2, A2, D3, FS3, A3, B3, CS4, D4, E4, FS4, A4, B4, D5, E5, FS5, A5, D6, FS6, A6 = (36.708 * 2 ** (k / 12) for k in (12, 19, 24, 28, 31, 33, 35, 36, 38, 40, 43, 45, 48, 50, 52, 55, 60, 64, 67))

def dawn_find():
    """A thing of rank 8: the breath stops, a light comes through the fog, glass after glass. Once or twice in the life of a profile."""
    low = pad(D2, 3.0, .75, .9, 160, 520) * .9 + pad(A2, 3.0, .85, .8, 200, 700) * .6
    choir = sum(pad(f, 2.6, .55, .75, 500, 2600, 4) * g for f, g in ((D4, .55), (FS4, .5), (A4, .5), (E5, .32)))
    breath = noise(1.0, 900, 5200) * np.linspace(0, 1, SR) ** 3
    bells = [(pan(bell(f, 1.9, d), p), g, .62 + k * .105) for k, (f, d, p, g) in enumerate(((D5, .6, -.4, -12), (A5, .6, .35, -12), (D6, .55, -.15, -12.5), (E5 * 2, .5, .5, -14), (FS6, .5, -.55, -14), (A6, .6, .1, -14.5)))]
    dust = [(pan(bell(f * (1 + .01 * rng.random()), .5, .1), rng.random() * 1.6 - .8), -29 - 5 * rng.random(), 1.15 + .9 * rng.random()) for f in [D6, FS6, A6, D6 * 2] * 6]
    return done(put((hall(put((low, -5, 0), (choir, -8, .35))[:, 0], 1.6, .5), 0, 0), (hall(breath, 1.2, .5, 7000), -25, 0), (drum(D2, .9, .28, 1.2, .1), -10, .6), *bells, *dust), 2.8, .7)

def dig(v):
    """One stroke of a small spade: it goes in, it grates on stones, the earth flies and falls. Begins and ends in silence: it can follow itself."""
    thrust = put((cut('step.gravel.sprint', v * 2, 0, .2, .72), -2, 0), (drum(92 + 6 * v, .16, .035, .8, .5), -9, .004), (bell(1850 + 260 * v, .2, .03, ((1, 1, 1), (1.51, .6, .8), (2.7, .5, .5)), 9), -25, .012))[:, 0]
    grate = noise(.3, 1400, 5200) * np.abs(np.interp(T(.3), np.linspace(0, .3, 24), rng.random(24))) ** 1.5 * np.sin(np.pi * T(.3) / .3)
    lift = noise(.26, 300, 1500) * np.sin(np.pi * T(.26) / .26) ** 2
    throw = put((cut('step.gravel.sneak', v, 0, None, 1.15), -5, 0), (cut('step.gravel.walk', v + 1, 0, None, 1.3), -9, .06), *[(hp(noise(.02, 900, 6000), 900) * env(.02, .001, .005), -14 - 9 * rng.random(), .02 + .22 * rng.random() ** 1.4) for _ in range(16)])[:, 0]
    return done(put((thrust, 0, 0), (grate, -15, .1 + .02 * v), (lift, -16, .36), (throw, -3, .6 + .03 * v)), 1.06, .12, -3)

def chest_open(v):
    """A box that lay in the ground: earth runs off the lid, the hasp gives, old wood, and the lid falls back."""
    earth = mix((cut('step.gravel.sneak', v, 0, None, .8), -7, 0), (cut('step.gravel.sneak', v + 2, 0, None, .9), -12, 130))
    return done(put((earth, 0, 0), (cut('hit.metal', v, 0, .3, .8), -13, .24), (cut('lock_break', v, 0, .4, .82), -10, .26), (cut('open.crate', v, 0, None, .74), -1, .44),
                    (pad(58, .8, .3, .2, 90, 420, 3, .03), -14, .5), (drum(64, .4, .1, .9, .5), -7, 1.42), (cut('hit.wood', v, 0, None, .62), -6, 1.42), (hall(noise(.5, 300, 2600) * env(.5, .05, .12), .6, .4)[:, 0], -24, 1.44)), 1.95, .3)

def casket_open():
    """A sealed box: the drum runs, the seal breaks, light. What lies in it is told by ui.rare and dawn.find, not by this."""
    beats, t, step = [], 0.0, .2
    while t < 1.12: k = t / 1.12; beats.append((small(drum(82 + 34 * k, .34, .075, .9, .8), .6, 2200), -17 + 11 * k, t)); t += step; step = max(.045, step * .86)
    rise = noise(1.2, 400, 4200) * (T(1.2) / 1.2) ** 2.6
    chord = sum(pad(f, 1.3, .03, .38, 600, 3000, 4) * g for f, g in ((D3, .6), (A3, .5), (D4, .5), (A4, .4), (E5, .25)))
    return done(put(*beats, (hall(rise, .5, .4), -19, 0), (cut('open.metal', 1, 0, .6, .9), -9, 1.1), (cut('lock_break', 1, 0, None, 1.0), -9, 1.19), (small(drum(55, .9, .2, 1.4, .4), .5), -4, 1.2), (hall(chord, 1.0, .5), -3, 1.2),
                    (pan(bell(D6, .9, .22), .3), -18, 1.24), (pan(bell(A5, .9, .25), -.3), -18, 1.3)), 2.35, .5)

def page_turn(v):
    """A stiff old page: lifted, swung, laid down."""
    n = .34 + .03 * v; t = T(n); swish = noise(n, 700 + 200 * v, 6500) * np.sin(np.pi * (t / n) ** (.7 + .15 * v)) ** 2 * (1 + .5 * np.interp(t, np.linspace(0, n, 30), rng.random(30)))
    return done(put((swish, -12, 0), (cut('pickup.paper', v, 0, None, 1.08), -1, .03), (cut('drop.paper', v, 0, None, 1.15), -7, .25 + .02 * v)), .56, .12, -4)

def title_start():
    """The flare is struck: a scratch, the powder catches, one low blow over the water, and it burns on."""
    t = T(2.9); scratch = noise(.09, 2600, 9000) * env(.09, .004, .03) * (1 + np.abs(np.sin(TAU * 95 * T(.09))))
    burn = eq(cut('flare', 0, .4, 3.2), [(120, -6), (700, 0), (3000, 4), (8000, 3)]); e = np.interp(np.arange(len(burn)) / SR, [0, .03, .16, .5, 1.4, 2.8], [0, .9, 1, .5, .26, .05])
    whoosh = noise(.7, 160, 2200) * env(.7, .07, .16, 1.5); sub = np.sin(TAU * np.cumsum(41 + 46 * np.exp(-t / .05)) / SR) * np.exp(-t / .55) * np.minimum(1, t / .004)
    blow = lp(cut('explode.far', 0, 0, 2.6, .86), 900)
    return done(put((scratch, -7, 0), (hall(norm(burn * e, 0), 1.1, .35, 6000), -5, .07), (hall(whoosh, .9, .4), -1, .06), (small(sub, .55), -4.5, .115), (small(norm(blow, 0), .5), -6, .11), (hall(pad(D2, 2.4, .5, .6, 140, 420), 1.4, .5), -9, .2),
                    (hall(pad(A3, 1.9, .5, .5, 300, 1500, 4) + .6 * pad(D4, 1.9, .5, .5, 300, 1500, 4), 1.2, .6), -12, .4)), 2.9, .8)

def logo():
    """Out of the deep: the water lifts, a horn far off, the name stands in the fog."""
    deep = sum(pad(f, 4.4, 1.55, 1.05, c0, c1, 5) * g for f, g, c0, c1 in ((D2 / 2 * 1.0, .9, 90, 300), (D2, 1, 120, 620), (A2, .7, 150, 900), (D3, .8, 240, 1600), (A3, .6, 360, 2200), (D4, .35, 500, 2600)))
    horn = lp(cut('amb.foghorn', 0, 0, 3.0, .92), 900); sea = noise(4.2, 160, 1500) * env(4.2, 1.5, .8, 2.2)
    air = pad(A4, 3.2, .9, .9, 600, 3200, 4) + .7 * pad(E5, 3.2, 1.0, .9, 600, 3200, 4)
    return done(put((hall(small(deep, .35), 2.0, .45, 3400), 0, 0), (hall(sea, 1.4, .5), -14, 0), (norm(horn, 0), -15, .5), (small(drum(46, 1.6, .42, 1.1, .12), .5), -4, 1.5), (norm(lp(cut('explode.far', 1, 0, 2.4, .7), 420), 0), -9, 1.49), (hall(air, 1.6, .6), -10, 1.1)), 4.3, 1.2)

def quest_done():
    """A chapter is closed: two chords of brass over a slow drum, then a bell of the harbour."""
    def chord(fs, sec, a, d): return sum(pad(f, sec, a, d, 260, 1900, 3, .002) * g for f, g in fs)
    one = chord(((B3 / 2, .8), (FS3, .6), (B3, .55), (D4, .5)), 1.2, .09, .5); two = chord(((D2, .8), (A2, .7), (D3, .7), (FS3, .55), (A3, .5), (D4, .45), (FS4, .3)), 2.6, .11, 1.0)
    return done(put((hall(small(one, .3), 1.3, .4), -3, 0), (hall(small(two, .35), 1.8, .45), 0, .62), (drum(61.7, .8, .2, 1.1, .2), -8, 0), (drum(55, .5, .14, 1, .2), -13, .42), (drum(73.4 / 1, 1.1, .3, 1.1, .2), -4, .62),
                    (pan(bell(D5, 2.1, .7, ((.5, .5, 1.3), (1, 1, 1), (1.19, .3, .8), (2, .5, .5), (2.74, .35, .4), (4.1, .15, .2))), .2), -13, 1.0), (pan(bell(A5, 1.6, .5), -.3), -21, 1.28)), 3.4, 1.0)

def charm():
    """Something small in the pocket grows warm: two strokes of a clay bell and a breath."""
    clay = ((1, 1, 1), (1.58, .5, .6), (2.41, .4, .4), (3.9, .2, .25)); a, b = bell(D5 * 1.005, .9, .13, clay, 3), bell(A5 * .998, 1.1, .2, clay, 4)
    warm = pad(D3, 1.5, .45, .35, 240, 1100, 4) + .6 * pad(A3, 1.5, .5, .35, 300, 1500, 4); breath = noise(1.1, 500, 3800) * np.sin(np.pi * np.minimum(1, T(1.1) / 1.0)) ** 2
    return done(put((pan(a, -.25), -8, 0), (pan(b, .25), -7, .17), (hall(b, 1.2, .8), -17, .17), (hall(warm, 1.0, .5), -2, .1), (hall(breath, .8, .5), -23, .12)), 1.7, .5)

# name: (variants, gain dB, jitter, bus, loop). Gains: loudest 50 ms as the stings of the bank next door (tools/audiocheck.mjs).
CUES = {
    'casket.open': ([casket_open()], -11, 0, 'ui', 0),
    'charm':       ([charm()], -14, .01, 'ui', 0),
    'chest.open':  ([chest_open(v) for v in range(2)], -3, .03, 'sfx', 0),
    'dawn.find':   ([dawn_find()], -10, 0, 'ui', 0),
    'dig':         ([dig(v) for v in range(3)], -3, .04, 'sfx', 1),
    'logo':        ([logo()], -11, 0, 'ui', 0),
    'page.turn':   ([page_turn(v) for v in range(3)], -6, .04, 'ui', 0),
    'quest.done':  ([quest_done()], -12, 0, 'ui', 0),
    'title.start': ([title_start()], -9, 0, 'ui', 0),
}

def main():
    keep = next((a[6:] for a in sys.argv if a.startswith('--wav=')), None); t = np.arange(int(HEAD * SR)) / SR - MARK
    out, pos, at = [np.repeat((.8 * np.exp(-(t / .00018) ** 2))[:, None], 2, 1)], int(HEAD * SR), {}
    for k in sorted(CUES):
        for i, x in enumerate(CUES[k][0]):
            at.setdefault(k, []).append((pos / SR, len(x) / SR)); out += [x, np.zeros((int(GAP * SR), 2))]; pos += len(x) + int(GAP * SR)
            if keep: os.makedirs(keep, exist_ok=True); write(f'{keep}/{k}_{i + 1}.wav', x)
    file = f'assets/sfx/{BANK}.mp3'
    with tempfile.TemporaryDirectory() as d:
        write(d + '/a.wav', np.concatenate(out))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', d + '/a.wav', '-map_metadata', '-1', '-af', 'aresample=%d:filter_size=64:cutoff=0.96' % OUT_SR, '-c:a', 'libmp3lame', '-q:a', str(QUALITY), '-compression_level', '0',
                        '-fflags', '+bitexact', '-flags:a', '+bitexact', '-id3v2_version', '0', '-write_id3v1', '0', ROOT + '/' + file], check=True)
    num = lambda v, d=5: ('%.*f' % (d, v)).rstrip('0').rstrip('.') or '0'; size = os.path.getsize(ROOT + '/' + file)
    lines = [l for l in src.split('\n') if f"['{BANK}'," not in l and not l.startswith(f'  {BANK}: {{')]
    lines[0] = '// Generated by tools/sfxpack.py from recordings (sources: assets/sfx/CREDITS.txt), bank `dawn` by tools/sfx/dawn.py. Do not edit.'
    i = next(k for k, l in enumerate(lines) if l.startswith('  far: {')); lines.insert(i, f"  {BANK}: {{ file: '{file}', dur: {num(pos / SR, 3)}, ch: 2, sr: {OUT_SR}, order: {ORDER}, bytes: {size} }},")
    a = next(k for k, l in enumerate(lines) if l.startswith('export const SFX_CUES')) + 1; b = lines.index('};', a)
    rows = {re.match(r"  '?([\w.]+)'?:", l)[1]: l for l in lines[a:b]}
    for k, (v, g, j, bus, loop) in CUES.items(): rows[k] = f"  {k if re.fullmatch(r'[a-z0-9_]+', k) else repr(k)}: ['{BANK}', {num(g, 2)}, {num(j, 3)}, '{bus}', {loop}, [{', '.join(num(t) for p in at[k] for t in p)}]],"
    lines[a:b] = [rows[k] for k in sorted(rows)]
    open(TABLE, 'w').write('\n'.join(lines)); print(f'{BANK}: {len(CUES)} cues, {pos / SR:.1f} s, {size / 1000:.0f} kB')

def write(path, x):
    with wave.open(path, 'wb') as w: w.setnchannels(x.shape[1]); w.setsampwidth(2); w.setframerate(SR); w.writeframes(np.round(np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())

main()
