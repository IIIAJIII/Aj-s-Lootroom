import json,re,glob
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
D='/home/user/data/';S='/home/user/site/'
def conv(a):
    im=Image.open(a[0]).convert('RGB' if a[0].endswith('jpg') else 'RGBA')
    if im.mode=='RGBA': bg=Image.new('RGB',im.size,'#222');bg.paste(im,mask=im.split()[3]);im=bg
    im.thumbnail((420,600),Image.LANCZOS);im.save(S+a[1],quality=74,method=5);return im.size
jobs=[];dr=[]
SM={'Double rare':'Double Rare','Illustration rare':'Illustration Rare','Special illustration rare':'Special Illustration Rare','Hyper rare':'Hyper Rare'}
for f in sorted(glob.glob(D+'dex/*.json')):
    d=json.load(open(f));n=str(int(d['localId']));img=f"cards/dr-{d['localId']}.webp";jobs.append((D+f"img_dr/{d['localId']}.webp",img))
    r=SM.get(d['rarity'],d['rarity']);v=[{'k':n+'n','l':'Holo' if r not in('Common','Uncommon') else 'Normaal'}]
    if r in('Common','Uncommon','Rare'): v.append({'k':n+'r','l':'Reverse'})
    dr.append({'id':n,'no':d['localId']+'/182','n':d['name'],'r':r,'img':img,'v':v})
RN={'C':'Common','UC':'Uncommon','R':'Rare','E':'Epic','S':'Secret','IL':'Iconic Legend','IO':'Iconic','IS':'Iconic Secret'}
cy=[];
for p in json.load(open(D+'cp.json'))['results']:
    e={x['name']:x['value'] for x in p['extendedData']}
    if 'Number' not in e: continue
    n=re.sub(r'^0+','',e['Number']);img=f"cards/cy-{e['Number']}.webp";jobs.append((D+f"img_cy/{p['productId']}.jpg",img))
    cy.append({'id':n,'no':e['Number'],'n':re.sub(r' \((Rare|Epic|Secret|ILegend|IO|ISecret)\)$','',p['name']).replace(' (a)',' (versie a)').replace(' (b)',' (versie b)'),'r':RN[e['Rarity']],'img':img,'v':[{'k':n,'l':'Heb ik'}],'t':p['productId']})
cy.sort(key=lambda c:c['no'])
if __name__=='__main__':
    with ProcessPoolExecutor(4) as x: print(set(x.map(conv,jobs,chunksize=16)))
    json.dump({c['id']:c['t'] for c in cy},open('/mnt/project-files/boardgame-site/cyberpunk-tcgplayer-ids.json','w'))
    for c in cy: c.pop('t')
    for n,l in(('destined-rivals',dr),('cyberpunk',cy)):
        open(S+f'data/{n}.json','w').write('[\n'+',\n'.join(json.dumps(c,ensure_ascii=False) for c in l)+'\n]\n')
    print(len(dr),len(cy),sum(len(c['v']) for c in dr))
