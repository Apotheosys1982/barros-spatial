import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {seeded} from './config.js';

export const treeSites=[[-39,13],[40,-1],[-22,-43],[19,40],[10,7],[-15,10],[14,-12],[-15,-15],[-26,18],[29,17],[-30,-16],[5,26]];
const speciesGround=['rabbit','squirrel'];
export function createHabitats(terrain,solids,size,seed){
  const group=new T.Group();group.name='Wildwood refuges';
  const random=seeded(seed+713),sites=[],trees=[],parts=[],leaves=[],pose=new T.Object3D();
  const scale=Math.min(...size)/100;
  const height=(x,z)=>terrain.heightAt(x,z);
  const point=(x,z,lift=0)=>[x,height(x,z)+lift,z];
  function shape(geometry,color,position,scale=[1,1,1],angles=[0,0,0],foliage=false){
    pose.position.set(...position);pose.scale.set(...scale);pose.rotation.set(...angles);
    pose.updateMatrix();
    const mesh=geometry.index?geometry.toNonIndexed():geometry;
    mesh.applyMatrix4(pose.matrix);
    const rgb=new T.Color(color),values=new Float32Array(mesh.attributes.position.count*3);
    for(let i=0;i<values.length;i+=3)values.set([rgb.r,rgb.g,rgb.b],i);
    mesh.setAttribute('color',new T.BufferAttribute(values,3));
    (foliage?leaves:parts).push(mesh);
    if(mesh!==geometry)geometry.dispose();
  }
  const rock=(color,at,extents,angle=0,foliage=false)=>shape(new T.IcosahedronGeometry(1,1),color,at,extents,[.08,angle,.05],foliage);
  function tube(a,b,r1,r2,color){
    const start=new T.Vector3(...a),end=new T.Vector3(...b),axis=end.clone().sub(start);
    const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.clone().normalize());
    const angles=new T.Euler().setFromQuaternion(q);
    shape(new T.CylinderGeometry(r2,r1,axis.length(),7),color,start.lerp(end,.5).toArray(),undefined,[angles.x,angles.y,angles.z]);
  }
  function entrance(id,label,x,z,kind,allowed,radius,position=point(x,z)){
    const site={id,label,kind,allowed,radius,position};sites.push(site);return site;
  }
  function bush(x,z,size){
    const y=height(x,z);
    for(let i=0;i<6;i++){
      const angle=i*2.4,r=.23+random()*.47;
      rock(['#426444','#577b3f','#72964a'][i%3],[x+Math.cos(angle)*size*r,y+size*(.35+random()*.24),z+Math.sin(angle)*size*r],
        [size*.56,size*.44,size*.58],angle,true);
    }
  }
  const burrows=[[-8,13],[10,13],[-37,31],[40,23],[-35,-31],[32,-40],[-5,43],[39,-13]];
  for(const [i,[u,v]] of burrows.entries()){
    const x=u*scale,z=v*scale,y=height(x,z);
    const color='#a47c55';
    shape(new T.SphereGeometry(1,14,8),color,[x,y+.055,z+.19],[.99,.37,.86]);
    shape(new T.CircleGeometry(.52,22),'#241a16',[x,y+.166,z-.427],[1,.61,1],[-.31,0,0]);
    const lip=new T.TorusGeometry(.51,.072,6,22);
    shape(lip,'#6a4c37',[x,y+.167,z-.416],[1,.62,1],[-.31,0,0]);
    for(const dx of [-.63,.61])rock('#8e8770',[x+dx,y+.15,z-.46],[.24,.25,.27],dx);
    entrance('burrow-'+i,'Rabbit burrow',x,z-.60,'burrow',['rabbit'],1.04);
    bush(x-1.55,z+.37,.88);
    entrance('brush-'+i,'Bramble cover',x-1.55,z+.37,'brush',speciesGround,.67);
  }
  for(const [i,[u,v]] of treeSites.entries()){
    const x=u*scale,z=v*scale,y=height(x,z),t=i%2?1:-1;
    tube([x,y-.07,z],[x+.12*t,y+2.25,z],.40,.29,'#584633');
    tube([x+.12*t,y+2.18,z],[x+.33*t,y+5.45,z+.12],.31,.08,'#68543b');
    for(let k=0;k<7;k++){
      const angle=k*2.4,dy=k<3?2.6+k*.31:3.96+(k-3)*.35;
      if(Math.sin(angle)>.25&&dy<4.7)continue;
      const end=[x+Math.cos(angle)*(1.56+(k%3)*.43),y+dy+.97,z+Math.sin(angle)*(1.56+(k%3)*.43)];
      tube([x+.18*t,y+dy,z],end,.18,.045,'#6f583d');
      for(let j=0;j<3;j++)rock(['#456e39','#567f43','#6e934e'][j],
        [end[0]+Math.cos(j*2)*.59,end[1]+.43+j*.29,end[2]+Math.sin(j*2)*.49],
        [.87+j*.12,.56+j*.13,.87],angle+j,true);
    }
    solids.register({id:'habitat/tree-'+i,type:'cylinder',x,z,radius:.34,bottom:y-.2,top:y+5.03,climbable:true});
    shape(new T.CylinderGeometry(.79,.59,.19,11),'#695136',[x,y+4.97,z]);
    solids.register({id:'habitat/crown-'+i,type:'cylinder',x,z,radius:.76,bottom:y+4.89,top:y+5.07});
    const nx=x+.82*t,nz=z+1.52,ny=y+3.52;
    tube([x,y+2.92,z],[nx,ny-.15,nz],.23,.15,'#684f36');
    const paint=['#dc6742','#208e91','#5778ae','#ca5266'][i%4],trim='#ffdf97';
    const lumber=(dx,dy,dz,w,h,d,color,angle=0,cut=true)=>
      shape(new T.BoxGeometry(w,h,d),color,[nx+dx,ny+dy,nz+dz],undefined,[0,0,angle],cut);
    tube([nx,height(nx,nz+1.21)-.04,nz+1.21],[nx,ny-.09,nz+.88],.113,.09,'#825837');
    for(let j=1;j<11;j++)lumber(0,-ny+y+j*.31,1.21-j*.029,.48,.064,.15,trim,0,false);
    lumber(0,-.08,.13,1.68,.16,1.72,'#a86a40',0,false);
    for(const side of [-1,1]){
      tube([x,y+2.06,z],[nx+.65*side,ny-.14,nz+.67],.11,.075,'#69422c');
      lumber(.65*side,.45,0,.09,.90,1.23,paint);
      lumber(.51*side,.45,.6,.32,.90,.09,paint);
      lumber(.35*side,.43,.66,.065,.86,.075,trim);
      lumber(.39*side,1.1,0,.96,.105,1.6,'#304860',-.49*side);
      lumber(.39*side,1.1,.81,.98,.12,.07,trim,-.49*side);
      lumber(.71*side,.46,0,.045,.45,.45,trim);
      lumber(.74*side,.46,0,.03,.34,.34,'#25445c');
      lumber(.76*side,.46,0,.025,.34,.038,trim);
      lumber(.76*side,.46,0,.025,.038,.34,trim);
    }
    lumber(0,.45,-.59,1.3,.9,.08,paint);
    for(let k=0;k<6;k++)lumber(0,.89+k*.065,.59,1.36-k*.21,.068,.10,paint);
    rock(trim,[nx,ny+1.015,nz+.68],[.115,.115,.045],0,true);
    lumber(0,.044,-.39,.93,.088,.28,'#f4b75a');
    solids.register({id:'habitat/nest-'+i,type:'box',min:[nx-.84,ny-.16,nz-.73],max:[nx+.84,ny,nz+.99]});
    for(const side of [-1,1]){
      solids.register({id:'habitat/wall-'+i+'/'+side,type:'box',
        min:[nx+.65*side-.045,ny,nz-.61],max:[nx+.65*side+.045,ny+.90,nz+.61]});
    }
    solids.register({id:'habitat/back-'+i,type:'box',
      min:[nx-.65,ny,nz-.63],max:[nx+.65,ny+.90,nz-.55]});
    const nest=entrance('nest-'+i,'Treehouse nest',nx,nz,'nest',['bird','squirrel'],.76,[nx,ny+.023,nz]);
    trees.push({base:point(x,z),nest});
    entrance('crown-'+i,'Tree refuge',x,z,'tree',['squirrel','bird'],.88,[x,y+5.11,z]);
  }
  for(const [i,[u,v]] of [[-38,-20],[42,-28],[25,42]].entries()){
    const x=u*scale,z=v*scale,y=height(x,z);
    const inward=Math.atan2(-x,-z);
    const tx=(u,v)=>[x+u*Math.cos(inward)+v*Math.sin(inward),z-u*Math.sin(inward)+v*Math.cos(inward)];
    for(const side of [-1,1]){
      for(let j=0;j<5;j++){
        const [px,pz]=tx(side*(.92+random()*.49),j*.58-1.1);
        rock(j%2?'#787568':'#898375',[px,height(px,pz)+.56,pz],[.66+random()*.49,.72+random()*.47,.7],inward+j);
      }
    }
    for(let j=0;j<5;j++){
      const [px,pz]=tx(j*.57-1.14,-.31);
      rock(j%2?'#989080':'#787568',[px,y+1.33+random()*.31,pz],[.83,.68,1.49],inward+j);
    }
    for(const side of [-1,1]){
      for(const [index,zoff] of [-.96,-.13,.61].entries()){
        const [px,pz]=tx(side*1.22,zoff);
        solids.register({id:'habitat/cave-side-'+i+'-'+side+'-'+index,type:'cylinder',
          x:px,z:pz,radius:.53,bottom:height(px,pz)-.12,top:height(px,pz)+1.46});
      }
    }
    const back=tx(0,-1.59);
    solids.register({id:'habitat/cave-back-'+i,type:'cylinder',x:back[0],z:back[1],radius:.70,
      bottom:height(...back)-.14,top:height(...back)+1.45});
    const shadow=new T.CircleGeometry(.95,16);
    shape(shadow,'#211e1c',[back[0],y+.55,back[1]],[1,.83,1],[0,inward,0]);
    const center=tx(0,-.56),roof=tx(0,-.28);
    // Keep a clear, walkable mouth. The collider is on the low ceiling,
    // offset behind it so a critter may fully enter instead of teleporting.
    solids.register({id:'habitat/cave-roof-'+i,type:'cylinder',x:roof[0],z:roof[1],radius:1.03,bottom:y+.72,top:y+1.65});
    entrance('cave-'+i,'Stone den',center[0],center[1],'cave',speciesGround,.79,point(...center));
    const mouth=tx(0,.88);
    rock('#b3a287',[mouth[0],height(...mouth)+.09,mouth[1]],[.73,.13,.35],inward);
  }
  function batch(geometries,material){
    const merged=mergeGeometries(geometries);
    for(const part of geometries)part.dispose();
    const display=new T.Mesh(merged,material);
    display.castShadow=display.receiveShadow=true;group.add(display);
  }
  const focus={value:0},observer={value:new T.Vector3()},subject={value:new T.Vector3()};
  const foliage=new T.MeshStandardMaterial({vertexColors:true,roughness:.94});
  foliage.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{sightEnabled:focus,sightCamera:observer,sightSubject:subject});
    shader.vertexShader='varying vec3 habitatWorld;\n'+shader.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\nhabitatWorld=(modelMatrix*vec4(transformed,1.0)).xyz;');
    shader.fragmentShader=`varying vec3 habitatWorld;
      uniform float sightEnabled;
      uniform vec3 sightCamera;
      uniform vec3 sightSubject;
    `+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
      if(sightEnabled>0.5){
        vec3 line=sightSubject-sightCamera;
        float along=dot(habitatWorld-sightCamera,line)/max(dot(line,line),0.001);
        float radius=distance(habitatWorld,sightCamera+clamp(along,0.0,1.0)*line);
        float openness=1.0-smoothstep(0.28,0.72,radius);
        float grain=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715))));
        if(along>-.04 && along<1.14 && openness>grain)discard;
      }
    `);
  };
  batch(parts,new T.MeshStandardMaterial({vertexColors:true,roughness:.94}));
  batch(leaves,foliage);
  const near=(species,position,range=0)=>{
    let best=null,closest=Infinity;
    for(const site of sites){
      if(!site.allowed.includes(species))continue;
      const distance=Math.hypot(site.position[0]-position[0],1.5*(site.position[1]-position[1]),site.position[2]-position[2]);
      if(distance<(range||site.radius)&&distance<closest){best=site;closest=distance;}
    }
    return best;
  };
  const closestTree=([x,,z])=>{
    const distance=t=>Math.hypot(t.base[0]-x,t.base[2]-z);
    return trees.reduce((a,b)=>distance(a)<distance(b)?a:b);
  };
  function approach(species,position){
    if(!['bird','squirrel'].includes(species))return null;
    const tree=closestTree(position),[x,y,z]=tree.base,[nx,ny,nz]=tree.nest.position;
    const [px,py,pz]=position;
    if(Math.hypot(px-x,pz-z)>5||Math.abs(py-y)>7)return null;
    const home=near(species,position)===tree.nest;
    const bird=species==='bird';
    const porch=[nx,ny+.035,nz+1.19],foot=[nx,height(nx,nz+1.53)+.025,nz+1.53];
    const points=[];
    if(home)points.push(porch,foot);
    else{
      // Skirt the trunk before approaching the open front of the porch.
      if(pz<z+.55||(py>=ny-.5&&pz<nz+.95)){
        const side=px<x?-1:1;
        points.push([x+side*1.95,py,pz],[x+side*1.95,py,nz+1.3]);
      }
      if(py<ny-.5)points.push(bird?[nx,Math.max(py,foot[1]),foot[2]]:foot);
      points.push(porch,tree.nest.position);
    }
    return {label:home?(bird?'Fly down':'Climb down'):bird?'Land in the nest':'Climb to the nest',path:{points,aim:0,launch:bird&&!home?porch:null}};
  }
  function waypoint(species,position){
    if(!['bird','squirrel'].includes(species))return near(species,position,100);
    return {label:'Treehouse',position:closestTree(position).nest.position};
  }
  return {group,sites,near,approach,waypoint,clearView(position,camera){
    focus.value=position?1:0;
    if(position){observer.value.copy(camera.position);subject.value.fromArray(position);subject.value.y+=.27;}
  },exit(entrance){
    const other=sites.find(s=>s.id===`burrow-${(Number(entrance.id.split('-')[1])+4)%8}`);
    return other??entrance;
  }};
}
