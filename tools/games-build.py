"""Builds the trade binder search lists (site/data/g-<game>.json) from games-fetch.py output, and the Riftbound picture sheets (append only).
Usage: games-build.py [trade-dump]. With a dump (db_list collection trade, as_file) it also writes prices/trade.json, site/cards/tr-NN.webp and site/data/trade.json.
List format: {v:[version labels], sets:[[set,[[id,name,number,version,price,version,price...]]]]}. Ids never change, saved cards point at them."""
import json,re,os,subprocess,sys,time
from PIL import Image,ImageOps
from concurrent.futures import ThreadPoolExecutor
S='/home/user/site/';D='/home/user/data/';F='/mnt/project-files/boardgame-site/';IM=D+'timg4/';os.makedirs(IM,exist_ok=True)
RATE=json.load(open(D+'rate.json'))
GAMES={'mtg':1,'ygo':2,'op':68,'lor':71,'rb':89,'swu':79,'dgm':63,'fab':62}
def pic(i):
    f=f'{IM}{i}.jpg'
    if not(os.path.exists(f) and os.path.getsize(f)>3000):subprocess.run(['curl','-s','-m','25','--retry','2','-o',f,f'https://tcgplayer-cdn.tcgplayer.com/product/{i}_400w.jpg'])
    try:im=Image.open(f).convert('RGB')
    except Exception:return None
    return im.rotate(90,expand=True) if im.width>im.height*1.05 else im
VF=F+'games-versions.json';VS=json.load(open(VF)) if os.path.exists(VF) else {}
PR={};rift=[]
for g,c in GAMES.items():
    V=VS.setdefault(g,[]);out=[];n=0
    for G in sorted(json.load(open(f'{D}tcgx/groups-{c}.json'))['results'],key=lambda x:x['publishedOn'],reverse=True):
        P={};L=[]
        for r in json.load(open(f"{D}tcgx/prices-{c}-{G['groupId']}.json"))['results']:P.setdefault(r['productId'],[]).append((r['subTypeName'],r['marketPrice'] or ((r['midPrice'] or 0) if (r['midPrice'] or 0)<1000 else 0)))
        for p in json.load(open(f"{D}tcgx/products-{c}-{G['groupId']}.json"))['results']:
            E={e['name']:e['value'] for e in p.get('extendedData',[])}
            if 'Number' not in E and 'Rarity' not in E:continue
            no=E.get('Number','');nm=p['name'];row=[p['productId'],re.sub(r' - '+re.escape(no)+r'(?=$| [\(\[])','',nm) if no else nm,no]
            for s,a in P.get(p['productId']) or [('Normal',0)]:
                if s not in V:V.append(s)
                e=round(a*RATE,2);row+=[V.index(s),e];PR[f"{g}-{p['productId']}-{V.index(s)}"]=e
            L.append(row);n+=1
            if g=='rb':rift.append(p['productId'])
        if L:out.append([G['name'],L])
    # version numbers are part of saved keys, so their order is fixed in a small file
    json.dump({'v':V,'sets':out},open(f'{S}data/g-{g}.json','w'),ensure_ascii=False,separators=(',',':'))
    print(g,n,os.path.getsize(f'{S}data/g-{g}.json')//1024,'KB')
json.dump(VS,open(VF,'w'))
AF=F+'riftbound-art.json';A=json.load(open(AF)) if os.path.exists(AF) else {};W,H=160,223;N=180
new=[i for i in rift if str(i) not in A]
with ThreadPoolExecutor(24) as x:got=[(i,m) for i,m in zip(new,x.map(pic,new)) if m]
k=max(A.values(),default=-1)+1;sh={}
for j,(i,m) in enumerate(got):
    s,c=divmod(k+j,N);A[str(i)]=k+j;p=f'{S}cards/rb-{s+1:02d}.webp'
    if s not in sh:sh[s]=(p,Image.open(p).convert('RGB') if os.path.exists(p) else Image.new('RGB',(W*12,H*15),'#222'))
    sh[s][1].paste(ImageOps.fit(m,(W,H),Image.LANCZOS),(c%12*W,c//12*H))
for p,m in sh.values():m.save(p,quality=64,method=4)
json.dump(A,open(AF,'w'));json.dump(A,open(S+'data/rb-art.json','w'),separators=(',',':'));print('riftbound foto',len(A),'nieuw',len(got),'zonder',len(new)-len(got))
if len(sys.argv)>1:
    T={}
    for l in open(sys.argv[1]):
        try:d=json.loads(l)
        except Exception:continue
        if isinstance(d.get('data'),dict) and d.get('id') and 'q' in d['data']:T[d['id']]=d['data']
    C=json.load(open(S+'data/catalog.json'))
    for _,L in C['sets']:
        for c in L:
            for j in range(3,len(c),2):PR[('cyb-' if c[0][0]=='c' else 'pkm-')+c[0]+c[j]]=c[j+1]
    os.makedirs(D+'prices',exist_ok=True)
    json.dump({'asOf':time.strftime('%Y-%m-%d'),'cur':'EUR','p':{k:PR[k] for k in T if PR.get(k)}},open(D+'prices/trade.json','w'))
    want=[(k,re.search(r'-[pc]?(\d+)',k)[1]) for k,d in T.items() if d['q']>0 and not k.startswith('hand-')]
    with ThreadPoolExecutor(12) as x:ok=[(k,m) for (k,_),m in zip(want,x.map(lambda w:pic(w[1]),want)) if m]
    for f in os.listdir(S+'cards'):
        if f.startswith('tr-') and int(f[3:5])>(len(ok)+23)//24:os.remove(S+'cards/'+f)
    for n in range(0,len(ok),24):
        m=Image.new('RGB',(260*6,363*4),'#222')
        for j,(k,i) in enumerate(ok[n:n+24]):m.paste(ImageOps.fit(i,(260,363),Image.LANCZOS),(j%6*260,j//6*363))
        m.save(f'{S}cards/tr-{n//24+1:02d}.webp',quality=74,method=4)
    json.dump({k:n for n,(k,_) in enumerate(ok)},open(S+'data/trade.json','w'));print('ruilkaarten',len(want),'met foto',len(ok))
