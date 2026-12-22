"""ends.py: files that break off. drop of the level (10 ms RMS) within the last 40 ms, and level there relative to the peak"""
import json,wave,os,sys,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from work import WORK
R=WORK[:-1];db=lambda v:20*np.log10(max(v,1e-7))
for s in 'ab':
    for k,c in json.load(open(f'{R}/stage_{s}/cues.json')).items():
        if c.get('loop'): continue
        for i,f in enumerate(c['files']):
            w=wave.open(f'{R}/stage_{s}/{f}');x=(np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768.).reshape(-1,w.getnchannels()).mean(1)
            r=np.array([np.sqrt((x[j:j+441]**2).mean()) for j in range(0,len(x)-440,441)]);m=r.max();e=r[max(0,len(r)-6):max(1,len(r)-3)].max()
            if db(e)-db(m)>-17: print(s,k,i+1,f'{len(x)/44100:.2f}s level 50 ms before the end {db(e)-db(m):.1f} dB, at gain {db(e)+c["gain"]:.0f}')
