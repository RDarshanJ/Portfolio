{
const $ = id => document.getElementById(id), F = PITH_FRUIT, G = PITH_GLSL;
const phone = $('phone'), cv = $('gl'), ui = $('ui'), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const DEMO = document.documentElement.classList.contains('demo'); // the self-playing card on the portfolio
const framed = DEMO ? {matches:true} : matchMedia('(min-width:560px) and (min-height:480px)');
const clamp = (x,a=0,b=1) => Math.min(b,Math.max(a,x)), mix = (a,b,t) => a+(b-a)*t, ss = (a,b,x) => { x=clamp((x-a)/(b-a)); return x*x*(3-2*x); };
const rgb = h => [1,3,5].map(i => parseInt(h.slice(i,i+2),16)/255), rnd = (a,b) => a+Math.random()*(b-a);
const gl = cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});

/* ---------- drawing ---------- */
let W=390,H=844,scale=1,dpr=1,quality=1,fbA,fbB;
function prog(v,f){ const p=gl.createProgram(); for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){ const o=gl.createShader(t); gl.shaderSource(o,s); gl.compileShader(o); if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); gl.attachShader(p,o); }
  gl.bindAttribLocation(p,0,'a'); gl.linkProgram(p); const u={}; for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){ const k=gl.getActiveUniform(p,i).name; u[k]=gl.getUniformLocation(p,k); } return {p,u}; }
function target(w,h){ const t=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D,k,v);
  const f=gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER,f); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0); return {t,f}; }
function texFrom(c,old){ const t=old||gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE); return t; }
let P={},vaoQ,vaoS,inst,wordT,atlasT; const MAXS=64, idata=new Float32Array(MAXS*8);

function initGL(){
  P.scene=prog(G.VERT,G.SCENE); P.comp=prog(G.VERT,G.COMP); P.spr=prog(G.SPRITE_V,G.SPRITE_F);
  const b=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  vaoQ=gl.createVertexArray(); gl.bindVertexArray(vaoQ); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  vaoS=gl.createVertexArray(); gl.bindVertexArray(vaoS); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  inst=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,inst); gl.bufferData(gl.ARRAY_BUFFER,idata.byteLength,gl.DYNAMIC_DRAW);
  for(const l of [1,2]){ gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l,4,gl.FLOAT,false,32,(l-1)*16); gl.vertexAttribDivisor(l,1); }
}
function size(){
  const r=phone.getBoundingClientRect(); scale=r.width/390; H=r.height/scale; dpr=Math.min(devicePixelRatio||1,2)*quality;
  const w=Math.max(2,Math.round(r.width*dpr)),h=Math.max(2,Math.round(r.height*dpr));
  if(cv.width!==w||cv.height!==h||!fbA){ cv.width=w; cv.height=h; for(const f of [fbA,fbB]) if(f){ gl.deleteTexture(f.t); gl.deleteFramebuffer(f.f); } fbA=target(w,h); fbB=target(w,h); }
  ui.style.transform=`scale(${scale})`; ui.style.height=H+'px'; layout();
}
function drawWord(){ const c=document.createElement('canvas'); c.width=1024; c.height=512; const x=c.getContext('2d'); x.font='330px "Young Serif",Georgia,serif'; x.textAlign='center'; x.textBaseline='alphabetic'; x.letterSpacing='-10px'; x.fillText('pith',507,330); wordT=texFrom(c,wordT); }
async function drawAtlas(){ const im=new Image(); im.src=PITH_SPRITES; await im.decode(); const c=document.createElement('canvas'); c.width=1280; c.height=1600; const x=c.getContext('2d'); x.drawImage(im,0,0);
  const say=[['so','good'],['more,','please'],['oh, it\'s','a fig'],['yum.']];
  say.forEach((t,i)=>{ x.save(); x.translate(i*320+160,1440); x.beginPath(); x.ellipse(0,-12,138,96,0,Math.PI*.62,Math.PI*.62+Math.PI*1.93); x.lineTo(-88,128); x.closePath(); x.fillStyle='#fff'; x.strokeStyle='#1a1614'; x.lineWidth=7; x.lineJoin='round'; x.fill(); x.stroke();
    x.fillStyle='#1a1614'; x.font=(t.length>1?76:96)+'px "Gochi Hand",cursive'; x.textAlign='center'; x.textBaseline='middle'; t.forEach((s,k)=>x.fillText(s,0,-10+(k-(t.length-1)/2)*66)); x.restore(); });
  atlasT=texFrom(c); }

const rot=()=>{ const cy=Math.cos(S.yaw),sy=Math.sin(S.yaw),cx=Math.cos(S.pitch),sx=Math.sin(S.pitch),cz=Math.cos(S.roll),sz=Math.sin(S.roll);
  const a=[[cy,0,sy],[0,1,0],[-sy,0,cy]],b=[[1,0,0],[0,cx,-sx],[0,sx,cx]],c=[[cz,-sz,0],[sz,cz,0],[0,0,1]]; const m=(p,q)=>p.map(r=>q[0].map((_,j)=>r.reduce((s,v,k)=>s+v*q[k][j],0))); const r=m(m(a,b),c); return [0,1,2].flatMap(j=>[0,1,2].map(i=>r[i][j])); };

function scene(fb,inside,box){
  const {p,u}=P.scene; gl.bindFramebuffer(gl.FRAMEBUFFER,fb); gl.viewport(0,0,cv.width,cv.height); const px=390/cv.width;
  if(box){ gl.enable(gl.SCISSOR_TEST); gl.scissor(...box); }
  gl.useProgram(p); gl.bindVertexArray(vaoQ); gl.uniform2f(u.uRes,cv.width,cv.height); gl.uniform1f(u.uPx,px); gl.uniform4f(u.uFruit,S.fx.v+S.slide.v,S.fy.v,S.fr.v,S.roll+S.yaw*.12); gl.uniformMatrix3fv(u.uRot,false,rot());
  gl.uniform1i(u.uType,S.type); gl.uniform1i(u.uInside,inside?1:0); gl.uniform3fv(u.uBg,S.bg[0]); gl.uniform3fv(u.uBg2,S.bg[1]); gl.uniform1f(u.uShadow,S.shadow);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,wordT); gl.uniform1i(u.uWord,0); gl.uniform4f(u.uWordBox,35,H*.42-104,320,160); gl.uniform2f(u.uWordA,S.word,S.wordBlur);
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  const n=Math.min(parts.length,MAXS); if(n&&atlasT){ gl.useProgram(P.spr.p); gl.bindVertexArray(vaoS); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA); gl.uniform2f(P.spr.u.uView,390,H); gl.bindTexture(gl.TEXTURE_2D,atlasT); gl.uniform1i(P.spr.u.uT,0); gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n); gl.disable(gl.BLEND); }
  gl.disable(gl.SCISSOR_TEST);
}
function draw(){
  const n=Math.min(parts.length,MAXS); if(n){ parts.slice(0,n).forEach((q,i)=>idata.set([q.x,q.y,q.s*q.g,q.r,q.c,q.a,q.b,1],i*8)); gl.bindBuffer(gl.ARRAY_BUFFER,inst); gl.bufferSubData(gl.ARRAY_BUFFER,0,idata.subarray(0,n*8)); }
  scene(fbA.f,false);
  const k=cv.width/390,L=S.lens,r=L.r.v+4; if(S.xray>.001&&S.lensA>.01){ const x0=clamp(Math.floor((L.x.v-r)*k),0,cv.width),x1=clamp(Math.ceil((L.x.v+r)*k),0,cv.width),y0=clamp(Math.floor(cv.height-(L.y.v+r)*k),0,cv.height),y1=clamp(Math.ceil(cv.height-(L.y.v-r)*k),0,cv.height); if(x1>x0&&y1>y0) scene(fbB.f,true,[x0,y0,x1-x0,y1-y0]); }
  const {p,u}=P.comp; gl.bindFramebuffer(gl.FRAMEBUFFER,null); gl.viewport(0,0,cv.width,cv.height); gl.useProgram(p); gl.bindVertexArray(vaoQ); gl.uniform2f(u.uRes,cv.width,cv.height); gl.uniform1f(u.uPx,1/k);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,fbA.t); gl.uniform1i(u.uA,0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D,fbB.t); gl.uniform1i(u.uB,1); gl.activeTexture(gl.TEXTURE0);
  gl.uniform4f(u.uLens,L.x.v,L.y.v,Math.max(L.r.v,1),S.lensA); gl.uniform4f(u.uOpt,S.xray,S.frost,S.mag,S.t); gl.uniform4f(u.uGlow,S.wave,S.edge,framed.matches?53:44,0); gl.uniform3fv(u.uC1,S.glow[0]); gl.uniform3fv(u.uC2,S.glow[1]); gl.uniform3fv(u.uC3,S.glow[2]);
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
}
function thumbs(){ const keep={...S},w=cv.width,h=cv.height,oH=H; cv.width=cv.height=168; H=390; const kp=parts; parts=[]; Object.assign(S,{fx:{v:195},fy:{v:195},fr:{v:194},slide:{v:0},word:0,shadow:0,yaw:0,roll:0});
  F.forEach((f,i)=>{ S.type=i; scene(null,true); const c=$('rail').children[i].firstChild; c.width=c.height=168; c.getContext('2d').drawImage(cv,0,0); }); Object.assign(S,keep); parts=kp; H=oH; cv.width=w; cv.height=h; }

/* ---------- state ---------- */
const sv=v=>({v,d:0,to:v}); const spring=(o,k,c,dt)=>{ o.d+=((o.to-o.v)*k-o.d*c)*dt; o.v+=o.d*dt; }; const setv=(o,v)=>{ o.v=o.to=v; o.d=0; };
const S={mode:'home',t:0,type:0,fx:sv(195),fy:sv(844),fr:sv(228),slide:sv(0),lens:{x:sv(195),y:sv(844),r:sv(240)},lift:sv(0),lensA:1,xray:0,frost:0,mag:.9,word:1,wordBlur:0,yaw:.4,pitch:.25,roll:0,spin:.09,shadow:0,wave:0,edge:0,glow:F[0].glow.map(rgb),bg:F[0].home.map(rgb),sway:0,touched:false,since:0};
let parts=[],drag=null,spawn=0,burst=0,lineAt=0,lineN=0,zone='',swapTo=-1;
const spot=()=>{ const R=Math.min(158,H*.187); return {R,y:Math.max(H*.115+44,92)+R+H*.048-(H<720?H*.03:0)}; };
const dome=()=>S.mode==='home'?{x:195,y:H*.735+228,r:228}:S.mode==='say'?{x:195,y:H*.775+330,r:330}:{x:195,y:spot().y,r:spot().R};
const onFruit=(x,y)=>{ const d=dome(),dx=x-d.x,dy=y-d.y,k=Math.min(1,d.r*.975/(Math.hypot(dx,dy)||1)); S.lens.x.to=d.x+dx*k; S.lens.y.to=d.y+dy*k; };
const btn=()=>({x:195,y:H*.445,r:37});
function layout(){ const q=spot(),f=q.y+q.R; $('name').style.top=Math.max(H*.055,framed.matches?54:22)+'px'; $('note').style.top=f+H*.045+'px'; $('pairs').style.bottom=H*.04+56+H*.035+'px'; const d=dome(); if(S.t===0){ setv(S.fx,d.x); setv(S.fy,d.y); setv(S.fr,d.r); } if(S.mode==='look') onFruit(S.lens.x.to,S.lens.y.to); }

const words=(el,html)=>{ el.className=''; el.innerHTML=html.map((w,i)=>`<span class="w" style="transition-delay:${i*70}ms">${w}${i<html.length-1?' ':''}</span>`).join(''); void el.offsetWidth; };
const LINES=[['from','peel','to','pith'],['one','slice','at','a','time'],['down','to','the','seeds']];
const show=(id,on)=>$(id).classList.toggle('gone',!on);

function home(){ S.mode='home'; parts.forEach(p=>p.die=1); S.type===0||choose(0); show('say',false); show('go',false); $('go').classList.remove('in'); $('look').classList.remove('in'); setTimeout(()=>S.mode==='look'||show('look',false),400); S.lift.to=0; S.lift.d=0; if(S.lift.v<.5)S.lift.v=1; S.xray=0; show('start',true); S.since=S.t; }
function open(){ if(S.mode!=='home')return; S.lift.to=1; show('start',false); }
function say(){ S.mode='say'; const b=btn(); S.lens.x.to=b.x; S.lens.y.to=b.y; S.lens.r.to=b.r; S.wave=1; S.edge=.001; navigator.vibrate?.(12); show('say',true); show('go',true);
  words($('l1'),['Get','to','know']); words($('l2'),['<s>recipes</s>','ingredients']); words($('l3'),LINES[0]);
  [['l1',60],['l2',240],['l3',520]].forEach(([i,t])=>setTimeout(()=>$(i).classList.add('in'),t)); setTimeout(()=>S.mode==='say'&&$('go').classList.add('in'),620); lineN=0; lineAt=S.t+4.6; spawn=S.t+.62; burst=22; }
function look(){ if(S.mode!=='say')return; S.mode='look'; S.since=S.t; S.touched=false; navigator.vibrate?.(12); parts.forEach((p,i)=>p.suck=S.t+i*.008); for(const i of ['l1','l2','l3'])$(i).classList.remove('in'); $('go').classList.remove('in'); setTimeout(()=>{ if(S.mode==='look'){ show('say',false); show('go',false); } },450);
  fill(); show('look',true); setTimeout(()=>S.mode==='look'&&$('look').classList.add('in'),700); S.spin=2.2; }
function fill(){ const f=F[S.next??S.type]; $('name').textContent=f.name; $('pairs').innerHTML='<b>Goes with</b> '+f.pairs.join(', ').toLowerCase(); [...$('rail').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===(S.next??S.type))); zone=''; }
function choose(i){ if(i===(S.next??S.type))return; const from=S.next??S.type; S.touched=false; S.since=S.t; S.next=i; swapTo=i; S.dir=i>from?1:-1; S.slide.to=-S.dir*360; navigator.vibrate?.(8); if(S.mode==='look'){ for(const k of ['name','note','pairs'])$(k).classList.add('out'); setTimeout(()=>{ fill(); for(const k of ['name','note','pairs'])$(k).classList.remove('out'); },260); [...$('rail').children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i)); } }
function note(){ const d=dome(),q=Math.hypot(S.lens.x.v-d.x,S.lens.y.v-d.y)/d.r,f=F[S.type]; if(swapTo>=0||S.next!=null&&S.next!==S.type)return; const z=!S.learned||q>1.12?null:f.zones.find(z=>q>=z[0])||f.zones.at(-1); const key=z?S.type+z[1]:'none'; if(key===zone)return; const first=!zone; zone=key; const n=$('note'); const set=()=>{ n.children[0].textContent=z?z[1]:'Drag the glass'; n.children[1].textContent=z?z[2]:'Move it from the middle to the edge. Each layer has its own tip.'; n.classList.remove('out'); }; if(first)set(); else { n.classList.add('out'); clearTimeout(note.t); note.t=setTimeout(set,150); } }

/* ---------- stickers ---------- */
let bag=[]; const pick=()=>{ if(!bag.length){ bag=[...Array(20).keys()].sort(()=>Math.random()-.5); } return bag.pop(); };
function pop(boost=1){ if(parts.length>=MAXS-4||!atlasT)return; const c=pick(),bub=c>15||c===13||c===9||c===14; const a=rnd(-.62,.62),v=rnd(150,640)*boost; const L=S.lens;
  parts.push({x:L.x.v+rnd(-8,8),y:L.y.v+rnd(-6,6),vx:Math.sin(a)*v*.95,vy:-Math.cos(a)*v,s:bub?rnd(70,88):c===13?rnd(76,92):rnd(38,82),g:.05,r:bub?rnd(-.25,.25):rnd(-1.2,1.2),vr:bub?rnd(-.2,.2):rnd(-1.5,1.5),c,a:1,b:0,t:0,f:rnd(0,6.3)}); }
function stickers(dt){
  const L=S.lens,top=H*.045;
  if(S.mode==='say'&&S.t>spawn&&!document.hidden){ if(burst>0){ pop(1.05); burst--; spawn=S.t+.055; } else { pop(rnd(.7,1)); spawn=S.t+(still?1.4:.42); } }
  for(const p of parts){ p.t+=dt; p.g+=((p.t>.02?1:0)-p.g)*(1-Math.exp(-dt*7));
    if(p.suck&&S.t>p.suck){ const k=1-Math.exp(-dt*(7+(S.t-p.suck)*30)); p.x+=(L.x.v-p.x)*k; p.y+=(L.y.v-p.y)*k; p.s*=1-k*.75; p.r+=dt*7; if(p.s<5)p.dead=1; continue; }
    if(p.die){ p.a-=dt*3; if(p.a<=0)p.dead=1; }
    const dr=Math.exp(-dt*2.5); p.vx*=dr; p.vy*=dr; p.vr*=Math.exp(-dt*.7); p.vy-=21*dt*2.5; p.vx+=Math.sin(S.t*.7+p.f)*9*dt;
    if(p.t>.5&&!p.suck){ const dx=p.x-L.x.v,dy=p.y-L.y.v,D=Math.hypot(dx,dy)||1,m=L.r.v+p.s*.42; if(D<m){ const f=(m-D)*26*dt; p.vx+=dx/D*f*3+L.x.d*dt*3; p.vy+=dy/D*f*3+L.y.d*dt*3; } }
    p.vx-=Math.max(0,p.x-(390-p.s*.35))*9*dt; p.vx+=Math.max(0,p.s*.35-p.x)*9*dt;
    p.x+=p.vx*dt; p.y+=p.vy*dt; p.r+=p.vr*dt; if(!p.die){ const e=ss(top-10,top+75,p.y); p.a=e; p.b=1-e; if(p.y<-10)p.dead=1; } }
  for(let i=0;i<parts.length;i++)for(let j=i+1;j<parts.length;j++){ const a=parts[i],b=parts[j]; if(a.t<.35||b.t<.35||a.suck||b.suck)continue; const dx=b.x-a.x,dy=b.y-a.y,D=Math.hypot(dx,dy)||1,m=(a.s+b.s)*.46; if(D<m){ const f=(m-D)*4.2*dt; a.vx-=dx/D*f*4; a.vy-=dy/D*f*2.2; b.vx+=dx/D*f*4; b.vy+=dy/D*f*2.2; } }
  parts=parts.filter(p=>!p.dead);
}

/* ---------- each frame ---------- */
function step(dt){
  S.t+=dt; const L=S.lens,d=dome(),e=(a,b,k)=>a+(b-a)*(1-Math.exp(-dt*k)); const dt2=dt/2;
  S.fx.to=d.x; S.fy.to=d.y; S.fr.to=d.r;
  if(!drag||drag.kind!=='lift') for(let i=0;i<2;i++) spring(S.lift,S.lift.to?46:120,S.lift.to?11:17,dt2);
  for(let i=0;i<2;i++){ const k=S.mode==='look'?70:80,c=S.mode==='look'?13.5:16; spring(S.fx,k,c,dt2); spring(S.fy,k,c,dt2); spring(S.fr,k,c,dt2); spring(S.slide,90,swapTo>=0?12:15,dt2); }
  const before=S.slide.v; if(swapTo>=0&&Math.abs(S.slide.v)>300){ S.type=swapTo; swapTo=-1; S.next=null; S.slide.v=S.dir*330; S.slide.d=-S.dir*900; S.slide.to=0; }
  if(S.mode!=='home'||S.slide.to||Math.abs(S.slide.v)>1) S.roll=-S.slide.v/S.fr.v;
  S.spin+=((S.mode==='look'?.12:.075)-S.spin)*(1-Math.exp(-dt*1.6)); if(!still&&!(drag&&drag.kind==='spin')) S.yaw+=S.spin*dt; else if(drag&&drag.kind==='spin'){ S.yaw+=drag.dx; drag.dx=0; }
  if(S.mode==='home'){
    const t=S.lift.v,b=btn(),bob=still||drag?0:Math.max(0,Math.sin((S.t-S.since)*1.25-1.2))**6*.10*ss(1.6,2.6,S.t-S.since)*(S.lift.to?0:1), k=clamp(t+bob,-.06,1.05);
    const sx=drag&&drag.kind==='lift'?(drag.x-195)*.55*ss(.1,.6,k):Math.sin(k*Math.PI)*58*(S.lift.to?1:0); S.sway=e(S.sway,sx,9);
    const idle=still?0:Math.sin(S.t*.8)*3; const R0=d.r*1.045; L.x.v=195+S.sway+idle*(1-k); L.y.v=mix(d.y-2,b.y,Math.pow(Math.max(k,0),1.05)); L.r.v=mix(R0,b.r,1-Math.pow(1-clamp(k),1.45)); L.x.d=L.y.d=L.r.d=0;
    S.xray=ss(.03,.20,k)*(1-ss(.80,.97,k)); S.frost=ss(.72,1,k); S.mag=mix(.93,.86,ss(0,.3,k)); S.word=1-ss(.10,.62,k); S.wordBlur=ss(.05,.62,k); S.edge=e(S.edge,0,5); S.shadow=0;
    $('hint').style.opacity=(1-ss(.02,.16,k))*ss(.3,1.1,S.t-S.since); S.lensA=1;
    if(S.lift.to&&t>.93&&!drag) say();
  } else {
    S.word=e(S.word,0,12); S.wordBlur=1; $('hint').style.opacity=0;
    if(S.mode==='say'){ const b=btn(); if(!drag){ L.x.to=b.x+(still?0:Math.sin(S.t*.6)*5); L.y.to=b.y+(still?0:Math.cos(S.t*.8)*3); } L.r.to=b.r; S.xray=0; S.frost=e(S.frost,1,8); S.mag=.80; S.shadow=0;
      if(S.t>lineAt){ lineAt=S.t+4.2; const l=$('l3'); l.classList.remove('in'); lineN=(lineN+1)%LINES.length; setTimeout(()=>{ if(S.mode==='say'){ words(l,LINES[lineN]); l.classList.add('in'); } },640); } }
    else { L.r.to=Math.min(80,d.r*.51); if(!drag||drag.kind!=='lens'){ if(!S.touched){ L.x.to=195+(still?0:Math.sin((S.t-S.since)*.7)*3); L.y.to=d.y+(still?0:Math.cos((S.t-S.since)*.9)*3); } } S.xray=e(S.xray,1,5); S.frost=e(S.frost,0,6); S.mag=e(S.mag,.86,6); S.shadow=e(S.shadow,1,4); if(S.t-S.since>.3) note(); }
    const k=drag&&drag.kind==='lens'?420:95,c=drag&&drag.kind==='lens'?34:14; for(let i=0;i<2;i++){ spring(L.x,k,c,dt2); spring(L.y,k,c,dt2); spring(L.r,130,13,dt2); }
    S.edge=e(S.edge,S.mode==='say'?ss(150,480,S.wave||900)*.95:0,S.mode==='say'?5:3);
  }
  window.PITH_TICK?.(dt);
  if(S.wave>0){ S.wave+=dt*620; if(S.wave>950)S.wave=0; }
  const f=F[S.next??S.type],bg=(S.mode==='look'?f.bg:F[0].home).map(rgb),gw=f.glow.map(rgb); bg.forEach((v,i)=>v.forEach((x,j)=>S.bg[i][j]=e(S.bg[i][j],x,4.5))); gw.forEach((v,i)=>v.forEach((x,j)=>S.glow[i][j]=e(S.glow[i][j],x,4)));
  stickers(dt);
  const ps=$('plus').style; ps.opacity=S.mode==='home'?ss(.86,1,S.lift.v):1; ps.transform=`translate(${L.x.v}px,${L.y.v}px) scale(${S.mode==='look'?.62:1})`;
  if(!DEMO) document.body.style.background=`rgb(${S.bg[1].map(v=>Math.round(v*255))})`;
}
let last=0,slow=0,seen=0; function frame(now){ const raw=(now-last)/1000; last=now; const dt=clamp(raw,.001,.034); step(dt); draw();
  if(raw<.25){ seen++; slow+=raw>.024?1:0; if(seen>=50){ if(slow>30&&quality>.55&&!window.PITH_FULL){ quality*=.8; size(); } seen=slow=0; } } if(!window.PITH_HOLD) requestAnimationFrame(frame); }

/* ---------- touch, mouse, keys ---------- */
const at=ev=>{ const r=phone.getBoundingClientRect(); return {x:(ev.clientX-r.left)/scale,y:(ev.clientY-r.top)/scale}; };
phone.addEventListener('pointerdown',ev=>{ if(ev.target.closest('button')&&ev.target.id!=='start'||drag)return; const p=at(ev),L=S.lens; let kind;
  if(S.mode==='home')kind=S.lift.to?null:'lift'; else { const near=Math.hypot(p.x-L.x.v,p.y-L.y.v)<L.r.v+16,d=dome(); kind=near?'lens':S.mode==='look'&&Math.hypot(p.x-d.x,p.y-d.y)<d.r+10?'spin':null; }
  if(!kind)return; try{ phone.setPointerCapture(ev.pointerId); }catch{} drag={kind,id:ev.pointerId,x0:p.x,y0:p.y,x:p.x,y:p.y,ox:L.x.v-p.x,oy:L.y.v-p.y,t:performance.now(),v:0,dx:0,base:S.lift.v,moved:0}; if(kind==='lens'&&S.mode==='look')S.touched=true; });
phone.addEventListener('pointermove',ev=>{ if(!drag||ev.pointerId!==drag.id)return; const p=at(ev),now=performance.now(),dy=p.y-drag.y,dx=p.x-drag.x; drag.v=mix(drag.v,dy/Math.max(1,now-drag.t),.5); drag.t=now; drag.moved+=Math.abs(dx)+Math.abs(dy); drag.x=p.x; drag.y=p.y;
  if(drag.kind==='lift'){ const u=(drag.y0-p.y)/(H*.42); S.lift.v=clamp(drag.base+(u<0?u*.12:u),-.05,1); S.lift.d=0; }
  else if(drag.kind==='lens'){ if(S.mode==='look'){ S.learned=true; onFruit(p.x+drag.ox,p.y+drag.oy); } else { S.lens.x.to=clamp(p.x+drag.ox,20,370); S.lens.y.to=clamp(p.y+drag.oy,60,H*.53); } }
  else { drag.dx-=dx/dome().r; S.spin=-dx/dome().r*40; } });
const up=ev=>{ if(!drag||ev.pointerId!==drag.id)return; const g=drag; drag=null; const tap=g.moved<8;
  if(g.kind==='lift'){ if(tap||S.lift.v>.34||g.v<-.45){ S.lift.d=clamp(-g.v*2.4,0,3.5); open(); } else S.lift.to=0; }
  else if(g.kind==='lens'&&S.mode==='say'&&tap){ S.lens.r.d=-260; burst=9; spawn=S.t; navigator.vibrate?.(8); }
  else if(g.kind==='spin') S.spin=clamp(S.spin,-7,7); };
phone.addEventListener('pointerup',up); phone.addEventListener('pointercancel',up);
phone.addEventListener('wheel',ev=>{ if(S.mode==='home'&&Math.abs(ev.deltaY)>12)open(); },{passive:true});
$('start').addEventListener('click',ev=>{ if(ev.detail===0)open(); }); $('go').addEventListener('click',look); $('back').addEventListener('click',home);
addEventListener('keydown',ev=>{ const k=ev.key,d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[k]; if(!d)return; ev.preventDefault(); if(S.mode==='home'&&k==='ArrowUp')open(); else if(S.mode==='look'){ S.touched=true; S.learned=true; onFruit(S.lens.x.to+d[0]*18,S.lens.y.to+d[1]*18); } });

/* ---------- go ---------- */
async function boot(){
  if(!gl&&DEMO){ document.body.innerHTML='<img src="poster.webp" alt="" style="width:100%;height:100%;object-fit:contain">'; return; }
  if(!gl){ const p=document.createElement('p'); p.id='err'; p.textContent='Pith needs WebGL 2. Try an up-to-date Safari or Chrome.'; ui.append(p); return; }
  F.forEach((f,i)=>{ const b=document.createElement('button'); b.setAttribute('aria-label',f.name); b.append(document.createElement('canvas')); b.onclick=()=>choose(i); $('rail').append(b); });
  initGL(); drawWord(); size(); thumbs(); size(); window.PITH={S,step,draw,open,look,choose,home,get parts(){return parts}};
  addEventListener('resize',size); requestAnimationFrame(t=>{ last=t; frame(t); });
  try{ await Promise.race([Promise.all(['330px "Young Serif"','76px "Gochi Hand"'].map(f=>document.fonts.load(f,'pith'))),new Promise(r=>setTimeout(r,2500))]); }catch{} drawWord(); await drawAtlas(); window.PITH_READY?.();
}
cv.addEventListener('webglcontextlost',ev=>ev.preventDefault()); cv.addEventListener('webglcontextrestored',async()=>{ fbA=fbB=wordT=null; initGL(); drawWord(); size(); await drawAtlas(); });
boot();
}
