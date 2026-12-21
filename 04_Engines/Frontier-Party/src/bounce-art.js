import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const {cos,sin,PI}=Math, tau=2*PI;
function webbing(){
  const n=64,data=new Uint8Array(n*n*4);
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    const crossing=((i>>5)+(j>>5))%2, u=crossing?i:j,v=crossing?j:i;
    const crown=Math.pow(Math.abs(sin(PI*(u+.5)/32)),.29);
    const value=(.85-.17*cos(tau*(v+.5)/32))*(.34+.66*crown)*(.92+.08*sin(tau*u/4));
    const k=(n*i+j)*4;
    data.set([78*value,158*value,132*value,255],k);
  }
  const tex=new T.DataTexture(data,n,n);
  tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(48,48);
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipMapLinearFilter;tex.generateMipmaps=true;
  tex.anisotropy=4;tex.needsUpdate=true;return tex;
}

export function makeSpringDeck(scene,center,terrain){
  const [X,Y,Z]=center,root=new T.Group();root.position.set(X,Y,Z);scene.add(root);root.name='Marigold • spring garden';
  const parts=[],metal=[];
  function mesh(geo,mat,name){
    const o=new T.Mesh(geo,mat);o.name=name;o.receiveShadow=true;o.castShadow=true;root.add(o);return o;
  }
  function add(geo,color,group=parts){
    const n=geo.attributes.position.count,rgb=new T.Color(color),data=new Float32Array(n*3);
    for(let i=0;i<n;i++)rgb.toArray(data,i*3);
    geo.setAttribute('color',new T.BufferAttribute(data,3));group.push(geo);
  }
  const amber='#e6a04f',cream='#ffdfae',piping='#ffecc6',paprika='#ce5133';
  function rimArc(angle,arc,shade){
    const geo=new T.TorusGeometry(2.15,.202,20,12,arc);
    geo.scale(1,1,.77).rotateZ(angle).rotateX(-PI/2).translate(0,-.027,0);
    add(geo,shade);
    const seam=new T.TorusGeometry(.201,.009,5,24);
    seam.rotateX(-PI/2).scale(1,.77,1).translate(2.15,-.027,0).rotateY(angle);
    add(seam,piping);
  }
  add(new T.TorusGeometry(2.15,.195,14,96).scale(1,1,.78).rotateX(-PI/2).translate(0,-.027,0),paprika);
  for(let i=0;i<24;i++)rimArc(i*tau/24,tau/24-.002,[cream,cream,'#ffc46a',paprika,cream,'#ffd298'][i%6]);
  // Covered metal spring frame; each flared shoe meets the local lawn.
  add(new T.TorusGeometry(2.13,.051,8,80).rotateX(-PI/2).translate(0,-.18,0),'#914833',metal);
  for(let i=0;i<8;i++){
    const a=tau*i/8+.1,foot=terrain.heightAt(X+2.21*cos(a),Z-2.21*sin(a))-Y;
    const len=-foot-.08;
    add(new T.CylinderGeometry(.095,.118,len,12).rotateZ(.18).translate(2.152,foot+len/2,0).rotateY(a),amber,metal);
    add(new T.CylinderGeometry(.12,.119,.068,14).translate(2.21,foot+.02,0).rotateY(a),'#9d4529',metal);
    add(new T.CylinderGeometry(.114,.105,.075,14).translate(2.13,-.20,0).rotateY(a),paprika,metal);
  }
  const ang=Math.atan2(-1.85,2.46);
  function tread(x,y,r,w,h,d,color){
    const g=new RoundedBoxGeometry(w,h,d,2,.037).translate(x,y-Y,r).rotateY(ang);add(g,color);
  }
  for(let i=0;i<2;i++){
    const h=.54-i*.266,r=2.44+.342*i;
    tread(0,h-.042,r,.80,.11,.349,cream);
    tread(0,h-.11,r,.76,.055,.30,'#a15628');
    for(let side of [-1,1]){
      tread(side*.408,h/2,r,.085,h+.045,.38,amber);
      tread(side*.408,h-.031,r,.085,.023,.364,'#edaf61');
    }
  }
  for(const group of [parts,metal]){
    const inputs=group.map(g=>g.index?g.toNonIndexed():g);
    const mat=new T.MeshStandardMaterial({vertexColors:true,metalness:group===parts?.01:.32,roughness:group===parts?.73:.34});
    mesh(mergeGeometries(inputs),mat,group===parts?'Quilted roll and oak steps':'Enamel footing');
    for(const g of new Set([...group,...inputs]))g.dispose();
  }
  // Cartesian center grid with pinned circular boundary, equal UV density.
  const g=new T.PlaneGeometry(4,4,34,34).rotateX(-PI/2);
  const attr=g.attributes.position,uv=g.attributes.uv;
  for(let i=0;i<attr.count;i++){
    const s=attr.getX(i),t=attr.getZ(i),x=s*Math.sqrt(1-t*t/8),z=t*Math.sqrt(1-s*s/8);
    attr.setXYZ(i,x,0,z);uv.setXY(i,.5+x*.25,.5+z*.25);
  }
  attr.setUsage(T.DynamicDrawUsage);
  const weave=webbing();
  mesh(g,new T.MeshStandardMaterial({map:weave,bumpMap:weave,bumpScale:.017,roughness:.8,side:T.DoubleSide}),'Jade cross weave');
  const contacts=new Float32Array(18),weights=new Float32Array(attr.count)
  for(let i=0;i<attr.count;i++)weights[i]=T.MathUtils.smoothstep(4-attr.getX(i)**2-attr.getZ(i)**2,0,1.1)
  const deform=riders=>{
    let n=0
    for(const r of riders.values()){
      if(r.phase==='compress'){contacts[n++]=r.position[0]-X;contacts[n++]=r.position[2]-Z;contacts[n++]=r.height}
    }
    for(let i=0;i<attr.count;i++){
      const x=attr.getX(i),z=attr.getZ(i);
      let bend=0;
      for(let j=0;j<n;j+=3){const a=contacts[j],b=contacts[j+1],h=contacts[j+2]
        const d=(x-a)**2+(z-b)**2;
        if(d<1.44) {const fall=1-d/1.44;bend+=h*fall*fall*fall}
      }
      attr.setY(i,Math.max(-.255,bend)*weights[i]);
    }
    attr.needsUpdate=true;g.computeVertexNormals();
  };
  return {root,deform};
}
