// Search a transient grid around the actor. No world-sized path data retained.
export function route([x,,z],[tx,,tz],blocked,cell=.61,cap=1200){
 const open=[],cost=new Map(),key=(i,j)=>i*10000+j
 const distance=(i,j)=>Math.hypot(x+i*cell-tx,z+j*cell-tz)
 function add(i,j,g,from){
   const k=key(i,j)
   if(g>=(cost.get(k)??Infinity))return
   cost.set(k,g)
   if(from&&blocked(x+i*cell,z+j*cell)){cost.set(k,-1);return}
   const d=distance(i,j),v={i,j,d,from,g,f:g+1.25*d}
   let a=0,b=open.length
   while(a<b){const h=(a+b)>>1;if(open[h].f>v.f)a=h+1;else b=h}
   open.splice(a,0,v)
 }
 add(0,0,0)
 let best=open[0]
 while(open.length&&cap-->0){
   const n=open.pop()
   if(n.d<best.d)best=n
   if(n.d<cell*.8)break
   for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(a||b)add(n.i+a,n.j+b,n.g+cell*(a&&b?1.414:1),n)
 }
 const result=[]
 if(best.d<cell&&!blocked(tx,tz))result.push([tx,0,tz])
 for(let n=best;n.from;n=n.from)result.push([x+n.i*cell,0,z+n.j*cell])
 return {points:result.reverse(),near:best.d<cell*1.65}
}
