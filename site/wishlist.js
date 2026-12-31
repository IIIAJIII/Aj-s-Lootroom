// Wishlist on the Warhammer page. Add an item to WISH and the totals and progress follow.
// What I bought is kept in owned/wishlist {have:{id:1|0}}; only the owner can change it. Never rename an id.
{
const WISH=[{name:'Warhammer – Miniature Painting',goal:'A small, good starter set to learn painting official Warhammer 40K miniatures. Nothing I don’t need yet.',items:[
 {id:'painting-handle',n:'Citadel Colour Painting Handle MK2',p:12,img:'w-painting-handle',shop:'Buy at bol',u:'https://www.bol.com/be/nl/p/citadel-painting-handle-mk2/9300000017416587/',d:'An ergonomic holder that keeps a miniature steady and lets me turn it while I paint, without touching the wet paint.'},
 {id:'intercessors-paints',n:'Space Marines: Intercessors + Paints Set (60-11)',p:35,img:'w-intercessors-paints',shop:'Find at bol',u:'https://www.bol.com/be/nl/s/?searchtext=warhammer+intercessors+60-11',d:'The official Warhammer 40K starter set with Space Marines, six paints and a starter brush. The miniatures are push-fit, so no glue needed.'},
 {id:'primer-grey',n:'Vallejo Surface Primer Grey 17 ml (70.601)',p:3.9,img:'w-primer-grey',shop:'Buy at Modelist',u:'https://modelist.be/products/vallejo-primer-grey-17ml',d:'A grey base coat that helps the paint stick to the miniatures. Goes on with a brush and suits any colour scheme.'}]}];
const {$,esc,money,toast,db,owner}=window.Kit,eur=v=>money(v,'EUR'),all=WISH.flatMap(c=>c.items);
let have={},exists=false,known=false,busy=false;
$('wlists').innerHTML=WISH.map(c=>`<h3>${esc(c.name)}</h3><p class="wgoal">${esc(c.goal)}</p><ul>${c.items.map(i=>`<li data-id="${i.id}"><div class="wpic"><img src="img/${i.img}.webp" alt="${esc(i.n)}" loading="lazy"><b class="wstamp" aria-hidden="true">Bought</b></div><div class="wtxt"><h4>${esc(i.n)}</h4><p>${esc(i.d)}</p><p class="wpr">${eur(i.p)}</p><div class="wact"><a href="${esc(i.u)}" target="_blank" rel="noopener">${i.shop}</a><label hidden><input type="checkbox">Bought</label><span class="wst"></span></div></div></li>`).join('')}</ul>`).join('');
const paint=()=>{const me=owner()&&known,t=all.reduce((s,i)=>s+i.p,0),got=all.filter(i=>have[i.id]),left=t-got.reduce((s,i)=>s+i.p,0);
 $('wtot').textContent=eur(t);$('wleft').textContent=known?eur(Math.max(0,left)):'–';$('wprog').textContent=known?`${got.length} of ${all.length} bought`:`${all.length} items`;$('wbar').style.width=got.length/all.length*100+'%';$('wbar').parentNode.setAttribute('aria-valuenow',Math.round(got.length/all.length*100));
 document.querySelectorAll('#wlists li').forEach(e=>{const on=!!have[e.dataset.id];e.classList.toggle('got',on);e.querySelector('label').hidden=!me;e.querySelector('input').checked=on;const s=e.querySelector('.wst');s.hidden=me||!known;s.textContent=on?'Already bought':'Still on my list'})};
$('wlists').addEventListener('change',async e=>{const id=e.target.closest('li')?.dataset.id;if(!id||!owner()||!db())return;const on=e.target.checked?1:0,old=have[id]||0;have={...have,[id]:on};paint();
 // update() changes one item only, so phone and PC never overwrite each other
 try{const r=db().doc('owned/wishlist');exists?await r.update({have:{[id]:on}}):await r.set({have:{[id]:on}},{merge:true});exists=true}catch{have={...have,[id]:old};paint();toast('Saving failed. Your last tick was undone.')}});
$('wgo').addEventListener('click',()=>$('wish').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'}));
const connect=()=>db().doc('owned/wishlist').onSnapshot(n=>{if(n.exists||!n.metadata.fromCache){exists=n.exists;have={...(n.data()?.have||{})};known=true}paint()},()=>{});
paint();window.Wishlist={paint,connect};
}
