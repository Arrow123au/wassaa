#!/usr/bin/env python3
"""Pack recorded sounds into sprite banks.

Usage: python3 -I tools/sfxpack.py STAGE_DIR [STAGE_DIR ...] [--check] [--bank=NAME]
A stage directory holds WAV files (44.1 kHz, 16 bit), cues.json and sources.json (format: docs/SOUNDS.md).
Writes  assets/sfx/<bank>.mp3    sprites behind a marker click
        assets/sfx/CREDITS.txt   every source that is really used
        js/data/sfx.js           bank list and cue table (generated, do not edit)
        docs/SOUNDS.md           only the list of sources between the two markers
Same input, same output: no dates, no metadata. Needs ffmpeg (libmp3lame) and numpy; the game needs neither.
Afterwards run tools/sfx/dawn.py: its bank is made from these ones and adds itself to js/data/sfx.js.
--check stops after the format check. --bank packs one bank again and leaves the other files alone (for tuning).
"""
import json, os, re, subprocess, sys, tempfile, wave
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 44100
GAP = .07            # silence between two sprites (s): an mp3 frame may not smear into its neighbour
MARK = .05           # the marker click sits here; the engine looks for it to learn the decoder's delay
HEAD = .30           # first sprite
ROLL = .12           # a loop is stored with this much of its other end before and after it
LICENCES = ('CC0 1.0', 'CC0', 'Public Domain')
# name: (channels, stored and decoded sample rate, mp3 quality, load order). VBR: silence costs nothing.
BANKS = {
    'ui':           (1, 32000, 5, 0),
    'guns':         (1, 32000, 5, 1),
    'foley':        (1, 32000, 7, 2),
    'sting':        (2, 32000, 6, 3),
    'far':          (1, 24000, 6, 4),
    'amb':          (1, 24000, 7, 5),
    'amb_port':     (2, 24000, 8, 9),
    'amb_refinery': (2, 24000, 8, 9),
    'amb_shipyard': (2, 24000, 8, 9),
    'amb_indoor':   (2, 24000, 8, 9),
    'amb_tide':     (2, 24000, 8, 9),
}
FIRST = ('guns', 'foley', 'ui')      # needed before the first shot: at most 3.2 MB together
MAX_FIRST, MAX_ALL = 3.2e6, 6e6
GUNS = ('shot', 'tail', 'mech', 'reload', 'dry', 'swap', 'jam', 'unjam', 'case', 'casehull', 'whiz', 'whiz_heavy', 'crack', 'ricochet', 'explode', 'flashbang')


def bank_of(name, cue, ch):
    if cue.get('bank'): return cue['bank']
    p = name.split('.')
    if p[0] == 'amb': return 'amb_' + p[1] if cue.get('loop') else 'amb'
    if ch == 2: return 'sting'
    if p[0] in GUNS: return 'far' if p[0] == 'tail' or p[-1] in ('mid', 'far') else 'guns'
    return 'ui' if cue['bus'] == 'ui' else 'foley'


def read(path):
    with wave.open(path) as w:
        if w.getframerate() != SR or w.getsampwidth() != 2: raise ValueError(f'{path}: {w.getframerate()} Hz, {w.getsampwidth() * 8} bit')
        return np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, w.getnchannels()).astype(np.float64) / 32768


def check(f, x, loop, slow):
    """Problems of one file: (errors, warnings)."""
    err, warn = [], []; m = np.abs(x).max(axis=1); pk = m.max() if len(m) else 0
    if pk < .01: return [f'{f}: silent'], []
    if (m >= .9999).sum() > 3: err.append(f'{f}: clipped')
    if abs(x.mean()) > .004: err.append(f'{f}: DC {x.mean():.4f}')
    if loop:
        step = np.abs(np.diff(x, axis=0)).max()
        if np.abs(x[0] - x[-1]).max() > step: err.append(f'{f}: the ends of the loop do not meet')
        return err, warn
    lead = np.argmax(m > pk * .003) / SR * 1000
    if slow: pass  # ambience swells
    elif lead > 5: err.append(f'{f}: {lead:.1f} ms of silence before the sound')
    elif lead > 2: warn.append(f'{f}: {lead:.1f} ms before the sound')
    if m[0] > pk * .06: err.append(f'{f}: starts with a click ({m[0] / pk:.3f})')
    if m[-1] > pk * .01: err.append(f'{f}: ends with a click ({m[-1] / pk:.3f})')
    return err, warn


def marker(ch):
    """A narrow symmetric pulse: its peak is found to the sample whatever the decoder does before it."""
    t = np.arange(int(HEAD * SR)) / SR - MARK
    return np.repeat((.8 * np.exp(-(t / .00018) ** 2))[:, None], ch, axis=1)


def encode(x, sr, q, out):
    ch = x.shape[1]; pcm = np.round(np.clip(x, -1, 1) * 32767).astype('<i2')
    with tempfile.TemporaryDirectory() as d:
        w = wave.open(d + '/a.wav', 'wb'); w.setnchannels(ch); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes()); w.close()
        cmd = ['ffmpeg', '-v', 'error', '-y', '-i', d + '/a.wav', '-map_metadata', '-1', '-af', 'aresample=%d:filter_size=64:cutoff=0.96' % sr, '-c:a', 'libmp3lame',
               '-q:a', str(q), '-compression_level', '0', '-fflags', '+bitexact', '-flags:a', '+bitexact', '-id3v2_version', '0', '-write_id3v1', '0', out]
        subprocess.run(cmd, check=True)


def used(cue): return cue.get('srcs') or str(cue['src']).split()
def num(v, d=5): return ('%.*f' % (d, v)).rstrip('0').rstrip('.') or '0'


def main():
    dirs = [a for a in sys.argv[1:] if not a.startswith('--')]; only = next((a[7:] for a in sys.argv if a.startswith('--bank=')), None)
    if not dirs: sys.exit(__doc__)
    cues, sources, errors, warnings = {}, {}, [], []
    for d in dirs:
        S = json.load(open(d + '/sources.json'))
        for k, v in S.items():
            if v.get('licence') not in LICENCES: errors.append(f'source {k}: licence {v.get("licence")!r}')
            if not str(v.get('url', '')).startswith('https://') or not v.get('title') or not v.get('author'): errors.append(f'source {k}: title, author or link missing')
            sources.setdefault(k, v)
        for k, c in json.load(open(d + '/cues.json')).items():
            if k in cues: errors.append(f'{k}: in two stages'); continue
            if not re.fullmatch(r'[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*){0,2}', k): errors.append(f'{k}: bad name')
            if not c['files']: errors.append(f'{k}: no files'); continue
            if c['bus'] not in ('sfx', 'ui', 'amb'): errors.append(f'{k}: bus {c["bus"]}')
            for s in used(c):
                if s not in S: errors.append(f'{k}: unknown source {s}')
            c['data'] = []
            for f in c['files']:
                try: x = read(os.path.join(d, f))
                except Exception as e: errors.append(str(e)); continue
                e, w = check(f, x, c.get('loop'), c['bus'] == 'amb'); errors += e; warnings += w; c['data'].append(x)
            cues[k] = c
    for w in warnings: print('warn ', w)
    for e in errors: print('ERROR', e)
    print(f'{len(cues)} cues, {sum(len(c["files"]) for c in cues.values())} files, {len(sources)} sources, {len(errors)} errors, {len(warnings)} warnings')
    if errors: sys.exit(1)
    if '--check' in sys.argv: return

    parts, table = {}, {}
    for k in sorted(cues):
        c = cues[k]; b = bank_of(k, c, c['data'][0].shape[1])
        if b not in BANKS: sys.exit(f'{k}: no bank {b}')
        parts.setdefault(b, []).append(k)
    os.makedirs(ROOT + '/assets/sfx', exist_ok=True); info = {}
    for b, (ch, sr, q, order) in BANKS.items():
        if b not in parts: continue
        out = [marker(ch)]; pos = len(out[0]); g = int(GAP * SR)
        for k in parts[b]:
            c = cues[k]; v = []
            for x in c['data']:
                if x.shape[1] != ch: x = np.repeat(x, ch, 1) if ch > x.shape[1] else x.mean(axis=1, keepdims=True)
                n = len(x)
                if c.get('loop'):
                    r = min(n, int(ROLL * SR)); x = np.concatenate([x[-r:], x, x[:r]]); at = pos + r
                    edge = np.minimum(1, np.minimum(np.arange(len(x)), np.arange(len(x))[::-1]) / 400); x = x * edge[:, None]
                else: at = pos
                v.append((at / SR, n / SR)); out += [x, np.zeros((g, ch))]; pos += len(x) + g
            table[k] = (b, c, v)
        path = f'{ROOT}/assets/sfx/{b}.mp3'
        if not only or only == b: encode(np.concatenate(out), sr, q, path)
        info[b] = dict(bytes=os.path.getsize(path), dur=pos / SR, ch=ch, sr=sr, order=order)
        print(f'{b:13} {len(parts[b]):4} cues {pos / SR:7.1f} s  {info[b]["bytes"] / 1000:7.0f} kB  {info[b]["bytes"] * 8 / (pos / SR) / 1000:5.0f} kbps   {pos / SR * sr * ch * 2 / 1e6:5.1f} MB as 16 bit')
    size = sum(i['bytes'] for i in info.values()); first = sum(info[b]['bytes'] for b in FIRST if b in info)
    print(f'total {size / 1e6:.2f} MB, {" + ".join(FIRST)} {first / 1e6:.2f} MB')
    if size > MAX_ALL or first > MAX_FIRST: sys.exit('ERROR too big')

    L = ['// Generated by tools/sfxpack.py from recordings (sources: assets/sfx/CREDITS.txt). Do not edit.',
         '// Banks: file, length (s), channels, sample rate to decode at, load order, size (bytes). A marker click sits at SFX_MARK.',
         f'export const SFX_MARK = {num(MARK)};', 'export const SFX_BANKS = {']
    for b, i in sorted(info.items(), key=lambda q: (q[1]['order'], q[0])):
        L.append(f"  {b}: {{ file: 'assets/sfx/{b}.mp3', dur: {num(i['dur'], 3)}, ch: {i['ch']}, sr: {i['sr']}, order: {i['order']}, bytes: {i['bytes']} }},")
    L += ['};', '// Cue: [bank, gain dB, pitch jitter, bus, loop, [start, length, start, length, ...] (s in the bank)]', 'export const SFX_CUES = {']
    for k in sorted(table):
        b, c, v = table[k]; key = k if re.fullmatch(r'[a-z0-9_]+', k) else f"'{k}'"
        L.append(f"  {key}: ['{b}', {num(c['gain'], 2)}, {num(c['jitter'], 3)}, '{c['bus']}', {1 if c.get('loop') else 0}, [{', '.join(num(t) for p in v for t in p)}]],")
    L += ['};', '']
    open(ROOT + '/js/data/sfx.js', 'w').write('\n'.join(L))

    by = {}
    for k, c in cues.items():
        for s in used(c): by.setdefault(s, set()).add(k)
    def line(s): v = sources[s]; return v['title'].strip().replace('\n', ' '), v['author'].strip(), v['licence'], v['url']
    order = sorted(by, key=lambda s: (re.sub(r'\d+', '', s), int((re.findall(r'\d+', s) or [0])[0]), s))
    T = ['FOGLINE sound effects: sources', '', 'Every recording below is in the public domain (CC0 1.0, https://creativecommons.org/publicdomain/zero/1.0/).',
         'No attribution is required; it is given with thanks. The recordings were cut, layered and mixed for the game.', '']
    for s in order: t, a, l, u = line(s); T.append(f'{t} - {a} - {l} - {u}')
    if any(q.get('via') == 'FSD50K' for q in sources.values()):
        T += ['', 'Many of the Freesound recordings were fetched through FSD50K (Eduardo Fonseca, Xavier Favory, Jordi Pons, Frederic Font, Xavier Serra;',
              'https://zenodo.org/records/4060432). The collection is CC BY 4.0; only clips that are CC0 themselves were used. Thanks to its authors.']
    open(ROOT + '/assets/sfx/CREDITS.txt', 'w').write('\n'.join(T) + '\n')
    doc = ROOT + '/docs/SOUNDS.md'; A, Z = '<!-- sources: generated by tools/sfxpack.py -->', '<!-- /sources -->'
    if os.path.exists(doc):
        s = open(doc).read()
        if A in s and Z in s:
            esc = lambda t: t.replace('|', '/').replace('<', '(').replace('>', ')')
            fam = lambda s: ', '.join(sorted({k.split('.')[0] for k in by[s]}))
            rows = ['| 題名 | 作者 | ライセンス | 使っている音 |', '|---|---|---|---|'] + [f'| [{esc(t)}]({u}) | {esc(a)} | {l} | {fam(q)} |' for q in order for t, a, l, u in [line(q)]]
            open(doc, 'w').write(s[:s.index(A) + len(A)] + '\n' + '\n'.join(rows) + '\n' + s[s.index(Z):])
    left = sorted(set(sources) - set(by))
    if left: print('not used by any cue, not credited:', ' '.join(left))


main()
