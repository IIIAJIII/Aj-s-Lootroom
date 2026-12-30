import re,html,json,subprocess,concurrent.futures as cf
R=lambda f:open(f,errors='replace').read()
t=lambda s:re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',s))).strip()
F=lambda x:float(x.replace(',',''))
H={};src={}
for b in re.split('badge_row ',R('badge.html'))[1:]:
    h=re.findall(r'([\d,.]+) hrs on record',b);m=re.findall(r'gamecards/(\d+)',b)
    if h and m:H[m[0]]=F(h[0])
revs={}
for f in('rev.html','rev2.html'):
    for b in re.split(r'class="review_box_content',R(f))[1:]:
        m=re.search(r'/app/(\d+)',b);h=re.search(r'([\d,.]+) hrs on record',b)
        if not m:continue
        c=re.search(r'class="content[^"]*"[^>]*>(.*?)</div>',b,re.S);ti=re.search(r'class="title">.*?>([^<]+)</a>',b,re.S)
        revs[m[1]]=(ti and ti[1],t(c[1])[:400] if c else '');H[m[1]]=F(h[1])
yr={}
for y,f in(('2026','replay.html'),('2025','replay25.html')):
    s=R(f).replace('\\"','"').replace('&quot;','"')
    i=s.find('"games":[{"appid"');print(y,re.findall(r'"total_stats":\{[^}]{0,400}',s)[:1])
    d=json.JSONDecoder().raw_decode(s[i+8:])[0];yr[y]={str(g['appid']):(round(g['stats']['total_playtime_seconds']/3600,1),g['stats']['total_sessions']) for g in d}
    print(y,len(d),sorted(yr[y].items(),key=lambda x:-x[1][0])[:12],sum(v[0] for v in yr[y].values()))
ft='359550 526870 617830 1245620 594650 1174180 412020 546560 1000360 1091500 219150 383870 2215430 431960'.split()
need=[a for a in dict.fromkeys(ft+[k for y in yr for k in yr[y]]) if a not in H]
print('need',len(need))
def g(a):
    p=subprocess.run(['curl','-sL','-m','25',f'https://steamcommunity.com/profiles/76561198149289368/gamecards/{a}/?l=english'],capture_output=True).stdout.decode(errors='replace')
    return a,re.findall(r'([\d,.]+) hrs on record',p)
with cf.ThreadPoolExecutor(4) as e:
    for a,h in e.map(g,need):
        if h:H[a]=F(h[0])
        print(a,h,end='; ')
H.setdefault('1091500',129);H.setdefault('2215430',35)
for a,(n,c) in revs.items():print(a,n,H[a],'|',c)
json.dump({'H':H,'yr':yr,'need':need},open('hours.json','w'));print(len(H),sum(H.values()))
