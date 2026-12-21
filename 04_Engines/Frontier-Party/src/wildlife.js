import {createConfetti} from './confetti.js';
import * as T from 'three';
import {seeded} from './config.js';

const {sin,cos,atan2,hypot,PI}=Math;
const front=[-44,44,4.8,44], east=[7.1,44,-43,43], west=[-44,-12,-43,43], back=[-43,43,-44,-13.3];
// Keep each home patch on one side of the villa, deck and playground.
const homes=[
  ['rabbit',-1.55,5.15,front],['bird',.9,4.85,front],['squirrel',2.2,6,front],
  ['bird',-5,7,front],['rabbit',-8,9,front],['bird',12,18,front],
  ['squirrel',-14,0,west],['bird',-17,-7,west],['rabbit',-28,15,west],
  ['rabbit',9,-7,east],['bird',10,-3,east],['squirrel',17,-12,east],
  ['bird',2,-15,back],['rabbit',-4,-17,back],['squirrel',-12,-19,back],
  ['rabbit',23,23,east],['bird',-20,28,front],['squirrel',2,18,front],
  ['bird',18,-30,back],['rabbit',-22,-33,back],['squirrel',-13,29,front]
];

function joint(parent,x=0,y=0,z=0) {
  const node=new T.Object3D();
  node.position.set(x,y,z);
  parent.add(node);
  return node;
}

// All colored parts, including eyes, toes and feathers, share one draw.
function animal(species,variant,parts) {
  const root=new T.Group(), body=joint(root);
  const shape=(parent,color,x,y,z,w,h,d,rx=0,rz=0)=>{
    const node=joint(parent,x,y,z);
    node.scale.set(w,h,d);
    node.rotation.set(rx,0,rz);
    parts.push({node,color});
    return node;
  };
  const bunny=species==='rabbit', bird=species==='bird';
  const coat=bunny?['#c9a07d','#c9beb8','#f3ddbf'][variant]:
    bird?['#276196','#23858b','#345088'][variant]:['#b45021','#a75c38','#884027'][variant];
  const cream='#fff4db', ink='#201a19', cinnamon='#793419', blue='#1f395b';
  const head=joint(body,0,bird?.24:bunny?.31:.36,bird?.084:bunny?.18:.077);
  const tail=joint(body,0,bird?.137:.176,bird?-.121:bunny?-.228:-.113);
  const paws=joint(body,0,bird?.08:.114,bunny?.098:.04);
  const appendages=[], feet=[];
  if(bird){
    shape(body,coat,0,.156,0,.108,.112,.165,-.26);
    shape(body,'#ea7834',0,.158,.055,.098,.103,.128,-.21);
    shape(body,cream,0,.107,.02,.091,.071,.1);
    shape(head,coat,0,0,0,.091,.094,.087);
    shape(head,'#e69143',0,-.038,.045,.078,.047,.056);
    shape(head,'#e6ad40',0,-.004,.092,.029,.022,.059,.12);
    for(const side of [-1,1]){
      shape(head,cream,side*.057,.024,.053,.022,.012,.028);
      shape(tail,blue,side*.024,0,-.067,.034,.014,.101,.21);
      const flipper=joint(paws,side*.038,0,-.04);
      feet.push(flipper);
      shape(flipper,'#bc6d28',0,-.034,0,.009,.048,.009);
      shape(flipper,'#bc6d28',0,-.072,.016,.017,.009,.042);
      const wing=joint(body,side*.072,.19,.032);
      appendages.push(wing);
      shape(wing,coat,side*.076,0,-.044,.099,.029,.076);
      for(let j=0;j<5;j++){
        shape(wing,j<3?blue:'#355785',side*(.218-.028*j),0,-.047-j*.027,.133-.009*j,.013,.024).rotation.y=side*(.19+.09*j);
      }
      shape(wing,'#a7dbef',side*.098,.018,-.065,.021,.009,.051);
    }
  } else {
    shape(body,coat,0,.198,-.038,bunny?.157:.108,bunny?.172:.185,bunny?.223:.134,bunny?0:-.32);
    shape(body,cream,0,.178,bunny?.086:.034,bunny?.119:.096,.136,bunny?.137:.084,-.18);
    shape(head,coat,0,0,0,bunny?.14:.108,bunny?.133:.104,bunny?.141:.104);
    shape(head,cream,0,bunny?.062:.045,bunny?.083:.073,.018,.061,.039,.42);
    for(const side of [-1,1]){
      const ear=joint(head,side*(bunny?.059:.065),bunny?.084:.055,-.027);
      appendages.push(ear);
      shape(ear,coat,0,bunny?.116:.049,0,bunny?.041:.031,bunny?.139:.073,.03);
      shape(ear,bunny?'#df9289':'#703018',0,bunny?.116:.045,.014,.023,bunny?.114:.046,.019);
      shape(head,cream,side*(bunny?.038:.025),-.04,bunny?.105:.084,bunny?.053:.042,.048,.048);
      const foot=joint(body,side*(bunny?.109:.076),.132,-.094);
      feet.push(foot);
      shape(foot,coat,0,-.01,0,bunny?.083:.06,bunny?.126:.106,bunny?.126:.086,-.36);
      shape(foot,bunny?'#e1c4a9':cinnamon,side*.008,-.10,.056,.046,.033,bunny?.118:.077);
      shape(paws,coat,side*(bunny?.069:.06),bunny?.01:.129,bunny?.032:.058,.033,.095,.036,bunny?-.32:-1.1);
      shape(paws,cream,side*(bunny?.068:.042),bunny?-.081:.153,bunny?.074:.132,.037,.033,.053);
    }
    shape(head,bunny?'#b0635d':ink,0,-.021,bunny?.146:.126,.022,.016,.014);
    if(bunny) shape(tail,cream,0,.024,-.036,.066,.074,.065);
    else {
      // Curl a red squirrel's brush forward at its cream tip.
      shape(tail,cinnamon,0,.042,-.099,.062,.067,.146,.26);
      shape(tail,coat,0,.182,-.178,.093,.208,.10,-.12);
      shape(tail,'#d97535',0,.324,-.13,.108,.147,.137,.43);
      shape(tail,'#efae62',0,.401,-.038,.084,.082,.124,-.26);
      shape(tail,cream,0,.388,.028,.063,.054,.083,.42);
      shape(paws,'#ce8539',0,.164,.146,.042,.056,.041);
      shape(paws,'#633518',0,.193,.146,.05,.028,.047);
      shape(paws,'#633518',0,.223,.146,.008,.024,.01,-.23);
    }
  }
  for(const side of [-1,1]){
    const x=bird?.06:bunny?.086:.069,z=bird?.058:bunny?.096:.069,r=bird?.015:.023;
    shape(head,ink,side*x,.009,z,r,r*1.14,r);
    shape(head,'#ffffff',side*(x+r*.26),.009+r*.48,z+r*.87,r*.31,r*.31,r*.31);
  }
  return {root,body,head,paws,tail,appendages,feet,bunny,bird};
}

function animate(a,t,dt) {
  const {body,head,tail,paws,appendages,bird,bunny,root}=a;
  const active=a.speed>.15, idle=t*3+a.phase;
  const bounce=Math.max(0,sin(a.gait));
  const flutter=Math.min(1,a.altitude*4);
  const feeding=!active && a.state!=='alert' ? Math.pow(Math.max(0,sin(idle*1.4)),3):0;
  a.bounce=T.MathUtils.damp(a.bounce,active?(bird?.055:bunny?.193:.112)*bounce*(1-flutter):0,38,dt);
  body.position.y=a.bounce+.004*sin(idle);
  body.rotation.x=active?.15*cos(a.gait)*(1-flutter):feeding*(bunny?.63:bird?.64:.07);
  body.position.z=feeding*(bunny?.081:bird?.024:0);
  head.rotation.x=feeding*(bird?.97:bunny?.47:.32)-body.rotation.x*.32;
  head.rotation.y=active?0:sin(idle*.63)*.42;
  tail.rotation.x=bird?sin(idle)*.23:bunny?.18*sin(idle):-.12+.18*sin(idle*1.4)-(active?.67:0);
  tail.rotation.y=.15*sin(idle);
  paws.rotation.x=bird?flutter*1.21:active?.56*cos(a.gait):feeding*.12;
  // Hind feet tuck forward on descent and extend during push-off. Cancel
  // torso pitch around each ankle while grazing to keep hind paws planted.
  for(const foot of a.feet) {
    if(bird){foot.rotation.x=0;continue;}
    const stride=active?.79*sin(a.gait-.6):0;
    foot.rotation.x=stride-body.rotation.x;
    foot.position.y=.132-.058*feeding;
    foot.position.z=-.094-.12*feeding;
  }
  for(let j=0;j<2;j++) {
    const limb=appendages[j],sign=j===0?-1:1;
    if(bird){
      limb.rotation.order='YXZ';
      limb.rotation.y=sign*1.32*(1-flutter);
      limb.rotation.z=sign*(-.17*(1-flutter)+flutter*sin(t*28+a.phase)*1.06);
      limb.rotation.x=-.29*(1-flutter);
    } else {
      limb.rotation.z=-sign*(.22+.18*Math.pow(Math.max(0,sin(idle*1.23+j)),9));
      limb.rotation.x=-.24-(active?.66:.05)+.08*cos(idle+j);
    }
  }
  if(a.swimming){
    const beat=t*(a.bird?12:14)+a.phase;
    body.position.y=.016*Math.sin(beat*2);
    body.rotation.x=a.bird?-.12:-.37;
    head.rotation.x=-body.rotation.x*.65;
    paws.rotation.x=.70*Math.sin(beat);
    paws.position.y=a.bird?.043:.09;
    for(const [i,foot] of a.feet.entries())foot.rotation.x=.9*Math.sin(beat+i*PI);
    if(a.bird)for(const [i,wing] of a.appendages.entries()){
      const side=i===0?-1:1;
      wing.rotation.y=side*1.12;wing.rotation.z=side*.20*Math.sin(beat);
    }
  }else paws.position.y=bird?.08:.114;
  root.updateMatrixWorld();
}

export function createPlayableCritter(species='bird'){
  const parts=[];
  const rig=animal(species,1,parts);
  const geometry=new T.SphereGeometry(1,10,8);
  for(const {node,color} of parts)node.add(new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.8})));
  return {...rig,phase:0,gait:0,bounce:0,speed:0,altitude:0,state:'alert',animate(dt,time){
    this.gait+=dt*this.speed*14;
    animate(this,time,dt);
  }};
}

function makeShadows(count) {
  const geometry=new T.CircleGeometry(1,20);
  const color=new Float32Array(geometry.attributes.position.count*4);
  color[3]=.54;
  geometry.setAttribute('color',new T.BufferAttribute(color,4));
  geometry.rotateX(-PI/2);
  const shadow=new T.InstancedMesh(geometry,new T.MeshBasicMaterial({
    transparent:true,vertexColors:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
  }),count);
  shadow.name='Wildlife · contact shadows';
  shadow.frustumCulled=false;
  shadow.instanceMatrix.setUsage(T.DynamicDrawUsage);
  return shadow;
}

const approaches=[0,.49,-.49,1.14,-1.14,1.76,-1.76,2.3,-2.3,PI];
const close=(a,b)=>atan2(sin(a-b),cos(a-b));

export function createWildlife(terrain,onTag=()=>{},habitat=null) {
  const group=new T.Group();
  group.name='Woodland wildlife';
  const random=seeded(50291), parts=[], variants={rabbit:0,squirrel:0,bird:0};
  let time=0,respawns=0,tags=0,lastTag=null;
  const animals=homes.map(([species,x,z,bounds],i)=>{
    if(terrain.pool&&i>=12&&i<=14){
      const {opening:o}=terrain.pool;
      x=o.left+(i-11)*(o.right-o.left)/4;
      z=o.far-.90;
      bounds=[o.left-.4,o.right+.4,o.far-1.7,o.near+.6];
    }
    const start=parts.length;
    const rig=animal(species,variants[species]++%3,parts);
    const yaw=i<3?-x*.4:random()*2*PI;
    const size=(i<3?1:.82+random()*.24)*(rig.bird?1.16:1);
    rig.root.scale.setScalar(size);
    return {...rig,id:species+'-'+i,start,end:parts.length,poolTour:Boolean(terrain.pool&&i>=12&&i<=14),species,x,z,hx:x,hz:z,bounds,phase:random()*2*PI,until:i<3?4+i:random()*4,
      yaw,heading:yaw,turnAt:0,state:'foraging',gait:0,speed:0,bounce:0,altitude:0,flightHeight:0};
  });

  const mesh=new T.InstancedMesh(new T.SphereGeometry(1,9,7),
    new T.MeshStandardMaterial({roughness:.88}),parts.length);
  mesh.receiveShadow=true;
  mesh.frustumCulled=false;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.name='Wildlife · rabbits, squirrels and songbirds';
  for(const p of parts) p.tint=new T.Color(p.color);
  const shadows=makeShadows(animals.length),shadow=new T.Object3D();
  const confetti=createConfetti(animals.length+3,terrain.heightAt);
  group.add(shadows,mesh,confetti.mesh);

  // Bucket the same rocks and trunks used by MotionForge; no all-pairs mesh tests.
  const buckets=new Map(), key=(x,z)=>Math.floor(x/3)+256*Math.floor(z/3);
  function setObstacles(population) {
    buckets.clear();
    for(const [type,radius] of Object.entries({fir:.22,aspen:.18,granite:.78,slate:.94})){
      for(const {position:[x,,z],scale} of population[type]??[]){
        const r=radius*scale+.22;
        for(let i=Math.floor((x-r)/3);i<=Math.floor((x+r)/3);i++){
          for(let j=Math.floor((z-r)/3);j<=Math.floor((z+r)/3);j++){
            const k=i+256*j;
            if(!buckets.has(k)) buckets.set(k,[]);
            buckets.get(k).push({x,z,r2:r*r});
          }
        }
      }
    }
    for(const a of animals) {
      if(a.state==='respawning'||clear(a,a.x,a.z)) continue;
      for(let i=0;i<40;i++){
        const x=a.hx+sin(i*2.4)*i*.09,z=a.hz+cos(i*2.4)*i*.09;
        if(clear(a,x,z)){ a.x=x; a.z=z; break; }
      }
    }
  }
  function clear(a,x,z){
    const [left,right,far,near]=a.bounds;
    if(x<left||x>right||z<far||z>near) return false;
    const obstacles=buckets.get(key(x,z));
    if(obstacles) for(const b of obstacles) if((x-b.x)**2+(z-b.z)**2<b.r2) return false;
    return true;
  }

  function think(a,dt,x,y,z,cat,demo,escape=null) {
    if(a.state==='startled'){
      if(time<a.until)return;
      a.state='fleeing';a.until=time+1.46;
      a.flightHeight=a.bird?2.35:0;
    }
    const dx=a.x-x, dz=a.z-z, dist=hypot(dx,dz);
    const dy=Math.abs(terrain.heightAt(a.x,a.z)+a.altitude-y);
    const danger=dist<(cat||demo?2.28:1.18)&&dy<2.1;
    if(a.poolTour&&time<5.4&&!danger&&!a.spritz){
      a.state='roaming';a.heading=.24; a.flightHeight=0;
    }else if(danger){
      if(a.state!=='fleeing'){
        a.state='fleeing';
        a.turnAt=0;
        a.flightHeight=a.bird?2.3+random()*1.2:0;
      }
      a.until=time+(a.bird?2.2:1.22);
      if(time>=a.turnAt){
        a.heading=escape?atan2(escape.position[0]-a.x,escape.position[2]-a.z):atan2(dx,dz)+(random()-.5)*.85;
        a.turnAt=time+.31;
      }
    } else if(time>=a.until) {
      const far=hypot(a.hx-a.x,a.hz-a.z)>3.8;
      const wander=far || a.state==='foraging' || a.state==='alert';
      if(wander) {
        a.heading=far?atan2(a.hx-a.x,a.hz-a.z):random()*2*PI;
        const fly=a.bird && random()<.44;
        a.flightHeight=fly?1.15+random()*1.6:0;
        a.state=fly?'flying':'roaming';
        a.until=time+(fly?1.6:far?1.85:.81)+random()*.85;
      } else {
        a.state=a.state==='fleeing'?'alert':'foraging';
        a.until=time+1.2+random()*3;
        a.flightHeight=0;
      }
    }
    if(a.swimming&&danger)a.flightHeight=0;
    const flee=a.state==='fleeing';
    const pace=a.swimming?(danger?2.5:1.4):flee?(a.bird?5.4:a.bunny?3.4:3.96):
      a.state==='flying'?2.5:a.state==='roaming'?(a.bird?.69:a.bunny?1.18:1.44):0;
    a.speed=T.MathUtils.damp(a.speed,pace,pace?7:15,dt);
    const pool=terrain.pool,o=pool?.opening;
    const inBasin=o&&a.x>o.left&&a.x<o.right&&a.z>o.far&&a.z<o.near;
    const ground=terrain.heightAt(a.x,a.z);
    const float=inBasin?pool.water-ground-.12:0;
    const wasSwimming=a.swimming;
    a.swimming=Boolean(inBasin&&(wasSwimming||ground+a.altitude<=pool.water+.14));
    // Swimming altitude is relative to the basin floor; set a contact level
    // immediately so a critter cannot run along the bottom.
    if(a.swimming)a.altitude=Math.max(float,0);
    else if(wasSwimming)a.altitude=0;
    else a.altitude=T.MathUtils.damp(a.altitude,a.flightHeight,a.flightHeight?2.1:3.9,dt);
    if(a.speed<.01) return;
    const travel=dt*a.speed,look=Math.max(.25,travel);
    for(const turn of approaches) {
      const heading=a.heading+turn,ux=sin(heading),uz=cos(heading);
      if(!clear(a,a.x+ux*look,a.z+uz*look)||!clear(a,a.x+ux*travel,a.z+uz*travel))continue;
      a.x+=ux*travel;
      a.z+=uz*travel;
      a.heading=heading;
      a.yaw+=close(heading,a.yaw)*(1-Math.exp(-dt*15));
      a.gait+=travel*(a.bird?15:a.bunny?7.3:10);
      return;
    }
    a.heading+=PI*.51;
  }

  function respawn(a,px,pz,rival) {
    for(let i=0;i<64;i++){
      const [,hx,hz,bounds]=homes[Math.floor(random()*homes.length)];
      const x=hx+random()*6-3,z=hz+random()*6-3;
      if(hypot(x-a.x,z-a.z)<10||hypot(x-px,z-pz)<8||
        (rival&&hypot(x-rival[0],z-rival[2])<6)||!clear({bounds},x,z)) continue;
      if(animals.some(b=>hypot(b.x-x,b.z-z)<1.75)) continue;
      const yaw=random()*2*PI;
      Object.assign(a,{x,z,hx:x,hz:z,bounds,yaw,heading:yaw,state:'foraging',until:time+1,
        speed:0,bounce:0,gait:0,altitude:0,flightHeight:0,swimming:false,poolTour:false});
      respawns++;
      return;
    }
    a.until=time+.15;
  }

  let api;function update(dt,player,cat=false,pounce=false,demoCats=[],rival=null,swipe=false,hunters=[]) {
    const x=player?.x??player?.[0]??1e4,y=player?.y??player?.[1]??0,z=player?.z??player?.[2]??1e4;
    dt=T.MathUtils.clamp(dt,0,.1);
    time+=dt;
    mesh.count=shadows.count=0;
    for(let i=0;i<animals.length;i++) {
      const a=animals[i];
      if(a.state==='respawning'){
        if(time+1e-8>=a.until) respawn(a,x,z,rival);
      } else if(a.state==='sheltered'){
        if(a.shelter.kind==='burrow'){
          if(time<a.until)continue;
          const out=habitat.exit(a.shelter);
          a.x=a.hx=out.position[0];a.z=a.hz=out.position[2];a.bounds=[a.x-5,a.x+5,a.z-5,a.z+5];
          a.altitude=0;
        }else{
          const [sx,sy,sz]=a.shelter.position;
          const currentGround=terrain.heightAt(a.x,a.z);
          const lift=time<a.until-1.1?Math.max(0,sy-currentGround):0;
          a.x=T.MathUtils.damp(a.x,sx,6,dt);a.z=T.MathUtils.damp(a.z,sz,6,dt);
          a.altitude=T.MathUtils.damp(a.altitude,lift,lift?3.4:5,dt);
          if(!a.bird)a.body.rotation.x=-1.14;
        }
        if(time>=a.until){a.shelter=null;a.state='alert';a.until=time+.95;a.refugeCooldown=time+7;}
      } else if(cat||rival||hunters.length){
        const ground=terrain.heightAt(a.x,a.z)+a.altitude;
        const distance=(px,py,pz,radius,height)=>Math.hypot(
          Math.hypot(a.x-px,a.z-pz)/radius,(ground-py)/height);
        // Both hunters compete for the same animal; a tag is emitted only once.
        const playerRange=cat?distance(x,y,z,pounce?1.30:swipe?.93:.76,pounce?1.72:.95):Infinity;
        const position=[a.x,ground,a.z];
        let threat=rival?{id:'rival',position:rival}:null;
        let threatRange=threat?distance(...threat.position,.83,.98):Infinity;
        let attacker=threat,attackerRange=threatRange;
        for(const hunter of hunters){
          const rank=distance(...hunter.position,.88,1.22);
          if(rank<threatRange){threatRange=rank;threat=hunter;}
          if(!hunter.hit?.(a.id,position))continue;
          const strikeRange=distance(...hunter.position,1.13,1.18);
          if(strikeRange<attackerRange){attackerRange=strikeRange;attacker=hunter;}
        }
        const oldPlayerTag=cat&&!threat&&Math.hypot(x-a.x,z-a.z)<(pounce?1.19:swipe?.90:.66)
          &&Math.abs(ground-y)<=(pounce?1.4:.69)+1e-8;
        if(oldPlayerTag||(attacker||threat)&&Math.min(playerRange,attackerRange)<1){
          const hunter=!oldPlayerTag&&attackerRange<playerRange?attacker.id:'player';
          tags++;lastTag=a.species;a.state='respawning';a.until=time+2.4;
          confetti.burst(position);
          onTag({id:a.id,species:a.species,position,hunter,pounce:hunter==='player'&&Boolean(pounce)});
          continue;
        }
        const nearest=threat&&threatRange<playerRange?threat.position:[x,y,z];
        let escape=null;
        if(hunters.some(h=>h.id!=='rival')&&habitat&&time>=(a.refugeCooldown??0)&&Math.hypot(a.x-nearest[0],a.z-nearest[2])<3.3){
          const searchY=a.species==='squirrel'?ground+3.65:ground;
          escape=habitat.near(a.species,[a.x,searchY,a.z],5.2);
          if(escape?.kind==='brush'||escape?.kind==='cave')escape=null;
          if(escape&&Math.hypot(escape.position[0]-a.x,escape.position[2]-a.z)<.80){
            a.shelter=escape;a.state='sheltered';a.until=time+(escape.kind==='burrow'?1.15:4.1);
            a.speed=0;
            if(escape.kind==='burrow')continue;
          }
        }
        if(a.state!=='sheltered')think(a,dt,...nearest,true,false,escape);
      } else if(demoCats.length){
        let nearest=demoCats[0].position, distance=Infinity;
        for(const {position} of demoCats){
          const d=(a.x-position[0])**2+(a.z-position[2])**2;
          if(d<distance){distance=d;nearest=position;}
        }
        think(a,dt,...nearest,false,true);
      } else think(a,dt,x,y,z,false,false);
      if(a.state==='respawning') continue;
      const ground=terrain.heightAt(a.x,a.z);
      const water=terrain.pool;
      if(water){
        const {left,right,far,near}=water.opening;
        const inside=a.x>left&&a.x<right&&a.z>far&&a.z<near;
        if(inside&&a.state!=='sheltered'&&(a.swimming||ground+a.altitude<=water.water+.14)){
          a.swimming=true;
          a.altitude=Math.max(0,water.water-ground-.12);
        }else if(!inside&&a.swimming){a.swimming=false;a.altitude=0;}
      }
      a.root.position.set(a.x,ground+a.altitude,a.z);
      a.root.rotation.y=a.yaw;
      if(api?.budget){
        a.tier=api.budget.tier(a,a.x,ground+a.altitude*.5,a.z,1.6+a.altitude*.5)
        if(a.tier>=2&&!a.spritz)continue
      }
      animate(a,time,dt);
      if(a.spritz>0){
        a.spritz=Math.max(0,a.spritz-dt)
        a.root.rotation.y+=Math.sin(a.spritz*43)*a.spritz*.57
        if(a.state==='startled')a.root.position.y+=.32*sin(PI*Math.min(1,(1-a.spritz)/.24))
        a.root.updateMatrixWorld(true)
      }
      if(a.state==='sheltered'&&a.species==='squirrel'&&a.altitude<2.9)a.body.rotation.x=-1.12;
      if(a.state==='sheltered')a.root.updateMatrixWorld(true);
      const r=(a.bird?.24:.37)*a.root.scale.x/(1+a.altitude);
      shadow.position.set(a.x,ground+.016,a.z);
      shadow.scale.set(r,1,r);
      shadow.rotation.set(atan2(terrain.heightAt(a.x,a.z-r)-terrain.heightAt(a.x,a.z+r),2*r),0,
        atan2(terrain.heightAt(a.x+r,a.z)-terrain.heightAt(a.x-r,a.z),2*r));
      shadow.updateMatrix();
      shadows.setMatrixAt(shadows.count++,shadow.matrix);
      for(let j=a.start;j<a.end;j++){
        mesh.setMatrixAt(mesh.count,parts[j].node.matrixWorld);
        mesh.setColorAt(mesh.count++,parts[j].tint);
      }
    }
    confetti.update(dt);
    mesh.instanceColor.needsUpdate=true;
    shadows.instanceMatrix.needsUpdate=mesh.instanceMatrix.needsUpdate=true;
  }
  update(0,null);
  return api={group,setObstacles,update,
    guests:()=>animals.filter(a=>!['sheltered','respawning','fleeing'].includes(a.state)&&!a.swimming&&!a.spritz&&a.altitude<.5).map(a=>({
      id:a.id,label:a.species[0].toUpperCase()+a.species.slice(1),position:a.root.position.toArray(),
      react([x,,z]){
        a.spritz=1;a.speed=0;a.state='startled';a.until=time+.24;
        a.heading=atan2(a.x-x,a.z-z);a.turnAt=time+.65;
      }
    })),burst:confetti.burst,swimmers:()=>animals.filter(a=>a.swimming&&a.state!=='respawning').map(a=>({id:a.id,position:a.root.position.toArray(),active:true})),stats(){
    return {total:animals.length,tags,lastTag,respawns,confetti:confetti.mesh.count,fleeing:animals.filter(a=>a.state==='fleeing').length,
      animals:animals.map(a=>({id:a.id,species:a.species,position:a.root.position.toArray(),state:a.state}))};
  }};
}
