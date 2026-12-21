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
 const maps=new Map()
 for(const m of world.maps){
  const {id,w,h,tiles,objects}=m
  need(typeof id==='string'&&id&&!maps.has(id),id+' duplicate/missing map')
  need([w,h].every(n=>Number.isInteger(n)&&n>2&&n<=81&&n%2)&&tiles?.length===w*h&&Array.isArray(objects),id+' odd dimensions or tile count')
  const W=w>>1,H=h>>1,index=(x,z)=>(Math.round(z)+H)*w+Math.round(x)+W
  const tile=(x,z)=>Math.abs(Math.round(x))<=W&&Math.abs(Math.round(z))<=H?tiles[index(x,z)]:null
  const byId=new Map(),solids=[]
  for(const [i,t] of tiles.entries())need(t&&surfaces.includes(t.kind)&&Number.isFinite(t.y)&&Math.abs(t.y)<=6,id+' tile '+i+' material/height')
  for(const o of objects){
   const p=id+'/'+o.id
   need(typeof o.id==='string'&&o.id&&!byId.has(o.id)&&Object.hasOwn(catalog,o.asset),p+' missing/duplicate id or unknown asset')
   need([o.x,o.z,o.rotation,o.scale,o.radius].every(Number.isFinite)&&o.radius>=0&&o.scale>=.2&&o.scale<=4&&tile(o.x,o.z),p+' invalid transform or footprint')
   if(o.light!=null)need(Number.isFinite(o.light)&&o.light>=0&&o.light<=10,p+' light 0–10')
   if(o.schedule)need(Array.isArray(o.schedule)&&o.schedule.length&&o.schedule.every(a=>Array.isArray(a)&&tile(...a)),p+' invalid route')
   if(o.label!=null)need(typeof o.label==='string',p+' action label')
   byId.set(o.id,o);if(o.radius>0)solids.push(o)
  }
  const floor=(x,z)=>tile(x,z)?.y??0
  const walk=(x,z,r=.2)=>{
   const t=tile(x,z)
   return !!t&&t.kind!=='water'&&t.walk!==false&&Math.abs(x)<W+.25&&Math.abs(z)<H+.25&&!solids.some(o=>(x-o.x)**2+(z-o.z)**2<(o.radius*o.scale+r)**2)
  }
  need(Array.isArray(m.spawn)&&walk(...m.spawn),id+' blocked spawn')
  const nav=new Map()
  for(let x=-W;x<=W;x++)for(let z=-H;z<=H;z++)if(walk(x,z)){
   const a=[];for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]])if(walk(x+u,z+v)&&walk(x+u/2,z+v/2)&&Math.abs(floor(x,z)-floor(x+u,z+v))<=.36)a.push([x+u,z+v])
   nav.set(pos(x,z),a)
  }
  function path(x,z,u,v,reach=.7){
   let todo=[[Math.round(x),Math.round(z),[]]],seen=new Set()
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
  need(dest&&(!o.arrive||Array.isArray(o.arrive)&&dest.walk(...o.arrive)),m.id+'/'+o.id+' invalid exit or landing')
 }
 return {maps,start:maps.get(world.start)||maps.values().next().value,world}
}
