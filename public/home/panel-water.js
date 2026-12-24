/* Light on water behind the homepage mockups, in each panel's own color. Without WebGL the plain color from panels.css shows. */
{const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}',FS=`precision highp float;uniform vec2 R,C,B;uniform float T,Q,S,L;uniform vec3 K;uniform vec3 P[4];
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
 float k=4.;float up=clamp(l*k,0.,1.),dn=clamp(-l*k,0.,1.);vec3 c=K;c=mix(c,K+vec3(.20,.24,.24),up);c=mix(c,K*.60,dn*.85);{vec2 w=p+vec2(n(p/170.+T*.04),n(p/170.+9.-T*.04))*60.;float v=caus(w);c=mix(c,K+vec3(.24,.30,.29),v*.62);c*=.95;}c+=(h1(gl_FragCoord.xy)-.5)/255.;gl_FragColor=vec4(c,1.);}`;
const all=[];function panel(tile,target,round){const cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;opacity:0;transition:opacity .6s';const gl=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});if(!gl)return;
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o},pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(pr,'a'),2,gl.FLOAT,false,0,0);
const U=k=>gl.getUniformLocation(pr,k),u={};'R C B T Q S L K P'.split(' ').forEach(k=>u[k]=U(k));tile.append(cv);cv.addEventListener('webglcontextlost',()=>cv.style.display='none');
const col=getComputedStyle(tile,'::before').backgroundColor.match(/[\d.]+/g).slice(0,3).map(v=>v/255),drops=[],o={tile,seen:false,land:-1,drops,t:Math.random()*40};
o.size=()=>{const r=tile.getBoundingClientRect(),b=target().getBoundingClientRect(),s=Math.min(1.5,devicePixelRatio||1);cv.width=Math.round(r.width*s);cv.height=Math.round(r.height*s);gl.viewport(0,0,cv.width,cv.height);gl.uniform2f(u.R,cv.width,cv.height);gl.uniform1f(u.S,s);gl.uniform2f(u.C,b.left-r.left+b.width/2,b.top-r.top+b.height/2);gl.uniform2f(u.B,b.width/2,b.height/2);gl.uniform1f(u.Q,round(b));gl.uniform3f(u.K,...col)};
o.draw=now=>{gl.uniform1f(u.T,o.t);gl.uniform1f(u.L,o.land<0?-1:(now-o.land)/1000);const f=new Float32Array(12).fill(-1);drops.forEach((d,i)=>{const s=(now-d.t)/1000;f.set([d.x,d.y,s>3?-1:s],i*3)});gl.uniform3fv(u.P,f);gl.drawArrays(gl.TRIANGLES,0,3)};
o.size();o.draw(0);cv.style.opacity=1;new ResizeObserver(()=>{o.size();o.draw(performance.now())}).observe(tile);new IntersectionObserver(e=>o.seen=e[0].isIntersecting).observe(tile);
let lx=-99,ly=-99,lt=0;tile.addEventListener('pointermove',e=>{const r=tile.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;if(Math.hypot(x-lx,y-ly)<46||e.timeStamp-lt<170)return;lx=x;ly=y;lt=e.timeStamp;drops.push({x,y,t:performance.now()});if(drops.length>4)drops.shift()});all.push(o);return o}
{const start=()=>{const slot=document.querySelector('#slot'),care=panel(slot.closest('.t-ph'),()=>slot,b=>b.width*.15);panel(document.querySelector('.t-ph.asu'),()=>document.querySelector('.asu .brow'),()=>14);if(RM)return;
/* when the phone arrives, the water gives way */
const dev=()=>document.querySelector('#fly .dev');let near=true,last=0;const tick=t=>{const dt=t-last;if(dt>30){last=t;for(const o of all)if(o.seen){o.t+=Math.min(.06,dt/1000);if(o==care&&dev()){const a=dev().getBoundingClientRect(),b=slot.getBoundingClientRect(),d=Math.abs(a.top-b.top)+Math.abs(a.left-b.left);if(d<7&&!near){near=true;o.land=t}else if(d>60)near=false}o.draw(t)}}requestAnimationFrame(tick)};requestAnimationFrame(tick)};
document.fonts.ready.then(()=>setTimeout(start,250))}}
