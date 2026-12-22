// All fruit, glass and light is drawn here. No images are used in this file.
window.PITH_GLSL = (() => {
const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`;

const NOISE = `
uvec3 pcg(uvec3 v){ v=v*1664525u+1013904223u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; v^=v>>16u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; return v; }
vec3 h3(vec3 p){ return vec3(pcg(uvec3(ivec3(p)+4096)))/4294967295.; }
float vn(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  #define VH(X,Y,Z) h3(i+vec3(X,Y,Z)).x
  return mix(mix(mix(VH(0,0,0),VH(1,0,0),f.x),mix(VH(0,1,0),VH(1,1,0),f.x),f.y),mix(mix(VH(0,0,1),VH(1,0,1),f.x),mix(VH(0,1,1),VH(1,1,1),f.x),f.y),f.z); }
float fbm(vec3 p){ return vn(p)*.55+vn(p*2.1+7.)*.3+vn(p*4.3+19.)*.15; }
`;

const FRUIT = NOISE + `
// pores: sum of soft pits, with its gradient worked out exactly so the bumps stay crisp
void pores(vec3 x,float k,out float h,out vec3 g){ h=0.; g=vec3(0.); vec3 b=floor(x);
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)for(int l=-1;l<=1;l++){ vec3 c=b+vec3(i,j,l); vec3 r=h3(c);
    vec3 d=x-(c+.15+.7*r); float e=exp(-k*dot(d,d)); h+=e; g+=-2.*k*d*e; } }

vec3 skin(int t,vec2 u,mat3 R,vec3 bounce){
  float z=sqrt(max(1.-dot(u,u),0.)); vec3 n=vec3(u,z),q=R*n; float h=0.; vec3 g=vec3(0.),base; float gloss=1.,amt=0.;
  float m=fbm(q*3.);
  if(t==0||t==1){ float F=t==0?21.:25.; pores(q*F,6.5,h,g); amt=t==0?.105:.075;
    float s=vn(q*F*2.3);
    base=t==0?mix(vec3(.98,.44,.01),vec3(1.,.57,.05),smoothstep(.2,.8,m)):mix(vec3(.40,.60,.08),vec3(.60,.76,.17),smoothstep(.2,.8,m));
    base*=1.-.09*min(h,1.1)+.05*(s-.5); }
  else if(t==2){ vec3 f=q*vec3(70.,16.,70.); float a=vn(f),b=vn(f*1.9+3.); base=mix(vec3(.36,.24,.09),vec3(.76,.57,.29),a*.55+b*.25+m*.35);
    g=vec3(a-.5,(b-.5)*.4,.5-a)*2.2; amt=.22; gloss=.10; }
  else if(t==3){ float a=atan(q.z,q.x); float w=fbm(vec3(q.x*2.6,q.y*7.,q.z*2.6))*3.2+(vn(q*vec3(13.,26.,13.))-.5)*1.1; float s=sin(a*8.+w);
    float k=smoothstep(-.12,.28,s+.25*(vn(q*30.)-.5)); base=mix(vec3(.055,.24,.09),vec3(.53,.72,.33),k); base*=.86+.28*vn(q*vec3(24.,60.,24.)); gloss=1.25; pores(q*14.,3.,h,g); amt=.012; }
  else { base=mix(vec3(.70,.06,.11),vec3(.88,.22,.19),smoothstep(.15,.9,m)); base=mix(base,vec3(.96,.62,.36),smoothstep(.62,.9,vn(q*5.+3.))*.35);
    base*=1.-.16*smoothstep(.70,.9,vn(q*40.)); pores(q*7.,2.4,h,g); amt=.05; gloss=.75; }
  g=g*R; amt*=smoothstep(.0,.45,z);
  vec3 N=normalize(n+amt*(g-n*dot(g,n)));
  vec3 L=normalize(vec3(-.42,.66,.62)); float d=.5+.5*dot(N,L); d*=d;
  vec3 c=base*(.34+.92*d); c+=base*base*.24*(1.-d);                       // warm light through the skin
  c+=base*bounce*.22*smoothstep(.2,-1.,N.y);
  vec3 r=reflect(vec3(0,0,-1),N); float s=max(dot(r,L),0.);
  c+=gloss*(vec3(1.,.97,.9)*(pow(s,9.)*.20+pow(s,60.)*.62));
  float fr=pow(1.-z,3.2); c+=fr*mix(vec3(.9,.5,.2)*base,vec3(1.,.93,.78),.45)*(.30+.5*smoothstep(-.4,1.,u.x))*max(gloss,.5);
  return c; }

float vor(vec2 p,out vec2 cell,out vec2 id){ vec2 b=floor(p); float a=9.,c=9.; 
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ vec2 g=b+vec2(i,j); vec2 o=h3(vec3(g,7.)).xy; vec2 d=g+.1+.8*o-p; float e=dot(d,d); if(e<a){c=a;a=e;cell=d;id=g;}else if(e<c)c=e; }
  return sqrt(c)-sqrt(a); }
float smin(float a,float b,float k){ float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }
// ring of seeds; returns coverage, glint in g
float seeds(float r,float a,float M,float r0,float jit,vec2 sz,float sd,out float gl){ float k=a/6.2831853*M; float i=floor(k); vec3 h=h3(vec3(mod(i,M),sd,3.));
  float x=(k-i-.5-(h.x-.5)*.5)*6.2831853/M*r; float y=r-(r0+(h.y-.5)*jit); float w=sz.x*(1.-.45*clamp(-y/sz.y,-1.,1.)*-1.); w=sz.x*(1.+.4*clamp(y/sz.y,-1.,1.));
  float e=length(vec2(x/w,y/sz.y)); gl=smoothstep(.5,.0,length(vec2((x+w*.3)/w,(y-sz.y*.3)/sz.y))); return smoothstep(1.,.84,e)*step(.12,h.z); }

vec3 flesh(int t,vec2 u,float turn){
  float r=length(u),a=atan(u.y,u.x)+turn; vec2 dir=vec2(cos(a),sin(a)); vec2 v=dir*r; vec3 c; float wet=0.;
  if(t==0||t==1){
    vec3 deep=t==0?vec3(.93,.34,.00):vec3(.42,.62,.06), lite=t==0?vec3(1.,.70,.16):vec3(.80,.90,.40), pith=t==0?vec3(1.,.93,.80):vec3(.95,.98,.82), rind=t==0?vec3(.97,.50,.03):vec3(.30,.55,.08);
    float N=t==0?10.:9., O=t==0?.865:.915; float w=6.2831853/N; float k=(a+(vn(vec3(dir*1.6,2.))-.5)*.5)/w; float s=fract(k),id=mod(floor(k),N); vec3 hh=h3(vec3(id,t,5.));
    float dm=min(s,1.-s)*w*r; float edge=smin(dm-.012,(O-.012*hh.x)-r,.07); edge=smin(edge,(r-.075-.02*hh.y),.03);
    vec2 cell,ci; float x=(s-.5)*w*r; float e=vor(vec2(x*19.+id*31.,r*6.2+x*x*9.+hh.z*9.),cell,ci); vec3 ch=h3(vec3(ci,id+9.));
    vec3 pulp=mix(deep,lite,.22+.42*ch.x+.25*smoothstep(.2,.9,r)); pulp=mix(lite*1.04,pulp,smoothstep(.0,.16,e));
    pulp+=vec3(1.,.95,.8)*smoothstep(.26,.0,length((cell+vec2(.12,-.18))*vec2(1.,.75)))*.30*ch.y;
    pulp=mix(pulp,lite,smoothstep(.05,.0,edge)*.55);
    float P=smoothstep(.002,.013,edge); vec3 pc=pith*(.95+.07*vn(vec3(v*46.,1.))); pc=mix(pc,mix(pith,lite,.35),smoothstep(.09,.0,O-r)*step(r,O)*.6);
    c=mix(pc,pulp,P); c=mix(c,rind*(.92+.2*vn(vec3(v*40.,2.))),smoothstep(t==0?.935:.955,t==0?.962:.972,r)); wet=P; }
  else if(t==2){ float ray=vn(vec3(dir*17.,r*2.))*.6+vn(vec3(dir*34.,r*4.+4.))*.4; float R0=.225+.05*(ray-.5)+.03*dir.x*dir.x;
    c=mix(vec3(.62,.80,.20),vec3(.34,.58,.07),smoothstep(.24,.62,r)); c=mix(c,vec3(.55,.74,.17),smoothstep(.62,.95,r)); c*=.80+.42*ray;
    c=mix(c,vec3(.82,.90,.46),smoothstep(.60,.82,ray)*smoothstep(.75,.3,r)*.7);
    c=mix(vec3(.95,.95,.76)*(.95+.08*vn(vec3(v*30.,4.))),c,smoothstep(R0-.03,R0+.05,r)); float g1,g2,g3; float s1=seeds(r,a,23.,.345,.05,vec2(.016,.034),1.,g1),s2=seeds(r,a+.13,27.,.425,.06,vec2(.016,.034),2.,g2),s3=seeds(r,a+.05,21.,.495,.06,vec2(.014,.030),6.,g3);
    float S=max(s1,max(s2,s3)); c=mix(c,vec3(.075,.05,.045)+.55*(g1*s1+g2*s2+g3*s3),S); c=mix(c,vec3(.44,.31,.13),smoothstep(.965,.98,r)); wet=.8; }
  else if(t==3){ float gr=vn(vec3(v*42.,1.)),f=vn(vec3(dir*9.,r*7.)); c=mix(vec3(.95,.25,.24),vec3(.88,.10,.15),smoothstep(.0,.75,r)); c*=.88+.18*gr+.10*f; c+=vec3(.10,.05,.05)*smoothstep(.62,.9,vn(vec3(v*70.,3.)));
    float g1,g2; float s1=seeds(r,a,11.,.50,.10,vec2(.026,.048),4.,g1),s2=seeds(r,a+.3,15.,.69,.08,vec2(.026,.048),8.,g2);
    c=mix(c,vec3(.10,.045,.04)+.5*(g1*s1+g2*s2),max(s1,s2)); c=mix(c,vec3(.99,.72,.64),smoothstep(.83,.88,r)); c=mix(c,vec3(.93,.97,.80),smoothstep(.87,.905,r)); c=mix(c,vec3(.62,.80,.40),smoothstep(.93,.955,r)); c=mix(c,vec3(.10,.33,.12),smoothstep(.965,.98,r)); wet=.7; }
  else { float w=6.2831853/6.; float k=(a+(vn(vec3(dir*1.5,r*2.+3.))-.5)*.9)/w; float s=fract(k),id=mod(floor(k),6.); float dm=min(s,1.-s)*w*r; float O=.895+.03*(vn(vec3(dir*3.,1.))-.5);
    float edge=smin(smin(dm-.020,O-r,.06),r-.10,.05); vec2 cell,ci; float e=vor(v*8.6+id*13.,cell,ci); vec3 ch=h3(vec3(ci,id)); float D=length(cell);
    vec3 ruby=mix(vec3(.42,.0,.05),vec3(.93,.07,.17),.25+.55*ch.x); vec3 ar=ruby*(1.15-.75*D*D); ar=mix(ar,vec3(1.,.55,.50),smoothstep(.24,.05,D)*.28); ar=mix(vec3(.24,.0,.03),ar,smoothstep(.0,.16,e));
    ar+=smoothstep(.17,.02,length(cell+vec2(.17,-.2)))*.62; ar+=vec3(.9,.2,.25)*smoothstep(.3,.1,length(cell-vec2(.2,-.24)))*.28;
    vec3 mem=vec3(.99,.90,.70)*(.90+.14*vn(vec3(v*22.,2.))); c=mix(mem,ar,smoothstep(.0,.014,edge)); c=mix(c,vec3(.74,.10,.13),smoothstep(.945,.965,r)); wet=1.; }
  c*=1.02-.10*smoothstep(-.6,.9,dot(u,vec2(.5,-.7))); c+=wet*.10*smoothstep(.55,.0,length(u-vec2(-.34,.42))); 
  return c; }
`;

const SCENE = `#version 300 es
precision highp float; precision highp int; out vec4 o;
uniform vec2 uRes; uniform float uPx; uniform vec4 uFruit; /* x y r roll */ uniform mat3 uRot; uniform int uType; uniform bool uInside; uniform vec3 uBg; uniform vec3 uBg2;
uniform sampler2D uWord; uniform vec4 uWordBox; uniform vec2 uWordA; /* alpha blur */ uniform float uShadow;
${FRUIT}
void main(){ vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)*uPx; float H=uRes.y*uPx;
  vec3 c=mix(uBg,uBg2,smoothstep(.0,1.,length((p-vec2(195.,H*.36))/vec2(330.,H*.75))));
  if(uWordA.x>.003){ vec2 w=(p-uWordBox.xy)/uWordBox.zw; if(all(greaterThan(w,vec2(0.)))&&all(lessThan(w,vec2(1.)))){ float a=0.; float l=uWordA.y; 
    for(int i=0;i<12;i++){ float g=float(i)*2.39996; a+=textureLod(uWord,w+vec2(cos(g),sin(g))*sqrt(float(i)/12.)*l*vec2(.035,.09),l*2.6).a; } c=mix(c,vec3(.085,.075,.07),a/12.*uWordA.x); } }
  vec2 d=(p-uFruit.xy)/uFruit.z; 
  if(uShadow>.0){ vec2 s=(p-uFruit.xy-vec2(uFruit.z*.10,uFruit.z*.98))/vec2(uFruit.z*.95,uFruit.z*.24); c*=1.-uShadow*exp(-dot(s,s)*2.2)*vec3(.34,.42,.48); }
  float r=length(d),aa=1.2*uPx/uFruit.z;
  if(r<1.+aa){ vec2 u=vec2(d.x,-d.y); if(r>.9995)u*=.9995/r; vec3 f=uInside?flesh(uType,u,uFruit.w):skin(uType,u,uRot,uBg);
    c=mix(f,c,smoothstep(1.-aa,1.+aa*.5,r)); }
  o=vec4(clamp(c,0.,1.),1.); }`;

const SPRITE_V = `#version 300 es
layout(location=0) in vec2 a; layout(location=1) in vec4 i0; /* x y size rot */ layout(location=2) in vec4 i1; /* cell alpha blur sx */
uniform vec2 uView; out vec2 v; out vec2 f; 
void main(){ vec2 q=a*.5*i0.z; q.x*=i1.w; float c=cos(i0.w),s=sin(i0.w); q=mat2(c,s,-s,c)*q; vec2 p=i0.xy+q; gl_Position=vec4(p.x/uView.x*2.-1.,1.-p.y/uView.y*2.,0.,1.);
  vec2 cell=vec2(mod(i1.x,4.),floor(i1.x/4.)); v=(cell+.5+a*.492)/vec2(4.,5.); f=i1.yz; }`;
const SPRITE_F = `#version 300 es
precision highp float; in vec2 v; in vec2 f; out vec4 o; uniform sampler2D uT; void main(){ o=texture(uT,v,f.y*4.-.35)*f.x; }`;

const COMP = `#version 300 es
precision highp float; precision highp int; out vec4 o;
uniform vec2 uRes; uniform float uPx; uniform sampler2D uA,uB; uniform vec4 uLens; /* x y r alpha */ uniform vec4 uOpt; /* xray frost mag time */ uniform vec4 uGlow; /* wave edge corner - */ uniform vec3 uC1,uC2,uC3;
${NOISE}
vec2 V; vec3 A(vec2 p){ return texture(uA,vec2(p.x,V.y-p.y)/V).rgb; } vec3 B(vec2 p){ return texture(uB,vec2(p.x,V.y-p.y)/V).rgb; }
vec3 S(vec2 p){ return uOpt.x<=.001?A(p):uOpt.x>=.999?B(p):mix(A(p),B(p),uOpt.x); }
vec3 fringe(float a,float t){ float k=.5+.5*sin(a+t); float j=.5+.5*sin(a*2.-t*.7+1.); return mix(mix(uC1,uC2,k),uC3,j*j*.55); }
void main(){ V=uRes*uPx; vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)*uPx; float T=uOpt.w; vec3 c=A(p);
  // light running round the screen edge, and the wave that starts it
  if(uGlow.x>0.||uGlow.y>.003){ float ang=atan(p.y-V.y*.45,p.x-V.x*.5); vec3 fc=fringe(ang,T*.9);
    if(uGlow.y>.003){ vec2 q=abs(p-V*.5)-V*.5+uGlow.z; float e=-(length(max(q,0.))+min(max(q.x,q.y),0.)-uGlow.z); float w=.55+.75*vn(vec3(p*.011,T*.5)); float g=exp(-e/(9.*w))*.85+exp(-e/(26.*w))*.42; c=mix(c,fc,clamp(g*uGlow.y,0.,1.)); }
    if(uGlow.x>0.){ float D=length(p-uLens.xy)-uGlow.x; float f=smoothstep(620.,60.,uGlow.x); float g=exp(-D*D/(2.*26.*26.))*.60*f; vec2 dir=normalize(p-uLens.xy+.001); c=mix(c,mix(A(p-dir*g*26.),fc,.72),g); } }
  vec2 v=p-uLens.xy; float r=uLens.z,L=length(v),d=L/r,al=uLens.w;
  if(al>.002){ vec2 n=v/max(L,.001); float a=atan(v.y,v.x);
    vec2 sv=v-vec2(0.,r*.10+4.); float sd=length(sv)-r; c*=1.-al*.16*exp(-max(sd,0.)/(7.+r*.07))*smoothstep(-2.,2.,L-r);
    vec3 fc=fringe(a+.6,T*.5);
    if(L>=r-1.5){ float g=exp(-(L-r)/(4.+r*.028)); c=mix(c,fc,al*.62*g*(.45+.55*sin(a*1.-1.9)*sin(a-1.9))); }
    if(L<r+1.){ float m=uOpt.z; float b=pow(d,9.)*.42; float f=m-b; float ca=(.4+2.6*d*d*d*d)/r;
      vec3 s=vec3(S(uLens.xy+v*(f-ca)).r,S(uLens.xy+v*f).g,S(uLens.xy+v*(f+ca)).b);
      s=mix(s,vec3(1.),uOpt.y*(.62-.2*d*d));
      s=mix(s,vec3(1.),.05+.10*smoothstep(1.,-.6,(v.y+v.x*.4)/r));
      float rim=pow(d,22.); float lit=clamp(.5+.5*dot(n,normalize(vec2(-.55,-.83))),0.,1.); float lit2=clamp(.5+.5*dot(n,normalize(vec2(.6,.8))),0.,1.);
      s=mix(s,fc,pow(d,12.)*.34); s*=1.-.13*pow(d,7.)*(1.-lit)*(1.-rim);
      s+=rim*(.22+.75*pow(lit,3.)+.45*pow(lit2,7.));
      float band=smoothstep(.055,.0,abs(d-.885+.02*lit))*pow(lit,9.); s+=band*.55; 
      float band2=smoothstep(.03,.0,abs(d-.925))*pow(lit2,16.); s+=band2*.35;
      float line=smoothstep(1.6,.0,abs(L-r+1.)); s=mix(s,mix(fc*.8,vec3(1.),pow(lit,2.)*.9),line*.6);
      c=mix(c,s,al*smoothstep(r+.6,r-.6,L)); } }
  c+=(h3(vec3(gl_FragCoord.xy,3.)).x-.5)/170.; o=vec4(c,1.); }`;
return { VERT, SCENE, SPRITE_V, SPRITE_F, COMP };
})();
