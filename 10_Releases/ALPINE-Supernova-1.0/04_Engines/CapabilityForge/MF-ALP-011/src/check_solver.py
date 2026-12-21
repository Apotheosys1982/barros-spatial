import sys
sys.path.insert(0,'../../MotionForge')
from identity_lock import *
from scipy.sparse import eye
p=np.array([[1.,.3,0],[.1,0,0],[0,0,0]])
a=np.array([[1,-1,0],[0,1,-1]])
def fit(q):return solve(q,a,[.6,.38],[.01,.01],[.25,.25,.1],{2:q[2]})
r=fit(p)
assert np.array_equal(r[2],p[2])
assert np.max(abs(np.linalg.norm(a@r,axis=1)-[.6,.38]))<.004
assert np.allclose(fit(p+2)-2,r,atol=5e-6)
d=diffuse(p,eye(2),np.array([0,0,1]),2)
assert np.allclose(d[0],d[1]) and np.allclose(d[2],p[2])
print('Pin, link fit, translation and UV seam tests passed.')
