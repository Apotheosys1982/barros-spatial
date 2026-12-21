import * as T from 'three';
// Dimensions measured in the canonical, axis-aligned residence frame.
const bounds=o=>new T.Box3().setFromObject(o,true);
const xyz=b=>[b.min.toArray(),b.max.toArray()];
const center=b=>b.getCenter(new T.Vector3());
export function validateHome(model,radius=.30){
 model.updateMatrixWorld(true);
 const rows=[],swings=[];
 const furniture={
 kitchen:{'Oak kitchen cabinets':'E','Refrigerator':'E','Pantry tower':'E','Prep counter base':'S'},
 dining:{'Dining table top':'W','Dining chair seat':'chair'},
 lounge:{'Lounge walnut sofa base':'W','Lounge coffee table':'W','Reading console':'N'},
 nursery:{'Cat hideaway':'E','Scratch perch':'E'},
 bedroom:{'Oak bed frame':'N','Bedroom wardrobe':'S'},
 powder:{'Powder vanity':'N'},bath:{'Wall-mounted vanity':'S','Shower tray':'S'}
 };
 function record(room,node,b,front,required=.60){
  const c=center(b),dim=b.getSize(new T.Vector3()),dir=new T.Vector3(...front);
  const side=new T.Vector3(dir.z,0,-dir.x),depth=Math.abs(dim.dot(dir));
  const edge=c.clone().addScaledVector(dir,depth/2);
  const anchor=edge.clone().addScaledVector(dir,required/2);
  const clear=new T.Box3().setFromCenterAndSize(anchor,new T.Vector3(Math.abs(dir.x)*required+Math.abs(side.x)*2*radius,1,Math.abs(dir.z)*required+Math.abs(side.z)*2*radius));
  rows.push({room,id:room+'-'+rows.length,object:node.name,world:c.toArray(),yaw:Math.atan2(dir.x,dir.z),dimensions:dim.toArray(),front,rear:dir.negate().toArray(),support:c.y>3?'upper':'ground',anchor:anchor.toArray(),collision:xyz(b),clearance:xyz(clear),required,issues:[]});
 }
 for(const [room,items] of Object.entries(furniture))for(const [name,orientation] of Object.entries(items)){
  const nodes=model.children.filter(o=>o.name===name);
  if(!nodes.length)throw Error('Missing '+name);
  for(const n of nodes){
   const d=orientation==='chair'?(n.position.z<.46?'N':'S'):orientation;
   record(room,n,bounds(n),{N:[0,0,-1],S:[0,0,1],E:[1,0,0],W:[-1,0,0]}[d]);
  }
 }
 for(const p of model.children.filter(n=>n.name==='WC floor pedestal')){
  const near=name=>model.children.find(n=>n.name===name&&n.position.distanceTo(p.position)<1);
  const tank=near('Toilet cistern'),bowl=near('Porcelain bowl'),seat=near('Toilet seat');
  const b=bounds(p).union(bounds(tank)).union(bounds(bowl)).union(bounds(seat));
  const up=p.position.y>3,room=up?'bath':'powder',f=Math.sign(bowl.position.z-tank.position.z);
  record(room,p,b,[0,0,f],.80);
  const r=rows.at(-1),wall=up?.555:2.585;
  r.wallGap=Math.abs(wall-(up?b.max.z:b.min.z));
  r.floorGap=Math.abs(b.min.y-(up?3.1645:.163));
  r.side=minSide(p.position.x,up?-2.645:-3.995);
  if(f!==(up?-1:1)||r.wallGap>.02||r.floorGap>.003||r.side<.45)r.issues.push('support or orientation');
 }
 function minSide(x,east){return Math.min(x+6.555,east-x)}
 const box=a=>new T.Box3(...a.map(p=>new T.Vector3(...p)));
 for(const r of rows){
  const b=box(r.collision),axis=r.front[0]?'x':'z',sign=r.front[0]||r.front[2],side=axis==='x'?'z':'x';
  let gap=Infinity;
  for(const t of rows)if(t!==r&&t.support===r.support){
   const q=box(t.collision);
   if(b.clone().expandByScalar(-.004).intersectsBox(q))r.issues.push('overlap '+t.id);
   if(q.max[side]<=center(b)[side]-radius||q.min[side]>=center(b)[side]+radius)continue;
   const offset=sign>0?q.min[axis]-b.max[axis]:b.min[axis]-q.max[axis];
   if(offset>=0)gap=Math.min(gap,offset);
  }
  // Limit the tested approach by the inside face of each room boundary.
  const [west,east,rear,front]=({
    bath:[-6.555,-2.645,-2.065,.555],powder:[-6.555,-3.995,2.585,4.605],
    bedroom:[-6.555,-2.645,.745,4.355]
  })[r.room]||[-6.555,3.345,-2.605,4.605];
  const roomGap=axis==='z'?(sign>0?front-b.max.z:b.min.z-rear):(sign>0?east-b.max.x:b.min.x-west);
  r.frontGap=gap=Math.min(gap,roomGap);
  if(b.min.x<west-.01||b.max.x>east+.01||b.min.z<rear-.01||b.max.z>front+.01)r.issues.push('containment');
  if(gap<r.required-.001)r.issues.push('approach');
 }
 model.traverse(p=>{
  if(!p.name.endsWith(' door hinge'))return;
  const yaw=p.rotation.y;
  for(const sign of [-1,1]){
   const hits=new Set();
   for(let i=0;i<=18;i++){
    p.rotation.y=yaw+sign*i*Math.PI/36;p.updateMatrixWorld(true);
    const panel=p.children[0],len=panel.geometry.parameters.width;
    for(let k=0;k<=30;k++){
     const point=panel.localToWorld(new T.Vector3((k/30-.5)*len,0,0));
     for(const r of rows)if(box(r.collision).expandByVector(new T.Vector3(.04,0,.04)).containsPoint(new T.Vector3(point.x,r.world[1],point.z))&&Math.abs(r.world[1]-point.y)<1.3)hits.add(r.id)
    }
   }
   swings.push({name:p.name,sign,hits:[...hits]});
  }
  p.rotation.y=yaw;p.updateMatrixWorld(true)
 })
 return {rows,swings}
}
export function debugHome(scene,rows,upper){
 for(const r of rows.filter(r=>(r.support==='upper')===upper)){
  const y=upper?4.92:1.98;
  for(const field of ['collision','clearance']){
   const [a,b]=r[field].map(v=>new T.Vector3(...v));a.y=y;b.y=y+.01;
   scene.add(new T.Box3Helper(new T.Box3(a,b),field==='collision'?0x264c96:r.issues.length?0xff1010:0x00ff83));
  }
  const anchor=new T.Vector3(...r.anchor);anchor.y=y+.04;
  scene.add(new T.ArrowHelper(new T.Vector3(...r.front),new T.Vector3(r.world[0],y+.06,r.world[2]),anchor.distanceTo(new T.Vector3(r.world[0],y+.06,r.world[2])),0xff8900,.15,.15));
  const sphere=new T.Mesh(new T.SphereGeometry(.055),new T.MeshBasicMaterial({color:0xffcc19}));sphere.position.copy(anchor);scene.add(sphere)
 }
}
