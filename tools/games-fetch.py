"""Downloads TCGplayer card lists of the extra card games for the trade binder. Usage: games-fetch.py [category ids]"""
import json,os,subprocess,sys,time
from concurrent.futures import ThreadPoolExecutor
D='/home/user/data/tcgx/';B='https://tcgcsv.com/tcgplayer/';os.makedirs(D,exist_ok=True)
C=[int(x) for x in sys.argv[1:]] or [1,2,68,71,89,79,63,62]
def get(u,f):
    if os.path.exists(f) and time.time()-os.path.getmtime(f)<5*86400:return True
    for i in range(3):
        subprocess.run(['curl','-s','-m','40','-A','collection-tracker/1.0','-o',f+'.new',u])
        try:json.load(open(f+'.new'))['results'];os.replace(f+'.new',f);return True
        except Exception:time.sleep(1+i)
    print('mislukt',u);return False
jobs=[]
for c in C:
    get(f'{B}{c}/groups',f'{D}groups-{c}.json')
    jobs+=[(f"{B}{c}/{g['groupId']}/{k}",f"{D}{k}-{c}-{g['groupId']}.json") for g in json.load(open(f'{D}groups-{c}.json'))['results'] for k in('products','prices')]
with ThreadPoolExecutor(8) as x:r=list(x.map(lambda j:get(*j),jobs))
print(len(jobs),sum(r))
