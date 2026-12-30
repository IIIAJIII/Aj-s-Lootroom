import json,os,glob
from PIL import Image,ImageOps
from concurrent.futures import ProcessPoolExecutor
S='/home/user/site/';W,H=340,475;OLD='/home/user/data/single/'
def mk(a):
    out,fs=a;im=Image.new('RGB',(W*4,H*3),'#222')
    for i,f in enumerate(fs): im.paste(ImageOps.fit(Image.open(f).convert('RGB'),(W,H),Image.LANCZOS),(i%4*W,i//4*H))
    im.save(S+out,quality=76,method=5)
if __name__=='__main__':
    if not os.path.isdir(OLD): os.rename(S+'cards',OLD);os.mkdir(S+'cards')
    jobs=[]
    for n,p in(('destined-rivals','dr'),('cyberpunk','cy')):
        c=json.load(open(S+f'data/{n}.json'));fs=[OLD+os.path.basename(x['img']) for x in c]
        for i in range(0,len(c),12): jobs.append((f'cards/{p}-{i//12+1:02d}.webp',fs[i:i+12]))
        for i,x in enumerate(c): x['img']=f'cards/{p}-{i//12+1:02d}.webp';x['cel']=i%12
        open(S+f'data/{n}.json','w').write('[\n'+',\n'.join(json.dumps(x,ensure_ascii=False) for x in c)+'\n]\n')
    with ProcessPoolExecutor(4) as x: list(x.map(mk,jobs))
