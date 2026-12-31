"""Weekly prices for My singles: reads which cards are in singles/list (public to read, no login), gets their TCGplayer market price
from tcgcsv.com, converts it to euros and writes site/data/live/singles.json. The site prefers that file over the price saved with a card.
Cards added by hand keep their own value. A price that can't be found this week keeps last week's. Free services only."""
import datetime,io,json,os,re,sys,tarfile,time,urllib.request
from concurrent.futures import ThreadPoolExecutor
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';OUT=R+'site/data/live/singles.json'
SUB={'Normal':'n','Holofoil':'h','Reverse Holofoil':'r','1st Edition':'e','Unlimited':'u','1st Edition Holofoil':'eh','Unlimited Holofoil':'uh','Foil':'h'}
def raw(u):
    for i in range(4):
        try:return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'collection-tracker/1.0'}),timeout=40).read()
        except Exception:
            if i==3:raise
            time.sleep(2*(i+1))
get=lambda u:json.loads(raw(u))
fb=json.load(open(R+'web/config.json'))['firebase']
doc=get(f"https://firestore.googleapis.com/v1/projects/{fb['projectId']}/databases/(default)/documents/singles/list?key={fb['apiKey']}")
items=doc['fields']['items']['mapValue'].get('fields',{})
qty=lambda c:int(next(iter(c['mapValue']['fields'].get('q',{'integerValue':0}).values())))
keys=[k for k,c in items.items() if re.match(r'[pc]\d',k) and qty(c)>0]
# the catalogue knows the set of every card, so only the price lists of those sets are needed
cat=json.load(open(R+'site/data/catalog.json'));own={re.match(r'[pc]\d+',k)[0] for k in keys}
names={n for n,L in cat['sets'] if any(c[0] in own for c in L)}
clean=lambda n:re.sub(r'^(SV\d*|SWSH\d*|ME\d*|SM|XY)\s*(: | - )','',n)
gs=[(3,g['groupId'],'p') for g in get('https://tcgcsv.com/tcgplayer/3/groups')['results'] if clean(g['name']) in names]
if any(k[0]=='c' for k in own):gs+=[(92,g['groupId'],'c') for g in get('https://tcgcsv.com/tcgplayer/92/groups')['results']]
z=tarfile.open(fileobj=io.BytesIO(raw(get('https://registry.npmjs.org/@fawazahmed0/currency-api/latest')['dist']['tarball'])))
u=json.load(z.extractfile('package/v1/currencies/usd.json'));rate=u['usd']['eur']
assert .6<rate<1.3 and (datetime.date.today()-datetime.date.fromisoformat(u['date'])).days<8,(rate,u['date'])
P={}
def one(g):return g[2],get(f'https://tcgcsv.com/tcgplayer/{g[0]}/{g[1]}/prices')['results']
with ThreadPoolExecutor(6) as x:
    for pre,rows in x.map(one,gs):
        for r in rows:
            a=r['marketPrice'] or (r['midPrice'] if (r['midPrice'] or 0)<1000 else None)
            if a:P[f"{pre}{r['productId']}{SUB.get(r['subTypeName'],'') if pre=='p' else ''}"]=round(a*rate,2)
new={k:P[k] for k in keys if k in P};old=json.load(open(OUT))['p'] if os.path.exists(OUT) else {}
if len(new)<.8*len(keys):sys.exit(f'only {len(new)} of {len(keys)} prices found, nothing changed')
os.makedirs(os.path.dirname(OUT),exist_ok=True)
json.dump({'asOf':datetime.date.today().isoformat(),'cur':'EUR','p':{k:new.get(k,old.get(k)) for k in sorted(keys) if k in new or k in old}},open(OUT,'w'))
print(len(gs),'sets,',len(new),'of',len(keys),'singles priced; missing:',[k for k in keys if k not in new])
