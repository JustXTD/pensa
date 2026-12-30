# Zamienia rendery na lekkie webp dla strony; brakujące bierze z podglądów (tylko na czas budowy)
import os,sys
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__)); O=D+'/../img'; os.makedirs(O,exist_ok=True); P=sys.argv[1] if len(sys.argv)>1 else ''
def src(n):
    for p in (f'{D}/3d/gotowe/{n}.png',f'{P}/{n}.png'):
        if os.path.exists(p):
            if p.startswith(P or '?'): print('podglad:',n)
            return Image.open(p)
for n in ('hero','metal','walizka','studio','monety'):
    i=src(n).convert('RGB'); i.save(f'{O}/{n}.webp',quality=84,method=6)
    i=src(n+'_m').convert('RGB'); i=i.resize((960,1920),Image.LANCZOS); i.save(f'{O}/{n}-m.webp',quality=82,method=6)
# pierwsze klatki animacji 3D i pierwszy kadr pętli z kartami
for n in ('walizka','studio','monety'):
    for k,z in (('',''),('_m','-m')):
        f=f'{D}/3d/gotowe/ruch/{n}{k}/000.jpg'
        if os.path.exists(f): Image.open(f).save(f'{O}/{n}-0{z}.webp',quality=80,method=6)
for k,z in (('wide',''),('tall','-m')):
    f=f'{D}/film/petla/karty-{k}.png'
    if os.path.exists(f): i=Image.open(f).convert('RGB'); i=i.resize((960,1920),Image.LANCZOS) if z else i; i.save(f'{O}/metal{z}.webp',quality=84,method=6)
i=src('wazon').convert('RGB'); i.resize((900,1350),Image.LANCZOS).save(f'{O}/wazon.webp',quality=82,method=6)
i=src('kartaA').convert('RGBA'); i=i.crop(i.getbbox()); i.resize((900,round(900*i.height/i.width)),Image.LANCZOS).save(f'{O}/karta.webp',quality=86,method=6); print('karta',i.size)
h=src('hero').convert('RGB'); k=min(h.width/1200,h.height/630); w,v=round(1200*k),round(630*k); h.crop((h.width-w,h.height-v,h.width,h.height)).resize((1200,630),Image.LANCZOS).save(f'{O}/social.jpg',quality=86)
print(sum(os.path.getsize(f'{O}/{f}') for f in os.listdir(O))//1024,'KB')
