// HabitatForge: metre-scale footprints, portable room data and walkability.
const rows=[
 ['Seating',['sofa','Day sofa',2.08,.94,.91],['chair','Armchair',1,.94,.94],['ottoman','Ottoman',.76,.62,.43],['bench','Bench',1.52,.54,.52],['pad','Cushion',.82,.74,.24]],
 ['Beds',['bed','Sleep nook',1.84,1.21,.82],['nest','Woven nest',1.14,1.14,.44],['rest','Raised mat',1.38,.86,.41]],
 ['Lights',['lamp','Reading table',.63,.63,1.16],['floor','Floor lamp',.54,.54,1.74],['pendant','Pendant',.76,.76,.82,'ceiling'],['wall','Wall sconce',.34,.28,.55,'wall'],['lantern','Lantern',.38,.38,.59]],
 ['Storage',['coffee','Coffee table',1.32,.67,.46],['side','Side table',.61,.61,.65],['shelf','Bookshelf',1.46,.42,1.71],['cabinet','Sideboard',1.61,.54,.84]],
 ['Decor',['rug','Woven rug',3.1,2.26,.021,'mat'],['pillow','Floor pillow',.58,.54,.24],['plant','Rubber fig',.8,.8,1.34],['vase','Earthen vase',.39,.39,.64],['print','Hill print',1.12,.07,.78,'wall'],['basket','Basket',.62,.62,.45]],
 ['Play',['toy','Yarn mobile',.72,.72,.79],['perch','Bird perch',1.3,.78,1.59],['tower','Cat tower',1,1,1.36],['arch','Felt tunnel',1.04,1.22,.78]]
]
export const categories=rows.map(([n])=>n)
export const catalog=Object.fromEntries(rows.flatMap(([category,...defs])=>defs.map(([kind,name,w,d,h,layer='floor'])=>[kind,{kind,name,category,w,d,h,layer}])))
export const tones=['#db864d','#3a9987','#edc864','#7864ac','#cb6963','#efdfb3','#436790','#88573e']
export const names=['Cedar Lodge','Fern Retreat','Sunrise Loft','Bluebird Lookout','Maple Lodge','Willow Retreat','Clover Loft','Cloud Lookout','Birch Lodge','Laurel Retreat','Honey Loft','Starling Lookout']
export const roomName=i=>names[i]??'Frontier House'
export const houseIndex=-1
const original=[
 ['lounge','sofa',2.81,3.32,.92,2.26],['table','coffee',1.55,3.18,.46,.73],['console','cabinet',1.56,4.37,1.42,.38],['carpet','rug',1.6,3.28,3.15,2.3],
 ...[-4.85,-3.83].flatMap((x,j)=>[-.24,1.15].map((z,k)=>['chair'+j+k,'chair',x,z,.44,.46]))
]
export const villa=Object.fromEntries(original.map(([id,kind,x,z,w,d])=>[id,{kind,x,z,w,d}]))
export function item(kind,x,z,angle=0,tint=0,id=''){
 return {kind,id,x,z,angle:(angle+4)%4,tint,finish:0,level:.82,on:true}
}
export function defaults(i){
 if(i<0)return original.map(([id,k,x,z])=>({...item(k,x,z,0,0,id),native:true}))
 const alt=i>>2,theme=i%4,f=i%2===0?1:-1,c=[4,1,2,6,2,7,1,3,0,5,4,6][i]
 let a=[]
 const put=(k,x,z,turn=0,t=c)=>a.push(item(k,x*f,z,turn*f,t,'d'+a.length))
 put('rug',0,0,0,c)
 put('pendant',0,-.1,0,5)
 put('print',1.75,3.535,2,c)
 put('wall',-3,3.44,2,c)
 put(['bed','nest','rest','bed'][theme],-3.25,2.41,2,5)
 put('lantern',-1.84,2.47,0,2)
 put(['shelf','cabinet','shelf','perch'][theme],alt===1?3.9:2.68,alt===1?-.73:-2.93,alt===1?-1:0,c)
 put(theme===2?'tower':'toy',3.43,2.24,0,(c+2)%8)
 put('plant',-3.76,-2.81,0,1)
 if(alt===0){
  put('sofa',-1.23,-2.59)
  put('lamp',.46,-2.58)
  put('chair',-3.7,-.27,1,5)
 }else if(alt===1){
  put('sofa',-3.57,-.76,1)
  put('floor',-3.85,.96)
  put('chair',1.68,-2.64,0,5)
  put('bench',-.45,-2.78)
 }else{
  put('sofa',3.53,-.36,-1)
  put('floor',3.79,1.12)
  put('bench',-1.74,-2.88)
  put('chair',-3.6,-.48,1,5)
 }
 if(theme===2)put('arch',1.9,1.86,0,4)
 if(theme===1)put('plant',1.78,2.53,0,0)
 if(theme===3||theme===0)put('side',alt===2?2.29:-2.13,.19,0,0)
 return a
}
export function footprint(p){
 const core=(p.native&&villa[p.id])||catalog[p.kind]
 const w=p.angle%2?core.d:core.w,d=p.angle%2?core.w:core.d
 return [p.x-w/2,p.z-d/2,p.x+w/2,p.z+d/2]
}
const keepHouse=[
 [-3.49,-1.18,-1.01,2.38],[-6.6,-2.65,-5.48,.7],[-5.48,-2.64,-3.14,-1.72],
 [-5.18,.025,-3.5,.895],[-6.6,2.27,-3.89,4.61],[-5.47,1.47,-4.45,2.27],
 [-.85,3.13,.82,4.62],[-2.2,-2.65,-.34,-1.07],[.18,-1.46,3.15,1.53],[-1.06,-1.47,.12,4.62],
 [-5.74,-1.16,-3.49,-.52],[-3.9,1.61,-1,2.32]
]
export function overlap(a,b,pad=0){
 return a[0]<b[2]+pad&&a[2]>b[0]-pad&&a[1]<b[3]+pad&&a[3]>b[1]-pad
}
export function blocking(items){
 return items.filter(p=>catalog[p.kind].layer==='floor').map(footprint)
}
export function bounds(i){return i<0?[-6.54,-2.59,3.33,4.58]:[-4.58,-3.58,4.58,3.58]}
export function constrain(blocks,x,z,r=.25){
 const limit=()=>{x=Math.max(-4.55+r,Math.min(4.55-r,x));z=Math.max(-3.55+r,Math.min(3.55-r,z))}
 for(let j=0;j<3;j++){
  limit()
  for(let [l,t,h,b] of blocks){
   l-=r;t-=r;h+=r;b+=r
   if(x<=l||x>=h||z<=t||z>=b)continue
   const k=Math.min(x-l,z-t,h-x,b-z)
   if(k===x-l)x=l;else if(k===z-t)z=t;else if(k===h-x)x=h;else z=b
  }
 }
 limit()
 return [x,z]
}
// Flood from doorway, cache accessible play and rest anchors for the entire room.
export function routes(items){
 const blocks=blocking(items),spots=[],seen=new Set(),q=[[0,15]],walk=[]
 for(let j=0;j<q.length;j++){
  const [u,v]=q[j],k=u*100+v
  if(seen.has(k)||Math.abs(u)>21||Math.abs(v)>16)continue
  seen.add(k)
  const x=u*.2,z=v*.2
  if(blocks.some(b=>overlap([x,z,x,z],b,.29)))continue
  walk.push({x,z})
  q.push([u,v+1],[u+1,v],[u-1,v],[u,v-1])
 }
 for(const p of items){
  if(!['Play','Beds','Seating','Lights'].includes(catalog[p.kind].category))continue
  const [l,t,r,b]=footprint(p)
  let best,d0=Infinity
  for(const a of walk){
   const d=Math.hypot(Math.max(0,l-a.x,a.x-r),Math.max(0,t-a.z,a.z-b))
   if(d<d0){best=a;d0=d}
  }
  if(d0>1.02||!best)return null
  if(catalog[p.kind].category!=='Lights')spots.push({...best,kind:p.kind,id:p.id})
 }
 return spots
}
const boundary=(a,b)=>a[0]<b[0]||a[1]<b[1]||a[2]>b[2]||a[3]>b[3]
export function validate(i,items){
 if(items.length>48)return 'This space holds 48 pieces'
 const reserved=i<0?keepHouse:[[-.95,1.25,.95,3.6],[-.47,-1.5,.47,1.25]]
 for(let a=0;a<items.length;a++){
  const p=items[a],b=footprint(p),layer=catalog[p.kind].layer
  if(boundary(b,bounds(i)))return 'Keep inside the room'
  if(layer==='wall'){
   if(i<0){
    if(p.angle!==3||Math.abs(b[2]-3.31)>.025||b[1]<1.7||b[3]>4.47)return 'Fit against east lounge wall'
   }else if(Math.abs(b[3]-3.57)>.04||p.angle!==2||b[0]<.9&&b[2]>-.9)return 'Use the solid entry wall'
  }else if(layer!=='ceiling'&&layer!=='mat'&&reserved.some(r=>overlap(b,r)))return 'Keep access and play space open'
  if(i<0&&!p.native&&reserved.some(r=>overlap(b,r)))return 'Keep access and play space open'
  for(let j=0;j<a;j++){
   const other=items[j]
   if(layer===catalog[other.kind].layer&&overlap(b,footprint(other),.008))return 'Needs more room'
  }
 }
 if(i>=0&&!routes(items))return 'Keep a path to the furniture'
 return ''
}
export function readLayout(i,json){
 const data=JSON.parse(json)
 if(![1,2].includes(data.version)||!Array.isArray(data.items)||data.items.length>48)throw Error('Choose a Frontier room file')
 const ids=new Set()
 const items=data.items.map(p=>{
  if(!p||!Object.hasOwn(catalog,p.kind)||typeof p.id!=='string'||!/^[A-Za-z0-9_-]{1,40}$/.test(p.id)||ids.has(p.id)||
     !Number.isFinite(p.x)||!Number.isFinite(p.z)||(p.native&&villa[p.id]?.kind!==p.kind)||p.native&&i>=0||
     !Number.isInteger(p.angle)||Math.abs(p.angle)>4||!tones[p.tint])throw Error('Invalid layout')
  ids.add(p.id)
  return {...item(p.kind,p.x,p.z,p.angle,p.tint,p.id),native:!!p.native,finish:p.finish===1?1:0,on:p.on!==false,level:Number.isFinite(p.level)?Math.max(.1,Math.min(1,p.level)):.82}
 })
 const reason=validate(i,items)
 if(reason)throw Error(reason)
 return items
}
