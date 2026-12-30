"""Builds site/steamdata.js, img/vg-covers.webp (10 columns) and img/vg-hero.webp from data/steam/hours2.json."""
import json,re,os,subprocess,concurrent.futures as cf
from PIL import Image
D='/home/user/data/steam/';S='/home/user/site/';d=json.load(open(D+'hours2.json'));H,low,T=d['H'],d['low'],d['T']
N={'91310':'Dead Island','1938090':'Call of Duty','311210':'Call of Duty: Black Ops III','15620':'Warhammer 40,000: Dawn of War II','20920':'The Witcher 2','265550':'Dead Rising 3','214950':'Total War: ROME II','4700':'Total War: MEDIEVAL II','2215430':'Ghost of Tsushima','356190':'Middle-earth: Shadow of War','359550':'Rainbow Six Siege','1449690':'The Walking Dead: Telltale Series','2461850':'Hellblade II: Senua’s Saga','1174180':'Red Dead Redemption 2','546560':'Half-Life: Alyx','629760':'Mordhau','1245620':'Elden Ring'}
APP={'365670','431960'};ids=[a for a in list(H)+list(low) if (a in N or (T.get(a) and T[a][0]=='game' and 'Playtest' not in T[a][1])) and (H.get(a) or low.get(a,0)>=.1)]+['1174180','546560']
C='https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/'
def get(u):return subprocess.run(['curl','-sL','-m','25','-f',u],capture_output=True).stdout
def img(a):
    f=D+f'app/{a}.json';x={}
    try:x=json.load(open(f))[a]['data']
    except Exception:pass
    for k,us in(('c',[C+a+'/library_600x900.jpg']),('h',[x.get('header_image','').replace('shared.fastly','shared.akamai'),C+a+'/header.jpg'])):
        p=D+f'app/{a}-{k}.jpg'
        if os.path.exists(p):continue
        for u in us:
            b=get(u) if u else b''
            if len(b)>2000:open(p,'wb').write(b);break
    return a,(re.findall(r'\d{4}',(x.get('release_date')or{}).get('date','')) or [''])[0]
with cf.ThreadPoolExecutor(6) as e:Y=dict(e.map(img,ids))
ids.sort(key=lambda a:-(H.get(a) or low.get(a) or 0));L=[]
for a in ids:
    n=re.sub('[®™]','',N.get(a) or T[a][1]).strip();L.append({'id':a,'n':n,'h':H.get(a) or low.get(a),**({'min':1} if a not in H and a in low else {}),'y':Y[a],**({'app':1} if a in APP else {})})
W,HH,K=200,300,10;im=Image.new('RGB',(W*K,HH*-(-len(L)//K)),'#111');nc=[]
for i,g in enumerate(L):
    p=D+f"app/{g['id']}-c.jpg";t=Image.new('RGB',(W,HH),'#16181f')
    if os.path.exists(p):a=Image.open(p).convert('RGB').resize((W,HH),3);t=a
    else:
        nc.append(g['n']);p=D+f"app/{g['id']}-h.jpg"
        if os.path.exists(p):
            a=Image.open(p).convert('RGB');b=a.resize((round(a.width*HH/a.height),HH),3);x=(b.width-W)//2
            from PIL import ImageFilter,ImageEnhance
            t=ImageEnhance.Brightness(b.crop((x,0,x+W,HH)).filter(ImageFilter.GaussianBlur(9))).enhance(.55);s=a.resize((W,round(a.height*W/a.width)),3);t.paste(s,(0,(HH-s.height)//2))
    im.paste(t,(i%K*W,i//K*HH))
im.save(S+'img/vg-covers.webp',quality=78,method=5);print(im.size,os.path.getsize(S+'img/vg-covers.webp')//1024,'KB; from header:',nc)
b=get(C+'1091500/library_hero.jpg');open(D+'hero.jpg','wb').write(b);h=Image.open(D+'hero.jpg').convert('RGB');print('hero',h.size);h.save(S+'img/vg-hero.webp',quality=82)
G=[g for g in L if not g.get('app') and g['h']];print(len(L),len(G),sum(g['h'] for g in G),sum(1 for g in G if g.get('min')))
open(S+'steamdata.js','w').write('// Snapshot of my public Steam profile, 30 December 2026, made by tools/steam-build.py. h = hours, min = at least (only 2025 and 2026 are known), app = software. Order = order on img/vg-covers.webp.\nconst STEAM='+json.dumps(L,ensure_ascii=False,separators=(',',':')).replace('},{','},\n{')+';\n')
