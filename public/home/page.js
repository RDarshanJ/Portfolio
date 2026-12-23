/* header, menu, slides, and the phone's trip into the case study */
const hd=$('#hd'),burger=$('#burger'),menu=$('#menu');
const bar=()=>hd.classList.toggle('solid',scrollY>innerHeight*.12);addEventListener('scroll',bar,{passive:true});bar();
const openMenu=o=>{menu.hidden=!o;burger.setAttribute('aria-expanded',o);burger.setAttribute('aria-label',o?'Close menu':'Open menu');document.documentElement.classList.toggle('locked',o);if(o)menu.querySelector('a').focus()};
burger.onclick=()=>openMenu(menu.hidden);menu.onclick=e=>e.target.closest('a')&&openMenu(false);addEventListener('keydown',e=>{if(e.key=='Escape'&&!menu.hidden){openMenu(false);burger.focus()}});matchMedia('(min-width:761px)').onchange=e=>e.matches&&openMenu(false);
$$('.slides').forEach(b=>{const I=[...b.children];let i=0,t=0;if(RM)return;new IntersectionObserver(([e])=>{clearInterval(t);if(e.isIntersecting)t=setInterval(()=>{I[i].classList.remove('on');i=(i+1)%I.length;I[i].classList.add('on')},3200)},{threshold:.3}).observe(b)});
if(document.body.dataset.v=='2'){
const fly=$('#fly .dev'),ghost=$('.mess .dev'),slot=$('#slot'),sec=$('#s');let S,E,D1,anims=[];
const ease=p=>p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
/* p runs 0 to 1 between the top of the page and the moment the slot sits under the header */
const at=p=>{const k=ease(p),s=1+(E.w/S.w-1)*k;return`translate(${((E.x-S.x)*k).toFixed(2)}px,${((E.y-S.y)*p).toFixed(2)}px) scale(${s.toFixed(4)})`};
function plan(){anims.forEach(a=>a.cancel());anims=[];fly.style.transform=ghost.style.transform='';const y=scrollY,o=sec.getBoundingClientRect(),f=fly.getBoundingClientRect(),t=slot.getBoundingClientRect();
S={x:f.left+f.width/2,y:f.top-o.top,w:f.width};E={x:t.left+t.width/2,y:t.top-o.top,w:t.width};/* land with the phone comfortably in view */
const view=Math.max(74,Math.min(150,(innerHeight-t.height)/2));D1=Math.max(200,E.y-view);
const max=document.documentElement.scrollHeight-innerHeight;
if(RM){const set=()=>{const v=at(scrollY>D1*.5?1:0);fly.style.transform=v};set();onscroll=set;return}
if('ScrollTimeline'in window&&max>D1){const K=[];for(let i=0;i<=24;i++)K.push({transform:at(i/24),offset:Math.min(1,D1*i/24/max)});K.push({transform:at(1),offset:1});for(const e of[fly,ghost])anims.push(e.animate(K,{fill:'both',timeline:new ScrollTimeline({source:document.documentElement,axis:'block'})}))}
else{const set=()=>{const v=at(Math.max(0,Math.min(1,scrollY/D1)));fly.style.transform=ghost.style.transform=v};set();onscroll=()=>requestAnimationFrame(set)}}
let q=0;const again=()=>{cancelAnimationFrame(q);q=requestAnimationFrame(plan)};document.fonts.ready.then(()=>setTimeout(again,60));addEventListener('load',again);new ResizeObserver(again).observe(document.querySelector('main'));let lw=innerWidth;addEventListener('resize',()=>{if(innerWidth!=lw||innerWidth>700){lw=innerWidth;setTimeout(again,80)}});
}
