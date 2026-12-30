{
// ===== Trade binder =====
// db: trade/<key> {g,n,no,r,l,p,q,t,a?,ph?}. key = <game>-<TCGplayer id>-<version>, or hand-… for cards I typed myself. ph = my own photo (asset id).
// Doubles I marked in my collections show up by themselves and are changed over there. prices/trade {p:{key:price}} wins over the saved price.
const {$,esc,money,toast,plural,db,owner,copy,repaint}=window.Kit,S=window.Singles,norm=S.norm;
const GM={pkm:['Pokémon','#ffcf24'],mtg:['Magic','#e2813a'],rb:['Riftbound','#3fc4d6'],cyb:['Cyberpunk','#fcee0a'],ygo:['Yu-Gi-Oh!','#b98a5a'],op:['One Piece','#e4483a'],lor:['Lorcana','#a98bea'],swu:['Star Wars','#6fa8ff'],dgm:['Digimon','#4aa3ff'],fab:['Flesh and Blood','#c9504a'],oth:['Other','#b9c2bd']};
const EX={pkm:'Charizard ex 199',mtg:'Sol Ring',rb:'Jinx',cyb:'Lucyna',ygo:'Dark Magician',op:'Luffy OP05',lor:'Elsa',swu:'Darth Vader',dgm:'Agumon',fab:'Command and Conquer'};
let saved={},st='wait',live={},asOf='',slots={},assets=null,tab='',page=0,busy=false,drawn='',want={},cur=null,rbArt=null;
const val=c=>c.from?c.p:live[c.k]??c.p;
const items=()=>[...Object.entries(saved).filter(([,c])=>c.q>0).map(([k,c])=>({k,...c,g:GM[c.g]?c.g:'oth'})),...window.Kit.doubles(),...S.doubles()];
const SORT={hi:(a,b)=>(val(b)??-1)-(val(a)??-1),new:(a,b)=>b.t-a.t,name:(a,b)=>a.n.localeCompare(b.n,'en')};
const spr=(e,u,i,w,h)=>S.show(e,{u,i,w,h});
const face=(e,c)=>{e.className='tface';e.removeAttribute('style');e.replaceChildren();
 if(c.ph&&/^[\w-]+$/.test(c.ph)){e.style.cssText=`background-image:url("/_blob/${c.ph}");background-size:cover;background-position:center`;return true}
 if(c.draw){e.classList.add('art');c.draw(e);return true}
 const n=slots[c.k];if(n!=null){spr(e,`cards/tr-${String(Math.floor(n/24)+1).padStart(2,'0')}.webp`,n%24,6,4);return true}
 if(c.a!=null){if(c.g==='rb')spr(e,`cards/rb-${String(Math.floor(c.a/180)+1).padStart(2,'0')}.webp`,c.a%180,12,15);else S.show(e,S.big(c.a));return true}
 e.classList.add('tplate');e.style.setProperty('--g',GM[c.g][1]);e.innerHTML=`<small>${esc(c.gn||GM[c.g][0])}</small><b>${esc(c.n)}</b><i>${esc([c.no,c.l].filter(Boolean).join(' · '))}</i>`;return false};
// Copies of one card always sit next to each other: rows of three are filled so that up to three copies never break over a row.
const layout=l=>{const rows=[];for(const c of l){let q=Math.min(c.q,60);for(;q>=3;q-=3)rows.push([c,c,c]);if(!q)continue;const r=rows.slice(-4).find(r=>r.length+q<=3);r?r.push(...Array(q).fill(c)):rows.push(Array(q).fill(c))}return rows.flatMap(r=>[...r,...Array(3-r.length).fill(null)])};
let cells=[];const two=()=>$('book').clientWidth>=700,step=()=>two()?2:1,pages=()=>{const n=Math.max(1,Math.ceil(cells.length/9));return two()?Math.max(2,n+n%2):n};
const fill=(e,n)=>{e.innerHTML='';for(let i=0;i<9;i++){const c=cells[n*9+i];const b=document.createElement(c?'button':'span');b.className='pocket';if(c){b.type='button';b.dataset.k=c.k;const f=document.createElement('span');face(f,c);b.append(f);const p=document.createElement('em');p.textContent=money(val(c),'EUR');b.append(p);const first=n*9+i-cells.indexOf(c)+1;b.setAttribute('aria-label',`${c.n}, ${money(val(c),'EUR')}${c.q>1?`, copy ${first} of ${c.q}`:''}`);if(first<=(want[c.k]||0))b.classList.add('want')}e.append(b)}
 const f=document.createElement('small');f.className='fo';f.textContent=n+1;e.append(f)};
const mk=c=>{const e=document.createElement('div');e.className='pg '+c;return e};
const pager=()=>{const n=pages(),s=step();$('tprev').disabled=page<=0;$('tnext').disabled=page+s>=n;$('tpage').textContent=s===2?`Pages ${page+1} and ${page+2} of ${n}`:`Page ${page+1} of ${n}`};
const book=()=>{page=Math.min(page,pages()-1);if(two())page-=page%2;const b=$('book');b.classList.toggle('two',two());const l=mk('l');fill(l,page);b.replaceChildren(l);if(two()){const r=mk('r');fill(r,page+1);b.append(r)}
 if(!cells.length){const p=document.createElement('p');p.className='tempty';p.textContent=st==='wait'?'Opening the binder…':st==='none'?'Sign in to Claude to see my trade cards.':owner()&&st==='ok'?'Your binder is empty. Add your first card above.':'Nothing to trade right now. Check back soon.';b.append(p)}pager()};
const turn=d=>{const to=page+d*step();if(busy||to<0||to>=pages())return;const b=$('book'),old=page;page=to;
 if(matchMedia('(prefers-reduced-motion:reduce)').matches){book();return}
 busy=true;const leaf=document.createElement('div'),F=mk('f'),B=mk('b'),T=two(),L=b.children[0],R=b.children[1];leaf.className='leaf '+(d>0?'fw':'bw');
 // forward: the right page lifts and lands on the left, with the new left page on its back. Backward is the mirror image.
 if(T){fill(F,d>0?old+1:old);fill(B,d>0?page:page+1);d>0?fill(R,page+1):fill(L,page)}
 else if(d>0){fill(F,old);fill(L,page)}else fill(F,page);
 leaf.append(F);if(T)leaf.append(B);b.append(leaf);leaf.inert=true;pager();
 const done=()=>{if(!busy)return;busy=false;book()};leaf.addEventListener('animationend',done,{once:true});setTimeout(done,1000)};
const paint=()=>{if(st==='wait'&&window.Kit.state()==='none')st='none';panel();if(document.body.dataset.view!=='trade')return;const me=owner()&&st==='ok',all=items(),by=Object.keys(GM).map(g=>[g,all.filter(c=>c.g===g)]).filter(x=>x[1].length);if(tab&&!by.some(x=>x[0]===tab))tab='';
 $('tadd').hidden=!me;$('tmsg').textContent='';
 const l=all.filter(c=>!tab||c.g===tab).sort(SORT[$('tsort').value]),n=l.reduce((s,c)=>s+c.q,0);
 $('tsum').textContent=st==='ok'?`${plural(n,'card')} to trade, worth ${money(l.reduce((s,c)=>s+c.q*(val(c)||0),0),'EUR')}`:'';
 $('tfoot').textContent=`Prices: TCGplayer market price in euros, or the Cardmarket trend for cards from my sets${asOf?`, updated ${new Date(asOf+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})}`:''}. A starting point for a fair trade. Not counted in the value of my collection.`;
 const sig=JSON.stringify([l.map(c=>[c.k,c.q,val(c),c.n,c.ph,slots[c.k],!!c.draw]),tab,me,st,want,two()]);if(sig===drawn||busy)return;drawn=sig;
 $('ttabs').innerHTML=by.length>1?[['','All','#fff6e2',all],...by.map(([g,x])=>[g,GM[g][0],GM[g][1],x])].map(([g,t,c,x])=>`<button type="button" data-g="${g}" style="--g:${c}" aria-pressed="${tab===g}">${esc(t)} <span>${x.reduce((s,c)=>s+c.q,0)}</span></button>`).join(''):'';
 cells=layout(l);const f=document.activeElement?.closest?.('.pocket')?.dataset.k;book();if(f)$('book').querySelector(`[data-k="${CSS.escape(f)}"]`)?.focus();
 if($('tz').open)cur&&l.some(c=>c.k===cur)?pull(cur):$('tz').close();deal()};
// ---- pulled out card ----
const find=k=>items().find(c=>c.k===k);
const pull=k=>{const c=find(k);if(!c)return;cur=k;const me=owner()&&st==='ok',w=want[k]||0;const pic=face($('tzi'),c);$('tzi').setAttribute('aria-label',c.n);$('tzn').textContent=c.n;$('tzm').textContent=[c.gn||GM[c.g][0],c.r,c.no,c.l].filter(Boolean).join(' · ');$('tzp').textContent=money(val(c),'EUR')+(c.q>1?`, ${c.q} copies`:'');
 $('tzw').hidden=me;$('tzw').innerHTML=!w?'<button type="button" data-w="1">I want this one</button>':`<p>${c.q>1?`${w} of ${c.q} in your trade`:'In your trade'}</p>${w<c.q?'<button type="button" data-w="1">One more</button>':''}<button type="button" class="ghost" data-w="-1">Take out</button>`;
 $('tzo').hidden=!me;$('tzo').innerHTML=!me?'':`<div class="tqty"><button type="button" data-q="-1" aria-label="One copy less">−</button><span>${plural(c.q,'copy').replace('copys','copies')}</span><button type="button" data-q="1" aria-label="One copy more">+</button></div>${c.from?`<p class="hp">This is a double from ${esc(c.from)}. Changing it here changes it there too.</p>`:`${assets?`<label class="fbtn">${c.ph?'Change photo':pic?'Use my own photo':'Add a photo'}<input type="file" id="tph" accept="image/*"></label>`:''}<button type="button" class="link" data-q="x">Remove from binder</button>`}`;
 if(!$('tz').open)$('tz').showModal()};
$('book').addEventListener('click',e=>{const b=e.target.closest('.pocket[data-k]');if(b&&!busy)pull(b.dataset.k)});
$('tzc').addEventListener('click',()=>$('tz').close());
$('tzt').addEventListener('pointermove',e=>{if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const r=$('tzt').getBoundingClientRect();$('tzi').style.transform=`rotateY(${((e.clientX-r.left)/r.width-.5)*24}deg) rotateX(${-((e.clientY-r.top)/r.height-.5)*18}deg)`});$('tzt').addEventListener('pointerleave',()=>$('tzi').style.transform='');
// ---- saving: one document per card ----
const write=async(k,c)=>{const old=saved[k];if(c)saved[k]=c;else delete saved[k];paint();try{c?await db().doc('trade/'+k).set(c):await db().doc('trade/'+k).delete();return true}catch{if(old)saved[k]=old;else delete saved[k];paint();toast('Saving failed. Your last change was undone.');return false}};
const raw=k=>{const c=saved[k];return c&&{...c}};
$('tz').addEventListener('click',e=>{if(e.target===$('tz'))return $('tz').close();const b=e.target.closest('button');if(!b||!cur)return;const c=find(cur);if(!c)return;
 if(b.dataset.w){want[cur]=Math.max(0,Math.min(c.q,(want[cur]||0)+ +b.dataset.w));if(!want[cur])delete want[cur];paint();toast(want[cur]?`${c.n} added to your trade`:`${c.n} taken out`);$('tzw').querySelector('button')?.focus();return}
 if(b.dataset.q){if(!owner())return;const n=b.dataset.q==='x'?0:c.q+ +b.dataset.q,k=cur;if(c.from){c.set(n);if(!n){$('tz').close();toast(`${c.n} is out of the binder`,()=>c.set(c.q))}repaint();return}
  const o=raw(k);if(n)write(k,{...o,q:n});else{$('tz').close();write(k,null).then(y=>y&&toast(`${c.n} removed`,()=>write(k,o)))}}});
$('tz').addEventListener('change',async e=>{const f=e.target.files?.[0];if(!f||!cur)return;const k=cur;toast('Uploading your photo…');
 try{const im=await createImageBitmap(f),s=Math.min(1,900/im.height),v=document.createElement('canvas');v.width=im.width*s;v.height=im.height*s;v.getContext('2d').drawImage(im,0,0,v.width,v.height);const blob=await new Promise(r=>v.toBlob(r,'image/jpeg',.82)),old=raw(k)?.ph,u=await assets.upload(blob,{type:'image/jpeg'});
  if(await write(k,{...raw(k),ph:u.id})){toast('Photo added');if(old)assets.delete(old).catch(()=>{})}}catch{toast('That photo didn’t work. Try another one.')}});
// ---- search and add ----
let game='pkm',L={},res=[];try{const g=localStorage.getItem('aj-tg');if(EX[g])game=g}catch{}
const list=g=>L[g]=L[g]||(g==='pkm'||g==='cyb'?S.load().then(c=>({V:null,rows:c.L.filter(x=>(x.c[0][0]==='c')===(g==='cyb')),art:c.d.art})):Promise.all([fetch(`data/g-${g}.json`).then(r=>{if(!r.ok)throw 0;return r.json()}),g==='rb'?fetch('data/rb-art.json').then(r=>r.json()):{}]).then(([d,art])=>({V:d.v,art,rows:d.sets.flatMap(([r,cs])=>{const rn=norm(r);return cs.map(c=>{const no=norm(c[2]);return{c,r,rn,n:norm(c[1]),no,nz:no.split('/')[0].replace(/^([a-z]*)0+(?=\d)/,'$1'),top:Math.max(...c.slice(3).filter((_,i)=>i%2))}})})}))).catch(()=>{delete L[g];throw 0});
const VP={'':'Add',n:'Normal',h:'Holo',r:'Reverse holo',e:'1st Edition',u:'Unlimited',eh:'1st Edition holo',uh:'Unlimited holo'};
const search=async()=>{const q=norm($('tq').value).trim(),g=game;if(q.length<2){res=[];$('tres').replaceChildren();$('thint').textContent='Type a name, number or set. Tap a version again to add another copy.';return}
 let d;$('thint').textContent=`Loading the ${GM[g][0]} cards…`;try{d=await list(g)}catch{$('thint').textContent='The card list won’t load. Check your connection and type again.';return}if(g!==game||norm($('tq').value).trim()!==q)return;
 const ts=q.split(/\s+/),hit=[];for(const x of d.rows){let s=x.n===q?8:0;for(const t of ts){const z=t.split('/')[0].replace(/^([a-z]*)0+(?=\d)/,'$1');
  if(/\d/.test(t)&&(x.no===t||x.nz===z&&(!t.includes('/')||x.no.endsWith(t.slice(t.indexOf('/'))))))s+=6;else if(x.n===t||x.n.startsWith(t+' '))s+=5;else if((' '+x.n).includes(' '+t))s+=4;else if(x.n.includes(t))s+=2;else if(/\d/.test(t)&&x.no.startsWith(t))s+=2;else if(x.rn.includes(t))s+=1;else{s=-1;break}}if(s>=0)hit.push([s,x])}
 // my Pokémon and Cyberpunk lists rank by value, like My singles. The big games have dozens of printings, so there the plain and newest one comes first
 const odd=x=>/[\(\[]/.test(x.c[1])?1:0;hit.sort((a,b)=>b[0]-a[0]||(d.V?odd(a[1])-odd(b[1]):b[1].top-a[1].top));res=hit.slice(0,12).map(h=>card(g,d,h[1]));$('thint').textContent=!hit.length?'Nothing found. Check the number on the card, or add it by hand below.':hit.length>12?`Showing 12 of ${hit.length.toLocaleString('en-GB')}. Add a number or set name to narrow it down.`:plural(hit.length,'card')+' found';
 $('tres').innerHTML=res.map((v,i)=>`<div class="hit"><span></span><div><h3>${esc(v[0].n)}</h3><small>${esc([v[0].no,v[0].r].filter(Boolean).join(' · '))}</small></div><div class="chips">${v.map((c,j)=>`<button type="button" class="chip" data-i="${i}" data-j="${j}"><span>${esc(c.vl)}</span><b>${esc(money(c.p,'EUR'))}</b></button>`).join('')}</div></div>`).join('');[...$('tres').children].forEach((e,i)=>face(e.firstElementChild,res[i][0]))};
// one search hit = a list of cards, one per version (foil, 1st edition…)
const card=(g,d,x)=>{const c=x.c,o=[];for(let j=3;j<c.length;j+=2){const l=d.V?d.V[c[j]]:VP[c[j]];o.push({key:`${g}-${c[0]}${d.V?'-':''}${c[j]}`,vl:l,g,n:c[1],no:c[2]||'',r:x.r,l:c.length>5||!['Normal','Add'].includes(l)?l:'',p:c[j+1]||null,...(d.art[c[0]]!=null?{a:d.art[c[0]]}:{})})}return o};
$('tres').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;const {key,vl,...c}=res[b.dataset.i][b.dataset.j],o=raw(key);add(key,c,o)});
const add=(k,c,o)=>{const q=(o?.q||0)+1;write(k,{...c,...o,q,t:o?.t||Date.now()}).then(y=>y&&toast(`${c.n} added${q>1?`, ${q} copies next to each other`:''}`,()=>o?write(k,o):write(k,null)));if(tab&&tab!==c.g)tab='';paint();const i=cells.findIndex(x=>x?.k===k);if(i>=0){page=Math.floor(i/9);book()}};
const games=()=>{$('tgames').innerHTML=Object.keys(EX).map(g=>`<button type="button" class="tog" data-g="${g}" aria-pressed="${g===game}">${GM[g][0]}</button>`).join('');$('tq').placeholder=EX[game]};
$('tgames').addEventListener('click',e=>{const g=e.target.dataset.g;if(!g)return;game=g;try{localStorage.setItem('aj-tg',g)}catch{}games();$('tgames').querySelector(`[data-g=${g}]`).focus();$('tres').replaceChildren();search()});
let deb;$('tq').addEventListener('input',()=>{clearTimeout(deb);deb=setTimeout(search,160)});$('tq').addEventListener('focus',()=>list(game).catch(()=>{}));
$('tform').addEventListener('submit',e=>{e.preventDefault();const n=$('hn').value.trim(),t=$('hp').value.replace(/[€\s]/g,''),p=t?+(t.includes(',')?t.replace(/\./g,'').replace(',','.'):t):null;if(!n)return;if(p!=null&&!(p>=0&&p<1e7)){toast('Type the value as a number, like 5 or 12,50');return}
 const gn=$('hg').value.trim(),g=Object.keys(EX).find(k=>norm(GM[k][0])===norm(gn))||'oth';add('hand-'+Date.now().toString(36),{g,...(g==='oth'&&gn?{gn}:{}),n,no:'',r:$('hr').value.trim(),l:'',p:p==null?null:Math.round(p*100)/100});e.target.reset();$('hn').focus()});
// ---- trade request ----
const picks=()=>Object.entries(want).map(([k,n])=>({c:find(k),n})).filter(x=>x.c);
const msg=()=>{const l=picks(),n=$('dwho').value.trim(),o=$('dof').value.trim();return`Hey Arne!${n?` It’s ${n}.`:''} I’d like to trade for:\n${l.map(({c,n})=>`- ${n>1?n+'x ':''}${c.n}${[c.no,c.l].filter(Boolean).length?` (${[c.no,c.l].filter(Boolean).join(', ')})`:''}`).join('\n')}${o?`\nI can offer: ${o}`:''}`};
const deal=()=>{const l=picks(),me=owner()&&st==='ok';$('deal').hidden=me||!cells.length;$('dnone').hidden=!!l.length;$('dbox').hidden=!l.length;$('dl').innerHTML=l.map(({c,n})=>`<li>${n>1?n+' × ':''}${esc(c.n)} <span>${esc(money(val(c)==null?null:val(c)*n,'EUR'))}</span></li>`).join('');text()};
const text=()=>{$('dmsg').textContent=msg();$('dwa').href='https://wa.me/?text='+encodeURIComponent(msg())};
$('dform').addEventListener('input',text);$('dform').addEventListener('submit',e=>e.preventDefault());$('dcopy').addEventListener('click',()=>copy(msg(),'Copied. Now send it to me!'));$('dclear').addEventListener('click',()=>{want={};paint()});
// ---- controls ----
$('tprev').addEventListener('click',()=>turn(-1));$('tnext').addEventListener('click',()=>turn(1));$('tsort').addEventListener('change',()=>{page=0;paint()});
$('ttabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;tab=b.dataset.g;page=0;paint();$('ttabs').querySelector(`[data-g="${tab}"]`)?.focus()});
document.addEventListener('keydown',e=>{if(document.body.dataset.view!=='trade'||document.querySelector('dialog[open]')||e.target.closest('input,select,textarea'))return;if(e.key==='ArrowRight')turn(1);if(e.key==='ArrowLeft')turn(-1)});
let tx=null;$('book').addEventListener('touchstart',e=>tx=[e.touches[0].clientX,e.touches[0].clientY],{passive:true});$('book').addEventListener('touchend',e=>{if(!tx)return;const x=e.changedTouches[0].clientX-tx[0],y=e.changedTouches[0].clientY-tx[1];tx=null;if(Math.abs(x)>45&&Math.abs(x)>Math.abs(y)*1.4)turn(x<0?1:-1)});
new ResizeObserver(()=>{if(!busy&&document.body.dataset.view==='trade')paint()}).observe($('book'));
// ---- card collection page ----
let ps='';const panel=()=>{const l=items().sort(SORT.hi),n=l.reduce((s,c)=>s+c.q,0),t=l.filter(c=>c.draw||c.ph||c.a!=null||slots[c.k]!=null).slice(0,6),sig=JSON.stringify([st,n,t.map(c=>[c.k,c.ph]),l.reduce((s,c)=>s+c.q*(val(c)||0),0)]);if(sig===ps)return;ps=sig;$('tbn').textContent=st==='ok'&&n?`${plural(n,'card')}, worth ${money(l.reduce((s,c)=>s+c.q*(val(c)||0),0),'EUR')}`:'';
 $('tbf').replaceChildren(...Array.from({length:6},(_,i)=>{const e=document.createElement('span'),w=document.createElement('i');if(t[i]){face(e,t[i]);w.append(e)}return w}))};
const enter=()=>{drawn='';window.Kit.sets().then(paint,()=>{});paint()};
fetch('data/trade.json').then(r=>r.ok?r.json():{}).then(d=>{slots=d;drawn='';paint()}).catch(()=>{});
const connect=()=>{db().collection('trade').onSnapshot(s=>{const o={};s.docs.forEach(d=>{const c=d.data();if(c?.n)o[d.id]=c});saved=o;if(!s.metadata?.fromCache||s.docs.length)st='ok';paint()},()=>{st='none';paint()});
 db().doc('prices/trade').onSnapshot(s=>{if(s.exists){live=s.data().p||{};asOf=s.data().asOf||'';paint()}},()=>{});if(owner())window.claude.use('assets').then(a=>{assets=a;drawn='';paint()},()=>{})};
if(!window.claude?.use)st='none';
games();search();window.Trade={paint,connect,enter};
}
