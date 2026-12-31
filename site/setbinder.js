// The binders you can page through: one on every set page, and a green one for my singles.
// A binder gets sections with cells and only draws them. Ticking happens in the enlarged card (sets) or in the list below (singles).
// cell: {no,tag,label,price():euros|null,draw(el),on():bool|null (null = not known yet)}. A section starts on a fresh page, its name stands at the foot of the page.
{
const {$,art,has,zoom,state,price,money}=window.Kit;
// from 100 euros up the cents only take room in a small pocket
const short=v=>v>=100?'€'+Math.round(v).toLocaleString('en-IE'):money(v,'EUR');
const binder=(pre,{onPage=()=>{},pick})=>{
const B=$(pre+'book'),id=x=>$(pre+x);let cells=[],starts=[],cols=3,rows=3,page=0,busy=false,wide=null,on=false,job=0;
const per=()=>cols*rows,two=()=>B.clientWidth>=700,step=()=>two()?2:1,pages=()=>{const n=Math.ceil(cells.length/per());return two()?n+n%2:n};
const mark=e=>{const c=cells[e.dataset.n];if(!c)return;const h=c.on(),v=c.price(),q=e.querySelector('.cp');q.hidden=v==null;q.textContent=v==null?'':short(v);e.classList.toggle('miss',h===false);e.setAttribute('aria-label',c.label+(v==null?'':', '+money(v,'EUR'))+(h==null?'':h?', in my collection':', still missing'))};
const foot=n=>{if(n*per()>=cells.length)return'';let t='';for(const [i,name] of starts)if(n*per()>=i)t=name;return t?' · '+t:''};
const mk=(cls,n)=>{const e=document.createElement('div'),p=per();e.className='pg '+cls;e.style.setProperty('--cols',cols);
 for(let i=n*p;i<n*p+p;i++){const c=cells[i],b=document.createElement(c?'button':'span');b.className='pocket';if(c){b.type='button';b.dataset.n=i;const a=document.createElement('span');a.className='art';c.draw(a);b.append(a);if(c.no){const t=document.createElement('b');t.className='cn';t.textContent=c.no;b.append(t)}if(c.tag){const r=document.createElement('i');r.className='ct';r.textContent=c.tag;b.append(r)}const q=document.createElement('span');q.className='cp';b.append(q);mark(b)}e.append(b)}
 const f=document.createElement('small');f.className='fo';f.textContent=n+1+foot(n);e.append(f);return e};
const pager=()=>{const n=pages(),k=step();id('prev').disabled=page<=0;id('next').disabled=page+k>=n;id('page').textContent=k===2?`Pages ${page+1} and ${page+2} of ${n}`:`Page ${page+1} of ${n}`;
 const r=id('slide');r.max=Math.max(0,Math.ceil(n/k)-1);r.value=page/k;r.setAttribute('aria-valuetext',id('page').textContent);onPage(page)};
const draw=()=>{busy=false;job++;wide=two();page=Math.max(0,Math.min(page,pages()-1));if(wide)page-=page%2;B.classList.toggle('two',wide);B.replaceChildren(mk('l',page));if(wide)B.append(mk('r',page+1));pager()};
const turn=d=>{const to=page+d*step();if(busy||!on||to<0||to>=pages())return;const old=page;page=to;
 if(matchMedia('(prefers-reduced-motion:reduce)').matches){draw();return}
 busy=true;const T=two(),leaf=document.createElement('div');leaf.className='leaf '+(d>0?'fw':'bw');
 // same page turn as the trade binder: the leaf carries the old page on its front and the new one on its back
 if(T){leaf.append(mk('f',d>0?old+1:old),mk('b',d>0?page:page+1));B.children[d>0?1:0].replaceWith(d>0?mk('r',page+1):mk('l',page))}else if(d>0){leaf.append(mk('f',old));B.children[0].replaceWith(mk('l',page))}else leaf.append(mk('f',page));
 leaf.inert=true;B.append(leaf);pager();const me=++job;const done=()=>{if(me===job&&busy&&on)draw()};leaf.addEventListener('animationend',done,{once:true});setTimeout(done,1000)};
id('prev').addEventListener('click',()=>turn(-1));id('next').addEventListener('click',()=>turn(1));id('slide').addEventListener('input',e=>{if(busy)return;page=e.target.value*step();draw()});
B.addEventListener('click',e=>{const b=e.target.closest('button.pocket');if(b&&!busy)pick(cells[b.dataset.n])});
let tx=null;B.addEventListener('touchstart',e=>tx=[e.touches[0].clientX,e.touches[0].clientY],{passive:true});B.addEventListener('touchend',e=>{if(!tx)return;const x=e.changedTouches[0].clientX-tx[0],y=e.changedTouches[0].clientY-tx[1];tx=null;if(Math.abs(x)>45&&Math.abs(x)>Math.abs(y)*1.4)turn(x<0?1:-1)});
new ResizeObserver(()=>{if(on&&!busy&&B.clientWidth&&two()!==wide)draw()}).observe(B);
return{fill(secs,c,r,at){cols=c;rows=r;cells=[];starts=[];for(const [name,l] of secs){if(!l.length)continue;while(cells.length%per())cells.push(null);starts.push([cells.length,name]);cells.push(...l)}on=!!cells.length;if(at!=null)page=at;if(on)draw();else{busy=false;job++;B.replaceChildren()}},
 mark(){B.querySelectorAll('button.pocket').forEach(mark)},go(i){if(busy||!starts[i])return;page=Math.floor(starts[i][0]/per());draw()},off(){on=busy=false;job++;B.replaceChildren()}}};

// ===== Set pages. Which binder a set uses is in SETS (app.js): binder:{cols,name,look} =====
let s=null,main=[],ex=[];const at={};
const TAG=l=>/^rev/i.test(l)?'Rev':/^1st/i.test(l)?'1st Ed':/^unl/i.test(l)?'Unl':'';
const sb=binder('s',{onPage:p=>{if(s)at[s.id]=p},pick:c=>zoom(s.cards.indexOf(c.c))});
const info=()=>{const n=l=>l.filter(c=>c.on()).length;$('sbinfo').textContent=`${s.binder.name}.${state()==='ok'?` ${n(main)} of ${main.length} pockets filled${ex.length?`, plus ${n(ex)} of ${ex.length} promos at the back`:''}.`:''}`};
$('spromo').addEventListener('click',()=>sb.go(1));
window.SetBinder={
 open:x=>{s=x.binder?x:null;$('sbind').hidden=!s;if(!s){sb.off();return}$('sbind').className='bnd '+s.binder.look;const me=s;
  const put=o=>me.cards.filter(c=>!!c.out===o).flatMap(c=>c.v.map(v=>({c,no:c.no.split('/')[0].trim(),tag:TAG(v.l),label:`${c.no} ${c.n}${c.v.length>1?', '+v.l:''}`,draw:e=>art(e,c),price:()=>price(me,v.k),on:()=>state()==='ok'?has(me,v.k):null})));
  main=put(false);ex=put(true);$('spromo').hidden=!ex.length;sb.fill([['',main],['Promos',ex]],s.binder.cols,3,at[s.id]||0);info()},
 paint:x=>{if(x!==s)return;sb.mark();info()},close:()=>{s=null;sb.off();$('sbind').hidden=true}};

// ===== My singles: green 4-pocket binder, only cards I have. Follows the group and sorting chosen on the page =====
let last='';
const gb=binder('v',{pick:c=>{const e=$('glist').querySelector(`[data-k="${CSS.escape(c.k)}"]`);if(!e)return;e.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});document.querySelectorAll('#glist .hitme').forEach(x=>x.classList.remove('hitme'));e.classList.add('hitme');setTimeout(()=>e.classList.remove('hitme'),2600)}});
window.SinglesBinder={paint:(secs,view)=>{const n=secs.reduce((t,[,l])=>t+l.length,0);$('vbind').hidden=!n;$('vbinfo').textContent=`Green 4-pocket Vault X binder with ${n} ${n===1?'card':'cards'}. Tap a card to find it in the list below.`;gb.fill(secs,2,2,view===last?null:0);last=view}};
}
