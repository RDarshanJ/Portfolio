/* local time in the footer */
{const t=document.querySelector('.dfoot time'),k=()=>{t.textContent=new Intl.DateTimeFormat('en-US',{timeZone:'America/Phoenix',hour:'numeric',minute:'2-digit'}).format(new Date())+' local time'};k();setInterval(k,30000)}
/* hide the floating back-to-top button once the footer is on screen */
new IntersectionObserver(([e])=>document.documentElement.classList.toggle('at-foot',e.isIntersecting),{rootMargin:'0px 0px -80px 0px'}).observe(document.querySelector('.dfoot'));
/* Copy email. The footer is drawn twice (the copy sits under the water), so both buttons change their word. */
{const f=document.querySelector('.dfoot'),b=f.querySelector('[data-copy]'),m=f.querySelector('.df-mail'),said=f.querySelector('.df-said'),say=t=>f.querySelectorAll('[data-copy]').forEach(e=>e.textContent=t);let k=0;
const old=t=>{const a=document.createElement('textarea');a.value=t;a.readOnly=true;a.style.cssText='position:fixed;top:0;opacity:0';document.body.append(a);a.select();const ok=document.execCommand('copy');a.remove();b.focus({preventScroll:true});return ok};
const copy=async()=>{const t=b.dataset.copy;let ok=true;try{await navigator.clipboard.writeText(t)}catch{ok=old(t)}
if(!ok){getSelection().selectAllChildren(m);said.textContent='The address is selected. Copy it from here.';return}
say('Copied');said.textContent='Email address copied';clearTimeout(k);k=setTimeout(()=>{say('Copy email');said.textContent=''},2200)};
b.addEventListener('click',copy);m.addEventListener('click',e=>{if(matchMedia('(hover:hover) and (pointer:fine)').matches&&!e.metaKey&&!e.ctrlKey){e.preventDefault();copy()}})}
/* Get in touch: long pages grow while their pictures load, so keep heading for the footer until it is reached or the visitor scrolls */
{const f=document.querySelector('#contact');document.addEventListener('click',e=>{if(!e.target.closest('a[href="#contact"]'))return;const go=()=>f.scrollIntoView(),end=()=>{ro.disconnect();clearTimeout(t);['wheel','touchstart','keydown','pointerdown'].forEach(k=>removeEventListener(k,end))},ro=new ResizeObserver(go),t=setTimeout(end,4000);
['wheel','touchstart','keydown','pointerdown'].forEach(k=>addEventListener(k,end,{passive:true}));ro.observe(document.body)})}
