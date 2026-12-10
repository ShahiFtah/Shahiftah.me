"""Maler de fire bakgrunnene bak prosjektene på shahiftah.me og lagrer dem i img/.
Kjør: python3 verktoy/bakgrunner.py  (krever numpy og Pillow)"""
import os
import numpy as np
from PIL import Image, ImageFilter
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','img')
W,H=1600,1000
rng=np.random.default_rng(7)
Y,X=np.mgrid[0:H,0:W].astype(np.float32)
def lerp(a,b,t): return a+(b-a)*t[...,None]
def col(h): return np.array([int(h[i:i+2],16) for i in (1,3,5)],np.float32)
def vgrad(stops,y0=0,y1=H):
    t=np.clip((Y-y0)/(y1-y0),0,1); out=np.zeros((H,W,3),np.float32)
    ps=[s[0] for s in stops]; cs=[col(s[1]) for s in stops]
    for i in range(len(ps)-1):
        m=(t>=ps[i])&(t<=ps[i+1]); tt=((t-ps[i])/(ps[i+1]-ps[i]))
        out[m]=lerp(cs[i],cs[i+1],tt)[m]
    return out
def glow(img,cx,cy,r,c,a):
    d=np.sqrt((X-cx)**2+(Y-cy)**2)/r; k=np.exp(-d**2)*a
    return img*(1-k[...,None])+col(c)*k[...,None]
def ridge(y0,amp,seed,oct=5,smooth=1.0):
    r=np.random.default_rng(seed); x=np.arange(W); y=np.full(W,float(y0))
    for o in range(oct):
        f=(o+1)**1.6/W*2*np.pi*smooth; y+=amp/(o+1)**1.3*np.sin(x*f*r.uniform(.6,1.4)+r.uniform(0,6))
    return y
def layer(img,ys,c,blur=0,alpha=1):
    m=(Y>=ys[None,:]).astype(np.float32)
    if blur: m=np.array(Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(blur)),np.float32)/255
    m*=alpha; cc=col(c) if isinstance(c,str) else c
    return img*(1-m[...,None])+(cc if cc.ndim==1 else cc)*m[...,None]
def mist(img,y,h,c,a):
    k=np.exp(-((Y-y)/h)**2)*a; return img*(1-k[...,None])+col(c)*k[...,None]
def finish(img,name,soft=1.2):
    img=img*.92+col('#fbe9dd')*.08
    im=Image.fromarray(np.clip(img,0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(soft))
    a=np.array(im,np.float32); a+=rng.normal(0,4.5,(H,W,1)); # film grain
    Image.fromarray(np.clip(a,0,255).astype(np.uint8)).resize((1200,750),Image.LANCZOS).save(f'{OUT}/bg-{name}.webp','WEBP',quality=80,method=6)

# 1 Minimal long-exposure sea – pastel
img=vgrad([(0,'#c9c6e6'),(.45,'#f3d6d8'),(.62,'#fbe6d4'),(.6201,'#e9d3d4'),(1,'#b9c3d8')])
img=glow(img,800,560,260,'#fff4e6',.85)
img=mist(img,620,30,'#fdf0ea',.7)
sea=(Y>620); refl=np.exp(-((X-800)/180)**2)*np.exp(-(Y-620)/260)*.45*sea
img=img*(1-refl[...,None])+col('#fff3e8')*refl[...,None]
img=layer(img,np.full(W,600.)+ridge(0,6,3)*0,'#d9c7d3',blur=0,alpha=0)  # no-op keeps flow
img=mist(img,612,14,'#fbefe9',.6)
finish(img,'hav',1.6)

# 2 Flower field at sunset
img=vgrad([(0,'#f6c9a4'),(.35,'#fbdcb4'),(.55,'#fff0d2'),(1,'#f4d7a8')])
img=glow(img,1050,470,300,'#fff8e2',.95)
img=layer(img,ridge(520,40,5),'#e2c4a8',blur=6,alpha=.8)
img=layer(img,ridge(580,30,9),'#cdb48f',blur=4,alpha=.85)
img=layer(img,ridge(640,25,13),'#b7b27a',blur=3)
g=vgrad([(0,'#b8b77d'),(1,'#7f9a55')],640,H); m=(Y>ridge(640,25,13)[None,:]); img[m]=g[m]
fl=np.zeros((H,W),np.float32); cf=np.zeros((H,W,3),np.float32)
pal=[col(c) for c in ['#f6d34a','#f39a6b','#e86f8a','#fff2c9','#c99be0']]
for _ in range(2600):
    y=rng.uniform(660,H); s=(y-640)/360
    x=rng.uniform(0,W); r=1.5+7*s**2
    yy,xx=int(y),int(x); R=int(r)+2
    y0,y1,x0,x1=max(0,yy-R),min(H,yy+R),max(0,xx-R),min(W,xx+R)
    d=np.sqrt((X[y0:y1,x0:x1]-x)**2+(Y[y0:y1,x0:x1]-y)**2)
    k=np.clip(r-d,0,1); c=pal[rng.integers(len(pal))]
    cf[y0:y1,x0:x1]=cf[y0:y1,x0:x1]*(1-k[...,None])+c*k[...,None]; fl[y0:y1,x0:x1]=np.maximum(fl[y0:y1,x0:x1],k)
img=img*(1-fl[...,None])+cf*fl[...,None]
img=glow(img,1050,520,520,'#fff1d6',.35)
finish(img,'eng',1.3)

# 3 Softer pastel mountains (lighter, less purple)
img=vgrad([(0,'#bcd0ee'),(.4,'#efd9e6'),(.62,'#fde3d6'),(1,'#f8e9df')])
img=glow(img,520,430,260,'#fff4ea',.75)
for y,a,sd,c,b in [(480,80,21,'#e8d3dc',6),(550,100,31,'#dcc3d3',5),(630,85,41,'#ccb2c8',4),(730,55,51,'#bda5bf',3)]:
    img=layer(img,ridge(y,a*.8,sd,3,.45),c,blur=b+2); img=mist(img,y+30,45,'#fbece8',.5)
finish(img,'fjell',1.2)

# 4 Hazy coast in soft light (replaces flat fjord)
img=vgrad([(0,'#b9d3ee'),(.38,'#e6e4ef'),(.5,'#fde9dc'),(.5001,'#cfe0e4'),(.8,'#e4ecea'),(1,'#f1e6d6')])
img=glow(img,1120,470,280,'#fff6ea',.85)
sea=(Y>500)&(Y<800); refl=np.exp(-((X-1120)/200)**2)*np.exp(-(Y-500)/220)*.5*sea
img=img*(1-refl[...,None])+col('#fff4e8')*refl[...,None]
hl=np.where(np.arange(W)<700,500-70*np.clip(1-np.arange(W)/700,0,1)**1.3+ridge(0,6,91,3,.5),2000.)
m=(Y>=hl[None,:])&(Y<500); k=m.astype(np.float32)
k=np.array(Image.fromarray((k*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(4)),np.float32)/255*.55
img=img*(1-k[...,None])+col('#a9b7c8')*k[...,None]
img=mist(img,500,18,'#fbf0e8',.6)
for i in range(14):
    y=520+i*20; xx=rng.uniform(100,1500); w=rng.uniform(120,380)
    mm=(abs(Y-y)<1.0)&(X>xx)&(X<xx+w); img[mm]=img[mm]*.6+255*.4
sand=800+ridge(0,18,95,3,.5); sm=(Y>=sand[None,:]).astype(np.float32)
sm=np.array(Image.fromarray((sm*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(10)),np.float32)/255
sg=vgrad([(0,'#f4e3cc'),(1,'#ead3b6')],780,H)
img=img*(1-sm[...,None])+sg*sm[...,None]
finish(img,'kyst',1.4)
print('ok')
