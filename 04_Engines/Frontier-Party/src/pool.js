import {knobs} from './creator.js';
import * as T from 'three';
import {seeded} from './config.js';
import {createWaterMotion} from './pool-water.js';

function paverMap(colors, staggered) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=256;
  const ctx=canvas.getContext('2d'), random=seeded(527841);
  ctx.fillStyle=colors[0];
  ctx.fillRect(0,0,256,256);
  for(let row=0;row<4;row++) {
    const offset=staggered&&row%2?32:0;
    for(let col=-1;col<4;col++) {
      const x=col*64+offset, y=row*64;
      ctx.fillStyle=colors[1+(row*3+col+4)%3];
      ctx.fillRect(x+2,y+2,60,60);
      for(let grain=0;grain<60;grain++) {
        ctx.fillStyle=random()<.5?'#fff1d819':'#34483e14';
        ctx.fillRect(x+4+random()*54,y+4+random()*54,1+random()*2,1+random());
      }
    }
  }
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  texture.wrapS=texture.wrapT=T.RepeatWrapping;
  texture.anisotropy=4;
  return texture;
}

function waterMaterial(left,near,width,length) {
  return new T.ShaderMaterial({
    uniforms:{shimmer:knobs.water,time:{value:0}, impulses:{value:Array.from({length:12},()=>new T.Vector4(0,0,0,0))}, night:{value:0},
      basin:{value:new T.Vector4(left,near,width,length)}},
    transparent:true, depthWrite:false, side:T.DoubleSide, forceSinglePass:true,
    vertexShader:`
      varying vec3 point;
      void main(){
        point=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader:`
      uniform float shimmer,time;
      uniform vec4 impulses[12];
      uniform float night;
      uniform vec4 basin;
      varying vec3 point;
      void main(){
        vec2 p=point.xz;
        float a=dot(p,vec2(5.1,3.4))+time*1.95;
        float b=dot(p,vec2(-3.8,5.9))-time*1.48;
        float c=dot(p,vec2(12.2,-6.4))+time*2.2;
        vec2 slope=vec2(.025*cos(a)-.041*cos(b), .024*cos(a)+.033*cos(b))
          +.013*cos(c)*vec2(1.,-.6);
        float wakes=0.;
        for(int i=0;i<12;i++){
          vec4 hit=impulses[i];
          float distance=length(p-hit.xy), radius=.035+hit.z*2.15;
          float ring=distance-radius;
          float envelope=exp(-ring*ring*16.-hit.z*1.38)*hit.w;
          float ripple=sin(ring*25.)*envelope;
          slope+=(p-hit.xy)/max(.13,distance)*ripple*.16;
          wakes+=pow(max(0.,cos(ring*21.)),5.)*envelope*.30;
        }
        vec3 normal=normalize(vec3(slope.x,1.,slope.y));
        vec3 view=normalize(cameraPosition-point);
        float fresnel=pow(1.-abs(dot(normal,view)),3.);
        vec3 mirror=reflect(-view,normal);
        float glint=pow(max(dot(mirror,normalize(vec3(-.48,.71,.52))),0.),34.);
        float current=.5+.5*sin(a*.78+.68*sin(b))*sin(b*.81+.67*sin(c));
        float highlights=pow(current,7.);
        vec3 color=mix(vec3(.009,.23,.28),mix(vec3(.34,.59,.73),vec3(.62,.80,.88),max(0.,mirror.y)),.15+.84*fresnel);
        float caustic=pow(1.-abs(sin(a*.65+sin(b*.74))*cos(b*.71+sin(c*.54))),9.);
        color+=shimmer*(highlights*vec3(.08,.21,.20)+caustic*vec3(.028,.095,.108)+glint*.34)+wakes*vec3(.67,.83,.85);
        vec2 uv=vec2((p.x-basin.x)/basin.z,(basin.y-p.y)/basin.w);
        float lamps=0.;
        for(int i=0;i<3;i++){
          vec2 fromLamp=vec2((uv.x-(.19+float(i)*.29))*3.4,uv.y*1.35);
          lamps+=exp(-dot(fromLamp,fromLamp)*7.5);
        }
        vec3 litBasin=vec3(.007,.052,.097)+vec3(.025,.38,.47)*lamps
          +vec3(.065,.16,.26)*fresnel+highlights*vec3(.023,.085,.115)+wakes*.20;
        gl_FragColor=vec4(mix(color,litBasin,night),.39+.54*fresnel);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
}

export function createBackyardPool(site) {
  const {opening,patio,paths,deck,bottom,water}=site;
  const {left,right,far,near}=opening, width=right-left, length=near-far, centerZ=(far+near)/2;
  const root=new T.Group(), solids=[];
  root.name='Backyard Pool';
  const finish=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.84,...extra});
  const stone=finish('#b59b78');
  const paving=finish('#ffffff',{map:paverMap(['#94836b','#bfa786','#c9af8d','#c3aa88'],true)});
  const mosaic=finish('#ffffff',{map:paverMap(['#4c8d88','#94c8bb','#a9d4cb','#a2cec2'],false)});
  const lining=finish('#78beb7'), stripe=finish('#227e82'), coping=finish('#e5d7ba');
  const steel=finish('#a1bcc1',{metalness:.45,roughness:.28});
  const cedar=finish('#875335'), canvas=finish('#eadfc8'), green=finish('#526d67');
  const waterSurface=waterMaterial(left,near,width,length);
  const cube=new T.BoxGeometry(1,1,1);
  const openTop=cube.clone();
  const topFace=cube.groups[2];
  openTop.setIndex(Array.from(cube.index.array).filter((_,i)=>i<topFace.start||i>=topFace.start+topFace.count));
  openTop.clearGroups();
  const waterMotion=createWaterMotion(site,root,waterSurface.uniforms.impulses.value);

  function box(name,min,max,material,solid=false,geometry=cube) {
    const mesh=new T.Mesh(geometry,material);
    mesh.name=name;
    mesh.position.set(...min.map((v,i)=>(v+max[i])/2));
    mesh.scale.set(...min.map((v,i)=>max[i]-v));
    mesh.castShadow=true;
    mesh.receiveShadow=true;
    root.add(mesh);
    if(solid) solids.push({id:`backyard-pool/${name}`,type:'box',min,max,climbable:true});
    return mesh;
  }
  function horizontal(name,rect,y,material,tileSize=1) {
    const w=rect.right-rect.left, d=rect.near-rect.far;
    const geometry=new T.PlaneGeometry(w,d);
    geometry.rotateX(-Math.PI/2);
    const uv=geometry.attributes.uv;
    const vertices=geometry.attributes.position;
    const x=(rect.left+rect.right)/2,z=(rect.far+rect.near)/2;
    for(let i=0;i<uv.count;i++) uv.setXY(i,(vertices.getX(i)+x)/tileSize,(vertices.getZ(i)+z)/tileSize);
    const mesh=new T.Mesh(geometry,material);
    mesh.position.set(x,y,z);
    mesh.name=name;
    mesh.receiveShadow=true;
    root.add(mesh);
    return mesh;
  }
  function slab(name,rect,low,high) {
    // Recess the slab behind the pool lining so the two vertical faces never compete.
    const [dx,dz]=({'West deck':[-.1,0],'East deck':[.1,0],'Near deck':[0,.1],'Far deck':[0,-.1]})[name]??[0,0];
    box(name,[rect.left+Math.max(0,dx),low,rect.far+Math.max(0,dz)],
      [rect.right+Math.min(0,dx),high,rect.near+Math.min(0,dz)],stone,true,openTop);
    horizontal(name+' pavers',rect,high,paving,2.6);
  }

  slab('West deck',{...patio,right:left},deck-.15,deck);
  slab('East deck',{...patio,left:right},deck-.15,deck);
  slab('Far deck',{left,right,far:patio.far,near:far},deck-.15,deck);
  slab('Near deck',{left,right,far:near,near:patio.near},deck-.15,deck);
  for(const [i,path] of paths.entries()) slab(i===0?'Side path':'Back door path',path,deck-.14,deck-.025);

  const ledges=[
    {name:'West',left:left-.2,right:left,far,near}, {name:'East',left:right,right:right+.2,far,near},
    {name:'Far',left:left-.2,right:right+.2,far:far-.2,near:far},
    {name:'Near',left:left-.2,right:right+.2,far:near,near:near+.2},
  ];
  for(const {name,left:l,right:r,far:f,near:n} of ledges) {
    const low=water-.05,high=water+.032;
    solids.push({id:'backyard-pool/'+name+' pool wall',type:'box',min:[l,bottom-.10,f],max:[r,deck-.014,n],climbable:true});
    box(name+' pool wall',[l,bottom-.10,f],[r,low,n],lining);
    box(name+' waterline trim',[l,low,f],[r,high,n],stripe);
    box(name+' upper lining',[l,high,f],[r,deck-.014,n],lining);
    box(name+' coping',[l,deck-.014,f],[r,deck+.042,n],coping,true);
  }
  mosaic.roughness=.31;
  mosaic.bumpMap=mosaic.map;mosaic.bumpScale=.014;
  paving.bumpMap=paving.map;paving.bumpScale=.009;
  mosaic.onBeforeCompile=s=>{
    s.uniforms.waveClock=waterSurface.uniforms.time;s.uniforms.fgWater=knobs.water;
    s.fragmentShader='uniform float waveClock,fgWater;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec2 p=vMapUv*14.;
      float t=waveClock*.67;
      float line=sin(p.x+sin(p.y+t))+cos(p.y*.83+sin(p.x-t));
      diffuseColor.rgb*=1.+fgWater*.28*exp(-16.*line*line);`);
  };
  horizontal('Mosaic basin floor',opening,bottom,mosaic,1.20);
  horizontal('Rippling water',opening,water,waterSurface);
  const poolLamp=finish('#8cb5ba',{emissive:'#4ee6ff',emissiveIntensity:0});
  for(const u of [.19,.48,.77]){
    const x=left+u*width;
    box('Recessed pool lamp',[x-.13,water-.42,near-.016],[x+.13,water-.24,near+.007],poolLamp);
  }
  const post=finish('#423a31'), lampGlass=finish('#e2c4a1',{emissive:'#ffad67',emissiveIntensity:0});
  const patioLights=[];
  for(const [i,[x,z]] of [[patio.left+.42,patio.near-.48],[patio.right-.35,centerZ-1.25]].entries()){
    box('Path bollard '+(i+1),[x-.055,deck,z-.055],[x+.055,deck+.53,z+.055],post,true);
    box('Path lantern',[x-.09,deck+.50,z-.09],[x+.09,deck+.64,z+.09],lampGlass);
    box('Path lantern cap',[x-.103,deck+.625,z-.103],[x+.103,deck+.68,z+.103],post);
    const light=new T.PointLight('#ffbf84',0,3.2,2);
    light.position.set(x,deck+.58,z);
    root.add(light);
    patioLights.push(light);
  }

  const steps=7, tread=.34, rise=(deck+.042-bottom)/(steps+1);
  const stairFar=near-2.25-1.12, stairNear=near-2.25+1.12;
  for(let i=1;i<=steps;i++) {
    const x=right-(steps+1-i)*tread, top=bottom+i*rise;
    const joint=x+.043;
    box(`Entry step ${i}`,[x,bottom,stairFar],[x+tread,top,stairNear],lining,true,openTop);
    horizontal(`Step ${i} mosaic`,{left:joint,right:x+tread,far:stairFar,near:stairNear},top,mosaic,1.20);
    horizontal(`Step ${i} nosing`,{left:x,right:joint,far:stairFar,near:stairNear},top,coping);
  }
  for(const z of [stairFar+.08,stairNear-.08]) {
    const points=[[right+.54,deck,z],[right+.54,deck+.74,z],[right+.41,deck+.83,z],
      [right+.04,deck+.77,z],[right-.60,deck+.30,z],[right-1.12,deck-.25,z],[right-1.12,bottom+3*rise,z]];
    const rail=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(point=>new T.Vector3(...point))),32,.035,8,false),steel);
    rail.name='Stainless stair rail';
    rail.castShadow=rail.receiveShadow=true;
    root.add(rail);
  }

  // The shallow shelf leaves the central dive lane and slide landing clear.
  slab('Sun shelf',{left:right-2.10,right:right-.22,far:near-1.17,near:near-.14},bottom,water-.14);
  for(const [i,x] of [left+2.5,left+5.1].entries()){
    const plinth=box('Travertine planter '+i,[x-.76,deck,far-2.04],[x+.76,deck+.43,far-1.48],coping,true);
    plinth.castShadow=true;
    for(let b=0;b<5;b++){
      const reed=new T.Mesh(new T.IcosahedronGeometry(1,0),green);
      reed.scale.set(.22,.36+(b%2)*.10,.23);
      reed.position.set(x+(b-2)*.23,deck+.62,far-1.74);
      root.add(reed);
    }
  }
  // Patio furniture sits behind the basin, clear of the path and stair landing.
  const loungeZ=far-.84;
  for(const [i,x] of [left+1.18,left+3.25].entries()) {
    box(`Lounger ${i+1} frame`,[x-.78,deck+.035,loungeZ-.36],[x+.78,deck+.31,loungeZ+.36],cedar,true);
    box(`Lounger ${i+1} cushion`,[x-.72,deck+.31,loungeZ-.30],[x+.72,deck+.42,loungeZ+.30],i?green:canvas,true);
    box(`Lounger ${i+1} headrest`,[x+.46,deck+.42,loungeZ-.27],[x+.71,deck+.51,loungeZ+.27],i?green:canvas,true);
  }
  const shadeX=left+2.20, shadeZ=far-1.09;
  box('Umbrella stand',[shadeX-.14,deck,shadeZ-.14],[shadeX+.14,deck+.095,shadeZ+.14],stone,true);
  const pole=new T.Mesh(new T.CylinderGeometry(.038,.05,2.35,12),cedar);
  pole.position.set(shadeX,deck+1.18,shadeZ);
  pole.name='Umbrella pole';
  root.add(pole);
  solids.push({id:'backyard-pool/umbrella-post',type:'cylinder',x:shadeX,z:shadeZ,
    bottom:deck+.06,top:deck+2.35,radius:.052,climbable:true});
  const umbrella=new T.Mesh(new T.ConeGeometry(1.47,.40,8,1,true),finish('#efe1b8',{side:T.DoubleSide}));
  umbrella.position.set(shadeX,deck+2.28,shadeZ);
  umbrella.rotation.y=Math.PI/8;
  umbrella.name='Canvas umbrella';
  umbrella.castShadow=true;
  root.add(umbrella);
  return {root,solids,splash:waterMotion.splash,stats:waterMotion.stats,setNight(night){
    waterSurface.uniforms.night.value=night;
    lampGlass.emissiveIntensity=night*1.30;
    poolLamp.emissiveIntensity=night*1.65;
    for(const light of patioLights){
      light.visible=night>0;
      light.intensity=night*3.7;
    }
  },update(elapsed,dt,swimmers){
    waterSurface.uniforms.time.value=elapsed;
    waterMotion.update(dt,swimmers);
  }};
}
