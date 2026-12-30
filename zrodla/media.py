# Pakiet dla mediów: logo na ciemne i jasne tło, z hasłem i bez, trzy obrazy i ZIP. Uruchom z folderu ze źródłami.
from PIL import Image
import os, zipfile, sys
S = sys.argv[1] if len(sys.argv) > 1 else '../pensa'; O = S + '/media/'; os.makedirs(O, exist_ok=True)
G = 'logo/gotowe/'  # logo w dużej rozdzielczości: python3 logo/logo.py
for k in ('dark', 'light'):
    for f, n in ((k + '-haslo', 'logo'), (k, 'logo-short')):
        i = Image.open(f'{G}{f}.png'); i.resize((1696, round(1696 * i.height / i.width)), Image.LANCZOS).save(f'{O}pensa-{n}-{k}-bg.png', optimize=True)
    i = Image.open(f'{G}{k}.png'); i = i.crop((0, 0, 1172, i.height)); i = i.resize((round(i.width * 640 / i.height), 640), Image.LANCZOS); b = Image.new('RGBA', (800, 800)); b.alpha_composite(i, ((800 - i.width) // 2, 80)); b.save(f'{O}pensa-sign-{k}-bg.png', optimize=True)
for f, n, w in (('dark', 'logo', 848), ('dark-haslo', 'logo-full', 1272)):  # logo w menu i w stopce
    i = Image.open(f'{G}{f}.png'); i.resize((w, round(w * i.height / i.width)), Image.LANCZOS).save(f'{S}/{n}.png', optimize=True)
if os.path.isdir('3d/gotowe'):
    for n, f in (('card', 'metal'), ('account', 'razem'), ('crypto', 'krypto')):
        Image.open(f'3d/gotowe/{f}.png').convert('RGB').save(f'{O}pensa-{n}.jpg', quality=90, optimize=True, progressive=True)
with zipfile.ZipFile(O + 'pensa-media.zip', 'w', zipfile.ZIP_STORED) as z:
    for f in sorted(os.listdir(O)):
        if not f.endswith('.zip'): z.write(O + f, zipfile.ZipInfo(f, (2026, 12, 30, 0, 0, 0)).filename)
for f in sorted(os.listdir(O)): print(f, os.path.getsize(O + f) // 1024, 'KB')
