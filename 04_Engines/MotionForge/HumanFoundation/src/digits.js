// Wrist coordinates in metres. +Z is the thumb side, -Y points along the open hand.
// Each entry has an independent knuckle root, phalanx lengths, radii and base spread.
export const digits=[
 ['Thumb', .035,.026,[.041,.031,.024],[.014,.011,.0095],-48],
 ['Index', .091,.030,[.040,.024,.018],[.010,.0088,.0078],-6],
 ['Middle',.095,.0095,[.044,.026,.019],[.0104,.009,.008],-1],
 ['Ring',  .091,-.011,[.041,.024,.018],[.0096,.0085,.0076],4],
 ['Little',.082,-.030,[.034,.019,.016],[.0087,.0075,.0068],12]
]
export const stages=name=>name==='Thumb'?['CMC','MCP','IP','Tip']:['MCP','PIP','DIP','Tip']
export const digitKey=k=>/^(Left|Right)(Thumb|Index|Middle|Ring|Little)(CMC|MCP|PIP|DIP|IP|Tip)$/.test(k)
export function ranges(k){
 const z=k.endsWith('Tip')?0:k.endsWith('PIP')?105:k.endsWith('DIP')?78:k.endsWith('CMC')?56:k.includes('Thumb')?70:90
 const x=k.endsWith('CMC')?42:k.endsWith('MCP')&&!k.includes('Thumb')?18:0
 return [[-x,x],k.endsWith('CMC')?[-12,70]:[0,0],[k.endsWith('MCP')?-12:0,z]]
}

// A row is [base flexion, middle flexion, tip flexion, spread adjustment, opposition].
// The thumb uses CMC/MCP/IP. Other digits use MCP/PIP/DIP.
const flat=[[6.8,0,0,0],[9,0,0,-4],[8.2,0,0,-1],[9.2,0,0,2],[11.7,0,0,6]]
const edge=[[0,35.5,64.5,29.8,9.8],[10,74,38],[12,83,38],[10,77,34],[6,59,30]]
const fist=[[10.4,40.4,64.3,0,30.6],[72,98,57,6],[73,99,58,1],[74,98,60,-4],[75,97,61,-12]]
export const gestures={
 RelaxedHand:[[9,11,7,11,10],[14,16,8,2],[17,22,10,0],[21,26,14,-2],[24,31,16,-5]],
 OpenHand:[[0,0,0],[-2,0,0,-5],[0,0,0,0],[0,0,0,3],[1,0,0,6]],
 ClosedFist:fist,
 ExtendedIndexFinger:[fist[0],[0,0,0,2],...fist.slice(2)],
 PinchGrip:[[18.6,37.6,3.3,40.6,4],[39,47,24,4],[40,58,38],[48,62,42,-2],[55,66,42,-6]],
 CylindricalGrip:[[0,70,0,6.5,68.3],[23.3,66.2,45.8,6],[28,73.1,50.6,1],[25.8,66.2,46.7,-4],[23.9,33.9,45.2,-12]],
 FlatPalmContact:flat,
 SnowboardEdgeGrip:edge
}
export const handStudy=Object.keys(gestures)
export function buildDigits(side,s,nodes,add,rot,at,options,support,grip){
 const hand=nodes[side+'Hand'],semantic={}
 const g=options.hands?.[side]
 const from=gestures[g?.from||g],to=gestures[g?.to]||from
 const blend=g?.mix??0
 for(const [index,[name,d,z,lengths,,spread]] of digits.entries()){
  const thumb=index===0,keys=stages(name)
  let parent='Hand',q=hand.q.clone(),p=at(hand.p,q,-s*(thumb?.003:.005),.048-d,z)
  const value=j=>from?(from[index][j]||0)*(1-blend)+(to[index][j]||0)*blend:(edge[index][j]||0)*grip+(flat[index][j]||0)*support
  for(let i=0;i<4;i++){
   const k=name+keys[i],id=side+k,edit=options.edits?.[id]||[0,0,0],bounds=ranges(id)
   const controls=[i===0?value(3):0,i===0?value(4):0,i<3?value(i):0]
   const a=bounds.map(([lo,hi],j)=>Math.max(lo,Math.min(hi,controls[j]+(edit[j]||0))))
   semantic[id]=a
   q=q.clone().multiply(rot((i===0?spread:0)+a[0],-s*a[1],-s*a[2]))
   add(k,parent,p,q)
   parent=k
   if(i<3)p=at(p,q,0,-lengths[i],0)
  }
 }
 return semantic
}
// Segment distance in world metres. Adjacent metacarpal roots share the palm.
export function gap(a,b,c,d){
 const u=b.clone().sub(a),v=d.clone().sub(c),w=a.clone().sub(c)
 const A=u.lengthSq(),B=u.dot(v),C=v.lengthSq(),D=u.dot(w),E=v.dot(w)
 const sat=x=>Math.max(0,Math.min(1,x))
 let s=sat((B*E-C*D)/Math.max(A*C-B*B,1e-18))
 const t=sat((B*s+E)/C)
 s=sat((B*t-D)/A)
 return w.addScaledVector(u,s).addScaledVector(v,-t).length()
}
export function clearance(nodes,side){
 const rows=digits.map(([name,,,,radii])=>({name,radii,p:stages(name).map(stage=>nodes[side+name+stage].p)}))
 let minimum=Infinity,pair
 for(let i=0;i<4;i++)for(let j=i+1;j<5;j++){
  const a=rows[i],b=rows[j]
  for(let k=0;k<3;k++)for(let l=0;l<3;l++){
   const start=(x,t)=>t?x.p[t]:x.p[0].clone().lerp(x.p[1],.34)
   const value=gap(start(a,k),a.p[k+1],start(b,l),b.p[l+1])-(a.radii[k]+b.radii[l])*.96
   if(value<minimum){minimum=value;pair=[a.name,k,b.name,l]}
  }
 }
 return {minimum,pair}
}
