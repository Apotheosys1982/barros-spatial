from garment import *
def plate(p):
 x,y,z=p.T
 # lower envelope of deck across rider stance, with tolerance for tips
 sub=(abs(z)<.57)&(y<.2)
 xx=x[sub]; yy=y[sub]; zz=z[sub]
 cell=np.c_[np.round(xx/.025),np.round(zz/.05)]
 _,sel=np.unique(cell[np.argsort(yy)],axis=0,return_index=True)
 q=np.stack([xx,yy,zz],axis=1)[np.argsort(yy)[sel]]
 def score(u):return q[:,1]-q[:,[0,2]]@u[:2]-u[2]
 a,b,d=least_squares(score,[0,0,0],loss='soft_l1',f_scale=.006).x
 sy=y-a*x-b*z-d
 xy=(abs(z)<.55)&(sy<.042)&(y<.24)
 width=np.percentile(x[xy],[.5,99.5])
 return np.array([a,b,d,*width]),sy
if __name__=='__main__':
 for k in keys:
  p,c,h,t,w=mesh(k);f,sy=plate(p)
  x,y,z=p.T
  print(k,f.round(3),np.percentile(sy[abs(z)<.6],[0,.5,1]).round(2),np.percentile(x[(abs(z)>.55)&(abs(z)<.67)&(y<.22)],[1,99]).round(2))
