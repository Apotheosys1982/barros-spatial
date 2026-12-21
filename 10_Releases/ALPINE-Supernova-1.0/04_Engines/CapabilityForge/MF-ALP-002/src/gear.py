# Fit helmet/goggle to gaze axis, boots to binding axes, gloves to distal forearms.
paired={}
def fit(key,angles,bone,anchor,f,up,size,offset,mirror=False,label=''):
 o=load(key,angles,mirror)
 if label:o.name=label+' '+key.title()
 if key in paired:o.data.materials[0]=paired[key]
 else:paired[key]=o.data.materials[0]
 l=up.cross(f).normalized();f=l.cross(up).normalized()
 dx,dy,dz=size
 ox,oy,oz=offset
 pose(o,lambda x,y,h:(anchor+l*(x*dx+ox)+f*(y*dy+oy)+up*(h*dz+oz),{bone:1}))
 return o
gaze=frame(1.23)[0]
fit('helmet',0,'Head',P['Head'],gaze,Z,(.245,.297,.294),(0,0,-.127))
fit('goggles',0,'Head',P['Head'],gaze,Z,(.256,.313,.112),(0,.003,-.049))
for s,side in [(1,'Left'),(-1,'Right')]:
 k=side+'Binding';f,l=frame(.29 if s==1 else -.16)
 fit('boot',180,k,P[k],f,Z,(.133,.304,.243),(s*.002,.028,.005),s<0,side)
 fore=(P[side+'Wrist']-P[side+'Elbow']).normalized()
 out=(frame(.32)[1]*s-Z*.18).normalized()
 glove=fit('glove',90,side+'Elbow',P[side+'Wrist'],out,fore,(.125,.087,.243),(.014*s,0,-.065),s<0,side)
 cloth(glove,.58)
 fit('binding',0,k,P[k],f,Z,(.181,.308,.262),(0,.002,-.012),s<0,side)
