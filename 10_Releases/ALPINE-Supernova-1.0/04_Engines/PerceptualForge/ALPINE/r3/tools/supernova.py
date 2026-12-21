"""Supernova R3 • editable armature-driven garment, hard shell and board study.
No render calls, image creation or texture generation. SI metres. +Y downhill, +X across."""
import bpy,bmesh,math,json
from pathlib import Path
from math import sin,cos,pi,exp
from mathutils import Vector as V,Matrix
root=Path(__file__).resolve().parent.parent
bpy.ops.wm.open_mainfile(filepath=str(root/'control/Targets.blend'))
C=bpy.context
rig=bpy.data.objects['MotionTargets']
C.scene.frame_set(1)
rig.data.pose_position='REST'
C.view_layer.update()
P={b.name:b.head_local.copy() for b in rig.data.bones}
Z=V((0,0,1)); X=V((1,0,0));Y=V((0,1,0))
colors={}
for name,hexcode,rough,metal in [
 ('Tangerine','ff710e',.68,0),('Sunlit','ff8c22',.6,0),('Burnt','bc3104',.75,0),
 ('Cobalt','1447ac',.72,0),('Azure','205cb4',.64,0),('Ink','06225b',.73,0),
 ('Storm','113675',.7,0),('Turquoise','01e4e9',.65,0),('DeepTeal','0084a5',.56,0),
 ('Graphite','141c2b',.51,.1),('Rubber','090f18',.8,0),('Metal','58647a',.31,.56),
 ('Lens','ff9811',.135,.56),('Shell','0c357c',.28,.21),('Ice','94faff',.25,.08),
 ('Piping','f85905',.4,.12)]:
 m=bpy.data.materials.new(name)
 m.use_nodes=True
 rgba=[(int(hexcode[i:i+2],16)/255)**2.2 for i in (0,2,4)]+[1]
 m.diffuse_color=rgba
 p=m.node_tree.nodes.get('Principled BSDF')
 p.inputs['Base Color'].default_value=rgba;p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
 colors[name]=m
verts=[];faces=[];shades=[];weights=[];smooth=[];sections={}
fabric={}
exec((root/'tools/panel.py').read_text())
def vert(p,w):
 verts.append(tuple(p));weights.append({w:1} if isinstance(w,str) else w);return len(verts)-1
def face(f,c,soft=True):
 faces.append(f);shades.append(c);smooth.append(soft)
def mark(name):
 sections[name]=len(verts)
def basis(d,ref=Y):
 u=d.normalized()
 if abs(ref.dot(u))>.97:ref=X
 a=ref.cross(u).normalized()
 return a,u.cross(a).normalized()
def rings(path,mat,count=24,cap=True):
 # explicit moving cross sections, shared vertices across panel boundaries
 rows=[]
 for i,(o,a,b,w,wrinkle) in enumerate(path):
  row=[]
  for j in range(count):
   t=j*2*pi/count
   f=1+wrinkle*(.56*sin(3*t+i*.73)+.28*cos(5*t-i*1.7)+.16*sin(7*t+i))
   row.append(vert(o+(a*cos(t)+b*sin(t))*f,w))
  if rows:
   prev=rows[-1]
   for j in range(count):
    k=(j+1)%count
    face([prev[j],prev[k],row[k],row[j]],mat(i,j,(j+.5)*2*pi/count) if callable(mat) else mat)
  rows.append(row)
 if cap:
  for row,i in [(rows[0],1),(rows[-1],len(path)-1)]:
   face(row[::-1] if i==1 else row,mat(i,0,0) if callable(mat) else mat,False)
def egg(o,a,b,z,w,mat,n=20,m=12):
 rings([(o+z*sin(t),a*cos(t),b*cos(t),w,0) for t in [-1.53+i*3.06/m for i in range(m+1)]],mat,n)
def cord(points,r,w,mat,n=8):
 path=[]
 for i,p in enumerate(points):
  d=points[min(i+1,len(points)-1)]-points[max(0,i-1)]
  if i==0:a,b=basis(d)
  else:
   u=d.normalized()
   a=(a-u*a.dot(u)).normalized();b=u.cross(a)
  path.append((p,r*a,r*b,w,0))
 rings(path,mat,n)
def oval(o,x,y,z,w,mat):
 egg(o,x,y,z,w,mat,14,8)
def pair(a,b,t):
 t=max(0,min(1,t));return {k:v for k,v in [(a,1-t),(b,t)] if v>1e-6}
def rot(t):
 return V((cos(t),sin(t),0)),V((-sin(t),cos(t),0))
# Laminated board. Taper, sidecut, cambered tips, two continuous edge walls.
mark('Deck')
def deck(y):
 t=abs(y)
 width=.132+.01*(t/.65)**2
 if t>.68:width*=math.sqrt(max(.0001,1-((t-.68)/.11)**2))
 return width,.002+.042*max(0,(t-.605)/.185)**2
def top(x,y,h=0):
 width,z=deck(y);return V((width*x,y,z+h))
ys=[-.7898,-.787,-.78,-.77,-.752,-.734,-.71,-.695]+[i*.025 for i in range(-27,28)]+[.695,.71,.734,.752,.77,.78,.787,.7898]
rows=[]
for i,y in enumerate(ys):
 row=[vert(top(x,y,h),'BoardRoot') for x,h in [(-1,0),(1,0),(1,.005),(.985,.018),(-.985,.018),(-1,.005)]]
 if i:
  for j,c in enumerate(['Graphite','Metal','Piping','Shell','Piping','Metal']):
   k=(j+1)%6;face([rows[-1][j],row[j],row[k],rows[-1][k]],c,False)
 rows.append(row)
face(rows[0],'Graphite',False);face(rows[-1][::-1],'Graphite',False)
# Geometric inlay mapped over each physical sidecut segment. Coordinates run nose to tail.
inlays=[
 ('Turquoise',[(0,0),(.104,0),(.17,.31),(.008,.88),(0,.93)]),
 ('Turquoise',[(.139,0),(.153,0),(.196,.233),(.183,.26)]),
 ('Cobalt',[(.026,1),(.27,.038),(.34,0),(.107,1)]),
 ('Turquoise',[(.028,1),(.16,.522),(.151,.594),(.047,1)]),
 ('Tangerine',[(.13,1),(.327,0),(.39,0),(.2,1)]),
 ('Turquoise',[(.32,1),(.418,.56),(.398,.38),(.437,.2),(.475,.35),(.347,1)]),
 ('Turquoise',[(.35,1),(.49,.31),(.437,0),(.50,0),(.554,.263),(.419,1)]),
 ('Tangerine',[(.453,1),(.612,0),(.675,0),(.51,1)]),
 ('Cobalt',[(.545,1),(.702,0),(.794,0),(.613,1)]),
 ('Tangerine',[(.681,1),(.793,0),(.856,0),(.734,.72)]),
 ('Tangerine',[(.753,1),(.791,.63),(.836,.64),(.793,1)]),
 ('Tangerine',[(.806,1),(.843,.647),(.92,.698),(.855,1)]),
 ('Turquoise',[(.788,.625),(.908,0),(.931,0),(.836,.632)]),
 ('Turquoise',[(.861,.592),(.976,.029),(.994,.117),(.924,.462),(1,.43),(1,.712)])]
def clip(p,dist):
 out=[]
 for i,b in enumerate(p):
  a=p[i-1];da,db=dist(*a),dist(*b)
  if (da<0)!=(db<0):
   t=da/(da-db)
   out.append((a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t))
  if db>=0:out.append(b)
 return out
for i,y in enumerate(ys[1:]):
 y0=ys[i]
 a0,z0=deck(y0);a1,z1=deck(y)
 width=lambda v:.982*(a0+(a1-a0)*(v-y0)/(y-y0))
 for idx,(color,poly) in enumerate(inlays):
  p=[((v-.5)*.298,.79-u*1.58) for u,v in poly]
  for f in [lambda x,v:v-y0,lambda x,v:y-v,lambda x,v:width(v)-x,lambda x,v:x+width(v)]:p=clip(p,f)
  if len(p)<3:continue
  ids=[vert((x,v,z0+(z1-z0)*(v-y0)/(y-y0)+.0193+idx*.00006),'BoardRoot') for x,v in p]
  face(ids,color,False)
# Insulated boots, separate sole, toe cap, lace crossings, articulated straps and padded highbacks.
for side,name in [(1,'Left'),(-1,'Right')]:
 mark(name+'Boot')
 w=name+'Binding';o=P[w];a,b=rot(side*(.29 if side>0 else .16))
 def B(x=0,y=0,z=0):return o+a*x+b*y+Z*z
 def cylinder(rows,material):
  rings([(B(x,0,z),a*rx,b*ry,w,0) for z,x,rx,ry in rows],material,24)
 cylinder([(-.012,.022,.15,.075),(.003,.022,.155,.079),(.011,.02,.152,.077)],'Piping')
 cylinder([(.01,.026,.142,.063),(.027,.026,.146,.068),(.04,.026,.145,.067)],'Rubber')
 cylinder([(.038,.027,.145,.068),(.064,.026,.147,.07),(.087,.023,.136,.067),(.112,-.006,.098,.069),(.155,-.016,.079,.068),(.19,-.018,.081,.07),(.22,-.016,.072,.065)],'Graphite')
 for h in [.043,.164,.195]:
  cylinder([(h,-.014 if h>.1 else .025,.081 if h>.1 else .148,.071),(h+.007,-.014 if h>.1 else .025,.081 if h>.1 else .148,.071)],'Storm')
 oval(B(-.107,0,.124),a*.019,b*.08,Z*.128,w,'Graphite')
 for sy in [-1,1]:
  cord([B(-.043,.07*sy,.02),B(-.101,.062*sy,.082),B(-.121,.056*sy,.215)],.009,w,'Piping')
  oval(B(-.067,.073*sy,.061),a*.022,b*.009,Z*.022,w,'Metal')
 for k in range(4):
  z=.106+.019*k;x=.083-.007*k
  for sign in [1,-1]:cord([B(x,-sign*.039,z),B(x-.006,sign*.039,z+.015)],.004,w,'Sunlit')
 for x,h in [(.112,.067),(.026,.113)]:
  cord([B(x-.04,.067*sy,.023+h*(1-sy**2)**.5) for sy in [-1,-.9,-.66,0,.66,.9,1]],.016,w,'Ink')
  oval(B(x-.042,-.07,.075),a*.027,b*.012,Z*.018,w,'Piping')
 # Strap edging, ribbed top line, binding cage and two buckles per boot.
 for sy in [-1,1]:
  cord([B(-.088,.064*sy,.205),B(-.099,.065*sy,.128),B(-.078,.07*sy,.079),B(-.02,.075*sy,.036),B(.035,.074*sy,.033)],.007,w,'Tangerine')
  cord([B(-.104,.067*sy,.17),B(-.055,.078*sy,.105),B(-.049,.08*sy,.056),B(-.095,.07*sy,.056),B(-.104,.067*sy,.17)],.009,w,'Storm')
  for j in range(4):
   oval(B(.056-j*.009,sy*.048,.106+.019*j),a*.007,b*.007,Z*.008,w,'Metal')
 cord([B(-.12,.063*math.cos(t),.212+.018*math.sin(t)) for t in [i*pi/10 for i in range(11)]],.006,w,'Piping')
 cord([B(-.126,-.04,.201),B(-.126,.04,.201)],.009,w,'Rubber')
 for x,h in [(.115,.063),(.044,.107)]:
  for sy in [-1,1]:
   cord([B(x-.067,.073*sy,h-.021),B(x-.032,.073*sy,h-.026),B(x-.026,.073*sy,h+.005),B(x-.062,.073*sy,h+.01),B(x-.067,.073*sy,h-.021)],.004,w,'Sunlit')
# Seamless articulated insulated limbs. Profile rings pass around the joint, never through its center.
def limb(side,name,arm=False):
 start,joint,end=([name+x for x in ('Shoulder','Elbow','Wrist')] if arm else [name+x for x in ('Hip','Knee','Ankle')])
 mark(start)
 v0,v1,v2=[P[k] for k in (start,joint,end)]
 d1=(v1-v0).normalized();d2=(v2-v1).normalized()
 a,b=basis(d1,Y)
 path=[]
 # arc coordinate is in segment units
 profile=([(-.235,.034),(-.2,.059),(-.12,.082),(.02,.091),(.17,.092),(.3,.09),(.43,.087),(.51,.09),(.54,.081),(.68,.087),(.75,.083),(.84,.078),(.91,.084),(1,.077),(1.1,.083),(1.17,.076),(1.26,.085),(1.38,.078),(1.5,.074),(1.59,.08),(1.67,.068),(1.79,.073),(1.84,.06),(1.92,.057),(1.97,.052)] if arm else
 [(-.17,.043),(-.08,.078),(.05,.106),(.22,.126),(.34,.129),(.41,.13),(.49,.127),(.57,.13),(.63,.121),(.72,.127),(.78,.12),(.85,.132),(.91,.115),(1,.122),(1.1,.118),(1.17,.12),(1.23,.123),(1.34,.116),(1.44,.128),(1.5,.113),(1.57,.134),(1.64,.117),(1.72,.122),(1.81,.115),(1.86,.104)])
 for i,(u,r) in enumerate(profile):
  blend=max(0,min(1,(u-.72)/.56))
  center=v0.lerp(v1,u) if u<=1 else v1.lerp(v2,u-1)
  axis=d1.lerp(d2,blend).normalized()
  a=(a-axis*a.dot(axis)).normalized();b=axis.cross(a)
  path.append((center,a*r,b*r*(.96 if arm else .93),pair(start,joint,blend),.035 if u<.25 else .078))
 def color(i,j,t):
  u=profile[i][0]
  if arm:
   if u>1.92:return 'Graphite'
   if u>1.78:return 'Piping'
   if .25<u<.45:return 'Turquoise'
   if .45<u<.52:return 'Azure'
   if 1.08<u<1.62 and cos(t)>.55:return 'Ink'
   return 'Cobalt' if sin(t)<.65 else 'Azure'
  if u>1.81:return 'Ink'
  if .31<u<.74 and j in (5,6):return 'Storm'
  if .4<u<.6 and j==6:return 'Piping'
  if .84<u<1.18 and cos(t)<-.42:return 'Storm'
  return 'Storm' if sin(t)<.72 else 'Cobalt'
 fold(path,color,40,start)
 if arm:
  d=d2;a,b=basis(d,Y)
  oval(v2+d*.052,a*.052,b*.048,d*.093,joint,'Graphite')
  oval(v2+d*.045+a*.044,a*.021,b*.027,d*.054,joint,'Rubber')
  rings([(v2+d*u,a*r,b*r,joint,0) for u,r in [(-.028,.051),(.005,.057),(.016,.056)]],'Ink',18)
  for k in range(4):
   oval(v2+d*.117+b*(k-1.5)*.019,a*.03,b*.013,d*(.039-.003*abs(k-1.5)),joint,'Rubber')
 else:
  d=d1;a,b=basis(d,Y)
  o=v0.lerp(v1,.53)
  outside=V((0,side,0));outside=(outside-d*outside.dot(d)).normalized()
  tangent=outside.cross(d)
  rings([(o+outside*.122+d*t,tangent*r,outside*.017,start,.01) for t,r in [(-.105,.054),(-.096,.074),(.076,.071),(.103,.046)]],'Storm',20)
  cord([o+outside*.142+tangent*t-d*.078 for t in [-.062,0,.062]],.005,start,'Ink')
  cord([o+outside*.14+tangent*.015+d*t for t in [-.071,0,.072]],.006,start,'Piping')
  for off in (-.043,.045):
   cord([o+outside*.138+tangent*off+d*t for t in [-.08,-.04,.02,.08]],.0025,start,'Ink')
  cord([o+outside*.15+tangent*.015+d*.058,o+outside*.158+tangent*.015+d*.093],.005,start,'Metal')
for side,name in [(1,'Left'),(-1,'Right')]:
 limb(side,name);limb(side,name,True)
# Shell jacket. Panels turn with the shoulders. Front and back have different constructions.
mark('Shell')
pel=P['Pelvis'];ch=P['Chest'];neck=P['Neck'];head=P['Head']
def J(t):
 a,b=rot(.48+.35*max(0,min(t,1)))
 return pel.lerp(ch,t),a,b
jacket=[(-.148,.159,.2),(-.128,.168,.22),(-.09,.172,.231),(-.066,.176,.229),(-.028,.177,.228),(.048,.179,.246),(.096,.184,.236),(.17,.17,.23),(.26,.173,.223),(.39,.17,.217),(.47,.18,.222),(.59,.172,.229),(.76,.181,.242),(.87,.183,.251),(.92,.173,.25),(.99,.162,.246),(1.07,.147,.217),(1.13,.126,.177),(1.16,.11,.133)]
row=[]
for u,rx,ry in jacket:
 o,a,b=J(u)
 row.append((o,a*rx,b*ry,pair('Pelvis','Chest',(u-.56)*1.65),.077))
def coat(i,j,t):
 u=jacket[i][0]
 if u<-.117:return 'Graphite'
 if u<-.082:return 'Burnt'
 if u>.74:return 'Cobalt' if u<1.08 else 'Ink'
 if abs(cos(t))<.24:return 'Turquoise' if u<.76 else 'DeepTeal'
 if abs(cos(t))<.33:return 'Ink'
 if j in (0,39):return 'Tangerine'
 if .72<u<.76:return 'Piping'
 return 'Tangerine'
fold(row,coat,72,'body')
o,a,b=J(.99)
rings([(neck+Z*z,a*r,b*(r+.01),'Chest',.035) for z,r in [(-.096,.131),(-.07,.144),(-.039,.129),(-.012,.132),(.012,.127),(.027,.109),(.043,.101)]],lambda i,j,t:'Ink' if i<2 else 'Tangerine')
# Loose nested rim with a low point over the spine, gathered crown, inset lining.
hood=neck-a*.183-Z*.043
rim=[]
folded=[]
for i in range(19):
 h=i/18
 wide=.069+.107*sin(pi*h)**.69
 deep=.027+.074*sin(pi*h)**.75
 dropped=hood+Z*(.223*h-.186)-a*.024*sin(h*4)
 folded.append((dropped,a*deep,b*wide,'Chest',.074))
rings(folded,lambda i,j,t: 'Burnt' if i==1 or (i==13 and cos(t)<0) else 'Tangerine',32)
for i in range(33):
 t=i/32*2-1
 rim.append(hood-a*(.126-.111*t*t)+b*.158*t+Z*(-.099+.116*t*t+.006*sin(7*t)))
cord([pt-Z*.012 for pt in rim],.014,'Chest','Burnt')
cord(rim,.017,'Chest','Tangerine')
cord([pt+Z*.009-a*.014 for pt in rim],.003,'Chest','Sunlit')
for band in range(2):
 cord([hood-a*(.131-.05*t*t)+b*.116*t+Z*(-.054+band*.033+.039*t*t+.01*sin(t*5+band)) for t in [i/10 for i in range(-10,11)]],.009,'Chest','Tangerine')
# helmet and goggle frame. Warm lens, visor, stripe and upper vents.
mark('Helmet')
a,b=rot(pi/2-.34)
def H(x,y,z):return head+a*x+b*y+Z*z
egg(H(0,0,-.027),a*.116,b*.108,Z*.139,'Head','Graphite')
def shell(i,j,t):
 if i==1:return 'Rubber'
 if i<4:return 'Ink'
 if i<6:return 'Shell' if cos(t)<-.56 else 'Ink'
 if i>8:return 'Shell'
 if sin(t)>.46 or sin(t)<-.46:return 'Cobalt'
 return 'Tangerine'
rings([(H(0,0,z),a*rx,b*ry,'Head',0) for z,rx,ry in [
 (-.066,.115,.117),(-.056,.139,.127),(-.033,.145,.13),(-.017,.149,.131),(-.006,.148,.132),(.011,.151,.134),(.032,.153,.136),(.053,.149,.132),(.081,.135,.118),(.108,.107,.094),(.13,.066,.061),(.138,.035,.031),(.141,.006,.006)]],shell,32)
for side in [-1,1]:
 oval(H(-.021,.112*side,-.04),a*.065,b*.021,Z*.064,'Head','Ink')
 oval(H(-.014,.13*side,-.043),a*.037,b*.009,Z*.039,'Head','Shell')
 oval(H(-.023,.126*side,.008),a*.064,b*.008,Z*.018,'Head','Ink')
 oval(H(-.023,.132*side,.008),a*.023,b*.006,Z*.011,'Head','Piping')
 for k in range(3):
  oval(H(-.074+k*.024,.118*side,.056),a*.009,b*.004,Z*.006,'Head','Graphite')
 for i in range(3):
  oval(H(-.061+.047*i,.061*side,.118+.008*(i==1)),a*.016,b*.008,Z*.004,'Head','Graphite')
for z,r,col in [(-.011,.017,'Ink'),(.007,.006,'DeepTeal'),(-.028,.004,'Shell')]:
 cord([H(-.148*cos(t),.133*sin(t),z+.005*cos(2*t)) for t in [j*pi/32 for j in range(-22,23)]],r,'Head',col)
for sy in [-1,1]:
 for i in range(3):
  oval(H(-.129,.039*sy,.04+i*.014),a*.009,b*.02,Z*.004,'Head','Rubber')
cord([H(.151-.066*t*t,t*.123,.034) for t in [k*.1 for k in range(-10,11)]],.012,'Head','Shell')
for dx,rz,col in [(0,.058,'Rubber'),(.008,.051,'Shell'),(.014,.043,'Lens')]:
 rings([(H(.143+dx-.061*f*f,f*.115,-.018+.009*f*f+.009*exp(-32*f*f)),a*.017,-Z*rz*math.sqrt(max(.03,1-.95*f*f)),'Head',0) for f in [k/12 for k in range(-12,13)]],col,12)
# Build one indexed skin. Group weights for sleeves and knees continuously follow adjacent links.
mesh=bpy.data.meshes.new('Supernova•EquipmentAndShell')
mesh.from_pydata(verts,[],faces);mesh.update()
obj=bpy.data.objects.new('Supernova',mesh);C.collection.objects.link(obj)
for mat in colors.values():mesh.materials.append(mat)
for i,p in enumerate(mesh.polygons):
 p.material_index=list(colors).index(shades[i]);p.use_smooth=smooth[i]
bm=bmesh.new();bm.from_mesh(mesh)
bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
bm.normal_update()
for f in bm.faces:
 if f.normal.z<0 and all(not e.is_manifold for e in f.edges) and all(v.index<sections["LeftBoot"] for v in f.verts):f.normal_flip()
bm.to_mesh(mesh);bm.free()
shading=mesh.color_attributes.new(name='ReferenceDetail',type='FLOAT_COLOR',domain='POINT')
for i,entry in enumerate(shading.data):
 shade=fabric.get(i,1.)
 entry.color=(shade,shade,shade,1)
for name in P:
 g=obj.vertex_groups.new(name=name)
 for i,w in enumerate(weights):
  if name in w:g.add([i],w[name],'REPLACE')
obj.parent=rig;obj.modifiers.new('ControlledFabric','ARMATURE').object=rig
rig.data.pose_position='POSE'
C.scene.frame_set(1);C.view_layer.update()
bpy.context.preferences.filepaths.save_version=0
bpy.context.preferences.filepaths.file_preview_type='NONE'
C.scene.render.fps=30
for m in colors.values():
 tree=m.node_tree
 shading=tree.nodes.new('ShaderNodeVertexColor')
 shading.layer_name='ReferenceDetail'
 shading.location=(-670,150)
 mul=tree.nodes.new('ShaderNodeMixRGB');mul.blend_type='MULTIPLY';mul.inputs[0].default_value=1.
 mul.location=(-410,150)
 mul.inputs[1].default_value=m.diffuse_color
 tree.links.new(shading.outputs[0],mul.inputs[2])
 tree.links.new(mul.outputs[0],tree.nodes.get('Principled BSDF').inputs['Base Color'])
bpy.ops.wm.save_as_mainfile(filepath=str(root/'control/Supernova.blend'))
for m in colors.values():
 tree=m.node_tree
 for link in list(tree.nodes.get('Principled BSDF').inputs['Base Color'].links):tree.links.remove(link)
# Rest geometry and armature in GLB. Browser solves bones directly from continuous control.
rig.data.pose_position='REST'
C.view_layer.update()
bpy.ops.export_scene.gltf(filepath=str(root/'control/Supernova.glb'),export_format='GLB',
 export_animations=False,export_skins=True,export_rest_position_armature=True,
 export_yup=True,export_vertex_color='ACTIVE',export_all_vertex_colors=True,export_extras=False,export_materials='EXPORT',export_def_bones=False)
(root/'proof/mesh.json').write_text(json.dumps({'sourceVertices':len(verts),'polygons':len(faces),'sections':sections,
 'materials':list(colors),'bones':len(P),'minWeightSum':min(sum(w.values()) for w in weights),'maxWeightSum':max(sum(w.values()) for w in weights)},indent=2))
