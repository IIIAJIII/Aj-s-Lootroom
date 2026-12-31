{
// ===== My singles =====
// db: singles/list {items:{key:{n,no,r,l,q,t,p,b,a}}}, q 0 = removed. Name, set and price are stored with the card, so visitors never load the big search list.
// prices/singles {p:{key:price}} holds the weekly prices and wins over the price from the day I added the card.
const {$,esc,money,toast,plural,db,owner,state,repaint,home,setName}=window.Kit;
const BIND={single:'Singles',ex:'EX',mega:'Mega ex',shiny:'Shiny'};let open='';
// shiny wins over mega, mega wins over ex; I can still move a card by hand (field b)
const kind=(n,sh)=>{const t=n.replace(/\(.*?\)|\[.*?\]/g,' ').trim();return sh||/^shining /i.test(t)||/\bshiny\b/i.test(n)?'shiny':/^(mega|m) .*\bex\b/i.test(t)?'mega':/\bex\b/i.test(t)?'ex':'single'};
const bin=c=>BIND[c.b]?c.b:kind(c.n);
let saved={},pend={},fly={},exists=false,busy=false,live={},asOf='';
const all=()=>{const o={...saved};for(const l of[fly,pend])for(const k in l)o[k]={...o[k],...l[k]};return Object.entries(o).filter(([,c])=>c.q>0).map(([k,c])=>({k,...c}))};
const val=c=>c.k[0]==='m'?c.p:live[c.k]??c.p;
const SORT={hi:(a,b)=>(val(b)??-1)-(val(a)??-1),new:(a,b)=>b.t-a.t,name:(a,b)=>a.n.localeCompare(b.n,'en')};
// a double (every copy after the first) never counts in the main value
const total=l=>l.reduce((s,c)=>s+(val(c)||0),0),spare=l=>({dn:l.reduce((s,c)=>s+c.q-1,0),dv:l.reduce((s,c)=>s+(val(c)||0)*(c.q-1),0)});
// pictures: my own cards sit together on small sheets (data/mine.json, refreshed weekly). A card added since then borrows its place on the big search sheets.
let mine={};
const big=n=>({u:`cards/p-${String(Math.floor(n/48)+1).padStart(3,'0')}.webp`,i:n%48,w:8,h:6});
const pict=c=>{const m=mine[c.k];if(m!=null)return{u:`cards/my-${String(Math.floor(m/12)+1).padStart(2,'0')}.webp`,i:m%12,w:4,h:3};
 // cards saved before 30 Dec 2026 hold a sheet name of 12 cards, the numbering is the same
 const old=/sg-(\d+)/.exec(c.img||''),n=c.a??(old?(old[1]-1)*12+(c.cel||0):cat?.d.art[/^[pc]\d+/.exec(c.k)?.[0]]);return n==null?null:big(n)};
const show=(e,p)=>{e.style.backgroundImage=`url("${p.u}")`;e.style.backgroundSize=`${p.w*100}% ${p.h*100}%`;e.style.backgroundPosition=`${p.i%p.w/(p.w-1)*100}% ${Math.floor(p.i/p.w)/(p.h-1)*100}%`};
const face=(e,c)=>{const p=pict(c);if(p)return show(e,p);e.classList.add('plate');e.innerHTML=`<b>${esc(c.n)}</b><i>${esc(c.no||'')}</i>`};
let drawn='';
const paint=()=>{const ok=state()==='ok',sorted=all().sort(SORT[$('gsort2').value]||SORT.hi),by=Object.keys(BIND).map(b=>[b,sorted.filter(c=>bin(c)===b)]),l=by.filter(([b])=>!open||b===open).flatMap(x=>x[1]),me=owner()&&ok;
 $('gadd').hidden=!me;$('gmsg').textContent=state()==='wait'?'Fetching my singles…':state()==='late'?'My singles can’t be reached yet. Still trying.':state()==='none'?'Sign in to Claude to see my singles.':'';
 const sp=spare(sorted);$('gtotal').textContent=!ok?'–':owner()?money(total(sorted),'EUR'):sorted.length;$('gcount').textContent=!ok?'':owner()?`Total value of ${plural(sorted.length,'card')}`:'Singles in my binders';$('gdup').hidden=!ok||!sp.dn;$('gdup').textContent=owner()?`Not counted: ${plural(sp.dn,'double')} worth ${money(sp.dv,'EUR')}`:`Plus ${plural(sp.dn,'double')}`;$('gnone').hidden=!ok||!!sorted.length;$('gshown').textContent=ok&&sorted.length?open?`${BIND[open]} binder, ${plural(l.length,'card')}`:`All binders, ${plural(l.length,'card')}`:'';$('gbind').hidden=!ok||!sorted.length;
 $('gfoot').textContent=`Prices: TCGplayer market price, converted to euros${asOf?`, updated ${new Date(asOf+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})}`:''}. Some use the Cardmarket trend price. Cards added by hand keep the value I typed.`;
 const sig=JSON.stringify([l.map(c=>[c.k,c.q,val(c),c.n,c.r,c.l,bin(c)]),me,ok,open]);if(sig===drawn)return;drawn=sig;
 const f=document.activeElement?.closest?.('#glist .card')?.dataset.k,fb=document.activeElement?.dataset?.d;
 $('gbind').innerHTML=by.map(([b,x])=>`<button type="button" class="bind" data-b="${b}" aria-pressed="${open===b}"><i class="peek"></i><b>${BIND[b]}</b><span>${plural(x.length,'card')}</span>${me?`<span>${esc(money(total(x),'EUR'))}</span>`:''}</button>`).join('');
 by.forEach(([,x],i)=>{const c=[...x].sort(SORT.hi).find(pict),e=$('gbind').children[i].firstElementChild;c?(e.classList.add('art'),show(e,pict(c))):e.remove()});
 const card=c=>`<div class="card" data-k="${esc(c.k)}"><span class="art"></span><div><h3>${esc(c.n)}</h3><small>${esc([c.no,c.r].filter(Boolean).join(' · '))}</small>${c.l?`<small class="from">${esc(c.l)}</small>`:''}</div><p class="gp">${esc(money(val(c),'EUR'))}</p>${me||c.q>1?`<div class="dup${c.q>1?'':' zero'}">${me&&c.q>1?`<button type="button" data-d="-1" aria-label="One double less: ${esc(c.n)}">−</button>`:''}<span>${c.q>1?plural(c.q-1,'double'):'Add double'}</span>${me?`<button type="button" data-d="1" aria-label="One double more: ${esc(c.n)}">+</button>`:''}</div>`:''}${me?`<div class="own"><select aria-label="Binder for ${esc(c.n)}">${Object.entries(BIND).map(([b,n])=>`<option value="${b}"${bin(c)===b?' selected':''}>${n}</option>`).join('')}</select><button type="button" class="link" data-d="x" aria-label="Remove ${esc(c.n)}">Remove</button></div>`:''}</div>`;
 $('glist').innerHTML=by.filter(([b,x])=>x.length&&(!open||b===open)).map(([b,x])=>`<section class="binder" data-b="${b}"><h2>${BIND[b]} <span>${plural(x.length,'card')}${me?', '+esc(money(total(x),'EUR')):''}</span></h2><div class="cgrid">${x.map(card).join('')}</div></section>`).join('')||(open?'<p class="empty">This binder is still empty.</p>':'');
 [...$('glist').querySelectorAll('.card')].forEach((e,i)=>face(e.querySelector('.art'),l[i]));
 window.SinglesBinder?.paint(ok?by.filter(([b])=>!open||b===open).map(([b,x])=>[BIND[b],x.map(c=>({k:c.k,no:(c.no||'').split('/')[0].trim(),tag:c.q>1?'×'+c.q:'',label:[c.n,c.no,c.r].filter(Boolean).join(', ')+(c.q>1?`, ${c.q} copies`:''),draw:e=>face(e,c),price:()=>val(c)??null,on:()=>null}))]):[],open+$('gsort2').value);
 if(f)$('glist').querySelector(`[data-k="${CSS.escape(f)}"] [data-d="${fb}"]`)?.focus();
 const top=[...sorted].sort(SORT.hi).filter(pict).slice(0,3),o=[1,0,2].map(i=>top[i]).filter(Boolean);$('gfan').innerHTML=o.map((c,i)=>`<span class="art" style="--i:${i-(o.length-1)/2}"></span>`).join('');[...$('gfan').children].forEach((e,i)=>show(e,pict(o[i])))};
// one write at a time; update() merges per card, so phone and PC don't overwrite each other
const flush=async()=>{if(busy||!db()||!Object.keys(pend).length)return;busy=true;await new Promise(r=>setTimeout(r,300));fly=pend;pend={};
 const ref=db().doc('singles/list'),w=()=>exists?ref.update({items:fly}):ref.set({items:fly});
 try{try{await w()}catch(e){if(e.code!=='unavailable')throw e;await new Promise(r=>setTimeout(r,900+Math.random()*900));await w()}exists=true;for(const k in fly)saved[k]={...saved[k],...fly[k]};fly={}}
 catch{fly={};toast('Saving failed. Your last change was undone.')}
 busy=false;repaint();flush()};
// always the whole card, so a merge can never leave half of one behind
const put=(k,c)=>{pend[k]={...saved[k],...fly[k],...pend[k],...c};repaint();flush()};
const qty=k=>all().find(c=>c.k===k)?.q||0;
const add=(k,c)=>{const q=qty(k);put(k,{...c,q:q+1,...(q?{}:{t:Date.now()})});toast(`${c.n} added${q?`, you now have ${q+1}`:''}`,()=>put(k,{q}))};
$('glist').addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(!b)return;const k=b.closest('.card').dataset.k,q=qty(k),n=b.dataset.d==='x'?0:q+ +b.dataset.d,c=all().find(c=>c.k===k);put(k,{q:n});if(!n)toast(`${c.n} removed`,()=>put(k,{q}))});
$('gsort2').addEventListener('change',paint);
$('glist').addEventListener('change',e=>{const k=e.target.closest('.card')?.dataset.k;if(k)put(k,{b:e.target.value})});
$('gbind').addEventListener('click',e=>{const b=e.target.closest('.bind')?.dataset.b;if(!b)return;open=open===b?'':b;paint();$('gbind').querySelector(`[data-b=${b}]`).focus()});
// search list: [set,[[id,name,number,code,price,code,price…]]], loaded on first use
const VER={'':'Add',n:'Normal',h:'Holo',r:'Reverse holo',e:'1st Edition',u:'Unlimited',eh:'1st Edition holo',uh:'Unlimited holo'};
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g,'');
let cat=null,wait=null;
const load=()=>wait=wait||fetch('data/catalog.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{const L=[];for(const [r,cs] of d.sets){const rn=norm(r);for(const c of cs){const no=norm(c[2]);L.push({c,r,n:norm(c[1]),no,nz:no.split('/')[0].replace(/^([a-z]*)0+(?=\d)/,'$1'),rn,top:Math.max(...c.slice(3).filter((_,i)=>i%2))})}}cat={L,d,sh:new Set(d.shiny)}}).catch(()=>{wait=null;throw 0});
let res=[];
const find=()=>{const q=norm($('gq').value).trim();if(q.length<2){res=[];$('gres').replaceChildren();$('ghint').textContent='Type a name, number or set. Then pick the version you have.';return}
 if(!cat){$('ghint').textContent='Loading the card list…';load().then(find,()=>$('ghint').textContent='The card list won’t load. Check your connection and type again.');return}
 const ts=q.split(/\s+/),hit=[];
 for(const x of cat.L){let s=0;for(const t of ts){const z=t.split('/')[0].replace(/^([a-z]*)0+(?=\d)/,'$1');
  if(/\d/.test(t)&&(x.no===t||x.nz===z&&(!t.includes('/')||x.no.endsWith(t.slice(t.indexOf('/'))))))s+=6;else if(x.n===t||x.n.startsWith(t+' '))s+=5;else if((' '+x.n).includes(' '+t))s+=4;else if(x.n.includes(t))s+=2;else if(x.rn.includes(t))s+=1;else{s=-1;break}}
  if(s>=0)hit.push([s,x])}
 hit.sort((a,b)=>b[0]-a[0]||b[1].top-a[1].top);res=hit.slice(0,12).map(h=>h[1]);
 $('ghint').textContent=!hit.length?'Nothing found. Check the number on the card, or add it by hand below.':hit.length>12?`Showing 12 of ${hit.length}. Add a number or set name to narrow it down.`:plural(hit.length,'card')+' found';
 $('gres').innerHTML=res.map((x,i)=>{const c=x.c,v=[],to=new Set();for(let j=3;j<c.length;j+=2)(homes(c[0]+c[j])||[]).slice(0,1).forEach(h=>to.add(setName(h[0])));for(let j=3;j<c.length;j+=2)v.push(`<button type="button" class="chip" data-i="${i}" data-j="${j}"><span>${VER[c[j]]}</span><b>${esc(money(c[j+1]||null,'EUR'))}</b></button>`);return `<div class="hit"><span class="art"></span><div><h3>${esc(c[1])}</h3><small>${esc([c[2],x.r].filter(Boolean).join(' · '))}</small>${to.size?`<small class="to">Goes to ${esc([...to].join(', '))}</small>`:''}</div><div class="chips">${v.join('')}</div></div>`}).join('');
 [...$('gres').children].forEach((e,i)=>{const p=pic(res[i].c[0]),a=e.firstElementChild;p?show(a,p):a.classList.add('plate')})};
const pic=id=>{const n=cat.d.art[id];return n==null?null:big(n)};
let deb;$('gq').addEventListener('input',()=>{clearTimeout(deb);deb=setTimeout(find,120)});$('gq').addEventListener('focus',()=>load().catch(()=>{}));
const homes=k=>cat.d.home[k];
// a card from one of my collections goes there, not into the singles
const pick=async(i,j)=>{const x=res[i],c=x.c,v=c[j],h=homes(c[0]+v);if(h){try{const t=await home(h);toast(t.dup?`${c[1]} is now a double in ${t.name}`:`${c[1]} is ticked off in ${t.name}`,t.undo)}catch{toast('That collection won’t load. Try again.')}return}
 add(c[0]+v,{n:c[1],no:c[2],r:x.r,l:v?VER[v]:'',p:c[j+1]||null,b:kind(c[1],cat.sh.has(c[0])),...(cat.d.art[c[0]]!=null?{a:cat.d.art[c[0]]}:{})})};
$('gres').addEventListener('click',e=>{const b=e.target.closest('.chip');if(b)pick(+b.dataset.i,+b.dataset.j)});
$('gform').addEventListener('submit',e=>{e.preventDefault();const t=$('mp').value.replace(/[€\s]/g,''),p=+(t.includes(',')?t.replace(/\./g,'').replace(',','.'):t),n=$('mn').value.trim();if(!n)return;if(!(p>=0&&p<1e7)){toast('Type the value as a number, like 25 or 12,50');return}
 add('m'+Date.now().toString(36),{n,no:'',r:$('mr').value.trim(),l:'Added by hand',b:kind(n+' '+$('mr').value),p:Math.round(p*100)/100});e.target.reset();$('mn').focus()});
const panel=box=>{const l=all(),ok=state()==='ok',v=total(l),n=l.length,sp=spare(l),top=[...l].sort(SORT.hi).filter(pict).slice(0,3),o=[1,0,2].map(i=>top[i]).filter(Boolean);
 const sig=JSON.stringify([ok,owner(),v,n,sp,o.map(c=>[c.k,pict(c).u])]);if(box.dataset.sig!==sig){box.dataset.sig=sig;
  box.innerHTML=`<a class="world" href="#singles" data-set="singles"><div><small>Pulls and loose cards</small><h2>My singles</h2><p class="wn">${ok?plural(n,'card'):''}</p>${ok&&owner()?`<p class="wown">${money(v,'EUR')} owned</p>`:''}${ok&&sp.dn?`<p class="wdup">${plural(sp.dn,'double')}${owner()?': '+money(sp.dv,'EUR'):''}</p>`:''}</div><div class="wfan" aria-hidden="true">${o.map((_,i)=>`<span class="art" style="--i:${i-(o.length-1)/2}"></span>`).join('')}</div></a>`;
  [...box.querySelectorAll('.art')].forEach((e,i)=>show(e,pict(o[i])))}
 return{v,n,...sp}};
fetch('data/mine.json').then(r=>r.json()).then(d=>{mine=d.slots;drawn='';repaint()}).catch(()=>{});
const connect=ready=>{db().doc('singles/list').onSnapshot(s=>{if(s.exists||!s.metadata.fromCache){exists=s.exists;saved={...(s.data()?.items||{})}}s.metadata.fromCache?repaint():ready()},()=>{});
 db().doc('prices/singles').onSnapshot(s=>{if(s.exists){live=s.data().p||{};asOf=s.data().asOf||'';repaint()}},()=>{})};
// my doubles among the singles also belong in the trade binder; big() is shared because Pokémon and Cyberpunk cards use the same sheets there
const doubles=()=>state()==='ok'?all().filter(c=>c.q>1).map(c=>({k:'sgl-'+c.k,g:c.k[0]==='c'?'cyb':'pkm',n:c.n,no:c.no,r:c.r,l:c.l,p:val(c),q:c.q-1,t:0,from:'My singles',draw:pict(c)?e=>show(e,pict(c)):null,set:n=>put(c.k,{q:Math.max(0,n)+1})})):[];
window.Singles={paint,panel,connect,doubles,big,show,load:()=>load().then(()=>cat),norm};
}
