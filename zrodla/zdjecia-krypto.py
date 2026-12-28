# Karta do krypto: pierwszy kadr pętli jako lekkie webp (szeroki i na telefon)
import os
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__)); O=D+'/../img/'
Image.open(D+'/3d/gotowe/krypto.png').convert('RGB').save(O+'krypto.webp',quality=86,method=6)
Image.open(D+'/3d/gotowe/krypto_m.png').convert('RGB').resize((960,1920),Image.LANCZOS).save(O+'krypto-m.webp',quality=84,method=6)
print(os.path.getsize(O+'krypto.webp'),os.path.getsize(O+'krypto-m.webp'))
