import {chuteColliders} from "./chute-collision.js";
import * as T from 'three';

export const summit=[-15.34,3.85,.45];
const launch=[-16.37,3.85,.37];
const mouth=[summit[0]-1.44,summit[1]+.065,launch[2]];
const exit=[-22.86,.231,3.15];
const vectors=points=>points.map(p=>new T.Vector3(...p));
const curve=new T.CatmullRomCurve3(vectors([
  mouth,[-17.10,3.71,.38],[-18.34,3.03,.54],[-19.38,1.92,1.09],
  [-20.29,.72,1.94],[-21.37,.30,2.61],[-22.06,.249,2.87],exit,
]));
curve.arcLengthDivisions=160;

export function addTower({group,solids,block,disk,cord,post,solid}){
  const ember='#e85d36',yellow='#ffd16a',wood='#ae603c',teal='#1da49a',navy='#213a65',
    pale='#fbecb9',purple='#8a5bc9';
  const marks=new Set();
  let last='',serial=0;
  function mark(id,label){
    marks.add(id);
    last=label;
    serial++;
  }
  function mesh(geometry,color,position,parent=group){
    const object=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.58}));
    object.position.set(...position);
    object.receiveShadow=true;object.castShadow=true;
    parent.add(object);
    return object;
  }
  function plank(x,z,top,w,d,color){
    block(x,top-.091,z,w,.18,d,color,.042);
    solid({type:'box',min:[x-w/2,top-.18,z-d/2],max:[x+w/2,top,z+d/2]});
  }
  const [x,top]=summit;
  for(const dx of [-1.27,1.27]) for(const z of [-1.11,.83])
    post(x+dx,z,top-.12,.13);
  plank(x,-.27,top,2.88,2.70,teal);
  // The wall ends ahead of the deck face so the climbing capsule clears
  // the lip before it moves onto the walking surface.
  solids.registerSurface('playground/summit-lip',(px,z)=>
    Math.abs(px-x)<.64&&z>=.96&&z<=1.33?top:null);
  // A real climbing face joins the front edge of the summit deck.
  block(x,top/2,1.11,1.3,top,.20,wood);
  solids.register({id:'playground/summit-wall',type:'box',
    min:[x-.65,0,1.01],max:[x+.65,top,1.21],climbable:true,climbNormal:[0,1]});
  for(let i=0;i<10;i++){
    const hold=mesh(new T.DodecahedronGeometry(.114),[yellow,teal,ember,purple][i%4],
      [x+.38*Math.sin(i*2.3),.27+i*.355,1.25]);
    hold.rotation.set(.2*i,.34*i,.48*i);
    hold.scale.set(1.14,.75,.67);
  }
  for(const z of [-1.5,1.13]) {
    const span=z<0?2.65:.64;
    for(const dx of z<0?[0]:[-.99,.99]){
      block(x+dx,top+.36,z,span,.094,.086,yellow);
      solid({type:'box',min:[x+dx-span/2,top,z-.048],max:[x+dx+span/2,top+.404,z+.048]});
      for(const end of [-1,1])disk(x+dx+end*span*.46,top+.19,z,.038,.38,wood);
    }
  }
  const banner=mesh(new T.BoxGeometry(.79,.39,.055),purple,[x+.7,top+1.01,-1.35]);
  banner.name='Summit flag';
  disk(x+.32,top+.57,-1.35,.034,1.14,yellow);
  for(const side of [-1,1]){
    const badge=mesh(new T.SphereGeometry(.085,12,8),yellow,[x+.70+side*.12,top+1.02,-1.31]);
    badge.scale.set(1,1,.35);
  }
  // Stepping pillars deliberately leave gaps. The last two span the approach to the summit.
  const stepping=[[-12.25,3.2,.52],[-11.65,1.43,1.08],[-12.68,.10,1.64],
    [-11.86,-1.70,2.22],[-13.02,-2.74,2.77],[-14.61,-2.77,3.32]];
  stepping.forEach(([px,pz,h],i)=>{
    post(px,pz,h-.13,.125);
    plank(px,pz,h,.86,.86,i%2?purple:navy);
    disk(px,h+.008,pz,.25,.015,i%2?pale:yellow);
  });

  // Sweep a shallow bowl along the exact ride path. The side rails follow its curl.
  const vertices=[],indices=[],sides=[[],[]];
  const rows=50,columns=8,half=.43;
  for(let i=0;i<=rows;i++){
    const t=i/rows,p=curve.getPointAt(t),d=curve.getTangentAt(t);
    const horizontal=Math.hypot(d.x,d.z);
    const nx=-d.z/horizontal,nz=d.x/horizontal;
    for(let j=0;j<=columns;j++){
      const lateral=(j/columns*2-1)*half;
      // The deck ends here. Keep the mouth square to its edge.
      const bank=T.MathUtils.smoothstep(t,0,.07);
      vertices.push(p.x+nx*lateral*bank,p.y-.065+.185*(Math.abs(lateral)/half)**3,p.z+nz*lateral);
      if(i<rows&&j<columns){
        const a=i*(columns+1)+j,b=a+columns+1;
        indices.push(a,b,a+1,b,b+1,a+1);
      }
      if(j===0||j===columns) sides[j===0?0:1].push(vertices.slice(-3));
    }
    if(i===18||i===33) {
      const h=p.y-.084;
      const column=new T.CylinderGeometry(.092,.092,h,16);
      const points=column.getAttribute('position');
      // Fit the top of each post to the underside of the sloping chute.
      for(let j=0;j<points.count;j++)if(points.getY(j)>0){
        const along=(points.getX(j)*d.x+points.getZ(j)*d.z)/horizontal;
        points.setY(j,h/2+along*d.y/horizontal);
      }
      column.computeVertexNormals();
      mesh(column,navy,[p.x,h/2,p.z]);
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const chute=mesh(geometry,ember,[0,0,0]);
  chute.name='Summit slide';
  chute.material.side=T.DoubleSide;
  for(const slab of chuteColliders('playground/chute',t=>curve.getPointAt(t),30,.443,-.058))solids.register(slab);
  sides.forEach(points=>cord(points,.042,yellow));


  const spinner=new T.Group();
  spinner.position.set(-12.24,.47,4.87);
  group.add(spinner);
  disk(-12.24,.21,4.87,.21,.42,navy);
  mesh(new T.CylinderGeometry(.32,.32,.11,24),yellow,[0,0,0],spinner);
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    mesh(new T.SphereGeometry(.103,12,8),i%2?ember:teal,[.30*Math.sin(a),.045,.30*Math.cos(a)],spinner);
  }
  mesh(new T.SphereGeometry(.116,16,10),purple,[0,.093,0],spinner);
  const spring=new T.Group();
  spring.position.set(-16.15,0,4.32);
  group.add(spring);
  mesh(new T.CylinderGeometry(.36,.40,.17,20),navy,[0,.084,0],spring);
  mesh(new T.SphereGeometry(.45,24,12).scale(1,.42,1),purple,[0,.24,0],spring);
  for(let i=0;i<5;i++){
    const a=i*2.4;
    mesh(new T.SphereGeometry(.055,12,8).scale(1,.46,1),pale,[.24*Math.cos(a),.392,.24*Math.sin(a)],spring);
  }
  const bell=new T.Group();
  bell.position.set(x+.19,top+.31,-.14);
  group.add(bell);
  mesh(new T.CylinderGeometry(.072,.136,.19,20),yellow,[0,-.055,0],bell);
  mesh(new T.SphereGeometry(.04,12,8),ember,[0,-.157,0],bell);
  let speed=0,buzz=0,pulse=0;
  const actions=[
    {id:'spin',label:'Pinwheel',action:'Spin',position:[-12.24,0,4.87],radius:1.37,
      use(){speed=10;mark('spin','Pinwheel spun');return true;}},
    {id:'bounce',label:'Bounce mushroom',action:'Bounce on',position:[-16.15,0,4.32],radius:1.06,
      use(nav){if(!nav.player.launch(nav.player.state.yaw,.07,8.65))return false; pulse=1;mark('bounce','Mushroom bounced');return true;}},
    {id:'bell',label:'Summit bell',action:'Ring',position:[x+.19,top,-.14],radius:1.40,
      use(){buzz=2.6;mark('bell','Summit bell rung');return true;}},
    {id:'park-slide',label:'Tower slide',action:'Ride',position:launch,radius:1.10,
      use(nav){return nav.startStunt({create:makeSlide});}},
  ];
  const start=new T.Vector3(),sample=new T.Vector3(),tangent=new T.Vector3(),aim=new T.Vector3(),
    cameraPosition=new T.Vector3(),orientation=new T.Quaternion(),lookAt=new T.Matrix4(),up=new T.Vector3(0,1,0);
  function makeSlide(position,camera,reduced){
    start.set(...position);
    const origin=camera.position.clone();
    let time=0;
    const duration=2.66;
    return {
      id:'park-slide',label:'Tower slide',landing:'land',
      onLand(){mark('park-slide','Slide completed');},
      get progress(){return time/duration;},
      advance(dt,skip){
        time=skip?duration:Math.min(duration,time+dt);
        const progress=time/duration;
        const transition=.13, riding=Math.max(0,(progress-transition)/(1-transition));
        const eased=riding**1.32;
        curve.getPointAt(eased,sample);
        sample.y+=.116*Math.sin(Math.PI*riding)-.065*(1-riding);
        curve.getTangentAt(eased,tangent);
        if(progress<transition)sample.lerp(start,1-progress/transition);
        const angle=Math.atan2(-tangent.x,-tangent.z);
        const side=new T.Vector3(-tangent.z,0,tangent.x).normalize();
        cameraPosition.copy(sample).addScaledVector(tangent,-2.05).addScaledVector(side,2.2);
        cameraPosition.y=Math.max(sample.y+1.35,1.67);
        if(reduced)cameraPosition.copy(origin);
        else if(progress<.22)cameraPosition.lerp(origin,1-progress/.22);
        aim.copy(sample).addScaledVector(tangent,.65);aim.y+=.36;
        orientation.setFromRotationMatrix(lookAt.lookAt(cameraPosition,aim,up));
        return {p:sample,gait:progress<transition?'crouch-walk':'slide',yaw:angle,
          flip:Math.atan2(tangent.y,Math.hypot(tangent.x,tangent.z))*.82,roll:Math.sin(riding*Math.PI)*.14,
          camera:cameraPosition,rotation:orientation,fov:50,done:time===duration,splash:false};
      },
    };
  }
  return {
    nearby(position){
      let target=null;
      for(const action of actions){
        const [dx,dy,dz]=action.position.map((v,i)=>v-position[i]);
        const distance=Math.hypot(dx,dy*1.7,dz);
        if(distance<action.radius&&(!target||distance<target.distance)) target={...action,distance};
      }
      return target;
    },
    update(dt,body,cat){
      spinner.rotation.y+=speed*dt;
      speed*=Math.exp(-1.6*dt);
      buzz=Math.max(0,buzz-dt);
      bell.rotation.z=Math.sin(buzz*23)*Math.min(.48,buzz*.19);
      pulse*=Math.exp(-4.5*dt);
      spring.scale.y=1+.36*pulse*Math.cos(pulse*13);
      if(cat&&body.grounded&&body.position[1]>=top-.05&&Math.abs(body.position[0]-x)<1.41&&
        body.position[2]<1.22&&body.position[2]>-1.58&&!marks.has('summit'))mark('summit','Summit reached');
    },
    snapshot(){return {marks:[...marks],last,serial};},
  };
}
