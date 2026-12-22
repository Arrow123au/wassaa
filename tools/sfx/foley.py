#!/usr/bin/env python3
"""foley.py - builds stage_b (foley, interface, ambience) of the FOGLINE sound rebuild from CC0 recordings.
   python3 -I fsindex.py WORK        index of the CC0 clips from the dataset's own metadata
   python3 -I fetch.py WORK          fetch the clips (Hugging Face copy of FSD50K, CC0 clips only)
   python3 -I foley.py WORK [regex]    build all cues (or those matching) -> stage_b/*.wav, cues.json, sources.json
Recipes read as layer lists: (signal, dB, start s). Deterministic: all random choices are seeded by cue name."""
import sys,os,json,re
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import snd_b
from snd_b import *
OUT=ROOT+'stage_b/'
CUES={}      # name -> dict(fn, target loudness, ...)
def cue(name,target,mode='mom',jitter=.05,bus='sfx',loop=False,spread=1.2,peak=-2.5,maxred=9,**kw):
    def d(fn):CUES[name]=dict(fn=fn,target=target,mode=mode,jitter=jitter,bus=bus,loop=loop,spread=spread,peak=peak,maxred=maxred,**kw);return fn
    return d
R=lambda i,a,d,fi=.001,fo=.03:cut(raw(i),a,d,fi,fo)              # untouched slice
C=lambda i,a,d,fi=.001,fo=.03,**k:cut(clean(i,**k),a,d,fi,fo)     # noise-reduced slice
N=lambda x,p=-20:rmsn(x,p)
_pool={}
def pool(i,maxlen=.3,gap=.12,rise=9,depth=20,n=None,seed=0,minlen=.1,**k):
    key=(i,maxlen,gap,rise,depth,n,seed,minlen)
    if key not in _pool:
        H=hits(clean(i,**k),maxlen,gap,rise,depth);_pool[key]=choose(H,n,minlen,seed) if n else [h['x'] for h in H]
        assert _pool[key],i
    USED.add(str(i));return _pool[key]
def pools(L,n,**k):
    """n slices taken in turn from several recordings"""
    q=-(-n//len(L));P=[pool(i,n=q,**k) for i in L];return [P[j%len(L)][(j//len(L))%len(P[j%len(L)])].copy() for j in range(n)]
def thump(j,semi=0,lp=240,t=.14):
    """body weight: a real thump, low band, with some saturation so that small speakers still show it"""
    src=[('344149',.0),('344151',.0),('344153',.0),('346692',.46),('346694',.33),('422419',.15)][j%6]
    x=trim(C(src[0],src[1],.4),-24);x=eq(x,('hp',55),('lp4',lp));x=sat(N(x),7);return decay(fades(st(x,semi),.002,.05),t*3.2)
def scuff(j,lo=700,hi=5200,dur=.16):
    x=pools(['273384','98489'][:1],6,maxlen=.3,rise=6,depth=26)[j%6];return attack(eq(x,('hp',lo),('lp',hi)),25)[:int(dur*SR)]
# =========================================================== FOOTSTEPS
# heel = first contact, toe = roll-off of the same surface, top = surface texture; each variant uses different hits.
SURF=dict(
 concrete=dict(heel=['273116','392483'],toe=['50725','170505'],top=['273113'],tdb=-13,eqh=[('hp',85),('pk',240,1.,2.),('pk',2600,.9,2.5),('hs',7500,-3)],body=-13,room=('tile',-24),off=0,post=[('ls',230,-7),('pk',2600,.6,5)]),
 asphalt =dict(heel=['273106','273117'],toe=['273115'],top=['401346'],tdb=-15,eqh=[('hp',80),('pk',180,1.,2.),('lp',6200),('pk',1100,.8,-2)],body=-11,room=None,off=-.3,post=[('ls',230,-10),('pk',1900,.6,5)]),
 gravel  =dict(heel=['401346'],toe=['353799','401346'],top=['398778','364702'],tdb=-6,eqh=[('hp',110),('hs',8000,-4)],body=-9,room=None,off=1.2,post=[('ls',200,-2)]),
 grass   =dict(heel=['278929','278931'],toe=['278930'],top=['264470','48248'],tdb=1,eqh=[('hp',80),('lp',3800)],body=-11,room=None,off=-1,post=[('ls',230,-6),('pk',3000,.6,5)]),
 indoor  =dict(heel=['273402'],toe=['272556','272557'],top=['405112'],tdb=-12,eqh=[('hp',75),('pk',330,.9,-2.5),('pk',2400,.8,4.),('hs',7000,2)],body=-12,room=('room',-22),off=0,post=[('ls',230,-7),('pk',1700,.6,4)]),
 metal   =dict(heel=['39473'],toe=['39473'],top=['340552'],tdb=-17,eqh=[('hp',95),('pk',250,1.2,-3),('pk',1900,.8,5),('hs',4500,5)],body=-15,room=('room',-24),off=1.2,post=[('ls',300,-5),('pk',2500,.6,5)]),
 water   =dict(heel=['273117'],toe=['364701','249911'],top=['316568','316574','316570'],tdb=-1,eqh=[('hp',70),('lp',1500)],body=-12,room=None,off=1.,post=[('ls',230,-5),('pk',2600,.6,3)]))
def splash(j,mode):
    """short splash: slices of paddle strokes and thrown water with their own attack and droplets after it"""
    L=[('316570',.24,.42),('316568',.12,.42),('316574',.2,.42),('148317',.055,.45),('316574',1.0,.42),('364701',.0,.4),('364701',2.35,.42),('316568',.55,.4),('364700',.05,.5),('316570',.62,.4)]
    i,a,d=L[j%len(L)];x=N(trim(C(i,a,d,.002,.12),-26))
    return decay(eq(x,('hp',260),('hs',7000,-2)),.7 if mode!='sneak' else .45,.03)
def bright_ping(j):
    """what the low-passed grating recording lacks: the small tick and shimmer of loose steel"""
    x=[('399012',10.31,.25),('340564',.06,.25),('340564',.63,.25),('399012',17.67,.25),('340552',.07,.2),('399012',24.42,.25),('340564',1.1,.25),('340523',7.28,.3)][j%8]
    return eq(N(C(*x)),('hp',900),('lp',7800))
def step(surf,mode,n):
    s=SURF[surf];m=len(['walk','sprint','sneak'])
    k=dict(walk=dict(td=(.085,.125),tdb=-6,body=0,dur=.36,sat=2.5,top=0,ro=0),sprint=dict(td=(.042,.065),tdb=-6,body=2.5,dur=.33,sat=6,top=1.5,ro=-6),
           sneak=dict(td=(.12,.18),tdb=-2.5,body=-6,dur=.36,sat=0,top=2,ro=3))[mode]
    off=dict(walk=0,sprint=n,sneak=2*n)[mode];tot=18
    H=pools(s['heel'],tot,maxlen=.34 if surf!='metal' else .5,minlen=.1 if surf!='metal' else .3,depth=16 if surf!='water' else 14);T=pools(s['toe'],tot,maxlen=.26,rise=7,depth=22,seed=1) if surf!='water' else None
    G=pools(s['top'],tot,maxlen=.32,rise=6,depth=24,seed=2) if surf not in('metal','water') else None
    out=[]
    for j in range(n):
        r=rng('step',surf,mode,j);q=(j*(1 if mode=='walk' else 5)+off)%tot
        h=N(eq(H[q],*s['eqh']));h=st(h,r.uniform(-1.4,.6)-(1. if mode=='sprint' else 0))
        if surf=='metal':h=eq(h,('hs',3000,3))
        tq=(q+7)%tot
        if mode=='sneak':
            h=eq(attack(h,14+r.uniform(0,8)),('lp',2600 if surf in('concrete','asphalt','indoor') else 4200),('hp',120))
        elif k['sat']:h=sat(h,k['sat'])
        td=r.uniform(*k['td']);L=[(h,0,0)]
        if surf=='water':
            t=splash(q,mode);t2=splash(q+3,mode)
            L=[(eq(h,('lp',900)),-8,0),(t,0 if mode!='sneak' else -2,.004),(t2,-7 if mode!='sneak' else -5,td+.03)]
        else:
            t=N(eq(T[tq],*s['eqh']));t=eq(st(t,r.uniform(-.5,1.5)),('hp',260))
            if mode=='sneak':t=eq(attack(t,20),('lp',3600))*A(-2.5)
            L.append((t,k['tdb']+r.uniform(-1.5,1.5),td))
            if G:L.append((eq(N(G[(q+3)%tot]),('hp',500 if surf!='grass' else 700)),s['tdb']+k['top']+r.uniform(-1.5,1.5),r.uniform(.0,.02)))
        if surf=='metal':
            L.append((bright_ping(q),-8+k['top']-(5 if mode=='sneak' else 0)+r.uniform(-2,2),.001));L.append((bright_ping(q+5),-12+r.uniform(-2,2),td))
        L.append((thump(q,r.uniform(-2,2)),s['body']+k['body'],0))
        dur=k['dur']+(.16 if surf=='metal' else .1 if surf=='water' else .0)
        x=mix(*L);x=fades(x[:int(dur*SR)],.001,.1 if surf!='metal' else .2)
        x=eq(x,*s['post'])
        if s['room'] and mode!='sneak':x=room(x,s['room'][0],s['room'][1]+(0 if mode=='walk' else 1),seed=j%3,tail=.1)
        out.append(tailcut(trim(x,-30),-46))
    return out
MT=dict(walk=(-27.,2.0,6),sprint=(-24.4,2.9,6),sneak=(-33.,1.35,4))
for _s in SURF:
    for _m,(_t,_r,_n) in MT.items():
        cue(f'step.{_s}.{_m}',_t+SURF[_s]['off']*(1 if _m!='sneak' else .6),mode='rate',rate=_r,jitter=.045,glue=7)((lambda s=_s,m=_m,n=_n:step(s,m,n)))
JK=[('97171',11.52,.42),('97171',.29,.4),('97167',.6,.4),('97167',7.34,.4),('97171',4.4,.4),('97171',1.4,.4),('381656',22.4,.4),('381656',6.0,.4),('97167',2.4,.4),('97171',6.6,.4)]
def rustle(j,d=None):
    i,a,q=JK[j%len(JK)];return N(eq(C(i,a,d or q,.012,.14),('hp',220),('pk',3000,.7,2),('hs',9000,-3)))
BK=[('405043',4.6,.2),('405043',5.6,.2),('405043',2.2,.2),('405043',10.9,.2),('405043',13.0,.2),('405043',14.8,.2),('405043',23.95,.25),('405043',15.8,.2)]
def buckle(j):i,a,d=BK[j%len(BK)];return N(eq(C(i,a,d),('hp',700),('lp',8500)))
@cue('cloth',-36,jitter=.08)
def _():
    o=[]
    for j in range(7):
        r=rng('cloth',j);L=[(attack(rustle(j),18),0,0),(rustle(j+4)[:int(.22*SR)],-6,r.uniform(.05,.14))]
        if j%2==0:L.append((buckle(j//2),-13,r.uniform(.02,.12)))
        if j%3==0:L.append((eq(N(C('264653',.02,.4)),('lp',900)),-8,.01))
        o.append(tailcut(mix(*L)[:int(.4*SR)]))
    return o
@cue('land',-21)
def _():
    o=[];A_=[('422419',.155,.4),('203086',1.41,.3),('421141',.55,.6),('203086',.355,.3)]
    for j in range(4):
        x=N(eq(C(*A_[j]),('hp',60),('hs',5000,-4)))
        o.append(tailcut(mix((sat(x,5),0),(thump(j,-3,200,.2),1),(rustle(j+2),-9,.015),(buckle(j),-12,.03),(scuff(j),-8,.05))))
    return o
# =========================================================== HITS
def flesh_core(j):
    P=[('348243',.0,.26),('413292',8.335,.16),('413292',.575,.16),('413292',10.815,.16),('413292',15.545,.16)][j%5];return N(C(*P,.0005,.08))
SQ=[('188192',2.0,.2),('35214',1.4,.2),('234237',3.0,.18),('234237',8.1,.18),('234237',12.4,.18)]
@cue('hit.flesh',-23.6,glue=8)
def _():
    o=[]
    for j in range(5):
        r=rng('fl',j);w=eq(N(trim(C(*SQ[j]),-18)),('hp',500),('lp',5000))
        o.append(tailcut(mix((sat(eq(st(flesh_core(j),-2-r.uniform(0,3)),('hp4',95),('pk',900,.6,4)),6),0),(thump(j,-2,210,.13),-1),(N(eq(R(['416886','416889','416890'][j%3],0,.3),('hp',150),('lp',4500))),-2,.0),(w,-4,.012),(eq(rustle(j),('lp',3000))[:int(.12*SR)],-11,.0))[:int(.34*SR)],-44))
    return o
@cue('hit.armor',-20.5,glue=6)
def _():
    o=[];P=[('96138',.0,.3),('96137',.0,.4),('164219',.0,.5),('96138',.0,.3),('164220',.0,.5)]
    for j in range(5):
        r=rng('ar',j);p=trim(C(*P[j]),-20)
        o.append(tailcut(mix((sat(N(st(p,-3+r.uniform(-2,2))),6),0),(thump(j+1,-3,230,.14),3),(eq(N(st(R('96134',.0,.3),-9+2*j)),('lp',6500)),-10),(flesh_core(j),-6),(N(eq(C('379342',.6+j*1.1,.1),('hp',1800))),-9),(rustle(j+3)[:int(.15*SR)],-13,.02))[:int(.42*SR)],-46))
    return o
@cue('hit.plate_break',-17)
def _():
    o=[];S_=[('194684',.345,.7),('194685',.0,.7),('343756',4.315,.8)]
    for j in range(3):
        x=trim(C(*S_[j]),-22)
        o.append(tailcut(mix((sat(N(eq(st(x,-9-j),('hp',160),('lp',7000))),4),0),(sat(N(trim(C('340566',.115,.5),-20)),4),-5),(thump(j,-4,230,.16),4),(N(eq(C('379342',10.39+.0*j,.35),('hp',900))),-6,.01),(N(eq(st(C('109746',.3,.7,.05,.3),2),('hp',700))),-12,.06))[:int(.75*SR)],-46))
    return o
@cue('hit.helmet',-20,glue=4)
def _():
    o=[];
    for j in range(4):
        a=trim(C('169928',.345,.5),-18);b=trim(C(['164574','164578','164579','164581'][j],.0,.8,q=30),-20)
        o.append(tailcut(mix((sat(N(eq(st(a,3-j*1.5),('hp',180))),5),0),(decay(N(eq(st(b,-2+j),('hp',400))),.55),-3),(thump(j+2,0,260,.1),0),(N(eq(R('416889',.0,.3),('hp',900))),-7))[:int(.6*SR)],-48))
    return o
def debris(j,d=.5):
    """grains of plaster and stone falling after the hit"""
    P=[('109746',.35),('109735',.5),('109746',1.1),('109735',1.6),('109735',2.3)][j%5];return N(eq(C(P[0],P[1],d,.03,.25,floor=-14),('hp',500),('hs',4000,5),('lp',9000)))
@cue('hit.concrete',-21,glue=6)
def _():
    o=[];F=['369079','369114','369095','369138','369079'];K=[(2.925,),(3.815,),(2.02,),(1.355,),(.71,)]
    for j in range(5):
        a=trim(R(F[j],0,.35),-16);k=trim(C('337816',K[j][0]-.03,.2),-16)
        o.append(tailcut(mix((sat(N(eq(st(a,2-j*.8),('hp',110),('pk',2500,.7,4))),5),0),(N(eq(k,('hp',700),('hs',5000,4))),2),(debris(j),-6,.02),(N(eq(C('379342',2.0+j*.9,.07),('hp',2500))),-4,.001))[:int(.5*SR)],-44))
    return o
@cue('hit.metal',-20)
def _():
    o=[];P=[('386218',.0,.6),('386215',.0,.6),('340495',.0,.6),('386113',.0,.6),('340566',.115,.7)]
    for j in range(5):
        a=trim(C(P[j][0],P[j][1],P[j][2],q=25),-22);b=trim(C('164561' if j%2 else '164562',0,.6),-20)
        o.append(tailcut(mix((sat(N(eq(st(a,-3+j%3),('hp',250),('hs',8000,-4))),4),0),(sat(N(st(b,-2+j)),4),-4),(N(eq(C('386196',.0,.3),('hp',2000))),-12),(thump(j,3,300,.08),-6))[:int(.65*SR)],-46))
    return [decay(x,.9,.05) for x in o]
@cue('hit.wood',-22,glue=4)
def _():
    o=[];P=['349266','349270','349263','349268','349265']
    for j in range(5):
        a=trim(C(P[j],0,.125 if j==2 else .45,.001,.05),-20)
        sp=N(eq(trim(C('351422',[.0,.45,.9,1.5,2.0][j],.3),-14),('hp',1200)))
        o.append(tailcut(mix((sat(N(st(a,-1+j*.7)),5),0),(sp,-6,.004),(N(eq(C('349267',.0,.4),('hp',350),('lp',5000))),-15,.02),(thump(j,4,320,.08),-4))[:int(.42*SR)],-46))
    return o
@cue('hit.water',-21.5,glue=3)
def _():
    o=[];P=[('364700',.05,.6),('148317',.055,.75),('164592',.0,.9),('316744',.0,.8)]
    for j in range(4):
        x=trim(C(*P[j],.002,.3),-20);o.append(tailcut(decay(mix((sat(N(eq(st(x,1-j),('hp',150))),4),0),(thump(j,2,260,.1),-4),(splash(j+4,'walk'),-7,.05))[:int(.75*SR)],1.1,.12),-46))
    return o
@cue('hit.glass',-20)
def _():
    o=[];P=[('233607',.0),('331926',.0),('203372',.0),('233605',.0),('331913',.0)]
    for j in range(5):
        x=trim(C(P[j][0],P[j][1],.8,q=25),-24);b=C(['203378','203379','203377','203378','203379'][j],.0,.6)
        o.append(tailcut(decay(mix((N(eq(x,('hp',250),('hs',9000,-4))),0),(N(eq(b,('hp',1500),('hs',9000,-3))),-9,.12+.03*j),(thump(j,5,350,.06),-9))[:int(.8*SR)],1.3,.1),-48))
    return o
@cue('bone',-22.3,glue=3)
def _():
    o=[];
    for j in range(4):
        x=trim(C(['403644','403642','403645','403643'][j],0,.5),-18);y=[('234235',1.02,.25),('354103',.5,.2),('234235',3.54,.25),('355052',.1,.2)][j]
        o.append(tailcut(mix((sat(N(eq(st(x,-5+j*.5),('hp',200),('hs',7000,-5))),5),0),(N(eq(st(C(*y),-4),('hp',800),('lp',7000))),-6,.012),(thump(j,0,260,.1),0),(flesh_core(j),-5))[:int(.3*SR)],-44))
    return [decay(x,.42,.07) for x in o]
@cue('fall',-20.5)
def _():
    o=[];B=[('346692',.46),('346694',.33),('346693',.72),('346695',.62)]
    for j in range(4):
        r=rng('fall',j);a=N(trim(C(B[j][0],B[j][1],.55),-20));b=N(trim(C('187136',.34,.5),-20))
        o.append(tailcut(mix((rustle(j,.4),-10,0),(sat(eq(b,('lp',3500)),4),-5,.10),(sat(eq(a,('pk',220,.8,3)),7),0,.16),(buckle(j),-13,.19),(N(trim(C('340505' if j%2 else '340552',.05,.4),-20)),-17,.2),(eq(rustle(j+5),('lp',4000)),-9,.3),(thump(j,-3,200,.16),-5,.38+r.uniform(0,.06)))[:int(1.1*SR)],-44))
    return o
# =========================================================== BODY
EX=[('345459',4.87,.7),('345459',7.34,.7),('345464',.5,.5),('345459',2.3,.7)]
GR=[('218895',9.76,.38),('218895',12.5,.32),('218894',8.05,.25),('218895',2.65,.33),('218894',4.07,.42)]
@cue('hurt',-19,jitter=.03)
def _():
    o=[]
    for j in range(5):
        g=N(eq(C(*GR[j],.004,.08),('hp',130),('lp',3800),('pk',700,1.,2)));br=N(eq(C('317478',[.06,.5,2.51,4.51,5.88][j],.38,.006,.15),('hp',500),('lp',6000)))
        o.append(tailcut(mix((eq(thump(j,-1,220,.1),('hp',70)),-6,0),(rustle(j)[:int(.2*SR)],-14,0),(sat(g,3),0,.03),(br,-4,.05+.02*j))[:int(.6*SR)],-44))
    return o
def breaths(L,lp):return [tailcut(eq(C(i,a,d,.05,.18),('hp',240),('lp',lp),('pk',1500,.6,3)),-40) for i,a,d in L]
@cue('breath',-33,jitter=.03)
def _():return breaths([('345459',.14,1.55),('345459',2.26,1.8),('345459',7.34,1.7)],5200)
@cue('breath_hurt',-29,jitter=.03)
def _():return breaths([('317477',4.15,1.0),('317477',.75,1.25),('317478',2.5,.85),('317478',4.5,1.15),('317478',3.5,.8)],6500)
@cue('heartbeat',-25,jitter=.02,bus='ui')
def _():
    o=[]
    for j in range(3):
        a=trim(C(['336494','332661','344149'][j],0,.6,k=.6),-20);b=trim(C(['332661','336487','332668'][j],0,.4,k=.6),-20)
        lub=mix((sat(N(eq(st(a,j*.6),('lp4',160))),9),0),(sat(N(eq(st(b,-2+j*.5),('lp4',240),('hp',70))),8),-7));dub=mix((sat(N(eq(st(a,4+j*.6),('lp4',210))),9),-4),(sat(N(eq(st(b,3),('lp4',320),('hp',90))),8),-10))
        x=mix((decay(lub,.5),0,0),(decay(dub,.35),0,.215));h=eq(sat(x,16),('hp4',170),('lp4',620));o.append(tailcut(eq(mix((N(x),0,0),(N(h),-7+j,0)),('pk',130,.8,3))[:int(.55*SR)],-42))
    return o
# =========================================================== HEALING, FOOD
def seq(*L,d=None):
    """a little scene: (slice, dB, start) with each slice normalised first"""
    x=mix(*[(N(l[0]),l[1],l[2]) for l in L]);x=x[:int(d*SR)] if d else x;return tailcut(fades(x,.001,.12),-46)
@cue('heal.bandage',-25)
def _():return [seq((C('125063',.12,.5),-7,0),(C('378915',3.81,.8,.01,.1),-3,.42),(C('381656',5.3,.75,.05,.2),-3,1.0),(C('245200',.46,.2),-9,1.52),(C('221679',.0,.45),-8,1.68),(C('264653',.02,.4),-5,1.98)),
                seq((C('267713',1.13,.5),-8,0),(C('378915',6.51,.8,.01,.1),-2,.4),(C('97171',4.6,.8,.05,.2),-4,1.0),(C('381656',22.0,.7,.05,.2),-4,1.45),(C('378915',10.54,.42),-4,1.9))]
@cue('heal.kit',-24)
def _():return [seq((C('352849',1.39,.6),-5,0),(C('180686',21.4,.7,.02,.15),-3,.55),(C('181610',.09,.3),-10,.95),(C('265311',9.41,.4),-13,1.2),(C('344433',3.92,.5,.02,.1),-8,1.45),(C('378915',3.81,.6,.01,.1),-5,1.85),(C('386403',.0,.4),-8,2.3)),
                seq((C('392065',2.0,.65,.02,.05),-5,0),(C('180686',22.95,.8,.02,.15),-3,.6),(C('344433',15.13,.45,.02,.1),-8,1.25),(C('245200',.85,.26),-9,1.6),(C('381656',22.0,.6,.05,.2),-4,1.8),(C('386403',.0,.4),-9,2.3))]
@cue('heal.pills',-25)
def _():return [seq((C('181610',6.24,.1),-6,0),(C('398407',.2,.55),-3,.14),(C('181610',12.75,.3),-8,.75),(rustle(1),-13,.8),(eq(C('344147',2.43,.34),('hp',120)),-3,1.12)),
                seq((C('181610',.09,.29),-4,0),(C('181610',2.77,.5),-5,.32),(C('181610',16.89,.14),-8,.85),(rustle(4),-13,.85),(eq(C('344145',2.24,.47),('hp',120)),-3,1.1))]
@cue('heal.inject',-26)
def _():return [seq((C('344433',5.78,.25,.01,.06),-9,0),(C('244410',.0,.3),-4,.28),(rustle(2),-10,.4),(C('265579',8.25,.05),-5,.62),(eq(st(C('164685',.04,.4,.004,.1),4),('hp',2500)),-5,.65),(eq(C('317478',2.51,.6,.03,.2),('lp',4500)),-7,.95)),
                seq((C('344433',9.9,.25,.01,.06),-9,0),(C('244409',.0,.3),-4,.27),(rustle(5),-10,.4),(C('328768',.09,.12),-9,.6),(eq(st(C('269423',3.61,.4,.01,.15),3),('hp',2500)),-5,.63),(eq(C('317477',4.18,.6,.03,.2),('lp',4500)),-7,.95))]
@cue('heal.splint',-24)
def _():return [seq((C('349270',.0,.3),-6,0),(C('349263',.0,.3),-9,.24),(rustle(0),-9,.3),(C('245200',.85,.26),-3,.62),(C('245200',1.38,.2),-4,.95),(C('245199',.04,.5),-6,1.2),(C('267713',1.13,.6),-6,1.75),(C('317478',4.51,.5,.03,.2),-13,2.05)),
                seq((C('349265',.0,.35),-7,0),(rustle(3),-9,.25),(C('125063',2.67,.42),-4,.5),(C('349270',.0,.25),-11,.85),(C('245200',.46,.22),-3,1.05),(C('245199',.6,.5),-6,1.3),(C('125063',10.72,.6),-5,1.8))]
@cue('heal.surgery',-24)
def _():
    m=lambda a,d:eq(C('340523',a,d),('hp',900))
    return [seq((m(.17,.5),-9,0),(C('365549',3.80,.45),-6,.45),(m(7.3,.5),-11,.8),(eq(C('234237',6.0,.35,.02,.1),('lp',4000)),-12,1.1),(C('378915',5.44,.6,.02,.1),-4,1.35),(C('365549',8.51,.35),-8,1.85),(C('245200',.46,.22),-6,2.2),(C('317477',4.18,.7,.05,.2),-9,2.35)),
            seq((C('344433',7.4,.4,.02,.1),-8,0),(m(2.0,.5),-9,.35),(C('365549',1.66,.38),-7,.8),(eq(C('234237',9.5,.35,.02,.1),('lp',4000)),-12,1.1),(m(5.6,.4),-12,1.35),(C('378915',.11,.7,.02,.1),-4,1.55),(C('365549',5.0,.5),-8,2.05),(C('386403',.0,.4),-10,2.5))]
@cue('eat',-26)
def _():return [seq((C('344433',3.92,.45,.01,.08),-7,0),(C('249322',10.95,.5),-1,.5),(eq(C('194463',9.93,.7,.01,.15),('lp',6500)),-6,.95),(eq(C('194463',14.4,.5,.01,.15),('lp',5000)),-9,1.5)),
                seq((C('199418',2.88,.5,.01,.08),-7,0),(C('320673',.19,.6,.002,.1),-1,.5),(eq(C('320673',.9,.7,.02,.15),('lp',6000)),-6,1.05),(eq(C('400925',5.0,.5,.02,.15),('lp',5000)),-9,1.6))]
@cue('drink',-26)
def _():
    g=lambda i,a,d:eq(C(i,a,d,.01,.08),('hp',110),('pk',600,.8,4))
    return [seq((C('398982',.0,.2),-9,0),(eq(C('246059',2.87,.4,.002,.2),('lp',9000)),-6,.12),(g('344147',2.43,.34),0,.62),(g('344145',2.24,.4),-2,1.02),(g('344147',2.43,.3),-4,1.45),(eq(C('345459',2.3,.5,.05,.2),('lp',4500)),-12,1.75)),
            seq((C('395079',1.0,.35),-9,0),(rustle(2),-13,.1),(g('344145',2.24,.45),0,.5),(st(g('344147',2.43,.34),-1),-2,.95),(g('383742',11.41,.22),-3,1.35),(eq(C('345459',7.4,.5,.05,.2),('lp',4500)),-12,1.6))]
# =========================================================== SEARCH / OPEN
def scene(d,*L):return tailcut(fades(mix(*[(N(l[0]),l[1],l[2]) for l in L])[:int(d*SR)],.002,.2),-46)
@cue('search.crate',-26)
def _():return [scene(1.35,(C('265311',a,1.2,.01,.2),0,0),(eq(C('180686',b,.9,.03,.2),('hp',120)),-5,.2),(N(C('349266',.0,.3)),-13,.9)) for a,b in((3.3,22.95),(10.24,21.4),(12.4,16.2))]
@cue('search.locker',-26)
def _():return [scene(1.35,(C('108268',b,.7,.01,.1),-3,0),(C('360510',a,1.0,.02,.2),-1,.15),(rustle(j,.4),-9,.5),(C('208766',12.46,.29),-9,1.0)) for j,(a,b) in enumerate(((1.2,.62),(4.4,6.6),(7.0,9.2)))]
@cue('search.metal',-26)
def _():return [scene(1.3,(eq(C('360510',a,1.2,.01,.2),('hs',6000,-2)),0,0),(eq(C('340576',b,.3),('lp',7000)),-12,.35),(eq(C('340505',.05,.6),('lp',7000)),-12,.8)) for a,b in((.9,.26),(3.6,2.03),(12.0,4.45))]
@cue('search.paper',-27)
def _():return [scene(1.3,(C('344433',a,.7,.01,.15),-2,0),(C('112579',b,.5,.01,.12),-7,.45),(C('13844',c,.7,.03,.2),-2,.6)) for a,b,c in((3.95,1.5,.2),(7.4,3.47,1.4),(15.2,9.53,3.65))]
@cue('search.cloth',-27)
def _():return [scene(1.3,(C('97171',a,.8,.02,.2),0,0),(C('381656',b,.7,.03,.2),-1,.5),(buckle(j),-14,.35+.1*j),(C('264653',.02,.4),-6,.75)) for j,(a,b) in enumerate(((3.6,5.4),(5.0,12.5),(11.52,18.6)))]
@cue('open.crate',-22)
def _():return [scene(1.2,(C('386402',.0,.56),-1,0),(eq(st(C('216879',.0,.8,.01,.2),-3),('hp',120)),-4,.18),(C('349266',.0,.4),-5,.62),(thump(1,-2,220),-6,.62)),
                scene(1.2,(C('125343',3.82,.25),-5,0),(C('165110',3.4,.75,.05,.2),-3,.2),(C('349270',.0,.4),-4,.78),(thump(2,-2,220),-6,.78)),
                scene(1.2,(C('386404',.0,.5),-1,.0),(eq(st(C('104096',.4,.5,.05,.2),-7),('lp',4500)),-9,.16),(C('349263',.0,.4),-4,.6),(thump(3,-1,220),-6,.6))]
@cue('open.locker',-21)
def _():return [scene(1.1,(C('208766',10.54,.9),0,0),(C('209656',.02,.5),-5,.55)),scene(1.1,(C('208766',.39,.9),0,0),(thump(1,0,260),-8,.5)),scene(1.1,(C('178752',.02,.33),-3,0),(C('208766',5.08,.8,.02,.2),-1,.22),(C('403539',.0,.4),-8,.7))]
@cue('open.metal',-21)
def _():return [scene(1.2,(C('403542',.78,1.1,.01,.2),0,0),(C('386406',.0,.4),-6,.75)),scene(1.2,(C('403542',3.2,1.1,.01,.2),0,0),(C('386404',.0,.4),-5,.7)),scene(1.2,(C('108268',12.4,1.1,.01,.2),0,0),(C('386403',.0,.3),-9,.85))]
@cue('open.paper',-25)
def _():return [scene(.9,(C('112579',.02,.45),0,0),(C('13844',3.7,.6,.03,.2),-4,.3)),scene(.9,(C('327989',1.3,.35,.005,.1),-2,0),(C('398898',.1,.7,.02,.2),-3,.3)),scene(.9,(C('112579',9.53,.6),0,0),(C('398897',.05,.6),-4,.4))]
@cue('open.cloth',-24)
def _():return [scene(1.0,(C('352849',a,b),0,0),(rustle(j),-7,.4),(buckle(j),-13,.55)) for j,(a,b) in enumerate(((1.39,.63),(2.73,.57)))]+[scene(1.0,(C('125063',10.72,.65),-1,0),(rustle(3),-6,.5),(C('264653',.02,.4),-8,.55))]
@cue('open.safe',-19)
def _():
    def f(j):
        tk=[(C('340577',.05,.12),-13,t) for t in (0,.09,.17)];big=C('406197',.25,1.6,.002,.6)
        return room(scene(2.3,*tk,(sat(N(C('334683',.81,.4)),4),-4,.3),(C('386404',.0,.4),-3,.55),(eq(st(C('172407',1.0+j,.9,.1,.3),-8),('hp',150)),-9,.75),(eq(st(big,-2-j),('hp',50)),0,1.45)),'room',-20,j,.25)
    return [f(0),f(1)]
@cue('lock_force',-25,loop=True,jitter=.03)
def _():
    n=int(2.6*SR)//2*2;o=[]
    for v in range(2):
        r=rng('lf',v);y=np.zeros(n)
        for t in np.arange(0,2.6,.65):putc(y,N(eq(C('392055',2+r.uniform(0,20),.7,.12,.25),('lp',7000))),t+r.uniform(-.04,.04),-6)
        for t in(.1,.95,1.8):putc(y,N(eq(st(C('104096',.3+r.uniform(0,1.),.55,.08,.2),-9+r.uniform(-2,2)),('hp',150))),t+r.uniform(-.1,.1),-8)
        for t in(.42,1.25,1.62,2.3):putc(y,N(C(*[('354104',.0,.3),('354098',2.0,.3),('351422',.45,.3),('349270',0,.25)][r.integers(4)])),t+r.uniform(-.1,.1),-7)
        for t in(.0,.8,1.55,2.1):putc(y,N(trim(C(*[('340564',.06,.27),('386209',.0,.3),('340564',.63,.25),('386206',.0,.3) if '386206' in META and os.path.exists(FS+'clips/386206.wav') else ('340564',1.1,.3)][r.integers(4)]))),t+r.uniform(-.1,.1),-5)
        for t in(.4,1.7):putc(y,thump(v+int(t),0,260),t,-9)
        for t in(.2,1.4):putc(y,rustle(v+int(t*3),.4),t,-12)
        o.append(eq(y,('hp',60),circ=True))
    return o
@cue('lock_break',-19)
def _():return [tailcut(mix((sat(N(trim(C('386218',.0,.5,q=25),-20)),4),0,0),(sat(N(trim(C('351422',a,.4),-14)),4),-2,.0),(N(C('364682',1.11,.5)),-5,.03),(thump(j,-2,240),0,0),(N(C(['386213','386214'][j],.0,.6,q=25)),-10,.17))[:int(.8*SR)],-44) for j,a in enumerate((.45,1.5))]
@cue('key_turn',-25)
def _():return [scene(.95,(eq(C('232918',a,.55,.005,.1),('hs',7000,-5)),-4,0),(eq(C('336195',.0,.4),('hs',7000,-5)),-10,.35),(C('333035',b,.3),0,.55)) for a,b in((.8,.55),(3.1,1.5),(5.3,2.4))]
@cue('door_unlock',-21)
def _():return [room(scene(1.6,(eq(C('422262',9.8,.5,.005,.1),('hs',7000,-5)),-9,0),(C('333035',a,.35),-3,.42),(sat(N(C('386404',.0,.4)),4),-1,.62),(C(*d,.01,.3),0,.85)),'room',-19,j,.25) for j,(a,d) in enumerate(((.55,('48980',.0,.8)),(2.4,('334683',.81,.75))))]
@cue('switch',-21.5)
def _():
    P=[('117556',.54,.3),('117556',2.48,.3),('402461',14.55,.5)]
    return [room(tailcut(mix((N(trim(C('366897',a,.09),-20)),-5,0),(sat(N(eq(C(*P[j]),('hp',70),('pk',1500,.7,5))),5),0,.06),(N(C('386403',.0,.3)),-9,.065),(N(eq(C('262510',4.46,1.,.01,.6),('lp',2500))),-14,.12))[:int(.9*SR)],-44),'yard',-24,j,.4) for j,a in enumerate((10.87,16.32))]
# =========================================================== ITEMS
def hand(j):return eq(rustle(j)[:int(.2*SR)],('lp',5000))
def pick(L,h=-10,d=.36):return [tailcut(mix((attack(hand(j),10),h,0),*[(N(eq(trim(C(i,a,q),-22),('hp',120))),g,t) for i,a,q,g,t in l])[:int(d*SR)],-44) for j,l in enumerate(L)]
@cue('pickup.small',-27)
def _():return pick([[('398892',.0,.25,-1,.01)],[('244409',.0,.2,-1,.02),('398892',.3,.2,-6,.05)],[('353105',.05,.25,0,.015)],[('94131',.0,.25,-1,.01)],[('348239',.0,.15,-1,.015),('398890',1.0,.15,-7,.03)]])
@cue('pickup.metal',-26)
def _():return pick([[('340564',.06,.27,0,.01)],[('340564',.63,.25,0,.01),('386196',.0,.2,-13,.02)],[('399012',16.32,.3,-3,.01),('96137',.0,.3,-5,.012)],[('340552',.07,.3,-1,.01)],[('386209',.0,.3,-3,.01),('340564',1.1,.3,-3,.03)]])
@cue('pickup.cloth',-28)
def _():return [tailcut(mix((rustle(j),0,0),(N(eq(C(*[('389170',.06,.35),('264653',.02,.4),('13849',1.65,.35),('14186',.4,.35)][j],.005,.1),('hp',100))),-3,.03))[:int(.38*SR)],-42) for j in range(4)]
@cue('pickup.paper',-27)
def _():return pick([[('398897',.05,.32,0,.0)],[('398898',.4,.32,0,.0)],[('112579',8.13,.16,-3,.01),('13845',.05,.3,-2,.04)],[('181908',13.2,.32,0,.0)]],-14)
@cue('pickup.glass',-26)
def _():return pick([[('346698',.0,.4,0,.01)],[('346699',.0,.4,0,.01)],[('346696',.0,.4,0,.01),('346701',.0,.3,-9,.05)],[('346697',.0,.4,0,.01)]],-11,.42)
@cue('pickup.ammo',-27)
def _():return pick([[('406091',a,.32,0,.005),('337236',b,.3,-8,.02)] for a,b in((3.7,.05),(2.55,4.2),(4.3,11.35),(.62,13.5))],-13,.4)
GUNH=[('340552',.07,.3),('364682',.0,.3),('340577',.05,.3),('386403',.0,.35),('340552',.2,.3)]
@cue('pickup.gun',-23)
def _():return [tailcut(mix((hand(j),-9,0),(sat(N(st(C(*GUNH[j]),-3)),3),-1,.01),(N(eq(C('96137',.0,.3),('lp',2500))),-4,.012),(N(trim(C('337226' if j%2 else '337231',.0,.2),-20)),-6,.12+.03*j),(thump(j,3,300,.06),-6,.012))[:int(.45*SR)],-44) for j in range(4)]
def dropc(L,b=-5,d=.5,lp=300):return [tailcut(mix((thump(j,1,lp,.09),b,0),(eq(scuff(j),('lp',3500)),-14,.02),*[(sat(N(eq(trim(C(i,a,q),-22),('hp',90))),3),g,t) for i,a,q,g,t in l])[:int(d*SR)],-44) for j,l in enumerate(L)]
@cue('drop.small',-24)
def _():return dropc([[('349270',.0,.2,-2,0),('398892',.0,.25,-5,.04)],[('244410',.0,.25,-1,0),('244409',.0,.2,-7,.09)],[('94131',.0,.25,0,0)],[('348238',.0,.2,0,0),('398892',.3,.2,-6,.06)]],-6,.36)
@cue('drop.metal',-21)
def _():return dropc([[('386219',.0,.5,0,0),('340564',.63,.25,-8,.11)],[('164562',.0,.5,0,0),('386196',.0,.25,-12,.09)],[('386214',.0,.5,-1,0)],[('164561',.0,.5,0,0),('340564',1.1,.4,-9,.1)]],-4,.55)
@cue('drop.cloth',-25)
def _():return [tailcut(mix((sat(N(eq(C('264653' if j%2 else '389170',.02 if j%2 else .06,.42),('hp',70))),4),0,0),(thump(j,-1,230,.1),-4,.01),(rustle(j+1),-6,.02),(buckle(j),-15,.06))[:int(.42*SR)],-42) for j in range(4)]
@cue('drop.paper',-26)
def _():return dropc([[('398897',.05,.35,0,.0)],[('112579',.68,.2,-1,.0),('398898',.9,.3,-4,.05)],[('13843',4.7,.4,0,.0)]],-6,.42)
@cue('drop.glass',-23)
def _():return dropc([[('346699',.0,.4,0,0),('346698',.0,.3,-9,.1)],[('346697',.0,.4,0,0),('346696',.0,.3,-10,.12)],[('346698',.0,.4,0,0),('346701',.0,.3,-8,.09)]],-6,.45)
@cue('drop.ammo',-22)
def _():return dropc([[('337236',a,.45,-3,.01),('406091',b,.4,0,0)] for a,b in((13.46,3.68),(11.32,4.2),(16.1,2.6))],-5,.55)
@cue('drop.gun',-21)
def _():return [tailcut(mix((thump(j,-1,260,.11),0,0),(sat(N(st(C(*[('386219',.0,.5),('164561',.0,.5),('340534',.0,.35)][j]),-2)),5),0,0),(N(st(C(*GUNH[j]),-2)),-4,.03),(N(C('340552',.07,.4)),-10,.13),(eq(scuff(j),('lp',4000)),-12,.02))[:int(.6*SR)],-44) for j in range(3)]
@cue('zip',-27)
def _():return [tailcut(fades(N(eq(C(i,a,d,.01,.05),('hp',250),('pk',3000,.7,s),('hs',9000,-2))),.01,.06)) for i,a,d,s in(('352849',1.39,.63,3),('352849',2.73,.57,3),('392062',.26,.4,0),('392062',2.37,.5,0),('392065',2.6,.7,0),('352849',.23,.41,2))]
@cue('pin',-23)
def _():return [tailcut(mix((N(trim(C('405043',a,.12),-20)),-4,0),(N(eq(trim(C('399012',b,.3),-22),('lp',9000),('pk',2500,.8,5))),0,.07),(N(eq(C('193058',.0,.25),('hp',900),('lp',9000))),-11,.05),(hand(j),-11,0))[:int(.5*SR)],-44) for j,(a,b) in enumerate(((4.6,14.76),(5.6,26.11),(13.0,24.42)))]
@cue('throw',-24)
def _():
    P=[('352719',.0,.5),('427823',.05,.6),('181578',1.0,.6),('352719',.0,.5)];o=[]
    for j in range(4):
        i,a,d=P[j]
        if j==2:a=events(clean('181578'))[1][0]
        o.append(tailcut(mix((N(eq(st(C(i,a,d,.02,.15),j-1),('hp',160),('pk',900,.6,5))),0,.03),(rustle(j),-5,0),(eq(C('317478',2.51,.3,.02,.12),('lp',4000)),-26,.0))[:int(.5*SR)],-40))
    return o
@cue('bounce',-21)
def _():
    """a steel body falls on the ground and hops once more"""
    P=[('386219',.0,.4),('386218',.0,.45),('386215',.0,.45),('340495',.0,.4),('386113',.0,.45)];o=[]
    for j in range(5):
        a=eq(trim(C(*P[j],q=25),-20),('hp',170));b=eq(trim(C(*P[(j+2)%5],q=25),-20),('hp',300))
        o.append(tailcut(decay(mix((sat(N(st(a,3+j%3)),4),0,0),(thump(j,4,340,.06),-6,0),(N(eq(scuff(j),('lp',4500))),-13,.01),(N(st(b,6-j%2)),-11,.15+.025*j),(N(eq(C('164574',.06,.2),('hp',900))),-14,0)),.75,.05)[:int(.5*SR)],-44))
    return o
@cue('smoke_pop',-19.5)
def _():
    h=eq(C('155516',.4,1.4,.02,1.0),('hp',500),('hs',6000,-6))
    return [tailcut(mix((sat(N(st(R('386379' if j else '386380',.0,.5),-2-j)),5),0,0),(thump(j,-2,230,.12),1,0),(N(C('386182',.0,.3)),-6,.0),(N(decay(st(h,-2-j*2),1.6)),-7,.04)),-44) for j in range(2)]
# =========================================================== LOOPS AND SIGNALS (world)
def crackle(y,i,seed,k,lo=-14,hi=0):
    r=rng('ck',seed);ev=[(a,d) for a,d in events(clean(i),.03,12,30) if d<.5];n=len(y)/SR
    for _ in range(k):
        a,d=ev[r.integers(len(ev))];putc(y,N(eq(st(C(i,max(0,a-.002),min(d,.25)+.05,.0008,.03),r.uniform(-4,3)),('hp',250))),r.uniform(0,n),r.uniform(lo,hi)-6)
@cue('fire_loop',-26,mode='int',loop=True,jitter=.02)
def _():
    y=N(eq(bed(raw('387924'),5,'fire',2.,.7,flat=.7),('hp',70),('pk',110,.7,-7),('pk',500,.6,6),circ=True),-24);y=y+N(eq(bed(raw('395883'),5,'fire2',2.,.7),('hp',300),circ=True),-34)
    crackle(y,'418274','f1',46,-16,-3);crackle(y,'376837','f2',34,-22,-8);return [y]
@cue('gas_hiss',-28,mode='int',loop=True,jitter=.02)
def _():
    y=N(eq(bed(raw('327534'),4,'gas',1.6,.6,[(9,23)]),('hp',500),('lp4',7500),circ=True),-22);y=y+N(eq(bed(clean('406089'),4,'gas2',1.2,.4,[(.7,2.2),(3.0,5.)]),('hp',700),circ=True),-25)+N(eq(bed(raw('386384'),4,'gas3',.75,.25,[(.05,.85)]),('lp',900),circ=True),-31)
    return [y*drift(len(y),-1.5,0,'gas')]
@cue('flare',-27,mode='int',loop=True,jitter=.02)
def _():
    y=N(eq(bed(raw('376848'),5,'flare',2.,.7,[(6,20)],flat=.8),('hp',350),('pk',2500,.7,3),('hs',7500,-4),circ=True),-22);y=y+N(eq(bed(raw('386384'),5,'fl2',.75,.25,[(.05,.85)]),circ=True),-29);crackle(y,'376837','fl',40,-14,-4);return [y]
@cue('siren',-17,jitter=.0,maxred=3)
def _():
    x=C('262278',4.,7.0,1.4,2.2,k=2.2,ref=(18.9,22.)) ;x=eq(x,('hp',180),('pk',900,.7,4),('lp',4500));y=room(sat(N(x),4),'far',-9,1,1.2);return [tailcut(fades(y,.6,1.4),-40)]
def hiss_radio(d,seed):
    """radio carrier: record static and GSM buzz through a small speaker"""
    n=int(d*SR);y=bed(raw('102697'),max(d*2,4),'rad'+str(seed),1.4,.4,[(3.3,7.6),(13.3,14.4)],flat=.9)[:n];z=eq(noise(d,seed)*.5+N(y,-14)*2,('hp4',520),('lp4',2900),('pk',1500,1.2,6));return N(sat(z,6))
@cue('radio',-26,jitter=.03)
def _():
    o=[]
    for j,d in enumerate((.55,.8,.65)):
        g=C('50700',[.77,1.75,2.6][j],.28 if j==0 else .5,.004,.05);ck=N(eq(trim(C('406618',.0,.2),-18),('hp',500),('lp',4000)))
        o.append(tailcut(mix((ck,1,0),(fades(hiss_radio(d,j),.006,.02),-6,.025),(N(sat(eq(g,('hp4',500),('lp4',3000)),8)),-6,.08),(ck,-3,.03+d))))
    return o
def tone(f,d,seed,part=((1,0),(2,-9),(3.01,-17)),wob=.0025):
    """signal lamp / transmitter tone: detuned partials with slow drift; never used bare"""
    t=np.arange(int(d*SR))/SR;r=rng('tone',seed);y=np.zeros(len(t))
    for p,g in part:
        for q in(-1,1):y+=A(g)*np.sin(2*np.pi*f*p*(t*(1+q*.0012)+wob*np.sin(2*np.pi*r.uniform(2,5)*t+r.uniform(0,6))/9)+r.uniform(0,6))
    return y
@cue('signal',-25,jitter=.01,bus='ui')
def _():
    o=[]
    for j in range(2):
        L=[(N(fades(eq(sat(tone(f,d,j*7+q),9),('hp4',450),('lp4',2600)),.006,.02)),0,t) for q,(f,d,t) in enumerate(((742,.10,.03),(742,.10,.19),(988 if j else 660,.17,.35)))]
        o.append(tailcut(room(mix(*L,(hiss_radio(.6,20+j),-13,0),(N(eq(C('353233',.02,.6),('lp',5000))),-13,.35)),'box',-10,j,.1),-40))
    return o
@cue('signal_lock',-23,jitter=.0,bus='ui')
def _():
    L=[(N(fades(eq(sat(tone(f,d,q),9),('hp4',450),('lp4',2800)),.006,.03)),-2,t) for q,(f,d,t) in enumerate(((660,.09,.0),(742,.09,.12),(988,.22,.24)))]
    return [tailcut(room(mix(*L,(hiss_radio(.5,31),-13,0),(sat(N(C('386403',.0,.4)),4),-1,.5),(thump(1,0,260),-4,.5),(decay(N(st(C('353233',.02,2.),-3)),2.2),-6,.52)),'room',-16,2,.4),-44)]
@cue('supply',-17,jitter=.02,maxred=5)
def _():
    rot=eq(level(cut(raw('43122'),14.,4.2,.8,2.4),.3,.5),('lp',2600),('hp',55));w=eq(C('214232',1.38,1.,.001,.5),('lp',5000))
    y=mix((N(rot),-7,0),(N(eq(st(C('181578',events(clean('181578'))[2][0],.8,.2,.2),-5),('lp',1500))),-6,1.0),(sat(N(C('346692',.46,.6)),8),2,1.75),(sat(N(st(C('386404',.0,.6),-4)),5),0,1.75),(N(st(w,-3)),-6,1.76),(N(C('386172',.0,.5,q=25)),-13,2.1),(debris(1,.9),-13,1.8),(N(C('349267',.0,1.)),-9,1.95))
    return [tailcut(fades(room(y,'yard',-13,3,.8),.3,.9)[:int(4.2*SR)],-46)]
# =========================================================== INTERFACE (one family: paper, latch, switch, stamp, coin; dry, small box)
def small(*L,d=.2,lp=9000,wet=-20,seed=0):
    x=mix(*[(N(eq(x,('hp',140),('lp',lp))),g,t) for x,g,t in L])[:int(d*SR)];return tailcut(trim(room(fades(x,.0006,.05),'box',wet,seed),-30),-46)
SH=lambda i,a=0,d=.12:trim(C(i,a,d),-20)
@cue('ui.click',-31,jitter=.02,bus='ui')
def _():return [small((SH('366897',a,.07),0,0),(SH('406618',.0,.08),-5,.002),(thump(j,8,500,.03),-10,0),d=.09) for j,a in enumerate((2.08,7.53,9.23))]
@cue('ui.tab',-30,jitter=.02,bus='ui')
def _():return [small((attack(C('13844',a,.12,.01,.05),15),-3,0),(SH('348239' if j else '337231',.0,.08),0,.035),d=.17) for j,a in enumerate((.4,3.9,1.9))]
@cue('ui.buy',-25,jitter=.015,bus='ui')
def _():return [small((SH('349278' if j else '349274',.0,.5),-5,.0),(SH('349276',.0,.4),-9,.075),(attack(C('13844',4.0,.25,.01,.1),12),-3,.12),(sat(N(SH('328768' if j else '431439',2.04 if j else 0,.14)),5),0,.29),(thump(1,2,300,.07),-2,.29),d=.6,lp=8000) for j in range(2)]
@cue('ui.sell',-25,jitter=.015,bus='ui')
def _():return [small((SH('378269',.85,.3),-1,0),(C('367273',a,.5,.003,.2),-4,.12),(SH('336574',.05,.5),-9,.3),d=.7,lp=8000) for a in(1.62,8.36)]
@cue('ui.error',-27,jitter=.02,bus='ui')
def _():return [small((sat(N(st(SH('50733',.0,.25),-2)),4),0,0),(sat(N(st(SH('50733',.0,.25),-4)),4),-1,.13),(SH('249931',events(clean('249931'))[0][0],.1),-9,.0),(thump(2,2,300,.05),-3,.13),d=.34,lp=3800),
                 small((sat(N(st(SH('431439',.0,.2),-3)),4),0,0),(sat(N(st(SH('431439',.0,.2),-5)),4),-1,.12),(thump(0,2,300,.05),-3,.12),d=.32,lp=3500)]
@cue('ui.task',-26,jitter=.01,bus='ui')
def _():
    b=lambda s,d:decay(eq(st(raw('353233')[int(.04*SR):int((.04+d)*SR)],s),('lp',6000)),1.3)
    return [small((C('112579',8.57,.23,.003,.06),-6,0),(attack(C('13844',.3,.35,.01,.15),15),-6,.1),(sat(N(SH('431439',.0,.25)),6),0,.42),(thump(1,0,260,.1),0,.42),(b(-5,1.4),-7,.43),d=1.5,lp=7500)]
@cue('ui.equip',-27,jitter=.03,bus='ui')
def _():return [small((rustle(j,.3),-5,0),(SH(*[('386403',.0,.3),('405043',23.95,.25),('125343',7.69,.12)][j]),0,.13),(SH('337226',.0,.12),-7,.16),d=.42) for j in range(3)]
@cue('ui.craft',-24,jitter=.02,bus='ui')
def _():return [small((SH('319996' if j else '340577',.05,.4),-5,0),(sat(N(SH('386219',.0,.3)),4),-1,.36),(SH('340493',a,.3),-7,.36),(SH('349270',.0,.2),-6,.58),d=.85,lp=8000) for j,a in enumerate((.82,3.15))]
@cue('ui.repair',-26,jitter=.02,bus='ui')
def _():return [small((SH('399012',2.73,.35),-6,0),(SH('386209',.0,.25),-4,.28),(SH('386209',.0,.25),-6,.44),(sat(N(SH('340493',a,.25)),4),-3,.62),(C('245200',.85,.22),-9,.05),d=.9,lp=7500) for a in(.22,5.0)]
def glass(f_semi,d,seed=0):
    """rubbed glass, pitched: the recorded wine glass, evened out and looped by crossfades"""
    x=level(raw('198403')[int(.25*SR):int(2.95*SR)],.12,.9);y=bed(x,max(4,d),'gl'+str(seed),1.6,.6,flat=0)[:int(d*SR)];return N(eq(st(np.tile(y,2),f_semi)[:int(d*SR)],('hp',300)))
def shimmer(d,s=0):return N(eq(st(C('375627',.1,8.,.05,2.,k=2.),s),('hp',1500))[:int(d*SR)])
def drumroll(i,d,fi,fo,lp=600):return N(fades(eq(clean(i)[int(1*SR):int((1+d)*SR)],('lp',lp),('hp',45)),fi,fo))
def stereo(a,b,w=.5):
    """a in the middle, b spread: left/right get b with a short decorrelating room each"""
    n=max(len(a),len(b));a=np.pad(a,(0,n-len(a)));b=np.pad(b,(0,n-len(b)));L=conv(b,ir('room',11))[:n];R_=conv(b,ir('room',12))[:n];k=w*np.sqrt((b*b).sum()/((L*L).sum()+1e-12))
    return np.stack([a+b*(1-w)+L*k,a+b*(1-w)+R_*k])
@cue('ui.levelup',-22,jitter=.0,bus='ui',maxred=5)
def _():
    y=mix((drumroll('373943',1.0,.5,.35,700),-4,0),(decay(N(C('373919',.0,1.8)),1.8),1,.85),(sat(N(SH('386404',.0,.4)),4),-6,.85),(decay(N(eq(st(C('411482',.0,2.4,.002,1.),5),('hp',180))),3.),-4,.86));z=mix((fades(glass(-5,1.6),.5,.9),-9,.6),(decay(N(st(C('400605',.1,2.2,.002,1.),-3)),2.6),-9,.86),(shimmer(1.6),-17,.86))
    return [st2(room(y,'hall',-15,1,.6),room(z,'hall',-9,2,.8),3.0,.9,.7,5)]
def st2(a,b,d,fo,w=.7,up=3,lows=-7):
    a=eq(a,('ls',210,lows));a=mix((a,0,0),(eq(sat(a,14),('hp',220),('lp',1800)),-9,0));b=eq(b,('ls',210,lows))*A(up);s=stereo(a,b,w)[:,:int(d*SR)];return np.stack([fades(c,.004,fo) for c in s])
@cue('ui.rare',-21,jitter=.0,bus='ui',maxred=4)
def _():
    # the bank goes quiet: a glass is rubbed, a second one a fourth above, wind chimes far away, a drum roll swells under it and stops
    low=mix((drumroll('373937',2.6,1.7,.7,420),-3,0),(fades(N(eq(st(C('375533',.0,6.,.3,2.),-5),('lp',900)))[:int(3.4*SR)],.9,1.4),-6,.1),(N(eq(C('373914',.0,1.6),('lp',500))),-3,2.05))
    hi=mix((fades(glass(-7,2.9,1),.9,1.2),-6,.15),(fades(glass(-2,2.5,2),.7,1.2),-8,.75),(fades(glass(5,2.0,3),.5,1.1),-13,1.35),(fades(N(st(C('259949',.3,4.,.4,1.),-1))[:int(2.*SR)],.5,1.),-17,1.5),(decay(N(st(C('353233',.02,2.6),-4)),2.6),-10,2.05),(decay(N(st(R('245858',.0,2.2),-5)),2.),-19,2.05),(shimmer(2.6,-2),-17,1.2))
    return [st2(room(low,'hall',-14,3,.6),room(hi,'hall',-5,4,1.2),4.2,1.3,.85,13,-9)]
@cue('extract_tick',-27,jitter=.0,bus='ui')
def _():return [small((SH('353108',events(clean('353108'))[2+j*3][0],.12),-3,0),(SH('346473',[13.13,14.77][j],.12),0,.0),(decay(N(st(R('353233',.03,.4),-1-j)),.35),-13,.0),(thump(j,3,320,.05),-6,0),d=.26,lp=7000) for j in range(2)]
# ----------------------------------------------------------- sound pictures (stereo)
sea=lambda d,seed:N(fades(eq(bed(raw('391974'),max(8,d),'sea'+str(seed),4.,1.2)[:int(d*SR)],('hp',90),('hs',5000,-4)),.4,1.))
wind=lambda d,seed,semi=0:N(fades(eq(st(bed(raw('350578'),max(8,d*1.6),'w'+str(seed),4,1.2,flat=.3),semi)[:int(d*SR)],('hp',110)),.5,1.2))
def bellf(semi,d=3.):return N(eq(decay(st(raw('353233')[int(.035*SR):],semi),d*1.1),('lp',2400),('hp',150)))[:int(d*SR)]
@cue('extract_done',-20,jitter=.0,bus='ui',maxred=5)
def _():
    # boat: engine catches, bow wave, the shore bell stays behind
    e=eq(level(cut(raw('340685'),.2,3.9,.25,1.6),.4,.5),('lp',1500),('hp',60));e2=eq(cut(raw('253606'),5,3.6,.6,1.6),('lp',1800),('hp',70))
    a=mix((N(e),-3,0),(N(e2),-6,.2),(sat(N(C('386404',.0,.5)),4),-5,.02),(thump(1,-2,220,.2),0,.02),(N(eq(C('373914',.0,1.5),('lp',500))),-2,.95))
    b=mix((N(C('148317',.055,1.2,.02,.6)),-6,.5),(sea(3.4,1),-7,.2),(bellf(-6,2.4),-8,1.25),(N(eq(C('317658',2.53,1.1,.1,.5),('hp',300))),-9,1.5))
    return [st2(room(a,'yard',-19,1,.5),room(b,'far',-14,2,.8),3.7,1.5)]
@cue('survive',-21,jitter=.0,bus='ui',maxred=5)
def _():
    # home: water calms, two soft drums, bell far over the bay, breath let go
    a=mix((drumroll('373943',2.2,1.2,.9,420),-7,0),(N(eq(C('373914',.0,1.8),('lp',700))),0,.35),(N(eq(C('373919',.0,1.8),('lp',900))),-1,1.15),(eq(N(C('345459',7.34,1.2,.1,.5)),('lp',3500)),-13,1.7))
    b=mix((sea(3.8,2),-8,0),(bellf(-3),-6,1.16),(bellf(-8),-11,2.0),(fades(glass(-12,2.6,5),1.,1.4),-14,.9),(fades(N(eq(st(C('411482',.0,5.,.01,2.),0),('lp',1500)))[:int(2.6*SR)],.01,1.5),-7,1.15))
    return [st2(room(a,'hall',-14,5,.6),room(b,'far',-11,6,1.),4.0,1.6)]
@cue('kia',-20,jitter=.0,bus='ui',maxred=5)
def _():
    # the fall, the ears close, two heartbeats that stop, the sea goes on
    hb=CUES['heartbeat']['fn']()[0]
    a=mix((sat(N(C('346694',.33,.6)),8),1,.0),(thump(3,-5,170,.3),2,.0),(N(eq(C('373914',.0,2.6),('lp',400))),1,.02),(rustle(0,.4),-14,.06),(buckle(6),-18,.12),(N(hb),-2,.95),(N(eq(hb,('lp',220))),-7,1.95))
    b=mix((fades(N(eq(st(C('375533',.0,9.,.02,3.),-7),('lp',700)))[:int(3.4*SR)],.02,1.8),-4,.03),(eq(wind(3.6,3,-4),('lp',900)),-8,.2),(eq(sea(3.4,4),('lp',700)),-9,.6))
    return [st2(room(a,'hall',-15,7,.5),room(b,'far',-12,8,1.),4.0,1.6)]
@cue('mia',-22,jitter=.0,bus='ui',maxred=5)
def _():
    # the radio calls once more, the carrier drops into fog, a horn far out
    horn=N(eq(st(C('99630',.1,2.6,.25,.9),-4),('lp',650)))
    a=mix((fades(hiss_radio(1.1,40),.01,.5),-11,0),(N(eq(sat(tone(742,.12,9),9),('hp4',450),('lp4',2300))),-11,.12),(N(eq(sat(tone(742,.12,8),9),('hp4',450),('lp4',2300))),-14,.42),(N(eq(C('373928',.0,2.),('lp',400))),-2,1.0))
    b=mix((wind(4.0,5,-3),-5,0),(eq(wind(3.6,6,-9),('lp',600)),-4,.3),(horn,-2,1.05),(fades(N(eq(st(C('375533',.0,8.,.3,3.),-10),('lp',500)))[:int(3.*SR)],.9,1.4),-8,.8))
    return [st2(a,room(b,'far',-7,9,1.2),4.1,1.7,.8)]
@cue('extract_open',-17,jitter=.01,maxred=5)
def _():
    # the way out opens: latch, heavy gate, engine idling behind it, one horn
    g=eq(cut(raw('340633'),.12,1.6,.05,.3),('hp',70),('hs',5000,-3));s=eq(cut(raw('406197'),.09,1.3,.002,.6),('hp',55))+0*g[:1]
    e=eq(cut(raw('398416'),3.0,3.0,.8,1.),('hp',60),('pk',400,.7,5));h=N(eq(st(C('261847',.19,1.7,.05,.5),-3),('lp',1400)))
    y=mix((sat(N(C('386404',.0,.5)),4),-3,0),(N(g),-4,.12),(sat(N(s),4),0,1.45),(thump(3,-3,200,.2),0,1.45),(N(e),-9,.8),(h,-5,1.7));return [tailcut(room(y,'yard',-12,4,.9)[:int(4.0*SR)],-44)]
# =========================================================== AMBIENCE one-shots
AMB=dict(bus='amb',jitter=.04,maxred=5)
def far(x,wet=-6,lp=2500,seed=0,tail=1.6,kind='far'):return eq(room(x,kind,wet,seed,tail),('lp',lp),('hp',60))
@cue('amb.foghorn',-27,**AMB)
def _():
    P=[('99630',.03,3.9,-5,900),('398415',.2,4.4,-9,1100),('352374',.33,4.6,-2,700)]
    return [tailcut(fades(far(N(fades(st(C(i,a,d,.25,.5),s),.3,.6)),-3,lp,j,2.4),.2,1.4),-40) for j,(i,a,d,s,lp) in enumerate(P)]
@cue('amb.gull',-33,**AMB)
def _():
    P=[('331685',5.15,1.9),('174903',11.95,1.0),('331685',15.1,1.0),('174905',3.45,1.7),('73497',.4,1.9),('331685',18.9,1.6)]
    return [tailcut(far(N(eq(C(i,a,d,.03,.15,k=2.2),('hp4',950))),-12,4200-200*j,j,.9,'yard'),-38) for j,(i,a,d) in enumerate(P)]
@cue('amb.creak',-31,**AMB)
def _():
    P=[('172407',.46,2.3,-13),('172407',2.6,2.4,-17),('104096',.05,1.9,-14),('175410',.04,1.1,-12),('395041',3.66,1.5,-15)]
    return [tailcut(far(N(eq(fades(bend(st(C(i,a,d,.06,.3),s),2.6,j),.1,.4),('pk',200,.6,3))),-7,2200,j,1.6,'hall'),-40) for j,(i,a,d,s) in enumerate(P)]
@cue('amb.clank',-32,**AMB)
def _():
    P=[('386215',.0,.7,-9),('386214',.0,.7,-11),('263619',.45,.5,-6),('396530',7.5,1.1,-7),('386213',.0,.7,-7),('340566',.115,.8,-10)]
    return [tailcut(far(mix((N(trim(C(i,a,d,q=25),-22)),0,0),(N(trim(C(P[(j+2)%6][0],P[(j+2)%6][1],.5,q=25),-22)),-12,.31+.07*j)) if j%2 else st(N(trim(C(i,a,d,q=25),-22)),s) ,-5,2600,j,1.9,'hall'),-42) for j,(i,a,d,s) in enumerate(P)]
@cue('amb.bell',-35,**AMB)
def _():
    o=[]
    for j,(s,t2,g2) in enumerate(((-6,1.15,-5),(-6.3,1.7,-9),(-5.8,.85,-3))):
        o.append(tailcut(far(mix((bellf(s,3.2),0,0),(bellf(s-.05,3.),g2,t2),*([(bellf(s,2.5),-12,2.2)] if j==1 else [])),-5,2200,j,2.),-40))
    return o
@cue('amb.drip',-36,**AMB)
def _():
    E=[e[0] for e in events(clean('353685'))][:9];o=[]
    for j in range(6):
        x=N(st(eq(C('353685',E[j]-.004,.3),('lp',5000)),[-3,2,-7,5,-1,-10][j]));w=N(C('166318',.24,.2));o.append(tailcut(room(mix((x,0,0),(w,-8,.004),*([(N(st(C('353685',E[j+2]-.004,.25),4)),-11,.19+.03*j)] if j%2 else [])),'hall',-9,j,1.1),-42))
    return o
@cue('amb.gust',-31,**AMB)
def _():
    P=[('337692',1.,7.,2),('113176',.5,5.,-3),('361414',6.,5.,0),('350578',2.,5.,2)];o=[]
    for j,(i,a,d,s) in enumerate(P):
        x=st(cut(raw(i),a,d,.05,.05),s);n=len(x);t=np.linspace(0,1,n);p=[.38,.5,.33,.45][j];w=np.where(t<p,np.sin(np.pi/2*t/p)**2,np.cos(np.pi/2*(t-p)/(1-p))**1.6);b=eq(x,('bp',420+90*j,.7));o.append(fades(N(eq(x*w+b*w**3*1.2,('hp',120),('lp',3200))),.3,.6))
    return o
@cue('amb.pipe',-32,**AMB)
def _():
    P=[('164561',0,.6,-4),('386113',0,.7,-12),('340533',.02,.5,-3),('340496',2.91,.4,-5)];o=[]
    for j,(i,a,d,s) in enumerate(P):
        k=N(trim(C(i,a,d,q=25),-22));L=[(st(k,s),0,0),(st(k,s+.4),-6-j,.16+.05*j)]+([(st(k,s-.3),-11,.62)] if j%2 else [])
        if j in(1,3):L.append((N(decay(eq(st(C('398077',.6,1.6,.1,.8),-5),('hp',500),('lp',5000)),1.8)),-13,.5))
        o.append(tailcut(far(mix(*L),-6,2800,j,1.4,'hall'),-42))
    return o
@cue('amb.thunder',-24,bus='amb',jitter=.05,maxred=4)
def _():
    P=[('253953',.65,5.6,-3,700),('242017',.17,5.5,-1,500),('397952',.47,6.,-2,420),('234737',7.9,5.5,-2,600)]
    return [tailcut(fades(far(N(eq(C(i,a,d,.05,2.2,k=1.2,floor=-14),('hp',45),('pk',160,.6,4))),-9,lp,j,1.4),.03,2.2),-40) for j,(i,a,d,s,lp) in enumerate(P)]
@cue('amb.distant_shots',-31,bus='amb',jitter=.05,maxred=5)
def _():
    # single bangs over open water, filtered by a kilometre of air, arranged as bursts
    B=[('368586',.135,1.5),('368586',5.885,1.4),('368586',10.415,1.3),('368586',14.465,1.4)];G=[trim(C(i,a,d,.001,.5),-24) for i,a,d in B];m=trim(C('159706',.215,.9,.001,.4),-24);r=rng('ds');o=[]
    for j,ts in enumerate(((0,.62),(0,.13,.26,.39),(0,.9,1.18),(0,.115,.235,1.05,1.17),(0,))):
        L=[]
        for q,t in enumerate(ts):L.append((N(st(G[(j+q)%4],r.uniform(-3,-1))),r.uniform(-2,0),t+r.uniform(0,.012)));L.append((N(eq(st(m,-5),('lp',1200))),-7+r.uniform(-1,1),t))
        o.append(tailcut(far(mix(*L),-6,850+90*j,j,1.7),-40))
    return o
# =========================================================== AMBIENCE beds (stereo, circular = seamless)
def pair(i,secs,name,*sp,grain=5.,xf=1.6,spans=None,flat=.6,semi=0,src=None):
    """two different walks through the same recording = wide, decorrelated stereo"""
    s=(src if src is not None else raw(i));s=st(s,semi) if semi else s
    if semi and spans:k=2**(-semi/12);spans=[(a*k,b*k) for a,b in spans]
    y=np.stack([eq(bed(s,secs,name+c,grain,xf,spans,flat),*sp,circ=True) for c in 'LR']);return y/np.sqrt((y*y).mean())*.05
def mono_low(y,f=150):
    m=y.mean(0);lo=eq(m,('lp4',f),circ=True);return np.stack([eq(c,('hp4',f),circ=True)+lo for c in y])
def mv(y,lo,hi,seed,per=3):n=y.shape[1];return np.stack([y[c]*drift(n,lo,hi,(seed,c),per) for c in(0,1)])
def sprinkle(y,L,count,seed,lo,hi,sem=(-3,3),wet=('far',-4),tail=1.2,mind=0.):
    """many small different sounds at random places, panned by level and a short delay; none stands out"""
    r=rng('sp',seed);n=y.shape[1]/SR;T=[]
    for q in range(count):
        for _ in range(40):
            t=r.uniform(0,n)
            if all(min(abs(t-u),n-abs(t-u))>mind for u in T):break
        T.append(t);x=st(L[(q+r.integers(2))%len(L)],r.uniform(*sem));x=room(x,wet[0],wet[1],int(r.integers(4)),tail);g=r.uniform(lo,hi);p=r.uniform(-1,1)
        for c in(0,1):putc(y[c],x*A(g)*np.sqrt(.5*(1+(p if c else -p)*.8)),t+(max(0,p) if c==0 else max(0,-p))*.0006,0)
    return y
def loopcue(name,target):return cue(name,target,mode='int',bus='amb',loop=True,jitter=0,maxred=6,peak=-3)
@loopcue('amb.port',-35)
def _():
    # quay: slow slaps against the wall (two recordings of water under a pier), wind far behind, halyards ticking on masts
    T=34;y=mv(pair('364694',T,'p2',('hp',170),('hs',5000,-5),grain=6.,xf=1.1,flat=.15),-5,0,'p2')*A(1)+mv(pair('391974',T,'p6',('hp',140),('lp',2600),semi=-3,grain=6.,xf=1.4,flat=.1),-7,0,'p6',2)*A(-3)
    y=y+pair('323781',T,'p1',('hp',90),('lp',3500),flat=.3)*A(-9)+mv(pair('350578',T,'p4',('hp',120),('lp',1500),flat=.2),-12,0,'p4',2)*A(-5)
    lap=[N(C('364701',a,.7,.02,.3),-24) for a in(1.3,2.3,4.1,0.1)]+[N(eq(C('316577',.2,.9,.03,.3),('lp',4000)),-25),N(eq(C('316598',.2,1.0,.03,.3),('lp',4000)),-25),N(C('55041',5.6,.9,.1,.3),-26),N(eq(C('317658',2.53,1.,.1,.4),('hp',200)),-25),N(eq(C('317658',9.85,.5,.05,.2),('hp',150)),-25)]
    y=sprinkle(y,lap,34,'lap',-10,0,(-7,1),('yard',-9),.6)
    hal=[N(eq(C('179898',a,.16,.001,.08),('hp',900)),-29) for a in(.35,.62,1.02,1.75)]+[N(eq(C('179906',a,.16,.001,.08),('hp',900)),-29) for a in(.3,.95,2.1,3.0)]
    return [mono_low(sprinkle(y,hal,36,'hal',-13,-2,(-3,4),('yard',-8),.6))]
@loopcue('amb.refinery',-34)
def _():
    # pumps behind a wall, steam that swells and sinks at three places, wind in the pipe racks, metal ticking as it cools
    T=36;y=pair('340627',T,'r1',('hp',80),('lp',900),grain=1.8,xf=.6)*A(-8)+pair('253606',T,'r7',('hp',90),('lp',1500),semi=-3,flat=.2)*A(-4)+pair('395881',T,'r2',('hp',90),('lp',2600),spans=[(.5,9)],semi=-3)*A(-9)
    y=y+mv(pair('361414',T,'r4',('hp',170),('lp',2400),flat=.2),-12,0,'r4')*A(-4)
    y=y+mv(pair('327534',T,'r5',('hp',700),('lp',3800),spans=[(9,23)]),-26,0,'r5',4)*A(-7)+mv(pair('334672',T,'r6',('hp',600),('lp',4500),spans=[(3,21)]),-22,0,'r6',4)*A(-8)+mv(pair('155516',T,'r8',('hp',500),('lp',2600),spans=[(.4,3.7),(7.9,10.5)],semi=-5,grain=2.4,xf=1.),-28,0,'r8',5)*A(-7)
    tk=[N(eq(C('340564',a,.25),('hp',500),('lp',5000)),-25) for a in(.06,.63,1.1)]+[N(eq(C('399012',a,.2),('lp',7000)),-28) for a in(1.03,2.55,6.79,8.21)]+[N(eq(C('340533',.02,.4),('hp',200)),-24),N(eq(C('164562',.0,.5),('hp',150)),-24)]
    return [mono_low(sprinkle(y,tk,44,'tk',-13,0,(-9,1),('hall',-6),1.4))]
@loopcue('amb.shipyard',-35)
def _():
    # a dry dock hall: air, plates that groan under load, chains, water falling a long way
    T=40;y=pair('104017',T,'s1',('hp',80),('lp',900),spans=[(3,25)],semi=-3,flat=.6)*A(-6)+mv(pair('113173',T,'s2',('hp',80),('lp',1300),semi=-7,flat=.3),-12,0,'s2')*A(-6)
    y=y+mv(pair('361414',T,'s4',('hp',200),('lp',1800),flat=.3),-10,0,'s4')*A(-7)+mv(pair('392668',T,'s5',('hp',700),('lp',6000),flat=.4),-6,0,'s5')*A(-10)
    y=np.stack([room(c,'hall',-5,k,circ=True) for k,c in enumerate(y)])
    gr=[N(eq(fades(bend(st(C('172407',a,d,.3,.6),s),3,int(-s)),.5,.9),('lp',900)),-31) for a,d,s in((.5,2.2,-19),(2.,2.4,-23),(3.,2.,-16),(1.2,1.8,-26))]+[N(eq(fades(st(C('104096',.1,1.9,.2,.5),-24),.4,.8),('lp',800)),-31),N(eq(fades(st(C('175410',.04,1.1,.1,.4),-20),.3,.8),('lp',900)),-31)]
    y=sprinkle(y,gr,8,'gr',-7,1,(-3,2),('hall',0),2.2,3.4)
    ch=[N(eq(C(i,0,.7,q=25),('lp',4500)),-30) for i in('386172','386173','386213')]+[N(eq(C('340576',a,.3),('lp',3500)),-31) for a in(.26,2.03)]
    y=sprinkle(y,ch,13,'ch',-12,-1,(-7,-2),('hall',1),2.2,1.5)
    E=[e[0] for e in events(clean('353685'))][:9];dr=[N(C('353685',a-.004,.3),-29) for a in E]+[N(C('166318',.24,.2),-29)]
    return [mono_low(sprinkle(y,dr,30,'dr',-14,0,(-9,5),('hall',-4),1.8))]
@loopcue('amb.indoor',-41)
def _():
    T=28;y=pair('362431',T,'i1',('hp',80),('lp',2600),('pk',1200,.6,3),flat=.4)+pair('362429',T,'i2',('hp',110),('lp',4000),spans=[(1,16)],flat=.6)*A(-2)+pair('326986',T,'i3',('hp',70),('lp',700))*A(-9)+mv(pair('361414',T,'i4',('hp',110),('lp',600),flat=.2),-12,0,'i4')*A(-6)
    return [mono_low(y)]
@loopcue('amb.tide',-31)
def _():
    # slow breathing surf from inside a cave, two octaves of dark wind passing from side to side, gong metal far below its pitch
    T=42;y=mv(pair('279047',T,'t1',('hp',110),('lp',2600),src=level(raw('279047'),.12,.55),semi=-5,grain=8,xf=2.6,flat=.1),-10,0,'t1',2)+mv(pair('113175',T,'t2',('hp',70),('lp',900),semi=-11,grain=7,xf=2.6,flat=.3),-14,0,'t2',2)*A(-4)
    y=y+mv(pair('410369',T,'t3',('hp',90),('lp',1500),semi=-6,spans=[(.4,4.6)],grain=5,xf=2.2,flat=.5),-20,0,'t3',3)*A(-1)
    g=eq(clean('375550')[int(.05*SR):int(4.5*SR)],('hp',600));y=y+mv(pair(None,T,'t5',('hp',120),('lp',1800),src=st(g,-24),grain=7,xf=3.,flat=.95),-20,0,'t5',3)*A(-3)
    h=eq(clean('375533')[int(.6*SR):int(20*SR)],('lp',900));USED.update(['375550','375533']);y=y+mv(pair(None,T,'t6',('hp',60),src=st(h,-9),grain=8,xf=3.4,flat=1.),-16,0,'t6',2)*A(-3)
    br=eq(raw('345459'),('hp',200),('lp',1400));y=y+mv(pair(None,T,'t7',src=st(br,-14),grain=6,xf=2.6,flat=.3),-24,0,'t7',3)*A(-7)
    return [mono_low(np.stack([room(c,'far',-7,k,circ=True) for k,c in enumerate(y)]),110)]
# =========================================================== FINISH
def loud(x,c):
    ch=x if x.ndim==2 else x[None]
    if c['mode']=='rate':return lufs(sum(energy(q) for q in ch)*c['rate'])
    if c['mode']=='int':
        return lufs(sum(np.mean(kw(np.concatenate([q[-SR:],q]))[SR:]**2) for q in ch))
    y=sum(np.pad(kw(q),int(.4*SR))**2 for q in ch);k=np.cumsum(y);n=int(.4*SR);return lufs((k[n:]-k[:-n]).max()/n)
def polish(x,c):
    """one-shots: subsonic filter, silence before the attack cut, mean value zero"""
    ch=x if x.ndim==2 else x[None];ch=np.stack([eq(q,('hp',45)) for q in ch]);m=np.abs(ch).max(0)
    if c['bus']!='amb':k=int(np.argmax(m>m.max()*.022));ch=ch[:,max(0,k-int(.0012*SR)):]
    n=ch.shape[1];w=np.hanning(n);ch=np.stack([fades(q-w*q.sum()/w.sum(),.0008,.006) for q in ch]);return ch if x.ndim==2 else ch[0]
def ringout(x,c,seed):
    """slices are cut where the recording goes on: when the end is still loud, fade it longer and let a small room answer"""
    e=env(x,.01);n=int(.05*SR)
    if len(x)<2*n or db(e[-n:-n//2].max())-db(e.max())<-21:return x
    ui=c['bus']=='ui';y=fades(x,.0005,min(.12,len(x)/SR*(.35 if ui else .45)));w=conv(y,ir('box' if ui else 'room',seed));y=np.pad(y,(0,int((.08 if ui else .22)*SR)))
    return tailcut(fades(y+w[:len(y)]*A(-8 if ui else -10),.0005,.1),-46)
def finish(name,X,c):
    """match loudness inside the family, tame single spikes, normalise the family peak, return files and playback gain"""
    if not c['loop']:
        X=[sat(x,c['glue']) if c.get('glue') else x for x in X]
        if c['bus']!='amb':X=[ringout(x,c,k) if x.ndim==1 else x for k,x in enumerate(X)]
        X=[polish(x,c) for x in X]
    r=rng('lv',name);X=[x*A(-20-loud(x,c)+(r.uniform(-c['spread'],c['spread'])/2 if len(X)>1 else 0)) for x in X]
    pk=[np.abs(x).max() for x in X];thr=max(np.median(pk)*A(-2),max(pk)*A(-c['maxred']))
    def lim(x):
        if np.abs(x).max()<=thr:return x
        if x.ndim==1:return limit(x,thr) if not c['loop'] else limit(np.tile(x,3),thr)[len(x):2*len(x)]
        m=np.abs(x).max(0);g=limit(np.tile(m,3) if c['loop'] else m,thr);g=(g[len(m):2*len(m)] if c['loop'] else g)/np.maximum(m,1e-9);return x*np.where(m>1e-6,g,1.)
    if not c['loop']:
        lo=c['target']-np.mean([loud(x,c) for x in X]);thr=min(thr,max(A(c['peak']+.3-lo),max(pk)*A(-13)))   # never ask for more than full scale at playback
    X=[lim(x) for x in X];top=max(np.abs(x).max() for x in X);X=[x*A(c['peak'])/top for x in X]
    return X,round(float(c['target']-np.mean([loud(x,c) for x in X])),1)
def write(path,x,seed):
    ch=x if x.ndim==2 else x[None];d=rng('di',seed);y=np.stack(ch,1)*32767;y=y+(d.random(y.shape)-d.random(y.shape));y=np.clip(np.round(y),-32768,32767).astype('<i2')
    if np.abs(x[...,:1]).max()<1e-4:y[0]=0
    w=wave.open(path,'wb');w.setnchannels(len(ch));w.setsampwidth(2);w.setframerate(SR);w.writeframes(y.tobytes());w.close()
def main():
    os.makedirs(OUT,exist_ok=True);pat=re.compile(sys.argv[1] if len(sys.argv)>1 else '.');P=OUT+'cues.json';J=json.load(open(P)) if len(sys.argv)>1 and os.path.exists(P) else {}
    for name,c in CUES.items():
        if not pat.search(name):continue
        USED.clear();X=c['fn']();src=sorted(USED,key=int);X,g=finish(name,X,c);files=[]
        for f in J.get(name,{}).get('files',[]):
            if os.path.exists(OUT+f):os.remove(OUT+f)
        for k,x in enumerate(X,1):
            f=name.replace('.','_')+(f'_{k}' if len(X)>1 else '')+'.wav';write(OUT+f,x,f);files.append(f)
        J[name]=dict(files=files,gain=g,jitter=c['jitter'],bus=c['bus'],loop=c['loop'],src='fs'+src[0],srcs=['fs'+s for s in src])
        print(f'{name:24s} n{len(X)} {sum(x.shape[-1] for x in X)/SR:5.2f}s gain {g:6.1f}  src {len(src)}',flush=True)
    J={k:J[k] for k in CUES if k in J};json.dump(J,open(P,'w'),indent=1)
    S={}
    for k in sorted({s for c in J.values() for s in c['srcs']},key=lambda s:int(s[2:])):
        m=META[k[2:]];S[k]=dict(title=m[1],author=m[2],licence='CC0 1.0',url=f'https://freesound.org/s/{k[2:]}/',via='FSD50K')
    json.dump(S,open(OUT+'sources.json','w'),indent=1,ensure_ascii=False)
    keep={f for c in J.values() for f in c['files']}
    for f in os.listdir(OUT):
        if f.endswith('.wav') and f not in keep:os.remove(OUT+f)
    print(len(J),'cues',len(keep),'files',len(S),'sources')
if __name__=='__main__':main()
