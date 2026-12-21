# Skeleton deliberately separate from the male rider. Quaternius F landmarks in metres.
qref=json.load(open('proof/mannequin.json'))['joints']
joints={}
def joint(n,p,parent=None):joints[n]=(p,parent)
joint('Board',(0,0,0))
joint('Pelvis',(0,.016,.941),'Board')
joint('Spine',(0,.003,1.13),'Pelvis')
joint('Chest',(0,0,1.37),'Spine')
joint('Head',(0,0,1.55),'Chest')
for name,s in [('Left',1),('Right',-1)]:
 joint(name+'Thigh',(s*(qref["thigh_l"][0]+.013),.002,.933),'Pelvis')
 joint(name+'Shin',(s*.152,-.021,.536),name+'Thigh')
 joint(name+'Boot',(s*.194,.045,.128),name+'Shin')
 joint(name+'Shoulder',(s*(qref["upperarm_l"][0]+.009),-.009,1.419),'Chest')
 joint(name+'Elbow',(s*.232,.007,1.153),name+'Shoulder')
 joint(name+'Wrist',(s*.311,-.063,.913),name+'Elbow')
for i in range(8):joint('Tail'+str(i),(0,.099+i*.056,1.606),'Head' if i==0 else 'Tail'+str(i-1))
def make_rig():
 data=b.data.armatures.new('SupernovaFemale001')
 r=b.data.objects.new('SupernovaFemale001',data)
 sc.collection.objects.link(r)
 b.context.view_layer.objects.active=r
 b.ops.object.mode_set(mode='EDIT')
 for name,(point,parent) in joints.items():
  bone=data.edit_bones.new(name)
  if parent:bone.parent=data.edit_bones[parent]
  bone.head=point
  child=next((v for k,(v,t) in joints.items() if t==name and not k.endswith('Thigh') and not k.startswith('Tail')),None)
  bone.tail=child or Vector(point)+Vector((0,.056,0) if name.startswith('Tail') else (0,0,-.129) if name.endswith(('Boot','Wrist')) else (0,0,.14))
  if name=='Board':bone.tail=(.765,0,0)
 b.ops.object.mode_set(mode='OBJECT')
 r.show_in_front=True;data.display_type='STICK'
 return r
def rigid(o,j):
 group=o.vertex_groups.new(name=j);group.add(list(range(len(o.data.vertices))),1,'REPLACE')
 bind(o,None)
def bind(o,weights):
 if weights is not None:
  groups={name:o.vertex_groups.new(name=name) for name in joints}
  for i,row in enumerate(weights):
   total=sum(row.values())
   for k,w in row.items():
    if w>1e-7:groups[k].add([i],w/total,'REPLACE')
 m=o.modifiers.new('Anatomy','ARMATURE');m.object=rig
 o.parent=rig
def ss(a,b,x):
 t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)
def weights(v,connected,cut):
 x,y,z=v;side='Left' if x>0 else 'Right';x=abs(x)
 arm=ss(.117,.207,x)*ss(1.51,1.308,z)
 if z<1.27:arm=ss(.12+.245*(1.27-z),.165+.245*(1.27-z),x)
 if z<.95:arm=ss(.219,.261,x)*ss(.692,.733,z)
 if z<.71:arm=0
 if z<cut:arm=float(connected)
 hd=ss(1.498,1.566,z)*ss(.166,.108,y)
 if z>1.59:hd=1
 chest=ss(1.16,1.357,z)
 spine=ss(.96,1.17,z)
 thigh=ss(.969,.746,z)
 shin=ss(.626,.426,z)
 boot=ss(.318,.229,z)
 fore=ss(1.24,1.083,z)
 wrist=ss(.965,.895,z)
 vals={'Head':hd,'Chest':(1-hd)*chest,'Spine':(1-chest)*spine,'Pelvis':(1-spine)*(1-thigh),side+'Thigh':thigh*(1-shin),side+'Shin':shin*(1-boot),side+'Boot':boot}
 return {**{k:w*(1-arm) for k,w in vals.items()},side+'Shoulder':arm*(1-fore),side+'Elbow':arm*fore*(1-wrist),side+'Wrist':arm*wrist}
