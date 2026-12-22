// Plume: every frame is a pure function of time, drawn on one canvas. draw(t, width, height, pixelRatio)
{
const cv=document.getElementById('c'),g=cv.getContext('2d'),TAU=Math.PI*2,DUR=9.35;
// ---------- timing helpers
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k;
const E={l:x=>x,o:x=>1-(1-x)**3,i:x=>x**3,io:x=>x<.5?4*x**3:1-((-2*x+2)**3)/2,b:x=>1+2.7*((x-1)**3)+1.7*((x-1)**2),h:()=>0};
const kf=(t,k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0]){const p=k[i-1],q=k[i];return lerp(p[1],q[1],E[q[2]||'io']((t-p[0])/(q[0]-p[0])))}return k[k.length-1][1]};
const spring=(t,d=6,w=16)=>t<=0?0:1-Math.exp(-d*t)*Math.cos(w*t);
const ring=(t,d=6,w=16)=>t<=0?0:Math.exp(-d*t)*Math.sin(w*t);
const rnd=n=>{const x=Math.sin(n*127.1+3.7)*43758.5453;return x-Math.floor(x)};
const mix=(a,b,k)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),B=p(b);return`rgb(${A.map((v,i)=>Math.round(lerp(v,B[i],k)))})`};
// ---------- beats (seconds)
const T={squash:.95,launch:1.22,hit:1.88,lift:2.12,duck:2.92,shake:3.03,burst:3.45,drop:4.3,land:4.61,peek:5.2,strain:5.8,pop:6.11,rise:6.7,out:8.95};
const GX=540,GROUND=1010;
const ell=(x,y,a,b,r=0)=>{g.beginPath();g.ellipse(x,y,Math.max(0,a),Math.max(0,b),r,0,TAU)};
const star=(x,y,r,a=0)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();for(let i=0;i<4;i++){const q=i*TAU/4;g.lineTo(Math.cos(q)*r,Math.sin(q)*r);g.quadraticCurveTo(0,0,Math.cos(q+TAU/4)*r,Math.sin(q+TAU/4)*r)}g.fill();g.restore()};
// ---------- tail
const F=[];
for(let i=0;i<13;i++)F.push({a:-102+i*17,len:440,back:1,last:i===8});
for(let i=0;i<12;i++)F.push({a:-93.5+i*17,len:318,back:0});
const GAP=F[8].a;
// ---------- tail feathers, painted once each and reused as sprites
const SP={};
function sprite(kind,L){
  const id=kind+L;if(SP[id])return SP[id];
  const q=2.4,w=L*.165,cw=Math.ceil(w*3.2*q),chh=Math.ceil(L*1.08*q),o=document.createElement('canvas');o.width=cw;o.height=chh;
  const x=o.getContext('2d');x.scale(q,q);x.translate(w*1.6,L*1.05);
  const P={back:['#05705f','#0a9a78','#16bd86','#7ff0ae','#056152'],front:['#078a6c','#12b885','#34dc9a','#c4ffd0','#067a62'],gold:['#f08a00','#ffb41f','#ffd84a','#fff6c2','#e07a00']}[kind],c=-L*.79;
  // fringed silhouette: lobes down both sides
  const side=(k,n)=>{const pts=[];for(let i=0;i<=n;i++){const u=i/n,y=lerp(-L*.17,-L*.985,u),hw=w*k*(u<.76?Math.pow(Math.sin(u/.76*Math.PI/2),1.25)*1.06:1.06*Math.sqrt(Math.max(0,1-((u-.76)/.24)**2)));pts.push([hw,y])}return pts};
  const N=15,A=side(1,N);x.beginPath();x.moveTo(0,-L*.15);
  for(let i=1;i<=N;i++){const[a,b]=A[i-1],[d,e]=A[i];x.quadraticCurveTo(Math.max(a,d)+w*.13,(b+e)/2-L*.012,d,e)}
  for(let i=N;i>0;i--){const[a,b]=A[i],[d,e]=A[i-1];x.quadraticCurveTo(-Math.max(a,d)-w*.13,(b+e)/2-L*.012,-d,e)}
  x.closePath();const gr=x.createLinearGradient(0,-L*.15,0,-L);gr.addColorStop(0,P[0]);gr.addColorStop(.55,P[1]);gr.addColorStop(1,P[2]);x.fillStyle=gr;x.fill();
  x.save();x.clip();
  x.lineCap='round';x.strokeStyle=P[2];x.globalAlpha=.75;x.lineWidth=L*.0085; // barbs
  for(let i=0;i<13;i++){const y=lerp(-L*.2,-L*.8,i/12);for(const s of[-1,1]){x.beginPath();x.moveTo(0,y);x.quadraticCurveTo(s*w*.5,y-L*.05,s*w*1.15,y-L*.13);x.stroke()}}
  x.globalAlpha=.28;x.fillStyle=P[4];x.beginPath();x.rect(0,-L*1.1,w*2,L*1.1);x.fill();x.restore(); // shaded half
  const e=(dx,dy,a,b,f)=>{x.fillStyle=f;x.beginPath();x.ellipse(dx,dy,a,b,0,0,TAU);x.fill()},G=kind==='gold';
  e(0,c+3,w*.84,w*.94,P[3]);e(0,c+4,w*.72,w*.81,G?'#ffc21f':'#ffb41f');e(0,c+7,w*.60,w*.67,G?'#ff9d0a':'#e8842a');
  e(0,c+8,w*.51,w*.57,G?'#ff7a00':'#14c4e8');e(0,c+11,w*.42,w*.46,G?'#e85a00':'#0f86e0');
  const r=w*.31,h=c+13;x.fillStyle=G?'#8f2400':'#17126e';x.beginPath();x.moveTo(0,h+r*1.05);x.bezierCurveTo(-r*1.75,h+r*.1,-r*.95,h-r*1.55,0,h-r*.6);x.bezierCurveTo(r*.95,h-r*1.55,r*1.75,h+r*.1,0,h+r*1.05);x.fill();
  x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=w*.075;x.beginPath();x.arc(0,c+9,w*.46,Math.PI*1.1,Math.PI*1.42);x.stroke();
  x.strokeStyle=P[3];x.lineWidth=L*.013;x.beginPath();x.moveTo(0,-4);x.lineTo(0,c+w*.95);x.stroke();
  return SP[id]={o,w:cw/q,h:chh/q,ax:w*1.6,ay:L*1.05};
}
function feather(L,gold,back){const s=sprite(gold?'gold':back?'back':'front',L);g.drawImage(s.o,-s.ax,-s.ay,s.w,s.h)}
function tail(o){
  for(const pass of [0,1,2])F.forEach((f,i)=>{if((f.last?1:f.back?0:2)!==pass)return;
    let s=o.scale(f,i);if(s<=.01)return;
    const near=Math.exp(-(((f.a-GAP)/26)**2))*o.shove*Math.sign(f.a-GAP||0)*(f.last?0:1);
    g.save();g.translate(0,88);g.rotate((f.a*o.spread+near+Math.sin(o.t*2.3+i*.55)*o.sway+o.lean*(f.back?1:.6))*Math.PI/180);g.scale(lerp(.6,1,cl(s)),s);feather(f.len,f.last,f.back);g.restore()});
  // small scale feathers where the fan meets the back
  for(let r=0;r<3;r++)for(let i=0,n=11-r;i<n;i++){const a=(-96+192*i/(n-1))*o.spread,L=218-r*40;g.save();g.translate(0,84);g.rotate((a+Math.sin(o.t*2.3+i)*o.sway*.5)*Math.PI/180);g.fillStyle=['#054f73','#07608c','#083f8f'][r];ell(0,-L+30,27,38);g.fill();g.fillStyle=['#0a7aa0','#0f8fb8','#0d5fc0'][r];g.beginPath();g.ellipse(0,-L+27,17,25,0,Math.PI,TAU);g.fill();g.restore()}
}
// ---------- bird
const backShade=()=>{const q=g.createRadialGradient(0,40,70,0,40,205);q.addColorStop(0,'rgba(4,18,84,.62)');q.addColorStop(1,'rgba(4,18,84,0)');g.fillStyle=q;ell(0,30,205,215);g.fill()};
function bird(p){
  const n=p.neck,hy=lerp(-30,-150,n),hx=p.tilt*52,by=lerp(66,92,n),R=lerp(108,114,n),HR=88,yaw=Math.sin(p.yaw),front=Math.cos(p.yaw);
  g.lineCap='round';g.lineJoin='round';
  // crest
  [-46,-23,0,23,46].forEach((a,i)=>{const L=(98-Math.abs(a)*.42)*p.crest,q=(a*lerp(.5,.95,cl(p.crest))+p.crestSway*(1+i*.13)+p.tilt*22)*Math.PI/180,x0=hx+yaw*-10+a*.3,y0=hy-HR+8,x1=x0+Math.sin(q)*L,y1=y0-Math.cos(q)*L;
    g.strokeStyle='#0b3fb8';g.lineWidth=7;g.beginPath();g.moveTo(x0,y0+8);g.quadraticCurveTo(x0+Math.sin(q)*L*.15,y0-L*.6,x1,y1);g.stroke();
    g.save();g.translate(x1,y1);g.rotate(q);const drop=(k,f)=>{g.fillStyle=f;g.beginPath();g.moveTo(0,20*k);g.bezierCurveTo(-9*k,8*k,-18*k,0,-17*k,-10*k);g.bezierCurveTo(-15*k,-26*k,15*k,-26*k,17*k,-10*k);g.bezierCurveTo(18*k,0,9*k,8*k,0,20*k);g.fill()};
    drop(1.08,'#0b3fb8');drop(.86,'#4fe3ee');g.fillStyle='#e9fffb';ell(0,-11,7,6);g.fill();g.restore()});
  // legs
  if(p.feet>0)for(const s of[-1,1]){const x=s*40+yaw*14,y=by+R-8,X=x+s*p.kick*16,Y=y+23*p.feet;
    g.strokeStyle='#e8730c';g.lineWidth=14;g.beginPath();g.moveTo(x,y-8);g.lineTo(X,Y-4);g.stroke();
    g.strokeStyle='#ff9d2e';g.lineWidth=13;for(const d of[-24,0,24]){g.beginPath();g.moveTo(X,Y-5);g.lineTo(X+d,Y+(d?1:4));g.stroke()}}
  const wing=s=>{const up=p.wing;g.save();g.translate(s*(R-17)-yaw*s*8,by-46);g.rotate(s*(-up*1.75+.1+Math.sin(p.t*2.3)*.02));g.scale(s,1);
    const lobe=(L,W,a,f,tip)=>{g.save();g.rotate(-a);g.fillStyle=f;g.beginPath();g.moveTo(-W*.6,0);g.bezierCurveTo(-W*1.2,L*.5,-W,L,0,L);g.bezierCurveTo(W,L,W*1.2,L*.5,W*.6,0);g.closePath();g.fill();if(tip){g.fillStyle=tip;ell(0,L-15,W*.5,9);g.fill()}g.restore()},z=.1+up*.2;
    lobe(98,15,z*3,'#0a2b96','#ffb41f');lobe(120,16,z*2,'#0c35ad','#ffb41f');lobe(136,17,z,'#0a2b96','#ffb41f');lobe(142,18,-.02,'#0c35ad','#ffb41f');
    lobe(88,17,z*2.1,'#0f9ccf');lobe(98,18,z,'#14b4dd');lobe(102,18,-.02,'#0f9ccf');
    g.fillStyle='#1a5cec';g.beginPath();g.moveTo(-24,-18);g.bezierCurveTo(10,-40,42,-14,38,24);g.bezierCurveTo(36,52,14,68,2,66);g.bezierCurveTo(-18,62,-30,20,-24,-18);g.fill();
    g.strokeStyle='#5fa4ff';g.lineWidth=5;for(const[a,b]of[[4,8],[14,30]]){g.beginPath();g.arc(a,b,11,.25,Math.PI-.35);g.stroke()}
    g.restore()};
  // body
  const B=new Path2D(),rad=k=>{const w=lerp(82,55,n);return k<.42?lerp(HR,w,E.io(k/.42)):lerp(w,R,E.io((k-.42)/.58))};
  for(let i=0;i<=44;i++){const k=i/44,y=lerp(hy,by,k),x=hx*(1-k)**1.6,r=rad(k);B.moveTo(x+r,y);B.arc(x,y,r,0,TAU)}
  const gr=g.createLinearGradient(0,hy-HR,0,by+R);gr.addColorStop(0,'#3d8dff');gr.addColorStop(.42,'#1a5cf0');gr.addColorStop(.75,'#0d55d8');gr.addColorStop(1,'#0787b8');
  g.fillStyle=gr;g.fill(B);
  g.save();g.clip(B);
  // feathered chest, small at the throat and larger on the belly
  if(front>-.2){g.globalAlpha=cl(front*3);const y0=hy+HR+4,y1=by+R-8,rows=8;for(let r=rows-1;r>=0;r--){const u=r/(rows-1),y=lerp(y0,y1,u**.92),z=lerp(12,25,u),half=lerp(24,92,Math.sin(u*Math.PI*.62)),c=Math.max(1,Math.round(half/z));
      for(let i=-c;i<=c;i++){const o=(r%2?.5:0),x=(i+o)*z*1.72;if(Math.abs(x)>half)continue;const X=x*Math.max(.25,front)+yaw*54+hx*(1-u)*.35;
        g.fillStyle=mix('#5aa8ff','#4ff0cf',u);g.beginPath();g.arc(X,y,z*.84,0,Math.PI);g.bezierCurveTo(X-z*.8,y-z*.7,X+z*.8,y-z*.7,X+z*.84,y);g.fill();
        g.fillStyle=mix('#1f66f5','#0a92c4',u);g.beginPath();g.arc(X,y-z*.26,z*.80,0,Math.PI);g.bezierCurveTo(X-z*.8,y-z,X+z*.8,y-z,X+z*.80,y-z*.26);g.fill()}}
    g.globalAlpha=1}
  // form: shade on the right, chin shadow, rim light on the left
  g.fillStyle='rgba(6,20,130,.24)';g.beginPath();g.rect(-400,-500,800,1000);g.ellipse(hx*.5-30,by-10,R+4,R+60,0,0,TAU,true);g.fill('evenodd');
  g.fillStyle='rgba(6,20,130,.30)';g.beginPath();g.ellipse(hx+4,hy+HR-6,lerp(74,50,n),24,0,0,TAU);g.fill();
  g.restore();
  // head on top of the chin shadow
  const hg=g.createRadialGradient(hx-30,hy-42,10,hx,hy,HR*1.25);hg.addColorStop(0,'#69adff');hg.addColorStop(.5,'#2f7dfb');hg.addColorStop(1,'#155ae8');g.fillStyle=hg;ell(hx,hy,HR,HR*.97);g.fill();
  g.strokeStyle='rgba(190,226,255,.75)';g.lineWidth=7;g.beginPath();g.arc(hx,hy,HR-13,Math.PI*1.13,Math.PI*1.33);g.stroke();
  wing(-1);wing(1);
  if(front<-.05)return;
  // face
  const f=Math.max(.25,front),X=x=>hx+x*f+yaw*48,ey=hy+2,INK='#10105c',LID='#2ad0da';
  for(const s of[-1,1]){
    const o=s>0?p.eyeR:p.eyeL,x=X(s*39);
    g.fillStyle='#fff';g.beginPath();g.ellipse(x+s*2,ey+7,37*f,37,s*-.12,0,TAU);g.fill(); // bare white cheek patch
    if(p.glow>0){const q=g.createRadialGradient(x,ey,8,x,ey,58);q.addColorStop(0,'rgba(255,255,235,1)');q.addColorStop(.42,'rgba(255,250,200,.5)');q.addColorStop(1,'rgba(255,240,150,0)');g.fillStyle=q;ell(x,ey,58,58);g.fill();g.strokeStyle='#ffd23f';g.lineWidth=5;ell(x,ey,27*f,29);g.fillStyle='#fff';g.fill();g.stroke();continue}
    const lash=(y,up)=>{g.strokeStyle=INK;g.lineWidth=6;for(const[a,b,c]of[[24,0,14],[17,up?-9:8,12]]){g.beginPath();g.moveTo(x+s*a*f,y+b);g.lineTo(x+s*(a+c)*f,y+b+(up?-9:7));g.stroke()}};
    if(o>.08){
      g.save();ell(x,ey,29*f,32);g.fillStyle='#fff';g.fill();g.clip();const ix=x+p.look*11*f,iy=ey+p.lookY*9;
      g.fillStyle='#ff9d1c';ell(ix,iy,20*f,21);g.fill();g.fillStyle='#ffc94a';ell(ix,iy+7,14*f,11);g.fill();g.fillStyle=INK;ell(ix,iy,13.5*f,14.5);g.fill();
      g.fillStyle='#fff';ell(ix-6*f,iy-7,6,6.500);g.fill();ell(ix+6*f,iy+6,2.8,2.8);g.fill();
      const ly=ey-32+(1-o)*62;g.fillStyle=LID;g.fillRect(x-40,ey-50,80,ly-ey+50);g.strokeStyle=INK;g.lineWidth=8;g.beginPath();g.moveTo(x-34,ly+3);g.quadraticCurveTo(x,ly-3,x+34,ly+3);g.stroke();g.restore();
      g.strokeStyle=INK;g.lineWidth=5.500;ell(x,ey,29*f,32);g.stroke();lash(ey-32+(1-o)*40+14,true);
      if(p.brow){g.strokeStyle='#0b3fb8';g.lineWidth=10;g.beginPath();const h=s>0?14:0;g.moveTo(x-22,ey-43-h);g.quadraticCurveTo(x+s*2,ey-54-h*1.3,x+22,ey-43-h);g.stroke()}
    }else{const m=p.lid;g.strokeStyle=INK;g.lineWidth=9;
      if(m<-.5){g.beginPath();g.moveTo(x-s*17*f,ey-12);g.lineTo(x+s*11*f,ey+2);g.lineTo(x-s*17*f,ey+15);g.stroke()}
      else if(m>0){g.beginPath();g.moveTo(x-20*f,ey+10);g.quadraticCurveTo(x,ey-24,x+20*f,ey+10);g.stroke();lash(ey+8,false)}
      else{g.fillStyle=LID;g.beginPath();g.moveTo(x-28*f,ey+4);g.bezierCurveTo(x-28*f,ey-36,x+28*f,ey-36,x+28*f,ey+4);g.quadraticCurveTo(x,ey+24,x-28*f,ey+4);g.fill();g.fillStyle='rgba(255,255,255,.4)';ell(x-8*f,ey-13,11*f,5,-.3);g.fill();g.beginPath();g.moveTo(x-28*f,ey+4);g.quadraticCurveTo(x,ey+24,x+28*f,ey+4);g.stroke();lash(ey+4,false)}}
  }
  if(!p.glow){g.fillStyle='rgba(255,110,160,.85)';for(const s of[-1,1]){ell(X(s*62),ey+40,13*f,9);g.fill()}}
  // beak
  const bx=X(0)+yaw*8,b=p.beak,y=ey+23;
  if(b>.05){g.fillStyle='#d9560a';g.beginPath();g.moveTo(bx-20*f,y+4);g.bezierCurveTo(bx-16*f,y+22+b*30,bx+16*f,y+22+b*30,bx+20*f,y+4);g.fill();g.fillStyle='#6e0f2c';ell(bx,y+9+b*7,13*f,4+b*9);g.fill();g.fillStyle='#ff6f8f';ell(bx,y+13+b*11,8*f,b*5);g.fill()}
  else{g.fillStyle='#d9730a';g.beginPath();g.moveTo(bx-15*f,y+8);g.quadraticCurveTo(bx,y+34,bx+15*f,y+8);g.fill()}
  const T1=y+27-b*11;g.fillStyle='#ffb41f';g.beginPath();g.moveTo(bx-26*f,y+4);g.bezierCurveTo(bx-20*f,y-14,bx-8*f,y-25,bx,y-25);g.bezierCurveTo(bx+8*f,y-25,bx+20*f,y-14,bx+26*f,y+4);g.bezierCurveTo(bx+14*f,y+6,bx+7*f,y+14,bx,T1);g.bezierCurveTo(bx-7*f,y+14,bx-14*f,y+6,bx-26*f,y+4);g.fill();
  g.fillStyle='#ffde6e';g.beginPath();g.ellipse(bx-6*f,y-9,5*f,10,.35,0,TAU);g.fill();g.fillStyle='#b85c00';for(const s of[-1,1]){ell(bx+s*9*f,y-4,2.6*f,2);g.fill()}
}
const POSE={t:0,neck:1,tilt:0,yaw:0,crest:1,crestSway:0,feet:1,kick:0,wing:0,eyeL:0,eyeR:0,lid:0,glow:0,look:0,lookY:0,brow:0,beak:0};
// ---------- digits
const SZ=250;
function num(t,y,fill,alpha){
  if(alpha<=0)return;g.save();g.globalAlpha*=alpha;g.font=`800 ${SZ}px Peck,system-ui,sans-serif`;g.textAlign='center';g.textBaseline='alphabetic';
  const w=138,k=E.b(cl((t-T.pop+.02)/.34)),n=lerp(2,3,cl(k,0,1.1)),x0=GX-(n-1)*w/2,H=210;
  g.save();g.beginPath();g.rect(0,y-H*1.2,1080,H*1.5);g.clip();g.fillStyle=fill;
  const roll=(x,a,b,d)=>{const r=spring(t-T.pop-d,9,15);if(r<.99&&t<T.pop+d+.3){g.save();g.globalAlpha*=cl(1-r*1.4);g.fillText(a,x,y+r*H);g.restore()}if(r>0){g.save();g.globalAlpha*=cl(r*1.6);g.fillText(b,x,y-(1-r)*H);g.restore()}};
  const right=x0+(n-1)*w;roll(right-w,'9','0',.05);roll(right,'9','0',0);g.restore();
  const s=spring(t-T.pop-.1,8,16);if(s>0){g.fillStyle=fill;g.save();g.translate(right-2*w+16,y-80);g.scale(s,s);g.fillText('1',0,80);g.restore()}
  g.restore();
}
// ---------- one frame
let dark=0;
function draw(t,W,H,ratio){
  const S=Math.min(W/1080,H/1330),ox=W/2-GX*S,oy=H/2-872*S;
  g.setTransform(ratio,0,0,ratio,0,0);
  const after=t>=T.burst;dark=after&&t<T.out+.2?1:0;
  g.fillStyle='#fff';g.fillRect(0,0,W,H);
  if(after){g.fillStyle='#2417a3';g.fillRect(0,0,W,H);
    const glow=kf(t,[[T.burst,.25],[T.drop,.45],[T.land,1,'o']]),q=g.createRadialGradient(W/2,H*1.02,0,W/2,H*1.02,Math.max(H*.62,W*.45));q.addColorStop(0,`rgba(150,46,232,${.85*glow})`);q.addColorStop(1,'rgba(90,30,210,0)');g.fillStyle=q;g.fillRect(0,0,W,H)}
  g.translate(ox,oy);g.scale(S,S);
  if(!after)hatch(t);else show(t);
  // loop wipe
  if(t>T.out){const k=E.io(cl((t-T.out)/.34));g.fillStyle='#fff';g.beginPath();g.arc(GX,760,k*Math.hypot(W,H)/S*.72,0,TAU);g.fill()}
}
// ---------- the egg: a true ovoid, with eyespots that roll around it
const EW=126,EH=162,EG=1.22; // EG: size of the egg on screen
const eggX=(y,w=EW)=>{const c=cl(-y/EH,-1,1);return w*Math.sqrt(1-c*c)*(1-.17*c)}; // narrower at the top, fullest just below the middle
const eggPath=(w=EW,h=EH)=>{g.beginPath();for(let i=0;i<=72;i++){const a=i/72*TAU,c=Math.cos(a);g.lineTo(w*Math.sin(a)*(1-.17*c),-h*c)}g.closePath()};
const SPOTS=[[.05,-6,34],[1.15,-52,25],[2.1,34,31],[3.0,-38,30],[3.9,48,25],[4.75,-14,33],[5.55,-88,18],[.75,84,24],[5.35,82,27],[2.6,-104,16],[1.75,104,20],[.25,-104,17]];
const SPECK=Array.from({length:34},(_,i)=>[rnd(i+900)*TAU,lerp(-138,136,rnd(i+950)),2.5+rnd(i+990)*3.5]);
function eggArt(yaw,lit){
  g.save();eggPath();g.clip();
  const q=g.createRadialGradient(-46,-74,10,-6,0,225);q.addColorStop(0,mix('#f4f4f8','#5ff0bd',lit));q.addColorStop(.42,mix('#dcdce4','#17c795',lit));q.addColorStop(1,mix('#a9a9b7','#067a63',lit));g.fillStyle=q;g.fillRect(-160,-180,320,360);
  for(const[a,y,r]of SPECK){const c=Math.cos(a+yaw);if(c<=.05)continue;g.fillStyle=mix('#b3b3c0','#0b8d70',lit);ell(eggX(y)*Math.sin(a+yaw),y,r*c,r);g.fill()}
  for(const[a,y,r]of SPOTS){const c=Math.cos(a+yaw);if(c<=.04)continue;const x=eggX(y)*Math.sin(a+yaw),tl=-y/EH*.25*Math.sin(a+yaw),E3=(k,f,d=0)=>{g.fillStyle=f;ell(x,y+d,r*k*c,r*k*1.12,tl);g.fill()};
    E3(1.14,mix('#c6c6d1','#8ff5cc',lit));E3(.96,mix('#ececf2','#ffc02e',lit));E3(.68,mix('#c2c2ce','#14b9e6',lit),2);E3(.40,mix('#a0a0b0','#1a1a8c',lit),4)}
  // form: soft shade wrapping the lower right, bounce light, one clean highlight
  g.fillStyle=lit>.5?'rgba(2,60,70,.20)':'rgba(70,70,100,.13)';g.beginPath();g.rect(-200,-220,400,440);g.ellipse(-26,-20,EW*1.02,EH*1.0,0,0,TAU,true);g.fill('evenodd');
  g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=7;g.beginPath();g.ellipse(0,8,EW-13,EH-20,0,.35,1.15);g.stroke();
  g.fillStyle='rgba(255,255,255,.72)';ell(-52,-92,13,27,.52);g.fill();g.fillStyle='rgba(255,255,255,.6)';ell(-76,-48,6,9,.35);g.fill();
  g.restore();
}
// one set of break lines, used for the first crack, the light leaks and the pieces that fly off
const Z=[[-200,-14],[-86,-40],[-52,-4],[-15,-42],[24,-3],[59,-40],[92,-8],[200,-32]],a1=[-36,-92],a2=[24,-86],a3=[90,-104],b1=[-60,56],b2=[4,42],b3=[63,64],b4=[-10,106];
const PIECES=[[Z[0],Z[1],Z[2],a1,[-60,-260],[-200,-200]],[a1,Z[2],Z[3],Z[4],a2],[[-60,-260],a1,a2,[50,-260]],[a2,Z[4],Z[5],a3,[200,-200],[50,-260]],[Z[5],Z[6],Z[7],[200,-200],a3],
  [Z[0],Z[1],Z[2],b1,[-200,90]],[Z[2],Z[3],Z[4],b2,b1],[Z[4],Z[5],Z[6],b3,b2],[Z[6],Z[7],[200,90],b3],[[-200,90],b1,b4,[-30,260],[-200,260]],[b1,b2,b3,b4],[b3,[200,90],[200,260],[-30,260],b4]];
const MID=PIECES.map(p=>p.reduce((m,[x,y])=>[m[0]+cl(x,-104,104)/p.length,m[1]+cl(y,-140,140)/p.length],[0,0]));
const LEAKS=[[Z[2],a1,[-46,-150]],[Z[4],a2,[34,-150]],[a1,a2],[Z[5],a3,[120,-120]],[Z[2],b1,[-124,72]],[Z[4],b2,b1],[b2,b3,[122,74]],[Z[6],b3],[b1,b4],[b3,b4],[b4,[-22,165]]];
const poly=p=>{g.beginPath();p.forEach(([x,y])=>g.lineTo(x,y));g.closePath()};
const trace=(p,k)=>{ // draw the first k of a jagged line
  const L=p.slice(1).map((q,i)=>Math.hypot(q[0]-p[i][0],q[1]-p[i][1]));let d=L.reduce((a,b)=>a+b,0)*k;g.beginPath();g.moveTo(...p[0]);for(let i=0;i<L.length&&d>0;i++){const m=Math.min(1,d/L[i]);g.lineTo(lerp(p[i][0],p[i+1][0],m),lerp(p[i][1],p[i+1][1],m));d-=L[i]}g.stroke()};
const top=()=>poly([...Z,[200,-300],[-200,-300]]),low=()=>poly([...Z,[200,300],[-200,300]]);
const YAW=TAU*2+.62;
function hatch(t){
  const pop=spring(t,9,17),lit=cl((t-T.squash-.05)/.06),fly=t>=T.launch&&t<T.hit,d=t-T.hit;
  num(t,1290,'#dcdce3',cl(t*8)*(1-cl((t-T.shake)/.3)));
  const rock=t<T.squash?Math.sin((t-.2)*11)*kf(t,[[.2,0],[.45,.09],[.85,.16],[T.squash,0]]):.11*ring(d,5,15)+(t>T.shake?0:.035*Math.sin(t*9)*cl((t-T.lift)/.1)*(1-cl((t-T.duck)/.1)));
  // squash keeps its volume and stays an egg
  let sq=kf(t,[[T.squash-.08,1],[T.squash+.08,.70,'o'],[1.09,.80],[T.launch-.03,.66],[T.launch+.08,1.24,'o'],[T.launch+.3,1],[T.hit-.06,1.12],[T.hit+.05,.74,'o'],[T.hit+.19,1.09],[T.hit+.32,.98],[T.hit+.42,1]]);
  const tr=cl((t-T.shake)/(T.burst-T.shake)),swell=t>T.burst-.12?.13*E.i(cl((t-T.burst+.12)/.12)):0,shake=t>T.shake?Math.sin(t*92)*(3+11*tr):0;
  let sx=(1/Math.sqrt(sq))*pop*(1-.05*tr+swell),sy=sq*pop*(1-.05*tr+swell);
  const u=cl((t-T.launch)/(T.hit-T.launch)),up=fly?-1520*u*(1-u):0,spin=fly?TAU*E.io(cl((u-.04)/.9)):0,yaw=kf(t,[[T.launch,0],[T.hit,YAW]].map((k,i)=>i?[k[0],k[1],'o']:k));
  const cy=GROUND+up-EH*EG*(fly?1:sy),sh=1-cl(-up/430);
  g.fillStyle=mix('#e6e6ec','#c4f3e6',lit);ell(GX,GROUND+4,134*sx*lerp(.5,1,sh),19*lerp(.5,1,sh));g.fill();
  if(t>T.launch&&t<T.hit+.1)for(let i=0;i<16;i++){const k=(t-T.launch-.05-rnd(i+40)*.38)/.28;if(k<0||k>1)continue;const a=rnd(i)*TAU+k*1.5,r=200+rnd(i+9)*66;g.strokeStyle=i%3?'#19cf96':'#ffc42e';g.lineWidth=9*(1-k);g.lineCap='round';g.beginPath();g.arc(GX,cy,r,a,a+.2*(1-k)+.02);g.stroke()}
  if(d>0&&d<.4)for(const s of[-1,1])for(let i=0;i<3;i++){const k=d/.4;g.fillStyle='#d9f6ec';ell(GX+s*(120+E.o(k)*(60+i*42)),GROUND-4-Math.sin(k*Math.PI)*(16+i*9),(17-i*3)*(1-k),(15-i*3)*(1-k));g.fill()}
  if(t>T.shake)for(let i=0;i<20;i++){const k=(t-T.shake-rnd(i+70)*.3)/.2;if(k<0||k>1)continue;const a=rnd(i+80)*TAU,r=lerp(400,185,E.i(k)),L=lerp(16,60,k);g.strokeStyle=['#ffc42e','#19cf96','#35c9f5'][i%3];g.lineWidth=lerp(5,15,k);g.lineCap='round';g.beginPath();g.moveTo(GX+Math.cos(a)*r,cy+Math.sin(a)*r);g.lineTo(GX+Math.cos(a)*(r+L),cy+Math.sin(a)*(r+L));g.stroke()}
  g.save();g.translate(GX+shake,cy);g.scale(EG,EG);
  if(!fly){g.translate(0,EH*sy);g.rotate(rock);g.translate(0,-EH*sy)}
  g.rotate(spin);g.scale(sx,sy);
  const lift=kf(t,[[T.lift,0],[T.lift+.16,1,'b'],[T.duck,1],[T.duck+.09,0,'i']]);
  if(lift<=.001)eggArt(yaw,lit);
  else{ // he lifts the lid and has a look around, wearing it
    const look=kf(t,[[T.lift+.2,0],[T.lift+.28,-1,'o'],[T.lift+.5,-1],[T.lift+.6,1,'o'],[T.duck-.12,1],[T.duck-.05,0]]),blink=Math.abs(t-T.lift-.42)<.045||Math.abs(t-T.duck+.2)<.04;
    g.save();eggPath();g.clip();g.fillStyle='#04584c';g.fillRect(-160,-70,320,130);g.restore();
    // keep him behind the front of the shell
    g.save();g.beginPath();g.moveTo(-300,-500);g.lineTo(300,-500);g.lineTo(300,-32);Z.slice().reverse().forEach(([x,y])=>g.lineTo(x,y+3));g.lineTo(-300,-14);g.closePath();g.clip();
    g.translate(0,lerp(96,-32,lift));g.scale(.86,.86);
    bird({...POSE,t,neck:0,crest:.12,tilt:look*.1,eyeL:blink?0:1,eyeR:blink?0:1,look:look,lookY:-.1,lid:0,feet:0,beak:0});g.restore();
    g.save();low();g.clip();eggArt(yaw,lit);g.restore();
    g.strokeStyle='#b9f7dd';g.lineWidth=7;g.lineJoin='round';g.save();eggPath();g.clip();trace(Z,1);g.restore();
    g.save();g.translate(look*7,-106*lift);g.rotate(look*.1+.06*Math.sin(t*16)*lift);top();g.clip();eggArt(yaw,lit);g.strokeStyle='#b9f7dd';g.lineWidth=7;g.lineJoin='round';eggPath();g.clip();trace(Z,1);g.restore();
  }
  // first the lid line, then light pushing out through every break
  if(d>0&&lift<=.001){g.save();eggPath();g.clip();g.lineJoin='miter';g.lineCap='round';
    g.strokeStyle=mix('#04584c','#fff6c9',tr);g.lineWidth=5+tr*9;const p=[[-124,-22],...Z.slice(1,7),[122,-22]];trace(p,cl(d/.14));
    LEAKS.forEach((l,i)=>{const k=cl((t-T.shake-.04-i*.022)/.1);if(k){g.strokeStyle='rgba(255,214,92,.55)';g.lineWidth=(6+tr*10)*k;trace(l,k);g.strokeStyle='#fffbe6';g.lineWidth=3+tr*6;trace(l,k)}});
    g.fillStyle=`rgba(255,250,222,${.5*E.i(tr)})`;g.fillRect(-160,-180,320,360);g.restore()}
  g.restore();
}
// the shell breaks exactly along those lines
function shell(t){
  const k=t-T.burst;if(k<0||k>.85)return;const cy=GROUND-EH*EG;
  PIECES.forEach((p,i)=>{const[mx,my]=MID[i],a=Math.atan2(my+6,mx||.01)+(rnd(i+610)-.5)*.35,v=640+rnd(i+620)*420,dr=1-Math.exp(-5.2*k),x=GX+mx*EG+Math.cos(a)*v*dr,y=cy+my*EG+Math.sin(a)*v*dr-150*dr+1150*k*k,z=EG*lerp(1.12,1.0+rnd(i+630)*.45,cl(k*4)),fl=Math.cos(k*(5+rnd(i+640)*7)*(i%2?1:-1));
    g.save();g.globalAlpha=1-cl((k-.55)/.28);g.translate(x,y);g.rotate((rnd(i+650)-.5)*11*k);g.scale(z*(Math.abs(fl)<.1?.1:Math.abs(fl)),z);g.translate(-mx,-my);
    g.save();g.translate(0,7);poly(p);g.clip();eggPath();g.fillStyle='#c9fbe6';g.fill();g.restore();
    poly(p);g.clip();if(fl>0)eggArt(YAW,1);else{eggPath();g.fillStyle='#a5f0d0';g.fill();eggPath();g.strokeStyle='#d9fff0';g.lineWidth=16;g.stroke()}
    g.restore()});
}
function show(t){
  const u=t-T.burst,d=t-T.land,pp=t-T.pop;
  const rise=-86*E.b(cl((t-T.rise)/.42));
  const cy=kf(t,[[T.burst,800],[T.burst+.12,742,'o'],[T.drop-.12,722,'l'],[T.drop,706,'o'],[T.land,800,'i']])+rise;
  let s=kf(t,[[T.burst,1.02],[T.burst+.12,1.2,'o'],[T.burst+.24,1.13],[T.drop,1.18,'l'],[T.land,.93,'i']]);
  s*=kf(t,[[T.rise,1],[T.rise+.42,.95]]);
  const sq=1-.17*ring(d,8,20)-.0-kf(t,[[T.strain,0],[T.strain+.12,.1,'o'],[T.pop-.03,.13],[T.pop+.02,0,'i']])+.13*ring(pp,7,18)+ .012*Math.sin(t*3.2);
  // rays + ring
  if(t<T.land+.2){g.save();g.globalAlpha=1-cl((t-T.drop)/.4);g.translate(GX,cy+40);g.rotate(u*.16);g.fillStyle='#3123bd';for(let i=0;i<14;i++){g.rotate(TAU/14);g.beginPath();g.moveTo(0,0);g.lineTo(-170,-2600);g.lineTo(170,-2600);g.fill()}g.restore()}
  if(u<.55){const k=E.o(u/.55);g.strokeStyle=`rgba(255,196,46,${1-k})`;g.lineWidth=70*(1-k)+4;ell(GX,cy+20,lerp(150,820,k),lerp(150,820,k));g.stroke()}
  if(pp>0&&pp<.5){const k=E.o(pp/.5),q=GAP*Math.PI/180,x=GX+Math.sin(q)*350*s,y=cy+88*s-Math.cos(q)*350*s;g.strokeStyle=`rgba(255,210,63,${1-k})`;g.lineWidth=30*(1-k);ell(x,y,lerp(40,190,k),lerp(40,190,k));g.stroke()}
  // shadow
  if(t>T.drop){const k=cl((t-T.drop)/.3);g.fillStyle=`rgba(16,8,110,${.55*k})`;ell(GX,GROUND+rise+4,190*k,22*k);g.fill()}
  // number
  const ng=g.createLinearGradient(0,1080+rise,0,1300+rise);ng.addColorStop(.2,'#fff');ng.addColorStop(1,'#8ff0dd');
  const bump=1+.09*Math.max(0,ring(pp-.03,7,15));
  g.save();g.translate(GX,1210+rise);g.scale(bump,bump);g.translate(-GX,-1210-rise);num(t,1290+rise,ng,kf(t,[[T.drop-.05,0],[T.land+.1,.55],[T.pop,.55],[T.pop+.12,1]]));g.restore();
  const ca=cl((t-T.rise-.12)/.25);if(ca){g.save();g.globalAlpha=ca;g.fillStyle='#fff';g.textAlign='center';g.font='800 64px Peck,system-ui,sans-serif';g.fillText('days of showing off',GX,1392+rise+(1-E.o(ca))*26);g.restore()}
  // shell pieces, down and confetti
  const bits=(n,t0,cx,cyy,seed,pow,cols,up)=>{const k=t-t0;if(k<0||k>1.7)return;for(let i=0;i<n;i++){const a=rnd(i+seed)*TAU,v=pow*(.45+rnd(i+seed+31)*.75),dr=1-Math.exp(-3.4*k),x=cx+Math.cos(a)*v*dr,y=cyy+Math.sin(a)*v*dr*.9-up*dr+300*k*k,z=(9+rnd(i+seed+5)*15)*cl(k*20)*(1-cl((k-.8)/.9));g.save();g.translate(x,y);g.rotate(a+k*(4+rnd(i)*5)*(i%2?1:-1));g.fillStyle=cols[i%cols.length];if(i%3===0){g.beginPath();g.arc(0,0,z*1.25,0,Math.PI);g.fill()}else if(i%3===1){ell(0,0,z*.42,z*1.2);g.fill()}else{g.beginPath();g.roundRect(-z*.5,-z*.5,z,z,z*.25);g.fill()}g.restore()}};
  bits(46,T.burst,GX,720,200,760,['#a5f7cf','#ffc42e','#19cf96','#35c9f5'],60);
  const q=GAP*Math.PI/180;bits(26,T.pop,GX+Math.sin(q)*330,cy+88-Math.cos(q)*330,500,330,['#ffd23f','#fff0a8','#2ce0c0'],60);
  if(u<.16){const k=u/.16,q=g.createRadialGradient(GX,846,0,GX,846,640);q.addColorStop(0,`rgba(255,250,220,${1-k})`);q.addColorStop(1,'rgba(255,214,92,0)');g.fillStyle=q;ell(GX,846,640,640);g.fill()}
  // character
  g.save();g.translate(GX,cy+200*s);g.scale(s*(2-sq),s*sq);g.translate(0,-200);
  tail({t,sway:t<T.drop?.5:1.3,lean:3*Math.sin(t*1.5)*(t>T.land?1:0),shove:(pp<0?lerp(5,-6,cl((t-T.strain)/.2)):0)+9*ring(pp,6,17),
    spread:lerp(.72,1,spring(u,8,17))*(1-.07*ring(d,6,15))*(t>T.drop&&d<0?1-.16*cl((t-T.drop)/.3):1)*kf(t,[[T.land,.84],[T.land+.1,1.05,'o'],[T.land+.3,1],[T.strain,1],[T.pop-.04,.9],[T.pop+.06,1.05,'o'],[T.pop+.3,1]].map(k=>t<T.land?[0,1]:k)),
    scale:(f,i)=>f.last?(pp<0?0:Math.max(0,spring(pp,6.5,19))*1.13):lerp(.74,1,spring(u-Math.abs(f.a)*.0007,9,19))});
  backShade();
  const glow=t<T.drop+.12?1:0,peek=kf(t,[[T.peek,0],[T.peek+.1,1,'b'],[T.strain,1],[T.strain+.06,0]]);
  const happy=pp>0,wink=0;
  bird({...POSE,t,glow,neck:kf(t,[[T.burst,.5],[T.burst+.14,1.08,'o'],[T.drop,1],[T.land,.9],[T.strain,1],[T.pop-.04,.72],[T.pop+.08,1.16,'b'],[T.pop+.4,1]]),
    wing:kf(t,[[T.burst,.4],[T.burst+.12,1.06,'o'],[T.drop,.96],[T.land,.55],[T.land+.16,0,'b'],[T.strain,0],[T.pop-.03,.16],[T.pop+.1,.62,'b'],[T.rise+.1,.5],[T.rise+.4,0]]),
    crest:kf(t,[[T.burst,.4],[T.burst+.15,1.3,'b'],[T.drop,1.1],[T.land+.05,.8],[T.land+.25,1,'b'],[T.pop-.05,.72],[T.pop+.1,1.28,'b'],[T.pop+.4,1]]),
    crestSway:26*ring(d,5,18)+22*ring(pp,4,17)+7*ring(t-T.peek,5,24)+2.5*Math.sin(t*2.6),
    tilt:kf(t,[[T.land+.1,0],[T.land+.35,-.16],[T.peek,-.16],[T.peek+.16,.24,'b'],[T.strain,.24],[T.strain+.1,0],[T.pop,0],[T.pop+.2,.12],[T.rise+.5,-.14],[7.85,-.14],[8.05,.1]])+.03*Math.sin(t*1.7),
    beak:glow?1:kf(t,[[T.pop-.02,0],[T.pop+.06,1,'o'],[T.rise+.2,.8],[T.rise+.4,0]]),
    eyeR:t>T.rise?kf(t,[[7.60,0],[7.70,1,'b'],[8.60,1],[8.68,0]]):peek,eyeL:peek*.42,look:kf(t,[[T.peek+.1,-.2],[T.peek+.22,1],[8.30,1],[8.40,0]]),lookY:kf(t,[[T.peek+.1,0],[T.peek+.22,-.8],[8.30,-.8],[8.40,0]]),brow:peek>.5?1:0,
    lid:t>=T.strain&&pp<0?-1:happy&&t<T.rise+.35?1:0,kick:glow?Math.sin(t*9)*.6:0});
  g.restore();
  shell(t);
  // glint travelling on the hundredth feather
  if(pp>.12){const q=(GAP+3)*Math.PI/180,x=GX+Math.sin(q)*395*s,y=cy+88*s-Math.cos(q)*395*s-10;g.fillStyle='#fff';star(x+26,y-26,62*kf(t,[[T.pop+.12,0],[T.pop+.28,1,'b'],[T.pop+.62,0]]),pp*1.6);star(x+30,y-30,46*kf(t,[[7.95,0],[8.13,1,'b'],[8.50,0]]),(t-7.95)*1.6)}
}
// ---------- player
// ---------- loop. Reduced motion holds the finished frame; ?t=8 shows one still frame (used for the poster)
const hole=document.getElementById('hole'),still=new URLSearchParams(location.search).get('t');
let t=0,last=0;
const paint=()=>{const r=Math.min(2,devicePixelRatio||1),W=hole.clientWidth,H=hole.clientHeight,w=Math.round(W*r),h=Math.round(H*r);if(!w||!h)return;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}draw(t,W,H,r)};
const loop=n=>{t=(t+Math.min(.05,(n-last)/1000))%DUR;last=n;paint();requestAnimationFrame(loop)};
document.fonts.load('800 40px Peck').finally(()=>{
  if(still!==null||matchMedia('(prefers-reduced-motion:reduce)').matches){t=still!==null?+still:8.15;paint();addEventListener('resize',paint)}
  else requestAnimationFrame(n=>{last=n;loop(n)});
});
}
