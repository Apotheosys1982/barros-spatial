import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// Generated at asset construction so the villa's finishes also work offline.
function surface(width,height,sample){
  const pixels=new Uint8Array(width*height*4);
  for(let j=0;j<height;j++) for(let i=0;i<width;i++){
    const [r,g,b]=sample(i,j);
    pixels.set([r,g,b,255],(j*width+i)*4);
  }
  const map=new T.DataTexture(pixels,width,height,T.RGBAFormat);
  map.colorSpace=T.SRGBColorSpace;
  map.generateMipmaps=true;
  map.magFilter=T.LinearFilter;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.anisotropy=4;
  map.needsUpdate=true;
  return map;
}

function grain(seed){
  const n=Math.sin(seed*36.271)*42317.19;
  return n-Math.floor(n);
}
export function dressVilla({timber,stone,glass,teal}){
  const oak=surface(256,512,(i,j)=>{
    const board=i>>5;
    const x=i+Math.cos(j*.026+board)*.7+Math.sin(j*.009+i*.034)*1.7;
    const ray=Math.sin(3.98*x+.7*Math.cos(.29*x+j*.014));
    const tone=grain(board)*22+ray*6+grain(Math.floor(x))*15+grain(j*512+i)*8-15;
    const scale=i%32===0?.59:i%32===1?1.09:1;
    return [(184+tone)*scale,(127+tone)*scale,(67+tone*.82)*scale];
  });
  timber.map=oak;
  timber.color.set('#ffffff');
  teal.map=oak;
  teal.color.set('#c6ac8c');
  stone.map=surface(128,512,(i,j)=>{
    const row=j>>3;
    const dx=(i+Math.floor(grain(row)*33))%39;
    const block=Math.floor((i+Math.floor(grain(row)*33))/39);
    const v=64+grain(row*17+block)*52+grain(j*29)*18+grain(i*512+j)*14;
    const light=j%8===0||dx===0?.35:j%8===1?1.51:.95;
    return [v*light,v*light,(v-4)*light];
  });
  stone.color.set('#ffffff');

  // Approximate reflected sky and treeline with angle-dependent clear glass.
  // Keep the actual interior visible through the glazing even at blue hour.
  glass.side=T.FrontSide;
  glass.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 toEye=normalize(vViewPosition);
      vec3 reflection=transformDirectionByInverseViewMatrix(reflect(-toEye,normal),viewMatrix);
      float horizon=smoothstep(-.04,.15,reflection.y);
      float fresnel=pow(1.0-abs(dot(toEye,normal)),3.);
      vec3 reflected=mix(vec3(.1,.17,.14),vec3(.52,.74,.93),horizon);
      outgoingLight=mix(outgoingLight,reflected,.42);
      diffuseColor.a+=.36*fresnel;
      #include <opaque_fragment>`);
  };
}

// A white curved ribbon stringer framing an open oak stair. Width and run
// follow the same thirteen tread centers as the walkable stair surface.
export function ribbonStair(model,concrete,base,top,run,start){
  const path=new T.CatmullRomCurve3([
    new T.Vector3(1.83,base+.04,start-.08),
    new T.Vector3(1.63,base+.65,start-run*.245),
    new T.Vector3(1.62,base+1.48,start-run*.5),
    new T.Vector3(1.63,top-.83,start-run*.74),
    new T.Vector3(1.92,top-.04,start-run)
  ]);
  const points=path.getPoints(44);
  const positions=[],indices=[];
  for(let i=0;i<points.length;i++){
    const {x,y,z}=points[i];
    for(const [dx,dy] of [[-.055,-.16],[.055,-.16],[.055,.12],[-.055,.12]])
      positions.push(x+dx,y+dy,z);
    if(i) for(let j=0;j<4;j++){
      const a=4*(i-1)+j,b=4*(i-1)+(j+1)%4;
      indices.push(a,a+4,b,b,a+4,b+4);
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const ribbon=new T.Mesh(geometry,concrete);
  ribbon.name='Sculpted stair stringer';
  ribbon.castShadow=ribbon.receiveShadow=true;
  model.add(ribbon);
}

// Furnish the corner visible from the entry without interrupting the stair
// and pool routes. Rounded corners keep the linen upholstery distinct from
// the opaque masonry in the exterior view.
export function furnishSalon(model,box,finishes){
  const {wood,trim,wool,brass,linen}=finishes;
  const upholstery=new T.MeshStandardMaterial({name:'Ivory bouclé',color:'#f7f2e4',roughness:.97});
  const cushion=new RoundedBoxGeometry(1,1,1,2,.099);
  function soft(name,size,position,finish,tilt=0){
    const mesh=box(model,name,size,position,finish);
    mesh.geometry=cushion;
    mesh.rotation.z=tilt;
    return mesh;
  }
  box(model,'Walnut sofa plinth',[.747,.164,1.935],[-2.568,.234,1.289],wood,{solid:true});
  box(model,'Salon seating',[.844,.303,2.104],[-2.577,.46,1.289],upholstery,{solid:true}).geometry=cushion;
  for(const z of [.84,1.74]){
    soft('Down seat cushion',[.68,.174,.889],[-2.464,.646,z],upholstery);
    soft('Down back cushion',[.208,.644,.889],[-2.852,.879,z],upholstery,.154);
  }
  for(const z of [.29,2.29]) soft('Sofa armrest',[.86,.398,.133],[-2.58,.652,z],upholstery);
  soft('Terracotta throw pillow',[.174,.379,.377],[-2.606,.913,1.98],wool,.38).rotation.x=.29;
  soft('Linen throw pillow',[.174,.349,.411],[-2.606,.914,.678],linen,.33).rotation.x=-.23;
  box(model,'Coffee table base',[.356,.246,.746],[-1.498,.276,1.235],trim);
  const coffee=box(model,'Walnut coffee table',[.611,.071,1.15],[-1.498,.421,1.235],wood,{solid:true});
  coffee.geometry=cushion;
  box(model,'Coffee table book',[.23,.045,.281],[-1.477,.478,1.51],linen).rotation.y=.26;
  box(model,'Standing lamp foot',[.336,.055,.336],[-1.932,.179,2.299],trim);
  box(model,'Standing lamp stem',[.023,1.52,.023],[-1.932,.932,2.299],brass);
  const globe=new T.Mesh(new T.SphereGeometry(.175,16,12),
    new T.MeshStandardMaterial({name:'Opal glass',color:'#fff8e2',emissive:'#ffc675',emissiveIntensity:.51}));
  globe.name='Opal reading lamp';
  globe.position.set(-1.932,1.688,2.299);
  model.add(globe);
}
