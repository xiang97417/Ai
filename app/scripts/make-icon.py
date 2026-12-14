from PIL import Image, ImageDraw, ImageFont
S=1024
img=Image.new('RGB',(S,S),(15,23,42))
# gradient indigo->pink diagonal
top=(99,102,241); bot=(236,72,153)
px=img.load()
for y in range(S):
    for x in range(0,S,4):
        t=(x+y)/(2*S)
        c=tuple(int(top[i]+(bot[i]-top[i])*t) for i in range(3))
        for dx in range(4):
            if x+dx<S: px[x+dx,y]=c
# rounded corners mask for icon
mask=Image.new('L',(S,S),0)
ImageDraw.Draw(mask).rounded_rectangle([0,0,S,S],radius=192,fill=255)
out=Image.new('RGBA',(S,S),(15,23,42,255))
out.paste(img,(0,0),mask)
d=ImageDraw.Draw(out)
try:
    f=ImageFont.truetype('/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf',109)
    # render emoji at native 109 then scale up
    e=Image.new('RGBA',(140,140),(0,0,0,0))
    ImageDraw.Draw(e).text((15,15),'\U0001F3AD',font=f,embedded_color=True)
    e=e.resize((640,640),Image.LANCZOS)
    out.alpha_composite(e,((S-640)//2,(S-640)//2))
except Exception as ex:
    print('emoji fail',ex)
out.convert('RGB').save('assets/icon.png')
out.convert('RGB').save('assets/adaptive-icon.png')
# splash: dark bg + icon center
sp=Image.new('RGB',(1024,1024),(15,23,42))
ic=out.resize((512,512),Image.LANCZOS)
sp.paste(ic,(256,256),ic)
sp.save('assets/splash.png')
print('done')
