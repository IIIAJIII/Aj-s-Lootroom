"""Search catalogue for My singles: every English Pokemon card and Cyberpunk TCG card at TCGplayer, with euro prices.
Writes site/data/catalog.json and append-only sheets site/cards/p-NNN.webp (slot map: singles-art.json, never reorder: saved singles point at it).
An artifact holds at most 512 files, so keep many cards on one sheet.."""
import json,re,os,subprocess,sys
from PIL import Image,ImageOps
from concurrent.futures import ThreadPoolExecutor,ProcessPoolExecutor
S='/home/user/site/';D='/home/user/data/';F='/mnt/project-files/boardgame-site/';IM=D+'timg4/';os.makedirs(IM,exist_ok=True)
W,H=260,363;MIN=5;RATE=json.load(open(D+'rate.json'))
SUB={'Normal':'n','Holofoil':'h','Reverse Holofoil':'r','1st Edition':'e','Unlimited':'u','1st Edition Holofoil':'eh','Unlimited Holofoil':'uh','Foil':'h'}
AF=F+'singles-art.json';ART=json.load(open(AF)) if os.path.exists(AF) else {}
known={n:json.load(open(D+f'prices/{n}.json'))['p'] for n in('pikachu','houndoom','cyberpunk')}
known={k:v for m in known.values() for k,v in m.items()}
def ext(p): return {e['name']:e['value'] for e in p.get('extendedData',[])}
out=[];want=[];shiny=[]
# home: which collection a card belongs to, {key:[[set,slot],...]}, own Pokemon first, then the master set
home={}
SITE={n:json.load(open(S+f'data/{n}.json')) for n in('houndoom','pikachu','destined-rivals','cyberpunk')};SL={n:{v['k'] for c in L for v in c['v']} for n,L in SITE.items()}
for n in('houndoom','pikachu'):
    for k in SL[n]:home.setdefault(k,[]).append([n,k])
PROMO={}
for k,m in json.load(open(F+'destined-rivals-promo-ids.json')).items():
    if m.get('tp'):PROMO.setdefault(m['tp'],k)
CY={v:k for k,v in json.load(open(F+'cyberpunk-tcgplayer-ids.json')).items()}
def homes(g,p,no,subs,pre):
    pid=p['productId']
    for c in subs:
        k=f'{pre}{pid}{c}';h=None
        if g==24269:h=('destined-rivals',f"{int(no.split('/')[0])}{'r' if c=='r' else 'n'}")
        elif pre=='p' and pid in PROMO:h=('destined-rivals',PROMO[pid])
        elif pre=='c':h=('cyberpunk',CY.get(pid) or f'c{pid}')
        if h and h[1] in SL[h[0]]:home.setdefault(k,[]).append(list(h))
        elif h:print('geen vakje voor',k,h)
def group(base,g,name,pre,date):
    R={}
    for r in json.load(open(f'{base}prices-{g}.json'))['results']:R.setdefault(r['productId'],[]).append((r['subTypeName'],r['marketPrice'] or (r['midPrice'] if (r['midPrice'] or 0)<1000 else None)))
    L=[]
    for p in json.load(open(f'{base}products-{g}.json'))['results']:
        E=ext(p)
        if 'Number' not in E and 'HP' not in E:continue
        no=E.get('Number','');nm=p['name']
        if no:nm=re.sub(r' - '+re.escape(no)+r'(?=$| [\(\[])','',nm)
        nm=re.sub(r' - [A-Z]*\d+[a-z]?/[A-Z]*\d+(?=$| [\(\[])','',nm).strip();i=f"{pre}{p['productId']}"
        v=[]
        for s,a in sorted(R.get(p['productId']) or [('Normal',None)],key=lambda x:list(SUB).index(x[0])):
            c=SUB[s] if pre=='p' else '';b=known.get(i+c)
            v+=[c,b if b is not None else round(a*RATE,2) if a else 0]
        L.append([i,nm,no]+v);homes(g,p,no,v[::2],pre)
        if E.get('Rarity','').startswith('Shiny') or re.search(r'\(Shiny\b|^Shining ',p['name']):shiny.append(i)
        # everything but cheap commons, uncommons and plain rares gets a picture up front, so a new single shows it at once
        if i not in ART and (E.get('Rarity') not in('Common','Uncommon','Rare') or max(v[1::2])>=MIN):want.append((i,p['productId']))
    if L:out.append([name,L])
G=json.load(open(D+'tp3/groups.json'))['results']
for g in sorted(G,key=lambda g:g['publishedOn'],reverse=True):group(D+'tp3/',g['groupId'],re.sub(r'^(SV\d*|SWSH\d*|ME\d*|SM|XY)\s*(: | - )','',g['name']),'p',g['publishedOn'])
for g,n in((24855,'Welcome to Night City'),(24859,'The Heist starter deck'),(24858,'Embracing Power starter deck'),(24857,'Box toppers'),(24860,'Set 1 promos'),(24928,'Pre-release'),(24927,'Judge promos'),(24884,'Night City Brawl'),(24883,'Edgerunner Open')):group(D+'cyb/',g,'Cyberpunk: '+n,'c','2026')
# stamped and reprinted versions without a picture of their own borrow the one of the same card (same name and number)
SIB={};base=lambda c:(re.sub(r'\s*[\(\[].*','',c[1]),c[2])
for _,L in out:
    for c in L:
        if c[2] and c[0][0]=='p':SIB.setdefault(base(c),[]).append(c[0][1:])
ALT={c[0][1:]:[x for x in SIB[base(c)] if x!=c[0][1:]] for _,L in out for c in L if c[2] and c[0][0]=='p' and len(SIB[base(c)])>1}
json.dump(ALT,open(D+'alt.json','w'))
def grab(t):
    f=f'{IM}{t[1]}.jpg'
    for q in [str(t[1])]+ALT.get(str(t[1]),[])[:3]:
        if not(os.path.exists(f) and os.path.getsize(f)>3000):subprocess.run(['curl','-s','-m','25','--retry','2','-o',f,f'https://tcgplayer-cdn.tcgplayer.com/product/{q}_400w.jpg'])
        try:Image.open(f).load();return True
        except Exception:pass
    return False
# one picture has one slot number for good; sheet = slot//48, place = slot%48 (8x6). Append only.
CW,CH=200,279
def name(n):return f'cards/p-{n+1:03d}.webp'
def sheet(a):
    n,ids=a;p=S+name(n);sh=Image.open(p).convert('RGB') if os.path.exists(p) else Image.new('RGB',(CW*8,CH*6),'#222')
    for j,i in ids:
        im=Image.open(f'{IM}{i[1:]}.jpg').convert('RGB')
        if im.width>im.height*1.05:im=im.rotate(90,expand=True)
        sh.paste(ImageOps.fit(im,(CW,CH),Image.LANCZOS),(j%8*CW,j//8*CH))
    sh.save(p,quality=62,method=4)
with ThreadPoolExecutor(24) as x:ok=list(x.map(grab,want))
good=[w for w,o in zip(want,ok) if o];n0=max(ART.values(),default=-1)+1;todo={}
for i,(k,_) in enumerate(good):ART[k]=n0+i
fresh={k for k,_ in good}
for k,n in ART.items():
    if k in fresh or not os.path.exists(S+name(n//48)):todo.setdefault(n//48,[]).append((n%48,k))
with ProcessPoolExecutor(4) as x:list(x.map(sheet,todo.items()))
json.dump(ART,open(AF,'w'))
json.dump({'art':ART,'shiny':shiny,'home':home,'sets':out},open(S+'data/catalog.json','w'),ensure_ascii=False,separators=(',',':'))
print('kaarten',sum(len(l) for _,l in out),'nieuwe foto',len(good),'mislukt',len(want)-len(good),'vellen',len(todo),'MB',round(sum(os.path.getsize(S+name(n)) for n in todo)/1e6,1),'catalog KB',os.path.getsize(S+'data/catalog.json')//1024)
