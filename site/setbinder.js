// Binder on the master set pages: every version of every card gets its own pocket, like a real binder that is still filling up.
// Which binder a set uses is in SETS (app.js): binder:{cols,name,look}. Only shows what app.js knows; ticking happens in the enlarged card.
{
const {$,art,has,zoom,state}=window.Kit,B=$('sbook');let s=null,cells=[],promo=-1,page=0,busy=false,wide=null;const at={};
const per=()=>s.binder.cols*3,two=()=>B.clientWidth>=700,step=()=>two()?2:1,pages=()=>{const n=Math.ceil(cells.length/per());return two()?n+n%2:n};
const mark=e=>{const c=cells[e.dataset.n];if(!c)return;const on=has(s,c.v.k),known=state()==='ok';e.classList.toggle('miss',known&&!on);e.setAttribute('aria-label',`${c.c.no} ${c.c.n}${c.many?', '+c.v.l:''}${known?on?', in my collection':', still missing':''}`)};
const mk=(cls,n)=>{const e=document.createElement('div'),p=per();e.className='pg '+cls;e.style.setProperty('--cols',s.binder.cols);
 for(let i=n*p;i<n*p+p;i++){const c=cells[i],b=document.createElement(c?'button':'span');b.className='pocket';if(c){b.type='button';b.dataset.n=i;const a=document.createElement('span');a.className='art';art(a,c.c);const t=document.createElement('b');t.textContent=c.c.no.split('/')[0];b.append(a,t);if(c.rev){const r=document.createElement('i');r.textContent='Rev';b.append(r)}mark(b)}e.append(b)}
 const f=document.createElement('small');f.className='fo';f.textContent=promo>=0&&n*p>=promo?`${n+1} · Promos`:n+1;e.append(f);return e};
const pager=()=>{const n=pages(),k=step(),cnt=o=>{const l=cells.filter(c=>c&&!!c.c.out===o);return[l.filter(c=>has(s,c.v.k)).length,l.length]},[h,all]=cnt(false),[ph,pn]=cnt(true);at[s.id]=page;$('sprev').disabled=page<=0;$('snext').disabled=page+k>=n;$('spage').textContent=k===2?`Pages ${page+1} and ${page+2} of ${n}`:`Page ${page+1} of ${n}`;
 const r=$('sslide');r.max=Math.ceil(n/k)-1;r.value=page/k;r.setAttribute('aria-valuetext',$('spage').textContent);$('sbinfo').textContent=`${s.binder.name}.${state()==='ok'?` ${h} of ${all} pockets filled${pn?`, plus ${ph} of ${pn} promos at the back`:''}.`:''}`;$('spromo').hidden=promo<0};
const draw=()=>{wide=two();page=Math.max(0,Math.min(page,pages()-1));if(wide)page-=page%2;B.classList.toggle('two',wide);B.replaceChildren(mk('l',page));if(wide)B.append(mk('r',page+1));pager()};
const turn=d=>{const to=page+d*step();if(busy||!s||to<0||to>=pages())return;const old=page;page=to;
 if(matchMedia('(prefers-reduced-motion:reduce)').matches){draw();return}
 busy=true;const T=two(),leaf=document.createElement('div');leaf.className='leaf '+(d>0?'fw':'bw');
 // same page turn as the trade binder: the leaf carries the old page on its front and the new one on its back
 if(T){leaf.append(mk('f',d>0?old+1:old),mk('b',d>0?page:page+1));B.children[d>0?1:0].replaceWith(d>0?mk('r',page+1):mk('l',page))}else if(d>0){leaf.append(mk('f',old));B.children[0].replaceWith(mk('l',page))}else leaf.append(mk('f',page));
 leaf.inert=true;B.append(leaf);pager();const me=s;const done=()=>{if(!busy)return;busy=false;if(me===s)draw()};leaf.addEventListener('animationend',done,{once:true});setTimeout(done,1000)};
$('sprev').addEventListener('click',()=>turn(-1));$('snext').addEventListener('click',()=>turn(1));$('sslide').addEventListener('input',e=>{if(busy)return;page=e.target.value*step();draw()});
B.addEventListener('click',e=>{const b=e.target.closest('button.pocket');if(b&&!busy)zoom(s.cards.indexOf(cells[b.dataset.n].c))});
$('spromo').addEventListener('click',()=>{if(busy||promo<0)return;page=promo/per();draw()});
let tx=null;B.addEventListener('touchstart',e=>tx=[e.touches[0].clientX,e.touches[0].clientY],{passive:true});B.addEventListener('touchend',e=>{if(!tx)return;const x=e.changedTouches[0].clientX-tx[0],y=e.changedTouches[0].clientY-tx[1];tx=null;if(Math.abs(x)>45&&Math.abs(x)>Math.abs(y)*1.4)turn(x<0?1:-1)});
new ResizeObserver(()=>{if(s&&!busy&&B.clientWidth&&two()!==wide)draw()}).observe(B);
window.SetBinder={
 open:x=>{busy=false;s=x.binder?x:null;$('sbind').hidden=!s;B.replaceChildren();if(!s)return;$('sbind').className='bnd '+s.binder.look;const put=o=>s.cards.filter(c=>!!c.out===o).flatMap(c=>c.v.map(v=>({c,v,many:c.v.length>1,rev:/^rev/i.test(v.l)})));cells=put(false);const ex=put(true);promo=-1;
  // promos sit behind the set and start on a fresh page, so the set itself stays complete on its own
  if(ex.length){while(cells.length%per())cells.push(null);promo=cells.length;cells.push(...ex)}page=at[s.id]||0;draw()},
 paint:x=>{if(x!==s||!cells.length)return;B.querySelectorAll('button.pocket').forEach(mark);pager()},close:()=>{s=null;$('sbind').hidden=true}};
}
