from lock import *
def glove(p,c,h,w,i):
 # robust axes from distal forearm; thickness from glove center slab
 v=unit(h[i]-h[i-1])
 d=p-h[i]
 mask=(c.max(1)<95)&(w[:,i]>.24)&(length(d)<.16)&(abs(d@v)<.107)
 if mask.sum()<35:return
 a=p[mask];o=midpoints(a)
 _,_,ax=np.linalg.svd(a-o,full_matrices=False)
 spans=np.array([span((a-o)@u) for u in ax])
 return o,ax,spans,mask
if __name__=='__main__':
 for k in keys:
  p,c,h,t,w=mesh(k)
  def g(i):
   r=glove(p,c,h,w,i)
   if r:return (np.rint(r[2]*100).astype(int),r[3].sum())
  print(k,g(3),g(6))
