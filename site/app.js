{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};

// ===== Board games =====
const KIND={party:'Party',coop:'Co-op',strategy:'Strategy',puzzle:'Puzzle',bluff:'Bluffing',dexterity:'Dexterity',couples:'For couples'};
const plural=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
const players=g=>g.p[0]===g.p[1]?plural(g.p[0],'player'):`${g.p[0]}–${g.p[1]} players`;
const facts=g=>[players(g),g.t,g.a&&'Ages '+g.a,KIND[g.k]].filter(Boolean);
let bag=new Set((store.get('aj-tas')||[]).filter(i=>GAMES.some(g=>g.id===i)));
const pawn='<svg viewBox="0 0 20 26" aria-hidden="true"><path d="M10 1a5 5 0 0 0-3 9c-2 5-5 8-5 12v3h16v-3c0-4-3-7-5-12a5 5 0 0 0-3-9z"/></svg>';
$('list').innerHTML='<div class="start" aria-hidden="true"><b>Start</b><svg viewBox="0 0 60 24"><path d="M0 8h38V0l22 12-22 12v-8H0z"/></svg><ul>'+[...new Set(GAMES.map(g=>g.k))].map(k=>`<li data-k="${k}">${KIND[k]}</li>`).join('')+'</ul></div>'+GAMES.map(g=>`<article id="${g.id}" data-k="${g.k}"><img src="${g.img}" alt="Box of ${esc(g.n)}" loading="lazy"><div><h2>${esc(g.n)}</h2>
<p class="studio">${esc(g.s)}${g.s2?` <span>/ ${esc(g.s2)}</span>`:''}</p><p class="ed">${esc(g.ed)}${g.by?`. Designed by ${esc(g.by)}`:''}</p>
<p class="facts">${facts(g).map(f=>`<span>${esc(f)}</span>`).join('')}</p>
<p class="pw" aria-hidden="true">${Array.from({length:8},(_,i)=>`<i class="${i+1>=g.p[0]&&i+1<=g.p[1]?'on':''}">${pawn}</i>`).join('')}</p><p class="d">${esc(g.d)}</p><div class="act"><button type="button" class="add" data-add="${g.id}"></button><button type="button" class="ghost" data-rules="${g.id}">Rules</button><button type="button" class="ghost bor" data-borrow="${g.id}">I want to borrow this</button><button type="button" class="ghost lp" data-play="${g.id}" hidden>Log a play</button></div><p class="lastw" hidden></p></div></article>`).join('');
// follows the list in games.js, so a new game updates the counter by itself
$('total').textContent=GAMES.length;
let shown=GAMES;
// m is 0 when a game has no fixed length; those go last when sorting by time
const len=g=>g.m||9998,az=(a,b)=>a.n.localeCompare(b.n,'en'),SORT={az,za:(a,b)=>az(b,a),few:(a,b)=>a.p[0]-b.p[0]||a.p[1]-b.p[1]||az(a,b),many:(a,b)=>b.p[1]-a.p[1]||b.p[0]-a.p[0]||az(a,b),short:(a,b)=>len(a)-len(b)||az(a,b)};
const sortGames=()=>$('list').append(...[...GAMES].sort(SORT[$('gsort').value]||az).map(g=>$(g.id)));
const filter=()=>{const p=+$('players').value,t=+$('time').value,k=$('kind').value,q=$('q').value.trim().toLowerCase();
 shown=GAMES.filter(g=>(!p||g.p[0]<=p&&g.p[1]>=p)&&(!t||g.m<=t&&g.m>0)&&(!k||g.k===k)&&(!q||[g.n,g.alt,g.s,g.s2,g.by,g.ed,g.d,g.note,g.r.join(' ')].join(' ').toLowerCase().includes(q)));
 GAMES.forEach(g=>{$(g.id).hidden=!shown.includes(g)});
 $('pawns').querySelectorAll('button').forEach(b=>{b.setAttribute('aria-pressed',+b.dataset.n===p);b.classList.toggle('in',p>0&&+b.dataset.n<=p)});
 $('none').hidden=!!shown.length;$('roll').disabled=!shown.length;$('clear').hidden=shown.length===GAMES.length;
 $('count').textContent=shown.length===GAMES.length?`All ${GAMES.length} games`:`${shown.length} of ${GAMES.length} games fit`;
 window.Table?.filter(shown.map(g=>g.id))};
const clear=()=>{['players','time','kind','q'].forEach(i=>$(i).value='');filter()};
$('f').addEventListener('input',e=>e.target.id==='gsort'?sortGames():filter());$('f').addEventListener('submit',e=>e.preventDefault());$('clear').addEventListener('click',clear);
// pawns are a friendlier front for the players select, which stays the single source of truth
$('pawns').innerHTML=[1,2,3,4,5,6,7,8,10].map(n=>`<button type="button" data-n="${n}" aria-label="${n===10?'9 or 10 players':plural(n,'player')}">${pawn}<span>${n===10?'9+':n}</span></button>`).join('');
$('pawns').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$('players').value=$('players').value===b.dataset.n?'':b.dataset.n;filter()});
const drawBag=()=>{document.querySelectorAll('.add').forEach(b=>{const on=bag.has(b.dataset.add);b.setAttribute('aria-pressed',on);b.textContent=on?'In the bag':'Bring it'});
 const l=GAMES.filter(g=>bag.has(g.id));$('bag').hidden=!l.length||document.body.dataset.view!=='board-games';$('bagn').textContent=plural(l.length,'game')+' in the bag';$('bagl').textContent=l.map(g=>g.n).join(', ');
 if(picked)$('rbag').textContent=bag.has(picked)?'In the bag':'Bring it'};
const toggleBag=id=>{bag.has(id)?bag.delete(id):bag.add(id);store.set('aj-tas',[...bag]);drawBag()};
const openRules=g=>{$('gborrow').hidden=!!g.want;$('gborrow').dataset.borrow=g.id;$('gimg').src=g.img;$('gname').textContent=g.n;$('gfacts').textContent=facts(g).join(' · ');$('gabout').textContent=g.d;$('gnote').textContent=g.note;$('ged').textContent=`${g.s}. ${g.ed}`;$('ggoal').textContent=g.goal;$('gsteps').innerHTML=g.r.map(r=>`<li>${esc(r)}</li>`).join('');$('gbook').hidden=!g.rb;if(g.rb){$('gbook').href=g.rb.u;$('gbook').textContent=g.rb.l}$('rules').showModal();$('rules').scrollTop=0};
$('gclose').addEventListener('click',()=>$('rules').close());$('rules').addEventListener('click',e=>{if(e.target===$('rules'))$('rules').close()});
$('list').addEventListener('click',e=>{const b=e.target.closest('button');if(b?.dataset.add)toggleBag(b.dataset.add);if(b?.dataset.rules)openRules(GAMES.find(g=>g.id===b.dataset.rules))});
let toastT;const toast=(m,undo)=>{$('toast').firstElementChild.textContent=m;$('undo').hidden=!undo;$('undo').onclick=()=>{$('toast').hidden=true;undo&&undo()};$('toast').hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>$('toast').hidden=true,undo?7000:3500)};
const copy=async(t,ok)=>{try{await navigator.clipboard.writeText(t);toast(ok)}catch{const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();let y=false;try{y=document.execCommand('copy')}catch{}a.remove();toast(y?ok:'Copying doesn’t work here')}};
$('bagcopy').addEventListener('click',()=>copy(`Hey Arne, bring these to game night: ${GAMES.filter(g=>bag.has(g.id)).map(g=>g.n).join(', ')}.`,'Copied. Now send it to me!'));
$('bagclear').addEventListener('click',()=>{const old=bag;bag=new Set();store.set('aj-tas',[]);drawBag();toast('Bag emptied',()=>{bag=old;store.set('aj-tas',[...bag]);drawBag()})});
const focusGame=id=>{const a=$(id);if(!a)return;if(a.hidden)clear();document.querySelectorAll('.chosen').forEach(e=>e.classList.remove('chosen'));a.classList.add('chosen');a.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})};
let picked=null;
const roll=()=>{if(!shown.length)return;const night=shown.filter(g=>g.p[1]>1&&g.k!=='couples'),pool=night.length?night:shown,o=pool.filter(g=>g.id!==picked),a=o.length?o:pool,g=a[Math.floor(Math.random()*a.length)];picked=g.id;$('result').hidden=true;$('roll').disabled=true;
 const done=()=>{$('rname').textContent=g.n;$('result').hidden=false;$('roll').disabled=false;$('roll').textContent='Roll again';drawBag()};
 window.Table?window.Table.roll(g.id,done):done()};
$('roll').addEventListener('click',roll);$('rbag').addEventListener('click',()=>toggleBag(picked));$('rsee').addEventListener('click',()=>focusGame(picked));
window.App={focusGame,ids:()=>shown.map(g=>g.id)};

// ===== Master sets =====
// slot = one collectable version of a card ("12n" normal, "12r" reverse holo). Ticks live in db: owned/<set> {have:{slot:1|0}}
// secs: subheadings on the page, in order. out = shown below the set but not counted in it
const SETS={
'destined-rivals':{binder:{cols:4,name:'Red 12-pocket Vault X binder',look:'red'},name:'Destined Rivals',game:'Pokémon',w:'set',help:'Type numbers like 1-20, 45, 88r. Add an r for the reverse holo. A card I already have is added as a double.',secs:[{k:'',h:'Master set'},{k:'promo',h:'Promos and special prints',out:1,p:'Not part of the master set. Black Star promos, prerelease stamps, store exclusives and alternate prints from Destined Rivals products.'}]},
'cyberpunk':{binder:{cols:3,name:'Yellow 9-pocket binder',look:'yellow'},name:'Cyberpunk TCG',game:'Welcome to Night City',w:'set',help:'Type numbers like 1-20, 45, 5a. This works for the main set. A card I already have is added as a double.',secs:[{k:'',h:'Main set'},{k:'heist',h:'The Heist starter deck',p:'The deck with V, Corporate Exile.'},{k:'power',h:'Embracing Power starter deck'},{k:'promo',h:'Promos and event cards',out:1,p:'Not part of the master set. Box toppers, pre-release cards, judge promos and tournament prizes.'}]},
'houndoom':{binder:{cols:3,name:'Orange 9-pocket Vault X binder',look:'orange'},name:'Houndoom',game:'Pokémon',w:'mon',bySet:1},
'pikachu':{binder:{cols:3,name:'Yellow 9-pocket Vault X binder',look:'yellow'},name:'Pikachu',game:'Pokémon',w:'mon',bySet:1}};
const D={};let cur=null,owner=false,db=null,dbState='wait',meta={};
const money=(v,c)=>v==null?'no price':new Intl.NumberFormat('en-IE',{style:'currency',currency:c}).format(v);
const price=(s,k)=>s.prices.p?.[k]??null;
// a key with a + in front holds the number of doubles of that version; doubles live in owned/<set> {dup:{slot:n}}
const extra=(s,k)=>has(s,k)?+(s.pend['+'+k]??s.fly['+'+k]??s.have['+'+k]??0):0;
const dupes=s=>{let n=0,v=0;s.cards.forEach(c=>c.v.forEach(x=>{const e=extra(s,x.k);n+=e;v+=e*(price(s,x.k)||0)}));return{n,v}};
const has=(s,k)=>!!(s.pend[k]??s.fly[k]??s.have[k]);
const load=async id=>{if(D[id])return D[id];const s=D[id]={id,...SETS[id],have:{},pend:{},fly:{},prices:{p:{}},cards:[],el:{}};
 s.ready=(async()=>{const [c,p]=await Promise.all([fetch(`data/${id}.json`).then(r=>r.json()),fetch('data/prices.json').then(r=>r.json())]);s.cards=c;if(!s.live)s.prices=p.find(x=>x.set===id)})();return s};
// 12 cards per sheet (4x3), cel is the position. Sheets load when a card is nearly in view
const art=(e,c)=>{e.style.backgroundImage=`url("${c.img}")`;e.style.backgroundPosition=`${c.cel%4/3*100}% ${Math.floor(c.cel/4)/2*100}%`};
const seen=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting&&cur){seen.unobserve(x.target);art(x.target.querySelector('.art'),cur.cards[x.target.dataset.i])}}),{rootMargin:'500px'});
const chips=(s,c)=>c.v.map(v=>`<button type="button" class="chip" data-k="${esc(v.k)}"><span>${esc(v.l)}</span><b></b></button><div class="dup" data-k="${esc(v.k)}" hidden><button type="button" data-u="-1" aria-label="One double less: ${esc(c.n)}, ${esc(v.l)}">−</button><span></span><button type="button" data-u="1" aria-label="One double more: ${esc(c.n)}, ${esc(v.l)}">+</button></div>`).join('');
const build=s=>{seen.disconnect();const f=document.createDocumentFragment();s.cards.forEach((c,i)=>{const e=document.createElement('div');e.className='card';e.dataset.i=i;
 e.innerHTML=`<b class="cnum" aria-hidden="true">${esc(c.no.split('/')[0].trim())}</b><button type="button" class="pic" aria-label="Enlarge ${esc(c.n)}"><span class="art"></span></button><div><h3>${esc(c.n)}</h3><small>${esc(c.no)} · ${esc(c.r)}</small>${c.o?`<small class="from">${esc(c.o)}</small>`:''}</div><div class="chips">${chips(s,c)}</div>`;s.el[i]=e;f.append(e)});
 const secs=s.secs||[{k:''}];s.grid={};$('secs').replaceChildren(...secs.map(x=>{const n=document.createElement('section');n.id='sec-'+x.k;n.innerHTML=(x.h?`<h2>${esc(x.h)} <span></span></h2>`:'')+(x.p?`<p>${esc(x.p)}</p>`:'')+'<div class="cgrid"></div>';s.grid[x.k]=n;return n}));s.grid[secs[0].k].lastElementChild.append(f);
 $('jump').innerHTML=secs.length>1?secs.map(x=>`<button type="button" class="ghost" data-jump="sec-${x.k}">${esc(x.h)}</button>`).join(''):'';Object.values(s.el).forEach(e=>seen.observe(e))};
const paintChips=(s,root)=>root.querySelectorAll('.chip').forEach(b=>{const on=has(s,b.dataset.k);b.setAttribute('aria-pressed',on);b.disabled=!owner||dbState!=='ok';b.querySelector('b').textContent=money(price(s,b.dataset.k),s.prices.cur||'EUR')});
const paintDup=(s,root)=>root.querySelectorAll('.dup').forEach(d=>{const n=extra(s,d.dataset.k),me=owner&&dbState==='ok';d.hidden=!(has(s,d.dataset.k)&&(me||n));d.classList.toggle('zero',!n);d.children[0].hidden=!me||!n;d.children[2].hidden=!me;d.children[1].textContent=n?plural(n,'double'):'Add double'});
// with "Cards I have" only the versions I own set the price, with "Cards I need" only the missing ones
const best=(s,c)=>{const o=$('sown').value,l=c.v.filter(v=>!o||(o==='dup'?extra(s,v.k)>0:has(s,v.k)===(o==='have'))).map(v=>price(s,v.k)).filter(p=>p!=null);return l.length?Math.max(...l):null};
const flat=()=>['have','dup'].includes($('sown').value)&&['hi','lo'].includes($('ssort').value);
const stats=s=>{let t=0,h=0,a=0,m=0,full=0;s.cards.forEach(c=>c.v.forEach(v=>{const p=price(s,v.k)||0,y=has(s,v.k);if(y)a+=p;if(c.out)return;t++;full+=p;y?h++:m+=p}));
 const known=dbState==='ok',part=f=>{const ks=s.cards.filter(f).flatMap(c=>c.v),g=ks.filter(v=>has(s,v.k)).length;return known?`${g} of ${ks.length}`:`${ks.length}`};(s.secs||[]).forEach(x=>{const e=s.grid?.[x.k]?.querySelector('h2 span');if(e)e.textContent=part(c=>(c.sec||'')===x.k)});
 const ex=s.cards.some(c=>c.out);$('sextra').hidden=!ex;$('shavel').textContent=ex?'Value I own, promos included':'Value in my binder';if(ex)$('sextra').textContent=`Promos, counted separately: ${part(c=>c.out)}`;$('sgot').textContent=known?h:'–';$('stot').textContent=`of ${t}`;$('sbar').style.width=known&&t?h/t*100+'%':0;$('sbar').parentNode.setAttribute('aria-valuenow',known&&t?Math.round(h/t*100):0);
 const du=dupes(s);$('sdupw').hidden=!known||!du.n;$('sdupl').textContent=owner?`${plural(du.n,'double')}, kept apart`:'Doubles';$('sdup').textContent=owner?money(du.v,s.prices.cur):du.n;
 $('shave').textContent=known?money(a,s.prices.cur):'–';$('shavew').hidden=!owner;$('sneedl').textContent=owner&&known?'Still to buy':'Price of the full set';$('sneed').textContent=money(owner&&known?m:full,s.prices.cur)};
// TCGplayer files promos under several series names
const PROMO=/promo|league|exclusive|miscellaneous/i;
const apply=s=>{const q=$('sq').value.trim().toLowerCase(),qn=q.replace(/[\s-]/g,'').replace(/^5(?=m\d)/,'s'),o=$('sown').value,r=$('srar').value;let n=0;const vis={};
 s.cards.forEach((c,i)=>{const any=c.v.some(v=>has(s,v.k)),all=c.v.every(v=>has(s,v.k));const ok=(!q||c.n.toLowerCase().includes(q)||qn&&c.no.toLowerCase().startsWith(qn)||s.bySet&&c.r.toLowerCase().includes(q)||c.id.toLowerCase()===q)&&(!o||(o==='miss'?!all:o==='dup'?c.v.some(v=>extra(s,v.k)):any))&&(!r||(r==='*'?PROMO.test(c.r):c.r===r));s.el[i].hidden=!ok;n+=ok;const k=s.flat?s.secs?.[0].k||'':c.sec||'';vis[k]=(vis[k]||0)+ok});
 Object.entries(s.grid).forEach(([k,e])=>{e.hidden=!vis[k];const b=document.querySelector(`[data-jump="sec-${k}"]`);if(b)b.hidden=!vis[k]});$('jump').hidden=Object.values(vis).filter(Boolean).length<2;
 $('scount').textContent=n===s.cards.length?`${n} cards`:`${n} of ${s.cards.length} cards`};
const order=s=>{const k=$('ssort').value,ix=s.cards.map((_,i)=>i),B=s.cards.map(c=>best(s,c)),f={num:(a,b)=>a-b,hi:(a,b)=>(B[b]??-1)-(B[a]??-1),lo:(a,b)=>(B[a]??1e9)-(B[b]??1e9),name:(a,b)=>s.cards[a].n.localeCompare(s.cards[b].n)}[k];ix.sort(f);s.order=ix;
 // one ranking across all sections when I look at my own most expensive cards
 s.flat=flat();$('secs').classList.toggle('flat',s.flat);if(s.flat){Object.values(s.grid)[0].lastElementChild.append(...ix.map(i=>s.el[i]));return}
 Object.entries(s.grid).forEach(([k,e])=>e.lastElementChild.append(...ix.filter(i=>(s.cards[i].sec||'')===k).map(i=>s.el[i])))};
const paint=s=>{s.cards.forEach((c,i)=>{const e=s.el[i];if(!e)return;e.classList.toggle('no',dbState==='ok'&&!c.v.some(v=>has(s,v.k)));paintChips(s,e);paintDup(s,e)});stats(s);window.SetBinder?.paint(s);if($('zoom').open){paintChips(s,$('zchips'));paintDup(s,$('zchips'))}
 $('fast').hidden=!(s.help&&owner&&dbState==='ok');$('copymiss').hidden=dbState!=='ok';
 $('smsg').textContent=dbState==='wait'?'Fetching my collection…':dbState==='late'?'Saved ticks can’t be reached yet. Still trying.':dbState==='none'?'Sign in to Claude to see which cards I already have. You can browse the cards and prices without it.':'';
 const d=s.prices.asOf?new Date(s.prices.asOf+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}):'';
 $('sfoot').textContent=`Prices: ${s.prices.src||''}, updated ${d}. ${s.prices.note||''}`};
const showSet=async id=>{const s=await load(id);cur=s;window.SetBinder?.close();$('sname').textContent=s.name;$('secs').replaceChildren();$('jump').hidden=$('sextra').hidden=true;$('srarl').textContent=s.bySet?'Set':'Rarity';$('sq').placeholder=s.bySet?'Name, number or set':'Name or number';$('ssort').options[0].textContent=s.bySet?'Oldest first':'Number';$('fan').replaceChildren();$('fasthelp').textContent=s.help||'';
 try{await s.ready}catch{delete D[id];$('smsg').textContent='The card list won’t load. Refresh the page.';return}if(cur!==s)return;
 $('ssub').textContent=s.prices.sub||'';const rs=[...new Set(s.cards.map(c=>c.r))];$('srar').innerHTML='<option value="">'+(s.bySet?'All sets</option><option value="*">All promos':'All rarities')+'</option>'+rs.map(r=>`<option>${esc(r)}</option>`).join('');$('srar').value=s.rar&&(rs.includes(s.rar)||s.bySet&&s.rar==='*')?s.rar:'';
 const top=(s.prices.fan||[]).map(i=>s.cards.find(c=>c.id===i)).filter(c=>c?.img);$('fan').innerHTML=top.map((c,i)=>`<span class="art" style="--i:${i-(top.length-1)/2}"></span>`).join('');[...$('fan').children].forEach((e,i)=>art(e,top[i]));
 build(s);window.SetBinder?.open(s);order(s);paint(s);apply(s)};
const setSlots=(s,ch)=>{Object.assign(s.pend,ch);if(cur===s)paint(s);else repaint();flush(s)};
const flush=async s=>{if(s.busy||!db||!Object.keys(s.pend).length)return;s.busy=true;await new Promise(r=>setTimeout(r,350));
 s.fly=s.pend;s.pend={};const ref=db.doc('owned/'+s.id);
 // update() merges per slot, so phone and PC never overwrite each other’s ticks
 const d={};for(const k in s.fly)k[0]==='+'?(d.dup??={})[k.slice(1)]=s.fly[k]:(d.have??={})[k]=s.fly[k];const write=()=>s.exists?ref.update(d):ref.set({have:{},...d});
 try{try{await write()}catch(e){if(e.code!=='unavailable')throw e;await new Promise(r=>setTimeout(r,900+Math.random()*900));await write()}s.exists=true;Object.assign(s.have,s.fly);s.fly={}}
 catch(e){s.fly={};if(cur===s){paint(s);apply(s)}else repaint();toast('Saving failed. Your last ticks were undone.')}
 s.busy=false;flush(s)};
const tick=(s,ks,on)=>{const ch={},old={};ks.forEach(k=>{if(has(s,k)!==on){ch[k]=on?1:0;old[k]=on?0:1;const e=on?0:s.have['+'+k]||s.pend['+'+k]||0;if(e){ch['+'+k]=0;old['+'+k]=e}}});return Object.keys(ch).length?(setSlots(s,ch),old):null};
const chipClick=e=>{const u=e.target.closest('[data-u]');if(u&&cur&&owner){const k=u.parentNode.dataset.k;setSlots(cur,{['+'+k]:Math.max(0,extra(cur,k)+ +u.dataset.u)});if(u.hidden)u.parentNode.children[2].focus();return}
 const b=e.target.closest('.chip');if(!b||b.disabled||!cur)return;const s=cur;tick(s,[b.dataset.k],!has(s,b.dataset.k))};
$('secs').addEventListener('click',e=>{chipClick(e);const p=e.target.closest('.pic');if(p)zoom(+p.closest('.card').dataset.i)});
$('jump').addEventListener('click',e=>{const t=e.target.dataset.jump;if(t)$(t).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});$('zchips').addEventListener('click',chipClick);
$('sf').addEventListener('submit',e=>e.preventDefault());$('sf').addEventListener('input',e=>{if(!cur?.cards.length)return;if(e.target.id==='srar')cur.rar=$('srar').value;if(e.target.id==='ssort'||e.target.id==='sown')order(cur);apply(cur)});
$('fast').addEventListener('submit',e=>{e.preventDefault();const s=cur,ks=[],bad=[];const by=Object.fromEntries(s.cards.map(c=>[c.id.toLowerCase(),c]));
 const add=(id,rev)=>{const z=id.toLowerCase().replace(/^0+(?=\d)/,'');if(!by[z]&&by[z+'a']){add(z+'a');add(z+'b');return}const c=by[id.toLowerCase().replace(/^0+(?=\d)/,'')],v=c&&(rev?c.v.find(v=>v.k.endsWith('r')):c.v[0]);v?ks.push(v.k):bad.push(id+(rev?'r':''))};
 $('nums').value.split(/[\s,;]+/).filter(Boolean).forEach(t=>{const m=t.match(/^(\d+)-(\d+)(r?)$/i);if(m&&+m[2]-+m[1]<400)for(let i=+m[1];i<=+m[2];i++)add(String(i),!!m[3]);else if(s.id==='destined-rivals'&&/^\d+r$/i.test(t))add(t.slice(0,-1),true);else add(t)});
 // a card I already have, or one typed twice, is an extra copy: it counts as a double
 const ch={},old={};let n=0,d=0;ks.forEach(k=>{if(has(s,k)||ch[k]){const p='+'+k;if(!(p in old))old[p]=extra(s,k);ch[p]=(ch[p]??old[p])+1;d++}else{ch[k]=1;old[k]=0;n++}});if(n+d)setSlots(s,ch);
 // only what wasn't found stays in the box, so pressing the button again can't add the rest twice
 $('nums').value=bad.join(', ');apply(s);const said=[n||!d?`${plural(n,'card')} ticked off`:'',d?`${plural(d,'double')} added`:''].filter(Boolean).join(', ');toast(`${said}${bad.length?`. Not found: ${bad.slice(0,6).join(', ')}`:''}`,n+d?()=>{setSlots(s,old);if(cur===s)apply(s)}:null)});
$('copymiss').addEventListener('click',()=>{const s=cur,l=s.cards.map(c=>{if(c.out)return'';const m=c.v.filter(v=>!has(s,v.k));return m.length?`${c.no} ${c.n}${s.bySet?`, ${c.r}`:c.sec?` (${s.secs.find(x=>x.k===c.sec).h})`:''}${c.v.length>1?` (${m.map(v=>v.l).join(' + ')})`:''}`:''}).filter(Boolean);copy(`Still looking for these ${s.name} cards:\n${l.join('\n')}`,'Want list copied')});
// enlarged card with a tilt effect
let zi=0;const zoom=i=>{const s=cur,c=s.cards[i];zi=i;art($('zimg'),c);$('zimg').setAttribute('aria-label',c.n);$('zname').textContent=c.n;$('zmeta').textContent=[c.no,c.r,c.o].filter(Boolean).join(' · ');$('zchips').innerHTML=chips(s,c);if(!$('zoom').open)$('zoom').showModal();paintChips(s,$('zchips'));paintDup(s,$('zchips'))};
const step=d=>{const w=cur.order.filter(i=>!cur.el[i].hidden),v=cur.flat?w:Object.keys(cur.grid).flatMap(k=>w.filter(i=>(cur.cards[i].sec||'')===k));if(!v.length)return;zoom(v[(v.indexOf(zi)+d+v.length)%v.length])};
$('zprev').addEventListener('click',()=>step(-1));$('znext').addEventListener('click',()=>step(1));$('zclose').addEventListener('click',()=>$('zoom').close());
$('zoom').addEventListener('click',e=>{if(e.target===$('zoom'))$('zoom').close()});$('zoom').addEventListener('keydown',e=>{if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)});
$('zoom').addEventListener('close',()=>{if(cur)apply(cur)});
$('ztilt').addEventListener('pointermove',e=>{if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const r=$('ztilt').getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;$('zimg').style.setProperty('--ry',x*26+'deg');$('zimg').style.setProperty('--rx',-y*20+'deg')});
$('ztilt').addEventListener('pointerleave',()=>{$('zimg').style.setProperty('--ry','0deg');$('zimg').style.setProperty('--rx','0deg')});

// ===== Storage =====
// My total values are for my eyes only (Arne, 31 Dec 2026): visitors see card counts and prices per card. The trade binder total stays public.
// landing page: one themed panel per set, so a new card game only needs an entry in SETS
const worlds=async()=>{const all=await Promise.all(Object.keys(SETS).map(load));try{await Promise.all(all.map(s=>s.ready))}catch{return}
 const el=s=>document.querySelector(`.world[data-set=${s.id}]`);
 if(!el(all[0])){['set','mon'].forEach(w=>$('w-'+w).innerHTML=all.filter(s=>s.w===w).map(s=>`<a class="world" href="#${s.id}" data-set="${s.id}"><div><small>${esc(s.game)}</small><h2>${esc(s.name)}</h2><p class="wn"></p><p class="wown" hidden></p><p class="wdup" hidden></p><div class="prog"><i></i></div><p class="wv"></p></div><div class="wfan" aria-hidden="true">${s.prices.fan.slice(0,3).map((_,i)=>`<span class="art" style="--i:${i-1}"></span>`).join('')}</div></a>`).join(''));
  all.forEach(s=>[...el(s).querySelectorAll('.art')].forEach((e,i)=>art(e,s.cards.find(c=>c.id===s.prices.fan[[1,0,2][i]]))))}
 let gv=0,gn=0,dv=0,dn=0;all.forEach(s=>{const e=el(s),ks=s.cards.filter(c=>!c.out).flatMap(c=>c.v.map(v=>v.k)),h=ks.filter(k=>has(s,k)),sum=l=>l.reduce((a,k)=>a+(price(s,k)||0),0),ok=dbState==='ok',mine=s.cards.flatMap(c=>c.v).filter(v=>has(s,v.k)).map(v=>v.k),val=sum(mine);gv+=val;gn+=mine.length;
  e.querySelector('.wn').textContent=ok?`${h.length} of ${ks.length}`:`${ks.length} cards`;const w=e.querySelector('.wown');const du=dupes(s),x=e.querySelector('.wdup');dv+=du.v;dn+=du.n;x.hidden=!ok||!du.n;x.textContent=plural(du.n,'double')+(owner?`: ${money(du.v,'EUR')}`:'');w.hidden=!ok||!owner;w.textContent=`${money(val,'EUR')} owned`;e.querySelector('i').style.width=ok?h.length/ks.length*100+'%':0;e.querySelector('.wv').textContent=ok&&owner?`${money(sum(ks)-sum(h),s.prices.cur)} still to buy`:`Full set: ${money(sum(ks),s.prices.cur)}`});
 const g=window.Singles?.panel($('w-singles'))||{v:0,n:0,dv:0,dn:0},ok=dbState==='ok';gv+=g.v;gn+=g.n;dv+=g.dv;dn+=g.dn;$('granddup').hidden=!ok||!dn;$('granddup').textContent=owner?`Not counted: ${plural(dn,'double')} worth ${money(dv,'EUR')}`:`Plus ${plural(dn,'double')}`;$('grand').textContent=!ok?'–':owner?money(gv,'EUR'):gn;$('grandn').textContent=ok&&owner?`Total value of the ${plural(gn,'card')} I own`:'Cards in my collection';
 $('hcn').textContent=ok?plural(gn,'card')+(owner?`, worth ${money(gv,'EUR')}`:''):'5 collections';
 if(!$('hci').children.length){const pick=[['pikachu',0],['destined-rivals',0],['houndoom',0]];$('hci').innerHTML=pick.map((_,i)=>`<span class="art" style="--i:${i-1}"></span>`).join('');pick.forEach(([id,n],i)=>{const s=all.find(x=>x.id===id);art($('hci').children[i],s.cards.find(c=>c.id===s.prices.fan[n]))})}};
const repaint=()=>{window.Singles?.paint();window.Trade?.paint();window.Scores?.paint();if(['card-games','home'].includes(document.body.dataset.view))worlds();if(cur?.cards.length&&Object.keys(cur.el).length){paint(cur);apply(cur)}};
const connect=async()=>{if(!window.claude?.use){dbState='none';repaint();return}
 const late=setTimeout(()=>{if(dbState==='wait'){dbState='late';repaint()}},10000);
 const [d,u]=await Promise.all([claude.use('db'),claude.use('user')]);db=d;
 if(!db){clearTimeout(late);dbState='none';repaint();return}
 owner=(await u?.isOwner?.())??false;const got=new Set();window.Trade?.connect();window.Scores?.connect();
 window.Singles?.connect(()=>{got.add('singles');if(got.size===Object.keys(SETS).length+1){clearTimeout(late);dbState='ok'}repaint()});
 for(const id of Object.keys(SETS)){const s=await load(id);
  db.doc('owned/'+id).onSnapshot(n=>{if(n.exists||!n.metadata.fromCache){s.exists=n.exists;s.have={...(n.data()?.have||{})};for(const [k,v] of Object.entries(n.data()?.dup||{}))s.have['+'+k]=v}if(!n.metadata.fromCache){got.add(id);if(got.size===Object.keys(SETS).length+1){clearTimeout(late);dbState='ok'}}repaint()},()=>{clearTimeout(late);if(dbState!=='ok')dbState='none';repaint()});
  db.doc('prices/'+id).onSnapshot(async n=>{if(!n.exists)return;try{await s.ready}catch{return}s.live=true;s.prices={...s.prices,...n.data()};repaint()},()=>{})}};

// ===== Navigation =====
window.Kit={openRules,players,price,// every double I ticked in a collection, for the trade binder
 doubles:()=>Object.values(D).flatMap(s=>s.cards.flatMap(c=>c.v.map(v=>({s,c,v,q:extra(s,v.k)})).filter(x=>x.q))).map(({s,c,v,q})=>({k:`set-${s.id}-${v.k}`,g:s.id==='cyberpunk'?'cyb':'pkm',n:c.n,no:c.no,r:s.bySet?c.r:s.name+', '+c.r,l:c.v.length>1?v.l:'',p:price(s,v.k),q,t:0,from:s.name,draw:e=>art(e,c),set:n=>setSlots(s,{['+'+v.k]:Math.max(0,n)})})),
 sets:()=>Promise.all(Object.keys(SETS).map(async id=>(await load(id)).ready)),
$,esc,copy,money,toast,plural,art,has,zoom:i=>zoom(i),db:()=>db,owner:()=>owner,state:()=>dbState,repaint:()=>repaint(),
 // puts a card in the first collection that still misses it, or adds a double when all of them have it
 home:async hs=>{const l=await Promise.all(hs.map(async([id,k])=>{const s=await load(id);await s.ready;return{s,k,id}}));const t=l.find(x=>!has(x.s,x.k)),x=t||l[0],n=extra(x.s,x.k);
  setSlots(x.s,t?{[x.k]:1}:{['+'+x.k]:n+1});return{name:SETS[x.id].name,id:x.id,dup:!t,undo:()=>setSlots(x.s,t?{[x.k]:0}:{['+'+x.k]:n})}},setName:id=>SETS[id].name};
const route=()=>{const h=location.hash.slice(1),game=GAMES.some(g=>g.id===h),book=BOOKS.some(b=>b.id===h),cards=!!SETS[h]||['card-games','singles','trade'].includes(h),v=cards||['board-games','books','printing','video-games','warhammer'].includes(h)?h:game||h==='scores'?'board-games':book?'books':'home',home=v==='board-games';const same=document.body.dataset.view===v&&route.on;route.on=true;
 document.body.dataset.view=v;document.querySelectorAll('.hotbar a,.sub a').forEach(a=>a.dataset.go===v||cards&&a.dataset.go==='card-games'?a.setAttribute('aria-current',a.dataset.go===v?'page':'true'):a.removeAttribute('aria-current'));
 ['home','books','printing','video-games','warhammer'].forEach(x=>$('v-'+x).hidden=v!==x);$('v-board-games').hidden=!home;$('v-card-games').hidden=v!=='card-games';$('v-singles').hidden=v!=='singles';$('v-trade').hidden=v!=='trade';if($('tz').open)$('tz').close();if($('plog').open)$('plog').close();$('v-set').hidden=!SETS[v];document.querySelector('.sub').hidden=!cards;document.querySelectorAll('.sub').forEach(n=>{const c=n.querySelector('[aria-current]');if(c)n.scrollLeft=c.offsetLeft-n.offsetLeft-(n.clientWidth-c.offsetWidth)/2});if($('borrow').open)$('borrow').close();if($('rules').open)$('rules').close();drawBag();if($('zoom').open)$('zoom').close();
 if(!same){scrollTo(0,0);if(SETS[v])showSet(v);else{cur=null;home?window.Table?.resize():v==='singles'?window.Singles?.paint():v==='trade'?window.Trade?.enter():['card-games','home'].includes(v)&&worlds()}}
 if(home&&GAMES.some(g=>g.id===h))focusGame(h);if(h==='scores')$('scores').scrollIntoView({block:'start'});if(book)window.Books.go(h)};
addEventListener('hashchange',route);
const FI=['gsort','players','time','kind','q','sq','sown','ssort','nums'];const snap=()=>Object.fromEntries(FI.map(i=>[i,$(i).value]));
const start=d=>{if(d)FI.forEach(i=>{if(d[i])$(i).value=d[i]});sortGames();filter();route();connect()};
const hot=window.claude?.hot;hot?.snapshot?.(snap);// singles.js loads after this file and must be there before the first route
addEventListener('DOMContentLoaded',()=>hot?.ready?hot.ready(start):start(hot?.data));
}
