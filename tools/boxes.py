import numpy as np,os
from PIL import Image,ImageDraw,ImageChops
S='/home/user/data/box/';O='/home/user/site/img/'
def warp(k,off,s,q,w,h):
    im=Image.open(S+k+'.img').convert('RGBA');bg=Image.new('RGBA',im.size,'#fff');bg.alpha_composite(im);im=bg.convert('RGB')
    src=[(x/s+off[0],y/s+off[1]) for x,y in q];dst=[(0,0),(w,0),(w,h),(0,h)];A=[];b=[]
    for (x,y),(u,v) in zip(dst,src): A+= [[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]];b+=[u,v]
    return im.transform((w,h),Image.PERSPECTIVE,np.linalg.solve(np.array(A,float),np.array(b,float)),Image.BICUBIC)
def trim(k,inset=2):
    im=Image.open(S+k+'.img').convert('RGBA');bg=Image.new('RGBA',im.size,'#fff');bg.alpha_composite(im);im=bg.convert('RGB')
    bb=ImageChops.difference(im,Image.new('RGB',im.size,'#fff')).convert('L').point(lambda v:255*(v>40)).getbbox()
    return im.crop((bb[0]+inset,bb[1]+inset,bb[2]-inset,bb[3]-inset))
W={'andor':warp('andor3',(0,0),.8,[(34,6),(448,30),(448,450),(32,472)],700,700),
'catan':warp('catan',(350,120),.5,[(47,11),(453,43),(459,464),(47,502)],700,700),
'dixit':warp('dixit',(0,0),480/900,[(92,74),(457,46),(444,393),(96,465)],700,700),
'im-a-little-crabby':warp('crabby',(170,300),.4486,[(57,37),(469,4),(467,306),(63,364)],720,540),
'sounds-fishy':warp('fishy',(0,0),.64,[(94,81),(316,37),(316,441),(94,398)],520,700),
'kluster':warp('kluster',(0,0),.96,[(66,54),(355,52),(351,453),(79,443)],480,650),
'servd-couples':warp('servd',(0,0),480/2042,[(49,41),(279,8),(267,378),(63,475)],480,720),
'catan-snelle-kaartspel':warp('snel',(0,0),.9816,[(28,4),(361,11),(361,463),(27,470)],480,650),
'qiyi-smart-cube':warp('cube',(400,0),.96,[(33,197),(313,204),(313,499),(36,491)],560,560),
'cascadia':trim('cascadia'),'pandemic':trim('pandemic'),'chess':trim('chess'),'stay-cool':trim('stay'),'exploding-kittens-nsfw':trim('nsfw',4),'traitors-tide':trim('tide'),'wurst-case-scenario':trim('wurst',0),'sea-salt-paper':trim('sea',0)}
T=Image.new('RGB',(1500,1000),'#0d3b3e')
for i,(k,im) in enumerate(W.items()):
    if k=='qiyi-smart-cube':
        m=Image.new('L',im.size,0);ImageDraw.Draw(m).rounded_rectangle((0,0,559,559),60,fill=255);im=Image.composite(im,Image.new('RGB',im.size,'#121214'),m)
    im.thumbnail((720,760));im.save(O+k+'.webp',quality=86,method=6);print(k,im.size,round(im.width/im.height,3))
    t=im.copy();t.thumbnail((235,320));T.paste(t,(i%6*250,i//6*333))
for f in('andor.svg','servd-couples.svg'):
    if os.path.exists(O+f): os.remove(O+f)
T.save('/tmp/t.png')
