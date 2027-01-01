"""Builds the standalone website from the same source as the Claude page. Usage: python3 -I build.py <out> [config.json]
config.json: {"url","owner","firebase":{...}}. Firebase's web config is public by design; the rules protect the data."""
import json,os,re,shutil,subprocess,sys,time
H=os.path.dirname(os.path.abspath(__file__))+'/';S=os.environ.get('SITE',H+'../site/');O=sys.argv[1].rstrip('/')+'/';C=json.load(open(sys.argv[2])) if len(sys.argv)>2 else {}
if os.path.exists(O):assert os.path.exists(O+'.lootroom'),'uitvoermap is niet van deze build';shutil.rmtree(O)
os.makedirs(os.path.dirname(O.rstrip('/')),exist_ok=True);shutil.copytree(S,O);open(O+'.lootroom','w').close();open(O+'.nojekyll','w').close()
# a new icon gets a new folder, so phones and chat previews don't keep showing the old one
IC='icons/hoard/';os.makedirs(O+IC);[shutil.copy(H+'src/'+f,O+IC) for f in('favicon.svg','favicon-32.png','apple-touch-icon.png','icon-192.png','icon-512.png','maskable-512.png','logo.webp','logo-1024.jpg')]
def sub(f,ps):
    s=open(O+f).read()
    for a,b in ps:
        assert a in s,(f,a[:70]);s=s.replace(a,b)
    open(O+f,'w').write(s)
D='AJ’s collection of board games, books, trading cards and video games. Borrow something, ask for a trade or request a 3D print.';U=C.get('url','').rstrip('/')
head='<title>AJ’s Lootroom</title>' if '<title>' not in open(O+'index.html').read() else ''
head+=f'''<meta name="description" content="{D}"><link rel="icon" href="{IC}favicon.svg" type="image/svg+xml"><link rel="icon" href="{IC}favicon-32.png" sizes="32x32"><link rel="apple-touch-icon" href="{IC}apple-touch-icon.png"><link rel="manifest" href="app.webmanifest"><meta name="apple-mobile-web-app-title" content="Lootroom"><meta name="apple-mobile-web-app-status-bar-style" content="default"><meta property="og:title" content="AJ’s Lootroom"><meta property="og:description" content="{D}">'''+(f'<meta property="og:url" content="{U}/"><meta property="og:image" content="{U}/{IC}logo-1024.jpg">' if U else '')+'<link rel="stylesheet" href="app.css">'
s=open(O+'index.html').read();s=re.sub(r'<meta name="claude:search"[^>]*>\n?','',s);assert s.count('</head>')==1 and s.count('<script src="games.js">')==1
s=s.replace('</head>',head+'</head>').replace('<script src="games.js">',open(H+'src/parts.html').read()+'<script src="config.js"></script><script src="cloud.js"></script><script src="games.js">').replace('<script src="menu.js"></script>','<script src="menu.js"></script><script src="shell.js"></script>')
i=s.index('</header>',s.index('id="v-home"'));s=s[:i]+'<a class="getbtn" href="#app"><img src="'+IC+'icon-192.png" width="44" height="44" alt="">Get the app</a>'+s[i:]
# a new address per build, so a browser never mixes old scripts with a new page
B=time.strftime('%Y%m%d%H%M%S');s=re.sub(r'(<script src="|<link rel="stylesheet" href=")([\w.-]+\.(?:js|css))"',lambda m:f'{m[1]}{m[2]}?v={B}"',s)
open(O+'index.html','w').write(s)
W='can’t be reached right now.'
sub('app.js',[('Sign in to Claude to see which cards I already have. You can browse the cards and prices without it.','The list of cards I own '+W+' You can still browse the cards and prices.')])
sub('scores.js',[('Sign in to Claude to see the scores.','The scores '+W)]);sub('singles.js',[('Sign in to Claude to see my singles.','My singles '+W)])
sub('trade.js',[('Sign in to Claude to see my trade cards.','My trade cards '+W),('url("/_blob/${c.ph}")','url("${window.Cloud?.photo(c.ph)||\'\'}")'),('window.Trade={paint,connect,enter};','window.Trade={paint,connect,enter};addEventListener("lootphoto",()=>{drawn="";ps="";paint();panel()});')])
import hashlib
# the cover sheet grows with my Steam library: its address changes with its content, so nobody sees an old sheet next to a new list
sub('steam.js',[('img/vg-covers.webp','img/vg-covers.webp?v='+hashlib.md5(open(O+'img/vg-covers.webp','rb').read()).hexdigest()[:10])])
for f in('shell.js','app.css'):shutil.copy(H+'src/'+f,O)
open(O+'sw.js','w').write(open(H+'src/sw.js').read().replace('__BUILD__',B))
open(O+'config.js','w').write('window.LOOTROOM='+json.dumps({k:C[k] for k in('firebase','owner','emulator') if k in C})+';\n')
json.dump({'name':'AJ’s Lootroom','short_name':'Lootroom','description':D,'start_url':'./','scope':'./','display':'standalone','background_color':'#1f1418','theme_color':'#1f1418','icons':[{'src':IC+'icon-192.png','sizes':'192x192','type':'image/png'},{'src':IC+'icon-512.png','sizes':'512x512','type':'image/png'},{'src':IC+'maskable-512.png','sizes':'512x512','type':'image/png','purpose':'maskable'}]},open(O+'app.webmanifest','w'),ensure_ascii=False,indent=1)
os.makedirs(O+'data/live',exist_ok=True)
if os.path.exists(H+'start.json'):shutil.copy(H+'start.json',O+'data/')
for p in json.load(open(O+'data/prices.json')):json.dump(p,open(O+f"data/live/{p['set']}.json",'w'))
for k in('singles','trade'):
    if not os.path.exists(O+f'data/live/{k}.json'):json.dump({'p':{}},open(O+f'data/live/{k}.json','w'))
E=os.environ.get('ESBUILD',H+'node_modules/.bin/esbuild');subprocess.run([E,H+'src/cloud.js','--bundle','--minify','--format=iife','--outfile='+O+'cloud.js','--log-level=error'],check=True,env={**os.environ,'NODE_PATH':os.environ.get('NODE_PATH',H+'node_modules')})
if C.get('owner'):open(O+'../firestore.rules','w').write(open(H+'src/firestore.rules').read().replace('OWNER_UID',C['owner']))
print('files',sum(len(f) for _,_,f in os.walk(O)),'MB',sum(os.path.getsize(os.path.join(a,x)) for a,_,f in os.walk(O) for x in f)//2**20)
