#!/usr/bin/env python3
"""Haalt actuele kaartprijzen op en schrijft per set een JSON-bestand dat in de database van de site past.
Gebruik: python3 -I update_prices.py <uitvoermap>
Destined Rivals: Cardmarket-trendprijs in euro via api.tcgdex.net. Cyberpunk: TCGplayer-marktprijs via tcgcsv.com, omgerekend
van dollar naar euro met de dagkoers uit het npm-pakket @fawazahmed0/currency-api. Alles op de site staat in euro."""
import json,sys,os,datetime,urllib.request,time,io,tarfile
from concurrent.futures import ThreadPoolExecutor
out=sys.argv[1];here=os.path.dirname(os.path.abspath(__file__));os.makedirs(out,exist_ok=True)
def get(u):
    for i in range(4):
        try:return json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'collection-tracker/1.0'}),timeout=40))
        except Exception:
            if i==3:raise
            time.sleep(2*(i+1))
def dr(i):
    d=get(f'https://api.tcgdex.net/v2/en/cards/sv10-{i:03d}');c=(d.get('pricing') or {}).get('cardmarket') or {};o={}
    a=c.get('trend') or c.get('avg30') or c.get('avg')
    if a:o[f'{i}n']=round(a,2)
    if d['rarity'] in('Common','Uncommon','Rare'):
        b=c.get('trend-holo') or c.get('avg30-holo')
        if b:o[f'{i}r']=round(b,2)
    return o
p={}
with ThreadPoolExecutor(8) as x:
    for o in x.map(dr,range(1,245)):p.update(o)
ids=json.load(open(here+'/cyberpunk-tcgplayer-ids.json'))
R={r['productId']:r['marketPrice'] or r['midPrice'] for r in get('https://tcgcsv.com/tcgplayer/92/24855/prices')['results']}
t=get('https://registry.npmjs.org/@fawazahmed0/currency-api/latest')['dist']['tarball']
z=tarfile.open(fileobj=io.BytesIO(urllib.request.urlopen(t,timeout=50).read()))
u=json.load(z.extractfile('package/v1/currencies/usd.json'));rate=u['usd']['eur']
assert .6<rate<1.3 and (datetime.date.today()-datetime.date.fromisoformat(u['date'])).days<8,(rate,u['date'])
print('koers',rate,u['date'])
q={k:round(R[v]*rate,2) for k,v in ids.items() if R.get(v)}
# promo's: de Cardmarket-variant uit TCGdex, anders TCGplayer omgerekend
M=json.load(open(here+'/destined-rivals-promo-ids.json'));dex=sorted({m['dex'] for m in M.values()})
with ThreadPoolExecutor(8) as x: DX=dict(zip(dex,x.map(lambda i:get('https://api.tcgdex.net/v2/en/cards/'+i),dex)))
TP={}
for g in(2374,22872):
    for r in get(f'https://tcgcsv.com/tcgplayer/3/{g}/prices')['results']:TP[r['productId']]=r['marketPrice'] or r['midPrice']
np=0
for k,m in M.items():
    c=next((v['pricing'].get('cardmarket') or {} for v in DX[m['dex']].get('variants_detailed',[]) if m['cm'] and (v.get('thirdParty') or {}).get('cardmarket')==m['cm'] and v.get('pricing')),{})
    a=c.get('trend') or c.get('avg30') or (TP.get(m['tp']) or 0)*rate
    if a:p[k]=round(a,2);np+=1
    else:print('geen prijs:',k)
assert np>=44,np
assert len(p)>380 and len(q)>160,(len(p),len(q))  # nooit een halve lijst wegschrijven
# Houndoom, Pikachu en de extra Cyberpunk-kaarten (price-map.json, gemaakt door tools/collections.py).
# Cardmarket-trend als die bij de TCGplayer-prijs past (TCGdex koppelt soms de verkeerde kaart), anders TCGplayer omgerekend.
# 1st Edition en Unlimited staan op Cardmarket samen, dus daar altijd TCGplayer.
PM=json.load(open(here+'/price-map.json'));gs=sorted({(m['cat'],m['g']) for M2 in PM.values() for m in M2.values()});ds=sorted({m['dex'] for M2 in PM.values() for m in M2.values() if 'dex' in m})
T2={}
with ThreadPoolExecutor(8) as x:
    for r in x.map(lambda g:get(f'https://tcgcsv.com/tcgplayer/{g[0]}/{g[1]}/prices')['results'],gs):
        for e in r:
            a=e['marketPrice'] or (e['midPrice'] if (e['midPrice'] or 0)<1000 else None)  # vraagprijzen zonder verkoop zeggen weinig
            if a:T2[e['productId'],e['subTypeName']]=a*rate
    DY=dict(zip(ds,x.map(lambda i:get('https://api.tcgdex.net/v2/en/cards/'+i),ds)))
used=[0,0]
def one(m):
    t=T2.get((m['tp'],m['sub']))
    if 'dex' in m and '1st' not in m['sub'] and 'Unlimited' not in m['sub']:
        for v in DY[m['dex']].get('variants_detailed',[]):
            c=(v.get('pricing') or {}).get('cardmarket')
            if c and (v.get('thirdParty') or {}).get('cardmarket')==m['cm']:
                a=c.get('trend-holo') if m['sub'].startswith('Reverse') else c.get('trend')
                if a and t and t/3<=a<=t*3:used[0]+=1;return a
                break
    if t:used[1]+=1
    return t
X={n:{k:round(a,2) for k,m in M2.items() if (a:=one(m))} for n,M2 in PM.items()}
q.update(X.pop('cyberpunk'));print('Cardmarket',used[0],'TCGplayer',used[1],'zonder prijs',{n:[k for k in PM[n] if k not in (X.get(n) or q)] for n in PM})
assert len(X['houndoom'])>75 and len(X['pikachu'])>300
day=datetime.date.today().isoformat()
for n,m in(('destined-rivals',p),('cyberpunk',q),('houndoom',X['houndoom']),('pikachu',X['pikachu'])):
    json.dump({'asOf':day,'cur':'EUR','p':m},open(f'{out}/{n}.json','w'));print(n,len(m),'prijzen, totaal',round(sum(m.values()),2))
