"""Squeeze the trained models into one small file the web page can run.  python3 train/export.py OUT.json m2_1.pt m2_2.pt
Run it from the folder that holds gt.txt (the private answer key)."""
import base64,json,sys
import numpy as np,torch
import decode as d
def q8(w):                                  # one small whole number per weight, one scale per row
    w=np.asarray(w,np.float32); f=w.reshape(w.shape[0],-1); s=np.abs(f).max(1)/127+1e-12
    return base64.b64encode(np.round(f/s[:,None]).astype(np.int8).tobytes()).decode(),base64.b64encode(s.astype(np.float32).tobytes()).decode()
f32=lambda a:base64.b64encode(np.asarray(a,np.float32).tobytes()).decode()
nets=[]
for f in sys.argv[2:]:
    s=torch.load(f)['s']; n={'conv':[]}
    for i in range(4):                      # fold the batch-norm step into the convolution
        g=s[f'c.{i}.1.weight']/torch.sqrt(s[f'c.{i}.1.running_var']+1e-5)
        n['conv'].append([*q8(s[f'c.{i}.0.weight']*g[:,None,None,None]),f32(s[f'c.{i}.1.bias']-s[f'c.{i}.1.running_mean']*g),*s[f'c.{i}.0.weight'].shape[:2]])
    n['lstm']=[[*q8(s['r.weight_ih_l0'+r]),*q8(s['r.weight_hh_l0'+r]),f32(s['r.bias_ih_l0'+r]+s['r.bias_hh_l0'+r])] for r in ('','_reverse')]
    n['out']=[*q8(s['f.weight']),f32(s['f.bias'])]; nets.append(n)
uni={k:v for k,v in d.uni.items()}
json.dump({'parts':d.V,'syll':sorted(d.SY),'uni':uni,'bi':{k:dict(v) for k,v in d.bi.items()},'nets':nets},open(sys.argv[1],'w'),separators=(',',':'))
