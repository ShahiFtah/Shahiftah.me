"""Lager nattversjonene av bildene (img/natt-*.webp) fra dagbildene. Kjør: python3 verktoy/natt.py"""
import numpy as np
from PIL import Image, ImageFilter
from pathlib import Path
IMG = Path(__file__).resolve().parent.parent / 'img'
# Horisonten i hvert bilde (x, y som andel). Stjernene tegnes bare over den.
SKY = {
 'fjord':   [(0,.19),(.08,.27),(.17,.40),(.2,.44),(.6,.46),(.68,.42),(.8,.38),(.93,.38),(1,.35)],
 'eng':     [(0,.31),(.28,.40),(.36,.40),(.6,.42),(1,.42)],
 'lofoten': [(0,.58),(.06,.57),(.18,.51),(.26,.45),(.32,.47),(.44,.53),(.53,.49),(.6,.55),(.7,.65),(.9,.63),(1,.64)],
 'skumring':[(0,.47),(.08,.47),(.3,.52),(.45,.52),(1,.50)],
}
def smooth(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
for n,(name,line) in enumerate(SKY.items()):
    im=Image.open(IMG/f'foto-{name}.webp').convert('RGB'); w,h=im.size
    a=np.asarray(im,float)/255; yy,xx=np.mgrid[0:h,0:w]; X=xx/w; Y=yy/h
    L=a@[.25,.5,.25]; guess=np.interp(X[0],*zip(*line))
    # finn den ekte konturen nær gjetningen: første tydelige kant ovenfra
    B=np.asarray(im.filter(ImageFilter.GaussianBlur(1.5)),float)/255; D=np.abs(B[4:]-B[:-4]).sum(-1); D=np.pad(D,((2,2),(0,0)))
    hor=np.zeros(w)
    for i in range(w):
        lo=max(0,int((guess[i]-.05)*h)); hi=int((guess[i]+.045)*h); c=D[lo:hi,i]; hor[i]=(lo+int(np.argmax(c>max((.26 if name=='lofoten' else .45)*c.max(),.055 if name=='lofoten' else .10)))+1)/h if c.max()>.10 else guess[i]
    if name=='eng': # sola visker ut konturen her
        a0,a1=int(.55*w),int(.78*w); hor[a0:a1]=np.linspace(np.median(hor[a0-30:a0]),np.median(hor[a1:a1+30]),a1-a0)
    pad=np.pad(hor,9,mode='edge'); hor=np.median(np.lib.stride_tricks.sliding_window_view(pad,19),-1)[None,:]; sky=smooth(.012,-.004,Y-hor)
    sky=np.asarray(Image.fromarray((sky*255).astype('uint8')).filter(ImageFilter.GaussianBlur(2)),float)/255
    # bakken: måneskinn, kjølig og med lav metning
    g=np.clip(L,0,1)**1.5
    ground=np.stack([g*.34,g*.43,g*.62],-1)+a*.05+np.array([.012,.02,.045])
    # himmelen: egen gradient, med litt av skyene igjen
    up=np.clip(Y/hor.max(),0,1)[...,None]
    top,low=np.array([.018,.032,.085]),np.array([.13,.20,.36])
    base=top+(low-top)*up**2.4
    blur=np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(60)),float)/255
    base=base*(1+np.clip(L-blur,-.3,.3)[...,None]*1.1)
    rng=np.random.default_rng(7+n)
    st=np.zeros((h,w)); N=int(w*h*.00075)
    sx,sy=rng.integers(1,w-1,N),(rng.random(N)*h*hor.max()).astype(int); m=rng.random(N)**7
    st[sy,sx]=.22+.78*m; big=m>.45
    for dx,dy in((1,0),(-1,0),(0,1),(0,-1)): st[np.clip(sy[big]+dy,0,h-1),sx[big]+dx]=m[big]*.5
    st=st*(1-up[...,0]**3)
    base=base+st[...,None]*np.array([.92,.96,1.])
    if name=='eng': # månelys der sola sto
        d=np.hypot((X-.665)*1.6,Y-.25); glow=np.exp(-d/.15)
        base+=glow[...,None]*np.array([.30,.36,.46])*.7; ground+=glow[...,None]*np.array([.2,.25,.34])*.55; disk=smooth(.0245,.0225,d)[...,None]; base=base*(1-disk)+disk*np.array([.95,.94,.89])*(1-.10*smooth(.0,.02,np.hypot((X-.671)*1.6,Y-.256)))[...,None]
    out=ground*(1-sky[...,None])+base*sky[...,None]
    if name in('lofoten','skumring','fjord'): # varme lys i husene
        spots={'lofoten':[(.03,.695),(.05,.70),(.085,.698),(.115,.70),(.16,.697),(.215,.70),(.27,.70),(.46,.665)],
               'skumring':[(.155,.51),(.18,.507),(.205,.512),(.19,.522),(.37,.565),(.40,.57),(.62,.578),(.8,.58),(.93,.577)],
               'fjord':[(.30,.535),(.33,.533),(.36,.532),(.40,.531),(.80,.62),(.86,.66)]}[name]
        for px,py in spots:
            d=np.hypot((xx-px*w),(yy-py*h)); out+=(np.exp(-(d/2.2)**2)*1.0+np.exp(-d/13)*.22)[...,None]*np.array([1,.68,.34])
    out+=rng.normal(0,.006,(h,w,1))
    Image.fromarray((np.clip(out,0,1)*255).astype('uint8')).save(IMG/f'natt-{name}.webp',quality=80,method=6)
