# Składa logo "Pensa" (znak + napis z przejściem kolorów + hasło) w dużej rozdzielczości z wzoru od-klienta.png
import cv2, numpy as np, os
from PIL import Image, ImageDraw, ImageFont
D = os.path.dirname(os.path.abspath(__file__)) + '/'; ref = np.asarray(Image.open(D + 'od-klienta.png').convert('RGB')).astype(float)
br = ref.max(-1); box = lambda y0, y1, x0, x1, t: (lambda m: (x0 + np.where(m.any(0))[0][0], y0 + np.where(m.any(1))[0][0], x0 + np.where(m.any(0))[0][-1] + 1, y0 + np.where(m.any(1))[0][-1] + 1))(br[y0:y1, x0:x1] > t)
SG, WD, TG = box(95, 392, 295, 605, 175), box(135, 278, 620, 1170, 140), box(284, 316, 620, 1170, 140); print('znak', SG, 'napis', WD, 'haslo', TG)
K = 4  # punkty wzoru -> punkty wyniku
def smooth(a, w, h, up=8):  # ostry kształt z małej maski
    H, W = a.shape; b = cv2.resize(a, (W * up, H * up), interpolation=cv2.INTER_CUBIC); b = cv2.GaussianBlur(b, (0, 0), up * .55); b = np.clip((b - 127.5) * 4 + 127.5, 0, 255); return cv2.resize(b, (w, h), interpolation=cv2.INTER_AREA)
old = np.asarray(Image.open(D + 'dawne.png').convert('RGBA')).astype(np.float32); al = old[:, 362:892, 3].copy(); al[old[:, 362:892, :3].min(-1) < 90] = 0
ys, xs = np.where(al > 128); al = al[ys.min() - 3:ys.max() + 4, xs.min() - 3:xs.max() + 4]
w, h = (WD[2] - WD[0]) * K, (WD[3] - WD[1]) * K; s = w / (al.shape[1] - 6); word = smooth(al, round(al.shape[1] * s), round(al.shape[0] * (h / (al.shape[0] - 6)))); pad = (round(3 * s), round(3 * h / (al.shape[0] - 6)))
# kolor napisu: mediana w kolumnach wzoru, wygładzona wielomianem
X, C = [], []
for x in range(WD[0], WD[2]):
    c = ref[WD[1]:WD[3], x]; c = c[c.max(-1) > 205]
    if len(c) > 12: X.append((x - WD[0]) / (WD[2] - WD[0])); C.append(np.median(c, 0))
P = [np.polyfit(X, np.array(C)[:, i], 7) for i in range(3)]; g = np.linspace(0, 1, w); col = np.stack([np.clip(np.polyval(p, g), 0, 255) for p in P], 1)
sg = np.asarray(Image.open(D + 'znak.png').convert('RGBA')).astype(np.float32); a = sg[..., 3:4] / 255; W2, H2 = (SG[2] - SG[0]) * K, (SG[3] - SG[1]) * K
rgb = sg[..., :3].copy(); rgb = cv2.inpaint(rgb.astype('uint8'), (sg[..., 3] < 250).astype('uint8'), 3, cv2.INPAINT_TELEA).astype(np.float32); keep = sg[..., 3] >= 250; rgb[keep] = sg[..., :3][keep]
sign = np.dstack([np.clip(cv2.resize(rgb, (W2, H2), interpolation=cv2.INTER_CUBIC), 0, 255), smooth(cv2.copyMakeBorder(sg[..., 3], 3, 3, 3, 3, cv2.BORDER_CONSTANT), round(W2 * (sg.shape[1] + 6) / sg.shape[1]), round(H2 * (sg.shape[0] + 6) / sg.shape[0]))[round(3 * H2 / sg.shape[0]):, round(3 * W2 / sg.shape[1]):][:H2, :W2]])
from fontTools.ttLib import TTFont
f = TTFont(D + 'poppins-latin-500-normal.woff2'); f.flavor = None; f.save('/tmp/poppins500.ttf')
def tag(ink):
    wd, ht = (TG[2] - TG[0]) * K, (TG[3] - TG[1]) * K; size = 10
    while True:
        F = ImageFont.truetype('/tmp/poppins500.ttf', size + 1); b = F.getbbox('M')
        if b[3] - b[1] > ht * .97: break
        size += 1
    F = ImageFont.truetype('/tmp/poppins500.ttf', size); T = 'PAYMENTS • AI & MORE'; adv = [F.getlength(c) for c in T]; l0 = F.getbbox('P')[0]; last = F.getbbox('E'); sp = (wd + l0 - sum(adv[:-1]) - last[2]) / (len(T) - 1)
    im = Image.new('RGBA', (wd + 8, ht + 40)); d = ImageDraw.Draw(im); x = -l0; top = F.getbbox('M')[1]
    for c, v in zip(T, adv):
        if c == '•': r = ht * .23; d.ellipse((x + v / 2 - r, ht / 2 - r, x + v / 2 + r, ht / 2 + r), fill=(176, 58, 230, 255))
        elif c != ' ': d.text((x, -top), c, font=F, fill=ink)
        x += v + sp
    return im
INK = (11, 7, 20)
def build(kind, line):  # kind: dark = na ciemne tło, light = na jasne tło, white = cały biały
    x0, y0 = SG[0], SG[1]; im = Image.new('RGBA', ((max(WD[2], TG[2]) - x0 + 2) * K, (SG[3] - y0) * K)); s = sign.copy()
    if kind != 'dark':
        q = s[..., :3]; k = np.clip(1 - (q.max(-1) - q.min(-1)) / 255 / .22, 0, 1)[..., None]
        s[..., :3] = 255 if kind == 'white' else q * (1 - k) + np.array(INK) * k
    im.alpha_composite(Image.fromarray(s.round().astype('uint8'), 'RGBA'), (0, 0))
    L = np.zeros((*word.shape, 4), np.float32); c = np.pad(col, ((pad[0], word.shape[1] - w - pad[0]), (0, 0)), 'edge') if word.shape[1] >= w + pad[0] else col[:word.shape[1]]; L[..., :3] = 255 if kind == 'white' else c[None]; L[..., 3] = word
    im.alpha_composite(Image.fromarray(L.round().astype('uint8'), 'RGBA'), ((WD[0] - x0) * K - pad[0], (WD[1] - y0) * K - pad[1]))
    if line: im.alpha_composite(tag((*(INK if kind == 'light' else (255, 255, 255)), 255)), ((TG[0] - x0) * K, (TG[1] - y0) * K))
    return im
if __name__ == '__main__':
    os.makedirs(D + 'gotowe', exist_ok=True)
    for k in ('dark', 'light', 'white'):
        for l in (0, 1): build(k, l).save(f'{D}gotowe/{k}{"-haslo" if l else ""}.png')
    print(build('dark', 0).size)
