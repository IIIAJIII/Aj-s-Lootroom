import json,os,subprocess
from PIL import Image,ImageOps
from concurrent.futures import ThreadPoolExecutor
S='/home/user/site/';D='/home/user/data/';F='/mnt/project-files/boardgame-site/'
B,P,G,T,C,N='Black Star Promo','Prerelease promo','Store promo','Stamped promo','Cosmos holo','Non-holo print'
# id, number, name, group, origin, tcgdex card, cardmarket id, tcgplayer id
L=[]
def a(*x): L.append(x)
for n,nm,o,cm,tp in [(199,'Zarude','Single pack blister',826137,637662),(200,'Eevee','Single pack blister',826138,637077),(201,'Zebstrika','3-pack blister',826139,637669),(202,'Kangaskhan','3-pack blister',826141,637413),(203,"Team Rocket's Wobbuffet",'Elite Trainer Box',826852,635467)]: a(f'svp{n}',f'SVP {n}',nm,B,o,f'svp-{n}',cm,tp)
a('svp203pc','SVP 203',"Team Rocket's Wobbuffet",B,'Pokémon Center Elite Trainer Box, stamped','svp-203',827833,635468)
a('svp204','SVP 204',"Cynthia's Garchomp ex",B,'Garchomp ex Premium Collection','svp-204',830109,637613)
a('svp205','SVP 205',"Team Rocket's Mewtwo ex",B,'Mewtwo ex Box','svp-205',830110,637617)
a('svp205j','SVP 205',"Team Rocket's Mewtwo ex (jumbo)",B,'Mewtwo ex Box, oversized card','svp-205',830111,639951)
a('svp206','SVP 206',"Marnie's Morpeko",B,'Marnie Rival Battle Deck','svp-206',813958,635456)
a('svp207','SVP 207',"Steven's Beldum",B,'Steven Rival Battle Deck','svp-207',813959,635457)
for n,nm,cm,tp in [(216,'Mewtwo',832225,653257),(217,'Nidoking',832226,653258),(218,'Persian',832227,653259)]: a(f'svp{n}',f'SVP {n}',f"Team Rocket's {nm} ex",B,f'Team Rocket Tin, {nm}',f'svp-{n}',cm,tp)
def s(k,n,nm,g,o,cm=None,tp=None): a(f'x{n}{k}',f'{n:03d}/182',nm,g,o,f'sv10-{n:03d}',cm,tp)
R="Team Rocket's "
for n,nm,x,y,xt,yt in [(34,"Ethan's Typhlosion",826179,833942,633107,634336),(49,"Misty's Gyarados",826180,833945,633108,634335),(87,R+'Mimikyu',826182,833946,633112,634333),(96,R+'Tyranitar',826181,833948,633111,634334)]:
    s('pre',n,nm,P,'Build & Battle Box, set stamp',x,xt);s('staff',n,nm+' (Staff)',P,'Prerelease staff stamp',y,yt)
s('bb',51,R+'Articuno',G,'Best Buy, set stamp',826177,635484)
s('gs',70,R+'Zapdos',G,'GameStop stamp',None,635500);s('eb',70,R+'Zapdos',G,'EB Games stamp, Australia and New Zealand',848308,635501);s('asia',70,R+'Zapdos',G,'Set stamp, Southeast Asia',827836,635503)
s('pc',96,R+'Tyranitar',G,'Pokémon Center stamp',828209,635617)
for n,cm,tp in((31,858284,663425),(208,858285,663426),(229,858286,663427)): s('upc',n,R+'Moltres ex',T,'Moltres ex Ultra-Premium Collection, set stamp',cm,tp)
s('top4',81,R+'Mewtwo ex',T,'Premier Ball League Top 4 prize, Southeast Asia')
for n,nm,o,cm,tp in [(18,'Hydrapple','Phantasmal Flames checklane blister',859006,664138),(24,'Rellor','Cosmos holo promo print',878005,None),(36,"Ethan's Magcargo",'Phantasmal Flames checklane blister',None,668437),(42,'Blaziken','Phantasmal Flames checklane blister',859008,664139),(51,R+'Articuno','Team Rocket 2-pack blister',862170,658500),(70,R+'Zapdos','Team Rocket 2-pack blister',862171,658501),(96,R+'Tyranitar','Team Rocket 2-pack blister',862172,659941),(102,"Cynthia's Gible",'Garchomp ex Premium Collection',None,637611),(103,"Cynthia's Gabite",'Garchomp ex Premium Collection',None,637612),(149,R+'Meowth','Mewtwo ex Box',None,639953),(159,"Arven's Greedent",'Phantasmal Flames checklane blister',878006,668438),(174,R+'Giovanni','Mewtwo ex Box',None,639952)]: s('cos',n,nm,C,o,cm,tp)
for n,nm,o,cm in [(20,R+'Spidops','Mewtwo ex League Battle Deck',871156),(34,"Ethan's Typhlosion",'Build & Battle Box',828100),(49,"Misty's Gyarados",'Build & Battle Box',828101),(51,R+'Articuno','Mewtwo ex League Battle Deck',871155),(70,R+'Zapdos','Battle Box, league distribution',None),(82,R+'Wobbuffet','Battle Box, league distribution',None),(96,R+'Tyranitar','Build & Battle Box',828102)]: s('non',n,nm,N,o,cm)
assert len({x[0] for x in L})==len(L)
W,H=340,475
def img(x):
    i,no,nm,g,o,dx,cm,tp=x;f=f'{D}pimg/{i}.img';src='own'
    if tp and not(os.path.exists(f) and os.path.getsize(f)>5000): subprocess.run(['curl','-s','-m','25','-o',f,f'https://tcgplayer-cdn.tcgplayer.com/product/{tp}_in_1000x1000.jpg'])
    if not(os.path.exists(f) and os.path.getsize(f)>5000):
        f=f'{D}single/dr-{int(dx[-3:]):03d}.webp';src='base'
        if not os.path.exists(f): f=f'{D}img_dr/{int(dx[-3:]):03d}.webp'
    return Image.open(f).convert('RGB'),src
with ThreadPoolExecutor(8) as ex: I=list(ex.map(img,L))
print(len(L),'base art:',[x[0] for x,y in zip(L,I) if y[1]=='base'])
cards=[]
for n in range(0,len(L),12):
    sh=Image.new('RGB',(W*4,H*3),'#222')
    for j,(im,_) in enumerate(I[n:n+12]): sh.paste(ImageOps.fit(im,(W,H),Image.LANCZOS),(j%4*W,j//4*H))
    sh.save(f'{S}cards/pr-{n//12+1:02d}.webp',quality=78,method=5)
for i,(id_,no,nm,g,o,dx,cm,tp) in enumerate(L): cards.append({'id':id_,'no':no,'n':nm,'r':g,'o':o,'promo':1,'img':f'cards/pr-{i//12+1:02d}.webp','v':[{'k':id_,'l':'Got it'}],'cel':i%12})
c=[x for x in json.load(open(S+'data/destined-rivals.json')) if not x.get('promo')]
open(S+'data/destined-rivals.json','w').write('[\n'+',\n'.join(json.dumps(x,ensure_ascii=False) for x in cards+c)+'\n]\n')
json.dump({x[0]:{'dex':x[5],'cm':x[6],'tp':x[7]} for x in L},open(F+'destined-rivals-promo-ids.json','w'),indent=0)
