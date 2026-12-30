// 3D printing page: the filament I have, the animated P1S, and the print request.
// To add, remove or swap a spool, change FILAMENTS only. Names, codes and hex values are Bambu Lab's own (Bambu Studio colour list).
const FILAMENTS=[
{id:'charcoal',n:'Charcoal',c:'Black',code:'11101',hex:'#000000'},
{id:'ash-gray',n:'Ash Gray',c:'Gray',code:'11102',hex:'#9B9EA0'},
{id:'marine-blue',n:'Marine Blue',c:'Blue',code:'11600',hex:'#0078BF'},
{id:'scarlet-red',n:'Scarlet Red',c:'Red',code:'11200',hex:'#DE4343'},
{id:'sakura-pink',n:'Sakura Pink',c:'Pink',code:'11201',hex:'#E8AFCF'},
{id:'ivory-white',n:'Ivory White',c:'White',code:'11100',hex:'#FFFFFF'}];
// No AMS (automatic colour changer) yet. Set to true once I have one: the note about one colour per print then disappears.
const HAS_AMS=false;
{
const $=i=>document.getElementById(i),{esc,copy,plural}=window.Kit,calm=matchMedia('(prefers-reduced-motion:reduce)');
let picked=[];

$('ams').hidden=HAS_AMS;
// ---- spools ----
const spool=f=>{const w=f.n.split(' ');return`<svg viewBox="0 0 200 200" aria-hidden="true"><g class="spin"><circle cx="100" cy="100" r="97" fill="#34393b"/><circle cx="100" cy="100" r="86" fill="${f.hex}"/>${[80,74,68,62,56].map(r=>`<circle cx="100" cy="100" r="${r}" fill="none" stroke="${f.hex==='#000000'?'#fff':'#000'}" stroke-opacity=".17" stroke-width="1.6"/>`).join('')}${[0,120,240].map(a=>`<path d="M89 6h22l-5 48H94z" fill="#34393b" transform="rotate(${a} 100 100)"/>`).join('')}</g><circle cx="100" cy="100" r="53" fill="#34393b"/><circle cx="100" cy="100" r="49" fill="#fbfaf5"/><g text-anchor="middle" fill="#14201c" font-family="Saira Condensed,sans-serif"><text x="100" y="${w[1]?75:80}" font-size="13" font-weight="700">PLA Matte</text>${w.map((t,i)=>`<text x="100" y="${w[1]?97+i*21:107}" font-size="24" font-weight="900">${t}</text>`).join('')}<text x="100" y="${w[1]?135:127}" font-size="13" font-weight="700">${f.code}</text></g></svg>`};
$('spools').innerHTML=FILAMENTS.map(f=>`<button type="button" class="spool" data-fil="${f.id}" aria-pressed="false" aria-label="${f.n}, ${f.c.toLowerCase()}, PLA Matte ${f.code}">${spool(f)}<b class="no" aria-hidden="true"></b><span class="tape" aria-hidden="true">${f.c}</span></button>`).join('');
$('fillist').innerHTML=FILAMENTS.map(f=>`<tr><th scope="row"><i style="background:${f.hex}"></i>${f.n}</th><td>${f.c}</td><td>PLA Matte</td><td>${f.code}</td><td>${f.hex}</td></tr>`).join('');
const chosen=()=>picked.map(i=>FILAMENTS.find(f=>f.id===i));
const toggle=id=>{picked=picked.includes(id)?picked.filter(x=>x!==id):[...picked,id];document.querySelectorAll('.spool').forEach(b=>{const n=picked.indexOf(b.dataset.fil);b.setAttribute('aria-pressed',n>=0);b.querySelector('.no').textContent=n>=0?n+1:''});
 $('pchips').innerHTML=chosen().map(f=>`<button type="button" data-fil="${f.id}" aria-label="Remove ${f.n}"><i style="background:${f.hex}"></i>${f.n} <span aria-hidden="true">×</span></button>`).join('')||'<span>No colour picked yet. Tap a spool, or leave it to me.</span>';paint();write()};
$('v-printing').addEventListener('click',e=>{const b=e.target.closest('[data-fil]');if(b)toggle(b.dataset.fil)});

// ---- printer ----
// As on the real P1S the nozzle stays at one height and the bed sinks, so the model is revealed from the bottom up while it moves down.
const MODELS=[
{n:'meeple',w:26,d:'M32 4a10 10 0 0 0-8.6 15.200C16 22 5 27 5 33c0 5 8 5 13 4.500L9 59c-.5 1.500.5 3 2 3h13l8-12 8 12h13c1.500 0 2.500-1.500 2-3l-9-21.500C51 38 59 38 59 33c0-6-11-11-18.400-13.800A10 10 0 0 0 32 4z'},
{n:'rocket',w:16,d:'M32 4C22 13 19 24 20 38L10 49v13l12-7h20l12 7V49L44 38c1-14-2-25-12-34zM32 21a6 6 0 1 1 0 12 6 6 0 0 1 0-12z'},
{n:'castle tower',w:20,d:'M12 4h9v7h6V4h10v7h6V4h9v17l-7 6v22l8 7v6H11v-6l8-7V27l-7-6zM32 32a5 5 0 0 0-5 5v9h10v-9a5 5 0 0 0-5-5z'}];
const TOP=4,BASE=62,S=2.600,NOZ=206;let mi=0,p=0,last=0,raf=0,hold=0;
const paint=()=>{const l=chosen().length?chosen():[FILAMENTS[(mi+2)%FILAMENTS.length]],h=(BASE-TOP)/l.length,m=MODELS[mi];
 $('shape').setAttribute('d',m.d);$('bands').innerHTML=l.map((f,i)=>`<rect x="0" y="${BASE-h*(i+1)}" width="64" height="${h+.3}" fill="${f.hex}"/>`).join('');place()};
const place=()=>{const m=MODELS[mi],done=p>=1,x=done?-104:Math.sin(last/170)*m.w*S*.9,tall=(BASE-TOP)*p;
 $('reveal').setAttribute('y',BASE-tall);$('reveal').setAttribute('height',tall+.01);$('bed').setAttribute('transform',`translate(196 ${NOZ+tall*S+(done?8:0)})`);$('head').setAttribute('transform',`translate(${196+x} 0)`);
 const l=chosen().length?chosen():[FILAMENTS[(mi+2)%FILAMENTS.length]];$('ntip').style.fill=$('tube').style.stroke=l[Math.min(l.length-1,Math.floor(p*l.length))].hex;
 $('lcd1').textContent=done?'Finished':'Printing';$('lcd2').textContent=Math.floor(Math.min(1,p)*100)+'%'};
const step=t=>{const dt=Math.min(60,t-last);last=t;if(p<1){p=Math.min(1,p+dt/11000);if(p>=1)hold=t+2200}else if(t>hold){mi=(mi+1)%MODELS.length;p=0;paint()}place();raf=requestAnimationFrame(step)};
const run=()=>{cancelAnimationFrame(raf);raf=0;if(!seen||document.body.dataset.view!=='printing')return;if(calm.matches){p=.72;last=0;place()}else raf=requestAnimationFrame(t=>{last=t;step(t)})};
let seen=false;new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;run()}).observe($('p1s'));
new MutationObserver(run).observe(document.body,{attributes:true,attributeFilter:['data-view']});calm.addEventListener('change',run);

// ---- request ----
// Same route as borrowing: visitors can't store or upload anything here, so WhatsApp carries the request, and a file goes along in that chat.
const mode=()=>document.querySelector('[name=pmode]:checked').value;
const msg=()=>{const who=$('pwho').value.trim(),link=$('plink').value.trim(),idea=$('pidea').value.trim(),x=$('pextra').value.trim(),c=chosen(),m=mode();
 return[`Hey Arne!${who?` It’s ${who}.`:''} Can you 3D print something for me?`,m==='link'?`Link: ${link||'…'}`:m==='file'?'File: I’ll send it right after this message.':`Idea: ${idea||'…'}`,`${c.length>1?'Colours':'Colour'}: ${c.length?c.map(f=>`${f.n} (${f.code})`).join(', ')+', PLA Matte':'you choose'}`,x&&`Details: ${x}`].filter(Boolean).join('\n')};
const write=()=>{const m=mode();$('lklabel').hidden=m!=='link';$('idlabel').hidden=m!=='idea';$('fihelp').hidden=m!=='file';$('pmsg').textContent=msg();$('pwa').href='https://wa.me/?text='+encodeURIComponent(msg());$('perr').hidden=true;
 $('phelp').textContent=m==='file'?'WhatsApp opens with this message ready. Choose me, press send, then attach your file in the same chat as a document.':'WhatsApp opens with this message ready. Choose me from your contacts and press send.'};
// returns true when something to print is named; otherwise says what is missing
const ok=()=>{const m=mode(),f=m==='link'?$('plink'):m==='idea'?$('pidea'):null;if(!f||f.value.trim())return true;$('perr').textContent=m==='link'?'Paste the link to the model first.':'Tell me what you have in mind first.';$('perr').hidden=false;f.focus();return false};
$('pform').addEventListener('input',write);$('pform').addEventListener('submit',e=>e.preventDefault());
$('pwa').addEventListener('click',e=>{if(!ok())e.preventDefault()});$('pcopy').addEventListener('click',()=>{if(ok())copy(msg(),'Copied. Now send it to me!')});
$('toform').addEventListener('click',()=>{$('ticket').scrollIntoView({behavior:calm.matches?'auto':'smooth',block:'start'});$('pwho').focus({preventScroll:true})});

$('hpn').textContent=plural(FILAMENTS.length,'colour')+' ready to print';$('hpi').innerHTML=FILAMENTS.map(spool).join('');
toggle('marine-blue');toggle('marine-blue');
}
