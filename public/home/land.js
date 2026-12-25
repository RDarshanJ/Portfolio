/* Designer above, Engineer below, one body of water thrown between the walls. */
const LEFT=[['journey',-2.5,17.5,39,-3],['affinity',12.5,55,30,2],['interviews',-3,52,19.5,-5],['chart',14.5,78,15.5,-3],['persona',28.5,70,14.5,5]],
RIGHT=[['usability',58.5,18.5,30,2],['proto',78.5,18.5,26,4],['book',62.5,43,40,-2],['paper',58.5,72.5,29,3],['code',79,72.5,26,-3]];
/* the phone's sketch follows the running app, in the same pen and on the same paper as the desk */
const PEN='#1d1c1b',wavy=(x,y,w,h,s,sw)=>{const r=rng(s*97+13);let d='',X=x;while(X<x+w-7){const e=Math.min(x+w,X+30+r()*46);d+=`M${f1(X)} ${f1(y)}`;while(X<e-3){const k=Math.min(e-X,h*(1.25+r()*.7)),u=h*(.55+r()*.35);d+=`q${f1(k*.25)} ${f1(-u*1.7)} ${f1(k*.52)} ${f1(-u*.25)}t${f1(k*.48)} ${f1(u*.25+(r()-.5)*.8)}`;X+=k}X+=7+r()*3}return`<path d="${d}" fill="none" stroke="${PEN}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`},
box=(x,y,w,h,q,s,f)=>{const r=rng(s*31+7),j=()=>(r()-.5)*2.4,a=Math.min(q,h/2,w/2),n=f1,X=x+w,Y=y+h;return`<path d="M${n(x+a)} ${n(y+j())}L${n(X-a)} ${n(y+j())}Q${n(X+j())} ${n(y)} ${n(X+j())} ${n(y+a)}L${n(X+j())} ${n(Y-a)}Q${n(X)} ${n(Y+j())} ${n(X-a)} ${n(Y+j())}L${n(x+a)} ${n(Y+j())}Q${n(x+j())} ${n(Y)} ${n(x+j())} ${n(Y-a)}L${n(x+j())} ${n(y+a)}Q${n(x)} ${n(y+j())} ${n(x+a+2)} ${n(y+j()*.4)}" fill="${f}" stroke="${PEN}" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round"/>`};
DRAW.sketch=()=>R(0,0,368,795,0,'#f7f1ea')+D.box.filter(b=>b[2]*b[3]<368*420).map(b=>{const s=hs(b[0],b[1],b[2],b[3]);if(b[2]<30&&b[3]<30)return`<circle cx="${b[0]+b[2]/2}" cy="${b[1]+b[3]/2}" r="${b[2]/2-1}" fill="${b[7]?PEN:'none'}" stroke="${PEN}" stroke-width="2"/>`;return box(b[0],b[1],b[2],b[3],b[5]=='p'?6:14,s,b[7]?'#f8d95c':b[5]=='b'&&b[1]>690&&b[2]>70&&b[2]<340?'#d6cfc6':'none')+(b[5]=='p'?arrow(`M${b[0]+4} ${b[1]+4}l${b[2]-8} ${b[3]-8}m0 ${8-b[3]}l${8-b[2]} ${b[3]-8}`,PEN,1.4):'')}).join('')+D.txt.map(t=>wavy(t[0],t[1]+t[3]*.7,Math.max(16,t[2]),Math.min(13,t[4]*.5),hs(t[0],t[1],t[2]),t[5]>650&&t[4]>19?3.6:1.9)).join('');
const put=(k,x,y,w,a)=>`<div class="pz" data-k="${k}" style="--x:${x}%;--y:${y}%;--w:${w};--a:${a}deg"><img alt="" draggable="false" src="/home/a/desk/${k}.webp"></div>`;



const K='rise',FLY=document.body.dataset.v=='2',w_=t=>`<span class="wd">${t}</span>`,HEAD=b=>`<p class="tag t1"><span class="ln">${w_(b?'Engineer':'Designer')} <i>and</i></span> <span class="ln">${w_(b?'designer':'engineer')}</span></p>`;
const WHO=`<p class="big">I'm Darshan, a product designer. I make hard things easier, like finding care for a parent.</p>`,
ACT=`<div class="act"><a class="k" href="#work">See the work</a><a class="k" href="/darshan-rabadiya-resume.pdf" target="_blank" rel="noopener">Résumé</a></div>`,PHONE=phone().replace('<div class="dev">','<div class="dev" aria-hidden="true">').replace('<iframe ','<iframe tabindex="-1" ');
const CTL=$('.ctl');
$('#f').innerHTML=`<h1 class="sr">Darshan Rabadiya, designer and engineer</h1><div aria-hidden="true">${HEAD(false)}</div>`+(FLY?'':PHONE)+`<div class="who">${WHO}</div><div class="go2">${ACT}</div>`;
$('#bl').innerHTML=`<div aria-hidden="true">${[...LEFT,...RIGHT].map(p=>put(...p)).join('')}${HEAD(true)}<div class="who">${WHO}</div><div class="dev"><div class="hole"><svg data-m="sketch" viewBox="0 0 368 795"></svg></div></div></div>`;
/* buttons stay above the water; only the words go under */
$('#top_').innerHTML=`<div class="go2">${ACT}</div>`;$('#f .go2').style.visibility='hidden';
if(FLY)$('#fly').innerHTML=PHONE;const none=`<div class="who">${WHO}</div><div class="go2">${ACT}</div>`;

const st=$('#s'),bl=$('#bl'),hud=$('#hud'),grab=$('#grab'),rim=$$('#rim [data-r]'),rand=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let W=1,H=1,R0=170,CELL=14,CR=3,full=0,flood=0,paused=false,seen=true,clock=rand(0,900),cx=0,cy=0,vx=1,vy=1,text=null,held=null,thrown=false,hits=0,e1=0,e2=0,u1=0,u2=0,bits=[],spray=[],turn=rand(0,9);
const BODY=[...Array(6)].map((_,i)=>({r:[.5,.46,.43,.45,.41,.44][i],a:i*1.047,out:.56,spin:.22,k:.05-i*.004,seed:i*13.7})).concat([...Array(3)].map((_,i)=>({r:[.22,.17,.2][i],a:i*2.1+.5,out:1.18,spin:[.4,-.33,.5][i],k:.012+i*.003,free:1,seed:90+i*21.3}))).map(d=>({...d,x:0,y:0,vx:0,vy:0,R:1})),DROPS=BODY;
const wave=(s,t)=>(Math.sin(t+s)+Math.sin(t*1.618+s*2.3)+Math.sin(t*.527+s*4.1))/3;
function size(){const m=innerWidth<=700,w=st.clientWidth,h=innerHeight,T=$$('.tag');st.style.setProperty('--fz','100px');const A=$$('.fin .wd'),B=$$('.mess .wd');B.forEach(e=>e.style.letterSpacing='');/* the hidden word is spaced to the width of the word above it, so the visible one keeps its natural spacing */
B.forEach((e,i)=>{const d=A[i].getBoundingClientRect().width-e.getBoundingClientRect().width,ls=parseFloat(getComputedStyle(e).letterSpacing)||0;e.style.letterSpacing=(ls+d/8)/100+'em'});
st.style.setProperty('--sh',$('.fin .big').offsetHeight+'px');const wide=q=>Math.max(...$$(q).map(e=>e.getBoundingClientRect().width)),pw=()=>$('.fin .dev').offsetWidth;let fs;
if(K=='rise'){const x=$$('.fin .ln').reduce((n,e)=>n+e.getBoundingClientRect().width,0)+22;fs=m?(w-40)/wide('.ln')*100:Math.min((w-80)/x*100,h*.142,136)}
else if(K=='tilt'){fs=m?(w-36)/wide('.ln')*100:Math.min(w*.52/wide('.ln')*100,h*.25,240)}
else if(K=='says'){fs=m?(w-36)/wide('.ln')*100:Math.min(w*.56/wide('.ln')*100,h*.215,210)}
else if(K=='initials'){fs=m?Math.min(((w-pw())/2-14)/wide('.tag')*100,300):Math.min(((w-pw())/2-60)/wide(".tag")*100,h*.78)}
else if(K=='drop'){const x=$$('.fin .ln').reduce((n,e)=>n+e.getBoundingClientRect().width,0)+30;fs=m?(w-36)/wide('.ln')*100:Math.min((w-64)/x*100,h*.2)}
else if(K=='grid'){fs=m?Math.min((w-36)/wide('.ln')*100,84):Math.min(w*.44/wide('.ln')*100,h*.2,190)}
else{fs=m?Math.min((w-36)/wide('.wd')*100,72):Math.min(((w-pw())/2-64)/wide('.wd')*100,180)}
st.style.setProperty('--fz',fs.toFixed(1)+'px');const t=$('.fin .t1');st.style.setProperty('--tb',(t.offsetTop+t.offsetHeight)+'px');
const b=st.getBoundingClientRect(),q=$('#f .who').getBoundingClientRect(),ow=W;W=b.width;H=b.height;if(ow>1){cx*=W/ow}R0=clamp(W*.11+36,W<700?80:98,clamp(H*.23,110,215));CELL=W<700?9:13;CR=clamp(W*.0021,1.25,3.3);text=q.width?[q.left-b.left,q.top-b.top,q.right-b.left,q.bottom-b.top]:null;if(RM)still()}

/* ---- the cursor as a finger in water ----
   It never pulls the blob along. Near the edge the surface reaches for it, inside it opens a channel that closes behind it,
   and a quick pass right through cuts the water in two. */
let groups=[],gAge=0,cool=0;const CUR={x:-1e4,y:-1e4,vx:0,vy:0,sp:0,t:-9,on:false,bulge:0},trail=[],MOOD={a:.1,b:.08,p:0,ta:.1,tb:.08,tp:0,next:0};
const pull=(L,x,y)=>{let v=0;for(const p of L){const X=x-p.x,Y=y-p.y;v+=p.R*p.R/(X*X+Y*Y+1)}return v};
/* bends the field around the cursor: v is how much water is at x, y */
const mold=(v,x,y)=>{for(const c of trail){const X=x-c.x,Y=y-c.y,d=X*X+Y*Y,q=c.r*c.r;if(d<q*4)v*=1-c.s*Math.exp(-d/q)}if(CUR.bulge>.01){const X=x-CUR.x,Y=y-CUR.y,q=R0*R0*.16,d=X*X+Y*Y;if(d<q*4)v+=CUR.bulge*Math.exp(-d/q)}return v};
/* shape: drifts between a round puddle, a long bean and a three-cornered blob */
const form=a=>1+MOOD.a*Math.cos(2*(a-MOOD.p))+MOOD.b*Math.cos(3*(a-MOOD.p*.7));
/* it wanders everywhere: the area is a grid, and the next stop is a random spot it has not covered for a while */
const GX=5,GY=4,been=new Float32Array(GX*GY).fill(-40),STOP={x:0,y:0,t:0};let kicked=0;
const steer=(a,x,y,k)=>{const A=Math.atan2(y-cy,x-cx);return clamp(Math.atan2(Math.sin(A-a),Math.cos(A-a)),-1,1)*k};
function roam(a){STOP.t-=.00833;for(let j=0;j<GY;j++)for(let i=0;i<GX;i++)if(Math.hypot((i+.5)/GX*W-cx,(j+.5)/GY*H-cy)<R0*.85)been[j*GX+i]=clock;
if(STOP.t<=0||Math.hypot(STOP.x-cx,STOP.y-cy)<R0*.7){let n=0;const w=[...been].map(b=>{const q=Math.min(40,clock-b)**2.4;n+=q;return q});let k=Math.random()*n,i=0;while(i<w.length-1&&(k-=w[i])>0)i++;const m=R0*.6;STOP.x=clamp((i%GX+Math.random())/GX*W,m,W-m);STOP.y=clamp(((i/GX|0)+Math.random())/GY*H,m,H-m);STOP.t=rand(3.5,6.5)}
return steer(a,STOP.x,STOP.y,.024)}
/* touched: it squashes and springs away from the finger, fast */
function kick(x,y,v){const go=(X,Y)=>{const a=Math.atan2(Y-y,X-x)+rand(-.35,.35);return[Math.cos(a)*v,Math.sin(a)*v]};kicked=.9;CUR.kc=.4;
if(groups.length){let g=groups[0];for(const q of groups)if(Math.hypot(q.x-x,q.y-y)-q.R<Math.hypot(g.x-x,g.y-y)-g.R)g=q;[g.vx,g.vy]=go(g.x,g.y);g.u1-=.05*(g.vx*g.vx-g.vy*g.vy)/(v*v);g.u2-=.1*g.vx*g.vy/(v*v);return}
if(bits.length){for(const b of bits)if(Math.hypot(b.x-x,b.y-y)<b.R+30)[b.vx,b.vy]=go(b.x,b.y);return}
[vx,vy]=go(cx,cy);const c=(vx*vx-vy*vy)/(v*v),d=2*vx*vy/(v*v);u1-=c*.085;u2-=d*.085;for(const q of BODY){const X=q.x-x,Y=q.y-y,l=Math.hypot(X,Y)||1,f=Math.max(0,1-l/(R0*1.5));q.vx+=X/l*f*R0*.05;q.vy+=Y/l*f*R0*.05}
for(let i=0;i<3&&spray.length<12;i++){const q=R0*rand(.04,.08);spray.push({x,y,vx:-vx*rand(.1,.35)+rand(-2,2),vy:-vy*rand(.1,.35)+rand(-2,2),r:q,R:q,t:0,life:rand(.45,.8)})}}
function moods(){if(clock>MOOD.next){MOOD.next=clock+rand(2.6,5.2);MOOD.ta=rand(0,.46);MOOD.tb=rand(0,.3)*(MOOD.ta<.25?1:.4);MOOD.tp=MOOD.p+rand(-1.1,1.1)}MOOD.a+=(MOOD.ta-MOOD.a)*.007;MOOD.b+=(MOOD.tb-MOOD.b)*.007;MOOD.p+=(MOOD.tp-MOOD.p)*.006}
function touchWater(dt){const L=groups.length?groups.flatMap(g=>g.l):bits.length?bits:BODY;for(let i=trail.length;i--;){const c=trail[i];c.t+=dt;c.s=c.m*Math.max(0,1-c.t/c.life);if(c.s<=.01)trail.splice(i,1)}
const live_=CUR.on&&!held&&!full;let want=0;if(live_){const v=pull(L,CUR.x,CUR.y);if(v>1){CUR.inn=(CUR.inn||0)+dt;if(CUR.inn>.05&&!(CUR.kc>0)&&(clock-(CUR.pt||0)>.05||(CUR.pv||0)<.6))kick(CUR.x,CUR.y,clamp(CR*3.1+CUR.sp*.35,W<700?4.6:8,13));const h=trail.find(c=>c.hold);if(h){h.x=CUR.x;h.y=CUR.y;h.t=0}else trail.push({x:CUR.x,y:CUR.y,r:R0*.19,m:.93,s:.1,t:0,life:.3,hold:1})}else{CUR.inn=0;const i=trail.findIndex(c=>c.hold);if(i>=0)delete trail[i].hold;if(v>.34)want=Math.min(.62,(v-.3)*1.15)}}else trail.forEach(c=>delete c.hold);
CUR.bulge+=(want-CUR.bulge)*(want>CUR.bulge?.07:.12);
/* the water is dragged a little by a moving cursor and squeezed out of its way */
if(live_&&CUR.sp>.05)for(const d of L){const X=d.x-CUR.x,Y=d.y-CUR.y,l=Math.hypot(X,Y)||1,f=1-l/(d.R+R0*.32);if(f>0){d.vx+=CUR.vx*f*.045+X/l*f*CUR.sp*.035;d.vy+=CUR.vy*f*.045+Y/l*f*CUR.sp*.035}}
CUR.vx*=.86;CUR.vy*=.86;CUR.sp*=.86;cool-=dt;kicked-=dt;CUR.kc=(CUR.kc||0)-dt}
/* a cut: every part of the body goes to the side it is on, and each side becomes its own water */
const LOBE=[.56,.52,.5,.47,.27];
function cut(src,ax,ay,bx,by,speed){const L=src?src.l:BODY,R=src?src.R:R0,len=Math.hypot(bx-ax,by-ay)||1,tx=(bx-ax)/len,ty=(by-ay)/len,nx=-ty,ny=tx,mx=src?src.x:cx,my=src?src.y:cy,off=clamp(((ax-mx)*nx+(ay-my)*ny)/R,-.6,.6),share=clamp(.5-off*.62,.24,.76),push=clamp(1.6+speed*1.5,2,W<700?5.4:7.6),bvx=src?src.vx:vx,bvy=src?src.vy:vy,made=[];
for(const side of[1,-1]){const part=side>0?share:1-share,GR=R*Math.sqrt(part),mine=L.filter(d=>((d.x-ax)*nx+(d.y-ay)*ny)*side>0),dist=R*(.32+.3*(1-part)),gx=mx+nx*(off*R+side*dist),gy=my+ny*(off*R+side*dist);
made.push({x:gx,y:gy,R:GR,vx:bvx*.5+nx*side*push*(1.25-part*.5)+tx*speed*.5,vy:bvy*.5+ny*side*push*(1.25-part*.5)+ty*speed*.5,/* starts long along the cut, then rounds off */e1:.5*(tx*tx-ty*ty),e2:.5*2*tx*ty,u1:0,u2:0,t:0,s:rand(0,99),l:LOBE.map((q,i)=>{const o=mine[i%Math.max(1,mine.length)],a=i*1.257;return{r:q,a,k:.045-i*.004,x:o?o.x*.55+(gx+Math.cos(a)*GR*.4)*.45:gx,y:o?o.y*.55+(gy+Math.sin(a)*GR*.4)*.45:gy,vx:0,vy:0,R:GR*q*.9,seed:rand(0,99)}})})}
if(src)groups.splice(groups.indexOf(src),1,...made);else{groups=made;bits=[]}gAge=0;cool=.28;thrown=false;held=null;st.classList.add('split');
/* a few drops come off the blade */
const k=Math.round(clamp(speed*2.2,1,5));for(let i=0;i<k&&spray.length<14;i++){const t=rand(.2,1),q=R0*rand(.04,.09);spray.push({x:ax+(bx-ax)*t,y:ay+(by-ay)*t,vx:tx*speed*rand(1,2.4)+rand(-1.5,1.5),vy:ty*speed*rand(1,2.4)+rand(-1.5,1.5),r:q,R:q,t:0,life:rand(.5,.9)})}}
function halves(dt){gAge+=dt;let X=0,Y=0,M=0;for(const g of groups){const m=g.R*g.R;X+=g.x*m;Y+=g.y*m;M+=m}X/=M;Y/=M;cx+=(clamp(X,R0*.7,W-R0*.7)-cx)*.1;cy+=(clamp(Y,R0*.7,H-R0*.7)-cy)*.1;const p=clamp((gAge-1.5)/1.2,0,1),t=clock;
for(const g of groups){g.t+=dt;const dx=cx-g.x,dy=cy-g.y,l=Math.hypot(dx,dy)||1,a=p*(.045+Math.min(.16,l*.0005)),f=1-.009-p*.012;g.vx=(g.vx+dx/l*a+Math.sin(t*1.1+g.s)*.018)*f;g.vy=(g.vy+dy/l*a+Math.cos(t*.9+g.s)*.018)*f;g.x+=g.vx;g.y+=g.vy;
const q=g.R*.68,v=Math.hypot(g.vx,g.vy);let i=-1;if(g.x<q&&g.vx<0){g.x=q;g.vx*=-.93;i=0}else if(g.x>W-q&&g.vx>0){g.x=W-q;g.vx*=-.93;i=1}if(g.y<q&&g.vy<0){g.y=q;g.vy*=-.93;i=2}else if(g.y>H-q&&g.vy>0){g.y=H-q;g.vy*=-.93;i=3}if(i>=0){g.u1-=(i<2?1:-1)*(.04+Math.min(.1,v*.011));if(v>.8)dent(i,i<2?g.y:g.x,v*g.R/R0*1.6)}
const s=Math.min(.36,v*.034),c2=v>.1?(g.vx*g.vx-g.vy*g.vy)/(v*v):0,s2=v>.1?2*g.vx*g.vy/(v*v):0;g.u1=(g.u1+(s*c2-g.e1)*.014)*.95;g.u2=(g.u2+(s*s2-g.e2)*.014)*.95;g.e1=clamp(g.e1+g.u1,-.62,.62);g.e2=clamp(g.e2+g.u2,-.62,.62);
for(const d of g.l){const b=d.a+t*.3+wave(d.seed,t*.6)*.7,o=g.R*(d.r<.3?1.02:.54)*(1+.3*wave(d.seed+5,t*1.3)),ox=Math.cos(b)*o,oy=Math.sin(b)*o,tx=g.x+ox*(1+g.e1)+oy*g.e2,ty=g.y+oy*(1-g.e1)+ox*g.e2;d.vx=(d.vx+(tx-d.x)*d.k)*.9;d.vy=(d.vy+(ty-d.y)*d.k)*.9;d.x+=d.vx+g.vx*.93;d.y+=d.vy+g.vy*.93;d.R+=(g.R*d.r*(1+.1*wave(d.seed+2,t*1.4))-d.R)*.06;const w=d.R*.5;d.x=clamp(d.x,w,W-w);d.y=clamp(d.y,w,H-w)}}
if(p>0)for(let i=0;i<groups.length;i++)for(let j=groups.length-1;j>i;j--){let a=groups[i],b=groups[j];if(Math.hypot(a.x-b.x,a.y-b.y)>(a.R+b.R)*.62)continue;if(b.R>a.R)[a,b]=[b,a];const A=a.R*a.R,B=b.R*b.R,s=A+B,nx=(a.x-b.x)/(a.R+b.R),ny=(a.y-b.y)/(a.R+b.R);a.vx=(a.vx*A+b.vx*B)/s;a.vy=(a.vy*A+b.vy*B)/s;a.x=(a.x*A+b.x*B)/s;a.y=(a.y*A+b.y*B)/s;a.R=Math.sqrt(s);a.e1=clamp(a.e1+.4*(nx*nx-ny*ny),-.6,.6);a.e2=clamp(a.e2+.8*nx*ny,-.6,.6);for(const d of b.l)spray.push({x:d.x,y:d.y,vx:d.vx*.3,vy:d.vy*.3,r:d.R,R:d.R,t:.32,life:.4});groups[i]=a;groups.splice(j,1)}
if(groups.length==1&&groups[0].t>.6&&gAge>1.5||gAge>7){const g=groups.sort((a,b)=>b.R-a.R)[0],F=groups.flatMap(g=>g.l);cx=g.x;cy=g.y;e1=g.e1;e2=g.e2;u1=g.u1;u2=g.u2;BODY.forEach((d,i)=>{const q=F[i%F.length];d.x=q.x;d.y=q.y;d.vx=q.vx;d.vy=q.vy;d.R=q.R*(i<F.length?1:.4)});const v=Math.hypot(g.vx,g.vy),q=v>.4?Math.atan2(g.vy,g.vx):Math.atan2(H/2-cy,W/2-cx)+rand(-1,1);vx=Math.cos(q)*Math.max(v,CR*1.4);vy=Math.sin(q)*Math.max(v,CR*1.4);groups=[];st.classList.remove('split')}}
/* follow the path between two pointer events in small steps, so a very fast swipe still counts */
let lx=0,ly=0,lt_=0,first=true;const entry=new Map();
function sweep(x,y,now,quiet){const dt=Math.max(1,now-lt_);if(first||dt>160){lx=x;ly=y;lt_=now;first=false;entry.clear()}const L=Math.hypot(x-lx,y-ly),n=Math.max(1,Math.ceil(L/9)),sp=L/dt;CUR.pv=sp;CUR.pt=clock;CUR.vx+=clamp((x-lx)*.5,-14,14);CUR.vy+=clamp((y-ly)*.5,-14,14);CUR.sp=Math.min(16,CUR.sp+Math.min(8,L*.35));
for(let i=1;i<=n;i++){const X=lx+(x-lx)*i/n,Y=ly+(y-ly)*i/n,T=lt_+dt*i/n,list=groups.length?groups:bits.length?[]:[null];for(const g of[...list]){const B=g?g.l:BODY,inn=pull(B,X,Y)>1.02,e=entry.get(g);if(inn){if(!e)entry.set(g,{x:X,y:Y,t:T});if(L>2&&(i%2==0||n<3)&&trail.length<34)trail.push({x:X,y:Y,r:R0*clamp(.085+sp*.028,.09,.17),m:clamp(.72+sp*.2,.72,1),s:.9,t:0,life:clamp(.2+sp*.16,.22,.5)})}
else if(e){entry.delete(g);const R=g?g.R:R0,c=Math.hypot(X-e.x,Y-e.y),v=c/Math.max(8,T-e.t),mx=g?g.x:cx,my=g?g.y:cy,off=Math.abs((X-e.x)*(my-e.y)-(Y-e.y)*(mx-e.x))/(c||1);
if(!quiet&&cool<=0&&v>.62&&c>R*.8&&off<R*.66&&(!g||g.R>R0*.44&&groups.length<5)){cut(g,e.x,e.y,X,Y,clamp(v,.6,4));entry.clear()}else if(c>14&&!(CUR.kc>0))kick(X,Y,W<700?5:8.5)}}}
lx=x;ly=y;lt_=now}

const jolt=p=>{for(const d of BODY){const X=d.x-cx,Y=d.y-cy,l=Math.hypot(X,Y)||1,q=R0*p*(1+.7*Math.sin(d.a*2+clock));d.vx+=X/l*q;d.vy+=Y/l*q}};
/* walls: each edge is a stretched skin that dents and springs back */
const WALL=[0,1,2,3].map(()=>({p:0,v:0,a:0})),skin=$$('#skin path');
function strike(side,at,speed){const n=[[1,0],[-1,0],[0,1],[0,-1]][side],f=clamp(speed/14,.12,1);/* flatten along the wall, then ring */const c=n[0]?1:-1;u1-=c*(.05+f*.115);const s=WALL[side];s.a=at;s.v+=1.2+f*5.2;
for(const d of BODY){const o=n[0]?d.y-cy:d.x-cx;if(n[0])d.vy+=o*.012*(.4+f);else d.vx+=o*.012*(.4+f)}
const k=Math.round(f*(W<700?5:8));for(let i=0;i<k&&spray.length<14;i++){const t=rand(-1,1),g=rand(.35,1)*(3+f*7),r=R0*rand(.055,.13);spray.push({x:n[0]?(side==0?r:W-r):at+t*R0*.8,y:n[0]?at+t*R0*.8:(side==2?r:H-r),vx:n[0]?n[0]*g*.75:t*g*1.25,vy:n[0]?t*g*1.25:n[1]*g*.75,r,R:r,t:0,life:rand(.55,1)})}
if(thrown){hits++;say(hits==1?'1 bounce':hits+' bounces');navigator.vibrate&&f>.3&&navigator.vibrate(6)}}
/* a tap bursts it: pieces fly, bounce off every edge, then find each other again */
let age=0;const dent=(i,at,v)=>{const s=WALL[i];if(Math.abs(s.p)<3)s.a=at;s.v+=.5+Math.min(3.2,v*.24)};
function split(x,y){const w=[.2,.16,.13,.11,.1,.08,.07,.06,.05,.04],A=R0*R0*1.02;bits=w.map((q,i)=>{const d=BODY[i%BODY.length],a=Math.atan2(d.y-y,d.x-x)+rand(-.5,.5)+(i>8?rand(-3,3):0),R=Math.sqrt(A*q),v=(W<700?4.6:6.4)*(1.55-R/R0*1.3)*rand(.85,1.25);return{x:d.x*.75+cx*.25,y:d.y*.75+cy*.25,vx:Math.cos(a)*v+vx*.4,vy:Math.sin(a)*v+vy*.4,r:R,R,t:0,s:rand(0,99)}});age=0;thrown=false;st.classList.add('split');say(bits.length+' pieces');navigator.vibrate&&navigator.vibrate(10)}
function poke(x,y){let b=null,m=26;for(const p of bits){const d=Math.hypot(p.x-x,p.y-y)-p.R;if(d<m){m=d;b=p}}if(!b)return;const a=rand(0,6.283),v=W<700?4:5.5;if(b.r>R0*.17&&bits.length<26){b.r/=1.414;bits.push({...b,vx:b.vx-Math.cos(a)*v,vy:b.vy-Math.sin(a)*v,t:0,s:rand(0,99)});b.t=0}b.vx+=Math.cos(a)*v;b.vy+=Math.sin(a)*v;age=Math.min(age,.5);say(bits.length+' pieces')}
function pieces(dt){age+=dt;let X=0,Y=0,M=0;for(const p of bits){const m=p.r*p.r;X+=p.x*m;Y+=p.y*m;M+=m}X/=M;Y/=M;const pull=clamp((age-1.7)/1.1,0,1);cx+=(clamp(X,R0*.7,W-R0*.7)-cx)*.08;cy+=(clamp(Y,R0*.7,H-R0*.7)-cy)*.08;
for(const p of bits){p.t+=dt;const f=1-.0065-pull*.02,dx=cx-p.x,dy=cy-p.y,l=Math.hypot(dx,dy)||1,g=pull*(.1+Math.min(.34,l*.0011));p.vx=(p.vx+dx/l*g+Math.sin(clock*1.7+p.s)*.012)*f;p.vy=(p.vy+dy/l*g+Math.cos(clock*1.4+p.s)*.012)*f;p.x+=p.vx;p.y+=p.vy;const q=p.r*.8,v=Math.hypot(p.vx,p.vy);let i=-1;if(p.x<q&&p.vx<0){p.x=q;p.vx*=-.94;i=0}else if(p.x>W-q&&p.vx>0){p.x=W-q;p.vx*=-.94;i=1}if(p.y<q&&p.vy<0){p.y=q;p.vy*=-.94;i=2}else if(p.y>H-q&&p.vy>0){p.y=H-q;p.vy*=-.94;i=3}if(i>=0&&v>1){dent(i,i<2?p.y:p.x,v*p.r/R0*2);p.R*=.86}p.R+=(p.r-p.R)*.07}
for(let i=0;i<bits.length;i++)for(let j=bits.length-1;j>i;j--){const a=bits[i],b=bits[j];if(a.t<.9||b.t<.9||pull<=0)continue;if(Math.hypot(a.x-b.x,a.y-b.y)<(a.r+b.r)*.7){const A=a.r*a.r,B=b.r*b.r,s=A+B,k=A>B?a:b,R=Math.max(a.R,b.R);const n={...k,x:(a.x*A+b.x*B)/s,y:(a.y*A+b.y*B)/s,vx:(a.vx*A+b.vx*B)/s,vy:(a.vy*A+b.vy*B)/s,r:Math.sqrt(s),R};bits[i]=n;bits.splice(j,1);if(bits.length>1&&age>1)say(bits.length+' pieces')}}
if(bits.length==1&&age>1||age>7){/* whole again: a wobble, then off it goes */const p=bits[0];cx=p.x;cy=p.y;BODY.forEach((d,i)=>{const q=bits[i%bits.length],a=d.a+clock*d.spin;d.x=q.x+Math.cos(a)*R0*.36;d.y=q.y+Math.sin(a)*R0*.36;d.R=R0*d.r;d.vx=Math.cos(a)*R0*.024;d.vy=Math.sin(a)*R0*.024});bits=[];st.classList.remove('split');const q=Math.atan2(H/2-cy,W/2-cx)+rand(-1.1,1.1);vx=Math.cos(q)*CR*2;vy=Math.sin(q)*CR*2;e1=e2=u1=u2=0;u1=rand(-.05,.05);say('Back in one piece')}}
function bounce(){const r=R0*.66,sp=Math.hypot(vx,vy);const hit=(side,at)=>{strike(side,at,sp);/* water off a wall: quick, and never quite the same angle */const q=Math.max(Math.min(sp*.93,20),CR*1.75),a=Math.atan2(vy,vx)+rand(-.16,.16);vx=Math.cos(a)*q;vy=Math.sin(a)*q};
if(cx<r&&vx<0){cx=r;vx=-vx;hit(0,cy)}else if(cx>W-r&&vx>0){cx=W-r;vx=-vx;hit(1,cy)}if(cy<r&&vy<0){cy=r;vy=-vy;hit(2,cx)}else if(cy>H-r&&vy>0){cy=H-r;vy=-vy;hit(3,cx)}}
function step(dt){/* 1/120 s */
if(!paused)clock+=dt;const t=clock;
touchWater(dt);if(!paused)moods();
if(groups.length){if(!paused)halves(dt)}
else if(bits.length){if(!paused)pieces(dt)}
else if(held){vx=(held.x-cx)*.3;vy=(held.y-cy)*.3;cx+=vx;cy+=vy}
else if(full||paused){vx*=.95;vy*=.95;cx+=vx;cy+=vy}
else{const sp=Math.hypot(vx,vy)||.01;/* a throw slowly settles back to an easy, wandering pace */const to=CR*(1+.42*wave(5,t*.55)),q=sp+(to-sp)*(sp>to?.0052:.02);if(thrown&&sp<CR*1.35){thrown=false}
let a=Math.atan2(vy,vx)+(thrown?0:wave(turn,t*.55)*.011);if(!thrown&&kicked<=0)a+=roam(a);
vx=Math.cos(a)*q;vy=Math.sin(a)*q;cx+=vx;cy+=vy;bounce()}
/* the body stretches along its path and squashes on a wall */
const sp=Math.hypot(vx,vy),g=Math.min(.34,sp*.021),c2=sp>.1?(vx*vx-vy*vy)/(sp*sp):0,s2=sp>.1?2*vx*vy/(sp*sp):0;u1=(u1+(g*c2-e1)*.017)*.955;u2=(u2+(g*s2-e2)*.017)*.955;e1=clamp(e1+u1,-.62,.62);e2=clamp(e2+u2,-.62,.62);
if(!bits.length&&!groups.length)for(const d of BODY){const a=d.a+t*d.spin+wave(d.seed,t*.5)*.8,o=R0*(d.free?.72+.6*(.5+.5*Math.sin(t*(.5+d.r)+d.seed)):d.out*form(a)*(1+.3*wave(d.seed+5,t*1.15))),ox=Math.cos(a)*o,oy=Math.sin(a)*o,X=cx+ox*(1+e1)+oy*e2,Y=cy+oy*(1-e1)+ox*e2;d.vx=(d.vx+(X-d.x)*d.k)*.9;d.vy=(d.vy+(Y-d.y)*d.k)*.9;const f=d.free?.78:.93;d.x+=d.vx+vx*f;d.y+=d.vy+vy*f;d.R+=(R0*d.r*(1+.1*wave(d.seed+2,t*1.4))-d.R)*.09;
/* every part of it feels the wall */const w=d.R*.55;if(d.x<w){d.x=w;d.vx=Math.abs(d.vx)*.5}else if(d.x>W-w){d.x=W-w;d.vx=-Math.abs(d.vx)*.5}if(d.y<w){d.y=w;d.vy=Math.abs(d.vy)*.5}else if(d.y>H-w){d.y=H-w;d.vy=-Math.abs(d.vy)*.5}}
for(let i=spray.length;i--;){const p=spray[i];p.t+=dt;const X=cx-p.x,Y=cy-p.y,l=Math.hypot(X,Y)||1,k=p.t>p.life*.45?.16:.02;p.vx=(p.vx+X/l*k)*.978;p.vy=(p.vy+Y/l*k)*.978;p.x+=p.vx;p.y+=p.vy;p.R=p.r*clamp((p.life*1.5-p.t)*4,0,1);if(p.R<1)spray.splice(i,1)}
for(const s of WALL){s.v=(s.v-s.p*.045)*.9;s.p+=s.v}
const end=Math.hypot(Math.max(cx,W-cx),Math.max(cy,H-cy))+60;flood+=full?(end*1.05-flood)*.026+1.8:-flood*.04;if(!full&&flood<1)flood=0;if(full&&flood>end)flood=end}
let F=new Float32Array(1);const EDGES=[[],[3,0],[0,1],[3,1],[1,2],[3,0,1,2],[0,2],[3,2],[2,3],[2,0],[0,1,2,3],[2,1],[1,3],[1,0],[0,3],[]];
function outline(){const n=(groups.length?groups.flatMap(g=>g.l):bits.length?bits:BODY).concat(spray).map(d=>[d.x,d.y,d.R*d.R]);if(flood)n.push([cx,cy,flood*flood]);let a=1e9,b=1e9,c=-1e9,e=-1e9;for(const[x,y,q]of n){const r=Math.sqrt(q)*2.4;a=Math.min(a,x-r);b=Math.min(b,y-r);c=Math.max(c,x+r);e=Math.max(e,y+r)}
const M=CELL*2;a=Math.max(-M,a);b=Math.max(-M,b);c=Math.min(W+M,c);e=Math.min(H+M,e);const w=Math.ceil((c-a)/CELL)+1,h=Math.ceil((e-b)/CELL)+1;if(w<3||h<3)return'';if(F.length<w*h)F=new Float32Array(w*h);
for(let j=0;j<h;j++)for(let i=0;i<w;i++){let v=0;if(i&&j&&i<w-1&&j<h-1){const x=a+i*CELL,y=b+j*CELL;for(const p of n){const X=x-p[0],Y=y-p[1];v+=p[2]/(X*X+Y*Y+1)}if(v>.3)v=mold(v,x,y)}F[j*w+i]=v}
const next=new Map(),at=new Map(),cut=(p,q)=>Math.max(.02,Math.min(.98,(1-p)/(q-p)));
for(let j=0;j<h-1;j++)for(let i=0;i<w-1;i++){const o=j*w+i,A=F[o],B=F[o+1],C=F[o+w+1],D2=F[o+w],q=(A>1)|(B>1)<<1|(C>1)<<2|(D2>1)<<3;if(!q||q==15)continue;const E=EDGES[q],id=s=>s==0?o*2:s==1?(o+1)*2+1:s==2?(o+w)*2:o*2+1,pt=s=>{const x=a+i*CELL,y=b+j*CELL;return s==0?[x+CELL*cut(A,B),y]:s==1?[x+CELL,y+CELL*cut(B,C)]:s==2?[x+CELL*cut(D2,C),y+CELL]:[x,y+CELL*cut(A,D2)]};
for(let s=0;s<E.length;s+=2){const u=id(E[s]),v=id(E[s+1]);next.set(u,v);at.set(u,pt(E[s]))}}
let d='';while(next.size){let s=next.keys().next().value,k=s,P=[];while(next.has(k)){P.push(at.get(k));const z=next.get(k);next.delete(k);k=z}if(P.length<4)continue;/* smooth through the middles */const f=v=>v.toFixed(1),L=P.length,mid=i=>[(P[i][0]+P[(i+1)%L][0])/2,(P[i][1]+P[(i+1)%L][1])/2];let m=mid(L-1);d+=`M${f(m[0])} ${f(m[1])}`;for(let i=0;i<L;i++){m=mid(i);d+=`Q${f(P[i][0])} ${f(P[i][1])} ${f(m[0])} ${f(m[1])}`}d+='Z'}return d}


let open=false;const skinOf=(i,s)=>{const p=s.p*2.1;if(Math.abs(p)<.4)return'';const a=s.a,w=R0*1.5,q=Math.max(0,p),n=v=>v.toFixed(1);return i<2?(X=>`M${X} ${n(a-w)}C${X} ${n(a-w*.45)} ${n(X+(i?-q:q))} ${n(a-w*.4)} ${n(X+(i?-q:q))} ${n(a)}S${X} ${n(a+w*.45)} ${X} ${n(a+w)}Z`)(i?W:0):(Y=>`M${n(a-w)} ${Y}C${n(a-w*.45)} ${Y} ${n(a-w*.4)} ${n(Y+(i>2?-q:q))} ${n(a)} ${n(Y+(i>2?-q:q))}S${n(a+w*.45)} ${Y} ${n(a+w)} ${Y}Z`)(i>2?H:0)};
function draw(){const b=R0*2.1;grab.style.transform=`translate(${(cx-b/2).toFixed(1)}px,${(cy-b/2).toFixed(1)}px)`;WALL.forEach((s,i)=>{const d=full?'':skinOf(i,s);if(d!=s.d){s.d=d;skin[i].setAttribute('d',d)}});const all=full&&flood>=Math.hypot(Math.max(cx,W-cx),Math.max(cy,H-cy))+30;if(all){if(!open){open=true;bl.style.clipPath='none';rim.forEach(r=>r.setAttribute('d',''))}return}open=false;const d=outline();bl.style.clipPath=d?`path("${d}")`:'circle(0)';for(const r of rim)r.setAttribute('d',d)}
function still(){cx=W*(W<700?.3:.3);cy=H*.55;for(const d of BODY){const o=R0*(d.free?1.1:d.out);d.x=cx+Math.cos(d.a)*o;d.y=cy+Math.sin(d.a)*o;d.R=R0*d.r}flood=full?3*Math.hypot(W,H):0;draw()}
let lt=0,acc=0;function loop(t){if(seen){acc=Math.min(50,acc+t-(lt||t));while(acc>=8.33){step(.00833);acc-=8.33}draw()}lt=t;requestAnimationFrame(loop)}
const HINT=matchMedia('(pointer:coarse)').matches?'Tap the blob, or throw it.':'Click the blob, or throw it.',say=t=>{hud.textContent=t;hud.classList.add('hot');clearTimeout(say.t);say.t=setTimeout(()=>{hud.textContent=HINT;hud.classList.remove('hot')},3200)};
const P=e=>{const b=st.getBoundingClientRect();return{x:e.clientX-b.left,y:e.clientY-b.top}};
let hist=[];grab.onpointerdown=e=>{if(RM||full)return;e.preventDefault();if(paused)$('#pause').click();const p=P(e);grab.setPointerCapture(e.pointerId);held={x:cx,y:cy,dx:cx-p.x,dy:cy-p.y};hist=[[e.timeStamp,p.x,p.y]];held.t=e.timeStamp;held.px=p.x;held.py=p.y;held.m=0;hits=0;thrown=false;for(const d of BODY){const a=Math.atan2(d.y-p.y,d.x-p.x);d.vx+=Math.cos(a)*R0*.03;d.vy+=Math.sin(a)*R0*.03}};
grab.onpointermove=e=>{if(!held)return;const p=P(e);held.m=Math.max(held.m,Math.hypot(p.x-held.px,p.y-held.py));held.x=clamp(p.x+held.dx,R0*.5,W-R0*.5);held.y=clamp(p.y+held.dy,R0*.5,H-R0*.5);hist.push([e.timeStamp,p.x,p.y]);while(hist.length>2&&e.timeStamp-hist[0][0]>100)hist.shift()};
const letGo=e=>{if(!held)return;const o=held;if(e.type=='pointerup'&&o.m<9&&e.timeStamp-o.t<450){held=null;return split(o.px,o.py)}const a=hist[0],b=hist[hist.length-1],d=Math.max(14,b[0]-a[0]);held=null;let x=(b[1]-a[1])/d*8.33,y=(b[2]-a[2])/d*8.33;const l=Math.hypot(x,y),M=W<700?13:21;if(l>M){x*=M/l;y*=M/l}if(l>CR*1.4){vx=x;vy=y;thrown=true}else{const q=rand(0,6.283);vx=Math.cos(q)*CR;vy=Math.sin(q)*CR}};grab.onpointerup=letGo;grab.onpointercancel=letGo;
const P2=e=>{const p=P(e);CUR.x=p.x;CUR.y=p.y;return p};
if(!RM){st.addEventListener('pointermove',e=>{const L=e.getCoalescedEvents&&e.getCoalescedEvents().length?e.getCoalescedEvents():[e];CUR.on=e.pointerType!='touch'||e.isPrimary;for(const q of L){const p=P2(q);if(held){first=true;continue}sweep(p.x,p.y,q.timeStamp)}});
const off_=()=>{CUR.on=false;first=true;entry.clear()};st.addEventListener('pointerleave',off_);st.addEventListener('pointercancel',off_);st.addEventListener('pointerup',e=>e.pointerType=='touch'&&off_());
st.addEventListener('pointerdown',e=>{if(groups.length&&!e.target.closest('button,a')){const p=P(e),g=groups.find(g=>pull(g.l,p.x,p.y)>1);if(g&&g.R>R0*.4&&groups.length<6){const a=rand(0,3.14),R=g.R;cut(g,p.x-Math.cos(a)*R,p.y-Math.sin(a)*R,p.x+Math.cos(a)*R,p.y+Math.sin(a)*R,1.4)}}})}
st.addEventListener('pointerdown',e=>{if(!groups.length&&bits.length&&!e.target.closest('button,a')){e.preventDefault();const p=P(e);poke(p.x,p.y)}});
addEventListener('keydown',e=>{if((e.key==' '||e.key=='Enter')&&document.activeElement==grab){e.preventDefault();bits.length?poke(bits[0].x,bits[0].y):split(cx,cy);return}if(e.key=='Escape'&&full)return fill(0);const k={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(k&&document.activeElement==grab){e.preventDefault();vx+=k[0]*7;vy+=k[1]*7;thrown=true;hits=0}});
function fill(o){full=o?1:0;const b=$('#under');b.setAttribute('aria-pressed',!!full);b.textContent=full?'Cover it up':'Peek under';st.classList.toggle('wet',!!full);if(!full)flood=Math.min(flood,Math.hypot(Math.max(cx,W-cx),Math.max(cy,H-cy))+60);if(RM)still()}
$('#under').onclick=()=>fill(!full);$('#pause').onclick=e=>{paused=!paused;const b=e.currentTarget;b.setAttribute('aria-pressed',paused);b.setAttribute('aria-label',paused?'Let the blob move':'Pause the blob');if(!paused&&Math.hypot(vx,vy)<.5){vx=CR;vy=CR*.6}};
new IntersectionObserver(e=>seen=e[0].isIntersecting).observe(st);live();
hud.textContent=HINT;Promise.race([document.fonts.load(getComputedStyle($('.tag')).fontWeight+' 40px '+getComputedStyle($('.tag')).fontFamily,'Designer').then(()=>document.fonts.ready),new Promise(r=>setTimeout(r,1800))]).then(()=>{size();const b=R0*2.1;st.classList.add('ready');cx=W*(W<700?.26:.2);cy=H*(W<700?.8:.7);for(const d of BODY){d.x=cx+rand(-9,9);d.y=cy+rand(-9,9)}const q=rand(-.1,.35);vx=Math.cos(q)*CR;vy=Math.sin(q)*CR;const g=()=>grab.style.width=grab.style.height=R0*2.1+'px';g();let w=innerWidth,h=innerHeight;addEventListener('resize',()=>{if(innerWidth==w&&(w<=700||innerHeight==h))return;w=innerWidth;h=innerHeight;size();g()});document.fonts.ready.then(()=>size());RM?still():requestAnimationFrame(loop)});
