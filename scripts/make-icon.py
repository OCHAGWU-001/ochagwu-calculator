from PIL import Image, ImageDraw
import math, os
S=1024
img=Image.new('RGBA',(S,S),(0,0,0,0)); d=ImageDraw.Draw(img)
# background rounded square deep navy gradient-ish bands
for y in range(S):
    t=y/S; d.line([(0,y),(S,y)],fill=(int(10+18*t),int(22+30*t),int(52+55*t),255))
mask=Image.new('L',(S,S),0); ImageDraw.Draw(mask).rounded_rectangle([8,8,S-8,S-8],radius=190,fill=255)
img.putalpha(mask); d=ImageDraw.Draw(img)
# calculator body (original generic graphing-calculator shape)
d.rounded_rectangle([252,92,772,932],radius=72,fill=(35,48,74,255),outline=(125,211,252,255),width=10)
d.rounded_rectangle([252,92,772,932],radius=72,outline=(15,23,42,255),width=4)
# top strip + solar dots
d.rounded_rectangle([300,132,724,176],radius=22,fill=(17,24,39,255))
for i,c in enumerate([(251,191,36),(56,189,248),(52,211,153)]):
    x=330+i*58; d.ellipse([x,143,x+34,165],fill=c+(255,))
d.rounded_rectangle([560,140,700,168],radius=14,fill=(71,85,105,255))
# screen
d.rounded_rectangle([300,205,724,470],radius=34,fill=(224,242,254,255),outline=(15,23,42,255),width=8)
# axes
d.line([(512,225),(512,450)],fill=(100,116,139,255),width=6)
d.line([(325,392),(700,392)],fill=(100,116,139,255),width=6)
for gx in range(360,701,68): d.line([(gx,225),(gx,450)],fill=(186,230,253,255),width=3)
for gy in range(260,451,48): d.line([(325,gy),(700,gy)],fill=(186,230,253,255),width=3)
# parabola
pts=[]
for i in range(101):
    x=-1.55+3.1*i/100; px=512+x*112; py=392-(x*x)*82; pts.append((px,py))
d.line(pts,fill=(220,38,38,255),width=13,joint='curve')
# equation ticks
d.rounded_rectangle([338,232,470,258],radius=13,fill=(30,64,175,255))
d.rounded_rectangle([338,272,425,294],radius=11,fill=(100,116,139,255))
# keypad 4x4
cols=[(51,65,85),(51,65,85),(14,116,144),(51,65,85)]
for r in range(4):
    for c in range(4):
        x=304+c*108; y=512+r*96
        fill=(245,158,11,255) if (r==3 and c==3) else cols[c]+(255,)
        d.rounded_rectangle([x,y,x+88,y+72],radius=20,fill=fill,outline=(15,23,42,255),width=4)
        cx,cy=x+44,y+36
        if r==3 and c==3: # equals
            d.rounded_rectangle([cx-24,cy-15,cx+24,cy-5],radius=5,fill=(17,24,39,255))
            d.rounded_rectangle([cx-24,cy+6,cx+24,cy+16],radius=5,fill=(17,24,39,255))
        elif c==2: # operator marks
            if r==0: d.line([(cx-20,cy),(cx+20,cy)],fill=(255,255,255,255),width=9); d.line([(cx,cy-20),(cx,cy+20)],fill=(255,255,255,255),width=9)
            elif r==1: d.line([(cx-20,cy),(cx+20,cy)],fill=(255,255,255,255),width=9)
            elif r==2: d.line([(cx-16,cy-16),(cx+16,cy+16)],fill=(255,255,255,255),width=9); d.line([(cx+16,cy-16),(cx-16,cy+16)],fill=(255,255,255,255),width=9)
            else: d.ellipse([cx-18,cy-18,cx+18,cy+18],outline=(255,255,255,255),width=8)
        else:
            d.ellipse([cx-11,cy-11,cx+11,cy+11],fill=(226,232,240,255))
root='/home/hatch/workspace/github-apps/ochagwu-calculator'
img.save(f'{root}/store/icon-master-1024.png')
def save(size,path):
    os.makedirs(os.path.dirname(path),exist_ok=True)
    img.resize(size,Image.LANCZOS).save(path); print(path,size)
save((512,512),f'{root}/store/icon-512.png')
for name,size in [('StoreLogo.png',(50,50)),('Square44x44Logo.png',(44,44)),('Square150x150Logo.png',(150,150)),('Square310x310Logo.png',(310,310)),('LockScreenLogo.png',(24,24))]:
    save(size,f'{root}/store/{name}')
# wide: centred icon on navy
wide=Image.new('RGBA',(310,150),(13,27,62,255)); ic=img.resize((140,140),Image.LANCZOS); wide.alpha_composite(ic,(85,5)); wide.save(f'{root}/store/Wide310x150Logo.png'); print('wide')
for folder,size in [('mipmap-mdpi',48),('mipmap-hdpi',72),('mipmap-xhdpi',96),('mipmap-xxhdpi',144),('mipmap-xxxhdpi',192)]:
    save((size,size),f'{root}/android/res/{folder}/ic_launcher.png')
save((256,256),f'{root}/windows/resources/icons/appIcon.png')
save((256,256),f'{root}/windows/resources/icons/trayIcon.png')
