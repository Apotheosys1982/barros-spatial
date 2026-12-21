import bpy as b, numpy as np,json
from pathlib import Path
b.ops.wm.open_mainfile(filepath=str(Path("assets/Canonical.blend").resolve()))
out={}
for s,side,yaw in [(1,'Left',.24),(-1,'Right',-.15)]:
 p=np.array([v.co[:] for v in b.data.objects['rider'].data.vertices if v.co.z < .105 and s*v.co.x>0])
 x=p[:,0]-.194*s
 z=-p[:,1]
 u=.26*s+np.cos(yaw)*x+np.sin(yaw)*z
 w=.129+.012*(u/.765)**2
 t=-np.sin(yaw)*x+np.cos(yaw)*z-.0015
 out[side]=dict(bottom_mm=p[:,2].min()*1000,heel_overhang_mm=(-w-t).max()*1000,toe_overhang_mm=(t-w).max()*1000,yaw_deg=np.degrees(yaw))
print(out)
json.dump(out,open('proof/soles.json','w'),indent=1)
