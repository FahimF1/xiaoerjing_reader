"""The model, its lessons and its training.  python3 train.py SEED 90 110      (seeds 1 and 2 make the two models)
Needs ln/ (cut lines) and gt.txt (answers: "p16_1 ran hou ..."), which are private and not in this project."""
import torch,torch.nn as nn,numpy as np,cv2,re,random,sys,json,time
torch.manual_seed(0);random.seed(0);np.random.seed(0);torch.set_num_threads(2)
INI=['zh','ch','sh']+list('bpmfdtnlgkhjqxrzcsyw')
def split(t):
    if t.isupper() or t=='#': return [t]
    for i in INI:
        if t.startswith(i): return [i+'-','-'+t[len(i):]]
    return ['-'+t]
G={}
for l in open('gt.txt'):
    k,*r=l.split(); G[k]=r
TEST=('p16','p23','p29','p36'); DEV=('p20',)
V=['<b>']+sorted({c for r in G.values() for t in r for c in split(t)}); ix={c:i for i,c in enumerate(V)}
H=64
def load(k):
    g=cv2.imread(f'ln/{k}x.png',0); g=g[:, 9:-9]; 
    w=int(g.shape[1]*H/g.shape[0]*1.0); g=cv2.resize(g,(w,H),interpolation=cv2.INTER_AREA)
    return 255-g[:, ::-1]     # flip so reading runs left->right
D={k:load(k) for k in G}
def aug(x):
    h,w=x.shape; x=x.copy()
    a=random.uniform(-.8,.8); sx=random.uniform(.88,1.12); sh=random.uniform(-.25,.25); sy=random.uniform(.88,1.1)
    M=np.float32([[sx,sh,-sh*h/2],[np.tan(np.radians(a)),sy,random.uniform(-4,4)+(1-sy)*h/2-np.tan(np.radians(a))*w/2]])
    x=cv2.warpAffine(x,M,(int(w*sx)+8,h),borderValue=0)
    if random.random()<.7:
        # elastic
        W=x.shape[1]; dx=cv2.GaussianBlur(np.random.rand(h,W).astype(np.float32)*2-1,(0,0),6)*18; dy=cv2.GaussianBlur(np.random.rand(h,W).astype(np.float32)*2-1,(0,0),6)*14
        X,Y=np.meshgrid(np.arange(W),np.arange(h)); x=cv2.remap(x,(X+dx).astype(np.float32),(Y+dy).astype(np.float32),cv2.INTER_LINEAR)
    r=random.random()
    if r<.2: x=cv2.dilate(x,np.ones((2,2),np.uint8))
    elif r<.35: x=cv2.erode(x,np.ones((2,2),np.uint8))
    elif r<.5: x=cv2.GaussianBlur(x,(3,3),0)
    if random.random()<.4:
        for _ in range(3):
            c=random.randint(0,x.shape[1]-12); x[:,c:c+random.randint(3,9)]=0
    return x
class Net(nn.Module):
    def __init__(s,n):
        super().__init__()
        def b(i,o,p): return nn.Sequential(nn.Conv2d(i,o,3,padding=1,bias=False),nn.BatchNorm2d(o),nn.ReLU(),nn.MaxPool2d(p))
        s.c=nn.Sequential(b(1,24,2),b(24,48,2),b(48,80,(2,1)),b(80,112,(2,1)),nn.Dropout2d(.15))
        s.r=nn.LSTM(112*4,160,1,bidirectional=True,batch_first=True); s.d=nn.Dropout(.4); s.f=nn.Linear(320,n)
    def forward(s,x):
        x=s.c(x); B,C,h,w=x.shape; x=x.permute(0,3,1,2).reshape(B,w,-1); x,_=s.r(s.d(x)); return s.f(s.d(x)).log_softmax(-1)
def batch(xs):
    W=max(x.shape[1] for x in xs); t=torch.zeros(len(xs),1,H,W)
    for i,x in enumerate(xs): t[i,0,:,:x.shape[1]]=torch.from_numpy(x.copy()).float()/255
    return t,torch.tensor([x.shape[1]//4 for x in xs])
def dec(lp):
    o=lp.argmax(-1).tolist(); r=[];p=0
    for c in o:
        if c!=p and c: r.append(V[c])
        p=c
    return r
def join(p):
    out=[];cur=None
    for c in p:
        if c.endswith('-') and not c.startswith('-'):
            if cur: out.append(cur)
            cur=c[:-1]
        elif c.startswith('-'): out.append((cur or '')+c[1:]); cur=None
        else:
            if cur: out.append(cur); cur=None
            out.append(c)
    if cur: out.append(cur)
    return out
def ed(a,b):
    d=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        p=d[0]; d[0]=i
        for j,y in enumerate(b,1): p,d[j]=d[j],min(d[j]+1,d[j-1]+1,p+(x!=y))
    return d[-1]
def evalu(net,ks,show=0):
    net.eval(); e=n=e2=n2=0; res={}
    with torch.no_grad():
        for k in ks:
            t,_=batch([D[k]]); p=dec(net(t)[0]); g=[c for t_ in G[k] for c in split(t_)]
            e+=ed(p,g); n+=len(g); P=join(p); e2+=ed(P,G[k]); n2+=len(G[k]); res[k]=P
    net.train(); return e/n,e2/n2,res

def valid(k): return k[:3] not in TEST and k[:3] not in DEV
def align(net,k):
    # viterbi forced alignment -> column cut points for every syllable
    net.eval()
    with torch.no_grad(): lp=net(batch([D[k]])[0])[0].numpy()
    net.train(); toks=[(c,i) for i,t in enumerate(G[k]) for c in split(t)]; ext=[0]
    for c,_ in toks: ext+=[ix[c],0]
    T,S=lp.shape[0],len(ext); dp=np.full((T,S),-1e9); bk=np.zeros((T,S),int); dp[0,0]=lp[0,0]; dp[0,1]=lp[0,ext[1]]
    for t in range(1,T):
        for s in range(S):
            c=[(dp[t-1,s],s)]
            if s>0: c.append((dp[t-1,s-1],s-1))
            if s>1 and ext[s] and ext[s]!=ext[s-2]: c.append((dp[t-1,s-2],s-2))
            m=max(c); dp[t,s]=m[0]+lp[t,ext[s]]; bk[t,s]=m[1]
    s=S-1 if dp[T-1,S-1]>dp[T-1,S-2] else S-2; score=dp[T-1,s]/len(toks); fr=[[] for _ in G[k]]
    for t in range(T-1,-1,-1):
        if s%2: fr[toks[s//2][1]].append(t)
        s=bk[t,s]
    x=D[k]; ink=x.astype(float).sum(0); cut=[0]
    for a_,b_ in zip(fr[:-1],fr[1:]):
        lo=max(a_)*4+2; hi=max(lo+4,min(b_)*4+2); seg=ink[lo:hi]; m=seg.min(); w=np.where(seg<=m+60)[0]; cut.append(lo+int(np.median(w)))
    return cut+[x.shape[1]],score
def synth(bank,rare,rng):
    im=[];lab=[]
    while len(lab)<rng.randint(9,20):
        k=rng.choices(rare[0],rare[1])[0] if rng.random()<.6 else (rng.choice(list(bank)),None)
        key,i=k; c=bank[key]; n=len(G[key])
        if i is None: i=rng.randrange(n)
        a_=max(0,i-rng.randint(0,1)); z=min(n,i+1+rng.randint(0,1))
        im.append(D[key][:,c[a_]:c[z]]); lab+=G[key][a_:z]
        if rng.random()<.25: im.append(np.zeros((H,rng.randint(4,40)),np.uint8))
    return np.concatenate(im,1),lab
if __name__=='__main__':
    seed=int(sys.argv[1]); E1=int(sys.argv[2]); E2=int(sys.argv[3]); torch.set_num_threads(1)
    torch.manual_seed(seed);random.seed(seed);np.random.seed(seed)
    tr=[k for k in G if valid(k)]; dv=[k for k in G if k[:3] in DEV]
    print(len(tr),'classes',len(V),flush=True)
    net=Net(len(V)); ctc=nn.CTCLoss(zero_infinity=True); t0=time.time()
    from collections import Counter
    cnt=Counter(t for k in tr for t in G[k])
    def run(EP,bank,lr):
        global sch
        n=len(tr)*(2 if bank else 1); opt=torch.optim.AdamW(net.parameters(),lr,weight_decay=1e-2); st=(n+5)//6
        sch=torch.optim.lr_scheduler.OneCycleLR(opt,lr,total_steps=EP*st+2)
        if bank:
            pos=[(k,i) for k in bank for i in range(len(G[k]))]; wt=[cnt[G[k][i]]**-.7 for k,i in pos]
        for ep in range(EP):
            it=[(D[k],G[k]) for k in tr]
            if bank: it+=[synth(bank,(pos,wt),random) for _ in tr]
            random.shuffle(it); L=0
            for i in range(0,len(it),6):
                b=it[i:i+6]; x,wl=batch([aug(a) for a,_ in b]); y=[[ix[c] for t in g for c in split(t)] for _,g in b]
                lp=net(x); wl=wl.clamp(max=lp.shape[1]); l=ctc(lp.transpose(0,1),torch.tensor(sum(y,[])),wl,torch.tensor([len(a) for a in y]))
                opt.zero_grad(); l.backward(); nn.utils.clip_grad_norm_(net.parameters(),5); opt.step(); sch.step(); L+=l.item()
            if ep%10==9: a=evalu(net,dv); print(EP,ep+1,round(L/st,3),'DEV part %.3f syll %.3f'%a[:2],int(time.time()-t0),flush=True)
    run(E1,None,3e-3)
    al={k:align(net,k) for k in tr}; bank={k:v[0] for k,v in al.items()}
    print('worst-fit training lines',[(k,round(v[1],2)) for k,v in sorted(al.items(),key=lambda t:t[1][1])[:14]],flush=True)
    torch.save({'s':net.state_dict(),'V':V,'bank':bank},f's1_{seed}.pt')
    run(E2,bank,2e-3)
    torch.save({'s':net.state_dict(),'V':V},f'm2_{seed}.pt'); print('DONE')
