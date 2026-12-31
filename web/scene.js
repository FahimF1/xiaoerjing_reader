// A mosque courtyard in China at night. One moon (top right) lights everything. Used by both pages and by the film.
// From the UI aesthetics list: limited palette, one light source, parallax layers, softly pulsing lanterns,
// emissive glow, height fog, birds, rim light on the roofs, and falling letters in place of falling petals.
const LET=['ث','人','ژ','天','ح','你','گ','上','پ','我','خ','们','چ','心','ش'];
function rnd(i){const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)}
function glow(X,x,y,r,c,a){const g=X.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(255,120,50,0)');X.save();X.globalAlpha*=a;X.globalCompositeOperation='lighter';X.fillStyle=g;X.fillRect(x-r,y-r,2*r,2*r);X.restore()}
function roof(X,x,y,w,h,u,c){ // a roof with raised corners; the moon side gets a bright edge
  const e=w*.5+15*u;X.fillStyle=c;X.beginPath();X.moveTo(x-w*.2,y-h);X.lineTo(x+w*.2,y-h);X.quadraticCurveTo(x+w*.3,y-h*.18,x+e,y-10*u);X.quadraticCurveTo(x+w*.44,y+5*u,x+w*.3,y+4*u);X.lineTo(x-w*.3,y+4*u);X.quadraticCurveTo(x-w*.44,y+5*u,x-e,y-10*u);X.quadraticCurveTo(x-w*.3,y-h*.18,x-w*.2,y-h);X.fill();
  X.strokeStyle='#7fdcbc';X.lineWidth=2.2*u;X.beginPath();X.moveTo(x+w*.2,y-h);X.quadraticCurveTo(x+w*.3,y-h*.18,x+e,y-10*u);X.stroke()}
function lantern(X,x,y,u,q){X.strokeStyle='#0a3a31';X.lineWidth=1.6*u;X.beginPath();X.moveTo(x,y-20*u);X.lineTo(x,y);X.stroke();glow(X,x,y+8*u,46*u,'rgba(255,96,40,.6)',q);X.fillStyle='#e2472f';X.beginPath();X.ellipse(x,y+8*u,10*u,9*u,0,0,7);X.fill();X.fillStyle='#ffc53d';X.fillRect(x-5*u,y-2.5*u,10*u,3*u);X.fillRect(x-5*u,y+15.5*u,10*u,3*u);X.fillRect(x-.8*u,y+18*u,1.6*u,9*u)}
function town(X,w,h,t,o={}){
  const u=Math.max(h/600,w/1500),base=h*(o.base??1),mx=w*.86,my=h*(w<h*1.2?.1:.2),sh=o.shift||0;X.save();
  let g=X.createLinearGradient(0,0,0,h);g.addColorStop(0,'#041d1a');g.addColorStop(.55,'#0c4a3f');g.addColorStop(1,'#1f8069');X.fillStyle=g;X.fillRect(0,0,w,h);
  for(let i=0;i<70;i++){X.globalAlpha=.35+.5*Math.abs(Math.sin(t*.6+i*2.1));X.fillStyle='#e6fff4';const s=(rnd(i)*1.6+.7)*u;X.fillRect(rnd(i+90)*w,rnd(i+200)*h*.5,s,s)}X.globalAlpha=1;
  g=X.createRadialGradient(mx,my,0,mx,my,230*u);g.addColorStop(0,'rgba(255,240,200,.5)');g.addColorStop(1,'rgba(255,240,200,0)');X.fillStyle=g;X.fillRect(0,0,w,h);
  X.fillStyle='#fff6dc';X.beginPath();X.arc(mx,my,38*u,0,7);X.fill();
  const hill=(y,a,f,p,c)=>{X.fillStyle=c;X.beginPath();X.moveTo(0,h);for(let x=0;x<=w+12;x+=12)X.lineTo(x,base-y*u-a*u*(Math.sin((x/u+p)*f)+.45*Math.sin((x/u+p)*f*2.3+1)));X.lineTo(w,h);X.fill()};
  hill(210,40,.0049,150+sh*.2,'#17705b');hill(150,32,.0071,480+sh*.45,'#0f5747');
  g=X.createLinearGradient(0,base-190*u,0,base-60*u);g.addColorStop(0,'rgba(127,220,188,0)');g.addColorStop(1,'rgba(127,220,188,.24)');X.fillStyle=g;X.fillRect(0,base-190*u,w,140*u);
  const P=190*u,off=(sh*.8*u)%P,n=Math.ceil(w/P)+3;
  for(let i=-1;i<n;i++){const k=i+Math.floor(sh*.8/190),x=i*P-off+P*.5,q=.72+.28*Math.sin(t*1.3+k*2);
    if(((k%4)+4)%4===1){ // the tower where the call to prayer was given
      [[96,0],[78,74],[58,138]].forEach(([a,y],j)=>{X.fillStyle='#0a3f35';X.fillRect(x-a*.36*u,base-y*u-86*u,a*.72*u,90*u);X.fillStyle='#ffc53d';X.globalAlpha=q;for(let d=-1;d<2;d++)X.fillRect(x+(d*a*.2-4)*u,base-y*u-58*u,8*u,20*u);X.globalAlpha=1;glow(X,x,base-y*u-48*u,48*u,'rgba(255,170,60,.4)',q);roof(X,x,base-y*u-78*u,a*1.05*u,30*u,u,'#0d4d40')});
      X.fillStyle='#ffc53d';X.fillRect(x-1.5*u,base-262*u,3*u,20*u);X.beginPath();X.arc(x,base-268*u,6.5*u,.9,5.4);X.lineWidth=3*u;X.strokeStyle='#ffc53d';X.stroke()
    }else{const a=(118+rnd(k+3)*36),b=54+rnd(k+8)*22;X.fillStyle='#0a3f35';X.fillRect(x-a*.42*u,base-b*u,a*.84*u,b*u+10*u);X.fillStyle='#ffc53d';for(let d=0;d<3;d++)if(rnd(k*3+d)>.25){X.globalAlpha=q;X.fillRect(x+((d-1)*a*.24-7)*u,base-(b-18)*u,14*u,20*u);X.globalAlpha=1;glow(X,x+(d-1)*a*.24*u,base-(b-28)*u,34*u,'rgba(255,170,60,.42)',q)}
      roof(X,x,base-b*u,a*u,36*u,u,'#0d4d40')}
    lantern(X,x+P*.5,base-(74+rnd(k+21)*16)*u+2*u*Math.sin(t*1.1+k),u,.7+.3*Math.sin(t*1.7+k*1.3))}
  X.strokeStyle='#0a3a31';X.lineWidth=1.6*u;X.beginPath();X.moveTo(0,base-104*u);X.lineTo(w,base-104*u);X.stroke();
  hill(12,7,.011,sh*1.2,'#04201b');
  for(let i=0;i<5;i++){const x=((rnd(i)*w*1.2+t*(26+i*5)*u)%(w*1.2))-w*.1,y=h*(.2+.05*i)+10*u*Math.sin(t+i),f=6*u*Math.sin(t*7+i*2);X.strokeStyle='#e6fff4';X.globalAlpha=.75;X.lineWidth=2.4*u;X.beginPath();X.moveTo(x-11*u,y-f);X.quadraticCurveTo(x-4*u,y-5*u,x,y);X.quadraticCurveTo(x+4*u,y-5*u,x+11*u,y-f);X.stroke()}X.globalAlpha=1;
  if(o.letters!==0){X.textAlign='center';for(let i=0;i<(o.letters||20);i++){const sp=16+rnd(i+5)*20,y=((rnd(i+31)*h+t*sp*u)%(h*1.15))-h*.08,x=rnd(i+61)*w+24*u*Math.sin(t*.5+i);X.save();X.translate(x,y);X.rotate(.5*Math.sin(t*.7+i*1.7));X.globalAlpha=.3+.4*rnd(i+3);X.fillStyle=i%2?'#ffc53d':'#e6fff4';X.font=`${(20+rnd(i+17)*22)*u}px Sch,Han,serif`;X.fillText(LET[i%LET.length],0,0);X.restore()}}
  X.restore()}
function hero(c){const still=matchMedia('(prefers-reduced-motion:reduce)').matches;let vis=true,last=0;const X=c.getContext('2d');
  const size=()=>{const k=Math.min(1.5,devicePixelRatio||1);c.width=c.clientWidth*k;c.height=c.clientHeight*k;if(still)town(X,c.width,c.height,3)};
  new ResizeObserver(size).observe(c);new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(c);
  Promise.all([document.fonts.load('30px Sch','ش'),document.fonts.load('30px Han','人')]).then(()=>{size();if(still)return;requestAnimationFrame(function f(n){if(vis&&!document.hidden&&n-last>40){last=n;town(X,c.width,c.height,n/1000,{shift:scrollY*.25+n/1000*5})}requestAnimationFrame(f)})})}
