for source in ['geo','skin','deck','hair','save']:exec(open('src/'+source+'.py').read())
rig=make_rig()
json.dump({k:list(v[0]) for k,v in joints.items()},open('lab/src/skeleton.json','w'),indent=1)
rider=load('rider')
rider.data.transform(Matrix.Rotation(-math.pi/2,4,'Z'))
# Weld duplicated UV positions before weight diffusion. UVs remain per face corner.
import bmesh
bm=bmesh.new()
bm.from_mesh(rider.data)
bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.00012)
bm.to_mesh(rider.data);bm.free();rider.data.update()
v=coords(rider);v[:,2]-=min(v[:,2]);v*=1.785/max(v[:,2]);v[:,2]+=.034
exec(open('src/fitting.py').read())
setv(rider,v)
rider.data.materials[0].name='Supernova • Technical shell'
exec(open('src/arms.py').read())
marked,cut,links=segments(rider,v)
bind(rider,refine(v,[weights(tuple(map(float,p)),i in marked,cut) for i,p in enumerate(v)],links,joints))
rider.shape_key_add(name='Basis')
key=rider.shape_key_add(name='Compression')
for i,(x,y,z) in enumerate(v):
 m=ss(.875,1.028,z)*ss(1.198,1.058,z)*ss(.224,.164,abs(x))
 key.data[i].co.y+=m*(.022*ss(.045,-.105,y)+.005*math.sin(z*134))
 key.data[i].co.z-=m*.014
makeDeck()
groom()
if P('local/small/binding.glb').exists():exec(open('src/binding.py').read())
sc.render.fps=30
detail={}
for o in sc.objects:
 if o.type!='MESH':continue
 a=coords(o)
 assert np.isfinite(a).all()
 detail[o.name]=dict(vertices=len(a),bbox=[a.min(0).tolist(),a.max(0).tolist()],faces=len(o.data.polygons),uv=len(o.data.uv_layers),material=[m.name for m in o.data.materials],missingWeights=sum(not v.groups for v in o.data.vertices),degenerate=sum(p.area<=1e-12 for p in o.data.polygons))
print(detail['rider'])
json.dump(detail,open('proof/mesh.json','w'),indent=2)
deliver('Canonical')
