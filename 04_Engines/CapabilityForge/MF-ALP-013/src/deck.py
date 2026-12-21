# True curved, cambered deck. Reference-oriented rectangular texture space.
def object3(name,points,faces):
 m=b.data.meshes.new(name)
 m.from_pydata(points,[],faces);m.update()
 o=b.data.objects.new(name,m);sc.collection.objects.link(o)
 for p in m.polygons:p.use_smooth=True
 return o
def mat(name,rgb,rough=.5):
 a=b.data.materials.new(name);a.use_nodes=True
 bs=a.node_tree.nodes['Principled BSDF']
 bs.inputs['Base Color'].default_value=(*rgb,1)
 bs.inputs['Roughness'].default_value=rough
 return a
def makeDeck():
 points=[];uv=[];faces=[];side=[]
 for i in range(161):
  t=-math.cos(math.pi*i/160)*.99992
  u=abs(t)
  w=.129+.012*u*u
  if u>.79:w*=math.sqrt(1-((u-.79)/.21)**2)
  z=.002+.0035*math.cos(t*math.pi)+.065*max(0,(u-.755)/.245)**2
  # outer rim, top, and bottom
  for f,h in [(-1,0),(-1,.010),(-.988,.012),(.988,.012),(1,.010),(1,0)]:
   points.append((t*.765,f*w,z+h))
   uv.append((.5+t*.485,.466+f*w/.142*.411))
  if i:
   for j in range(6):
    a=(i-1)*6+j;c=(i-1)*6+(j+1)%6
    faces.append((a,a+6,c+6,c));side.append(0 if j in (2,5) else 1)
 for k,r in [(0,False),(960,True)]:
  seq=list(range(k,k+6));faces.append(seq if not r else seq[::-1]);side.append(1)
 o=object3('Nova • 153',points,faces)
 a=mat('Comet • laminated deck',(.1,.1,.1),.29)
 tex=a.node_tree.nodes.new('ShaderNodeTexImage');tex.image=b.data.images.load(str(P('art/deck.png').resolve()))
 a.node_tree.links.new(tex.outputs['Color'],a.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
 o.data.materials.append(a);o.data.materials.append(mat('Edge',(.013,.028,.058),.39))
 layer=o.data.uv_layers.new()
 for p,id in zip(o.data.polygons,side):
  p.material_index=id
  for j in p.loop_indices:layer.data[j].uv=uv[o.data.loops[j].vertex_index]
 rigid(o,'Board')
 return o
