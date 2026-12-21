// World units. Each footprint is tested in the local axes used by the artwork.
// Working at the paw radius keeps diagonal motion and low frame rates consistent.
const {max,min,abs,hypot,cos,sin,PI}=Math
export const paw=.29,stepUp=.265
const gravity=21
export function terrainFor(m,banks=[]){
 const cells=new Map(),key=(x,z)=>Math.floor(x)*256+Math.floor(z)
 function put(o,kind,x,z,w,d,h,profile){
  const a=o.rotation*PI/180,c=cos(a),s=sin(a),k=o.scale
  const X=o.x+(x*c+z*s)*k,Z=o.z+(z*c-x*s)*k,b=hypot(w,d)*k+.5
  const item={id:o.id,kind,X,Z,c,s,w:w*k,d:d*k,h:h*k,y:m.floor(o.x,o.z),profile,k}
  for(let i=Math.floor(X-b);i<=X+b;i++)for(let j=Math.floor(Z-b);j<=Z+b;j++){
   const n=key(i,j)
   if(!cells.has(n))cells.set(n,[])
   cells.get(n).push(item)
  }
 }
 for(const o of m.objects){
  const rect=(...args)=>put(o,'box',...args)
  const round=(x,z,w,h,p)=>put(o,'oval',x,z,w,w,h,p)
  switch(o.asset){
   case 'tree':case 'blossom':
    round(0,0,.31,3.12);round(0,0,1.63,5.42,'crown');break
   case 'oak':
    round(0,0,1.47,7.6);round(0,1,1.12,3.13);rect(0,1.68,.91,.17,2.05)
    round(.65,0,2.24,3.24,'deck');round(.7,.33,1.53,5.8,'upper')
    round(0,0,2.83,7.8,'oak');break
   case 'dome':case 'glasshouse':
    round(0,0,2.22,2.53,'dome');rect(0,2.2,1.13,.16,2.05);break
   case 'house':case 'mill':
    rect(0,0,1.84,1.5,3.91,'gable');rect(0,1.48,1.08,.11,3.91,'gable')
    rect(1.31,-.55,.26,.28,4.11)
    if(o.asset==='mill')rect(-1.92,1.9,1.19,.26,2.37,'wheel')
    break
   case 'bench':rect(0,0,.81,.35,.54);rect(0,-.34,.78,.065,1.05);break
   case 'table':rect(0,0,.81,.35,.88);break
   case 'bookcase':rect(0,.05,.83,.31,2);break
   case 'sign':rect(0,0,.6,.08,1.1);break
   case 'rock':round(0,0,.4,.49);break
   case 'chest':rect(0,0,.47,.36,.74);break
   case 'pot':round(0,0,.31,.61);break
   case 'lamp':round(0,0,.155,2.01);break
   case 'dial':round(0,0,.35,1.18);break
   case 'hedge':break // Ground foliage is soft cover.
   case 'lily':round(0,0,.31,.19);break
   case 'rug':rect(0,0,2.49,1.49,.054);break
   default:if(o.radius)round(0,0,o.radius,1)
  }
 }
 // Shallow generated stones are stepping surfaces too. Use the same seeded
 // dimensions as the renderer, without blocking the bridge approaches.
 for(const {x,z,width,height,depth} of banks){
  put({x,z,rotation:0,scale:1,id:'bank'},'box',0,0,width*.45,depth*.42,.02+height*.44-m.floor(x,z),'bank')
 }
 const W=m.room?m.W-.42:m.W+3.18,H=m.H+(m.room?.19:5.18),back=m.room?-m.H+.69:-H
 const fringe={kind:'grass',y:-.14}
 for(let z=-m.H;z<=m.H;z++)for(let x=-m.W;x<=m.W;x++)if(m.tile(x,z).kind==='bridge'){
  for(let i of [-1,1])if(m.tile(x+i,z)?.kind==='water'){
   put({x,z,scale:1,rotation:0,id:'rail'+x+','+z+','+i},'box',i*.42,0,.076,.5,.79)
  }
 }
 // Projecting roofs and crowns have a separate lower passage. Only the trunk
 // collides with walkers. Descending from above can land on the leaves.
 const empty=[]
 function surface(x,z,feet=0,r=paw,hit){
  if(abs(x)>W||z<back||z>H)return Infinity
  const tile=m.tile(x,z)||fringe
  if(!tile||tile.walk===false&&tile.kind!=='water')return Infinity
  let top=tile.y,id=null
  for(const p of cells.get(key(x,z))||empty){
   const dx=x-p.X,dz=z-p.Z,u=abs(dx*p.c-dz*p.s),v=abs(dz*p.c+dx*p.s)
   if(u>p.w+r||v>p.d+r)continue
   const l=hypot(u,v)
   if(p.kind==='oval'?l>p.w+r:hypot(max(0,u-p.w),max(0,v-p.d))>r)continue
   let y=p.y+p.h
   switch(p.profile){
    case 'bank':y-=min(.155,(u+v)*.28);break
    case 'gable':y-=u*.696;break
    case 'dome':y+=1.59*p.k*Math.sqrt(max(0,1-(min(1,l/p.w))**2));break
    case 'wheel':y=p.y+p.k*1.16+Math.sqrt(max(0,p.w*p.w-u*u));break
    case 'crown':case 'oak':
     y-=.49*l
     if(feet<y-.24)continue
     break
    case 'deck':if(feet<y-.24)continue;break
    case 'upper':if(feet<y-.24)continue;break
   }
   if(y>top){top=y;id=p.id}
  }
  if(hit)hit.id=id
  return top
 }
 // Walking routes prefer low, dry ground. Water and climbable objects are
 // available to the player even when the normal route is disconnected.
 const spacing=1/3,cache=new Map()
 function node(i,j){
  const key=i*512+j
  if(cache.has(key))return cache.get(key)
  const x=i*spacing,z=j*spacing,y=surface(x,z,0,paw+.025)
  const n={i,j,x,z,y,key,wet:m.tile(x,z)?.kind==='water'}
  cache.set(key,n);return n
 }
 function path(x,z,u,v,reach=.24,player=false,feet=0,others=[]){
  if(!Number.isFinite(u+v))return null
  const distance=n=>hypot(n.x-u,n.z-v),queue=[],seen=new Map()
  function push(n,g,from){
   if(!Number.isFinite(n.y)||g>=(seen.get(n.key)??Infinity))return
   seen.set(n.key,g)
   const score=g+distance(n)
   let a=0,b=queue.length
   while(a<b){const mid=(a+b)>>1;if(queue[mid].score>score)a=mid+1;else b=mid}
   queue.splice(a,0,{n,g,from,score})
  }
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const n=node(Math.round(x/spacing)+i,Math.round(z/spacing)+j)
   const len=hypot(n.x-x,n.z-z)
   if(len>.49||(!player&&(n.wet||abs(n.y-feet)>stepUp)))continue
   if(others.some(({state:f})=>abs(n.y-f.y)<.85&&hypot(n.x-f.x,n.z-f.z)<(player?.77:1.39)&&hypot(n.x-f.x,n.z-f.z)<hypot(x-f.x,z-f.z)))continue
   push(n,len+max(0,n.y-feet)*2)
  }
  while(queue.length){
   const row=queue.pop(),{n,g}=row
   if(g!==seen.get(n.key))continue
   if(distance(n)<=reach){
    const result=[]
    for(let a=row;a;a=a.from)result.push([a.n.x,a.n.z])
    if(reach<.4&&Number.isFinite(surface(u,v)))result.unshift([u,v])
    return result.reverse()
   }
   for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
    const q=node(n.i+a,n.j+b)
    if(!Number.isFinite(q.y))continue
    if(others.some(({state:f})=>abs(q.y-f.y)<.85&&hypot(q.x-f.x,q.z-f.z)<(player?.77:1.39)&&hypot(q.x-f.x,q.z-f.z)<hypot(n.x-f.x,n.z-f.z)))continue
    const mid=surface((n.x+q.x)/2,(n.z+q.z)/2,0,paw+.02)
    if(!Number.isFinite(mid))continue
    const rise=max(0,q.y-n.y,mid-n.y)
    if(!player&&(rise>stepUp||abs(n.y-q.y)>stepUp||q.wet))continue
    push(q,g+hypot(a,b)*spacing*(q.wet?3:1)+(rise>stepUp?2+rise:0),row)
   }
  }
  return null
 }
 return {surface,path}
}
export function locomotion(m,banks){
 const {surface,path}=terrainFor(m,banks)
 let vy=0,buffer=0,grace=0,air=false,boost=false,ground=0
 const support={id:null}
 function settle(p,oldY=0){
  const floor=surface(p.x,p.z,oldY,paw,support)
  if(!Number.isFinite(floor)){
   if(p.x===m.spawn[0]&&p.z===m.spawn[1])throw Error('Invalid arrival '+m.id)
   ;[p.x,p.z]=m.spawn;return settle(p)
  }
  p.support=support.id;p.y=ground=floor;p.jump=0;vy=buffer=grace=0;air=boost=false
 }
 function jump(){buffer=.16}
 function drive(p,dx,dz,dt,speed,automatic,others){
  const len=hypot(dx,dz),n=max(1,Math.ceil(dt/.009))
  const scale=len?min(len,dt*speed)/len/n:0,oldX=p.x,oldZ=p.z
  for(let i=0;i<n;i++){
   const t=dt/n
   if(buffer>0&&(!air||grace>0)){
    vy=7.35;buffer=grace=0;air=boost=true
   }
   buffer-=t;grace-=t
   function attempt(x,z){
    const h=surface(x,z,p.y)
    if(!Number.isFinite(h))return false
    if(h>p.y+stepUp){
     // A jump pressed into a tall face becomes a climbing pounce.
     // The side stays solid all the way up to the landing height.
     if((boost&&vy>0||automatic&&!air)&&h-p.y>vy*vy/(2*gravity)-.06){
      const ahead=surface(x+dx/len*.36,z+dz/len*.36,Infinity)
      const perch=max(surface(x,z,Infinity),Number.isFinite(ahead)?ahead:h)
      vy=Math.sqrt(2*gravity*(perch-p.y+.54));air=true;boost=false
     }
     return false
    }
    for(const a of others){
     const f=a.state
     if(hypot(x-f.x,z-f.z)<.74&&hypot(x-f.x,z-f.z)<hypot(p.x-f.x,p.z-f.z))return false
    }
    p.x=x;p.z=z
    if(h>p.y||!air&&h>=p.y-stepUp)p.y=h
    return true
   }
   const x=p.x+dx*scale,z=p.z+dz*scale
   if(len&&!attempt(x,z)&&dx&&dz&&!attempt(x,p.z))attempt(p.x,z)
   ground=surface(p.x,p.z,p.y,paw,support)
   if(!air&&ground<p.y-stepUp){air=true;grace=.095;vy=0}
   if(air){
    vy-=gravity*t;p.y+=vy*t
    if(p.y<=ground&&vy<=0){p.y=ground;air=boost=false;vy=0}
   }
   p.jump=max(0,p.y-ground);p.support=p.jump<.08?support.id:null
  }
  if(len){
   let d=Math.round(Math.atan2(dx,dz)*4/PI+8)%8
   if(d!==p.dir){p.dir=d;p.turn=.07}
  }
  return hypot(p.x-oldX,p.z-oldZ)>.00001
 }
 return {drive,settle,jump,path,surface,get air(){return air}}
}
