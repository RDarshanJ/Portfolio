// Draws the turning gears inside the heart's brass ring (used by Hero.astro)
precision highp float;
uniform vec2 res; uniform float ang; uniform sampler2D back;
// Everything below is in the photo's own pixels, so gears land on the real pivots.
const vec2 C=vec2(276.2,381.2);            // window centre
const vec2 LD=vec2(-.55,-.83);             // light comes from the upper left, and never turns
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.5+ns(p*2.1+7.)*.3+ns(p*4.3+3.)*.2;}
// signed distance to a spoked gear: negative inside the metal
float gear(vec2 p,float r,float T,float sp,float a){
  float d=length(p),f=atan(p.y,p.x)-a;
  float t=clamp(cos(f*T)*2.1,-1.,1.);
  float o=(d-(r+t*2.55))*.72;
  if(sp<.5)return o;
  float s=6.2831853/sp,q=mod(f+s*.5,s)-s*.5;
  float across=abs(sin(q))*d, w=mix(8.,4.6,clamp(d/r,0.,1.))*clamp(r/60.,.55,1.25);
  float hole=max(max(d-r*.77,r*.34-d),w-across);
  return max(o,-hole);
}
float steps(float x,float w){return smoothstep(-w,w,x);}
vec4 metal(vec2 p,float r,float T,float sp,float a,float seed,float px){
  float d=gear(p,r,T,sp,a); if(d>1.5)return vec4(0);
  float e=.7;
  vec2 g=vec2(gear(p+vec2(e,0),r,T,sp,a)-gear(p-vec2(e,0),r,T,sp,a),gear(p+vec2(0,e),r,T,sp,a)-gear(p-vec2(0,e),r,T,sp,a));
  float edge=smoothstep(-2.6,-.2,d);
  vec2 n=normalize(g+1e-5)*edge;
  float l=length(p); vec2 u=p/max(l,.001);
  // turned step near the rim and a raised hub
  n+=u*(exp(-pow((l-r*.835)/1.1,2.))*.5-exp(-pow((l-r*.27)/1.5,2.))*.0);
  n+=u*exp(-pow((l-r*.225)/1.5,2.))*.85*step(20.,r);
  float c=cos(a),s=sin(a); vec2 q=vec2(c*p.x+s*p.y,-s*p.x+c*p.y);
  float grime=fb(q*.09+seed*9.), fine=ns(vec2(atan(q.y,q.x)*r*.05,l*2.3)+seed), dots=ns(q*1.3+seed);
  float lit=dot(n,LD);
  // soft fan of light that stays put while the metal turns under it
  float fan=.5+.5*cos(2.*(atan(p.y,p.x)-atan(LD.y,LD.x)));
  float v=.60+lit*.62+fan*.13+(grime-.5)*.34+(fine-.5)*.13+(dots-.5)*.09;
  v-=smoothstep(.62,.8,fb(q*.16+seed*3.))*.13;
  vec3 col=mix(vec3(.20,.13,.045),vec3(.70,.535,.225),smoothstep(.0,.62,v));
  col=mix(col,vec3(.95,.84,.52),smoothstep(.62,1.28,v));
  return vec4(col,smoothstep(px,-px,d));
}
vec4 nut(vec2 p,float r,float a,float px){
  float l=length(p); vec2 u=p/max(l,.001);
  vec3 brass=mix(vec3(.20,.13,.05),vec3(.80,.64,.30),.45-.5*dot(-u,LD)*-1.*smoothstep(r*.45,r,l)+.1);
  float m=smoothstep(px,-px,l-r);
  float sr=r*.58, k=smoothstep(px,-px,l-sr);
  vec3 st=mix(vec3(.20,.18,.16),vec3(.86,.83,.78),clamp(.45+.6*dot(u,LD)*smoothstep(sr*.3,sr,l)+.18*(1.-l/sr),0.,1.));
  float c=cos(a),s=sin(a); float sl=abs(-s*p.x+c*p.y);
  st*=mix(.32,1.,smoothstep(.7,1.5,sl));
  brass*=1.-.55*smoothstep(3.,0.,abs(l-sr-1.));
  return vec4(mix(brass,st,k),m);
}
vec3 over(vec3 b,vec4 t){return mix(b,t.rgb,t.a);}
float shade(float d,float w){return 1.-.72*smoothstep(w,-w*.6,d);}
void main(){
  vec2 uv=gl_FragCoord.xy/res; uv.y=1.-uv.y;
  vec2 P=vec2(125.,212.)+uv*vec2(304.,340.);
  float px=.75*304./res.x;
  // tilted ellipse of the brass ring
  vec2 e=P-C; float t=-.0487; e=vec2(cos(t)*e.x+sin(t)*e.y,-sin(t)*e.x+cos(t)*e.y);
  float k=length(e/vec2(145.7,163.9)); float din=(1.-k)*150.;
  float A=smoothstep(0.,1.6,din-.4); if(A<=0.){gl_FragColor=vec4(0);return;}

  vec2 a=vec2(365.,447.),b=vec2(267.,385.),c=vec2(160.,420.),d=vec2(209.,483.),g=vec2(275.,537.2),f=vec2(322.,300.);
  float r1=92.5,r2=57.5,r3=55.,r4=25.,r5=35.;
  float wa=ang, T1=37.,T2=23.,T3=22.,T4=10.,T5=14.;
  // each gear's angle is solved from its neighbour, so a tooth always meets a gap
  float al=atan(g.y-a.y,g.x-a.x); float we=al+3.14159265-(3.14159265-T1*(al-wa))/T5;
  float wb=-wa*T1/T2+.12;
  al=atan(c.y-b.y,c.x-b.x); float wc=al+3.14159265-(3.14159265-T2*(al-wb))/T3;
  al=atan(d.y-c.y,d.x-c.x); float wd=al+3.14159265-(3.14159265-T3*(al-wc))/T4;
  float wf=wa*.32;

  vec3 col=texture2D(back,(P-vec2(85.,170.))/vec2(380.,420.)).rgb*vec3(.42,.36,.30);
  // mainspring, breathing slightly tighter as it winds
  vec2 sp=P-vec2(360.,318.); float sl=length(sp),sa=atan(sp.y,sp.x);
  float coil=abs(fract(sl/5.2-sa/6.2831853+ang*.05)-.5)*2.;
  float sm=smoothstep(58.,54.,sl)*smoothstep(5.,9.,sl);
  col=mix(col,mix(vec3(.07,.055,.04),vec3(.66,.60,.52)*(.62+.5*dot(normalize(sp),-LD)*-1.),smoothstep(.45,.05,coil)),sm*.85);

  vec2 L=vec2(3.,5.);
  vec2 bg=vec2(214.,300.);
  vec4 m=metal(P-bg,70.,28.,6.,-wf*1.6,.7,px); m.rgb*=.40; col=over(col,m);
  m=metal(P-vec2(330.,500.),64.,26.,5.,wf*2.,.2,px); m.rgb*=.44; col=over(col,m);

  float s=shade(gear(P-b-L*1.5,r2,T2,5.,wb),6.)*shade(gear(P-c-L*1.5,r3,T3,5.,wc),6.);
  col*=s;
  m=metal(P-c,r3,T3,5.,wc,.31,px); m.rgb*=.93; col=over(col,m);
  m=metal(P-b,r2,T2,5.,wb,.55,px); m.rgb*=.95; col=over(col,m);
  m=nut(P-c,10.5,wc,px); col*=shade(length(P-c-L*.7)-10.5,3.); col=over(col,m);
  col*=shade(gear(P-d-L,r4,T4,0.,wd),4.);
  m=metal(P-d,r4,T4,0.,wd,.83,px); col=over(col,m);
  col*=shade(length(P-d-L*.7)-10.,3.); col=over(col,nut(P-d,10.,wd,px));
  col*=shade(gear(P-a-L*1.8,r1,T1,5.,wa),8.)*shade(gear(P-g-L*1.4,r5,T5,0.,we),6.);
  m=metal(P-g,r5,T5,0.,we,.12,px); col=over(col,m); col=over(col,nut(P-g,9.,we,px));
  m=metal(P-a,r1,T1,5.,wa,.44,px); m.rgb*=1.05; col=over(col,m);
  col*=shade(length(P-a-L*1.1)-19.,4.); 
  m=metal(P-a,16.5,0.,0.,0.,.9,px); col=over(col,m);
  col*=shade(length(P-a-L*.7)-13.,3.); col=over(col,nut(P-a,13.,wa,px));

  // the ring throws a shadow in from the upper left
  float up=clamp(dot(normalize(e),LD),0.,1.);
  col*=mix(1.,smoothstep(-6.,mix(14.,46.,up),din),.82);
  col*=mix(.93,1.05,ns(P*1.7));
  gl_FragColor=vec4(col*A,A);
}
