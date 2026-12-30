"""One-time builder: puts the scenes of the Books and Warhammer pages in index.html and draws img/skyline.svg."""
import re,random
R='/home/user/site/';random.seed(7);f=R+'index.html';s=open(f).read()
def sub(a,b,flags=re.S):
    global s
    s,n=re.subn(a,lambda m:b,s,count=1,flags=flags);assert n==1,a[:60]
# ---------- reading nook ----------
rain=''.join(f'<path d="M{random.randint(-20,220)} {random.randint(0,300)}l-5 {random.randint(12,26)}"/>' for _ in range(46))
win=f'''<svg class="win" viewBox="0 0 230 330" aria-hidden="true"><defs><clipPath id="pane"><path d="M18 312V112a97 97 0 0 1 194 0v200z"/></clipPath></defs><path class="fr" d="M6 322V112a109 109 0 0 1 218 0v210z"/><g clip-path="url(#pane)"><path class="sky" d="M0 0h230v330H0z"/><circle class="moon" cx="160" cy="84" r="24"/><path class="hill" d="M0 236c40-34 84-30 120-8s70 14 110-14v120H0z"/><path class="tree" d="M52 250l-26 0 18-26-12 0 20-32-10 0 18-34 18 34-10 0 20 32-12 0 18 26-26 0v20h-16zM186 262l-20 0 14-22-9 0 15-26-8 0 14-28 14 28-8 0 15 26-9 0 14 22-20 0v16h-12z"/><g class="rain"><g>{rain}</g><g transform="translate(0 -320)">{rain}</g></g></g><path class="bar" d="M115 6V318M12 150H218M12 232H218"/><path class="sill" d="M0 316h230v14H0z"/></svg>'''
chair='''<svg class="chair" viewBox="0 0 300 300" aria-hidden="true"><path class="leg" d="M58 262l-8 36h12l12-36zM242 262l8 36h-12l-12-36z"/><path class="bk1" d="M62 210V84C62 34 96 12 150 12s88 22 88 72v126z"/><path class="bt" d="M112 70h.1M150 58h.1M188 70h.1M130 106h.1M170 106h.1"/><path class="st" d="M70 176h160v54H70z"/><path class="cu" d="M66 176c0-16 10-22 24-22h120c14 0 24 6 24 22v8c0 10-6 14-14 14H80c-8 0-14-4-14-14z"/><path class="ar" d="M20 150c0-20 14-32 30-32s28 12 28 30v116H34c-9 0-14-6-14-14zM280 150c0-20-14-32-30-32s-28 12-28 30v116h44c9 0 14-6 14-14z"/><path class="fo" d="M70 226h160v38H70z"/><path class="bl" d="M206 122c16-10 62-10 72 6l6 96-14-6-10 12-12-10-12 12-12-12-14 8c4-34 2-70-4-106z"/><path class="bs" d="M209 150l70 2M212 178l70 2M212 204l70 2"/></svg>'''
cat='''<svg class="cat" viewBox="0 0 170 70" aria-hidden="true"><path d="M18 68c-12-22 6-50 44-54 34-4 62 4 74 26 4-6 2-20 2-20l12 8 12-6c2 10 6 18 4 28-2 12-14 18-30 18z"/><path class="tl" d="M22 62c-16 0-20-16-8-22 18-8 52 22 86 18"/><path class="ey" d="M140 46q4 4 8 0M153 45q4 4 7 0"/></svg>'''
lamp='''<button type="button" id="lamp" aria-pressed="true" aria-label="Reading lamp"><svg viewBox="0 0 170 520" aria-hidden="true"><path class="po" d="M82 120h7v378h-7z"/><path class="ba" d="M40 514c0-14 20-20 45-20s45 6 45 20z"/><path class="sh" d="M50 14h70l42 112H8z"/><path class="pi" d="M50 14h70l3 8H47zM11 118h148l3 8H8z"/><path class="ch" d="M112 126v54"/><circle class="kn" cx="112" cy="184" r="6"/></svg></button>'''
side='''<svg class="side" viewBox="0 0 150 170" aria-hidden="true"><path class="tb" d="M12 74h126v11H12zM68 85h14v70H68zM38 153h74v10H38z"/><path class="mu" d="M50 40h40v26c0 5-3 8-8 8H58c-5 0-8-3-8-8zM90 46c16-2 16 20 0 18"/><path class="sm s1" d="M62 32c-8-10 8-14 0-26"/><path class="sm s2" d="M78 32c-8-10 8-14 0-26"/></svg>'''
sub(r'<header class="bhead">.*?</header>',f'''<header id="nook"><div class="wrap nh"><h1>Books</h1><p>Sit down, it’s raining anyway. <b id="btotal"></b> books on the shelf. Tap a cover to read more, or to borrow it.</p></div><div class="wrap room"><div class="lft">{win}{chair}</div><div class="cas">{cat}<div id="bcase"></div></div><div class="rgt">{lamp}{side}</div></div><div class="glow" aria-hidden="true"></div></header>''')
# ---------- cathedral ----------
def arch(w,sp,b=900,cx=600):return f'M{cx-w} {b}V{sp}C{cx-w} {sp-w*.75:.0f} {cx-w*.45:.0f} {sp-w*1.25:.0f} {cx} {sp-w*1.6:.0f}C{cx+w*.45:.0f} {sp-w*1.25:.0f} {cx+w} {sp-w*.75:.0f} {cx+w} {sp}V{b}z'
tone=['#0a0807','#120c0a','#1c0f0b','#2b120c','#3f150d']
g=''
W=[(455,470),(368,455),(296,440),(238,425),(190,410)]
for i in range(4,-1,-1):
    w,sp=W[i];g+=f'<path fill="{tone[i]}" fill-rule="evenodd" d="M-600-200H1800V900H-600z{arch(w,sp)}"/><path class="rib" d="{arch(w,sp)}"/><path class="rib t" d="{arch(w+16,sp)}"/>'
    g+=''.join(f'<path class="col" d="M{600+k*(w+d)} {sp}V900"/>' for k in(-1,1) for d in(26,38,50))
lead=''
w,sp=176,405
for k in(-1,1):lead+=f'<path d="{arch(56,430,700,600+k*88)}"/>'
lead+=f'<path d="{arch(30,470,700,600)}"/><circle cx="600" cy="262" r="62"/>'+''.join(f'<circle cx="{600+36*__import__("math").cos(a*1.0472):.0f}" cy="{262+36*__import__("math").sin(a*1.0472):.0f}" r="17"/>' for a in range(6))+'<circle cx="600" cy="262" r="14"/>'
nave=f'<svg id="nave" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><radialGradient id="fire" cx=".5" cy=".42" r=".6"><stop offset="0" stop-color="#ffb347"/><stop offset=".3" stop-color="#e0401a"/><stop offset=".75" stop-color="#7d150d"/><stop offset="1" stop-color="#3a0d08"/></radialGradient></defs><path fill="url(#fire)" d="M380 60h440v660H380z"/><g class="lead">{lead}</g>{g}<path class="flo" d="M-600 900L410 690H790L1800 900z"/><path class="til" d="M410 690L-300 900M486 690L120 900M562 690L450 900M638 690L750 900M714 690L1080 900M790 690L1500 900M330 712H870M200 744H1000M20 790H1180"/></svg>'
skull='<svg class="sk" viewBox="0 0 120 120" aria-hidden="true"><path class="cog" d="M54 2h12l3 12 10 4 11-7 9 9-7 11 4 10 12 3v12l-12 3-4 10 7 11-9 9-11-7-10 4-3 12H54l-3-12-10-4-11 7-9-9 7-11-4-10-12-3V44l12-3 4-10-7-11 9-9 11 7 10-4z"/><path class="bo" d="M60 22c-20 0-32 13-32 29 0 9 4 14 9 18v11h8v-7h5v9h6v-9h8v9h6v-9h5v7h8V69c5-4 9-9 9-18 0-16-12-29-32-29z"/><path class="ho" d="M38 50c0-7 16-7 17 1s-3 11-9 11-8-5-8-12zM65 51c1-8 17-8 17-1s-2 12-8 12-10-3-9-11zM60 62l5 9H55z"/></svg>'
sprue=re.search(r'<svg id="sprue".*?</svg>',s,re.S)[0]
cand=''.join(f'<button type="button" class="candle" aria-pressed="{"true" if i in(1,3,4,7) else "false"}" aria-label="Candle {i+1}" style="--c:{h}px"><i></i></button>' for i,h in enumerate([54,86,40,104,70,48,92,62,38]))
sub(r'<section id="v-warhammer" hidden>.*?</section>',f'''<section id="v-warhammer" hidden>{nave}<canvas class="motes" data-kind="ash" aria-hidden="true"></canvas><div class="wrap wh"><h1>Warhammer 40K</h1><div class="relic">{sprue}</div><div class="seal">{skull}<p class="soon">Coming soon</p><p>Nothing built, nothing painted. My first army goes here as soon as I own one.</p></div><div class="candles" role="group" aria-label="Light the candles">{cand}</div></div></section>''')
# ---------- neon city ----------
sub(r'<section id="v-card-games" hidden>.*?</section>','''<section id="v-card-games" hidden><canvas class="motes" data-kind="ember" aria-hidden="true"></canvas>
<header class="wrap chead"><h1>Card game collection</h1><div class="till"><p class="grand"><b id="grand">–</b><span id="grandn">Total value of the cards I own</span></p><p id="granddup" hidden></p></div></header>
<div class="wrap rack"><div class="rk"><h2>Master sets</h2><div class="worlds" id="w-set"></div></div><div class="rk"><h2>Pokémon I collect</h2><div class="worlds" id="w-mon"></div></div><div class="rk one"><h2>Best pulls</h2><div class="worlds" id="w-singles"></div></div></div>
<p class="wrap street">Pick a pack to see what I have and what I’m still hunting for.</p></section>''')
def row(base,lo,hi,wl,wh,fill,lit,p):
    x=-10;o=''
    while x<1610:
        w=random.randint(wl,wh);h=random.randint(lo,hi);y=base-h;top=random.choice(['','a','s'])
        o+=f'<path fill="{fill}" d="M{x} {base}V{y}h{w}V{base}z"/>'
        if top=='a':o+=f'<path stroke="{fill}" stroke-width="4" d="M{x+w//2} {y}v-46"/><circle cx="{x+w//2}" cy="{y-48}" r="4" fill="#ff2b4d"/>'
        if top=='s':o+=f'<path fill="{fill}" d="M{x+8} {y}l10-26h{w-36}l10 26z"/>'
        for yy in range(y+16,base-10,22):
            for xx in range(x+12,x+w-14,18):
                if random.random()<p:o+=f'<path fill="{random.choice(lit)}" d="M{xx} {yy}h8v11h-8z"/>'
        x+=w+random.randint(-2,6)
    return o
sky=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 620" preserveAspectRatio="xMidYMax slice"><circle cx="1130" cy="300" r="210" fill="#e4132f"/><path d="M1130 300m-210 40h420M930 372h400M950 404h360" stroke="#1a0a2c" stroke-width="9"/>{row(620,240,430,70,130,'#2c1147',['#7b3a8f','#b0418a'],.16)}{row(620,130,300,80,170,'#1c0b33',['#fcee0a','#ff7a1f','#00d8f0'],.15)}{row(620,40,150,90,210,'#0d0618',['#fcee0a','#ff2b8d'],.1)}</svg>'''
open(R+'img/skyline.svg','w').write(sky);print('skyline',len(sky)//1024,'kB')
# ---------- game table ----------
sub(r'<p class="lead">I design games.*?</p>','''<p class="lead">I design games, so of course I own too many. Pick what I should bring to game night, or let the dice decide.</p>''')
sub(r'<label>Players<select id="players">(.*?)</select></label>',re.search(r'<label>Players<select id="players">(.*?)</select></label>',s,re.S)[0].replace('<label>','<label class="plsel">')+'<div class="pl"><b id="pll">How many are we?</b><div id="pawns" role="group" aria-labelledby="pll"></div></div>')
s=s.replace('family=Dela+Gothic+One','family=Tilt+Neon&family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,700;1,7..72,400&family=Dela+Gothic+One').replace('<link rel="stylesheet" href="style.css">','<link rel="stylesheet" href="style.css"><link rel="stylesheet" href="rooms.css">').replace('<script src="books.js"></script>','<script src="books.js"></script><script src="rooms.js"></script>')
open(f,'w').write(s)
