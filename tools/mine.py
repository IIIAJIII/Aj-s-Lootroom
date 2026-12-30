"""Small picture sheets with only the cards in My singles, so visitors never load the big search sheets.
Usage: python3 -I mine.py <singles-dump>. Writes site/cards/my-NN.webp (4x3) and site/data/mine.json {slots:{key:n}}."""
import json,re,os,subprocess,sys
from PIL import Image,ImageOps
from concurrent.futures import ThreadPoolExecutor
S='/home/user/site/';D='/home/user/data/';IM=D+'timg4/';os.makedirs(IM,exist_ok=True);ALT=json.load(open(D+'alt.json'))
for l in open(sys.argv[1]):
    try:d=json.loads(l)
    except Exception:continue
    if d.get('id')=='list':items=d['data']['items']
def grab(k):
    m=re.fullmatch(r'[pc](\d+)[a-z]*',k)
    if not m:return None
    f=f'{IM}{m[1]}.jpg'
    for q in [m[1]]+ALT.get(m[1],[])[:3]:
        if not(os.path.exists(f) and os.path.getsize(f)>3000):subprocess.run(['curl','-s','-m','25','--retry','2','-o',f,f'https://tcgplayer-cdn.tcgplayer.com/product/{q}_400w.jpg'])
        try:return Image.open(f).convert('RGB')
        except Exception:pass
    print('geen foto voor',k,items[k].get('n'))
keys=[k for k,c in items.items() if c.get('q')]
with ThreadPoolExecutor(12) as x:pics=[(k,i) for k,i in zip(keys,x.map(grab,keys)) if i]
for f in os.listdir(S+'cards'):
    if f.startswith('my-') and int(f[3:5])>(len(pics)+11)//12:os.remove(S+'cards/'+f)
for n in range(0,len(pics),12):
    sh=Image.new('RGB',(1040,1089),'#222')
    for j,(k,i) in enumerate(pics[n:n+12]):
        if i.width>i.height*1.05:i=i.rotate(90,expand=True)
        sh.paste(ImageOps.fit(i,(260,363),Image.LANCZOS),(j%4*260,j//4*363))
    sh.save(f'{S}cards/my-{n//12+1:02d}.webp',quality=76,method=4)
json.dump({'slots':{k:n for n,(k,_) in enumerate(pics)}},open(S+'data/mine.json','w'),separators=(',',':'))
print('mijn singles',len(keys),'met foto',len(pics))
