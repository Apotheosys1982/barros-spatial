// Segment recessed screen openings from pigmentation contrast. Input bounds
// identify the relevant region, but do not state how many openings to expect.
export function apertures({width:w,height:h,data},poly,green){
 const [x0,y0,,,x1,y1]=poly,k=w/678
 const mask=new Uint8Array(w*h),components=[]
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)mask[y*w+x]=data[(y*w+x)*4+1]<green
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
  const i=y*w+x;if(!mask[i])continue
  const q=[i];mask[i]=0
  let sx=0,sy=0
  for(let j=0;j<q.length;j++){
   const p=q[j];sx+=p%w;sy+=Math.floor(p/w)
   for(const u of [p-w,p+w,p-1,p+1])if(mask[u]){mask[u]=0;q.push(u)}
  }
  if(q.length>22*k*k&&q.length<140*k*k)components.push({x:Math.round(sx/q.length),y:Math.round(sy/q.length),area:q.length})
 }
 // Highlights sometimes separate an opening into adjacent dark fragments.
 const merged=[]
 for(const c of components){
  const a=merged.find(a=>Math.hypot(a.x-c.x,a.y-c.y)<6*k)
  if(!a){merged.push(c);continue}
  for(const dim of ['x','y'])a[dim]=Math.round((a[dim]*a.area+c[dim]*c.area)/(a.area+c.area))
  a.area+=c.area
 }
 return merged
}
