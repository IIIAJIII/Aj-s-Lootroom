import json,subprocess,os
from concurrent.futures import ThreadPoolExecutor
D='/home/user/data/tp3/'
subprocess.run(['curl','-s','-A','collection-tracker/1.0','-o',D+'groups.json','https://tcgcsv.com/tcgplayer/3/groups'])
G=json.load(open(D+'groups.json'))['results'];print(len(G))
def f(a):
    p=f'{D}{a[1]}-{a[0]}.json'
    if not(os.path.exists(p) and os.path.getsize(p)>50):subprocess.run(['curl','-s','-m','40','--retry','2','-A','collection-tracker/1.0','-o',p,f'https://tcgcsv.com/tcgplayer/3/{a[0]}/{a[1]}'])
with ThreadPoolExecutor(8) as x:list(x.map(f,[(g['groupId'],k) for g in G for k in('products','prices')]))
