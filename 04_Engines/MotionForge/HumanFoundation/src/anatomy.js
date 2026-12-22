import * as T from 'three'
import {rest,V,Q,rad,digits,stages,toes,joints} from './motion.js'
// A single continuous surface net over the union of anatomical fields in the rest frame.
export function body(){
 const keys=Object.keys(rest.nodes),ref=Object.values(rest.nodes)
 // Refine the sampling grid only in the ranges occupied by the spread hands.
 const grid=(n,origin,refine)=>Array.from({length:n},(_,i)=>{
  const x=origin+i*.008,divisions=refine(x)
  return Array.from({length:divisions},(_,j)=>x+.008*j/divisions)
 }).flat()
 const xs=grid(100,-.396,x=>Math.abs(x)>.084&&Math.abs(x)<.205?4:Math.abs(x)>.24&&Math.abs(x)<.383?2:1)
 const ys=grid(242,-.063,y=>y<.06?2:y>.625&&y<.85?2:1),zs=grid(62,-.198,z=>z>-.045&&z<.211?3:1)
 const nx=xs.length,ny=ys.length,nz=zs.length,m=nx*ny,total=m*nz
 const field=new Float32Array(total).fill(1),owner=new Uint8Array(total)
 const value=(a,i)=>a[Math.floor(i)]+(i%1)*(a[Math.ceil(i)]-a[Math.floor(i)])
 const loc=(i,j,k)=>V(value(xs,i),value(ys,j),value(zs,k))
 const grids=[xs,ys,zs]
 const lower=(i,v)=>{const k=grids[i].findIndex(x=>x>=v);return k<0?grids[i].length:Math.max(0,k-1)}
 const upper=(i,v)=>{const k=grids[i].findIndex(x=>x>=v);return k<0?grids[i].length-1:k}
 function mass(key,x,y,z,a,b,c,k=.025,tilt=0,side=0){
  const id=keys.indexOf(key),{q,p}=ref[id],v=V(x,y,z).applyQuaternion(q).add(p)
  const mat=new T.Matrix4().makeRotationFromQuaternion(q.clone().multiply(Q().setFromEuler(new T.Euler(tilt*rad,0,side*rad))).invert()).elements
  const r=[a,b,c],min=Math.min(a,b,c),center=v.toArray()
  const extent=center.map((_,i)=>Math.hypot(...r.map((z,j)=>z*mat[i*4+j]))*(1+(k+.012)/min))
  const [x0,y0,z0]=center.map((c,i)=>lower(i,c-extent[i]))
  const [x1,y1,z1]=center.map((c,i)=>upper(i,c+extent[i]))
  for(let iz=z0;iz<=z1;iz++)for(let iy=y0;iy<=y1;iy++)for(let ix=x0;ix<=x1;ix++){
   const X=xs[ix]-v.x,Y=ys[iy]-v.y,Z=zs[iz]-v.z
   const u=(mat[0]*X+mat[4]*Y+mat[8]*Z)/a,w=(mat[1]*X+mat[5]*Y+mat[9]*Z)/b,l=(mat[2]*X+mat[6]*Y+mat[10]*Z)/c
   const d=(Math.sqrt(u*u+w*w+l*l)-1)*min,index=ix+iy*nx+iz*m,prev=field[index]
   if(d<prev)owner[index]=id
   const f=Math.max(k-Math.abs(prev-d),0)
   field[index]=Math.min(prev,d)-.25*f*f/k
  }
 }
 mass('Pelvis',0,.046,0,.163,.151,.117)
 mass('Lumbar',0,.056,.016,.136,.228,.103,.05)
 mass('Thorax',0,.002,-.001,.176,.178,.116,.038)
 mass('UpperThorax',0,-.022,-.001,.193,.08,.099)

 mass('LowerLumbar',0,0,.003,.135,.086,.102,.018)
 mass('UpperCervical',0,.001,-.008,.049,.062,.049,.009)
 mass('Cervical',0,.027,.003,.054,.118,.057,.023,7)
 mass('Head',0,.036,-.012,.086,.107,.102,.014)
 mass('Head',0,-.003,.032,.075,.079,.073,.012)
 mass('Head',0,-.05,.061,.052,.04,.049,.013)
 mass('Head',0,-.003,.100,.015,.029,.014,.009,14)
 for(const [s,name] of [[1,'Left'],[-1,'Right']]){
  const add=(key,x,y,z,a,b,c,k,t,r)=>mass(name+key,x*s,y,z,a,b,c,k,t,(r||0)*s)
  mass('Thorax',s*.09,.144,-.031,.116,.030,.064,.023,0,-19*s)
  mass('Ribs',s*.080,.013,.053,.096,.067,.044,.018,5,5*s)
  add('Scapula',0,0,-.025,.061,.081,.026,.018)
  add('Clavicle',.060,.002,.011,.075,.014,.017,.012,0,3)
  add('Clavicle',.066,-.022,-.028,.092,.039,.05,.023,0,-4)
  mass('Cervical',s*.032,.003,.039,.015,.063,.015,.009,-6,-18*s)
  add('Shoulder',.003,-.035,0,.059,.090,.062,.020)
  add('Shoulder',.002,-.151,-.004,.049,.151,.054,.025)
  add('Shoulder',-.005,-.145,.026,.04,.095,.04,.017)
  add('Elbow',0,.006,-.005,.042,.057,.046,.017)
  add('Elbow',0,-.083,.002,.045,.111,.045,.022)
  add('Elbow',0,-.174,0,.032,.115,.033,.022)
  add('Wrist',0,-.007,0,.024,.052,.032,.012)
  add('Hand',-.002,-.007,0,.023,.052,.044,.011)
  add('Hand',-.005,-.031,0,.018,.023,.044,.009)
  add('Hand',-.009,-.005,.023,.016,.036,.019,.009,-18)
  // Tapered phalanges share one implicit skin with the palm. Keep joint IDs
  // separate from the field labels so the diffusion never welds adjacent digits.
  for(const [finger,,,,radii] of digits){
   const names=stages(finger).map(stage=>name+finger+stage)
   for(let j=0;j<3;j++){
    const a=rest.nodes[names[j]].p,b=rest.nodes[names[j+1]].p
    const r=radii[j],delta=b.clone().sub(a),len2=delta.lengthSq()
    const lo=a.clone().min(b).addScalar(-r-.005).toArray().map((v,i)=>lower(i,v))
    const hi=a.clone().max(b).addScalar(r+.005).toArray().map((v,i)=>upper(i,v))
    const root=keys.indexOf(name+'Hand')
    for(let iz=lo[2];iz<=hi[2];iz++)for(let iy=lo[1];iy<=hi[1];iy++)for(let ix=lo[0];ix<=hi[0];ix++){
     const x=xs[ix]-a.x,y=ys[iy]-a.y,z=zs[iz]-a.z
     const u=Math.min(1,Math.max(0,(x*delta.x+y*delta.y+z*delta.z)/len2))
     const d=Math.hypot(x-u*delta.x,y-u*delta.y,z-u*delta.z)-r*(1-.095*u)
     const idx=ix+iy*nx+iz*m,prev=field[idx],k=.0035,h=Math.max(0,k-Math.abs(d-prev))
     field[idx]=Math.min(d,prev)-h*h/(4*k)
     if(d<prev)owner[idx]=root
    }
   }
  }
  add('Hip',0,-.052,-.039,.087,.122,.092,.046)
  mass('Pelvis',s*.072,.01,-.058,.093,.101,.073,.024)
  add('Hip',0,-.151,.004,.088,.23,.1,.03)
  add('Hip',.002,-.288,.008,.064,.151,.071,.034)
  add('Knee',0,.009,.002,.054,.078,.058,.024)
  add('Knee',0,-.003,.041,.041,.053,.028,.013)
  add('Knee',.003,-.144,-.022,.057,.153,.061,.023)
  add('Knee',0,-.209,.001,.042,.191,.046,.024)
  add('Knee',0,-.339,-.006,.032,.111,.034,.018)
  add('Ankle',0,.012,0,.036,.065,.041,.014)
  add('Heel',0,0,.011,.04,.047,.059,.011)
  add('Midfoot',0,-.007,.012,.046,.041,.084,.013,9)
  add('Forefoot',0,0,-.003,.058,.027,.050,.009)
  for(const [digit,x,z,lengths,r] of toes){
   let offset=z-.118
   lengths.forEach((l,i)=>{
    add('Forefoot',x,-.026+r,offset+l*.5,r*.91,r,l*.5+r*.88,.0007)
    offset+=l
   })
  }
  mass('Head',s*.086,.008,-.002,.012,.031,.019,.006)
 }
 // Form the axillary recess in the shared bind surface, before extracting
 // connectivity or diffusing skin weights. Keep the chest and arm walls
 // distinct below the fold. Preserve anterior and posterior insertions.
 for(let iz=lower(2,-.105);iz<=upper(2,.108);iz++){
  const z=zs[iz]
  const roof=1.349-3.8*(z+.006)**2
  for(let iy=lower(1,1.13);iy<=upper(1,roof+.012);iy++){
   const depth=roof-ys[iy],center=.16+.109*depth
   const half=.005+.055*Math.max(0,depth)
   for(const sign of [-1,1]){
    const x=sign*center,hi=upper(0,x+half+.012)
    for(let ix=lower(0,x-half-.012);ix<=hi;ix++){
     const idx=ix+iy*nx+iz*m,r=Math.abs(xs[ix]-x)
     const edge=half-Math.hypot(r,Math.min(0,depth))
     const h=Math.max(0,.009-Math.abs(edge-field[idx]))
     field[idx]=Math.max(field[idx],edge)+h*h/.036
     if(depth>0&&Math.abs(xs[ix])>center&&Math.abs(xs[ix])<.24)owner[idx]=keys.indexOf(sign===1?'LeftShoulder':'RightShoulder')
     if(depth>0&&Math.abs(xs[ix])<center&&keys[owner[idx]].endsWith('Shoulder'))owner[idx]=keys.indexOf('Thorax')
    }
   }
  }
 }
 const stride=[1,nx,m],vox=new Int32Array(total).fill(-1),tri=[],coords=[],labels=[],neighbors=[]
 const offs=[0,1,nx,nx+1,m,m+1,m+nx,m+nx+1]
 let islands=0
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){
  const ix=i+j*nx+k*m
  let mask=0
  for(let b=0;b<8;b++)if(field[ix+offs[b]]<0)mask|=1<<b
  if(mask===0||mask===255)continue
  let a=0,b=0,c=0,n=0
  for(let l=0;l<8;l++)for(let e=0;e<3;e++){
   if(l&(1<<e))continue
   const o=ix+offs[l],f=field[o],g=field[o+stride[e]]
   if((f<0)===(g<0))continue
   const t=f/(f-g)
   a+=(l&1)+(e===0?t:0);b+=((l>>1)&1)+(e===1?t:0);c+=(l>>2)+(e===2?t:0);n++
  }
  const idx=labels.length;vox[ix]=idx
  coords.push(...loc(i+a/n,j+b/n,k+c/n).toArray());labels.push(owner[ix]);neighbors.push([])
  for(let e=0;e<3;e++){
   if((field[ix]<0)===(field[ix+stride[e]]<0))continue
   let u=stride[(e+1)%3],v=stride[(e+2)%3]
   if(field[ix]>0)[u,v]=[v,u]
   const a=vox[ix-u],b=vox[ix-u-v],c=vox[ix-v]
   if(Math.min(a,b,c)<0)throw Error('Surface escaped field')
   tri.push(idx,a,c,c,a,b)
   for(const [x,y] of [[idx,a],[idx,c],[a,b],[b,c]]){neighbors[x].push(y);neighbors[y].push(x)}
  }
 }
 const count=labels.length,seen=new Uint8Array(count)
 for(let i=0;i<count;i++)if(!seen[i]){
  islands++;const stack=[i];seen[i]=1
  while(stack.length)for(const j of neighbors[stack.pop()])if(!seen[j]){stack.push(j);seen[j]=1}
 }
 // Diffuse influence labels locally along the skin, never between adjacent unconnected limbs.
 const used=[...new Set(labels)],N=used.length
 let w=new Float32Array(count*N),tmp=w.slice()
 labels.forEach((l,i)=>w[i*N+used.indexOf(l)]=1)
 const smooth=Float32Array.from(coords),buffer=smooth.slice()
 for(let t=0;t<32;t++){
  for(let i=0;i<count;i++){
   const nb=neighbors[i],f=1/(nb.length+1)
   const d=i*N
   for(let j=0;j<N;j++)tmp[d+j]=w[d+j]
   for(const k of nb)for(let j=0;j<N;j++)tmp[d+j]+=w[k*N+j]
   for(let j=0;j<N;j++)tmp[d+j]*=f
   if(t<4)for(let j=0;j<3;j++){
    let x=0
    for(const k of nb)x+=smooth[k*3+j]
    buffer[i*3+j]=smooth[i*3+j]*.48+x/nb.length*.52
   }
  }
  if(t<4)smooth.set(buffer)
  ;[w,tmp]=[tmp,w]
 }
 const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(smooth.slice(),3)
 geo.setAttribute('position',pos);geo.setIndex(tri)
 const chains={}
 for(const side of ['Left','Right'])chains[side]=digits.map(([name,,,lengths],j)=>{
  const ids=stages(name).map(stage=>keys.indexOf(side+name+stage)),base=ref[ids[0]]
  return {ids,p:base.p,axis:V(0,-1,0).applyQuaternion(base.q),lengths,thumb:j===0}
 })
 const region=new Int16Array(count).fill(-1)
 const armMask=new Float32Array(count),ids=new Uint8Array(count*4),wt=new Float32Array(count*4)
 for(let i=0;i<count;i++){
  const y=smooth[i*3+1]
  armMask[i]=Math.max(0,Math.min(1,(y-1.08)/.15,(1.57-y)/.1))
  const top=used.map((id,j)=>[id,w[i*N+j]]).filter(x=>x[1]>.001).sort((a,b)=>b[1]-a[1]).slice(0,4)
  const sum=top.reduce((a,b)=>a+b[1],0)
  top.forEach(([id,v],j)=>{ids[i*4+j]=id;wt[i*4+j]=v/sum})
 }
 // Skin each digit along its own centerline with smooth overlaps at knuckles.
 const probe=V(),ease=(x,r)=>{const t=Math.max(0,Math.min(1,.5+.5*x/r));return t*t*(3-2*t)}
 for(let i=0;i<count;i++){
  const k=keys[ids[4*i]]
  if(!k.endsWith('Hand'))continue
  let score=Infinity,choice,h
  for(const a of chains[k.slice(0,-4)]){
   const v=probe.fromArray(smooth,i*3).sub(a.p),u=v.dot(a.axis)
   const dist=v.addScaledVector(a.axis,-Math.max(0,u)).length()-(a.thumb?.002:0)
   if(dist<score){score=dist;choice=a;h=u}
  }
  const {ids:chain,lengths,thumb}=choice
  if(h<-(thumb?.014:.012)||score>(thumb?.022:.019))continue
  const base=keys.indexOf(k),j=4*i
  const flex=thumb?ease(h-.007,.018)*ease(.021-score,.009):ease(h,.012)
  const mid=ease(h-lengths[0],.009),last=ease(h-lengths[0]-lengths[1],.007)
  const weights=[[base,1-flex],[chain[0],flex*(1-mid)],[chain[1],flex*(mid-last)],[chain[2],flex*last]].sort((a,b)=>b[1]-a[1])
  weights.forEach(([n,v],q)=>{ids[j+q]=n;wt[j+q]=v})
  if(h>0)region[i]=chain[0]
 }
 // Relax influence gradients across the thenar eminence and the finger webs.
 // Follow surface neighbors so close fingers do not acquire each other's weights.
 const web=[]
 for(let i=0;i<count;i++)if(/Hand|Thumb|Middle|Index|Ring|Little/.test(keys[ids[4*i]]))web.push(i)
 for(let n=0;n<5;n++){
  const oldId=ids.slice(),oldWt=wt.slice()
  for(const i of web){
   const blend=new Map()
   for(const j of [i,...neighbors[i]])for(let k=j*4;k<j*4+4&&oldWt[k]>0;k++){
    const id=oldId[k]
    blend.set(id,(blend.get(id)||0)+oldWt[k]*(i===j?2:1))
   }
   const rank=[...blend].sort((a,b)=>b[1]-a[1]).slice(0,4),total=rank.reduce((v,r)=>v+r[1],0)
   wt.fill(0,i*4,i*4+4)
   rank.forEach(([id,v],k)=>{ids[4*i+k]=id;wt[4*i+k]=v/total})
  }
 }
 // Independent toe skin. Separate the surface branches distal to the metatarsal pad.
 for(let i=0;i<count;i++){
  if(smooth[3*i+1]>.065||smooth[3*i+2]<.109)continue
  const side=smooth[3*i]>0?'Left':'Right'
  const x=Math.abs(smooth[3*i])-.144
  const [name,,z,l]=toes.reduce((a,b)=>Math.abs(x-a[1])<Math.abs(x-b[1])?a:b)
  const t=smooth[3*i+2]-z
  if(t<-.016)continue
  const chain=[side+'Forefoot',...joints(name).slice(0,-1).map(k=>side+name+k)]
  const b=ease(t,.016),c=ease(t-l[0],.008),d=l.length>2?ease(t-l[0]-l[1],.006):0
  const weights=[1-b,b-c,c-d,d]
  wt.fill(0,i*4,i*4+4)
  chain.map((k,j)=>[keys.indexOf(k),weights[j]]).sort((a,b)=>b[1]-a[1]).forEach(([id,v],j)=>{ids[4*i+j]=id;wt[4*i+j]=v})
 }
 // Blend a deltoid frame between the collar and upper arm around the
 // shoulder pivot. Its rotation follows the arm without collapsing the cap.
 const caps=['Left','Right'].map((side,j)=>{
  const shoulder=keys.indexOf(side+'Shoulder'),clavicle=keys.indexOf(side+'Clavicle')
  const origin=ref[shoulder].p,sign=j?-1:1,indices=[]
  for(let i=0;i<count;i++){
   const point=V().fromArray(smooth,i*3).sub(origin)
   const x=point.x*sign,y=point.y,z=point.z
   if(x<-.105||y<-.142||y>.106||Math.abs(z)>.122)continue
   const influence=ease(x+.049,.053)*ease(y+.091,.049)*ease(.088-Math.abs(z),.041)
   if(!influence)continue
   const amount=.085+.27*ease(x-.007,.052)+.645*ease(-y-.034,.055)
   indices.push([i,influence,amount])
  }
  return {shoulder,clavicle,origin,indices}
 })
 const transforms=keys.map(()=>new T.Matrix4()),dq=keys.map(()=>Q()),dual=keys.map(()=>Q())
 const aux=Q(),sum=Q(),P=V(),U=V(),L=V(),R=V(),q=Q()
 const folds=[],temporary=new Float32Array(smooth.length)
 for(let i=0;i<count;i++){
  const y=smooth[3*i+1],x=Math.abs(smooth[3*i])
  if((y>1.19&&y<1.53&&x>.092)||(y>.82&&y<1.09)||(y>.438&&y<.59))folds.push(i)
 }
 const deltoid=folds.filter(i=>smooth[3*i+1]>1.234&&Math.abs(smooth[3*i])>.094)
 const cuffs={LeftWrist:[],RightWrist:[]}
 for(let i=0;i<count;i++){
  const key=keys[ids[i*4]]
  if(!/Elbow|Wrist|Hand|Thumb|Index|Middle|Ring|Little/.test(key))continue
  const k=key.startsWith('Left')?'LeftWrist':'RightWrist',b=rest.nodes[k]
  const z=-P.fromArray(smooth,i*3).sub(b.p).applyQuaternion(q.copy(b.q).invert()).y
  if(z>-.255){
   const ramp=Math.max(0,Math.min(1,(z+.255)/.090))
   cuffs[k].push([i,z,ramp*ramp*(3-2*ramp)])
  }
 }
 function deform(state){
  keys.forEach((k,i)=>{
   const a=state.nodes[k],b=ref[i]
   dq[i].copy(a.q).multiply(b.q.clone().invert())

   transforms[i].makeRotationFromQuaternion(dq[i]).setPosition(U.copy(b.p).applyQuaternion(dq[i]).negate().add(a.p))
   dual[i].set(.5*U.x,.5*U.y,.5*U.z,0).multiply(dq[i])
  })
  for(let i=0;i<count;i++){
   P.fromArray(smooth,3*i);L.set(0,0,0)
   const d=4*i,id=ids[d]
   if(!wt[d+1])L.copy(P).applyMatrix4(transforms[id])
   else {
    q.set(0,0,0,0);sum.set(0,0,0,0)
    for(let j=d;j<d+4&&wt[j]>0;j++){
     const idx=ids[j],f=wt[j],r=dq[idx],a=f*(dq[id].dot(r)<0?-1:1)
     L.addScaledVector(U.copy(P).applyMatrix4(transforms[idx]),f)
     const u=dual[idx];sum.x+=a*u.x;sum.y+=a*u.y;sum.z+=a*u.z;sum.w+=a*u.w
     q.x+=a*r.x;q.y+=a*r.y;q.z+=a*r.z;q.w+=a*r.w
    }
    // Normalized dual-quaternion rigid blend. Dual times conjugate gives translation.
    const factor=2/q.lengthSq()
    sum.multiply(aux.copy(q).conjugate())
    R.copy(P).applyQuaternion(q.normalize()).addScaledVector(U.set(sum.x,sum.y,sum.z),factor)
    L.lerp(R,state.correction*(1-.87*armMask[i]))
   }
   pos.setXYZ(i,L.x,L.y,L.z)
  }
  for(const {shoulder,clavicle,origin,indices} of caps){
   const a=dq[clavicle],b=dq[shoulder],pivot=state.nodes[keys[shoulder]].p
   // Use the raised upper arm's axis to carry the pectoral insertion up
   // and into the deltoid, from both frontal and lateral raises.
   const dir=V(0,-1,0).applyQuaternion(state.nodes[keys[shoulder]].q).applyQuaternion(state.nodes.Thorax.q.clone().invert())
   const lift=ease(dir.y-.32,.63)
   const weight=ease(Math.abs(a.dot(b))-.055,.055)*Math.min(.41,state.correction)
   const sign=origin.x>0?1:-1
   const rise=V(sign*.012,.034,.013).applyQuaternion(state.nodes.Thorax.q).multiplyScalar(lift)
   for(const [i,influence,amount] of indices){
    q.copy(a).slerp(b,amount)
    P.fromArray(smooth,3*i).sub(origin).applyQuaternion(q).add(pivot)
    P.addScaledVector(rise,(1-amount)*ease(smooth[3*i+2]+.06,.06))
    L.fromArray(pos.array,3*i).lerp(P,influence*weight)
    pos.setXYZ(i,L.x,L.y,L.z)
   }
  }
  // Tangential relaxation of local crease bands. Stable connectivity and rest positions.
  if(state.correction>0){
   const s=pos.array
   for(let pass=0;pass<9;pass++){
    const zone=pass<3?folds:deltoid
    for(const i of zone){
     const nb=neighbors[i]
     for(let k=0;k<3;k++){
      let total=0
      for(let j=0;j<nb.length;j++)total+=s[3*nb[j]+k]
      const m=i*3+k
      temporary[m]=s[m]+(pass<3?state.correction*.69:.74)*(total/nb.length-s[m])
     }
    }
    for(const i of zone){const m=i*3;s[m]=temporary[m];s[m+1]=temporary[m+1];s[m+2]=temporary[m+2]}
   }
  }
  // Distribute axial rotation along the forearm, retaining a rigid distal frame.
  for(const [key,verts] of Object.entries(cuffs)){
   const wrist=state.nodes[key],elbow=state.nodes[wrist.parent]
   const forearm=U.copy(wrist.p).sub(elbow.p).normalize()
   const contact=state.contacts.find(c=>c.joint===key&&c.result?.locked)
   const study=state.grasps[key.slice(0,-5)]
   const twist=state.rolls[key]*rad
   for(const [i,z,fade] of verts){
    P.fromBufferAttribute(pos,i)
    if(twist&&z<-.026){
     const u=Math.min(1,(-z-.026)/.229)
     P.sub(elbow.p).applyAxisAngle(forearm,-twist*u*u*(3-2*u)*.78*fade).add(elbow.p)
    }
    // Flatten only the pad against the active support plane. No mesh substitution.
    if(study?.surface==='cylinder'&&z>0){
     const radial=L.copy(P).sub(study.center).projectOnPlane(study.axis)
     const d=radial.length()
     if(d>0&&d<study.radius)P.addScaledVector(radial,study.radius/d-1)
    }
    if(contact&&region[i]>=0&&z>0){
     // Keep all digits touching on a solved grasp. Conform soft tissue only
     // within the measured pad tolerance. Never pull a released digit back.
     const digit=keys[region[i]].replace(/^(Left|Right)|(?:CMC|MCP)$/g,'')
     if(contact.digits[digit]?.engaged){
      const d=L.copy(P).sub(contact.point).dot(contact.normal),y=L.dot(contact.distal)
      if(contact.kind==='support'&&d<0&&d>-.004){
       P.addScaledVector(contact.normal,Math.min(-d,.0006)*Math.min(1,(.004+d)/.002))
      }else if(contact.kind==='grip'&&d>.003){
       const top=digit==='Thumb',gap=top?-y:y-.012
       if(gap>0&&gap<.011){
        const t=Math.min(1,(.011-gap)/.007)
        P.addScaledVector(contact.distal,(top?1:-1)*Math.min(.0035,gap)*t*t*(3-2*t))
       }
      }
     }
    }
    if(contact&&z>-.062){
     const d=L.copy(P).sub(contact.point).dot(contact.normal)
     if(contact.kind==='support'){
      if(d>0)P.addScaledVector(contact.normal,-d)
     }else if(d>0){
      // Allow a grip around the underside and over the top of the board.
      const y=L.dot(contact.distal)
      if(y>=0&&y<.012){
       if(d<=Math.min(y,.012-y))P.addScaledVector(contact.normal,-d)
       else P.addScaledVector(contact.distal,y<.006?-y:.012-y)
      }
     }
    }
    if(!state.board&&P.y<0)P.y=0
    pos.setXYZ(i,P.x,P.y,P.z)
   }
  }
  // Model compliant pads only within 6 mm. Leave larger intersections measurable.
  if(!state.board)for(let i=1;i<pos.array.length;i+=3){
   const y=pos.array[i]; if(y<0&&y>-.012)pos.array[i]=y*Math.max(0,(-y-.006)/.006)
  }
  pos.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingBox();return geo
 }
 return {geo,ids,wt,region,keys,cuffs,deform,count,islands,triangles:tri.length/3}
}
