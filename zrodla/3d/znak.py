# Znak P z logo -> obrys (tex/znak.json) i tekstura (tex/znak.png) do bryły 3D
import cv2, json, os, numpy as np
D=os.path.dirname(os.path.abspath(__file__)); im=cv2.imread(D+'/../film/mark.png',-1); K=8; pad=6
im=cv2.copyMakeBorder(im,pad,pad,pad,pad,cv2.BORDER_CONSTANT,value=(0,0,0,0)); H,W=im.shape[:2]
a=cv2.GaussianBlur(cv2.resize(im[...,3],(W*K,H*K),interpolation=cv2.INTER_CUBIC),(0,0),K*.9); m=(a>127).astype('uint8')*255
cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); out=[]
for c in sorted(cs,key=cv2.contourArea,reverse=True)[:4]:
    p=c[:,0].astype(float); n=len(p); s=K*1.1; r=int(s*4); g=np.exp(-(np.arange(-r,r+1)**2)/(2*s*s)); g/=g.sum()
    q=np.stack([np.convolve(np.r_[p[-r:,i],p[:,i],p[:r,i]],g,'valid') for i in (0,1)],1); d=np.r_[0,np.cumsum(np.hypot(*np.diff(np.r_[q,q[:1]],axis=0).T))]; N=max(60,int(d[-1]/18)); t=np.linspace(0,d[-1],N,endpoint=False); q=np.stack([np.interp(t,d,np.r_[q[:,i],q[0,i]]) for i in (0,1)],1)
    out.append([[round((x/K-W/2)/H,5),round((H/2-y/K)/H,5)] for x,y in q]); print(cv2.contourArea(c),N)
json.dump({'w':W/H,'c':out},open(D+'/tex/znak.json','w'))
# Kolory wypełnione poza obrys, żeby krawędzie bryły nie były ciemne. Białe fale zamalowane, mają własny materiał
rgb=im[...,:3].copy(); hole=(im[...,3]<250).astype('uint8'); waves=np.zeros((H,W),'uint8'); waves[84+pad:148+pad,160+pad:228+pad]=1; hole=cv2.dilate(hole,np.ones((5,5)))|waves
rgb=cv2.inpaint(rgb,hole,4,cv2.INPAINT_TELEA); cv2.imwrite(D+'/tex/znak.png',cv2.GaussianBlur(cv2.resize(rgb,(W*4,H*4),interpolation=cv2.INTER_CUBIC),(0,0),5))
