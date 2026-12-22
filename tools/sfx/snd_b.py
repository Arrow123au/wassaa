"""DSP helpers for foley.py (numpy only). All signals: float64 mono, 44.1 kHz."""
import wave,os,sys,pickle,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from work import WORK
SR=44100
ROOT=WORK
FS=ROOT+'ext/fsd50k/'
META=pickle.load(open(FS+'idx.pkl','rb'))            # CC0 clips only: id -> split,title,uploader,desc,tags,labels
# CC0 by tag, but the uploader's own text contradicts it, is ambiguous, or says that other people's files are inside
REJECT={'185838','185842','185822','336888','318092','135034','263786','132929','127845','150305','191289','350602','350604','366111','317386','318973','175389','209578','420670','380840','328615'}
USED=set(); _c={}; _k={}
db=lambda v:20*np.log10(np.maximum(np.abs(v),1e-9))
A=lambda d:10**(d/20)
def rng(*k):
    h=2166136261
    for ch in '/'.join(map(str,k)): h=((h^ord(ch))*16777619)&0xffffffff
    return np.random.default_rng(h)
# ---------- filters (causal biquad responses, applied by FFT; circ=True keeps loops seamless)
def _H(sp,n):
    z=np.exp(-2j*np.pi*np.arange(n//2+1)/n);H=np.ones(n//2+1,complex)
    for s in sp:
        t,f=s[0],min(s[1],SR*.49);w=2*np.pi*f/SR;c=np.cos(w)
        if t in('hp4','lp4'):
            for Q in(.541,1.307):H*=_H([(t[:2],f,Q)],n)
            continue
        Q=s[2] if len(s)>2 else .707;al=np.sin(w)/(2*Q)
        if t=='hp':b=[(1+c)/2,-(1+c),(1+c)/2];a=[1+al,-2*c,1-al]
        elif t=='lp':b=[(1-c)/2,1-c,(1-c)/2];a=[1+al,-2*c,1-al]
        elif t=='bp':b=[al,0,-al];a=[1+al,-2*c,1-al]
        elif t=='no':b=[1,-2*c,1];a=[1+al,-2*c,1-al]
        elif t=='pk':g=10**(s[3]/40);b=[1+al*g,-2*c,1-al*g];a=[1+al/g,-2*c,1-al/g]
        elif t in('ls','hs'):
            g=10**(s[2]/40);al=np.sin(w)/2*np.sqrt(2);r=2*np.sqrt(g)*al;e=1 if t=='ls' else -1
            b=[g*((g+1)-e*(g-1)*c+r),2*e*g*((g-1)-e*(g+1)*c),g*((g+1)-e*(g-1)*c-r)]
            a=[(g+1)+e*(g-1)*c+r,-2*e*((g-1)+e*(g+1)*c),(g+1)+e*(g-1)*c-r]
        H*=(b[0]+b[1]*z+b[2]*z*z)/(a[0]+a[1]*z+a[2]*z*z)
    return H
def nfft(n):
    m=1
    while m<n:m*=2
    return m
def eq(x,*sp,circ=False,tail=0):
    if circ: return np.fft.irfft(np.fft.rfft(x)*_H(sp,len(x)),len(x)) if len(x)%2==0 else eq(x[:-1],*sp,circ=True)
    n=len(x)+int(tail*SR);m=nfft(n+8192);return np.fft.irfft(np.fft.rfft(x,m)*_H(sp,m),m)[:n]
def conv(x,h,circ=False):
    if circ:
        n=len(x);hh=np.zeros(n);
        for i in range(0,len(h),n):hh[:len(h[i:i+n])]+=h[i:i+n]
        return np.fft.irfft(np.fft.rfft(x)*np.fft.rfft(hh),n)
    n=len(x)+len(h)-1;m=nfft(n);return np.fft.irfft(np.fft.rfft(x,m)*np.fft.rfft(h,m),m)[:n]
# ---------- sources
def raw(i):
    i=str(i)
    if i not in _c:
        assert i in META and i not in REJECT,'not usable: '+i
        w=wave.open(FS+f'clips/{i}.wav');x=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(float)/32768
        if w.getnchannels()==2:x=x.reshape(-1,2).mean(1)
        assert w.getframerate()==SR;_c[i]=eq(x-x.mean(),('hp',25))
    USED.add(i);return _c[i]
def clean(i,k=1.6,floor=-22,q=12,ref=None):
    """raw clip with stationary noise removed: spectral gate against the q-th percentile spectrum (or the span ref=(a,b))"""
    key=(str(i),k,floor,q,ref)
    if key in _k: USED.add(str(i)); return _k[key]
    x=raw(i);N=1024;h=256;w=np.hanning(N+1)[:-1];y=np.pad(x,(N,N+h-len(x)%h))
    m=(len(y)-N)//h+1;X=np.fft.rfft(y[np.arange(m)[:,None]*h+np.arange(N)]*w);P=np.abs(X)**2
    if ref:n=P[int(ref[0]*SR/h)+4:int(ref[1]*SR/h)+4].mean(0)
    else:
        e=P[4:-4].sum(1) if m>20 else P.sum(1);v=P[4:-4] if m>20 else P;v=v[e>1e-9] if (e>1e-9).any() else v
        n=np.percentile(v,q,axis=0)*1.5
    n=np.convolve(np.pad(n,2,mode='edge'),np.ones(5)/5,'valid')
    G=np.clip(1-k*n/(P+1e-20),0,1)
    G=(np.pad(G,((1,1),(0,0)),mode='edge')[:-2]+2*G+np.pad(G,((1,1),(0,0)),mode='edge')[2:])/4
    G=(np.pad(G,((0,0),(1,1)),mode='edge')[:,:-2]+2*G+np.pad(G,((0,0),(1,1)),mode='edge')[:,2:])/4
    G=np.maximum(G,A(floor));Y=np.fft.irfft(X*G,N)*w;o=np.zeros(len(y))
    for r in range(4):
        q_=Y[r::4];o[r*h:r*h+q_.size]+=q_.reshape(-1)[:len(o)-r*h]
    _k[key]=(o/1.5)[N:N+len(x)];return _k[key]
def cut(x,a,d,fi=.001,fo=.02):
    a=int(a*SR);y=x[max(0,a):a+int(d*SR)].copy();return fades(y,fi,fo)
def fades(y,fi=.001,fo=.02):
    y=y.copy();n=min(len(y),max(1,int(fi*SR)));m=min(len(y),max(2,int(fo*SR)))
    y[:n]*=.5-.5*np.cos(np.pi*(np.arange(n)+.5)/n);y[-m:]*=.5+.5*np.cos(np.pi*(np.arange(m)+1)/m);return y
def env(x,win=.005):
    n=max(1,int(win*SR));c=np.cumsum(np.concatenate([np.zeros(n),x*x,np.zeros(n)]));return np.sqrt(np.maximum((c[n:]-c[:-n])[n//2:n//2+len(x)],0)/n)
def onsets(x,gap=.12,rise=9,depth=24,hpf=150):
    """times of attacks: 4 ms frames; frame must rise `rise` dB over the median of the previous 60 ms, within `depth` dB of the clip's 98 % level"""
    h=int(.002*SR);e=db(env(eq(x,('hp',hpf)),.004))[::h];top=np.percentile(e,99.5);o=[];last=-9e9
    for t in range(1,len(e)-4):
        if (t-last)*.002<gap:continue
        pk=e[t:t+8].max();ref=np.median(e[max(0,t-30):t])
        if pk-ref>rise and pk>top-depth and e[t]>ref+rise*.5:
            o.append((t*.002,pk));last=t
    return o
def hits(x,maxlen=.3,gap=.12,rise=9,depth=20,pre=.0015,hpf=150,lead=.0):
    """one-shot slices with quality data; the slice starts at the attack (minus lead) and ends before the next attack"""
    on=onsets(x,gap,rise,depth,hpf);R=[]
    for j,(t,p) in enumerate(on):
        end=min(t+maxlen,on[j+1][0]-.012 if j+1<len(on) else len(x)/SR);s=max(0,t-pre-lead)
        if end-t<.07:continue
        y=x[int(s*SR):int(end*SR)];noise=db(env(x[max(0,int((s-.05)*SR)):int(s*SR)+1],.02)).mean()
        R.append(dict(t=t,x=fades(y,.0012,min(.06,(end-t)*.3)),pk=p,snr=p-noise,len=end-t,c=centroid(y)))
    return R
def choose(R,n,minlen=.1,seed=0,spread=True):
    """n slices: good isolation, level close to the median, spread over brightness so that no two are alike"""
    G=[r for r in R if r['len']>=minlen] or R
    m=np.median([r['pk'] for r in G]);G=sorted(G,key=lambda r:-(min(r['snr'],40)+min(r['len'],.25)*40-1.2*abs(r['pk']-m-2)))[:max(n,int(n*1.8))]
    if spread and len(G)>n:
        G=sorted(G,key=lambda r:r['c']);G=[G[int(round(i*(len(G)-1)/(n-1)))] for i in range(n)] if n>1 else G[:1]
    rng('ch',seed,n).shuffle(G);return [r['x'].copy() for r in G]
def centroid(x):
    p=np.abs(np.fft.rfft(x*np.hanning(len(x))))**2;f=np.fft.rfftfreq(len(x),1/SR);return (p*f).sum()/(p.sum()+1e-20)
def events(x,gap=.15,over=12,depth=38,hpf=120):
    h=int(.01*SR);e=db(env(eq(x,('hp',hpf)),.01))[::h];th=max(np.percentile(e,10)+over,e.max()-depth);on=e>th;R=[];s=None;q=0
    for t,v in enumerate(np.append(on,[False]*int(gap/.01+2))):
        if v:
            if s is None:s=t
            q=t
        elif s is not None and (t-q)*.01>gap:R.append((s*.01,(q-s+1)*.01));s=None
    return R
# ---------- shaping
def pitch(x,r):
    """play faster by r (tape style), band limited"""
    n=len(x);m=max(8,int(round(n/r)));X=np.fft.rfft(np.pad(x,(0,0)));Y=np.zeros(m//2+1,complex);k=min(len(X),len(Y));Y[:k]=X[:k]
    w=min(k,64);Y[k-w:k]*=np.linspace(1,0,w);y=np.fft.irfft(Y,m)*m/n;return fades(y,.0008,.004)
def bend(x,semi,seed,k=3):
    """slow wandering pitch (+-semi) for groaning steel"""
    r=rng('bend',seed);n=len(x);t=np.arange(n)/n;c=sum(np.sin(2*np.pi*(j*.7*t+r.random()))/j for j in range(1,k+1));v=2**(semi*c/1.4/12);p=np.cumsum(v)-v[0];p=p[p<n-1];return np.interp(p,np.arange(n),x)
def st(x,semi):return pitch(x,2**(semi/12))
def decay(x,t60,hold=0.):
    t=np.maximum(np.arange(len(x))/SR-hold,0);return x*10**(-3*t/t60)
def attack(x,ms):
    n=min(len(x),int(ms*SR/1000));y=x.copy();y[:n]*=np.sin(np.linspace(0,np.pi/2,n))**2;return y
def sat(x,drive):
    """tape-like: drive in dB over the peak; adds harmonics and lowers the crest factor"""
    p=np.abs(x).max()+1e-12;g=A(drive);return np.tanh(x/p*g)/np.tanh(g)*p
def limit(x,thr,look=.0015,rel=.05):
    a=np.abs(x);g=np.minimum(1,thr/np.maximum(a,1e-9));n=int(look*SR)|1
    gg=np.lib.stride_tricks.sliding_window_view(np.pad(g,(n//2,n//2),mode='edge'),n).min(1);k=np.exp(-1/(rel*SR));o=np.empty_like(gg);v=1.
    for i,u in enumerate(gg.tolist()):
        v=u if u<v else 1-(1-v)*k if 1-(1-v)*k<u else u;o[i]=v
    w=np.hanning(n+2)[1:-1];w/=w.sum();o=np.convolve(np.pad(o,(n//2,n//2),mode='edge'),w,'valid');return x*o
def norm(x,p=0.):return x/(np.abs(x).max()+1e-12)*A(p)
def rmsn(x,p=-20.):
    """scale so that the loudest 30 ms reach p dB RMS"""
    return x*A(p-db(env(x,.03).max()))
def mix(*L,dur=None):
    """layers (signal, dB, start s)"""
    L=[(l if len(l)>2 else (*l,0.)) for l in L];n=max(int(l[2]*SR)+len(l[0]) for l in L)
    if dur:n=int(dur*SR)
    y=np.zeros(n)
    for x,g,t in L:
        i=int(t*SR);k=min(len(x),n-i)
        if k>0:y[i:i+k]+=x[:k]*A(g)
    return fades(y,.0005,.01)
def noise(n,seed):return rng('n',seed).standard_normal(int(n*SR))
def ir(kind,seed=0):
    """room responses: early reflections + diffuse, darkening tail"""
    P=dict(room=(.35,.18,5000,[.004,.009,.013,.021,.029]),tile=(.55,.35,7000,[.005,.011,.017,.026,.037]),yard=(.9,.12,3200,[.031,.052,.083,.121,.19]),
           hall=(2.6,.5,3000,[.028,.047,.071,.113,.16,.23]),far=(3.2,.6,1500,[.05,.12,.21,.33,.47]),box=(.12,.3,2500,[.0015,.0028,.0047,.0071]))[kind]
    T,dif,fc,er=P;r=rng('ir',kind,seed);n=int(T*SR);t=np.arange(n)/SR;y=np.zeros(n)
    b=r.standard_normal(n);bands=[(120,.9),(500,1.),(1500,.8),(4000,.5),(9000,.3)]
    for f,k in bands:
        if f>fc*2.2:continue
        y+=eq(b,('bp',f,.6))*10**(-3*t/(T*k))*(1 if f<fc else .4)
    y*=dif*np.minimum(1,t/er[-1]*1.2);y/=np.sqrt((y*y).sum())+1e-9;y*=dif
    for i,e in enumerate(er):
        j=int(e*(1+r.uniform(-.08,.08))*SR);k=eq(np.concatenate([[1.],np.zeros(255)]),('lp',fc*(1-.1*i)));y[j:j+256]+=k[:max(0,min(256,n-j))]*r.choice([-1,1])*.5*.78**i
    return y
def room(x,kind,wet,seed=0,tail=None,circ=False):
    w=conv(x,ir(kind,seed),circ)
    if circ:return x+w*A(wet)
    if tail is not None:w=w[:len(x)+int(tail*SR)]
    y=w*A(wet);y[:len(x)]+=x;return fades(y,.0005,min(.15,len(y)/SR*.25))
# ---------- loudness (ITU-R BS.1770 weighting)
def kw(x):return eq(x,('hs',1500,4.),('hp',38,.5))
def energy(x):return float((kw(x)**2).sum())/SR
lufs=lambda e:-.691+10*np.log10(max(e,1e-12))
def mom(x):
    """max momentary loudness (400 ms) of a one-shot in silence"""
    y=np.pad(kw(x),int(.4*SR))**2;c=np.cumsum(y);n=int(.4*SR);return lufs((c[n:]-c[:-n]).max()/n)
def trim(x,thr=-34,pre=.0015):
    """cut everything before the attack"""
    a=np.abs(x);i=int(np.argmax(a>a.max()*A(thr)));return fades(x[max(0,i-int(pre*SR)):],.0008,.004)
def tailcut(x,thr=-52):
    e=env(x,.01);k=np.nonzero(e>e.max()*A(thr))[0][-1]+int(.02*SR);return fades(x[:k],.0005,min(.25,k/SR*.22))
# ---------- textures for loops
def level(x,win=.4,amt=.8):
    e=env(x,win);m=np.median(e);return x*(m/np.maximum(e,m*.05))**amt
def bed(src,secs,seed,grain=4.,xf=1.2,spans=None,flat=.6):
    """seamless circular texture: random overlapping equal-power grains of the source, long crossfades, slow level drift"""
    n=int(secs*SR);n-=n%2;o=np.zeros(n);wsum=np.zeros(n);r=rng('bed',seed);sig=level(src,.8,flat) if flat else src
    S=spans or [(0,len(sig)/SR)];S=[(a,b) for a,b in S if b-a>xf*2.2];g=min(grain,max(b-a for a,b in S));step=g-xf;k=int(np.ceil(secs/step));step=secs/k;L=int((step+xf)*SR);last=-9
    f=int(xf*SR);w=np.ones(L);u=np.sin(np.linspace(0,np.pi/2,f));w[:f]=u;w[-f:]=u[::-1]
    for i in range(k):
        for _ in range(12):
            a,b=S[r.choice(len(S),p=np.array([max(b-a-L/SR,.01) for a,b in S])/sum(max(b-a-L/SR,.01) for a,b in S))];t=r.uniform(a,max(a+1e-3,b-L/SR))
            if abs(t-last)>.15*(b-a):break
        last=t;j=int(t*SR);y=sig[j:j+L];y=np.pad(y,(0,L-len(y)))*w;ix=(int(i*step*SR)+np.arange(L))%n;np.add.at(o,ix,y);np.add.at(wsum,ix,w*w)
    return o/np.sqrt(np.maximum(wsum,.05))
def drift(n,lo,hi,seed,per=3):
    """slow periodic gain curve in dB (sum of a few whole cycles, so it loops)"""
    r=rng('dr',seed);t=np.arange(n)/n;y=sum(np.sin(2*np.pi*(k*t+r.random()))/k**.5 for k in range(1,per+1));y=(y-y.min())/(y.max()-y.min());return A(lo+(hi-lo)*y)
def putc(o,x,t,g):
    ix=(int(t*SR)+np.arange(len(x)))%len(o);np.add.at(o,ix,x*A(g))
