"""Score the four locked pages with both models."""
from decode import *
import json
nets=load_nets(['m2_1.pt','m2_2.pt'])
te=[k for k in G if k[:3] in TEST]
P={k:probs(nets,k) for k in te}
e,r=score(te,lambda k:beam(P[k],.6,1.2)); n=sum(len(G[k]) for k in te)
print('TEST beam err',round(e,4),'n',n)
g1=[score(te,lambda k:join(dec(torch.tensor(probs([x],k)))))[0] for x in nets]; print('no-LM singles',g1)
for p in TEST: print(p,round(score([k for k in te if k[:3]==p],lambda k:r[k])[0],3))
o=[k for k in te if k[:3] in('p16','p23')]; print('old 10 lines',score(o,lambda k:r[k])[0])
known=set(t for k in KEY for t in G[k]); import difflib
un=sum(t not in known for k in te for t in G[k]); print('syllables never in training',un, sorted({t for k in te for t in G[k] if t not in known}))
bad=0
for k in te:
    a,b=G[k],r[k]
    d=[(' '.join(a[i:j]) or '-')+' > '+(' '.join(b[p:q]) or '-') for op,i,j,p,q in difflib.SequenceMatcher(None,a,b,autojunk=False).get_opcodes() if op!='equal']
    print(k,d)
json.dump(r,open('exam.json','w'))
