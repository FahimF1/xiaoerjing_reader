"""Choose the likeliest reading: keep the best few, allow only real syllables, and use which sound usually follows which."""
import math
from collections import Counter,defaultdict
from train import *
from pypinyin.constants import PINYIN_DICT
from pypinyin import lazy_pinyin
KEY=[k for k in G if valid(k)]
uni=Counter(t for k in KEY for t in G[k]); bi=defaultdict(Counter)
for k in KEY:
    p='<s>'
    for t in G[k]: bi[p][t]+=1; p=t
std={s for c in list(PINYIN_DICT)[:22000] for s in lazy_pinyin(chr(c)) if s.isascii()}
SY=[s for s in std|set(uni) if all(c in ix for c in split(s))]
N=sum(uni.values()); base={s:(uni[s]+.15)/(N+.15*len(SY)) for s in SY}
def lm(p,t):
    c=bi.get(p); n=sum(c.values()) if c else 0; u=len(c) if c else 0
    return math.log(((c[t] if c else 0)+max(u,1)*1.5*base.get(t,1e-6))/(n+max(u,1)*1.5))
FIN=defaultdict(dict)   # initial part -> final part -> syllable
WHOLE={}
for s in SY:
    p=split(s)
    if len(p)==1: WHOLE[p[0]]=s
    else: FIN[p[0]][p[1]]=s
def beam(lp,A=.6,B=1.2,W=40):
    # state: (syllables tuple, pending initial) ; probs blank/nonblank, last symbol
    LA=np.logaddexp; bs={((),None,0):(0.,-1e9)}
    lms={():0.}
    for row in lp:
        top=[int(c) for c in np.argsort(row)[::-1][:14] if row[c]>-9 and c]
        nb=defaultdict(lambda:[-1e9,-1e9])
        for (sy,pend,last),(pb,pn) in bs.items():
            t=LA(pb,pn); e=nb[(sy,pend,last)]; e[0]=LA(e[0],t+row[0])
            if last: e[1]=LA(e[1],pn+row[last])
            for c in top:
                v=V[c]; base_=pb if c==last else t
                if base_<-1e8: continue
                if pend is None:
                    if v in WHOLE: ns=sy+(WHOLE[v],); np_=None
                    elif v in FIN: ns=sy; np_=v
                    else: continue
                else:
                    if v in FIN[pend]: ns=sy+(FIN[pend][v],); np_=None
                    else: continue
                if ns not in lms: lms[ns]=lms[sy]+A*lm(sy[-1] if sy else '<s>',ns[-1])+B
                e=nb[(ns,np_,c)]; e[1]=LA(e[1],base_+row[c])
        bs=dict(sorted(nb.items(),key=lambda q:-(LA(*q[1])+lms[q[0][0]]))[:W]); bs={k:tuple(v) for k,v in bs.items()}
    f=[(LA(*v)+lms[k[0]],k[0]) for k,v in bs.items() if k[1] is None]
    return list(max(f)[1]) if f else []
def load_nets(fs):
    r=[]
    for f in fs:
        n=Net(len(V)); n.load_state_dict(torch.load(f)['s']); n.eval(); r.append(n)
    return r
def probs(nets,k):
    out=0; m=0
    with torch.no_grad():
        for n in nets:
            for s in (1.,.96,1.04):
                x=D[k]; x=cv2.resize(x,(x.shape[1],H)) if s==1 else cv2.copyMakeBorder(cv2.resize(x,(x.shape[1],int(H*s)))[:H],0,max(0,H-int(H*s)),0,0,cv2.BORDER_CONSTANT)
                out=out+n(batch([x])[0])[0].exp().numpy(); m+=1
    return np.log(out/m+1e-12)
def score(ks,f):
    e=n=0; r={}
    for k in ks: p=f(k); r[k]=p; e+=ed(p,G[k]); n+=len(G[k])
    return e/n,r
