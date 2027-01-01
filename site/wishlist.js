// Wishlist on the Board games page: games I don’t own yet, waiting on their own plank under the shelf (1 Jan 2027).
// Bought one? Take it out here and add it to games.js.
{
const WANT=[
 {n:'Secret Hitler',f:['5–10 players','30–60 min'],img:'secret-hitler'},
 {n:'Scythe',f:['1–5 players','115 min'],img:'scythe'},
 {n:'Risk',f:['2–5 players'],img:'risk'},
 {n:'Thunder Road: Vendetta',f:['2–4 players','45–60 min'],img:'thunder-road'},
 {n:'Dune: War for Arrakis',f:['1–4 players','120 min'],img:'dune-arrakis'},
 {n:'Clank! In! Space!',f:['2–4 players','45–60 min'],img:'clank-space'},
 {n:'Happy Salmon',f:['3–8 players','90 seconds'],img:'happy-salmon'}];
const {$,esc}=window.Kit;
$('bwlist').innerHTML=WANT.map(g=>`<li><div class="bwbox"><img src="img/bw-${g.img}.webp" alt="Box of ${esc(g.n)}" loading="lazy"></div><h3>${esc(g.n)}</h3><p>${g.f.map(esc).join('<br>')}</p></li>`).join('');
}
