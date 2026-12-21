left=load('binding')
va=coords(left);va-=va.min(0);va/=va.max(0);va*=np.array([.175,.299,.254])
va+=np.array([-.0875,-.142,.014])
va[:,1]+=.032*np.clip((va[:,2]-.094)/.155,0,1)*np.clip((va[:,1]-.03)/.059,0,1)
left.data.materials[0].name='Switch • ratchet'
for s,side in [(1,'Left'),(-1,'Right')]:
 o=left if s>0 else left.copy()
 if s<0:o.data=left.data.copy();sc.collection.objects.link(o);o.modifiers.clear();o.vertex_groups.clear()
 o.name=side+' highback'
 setv(o,va+np.array([s*.194,0,0]));rigid(o,side+'Boot')
