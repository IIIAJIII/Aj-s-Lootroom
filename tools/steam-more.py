"""Adds games from the monthly lists in Steam Replay 2025/2026: yearly minutes per game become a minimum, card pages give lifetime hours when Steam shows them."""
import re,json,subprocess,collections,concurrent.futures as cf
D='/home/user/data/steam/';d=json.load(open(D+'hours1.json'));H={k:v for k,v in d['H'].items() if k not in d['need']}
H.update({'1000360':.4,'219150':2.3,'383870':4.1,'2215430':35,'1142710':29,'1238810':15.7})
low=collections.Counter()
for f in('replay.html','replay25.html'):
    s=open(D+f,errors='replace').read().replace('\\"','"');m=json.JSONDecoder().raw_decode(s[s.find('"months":[')+9:])[0];y=collections.Counter()
    for x in m:
        for g in x['appid']:y[str(g['appid'])]+=g['stats']['total_playtime_seconds']/3600
    top={str(g['appid']):g['stats']['total_playtime_seconds']/3600 for g in json.JSONDecoder().raw_decode(s[s.find('"games":[{"appid"')+8:])[0]}
    print(f,len(m),len(y),round(sum(y.values())))
    for a in set(y)|set(top):low[a]+=max(y[a],top.get(a,0))
badge=re.findall(r'gamecards/(\d+)',open(D+'badge.html').read())
todo=[a for a in dict.fromkeys(list(low)+badge) if a not in H and a!='0']
def g(a):
    p=subprocess.run(['curl','-sL','-m','25',f'https://steamcommunity.com/profiles/76561198149289368/gamecards/{a}/?l=english'],capture_output=True).stdout.decode(errors='replace');return a,re.findall(r'([\d,.]+) hrs on record',p)
with cf.ThreadPoolExecutor(5) as e:
    for a,h in e.map(g,todo):
        if len(h)==1:H[a]=float(h[0].replace(',',''))
low={a:round(v,1) for a,v in low.items() if a not in H and a!='0'}
def t(a):
    f=D+f'app/{a}.json';import os
    if not os.path.exists(f) or os.path.getsize(f)<50:open(f,'wb').write(subprocess.run(['curl','-sL','-m','25',f'https://store.steampowered.com/api/appdetails?appids={a}&l=english&cc=be'],capture_output=True).stdout)
    try:x=json.load(open(f))[a]['data'];return a,x['type'],x['name']
    except Exception:return a,None,None
with cf.ThreadPoolExecutor(5) as e:T={a:(k,n) for a,k,n in e.map(t,list(low)+list(H)+badge)}
for a,v in sorted(low.items(),key=lambda x:-x[1]):print(a,v,T[a])
print('badge only',[(a,T[a]) for a in set(badge) if a not in H and a not in low]);print('new exact',[(a,H[a],T[a]) for a in todo if a in H])
json.dump({'H':H,'low':low,'T':T},open(D+'hours2.json','w'));print(len(H),len(low))
