"""Small numpy tool box for the sound stages (mono float64, 44.1 kHz). No scipy."""
import subprocess, numpy as np
SR = 44100
_cache = {}

def load(path, ch=None):
    """Decode with ffmpeg. ch: None = mix, 0/1 = that channel (spaced microphones comb when they are summed)."""
    k = path
    if k not in _cache:
        r = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True)
        if not r.stdout: raise RuntimeError(path + ': ' + r.stderr.decode()[:200])
        _cache[k] = np.frombuffer(r.stdout, np.float32).reshape(-1, 2).astype(np.float64)
    x = _cache[k]
    return x.mean(1) if ch is None else x[:, ch].copy()

db = lambda g: 10 ** (g / 20)
ms = lambda t: int(round(t * SR / 1000))

def fcurve(x, fn, pad=2048):
    """Zero-phase filter: fn(freqs) → linear gain."""
    n = len(x) + pad; X = np.fft.rfft(x, n); f = np.fft.rfftfreq(n, 1 / SR)
    return np.fft.irfft(X * fn(f), n)[:len(x)]

def causal(x, mag):
    """Minimum-phase filter with the magnitude mag(freqs): no ringing before the attack."""
    n = 16384; f = np.fft.rfftfreq(n, 1 / SR); m = np.log(np.maximum(mag(f), 1e-5))
    c = np.fft.irfft(m, n); w = np.zeros(n); w[0] = 1; w[1:n // 2] = 2; w[n // 2] = 1
    h = np.fft.irfft(np.exp(np.fft.rfft(c * w)), n)[:8192]; h[4096:] *= np.linspace(1, 0, 4096)
    return conv(x, h)[:len(x)]

def conv(x, h):
    n = 1 << int(np.ceil(np.log2(len(x) + len(h)))); return np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(h, n), n)[:len(x) + len(h) - 1]

def hp(x, f, o=2): return causal(x, lambda q: 1 / np.sqrt(1 + (f / np.maximum(q, 1)) ** (2 * o)))
def lp(x, f, o=2): return causal(x, lambda q: 1 / np.sqrt(1 + (q / f) ** (2 * o)))
def eq(x, pts):
    """pts: [(Hz, dB) …], log-frequency interpolation, minimum phase."""
    a = np.log([p[0] for p in pts]); b = np.array([p[1] for p in pts], float)
    return causal(x, lambda q: db(np.interp(np.log(np.maximum(q, 10)), a, b)))

def rate(x, r):
    """Play r times faster (pitch and length), exact band-limited resampling."""
    if abs(r - 1) < 1e-6: return x.copy()
    pad = 256; x = np.concatenate([np.zeros(pad), x, np.zeros(pad)]); n = len(x); m = int(round(n / r)); X = np.fft.rfft(x); Y = np.zeros(m // 2 + 1, complex); k = min(len(X), len(Y))
    Y[:k] = X[:k]; y = np.fft.irfft(Y, m) * m / n
    return y[int(round(pad / r)):m - int(round(pad / r))]

def envl(x, win=5):
    """RMS envelope, centred window (ms)."""
    w = max(2, ms(win)); c = np.concatenate([[0], np.cumsum(np.concatenate([np.zeros(w // 2), x, np.zeros(w - w // 2)]) ** 2)])
    return np.sqrt(np.maximum(0, c[w:w + len(x)] - c[:len(x)]) / w)

def onset(x, i0, i1, frac=0.12):
    s = np.abs(x[max(0, i0):i1]); k = int(np.argmax(s > s.max() * frac)); return max(0, i0) + k

def fade(x, a=1.0, b=10.0):
    y = x.copy(); n = min(ms(a), len(y)); m = min(ms(b), len(y))
    if n > 1: y[:n] *= 0.5 - 0.5 * np.cos(np.pi * np.arange(n) / n)
    if m > 1: y[-m:] *= 0.5 + 0.5 * np.cos(np.pi * np.arange(1, m + 1) / m)
    return y

def fit(x, n): return x[:n] if len(x) >= n else np.concatenate([x, np.zeros(n - len(x))])

def mix(*parts):
    """(signal, dB, delay ms) …"""
    n = max(len(s) + ms(d) for s, _, d in parts); y = np.zeros(n)
    for s, g, d in parts: y[ms(d):ms(d) + len(s)] += s * db(g)
    return y

def norm(x, peak=-1.0): return x * (db(peak) / max(1e-9, np.abs(x).max()))
def rmsnorm(x, level=-20, n=None):
    s = x[:n] if n else x; return x * (db(level) / max(1e-9, np.sqrt((s ** 2).mean())))

def shape(x, target, maxg=36, win=6):
    """Give x the envelope `target` (array, linear): keeps the texture of the recording, changes only its decay."""
    e = envl(x, win) + 1e-7; g = np.minimum(target / e, db(maxg) * (target.max() / e.max()))
    k = ms(win) | 1; g = np.convolve(np.pad(np.log(np.maximum(g, 1e-6)), k // 2, 'edge'), np.ones(k) / k, 'valid')
    return x * np.exp(g[:len(x)])

def decay(n, t20, drop=0.0, tdrop=12.0):
    """Envelope that is 20 dB down after t20 ms, with a fast first drop (dB) with time constant tdrop ms."""
    t = np.arange(n) * 1000 / SR
    return db(-20 * t / t20) * (db(-drop) + (1 - db(-drop)) * np.exp(-t / tdrop))

def sat(x, drive):
    """Soft saturation: peak in = 1 → denser sound, no hard edges."""
    y = x / np.abs(x).max() * drive; return np.tanh(y) / np.tanh(drive)

def compress(x, ratio, win=8, thr=-40):
    e = np.maximum(envl(x, win), db(thr) * envl(x, win).max()); return x * (e / e.max()) ** (ratio - 1)

def denoise(x, amount=1.0, q=20, floor=0.03, over=2.2, noise=None):
    """Spectral gate; the noise profile is the q-th percentile of the frames (or of `noise`)."""
    N, H = 1024, 256; w = np.sqrt(np.hanning(N + 1)[:N])
    def frames(s): s = np.concatenate([np.zeros(N), s, np.zeros(2 * N)]); k = (len(s) - N) // H; return np.fft.rfft(np.stack([s[i * H:i * H + N] * w for i in range(k)]), axis=1), len(s)
    X, L = frames(x); A = np.abs(X)
    p = np.percentile(np.abs(frames(noise)[0]) if noise is not None else A, 50 if noise is not None else q, axis=0) * over * amount
    G = np.clip(1 - (p[None] / (A + 1e-9)) ** 2, floor, 1)
    G = np.maximum(G, np.vstack([G[1:], G[-1:]]) * .7); G = (np.pad(G, ((0, 0), (1, 1)), 'edge')[:, :-2] + 2 * G + np.pad(G, ((0, 0), (1, 1)), 'edge')[:, 2:]) / 4
    y = np.zeros(L); F = np.fft.irfft(X * G, N, axis=1) * w
    for i in range(len(F)): y[i * H:i * H + N] += F[i]
    return y[N:N + len(x)] * (H * 2 / N)

OCT = np.array([63, 125, 250, 500, 1000, 2000, 4000, 8000, 16000.])
def octaves(x):
    n = max(len(x), 4096); P = np.abs(np.fft.rfft(x, n)) ** 2; f = np.fft.rfftfreq(n, 1 / SR)
    e = np.array([P[(f >= c / 1.414) & (f < c * 1.414)].sum() for c in OCT]) + 1e-12
    return 10 * np.log10(e / e.sum())
def balance(x, target, lim=12, amount=1.0, rounds=2):
    """Match the octave balance to `target` (dB per octave, only differences count)."""
    t = np.array(target, float); t = t - 10 * np.log10((10 ** (t / 10)).sum())
    for _ in range(rounds):
        g = np.clip((t - octaves(x)) * amount, -lim, lim); x = eq(x, [(30, g[0] - 6)] + list(zip(OCT, g)))
    return x

def save(path, x):
    y = np.clip(np.round(x * 32767), -32768, 32767).astype('<i2')
    import wave
    with wave.open(path, 'wb') as w:
        w.setnchannels(1 if y.ndim == 1 else y.shape[1]); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes())
