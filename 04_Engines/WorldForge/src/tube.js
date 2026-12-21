// FG-RECREATION-001. Metres, Y up. Entry and outlet are on the neutral axis.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const bore=.816, shell=.876;
export function tubeRoute(){
  const route=new T.CatmullRomCurve3([
    [-3.6,6.95,-2.48],[-3.6,6.87,-3.37],[-3.86,6.59,-4.39],
    [-4.37,6.06,-5.35],[-4.64,5.38,-6.32],[-4.49,4.54,-7.51],
    [-4.05,3.57,-8.68],[-3.53,2.53,-9.72],[-2.74,1.85,-10.21],[-1.7,1.42,-10.45]
  ].map(p=>new T.Vector3(...p)),false,'centripetal');
  route.arcLengthDivisions=1500;
  return route;
}
export function makeTube(scene,terrain){
  const curve=tubeRoute(),solids=[],group=new T.Group();
  group.name='Seaglass • enclosed garden flume';scene.add(group);
  const steps=192,sides=44;
  const enamel=(color,metalness=.09)=>new T.MeshStandardMaterial({color,metalness,roughness:.31});
  const teal=enamel('#209b9a'),honey=enamel('#ffbb4b'),milk=enamel('#fff1ce'),steel=enamel('#456c71',.38),oak=enamel('#b5784f');
  function mesh(name,geometry,material){
    const m=new T.Mesh(geometry,material);m.name=name;m.castShadow=m.receiveShadow=true;group.add(m);return m;
  }
  function solid(id,x,y,z,w,h,d){
    solids.push({type:'box',id:'tube/'+id,climbable:false,min:[x-w/2,y-h/2,z-d/2],max:[x+w/2,y+h/2,z+d/2]});
  }
  function box(name,x,y,z,w,h,d,material,blocking=true){
    mesh(name,new T.BoxGeometry(w,h,d),material).position.set(x,y,z);
    if(blocking)solid(name,x,y,z,w,h,d);
  }
  box('Launch landing',-3.6,6.024,-1.52,1.89,.032,1.89,oak);
  for(let i=0;i<9;i++)box('Teak slat',-3.6,6.042,-.7-i*.193,1.86,.006,.012,steel,false);
  for(let s of [-1,1]){
    box('Entry guide '+s,-3.6+s*.929,6.36,-1.55,.108,.64,1.74,teal);
    box('Guide cap',-3.6+s*.929,6.711,-1.55,.123,.062,1.75,honey,false);
  }
  solid('Boarding gate',-3.6,6.94,-2.46,1.84,1.84,.11);
  const skin=new T.TubeGeometry(curve,steps,shell,sides,false);
  teal.roughness=.24;
  teal.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
      outgoingLight+=vec3(.06,.115,.104)*rim;
      #include <opaque_fragment>`);
  };
  mesh('Seaglass outer shell',skin,teal);
  const liner=new T.TubeGeometry(curve,steps,bore,sides,false);
  const idx=liner.index.array,n=liner.attributes.normal.array;
  for(let i=0;i<idx.length;i+=3)[idx[i],idx[i+1]]=[idx[i+1],idx[i]];
  for(let i=0;i<n.length;i++)n[i]*=-1;
  const pigment=[],white=new T.Color('#f5ffff'),deep=new T.Color('#07556f'),cyan=new T.Color('#39d6ce');
  for(let i=0;i<=steps;i++){
    const t=i/steps,center=curve.getPointAt(t);
    for(let j=0;j<=sides;j++){
      const up=(liner.attributes.position.getY(i*(sides+1)+j)-center.y)/bore;
      const light=.23+.36*(1+up)+.12*Math.sin(t*24);
      const c=deep.clone().lerp(cyan,light).lerp(white,
        Math.min(.9,.58*Math.exp(-((up-.41)**2)*165)+.43*Math.max(0,up)**4+.58*t**12));
      if(up<-.86)c.lerp(white,.22+.09*Math.sin(i*.6+j*2));
      if(i%16===0&&i>0&&i<steps)c.multiplyScalar(.49);
      if(i%16===1)c.lerp(white,.44);
      c.lerp(white,.32*Math.exp(-((up-.74)**2)*540));
      pigment.push(...c.toArray());
    }
  }
  liner.setAttribute('color',new T.Float32BufferAttribute(pigment,3));
  mesh('Luminous molded bore',liner,new T.MeshBasicMaterial({vertexColors:true})).castShadow=false;
  const rings=[];
  for(let i=0;i<=12;i++){
    const t=i/12,point=curve.getPointAt(t),axis=curve.getTangentAt(t);
    const geometry=new T.TorusGeometry((shell+bore)/2,i===0||i===12?.057:.048,10,sides);
    geometry.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),axis));
    geometry.translate(...point.toArray());rings.push(geometry);
    if(i>0&&i<12)for(const sign of [-1,1]){
      const seam=new T.TorusGeometry(shell+.001,.008,6,sides);
      seam.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),axis));
      seam.translate(...point.clone().addScaledVector(axis,sign*.062).toArray());rings.push(seam);
    }
    if(i===0||i===12)mesh('Rolled lip',rings.pop(),honey);
  }
  mesh('Ivory flange bands',mergeGeometries(rings),milk);rings.forEach(g=>g.dispose());
  for(let i=1;i<=32;i++){
    const p=curve.getPointAt(i/32);
    solids.push({type:'cylinder',id:'tube/section-'+i,x:p.x,z:p.z,bottom:p.y-shell,top:p.y+shell,radius:shell,climbable:false});
  }
  for(const [i,t] of [.29,.452,.77].entries()){
    const p=curve.getPointAt(t),x=i===0?p.x:-4.87,z=p.z;
    const floor=terrain.pool?.deck??.075;
    const width=Math.abs(p.x-x)+.34;
    // Fit saddle top to the swept exterior, including slope across the pad.
    const cap=Math.min(...curve.getSpacedPoints(480).map(q=>{
      const dx=Math.max(0,Math.abs(q.x-(p.x+x)/2)-width/2),dz=Math.max(0,Math.abs(q.z-z)-.15);
      const r2=shell**2-dx**2-dz**2;
      return r2<0?Infinity:q.y-Math.sqrt(r2)-.115+.002;
    }));
    box('Saddle '+i,(p.x+x)/2,cap,z,width,.23,.30,steel);
    mesh('Pylon',new T.CylinderGeometry(.106,.143,cap-floor,12),milk).position.set(x,(cap+floor)/2,z);
    box('Anchor '+i,x,floor+.075,z,.45,.15,.45,steel);
    solids.push({type:'cylinder',id:'tube/pylon-'+i,x,z,bottom:floor,top:cap,radius:.145,climbable:false});
  }
  return {curve,solids,group,dispose(){
    group.removeFromParent();const materials=new Set();
    group.traverse(o=>{if(o.isMesh){o.geometry.dispose();materials.add(o.material)}});
    materials.forEach(m=>m.dispose());
  }};
}
