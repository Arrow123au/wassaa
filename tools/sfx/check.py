"""check.py WORK [regex]: objective checks of stage_b. Per cue: loudness at gain, peak, attack ms, decay ms (-20 dB), centroid, share of energy >300 Hz, spread, most similar pair"""
import sys,os,json,re;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from snd_b import *
O=ROOT+'stage_b/';J=json.load(open(O+'cues.json'));pat=re.compile(sys.argv[1] if len(sys.argv)>1 else '.');bad=[]
def rd(f):
    w=wave.open(O+f);x=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(float)/32768;c=w.getnchannels();assert w.getframerate()==SR and w.getsampwidth()==2;return x.reshape(-1,c).T
def sim(a,b):
    n=nfft(len(a)+len(b));c=np.fft.irfft(np.fft.rfft(a,n)*np.conj(np.fft.rfft(b,n)),n);return np.abs(c).max()/np.sqrt((a*a).sum()*(b*b).sum())
tot={}
for k,c in J.items():
    X=[rd(f) for f in c['files']];tot[c['bus']+('L' if c['loop'] else '')]=tot.get(c['bus']+('L' if c['loop'] else ''),0)+sum(x.shape[1] for x in X)/SR
    if not pat.search(k):continue
    M=[x.mean(0) for x in X];A_=[];D=[];Ce=[];Hi=[];L=[];Pk=[];Pre=[]
    for x,m in zip(X,M):
        e=env(m,.003);p=int(np.argmax(e));a=np.nonzero(e>e[p]*.1)[0][0];A_.append((p-a)/SR*1000);q=np.nonzero(e>e[p]*.1)[0][-1];D.append((q-p)/SR*1000)
        s=np.abs(np.fft.rfft(m))**2;f=np.fft.rfftfreq(len(m),1/SR);Ce.append((s*f).sum()/s.sum());Hi.append(s[f>300].sum()/s.sum());Pk.append(db(np.abs(x).max()));Pre.append(np.nonzero(np.abs(m)>np.abs(m).max()*.02)[0][0]/SR*1000)
        y=sum(np.pad(kw(z),int(.4*SR))**2 for z in x);cs=np.cumsum(y);n=int(.4*SR);L.append(lufs((cs[n:]-cs[:-n]).max()/n)+c['gain'] if not c['loop'] else lufs(sum(np.mean(kw(z)**2) for z in x))+c['gain'])
        if abs(m.mean())>.001:bad.append((k,'dc',m.mean()))
        if not c['loop'] and max(abs(x[:,0]).max(),abs(x[:,-1]).max())>.003:bad.append((k,'edge',float(abs(x[:,0]).max()),float(abs(x[:,-1]).max())))
        if c['loop']:
            w=np.concatenate([x[:,-2000:],x[:,:2000]],1);j=np.abs(np.diff(w,axis=1));r=j[:,1999].max()/(np.percentile(j,99)+1e-9)
            if r>1.5:bad.append((k,'seam',round(float(r),2)))
        if Pre[-1]>4 and not c['loop'] and c['bus']!='amb':bad.append((k,'pre-silence ms',round(Pre[-1],1)))
    if max(Pk)>-1:bad.append((k,'peak',max(Pk)))
    sm=max((sim(M[i],M[j]) for i in range(len(M)) for j in range(i)),default=0) if not c['loop'] else 0
    if sm>.8:bad.append((k,'variants alike',round(sm,2)))
    print(f"{k:22s} n{len(X)} {np.mean([x.shape[1] for x in X])/SR:5.2f}s mom {min(L):6.1f}..{max(L):5.1f} pk{max(Pk):5.1f} att {np.median(A_):5.1f} dec {np.median(D):5.0f}ms c {min(Ce):5.0f}..{max(Ce):5.0f} >300Hz {np.median(Hi)*100:3.0f}% sim {sm:.2f}")
[bad.append((k,'gain>0',c['gain'])) for k,c in J.items() if c['gain']>0]
print('seconds:',{k:round(v,1) for k,v in tot.items()});print('PROBLEMS' if bad else 'no problems');[print(' ',b) for b in bad]
