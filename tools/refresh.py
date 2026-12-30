"""Weekly refresh. Usage: python3 -I refresh.py [singles-dump] [trade-dump] ; singles-dump = file from db_list(collection singles, as_file true).
Refreshes prices, the search catalogue and pictures. Prints what to write to the database and which files to publish."""
import json,os,re,subprocess,sys,shutil,hashlib,time
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageOps
F='/mnt/project-files/boardgame-site/';T=os.path.dirname(os.path.abspath(__file__))+'/';S='/home/user/site/';D='/home/user/data/'
if not os.path.exists(S+'index.html'):shutil.copytree(F+'site',S,dirs_exist_ok=True)
for d in('tp3','cyb','prices'):os.makedirs(D+d,exist_ok=True)
def tree():return {os.path.relpath(os.path.join(a,f),S):hashlib.md5(open(os.path.join(a,f),'rb').read()).hexdigest() for a,_,fs in os.walk(S) for f in fs}
before=tree()
o=subprocess.run(['python3','-I',F+'update_prices.py',D+'prices'],capture_output=True,text=True);print(o.stdout[-600:]);assert o.returncode==0,o.stderr[-800:]
json.dump(float(re.search(r'koers ([\d.]+)',o.stdout)[1]),open(D+'rate.json','w'))
def get(u,f):
    for i in range(4):
        subprocess.run(['curl','-s','-m','40','-A','collection-tracker/1.0','-o',f+'.new',u])
        try:json.load(open(f+'.new'))['results'];os.replace(f+'.new',f);return
        except Exception:time.sleep(2*(i+1))
    raise SystemExit('ophalen mislukt: '+u)
B='https://tcgcsv.com/tcgplayer/';get(B+'3/groups',D+'tp3/groups.json')
jobs=[(f"{B}3/{g['groupId']}/{k}",f"{D}tp3/{k}-{g['groupId']}.json") for g in json.load(open(D+'tp3/groups.json'))['results'] for k in('products','prices')]
jobs+=[(f'{B}92/{g}/{k}',f'{D}cyb/{k}-{g}.json') for g in(24855,24859,24858,24857,24860,24928,24927,24884,24883) for k in('products','prices')]
with ThreadPoolExecutor(8) as x:list(x.map(lambda j:get(*j),jobs))
o=subprocess.run(['python3','-I',T+'singles.py'],capture_output=True,text=True);print(o.stdout,o.stderr[-800:]);assert o.returncode==0
cat=json.load(open(S+'data/catalog.json'));P={c[0]+c[j]:c[j+1] for _,L in cat['sets'] for c in L for j in range(3,len(c),2)};assert len(P)>25000
items={}
if len(sys.argv)>1:
    for l in open(sys.argv[1]):
        try:d=json.loads(l)
        except Exception:continue
        if d.get('id')=='list':items=(d.get('data') or {}).get('items') or {}
write=['destined-rivals','cyberpunk','houndoom','pikachu']
mine={k:P[k] for k,c in items.items() if c.get('q') and P.get(k)}
if mine:json.dump({'asOf':time.strftime('%Y-%m-%d'),'cur':'EUR','p':mine},open(D+'prices/singles.json','w'));write.append('singles')
if items:o=subprocess.run(['python3','-I',T+'mine.py',sys.argv[1]],capture_output=True,text=True);print(o.stdout,o.stderr[-800:]);assert o.returncode==0
# trade binder: optional second argument = dump of collection trade. Refreshes the lists of the other card games, trade prices and pictures
for c in (['games-fetch.py'],['games-build.py']+sys.argv[2:3]):o=subprocess.run(['python3','-I',T+c[0]]+c[1:],capture_output=True,text=True);print(o.stdout,o.stderr[-800:]);assert o.returncode==0
if len(sys.argv)>2:write.append('trade')
new=[k for k,v in tree().items() if before.get(k)!=v]
for k in new:shutil.copy(S+k,F+'site/'+k)
n=len(tree());print('bestanden',n);assert n<=512,'een artifact mag hoogstens 512 bestanden hebben'
print('DATABASE prices/:',write);print('PUBLICEREN:',json.dumps([{'as':k,'path':S+k} for k in new]))
