import {BufferAttribute,MathUtils,Quaternion,Vector3} from 'three'

// Query the same two triangles per cell as the visible PlaneGeometry, including
// the bank, the approach to the lip and the coarser spacing near distant ghosts.
export function snowContact(grid,world){
 const p=grid.attributes.position,cols=grid.parameters.widthSegments+1
 const dx=p.getX(57)-p.getX(56)
 const gridFromLocal=new Quaternion(),up=new Vector3(),point=new Vector3(),base=new Vector3()
 const along=new Vector3(),across=new Vector3(),normal=new Vector3(),Y=new Vector3(0,1,0)
 function height(x,z){
  // Solve for the point directly beneath this location in the rider frame.
  point.set(x,0,z).applyQuaternion(gridFromLocal).add(base)
  let h=0
  for(let pass=0;pass<3;pass++){
   const Z=point.z+h*up.z,X=point.x+h*up.x
   let lo=0,hi=grid.userData.lastRow
   while(hi-lo>1){
    const mid=(lo+hi)>>1
    if(p.getZ(mid*cols)>Z)hi=mid
    else lo=mid
   }
   const r=lo*cols,dz=p.getZ(r+cols)-p.getZ(r)
   const skew=p.getX(r+cols)-p.getX(r),v=(Z-p.getZ(r))/dz
   const col=56+(X-p.getX(r+56)-skew*v)/dx,i=MathUtils.clamp(Math.floor(col),0,cols-2)
   const u=col-i,a=r+i,b=a+cols,c=b+1,d=a+1
   const upper=u+v<=1
   const du=upper?p.getY(d)-p.getY(a):p.getY(c)-p.getY(b)
   const dv=upper?p.getY(b)-p.getY(a):p.getY(c)-p.getY(d)
   const surface=upper?p.getY(a)+du*u+dv*v:p.getY(c)+du*(u-1)+dv*(v-1)
   const rate=up.y-du*up.x/dx-(dv-du*skew/dx)*up.z/dz
   if(rate<.25)break
   const delta=(surface-point.y-h*up.y)/rate
   h+=delta
   if(Math.abs(delta)<.00001)break
  }
  return h
 }
 return function settle(swivel,q,frame){
  if(q.railLift)swivel.position.y+=q.railLift
  if(q.height>0)return 0
  if(frame){gridFromLocal.copy(frame.quaternion);base.copy(frame.position)}
  else{gridFromLocal.copy(world.quaternion).invert();base.set(0,0,0)}
  up.copy(Y).applyQuaternion(gridFromLocal)
  const c=Math.cos(q.yaw),s=Math.sin(q.yaw)
  // Fit the loaded rail. A second pass accounts for foreshortening on a bank.
  const rail=.12*Math.tanh(q.edge*5)*(1-(q.lift||0))
  along.set(s,0,-c);across.set(c,0,s)
  let bow=0
  for(let pass=0;pass<2;pass++){
   const x=rail*across.x,z=rail*across.z
   const nose=height(x+.6*along.x,z+.6*along.z),tail=height(x-.6*along.x,z-.6*along.z)
   const middle=height(x,z)
   const right=height(.14*across.x,.14*across.z),left=height(-.14*across.x,-.14*across.z)
   across.y=(right-left)/.28;along.y=(nose-tail)/1.2
   normal.crossVectors(across,along).normalize()
   swivel.quaternion.setFromUnitVectors(Y,normal)
   swivel.position.y=middle-rail*across.y-.003+(q.railLift||0)
   bow=MathUtils.clamp(((nose+tail)*.5-middle)*normal.y,-.065,.065)
   along.set(s,0,-c).applyQuaternion(swivel.quaternion)
   across.set(c,0,s).applyQuaternion(swivel.quaternion)
  }
  return bow
 }
}

// Retain a small radius at the shovel and tail. Unload the board smoothly
// after takeoff. These two relative shapes are shared by all instances, while
// their influences belong to each individual rider.
export const loadFactor=q=>1-MathUtils.smoothstep(q.height,0,.22)
export function prepareDeck(g,id){
 if(g.userData.deckShapes!=null)return
 const atlas=id!=='rig'&&id!=='female'
 if(atlas&&!['G01','G02','P01','P02','P03','P08','P09','P10'].includes(id))return
 const p=g.attributes.position,seat=new BufferAttribute(new Float32Array(3*p.count),3)
 const flex=seat.clone()
 const half=id==='female'?.765:.79
 // Measure the lower envelope of each reconstructed board, ignoring isolated
 // high samples where the boots occlude the deck.
 const floor=Array(33).fill(.2)
 if(atlas)for(let i=0;i<p.count;i++){
  const k=Math.round(p.getZ(i)*20)+16
  if(k>=0&&k<=32)floor[k]=Math.min(floor[k],p.getY(i))
 }
 const profile=floor.map((y,i)=>i===0||i===32?y:
  Math.min(y,(floor[i-1]+floor[i+1])*.5+.004))
 for(let i=0;i<p.count;i++){
  const z=id==='female'?p.getX(i):p.getZ(i),a=Math.abs(z),y=p.getY(i)
  if(y>.31||a>half+.002)continue
  const end=MathUtils.smoothstep(a,half-.17,half)
  const mask=atlas?1-MathUtils.smoothstep(y,.105,.31):1
  if(atlas){
   const t=MathUtils.clamp(z*20+16,0,32),k=Math.min(31,Math.floor(t))
   const bottom=MathUtils.lerp(profile[k],profile[k+1],t-k)
   const base=y-bottom
   // This toeside scan includes a baked-in transverse bend up to the
   // bindings. Ease it out under load without flattening the boot uppers.
   const toeside=id==='G02'
   const scale=toeside?.24+.76*MathUtils.smoothstep(base,.095,.195):1
   const flat=base*MathUtils.lerp(scale,toeside?.18:.34,end)+end*.010
   seat.setY(i,(flat-y)*(toeside&&a>.56?1:mask))
  }else{
   const blend=MathUtils.smoothstep(a,half-.225,half-.065)
   seat.setY(i,-.79*y*blend)
  }
  flex.setY(i,mask*a/.6)
 }
 g.morphTargetsRelative=true
 const targets=g.morphAttributes.position??=[]
 g.userData.deckShapes=targets.length
 targets.push(seat,flex)
 if(atlas){
  // Each scan has its own sidecut. Cache the vertical pivot on the
  // pressure edge, rather than assuming a rectangular 25 cm wide deck.
  const table=g.userData.pivot=[]
  for(let step=-4;step<=4;step++){
   const a=step*.04,dx=Math.sin(a),dy=Math.cos(a)
   const row=[Infinity,Infinity,Infinity]
   for(let i=0;i<p.count;i++){
    const z=p.getZ(i)
    if(Math.abs(z)>.57||p.getY(i)>.1)continue
    const j=Math.floor((z+.6)/.4)
    row[j]=Math.min(row[j],p.getX(i)*dx+(p.getY(i)+seat.getY(i))*dy)
   }
   table.push(-row.sort((a,b)=>a-b)[1])
  }
 }
}
export function pivot(g,angle){
 const table=g.userData.pivot
 if(!table)return .125*Math.abs(Math.sin(angle))
 const t=MathUtils.clamp(angle/.04+4,0,8),k=Math.min(7,Math.floor(t))
 return MathUtils.lerp(table[k],table[k+1],t-k)
}
export function setDeck(model,q,bow){
 const index=model.geometry.userData.deckShapes
 if(index==null)return
 model.morphTargetInfluences[index]=loadFactor(q)
 model.morphTargetInfluences[index+1]=bow||0
}
export function rigDeck(actors,female){
 const boards=actors.filter(o=>female?['Comet • laminated deck','Edge'].includes(o.material.name):o.material.name==='Snowboard')
 for(const m of boards){
  prepareDeck(m.geometry,female?'female':'rig')
  m.updateMorphTargets()
 }
 return (q,bow)=>{for(const m of boards)setDeck(m,q,bow)}
}
