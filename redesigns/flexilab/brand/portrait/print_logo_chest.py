import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
S='/tmp/claude-0/-home-user-Leads/60c9b18e-cc04-5365-a759-806c9c697193/scratchpad'
src, out, cx, cy, W = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
CELLS=[[6,0],[7,0],[6,13],[7,13],[1,1],[12,1],[1,12],[12,12],[3,3],[10,3],[3,10],[10,10],[6,3],[7,3],[6,10],[7,10],[0,6],[0,7],[3,6],[3,7],[6,6],[7,6],[6,7],[7,7],[10,6],[10,7],[13,6],[13,7]]
SC=4  # supersample
fs=200*SC
f=ImageFont.truetype(S+'/v3/fonts/Geist-VariableFont_wght.ttf',fs); f.set_variation_by_axes([500])
fm=ImageFont.truetype(S+'/v3/fonts/GeistMono-VariableFont_wght.ttf',int(fs*.15)); fm.set_variation_by_axes([500])
word='afterwave'
# draw word with tracking -0.04em
tmp=Image.new('L',(fs*8,fs*2),0); d=ImageDraw.Draw(tmp)
x=0; asc=f.getmetrics()[0]
for ch in word:
    d.text((x,0),ch,font=f,fill=255); x+=f.getlength(ch)-0.04*fs
bb=tmp.getbbox(); wimg=tmp.crop(bb)
xh=bb[3]-bb[1]  # height of word ink (incl ascenders 'f','t')
cell=int(xh*1.2/14); msz=cell*14
gap=int(msz*.32)
tm=Image.new('L',(fs,fs),0); ImageDraw.Draw(tm).text((0,0),'TM',font=fm,fill=255); tm=tm.crop(tm.getbbox())
Wt=msz+gap+wimg.width+int(fs*.05)+tm.width; Ht=max(msz,wimg.height)
L=Image.new('L',(Wt,Ht),0); d=ImageDraw.Draw(L)
oy=(Ht-msz)//2
for cxx,cyy in CELLS:
    d.rectangle([cxx*cell, oy+cyy*cell, cxx*cell+int(cell*.86), oy+cyy*cell+int(cell*.86)],fill=255)
L.paste(wimg,(msz+gap,(Ht-wimg.height)//2))
tml=Image.new('L',tm.size,0); tml.paste(tm.point(lambda v:int(v*.85)))
L.paste(tml,(msz+gap+wimg.width+int(fs*.05),(Ht-wimg.height)//2),tml)
s=W/Wt; L=L.resize((W,int(Ht*s)),Image.LANCZOS)
im=Image.open(src).convert('RGB')
mask=Image.new('L',im.size,0); mask.paste(L,(cx-W//2,cy-L.height//2))
mask=mask.filter(ImageFilter.GaussianBlur(0.7))
# fabric shading: use local luminance to modulate ink (folds darken ink)
lum=im.convert('L').filter(ImageFilter.GaussianBlur(3))
ink=Image.new('RGB',im.size,(246,245,241))
# shade: ink * (0.78 + lum/255*2.2) clamp
shade=lum.point(lambda v: min(255,int(255*(0.90+v/255*1.2))))
inkS=ImageChops.multiply(ink,Image.merge('RGB',[shade]*3))
# slight print texture noise
import random
noise=Image.effect_noise(im.size,8)
mask=ImageChops.multiply(mask,noise.convert('L').point(lambda v:min(255,int(200+v*0.45))))
mask=mask.point(lambda v:int(v*.97))
res=Image.composite(inkS,im,mask)
res.save(out)
print(L.size)
