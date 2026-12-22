"""review.py: one line per cue of both stages. python3 -I review.py WORK [regex]
lvl: loudest 50 ms RMS incl. gain (dB); ph: same behind a 300 Hz high-pass; t20 ms; cen: centroid of loud part; hiss: level of the last quarter vs peak rms; spread: level range of variants; sim: highest similarity"""
import sys,json,re,wave,os,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from work import WORK
R=WORK[:-1]
db=lambda v:20*np.log10(max(v,1e-7))
def rd(p):
    w=wave.open(p);return (np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,w.getnchannels())/32768.)
def rms(x,n): 
    if len(x)<n: x=np.pad(x,(0,n-len(x)))
    c=np.concatenate([[0],np.cumsum(x*x)]); return np.sqrt((c[n:]-c[:-n])/n)
def hp300(x):
    N=len(x);X=np.fft.rfft(x,2*N);f=np.fft.rfftfreq(2*N,1/44100);X*=1/np.sqrt(1+(300/np.maximum(f,1))**8);return np.fft.irfft(X)[:N]
q=re.compile(sys.argv[1] if len(sys.argv)>1 else '.')
for s in 'ab':
    C=json.load(open(f'{R}/stage_{s}/cues.json'))
    for k in sorted(C):
        if not q.search(k): continue
        c=C[k];L=[];P=[];D=[];T=[];E=[];H=[];V=[];A=[]
        for f in c['files']:
            x=rd(f'{R}/stage_{s}/{f}').mean(1);r=rms(x,2205);m=r.max();i=int(r.argmax());L.append(db(m)+c['gain']);P.append(db(rms(hp300(x),2205).max())+c['gain'])
            D.append(len(x)/44100);b=np.nonzero(r[i:]>m*.1)[0];T.append(b[-1]/44.1)
            S=np.abs(np.fft.rfft(x[i:i+2205*4]*np.hanning(len(x[i:i+2205*4]))))**2;fr=np.fft.rfftfreq(len(x[i:i+2205*4]),1/44100);E.append((S*fr).sum()/S.sum())
            t=x[-max(2205,len(x)//4):-400];H.append(db(np.sqrt((t*t).mean()))-db(m));e=rms(x,441)[::441];V.append(e/np.linalg.norm(e))
            p=np.abs(x);A.append((p.argmax()-np.argmax(p>p.max()*.05))/44.1)
        sim=max([float(V[i][:min(len(V[i]),len(V[j]))]@V[j][:min(len(V[i]),len(V[j]))]) for i in range(len(V)) for j in range(i)] or [0])
        a=np.mean
        print(f'{s} {k:24} n{len(L):2} g{c["gain"]:6.1f} lvl{a(L):6.1f} ph{a(P)-a(L):6.1f} dur{a(D):5.2f} t20{a(T):6.0f} atk{a(A):6.1f} cen{a(E):6.0f} end{max(H):6.1f} spread{max(L)-min(L):5.1f} sim{sim:5.2f}')
