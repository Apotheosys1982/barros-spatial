import * as T from 'three';
import {upperFloor} from './house-layout.js';

export const spiral = {
  x: 1.67, z: 0, radius: 1.29, inner: .17,
  start: 1.12, end: Math.PI * 2, steps: 17,
  opening: {left: .32, right: 3.13, back: -1.17, front: 1.36},
  bridge: {left: 1.87, right: 3.13},
};

export function buildSpiralStair({model, box, stairPanels, base, timber, trim}) {
  const {x,z,radius,inner,start,end,steps}=spiral;
  const at=(angle,r,y)=>new T.Vector3(x+r*Math.cos(angle),y,z+r*Math.sin(angle));
  const riser=(upperFloor-base)/steps;
  const stride=(end-start)/(steps-1);

  box(model,'Spiral stair graphite mast',[.24,upperFloor-base+.92,.24],
    [x,(upperFloor+base+.92)/2,z],trim,{solid:true});
  const handrail=[];
  for(let i=0;i<steps-1;i++){
    const from=start+i*stride, to=from+stride, y=base+(i+1)*riser;
    const shape=new T.Shape();
    shape.moveTo(inner*Math.cos(from),-inner*Math.sin(from));
    shape.lineTo(radius*Math.cos(from),-radius*Math.sin(from));
    shape.absarc(0,0,radius,-from,-to,true);
    shape.lineTo(inner*Math.cos(to),-inner*Math.sin(to));
    shape.absarc(0,0,inner,-to,-from,false);
    shape.closePath();
    const geometry=new T.ExtrudeGeometry(shape,{depth:.085,bevelEnabled:false,curveSegments:6});
    geometry.rotateX(-Math.PI/2);
    const tread=new T.Mesh(geometry,timber);
    tread.name=`Spiral oak tread ${i+1}`;
    tread.position.set(x,y-.085,z);
    tread.castShadow=tread.receiveShadow=true;
    model.add(tread);
    stairPanels.push(tread);

    const center=(from+to)/2;
    box(model,'Spiral stair baluster',[.026,.88,.026],at(center,radius-.014,y+.44).toArray(),trim);
    // Small collision sections follow the curved rim without covering the walk line.
    const rim=at(center,radius+.026,y+.40);
    box(model,'Spiral stair rail guard',[.115,.84,.115],rim.toArray(),trim,{solid:true}).visible=false;
    handrail.push(at(center,radius-.014,y+.88));
  }
  handrail.unshift(at(start,radius-.014,base+riser+.84));
  handrail.push(at(end,radius-.014,upperFloor+.88));
  const rail=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(handrail),72,.024,8),trim);
  rail.name='Spiral stair curved handrail';
  rail.castShadow=true;
  model.add(rail);
}
