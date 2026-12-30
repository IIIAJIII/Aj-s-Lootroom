// My books. One record per book, books.js also draws the bookcase and the list, so a new book is one record plus a cover in img/.
// s shelf, n title, sub subtitle, by author, lang language of my copy, date (date of this edition or first release), pub publisher, pg pages,
// st Goodreads stars, sc number of ratings, h height on the shelf (1 = tallest), d pitch, set {n: series name, no: part}, warn extra note
const SHELVES=[
 {k:'story',h:'Stories',t:'Virtual worlds, plague years and one very bad wedding.'},
 {k:'make',h:'Making games',t:'How games and the screens around them get made.'},
 {k:'money',h:'Money',t:'How to earn it, trade it and spend it well.'}];
const BOOKS=[
{id:'ready-player-one',s:'story',n:'Ready Player One',by:'Ernest Cline',lang:'English',date:'April 2012 (first in 2011)',pub:'Arrow',pg:384,st:4.22,sc:1361159,h:.94,img:'img/b-rpo.webp',set:{n:'Ready Player One',no:1},
 d:'In 2044 everyone escapes into the OASIS, a giant virtual world. Its creator dies and hides his fortune behind a trail of eighties game puzzles, and teenager Wade Watts goes after it.'},
{id:'ready-player-two',s:'story',n:'Ready Player Two',by:'Ernest Cline',lang:'English',date:'November 2021 (first in 2020)',pub:'Arrow',pg:384,st:3.44,sc:198681,h:.94,img:'img/b-rpt.webp',set:{n:'Ready Player One',no:2},
 d:'Days after winning the contest, Wade finds one more secret in the OASIS: technology that changes the world, and a new quest that comes with it. Read part one first.'},
{id:'between-two-fires',s:'story',n:'Between Two Fires',by:'Christopher Buehlman',lang:'English',date:'March 2026 (first in 2012)',pub:'Gollancz',pg:432,st:4.15,sc:129702,h:.96,img:'img/b-fires.webp',
 d:'France, 1348. A disgraced knight protects a girl who says the plague is only the start, and that fallen angels are waging a new war on heaven. Medieval horror on the road to Avignon.'},
{id:'lord-fouls-bane',s:'story',n:'Lord Foul’s Bane',by:'Stephen R. Donaldson',lang:'English',date:'1996 reprint (first in 1977)',pub:'Harper Voyager',pg:540,st:3.71,sc:50823,h:.8,img:'img/b-bane.webp',set:{n:'The Chronicles of Thomas Covenant',no:1},
 d:'A bitter outcast wakes up in a magical land that takes him for a legendary hero. He refuses to believe any of it is real. Classic fantasy with a lead who is hard to like.'},
{id:'wedding-day-massacre',s:'story',n:'Wedding Day Massacre',by:'Aron Beauregard',lang:'English',date:'March 2021',pub:'Maggot Press',pg:224,st:3.98,sc:1189,h:.88,img:'img/b-wedding.webp',warn:'Extreme horror, for adults with a strong stomach.',
 d:'A perfect wedding at a remote venue, until it turns out that someone picked the spot for a much darker reason.'},
{id:'how-games-move-us',s:'make',n:'How Games Move Us',sub:'Emotion by Design',by:'Katherine Isbister',lang:'English',date:'March 2016',pub:'MIT Press',pg:167,st:3.58,sc:505,h:.84,img:'img/b-emotion.webp',
 d:'How do games make you feel something? Isbister takes popular, indie and art games apart to show which design choices create real emotion.'},
{id:'blood-sweat-and-pixels',s:'make',n:'Blood, Sweat, and Pixels',by:'Jason Schreier',lang:'English',date:'September 2017',pub:'Harper Paperbacks',pg:353,st:4.19,sc:26031,h:.88,img:'img/b-pixels.webp',
 d:'The stories behind how games really get made, from huge studios to one person in a bedroom. After this you will be amazed that any game ever ships.'},
{id:'designing-creatures-and-characters',s:'make',n:'Designing Creatures and Characters',sub:'How to Build an Artist’s Portfolio for Video Games, Film, Animation and More',by:'Marc Taro Holmes',lang:'English',date:'October 2016',pub:'IMPACT Books',pg:192,st:4.28,sc:69,h:.98,img:'img/b-creatures.webp',
 d:'A veteran art director walks you through concept art for games and film, from the first sketch to a portfolio that gets you hired.'},
{id:'dont-make-me-think',s:'make',n:'Don’t Make Me Think, Revisited',sub:'A Common Sense Approach to Web Usability',by:'Steve Krug',lang:'English',date:'2014, third edition (first in 2000)',pub:'New Riders',pg:216,st:4.24,sc:31226,h:.86,img:'img/b-krug.webp',
 d:'The classic on usability: people don’t read, they scan. Short, funny and useful for anyone who builds a website, an app or a game menu.'},
{id:'de-economie-van-je-leven',s:'money',n:'De economie van je leven',sub:'Hoe geld werkt en wat jij ermee kunt bereiken',by:'Chris Sugira',lang:'Dutch',date:'September 2025',pub:'Borgerhoff & Lamberigts',pg:295,st:3.89,sc:32,h:.9,img:'img/b-economie.webp',
 d:'The big money choices in life, explained clearly: your wage, taxes, budgeting and investing.'},
{id:'the-art-of-spending-money',s:'money',n:'The Art of Spending Money',sub:'Simpele keuzes voor een rijker leven',by:'Morgan Housel',lang:'Dutch',date:'October 2025',pub:'Kosmos Uitgevers, translated by Paul Janse',pg:272,st:4.10,sc:30496,h:.86,img:'img/b-spending.webp',
 d:'Most money books are about earning and saving. This one asks what spending does for you, and why more stuff rarely makes you happier.'},
{id:'the-crypto-trader',s:'money',n:'The Crypto Trader',sub:'How anyone can make money trading Bitcoin and other cryptocurrencies',by:'Glen Goodman',lang:'English',date:'May 2019',pub:'Harriman House',pg:254,st:4.17,sc:283,h:.88,img:'img/b-crypto.webp',
 d:'A trader shows the real trades and rules behind his crypto profits, and how he limits his losses when the market turns.'}];
{
const {$,esc,plural}=window.Kit;
const stars=b=>`<span class="stars" role="img" aria-label="${b.st} out of 5 stars on Goodreads"><i style="width:${b.st/5*100}%"></i></span>`;
const rate=b=>`<p class="rate">${stars(b)}<b>${b.st.toFixed(2)}</b><span>${b.sc.toLocaleString('en')} ratings</span></p>`;
const lang=b=>`<span class="lang" data-l="${b.lang}">${b.lang}</span>`;
// books of one series stand together in one group on the shelf
const groups=l=>l.reduce((o,b)=>{const g=o.find(x=>b.set&&x[0].set?.n===b.set.n);g?g.push(b):o.push([b]);return o},[]);
const END={make:'<svg class="prop" preserveAspectRatio="xMidYMax meet" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 4a10 10 0 0 0-8.6 15.200C16 22 5 27 5 33c0 5 8 5 13 4.500L9 59c-.5 1.5.5 3 2 3h13l8-12 8 12h13c1.5 0 2.5-1.5 2-3l-9-21.500C51 38 59 38 59 33c0-6-11-11-18.4-13.800A10 10 0 0 0 32 4z"/></svg>',money:'<span class="prop coins" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>',story:''};
$('btotal').textContent=BOOKS.length;
$('bcase').innerHTML=SHELVES.map(s=>{const l=BOOKS.filter(b=>b.s===s.k);return`<section class="shelf" aria-label="${s.h}"><h2>${s.h}</h2><div class="row">${groups(l).map(g=>`<div class="grp${g.length>1?' duo':''}">${g.map(b=>`<button type="button" class="book" data-book="${b.id}" style="--h:${b.h};--t:${Math.round(4+b.pg/45)}px" aria-label="${esc(b.n)} by ${esc(b.by)}"><img src="${b.img}" alt=""></button>`).join('')}</div>`).join('')}${END[s.k]}</div></section>`}).join('');
$('blist').innerHTML=SHELVES.map(s=>`<section><h2>${s.h}</h2><p class="bt">${s.t}</p><div class="bgrid">${BOOKS.filter(b=>b.s===s.k).map(b=>`<article class="bk" id="${b.id}"><img src="${b.img}" alt="Cover of ${esc(b.n)}" loading="lazy"><div><h3>${esc(b.n)}</h3>${b.sub?`<p class="bsub">${esc(b.sub)}</p>`:''}<p class="by">${esc(b.by)}</p>${rate(b)}<p class="d">${esc(b.d)}</p>${b.warn?`<p class="warn">${esc(b.warn)}</p>`:''}<dl><div><dt>Language</dt><dd>${lang(b)}</dd></div><div><dt>Published</dt><dd>${esc(b.date)}</dd></div><div><dt>Publisher</dt><dd>${esc(b.pub)}</dd></div><div><dt>Pages</dt><dd>${b.pg}</dd></div>${b.set?`<div><dt>Series</dt><dd>${esc(b.set.n)}, part ${b.set.no}</dd></div>`:''}</dl><button type="button" data-borrow="${b.id}">I want to borrow this</button></div></article>`).join('')}</div></section>`).join('');
const go=id=>{const e=$(id);document.querySelectorAll('.bk.chosen').forEach(x=>x.classList.remove('chosen'));e.classList.add('chosen');e.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'center'});e.querySelector('button').focus({preventScroll:true})};
$('bcase').addEventListener('click',e=>{const b=e.target.closest('[data-book]');if(b)go(b.dataset.book)});

// ---- borrowing ----
// The page can't send anything by itself (friends have no account here), so it hands a ready-made message to WhatsApp or the clipboard.
// WhatsApp then asks which contact to send it to, so my phone number never has to be on this page.
let what=null;
const msg=()=>{const n=$('bwho').value.trim(),w=$('bwhen').value.trim();return`Hey Arne!${n?` It’s ${n}.`:''} Can I borrow your copy of ${what.n}${what.by&&what.pg?` by ${what.by}`:''}?${w?` I’d like it ${w}.`:''}`};
const draw=()=>{$('bmsg').textContent=msg();$('bwa').href='https://wa.me/?text='+encodeURIComponent(msg())};
const ask=id=>{what=BOOKS.find(b=>b.id===id)||GAMES.find(g=>g.id===id);if(!what)return;$('bimg').src=what.img;$('bname').textContent=what.n;$('bkind').textContent=what.pg?`Book in ${what.lang}, by ${what.by}`:`Board game, ${what.s}`;draw();$('borrow').showModal()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-borrow]');if(b){if($('rules').open)$('rules').close();ask(b.dataset.borrow)}});
$('bform').addEventListener('input',draw);$('bform').addEventListener('submit',e=>e.preventDefault());
$('bcopy').addEventListener('click',()=>{$('borrow').close();window.Kit.copy(msg(),'Copied. Now send it to me!')});$('bclose').addEventListener('click',()=>$('borrow').close());$('borrow').addEventListener('click',e=>{if(e.target===$('borrow'))$('borrow').close()});

// ---- home ----
const cov=(l,c)=>l.map((x,i)=>`<img src="${x.img}" alt="" class="${c}" style="--i:${i}">`).join('');
$('hgn').textContent=plural(GAMES.length,'game');$('hbn').textContent=plural(BOOKS.length,'book');
$('hgi').innerHTML=cov(['catan','dixit','cascadia','pandemic','andor','kluster'].map(i=>GAMES.find(g=>g.id===i)).filter(Boolean).slice(0,5),'gc');
$('hbi').innerHTML=cov(['ready-player-one','ready-player-two','between-two-fires','blood-sweat-and-pixels','how-games-move-us'].map(i=>BOOKS.find(b=>b.id===i)),'bc');
window.Books={go};
}
