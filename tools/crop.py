from PIL import Image,ImageEnhance,ImageOps,ImageFilter
import sys
U='/mnt/user-data/uploads/'
F={'a':'83f9484d','b':'406764b5','c':'46c2c79a','d':'bb612b88','e':'00b56c52'}
I={k:Image.open(U+v+'-image.png').convert('RGB') for k,v in F.items()}
print({k:v.size for k,v in I.items()})
def solve(A,b):
    n=len(b);M=[r[:]+[y] for r,y in zip(A,b)]
    for i in range(n):
        p=max(range(i,n),key=lambda r:abs(M[r][i]));M[i],M[p]=M[p],M[i]
        for r in range(n):
            if r!=i:
                f=M[r][i]/M[i][i];M[r]=[x-f*y for x,y in zip(M[r],M[i])]
    return [M[i][n]/M[i][i] for i in range(n)]
def persp(im,q,w,h):
    A=[];b=[]
    for (X,Y),(x,y) in zip([(0,0),(w,0),(w,h),(0,h)],q):
        A+= [[X,Y,1,0,0,0,-x*X,-x*Y],[0,0,0,X,Y,1,-y*X,-y*Y]];b+=[x,y]
    return im.transform((w,h),Image.PERSPECTIVE,solve(A,b),Image.BICUBIC)
Q={
'sounds-fishy':('a',[(197,73),(359,69),(361,206),(191,206)],600,500,1.15),
'stay-cool':('a',[(377,91),(507,96),(508,208),(372,205)],600,510,1.1),
'dixit':('a',[(274,209),(541,212),(567,462),(261,456)],600,600,1.15),
'catan':('a',[(250,481),(567,481),(596,790),(249,794)],600,600,1.15),
'sea-salt-paper':('a',[(175,448),(243,444),(245,535),(175,538)],420,590,1.4),
'wurst-case-scenario':('a',[(122,573),(244,557),(246,745),(126,755)],420,620,1.5),
'kluster':('c',[(523,449),(642,458),(642,614),(518,606)],460,620,1.4),
'cascadia':('d',[(138,239),(390,341),(330,590),(50,510)],620,620,1.1),
'catan-snelle-kaartspel':('d',[(389,332),(470,323),(478,429),(378,439)],440,580,1.2),
'exploding-kittens-nsfw':('b',[(155,88),(383,70),(394,190),(157,212)],700,410,1.15),
'im-a-little-crabby':('d',[(348,532),(587,553),(584,746),(318,704)],700,520,1.0),
'chess':('b',[(258,208),(564,193),(573,681),(220,660)],480,700,1.15),
'pandemic':('c',[(267,452),(479,476),(446,802),(204,773)],480,690,1.15),
'traitors-tide':('c',[(485,622),(612,634),(613,827),(476,813)],460,660,1.25),
'qiyi-smart-cube':('e',[(195,190),(515,190),(515,540),(195,540)],560,612,1.1),
}
for k,(s,q,w,h,br) in Q.items():
    o=persp(I[s],q,w,h);o=ImageOps.autocontrast(o,cutoff=.4,preserve_tone=True);o=ImageEnhance.Brightness(o).enhance(br);o=o.filter(ImageFilter.UnsharpMask(2,70,2))
    o.save(f'/home/user/site/img/{k}.webp',quality=84)
W=Image.new('RGB',(1500,1150),'#666')
for i,k in enumerate(Q):
    im=Image.open(f'/home/user/site/img/{k}.webp');im.thumbnail((290,370));W.paste(im,(i%5*300+5,i//5*380+5))
W.save('/tmp/m.png')
