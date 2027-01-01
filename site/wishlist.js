// Wishlist on the Board games page: games I don’t own yet, waiting on their own plank under the shelf (1 Jan 2027).
// Same fields as games.js, so a box opens the same rules window, without the borrow button.
// Bought one? Move its record to games.js and add ed, k and box there.
{
const WANT=[
{id:'secret-hitler',n:'Secret Hitler',s:'Goat, Wolf & Cabbage',p:[5,10],t:'30–60 min',k:'bluff',
 d:'Liberals against hidden fascists in 1930s Germany. The fascists know each other, the liberals know nothing, and everybody swears they are a liberal.',
 note:'The policies are drawn at random, so an honest player can look just as guilty as a liar. That doubt does all the work.',
 goal:'Liberals win with five liberal policies or by executing Hitler. Fascists win with six fascist policies, or by electing Hitler as Chancellor once three fascist policies are down.',
 r:['Everyone gets a secret role. The fascists learn who is on their team.','The President nominates a Chancellor and everybody votes yes or no.','If the vote passes, the President draws three policies and discards one. The Chancellor discards another and enacts the last.','Then they explain what they drew. They are allowed to lie.','Some fascist policies give the President a power, like investigating or executing a player.','Three failed votes in a row and the top policy is enacted by itself.'],rb:{u:'https://secrethitler.io/rules',l:'Full rules online'}},
{id:'scythe',n:'Scythe',s:'Stonemaier Games',p:[1,5],t:'115 min',k:'strategy',
 d:'Farmers and giant mechs in an alternate 1920s Europe. You build an economy, spread over the map and make your neighbours nervous.',
 note:'You rarely need to fight. The threat of a mech next door is often worth more than the battle.',
 goal:'Have the most coins when the game ends. It stops the moment someone places their sixth star.',
 r:['On your turn, pick another section of your player mat than last time.','Do the top action, then the bottom action if you can pay for it.','Move workers, produce resources, build, deploy mechs, enlist and upgrade.','You earn stars for goals, like deploying all your mechs or winning a combat.','In combat both players secretly choose how much power to spend. The highest total wins and the attacker wins ties.','At the end, stars, territories and resources pay out coins. The more popular you are, the more they pay.'],rb:{u:'https://rulespal.com/scythe/rulebook',l:'Full rules online'}},
{id:'risk',n:'Risk',s:'Hasbro',p:[2,5],t:'',a:'10+',k:'strategy',
 d:'The classic fight for the whole world. Big armies, fragile alliances and dice that don’t care about your plan.',
 note:'Attackers roll more dice, but defenders win ties. That small rule decides when it is smart to stop attacking.',
 goal:'In the classic game you win by controlling all 42 territories.',
 r:['Start your turn by placing new troops. You get more for holding many territories or a whole continent.','Attack a neighbouring territory as often as you like. At least one troop always stays behind.','The attacker rolls up to three dice, the defender up to two. Compare the highest dice, and the defender wins ties.','After attacking, you may move troops once between two of your connected territories.','Conquered something this turn? Draw a card. Sets of cards give you extra troops.'],rb:{u:'https://media.wizards.com/2015/downloads/ah/Risk_rules.pdf',l:'Full rulebook (PDF)'}},
{id:'thunder-road',n:'Thunder Road: Vendetta',s:'Restoration Games',p:[2,4],t:'45–60 min',a:'10+',
 d:'A road race where nobody plays fair. Ram, shoot and shove the others off the road while it disappears behind you.',
 note:'The road itself is the timer. Drive ahead and the back falls away, so hanging back is never safe.',
 goal:'Be the first to get a car over the finish line, or be the last player with a working car.',
 r:['Roll your four dice at the start of the round.','On your turn, give one die to a car and drive that many spaces. You get three turns each round.','Land on another vehicle and you slam. The dice decide who gets pushed away.','After moving you can shoot at a vehicle in front of you, but not in the first round.','Two damage tokens and a car stops working.','When someone drives off the front of the road, the last piece is removed with every car still on it.'],rb:{u:'https://restorationgames.com/wp-content/uploads/2023/11/TRV-Base-Game-Rulebook.pdf',l:'Full rulebook (PDF)'}},
{id:'dune-arrakis',n:'Dune: War for Arrakis',s:'CMON',p:[1,4],t:'120 min',a:'14+',k:'strategy',
 d:'House Atreides and the Fremen against the Harkonnen, with sandworms in between. Two sides that play completely differently on the same desert.',
 note:'The Harkonnen have the numbers and the Atreides have the desert. Both sides race towards their own kind of victory.',
 goal:'The Harkonnen win with 10 supremacy points from destroying Fremen sietches. The Atreides win by reaching the goals on their secret objective card first.',
 r:['Two players each take a side. With three or four, players share a side and win together.','Both sides draw planning cards and roll action dice. The results show which actions you can take.','Take turns doing one action, starting with the Atreides: move, attack, bring in leaders or play a card.','The desert strikes back every round with sandworms and storms.','The Harkonnen harvest spice. Without enough of it, they fall behind on their obligations.','Alone? You lead the Atreides and the game runs the Harkonnen.'],rb:{u:'https://resources.cmon.com/Dune_Exclusive_Rulebook_web-updated.pdf',l:'Full rulebook (PDF)'}},
{id:'clank-space',n:'Clank! In! Space!',s:'Dire Wolf & Renegade Game Studios',p:[2,4],t:'45–60 min',a:'12+',k:'strategy',
 d:'Sneak onto the villain’s spaceship, steal an artifact and get out alive. Every clumsy step makes noise, and he hears it.',
 note:'Your deck gets better while the ship gets deadlier. The real question is how greedy you dare to be before you run.',
 goal:'Escape with an artifact and have the most points from your artifact, credits, tokens and cards.',
 r:['Play all five cards from your hand, in any order.','Use skill to buy better cards, swords to beat enemies and boots to move.','Noise puts your cubes in the clank area. When the boss attacks, they go into his bag.','Cubes are drawn from the bag. Every cube in your colour hurts you.','Place two data cubes in different modules to open the command module, and take one artifact.','Run to an escape pod for 20 extra points. The game ends when everyone has escaped or been knocked out.'],rb:{u:'https://d19y2ttatozxjp.cloudfront.net/pdfs/EN_Clank!_In!_Space!_Rulebook.pdf',l:'Full rulebook (PDF)'}},
{id:'happy-salmon',n:'Happy Salmon',s:'Exploding Kittens',p:[3,8],t:'90 seconds',a:'6+',k:'party',
 d:'Everyone shouts, slaps and swaps places at the same time. It is over in 90 seconds and then you want to go again.',
 note:'There are no turns at all. Finding someone who needs the same card as you is the whole game.',
 goal:'Be the first to get rid of all 12 of your cards.',
 r:['Everyone takes the 12 cards of one colour, shuffles them and stands around the table.','All at once, flip your top card and shout what it says.','Find someone with the same card and do the action together. Then you both discard it.','High Five and Fish Bump are what you think they are.','Happy Salmon: slap each other’s forearms like a flapping fish.','Switch It Up: trade places around the table.'],rb:{u:'https://cdn.shopify.com/s/files/1/0345/9180/1483/files/HS-CORE_Instructions_12JUN24_Web-compressed_1_030cec11-82e3-4435-95c4-3c487db760bf.pdf?v=1745364546',l:'Full rulebook (PDF)'}}];
const {$,esc,players,openRules}=window.Kit;
WANT.forEach(g=>{g.want=true;g.ed='On my wishlist';g.img=`img/bw-${g.id}.webp`});
$('bwlist').innerHTML=WANT.map(g=>`<li><button type="button" data-want="${g.id}" aria-haspopup="dialog"><span class="bwbox"><img src="${g.img}" alt="" loading="lazy"></span><span class="bwn">${esc(g.n)}</span><span class="bwf">${[players(g),g.t].filter(Boolean).map(esc).join('<br>')}</span></button></li>`).join('');
$('bwlist').addEventListener('click',e=>{const b=e.target.closest('[data-want]');if(b)openRules(WANT.find(g=>g.id===b.dataset.want))});
}
