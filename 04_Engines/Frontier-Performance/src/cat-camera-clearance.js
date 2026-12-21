import * as T from 'three';

// The entries follow the animated head and body. The camera pad includes
// its near-plane corners, which can clip first even with the eye outside.
export function createCatCameraClearance(camera){
  const points=[new T.Vector3(),new T.Vector3(),new T.Vector3()];
  const from=new T.Vector3(),offset=new T.Vector3(),motion=new T.Vector3(),normal=new T.Vector3();
  const radii=[.277,.208,.224];
  let rig=null,head=null,body=null,ready=false;
  const pad=()=>{
    const vertical=Math.tan(T.MathUtils.degToRad(camera.fov*.5));
    return camera.near*Math.sqrt(1+vertical*vertical*(1+camera.aspect*camera.aspect))+.026;
  };
  function update(root){
    const visible=root?.children.find(child=>child.visible);
    ready=Boolean(visible);
    if(!visible)return;
    if(visible!==rig){
      rig=visible;
      head=rig.getObjectByName('Head');
      body=rig.getObjectByName('Backbone')??rig.getObjectByName('Spine')??rig;
    }
    (head??body).localToWorld(points[0].set(0,head?.032:.51,head?-.054:-.40));
    body.localToWorld(points[1].set(0,.348,-.128));
    body.localToWorld(points[2].set(0,.348,.173));
  }
  function push(position,previous){
    if(!ready)return false;
    const padding=pad();
    let moved=false;
    for(let pass=0;pass<4;pass++)for(let i=0;i<points.length;i++){
      const center=points[i],r=radii[i]+padding;
      offset.copy(position).sub(center);
      if(offset.lengthSq()>=r*r)continue;
      if(offset.lengthSq()<1e-8)offset.copy(previous).sub(center);
      if(offset.lengthSq()<1e-8)offset.set(0,0,1);
      position.copy(center).addScaledVector(offset.normalize(),r+.001);
      moved=true;
    }
    return moved;
  }
  function sweep(previous,next,velocity){
    if(!ready)return false;
    from.copy(previous);
    const startPushed=push(from,previous);
    if(startPushed)next.add(offset.copy(from).sub(previous));
    const padding=pad();
    let touched=startPushed;
    for(let pass=0;pass<3;pass++){
      motion.copy(next).sub(from);
      const lengthSq=motion.lengthSq();
      if(lengthSq<1e-8)break;
      let first=1,hit=-1;
      for(let i=0;i<points.length;i++){
        offset.copy(from).sub(points[i]);
        const r=radii[i]+padding,dot=offset.dot(motion);
        const discriminant=dot*dot-lengthSq*(offset.lengthSq()-r*r);
        if(discriminant<=0||dot>=0)continue;
        const t=(-dot-Math.sqrt(discriminant))/lengthSq;
        if(t>=0&&t<first){first=t;hit=i;}
      }
      if(hit<0)break;
      touched=true;
      from.addScaledVector(motion,first);
      normal.copy(from).sub(points[hit]).normalize();
      from.addScaledVector(normal,.001);
      motion.multiplyScalar(1-first);
      motion.addScaledVector(normal,-Math.min(0,motion.dot(normal)));
      next.copy(from).add(motion);
      if(velocity)velocity.addScaledVector(normal,-Math.min(0,velocity.dot(normal)));
    }
    return push(next,previous)||touched;
  }
  return {update,push,sweep,
    distance(position){
      return ready?Math.min(...points.map((center,i)=>position.distanceTo(center)-radii[i]-pad())):null;
    }};
}
