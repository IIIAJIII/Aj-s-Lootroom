// Gift ideas on the Warhammer page. Only shows the list: no ticks, shop links or totals (Arne’s choice, 31 Dec 2026).
{
const WISH=[{name:'Warhammer – Miniature Painting',goal:'I want to start painting Warhammer 40K miniatures. Looking for a present? Any of these gets me closer to my first Space Marine. Tell me before you buy, so I don’t end up with two.',items:[
 {n:'Citadel Colour Painting Handle MK2',p:18.95,img:'w-painting-handle',d:'A small gift I’d use every time I paint. It holds a miniature steady while I turn it, so my fingers stay off the wet paint.'},
 {n:'Space Marines: Intercessors + Paints Set (60-11)',p:35,img:'w-intercessors-paints',d:'The big one: my first Space Marines, with six paints and a starter brush in one box. They click together without glue, so I can start the same day.'},
 {n:'Vallejo Surface Primer Grey 17 ml (70.601)',p:3.9,img:'w-primer-grey',d:'A little extra to go with another gift. This grey base coat helps the paint stick, whatever colours I pick for my army.'}]}];
const {$,esc,money}=window.Kit;
$('wlists').innerHTML=WISH.map(c=>`<h3>${esc(c.name)}</h3><p class="wgoal">${esc(c.goal)}</p><ul>${c.items.map(i=>`<li><div class="wpic"><img src="img/${i.img}.webp" alt="${esc(i.n)}" loading="lazy"></div><div class="wtxt"><h4>${esc(i.n)}</h4><p>${esc(i.d)}</p><p class="wpr">${money(i.p,'EUR')}</p></div></li>`).join('')}</ul>`).join('');
$('wgo').addEventListener('click',()=>$('wish').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'}));
}
