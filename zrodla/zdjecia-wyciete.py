# Wycięte elementy 3D (karta krypto, parasol, walizka) jako lekkie webp z przezroczystym tłem
import os
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__)); O=D+'/../img/'
for a,b,w in(('kartaK','karta-k',900),('parasol','parasol',1200),('bagaz','bagaz',460)):
    i=Image.open(f'{D}/3d/gotowe/{a}.png').convert('RGBA'); i=i.crop(i.getchannel('A').point(lambda v:255*(v>8)).getbbox()); i=i.resize((w,round(w*i.height/i.width)),Image.LANCZOS); i.save(f'{O}{b}.webp',quality=88,method=6); print(b,i.size,os.path.getsize(f'{O}{b}.webp'))
