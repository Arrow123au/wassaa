#!/usr/bin/env python3
"""Stage A: guns, tails, mechanics, reloads, brass, whizzes, explosions, from CC0 recordings.
usage: python3 -I guns.py WORK [only-prefix ...]    (reads WORK/ext, writes WORK/stage_a/*.wav, cues.json, sources.json; same input → same bytes)"""
import os, sys, json, glob
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from work import WORK
import numpy as np
from dsp import *
ROOT = WORK[:-1]
FA = ROOT + '/ext/firearm/lib/Prepared SFX Library/'; FS = ROOT + '/ext/fs/'; OGA = ROOT + '/ext/oga/'; OUT = ROOT + '/stage_a/'
ONLY = sys.argv[1:]
TIMES = {}
for l in open(os.path.dirname(os.path.abspath(__file__)) + '/firearm_shots.txt'):
    n, r = l.split('.wav '); TIMES[n] = [float(q) for q in r.split('[')[1].split(']')[0].split(',')]
cues, used = {}, set()

# ---- sources -------------------------------------------------------------------------------------------------
def shot(name, k=0, ch=0, sec=1.5, back=1.5):
    """Shot k of a file of the firearm library, one microphone, from `back` ms before the attack."""
    used.add('firearm'); x = load(FA + name + '.wav', ch); i = int(TIMES[name][k % len(TIMES[name])] * SR)
    j = onset(x, i - ms(40), i + ms(60), 0.08) - ms(back); return hp(fit(x[max(0, j):max(0, j) + ms(sec * 1000)], ms(sec * 1000)), 32, 3)
def fs(i, t0, t1, ch=None, seek=True, clean=0.0, back=1.0, frac=0.12, high=60):
    """Piece t0…t1 (s) of a Freesound recording, started at its attack; clean: strength of the noise gate."""
    used.add('fs' + str(i)); k = ('fs', i, ch, clean)
    if k not in _pre:
        x = load(FS + str(i) + '/sound.ogg', ch); _pre[k] = denoise(x, clean) if clean else x
    x = _pre[k]; a, b = int(t0 * SR), min(len(x), int(t1 * SR))
    if seek: a = max(0, onset(x, a, min(b, a + ms(250)), frac) - ms(back))
    y = x[a:b]; return fade(hp(y, high, 2) if high else y, 0.5, min(30, len(y) / SR * 250))
_pre = {}
def ogaf(slug, f): used.add('oga-' + slug); return load(OGA + slug + '/' + f)

def put(cue, files, gain=0, jitter=0.03, src=None, peak=-1.0, norm_family=True, bus='sfx', loop=False, bank=None):
    if ONLY and not any(cue.startswith(o) for o in ONLY): return
    names = []; files = [f - f.mean() * 0 for f in files]
    # one gain for the family keeps the natural differences, each file still within 2.5 dB of the peak
    pk = [np.abs(f).max() for f in files]
    for i, f in enumerate(files):
        y = f * (db(peak) / pk[i]) * (1 if not norm_family else 1)
        a = onset(y, 0, len(y), 0.02); y = y[max(0, a - ms(1.5)):]
        e = envl(y, 10); last = np.nonzero(e > e.max() * db(-58))[0]; y = y[:min(len(y), last[-1] + ms(15))]
        y = fade(y, 0.4, min(60, len(y) / SR * 120)); y -= np.linspace(y[0], y[-1], len(y)) * 0
        n = cue.replace('.', '_') + f'_{i + 1}.wav'; save(OUT + n, y); names.append(n)
    c = {'files': names, 'gain': gain, 'jitter': jitter, 'bus': bus, 'loop': loop, 'src': src or 'firearm'}
    if bank: c['bank'] = bank
    cues[cue] = c

# ---- rooms ---------------------------------------------------------------------------------------------------
def room(seed, size=(14, 9, 4), t60=0.75, early=1.0, late=0.55, dull=3200):
    """Impulse response of a hard room: image sources of a box and a dense tail that loses its highs first."""
    r = np.random.default_rng(seed); n = ms(t60 * 1000); h = np.zeros(n); S = np.array(size, float)
    src, mic = S * (0.35 + r.random(3) * .3), S * (0.35 + r.random(3) * .3)
    for i in range(-3, 4):
        for j in range(-3, 4):
            for k in range(-2, 3):
                o = abs(i) + abs(j) + abs(k)
                if not o: continue
                p = np.array([2 * S[0] * (i // 2) + (src[0] if i % 2 == 0 else 2 * S[0] - src[0]), 2 * S[1] * (j // 2) + (src[1] if j % 2 == 0 else 2 * S[1] - src[1]),
                              2 * S[2] * (k // 2) + (src[2] if k % 2 == 0 else 2 * S[2] - src[2])])
                d = np.linalg.norm(p - mic); q = int(d / 343 * SR)
                if q < n: h[q] += early * 0.82 ** o * 3 / d * (1 if r.random() < .5 else -1)
    t = np.arange(n) / SR; out = np.zeros(n)
    for f0, f1, tt in ((60, 300, 1.15), (300, 1200, 1.0), (1200, 4000, .72), (4000, 12000, .42)):
        z = r.standard_normal(n); z = fcurve(z, lambda f: 1 / (1 + (f0 / np.maximum(f, 1)) ** 4) ** .5 / (1 + (f / f1) ** 4) ** .5); out += z / z.std() * np.exp(-6.9 * t / (t60 * tt)) * np.sqrt(f1 / f0) / 40
    out *= np.clip((t - 0.012) / 0.03, 0, 1) * late; return lp(h + out, dull, 1)

# ---- shots ---------------------------------------------------------------------------------------------------
# near: [(file, shot, microphone, speed) per variant]; body: the distant recording of the same gun or a bigger one, it gives
# the air behind the muzzle; punch: what fills 150-400 Hz; oct: balance of the octaves 63 Hz … 16 kHz; t20: ms to -20 dB.
N = lambda f, *v: [(f, k, c, r) for k, c, r in v]
SETS = {
 'pistol':       dict(near=N('Walther PPQ/X_39P', (0, 0, 1.0), (1, 0, 1.0), (2, 1, 1.01), (0, 1, .985)), body=('Walther PPQ/X_31P', 1.05), punch=('Bersa/F_47P', .80), pg=-3,
   t20=170, drive=2.6, oct=[-16, -7, -2, -1, -1, -2, -5, -10, -17], mech=('pm', -17, 26), len=360),
 'pistol_heavy': dict(near=N('1911/A_42P', (0, 0, .94), (1, 0, .95), (0, 1, .93), (1, 1, .96)), body=('1911/A_34P', .9), punch=('Smith & Wesson 642/V_27P', .60), pg=0,
   t20=215, drive=3.0, oct=[-11, -3, 0, -2, -3, -4, -7, -12, -19], mech=('pm', -17, 34), len=430),
 'revolver':     dict(near=N('Smith & Wesson 642/V_27P', (0, 0, .92), (1, 0, .90), (0, 1, .91), (1, 1, .93)), body=('Smith & Wesson 642/V_22P', .85), punch=('Model 1894/L_23P', .72), pg=-1,
   t20=265, drive=3.0, oct=[-10, -2, -1, 0, -4, -3, -4, -9, -16], mech=None, len=520),
 'smg':          dict(near=N('Carl Gustav M45/G_31P', (0, 0, 1.03), (1, 0, 1.03), (2, 0, 1.04), (0, 1, 1.02), (1, 1, 1.04)), body=('Carl Gustav M45/G_20P', 1.05), punch=('Walther PPQ/X_39P', .72), pg=-4,
   t20=145, drive=2.6, oct=[-18, -8, -3, -2, 0, -1, -4, -9, -16], mech=('sm', -13, 24), len=290),
 'smg_heavy':    dict(near=N('PPSh/P_30P', (0, 0, .86), (1, 0, .87), (2, 0, .85), (3, 1, .86), (4, 1, .88)), body=('PPSh/P_16P', .85), punch=('1911/A_42P', .62), pg=0,
   t20=175, drive=3.0, oct=[-11, -3, 0, -2, -3, -2, -6, -11, -18], mech=('sm', -14, 30), len=330),
 'shotgun':      dict(near=N('Mossberg/N_30P', (0, 0, .90), (1, 0, .91), (0, 1, .89), (1, 1, .92)), body=('Mossberg/N_26P', .82), punch=('CD/H_21P', .56), pg=1,
   t20=300, drive=3.6, oct=[-7, -1, 0, -1, -2, -4, -6, -9, -15], mech=None, len=620),
 'shotgun_semi': dict(near=N('Nova/O_21P', (0, 0, 1.0), (1, 0, .99), (0, 1, 1.01), (1, 1, .98)), body=('Nova/O_17P', .92), punch=('Model 12/K_22P', .70), pg=-1,
   t20=240, drive=3.2, oct=[-11, -3, 0, 0, -3, -1, -3, -8, -15], mech=('gm', -15, 48), len=520),
 'rifle_light':  dict(near=N('AR-15/D_32P', (0, 0, 1.06), (1, 0, 1.05), (0, 1, 1.04), (1, 1, 1.07)), body=('AR-15/D_24P', 1.05), punch=('Savage 10 .300 Blackout/T_27P', .82), pg=-3,
   t20=185, drive=2.8, oct=[-16, -7, -2, -3, -1, 0, -2, -8, -15], mech=('rm', -16, 28), len=400),
 'rifle_mid':    dict(near=N('AK-47/C_28P', (0, 0, .97), (1, 0, .96), (2, 0, .98), (3, 1, .97), (1, 1, .95)), body=('AK-47/C_31P', .95), punch=('SKS/U_14P', .66), pg=0,
   t20=205, drive=3.2, oct=[-10, -3, 0, 0, -1, -3, -6, -11, -18], mech=('am', -14, 32), len=430),
 'rifle_heavy':  dict(near=N('SKS/U_14P', (0, 0, .86), (1, 0, .85), (2, 0, .87), (3, 1, .86)), body=('SKS/U_19P', .8), punch=('Marlin 336/I_22P', .58), pg=1,
   t20=240, drive=3.4, oct=[-7, -1, 0, -2, -3, -3, -6, -11, -18], mech=('am', -16, 40), len=500),
 'dmr':          dict(near=N('Savage 10 .300 Blackout/T_27P', (0, 0, .94), (1, 0, .95), (0, 1, .93), (1, 1, .96)), body=('Savage 10 .300 Blackout/T_17P', .88), punch=('1917/B_24P', .70), pg=-1,
   t20=290, drive=3.0, oct=[-12, -4, 0, -2, -3, 0, -2, -7, -14], mech=('rm', -18, 42), len=620),
 'sniper':       dict(near=N('Mosin Nagant/M_21P', (0, 0, .90), (1, 0, .91), (2, 1, .89), (3, 1, .90)), body=('Mosin Nagant/M_26P', .82), punch=('Tikka/W_29P', .60), pg=1,
   t20=350, drive=3.6, oct=[-7, -1, 0, -1, -2, -2, -3, -8, -15], mech=None, len=780),
 'antimat':      dict(near=N('Tikka/W_29P', (0, 0, .66), (1, 0, .67), (0, 1, .65), (1, 1, .68)), body=('Tikka/W_24P', .62), punch=('Mossberg/N_30P', .42), pg=3,
   t20=440, drive=4.4, oct=[-2, 1, 0, -2, -3, -4, -6, -10, -17], mech=None, len=980),
 'lmg':          dict(near=N('Arisaka/E_25P', (0, 0, .97), (1, 0, .96), (0, 1, .98), (1, 1, .95)), body=('Arisaka/E_18P', .95), punch=('1917/B_24P', .62), pg=1,
   t20=190, drive=3.8, oct=[-8, -2, 0, -1, -1, -2, -5, -9, -16], mech=('lm', -11, 26), len=400),
}
def mech(kind, v):
    P = {'pm': [(393734, 3.85, 4.05, 1.1), (393734, 15.62, 15.85, 1.1), (393734, 24.80, 25.0, 1.1), (393734, 28.40, 28.6, 1.1)],
         'sm': [(142893, 6.93, 7.15, 1.35), (142893, 13.10, 13.3, 1.3), (263513, 4.24, 4.45, 1.3), (427599, 4.22, 4.42, 1.35), (142893, 15.24, 15.4, 1.3)],
         'rm': [(263513, 4.24, 4.5, 1.05), (427599, 4.22, 4.5, 1.1), (427599, 2.02, 2.25, 1.15), (142893, 9.28, 9.5, 1.1)],
         'am': [(142893, 3.68, 3.95, .95), (142893, 15.24, 15.5, .9), (263513, 3.64, 3.9, .9), (427599, 2.02, 2.3, .95), (263513, 4.24, 4.5, .88)],
         'gm': [(370344, 1.94, 2.2, .95), (370344, 2.80, 3.05, .95), (370344, 3.66, 3.9, .95), (370344, 6.11, 6.35, .95)],
         'lm': [(855598, .38, .62, 1.1), (142893, 7.05, 7.3, .75), (263513, 3.64, 3.9, .75), (427599, 4.22, 4.5, .78)]}[kind]
    i, a, b, r = P[v % len(P)]; return norm(hp(rate(fs(i, a, b, clean=.8 if i != 855598 else 1), r), 350), 0)

def near(name, v, S):
    f, k, ch, r = S['near'][v]; L = ms(S['len'])
    raw = norm(fit(rate(shot(f, k, ch, 1.8), r), L), 0)
    bf, br = S['body']; bs = TIMES[bf]; air = norm(fit(rate(shot(bf, v % len(bs), v % 2, 1.8), br), L), 0)
    pf, pr = S['punch']; low = norm(fit(rate(shot(pf, v % len(TIMES[pf]), (v + 1) % 2, 1.8), pr), L), 0)
    env = decay(L, S['t20'], 5, 14)
    t = np.arange(L) * 1000 / SR
    top = raw * db(-7 * (1 - np.exp(-t / 9)))                                               # the crack as recorded
    b1 = shape(raw, env, 34); b2 = shape(air, env * np.clip(t / 5, 0, 1), 30)               # its own echo, pulled up into a dense body
    b3 = shape(lp(hp(low, 90), 620), decay(L, S['t20'] * .8, 2, 20), 30)                    # punch
    x = mix((top, 0, 0), (b1, -5, 0), (b2, -8, 2), (b3, -3 + S['pg'], 0))[:L]
    x = balance(x, S['oct'], 14, .85)
    x = sat(x, S['drive'])
    x = balance(x, S['oct'], 6, .7, 1)
    if S['mech']:
        m, g, d = S['mech']; x = mix((norm(x, 0), 0, 0), (mech(m, v), g, d + v % 3 * 2))[:L]
    x = shape(norm(x, 0), decay(L, S['t20'] * 1.12, 3, 14), 11, 10)                          # no hole between the crack and the body
    e = envl(x, 8); tail = decay(L, S['t20'] * 1.12, 3, 14) * e.max(); x = x * np.minimum(1, np.maximum(tail / np.maximum(e, 1e-6), .05) ** .8)
    x = norm(sat(x, 1.5), -1); return fade(x, .2, S['len'] * .35)

MID = {  # distant recordings: (file, shot, microphone, speed) and tone
 'pistol': [('Walther PPQ/X_31P', 0, 0, 1.03), ('Walther PPQ/X_31P', 1, 1, 1.02), ('Bersa/F_41P', 0, 0, .98)],
 'pistol_heavy': [('1911/A_34P', 0, 0, .90), ('1911/A_34P', 2, 1, .91), ('1911/A_34P', 3, 0, .89)],
 'revolver': [('Smith & Wesson 642/V_22P', 0, 0, .86), ('Smith & Wesson 642/V_22P', 1, 1, .87), ('Smith & Wesson 642/V_22P', 0, 1, .85)],
 'smg': [('Carl Gustav M45/G_20P', 0, 0, 1.04), ('Carl Gustav M45/G_20P', 1, 1, 1.03), ('Carl Gustav M45/G_20P', 2, 0, 1.05)],
 'smg_heavy': [('PPSh/P_16P', 1, 0, .85), ('PPSh/P_16P', 2, 1, .86), ('PPSh/P_16P', 3, 0, .84)],
 'shotgun': [('Mossberg/N_26P', 0, 0, .84), ('Mossberg/N_26P', 1, 1, .85), ('Mossberg/N_26P', 2, 0, .83)],
 'shotgun_semi': [('Nova/O_17P', 0, 0, .96), ('Nova/O_17P', 1, 1, .97), ('CD/H_16P', 0, 0, .95)],
 'rifle_light': [('AR-15/D_24P', 0, 0, 1.05), ('AR-15/D_24P', 1, 1, 1.04), ('AR-15/D_24P', 0, 1, 1.06)],
 'rifle_mid': [('AK-47/C_31P', 0, 0, .94), ('AK-47/C_31P', 0, 1, .95), ('AK-47/C_31P', 0, 0, .97)],
 'rifle_heavy': [('SKS/U_19P', 0, 0, .82), ('SKS/U_19P', 1, 1, .83), ('SKS/U_19P', 2, 0, .81)],
 'dmr': [('Savage 10 .300 Blackout/T_17P', 0, 0, .92), ('Savage 10 .300 Blackout/T_17P', 1, 1, .93), ('1917/B_16P', 1, 0, .95)],
 'sniper': [('Mosin Nagant/M_26P', 0, 0, .84), ('Mosin Nagant/M_26P', 1, 1, .85), ('Mosin Nagant/M_26P', 2, 0, .83)],
 'antimat': [('Tikka/W_24P', 0, 0, .62), ('Tikka/W_24P', 1, 1, .63), ('1917/B_16P', 0, 0, .60)],
 'lmg': [('Arisaka/E_18P', 0, 0, .93), ('Arisaka/E_18P', 0, 1, .94), ('Marlin 336/I_17P', 0, 0, .90)],
}
def tilt(o, a, hi): return [q + a * (i - 3) * (1 if i > 3 else 0) + (hi if i > 5 else 0) for i, q in enumerate(o)]
def mid(name, v, S):
    f, k, ch, r = MID[name][v]; L = ms(720 + S['t20'] * 1.6)
    x = norm(fit(rate(shot(f, k, ch, 2.6), r), L), 0); t = np.arange(L) * 1000 / SR
    e = decay(L, S['t20'] * 3.2, 7, 40); y = shape(x, e, 26, 14)
    x = compress(mix((x, -2, 0), (y, -3, 0))[:L], .62, 5)
    x = balance(x, tilt(S['oct'], -2.2, -3), 14, .85); x = sat(x, 2.2)
    x = x * decay(L, S['t20'] * 4.6, 0); return fade(norm(lp(x, 6500, 1), -1), .5, 260)
def far(name, v, S):
    f, k, ch, r = MID[name][(v + 1) % 3]; L = ms(1150 + S['t20'] * 2.2); rr = np.random.default_rng(100 + v)
    x = norm(fit(rate(shot(f, k, ch, 3.0), r * .97), L), 0); t = np.arange(L) * 1000 / SR
    # the air smears the attack and hills answer: short diffusion, two or three late echoes, no highs
    h = np.zeros(ms(700)); h[0] = 1; n = ms(34); h[1:n] += rr.standard_normal(n - 1) * np.exp(-np.arange(n - 1) / (n * .3)) * .16
    for q, g in ((150 + 50 * v, .5), (290 + 70 * v, .34), (480 + 60 * v, .22)):
        m = ms(60); h[ms(q):ms(q) + m] += rr.standard_normal(m) * np.hanning(m) * g * .06
    y = compress(conv(shape(x, decay(L, S['t20'] * 5, 5, 60), 24, 20), h)[:L], .5, 6)
    y = balance(y, tilt(S['oct'], -5.5, -9), 18, .9); y = sat(y, 1.8)
    y = lp(y, 2300, 2) * decay(L, S['t20'] * 7.5, 0) * np.clip(t / 3 + .2, 0, 1); return fade(norm(y, -1), 2, 420)

SUP = {  # (recording, start, end, speed) of real suppressed shots
 'pistol': [(828790, .0, .4, 1.0), (828790, .75, 1.15, 1.0), (828790, 1.45, 1.9, 1.0)],
 'pistol_heavy': [(828790, .75, 1.15, .84), (693855, .0, .2, .9), (828790, 1.45, 1.9, .82)],
 'revolver': [(827945, .0, .4, .9), (828790, .0, .4, .8), (827945, .0, .4, .86)],
 'smg': [(828790, .75, 1.15, 1.14), (828790, .0, .4, 1.12), (828790, 1.45, 1.9, 1.16)],
 'smg_heavy': [(827945, .0, .4, 1.05), (693855, .0, .2, 1.0), (828790, .75, 1.15, .93)],
 'rifle_light': [(184360, 3.99, 4.6, 1.12), (184360, 1.99, 2.5, 1.1), (184360, 11.99, 12.5, 1.12)],
 'rifle_mid': [(184360, 1.99, 2.5, .97), (184360, 15.99, 16.4, .96), (184360, 3.99, 4.6, .98)],
 'rifle_heavy': [(184360, 11.99, 12.5, .86), (184360, 3.99, 4.6, .84), (184360, 1.99, 2.5, .85)],
 'dmr': [(182815, 5.99, 6.08, 1.05), (184360, 4.99, 5.7, 1.0), (182815, .99, 1.5, 1.04)],
 'sniper': [(182815, .99, 1.6, .92), (184360, 4.99, 5.7, .88), (182815, 5.99, 6.08, .9)],
 'antimat': [(182815, .99, 1.6, .70), (184360, 6.99, 7.7, .68), (182815, 5.99, 6.08, .7)],
 'lmg': [(184360, 15.99, 16.4, .90), (184360, 11.99, 12.5, .93), (184360, 1.99, 2.5, .91)],
 'shotgun': [(182815, .99, 1.5, .84), (827945, .0, .4, .72), (184360, 6.99, 7.7, .82)],
 'shotgun_semi': [(827945, .0, .4, .80), (182815, .99, 1.5, .95), (184360, 9.99, 10.6, .92)],
}
def sup(name, v, S):
    i, a, b, r = SUP[name][v]; t20 = min(210, S['t20'] * .72 + 20); L = ms(t20 * 1.9 + 40)
    s = norm(fit(rate(fs(i, a, b, ch=0, frac=.3, clean=.4), r), L), 0)
    f, k, ch, q = S['near'][v]; body = norm(fit(rate(shot(f, k, ch, 1.2), q * .92), L), 0)
    e = decay(L, t20, 6, 10)
    x = mix((shape(s, e, 22), 0, 0), (shape(lp(body, 900, 2), decay(L, t20 * .8, 3, 12), 24), -3, 0), (s * db(-3), -4, 0))[:L]
    o = [-14, -5, -1, 0, -2, -5, -9, -14, -21]; o = [p + (S['oct'][j] - SETS['rifle_mid']['oct'][j]) * .55 for j, p in enumerate(o)]
    x = sat(balance(x, o, 14, .85), 1.8); m = S['mech'] or ('gm' if 'shot' in name else 'rm', -14, 40)
    x = mix((norm(x, 0), 0, 0), (mech(m[0], v), max(-9, m[1] + 6), m[2] + 6 + v))[:L]
    return fade(norm(x, -1), .3, t20 * .5)

def do_shots():
    # level of the sets against each other (dB): a pistol is not a sniper rifle, but none disappears on a phone
    G = dict(pistol=-6, pistol_heavy=-4.5, revolver=-4, smg=-7, smg_heavy=-6, shotgun=-2.5, shotgun_semi=-3.5, rifle_light=-5, rifle_mid=-4.5, rifle_heavy=-3.5, dmr=-3, sniper=-1.5, antimat=0, lmg=-4.5)
    for n, S in SETS.items():
        if ONLY and not any(('shot.' + n).startswith(o) or o.startswith('shot.' + n) for o in ONLY): continue
        put(f'shot.{n}.near', [near(n, v, S) for v in range(len(S['near']))], G[n], .025, bank='guns')
        put(f'shot.{n}.mid', [mid(n, v, S) for v in range(3)], G[n] - 1, .03, bank='far')
        put(f'shot.{n}.far', [far(n, v, S) for v in range(3)], G[n] - 2, .035, bank='far')
        srcs = sorted({'fs' + str(q[0]) for q in SUP[n]})
        put(f'shot.{n}.sup', [sup(n, v, S) for v in range(3)], G[n] * .4 - 11 - (2.5 if n == 'rifle_light' else 0), .03, 'firearm ' + ' '.join(srcs), bank='guns')

def do_tails():
    o = []
    for f, k, ch, r, t0 in (('Tikka/W_24P', 0, 0, 1, 95), ('1917/B_16P', 1, 1, .95, 90), ('AK-47/C_31P', 0, 0, .97, 92), ('AR-15/D_24P', 0, 1, .92, 92)):
        x = shot(f, k, ch, 3.2); nz = load(FA + f + '.wav', ch)[ms(20):ms(400)]; x = denoise(hp(x, 110), .8, noise=hp(nz, 110)); x = rate(x[ms(t0):], r); L = ms(1900); x = fit(x, L)
        t = np.arange(L) * 1000 / SR; x = shape(x, decay(L, 900, 3, 180) * np.clip(t / 45, 0, 1) ** .7, 22, 30)
        x = balance(x, [-12, -4, 0, -1, -3, -7, -13, -22, -34], 10, .8); o.append(fade(sat(x, 1.5), 12, 700))
    put('tail.open', o, -14, .04, bank='far')
    o = []
    for v, (f, k, sz, tt) in enumerate((('AK-47/C_28P', 0, (16, 9, 4), .8), ('AR-15/D_32P', 1, (11, 7, 3.4), .62), ('1911/A_42P', 0, (24, 14, 6), 1.05), ('Mosin Nagant/M_21P', 1, (18, 12, 5), .9))):
        x = shot(f, k, 0, .12); x = fade(x, .2, 60); y = conv(x, room(40 + v, sz, tt))[:ms(1150)]; y = hp(y, 90)
        y = balance(y, [-12, -4, 0, 0, -1, -3, -8, -15, -26], 10, .8); y *= np.clip(np.arange(len(y)) / ms(6), 0, 1); o.append(fade(sat(y, 2), 4, 420))
    put('tail.indoor', o, -11, .04, bank='far')

# ---- mechanics, reloads --------------------------------------------------------------------------------------
def cl(i, a, b, r=1.0, high=110, bright=0, clean=.7, frac=.12):
    x = rate(fs(i, a, b, clean=clean, high=high, frac=frac), r)
    return eq(x, [(100, 0), (900, 0), (4000, bright), (12000, bright)]) if bright else x
def thunk(x, n=2, f=.36, hz=620, t20=75):
    """The weight of the part that moves: the loudest hits again, a tenth and more lower, short and dull."""
    e = envl(x, 6); y = np.zeros(len(x) + ms(220)); top = e.max()
    for _ in range(n):
        p = int(e.argmax()); g = e[p]
        if g < top * .3: break
        a = max(0, p - ms(5)); c = fade(rate(x[a:a + ms(130)], f), .5, 60); c = lp(hp(c, 85), hz, 2); c = c * decay(len(c), t20, 0); c = c / np.abs(c).max() * g / top
        y[a:a + len(c)][:len(y) - a] += c[:len(y) - a]; e[max(0, p - ms(90)):p + ms(90)] = 0
    return y / np.abs(y).max()
def warm(x, g=4, room_=-22, seed=7, low=-4):
    """Foley at arm's length: low-mid weight and a trace of space so that it does not sound like a dry click."""
    x = norm(eq(x, [(80, 0), (180, g), (420, g * .8), (1200, 0), (5000, 0), (12000, -2)]), 0)
    x = norm(mix((x, 0, 0), (thunk(x), low + (g - 4) * 1.2, 0)), 0)
    r = conv(x, room(seed, (6, 5, 3), .3, 1, .4, 4500)); r = norm(r, 0); y = mix((x, 0, 0), (r, room_, 4)); return norm(sat(y, 1.9), 0)
def tight(x, t20, L=None): L = L or len(x); x = fit(x, L); return x * np.minimum(1, decay(L, t20, 0) * 6)
def seq(*p): return mix(*[(norm(x, 0), g, d) for x, g, d in p])

def do_mech():
    put('mech.pistol', [warm(tight(cl(393734, a, a + .22, 1.05), 110)) for a in (3.85, 15.62, 24.80, 28.40)], -25, .05, 'fs393734')
    put('mech.smg', [warm(tight(mech('sm', v), 90)) for v in range(4)], -25, .05, 'fs142893 fs263513 fs427599')
    put('mech.rifle', [warm(tight(mech('am', v), 110)) for v in range(4)], -24, .05, 'fs142893 fs263513 fs427599')
    put('mech.dmr', [warm(cl(262598, a, b, 1.0)) for a, b in ((.42, .86), (1.50, 1.98), (3.85, 4.1))], -22, .04, 'fs262598')
    put('mech.lmg', [warm(tight(mech('lm', v), 130), 6) for v in range(4)], -22, .05, 'fs855598 fs142893 fs263513 fs427599')
    put('mech.shotgun', [warm(cl(755495, a, a + .62, 1.12)) for a in (.05, 1.32, 4.66, 7.0, 9.1)], -16, .04, 'fs755495')
    a = cl(802673, .08, .38, 1.05); b = cl(802673, .49, .80, 1.05); c = cl(802673, 1.0, 1.62, 1.1)
    put('mech.sniper', [warm(seq((a, -5, 0), (b, -1, 230), (c, 0, 470))), warm(cl(370345, 1.82, 3.05, 1.2)), warm(cl(370345, 6.02, 7.05, 1.15))], -16, .03, 'fs802673 fs370345')

def do_reload():
    P = put; s = 'reload.'; j = .03
    P(s + 'pistol.out', [warm(cl(456195, a, b)) for a, b in ((.15, .55), (3.66, 4.0), (9.25, 9.6))], -15, j, 'fs456195')
    P(s + 'pistol.in', [warm(cl(456195, a, b)) for a, b in ((4.9, 5.55), (7.9, 8.6), (10.7, 11.4))], -13, j, 'fs456195')
    P(s + 'pistol.bolt', [warm(cl(442560, .9, 1.55)), warm(cl(393734, 3.7, 4.15)), warm(seq((cl(393734, 13.05, 13.3), -4, 0), (cl(393734, 15.6, 15.9), 0, 190)))], -13, j, 'fs442560 fs393734')
    P(s + 'revolver.out', [warm(seq((cl(567611, 14.95, 15.2), -6, 0), (cl(567611, 81.8, 82.2), 0, 120))), warm(seq((cl(567611, 13.9, 14.1), -6, 0), (cl(567611, 76.45, 76.85), 0, 130)))], -14, j, 'fs567611')
    P(s + 'revolver.shell', [warm(cl(567611, a, a + .22)) for a in (72.28, 73.35, 74.68, 74.78)], -17, .06, 'fs567611')
    P(s + 'revolver.in', [warm(seq((cl(567611, 70.36, 70.6), -4, 0), (cl(501562, 11.84, 12.15), 0, 140))), warm(seq((cl(567611, 69.2, 69.5), -4, 0), (cl(501562, 14.88, 15.2), 0, 160)))], -14, j, 'fs567611 fs501562')
    P(s + 'smg.out', [warm(cl(263513, 2.15, 2.5, 1.14)), warm(cl(142893, 9.25, 9.6, 1.12))], -15, j, 'fs263513 fs142893')
    P(s + 'smg.in', [warm(cl(142893, 13.08, 13.45, 1.12)), warm(cl(263513, 1.5, 1.9, 1.15)), warm(cl(427599, 2.0, 2.35, 1.12))], -13, j, 'fs263513 fs142893 fs427599')
    P(s + 'smg.bolt', [warm(cl(142893, 6.6, 7.3, 1.15)), warm(cl(156674, 6.6, 7.2, 1.05, clean=1)), warm(cl(156674, 5.4, 6.0, 1.05, clean=1))], -13, j, 'fs142893 fs156674')
    P(s + 'rifle.out', [warm(cl(263513, .18, .55)), warm(cl(263513, 2.14, 2.55, .97)), warm(cl(142893, 9.25, 9.6, .92))], -14, j, 'fs263513 fs142893')
    P(s + 'rifle.in', [warm(cl(263513, 1.52, 1.95), 5), warm(cl(263513, 2.8, 3.2), 5), warm(seq((cl(263513, 1.0, 1.3), -9, 0), (cl(263513, 1.52, 1.95, .97), 0, 210)), 5)], -12, j, 'fs263513')
    P(s + 'rifle.bolt', [warm(cl(263513, 3.4, 4.0)), warm(seq((cl(142893, 2.12, 2.45), -3, 0), (cl(142893, 3.66, 4.0), 0, 190))), warm(seq((cl(427599, 3.38, 3.7), -2, 0), (cl(427599, 4.2, 4.6), 0, 170)))], -12, j, 'fs263513 fs142893 fs427599')
    P(s + 'dmr.out', [warm(seq((cl(855601, .38, .56, clean=1.2), -6, 0), (cl(263513, 2.14, 2.55, .84), 0, 90))), warm(cl(263513, .18, .55, .84))], -14, j, 'fs855601 fs263513')
    P(s + 'dmr.in', [warm(cl(508246, 8.5, 9.0, .92, clean=1), 5), warm(seq((cl(855601, .12, .33, clean=1.2), -7, 0), (cl(263513, 2.8, 3.2, .84), 0, 150)), 6)], -12, j, 'fs508246 fs855601 fs263513')
    P(s + 'dmr.bolt', [warm(cl(262598, .38, .9, .95), 5), warm(cl(262598, 5.2, 5.75, .95), 5), warm(cl(508246, 9.8, 10.75, 1.1, clean=1), 5)], -12, j, 'fs262598 fs508246')
    P(s + 'sniper.out', [warm(cl(802673, .08, .38, .95)), warm(cl(370345, .05, .72, 1.05))], -14, j, 'fs802673 fs370345')
    P(s + 'sniper.shell', [warm(cl(855580, .0, .30, .95, clean=.5), 5), warm(cl(508747, 9.0, 9.6, 1.1)), warm(cl(508747, 15.12, 15.5, 1.0))], -15, .05, 'fs855580 fs508747')
    P(s + 'sniper.in', [warm(seq((cl(855601, .12, .56, .9, clean=1.2), -3, 0), (cl(263513, 2.8, 3.2, .74), 0, 230)), 6), warm(cl(263513, 1.52, 1.95, .76), 6)], -12, j, 'fs855601 fs263513')
    P(s + 'sniper.bolt', [warm(seq((b0(), -2, 0), (cl(802673, 1.0, 1.62), 0, 330)), 5), warm(cl(370345, 7.88, 8.95, 1.0), 5)], -11, j, 'fs802673 fs370345')
    P(s + 'shotgun.shell', [warm(cl(508746, a, b), 6) for a, b in ((7.45, 8.05), (10.2, 10.65), (12.4, 12.8), (14.35, 14.8))], -13, .05, 'fs508746')
    P(s + 'shotgun.out', [warm(cl(263513, .18, .55, .78), 6), warm(cl(263513, 2.14, 2.55, .76), 6)], -13, j, 'fs263513')
    P(s + 'shotgun.in', [warm(cl(263513, 1.52, 1.95, .8), 7), warm(cl(263513, 2.8, 3.2, .78), 7)], -11, j, 'fs263513')
    P(s + 'shotgun.bolt', [warm(cl(755495, a, a + .66), 5) for a in (2.28, 5.62, 10.25)], -11, j, 'fs755495')
    belt = lambda a, r: tight(cl(318964, a, a + .75, r, high=700, clean=.3), 700)
    P(s + 'lmg.out', [warm(seq((cl(586544, 2.0, 2.7, clean=1), 0, 0), (cl(263513, .18, .55, .7), -3, 60)), 6), warm(seq((cl(142893, 9.25, 9.6, .7), 0, 0), (belt(4.4, .8), -14, 120)), 6)], -12, j, 'fs586544 fs263513 fs142893 fs318964')
    P(s + 'lmg.belt', [warm(seq((belt(6.75, .82), -5, 0), (belt(8.25, .78), -7, 160), (cl(460850, 11.2, 11.8, clean=1), -3, 60)), 5), warm(seq((belt(11.1, .8), -5, 0), (belt(15.2, .8), -7, 210), (cl(460850, 13.15, 13.75, clean=1), -3, 90)), 5)], -14, j, 'fs318964 fs460850')
    P(s + 'lmg.in', [warm(cl(855598, .0, .38, .85, clean=1), 6), warm(cl(142893, 13.08, 13.45, .72), 7)], -11, j, 'fs855598 fs142893')
    P(s + 'lmg.bolt', [warm(cl(855598, .0, .75, .92, clean=1), 6), warm(seq((cl(142893, 6.6, 6.9, .78), -2, 0), (cl(142893, 7.05, 7.4, .72), 0, 210)), 7)], -10, j, 'fs855598 fs142893')
def b0(): return cl(802673, .08, .38)

def do_misc():
    P = put
    P('dry', [warm(tight(cl(508247, 8.96, 9.2), 90), 5), warm(tight(cl(508247, 9.27, 9.5), 90), 5), warm(tight(cl(501562, 8.55, 8.8), 90), 5), warm(seq((cl(232867, 7.54, 7.7, .92, high=300), -3, 0), (tight(cl(501562, 11.84, 12.1), 90), 0, 4)), 5)], -13, .04, 'fs508247 fs501562 fs232867')
    P('swap', [warm(seq((cl(460850, a, a + .5, clean=1), -4, 0), (cl(272394, b, b + .35, clean=1), 0, c)), 5) for a, b, c in ((11.15, 5.18, 170), (13.15, 16.62, 210), (14.3, 18.3, 190))], -16, .05, 'fs460850 fs272394')
    P('jam', [warm(seq((cl(142893, 2.12, 2.4, .95), 0, 0), (cl(232867, 7.54, 7.7, .8, high=300), -6, 120)), 5), warm(seq((cl(508746, 1.44, 1.75), 0, 0), (cl(232867, 8.91, 9.05, .75, high=300), -5, 150)), 5)], -12, .03, 'fs142893 fs508746 fs232867')
    br = lambda a: cl(210102, a, a + .8, high=900, clean=1.2)
    P('unjam', [warm(seq((cl(142893, 6.6, 7.3), 0, 0), (br(4.08), -9, 430)), 5), warm(seq((cl(427599, 3.38, 3.7), -2, 0), (cl(427599, 4.2, 4.6), 0, 190), (br(7.6), -9, 420)), 5)], -11, .03, 'fs142893 fs427599 fs210102')
    P('case.concrete', [cl(210102, a, a + d, r, high=900, clean=1.3) for a, d, r in ((2.31, .95, 1), (4.08, .9, 1.03), (5.43, .8, .97), (7.6, .85, 1), (9.91, 1.0, 1.02))], -22, .08, 'fs210102')
    P('case.metal', [cl(460859, .25, 1.15, .88, high=700, clean=.3), cl(460859, 3.33, 4.3, .9, high=700, clean=.3), cl(460859, 6.63, 7.6, .85, high=700, clean=.3), cl(318964, 6.95, 7.55, .9, high=700, clean=.3)], -23, .08, 'fs460859 fs318964')
    P('case.soft', [norm(mix((norm(lp(cl(171322, a, a + .3, .8, high=250, clean=.3), 3200, 2), 0), 0, 0), (norm(lp(cl(436070, 2.05, 2.25, .7, high=120, clean=1), 700), 0), -5, 0)), 0) for a in (.94, 5.46, 10.12, 14.72, 25.3)], -27, .1, 'fs171322 fs436070')
    P('casehull', [warm(cl(147261, a, a + .75, high=180, clean=1), 3) for a in (2.70, 4.48, 6.51, 8.13)] + [warm(cl(436070, 1.59, 2.75, high=180, clean=1.1), 3)], -21, .07, 'fs147261 fs436070')
    # passes: the recording of real shots over the microphone; the whistle comes from the bullet, no oscillator
    def pas(a, b, r, up, lo=350): x = rate(fs(730351, a, b, seek=False, clean=.7, high=lo), r); e = envl(x, 12); p = int(np.argmax(e)); x = x[max(0, p - ms(up)):p + ms(260)]; return fade(x, up * .7, 170)
    P('whiz', [eq(pas(*q), [(300, -4), (1500, 2), (5000, 3), (12000, 0)]) for q in ((1.3, 2.1, 1.05, 70), (2.95, 3.6, 1.1, 60), (10.1, 11.3, 1.35, 90), (13.1, 14.3, 1.3, 90))] + [eq(fs(789222, .0, .5, seek=False, high=300), [(300, 0), (4000, 3)])], -14, .08, 'fs730351 fs789222')
    P('whiz_heavy', [sat(mix((norm(pas(*q, lo=150), 0), 0, 0), (norm(lp(pas(*q, lo=90), 700), 0), -4, 0)), 1.6) for q in ((1.3, 2.1, .72, 90), (10.1, 11.3, .85, 120), (13.1, 14.3, .8, 120))], -10, .06, 'fs730351')
    def crk(a, r, w): x = fs(730351, a, a + .4, frac=.35, clean=.4, high=250); x = rate(x, r); return norm(sat(shape(x, decay(len(x), w, 8, 5), 18), 2.2), 0)
    P('crack', [crk(5.1, 1.1, 120), crk(6.7, 1.05, 130), crk(9.45, 1, 150), mix((norm(shot('Mosin Nagant/M_21P', 2, 0, .09), 0), 0, 0), (norm(crk(9.45, 1.15, 110), 0), -5, 1))], -11, .06, 'fs730351 firearm')
    def ric(i, a, b, r=1.0, lo=700): x = fs(i, a, b, clean=.8, high=lo, frac=.4); return fade(rate(x, r), .5, 160)
    P('ricochet', [ric(148827, .425, 1.1), ric(148827, 3.0, 3.75, .94), ric(148840, 1.42, 1.75, 1.0, 500), ric(148840, .44, .8, .95, 500), ric(187533, 3.05, 3.55, .95, 500), ric(187533, 4.25, 4.65, 1, 500), ric(187533, 5.92, 6.5, 1.04, 500)], -17, .08, 'fs148827 fs148840 fs187533')

def do_boom():
    def lay(L, *p): return mix(*[(fit(fade(norm(x, 0), 0, 260), L), g, d) for x, g, d in p])[:L]
    tnt = lambda r=1: rate(fs(165808, 2.1, 6.0, ch=0, frac=.25, high=28), r)
    deb = lambda k, r=1: rate(fs(560510, *((0, 2.2), (3.0, 6.8), (8.0, 12.2))[k], ch=k % 2, high=60), r)
    gun = lambda f, k, r: rate(shot(f, k, 0, 1.2), r)
    L = ms(2900); o = []
    for v, (a, b, c) in enumerate(((tnt(), deb(1), gun('Tikka/W_29P', 0, .5)), (rate(fs(239137, 3.05, 5.0, ch=0, high=30), .92), deb(2, .95), gun('Mossberg/N_30P', 0, .45)), (tnt(.86), deb(2, 1.05), gun('Tikka/W_29P', 1, .45)))):
        x = lay(L, (shape(fit(norm(a, 0), L), decay(L, 1150, 4, 90), 10, 20), 0, 0), (b, -7, 25), (c, 1, 0)); x = balance(x, [-1, 1, 0, -1, -3, -5, -7, -10, -16], 10, .8)
        x = sat(x, 3.6); o.append(fade(x, .4, 1100))
    put('explode.near', o, 1, .03, 'fs165808 fs560510 fs239137 firearm', bank='guns')
    L = ms(3000); o = []
    for a, b in ((fs(187767, 6.35, 10.0, ch=0, high=30), deb(1, .85)), (fs(516914, .3, 4.2, ch=0, high=30), tnt(.8)), (fs(182822, 7.7, 9.2, ch=0, high=30), deb(2, .8))):
        x = lay(L, (shape(fit(norm(a, 0), L), decay(L, 1500, 3, 120), 12, 25), 0, 0), (lp(b, 1800), -9, 40)); x = balance(x, [-2, 1, 0, -2, -5, -9, -14, -22, -32], 12, .85); o.append(fade(sat(x, 2.4), 1, 1300))
    put('explode.mid', o, -3, .04, 'fs187767 fs516914 fs182822 fs560510 fs165808', bank='far')
    L = ms(3400); o = []
    for a in (fs(320788, 30.0, 34.0, seek=False, high=30), ogaf('muffled-distant-explosion', 'NenadSimic - Muffled Distant Explosion.wav'), fs(320788, 14.95, 18.5, seek=False, high=30)):
        x = fit(norm(hp(a, 35), 0), L); x = mix((x, 0, 0), (norm(fit(lp(rate(shot('Tikka/W_24P', 0, 0, 3), .5), 900), L), 0), -8, 0))[:L]; x = compress(shape(x, decay(L, 2100, 2, 200), 10, 40), .6, 8)
        x = balance(x, [-3, 0, 0, -4, -10, -18, -28, -40, -50], 12, .85); o.append(fade(sat(x, 2), 6, 1500))
    put('explode.far', o, -7, .05, 'fs320788 oga-muffled-distant-explosion firearm', bank='far')
    L = ms(1500); o = []
    for a, r in ((fs(693421, 0, 1.0, ch=0, high=50), 1), (fs(752628, 0, 1.6, ch=0, high=50), .95)):
        x = lay(L, (rate(a, r), 0, 0), (gun('AR-15/D_32P', 0, .8), -2, 0)); x = shape(x, decay(L, 420, 6, 25), 16, 10); x = balance(x, [-9, -3, 0, -1, -1, 0, -2, -5, -11], 10, .8); o.append(fade(sat(x, 3.6), .3, 700))
    put('flashbang', o, 0, .02, 'fs693421 fs752628 firearm', bank='guns')

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    if not ONLY:
        for f in glob.glob(OUT + '*.wav'): os.remove(f)
    elif os.path.exists(OUT + 'cues.json'): cues.update(json.load(open(OUT + 'cues.json')))
    want = lambda *p: not ONLY or any(o.startswith(q) or q.startswith(o) for o in ONLY for q in p)
    if want('shot'): do_shots()
    if want('tail'): do_tails()
    if want('mech'): do_mech()
    if want('reload'): do_reload()
    if want('dry', 'swap', 'jam', 'unjam', 'case', 'whiz', 'crack', 'ricochet'): do_misc()
    if want('explode', 'flashbang'): do_boom()
    src = {'firearm': {'title': 'The Free Firearm Sound Library', 'author': 'Ben Jaszczak, Brian Nelson, Kevin Heras, Matthew Nanney', 'licence': 'CC0 1.0', 'url': 'https://opengameart.org/content/the-free-firearm-sound-library'}}
    need = {w for c in cues.values() for w in c['src'].split()}
    for w in sorted(need - {'firearm'}):
        j = json.load(open((FS + w[2:] if w.startswith('fs') else OGA + w[4:]) + '/info.json'))
        t = j['title'].replace('Freesound - ', '').rsplit(' by ', 1)[0] if w.startswith('fs') else j['title']
        src[w] = {'title': t, 'author': j['author'], 'licence': 'CC0 1.0', 'url': j['url']}
    json.dump(dict(sorted(cues.items())), open(OUT + 'cues.json', 'w'), indent=1); json.dump(src, open(OUT + 'sources.json', 'w'), indent=1, ensure_ascii=False)
    print(len(cues), 'cues', sum(len(c['files']) for c in cues.values()), 'files', len(src), 'sources')
