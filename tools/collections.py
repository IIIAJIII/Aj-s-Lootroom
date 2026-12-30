"""Builds Houndoom, Pikachu and the extra Cyberpunk sections: catalogue JSON, sprite sheets, price map."""
import json,re,os,subprocess
from PIL import Image,ImageOps
from concurrent.futures import ThreadPoolExecutor,ProcessPoolExecutor
S='/home/user/site/';D='/home/user/data/';F='/mnt/project-files/boardgame-site/';IM=D+'timg/';os.makedirs(IM,exist_ok=True)
W,H=340,475
SUB={'Normal':('n','Normal'),'Holofoil':('h','Holo'),'Reverse Holofoil':('r','Reverse holo'),'1st Edition':('e','1st Edition'),'Unlimited':('u','Unlimited'),'1st Edition Holofoil':('eh','1st Edition holo'),'Unlimited Holofoil':('uh','Unlimited holo'),'Foil':('h','Foil')}
dex=json.load(open(D+'poke/cards.json'));cm={}
for i,c in dex.items():
    for v in (c or {}).get('variants_detailed',[]):
        t=v.get('thirdParty') or {}
        if t.get('tcgplayer') and t.get('cardmarket') and v.get('size')=='standard': cm.setdefault(t['tcgplayer'],(i,t['cardmarket']))
M={}
def ext(p): return {e['name']:e['value'] for e in p.get('extendedData',[])}
def load(b,g): 
    P=json.load(open(f'{b}products-{g}.json'))['results'];R={}
    for r in json.load(open(f'{b}prices-{g}.json'))['results']:R.setdefault(r['productId'],[]).append(r['subTypeName'])
    return P,R
def poke(name):
    G=json.load(open(D+'tp3/groups.json'))['results'];out=[];M[name]={}
    # TCGplayer lists wrong dates for these small series
    fix={'POP Series 2':'2005-08','POP Series 4':'2006-08','POP Series 5':'2007-03','POP Series 6':'2007-09','POP Series 9':'2009-03','EX Trainer Kit 1: Latias & Latios':'2004-06','Miscellaneous Cards & Products':'2099'}
    for g in sorted(G,key=lambda g:(fix.get(g['name'],g['publishedOn']),g['groupId'])):
        if g['name'] in('Jumbo Cards','World Championship Decks'):continue
        P,R=load(D+'tp3/',g['groupId'])
        for p in P:
            n=p['name'];E=ext(p);head=re.split(r' - | \(| \[',n)[0].lower()
            if name not in head or not('Number' in E or 'HP' in E) or 'Set of' in n or 'Misprint' in n or 'Corocoro' in n or '/S-P' in n or 'Code Card' in n:continue
            nm=re.sub(r'\s+',' ',re.sub(r' \((#?\d+|H\d+|Base Set)\)$','',re.sub(r' - (?:[A-Z]*\d+[a-z]?(?:/[A-Z]*\d+)?)(?=$| [\(\[])','',n))).strip()
            nm=re.sub(r'^Houndoom - Armarouge (\d+)$',r'Houndoom (Armarouge deck #\1)',nm)
            st=re.sub(r'^(SV\d*|SWSH\d*|ME\d*|SM|XY|SVE?)\s*(: | - )','',g['name'])
            subs=R.get(p['productId']) or ['Normal' if E.get('Rarity') in('Common','Uncommon','Rare') else 'Holofoil']
            subs=sorted(set(subs),key=list(SUB).index);v=[]
            for s in subs:
                k=f"p{p['productId']}{SUB[s][0]}";v.append({'k':k,'l':SUB[s][1]});M[name][k]={'cat':3,'g':g['groupId'],'tp':p['productId'],'sub':s,**({'dex':cm[p['productId']][0],'cm':cm[p['productId']][1]} if p['productId'] in cm else {})}
            out.append({'id':f"p{p['productId']}",'no':E.get('Number') or '–','n':nm,'r':st,'v':v,'_i':p['productId']})
            if name=='houndoom' and 'SWSH090' in n: out.append({'id':'swsh090staff','no':'SWSH090','n':'Houndoom (Prerelease Staff)','r':st,'v':[{'k':'swsh090staff','l':'Holo'}],'_i':p['productId']})
    return out
def cyber():
    RN={'C':'Common','UC':'Uncommon','R':'Rare','E':'Epic','NR':'Nova Rare'};out=[];M['cyberpunk']={}
    for g,sec,lab in [(24859,'heist',None),(24858,'power',None),(24857,'promo','Box topper'),(24860,'promo','Set 1 promo'),(24928,'promo','Pre-release'),(24927,'promo','Judge promo'),(24884,'promo','Night City Brawl'),(24883,'promo','Edgerunner Open')]:
        P,R=load(D+'cyb/',g);L=[p for p in P if 'Number' in ext(p)];L.sort(key=lambda p:ext(p)['Number'])
        for p in L:
            E=ext(p);n=re.sub(r' \(00\d[AB]?\)$','',p['name']);s=(R.get(p['productId']) or ['Foil'])[0];k=f"c{p['productId']}"
            M['cyberpunk'][k]={'cat':92,'g':g,'tp':p['productId'],'sub':s}
            out.append({'id':k,'no':E['Number'],'n':n,'r':lab or RN[E['Rarity']],'sec':sec,**({'out':1} if lab else {}),'v':[{'k':k,'l':'Got it'}],'_i':p['productId']})
    return out
def grab(i):
    f=f'{IM}{i}.jpg'
    if not(os.path.exists(f) and os.path.getsize(f)>4000):
        for sz in('in_1000x1000','400w','200w'):
            subprocess.run(['curl','-s','-m','25','--retry','2','-o',f,f'https://tcgplayer-cdn.tcgplayer.com/product/{i}_{sz}.jpg'])
            if os.path.getsize(f)>4000:break
    return os.path.getsize(f)>4000
def sheet(a):
    out,ids=a;sh=Image.new('RGB',(W*4,H*3),'#222')
    for j,i in enumerate(ids):
        if i: 
            im=Image.open(f'{IM}{i}.jpg').convert('RGB')
            if im.width>im.height*1.05: im=im.rotate(90,expand=True)
            sh.paste(ImageOps.fit(im,(W,H),Image.LANCZOS),(j%4*W,j//4*H))
    sh.save(S+out,quality=74,method=4)
if __name__=='__main__':
    C={'houndoom':(poke('houndoom'),'hd'),'pikachu':(poke('pikachu'),'pk'),'cyberpunk':(cyber(),'cx')};jobs=[]
    allids=sorted({c['_i'] for L,_ in C.values() for c in L})
    with ThreadPoolExecutor(12) as x: ok=dict(zip(allids,x.map(grab,allids)))
    for n,(L,pre) in C.items():
        print(n,len(L),'slots',sum(len(c['v']) for c in L),'no image:',[(c['_i'],c['n'],c['no'],c['r']) for c in L if not ok[c['_i']]])
        for i in range(0,len(L),12): jobs.append((f'cards/{pre}-{i//12+1:02d}.webp',[c['_i'] if ok[c['_i']] else None for c in L[i:i+12]]))
        for i,c in enumerate(L): c.update(img=f'cards/{pre}-{i//12+1:02d}.webp',cel=i%12);c.pop('_i')
        if n=='pikachu':  # missing at TCGplayer; own sheet so the other sheets stay the same. No market price known
            g=IM+'bw77.jpg';Image.open(IM+'bw77.webp').convert('RGB').save(g,quality=95);jobs.append(('cards/pk-27.webp',['bw77']))
            j=next(i for i,c in enumerate(L) if c['no']=='BW54')+1
            L.insert(j,{'id':'bw77','no':'BW77','n':'Pikachu','r':L[j-1]['r'],'v':[{'k':'bw77','l':'Normal'}],'img':'cards/pk-27.webp','cel':0})
        if n=='cyberpunk': L=[c for c in json.load(open(S+'data/cyberpunk.json')) if not c.get('sec')]+L
        assert len({v['k'] for c in L for v in c['v']})==sum(len(c['v']) for c in L)
        open(S+f'data/{n}.json','w').write('[\n'+',\n'.join(json.dumps(c,ensure_ascii=False) for c in L)+'\n]\n')
    with ProcessPoolExecutor(4) as x:list(x.map(sheet,jobs))
    json.dump(M,open(F+'price-map.json','w'));print(len(jobs),'sheets',sum(len(m) for m in M.values()),'mapped; cm',sum('cm' in v for m in M.values() for v in m.values()))
