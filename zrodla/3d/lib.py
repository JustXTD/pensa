import bpy, math, sys, os
from mathutils import Vector
D=os.path.dirname(os.path.abspath(__file__))
def reset(w,h,samples,transparent=False,world=(.02,.012,.06),ws=1.0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.device='CPU'; c.samples=samples; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.use_adaptive_sampling=True; c.adaptive_threshold=.02
    c.max_bounces=8; c.transparent_max_bounces=8
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.film_transparent=transparent
    s.view_settings.view_transform='Khronos PBR Neutral'; s.view_settings.look='None'
    wd=bpy.data.worlds.new('w'); s.world=wd; wd.use_nodes=True; b=wd.node_tree.nodes.get('Background') or wd.node_tree.nodes.new('ShaderNodeBackground'); b.inputs[0].default_value=(*world,1); b.inputs[1].default_value=ws
    return s
def hexc(h):
    h=h.lstrip('#'); v=[int(h[i:i+2],16)/255 for i in (0,2,4)]; return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in v)
def mat(name,color='#ffffff',metal=0,rough=.3,coat=0,emit=0,img=None,scale=None,trans=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']
    b.inputs['Base Color'].default_value=(*hexc(color),1); b.inputs['Metallic'].default_value=metal; b.inputs['Roughness'].default_value=rough; b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.04; b.inputs['Transmission Weight'].default_value=trans
    if img:
        t=n.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(img); t.extension='EXTEND'; tc=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1/scale[0],1/scale[1],1); mp.inputs['Location'].default_value=(.5,.5,0)
        l.new(tc.outputs['Object'],mp.inputs[0]); l.new(mp.outputs[0],t.inputs[0])
        if emit: l.new(t.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=emit; b.inputs['Base Color'].default_value=(0,0,0,1)
        else: l.new(t.outputs[0],b.inputs['Base Color'])
    elif emit: b.inputs['Emission Color'].default_value=(*hexc(color),1); b.inputs['Emission Strength'].default_value=emit
    return m
def ramp(m,stops,axis=2,lo=0,hi=1):
    n=m.node_tree.nodes; l=m.node_tree.links; tc=n.new('ShaderNodeTexCoord'); sp=n.new('ShaderNodeSeparateXYZ'); mr=n.new('ShaderNodeMapRange'); r=n.new('ShaderNodeValToRGB'); mr.inputs[1].default_value=lo; mr.inputs[2].default_value=hi
    l.new(tc.outputs['Object'],sp.inputs[0]); l.new(sp.outputs[axis],mr.inputs[0]); l.new(mr.outputs[0],r.inputs[0]); l.new(r.outputs[0],n['Principled BSDF'].inputs['Base Color'])
    e=r.color_ramp.elements
    while len(e)<len(stops): e.new(.5)
    for x,(p,c) in zip(e,stops): x.position=p; x.color=(*hexc(c),1)
    return m
def slab(w,h,t,r,mats,bev=.012,name='slab'):
    """Zaokraglona plytka w plaszczyznie XY; mats=[boki, przod]"""
    v=[]; k=20
    for cx,cy,a in ((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for i in range(k+1): q=math.radians(a+90*i/k); v.append((cx+r*math.cos(q),cy+r*math.sin(q)))
    N=len(v); me=bpy.data.meshes.new(name); pts=[(x,y,-t/2) for x,y in v]+[(x,y,t/2) for x,y in v]
    me.from_pydata(pts,[],[tuple(reversed(range(N))),tuple(range(N,2*N))]+[(i,(i+1)%N,N+(i+1)%N,N+i) for i in range(N)]); o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o)
    for m in mats: me.materials.append(m)
    me.polygons[1].material_index=len(mats)-1
    if bev:
        b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=3; b.limit_method='ANGLE'; b.angle_limit=math.radians(60); b.harden_normals=False
    for p in me.polygons[2:]: p.use_smooth=True
    return o
def box(size,loc,m,bev=.1,seg=8,parent=None,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot); o=bpy.context.object; o.scale=size; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); o.data.materials.append(m)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg
    bpy.ops.object.shade_smooth()
    if parent: o.parent=parent
    return o
def cyl(r,d,loc,m,rot=(0,0,0),bev=.02,parent=None,v=96):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d,location=loc,rotation=rot,vertices=v); o=bpy.context.object; o.data.materials.append(m)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=4; b.limit_method='ANGLE'
    bpy.ops.object.shade_auto_smooth(angle=math.radians(40)) if hasattr(bpy.ops.object,'shade_auto_smooth') else bpy.ops.object.shade_smooth()
    if parent: o.parent=parent
    return o
def empty(loc=(0,0,0),rot=(0,0,0),s=1):
    o=bpy.data.objects.new('e',None); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=[math.radians(a) for a in rot]; o.scale=(s,s,s); return o
def card(kind,loc,rot,s=1):
    e=empty(loc,rot,s)
    if kind=='g': f=mat('cg',metal=.4,rough=.3,coat=1,img=D+'/tex/g.png',scale=(8.56,5.4)); sd=mat('cs','#8a5cff',metal=1,rough=.2)
    elif kind=='k': f=mat('ck',metal=.35,rough=.34,coat=.6,img=D+'/tex/k.png',scale=(8.56,5.4)); sd=mat('cs3','#7f6bff',metal=1,rough=.16)
    else: f=mat('cn',metal=.15,rough=.42,coat=.25,img=D+'/tex/n.png',scale=(8.56,5.4)); sd=mat('cs2','#8d86b8',metal=1,rough=.16)
    c=slab(8.56,5.4,.13,.36,[sd,f],.02); c.parent=e
    bk=mat('cb',metal=.3 if kind=='g' else .15,rough=.32,coat=.6,img=D+'/tex/tyl_'+kind+'.png',scale=(8.56,5.4)); b=slab(8.56,5.4,.004,.36,[sd,bk],0); b.parent=e; b.rotation_euler=(0,math.pi,0); b.location=(0,0,-.068)
    ch=slab(1.24,.98,.03,.16,[mat('chip','#e9e4ff',metal=1,rough=.2)],.008); ch.parent=e; ch.location=(-3.1,-.25,.072)
    dk=mat('chl','#4a4570',metal=1,rough=.4)
    for x,y,w,h in ((-.2,0,.022,.98),(.2,0,.022,.98),(-.41,.17,.42,.022),(-.41,-.17,.42,.022),(.41,.17,.42,.022),(.41,-.17,.42,.022)):
        q=slab(w,h,.004,.002,[dk],0); q.parent=e; q.location=(-3.1+x,-.25+y,.089)
    rect(e,*((-4.28,-2.7,4.28,2.7) if CALA else (-3.85,1.02,-.2,2.34)))
    if any(x.startswith('karta_') for x in sys.argv): rect(e,-3.95,-2.5,-1.75,-1.5,-.08)  # logo na odwrocie
    return e
def look(o,to): o.rotation_euler=(Vector(to)-o.location).to_track_quat('-Z','Y').to_euler()
def area(loc,to,size,power,color='#ffffff',sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=hexc(color); l.size=size
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=bpy.data.objects.new('a',l); bpy.context.collection.objects.link(o); o.location=loc; look(o,to); return o
def cam(loc,to,lens=70,fstop=None,focus=None,shift=(0,0)):
    c=bpy.data.cameras.new('c'); c.lens=lens; c.shift_x,c.shift_y=shift; o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); o.location=loc; look(o,to); bpy.context.scene.camera=o
    if fstop: c.dof.use_dof=True; c.dof.aperture_fstop=fstop; c.dof.focus_distance=(Vector(focus or to)-o.location).length
    return o
def cyc(color,rough=.6,y=9,size=120):
    """Studyjne tlo bez krawedzi"""
    pts=[]; R=6; n=24
    prof=[(-60,0)]+[(y-R+R*math.sin(a),R-R*math.cos(a)) for a in [math.pi/2*i/n for i in range(n+1)]]+[(y,60)]
    vs=[(x,p[0],p[1]) for p in prof for x in (-size/2,size/2)]; f=[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(prof)-1)]
    me=bpy.data.meshes.new('cyc'); me.from_pydata(vs,[],f); o=bpy.data.objects.new('cyc',me); bpy.context.collection.objects.link(o); me.materials.append(mat('cyc',color,rough=rough))
    for p in me.polygons: p.use_smooth=True
    return o
CALA=any(a.startswith('walizka') for a in sys.argv)  # tu karta się obraca, więc cała
LOGO=[]  # miejsca z logo: (obiekt, narożniki w jego układzie)
def rect(o,x0,y0,x1,y1,z=.07): LOGO.append((o,[(x,y,z) for x in (x0,x1) for y in (y0,y1)]))
def out(path,fmt='PNG'):
    s=bpy.context.scene; s.render.image_settings.file_format=fmt; s.render.image_settings.color_mode='RGBA' if s.render.film_transparent else 'RGB'
    if not (os.environ.get('LATKA') and os.path.exists(path)): s.render.filepath=path; bpy.ops.render.render(write_still=True); return
    # Tylko miejsce z logo: mały kadr z miękkim brzegiem na gotowym obrazie
    from bpy_extras.object_utils import world_to_camera_view as w2c
    import numpy as np
    W=int(s.render.resolution_x*s.render.resolution_percentage/100); H=int(s.render.resolution_y*s.render.resolution_percentage/100); f0=s.frame_current; B=[]
    for o,c in LOGO:
        P=[]
        for d in ((-.3,0,.3) if s.render.use_motion_blur else (0,)):
            f=f0+d; s.frame_set(math.floor(f),subframe=f-math.floor(f)); bpy.context.view_layer.update(); P+=[w2c(s,s.camera,o.matrix_world@Vector(p)) for p in c]
        x0,x1=min(p.x for p in P)*W-26,max(p.x for p in P)*W+26; y0,y1=min(p.y for p in P)*H-26,max(p.y for p in P)*H+26
        b=[max(0,int(x0)),max(0,int(y0)),min(W,int(x1)+1),min(H,int(y1)+1)]
        if b[2]-b[0]>4 and b[3]-b[1]>4: B.append(b)
    s.frame_set(f0); m=0
    while m<len(B):  # nakładające się miejsca razem
        for k in range(m+1,len(B)):
            a,b=B[m],B[k]
            if a[0]<b[2] and b[0]<a[2] and a[1]<b[3] and b[1]<a[3]: B[m]=[min(a[0],b[0]),min(a[1],b[1]),max(a[2],b[2]),max(a[3],b[3])]; B.pop(k); m=-1; break
        m+=1
    if not B: return
    def load(p): im=bpy.data.images.load(p,check_existing=False); a=np.empty(im.size[0]*im.size[1]*4,'f4'); im.pixels.foreach_get(a); w,h=im.size; bpy.data.images.remove(im); return a.reshape(h,w,4)
    A=load(path); assert A.shape[:2]==(H,W),(A.shape,H,W); T=path+'.kawalek.png'; r=s.render; q=r.image_settings.quality; r.image_settings.file_format='PNG'
    for b in B:
        r.use_border=True; r.use_crop_to_border=True; r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=b[0]/W,b[2]/W,b[1]/H,b[3]/H; r.filepath=T; bpy.ops.render.render(write_still=True); N=load(T); h,w=N.shape[:2]
        x,y=round(b[0]),round(b[1]); w=min(w,W-x); h=min(h,H-y); e=16
        def edge(n,lo,hi): g=np.arange(n)+.5; k=np.ones(n); k=np.minimum(k,g/e) if lo else k; k=np.minimum(k,(n-g)/e) if hi else k; return k*k*(3-2*k)
        k=(edge(h,y>0,y+h<H)[:,None]*edge(w,x>0,x+w<W)[None])[...,None]; A[y:y+h,x:x+w]=A[y:y+h,x:x+w]*(1-k)+N[:h,:w]*k
    os.remove(T); r.use_border=False; im=bpy.data.images.new('wynik',W,H,alpha=r.film_transparent); im.pixels.foreach_set(A.ravel().astype('f4')); im.file_format=fmt; im.filepath_raw=path; im.save(quality=q if fmt=='JPEG' else 0); bpy.data.images.remove(im)
