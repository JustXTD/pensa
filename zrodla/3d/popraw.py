p='sceny.py'; s=open(p,encoding='utf8').read()
s=s.replace("name,k,sm,dst=sys.argv[1],","NAME,k,sm,dst=sys.argv[1],").replace("import random\n","import random\nM=NAME.endswith('_m'); name=NAME.removesuffix('_m')  # _m = kadr pionowy na telefon\n",1)
s=s.replace('DejaVuSans-Bold.ttf','X').replace('/usr/share/fonts/truetype/dejavu/X','/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf')
a=s.index("if name=='metal':"); b=s.index("if name=='walizka':"); 
s=s[:a]+'''if name=='metal':
    R(*((1200,1700) if M else (2400,1350)),world=(.02,.01,.05),ws=1); cyc('#120a33',.35,14)
    area((-10,-6,12),(0,0,3),7,1900); area((12,2,6),(0,0,3),8,4200,'#7a2bff'); area((-13,6,4),(0,0,3),7,3000,'#19d8ff'); area((0,9,13),(0,0,2),9,1800,'#c42bf5'); area((-15,-12,6),(0,0,3),2,500,'#ffffff',9)
    if M: card('n',(-.5,-1,2.72),(82,0,14),.8); card('g',(.7,2.6,5.6),(80,-12,-12),.8); cam((0,-30,4.6),(0,0,3.9),84,4,(-.4,-1.2,3),(0,.12))
    else: card('n',(-3.6,-1,3.0),(81,0,17)); card('g',(3.9,1.8,3.7),(80,-9,-15)); cam((0,-30,4.4),(0,0,3.4),50,3.2,(-3.4,-1,3),(0,.085))
    out(dst+'/'+NAME+'.png')
if name=='hero':
    R(*((1200,1900) if M else (2400,1400)),world=(.12,.05,.35),ws=1); cyc('#3a12c4',.5,16)
    area((-9,-10,14),(3,0,5),8,2600); area((15,-2,8),(3,0,5),8,2600,'#ff6df0'); area((-12,4,5),(3,0,5),8,2600,'#2fb8ff'); area((4,12,16),(3,2,3),9,2600,'#a24dff'); area((2,-15,4),(2,0,4),10,350,'#ffffff',4)
    x=0 if M else 4.4
    phone(empty((x,-.4,4.95),(82,0,-14),1.22),D+'/tex/app.png')
    if M: card('n',(-1.7,-3.4,1.75),(66,0,24),.52); card('g',(2.3,2.6,7.7),(78,-20,-14),.6); cam((0,-34,5.6),(0,0,5),72,4,(0,-1.4,5),(0,.2))
    else: card('n',(x-4.7,-2.6,2.05),(68,0,26),.72); card('g',(x+4.0,1.6,7.6),(76,-24,-20),.8); cam((0,-32,5.6),(0,0,4.9),50,3.5,(x,-1,5))
    out(dst+'/'+NAME+'.png')
'''+s[b:]
s=s.replace("R(2400,1500,world=(.75,.68,1),ws=.55)","R(*((1200,1700) if M else (2400,1350)),world=(.75,.68,1),ws=.55)").replace("e=empty((.6,.3,0),(0,0,24))","X=.7 if M else 6.6; e=empty((X,.3,0),(0,0,24))").replace("card('g',(-4.7,-2.2,1.86),(70,0,-16),.68)","card('g',(X-3.0,-3.0,1.62) if M else (X-5.4,-2.2,1.86),(70,0,-16),.56 if M else .68)")
s=s.replace("cam((0,-27,6.2),(-.4,0,4.9),52,5.6,(0,-1.4,4)); out(dst+'/walizka.png')","cam((0,-36,6.6),(0,0,5.6),72 if M else 56,5.6,(X,-1.4,4),(0,.14 if M else .01)); out(dst+'/'+NAME+'.png')")
a=s.index("    if name=='wazon': R("); b=s.index("if name=='monety':")
s=s[:a]+'''    if name=='wazon': R(1200,1800,world=(.7,.6,1),ws=.45)
    else: R(*((1200,1700) if M else (2400,1350)),world=(.7,.6,1),ws=.4)
    cyc('#e3b6ff',.6,12); area((-8,-8,12),(0,0,3),7,2100); area((10,-3,7),(0,0,3),5,900,'#ff9df2'); area((-10,4,5),(0,0,4),5,700,'#7fe9ff')
    if name=='wazon': vase(empty((0,0,0))); cam((0,-25,5.6),(0,0,4.6),58,4,(0,-1.5,4)); out(dst+'/wazon.png')
    else:
        x=.9 if M else 7.4
        vase(empty((x-(2.7 if M else 6.0),1.8,0)),.86 if M else 1.0)
        phone(empty((x,-1.2,5.35),(85,0,-10),1.0),D+'/tex/ekran.png')
        dk=mat('dk','#150a3c',rough=.3); al=mat('al','#dcd6f5',metal=1,rough=.18)
        cyl(.1,1.5,(x,-.8,.85),al); cyl(1.35,.14,(x,-.8,.07),dk,bev=.05); box((1.5,.5,.3),(x,-.95,1.55),dk,.12,6)
        bpy.ops.mesh.primitive_torus_add(major_radius=4.7,minor_radius=.17,major_segments=160,minor_segments=24,location=(x,2.4,5.7),rotation=(math.pi/2,0,-.12)); t=bpy.context.object; bpy.ops.object.shade_smooth(); t.data.materials.append(mat('ring','#fff2ff',emit=4))
        cam((0,-36,6.4),(0,0,5.3),74 if M else 56,5,(x,-1.2,5),(0,.13 if M else .02)); out(dst+'/'+NAME+'.png')
'''+s[b:]
a=s.index("if name=='monety':")
s=s[:a]+'''if name=='monety':
    R(*((1200,1700) if M else (2400,1350)),world=(.02,.01,.05),ws=1); cyc('#0d0730',.3,14)
    area((-10,-8,13),(0,0,3),7,2300); area((13,0,7),(0,0,3),8,4000,'#7a2bff'); area((-13,6,4),(0,0,3),7,2800,'#19d8ff'); area((0,-13,6),(0,0,3),10,700,'#ffffff',3)
    random.seed(4); W=3.7 if M else 6.6; q=.8 if M else 1
    G=(('€','#b9b2e6','#ffffff'),('$','#8a4dff','#dcc2ff'),('₿','#0f8fe0','#a8efff'))
    for j,(g,c,r) in enumerate(G):
        n=(7,5,3)[j]; x=(-W,0,W)[j]; mm=mat('e',r,metal=1,rough=.2)
        for i in range(n): cyl(2*q,.36*q,(x+random.uniform(-.12,.12),random.uniform(-.12,.12),(.2+i*.4)*q),mm,bev=.06)
        coin(empty((x+(.4,-.1,.1)[j],-.6,(6.1,5.3,4.5)[j]*q),((66,-14,8),(72,10,-8),(68,16,10))[j],q),g,c,r)
    cam((0,-34,6.6),(0,0,3.7),76 if M else 56,4,(0,-1,4),(0,.17 if M else .1)); out(dst+'/'+NAME+'.png')
'''
open(p,'w',encoding='utf8').write(s)
