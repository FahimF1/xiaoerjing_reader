// The whole reader in plain JavaScript: find the lines, read each one, choose the likeliest sounds.
// It runs in the page (inside a worker) and in Node for testing. It never uses the network.
const H=64;
const bin=s=>{const t=atob(s),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);return u.buffer};
const f32=s=>new Float32Array(bin(s));
function un8(q,s){const a=new Int8Array(bin(q)),b=f32(s),n=a.length/b.length,o=new Float32Array(a.length);for(let i=0;i<b.length;i++)for(let j=0;j<n;j++)o[i*n+j]=a[i*n+j]*b[i];return o}
function build(M){
  const nets=M.nets.map(n=>({conv:n.conv.map(([w,s,b,o,i])=>({w:un8(w,s),b:f32(b),o,i})),lstm:n.lstm.map(([a,b,c,d,e])=>({ih:un8(a,b),hh:un8(c,d),b:f32(e)})),W:un8(n.out[0],n.out[1]),B:f32(n.out[2])}));
  const FIN={},WHOLE={},ini=['zh','ch','sh',...'bpmfdtnlgkhjqxrzcsyw'];
  const split=t=>{if(t==='#'||t===t.toUpperCase())return[t];const i=ini.find(i=>t.startsWith(i));return i?[i+'-','-'+t.slice(i.length)]:['-'+t]};
  for(const s of M.syll){const p=split(s);if(p.length<2)WHOLE[p[0]]=s;else(FIN[p[0]]??={})[p[1]]=s}
  let N=0;for(const k in M.uni)N+=M.uni[k];const base={};for(const s of M.syll)base[s]=((M.uni[s]||0)+.15)/(N+.15*M.syll.length);
  const lm=(p,t)=>{const c=M.bi[p]||{};let n=0,u=0;for(const k in c){n+=c[k];u++}const m=Math.max(u,1)*1.5;return Math.log(((c[t]||0)+m*(base[t]||1e-6))/(n+m))};
  return{nets,V:M.parts,FIN,WHOLE,lm}}
function conv(x,C,h,w,L,ph,pw){ // 3x3 filter, keep what is above zero, then shrink
  const O=L.o,y=new Float32Array(O*h*w),W=w+2,X=new Float32Array(C*(h+2)*W); // one blank pixel all round
  for(let c=0;c<C;c++)for(let r=0;r<h;r++)X.set(x.subarray((c*h+r)*w,(c*h+r+1)*w),(c*(h+2)+r+1)*W+1);
  for(let o=0;o<O;o++){const yo=o*h*w;y.fill(L.b[o],yo,yo+h*w);
    for(let c=0;c<C;c++){const k=(o*C+c)*9,[a0,a1,a2,b0,b1,b2,c0,c1,c2]=L.w.subarray(k,k+9);
      for(let r=0;r<h;r++){let p=(c*(h+2)+r)*W,q=p+W,z=q+W;const e=yo+r*w+w;for(let i=yo+r*w;i<e;i++,p++,q++,z++)y[i]+=a0*X[p]+a1*X[p+1]+a2*X[p+2]+b0*X[q]+b1*X[q+1]+b2*X[q+2]+c0*X[z]+c1*X[z+1]+c2*X[z+2]}}}
  const h2=h/ph|0,w2=w/pw|0,z=new Float32Array(O*h2*w2);
  for(let o=0;o<O;o++)for(let r=0;r<h2;r++)for(let q=0;q<w2;q++){let m=0;for(let a=0;a<ph;a++)for(let b=0;b<pw;b++){const v=y[(o*h+r*ph+a)*w+q*pw+b];if(v>m)m=v}z[(o*h2+r)*w2+q]=m}
  return[z,O,h2,w2]}
const sg=v=>1/(1+Math.exp(-v));
function lstm(X,T,n,L,rev){const m=L.b.length/4,o=new Float32Array(T*m),c=new Float32Array(m),h=new Float32Array(m),g=new Float32Array(4*m);
  for(let s=0;s<T;s++){const t=rev?T-1-s:s,b=t*n;for(let i=0;i<4*m;i++){let v=L.b[i],p=i*n;for(let j=0;j<n;j++)v+=L.ih[p+j]*X[b+j];p=i*m;for(let j=0;j<m;j++)v+=L.hh[p+j]*h[j];g[i]=v}
    for(let i=0;i<m;i++){c[i]=sg(g[m+i])*c[i]+sg(g[i])*Math.tanh(g[2*m+i]);h[i]=sg(g[3*m+i])*Math.tanh(c[i]);o[t*m+i]=h[i]}}
  return o}
function probs(E,x,w){ // both models look at the line, and their guesses are averaged
  let sum,T,K=E.V.length;
  for(const n of E.nets){let s=[x,1,H,w];n.conv.forEach((L,i)=>{s=conv(...s,L,2,i<2?2:1)});const[z,C,h,t]=s,D=C*h,X=new Float32Array(t*D);T=t;
    for(let q=0;q<t;q++)for(let c=0;c<C;c++)for(let r=0;r<h;r++)X[q*D+c*h+r]=z[(c*h+r)*t+q];
    const a=lstm(X,t,D,n.lstm[0],0),b=lstm(X,t,D,n.lstm[1],1),m=a.length/t;sum??=new Float32Array(t*K);
    for(let q=0;q<t;q++){const v=new Float64Array(K);let mx=-1e9;for(let k=0;k<K;k++){let u=n.B[k],p=k*2*m;for(let j=0;j<m;j++)u+=n.W[p+j]*a[q*m+j]+n.W[p+m+j]*b[q*m+j];v[k]=u;if(u>mx)mx=u}
      let S=0;for(let k=0;k<K;k++)S+=v[k]=Math.exp(v[k]-mx);for(let k=0;k<K;k++)sum[q*K+k]+=v[k]/S/E.nets.length}}
  return[sum.map(v=>Math.log(v+1e-12)),T,K]}
const la=(a,b)=>a<b?la(b,a):b<-1e8?a:a+Math.log1p(Math.exp(b-a));
function beam(E,[lp,T,K],A=.6,B=1.2,W=30){ // keep the 30 best readings so far; only real Chinese syllables are allowed
  let bs=[{y:[],p:null,l:0,b:0,n:-1e9,m:0,k:''}];
  for(let t=0;t<T;t++){const row=lp.subarray(t*K,t*K+K),top=[...row.keys()].filter(c=>c&&row[c]>-9).sort((a,b)=>row[b]-row[a]).slice(0,14),nb=new Map();
    const get=(y,p,l,k,m)=>{const id=k+'|'+(p||'')+'|'+l;let e=nb.get(id);if(!e)nb.set(id,e={y,p,l,b:-1e9,n:-1e9,m:typeof m==='function'?m():m,k});return e};
    for(const s of bs){const tot=la(s.b,s.n);let e=get(s.y,s.p,s.l,s.k,s.m);e.b=la(e.b,tot+row[0]);if(s.l)e.n=la(e.n,s.n+row[s.l]);
      for(const c of top){const v=E.V[c],q=c===s.l?s.b:tot;if(q<-1e8)continue;let add=null,p=null;
        if(s.p==null){if(v in E.WHOLE)add=E.WHOLE[v];else if(v in E.FIN)p=v;else continue}else{if(v in E.FIN[s.p])add=E.FIN[s.p][v];else continue}
        e=add?get([...s.y,add],null,c,s.k+' '+add,()=>s.m+A*E.lm(s.y.at(-1)??'<s>',add)+B):get(s.y,p,c,s.k,s.m);e.n=la(e.n,q+row[c])}}
    bs=[...nb.values()].sort((a,b)=>la(b.b,b.n)+b.m-la(a.b,a.n)-a.m).slice(0,W)}
  return bs.find(s=>s.p==null)?.y||[]}
// ---- pictures: g is grey, 0 black to 255 white, w wide, h tall
function area(g,w,h,W2,H2){ // shrink by averaging, like a camera sensor
  const o=new Float32Array(W2*H2),t=new Float32Array(W2*h),fx=w/W2,fy=h/H2;
  const ax=(n,f,m)=>Array.from({length:n},(_,i)=>{const a=i*f,b=f<1?a+f:Math.min(m,a+f),r=[];for(let q=Math.floor(a);q<Math.min(m,Math.ceil(b-1e-6));q++)r.push([q,(Math.min(b,q+1)-Math.max(a,q))/(b-a)]);return r});
  ax(W2,fx,w).forEach((r,x)=>{for(let y=0;y<h;y++){let s=0;for(const[q,v]of r)s+=g[y*w+q]*v;t[y*W2+x]=s}});
  ax(H2,fy,h).forEach((r,y)=>{for(let x=0;x<W2;x++){let s=0;for(const[q,v]of r)s+=t[q*W2+x]*v;o[y*W2+x]=s}});return o}
function turn(g,w,h,deg){const a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a),o=new Float32Array(w*h).fill(255),X=w/2,Y=h/2;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=c*(x-X)-s*(y-Y)+X,v=s*(x-X)+c*(y-Y)+Y,i=Math.floor(u),j=Math.floor(v);if(i<0||j<0||i>=w-1||j>=h-1)continue;const p=u-i,q=v-j,k=j*w+i;o[y*w+x]=(g[k]*(1-p)+g[k+1]*p)*(1-q)+(g[k+w]*(1-p)+g[k+w+1]*p)*q}
  return o}
function hrule(b,w,h,n){const o=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;){if(!b[y*w+x]){x++;continue}let e=x;while(e<w&&b[y*w+e])e++;if(e-x>=n)o.fill(1,y*w+x,y*w+e);x=e}return o}
function even(g,w,h){ // even out shadows: find the paper's brightness in each patch, then lift it to white
  const c=Math.max(24,Math.max(w,h)/14|0),nx=Math.ceil(w/c)+1,ny=Math.ceil(h/c)+1,m=new Float32Array(nx*ny);
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const q=[];for(let y=Math.max(0,j*c-c);y<Math.min(h,j*c+c);y+=3)for(let x=Math.max(0,i*c-c);x<Math.min(w,i*c+c);x+=3)q.push(g[y*w+x]);q.sort((a,b)=>a-b);const v=q.length?q[q.length*.85|0]:255;m[j*nx+i]=v<90?255:v}
  const o=new Float32Array(w*h);for(let y=0;y<h;y++){const j=y/c|0,v=y/c-j;for(let x=0;x<w;x++){const i=x/c|0,u=x/c-i,k=j*nx+i;o[y*w+x]=Math.min(255,g[y*w+x]*255/((m[k]*(1-u)+m[k+1]*u)*(1-v)+(m[k+nx]*(1-u)+m[k+nx+1]*u)*v))}}
  return o}
// The page of the 1995 book is a ruled form. These are its lines, for a frame 735 wide.
const FORM=[0,62,107,152,241,302,347,393,482,543,588,634,723,784,829,875,965,1026,1071,1118],ROWS=[[62,107],[241,302],[482,543],[723,784],[965,1026]];
function findRows(g,w,h){
  const hist=new Uint32Array(256);for(const v of g)hist[Math.max(0,Math.min(255,v|0))]++;let paper=255,n=0;while(paper>0&&(n+=hist[paper])<g.length*.4)paper--;const thr=paper*.55;
  const fat=Math.max(9,w*.016|0),dark=G=>{const b=new Uint8Array(w*h);for(let i=0;i<b.length;i++)b[i]=G[i]<thr?1:0; // solid blocks are screen borders, not ink
    const I=new Uint32Array((w+1)*(h+1));for(let y=0;y<h;y++)for(let x=0,s=0;x<w;x++){s+=b[y*w+x];I[(y+1)*(w+1)+x+1]=I[y*(w+1)+x+1]+s}
    const o=b.slice(),n=fat*2;for(let y=0;y+n<=h;y+=fat>>1)for(let x=0;x+n<=w;x+=fat>>1){const q=I[(y+n)*(w+1)+x+n]-I[y*(w+1)+x+n]-I[(y+n)*(w+1)+x]+I[y*(w+1)+x];if(q>=n*n*.97)for(let a=Math.max(0,y-fat);a<Math.min(h,y+n+fat);a++)o.fill(0,a*w+Math.max(0,x-fat),a*w+Math.min(w,x+n+fat))}return o};
  let r=hrule(dark(g),w,h,w*.045|0);const pt=[];for(let y=0;y<h;y+=1)for(let x=0;x<w;x+=5)if(r[y*w+x])pt.push([x-w/2,y]);if(pt.length<60)return null;
  let best=[0,-1];for(let a=-25;a<=25;a++){const t=Math.tan(a/10*Math.PI/180),p=new Float32Array(h+80);for(const[x,y]of pt){const q=Math.round(y-x*t)+40;if(q>=0&&q<p.length)p[q]++}const s=[...p].sort((a,b)=>b-a).slice(0,14).reduce((a,b)=>a+b,0);if(s>best[1])best=[a/10,s]}
  if(best[0])g=turn(g,w,h,best[0]);const b=dark(g);
  // frame: long upright strokes
  const m=h*.036|0,col=new Uint32Array(w);for(let x=0;x<w;x++)for(let y=0;y<h;){if(!b[y*w+x]){y++;continue}let e=y;while(e<h&&b[e*w+x])e++;if(e-y>=m)col[x]+=e-y;y=e}
  const xs=[...col.keys()].filter(x=>col[x]>h*.22&&x>2&&x<w-3);r=hrule(b,w,h,w*.045|0);
  const px=new Uint32Array(w);for(let i=0;i<r.length;i++)if(r[i])px[i%w]++;const wide=[...px.keys()].filter(x=>px[x]>=6);
  const gx=[];for(const x of xs){const l=gx.at(-1);if(l&&x-l[1]<14)l[1]=x;else gx.push([x,x])}if(wide.length)gx.push([wide[0],wide[0]],[wide.at(-1),wide.at(-1)]); // uprights that could be the frame
  let fit=[-1];
  for(const[L,lp]of gx)for(const[rp,R]of gx){if(R-L<w*.3||R-L>h*1.2)continue;
    const p=new Uint32Array(h);for(let y=0;y<h;y++)for(let x=L;x<=R;x++)p[y]+=r[y*w+x];
    const c=[];for(let y=0;y<h;y++)if(p[y]>(R-L)*.4){const l=c.at(-1);if(l&&y-l.at(-1)<=6)l.push(y);else c.push([y])}const ys=c.map(l=>l.reduce((a,b)=>a+b,0)/l.length);if(ys.length<6)continue;
    for(let k=.95;k<=1.0501;k+=.01){const s=(R-L)/735*k;for(let o=-20;o<h-1000*s;o+=1){let q=0;for(const y of ys){let d=1e9;for(const t of FORM){const e=Math.abs(t*s+o-y);if(e<d)d=e}q+=d<6*s?1-d/(12*s):-.6}if(q>fit[0])fit=[q,s,o,ys,lp,rp]}}}
  const[score,s,o,ys,lp,rp]=fit;if(!ys||score<ys.length*.45)return null;
  const snap=t=>{const z=t*s+o,y=ys.reduce((a,b)=>Math.abs(b-z)<Math.abs(a-z)?b:a);return Math.round(Math.abs(y-z)<=9*s?y:z)};
  const clean=Float32Array.from(g);for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++)if(r[y*w+x])for(let a=-1;a<2;a++)clean.fill(255,(y+a)*w+x-1,(y+a)*w+x+2);
  return{score:score/ys.length,ys:ys.length,g:clean,w,h,rows:ROWS.map(([a,e])=>[lp+5*s,rp-5*s,snap(a)-3*s,snap(e)+5*s])}}
function cut(g,w,h,[x0,x1,y0,y1]){x0=Math.max(0,x0|0);x1=Math.min(w,x1|0);y0=Math.max(0,y0|0);y1=Math.min(h,y1|0);const W2=x1-x0,H2=y1-y0,o=new Float32Array(W2*H2);for(let y=0;y<H2;y++)o.set(g.subarray((y+y0)*w+x0,(y+y0)*w+x1),y*W2);return[o,W2,H2]}
function readLine(E,g,w,h){const W2=Math.max(24,Math.round(w*H/h)),a=area(g,w,h,W2,H),x=new Float32Array(W2*H);for(let y=0;y<H;y++)for(let q=0;q<W2;q++)x[y*W2+q]=1-Math.max(0,Math.min(255,a[y*W2+W2-1-q]))/255;return beam(E,probs(E,x,W2))} // flipped, so it reads right to left
function* readPicture(E,g,w,h,one){ // yields [line number, how many, sounds, the cut-out line]
  g=even(g,w,h);
  if(one){let y0=0,y1=h;const ink=y=>{let n=0;for(let x=0;x<w;x++)if(g[y*w+x]<140)n++;return n};while(y0<h/3&&!ink(y0))y0++;while(y1>h*2/3&&!ink(y1-1))y1--;const p=(y1-y0)*.12;const c=cut(g,w,h,[0,w,y0-p,y1+p]);yield[1,1,readLine(E,...c),c];return}
  let P=[];const f=findRows(g,w,h);
  if(w>h*.62){const m=w>>1;for(const[a,b]of[[0,m],[m,w]]){const q=findRows(...cut(g,w,h,[a,b,0,h]));if(q)P.push(q)}}
  if(f&&P.length<2&&(!P.length||f.score*f.ys>P[0].score*P[0].ys))P=[f];const n=P.length*5;let i=0;for(const q of P)for(const r of q.rows){const c=cut(q.g,q.w,q.h,r);yield[++i,n,readLine(E,...c),c]}}
if(typeof module!=='undefined')module.exports={cut,build,readPicture,readLine,findRows};
