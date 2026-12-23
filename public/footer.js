/* local time in the footer */
{const t=document.querySelector('.dfoot time'),k=()=>{t.textContent=new Intl.DateTimeFormat('en-US',{timeZone:'America/Phoenix',hour:'numeric',minute:'2-digit'}).format(new Date())+' local time'};k();setInterval(k,30000)}
/* hide the floating back-to-top button once the footer is on screen */
new IntersectionObserver(([e])=>document.documentElement.classList.toggle('at-foot',e.isIntersecting),{rootMargin:'0px 0px -80px 0px'}).observe(document.querySelector('.dfoot'));
