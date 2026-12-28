# Scena "O nas": pierwszy kadr pętli jako lekkie webp (szeroki i na telefon), do tego kolory górnej krawędzi na tło w wąskich oknach
import os
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__)); O=D+'/../img/'
i=Image.open(D+'/3d/gotowe/razem.png').convert('RGB'); i.save(O+'razem.webp',quality=86,method=6)
Image.open(D+'/3d/gotowe/razem_m.png').convert('RGB').resize((960,1920),Image.LANCZOS).save(O+'razem-m.webp',quality=84,method=6)
print(os.path.getsize(O+'razem.webp'),os.path.getsize(O+'razem-m.webp'))
w=i.width; print(','.join('#%02x%02x%02x'%i.crop((int(w*k/7),0,int(w*(k+1)/7),14)).resize((1,1),Image.BOX).getpixel((0,0)) for k in range(7)))
