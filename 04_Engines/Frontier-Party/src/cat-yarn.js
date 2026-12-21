import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export function createCatYarn(parent){
  const toy=new T.Group();
  toy.name='Ball of yarn';
  const wool=new T.MeshStandardMaterial({color:'#a92d6b',roughness:.99});
  const fiber=new T.MeshStandardMaterial({color:'#f06d9b',roughness:.95});
  const sphere=new T.Mesh(new T.SphereGeometry(.091,20,12),wool);
  toy.add(sphere);
  const strands=[];
  for(let i=0;i<9;i++){
    const points=Array.from({length:70},(_,j)=>{
      const t=j/69, a=2*Math.PI*t*2.24+i*1.61;
      const tilt=Math.PI*(.13+.74*t);
      return new T.Vector3(Math.sin(tilt)*Math.cos(a),Math.cos(tilt),Math.sin(tilt)*Math.sin(a))
        .multiplyScalar(.092).applyAxisAngle(new T.Vector3(0,0,1),i*.4);
    });
    strands.push(new T.TubeGeometry(new T.CatmullRomCurve3(points),66,.003,4,false));
  }
  toy.add(new T.Mesh(mergeGeometries(strands),fiber));
  strands.forEach(geometry=>geometry.dispose());
  const strand=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([
    new T.Vector3(0,.014,.02),new T.Vector3(.055,.018,.012),
    new T.Vector3(.114,-.068,.065),new T.Vector3(.18,-.073,.12),
    new T.Vector3(.16,-.069,.18)
  ]),18,.004,5,false),fiber);
  toy.add(strand);
  parent.add(toy);
  let side=0;
  return {
    update(weight,phase){
      const t=phase*12;
      const time=Math.max(0,t-.75);
      const beat=time%1.32;
      const hit=t>.92?Math.pow(Math.sin(Math.PI*beat/1.32),4):0;
      const jitter=hit*Math.sin(time*Math.PI/1.32)*.13;
      side=.03+jitter;
      toy.visible=weight>.025;
      toy.position.set(side,.097+.045*hit,-.56-.10*hit);
      sphere.rotation.set(time*.77,-time*.25,time*.92);
      toy.children[1].rotation.copy(sphere.rotation);
      toy.scale.setScalar(Math.max(.05,weight));
      return {x:side,bat:hit};
    }
  };
}
