import * as T from 'three'
import {rest,V,Q,rad} from './motion.js'
// A single continuous surface net over the union of anatomical fields in the rest frame.
export function body(){
 const keys=Object.keys(rest.nodes),ref=Object.values(rest.nodes)
 const step=.008,nx=100,ny=242,nz=62,m=nx*ny,total=m*nz,origin=[-.396,-.063,-.198]
 const field=new Float32Array(total).fill(1),owner=new Uint8Array(total)
 const loc=(i,j,k)=>V(i*step+origin[0],j*step+origin[1],k*step+origin[2])
 function mass(key,x,y,z,a,b,c,k=.025,tilt=0,side=0){
  const id=keys.indexOf(key),{q,p}=ref[id],v=V(x,y,z).applyQuaternion(q).add(p)
  const mat=new T.Matrix4().makeRotationFromQuaternion(q.clone().multiply(Q().setFromEuler(new T.Euler(tilt*rad,0,side*rad))).invert()).elements
  const r=[a,b,c],min=Math.min(a,b,c),center=v.toArray()
  const extent=center.map((_,i)=>Math.hypot(...r.map((z,j)=>z*mat[i*4+j]))*(1+(k+.012)/min))
  const [x0,y0,z0]=center.map((c,i)=>Math.max(0,Math.floor((c-extent[i]-origin[i])/step)))
  const [x1,y1,z1]=center.map((c,i)=>Math.min([nx,ny,nz][i]-1,Math.ceil((c+extent[i]-origin[i])/step)))
  for(let iz=z0;iz<=z1;iz++)for(let iy=y0;iy<=y1;iy++)for(let ix=x0;ix<=x1;ix++){
   const X=ix*step+origin[0]-v.x,Y=iy*step+origin[1]-v.y,Z=iz*step+origin[2]-v.z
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
 mass('Thorax',0,.078,-.014,.193,.08,.099)

 mass('Cervical',0,.027,.003,.054,.118,.057,.023,7)
 mass('Head',0,.036,-.012,.086,.107,.102,.014)
 mass('Head',0,-.003,.032,.075,.079,.073,.012)
 mass('Head',0,-.05,.061,.052,.04,.049,.013)
 mass('Head',0,-.003,.100,.015,.029,.014,.009,14)
 for(const [s,name] of [[1,'Left'],[-1,'Right']]){
  const add=(key,x,y,z,a,b,c,k,t,r)=>mass(name+key,x*s,y,z,a,b,c,k,t,(r||0)*s)
  mass('Thorax',s*.094,.146,-.033,.121,.031,.064,.023,0,-19*s)
  mass('Thorax',s*.080,.056,.074,.096,.067,.044,.018,5,5*s)
  add('Clavicle',.071,.005,.015,.087,.017,.021,.01,0,3)
  add('Clavicle',.077,-.015,-.028,.109,.044,.052,.025,0,-4)
  mass('Cervical',s*.032,.003,.039,.015,.063,.015,.009,-6,-18*s)
  add('Shoulder',.003,-.035,0,.06,.087,.065,.031)
  add('Shoulder',.002,-.151,-.004,.049,.151,.054,.025)
  add('Shoulder',-.005,-.145,.026,.04,.095,.04,.017)
  add('Elbow',0,.006,-.005,.042,.057,.046,.017)
  add('Elbow',0,-.083,.002,.045,.111,.045,.022)
  add('Elbow',0,-.174,0,.032,.115,.033,.022)
  // One smooth, closed hand envelope. Distal direction is a frame axis.
  add('Wrist',0,-.007,0,.024,.057,.032,.012)
  add('Wrist',0,-.068,0,.026,.070,.048,.015)
  add('Wrist',-.007,-.124,0,.019,.056,.043,.015)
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
  add('Ankle',0,-.034,-.011,.04,.047,.059,.011)
  add('Ankle',0,-.039,.056,.046,.041,.096,.013,9)
  add('Ankle',0,-.054,.129,.055,.029,.069,.012)
  mass('Head',s*.086,.008,-.002,.012,.031,.019,.006)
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
 const armMask=new Float32Array(count),ids=new Uint8Array(count*4),wt=new Float32Array(count*4)
 for(let i=0;i<count;i++){
  const y=smooth[i*3+1]
  armMask[i]=Math.max(0,Math.min(1,(y-1.08)/.15,(1.57-y)/.1))
  const top=used.map((id,j)=>[id,w[i*N+j]]).filter(x=>x[1]>.001).sort((a,b)=>b[1]-a[1]).slice(0,4)
  const sum=top.reduce((a,b)=>a+b[1],0)
  top.forEach(([id,v],j)=>{ids[i*4+j]=id;wt[i*4+j]=v/sum})
 }
 const transforms=keys.map(()=>new T.Matrix4()),dq=keys.map(()=>Q()),dual=keys.map(()=>Q())
 const aux=Q(),sum=Q(),P=V(),U=V(),L=V(),R=V(),q=Q()
 const folds=[],temporary=new Float32Array(smooth.length)
 for(let i=0;i<count;i++){
  const y=smooth[3*i+1],x=Math.abs(smooth[3*i])
  if((y>1.19&&y<1.53&&x>.092)||(y>.82&&y<1.09)||(y>.438&&y<.59))folds.push(i)
 }
 const cuffs={LeftWrist:[],RightWrist:[]}
 for(let i=0;i<count;i++){
  const key=keys[ids[i*4]]
  if(!/Elbow|Wrist/.test(key))continue
  const k=key.replace('Elbow','Wrist'),b=rest.nodes[k]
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
  // Tangential relaxation of local crease bands. Stable connectivity and rest positions.
  if(state.correction>0){
   const s=pos.array
   for(let pass=0;pass<3;pass++){
    for(const i of folds){
     const nb=neighbors[i]
     for(let k=0;k<3;k++){
      let total=0
      for(let j=0;j<nb.length;j++)total+=s[3*nb[j]+k]
      const m=i*3+k
      temporary[m]=s[m]+state.correction*.69*(total/nb.length-s[m])
     }
    }
    for(const i of folds){const m=i*3;s[m]=temporary[m];s[m+1]=temporary[m+1];s[m+2]=temporary[m+2]}
   }
  }
  // Distribute axial rotation along the forearm, retaining a rigid distal frame.
  for(const [key,verts] of Object.entries(cuffs)){
   const wrist=state.nodes[key],elbow=state.nodes[wrist.parent]
   const forearm=U.copy(wrist.p).sub(elbow.p).normalize()
   const contact=state.contacts.find(c=>c.joint===key&&c.result?.locked)
   const twist=state.rolls[key]*rad
   for(const [i,z,fade] of verts){
    P.fromBufferAttribute(pos,i)
    if(twist&&z<-.026){
     const u=Math.min(1,(-z-.026)/.229)
     P.sub(elbow.p).applyAxisAngle(forearm,-twist*u*u*(3-2*u)*.78*fade).add(elbow.p)
    }
    // Flatten only the pad against the active support plane. No mesh substitution.
    if(contact&&z>-.062){
     const d=L.copy(P).sub(contact.point).dot(contact.normal)
     if(d>0)P.addScaledVector(contact.normal,-d)
    }
    if(!state.board&&P.y<0)P.y=0
    pos.setXYZ(i,P.x,P.y,P.z)
   }
  }
  pos.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingBox();return geo
 }
 return {geo,cuffs,deform,count,islands,triangles:tri.length/3}
}
