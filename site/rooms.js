// Atmosphere of the pages: reading lamp, candles, and the drifting embers and ash. Holds no data and no page content.
{
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)');
$('lamp').addEventListener('click',()=>{const on=$('lamp').getAttribute('aria-pressed')!=='true';$('lamp').setAttribute('aria-pressed',on);$('nook').classList.toggle('dim',!on)});
const cs=[...document.querySelectorAll('.candle')],light=()=>$('v-warhammer').style.setProperty('--lit',cs.filter(c=>c.getAttribute('aria-pressed')==='true').length/cs.length);
cs.forEach(c=>c.addEventListener('click',()=>{c.setAttribute('aria-pressed',c.getAttribute('aria-pressed')!=='true');light()}));light();
// one loop, and only while a page with particles is on screen
const KIND={ash:{n:70,vy:.28,c:['#d8cdb8','#8d8272','#ff7a3a'],r:[.7,2.2]},ember:{n:46,vy:-.5,c:['#ff7a1f','#fcee0a','#ff3b2f','#00d8f0'],r:[.8,2.4]}};
let raf=0;
const run=()=>{cancelAnimationFrame(raf);const cv=[...document.querySelectorAll('.motes')].find(c=>c.offsetParent!==null||c.getClientRects().length);if(!cv)return;
 const k=KIND[cv.dataset.kind],x=cv.getContext('2d'),w=cv.width=cv.clientWidth,h=cv.height=cv.clientHeight,R=Math.random;
 const p=Array.from({length:Math.round(k.n*Math.min(1,w/900+.3))},()=>({x:R()*w,y:R()*h,r:k.r[0]+R()*(k.r[1]-k.r[0]),s:.5+R(),a:R()*6.3,c:k.c[R()*k.c.length|0]}));
 const step=()=>{x.clearRect(0,0,w,h);for(const m of p){m.a+=.012;m.y+=k.vy*m.s;m.x+=Math.sin(m.a)*.3;if(m.y>h+4)m.y=-4;if(m.y<-4)m.y=h+4;x.globalAlpha=.35+.45*Math.abs(Math.sin(m.a*1.7));x.fillStyle=m.c;x.beginPath();x.arc(m.x,m.y,m.r,0,7);x.fill()}if(!calm.matches&&cv.getClientRects().length)raf=requestAnimationFrame(step)};step()};
new MutationObserver(()=>requestAnimationFrame(run)).observe(document.body,{attributes:true,attributeFilter:['data-view']});
let t;addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(run,200)});document.addEventListener('DOMContentLoaded',()=>setTimeout(run,60));
}
