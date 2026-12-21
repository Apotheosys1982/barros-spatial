"""Supernova R2 • editable armature-driven garment, hard shell and board study.
No render calls, image creation or textures. SI metres. +Y downhill, +X across."""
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
 ('Tangerine','ff620c',.68,0),('Sunlit','ff8c22',.6,0),('Burnt','bc3104',.75,0),
 ('Cobalt','064fc3',.72,0),('Azure','117ff2',.64,0),('Ink','06225b',.73,0),
 ('Storm','0b3b91',.7,0),('Turquoise','01e4e9',.65,0),('DeepTeal','0084a5',.56,0),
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
   f=1+wrinkle*(.56*sin(3*t+i*.73)+.28*cos(5*t-i*.57)+.16*sin(7*t+i))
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
 width=.132+.016*(t/.65)**2
 if t>.68:width*=math.sqrt(max(.0001,1-((t-.68)/.11)**2))
 return width,.002+.083*max(0,(t-.605)/.185)**2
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
for side in [-1,1]:
 for i in range(76):
  y=i*.01035
  front=1 if side>0 else -1
  for j in range(12):
   x=-.98+1.96*j/12;dx=1.96/12
   band=y-.066*abs(x-.16*side)
   color='Graphite' if band<.05 else 'Turquoise' if band<.127 else 'Tangerine' if band<.176 else 'Shell' if band<.43 else 'Tangerine' if band<.482 else 'Graphite' if band<.52 else 'Turquoise' if band<.59 else 'Shell' if band<.621 else 'Tangerine' if band<.679 else 'Turquoise'
   if j in [0,11]:color='DeepTeal'
   vs=[vert(top(u,front*v,.0202),'BoardRoot') for u,v in [(x,y),(x+dx,y),(x+dx,y+.01035),(x,y+.01035)]]
   face(vs if side>0 else vs[::-1],color,False)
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
# Seamless articulated insulated limbs. Profile rings pass around the joint, never through its center.
def limb(side,name,arm=False):
 start,joint,end=([name+x for x in ('Shoulder','Elbow','Wrist')] if arm else [name+x for x in ('Hip','Knee','Ankle')])
 mark(start)
 v0,v1,v2=[P[k] for k in (start,joint,end)]
 d1=(v1-v0).normalized();d2=(v2-v1).normalized()
 a,b=basis(d1,Y)
 path=[]
 # arc coordinate is in segment units
 profile=([(-.25,.028),(-.21,.061),(-.12,.088),(.02,.102),(.17,.098),(.3,.09),(.43,.087),(.51,.09),(.54,.081),(.68,.087),(.75,.083),(.84,.078),(.91,.084),(1,.077),(1.1,.083),(1.17,.076),(1.26,.085),(1.38,.078),(1.5,.074),(1.59,.08),(1.67,.068),(1.79,.073),(1.84,.06),(1.92,.057),(1.97,.052)] if arm else
 [(-.17,.061),(-.08,.119),(.05,.14),(.22,.138),(.34,.13),(.41,.136),(.49,.124),(.57,.133),(.63,.122),(.72,.124),(.78,.117),(.85,.133),(.91,.121),(1,.119),(1.1,.126),(1.17,.117),(1.23,.127),(1.34,.117),(1.44,.119),(1.5,.115),(1.57,.121),(1.64,.11),(1.72,.105),(1.81,.102),(1.84,.097)])
 for i,(u,r) in enumerate(profile):
  blend=max(0,min(1,(u-.72)/.56))
  center=v0.lerp(v1,u) if u<=1 else v1.lerp(v2,u-1)
  axis=d1.lerp(d2,blend).normalized()
  a=(a-axis*a.dot(axis)).normalized();b=axis.cross(a)
  path.append((center,a*r,b*r*(.96 if arm else .93),pair(start,joint,blend),.035 if u<.25 else .071))
 def color(i,j,t):
  u=profile[i][0]
  if arm:
   if u>1.85:return 'Graphite'
   if u>1.79:return 'Tangerine'
   if .25<u<.45:return 'Turquoise'
   if .45<u<.52:return 'DeepTeal'
   if 1.08<u<1.62 and cos(t)>.55:return 'Ink'
   return 'Cobalt' if sin(t)<.65 else 'Azure'
  if u>1.81:return 'Ink'
  if .31<u<.74 and j in (4,5,6,7):return 'Ink'
  if .4<u<.6 and j==6:return 'Piping'
  if .84<u<1.18 and cos(t)<-.42:return 'Ink'
  return 'Storm' if sin(t)<.72 else 'Cobalt'
 rings(path,color,24)
 if arm:
  d=d2;a,b=basis(d,Y)
  oval(v2+d*.052,a*.052,b*.048,d*.093,joint,'Graphite')
  oval(v2+d*.045+a*.044,a*.021,b*.027,d*.054,joint,'Rubber')
  rings([(v2+d*u,a*r,b*r,joint,0) for u,r in [(-.028,.051),(.005,.057),(.016,.056)]],'Ink',18)
  for k in range(4):
   oval(v2+d*.117+b*(k-1.5)*.019,a*.03,b*.013,d*(.039-.003*abs(k-1.5)),joint,'Rubber')
 else:
  d=d1;a,b=basis(d,Y)
  o=v0.lerp(v1,.49)
  outside=V((0,side,0));outside=(outside-d*outside.dot(d)).normalized()
  tangent=outside.cross(d)
  oval(o+outside*.118,tangent*.079,outside*.023,d*.103,start,'Ink')
  cord([o+outside*.141+tangent*t-d*.033 for t in [-.055,0,.052]],.005,start,'Piping')
for side,name in [(1,'Left'),(-1,'Right')]:
 limb(side,name);limb(side,name,True)
# Shell jacket. Panels turn with the shoulders. Front and back have different constructions.
mark('Shell')
pel=P['Pelvis'];ch=P['Chest'];neck=P['Neck'];head=P['Head']
def J(t):
 a,b=rot(.48+.35*max(0,min(t,1)))
 return pel.lerp(ch,t),a,b
jacket=[(-.3,.131,.202),(-.26,.166,.235),(-.206,.174,.241),(-.16,.171,.237),(-.06,.181,.243),(.048,.165,.225),(.096,.167,.22),(.17,.155,.214),(.26,.156,.212),(.39,.158,.217),(.47,.167,.222),(.59,.172,.233),(.76,.176,.242),(.87,.177,.249),(.92,.173,.25),(.99,.162,.246),(1.07,.147,.217),(1.13,.126,.177),(1.16,.11,.133)]
row=[]
for u,rx,ry in jacket:
 o,a,b=J(u)
 row.append((o,a*rx,b*ry,pair('Pelvis','Chest',(u-.56)*1.65),.045))
def coat(i,j,t):
 u=jacket[i][0]
 if u<-.23:return 'Graphite'
 if u<-.2:return 'Burnt'
 if u>.92:return 'Cobalt' if u<1.08 else 'Ink'
 if abs(cos(t))<.31:return 'Turquoise' if u<.76 else 'DeepTeal'
 if abs(cos(t))<.46:return 'Ink'
 if j in (0,39):return 'Graphite'
 if .84<u<.92:return 'Piping'
 return 'Tangerine'
rings(row,coat,40)
o,a,b=J(.99)
rings([(neck+Z*z,a*r,b*(r+.01),'Chest',.035) for z,r in [(-.089,.148),(-.045,.161),(.03,.151),(.054,.126)]],'Ink')
# folded hood behind the collar with bound edge
hood=neck-a*.167-Z*.102
egg(hood,a*.118,b*.18,Z*.147,'Chest',lambda i,j,t:'Burnt' if i<4 else 'Tangerine',30,14)
for band,r,col in [(0,.011,'Sunlit'),(-.023,.007,'Burnt')]:
 cord([hood-a*(.108-.045*x*x)+b*(.144*x)+Z*(.023+band+.056*x*x) for x in [i/10 for i in range(-10,11)]],r,'Chest',col)
for side in [-1,1]:
 pts=[]
 for u,rx,ry in jacket[3:13]:
  o,a,b=J(u)
  pts.append(o+a*rx*.72+b*ry*.72*side)
 cord(pts,.0055,'Pelvis','Burnt')
# helmet and goggle frame. Warm lens, visor, stripe and upper vents.
mark('Helmet')
a,b=rot(pi/2-.34)
def H(x,y,z):return head+a*x+b*y+Z*z
egg(H(0,0,-.027),a*.116,b*.108,Z*.139,'Head','Graphite')
def shell(i,j,t):
 if i==1:return 'Rubber'
 if i<4:return 'Shell'
 if i<6:return 'Turquoise' if cos(t)<-.56 else 'Ink'
 if i>10:return 'Piping'
 if sin(t)>.54 or sin(t)<-.54:return 'Cobalt'
 return 'Tangerine'
rings([(H(0,0,z),a*rx,b*ry,'Head',0) for z,rx,ry in [
 (-.066,.115,.117),(-.056,.139,.127),(-.033,.145,.13),(-.017,.149,.131),(-.006,.148,.132),(.011,.151,.134),(.032,.153,.136),(.053,.149,.132),(.081,.135,.118),(.108,.107,.094),(.13,.066,.061),(.138,.035,.031),(.141,.006,.006)]],shell,32)
for side in [-1,1]:
 oval(H(-.021,.112*side,-.04),a*.065,b*.021,Z*.064,'Head','Ink')
 oval(H(-.014,.13*side,-.043),a*.037,b*.009,Z*.039,'Head','Shell')
 oval(H(-.024,.14*side,.014),a*.064,b*.007,Z*.016,'Head','Piping')
 for i in range(3):
  oval(H(-.061+.047*i,.061*side,.118+.008*(i==1)),a*.016,b*.008,Z*.004,'Head','Graphite')
cord([H(.151-.066*t*t,t*.117,.034) for t in [k*.1 for k in range(-10,11)]],.012,'Head','Shell')
for dx,rz,col in [(0,.058,'Rubber'),(.009,.046,'Lens')]:
 rings([(H(.143+dx-.061*f*f,f*.115,-.026+.012*f*f),a*.016,-Z*rz*math.sqrt(max(.03,1-.95*f*f)),'Head',0) for f in [k/12 for k in range(-12,13)]],col,12)
# Build one indexed skin. Group weights for sleeves and knees continuously follow adjacent links.
mesh=bpy.data.meshes.new('Supernova•EquipmentAndShell')
mesh.from_pydata(verts,[],faces);mesh.update()
obj=bpy.data.objects.new('Supernova',mesh);C.collection.objects.link(obj)
for mat in colors.values():mesh.materials.append(mat)
for i,p in enumerate(mesh.polygons):
 p.material_index=list(colors).index(shades[i]);p.use_smooth=smooth[i]
bm=bmesh.new();bm.from_mesh(mesh)
bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
bm.to_mesh(mesh);bm.free()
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
bpy.ops.wm.save_as_mainfile(filepath=str(root/'control/Supernova.blend'))
# Rest geometry and armature in GLB. Browser solves bones directly from continuous control.
rig.data.pose_position='REST'
C.view_layer.update()
bpy.ops.export_scene.gltf(filepath=str(root/'control/Supernova.glb'),export_format='GLB',
 export_animations=False,export_skins=True,export_rest_position_armature=True,
 export_yup=True,export_extras=False,export_materials='EXPORT',export_def_bones=False)
(root/'proof/mesh.json').write_text(json.dumps({'sourceVertices':len(verts),'polygons':len(faces),'sections':sections,
 'materials':list(colors),'bones':len(P),'minWeightSum':min(sum(w.values()) for w in weights),'maxWeightSum':max(sum(w.values()) for w in weights)},indent=2))
