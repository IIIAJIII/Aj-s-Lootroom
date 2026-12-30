{
// ===== Scoreboard for board game sessions =====
// db: plays/<id> {g:game id, d:'2026-12-30', p:[{n:name, s:place}], o:'won'|'lost' for co-op, c:note, t:saved at}
// place: 1, 2, 3, 99 = last, 0 = just took part. One document per play, so two devices never overwrite each other.
const {$,esc,toast,plural,db,owner}=window.Kit;
const G=id=>GAMES.find(g=>g.id===id)||{id,n:id,k:''},ORD={1:'1st',2:'2nd',3:'3rd',99:'Last',0:'Played'},HUE=['#e4483a','#2f7fd1','#f2b632','#3f9a54','#e8792b','#8a5bc4','#f4efe2','#3a3a42'];
let plays=[],st='wait',more=false,drawn='',ed=null,who=[];
const hue=n=>{const a=[...new Set([...plays].sort((a,b)=>a.t-b.t).flatMap(p=>p.p.map(x=>x.n)))];return HUE[Math.max(0,a.indexOf(n))%HUE.length]};
const meep=c=>`<svg class="mp" viewBox="0 0 64 64" aria-hidden="true"><path fill="${c}" stroke="#22120a" stroke-width="2.500" stroke-linejoin="round" d="M32 5a10 10 0 0 0-9 14c-8 3-18 6-18 12 0 4 6 5 13 4L9 57h18l5-11 5 11h18l-9-22c7 1 13 0 13-4 0-6-10-9-18-12a10 10 0 0 0-9-14z"/></svg>`;
const date=d=>new Date(d+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
const sorted=()=>[...plays].sort((a,b)=>b.d.localeCompare(a.d)||b.t-a.t);
const winners=p=>p.p.filter(x=>x.s===1).map(x=>x.n);
const names=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' and '+l.at(-1);
const table=l=>{const T={};l.forEach(p=>p.p.forEach(x=>{const r=T[x.n]??={n:x.n,w:0,p:0,c:0,2:0,3:0,l:0};r.p++;if(p.o)return;r.c++;if(x.s===1)r.w++;if(x.s===2)r[2]++;if(x.s===3)r[3]++;if(x.s===99)r.l++}));return Object.values(T).sort((a,b)=>b.w-a.w||b[2]-a[2]||b[3]-a[3]||a.p-b.p||a.n.localeCompare(b.n))};
const paint=()=>{if(st==='wait'&&window.Kit.state()==='none')st='none';const me=owner()&&st==='ok',sel=$('scg').value;
 const sig=JSON.stringify([plays,st,me,sel,more]);if(sig===drawn)return;drawn=sig;
 $('logplay').hidden=!me;document.querySelectorAll('.lp').forEach(b=>b.hidden=!me);
 GAMES.forEach(g=>{const l=sorted().filter(p=>p.g===g.id),e=$(g.id).querySelector('.lastw');e.hidden=!l.length;if(l.length){const p=l[0],w=winners(p);e.textContent=`Played ${l.length===1?'once':l.length+' times'}. `+(p.o?`Last time ${p.o==='won'?'we won':'the game won'}.`:w.length?`Last winner: ${names(w)}.`:'')}});
 const ids=[...new Set(plays.map(p=>p.g))].map(G).sort((a,b)=>a.n.localeCompare(b.n));$('scg').innerHTML='<option value="">All games</option>'+ids.map(g=>`<option value="${esc(g.id)}">${esc(g.n)}</option>`).join('');$('scg').value=ids.some(g=>g.id===sel)?sel:'';
 const l=sorted().filter(p=>!$('scg').value||p.g===$('scg').value),T=table(l),comp=T.filter(r=>r.w);
 $('scm').textContent=st==='wait'?'Fetching the scores…':st==='none'?'Sign in to Claude to see the scores.':!plays.length?(me?'No plays yet. Log your first game night and the podium fills up.':'No plays yet. Who takes the first win?'):'';
 $('podium').hidden=!comp.length;$('podium').innerHTML=[1,0,2].map(i=>comp[i]?`<div class="st s${i+1}">${meep(hue(comp[i].n))}<b>${esc(comp[i].n)}</b><span>${plural(comp[i].w,'win')}</span></div>`:`<div class="st s${i+1}"><i></i></div>`).join('');
 $('sct').innerHTML=T.length?`<table><thead><tr><th>Player</th><th>Wins</th><th>2nd</th><th>3rd</th><th>Last</th><th>Played</th><th>Win rate</th></tr></thead><tbody>${T.map(r=>`<tr><th>${meep(hue(r.n))}${esc(r.n)}</th><td class="w">${r.w}</td><td>${r[2]}</td><td>${r[3]}</td><td>${r.l}</td><td>${r.p}</td><td>${r.c?Math.round(r.w/r.c*100)+'%':'–'}</td></tr>`).join('')}</tbody></table>`:'';
 const co=l.filter(p=>p.o),cw=co.filter(p=>p.o==='won').length;$('scc').hidden=!co.length;$('scc').textContent=`Co-op, all of us against the game: ${cw} won, ${co.length-cw} lost. These count as played, not as wins.`;
 const vis=more?l:l.slice(0,6);$('sch').hidden=!l.length;$('scmore').hidden=l.length<=6;$('scmore').textContent=more?'Show fewer plays':`Show all ${l.length} plays`;
 $('scl').innerHTML=vis.map(p=>{const g=G(p.g),o=[...p.p].sort((a,b)=>(a.s||50)-(b.s||50));return`<li data-id="${esc(p.id)}">${g.img?`<img src="${g.img}" alt="" loading="lazy">`:''}<div><p class="wh2"><b>${esc(g.n)}</b> <span>${esc(date(p.d))}</span></p><p class="pp">${p.o?`<span class="r${p.o==='won'?1:99}">${p.o==='won'?'We won':'The game won'}</span>`:''}${o.map(x=>`<span class="r${p.o?0:x.s}">${p.o||!x.s?'':`<i>${ORD[x.s]}</i> `}${esc(x.n)}</span>`).join('')}</p>${p.c?`<p class="nt">${esc(p.c)}</p>`:''}</div>${me?'<div class="ea"><button type="button" class="link" data-e="1">Edit</button><button type="button" class="link" data-x="1">Delete</button></div>':''}</li>`}).join('')};
$('scg').addEventListener('change',paint);$('scmore').addEventListener('click',()=>{more=!more;paint()});
// ---- form ----
const known=()=>{const n={};plays.forEach(p=>p.p.forEach(x=>n[x.n]=(n[x.n]||0)+1));return[...new Set(['AJ',...Object.keys(n).sort((a,b)=>n[b]-n[a]),...who.map(x=>x.n)])]};
let coop='';
const form=()=>{const g=G($('plg').value),co=g.k==='coop';
 $('plw').innerHTML=known().map(n=>`<button type="button" class="tog" data-n="${esc(n)}" aria-pressed="${who.some(x=>x.n===n)}">${esc(n)}</button>`).join('');
 $('plr').hidden=!who.length;$('plrl').textContent=co?'How did it end?':'Who finished where?';
 $('plres').innerHTML=co?`<div class="seg">${[['won','We won'],['lost','The game won']].map(([k,t])=>`<button type="button" class="tog" data-o="${k}" aria-pressed="${coop===k}">${t}</button>`).join('')}</div>`:who.map((x,i)=>`<div class="row"><b>${esc(x.n)}</b><div class="seg">${[1,2,3,99].map(s=>`<button type="button" class="tog" data-i="${i}" data-s="${s}" aria-pressed="${x.s===s}" aria-label="${esc(x.n)}: ${ORD[s]}">${ORD[s]}</button>`).join('')}</div></div>`).join('')+'<p class="hp">Only the winner is needed. A tie? Give both the same place.</p>';$('ple').textContent=''};
const today=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
const openForm=(g,p)=>{ed=p||null;who=p?p.p.map(x=>({...x})):[];coop=p?.o||'';$('plh').textContent=p?'Edit play':'Log a play';$('plg').innerHTML=[...GAMES].sort((a,b)=>a.n.localeCompare(b.n)).map(x=>`<option value="${x.id}">${esc(x.n)}</option>`).join('');$('plg').value=p?.g||g||$('scg').value||GAMES[0].id;$('pld').value=p?.d||today();$('pld').max=today();$('plt').value=p?.c||'';$('pln').value='';form();$('plog').showModal();$('plog').scrollTop=0};
const keep=(sel,f)=>{f();form();$('plog').querySelector(sel)?.focus()};
$('plog').addEventListener('click',e=>{if(e.target===$('plog'))return $('plog').close();const b=e.target.closest('.tog');if(!b)return;const d=b.dataset;
 if(d.n!=null)keep(`[data-n="${CSS.escape(d.n)}"]`,()=>{who=who.some(x=>x.n===d.n)?who.filter(x=>x.n!==d.n):[...who,{n:d.n,s:0}]});
 else if(d.o)keep(`[data-o=${d.o}]`,()=>coop=coop===d.o?'':d.o);
 else keep(`[data-i="${d.i}"][data-s="${d.s}"]`,()=>{const x=who[+d.i];x.s=x.s===+d.s?0:+d.s})});
const newP=()=>{const n=$('pln').value.trim().replace(/\s+/g,' ');if(!n)return;const h=known().find(k=>k.toLowerCase()===n.toLowerCase())||n;if(!who.some(x=>x.n===h))who.push({n:h,s:0});$('pln').value='';form();$('pln').focus()};
$('plb').addEventListener('click',newP);$('pln').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();newP()}});
$('plg').addEventListener('change',form);$('plx').addEventListener('click',()=>$('plog').close());
$('plf').addEventListener('submit',async e=>{e.preventDefault();newP();const g=G($('plg').value),co=g.k==='coop';
 const err=!who.length?'Pick at least one player.':co&&!coop?'Choose who won: you or the game.':!co&&!who.some(x=>x.s===1)?'Give at least one player 1st place.':'';if(err){$('ple').textContent=err;return}
 const id=ed?.id||'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),doc={g:g.id,d:$('pld').value,p:who.map(x=>({n:x.n,s:co?0:x.s})),c:$('plt').value.trim(),t:ed?.t||Date.now(),...(co?{o:coop}:{})};
 const b=$('plf').querySelector('[type=submit]');b.disabled=true;try{await db().doc('plays/'+id).set(doc);$('plog').close();toast(ed?'Play updated':'Play saved')}catch{$('ple').textContent='Saving failed. Check your connection and try again.'}b.disabled=false});
$('logplay').addEventListener('click',()=>openForm());$('list').addEventListener('click',e=>{const b=e.target.closest('[data-play]');if(b)openForm(b.dataset.play)});
$('scl').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const p=plays.find(x=>x.id===b.closest('li').dataset.id);if(!p)return;if(b.dataset.e)return openForm('',p);
 const {id,...doc}=p;try{await db().doc('plays/'+id).delete();toast('Play deleted',()=>db().doc('plays/'+id).set(doc).catch(()=>toast('Undo failed')))}catch{toast('Deleting failed. Try again.')}});
const connect=()=>db().collection('plays').onSnapshot(s=>{plays=s.docs.map(d=>({id:d.id,...d.data()})).filter(p=>Array.isArray(p.p)&&p.d);if(!s.metadata?.fromCache||plays.length)st='ok';paint()},()=>{st='none';paint()});
setTimeout(()=>{if(st==='wait'&&!window.claude?.use){st='none';paint()}},50);
window.Scores={paint,connect};
}
