import re,json
R='/home/user/site/'
def sub(f,prs):
    s=open(R+f).read()
    for a,b in prs:
        assert s.count(a)>=1,(f,a[:70]); s=s.replace(a,b)
    open(R+f,'w').write(s)
# ---- data
for f in('destined-rivals','cyberpunk'):
    p=f'data/{f}.json';s=open(R+p).read().replace('"Normaal"','"Normal"').replace('"Heb ik"','"Got it"').replace('(versie ','(version ');json.loads(s);open(R+p,'w').write(s)
d=json.load(open(R+'data/prices.json'))
d[0].update(src='Cardmarket trend price via TCGdex',sub='Team Rocket is back. All 244 cards plus the 165 reverse holos, 409 to tick off in total.')
d[1].update(src='TCGplayer market price via TCGCSV',sub='Welcome to Night City, the retail edition. All 172 cards, from Common to Iconic Secret.',note='This set is priced in dollars because that is where its market is.')
json.dump(d,open(R+'data/prices.json','w'),ensure_ascii=False)
# ---- html
s=open(R+'index.html').read()
a=s.index('<nav class="top"');b=s.index('<section id="v-set"')
s=s[:a]+'''<nav class="top" aria-label="Collections">
<a href="#board-games" data-go="board-games">Board games</a><a href="#card-games" data-go="card-games">Card games I collect</a>
</nav>
<nav class="sub" aria-label="Card games I collect" hidden>
<a href="#destined-rivals" data-go="destined-rivals">Pokémon: Destined Rivals</a><a href="#cyberpunk" data-go="cyberpunk">Cyberpunk TCG</a>
</nav>

<section id="v-board-games">
<header class="hero"><div class="wrap intro"><h1>AJ’s Hobby Shelf</h1>
<p>I design games, so of course I own too many. Pick what I should bring to game night, or let the dice decide.</p></div>
<div id="stage"><canvas id="scene" aria-label="3D table with the game boxes and a dice tray" role="img"></canvas><span id="tip" hidden></span>
<div id="result" hidden aria-live="polite"><p>The dice have spoken</p><strong id="rname"></strong><div><button id="rbag" type="button">Bring it</button><button id="rsee" type="button" class="ghost">View</button></div></div>
<button id="roll" type="button">Roll the dice</button></div></header>
<main class="wrap">
<form id="f">
<label>Sort by<select id="gsort"><option value="az">Name, A to Z</option><option value="za">Name, Z to A</option><option value="few">Fewest players first</option><option value="many">Most players first</option><option value="short">Shortest first</option></select></label>
<label>Players<select id="players"><option value="">Any number</option><option value="1">1 player</option><option value="2">2 players</option><option value="3">3 players</option><option value="4">4 players</option><option value="5">5 players</option><option value="6">6 players</option><option value="7">7 players</option><option value="8">8 players</option><option value="10">9 or 10 players</option></select></label>
<label>Time<select id="time"><option value="">Any length</option><option value="20">Up to 20 minutes</option><option value="45">Up to 45 minutes</option><option value="999">Up to 90 minutes</option></select></label>
<label>Type<select id="kind"><option value="">All types</option><option value="party">Party</option><option value="coop">Co-op</option><option value="strategy">Strategy</option><option value="bluff">Bluffing</option><option value="puzzle">Puzzle</option><option value="dexterity">Dexterity</option><option value="couples">For couples</option></select></label>
<label>Search<input id="q" type="search" placeholder="Magnets, cats, pirates"></label>
</form>
<div class="bar"><p id="count" aria-live="polite"></p><button id="clear" type="button" class="link">Clear filters</button></div>
<div id="list"></div><p id="none" hidden>I don’t own anything for that. Drop a filter, or invite different people.</p>
</main>
</section>

<section id="v-card-games" hidden>
<header class="wrap chead"><h1>Card games I collect</h1><p>Two master sets, every single card. Pick one to see what I have and what I’m still hunting for.</p></header>
<div id="worlds"></div>
</section>

'''+s[b:]
for x,y in [('lang="nl"','lang="en"'),('De spelkast van AJ</title>','AJ’s Hobby Shelf</title>'),('data-view="spelletjes"','data-view="board-games"'),
('Voortgang masterset','Master set progress'),('Waarde in de map','Value in my binder'),('Nog nodig','Still to buy'),
('<label>Zoeken<input id="sq" type="search" placeholder="Naam of nummer">','<label>Search<input id="sq" type="search" placeholder="Name or number">'),
('<label>Toon<','<label>Show<'),('Alle kaarten','All cards'),('Wat nog ontbreekt','Cards I need'),('Wat ik heb','Cards I have'),('Zeldzaamheid','Rarity'),('Sorteer<','Sort by<'),('>Nummer<','>Number<'),('Duurste eerst','Most expensive first'),('Goedkoopste eerst','Cheapest first'),('>Naam<','>Name<'),
('Snel invoeren','Quick add'),('Vink aan','Tick off'),('Kopieer mijn zoeklijst','Copy my want list'),('Kopieer bericht voor AJ','Copy message for AJ'),('>Leeg<','>Empty<'),('Ongedaan maken','Undo'),('>Vorige<','>Previous<'),('>Volgende<','>Next<'),('>Sluiten<','>Close<')]:
    assert x in s,x; s=s.replace(x,y)
s=re.sub(r'<meta name="claude:search" content="[^"]*">','<meta name="claude:search" content="A personal hobby collection site. A 3D table shows 17 board game boxes and a dice tray: roll the dice to pick a game for game night, sort by name or player count, filter by players, time and type, read the rules of each game, and copy a request list. A card games section tracks a Pokémon Destined Rivals and a Cyberpunk TCG master set with card art, prices, progress and saved checkmarks. Also called a game shelf, game night picker, card collection checklist or binder.">',s)
s=s.replace('<script src="games.js">','''<dialog id="rules" aria-labelledby="gname"><img id="gimg" alt=""><div><h2 id="gname"></h2><p id="gfacts"></p><h3>How to win</h3><p id="ggoal"></p><h3>How to play</h3><ol id="gsteps"></ol><div class="gact"><a id="gbook" target="_blank" rel="noopener"></a><button type="button" id="gclose">Close</button></div></div></dialog>
<script src="games.js">''')
open(R+'index.html','w').write(s)
# ---- app.js
s=open(R+'app.js').read();a=s.index('// ===== Spelletjes');b=s.index('let toastT;')
s=s[:a]+'''// ===== Board games =====
const KIND={party:'Party',coop:'Co-op',strategy:'Strategy',puzzle:'Puzzle',bluff:'Bluffing',dexterity:'Dexterity',couples:'For couples'};
const plural=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
const players=g=>g.p[0]===g.p[1]?plural(g.p[0],'player'):`${g.p[0]}–${g.p[1]} players`;
const facts=g=>[players(g),g.t,g.a&&'Ages '+g.a,KIND[g.k]].filter(Boolean);
let bag=new Set((store.get('aj-tas')||[]).filter(i=>GAMES.some(g=>g.id===i)));
$('list').innerHTML=GAMES.map(g=>`<article id="${g.id}"><img src="${g.img}" alt="Box of ${esc(g.n)}" loading="lazy"><div><h2>${esc(g.n)}</h2>
<p class="studio">${esc(g.s)}${g.s2?` <span>/ ${esc(g.s2)}</span>`:''}</p><p class="ed">${esc(g.ed)}${g.by?`. Designed by ${esc(g.by)}`:''}</p>
<p class="facts">${facts(g).map(f=>`<span>${esc(f)}</span>`).join('')}</p>
<p class="d">${esc(g.d)}</p><p class="note">${esc(g.note)}</p><div class="act"><button type="button" class="add" data-add="${g.id}"></button><button type="button" class="ghost" data-rules="${g.id}">Rules</button></div></div></article>`).join('');
let shown=GAMES;
// m is 0 when a game has no fixed length; those go last when sorting by time
const len=g=>g.m||9998,az=(a,b)=>a.n.localeCompare(b.n,'en'),SORT={az,za:(a,b)=>az(b,a),few:(a,b)=>a.p[0]-b.p[0]||a.p[1]-b.p[1]||az(a,b),many:(a,b)=>b.p[1]-a.p[1]||b.p[0]-a.p[0]||az(a,b),short:(a,b)=>len(a)-len(b)||az(a,b)};
const sortGames=()=>$('list').append(...[...GAMES].sort(SORT[$('gsort').value]||az).map(g=>$(g.id)));
const filter=()=>{const p=+$('players').value,t=+$('time').value,k=$('kind').value,q=$('q').value.trim().toLowerCase();
 shown=GAMES.filter(g=>(!p||g.p[0]<=p&&g.p[1]>=p)&&(!t||g.m<=t&&g.m>0)&&(!k||g.k===k)&&(!q||[g.n,g.alt,g.s,g.s2,g.by,g.ed,g.d,g.note,g.r.join(' ')].join(' ').toLowerCase().includes(q)));
 GAMES.forEach(g=>{$(g.id).hidden=!shown.includes(g)});
 $('none').hidden=!!shown.length;$('roll').disabled=!shown.length;$('clear').hidden=shown.length===GAMES.length;
 $('count').textContent=shown.length===GAMES.length?`All ${GAMES.length} games`:`${shown.length} of ${GAMES.length} games fit`;
 window.Table?.filter(shown.map(g=>g.id))};
const clear=()=>{['players','time','kind','q'].forEach(i=>$(i).value='');filter()};
$('f').addEventListener('input',e=>e.target.id==='gsort'?sortGames():filter());$('f').addEventListener('submit',e=>e.preventDefault());$('clear').addEventListener('click',clear);
const drawBag=()=>{document.querySelectorAll('.add').forEach(b=>{const on=bag.has(b.dataset.add);b.setAttribute('aria-pressed',on);b.textContent=on?'In the bag':'Bring it'});
 const l=GAMES.filter(g=>bag.has(g.id));$('bag').hidden=!l.length||document.body.dataset.view!=='board-games';$('bagn').textContent=plural(l.length,'game')+' in the bag';$('bagl').textContent=l.map(g=>g.n).join(', ');
 if(picked)$('rbag').textContent=bag.has(picked)?'In the bag':'Bring it'};
const toggleBag=id=>{bag.has(id)?bag.delete(id):bag.add(id);store.set('aj-tas',[...bag]);drawBag()};
const openRules=g=>{$('gimg').src=g.img;$('gname').textContent=g.n;$('gfacts').textContent=facts(g).join(' · ');$('ggoal').textContent=g.goal;$('gsteps').innerHTML=g.r.map(r=>`<li>${esc(r)}</li>`).join('');$('gbook').href=g.rb.u;$('gbook').textContent=g.rb.l;$('rules').showModal();$('rules').scrollTop=0};
$('gclose').addEventListener('click',()=>$('rules').close());$('rules').addEventListener('click',e=>{if(e.target===$('rules'))$('rules').close()});
$('list').addEventListener('click',e=>{const b=e.target.closest('button');if(b?.dataset.add)toggleBag(b.dataset.add);if(b?.dataset.rules)openRules(GAMES.find(g=>g.id===b.dataset.rules))});
'''+s[b:]
for x,y in [("'Kopiëren lukt hier niet'","'Copying doesn’t work here'"),('Hey Arne, pak voor game night mee: ','Hey Arne, bring these to game night: '),("'Gekopieerd. Stuur maar door!'","'Copied. Now send it to me!'"),("'Tas leeg'","'Bag emptied'"),("'koppels'","'couples'"),("'Nog eens gooien'","'Roll again'"),
('// ===== Mastersets =====','// ===== Master sets ====='),("// slot = één te verzamelen versie van een kaart (bv. \"12n\" normaal, \"12r\" reverse holo). Vinkjes staan in db: owned/<set> {have:{slot:1|0}}","// slot = one collectable version of a card (\"12n\" normal, \"12r\" reverse holo). Ticks live in db: owned/<set> {have:{slot:1|0}}"),
("name:'Destined Rivals',","name:'Destined Rivals',game:'Pokémon',"),("name:'Cyberpunk TCG',","name:'Cyberpunk TCG',game:'Welcome to Night City',"),
('Typ nummers zoals 1-20, 45, 88r. Een r erachter is de reverse holo.','Type numbers like 1-20, 45, 88r. Add an r for the reverse holo.'),('Typ nummers zoals 1-20, 45, 5a.','Type numbers like 1-20, 45, 5a.'),
("'geen prijs'","'no price'"),("NumberFormat('nl-BE'","NumberFormat('en-IE'"),('// 12 kaarten per blad (4x3); cel wijst de plaats aan. Bladen laden pas als een kaart bijna in beeld is','// 12 cards per sheet (4x3), cel is the position. Sheets load when a card is nearly in view'),
('aria-label="${esc(c.n)} vergroten"','aria-label="Enlarge ${esc(c.n)}"'),("`van ${t}`","`of ${t}`"),('`${n} kaarten`:`${n} van ${s.cards.length} kaarten`','`${n} cards`:`${n} of ${s.cards.length} cards`'),
('Mijn verzameling wordt opgehaald…','Fetching my collection…'),('De opgeslagen vinkjes zijn nog niet bereikbaar. Ik blijf proberen.','Saved ticks can’t be reached yet. Still trying.'),('Log in bij Claude om te zien welke kaarten ik al heb. De kaarten en prijzen zie je zo ook.','Sign in to Claude to see which cards I already have. You can browse the cards and prices without it.'),
("toLocaleDateString('nl-BE'","toLocaleDateString('en-GB'"),('`Prijzen: ${s.prices.src||\'\'}, bijgewerkt op ${d}. Het zijn marktprijzen voor kaarten in goede staat, geen garantie op wat je echt betaalt. ${s.prices.note||\'\'}`','`Prices: ${s.prices.src||\'\'}, updated ${d}. ${s.prices.note||\'\'}`'),
('De kaartenlijst laadt niet. Ververs de pagina.','The card list won’t load. Refresh the page.'),('<option value="">Alles</option>','<option value="">All rarities</option>'),
('// update() voegt samen per slot, zodat gsm en pc elkaars vinkjes niet overschrijven','// update() merges per slot, so phone and PC never overwrite each other’s ticks'),('Opslaan is mislukt. Je laatste vinkjes zijn teruggezet.','Saving failed. Your last ticks were undone.'),
("`${n} ${n===1?'kaart':'kaarten'} aangevinkt${bad.length?`. Niet gevonden: ","`${plural(n,'card')} ticked off${bad.length?`. Not found: "),('Ik zoek nog voor ${s.name}:','Still looking for these ${s.name} cards:'),("'Zoeklijst gekopieerd'","'Want list copied'"),
('// kaart groot, met kanteleffect','// enlarged card with a tilt effect'),('// ===== Opslag =====','// ===== Storage ====='),
("const repaint=()=>{","""// landing page: one themed panel per set, so a new card game only needs an entry in SETS
const worlds=async()=>{const all=await Promise.all(Object.keys(SETS).map(load));try{await Promise.all(all.map(s=>s.ready))}catch{return}
 if(!$('worlds').children.length){$('worlds').innerHTML=all.map(s=>`<a class="world" href="#${s.id}" data-set="${s.id}"><div><small>${esc(s.game)}</small><h2>${esc(s.name)}</h2><p class="wn"></p><div class="prog"><i></i></div><p class="wv"></p></div><div class="wfan" aria-hidden="true">${s.prices.fan.slice(0,3).map((_,i)=>`<span class="art" style="--i:${i-1}"></span>`).join('')}</div></a>`).join('');
  all.forEach((s,n)=>[...$('worlds').children[n].querySelectorAll('.art')].forEach((e,i)=>art(e,s.cards.find(c=>c.id===s.prices.fan[[1,0,2][i]]))))}
 all.forEach((s,n)=>{const e=$('worlds').children[n],ks=s.cards.flatMap(c=>c.v.map(v=>v.k)),h=ks.filter(k=>has(s,k)),sum=l=>l.reduce((a,k)=>a+(price(s,k)||0),0),ok=dbState==='ok';
  e.querySelector('.wn').textContent=ok?`${h.length} of ${ks.length}`:`${ks.length} cards`;e.querySelector('i').style.width=ok?h.length/ks.length*100+'%':0;e.querySelector('.wv').textContent=ok?`${money(sum(ks)-sum(h),s.prices.cur)} still to go`:`Full set: ${money(sum(ks),s.prices.cur)}`})};
const repaint=()=>{if(document.body.dataset.view==='card-games')worlds();"""),
('// ===== Navigatie =====','// ===== Navigation ====='),
("v=SETS[h]?h:'spelletjes'","v=SETS[h]||h==='card-games'?h:'board-games',home=v==='board-games'"),
("a.dataset.go===v?a.setAttribute('aria-current','page')","a.dataset.go===v||!home&&a.dataset.go==='card-games'?a.setAttribute('aria-current',a.dataset.go===v?'page':'true')"),
("querySelectorAll('.top a')","querySelectorAll('.top a,.sub a')"),
("$('v-spelletjes').hidden=v!=='spelletjes';$('v-set').hidden=v==='spelletjes';","$('v-board-games').hidden=!home;$('v-card-games').hidden=v!=='card-games';$('v-set').hidden=!SETS[v];document.querySelector('.sub').hidden=home;if($('rules').open)$('rules').close();"),
("if(v==='spelletjes'){cur=null;window.Table?.resize()}else showSet(v)","if(SETS[v])showSet(v);else{cur=null;home?window.Table?.resize():worlds()}"),
("if(v==='spelletjes'&&GAMES","if(home&&GAMES"),("['players','time','luck','kind','q',","['gsort','players','time','kind','q',"),("filter();route()","sortGames();filter();route()")]:
    assert x in s,x[:80]; s=s.replace(x,y)
open(R+'app.js','w').write(s)
sub('scene.js',[('3D niet beschikbaar','3D not available')])
