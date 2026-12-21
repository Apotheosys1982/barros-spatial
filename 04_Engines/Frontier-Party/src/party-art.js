import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const PI=Math.PI;
const V=(...a)=>new T.Vector3(...a);

export function makeSpritz(scene){
  const root=new T.Group(),toy=new T.Group();root.name='Honeydrop • Water Balloon Party';scene.add(root);root.add(toy);root.visible=false;
  function mesh(parent,g,m,x=0,y=0,z=0){
    const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o;
  }
  const gold='#ffb325',berry='#ff6844',base='#fff0bd';
  const parts=[];
  function body(g,color){
    const geometry=g.index?g.toNonIndexed():g;
    const count=geometry.attributes.position.count,cc=new Float32Array(3*count),pigment=new T.Color(color);
    for(let i=0;i<count;i++)pigment.toArray(cc,3*i);
    geometry.setAttribute('color',new T.BufferAttribute(cc,3));parts.push(geometry);
    if(g!==geometry)g.dispose();
  }
  function tube(points,r,color){
    body(new T.TubeGeometry(new T.CatmullRomCurve3(points),12,r,10),color);
  }
  const sphere=(r,x,y,z,color)=>body(new T.SphereGeometry(r,16,12).translate(x,y,z),color);
  body(new T.LatheGeometry([[.0001,0],[.105,0],[.124,.008],[.129,.022],[.126,.055],[.110,.064],[.0001,.064]].map(p=>new T.Vector2(...p)),24),base);
  body(new T.CylinderGeometry(.04,.05,.134,18).translate(0,.123,0),gold);
  body(new T.TorusGeometry(.058,.012,7,24).rotateX(PI/2).translate(0,.071,0),'#de8320');
  const bandShape=new T.CylinderGeometry(.009,.009,1,9);
  const elastic=new T.MeshStandardMaterial({color:berry}),bands=[];
  for(const d of [-1,1]){
    tube([V(0,.132,0),V(.018*d,.184,0),V(.095*d,.237,0),V(.16*d,.303,0)],.041,gold);
    sphere(.047,d*.16,.303,0,gold);
    sphere(.019,d*.16,.303,.041,'#d77625');
    bands.push({tip:V(d*.16,.303,.053),strip:mesh(toy,bandShape,elastic)});
  }
  const geometry=mergeGeometries(parts);
  mesh(toy,geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.24,metalness:.09})).name='Buttercup bubble stand';
  for(const g of parts)g.dispose();
  const glints=new T.MeshBasicMaterial({color:'#fffbfb',toneMapped:false});
  const bubble=new T.MeshPhongMaterial({color:'#c1ffff',specular:'#fffafa',shininess:45,emissive:'#472b65',transparent:true,opacity:.56,depthWrite:false});
  const bubbleShape=new T.SphereGeometry(1,16,12);
  for(const [x,y,z,r] of [[-.128,.366,0,.045],[-.088,.302,.028,.025],[.118,.367,.025,.033],[.06,.316,0,.018],[-.036,.177,.039,.022]]){
    mesh(toy,bubbleShape,bubble,x,y,z).scale.setScalar(r);
    mesh(toy,bubbleShape,glints,x-r*.35,y+r*.43,z+r*.86).scale.set(r*.22,r*.105,r*.08);
  }
  const orb=new T.Group();root.add(orb);
  const rubber=new T.MeshPhongMaterial({color:'#39cfff',specular:'#ffffff',shininess:66,emissiveIntensity:.26,transparent:true,opacity:.82,depthWrite:false});
  mesh(orb,bubbleShape,rubber).scale.set(.102,.116,.102);
  mesh(orb,bubbleShape,glints,-.034,.061,.077).scale.set(.021,.01,.009);
  mesh(orb,bubbleShape,glints,-.056,.039,.079).scale.setScalar(.006);
  mesh(orb,new T.CylinderGeometry(.025,.012,.035,8),rubber,0,.119).rotation.z=.4;
  const mark=new T.Group();root.add(mark);
  const green=new T.MeshBasicMaterial({color:'#77ffca'}),white=new T.MeshBasicMaterial({color:'#fff5b5'});
  mesh(mark,new T.TorusGeometry(.53,.029,6,40),green);
  const pulse=mesh(mark,new T.TorusGeometry(.53,.015,6,40),white);
  for(let i=0;i<6;i++)mesh(mark,bubbleShape,white,.53*Math.cos(i*PI/3),.53*Math.sin(i*PI/3),0).scale.setScalar(.056);
  const drops=new T.InstancedMesh(bubbleShape,new T.MeshBasicMaterial({transparent:true,opacity:.78,depthWrite:false}),24);
  root.add(drops);drops.frustumCulled=false;
  for(let i=0;i<drops.count;i++)drops.setColorAt(i,new T.Color(['#85eaff','#ffffff','#53c6fc'][i%3]));
  const ripple=mesh(root,new T.TorusGeometry(.44,.025,5,24),new T.MeshBasicMaterial({color:'#96f8ff',transparent:true,opacity:.86,depthWrite:false}));
  ripple.rotation.x=-PI/2;
  const pose=new T.Object3D();
  const cradle=V(),axis=V(),up=V(0,1,0);
  const cup=mesh(toy,new T.SphereGeometry(1,16,8),elastic);
  cup.scale.set(.075,.058,.022);
  function frame({clock,launchAt,aim,dir,present,swatch,splatter,ball,partner,beat,pull=0}){
    // Local Z points back toward the camera for every heading. Root the stand at its foot.
    const r=ball?ball.time:1;
    const recoil=r<.32?Math.sin(r*29)*Math.exp(-r*10):0;
    toy.position.copy(launchAt);toy.position.y-=.34;
    toy.rotation.set(.145*pull-.24*recoil,Math.atan2(-dir.x,-dir.z),0,'YXZ');
    toy.updateMatrix();
    cradle.set(0,.326,.085+.345*pull-.094*recoil);
    cup.position.copy(cradle);cup.position.z+=ball?0:.089;
    for(const {tip,strip} of bands){
      strip.position.lerpVectors(tip,cup.position,.5);
      axis.subVectors(cup.position,tip);
      strip.scale.y=axis.length();
      strip.quaternion.setFromUnitVectors(up,axis.normalize());
    }
    if(ball)orb.position.copy(present);
    else orb.position.copy(cradle).applyMatrix4(toy.matrix);
    orb.rotation.y=toy.rotation.y;
    const stretch=r<.14?1+.21*Math.sin(r*PI/.14):1+.038*Math.sin(clock*6);
    orb.scale.set(1/stretch,stretch,1/stretch);
    rubber.color.set(swatch);rubber.emissive.set(swatch);
    mark.position.copy(aim);mark.rotation.y=toy.rotation.y;
    mark.rotation.order='YXZ';
    mark.rotation.x=partner?-PI/2:0;
    if(partner)mark.position.y-=.18;
    pulse.scale.setScalar(1+beat*.52);
    pulse.material.color.set(Math.abs(beat)<=.40?'#6ff6af':'#fff3be');
    drops.visible=ripple.visible=!!splatter;
    if(splatter){
      const age=splatter.age,u=age/.66;
      ripple.position.copy(splatter.position);ripple.scale.setScalar(.5+u*2);
      ripple.material.opacity=(1-u)*.86;
      for(let i=0;i<drops.count;i++){
        const angle=i*2.39996,d=(.83+1.35*(i%9)/9)*age;
        pose.position.copy(splatter.position);
        pose.position.x+=Math.cos(angle)*d;pose.position.z+=Math.sin(angle)*d;
        pose.position.y+=age*(1.56+1.7*(i%5)/4-4.8*age);
        pose.scale.set(.051,.084,.051).multiplyScalar((1-u)*(1+(i%4)*.23));
        pose.rotation.set(angle*.44,0,-age*4.5);pose.updateMatrix();drops.setMatrixAt(i,pose.matrix);
      }
      drops.instanceMatrix.needsUpdate=true;
    }
  }
  return {root,frame};
}
