"""Daily Steam update for the standalone site. Usage: STEAM_KEY=... python3 -I steam_live.py <site folder>
Reads every game I own with its exact hours (IPlayerService/GetOwnedGames), adds covers for new games and rewrites steamdata.js.
A game that was not there the day before gets `at`, the day it was first seen: Steam gives no purchase dates. Free games never get one.
The order of games already in steamdata.js never changes, because it is also the order of the cover sheet."""
import json,os,re,sys,subprocess,time,io,urllib.request,urllib.parse
from PIL import Image,ImageFilter,ImageEnhance
S=sys.argv[1].rstrip('/')+'/';ID='76561198149289368';API=os.environ.get('STEAM_API','https://api.steampowered.com');C='https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/'
W,H,K=200,300,10;SKIP=re.compile(r'\b(playtest|test server|dedicated server|soundtrack|sdk|staging branch|pts)\b|public test',re.I)
TOOL=re.compile(r'\b(substance 3d|krita|blender|wallpaper engine|aseprite|obs studio|unreal engine|rpg maker|3dmark)\b',re.I)  # software: listed, never counted as a game
def fail(m):sys.exit('Steam-update gestopt, er is niets gewijzigd: '+m)
def owned(free):
    q=urllib.parse.urlencode({'key':os.environ['STEAM_KEY'],'steamid':ID,'include_appinfo':1,'include_played_free_games':free,'format':'json'})
    try:return json.load(urllib.request.urlopen(f'{API}/IPlayerService/GetOwnedGames/v1/?{q}',timeout=40))['response']
    except Exception as e:fail(type(e).__name__)  # never print the address: it holds the key
r=owned(1);PAID={str(g['appid']) for g in owned(0).get('games',[])}
G={str(g['appid']):g for g in r.get('games',[])}
if len(G)<50:fail('Steam gaf bijna geen games terug. Staan "Game details" op Public?')
src=open(S+'steamdata.js').read();L=json.loads(src[src.index('const STEAM=')+12:src.index('];')+1]);old=len(L);have={g['id'] for g in L};live='"live": true' in src;today=time.strftime('%Y-%m-%d')
for g in L:
    x=G.get(g['id'])
    if x:g['h']=round(x['playtime_forever']/60,1);g.pop('min',None)
    else:g.pop('at',None)  # refunded or removed
def get(u):
    p=subprocess.run(['curl','-sL','-m','25','-f',u],capture_output=True);return p.stdout
new=[a for a,g in sorted(G.items(),key=lambda i:-i[1]['playtime_forever']) if a not in have and not SKIP.search(g['name'])]
def store(a,part):
    try:return json.loads(get(f'https://store.steampowered.com/api/appdetails?appids={a}&filters={part}'))[a]['data'] or {}
    except Exception:return {}
def cover(a):
    b=get(C+a+'/library_600x900.jpg')
    if len(b)>2000:return Image.open(io.BytesIO(b)).convert('RGB').resize((W,H),3)
    t=Image.new('RGB',(W,H),'#16181f');b=get(C+a+'/header.jpg')
    if len(b)<=2000:b=get(store(a,'basic').get('header_image') or C)  # newer games keep their pictures at an address only the store knows
    if len(b)>2000:
        i=Image.open(io.BytesIO(b)).convert('RGB');z=i.resize((round(i.width*H/i.height),H),3);x=(z.width-W)//2;t=ImageEnhance.Brightness(z.crop((x,0,x+W,H)).filter(ImageFilter.GaussianBlur(9))).enhance(.55);s=i.resize((W,round(i.height*W/i.width)),3);t.paste(s,(0,(H-s.height)//2))
    return t
def year(a):
    return (re.findall(r'\d{4}',store(a,'release_date').get('release_date',{}).get('date','')) or [''])[0]
if new:
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(6) as e:cs=list(e.map(cover,new));ys=list(e.map(year,new))
    f=S+'img/vg-covers.webp';im=Image.open(f).convert('RGB');n=old+len(new);big=Image.new('RGB',(W*K,H*-(-n//K)),'#111');big.paste(im,(0,0))
    for i,(a,c,y) in enumerate(zip(new,cs,ys),old):
        big.paste(c,(i%K*W,i//K*H));L.append({'id':a,'n':re.sub('[®™]','',G[a]['name']).strip(),'h':round(G[a]['playtime_forever']/60,1),'y':y,**({'app':1} if TOOL.search(G[a]['name']) else {'at':today} if live and a in PAID else {})})
    big.save(f,quality=78,method=5)
info={'owned':r.get('game_count',len(G)),'date':time.strftime('%-d %B %Y'),'live':True}
out='// Made by web/steam_live.py from my Steam account. h = hours, app = software or test version, at = day it joined my library. Order = order on img/vg-covers.webp, never reorder.\nconst STEAM='+json.dumps(L,ensure_ascii=False,separators=(',',':')).replace('},{','},\n{')+';\nconst STEAM_INFO='+json.dumps(info)+';\n'
open(S+'steamdata.js','w').write(out);print(f'{len(L)} games, {len(new)} nieuw')
