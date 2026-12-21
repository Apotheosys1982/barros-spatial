// Use the same sampled centerline for the collision slabs as the visible slide.
export function chuteColliders(id,sampleAt,sample,half,floorOffset){
  const solids=[];
  for(let i=0;i<sample;i++){
    const start=sampleAt(Math.max(0,(i-.11)/sample)),end=sampleAt(Math.min(1,(i+1.11)/sample));
    start.y+=floorOffset;end.y+=floorOffset;
    if(start.distanceToSquared(end)<1e-8)continue;
    solids.push({id:id+'/'+i,type:'ramp',start:start.toArray(),end:end.toArray(),half,thickness:.087});
  }
  return solids;
}
