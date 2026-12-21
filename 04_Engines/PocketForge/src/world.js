export const catalog={
 oak:['Landmarks',1.56],glasshouse:['Landmarks',2.06],mill:['Landmarks',1.85],dome:['Landmarks',2],house:['Landmarks',1.46],
 lamp:['Lighting',.17],tree:['Garden',.56],blossom:['Garden',.45],flower:['Garden',0],rock:['Garden',.32],lily:['Garden',0],hedge:['Garden',.55],
 bench:['Craft',.61],sign:['Craft',.23],chest:['Craft',.36],pot:['Craft',.29],table:['Craft',.65],bookcase:['Craft',.6],rug:['Craft',0],gate:['Craft',0],star:['Discovery',0],dial:['Discovery',.3],
 tabby:['Characters',0],hare:['Characters',0],otter:['Characters',0],point:['Lighting',0]}
export const surfaces=['grass','path','stone','wood','water','bridge','brick']
export function object(asset,x,z,id,extra={}){return {id,asset,x,z,scale:1,rotation:0,radius:catalog[asset][1],...extra}}
export const pos=(x,z)=>Math.round(x)+','+Math.round(z)
export function compile(world){
 const need=(ok,msg)=>{if(!ok)throw Error('World • '+msg)}
 need(world?.version===1&&world.id&&Array.isArray(world.maps)&&world.maps.length,'version 1, id and maps required')
 const idOK=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,72}$/.test(x)&&!(x in Object.prototype)
 const pair=a=>Array.isArray(a)&&a.length===2&&a.every(Number.isFinite)
 need(idOK(world.id)&&(!world.profile||world.profile==='PixelDiorama'),'invalid id or profile')
 if(world.goals)need(Array.isArray(world.goals)&&world.goals.every(a=>Array.isArray(a)&&a.length>=2&&a.every(x=>typeof x==='string')),'invalid goals')
 if(world.assets)need(Array.isArray(world.assets)&&world.assets.every(a=>Object.hasOwn(catalog,a)),'unknown declared asset')
 const maps=new Map()
 for(const m of world.maps){
  const {id,w,h,tiles,objects}=m
  need(idOK(id)&&!maps.has(id),id+' duplicate/missing map')
  need([w,h].every(n=>Number.isInteger(n)&&n>2&&n<=81&&n%2)&&tiles?.length===w*h&&Array.isArray(objects),id+' odd dimensions or tile count')
  need(typeof m.name==='string'&&m.name.trim()&&['morning','midday','golden','dusk','night','rain'].includes(m.light),id+' missing name or invalid light')
  const W=w>>1,H=h>>1,index=(x,z)=>(Math.round(z)+H)*w+Math.round(x)+W
  const tile=(x,z)=>Math.abs(Math.round(x))<=W&&Math.abs(Math.round(z))<=H?tiles[index(x,z)]:null
  const byId=new Map(),solids=[]
  for(const [i,t] of tiles.entries())need(t&&(t.walk==null||typeof t.walk==='boolean')&&surfaces.includes(t.kind)&&Number.isFinite(t.y)&&Math.abs(t.y)<=6,id+' tile '+i+' material/height')
  for(const o of objects){
   const p=id+'/'+o.id
   need(idOK(o.id)&&o.id!=='player'&&!byId.has(o.id)&&Object.hasOwn(catalog,o.asset),p+' missing/duplicate id or unknown asset')
   need([o.x,o.z,o.rotation,o.scale,o.radius].every(Number.isFinite)&&o.radius>=0&&o.scale>=.2&&o.scale<=4&&tile(o.x,o.z),p+' invalid transform or footprint')
   if(o.light!=null)need(Number.isFinite(o.light)&&o.light>=0&&o.light<=10,p+' light 0–10')
   if(o.schedule)need(Array.isArray(o.schedule)&&o.schedule.length&&o.schedule.every(a=>pair(a)&&tile(...a)),p+' invalid route')
   if(o.label!=null)need(typeof o.label==='string',p+' action label')
   for(let k of ['grant','need','to'])if(o[k]!=null)need(idOK(o[k]),p+' invalid '+k)
   if(o.action)need(['sit','wheel','bell'].includes(o.action)&& (o.action!=='bell'||[0,1,2].includes(o.note)),p+' invalid action or bell index')
   for(let k of ['text','lock','again'])if(o[k]!=null)need(typeof o[k]==='string',p+' invalid '+k)
   byId.set(o.id,o);if(o.radius>0)solids.push(o)
  }
  const floor=(x,z)=>tile(x,z)?.y??0
  const walk=(x,z,r=.2)=>{
   const t=tile(x,z)
   return !!t&&t.kind!=='water'&&t.walk!==false&&Math.abs(x)<W+.25&&Math.abs(z)<H+.25&&!solids.some(o=>(x-o.x)**2+(z-o.z)**2<(o.radius*o.scale+r)**2)
  }
  need(pair(m.spawn)&&walk(...m.spawn),id+' blocked spawn')
  const nav=new Map()
  for(let x=-W;x<=W;x++)for(let z=-H;z<=H;z++)if(walk(x,z)){
   const a=[];for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]])if(walk(x+u,z+v)&&[.2,.4,.5,.6,.8].every(q=>walk(x+u*q,z+v*q))&&Math.abs(floor(x,z)-floor(x+u,z+v))<=.36)a.push([x+u,z+v])
   nav.set(pos(x,z),a)
  }
  function path(x,z,u,v,reach=.7){
   const todo=[],seen=new Set(),i0=Math.round(x),j0=Math.round(z)
   for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
    let i=i0+a,j=j0+b
    if(!nav.has(pos(i,j))||Math.hypot(x-i,z-j)>1.28)continue
    let pass=true
    for(let n=1;n<=8;n++){let u=x+(i-x)*n/8,v=z+(j-z)*n/8;if(!walk(u,v)||Math.abs(floor(u,v)-floor(x,z))>.36)pass=false}
    if(pass)todo.push([i,j,Math.hypot(i-x,j-z)<.035?[]:[[i,j]]])
   }
   todo.sort((a,b)=>Math.hypot(x-a[0],z-a[1])-Math.hypot(x-b[0],z-b[1]))
   for(const [i,j,hops] of todo){
    const k=pos(i,j);if(seen.has(k))continue;seen.add(k)
    if(Math.hypot(i-u,j-v)<=reach&&walk(i,j))return hops
    for(const next of nav.get(k)||[])todo.push([...next,hops.concat([next])])
   }return null
  }
  maps.set(id,{...m,index,tile,floor,byId,walk,nav,path,W,H})
 }
 for(const m of maps.values())for(const o of m.objects)if(o.to){
  const dest=maps.get(o.to)
  need(dest&&(!o.arrive||pair(o.arrive)&&dest.walk(...o.arrive)),m.id+'/'+o.id+' invalid exit or landing')
 }
 if(world.start!=null)need(maps.has(world.start),'unknown start map '+world.start)
 return {maps,start:maps.get(world.start)||maps.values().next().value,world}
}
