/* Light on water behind the mockups, over each panel's own color from panels.css: homepage tiles and the colored panels in the case studies.
   One WebGL canvas draws every panel in turn, so a page never needs more than one. Without WebGL the plain color shows.
   The light is softer behind words, so white text stays easy to read. */
(()=>{'use strict';const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}',FS=`precision highp float;uniform vec2 R,C,B;uniform vec4 X;uniform float T,Q,S,L;uniform vec3 K;uniform vec3 P[4];
float h1(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float box(vec2 p){vec2 q=abs(p-C)-B+Q;return length(max(q,0.))+min(max(q.x,q.y),0.)-Q;}
float hgt(vec2 p){float w=(n(p/150.+T*.05)-.5)*34.+(n(p/60.-T*.06)-.5)*9.,d=box(p)+w,h=0.;
 {vec2 q=p/118.;float a=0.;for(int i=0;i<3;i++){float f=float(i);q+=vec2(sin(q.y*1.35+T*.22+f*1.7),cos(q.x*1.2-T*.19+f*2.3))*.62;a+=sin(q.x+q.y*.8+f)*.5;}h+=a*2.5;}
 float g=d-L*150.;h+=2.6*sin(g/15.)*exp(-g*g/5200.)*exp(-L*.75)*step(0.,L);
 for(int i=0;i<4;i++){float s=P[i].z;if(s>=0.){float r=length(p-P[i].xy)-s*125.;h+=1.5*sin(r/11.)*exp(-r*r/1500.)*exp(-s*1.5);}}
 return h;}
float caus(vec2 p){vec2 q=mod(p/235.*6.2832,6.2832)-250.,i=q;float c=1.,I=.0062,t=T*.32+7.;for(int k=0;k<4;k++){float u=t*(1.-3.5/float(k+1));i=q+vec2(cos(u-i.x)+sin(u+i.y),sin(u-i.y)+cos(u+i.x));c+=1./length(vec2(q.x/(sin(i.x+u)/I),q.y/(cos(i.y+u)/I)));}c=1.17-pow(c/4.,1.4);return clamp(pow(abs(c),8.),0.,1.);}
void main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/S;float e=1.6,h=hgt(p);vec2 g=vec2(hgt(p+vec2(e,0.))-h,hgt(p+vec2(0.,e))-h)/e;float l=dot(g,normalize(vec2(-.55,-.83)));
 float k=4.;float up=clamp(l*k,0.,1.),dn=clamp(-l*k,0.,1.);vec3 c=K;c=mix(c,K+vec3(.20,.24,.24),up);c=mix(c,K*.60,dn*.85);{vec2 w=p+vec2(n(p/170.+T*.04),n(p/170.+9.-T*.04))*60.;vec2 z=abs(p-X.xy)-X.zw;float v=caus(w)*mix(.3,1.,X.z<=0.?1.:smoothstep(-10.,70.,length(max(z,0.))+min(max(z.x,z.y),0.)));c=mix(c,K+vec3(.24,.30,.29),v*.62);c*=.95;}c+=(h1(gl_FragCoord.xy)-.5)/255.;gl_FragColor=vec4(c,1.);}`;
const gc=document.createElement('canvas'),gl=gc.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});if(!gl)return;
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);gl.attachShader(pr,o)},pr=gl.createProgram();sh(gl.VERTEX_SHADER,VS);sh(gl.FRAGMENT_SHADER,FS);gl.bindAttribLocation(pr,0,'a');gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const u={};'R C B X T Q S L K P'.split(' ').forEach(k=>u[k]=gl.getUniformLocation(pr,k));
const all=[];let dead=false;gc.addEventListener('webglcontextlost',()=>{dead=true;all.forEach(o=>o.cv.remove())});
/* target: the mockup that makes waves when it lands; quiet: words that sit on the color */
function panel(tile,color,target,round,quiet){const cv=document.createElement('canvas'),cx=cv.getContext('2d',{alpha:false});cv.setAttribute('aria-hidden','true');cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;max-width:none;margin:0;border-radius:inherit;z-index:-1;pointer-events:none;opacity:0;transition:opacity .6s';
tile.style.isolation='isolate';if(getComputedStyle(tile).position=='static')tile.style.position='relative';tile.append(cv);
const K=color.match(/[\d.]+/g).slice(0,3).map(v=>v/255),drops=[],o={cv,tile,seen:false,land:-1,t:Math.random()*40};let w=0,h=0,s=1,C=[0,0],B=[0,0],Q=0,X=[0,0,0,0];
o.size=()=>{const r=tile.getBoundingClientRect();if(!r.width||!r.height)return;s=Math.min(1.5,devicePixelRatio||1,Math.max(.75,Math.sqrt(1e6/(r.width*r.height))));w=cv.width=Math.round(r.width*s);h=cv.height=Math.round(r.height*s);
const at=e=>{const b=e.getBoundingClientRect();return[b.left-r.left+b.width/2,b.top-r.top+b.height/2,b.width/2,b.height/2]};if(target){const b=at(target);C=[b[0],b[1]];B=[b[2],b[3]];Q=round||b[2]*.3}if(quiet)X=at(quiet)};
o.draw=now=>{if(dead||!w)return;if(gc.width<w)gc.width=w;if(gc.height<h)gc.height=h;gl.viewport(0,0,w,h);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,w,h);gl.uniform2f(u.R,w,h);gl.uniform1f(u.S,s);gl.uniform2f(u.C,...C);gl.uniform2f(u.B,...B);gl.uniform1f(u.Q,Q);gl.uniform4f(u.X,...X);gl.uniform3f(u.K,...K);gl.uniform1f(u.T,o.t);gl.uniform1f(u.L,o.land<0?-1:(now-o.land)/1000);
const f=new Float32Array(12).fill(-1);drops.forEach((d,i)=>{const a=(now-d.t)/1000;f.set([d.x,d.y,a>3?-1:a],i*3)});gl.uniform3fv(u.P,f);gl.drawArrays(gl.TRIANGLES,0,3);cx.drawImage(gc,0,gc.height-h,w,h,0,0,w,h)};
const again=()=>{o.size();o.draw(performance.now())};again();cv.style.opacity=1;const ro=new ResizeObserver(again);ro.observe(tile);if(quiet)ro.observe(quiet);new IntersectionObserver(e=>o.seen=e[e.length-1].isIntersecting).observe(tile);
let lx=-99,ly=-99,lt=0;if(!RM)tile.addEventListener('pointermove',e=>{const r=tile.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;if(Math.hypot(x-lx,y-ly)<46||e.timeStamp-lt<170)return;lx=x;ly=y;lt=e.timeStamp;drops.push({x,y,t:performance.now()});if(drops.length>4)drops.shift()});all.push(o);return o}
const start=()=>{const slot=document.querySelector('#slot');let care;
if(slot){const bg=t=>getComputedStyle(t,'::before').backgroundColor,a=slot.closest('.t-ph'),b=document.querySelector('.t-ph.asu');care=panel(a,bg(a),slot);panel(b,bg(b),b.querySelector('.brow'),14);const c=document.querySelector('.t-ph.pause');if(c)panel(c,bg(c))}
else document.querySelectorAll('.p-care :is(.stage2,.ledger,.final),.p-asu :is(.stage2,.pair,.prow,.final),.p-pause :is(.stage2,.ledger,.final)').forEach(t=>panel(t,getComputedStyle(t).backgroundColor,null,0,t.querySelector(':scope > :is(.tx,.pcap,.lstats)')));
if(RM)return;
/* when the phone arrives, the water gives way */
const dev=()=>document.querySelector('#fly .dev');let near=true,last=0;const tick=t=>{if(dead)return;const dt=t-last;if(dt>30){last=t;for(const o of all)if(o.seen){o.t+=Math.min(.06,dt/1000);if(o==care&&dev()){const a=dev().getBoundingClientRect(),b=slot.getBoundingClientRect(),d=Math.abs(a.top-b.top)+Math.abs(a.left-b.left);if(d<7&&!near){near=true;o.land=t}else if(d>60)near=false}o.draw(t)}}requestAnimationFrame(tick)};requestAnimationFrame(tick)};
document.fonts.ready.then(()=>setTimeout(start,250))})()
