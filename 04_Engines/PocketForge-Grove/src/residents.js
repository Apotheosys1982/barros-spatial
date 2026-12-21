// The same radii govern spawn repair, route planning and live steering.
// Depth spacing accounts for the foreshortening in the fixed camera.
import {stepUp} from './traversal.js'
const gap=(x,z,f)=>Math.hypot(x-f.x,(z-f.z)*.78)
export function villageTraffic(actors,player,motor,map){
 function clear(x,z,self){
  return gap(x,z,player)>.89&&actors.every(a=>a.state===self||gap(x,z,a.state)>1.04)
 }
 function place(f,o){
  const fits=(x,z)=>{
   const y=motor.surface(x,z),tile=map.tile(x,z)
   return tile&&tile.kind!=='water'&&Math.abs(y-tile.y)<.24&&clear(x,z,f)
  }
  if(!fits(f.x,f.z)){
   const x=Number.isFinite(f.x)&&map.tile(f.x,f.z)?f.x:o.x,z=Number.isFinite(f.z)&&map.tile(f.x,f.z)?f.z:o.z
   let best=Infinity
   for(let j=-map.H;j<=map.H;j+=.25)for(let i=-map.W;i<=map.W;i+=.25){
    const distance=(i-x)**2+(j-z)**2
    if(distance<best&&fits(i,j)){best=distance;f.x=i;f.z=j}
   }
   if(!Number.isFinite(best))throw Error('No safe standing room for '+o.id)
  }
  f.y=motor.surface(f.x,f.z)
 }
 function route(a){
  const f=a.state
  return motor.path(f.x,f.z,...a.o.schedule[f.i],.46,false,f.y,[...actors.filter(b=>a!==b),{state:player}])||[]
 }
 function travel(a,dt){
  const f=a.state,[x,z]=a.path[0],dx=x-f.x,dz=z-f.z,len=Math.hypot(dx,dz)
  if(len<.04){a.path.shift();return}
  const step=Math.min(len,dt*(a.o.asset==='hare'?1.34:.95))
  const n=Math.ceil(step/.055)
  for(let j=0;j<n;j++){
   const u=f.x+dx/len*step/n,v=f.z+dz/len*step/n,y=motor.surface(u,v)
   if(!clear(u,v,f)||Math.abs(y-f.y)>stepUp){
    f.pose='idle';f.activity='yield';a.path=[];a.retry=.18+actors.indexOf(a)*.19;return
   }
   Object.assign(f,{x:u,z:v,y})
  }
  f.dir=Math.round(Math.atan2(dx,dz)*4/Math.PI+8)%8;f.pose='walk';f.activity='travel'
  if(Math.hypot(x-f.x,z-f.z)<.04)a.path.shift()
 }
 return {place,route,travel}
}
