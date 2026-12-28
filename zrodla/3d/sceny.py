# python sceny.py <nazwa> <skala 0..1> <probki> <katalog>
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
import random
NAME,k,sm,dst=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
k=max(k,(.9 if NAME.endswith('_m') else .8)) if len(sys.argv)>5 and NAME.startswith('monety') and ':' not in sys.argv[5] else k
M=NAME.endswith('_m'); name=NAME.removesuffix('_m')  # _m = kadr pionowy na telefon
# Animacja: 5. argument "film" albo "film:0,10,20" (wybrane klatki). 30 kl./s, ostatnia klatka = kadr ze zdjęcia
AN=len(sys.argv)>5 and sys.argv[5].startswith('film'); PICK=[int(x) for x in sys.argv[5].split(':')[1].split(',')] if AN and ':' in sys.argv[5] else None
def R(w,h,**a): return reset(int(w*k),int(h*k),sm,**a)
def cl(x): return max(0,min(1,x))
def eo(x,p=3): return 1-(1-cl(x))**p
def bounce(x):
    x=cl(x); return x*x*6.25 if x<.4 else 1-.16*(1-((x-.55)/.15)**2) if x<.7 else 1-.045*(1-((x-.8)/.1)**2) if x<.9 else 1
def base(o): return (tuple(o.location),tuple(o.rotation_euler),tuple(o.scale))
def move(o,b,d=(0,0,0),rot=(0,0,0),sc=1):
    o.location=[a+c for a,c in zip(b[0],d)]; o.rotation_euler=[a+math.radians(c) for a,c in zip(b[1],rot)]; o.scale=[a*sc for a in b[2]]
def finish(pose,n):
    """Zdjęcie albo sekwencja klatek; pose(t) ustawia scenę na t sekund"""
    if not AN: out(dst+'/'+NAME+'.png'); return
    s=bpy.context.scene; s.render.use_persistent_data=True; s.render.fps=30; c=s.cycles; c.max_bounces=5; c.diffuse_bounces=2; c.glossy_bounces=3; c.transmission_bounces=2; c.caustics_reflective=c.caustics_refractive=False; c.adaptive_threshold=.06; c.adaptive_min_samples=4; c.denoising_prefilter='FAST'; c.denoising_quality='BALANCED'; c.blur_glossy=.5; s.render.use_motion_blur=True; s.render.motion_blur_shutter=.5; s.render.image_settings.quality=96
    os.makedirs(f'{dst}/ruch/{NAME}',exist_ok=True)
    obs=[o for o in bpy.data.objects if o.type=='EMPTY' or o.get('ruch')]
    F=PICK or range(n); need=sorted({g for f in F for g in (f-1,f,f+1)})
    for g in need:
        pose(max(0,min(n-1,g))/30)
        for o in obs:
            for c in ('location','rotation_euler','scale'): o.keyframe_insert(c,frame=g+10)
        for m in bpy.data.materials:
            if m.name.startswith('ring'): m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].keyframe_insert('default_value',frame=g+10)
    for f in F:
        p=f'{dst}/ruch/{NAME}/{f:03d}.jpg'
        if os.path.exists(p) and not PICK: continue
        s.frame_set(f+10); out(p,'JPEG')
def rig(dark=True):
    area((-9,-7,11),(0,0,0),9,2600 if dark else 1700,'#ffffff'); area((11,-3,5),(0,0,1),7,1900 if dark else 900,'#8a5cff'); area((-10,4,3),(0,0,1),6,1500 if dark else 500,'#19d8ff'); area((0,-12,2),(0,0,0),12,500,'#ffffff',3)
def vase(e,s=1):
    prof=[(0,0),(1.05,0),(1.18,.06),(1.75,.75),(2.08,1.6),(2.05,2.45),(1.65,3.3),(1.0,3.95),(.7,4.4),(.66,4.8),(.82,5.12),(.74,5.14),(.58,4.8),(.6,4.4),(.9,3.9),(1.5,3.25),(1.9,2.4),(0,.4)]
    c=bpy.data.curves.new('v','CURVE'); c.dimensions='3D'; sp=c.splines.new('NURBS'); sp.points.add(len(prof)-1)
    for p,(x,z) in zip(sp.points,prof): p.co=(x,0,z,1)
    sp.use_endpoint_u=True; sp.order_u=3; sp.resolution_u=8
    o=bpy.data.objects.new('v',c); bpy.context.collection.objects.link(o); bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.convert(target='MESH'); o=bpy.context.object
    m=o.modifiers.new('s','SCREW'); m.axis='Z'; m.steps=m.render_steps=128; m.use_merge_vertices=True; m.use_smooth_shade=True; m.use_normal_calculate=True
    mt=ramp(mat('vase',rough=.18,coat=1),[(0,'#3a1cff'),(.45,'#8f3bff'),(1,'#ff7df0')],2,0,5); o.data.materials.append(mt); o.parent=e
    st=mat('stem','#2b1a4d',rough=.6); pe=mat('petal','#fff3ff',rough=.5); ce=mat('cent','#ff5ce0',rough=.4)
    pe.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value=.3
    def tube(ps,r):
        c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=r; s=c.splines.new('BEZIER'); s.bezier_points.add(len(ps)-1)
        for b,p in zip(s.bezier_points,ps): b.co=p; b.handle_left_type=b.handle_right_type='AUTO'
        t=bpy.data.objects.new('t',c); bpy.context.collection.objects.link(t); c.materials.append(st); t.parent=e
    def flower(p,sz,rot):
        f=empty(p,rot,sz); f.parent=e
        for i in range(5):
            a=math.radians(72*i); bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,radius=1,location=(.62*math.cos(a),.62*math.sin(a),.06)); q=bpy.context.object; q.scale=(.56,.44,.12); q.rotation_euler=(0,-.35,a); bpy.ops.object.shade_smooth(); q.data.materials.append(pe); q.parent=f
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.22,location=(0,0,.12)); q=bpy.context.object; bpy.ops.object.shade_smooth(); q.data.materials.append(ce); q.parent=f
    tube([(0,0,3),(.1,0,5.4),(.05,-.1,7),(.6,-.1,8.7)],.055); tube([(.08,0,6),(.9,-.2,6.9),(1.7,-.3,7.3)],.042); tube([(.1,0,5.5),(-.7,-.1,6.5),(-1.45,-.3,7.6)],.042); tube([(.2,0,7.6),(-.2,-.1,8.4),(-.35,-.2,9)],.036)
    for p,z,r in (((.6,-.1,8.75),.62,(70,10,0)),((1.72,-.32,7.35),.55,(75,25,0)),((-1.48,-.32,7.65),.6,(72,-22,0)),((-.36,-.22,9.05),.42,(60,-10,20))): flower(p,z,r)
    e.scale=(s,s,s)
def coin(e,glyph,col,rim):
    m=mat('co',col,metal=1,rough=.22,coat=.3); m2=mat('co2',rim,metal=1,rough=.14)
    c=cyl(2,.34,(0,0,0),m2,bev=.05,parent=e,v=160); cyl(1.68,.36,(0,0,-.0),m,bev=.0,parent=e,v=160)
    bpy.ops.mesh.primitive_torus_add(major_radius=1.78,minor_radius=.09,major_segments=160,location=(0,0,.17)); t=bpy.context.object; bpy.ops.object.shade_smooth(); t.data.materials.append(m2); t.parent=e
    f=bpy.data.fonts.load('/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'); x=bpy.data.curves.new('g','FONT'); x.font=f; x.body=glyph; x.size=2.3; x.extrude=.06; x.bevel_depth=.025; x.bevel_resolution=3; x.align_x='CENTER'; x.align_y='CENTER'; o=bpy.data.objects.new('g',x); bpy.context.collection.objects.link(o); x.materials.append(m2); o.parent=e; o.location=(0,.02,.2)
    o2=bpy.data.objects.new('g2',x); bpy.context.collection.objects.link(o2); o2.parent=e; o2.location=(0,.02,-.2); o2.rotation_euler=(0,math.pi,0)
    n=72; me=None
    for i in range(n):
        a=2*math.pi*i/n; q=box((.03,.05,.26),(2.005*math.cos(a),2.005*math.sin(a),0),m2,0,parent=e,rot=(0,0,a))
def phone(e,img,w=3.55,h=7.5):
    fr=mat('fr','#b9b2d6',metal=1,rough=.22); gl=mat('gl','#050409',rough=.05,coat=1)
    a=slab(w,h,.4,.62,[fr],.07); a.parent=e; b=slab(w-.1,h-.1,.02,.57,[gl],0); b.parent=e; b.location=(0,0,.2)
    sc=mat('sc',rough=.25,img=img,scale=(w-.26,h-.26),emit=1.0); sc.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=.06; s=slab(w-.26,h-.26,.01,.5,[gl,sc],0); s.parent=e; s.location=(0,0,.214)
if name=='kartaA': R(1500,1200,transparent=True,world=(.25,.2,.45),ws=.5); rig(); card('g',(0,0,0),(52,-14,22)); cam((0,-24,3),(0,0,0),62); out(dst+'/kartaA.png')
if name=='kartaK': R(1500,1200,transparent=True,world=(.25,.2,.45),ws=.5); rig(); card('k',(0,0,0),(52,-14,22)); cam((0,-24,3),(0,0,0),62); out(dst+'/kartaK.png')
if name=='kartaB': R(1500,1200,transparent=True,world=(.25,.2,.45),ws=.5); rig(); card('n',(0,0,0),(60,18,-20)); cam((0,-24,3),(0,0,0),62); out(dst+'/kartaB.png')
if name=='metal':
    R(*((1000,2000) if M else (2400,1350)),world=(.02,.01,.05),ws=1); cyc('#160b3d',.6,14)
    area((-10,-6,12),(0,0,3),7,2600); area((12,2,6),(0,0,3),8,4200,'#7a2bff'); area((-13,6,4),(0,0,3),7,3000,'#19d8ff'); area((0,9,13),(0,0,2),9,1800,'#c42bf5'); area((-15,-12,6),(0,0,3),2,500,'#ffffff',9)
    if M: card('n',(-.5,-1,2.72),(82,0,14),.8); card('g',(.7,2.6,5.6),(80,-12,-12),.8); cam((0,-30,4.6),(0,0,3.9),60,4,(-.4,-1.2,3),(0,.2))
    else: card('n',(-3.6,-1,3.0),(81,0,17)); card('g',(3.9,1.8,3.7),(80,-9,-15)); cam((0,-30,4.4),(0,0,3.4),50,3.2,(-3.4,-1,3),(0,.115))
    out(dst+'/'+NAME+'.png')
if name=='hero':
    R(*((1000,2000) if M else (2400,1400)),world=(.3,.16,.5),ws=.8); cyc('#6a35ee',.7,16)
    area((-9,-10,14),(3,0,5),8,2600); area((15,-2,8),(3,0,5),8,2600,'#ff6df0'); area((-12,4,5),(3,0,5),8,2600,'#2fb8ff'); area((4,12,16),(3,2,3),9,2600,'#a24dff'); area((2,-15,4),(2,0,4),10,350,'#ffffff',4)
    x=-.5 if M else 3.5
    phone(empty((x,-.4,4.95),(82,0,-14),1.22),D+'/tex/app.png')
    if M: card('n',(1.9,-3.6,1.75),(74,0,12),.5); card('g',(2.4,2.4,6.9),(78,-22,-14),.56); cam((0,-34,5.6),(0,0,5),60,4,(0,-1.4,5),(0,.235))
    else: card('n',(x+3.7,-3.6,2.15),(72,0,12),.7); card('g',(x+4.3,1.8,7.0),(76,-22,-18),.78); cam((0,-32,5.6),(0,0,4.9),50,3.5,(x,-1,5))
    out(dst+'/'+NAME+'.png')
if name=='walizka':
    R(*((1000,2000) if M else (2400,1350)),world=(.75,.68,1),ws=.55); cyc('#b9a2ff',.55,12)
    area((-9,-9,14),(0,0,3),9,2700); area((12,-4,7),(0,0,3),6,900,'#ffd9fb'); area((-12,3,6),(0,0,4),5,700,'#7fe9ff')
    X=.7 if M else 6.6; e=empty((X,.3,0),(0,0,24)); sh=mat('shell','#5b1cf0',rough=.22,coat=1); dk=mat('dk','#150a3c',rough=.35); al=mat('al','#dcd6f5',metal=1,rough=.18)
    Z=4.35
    box((5.2,2.7,7.2),(0,0,Z),sh,.62,10,e); box((5.24,.16,7.24),(0,0,Z),dk,.07,6,e)
    for i in range(7):
        x=-1.95+.65*i
        for y in (-1.36,1.36): box((.3,.14,6.0),(x,y,Z),sh,.069,6,e)
    for x in (-2,2):
        for y in (-.85,.85): cyl(.36,.34,(x,y,.36),dk,(0,math.pi/2,.2),.08,e); box((.5,.62,.36),(x,y,.78),dk,.12,5,e)
    for x in (-1.0,1.0): cyl(.11,3.2,(x,.55,Z+4.9),al,(0,0,0),.02,e)
    box((2.75,.42,.42),(0,.55,Z+6.45),dk,.18,8,e); box((1.9,.4,.22),(0,-.35,Z+3.92),dk,.1,6,e); box((.24,.44,1.5),(2.66,0,Z),dk,.1,6,e)
    lg=mat('lg',rough=.3,img=D+'/tex/n.png',scale=(1.5,.95)); t=slab(1.5,.95,.06,.14,[al,lg],.01); t.parent=e; t.location=(-1.35,-1.62,Z+2.6); t.rotation_euler=(math.radians(84),math.radians(8),0)
    c=card('g',(X-3.0,-3.0,1.62) if M else (X-5.4,-2.2,1.86),(70,0,-16),.56 if M else .68); be,bc=base(e),base(c)
    cam((0,-36,6.6),(0,0,5.6),52 if M else 56,5.6,(X,-1.4,4),(0,.216 if M else .01))
    def pose(t):
        a=eo(t/1.35,3); q=cl((t-1.0)/.95); w=-7*(1-eo(t/1.2,2))+5.5*math.sin(q*math.pi*2.5)*(1-q)**2
        move(e,be,((13 if M else 15)*(1-a),0,0),(0,w,30*(1-a)))
        k2=eo((t-.55)/1.3,3); move(c,bc,(-1.5*(1-k2),-2*(1-k2),(27 if M else 15)*(1-k2)),(20*(1-k2),0,-250*(1-k2)))
    finish(pose,56)
if name in('wazon','studio'):
    if name=='wazon': R(1200,1800,world=(.7,.6,1),ws=.45)
    else: R(*((1000,2000) if M else (2400,1350)),world=(.7,.6,1),ws=.4)
    cyc('#e3b6ff',.6,12); area((-8,-8,12),(0,0,3),7,2100); area((10,-3,7),(0,0,3),5,900,'#ff9df2'); area((-10,4,5),(0,0,4),5,700,'#7fe9ff')
    if name=='wazon': vase(empty((0,0,0))); cam((0,-25,5.6),(0,0,4.6),58,4,(0,-1.5,4)); out(dst+'/wazon.png')
    else:
        x=.9 if M else 6.5
        v=empty((x-(2.7 if M else 6.0),1.8,0)); vase(v,.86 if M else 1.0)
        p=empty((x,-1.2,5.35),(85,0,-10),1.0); phone(p,D+'/tex/ekran.png')
        dk=mat('dk','#150a3c',rough=.3); al=mat('al','#dcd6f5',metal=1,rough=.18)
        cyl(.1,1.5,(x,-.8,.85),al); cyl(1.35,.14,(x,-.8,.07),dk,bev=.05); box((1.5,.5,.3),(x,-.95,1.55),dk,.12,6)
        bpy.ops.mesh.primitive_torus_add(major_radius=4.7,minor_radius=.17,major_segments=160,minor_segments=24,location=(x,2.4,5.7),rotation=(math.pi/2,0,-.12)); t=bpy.context.object; bpy.ops.object.shade_smooth(); rg=mat('ring','#fff2ff',emit=4); t.data.materials.append(rg); bv,bp=base(v),base(p)
        cam((0,-36,6.4),(0,0,5.3),52 if M else 56,5,(x,-1.2,5),(0,.228 if M else .02))
        def pose(t):
            a=eo((t-.1)/1.5,3); move(p,bp,(0,0,(23 if M else 10)*(1-a)),(0,0,-400*(1-a)))
            q=cl((t-.15)/1.75); sway=9*math.sin(q*math.pi*3)*(1-q)**2; move(v,bv,(-3*(1-eo((t-.0)/.9)),0,0),(0,sway,-120*(1-eo(t/1.5))),.25+.75*eo(t/.75,4))
            g=cl((t-.5)/.6); rg.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=4*(g*(1.6-.6*g) if g<1 else 1)+.0
        finish(pose,58)
if name=='monety':
    R(*((1000,2000) if M else (2400,1350)),world=(.02,.01,.05),ws=1); cyc('#120a3a',.55,14)
    area((-10,-8,13),(0,0,3),7,2300); area((13,0,7),(0,0,3),8,4000,'#7a2bff'); area((-13,6,4),(0,0,3),7,2800,'#19d8ff'); area((0,-13,6),(0,0,3),10,700,'#ffffff',3)
    ST,CO=[],[]; random.seed(4); W=3.7 if M else 6.6; q=.82 if M else .84
    G=(('€','#b9b2e6','#ffffff'),('$','#8a4dff','#dcc2ff'),('₿','#0f8fe0','#a8efff'))
    for j,(g,c,r) in enumerate(G):
        n=(6,4,2)[j]; x=(-W,0,W)[j]; mm=mat('e',r,metal=1,rough=.2)
        for i in range(n): o=cyl(2*q,.36*q,(x+random.uniform(-.12,.12),random.uniform(-.12,.12),(.2+i*.4)*q),mm,bev=.06); o['ruch']=1; ST.append((o,base(o),.05+.09*i+.12*j))
        c0=empty((x+(.4,-.1,.1)[j],-.6,((7.0,6.2,5.4) if M else (4.9,4.1,3.3))[j]*q),((66,-14,8),(72,10,-8),(68,16,10))[j],q); coin(c0,g,c,r); CO.append((c0,base(c0),.45+.16*j))
    cam((0,-34,6.6),(0,0,3.7),52 if M else 56,4,(0,-1,4),(0,.27 if M else .075))
    # od 70. klatki pętla: monety po kolei robią pełny obrót i wracają do pozy ze zdjęcia
    def turn(t,o): j=[c[0] for c in CO].index(o); x=cl((t-2.35-.35*j)/2.0); return x*x*x*(x*(x*6-15)+10)
    def pose(t):
        for o,b,d in ST: move(o,b,(0,0,(23 if M else 14)*(1-bounce((t-d)/.75))))
        for o,b,d in CO: a=eo((t-d)/1.55,3); move(o,b,(0,0,(20 if M else 11)*(1-eo((t-d)/1.0,3))+.35*math.sin(turn(t,o)*math.pi)),(0,0,-720*(1-a)+360*turn(t,o)))
    finish(pose,154)
if name in('karta_g','karta_n','tlo'):
    # Obracające się karty (sekcja karty i film): pełny obrót w 96 klatkach na przezroczystym tle, światło jak w scenie "metal"
    T=name=='tlo'; s=R(*((1000,2000) if M else (2400,1350)) if T else (1400,960),transparent=not T,world=(.02,.01,.05),ws=1); cy=cyc('#160b3d',.6,14); cy.visible_camera=T
    area((-10,-6,12),(0,0,3),7,2600); area((12,2,6),(0,0,3),8,4200,'#7a2bff'); area((-13,6,4),(0,0,3),7,3000,'#19d8ff'); area((0,9,13),(0,0,2),9,1800,'#c42bf5'); area((-15,-12,6),(0,0,3),2,500,'#ffffff',9)
    if T:
        if M: cam((0,-30,4.6),(0,0,3.9),60,4,(-.4,-1.2,3),(0,.2))
        else: cam((0,-30,4.4),(0,0,3.4),50,3.2,(-3.4,-1,3),(0,.115))
        out(dst+'/'+NAME+'.png')
    else:
        area((1,-22,9),(0,0,3.4),5,420 if name=='karta_n' else 260,'#ffffff',2)
        s.render.use_persistent_data=True; s.render.use_motion_blur=True; s.render.motion_blur_shutter=.4; s.cycles.max_bounces=5; s.cycles.adaptive_threshold=.05; s.cycles.denoising_quality='BALANCED'
        e=card(name[-1],(0,0,3.4),(0,0,0)); cam((0,-30,4.4),(0,0,3.4),92)
        z0=17 if name=='karta_n' else -15; y0=0 if name=='karta_n' else -9
        def pose(f): t=cl(f/96); q=t*t*t*(t*(t*6-15)+10); w=math.sin(q*math.pi); e.rotation_euler=[math.radians(a) for a in (81-7*w,y0*(1-w)+4*w,z0+360*q)]
        F=PICK or range(96); os.makedirs(f'{dst}/{name}',exist_ok=True)
        for g in sorted({g for f in F for g in (f-1,f,f+1)}): pose(g); e.keyframe_insert('rotation_euler',frame=g+10)
        for f in F:
            p=f'{dst}/{name}/{f:03d}.png'
            if PICK or not os.path.exists(p): s.frame_set(f+10); out(p)
if name=='krypto':
    # Karta do krypto: lekko się kołysze, trzy monety krążą wokół niej. Pętla 6,4 s (192 klatki), bez cięcia
    R(*((1000,2000) if M else (2400,1350)),world=(.02,.01,.05),ws=1); cyc('#150b40',.5,15)
    area((-10,-8,13),(0,0,4),7,2300); area((13,0,7),(0,0,4),8,4200,'#7a2bff'); area((-13,6,4),(0,0,4),7,3000,'#19d8ff'); area((0,9,13),(0,0,2),9,1800,'#c42bf5'); area((0,-15,8),(0,0,4),9,520,'#ffffff',2).visible_glossy=False
    Z0=4.85 if M else 3.7; q=.52 if M else .8; RX,RY=(5.15,4.4) if M else (8.2,5.0)
    c=card('k',(0,0,Z0),(80,0,0),.96 if M else 1.1); C=[]
    for g,cc,r in (('₿','#0f8fe0','#a8efff'),('€','#b9b2e6','#ffffff'),('$','#8a4dff','#dcc2ff')): e=empty((0,0,0),(0,0,0),q); coin(e,g,cc,r); C.append(e)
    for m in bpy.data.materials:
        if m.name.startswith('co'):
            b=m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value=b.inputs['Base Color'].default_value; b.inputs['Emission Strength'].default_value=.32 if m.name.startswith('co2') else .16
    cam((0,-34,6.2),(0,0,3.9),50 if M else 52,5,(0,-1.5,4),(0,.235 if M else .1))
    N=192
    def pose(t):
        w=2*math.pi*t*30/N+1.05; c.location=(0,0,Z0+.16*math.sin(w)); c.rotation_euler=[math.radians(a) for a in (79+3*math.sin(w+.6),-5+2.5*math.sin(w),8*math.sin(w+1.1))]
        for j,e in enumerate(C):
            a=w+j*2*math.pi/3-.55; e.location=(RX*math.cos(a),RY*math.sin(a),Z0+(3.7 if M else 1.35)*math.cos(a-.65)-.1); e.rotation_euler=(math.radians(74),math.radians(10*math.sin(a)),math.radians(24*math.cos(a)))
    if AN: finish(pose,N)
    else: pose(0); out(dst+'/'+NAME+'.png')

if name=='razem':
    # Strona "O nas": znak P jako bryła, wokół niego karta, walizka, telefon i moneta. Pętla 6,4 s (192 klatki)
    import json
    R(*((1000,2000) if M else (2400,1350)),world=(.10,.05,.24),ws=1); cyc('#4715cf',.55,16)
    X=.15 if M else 6.35; Z=5.0 if M else 5.2; q=1.0 if M else .76; u=1 if M else .88
    area((-10,-9,13),(X,0,Z),8,2500); area((15,-2,8),(X,0,Z),8,3000,'#ff5cf0'); area((-12,5,5),(X,0,Z),8,3000,'#19c8ff'); area((X,11,14),(X,1,3),9,2600,'#8a3bff'); area((0,-16,7),(X,0,Z),9,480,'#ffffff',2).visible_glossy=False
    J=json.load(open(D+'/tex/znak.json')); e=empty((X,0,Z)); S=8.2*q
    face=mat('zn',metal=.1,rough=.2,coat=1,img=D+'/tex/znak.png',scale=(J['w']*S,S)); face.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.34
    n=face.node_tree; tx=[x for x in n.nodes if x.type=='TEX_IMAGE'][0]; n.links.new(tx.outputs[0],n.nodes['Principled BSDF'].inputs['Emission Color'])
    wh=mat('fala','#ffffff',rough=.3,emit=1.1)
    for i,c in enumerate(J['c']):
        cu=bpy.data.curves.new('z','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; sp=cu.splines.new('POLY'); sp.points.add(len(c)-1); sp.use_cyclic_u=True
        for p,(x,y) in zip(sp.points,c): p.co=(x*S,y*S,0,1)
        cu.extrude=.42 if i==0 else .1; cu.bevel_depth=.13 if i==0 else .03; cu.bevel_resolution=6; cu.offset=-.12 if i==0 else -.02
        o=bpy.data.objects.new('z',cu); bpy.context.collection.objects.link(o); cu.materials.append(face if i==0 else wh); o.parent=e
    # walizka
    w=empty((0,0,0),(0,0,0)); sh=mat('shell','#c9a6ff',rough=.24,coat=1); dk=mat('dk','#150a3c',rough=.35); al=mat('al','#dcd6f5',metal=1,rough=.18)
    box((5.2,2.7,7.2),(0,0,0),sh,.62,10,w); box((5.24,.16,7.24),(0,0,0),dk,.07,6,w)
    for i in range(7):
        for y in (-1.36,1.36): box((.3,.14,6.0),(-1.95+.65*i,y,0),sh,.069,6,w)
    for x in (-2,2):
        for y in (-.85,.85): cyl(.36,.34,(x,y,-3.99),dk,(0,math.pi/2,.2),.08,w); box((.5,.62,.36),(x,y,-3.57),dk,.12,5,w)
    for x in (-1.0,1.0): cyl(.11,2.2,(x,.55,4.3),al,(0,0,0),.02,w)
    box((2.75,.42,.42),(0,.55,5.4),dk,.18,8,w); box((1.9,.4,.22),(0,-.35,3.92),dk,.1,6,w)
    c=card('g',(0,0,0),(0,0,0)); p=empty(); phone(p,D+'/tex/ekran.png'); m=empty(); coin(m,'₿','#0f8fe0','#a8efff')
    for mm in bpy.data.materials:
        if mm.name.startswith('co'): b=mm.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value=b.inputs['Base Color'].default_value; b.inputs['Emission Strength'].default_value=.2
    #      obiekt, miejsce względem znaku, obrót, wielkość, faza, wychylenie
    O=[(w,(-3.7,-2.2,-3.3) if M else (-5.0,-.8,-2.3),(4,-6,28),.44 if M else .47,.0,.24),(c,(2.7,-3.6,-4.0) if M else (2.75,-3.8,-3.1),(76,-9,-14),.56 if M else .54,1.7,.2),
       (p,(3.7,.6,5.35) if M else (5.1,-.4,1.5),(83,8,-16),.56 if M else .55,3.1,.26),(m,(-3.5,-.8,4.7) if M else (-4.0,-1.2,3.7),(70,-14,18),.66 if M else .6,4.5,.3)]
    for o,l,r,s0,f,a in O: o.scale=(s0*u,)*3
    cam((0,-38,6.4),(0,0,5.3),50 if M else 54,5.6,(X,-1,Z),(0,.215 if M else .0))
    N=192
    def pose(t):
        a=2*math.pi*t*30/N; e.location=(X,0,Z+.14*math.sin(a)); e.rotation_euler=[math.radians(v) for v in (88+2*math.sin(a+1),0,-9+15*math.sin(a))]
        for o,l,r,s0,f,h in O: o.location=(X+l[0]*u,l[1],Z+l[2]*u+h*math.sin(a+f)); o.rotation_euler=[math.radians(v) for v in (r[0]+3*math.sin(a+f+1),r[1]+4*math.sin(a+f+2),r[2]+(7*math.sin(a+f) if o is not m else 34*math.sin(a+f)))]
    if AN: finish(pose,N)
    else: pose(0); out(dst+'/'+NAME+'.png')
# Wycięte elementy na stronę o ubezpieczeniach: parasol i walizka osobno, żeby można je było ruszać w CSS
if name=='parasol':
    R(1600,1500,transparent=True,world=(.35,.28,.62),ws=.75); rig(); e=empty((0,0,0),(-7,9,12))
    n,S,H,Q=8,24,2.5,5.4; ms=[]
    for a,b in (('#5b1cf0','#e14dff'),('#2a49ff','#19b9ff')): ms.append(ramp(mat('pl'+a,rough=.32,coat=.5),[(0,b),(1,a)],2,-.6,H))
    vs=[];fs=[];mi=[]; N=n*S; K=26
    for j in range(K+1):
        r=j/K
        for i in range(N):
            a=2*math.pi*i/N; u=(i%S)/S; s=math.sin(math.pi*u); rr=Q*r*(1-.075*s*r**1.5); z=H*(1-r**2.15)-.0*s+.30*s*r**3-.12*s*math.sin(math.pi*r)
            vs.append((rr*math.cos(a),rr*math.sin(a),z))
    for j in range(K):
        for i in range(N): q=(i+1)%N; fs.append((j*N+i,(j+1)*N+i,(j+1)*N+q,j*N+q)); mi.append((i//S)%2)
    me=bpy.data.meshes.new('cz'); me.from_pydata(vs,[],fs); o=bpy.data.objects.new('cz',me); bpy.context.collection.objects.link(o); [me.materials.append(m) for m in ms]
    for p,m in zip(me.polygons,mi): p.material_index=m; p.use_smooth=True
    so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.05; o.parent=e
    al=mat('al','#e9e4ff',metal=1,rough=.16); dk=mat('dk','#cbb2ff',rough=.25,coat=1)
    def tube(ps,r,m,t='BEZIER'):
        c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=8; c.use_fill_caps=True; s=c.splines.new('POLY'); s.points.add(len(ps)-1)
        for b,p in zip(s.points,ps): b.co=(*p,1)
        t=bpy.data.objects.new('t',c); bpy.context.collection.objects.link(t); c.materials.append(m); t.parent=e; s.use_smooth=True
    for i in range(n):
        a=2*math.pi*i/n; f=lambda r:(Q*r*math.cos(a),Q*r*math.sin(a),H*(1-r**2.15)-.06)
        tube([f(x/20) for x in range(21)],.035,al); tube([(.12*math.cos(a),.12*math.sin(a),-.7),f(.5)],.03,al); b=cyl(.075,.34,(f(1)[0]*1.015,f(1)[1]*1.015,f(1)[2]),al,(0,math.pi/2,a),.03,e)
    cyl(.1,9.2,(0,0,-2.0),al,(0,0,0),.02,e); cyl(.17,.5,(0,0,-.75),dk,(0,0,0),.05,e); cyl(.13,.75,(0,0,H+.3),dk,(0,0,0),.06,e)
    tube([(0,0,-5.6),(0,0,-6.9)]+[(.85-.85*math.cos(x*math.pi/16),0,-6.9-.85*math.sin(x*math.pi/16)) for x in range(1,17)]+[(1.7,0,-6.6)],.24,dk)
    cam((0,-34,-2.4),(0,0,-2.2),72); out(dst+'/parasol.png')
if name=='bagaz':
    R(1100,1500,transparent=True,world=(.5,.42,.8),ws=.7); rig(); e=empty((0,0,0),(0,0,24)); sh=mat('shell','#c4a4ff',rough=.24,coat=1); dk=mat('dk','#150a3c',rough=.35); al=mat('al','#dcd6f5',metal=1,rough=.18); Z=4.35
    box((5.2,2.7,7.2),(0,0,Z),sh,.62,10,e); box((5.24,.16,7.24),(0,0,Z),dk,.07,6,e)
    for i in range(7):
        for y in (-1.36,1.36): box((.3,.14,6.0),(-1.95+.65*i,y,Z),sh,.069,6,e)
    for x in (-2,2):
        for y in (-.85,.85): cyl(.36,.34,(x,y,.36),dk,(0,math.pi/2,.2),.08,e); box((.5,.62,.36),(x,y,.78),dk,.12,5,e)
    for x in (-1.0,1.0): cyl(.11,3.2,(x,.55,Z+4.9),al,(0,0,0),.02,e)
    box((2.75,.42,.42),(0,.55,Z+6.45),dk,.18,8,e); box((1.9,.4,.22),(0,-.35,Z+3.92),dk,.1,6,e); box((.24,.44,1.5),(2.66,0,Z),dk,.1,6,e)
    cam((0,-36,6.6),(0,0,5.4),62); out(dst+'/bagaz.png')
