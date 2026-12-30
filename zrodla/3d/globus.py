# Kropki lądów na globus: Natural Earth (domena publiczna) z pakietu world-atlas. Wynik: jeden ciąg base64 do app.js
# Użycie: python3 globus.py land-50m.json
import json, sys, math, base64
from PIL import Image, ImageDraw
T = json.load(open(sys.argv[1])); sx, sy = T['transform']['scale']; tx, ty = T['transform']['translate']
arcs = []
for a in T['arcs']:
    x = y = 0; o = []
    for dx, dy, *_ in a: x += dx; y += dy; o.append((x * sx + tx, y * sy + ty))
    arcs.append(o)
def ring(r):
    o = []
    for i in r: o += (arcs[i] if i >= 0 else arcs[~i][::-1])[1 if o else 0:]
    return o
W, H = 7200, 3600; im = Image.new('1', (W, H)); d = ImageDraw.Draw(im); q = lambda r: [((x + 180) / 360 * W, (90 - y) / 180 * H) for x, y in r]
geos = T['objects']['land']; geos = geos.get('geometries', [geos])
for g in geos:
    for poly in (g['arcs'] if g['type'] == 'MultiPolygon' else [g['arcs']]):
        d.polygon(q(ring(poly[0])), fill=1)
        for h in poly[1:]: d.polygon(q(ring(h)), fill=0)
STEP = 1.3; bits = []; row = 0
lat = -56.0
while lat < 84:
    n = round(360 / STEP * math.cos(math.radians(lat)))
    for i in range(n):
        lon = -180 + (i + (.5 if row % 2 else 0)) * 360 / n
        bits.append(im.getpixel((min(W - 1, int((lon + 180) / 360 * W)), int((90 - lat) / 180 * H))) and 1)
    lat += STEP; row += 1
while len(bits) % 8: bits.append(0)
b = bytes(sum(v << j for j, v in enumerate(bits[k:k + 8])) for k in range(0, len(bits), 8))
print(base64.b64encode(b).decode()); print(len(bits), sum(bits), row, file=sys.stderr)
