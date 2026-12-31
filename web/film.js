const CV=$('c'),X=CV.getContext('2d'),INK='#0a2b26',PAPER='#fbf1d6',GOLD='#ffc53d',JADE='#7fdcbc',BAD='#c2331f',WH='#f3fff9',NIGHT='#07302a';
const F=(s,b)=>`${b?800:400} ${s}px Ale,Alx,Georgia,serif`,A=s=>`${s}px Sch,serif`,N=s=>`${s}px Han,serif`;
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ez=v=>{v=cl(v);return v*v*(3-2*v)},at=(t,a,d=.6)=>ez((t-a)/d);
function T(s,x,y,f,c=WH,al='left',rtl){X.font=f;X.fillStyle=c;X.textAlign=al;X.direction=rtl?'rtl':'ltr';X.textBaseline='alphabetic';X.fillText(s,x,y)}
function R(x,y,w,h,f){X.fillStyle=f;X.fillRect(x,y,w,h)}
function box(x,y,w,h,c,lw=6){X.strokeStyle=c;X.lineWidth=lw;X.strokeRect(x,y,w,h)}
function sheet(x,y,w,h){X.save();X.shadowColor='rgba(2,18,15,.65)';X.shadowBlur=34;X.shadowOffsetX=-14;X.shadowOffsetY=20;R(x,y,w,h,PAPER);X.restore()} // light from the top right
const al=(a,f)=>{X.save();X.globalAlpha*=cl(a);f();X.restore()};
const back=t=>{const g=X.createLinearGradient(0,0,0,920);g.addColorStop(0,'#052621');g.addColorStop(1,'#14614f');X.fillStyle=g;X.fillRect(0,0,1920,920);for(let i=0;i<16;i++){X.save();X.globalAlpha=.07;X.translate(rnd(i+61)*1920,((rnd(i)*1000+t*14*(1+rnd(i+4)))%1080)-60);X.rotate(.4*Math.sin(t*.5+i));T(LET[i%LET.length],0,0,`${70+rnd(i+9)*80}px Sch,Han,serif`,JADE,'center');X.restore()}};
// Our own practice sentences, spelled the way the writer spells. None of this is from the book.
const DEM=[['وَ مٌ دِ تِيًا','天的们我'],['تَا شِ نَاقْ آناس','人个那是他'],['وَ زَ تَا لِ بِيًا','边里它在我'],['تَا مٌ یَوْ نَاقْ آناس','人个那要们他']];
const S=[
['Chinese in Arabic letters',13,"Xiao'erjing is Chinese written in Arabic letters. Chinese Muslims used it for centuries to learn and to write. Few people can read it today.",t=>{
  town(X,1920,920,t,{shift:560+t*14,letters:16});const y=940-800*at(t,.7,1.5);sheet(200,y,760,640);
  T('نِہ مٌ',580,y+235,A(200),INK,'center',1);R(260,y+300,640,5,INK);al(at(t,3.4),()=>{T('你们',580,y+440,N(120),INK,'center');T('ni men',580,y+540,F(74,1),BAD,'center');T('“you”, more than one person',580,y+600,F(38),INK,'center')});
  X.shadowColor='#041d1a';X.shadowBlur=18;al(at(t,2),()=>{T("Xiao'erjing",1040,330,F(122,1),GOLD);T('“children’s script”',1044,402,F(54))});al(at(t,5.6),()=>{T('Same word. Same sound.',1044,520,F(54,1));T('Different letters.',1044,586,F(54,1))});X.shadowBlur=0}],
['Find the lines',11,'The book is a ruled form. The program finds the ruled lines, straightens the page and cuts out each Xiao’erjing line.',t=>{
  back(t);X.save();const k=1-at(t,.9,1.6);X.translate(1290,460);X.rotate(-.045*k);X.translate(-1290,-460);sheet(840,70,900,780);
  for(let i=0;i<4;i++){const y=110+i*185;[0,90,150].forEach(d=>R(880,y+d,820,3,INK));T(DEM[i][0],1680,y+72,A(56),INK,'right',1);T([...DEM[i][1]].join(' '),1680,y+134,N(38),INK,'right');al(at(t,4.4+i*.45,.4),()=>box(874,y-4,832,97,BAD))}
  R(880,110,3,705,INK);R(1697,110,3,708,INK);X.restore();
  al(at(t,.3),()=>T('1. Find the rules',150,230,F(58,1)));al(at(t,1.2),()=>T('2. Make them level',150,330,F(58,1)));al(at(t,4.2),()=>T('3. Cut out each line',150,430,F(58,1)));al(at(t,6.8),()=>{T('Xiao’erjing on top,',150,600,F(50),GOLD);T('Chinese underneath',150,662,F(50),GOLD)})}],
['Read right to left',13,'A small model slides along each line from right to left. In every thin strip it guesses which sound it sees.',t=>{
  back(t);const w=['تَا','مٌ','یَوْ','نَاقْ','آناس'],L=['ta','men','yao','na ge','ANAS'],G=[['ta','da','na'],['men','ming','me'],['yao','you','ya'],['na ge','na','la'],['ANAS','AZ','na']],size=130;
  X.font=A(size);X.direction='rtl';const ws=w.map(s=>X.measureText(s).width),tot=ws.reduce((a,b)=>a+b,0)+4*60;let x=960+tot/2;sheet(220,100,1480,300);const pos=w.map((s,i)=>{const r=x;x-=ws[i]+60;return r});w.forEach((s,i)=>T(s,pos[i],285,A(size),INK,'right',1));
  const p=cl((t-1)/9.6)*5,i=Math.min(4,Math.floor(p)),on=t>.8&&p<5;if(on){const a=pos[i]-ws[i]/2,b=i<4?pos[i+1]-ws[i+1]/2:a,cx=a+(b-a)*at(p-i,.78,.22);X.save();X.globalCompositeOperation='multiply';R(cx-95,118,190,264,'#ffd97a');X.restore();box(cx-95,118,190,264,BAD);
    T('Its best guesses',240,520,F(48,1));G[i].forEach((g,k)=>{T(g,240,612+k*92,F(58,1));R(470,574+k*92,560*[.93,.2,.08][k]*cl((p-i)*3),46,k?JADE:GOLD)})}
  al(at(t,1.2),()=>{T('Sounds so far',1190,520,F(48,1));const s=L.slice(0,Math.min(5,Math.floor(p+.3)));T(s.slice(0,3).join(' '),1190,622,F(84,1),GOLD);T(s.slice(3).join(' '),1190,718,F(84,1),GOLD)});T('Simplified for this film',1700,860,F(34),JADE,'right')}],
['Two halves of a sound',12,'Most Chinese syllables have a start and an end. The model learned those halves, so it can build a syllable it has rarely seen.',t=>{
  back(t);[['شَانْ','sh','ang','上','above'],['یَانْ','y','ang','养','to raise'],['شُوَ','sh','uo','说','to say']].forEach(([a,i,f,h,m],k)=>al(at(t,.5+k*2.5),()=>{const y=90+k*265,u=t-.5-k*2.5,j=at(u,1.3,.8);sheet(150,y,340,220);T(a,320,y+148,A(116),INK,'center',1);T('=',560,y+140,F(80,1));R(660,y+30,190,160,GOLD);T(i,755,y+138,F(90,1),INK,'center');T('+',925,y+140,F(80,1),WH,'center');R(1000,y+30,230,160,JADE);T(f,1115,y+138,F(90,1),INK,'center');al(j,()=>{T(h,1400,y+148,N(120),GOLD,'center');T(i+f,1510,y+108,F(66,1));T(m,1510,y+164,F(44))})}))}],
['The surprise words',14,'Sometimes the writer puts in a Persian or Arabic word, where the Chinese line has a Chinese one. The model had to learn those too.',t=>{
  back(t);[['اَز','az','Persian','从','cong','from'],['آناس','anas','Arabic','人','ren','people']].forEach(([a,r,l,h,p,m],k)=>al(at(t,.5+k*3.6),()=>{const y=90+k*395,u=t-.5-k*3.6;sheet(180,y,660,330);T('He writes',510,y+62,F(40),INK,'center');T(a,510,y+205,A(140),INK,'center',1);T(`${r}, ${l}`,510,y+295,F(50,1),BAD,'center');al(at(u,1.2),()=>{sheet(1080,y,660,330);T('The Chinese line has',1410,y+62,F(40),INK,'center');T(h,1410,y+212,N(130),INK,'center');T(p,1410,y+295,F(50,1),INK,'center')});al(at(u,2),()=>{T('“'+m+'”',960,y+185,F(54,1),GOLD,'center')})}))}],
['The exam',13,'The exam was four pages it never trained on. It got about 93 of 100 sounds right. All four pages are by the same writer.',t=>{
  back(t);const k=Math.floor(100*at(t,.6,3));for(let i=0;i<k;i++){const x=150+(i%20)*44,y=120+Math.floor(i/20)*84;R(x,y,32,64,i<93?GOLD:'#ffffff00');if(i>=93)box(x+3,y+3,26,58,'#ff9a86',5)}
  al(at(t,3),()=>{T('93 of 100 sounds',150,680,F(104,1),GOLD);T('20 lines, 424 sounds',154,752,F(48))});
  al(at(t,5.4),()=>{sheet(1180,120,590,590);T('Not tested yet',1475,215,F(56,1),BAD,'center');['Other writers','Other books','Phone photos'].forEach((s,i)=>T(s,1475,330+i*82,F(52),INK,'center'));R(1240,535,470,3,INK);T('No expert has',1475,600,F(44,1),INK,'center');T('checked the answers yet',1475,656,F(44,1),INK,'center')});al(at(t,8.4),()=>T('A working prototype, not a finished tool',960,860,F(50,1),WH,'center'))}],
['What is next',13,'Next: an expert checks the answers, then more writers. After that, turning sounds into Chinese characters, which brings back the tones.',t=>{
  town(X,1920,920,t+40,{shift:300+t*14,letters:22,base:1.04});[['An expert checks the test answers','next'],['Pages by other writers','next'],['From sounds to characters, with tones','the goal']].forEach(([a,b],i)=>al(at(t,.6+i*1.1),()=>{const y=90+i*155;sheet(300,y,1320,128);T(a,350,y+82,F(56,1),INK);T(b,1570,y+80,F(42),INK,'right')}));
  al(at(t,4.4),()=>{R(0,590,1920,210,'rgba(4,29,26,.86)');T('Made by Fahim Karim, with assistance from Claude AI',960,674,F(56,1),GOLD,'center');T('Trained on a 1995 book by Ma Zhenwu, seen on archive.org',960,748,F(42),WH,'center')})}]];
let q=0;const ST=S.map(s=>{const a=q;q+=s[1];return a}),DUR=q;
function draw(t){t=cl(t,0,DUR-.001);let i=S.length-1;while(ST[i]>t)i--;const u=t-ST[i],[n,d,c,f]=S[i];X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;R(0,0,1920,1080,NIGHT);
  X.save();X.beginPath();X.rect(0,0,1920,920);X.clip();al(Math.min(at(u,0,.4),i===S.length-1?1:1-at(u,d-.4,.4)),()=>f(u));X.restore();
  R(0,920,1920,160,'#041d1a');R(0,920,1920*t/DUR,6,GOLD);T(`${i+1}. ${n}`,60,1016,F(44,1),GOLD);X.font=F(37);const L=[''];c.split(' ').forEach(w=>{const z=L.at(-1)+(L.at(-1)?' ':'')+w;X.measureText(z).width>1200?L.push(w):L[L.length-1]=z});L.forEach((l,k)=>T(l,680,(L.length>2?972:L.length>1?990:1014)+k*(L.length>2?42:50),F(37)));return i}
let t0=8,playing=false,last=0,shown=-1;
S.forEach(([n],i)=>{const b=document.createElement('button');b.type='button';b.textContent=`${i+1}. ${n}`;b.onclick=()=>{t0=ST[i]+.01;go(true)};$('steps').append(b)});
function paint(){const i=draw(t0);$('seek').value=Math.round(1000*t0/DUR);$('seek').setAttribute('aria-valuetext','Step '+(i+1)+': '+S[i][0]);if(i!==shown){shown=i;$('cap').textContent=S[i][2];[...$('steps').children].forEach((b,k)=>b.setAttribute('aria-pressed',k===i))}}
let raf=0;function tick(n){if(!playing)return;const dt=Math.min(.1,(n-last)/1000);if(dt>0){t0+=dt;last=n}if(t0>=DUR){t0=DUR-.01;go(false);return}paint();cancelAnimationFrame(raf);raf=requestAnimationFrame(tick)}
function go(on){playing=on;$('play').textContent=on?'Pause':'Play the film';if(on){last=performance.now();raf=requestAnimationFrame(tick)}else paint()}
$('play').onclick=()=>{if(!playing&&(t0>=DUR-.05||t0===8))t0=0;go(!playing)};CV.onclick=()=>$('play').click();$('seek').oninput=e=>{t0=e.target.value/1000*DUR;if(!playing)paint();last=performance.now()};
window.FILM={draw,DUR,ST};
Promise.all([document.fonts.load(A(54),'ا'),document.fonts.load(N(54),'人'),document.fonts.load(F(40)),document.fonts.load(F(40,1))]).catch(()=>{}).then(()=>{shown=-1;paint();window.READY=1});
