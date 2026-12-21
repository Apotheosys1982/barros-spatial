import {treeSites} from './critters-habitat.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {seeded} from './config.js';
import {disposeTree} from './resources.js';

const standard = (color, extras={}) => new T.MeshStandardMaterial({color,roughness:.92,...extras});

function fir() {
  const levels=[];
  for(let i=0;i<5;i++){
    const crown=new T.ConeGeometry(1.38-i*.20,2.55-i*.23,9,2);
    crown.rotateY(i*.43).translate(.08*Math.sin(i),2.54+i*.76,.09*Math.cos(i));
    levels.push(crown);
  }
  const canopy=mergeGeometries(levels);
  levels.forEach(item=>item.dispose());
  return [
    {geometry:new T.CylinderGeometry(.12,.23,2.55,7).translate(0,1.26,0),material:standard('#73604c')},
    {geometry:canopy,material:standard('#315743',{flatShading:true}),tint:true},
  ];
}

function aspen() {
  const crowns=[];
  const clusters=[[0,4.5,-.1,1.55],[-.91,3.7,-.4,.93],[.88,4.1,.33,.98],
    [-.22,4.65,.89,1.03],[.33,5.56,-.5,.91],[0,3.55,.33,.76]];
  for(const [x,y,z,r] of clusters) crowns.push(new T.IcosahedronGeometry(r,1).scale(1,.86,1).translate(x,y,z));
  const canopy=mergeGeometries(crowns);
  crowns.forEach(item=>item.dispose());
  return [
    {geometry:new T.CylinderGeometry(.102,.19,4.72,7).translate(0,2.33,0),material:standard('#b6a689')},
    {geometry:canopy,material:standard('#6c8d49',{flatShading:true}),tint:true},
  ];
}

function rock(kind) {
  const geometry=new T.DodecahedronGeometry(1,0);
  if(kind==='slate') geometry.scale(1.16,.48,.77).rotateY(.44).translate(0,.19,0);
  else geometry.scale(.9,.76,.81).rotateZ(.22).translate(0,.34,0);
  return [{geometry,material:standard(kind==='slate'?'#6a766e':'#8a8a72',{flatShading:true}),tint:true}];
}

function groundCover(flower) {
  const geometry=new T.BufferGeometry();
  const vertices=[],colors=[];
  const add=(positions,tint) => { vertices.push(...positions); for(let j=0;j<positions.length/3;j++) colors.push(...tint[j%tint.length]); };
  const dark=[.37,.49,.25], mid=[.56,.66,.31], light=[.76,.86,.46];
  for(let i=0;i<(flower?3:5);i++){
    const a=i*2.4, x=Math.sin(a)*.10,z=Math.cos(a)*.10, h=.24 + i*.032;
    add([x-.028,0,z,x+.028,0,z,x*2.1,h,z*2.1],[dark,mid,light]);
  }
  if(flower){
    for(const [x,y,z] of [[-.11,.31,0],[.08,.35,.08],[.13,.26,-.07]]){
      const petal=[[.96,.69,.37],[1,.84,.47],[1,.89,.68]];
      add([x-.065,y-.02,z,x+.055,y-.015,z,x,y+.055,z],petal);
      add([x,y-.018,z-.06,x,y-.022,z+.055,x,y+.055,z],petal);
    }
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  return [{geometry,material:standard(flower?'#eee6b5':'#94a44f',{vertexColors:true,side:T.DoubleSide})}];
}

export const environmentAssets = new Map([
  ['fir',{kind:'tree',make:fir}], ['aspen',{kind:'tree',make:aspen}],
  ['slate',{kind:'rock',make:()=>rock('slate')}], ['granite',{kind:'rock',make:()=>rock('granite')}],
  ['grass',{kind:'cover',make:()=>groundCover(false)}], ['wildflower',{kind:'cover',make:()=>groundCover(true)}],
]);

export function populateEnvironment(config,terrain,profile,registry=environmentAssets) {
  const group=new T.Group();
  group.name='environmental population';
  const transforms={};
  const [width,depth]=config.size;
  const matrix=new T.Matrix4(), quaternion=new T.Quaternion(), yAxis=new T.Vector3(0,1,0), tint=new T.Color();
  for (const [type, spec] of config.environment.population.entries()) {
    const definition=registry.get(spec.id);
    if(!definition) throw new Error(`Unknown environmental asset: ${spec.id}`);
    const count=Math.round(spec.count*profile.density*config.environment.density);
    const random=seeded(config.seed+Math.imul(type+1,1823081));
    const {kind}=definition;
    const locations=[];
    for(let attempt=0;locations.length<count&&attempt<count*14;attempt++){
      const x=(random()-.5)*(width-2), z=(random()-.5)*(depth-2);
      const scaleToMap=Math.min(width,depth)/100;
      if(config.environment.wildlife&&kind==='tree'&&treeSites.some(([a,b])=>Math.hypot(x-a*scaleToMap,z-b*scaleToMap-1)<3.65))continue;
      const distance=terrain.zoneDistance(x,z);
      const clearance=kind==='tree'?config.environment.treeClearingRadius:config.integration.radius+.51;
      if(distance<clearance || terrain.pathDistance(x,z)<(kind==='tree'?2.6:1.48)) continue;
      if(terrain.backyardDistance(x,z)<(kind==='tree'?2.25:.38)) continue;
      if(kind==='tree' && x>-.5 && x<16 && z>0 && z<21) continue;
      if(kind==='cover' && distance>31 && random()>.38) continue;
      const scale=T.MathUtils.lerp(spec.minScale,spec.maxScale,random());
      locations.push({position:[x,terrain.heightAt(x,z)-.03,z],yaw:random()*Math.PI*2,scale,tint:random()});
    }
    transforms[spec.id]=locations;
    if(!locations.length) continue;
    for(const part of definition.make()){
      const mesh=new T.InstancedMesh(part.geometry,part.material,locations.length);
      mesh.name=spec.id;
      mesh.userData.environmentalAssetId=spec.id;
      mesh.castShadow=kind!=='cover';
      mesh.receiveShadow=true;
      if(part.tint){
        const v=part.geometry.attributes.position,colors=[];
        for(let i=0;i<v.count;i++){
          const y=v.getY(i),tone=kind==='tree'?.76+.05*y:.92+.12*y+.065*Math.sin(14*v.getX(i)+5*y);
          colors.push(tone, tone+.015, .96*tone);
        }
        part.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));part.material.vertexColors=true;
      }
      locations.forEach(({position,yaw,scale,tint:variation},i)=>{
        quaternion.setFromAxisAngle(yAxis,yaw);
        matrix.compose(new T.Vector3(...position),quaternion,new T.Vector3(scale,scale,scale));
        mesh.setMatrixAt(i,matrix);
        if(part.tint) mesh.setColorAt(i,tint.setScalar(.70+variation*.42));
      });
      mesh.computeBoundingSphere();
      group.add(mesh);
    }
  }
  return {group,transforms,dispose(){group.removeFromParent();return disposeTree(group);}};
}
