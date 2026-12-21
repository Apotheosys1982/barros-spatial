def groom():
 # Crown attachment over hood, then 8 independent flexion spans.
 root=np.array(joints['Tail0'][0])
 rng=random.Random(135)
 points=[];faces=[];colors=[];weights=[]
 N=8;L=.056
 for strand in range(81):
  core=strand==0
  angle=strand*2.4
  R=0 if core else math.sqrt(rng.random())
  fly=strand>=63
  end=1 if core else rng.uniform(.76,1.07)
  tint=rng.choice([0,0,0,1,1,1,2,2,3,4]) if not core else 0
  phase=rng.random()*6.28
  sides=12 if core else (4 if fly else 6)
  for step in range(33):
   frac=step/32;t=frac*end
   r=.014+.045*math.sin(min(1,t)**.84*math.pi)**1.15
   taper=(1-frac**3)**.68
   wave=angle+.7*math.sin(8*t+phase)*t+.36*math.sin(9*t)
   d=R*r*(1.37 if fly else 1)*(.8+.2*taper)
   cx=d*math.cos(wave)+.008*t*math.sin(t*14)
   cy=d*math.sin(wave)*.74
   thickness=max(.00025,taper*(r*.69 if core else .0018 if fly else r*.236))
   for i in range(sides):
    a=2*math.pi*i/sides
    idx=len(points)
    points.append(tuple(root+np.array([cx+thickness*math.cos(a),t*L*N,cy+thickness*.78*math.sin(a)])))
    u=max(0,min(N-1,t*N-.5));k=int(u)
    weights.append({'Tail'+str(k):1-(u-k),'Tail'+str(k+1):u-k})
    if step:
     nexti=idx+1 if i+1<sides else idx+1-sides
     faces.append((idx-sides,idx,nexti,nexti-sides));colors.append(tint)
 o=object3('Ponytail',points,faces)
 for i,col in enumerate([(.042,.011,.005),(.078,.024,.009),(.117,.041,.017),(.167,.062,.021),(.055,.016,.007)]):
  o.data.materials.append(mat('Chestnut '+str(i),col,.56))
 for p,n in zip(o.data.polygons,colors):p.material_index=n
 bind(o,weights)
 b.ops.mesh.primitive_cylinder_add(vertices=24,radius=.025,depth=.035,location=root+np.array([0,.011,0]),rotation=(math.pi/2,0,0))
 o=b.context.object;o.name='Turquoise tie'
 b.ops.object.transform_apply(location=True,rotation=True,scale=True)
 o.data.materials.append(mat('Tie',(.002,.63,.66),.55));rigid(o,'Tail0')
