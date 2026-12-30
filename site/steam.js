// Video games page: my favourite, the games I played most, and every game with its hours. The numbers live in steamdata.js.
{
const $=i=>document.getElementById(i),{esc}=window.Kit,COLS=10,ROWS=Math.ceil(STEAM.length/COLS),FAV='1091500',TOP=5;
const ALL=STEAM.filter(g=>!g.app),PLAYED=ALL.filter(g=>g.h),by=id=>STEAM.find(g=>g.id===id),num=n=>n<10?n.toLocaleString('en-GB',{maximumFractionDigits:1}):Math.floor(n).toLocaleString('en-GB');
const spr=g=>{const i=STEAM.indexOf(g);return`background-image:url(img/vg-covers.webp);background-size:${COLS*100}% ${ROWS*100}%;background-position:${i%COLS/(COLS-1)*100}% ${Math.floor(i/COLS)/(ROWS-1)*100}%`};
const hrs=g=>g.h?`${num(g.h)}${g.min?'+':''} h`:STEAM_INFO.live?'not played':'not shown',max=PLAYED[0].h;
// my own words, from my Steam reviews
const SAID={594650:'Avto go brrrrrrrrrrrrrrrr',730:'FIX POINT SYSTEM',629760:'HAHA MAUL GOES CRONCH',440:'its fine its free..',251570:'great game but its boring to play alone',1341290:'Plz give me more then 10 hours playtime!'},NO=['730'];

const total=PLAYED.reduce((n,g)=>n+g.h,0);
$('vtot').textContent=STEAM_INFO.live?num(total):num(Math.floor(total/10)*10)+'+';$('vown').textContent=STEAM_INFO.owned;if(STEAM_INFO.live)$('vnote').innerHTML=`Straight from <a href="https://steamcommunity.com/profiles/76561198149289368/" target="_blank" rel="noopener">my Steam profile</a>, last updated on ${esc(STEAM_INFO.date)}.`;$('vdays').textContent=Math.floor(total/24);
$('vtop').innerHTML=PLAYED.slice(0,TOP).map((g,i)=>`<li><i style="${spr(g)}"></i><div><span class="vr">${i+1}</span><b>${esc(g.n)}</b><strong>${num(g.h)} <small>hours</small></strong></div></li>`).join('');

// ---- just bought: a game leaves this list by itself one month after it joined my library ----
const until=g=>{const[y,m,d]=g.at.split('-').map(Number),e=new Date(y,m,d);if(e.getDate()!==d)e.setDate(0);return e},fresh=ALL.filter(g=>g.at&&new Date()<until(g)).sort((a,b)=>b.at.localeCompare(a.at)||a.n.localeCompare(b.n));
$('vnew').hidden=!fresh.length;$('vnew').querySelector('ul').innerHTML=fresh.map(g=>`<li><i style="${spr(g)}"></i><div><b>${esc(g.n)}</b><time datetime="${g.at}">${new Date(g.at+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'long'})}</time><strong>${g.h?hrs(g)+' so far':'Not played yet'}</strong></div></li>`).join('');

// ---- all games ----
let view='grid',band='all';
const BAND={all:()=>true,big:g=>g.h>=100,mid:g=>g.h>=10&&g.h<100,low:g=>g.h&&g.h<10};
Object.entries(BAND).forEach(([k,f])=>{document.querySelector(`[data-band=${k}] span`).textContent=ALL.filter(f).length});
const draw=()=>{const q=$('vq').value.trim().toLowerCase(),s=$('vsort').value;
 const l=ALL.filter(g=>BAND[band](g)&&g.n.toLowerCase().includes(q)).sort((a,b)=>s==='name'?a.n.localeCompare(b.n):s==='new'?(b.y||0)-(a.y||0)||(b.h||0)-(a.h||0):s==='least'?(a.h||1e9)-(b.h||1e9):(b.h||0)-(a.h||0));
 $('vgames').className=view;$('vgames').innerHTML=l.map(g=>`<li${g.id===FAV?' class="fv"':''}><i style="${spr(g)}"></i><b>${esc(g.n)}${g.id===FAV?' <em>Favourite</em>':''}</b><span class="yr">${g.y||''}</span><strong${g.h?'':' class="nh"'}>${hrs(g)}</strong><u style="width:${g.h?Math.max(1.5,Math.sqrt(g.h/max)*100):0}%"></u></li>`).join('');
 $('vcount').textContent=l.length===ALL.length?`${ALL.length} of the ${STEAM_INFO.owned} I own`:`${l.length} ${l.length===1?'game':'games'}`;$('vnone').hidden=!!l.length;
 document.querySelectorAll('[data-band]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.band===band));document.querySelectorAll('[data-vv]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.vv===view))};
$('vq').addEventListener('input',draw);$('vsort').addEventListener('change',draw);$('vform').addEventListener('submit',e=>e.preventDefault());
$('v-video-games').addEventListener('click',e=>{const b=e.target.closest('[data-band],[data-vv]');if(!b)return;if(b.dataset.band)band=b.dataset.band;else view=b.dataset.vv;draw()});
draw();

$('says').innerHTML=Object.keys(SAID).sort((a,b)=>by(b).h-by(a).h).map(i=>{const g=by(i);return`<figure><i style="${spr(g)}"></i><div><blockquote>${esc(SAID[i])}</blockquote><figcaption><b>${esc(g.n)}</b>${NO.includes(i)?'Not recommended':'Recommended'} after ${num(g.h)} hours</figcaption></div></figure>`}).join('');
$('hvn').textContent=$('vtot').textContent+' hours on Steam';
}
