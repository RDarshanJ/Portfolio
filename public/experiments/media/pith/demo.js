// Plays Pith on a loop with a visible fingertip. It sends real pointer events, so this is the app itself, not a recording.
{
const el=document.createElement('div'); el.className='finger'; document.getElementById('ui').append(el);
const phone=document.getElementById('phone'),W=390; let x=195,y=700,waits=[];
window.PITH_TICK=dt=>{ waits=waits.filter(w=>{ w.t+=dt; w.step?.(Math.min(1,w.t/w.s)); if(w.t>=w.s){ w.done(); return false; } return true; }); };
const wait=(s,step)=>new Promise(done=>waits.push({t:0,s,step,done}));
const H=()=>{ const r=phone.getBoundingClientRect(); return r.height/r.width*W; };
const place=()=>el.style.translate=`${x}px ${y}px`;
const send=type=>{ const r=phone.getBoundingClientRect(),k=r.width/W; phone.dispatchEvent(new PointerEvent(type,{pointerId:77,bubbles:true,clientX:r.left+x*k,clientY:r.top+y*k})); };
const ease=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2, soft=t=>t*t*(3-2*t);
const move=(X,Y,s,drag,f=ease)=>{ const a=x,b=y; return wait(s,t=>{ const e=f(t); x=a+(X-a)*e; y=b+(Y-b)*e; place(); if(drag)send('pointermove'); }); };
const show=(X,Y)=>{ x=X; y=Y; place(); el.classList.add('on'); }, hide=()=>el.classList.remove('on','down');
const down=()=>{ el.classList.add('down'); send('pointerdown'); }, up=()=>{ el.classList.remove('down'); send('pointerup'); };
const mid=q=>{ const p=phone.getBoundingClientRect(),r=document.querySelector(q).getBoundingClientRect(),k=p.width/W; return [(r.left+r.width/2-p.left)/k,(r.top+r.height/2-p.top)/k]; };
const press=async(q,s=.55)=>{ const [X,Y]=mid(q); await move(X,Y,s); el.classList.add('down'); await wait(.12); document.querySelector(q).click(); el.classList.remove('down'); };
const S=()=>PITH.S;
// drag the glass out from the middle: angle in degrees, reach as a share of the fruit's radius
const reach=(deg,q)=>{ const s=S(),a=deg*Math.PI/180; return [s.fx.v+Math.cos(a)*s.fr.v*q,s.fy.v-Math.sin(a)*s.fr.v*q]; };
const orbit=(d0,d1,q,s)=>wait(s,t=>{ [x,y]=reach(d0+(d1-d0)*soft(t),q); place(); send('pointermove'); });
const grab=async()=>{ const s=S(); await move(s.lens.x.v,s.lens.y.v,.5); down(); await wait(.15); };

async function round(){
  await wait(1.5); show(215,H()*.86); await wait(.35);
  down(); await wait(.12); await move(240,H()*.63,1.15,true,soft); await wait(.35); await move(212,H()*.44,.6,true,soft); up(); hide();
  await wait(3.1); show(S().lens.x.v+70,S().lens.y.v+90); await move(S().lens.x.v,S().lens.y.v,.5); down(); await wait(.1); up(); await wait(.5); hide();
  await wait(2.6); show(280,H()*.8); await press('#go'); await wait(.25); hide();
  await wait(1.9); show(S().fx.v+60,S().fy.v+130); await grab();
  await move(...reach(35,.5),1.1,true); await wait(1.0); await move(...reach(35,.95),.9,true); await wait(1.2); await orbit(35,140,.95,1.6); await move(...reach(140,.45),.9,true); up(); await wait(.5);
  for(const [n,deg] of [[4,-30],[5,150]]){ await press(`#rail button:nth-child(${n})`); await wait(1.6); await grab(); await move(...reach(deg,.5),.9,true); await wait(1.1); await move(...reach(deg,.93),.8,true); await wait(1.5); up(); await wait(.3); }
  await press('#back',.7); await wait(.25); hide(); S().learned=false; await wait(1.2);
}
window.PITH_READY=async()=>{ for(;;) await round(); };
}
